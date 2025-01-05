import { db } from '../db/index.js';

export function getDashboardStats() {
  const totals = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM users WHERE role = 'customer') AS customers,
        (SELECT COUNT(*) FROM products WHERE is_active = 1) AS products,
        (SELECT COUNT(*) FROM orders) AS orders,
        (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pendingOrders,
        (SELECT COUNT(*) FROM newsletter_subscribers WHERE is_active = 1) AS subscribers,
        (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'cancelled') AS revenue`
    )
    .get();

  const recentOrders = db
    .prepare(
      `SELECT o.*,
        (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o
       ORDER BY o.created_at DESC
       LIMIT 5`
    )
    .all()
    .map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      customerName: row.customer_name,
      email: row.email,
      total: row.total,
      status: row.status,
      itemCount: row.item_count,
      createdAt: row.created_at,
    }));

  const lowStock = db
    .prepare(
      `SELECT id, title, slug, stock, images
       FROM products WHERE is_active = 1 AND stock <= 5
       ORDER BY stock ASC, title ASC
       LIMIT 6`
    )
    .all()
    .map((row) => {
      let image = null;
      try {
        image = JSON.parse(row.images || '[]')[0] || null;
      } catch {
        image = null;
      }
      return { id: row.id, title: row.title, slug: row.slug, stock: row.stock, image };
    });

  const salesByMonth = db
    .prepare(
      `SELECT strftime('%Y-%m', created_at) AS month,
              COUNT(*) AS orders,
              ROUND(SUM(total), 2) AS revenue
       FROM orders
       WHERE status != 'cancelled'
       GROUP BY month`
    )
    .all();

  // Always return the last six calendar months so the dashboard chart keeps a
  // stable axis even when some (or all) months have no orders.
  const now = new Date();
  const monthlySales = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - index), 1));
    const month = date.toISOString().slice(0, 7);
    const row = salesByMonth.find((entry) => entry.month === month);
    return { month, orders: row?.orders || 0, revenue: row?.revenue || 0 };
  });

  const topProducts = db
    .prepare(
      `SELECT oi.title, oi.image, SUM(oi.quantity) AS units, ROUND(SUM(oi.price * oi.quantity), 2) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status != 'cancelled'
       GROUP BY oi.title, oi.image
       ORDER BY units DESC
       LIMIT 5`
    )
    .all();

  const statusBreakdown = db
    .prepare(`SELECT status, COUNT(*) AS count FROM orders GROUP BY status`)
    .all();

  return { totals, recentOrders, lowStock, monthlySales, topProducts, statusBreakdown };
}

export function markContactMessageRead(id) {
  const result = db.prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').run(id);
  if (result.changes === 0) return null;

  const row = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id);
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

export function getAdminMessages({ page = 1, limit = 20 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const offset = (safePage - 1) * safeLimit;
  const total = db.prepare('SELECT COUNT(*) AS count FROM contact_messages').get().count;
  const items = db
    .prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT ? OFFSET ?')
    .all(safeLimit, offset)
    .map((row) => ({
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
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}
