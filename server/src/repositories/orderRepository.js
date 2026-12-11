import { randomUUID } from 'node:crypto';
import { getPool, many, one, withTransaction } from '../db/index.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { roundMoney } from '../utils/helpers.js';
import { mapProduct } from './productRepository.js';

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const mapOrderItem = (row) => ({
  id: row.id,
  orderId: row.order_id,
  productId: row.product_id,
  title: row.title,
  slug: row.slug,
  image: row.image,
  price: row.price,
  quantity: row.quantity,
  size: row.size,
});

const mapOrder = (row, items = []) => ({
  id: row.id,
  orderNumber: row.order_number,
  userId: row.user_id,
  customerName: row.customer_name,
  email: row.email,
  phone: row.phone,
  address: row.address,
  city: row.city,
  postalCode: row.postal_code,
  country: row.country,
  notes: row.notes,
  subtotal: row.subtotal,
  shipping: row.shipping,
  total: row.total,
  paymentMethod: row.payment_method,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  items: items.map(mapOrderItem),
});

async function attachItems(client, orders) {
  if (!orders.length) return orders;
  const ids = orders.map((order) => order.id);
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(',');
  const result = await client.query(
    `SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`,
    ids
  );

  const grouped = new Map();
  for (const item of result.rows) {
    if (!grouped.has(item.order_id)) grouped.set(item.order_id, []);
    grouped.get(item.order_id).push(item);
  }
  return orders.map((order) => mapOrder(order, grouped.get(order.id) || []));
}

async function fetchOrder(client, id, { userId } = {}) {
  const result = userId
    ? await client.query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [id, userId])
    : await client.query('SELECT * FROM orders WHERE id = $1', [id]);
  const row = result.rows[0];
  if (!row) return null;
  return (await attachItems(client, [row]))[0];
}

export function getOrderById(id, options = {}) {
  return fetchOrder(getPool(), id, options);
}

export async function listOrders({ userId, status, search, page = 1, limit = 10 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const offset = (safePage - 1) * safeLimit;
  const clauses = [];
  const params = [];
  const param = (value) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (userId) {
    clauses.push(`o.user_id = ${param(userId)}`);
  }
  if (status && ORDER_STATUSES.includes(status)) {
    clauses.push(`o.status = ${param(status)}`);
  }
  if (search) {
    const searchParam = param(`%${search}%`);
    clauses.push(
      `(o.order_number ILIKE ${searchParam} OR o.customer_name ILIKE ${searchParam} OR o.email ILIKE ${searchParam})`
    );
  }

  const clause = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const totalRow = await one(`SELECT COUNT(*) AS count FROM orders o ${clause}`, params);
  const rows = await many(
    `SELECT o.* FROM orders o ${clause}
     ORDER BY o.created_at DESC
     LIMIT $${params.length + 1}::int OFFSET $${params.length + 2}::int`,
    [...params, safeLimit, offset]
  );

  return {
    items: await attachItems(getPool(), rows),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: totalRow.count,
      totalPages: Math.max(1, Math.ceil(totalRow.count / safeLimit)),
    },
  };
}

