import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseProductFilters } from '../utils/productQuery.js';
import {
  createProduct as createProductRecord,
  deleteProduct,
  findAllProducts,
  findProductById,
  findProductBySlug,
  getCatalogMeta,
  getRelatedProducts,
  updateProduct as updateProductRecord,
} from '../repositories/productRepository.js';

const assertValidPricing = (price, comparePrice) => {
  if (comparePrice != null && Number(comparePrice) <= Number(price)) {
    throw ApiError.badRequest('Compare-at price must be greater than the regular price');
  }
};

export const getProducts = asyncHandler(async (req, res) => {
  const filters = parseProductFilters(req.query);
  const result = await findAllProducts(filters);
  res.json({ success: true, data: result.items, pagination: result.pagination });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await findProductBySlug(req.params.slug);
  if (!product) throw ApiError.notFound('That product could not be found');
  const related = await getRelatedProducts(product, 4);
  res.json({ success: true, data: product, related });
});

export const getFilters = asyncHandler(async (req, res) => {
  const data = await getCatalogMeta({ gender: req.query.gender });
  res.json({ success: true, data });
});

export const createProduct = asyncHandler(async (req, res) => {
  const { price, comparePrice } = req.body;
  assertValidPricing(price, comparePrice);

  const product = await createProductRecord(req.body);
  res.status(201).json({ success: true, message: 'Product created', data: product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const current = await findProductById(req.params.id);
  if (!current) throw ApiError.notFound('Product not found');

  const nextPrice = req.body.price != null ? req.body.price : current.price;
  const nextCompare =
    req.body.comparePrice !== undefined
      ? req.body.comparePrice === '' || req.body.comparePrice === null
        ? null
        : req.body.comparePrice
      : current.comparePrice;
  assertValidPricing(nextPrice, nextCompare);

  const product = await updateProductRecord(current.id, req.body);
  res.json({ success: true, message: 'Product updated', data: product });
});

export const removeProduct = asyncHandler(async (req, res) => {
  const product = await findProductById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');

  await deleteProduct(product.id);
  res.json({ success: true, message: 'Product deleted' });
});
