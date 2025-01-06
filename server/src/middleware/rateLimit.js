import rateLimit from 'express-rate-limit';

const handler = (_req, res) =>
  res.status(429).json({
    success: false,
    message: 'Too many requests. Please wait a moment and try again.',
  });

const base = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler,
};

export const apiLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 600,
});

export const authLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 40,
  message: 'Too many authentication attempts. Please wait 15 minutes.',
});

export const contactLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 12,
});
