import { db } from '../db/index.js';
import { slugify } from '../utils/helpers.js';

const parseJsonArray = (value) => {
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const mapProduct = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    category: row.category,
    gender: row.gender,
    price: row.price,
    comparePrice: row.compare_price ?? null,
    images: parseJsonArray(row.images),
    sizes: parseJsonArray(row.sizes),
    colors: parseJsonArray(row.colors),
    stock: row.stock,
    inStock: row.stock > 0,
    rating: row.rating,
    reviewCount: row.review_count,
    featured: Boolean(row.featured),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const SORT_OPTIONS = {
  featured: 'p.featured DESC, p.created_at DESC',
  newest: 'p.created_at DESC',
  oldest: 'p.created_at ASC',
  'price-asc': 'p.price ASC',
  'price-desc': 'p.price DESC',
  rating: 'p.rating DESC, p.review_count DESC',
  popular: 'p.review_count DESC, p.rating DESC',
  name: 'p.title ASC',
};

const buildWhere = (filters = {}, { includeInactive = false } = {}) => {
  const clauses = [];
  const params = {};

  if (!includeInactive) clauses.push('p.is_active = 1');
  else if (filters.isActive !== undefined) {
    clauses.push('p.is_active = @isActive');
    params.isActive = filters.isActive ? 1 : 0;
  }

  if (filters.gender) {
    clauses.push('p.gender = @gender');
    params.gender = filters.gender;
  }
  if (filters.category) {
    clauses.push('p.category = @category');
    params.category = filters.category;
  }
  if (filters.featured !== undefined) {
    clauses.push('p.featured = @featured');
    params.featured = filters.featured ? 1 : 0;
  }
  if (filters.onSale) clauses.push('p.compare_price IS NOT NULL AND p.compare_price > p.price');
  if (filters.inStock) clauses.push('p.stock > 0');
  if (filters.search) {
    clauses.push('(p.title LIKE @search OR p.description LIKE @search OR p.category LIKE @search)');
    params.search = `%${filters.search}%`;
  }
  if (filters.minPrice != null && filters.minPrice !== '') {
    clauses.push('p.price >= @minPrice');
    params.minPrice = Number(filters.minPrice);
  }
  if (filters.maxPrice != null && filters.maxPrice !== '') {
    clauses.push('p.price <= @maxPrice');
    params.maxPrice = Number(filters.maxPrice);
  }

  return {
    clause: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
};

export function findAllProducts(filters = {}) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(60, Math.max(1, Number(filters.limit) || 12));
  const offset = (page - 1) * limit;
  const sort = SORT_OPTIONS[filters.sort] ? filters.sort : 'featured';
  const includeInactive = Boolean(filters.includeInactive);
  const { clause, params } = buildWhere(filters, { includeInactive });

  const total = db.prepare(`SELECT COUNT(*) AS count FROM products p ${clause}`).get(params).count;
  const rows = db
    .prepare(
      `SELECT p.* FROM products p
       ${clause}
       ORDER BY ${SORT_OPTIONS[sort]}
       LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit, offset });

  return {
    items: rows.map(mapProduct),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export function findProductBySlug(slug, { includeInactive = false } = {}) {
  const row = db
    .prepare(`SELECT * FROM products WHERE slug = ?${includeInactive ? '' : ' AND is_active = 1'}`)
    .get(slug);
  return mapProduct(row);
}

export function findProductById(id, { includeInactive = true } = {}) {
  const row = db
    .prepare(`SELECT * FROM products WHERE id = ?${includeInactive ? '' : ' AND is_active = 1'}`)
    .get(id);
  return mapProduct(row);
}

export function findProductByTitle(title) {
  return mapProduct(db.prepare('SELECT * FROM products WHERE title = ?').get(title));
}

function ensureUniqueSlug(title, excludeId = null) {
  const base = slugify(title) || 'product';
  let candidate = base;
  let suffix = 2;
  const statement = excludeId
    ? db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?')
    : db.prepare('SELECT id FROM products WHERE slug = ?');

  while (excludeId ? statement.get(candidate, excludeId) : statement.get(candidate)) {
    candidate = `${base}-${suffix++}`;
  }
  return candidate;
}

export function createProduct(data) {
  const slug = ensureUniqueSlug(data.title);
  const now = new Date().toISOString();

  const info = db
    .prepare(
      `INSERT INTO products
        (title, slug, description, category, gender, price, compare_price, images, sizes, colors,
         stock, rating, review_count, featured, is_active, created_at, updated_at)
       VALUES
        (@title, @slug, @description, @category, @gender, @price, @comparePrice, @images, @sizes, @colors,
         @stock, @rating, @reviewCount, @featured, @isActive, @createdAt, @updatedAt)`
    )
    .run({
      title: data.title.trim(),
      slug,
      description: data.description?.trim() || '',
      category: data.category.trim(),
      gender: data.gender,
      price: Number(data.price),
      comparePrice: data.comparePrice == null || data.comparePrice === '' ? null : Number(data.comparePrice),
      images: JSON.stringify(data.images || []),
      sizes: JSON.stringify(data.sizes || []),
      colors: JSON.stringify(data.colors || []),
      stock: Number(data.stock ?? 0),
      rating: Number(data.rating ?? 0),
      reviewCount: Number(data.reviewCount ?? 0),
      featured: data.featured ? 1 : 0,
      isActive: data.isActive === false ? 0 : 1,
      createdAt: data.createdAt || now,
      updatedAt: now,
    });

  return findProductById(info.lastInsertRowid);
}

export function updateProduct(id, data) {
  const current = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!current) return null;

  const nextTitle = data.title?.trim() || current.title;
  const slug =
    nextTitle !== current.title || !current.slug ? ensureUniqueSlug(nextTitle, id) : current.slug;

  db.prepare(
    `UPDATE products SET
      title = @title,
      slug = @slug,
      description = @description,
      category = @category,
      gender = @gender,
      price = @price,
      compare_price = @comparePrice,
      images = @images,
      sizes = @sizes,
      colors = @colors,
      stock = @stock,
      rating = @rating,
      review_count = @reviewCount,
      featured = @featured,
      is_active = @isActive,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = @id`
  ).run({
    id,
    title: nextTitle,
    slug,
    description: data.description ?? current.description,
    category: data.category ?? current.category,
    gender: data.gender ?? current.gender,
    price: data.price != null ? Number(data.price) : current.price,
    comparePrice:
      data.comparePrice !== undefined
        ? data.comparePrice === null || data.comparePrice === ''
          ? null
          : Number(data.comparePrice)
        : current.compare_price,
    images: data.images ? JSON.stringify(data.images) : current.images,
    sizes: data.sizes ? JSON.stringify(data.sizes) : current.sizes,
    colors: data.colors ? JSON.stringify(data.colors) : current.colors,
    stock: data.stock != null ? Number(data.stock) : current.stock,
    rating: data.rating != null ? Number(data.rating) : current.rating,
    reviewCount: data.reviewCount != null ? Number(data.reviewCount) : current.review_count,
    featured: data.featured !== undefined ? (data.featured ? 1 : 0) : current.featured,
    isActive: data.isActive !== undefined ? (data.isActive ? 1 : 0) : current.is_active,
  });

  return findProductById(id);
}

export function deleteProduct(id) {
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return info.changes > 0;
}

export function getRelatedProducts(product, limit = 4) {
  const rows = db
    .prepare(
      `SELECT * FROM products
       WHERE is_active = 1 AND id != ? AND (gender = ? OR category = ?)
       ORDER BY featured DESC, rating DESC, created_at DESC
       LIMIT ?`
    )
    .all(product.id, product.gender, product.category, Number(limit));
  return rows.map(mapProduct);
}

export function getCatalogMeta({ gender } = {}) {
  const hasGender = ['women', 'men', 'kids', 'unisex'].includes(gender);
  const params = hasGender ? { gender } : {};
  const genderFilter = hasGender ? 'AND gender = @gender' : '';

  const categories = db
    .prepare(
      `SELECT category AS name, COUNT(*) AS count
       FROM products WHERE is_active = 1 ${genderFilter}
       GROUP BY category ORDER BY category ASC`
    )
    .all(params);

  const priceRange = db
    .prepare(
      `SELECT MIN(price) AS min, MAX(price) AS max
       FROM products WHERE is_active = 1 ${genderFilter}`
    )
    .get(params);

  const genders = db
    .prepare(
      `SELECT gender AS name, COUNT(*) AS count
       FROM products WHERE is_active = 1 GROUP BY gender ORDER BY gender ASC`
    )
    .all();

  return {
    categories,
    genders,
    priceRange: {
      min: Math.floor(priceRange.min ?? 0),
      max: Math.ceil(priceRange.max ?? 0),
    },
  };
}
