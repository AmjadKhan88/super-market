import { db } from '../db/index.js';
import { ApiError } from '../utils/ApiError.js';

export const mapUser = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    avatarUrl: row.avatar_url,
    avatarPublicId: row.avatar_public_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const findUserById = (id) => mapUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id));

export const findUserRecordByEmail = (email) =>
  db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase().trim());

export const findUserByEmail = (email) => mapUser(findUserRecordByEmail(email));

export const createUser = ({ name, email, passwordHash, role = 'customer' }) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = findUserRecordByEmail(normalizedEmail);
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name.trim(), normalizedEmail, passwordHash, role);

  return findUserById(info.lastInsertRowid);
};

export const updateUserProfile = (id, { name, avatarUrl, avatarPublicId }) => {
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!current) throw ApiError.notFound('User not found');

  db.prepare(
    `UPDATE users
     SET name = ?, avatar_url = ?, avatar_public_id = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?`
  ).run(
    name?.trim() || current.name,
    avatarUrl !== undefined ? avatarUrl : current.avatar_url,
    avatarPublicId !== undefined ? avatarPublicId : current.avatar_public_id,
    id
  );

  return findUserById(id);
};

export const updateUserPassword = (id, passwordHash) => {
  db.prepare(
    "UPDATE users SET password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?"
  ).run(passwordHash, id);
};

export const countUsers = () => db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
