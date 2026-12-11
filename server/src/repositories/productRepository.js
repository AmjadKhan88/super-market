import { many, one } from '../db/index.js';
import { slugify } from '../utils/helpers.js';

const parseJsonArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];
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
  const params = [];
  const param = (value) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (!includeInactive) clauses.push('p.is_active = TRUE');
  else if (filters.isActive !== undefined) {
    clauses.push(`p.is_active = ${param(Boolean(filters.isActive))}`);
  }

  if (filters.gender) {
    clauses.push(`p.gender = ${param(filters.gender)}`);
  }
  if (filters.category) {
    clauses.push(`p.category = ${param(filters.category)}`);
  }
  if (filters.featured !== undefined) {
    clauses.push(`p.featured = ${param(Boolean(filters.featured))}`);
  }
  if (filters.onSale) clauses.push('p.compare_price IS NOT NULL AND p.compare_price > p.price');
  if (filters.inStock) clauses.push('p.stock > 0');
  if (filters.search) {
    const search = param(`%${filters.search}%`);
    clauses.push(`(p.title ILIKE ${search} OR p.description ILIKE ${search} OR p.category ILIKE ${search})`);
  }
  if (filters.minPrice != null && filters.minPrice !== '') {
    clauses.push(`p.price >= ${param(Number(filters.minPrice))}`);
  }
  if (filters.maxPrice != null && filters.maxPrice !== '') {
    clauses.push(`p.price <= ${param(Number(filters.maxPrice))}`);
  }

  return {
    clause: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
};

export async function findAllProducts(filters = {}) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(60, Math.max(1, Number(filters.limit) || 12));
  const offset = (page - 1) * limit;
  const sort = SORT_OPTIONS[filters.sort] ? filters.sort : 'featured';
  const includeInactive = Boolean(filters.includeInactive);
  const { clause, params } = buildWhere(filters, { includeInactive });

  const totalRow = await one(`SELECT COUNT(*) AS count FROM products p ${clause}`, params);
  const rows = await many(
    `SELECT p.* FROM products p
     ${clause}
     ORDER BY ${SORT_OPTIONS[sort]}
     LIMIT $${params.length + 1}::int OFFSET $${params.length + 2}::int`,
    [...params, limit, offset]
  );

  const total = totalRow.count;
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

export async function findProductBySlug(slug, { includeInactive = false } = {}) {
  const row = await one(
    `SELECT * FROM products WHERE slug = $1${includeInactive ? '' : ' AND is_active = TRUE'}`,
    [slug]
  );
  return mapProduct(row);
}

export async function findProductById(id, { includeInactive = true } = {}) {
  const row = await one(
    `SELECT * FROM products WHERE id = $1${includeInactive ? '' : ' AND is_active = TRUE'}`,
    [id]
  );
  return mapProduct(row);
}

export async function findProductByTitle(title) {
  return mapProduct(await one('SELECT * FROM products WHERE title = $1', [title]));
}

