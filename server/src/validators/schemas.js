import { z } from 'zod';

const email = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Enter a valid email address');

const password = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password is too long')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const registerSchema = z.object({
  name: z.string({ required_error: 'Name is required' }).trim().min(2, 'Name must be at least 2 characters').max(60),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  password,
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60).optional(),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  avatarPublicId: z.string().trim().max(300).nullable().optional(),
});

export const productSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  category: z.string().trim().min(2, 'Category is required').max(60),
  gender: z.enum(['women', 'men', 'kids', 'unisex'], {
    errorMap: () => ({ message: 'Choose women, men, kids or unisex' }),
  }),
  price: z.coerce.number().positive('Price must be greater than 0').max(100000),
  comparePrice: z.union([z.coerce.number().positive(), z.literal(''), z.null()]).optional(),
  images: z.array(z.string().trim().min(1)).max(8).default([]),
  sizes: z.array(z.string().trim().min(1)).max(20).default([]),
  colors: z.array(z.string().trim().min(1)).max(20).default([]),
  stock: z.coerce.number().int().min(0).max(100000),
  rating: z.coerce.number().min(0).max(5).optional(),
  reviewCount: z.coerce.number().int().min(0).optional(),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const updateProductSchema = productSchema.partial();

export const orderItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(20),
  size: z.string().trim().max(20).optional().nullable(),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, 'Your cart is empty').max(50),
  shipping: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(80),
    email,
    phone: z.string().trim().min(7, 'Enter a valid phone number').max(30),
    address: z.string().trim().min(5, 'Address is required').max(300),
    city: z.string().trim().min(2, 'City is required').max(80),
    postalCode: z.string().trim().max(20).optional().default(''),
    country: z.string().trim().min(2).max(80).default('Pakistan'),
  }),
  paymentMethod: z.enum(['cod', 'card']).default('cod'),
  notes: z.string().trim().max(500).optional().default(''),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
});

export const newsletterSchema = z.object({ email });

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  email,
  subject: z.string().trim().min(3, 'Subject is required').max(120),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});
