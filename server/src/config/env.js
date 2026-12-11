import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const SERVER_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

dotenv.config({ path: path.join(SERVER_ROOT, '.env') });

const number = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const boolean = (value, fallback = false) => {
  if (value == null) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: number(process.env.PORT, 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  serverRoot: SERVER_ROOT,
  clientDist: path.resolve(SERVER_ROOT, '../client/dist'),
  databaseUrl: process.env.DATABASE_URL || '',
  databaseSsl: boolean(process.env.DATABASE_SSL, true),
  databasePoolMax: number(process.env.DATABASE_POOL_MAX, 10),
  uploadsDir: path.resolve(SERVER_ROOT, process.env.UPLOADS_DIR || 'uploads'),
  jwt: {
    secret: process.env.JWT_SECRET || 'dine-market-dev-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  admin: {
    name: process.env.ADMIN_NAME || 'Dine Market Admin',
    email: (process.env.ADMIN_EMAIL || 'admin@dinemarket.com').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
  },
  mail: {
    fromName: process.env.MAIL_FROM_NAME || 'Dine Market',
    gmailUser: process.env.GMAIL_USER || '',
    gmailAppPassword: process.env.GMAIL_APP_PASSWORD || '',
    storeEmail: process.env.STORE_EMAIL || process.env.GMAIL_USER || '',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'dine-market',
  },
  uploadMode: (process.env.UPLOAD_MODE || 'auto').toLowerCase(),
  freeShippingThreshold: number(process.env.FREE_SHIPPING_THRESHOLD, 150),
  shippingFee: number(process.env.SHIPPING_FEE, 9.99),
  seedOnStart: boolean(process.env.SEED_ON_START, true),
  storeName: process.env.STORE_NAME || 'Dine Market',
};

export const isMailConfigured = Boolean(env.mail.gmailUser && env.mail.gmailAppPassword);
export const isCloudinaryConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (!process.env.JWT_SECRET) {
  console.warn('[env] JWT_SECRET is not set — using an insecure development secret.');
}