async function ensureUniqueSlug(title, excludeId = null) {
  const base = slugify(title) || 'product';
  let candidate = base;
  let suffix = 2;

  while (true) {
    const existing = excludeId
      ? await one('SELECT id FROM products WHERE slug = $1 AND id <> $2', [candidate, excludeId])
      : await one('SELECT id FROM products WHERE slug = $1', [candidate]);
    if (!existing) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

export async function createProduct(data) {
  const slug = await ensureUniqueSlug(data.title);
  const now = new Date();

  const row = await one(
    `INSERT INTO products
      (title, slug, description, category, gender, price, compare_price, images, sizes, colors,
       stock, rating, review_count, featured, is_active, created_at, updated_at)
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10::jsonb,
       $11, $12, $13, $14, $15, $16, $17)
     RETURNING id`,
    [
      data.title.trim(),
      slug,
      data.description?.trim() || '',
      data.category.trim(),
      data.gender,
      Number(data.price),
      data.comparePrice == null || data.comparePrice === '' ? null : Number(data.comparePrice),
      JSON.stringify(data.images || []),
      JSON.stringify(data.sizes || []),
      JSON.stringify(data.colors || []),
      Number(data.stock ?? 0),
      Number(data.rating ?? 0),
      Number(data.reviewCount ?? 0),
      Boolean(data.featured),
      data.isActive !== false,
      data.createdAt || now,
      now,
    ]
  );

  return findProductById(row.id);
}

export async function updateProduct(id, data) {
  const current = await one('SELECT * FROM products WHERE id = $1', [id]);
  if (!current) return null;

  const nextTitle = data.title?.trim() || current.title;
  const slug =
    nextTitle !== current.title || !current.slug ? await ensureUniqueSlug(nextTitle, id) : current.slug;

  await one(
    `UPDATE products SET
      title = $1,
      slug = $2,
      description = $3,
      category = $4,
      gender = $5,
      price = $6,
      compare_price = $7,
      images = $8::jsonb,
      sizes = $9::jsonb,
      colors = $10::jsonb,
      stock = $11,
      rating = $12,
      review_count = $13,
      featured = $14,
      is_active = $15,
      updated_at = NOW()
     WHERE id = $16
     RETURNING id`,
    [
      nextTitle,
      slug,
      data.description ?? current.description,
      data.category ?? current.category,
      data.gender ?? current.gender,
      data.price != null ? Number(data.price) : current.price,
      data.comparePrice !== undefined
        ? data.comparePrice === null || data.comparePrice === ''
          ? null
          : Number(data.comparePrice)
        : current.compare_price,
      JSON.stringify(data.images !== undefined ? data.images : current.images || []),
      JSON.stringify(data.sizes !== undefined ? data.sizes : current.sizes || []),
      JSON.stringify(data.colors !== undefined ? data.colors : current.colors || []),
      data.stock != null ? Number(data.stock) : current.stock,
      data.rating != null ? Number(data.rating) : current.rating,
      data.reviewCount != null ? Number(data.reviewCount) : current.review_count,
      data.featured !== undefined ? Boolean(data.featured) : current.featured,
      data.isActive !== undefined ? Boolean(data.isActive) : current.is_active,
      id,
    ]
  );

  return findProductById(id);
}

export async function deleteProduct(id) {
  const row = await one('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
  return Boolean(row);
}

export async function getRelatedProducts(product, limit = 4) {
  const rows = await many(
    `SELECT * FROM products
     WHERE is_active = TRUE AND id <> $1 AND (gender = $2 OR category = $3)
     ORDER BY featured DESC, rating DESC, created_at DESC
     LIMIT $4::int`,
    [product.id, product.gender, product.category, Number(limit)]
  );
  return rows.map(mapProduct);
}

export async function getCatalogMeta({ gender } = {}) {
  const hasGender = ['women', 'men', 'kids', 'unisex'].includes(gender);
  const params = hasGender ? [gender] : [];
  const genderFilter = hasGender ? 'AND gender = $1' : '';

  const [categories, priceRange, genders] = await Promise.all([
    many(
      `SELECT category AS name, COUNT(*) AS count
       FROM products WHERE is_active = TRUE ${genderFilter}
       GROUP BY category ORDER BY category ASC`,
      params
    ),
    one(
      `SELECT MIN(price) AS min, MAX(price) AS max
       FROM products WHERE is_active = TRUE ${genderFilter}`,
      params
    ),
    many(
      `SELECT gender AS name, COUNT(*) AS count
       FROM products WHERE is_active = TRUE GROUP BY gender ORDER BY gender ASC`
    ),
  ]);

  return {
    categories,
    genders,
    priceRange: {
      min: Math.floor(priceRange?.min ?? 0),
      max: Math.ceil(priceRange?.max ?? 0),
    },
  };
}
