import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { closeDatabase, initDatabase, one } from './index.js';
import { createUser, findUserRecordByEmail } from '../repositories/userRepository.js';
import {
  createProduct,
  findProductByTitle,
} from '../repositories/productRepository.js';
import { createOrder, updateOrderStatus } from '../repositories/orderRepository.js';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const img = (id, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

const products = [
  // ── Women ────────────────────────────────────────────────────────────────
  {
    title: 'Sculpted Linen Midi Dress',
    description:
      'A softly structured midi dress cut from breathable linen-blend fabric. A nipped waist and full skirt make it an effortless choice for warm days and long evenings.',
    category: 'Dresses',
    gender: 'women',
    price: 128,
    comparePrice: 160,
    stock: 24,
    rating: 4.8,
    reviewCount: 128,
    featured: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Sand', 'Ivory'],
    images: [img('photo-1595777457583-95e059d581b8'), img('photo-1496747611176-843222e1e57c')],
  },
  {
    title: 'Cloud-Soft Ribbed Tank',
    description:
      'A second-skin ribbed tank with a clean neckline and just the right amount of stretch. Layer it or wear it on its own.',
    category: 'Tops',
    gender: 'women',
    price: 34,
    comparePrice: null,
    stock: 60,
    rating: 4.6,
    reviewCount: 86,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Cloud', 'Black'],
    images: [img('photo-1469334031218-e382a71b716b'), img('photo-1524504388940-b1c1722653e1')],
  },
  {
    title: 'Oversized Poplin Shirt',
    description:
      'Crisp cotton poplin with an easy, oversized cut. Wear it buttoned, open over a tank, or knotted at the waist.',
    category: 'Tops',
    gender: 'women',
    price: 64,
    comparePrice: null,
    stock: 4,
    rating: 4.7,
    reviewCount: 74,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['White', 'Sky'],
    images: [img('photo-1490481651871-ab68de25d43d'), img('photo-1487222477894-8943e31ef7b2')],
  },
  {
    title: 'Everyday Wide-Leg Trousers',
    description:
      'High-rise, wide-leg trousers with a fluid drape and tailored waistband. The kind of piece that works from Monday to Sunday.',
    category: 'Bottoms',
    gender: 'women',
    price: 82,
    comparePrice: null,
    stock: 32,
    rating: 4.5,
    reviewCount: 52,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Oat', 'Black'],
    images: [img('photo-1594633312681-425c7b97ccd1'), img('photo-1483985988355-763728e1935b')],
  },
  {
    title: 'Belted Utility Jacket',
    description:
      'A modern take on the classic utility jacket, with a removable belt, roomy pockets and a relaxed silhouette.',
    category: 'Outerwear',
    gender: 'women',
    price: 148,
    comparePrice: 180,
    stock: 18,
    rating: 4.9,
    reviewCount: 210,
    featured: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Olive', 'Sand'],
    images: [img('photo-1515886657613-9f3515b0c78f'), img('photo-1554568218-0f1715e72254')],
  },
  {
    title: 'Silk-Feel Slip Skirt',
    description:
      'A bias-cut slip skirt with a liquid drape and subtle sheen. Dresses up with heels or down with a knit and sneakers.',
    category: 'Bottoms',
    gender: 'women',
    price: 76,
    comparePrice: null,
    stock: 27,
    rating: 4.4,
    reviewCount: 41,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Mocha', 'Black'],
    images: [img('photo-1572804013309-59a88b7e92f1'), img('photo-1509631179647-0177331693ae')],
  },
  {
    title: 'The Everyday Tote',
    description:
      'A generous, structured tote in pebbled vegan leather. Fits a laptop, a water bottle and everything in between.',
    category: 'Accessories',
    gender: 'women',
    price: 92,
    comparePrice: null,
    stock: 40,
    rating: 4.7,
    reviewCount: 65,
    sizes: ['One Size'],
    colors: ['Tan', 'Black'],
    images: [img('photo-1548036328-c9fa89d128fa')],
  },
  {
    title: 'Minimal Square Sunglasses',
    description:
      'Slim acetate frames with UV400 protection. A quietly confident finishing touch for every outfit.',
    category: 'Accessories',
    gender: 'women',
    price: 48,
    comparePrice: null,
    stock: 50,
    rating: 4.3,
    reviewCount: 30,
    sizes: ['One Size'],
    colors: ['Tortoise', 'Black'],
    images: [img('photo-1572635196237-14b3f281503f'), img('photo-1511499767150-a48a237f0083')],
  },
  {
    title: 'Studio Knit Sweatshirt',
    description:
      'A relaxed crewneck sweatshirt in a brushed cotton knit. Soft enough for off-duty days, clean enough for the studio.',
    category: 'Tops',
    gender: 'women',
    price: 68,
    comparePrice: null,
    stock: 35,
    rating: 4.6,
    reviewCount: 58,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Charcoal', 'Cream'],
    images: [img('photo-1566206091558-7f218b696731'), img('photo-1534528741775-53994a69daeb')],
  },

  // ── Men ──────────────────────────────────────────────────────────────────
  {
    title: 'Heavyweight Cotton Tee',
    description:
      'Built from 240gsm combed cotton with a boxy, modern fit. Substantial enough to stand on its own, soft enough to live in.',
    category: 'T-Shirts',
    gender: 'men',
    price: 32,
    comparePrice: null,
    stock: 80,
    rating: 4.8,
    reviewCount: 240,
    featured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Black', 'Sage'],
    images: [img('photo-1521572163474-6864f9cf17ab'), img('photo-1576566588028-4147f3842f27')],
  },
  {
    title: 'Relaxed Oxford Shirt',
    description:
      'A wear-anywhere Oxford shirt with a relaxed collar and a soft, broken-in finish. Tuck it, layer it, live in it.',
    category: 'Shirts',
    gender: 'men',
    price: 69,
    comparePrice: null,
    stock: 28,
    rating: 4.7,
    reviewCount: 96,
    featured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Blue', 'White'],
    images: [img('photo-1602810318383-e386cc2a3ccf'), img('photo-1596755094514-f87e34085b2c')],
  },
  {
    title: 'Moto Leather Jacket',
    description:
      'A forever piece in supple leather with asymmetric zip detailing and a tailored moto silhouette. Better with age.',
    category: 'Outerwear',
    gender: 'men',
    price: 240,
    comparePrice: 290,
    stock: 12,
    rating: 4.9,
    reviewCount: 184,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black'],
    images: [img('photo-1551028719-00167b16eac5'), img('photo-1591047139829-d91aecb6caea')],
  },
  {
    title: 'Straight-Leg Selvedge Jeans',
    description:
      'Rigid selvedge denim in a classic straight leg. Cut with a comfortable rise and finished with tonal stitching.',
    category: 'Bottoms',
    gender: 'men',
    price: 98,
    comparePrice: null,
    stock: 22,
    rating: 4.6,
    reviewCount: 130,
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: ['Indigo'],
    images: [img('photo-1542272604-787c3835535d')],
  },
  {
    title: 'Tailored Wool Blazer',
    description:
      'A single-breasted blazer in a soft wool blend. Half-lined for comfort, with clean shoulders that dress up denim or trousers.',
    category: 'Outerwear',
    gender: 'men',
    price: 189,
    comparePrice: null,
    stock: 15,
    rating: 4.8,
    reviewCount: 72,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Charcoal', 'Navy'],
    images: [img('photo-1617137968427-85924c800a22'), img('photo-1507003211169-0a1dd7228f2d')],
  },
  {
    title: 'Essential Crew Neck',
    description:
      'A lightweight crew-neck tee with a close fit and a smooth hand feel. The base layer your wardrobe actually needs.',
    category: 'T-Shirts',
    gender: 'men',
    price: 44,
    comparePrice: null,
    stock: 60,
    rating: 4.5,
    reviewCount: 61,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Black', 'Stone'],
    images: [img('photo-1488161628813-04466f872be2')],
  },
  {
    title: 'Pleated Chino Trousers',
    description:
      'Relaxed, single-pleat chinos with a tapered leg. An easy upgrade for workdays and weekends alike.',
    category: 'Bottoms',
    gender: 'men',
    price: 78,
    comparePrice: null,
    stock: 3,
    rating: 4.4,
    reviewCount: 39,
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: ['Sand', 'Navy'],
    images: [img('photo-1516826957135-700dedea698c')],
  },
  {
    title: 'North Star Backpack',
    description:
      'A clean, commuter-ready backpack with a padded laptop sleeve, water-resistant shell and just enough organisation.',
    category: 'Accessories',
    gender: 'men',
    price: 110,
    comparePrice: null,
    stock: 26,
    rating: 4.7,
    reviewCount: 88,
    sizes: ['One Size'],
    colors: ['Black'],
    images: [img('photo-1553062407-98eeb64c6a62')],
  },
  {
    title: 'Court Low Sneakers',
    description:
      'A minimal leather court sneaker with a cushioned insole and a grippy gum sole. Clean lines, all-day comfort.',
    category: 'Accessories',
    gender: 'men',
    price: 96,
    comparePrice: null,
    stock: 45,
    rating: 4.6,
    reviewCount: 154,
    featured: true,
    sizes: ['40', '41', '42', '43', '44', '45'],
    colors: ['White / Gum'],
    images: [img('photo-1549298916-b41d501d3772'), img('photo-1600185365483-26d7a4cc7519')],
  },

  // ── Kids ─────────────────────────────────────────────────────────────────
  {
    title: 'Little Explorer Graphic Tee',
    description:
      'A soft organic-cotton tee with a playful print that survives every adventure — and the wash.',
    category: 'Boys',
    gender: 'kids',
    price: 26,
    comparePrice: null,
    stock: 40,
    rating: 4.5,
    reviewCount: 22,
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: ['White', 'Sand'],
    images: [img('photo-1519457431-44ccd64a579b'), img('photo-1522771739844-6a9f6d5f14af')],
  },
  {
    title: 'Mini Denim Jacket',
    description:
      'A tiny take on a classic. Washed denim, snap buttons and room to move — made for playgrounds and photos.',
    category: 'Outerwear',
    gender: 'kids',
    price: 58,
    comparePrice: 72,
    stock: 16,
    rating: 4.7,
    reviewCount: 34,
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: ['Denim'],
    images: [img('photo-1503454537195-1dcabb73ffb9'), img('photo-1471286174890-9c112ffca5b4')],
  },
  {
    title: 'Soft Cotton Joggers',
    description:
      'Pull-on joggers in brushed cotton jersey. Gentle waistband, roomy pockets and cuffs that stay put.',
    category: 'Bottoms',
    gender: 'kids',
    price: 34,
    comparePrice: null,
    stock: 38,
    rating: 4.4,
    reviewCount: 18,
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: ['Heather', 'Navy'],
    images: [img('photo-1491013516836-7db643ee125a'), img('photo-1518831959646-742c3a14ebf7')],
  },
  {
    title: 'Rainbow Knit Sweater',
    description:
      'A cheerful cotton-knit sweater with a soft hand feel. Bright enough to win the morning outfit debate.',
    category: 'Tops',
    gender: 'kids',
    price: 42,
    comparePrice: null,
    stock: 0,
    rating: 4.8,
    reviewCount: 26,
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: ['Multi'],
    images: [img('photo-1543854589-fdd815f176e0'), img('photo-1519238263530-99bdd11df2ea')],
  },
  {
    title: 'Sunday Best Dress',
    description:
      'A twirl-ready dress in soft cotton with a simple button back. Easy to dress up, comfortable enough for all day.',
    category: 'Girls',
    gender: 'kids',
    price: 54,
    comparePrice: null,
    stock: 21,
    rating: 4.6,
    reviewCount: 31,
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: ['Rose', 'Cream'],
    images: [img('photo-1522771739844-6a9f6d5f14af'), img('photo-1503454537195-1dcabb73ffb9')],
  },
  {
    title: 'Playground Sneakers',
    description:
      'Lightweight, flexible sneakers with a secure strap and a cushioned footbed. Built for running everywhere.',
    category: 'Shoes',
    gender: 'kids',
    price: 48,
    comparePrice: null,
    stock: 30,
    rating: 4.5,
    reviewCount: 27,
    sizes: ['28', '30', '32', '34', '35'],
    colors: ['White / Blue'],
    images: [img('photo-1600185365483-26d7a4cc7519'), img('photo-1595950653106-6c9ebd614d3a')],
  },

  // ── Unisex ───────────────────────────────────────────────────────────────
  {
    title: 'Heritage Chronograph Watch',
    description:
      'A refined everyday watch with a brushed steel case, leather strap and reliable quartz movement. Understated by design.',
    category: 'Accessories',
    gender: 'unisex',
    price: 145,
    comparePrice: null,
    stock: 14,
    rating: 4.8,
    reviewCount: 73,
    featured: true,
    sizes: ['One Size'],
    colors: ['Silver / Brown'],
    images: [img('photo-1523170335258-f5ed11844a49')],
  },
  {
    title: 'Retro Round Sunglasses',
    description:
      'Slim metal frames with tinted lenses and full UV protection. A little retro, a lot easy to wear.',
    category: 'Accessories',
    gender: 'unisex',
    price: 55,
    comparePrice: null,
    stock: 33,
    rating: 4.4,
    reviewCount: 46,
    sizes: ['One Size'],
    colors: ['Black', 'Gold'],
    images: [img('photo-1511499767150-a48a237f0083')],
  },
];

async function ensureUser({ name, email, password, role }) {
  if (await findUserRecordByEmail(email)) return { user: null, created: false };
  const user = await createUser({
    name,
    email,
    passwordHash: bcrypt.hashSync(password, 10),
    role,
  });
  return { user, created: true };
}

async function seedDemoOrders(customer) {
  const existingOrders = (await one('SELECT COUNT(*) AS count FROM orders')).count;
  if (existingOrders > 0) return 0;

  const dress = await findProductByTitle('Sculpted Linen Midi Dress');
  const sunglasses = await findProductByTitle('Minimal Square Sunglasses');
  const tee = await findProductByTitle('Heavyweight Cotton Tee');
  const sneakers = await findProductByTitle('Court Low Sneakers');
  const tank = await findProductByTitle('Cloud-Soft Ribbed Tank');

  if (!dress || !tee || !tank) return 0;

  const shipping = {
    fullName: customer.name,
    email: customer.email,
    phone: '+92 300 1234567',
    address: 'House 24, Street 7, Gulberg III',
    city: 'Lahore',
    postalCode: '54000',
    country: 'Pakistan',
  };

  const orders = [
    {
      items: [
        { productId: dress.id, quantity: 1, size: 'M' },
        ...(sunglasses ? [{ productId: sunglasses.id, quantity: 1, size: 'One Size' }] : []),
      ],
      status: 'delivered',
      daysAgo: 8,
    },
    {
      items: [
        { productId: tee.id, quantity: 2, size: 'L' },
        ...(sneakers ? [{ productId: sneakers.id, quantity: 1, size: '42' }] : []),
      ],
      status: 'processing',
      daysAgo: 3,
    },
    {
      items: [{ productId: tank.id, quantity: 1, size: 'S' }],
      status: 'pending',
      daysAgo: 1,
    },
  ];

  for (const entry of orders) {
    const order = await createOrder({
      user: customer,
      shipping,
      items: entry.items,
      paymentMethod: 'cod',
      notes: '',
    });
    await updateOrderStatus(order.id, entry.status);
    await one(
      'UPDATE orders SET created_at = $1, updated_at = $1 WHERE id = $2 RETURNING id',
      [new Date(Date.now() - entry.daysAgo * 24 * 60 * 60 * 1000).toISOString(), order.id]
    );
  }

  return orders.length;
}

export async function seedDatabase({ silent = false } = {}) {
  await initDatabase();
  const log = (...args) => !silent && console.log('[seed]', ...args);

  const { user: admin, created: adminCreated } = await ensureUser({
    name: env.admin.name,
    email: env.admin.email,
    password: env.admin.password,
    role: 'admin',
  });
  if (adminCreated) log(`admin account created (${env.admin.email})`);

  const { user: demoCustomer, created: customerCreated } = await ensureUser({
    name: 'Demo Customer',
    email: 'customer@dinemarket.com',
    password: 'Customer@123',
    role: 'customer',
  });
  if (customerCreated) log('demo customer created (customer@dinemarket.com)');

  let productCount = (await one('SELECT COUNT(*) AS count FROM products')).count;

  if (productCount === 0) {
    for (const [index, product] of products.entries()) {
      await createProduct({
        ...product,
        createdAt: new Date(Date.now() - index * 8 * 60 * 60 * 1000).toISOString(),
      });
    }
    productCount = products.length;
    log(`${productCount} products seeded`);
  } else {
    log(`${productCount} products already present (skipped)`);
  }

  if (demoCustomer) {
    const seeded = await seedDemoOrders(demoCustomer);
    if (seeded) log(`${seeded} demo orders seeded for customer@dinemarket.com`);
  }

  log(`ready — admin: ${env.admin.email}`);
  return { admin, productCount };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  seedDatabase()
    .then(async () => {
      console.log('[seed] done');
      await closeDatabase();
    })
    .catch(async (error) => {
      console.error('[seed] failed:', error);
      await closeDatabase();
      process.exit(1);
    });
}
