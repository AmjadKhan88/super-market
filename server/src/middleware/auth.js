import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { findUserById } from '../repositories/userRepository.js';

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export async function requireAuth(req, _res, next) {
  const token = readToken(req);
  if (!token) return next(ApiError.unauthorized('Please sign in to continue'));

  let payload;
  try {
    payload = jwt.verify(token, env.jwt.secret);
  } catch {
    return next(ApiError.unauthorized('Your session has expired. Please sign in again.'));
  }

  try {
    const user = await findUserById(payload.sub);
    if (!user) return next(ApiError.unauthorized('Your session is no longer valid'));
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export async function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (!token) return next();

  try {
    const payload = jwt.verify(token, env.jwt.secret);
    req.user = (await findUserById(payload.sub)) || null;
  } catch {
    req.user = null;
  }
  return next();
}

export function requireAdmin(req, _res, next) {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.role !== 'admin') return next(ApiError.forbidden('Admin access required'));
  return next();
}
