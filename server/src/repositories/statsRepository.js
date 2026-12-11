import { many, one } from '../db/index.js';

const firstImage = (images) => {
  if (Array.isArray(images)) return images[0] || null;
  try {
    return JSON.parse(images || '[]')[0] || null;
  } catch {
    return null;
  }
};

export async function getDashboardStats() {
  const [totals, recentOrderRows, lowStockRows, salesByMonth, topProducts, statusBreakdown] =
    await Promise.all([
      one(
        `SELECT
          (SELECT COUNT(*) FROM users) AS users,
          (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
          (SELECT COUNT(*) FROM products WHERE is_active = TRUE) AS products,
          (SELECT COUNT(*) FROM orders) AS orders,
          (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pending_orders,
          (SELECT COUNT(*) FROM newsletter_subscribers WHERE is_active = TRUE) AS subscribers,
          (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status <> 'cancelled') AS revenue`
      ),
      many(
        `SELECT o.*,
          (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
         FROM orders o
         ORDER BY o.created_at DESC
         LIMIT 5`
      ),
      many(
        `SELECT id, title, slug, stock, images
         FROM products WHERE is_active = TRUE AND stock <= 5
         ORDER BY stock ASC, title ASC
         LIMIT 6`
      ),
      many(
        `SELECT TO_CHAR(created_at, 'YYYY-MM') AS month,
                COUNT(*) AS orders,
                ROUND(SUM(total), 2) AS revenue
         FROM orders
         WHERE status <> 'cancelled'
         GROUP BY TO_CHAR(created_at, 'YYYY-MM')`
      ),
      many(
        `SELECT oi.title, oi.image, SUM(oi.quantity) AS units,
                ROUND(SUM(oi.price * oi.quantity), 2) AS revenue
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE o.status <> 'cancelled'
         GROUP BY oi.title, oi.image
         ORDER BY units DESC
         LIMIT 5`
      ),
      many('SELECT status, COUNT(*) AS count FROM orders GROUP BY status'),
    ]);

  const normalizedTotals = {
    users: totals.users,
    customers: totals.customers,
    products: totals.products,
    orders: totals.orders,
    pendingOrders: totals.pending_orders,
    subscribers: totals.subscribers,
    revenue: totals.revenue,
  };

  const recentOrders = recentOrderRows.map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    email: row.email,
    total: row.total,
    status: row.status,
    itemCount: row.item_count,
    createdAt: row.created_at,
  }));

  const lowStock = lowStockRows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    stock: row.stock,
    image: firstImage(row.images),
  }));

  // Always return the last six calendar months so the dashboard chart keeps a
  // stable axis even when some (or all) months have no orders.
  const now = new Date();
  const monthlySales = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - index), 1));
    const month = date.toISOString().slice(0, 7);
    const row = salesByMonth.find((entry) => entry.month === month);
    return { month, orders: row?.orders || 0, revenue: row?.revenue || 0 };
  });

  return {
    totals: normalizedTotals,
    recentOrders,
    lowStock,
    monthlySales,
    topProducts,
    statusBreakdown,
  };
}

export async function markContactMessageRead(id) {
  const row = await one(
    'UPDATE contact_messages SET is_read = TRUE WHERE id = $1 RETURNING *',
    [id]
  );
  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  };
}

export async function getAdminMessages({ page = 1, limit = 20 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const offset = (safePage - 1) * safeLimit;

  const [totalRow, rows] = await Promise.all([
    one('SELECT COUNT(*) AS count FROM contact_messages'),
    many(
      'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT $1::int OFFSET $2::int',
      [safeLimit, offset]
    ),
  ]);

  const items = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  }));

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: totalRow.count,
      totalPages: Math.max(1, Math.ceil(totalRow.count / safeLimit)),
    },
  };
}
