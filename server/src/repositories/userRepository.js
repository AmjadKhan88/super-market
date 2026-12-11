import { one } from '../db/index.js';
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

export const findUserById = async (id) =>
  mapUser(await one('SELECT * FROM users WHERE id = $1', [id]));

export const findUserRecordByEmail = (email) =>
  one('SELECT * FROM users WHERE email = $1', [String(email).toLowerCase().trim()]);

export const findUserByEmail = async (email) => mapUser(await findUserRecordByEmail(email));

export const createUser = async ({ name, email, passwordHash, role = 'customer' }) => {
  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await findUserRecordByEmail(normalizedEmail);
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const row = await one(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [name.trim(), normalizedEmail, passwordHash, role]
  );

  return findUserById(row.id);
};

export const updateUserProfile = async (id, { name, avatarUrl, avatarPublicId }) => {
  const current = await one('SELECT * FROM users WHERE id = $1', [id]);
  if (!current) throw ApiError.notFound('User not found');

  await one(
    `UPDATE users
     SET name = $1, avatar_url = $2, avatar_public_id = $3, updated_at = NOW()
     WHERE id = $4
     RETURNING id`,
    [
      name?.trim() || current.name,
      avatarUrl !== undefined ? avatarUrl : current.avatar_url,
      avatarPublicId !== undefined ? avatarPublicId : current.avatar_public_id,
      id,
    ]
  );

  return findUserById(id);
};

export const updateUserPassword = async (id, passwordHash) => {
  await one(
    'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2 RETURNING id',
    [passwordHash, id]
  );
};

export const countUsers = async () => {
  const row = await one('SELECT COUNT(*) AS count FROM users');
  return row.count;
};