export async function createOrder({ user, shipping, items, paymentMethod = 'cod', notes = '' }) {
  return withTransaction(async (client) => {
    const subtotalLines = [];
    let subtotal = 0;

    for (const requested of items) {
      const productResult = await client.query(
        'SELECT * FROM products WHERE id = $1 AND is_active = TRUE FOR UPDATE',
        [requested.productId]
      );
      const raw = productResult.rows[0];
      if (!raw) {
        throw ApiError.badRequest('A product in your cart is no longer available.');
      }

      const product = mapProduct(raw);
      if (product.stock < requested.quantity) {
        throw ApiError.badRequest(
          product.stock === 0
            ? `"${product.title}" is out of stock.`
            : `Only ${product.stock} left of "${product.title}".`
        );
      }

      const stockUpdate = await client.query(
        `UPDATE products
         SET stock = stock - $1, updated_at = NOW()
         WHERE id = $2 AND stock >= $1 AND is_active = TRUE
         RETURNING id`,
        [requested.quantity, product.id]
      );
      if (stockUpdate.rowCount === 0) {
        throw ApiError.badRequest(`"${product.title}" just went out of stock.`);
      }

      subtotal += product.price * requested.quantity;
      subtotalLines.push({
        productId: product.id,
        title: product.title,
        slug: product.slug,
        image: product.images[0] || null,
        price: product.price,
        quantity: requested.quantity,
        size: requested.size || null,
      });
    }

    const roundedSubtotal = roundMoney(subtotal);
    const shippingFee =
      roundedSubtotal >= env.freeShippingThreshold || roundedSubtotal === 0 ? 0 : env.shippingFee;
    const total = roundMoney(roundedSubtotal + shippingFee);
    const orderNumber = `DM-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${randomUUID()
      .slice(0, 4)
      .toUpperCase()}`;

    const orderResult = await client.query(
      `INSERT INTO orders
        (order_number, user_id, customer_name, email, phone, address, city, postal_code, country,
         notes, subtotal, shipping, total, payment_method, status)
       VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9,
         $10, $11, $12, $13, $14, 'pending')
       RETURNING id`,
      [
        orderNumber,
        user.id,
        shipping.fullName,
        shipping.email.toLowerCase().trim(),
        shipping.phone,
        shipping.address,
        shipping.city,
        shipping.postalCode || '',
        shipping.country || 'Pakistan',
        notes?.trim() || '',
        roundedSubtotal,
        shippingFee,
        total,
        paymentMethod,
      ]
    );

    const orderId = orderResult.rows[0].id;
    for (const line of subtotalLines) {
      await client.query(
        `INSERT INTO order_items
          (order_id, product_id, title, slug, image, price, quantity, size)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          orderId,
          line.productId,
          line.title,
          line.slug,
          line.image,
          line.price,
          line.quantity,
          line.size,
        ]
      );
    }

    return fetchOrder(client, orderId);
  });
}

export async function updateOrderStatus(id, status) {
  if (!ORDER_STATUSES.includes(status)) {
    throw ApiError.badRequest('Invalid order status');
  }

  return withTransaction(async (client) => {
    const currentResult = await client.query('SELECT status FROM orders WHERE id = $1 FOR UPDATE', [id]);
    const current = currentResult.rows[0];
    if (!current) return null;
    if (current.status === status) return fetchOrder(client, id);

    // Keep inventory in sync when an order is cancelled or reopened. Products
    // that were since deleted are skipped because their stock no longer exists.
    if (status === 'cancelled') {
      await client.query(
        `UPDATE products p
         SET stock = p.stock + COALESCE((
               SELECT SUM(oi.quantity) FROM order_items oi
               WHERE oi.order_id = $1 AND oi.product_id = p.id
             ), 0),
             updated_at = NOW()
         WHERE p.id IN (
           SELECT product_id FROM order_items
           WHERE order_id = $1 AND product_id IS NOT NULL
         )`,
        [id]
      );
    } else if (current.status === 'cancelled') {
      const itemsResult = await client.query(
        `SELECT product_id, SUM(quantity) AS quantity
         FROM order_items
         WHERE order_id = $1 AND product_id IS NOT NULL
         GROUP BY product_id`,
        [id]
      );

      for (const item of itemsResult.rows) {
        const productResult = await client.query(
          'SELECT title, stock FROM products WHERE id = $1 FOR UPDATE',
          [item.product_id]
        );
        const product = productResult.rows[0];
        if (!product) continue;
        if (product.stock < item.quantity) {
          throw ApiError.badRequest(
            product.stock === 0
              ? `Cannot reopen this order — "${product.title}" is now out of stock.`
              : `Cannot reopen this order — only ${product.stock} left of "${product.title}".`
          );
        }
      }

      await client.query(
        `UPDATE products p
         SET stock = p.stock - COALESCE((
               SELECT SUM(oi.quantity) FROM order_items oi
               WHERE oi.order_id = $1 AND oi.product_id = p.id
             ), 0),
             updated_at = NOW()
         WHERE p.id IN (
           SELECT product_id FROM order_items
           WHERE order_id = $1 AND product_id IS NOT NULL
         )`,
        [id]
      );
    }

    await client.query('UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2', [
      status,
      id,
    ]);

    return fetchOrder(client, id);
  });
}

export const orderStatuses = ORDER_STATUSES;
