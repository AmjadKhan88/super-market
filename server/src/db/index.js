import pg from 'pg';
import { env } from '../config/env.js';
import { SCHEMA } from './schema.js';

const { Pool, types } = pg;

// COUNT(*) and SUM(integer) come back as bigint (int8) and NUMERIC comes back as
// a string in node-postgres. The API contract expects plain numbers.
types.setTypeParser(20, (value) => Number.parseInt(value, 10));
types.setTypeParser(1700, (value) => Number.parseFloat(value));

let pool = null;

const isLocalConnection = (connectionString) => {
  try {
    return ['localhost', '127.0.0.1', '::1'].includes(new URL(connectionString).hostname);
  } catch {
    return false;
  }
};

function createPool() {
  if (!env.databaseUrl) {
    throw new Error(
      'DATABASE_URL is not set. Add your Neon PostgreSQL connection string to server/.env.'
    );
  }

  const config = {
    connectionString: env.databaseUrl,
    max: env.databasePoolMax,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 15_000,
  };

  // Neon requires TLS. Local Postgres usually does not.
  if (env.databaseSsl && !isLocalConnection(env.databaseUrl)) {
    config.ssl = { rejectUnauthorized: false };
  }

  const instance = new Pool(config);
  instance.on('error', (error) => {
    console.error('[db] idle client error:', error.message);
  });
  return instance;
}

export function getPool() {
  if (!pool) pool = createPool();
  return pool;
}

export const query = (text, params = []) => getPool().query(text, params);

export const one = async (text, params = []) => {
  const result = await query(text, params);
  return result.rows[0] ?? null;
};

export const many = async (text, params = []) => {
  const result = await query(text, params);
  return result.rows;
};

export async function withTransaction(fn) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // The original error is more useful than a failed rollback.
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function initDatabase() {
  await query(SCHEMA);
  return getPool();
}

export async function closeDatabase() {
  if (!pool) return;
  const current = pool;
  pool = null;
  await current.end();
}

export function databaseTarget() {
  if (!env.databaseUrl) return 'not configured';
  try {
    const url = new URL(env.databaseUrl);
    return `${url.hostname}${url.pathname}`;
  } catch {
    return 'Neon PostgreSQL';
  }
}
