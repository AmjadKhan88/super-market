import { many, one, withTransaction } from '../db/index.js';

export async function subscribeToNewsletter(email) {
  const normalized = String(email).toLowerCase().trim();
  const existing = await one('SELECT * FROM newsletter_subscribers WHERE email = $1', [normalized]);

  if (existing) {
    if (!existing.is_active) {
      const reactivated = await one(
        'UPDATE newsletter_subscribers SET is_active = TRUE WHERE id = $1 RETURNING *',
        [existing.id]
      );
      return { subscriber: reactivated, isNew: false, reactivated: true };
    }
    return { subscriber: existing, isNew: false, reactivated: false };
  }

  const subscriber = await one(
    'INSERT INTO newsletter_subscribers (email) VALUES ($1) RETURNING *',
    [normalized]
  );
  return { subscriber, isNew: true, reactivated: false };
}

export function listSubscribers() {
  return many(
    'SELECT email, created_at FROM newsletter_subscribers WHERE is_active = TRUE ORDER BY created_at DESC'
  );
}

export async function saveContactMessage({ name, email, subject, message }) {
  const row = await one(
    `INSERT INTO contact_messages (name, email, subject, message)
     VALUES ($1, $2, $3, $4)
     RETURNING id, created_at`,
    [name.trim(), email.toLowerCase().trim(), subject.trim(), message.trim()]
  );

  return {
    id: row.id,
    name,
    email: email.toLowerCase().trim(),
    subject,
    message,
    createdAt: row.created_at,
  };
}

export async function createPasswordResetToken({ userId, tokenHash, expiresAt }) {
  return withTransaction(async (client) => {
    await client.query(
      'UPDATE password_reset_tokens SET used = TRUE WHERE user_id = $1 AND used = FALSE',
      [userId]
    );

    await client.query(
      'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [userId, tokenHash, expiresAt]
    );
  });
}

export function findValidResetToken(tokenHash) {
  return one(
    `SELECT * FROM password_reset_tokens
     WHERE token_hash = $1 AND used = FALSE AND expires_at > NOW()`,
    [tokenHash]
  );
}

export async function markResetTokenUsed(id) {
  await one('UPDATE password_reset_tokens SET used = TRUE WHERE id = $1 RETURNING id', [id]);
}
