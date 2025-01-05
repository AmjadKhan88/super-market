import { db } from '../db/index.js';

export function subscribeToNewsletter(email) {
  const normalized = String(email).toLowerCase().trim();
  const existing = db.prepare('SELECT * FROM newsletter_subscribers WHERE email = ?').get(normalized);

  if (existing) {
    if (!existing.is_active) {
      db.prepare('UPDATE newsletter_subscribers SET is_active = 1 WHERE id = ?').run(existing.id);
      return { subscriber: { ...existing, is_active: 1 }, isNew: false, reactivated: true };
    }
    return { subscriber: existing, isNew: false, reactivated: false };
  }

  const info = db
    .prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)')
    .run(normalized);
  return {
    subscriber: db.prepare('SELECT * FROM newsletter_subscribers WHERE id = ?').get(info.lastInsertRowid),
    isNew: true,
    reactivated: false,
  };
}

export function listSubscribers() {
  return db
    .prepare('SELECT email, created_at FROM newsletter_subscribers WHERE is_active = 1 ORDER BY created_at DESC')
    .all();
}

export function saveContactMessage({ name, email, subject, message }) {
  const info = db
    .prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
    .run(name.trim(), email.toLowerCase().trim(), subject.trim(), message.trim());
  return {
    id: info.lastInsertRowid,
    name,
    email: email.toLowerCase().trim(),
    subject,
    message,
    createdAt: new Date().toISOString(),
  };
}

export function createPasswordResetToken({ userId, tokenHash, expiresAt }) {
  db.prepare(
    `UPDATE password_reset_tokens
     SET used = 1
     WHERE user_id = ? AND used = 0`
  ).run(userId);

  db.prepare(
    'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)'
  ).run(userId, tokenHash, expiresAt);
}

export function findValidResetToken(tokenHash) {
  return db
    .prepare(
      `SELECT * FROM password_reset_tokens
       WHERE token_hash = ? AND used = 0 AND expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`
    )
    .get(tokenHash);
}

export function markResetTokenUsed(id) {
  db.prepare('UPDATE password_reset_tokens SET used = 1 WHERE id = ?').run(id);
}
