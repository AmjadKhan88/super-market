import { randomUUID } from 'node:crypto';
import { db } from '../db/index.js';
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

function attachItems(orders) {
  if (!orders.length) return orders;
  const ids = orders.map((order) => order.id);
  const placeholders = ids.map(() => '?').join(',');
  const itemRows = db
    .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`)
    .all(...ids);
  const grouped = new Map();
  for (const item of itemRows) {
    if (!grouped.has(item.order_id)) grouped.set(item.order_id, []);
    grouped.get(item.order_id).push(item);
  }
  return orders.map((order) => mapOrder(order, grouped.get(order.id) || []));
}

export function getOrderById(id, { userId } = {}) {
  const row = userId
    ? db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(id, userId)
    : db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!row) return null;
  return attachItems([row])[0];
}

export function listOrders({ userId, status, search, page = 1, limit = 10 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const offset = (safePage - 1) * safeLimit;
  const clauses = [];
  const params = {};

  if (userId) {
    clauses.push('o.user_id = @userId');
    params.userId = userId;
  }
  if (status && ORDER_STATUSES.includes(status)) {
    clauses.push('o.status = @status');
    params.status = status;
  }
  if (search) {
    clauses.push('(o.order_number LIKE @search OR o.customer_name LIKE @search OR o.email LIKE @search)');
    params.search = `%${search}%`;
  }

  const clause = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) AS count FROM orders o ${clause}`).get(params).count;
  const rows = db
    .prepare(
      `SELECT o.* FROM orders o ${clause}
       ORDER BY o.created_at DESC
       LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit: safeLimit, offset });

  return {
    items: attachItems(rows),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

export function createOrder({ user, shipping, items, paymentMethod = 'cod', notes = '' }) {
  const transaction = db.transaction(() => {
    const subtotalLines = [];
    let subtotal = 0;

    const getProduct = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1');
    const decreaseStock = db.prepare(
      `UPDATE products
       SET stock = stock - @quantity, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = @id AND stock >= @quantity AND is_active = 1`
    );

    for (const requested of items) {
      const raw = getProduct.get(requested.productId);
      if (!raw) {
        throw ApiError.badRequest(`A product in your cart is no longer available.`);
      }
      const product = mapProduct(raw);
      if (product.stock < requested.quantity) {
        throw ApiError.badRequest(
          product.stock === 0
            ? `"${product.title}" is out of stock.`
            : `Only ${product.stock} left of "${product.title}".`
        );
      }

      const stockUpdate = decreaseStock.run({
        id: product.id,
        quantity: requested.quantity,
      });
      if (stockUpdate.changes === 0) {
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

    const orderInfo = db
      .prepare(
        `INSERT INTO orders
          (order_number, user_id, customer_name, email, phone, address, city, postal_code, country,
           notes, subtotal, shipping, total, payment_method, status)
         VALUES
          (@orderNumber, @userId, @customerName, @email, @phone, @address, @city, @postalCode, @country,
           @notes, @subtotal, @shipping, @total, @paymentMethod, 'pending')`
      )
      .run({
        orderNumber,
        userId: user.id,
        customerName: shipping.fullName,
        email: shipping.email.toLowerCase().trim(),
        phone: shipping.phone,
        address: shipping.address,
        city: shipping.city,
        postalCode: shipping.postalCode || '',
        country: shipping.country || 'Pakistan',
        notes: notes?.trim() || '',
        subtotal: roundedSubtotal,
        shipping: shippingFee,
        total,
        paymentMethod,
      });

    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, title, slug, image, price, quantity, size)
       VALUES (@orderId, @productId, @title, @slug, @image, @price, @quantity, @size)`
    );
    for (const line of subtotalLines) {
      insertItem.run({ orderId: orderInfo.lastInsertRowid, ...line });
    }

    return getOrderById(orderInfo.lastInsertRowid);
  });

  return transaction();
}

export function updateOrderStatus(id, status) {
  if (!ORDER_STATUSES.includes(status)) {
    throw ApiError.badRequest('Invalid order status');
  }

  const transaction = db.transaction(() => {
    const current = db.prepare('SELECT status FROM orders WHERE id = ?').get(id);
    if (!current) return null;
    if (current.status === status) return getOrderById(id);

    // Keep inventory in sync when an order is cancelled or reopened. Products
    // that were since deleted are skipped because their stock no longer exists.
    if (status === 'cancelled') {
      db.prepare(
        `UPDATE products
         SET stock = stock + COALESCE((
               SELECT SUM(oi.quantity) FROM order_items oi
               WHERE oi.order_id = ? AND oi.product_id = products.id
             ), 0),
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id IN (SELECT product_id FROM order_items WHERE order_id = ? AND product_id IS NOT NULL)`
      ).run(id, id);
    } else if (current.status === 'cancelled') {
      const items = db
        .prepare('SELECT product_id, SUM(quantity) AS quantity FROM order_items WHERE order_id = ? AND product_id IS NOT NULL GROUP BY product_id')
        .all(id);

      for (const item of items) {
        const product = db
          .prepare('SELECT title, stock FROM products WHERE id = ?')
          .get(item.product_id);
        if (!product) continue;
        if (product.stock < item.quantity) {
          throw ApiError.badRequest(
            product.stock === 0
              ? `Cannot reopen this order — "${product.title}" is now out of stock.`
              : `Cannot reopen this order — only ${product.stock} left of "${product.title}".`
          );
        }
      }

      db.prepare(
        `UPDATE products
         SET stock = stock - COALESCE((
               SELECT SUM(oi.quantity) FROM order_items oi
               WHERE oi.order_id = ? AND oi.product_id = products.id
             ), 0),
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id IN (SELECT product_id FROM order_items WHERE order_id = ? AND product_id IS NOT NULL)`
      ).run(id, id);
    }

    db.prepare(
      "UPDATE orders SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?"
    ).run(status, id);

    return getOrderById(id);
  });

  return transaction();
}

export const orderStatuses = ORDER_STATUSES;
