import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../middleware/auth.js';
import {
  createUser,
  findUserRecordByEmail,
  mapUser,
  updateUserPassword,
  updateUserProfile,
} from '../repositories/userRepository.js';
import {
  createPasswordResetToken,
  findValidResetToken,
  markResetTokenUsed,
} from '../repositories/activityRepository.js';
import { sendMail } from '../services/mailer.js';
import {
  passwordResetEmail,
  welcomeEmail,
} from '../services/emailTemplates.js';
import { deleteImage } from '../services/uploadService.js';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (await findUserRecordByEmail(email)) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ name, email, passwordHash });
  const token = signToken(user);

  void sendMail({ to: user.email, ...welcomeEmail({ name: user.name }) }).catch((error) =>
    console.error('[mail] welcome email failed:', error.message)
  );

  res.status(201).json({
    success: true,
    message: 'Your account is ready. Welcome to Dine Market!',
    data: { user, token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const record = await findUserRecordByEmail(email);

  if (!record) throw ApiError.unauthorized('Incorrect email or password');

  const valid = await bcrypt.compare(password, record.password_hash);
  if (!valid) throw ApiError.unauthorized('Incorrect email or password');

  const user = mapUser(record);
  res.json({ success: true, message: `Welcome back, ${user.name.split(' ')[0]}`, data: { user, token: signToken(user) } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const record = await findUserRecordByEmail(email);

  if (record) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    await createPasswordResetToken({ userId: record.id, tokenHash, expiresAt });

    const resetUrl = `${env.clientUrl.replace(/\/$/, '')}/reset-password/${rawToken}`;
    try {
      await sendMail({
        to: record.email,
        ...passwordResetEmail({ name: record.name, resetUrl }),
      });
    } catch (error) {
      console.error('[mail] password reset email failed:', error.message);
    }
  }

  res.json({
    success: true,
    message: 'If an account exists for that email, a reset link has been sent.',
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const record = await findValidResetToken(hashToken(token));

  if (!record) {
    throw ApiError.badRequest('This reset link is invalid or has expired. Please request a new one.');
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  await updateUserPassword(record.user_id, passwordHash);
  await markResetTokenUsed(record.id);

  res.json({ success: true, message: 'Your password has been updated. You can now sign in.' });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const previous = req.user;
  const { name, avatarUrl, avatarPublicId } = req.body;

  const user = await updateUserProfile(previous.id, {
    name,
    avatarUrl: avatarUrl === '' ? null : avatarUrl,
    avatarPublicId: avatarPublicId === '' ? null : avatarPublicId,
  });

  if (previous.avatarPublicId && previous.avatarPublicId !== user.avatarPublicId) {
    void deleteImage(previous.avatarPublicId);
  }

  res.json({ success: true, message: 'Profile updated', data: user });
});
