import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

const extensionFor = (file) => {
  const fromName = path.extname(file.originalname || '').toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'].includes(fromName)) return fromName;
  const map = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/avif': '.avif',
  };
  return map[file.mimetype] || '.jpg';
};

function uploadToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          provider: 'cloudinary',
        });
      }
    );
    stream.end(buffer);
  });
}

async function saveLocally(file, type) {
  const subfolder = type === 'avatar' ? 'avatars' : 'products';
  const dir = path.join(env.uploadsDir, subfolder);
  await fs.mkdir(dir, { recursive: true });
  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${extensionFor(file)}`;
  await fs.writeFile(path.join(dir, filename), file.buffer);
  return {
    url: `/uploads/${subfolder}/${filename}`,
    publicId: null,
    provider: 'local',
  };
}

/**
 * Uploads to Cloudinary when credentials are present; otherwise falls back to
 * local disk so the app remains fully functional in development.
 */
export async function uploadImageFile(file, { type = 'product' } = {}) {
  if (!file) throw ApiError.badRequest('No file provided');
  if (!file.buffer?.length) throw ApiError.badRequest('Image file is empty');

  const requestedMode = env.uploadMode; // auto | cloudinary | local
  const useCloudinary = isCloudinaryConfigured && requestedMode !== 'local';

  if (!useCloudinary) {
    if (requestedMode === 'cloudinary') {
      throw new ApiError(500, 'Cloudinary is not configured. Add the CLOUDINARY_* variables to server/.env');
    }
    return saveLocally(file, type);
  }

  const folder =
    type === 'avatar'
      ? `${env.cloudinary.folder}/avatars`
      : `${env.cloudinary.folder}/products`;

  try {
    return await uploadToCloudinary(file.buffer, folder);
  } catch (error) {
    console.error('[cloudinary] upload failed:', error.message);
    if (requestedMode === 'auto' || env.nodeEnv !== 'production') {
      return saveLocally(file, type);
    }
    throw new ApiError(502, 'Image upload failed. Please try again.');
  }
}

export async function uploadImageFiles(files, options = {}) {
  if (!files?.length) throw ApiError.badRequest('Please choose at least one image');
  return Promise.all(files.map((file) => uploadImageFile(file, options)));
}

export async function deleteImage(publicId) {
  if (!publicId || !isCloudinaryConfigured) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('[cloudinary] delete failed:', error.message);
  }
}

export const uploadProvider = () =>
  isCloudinaryConfigured && env.uploadMode !== 'local' ? 'cloudinary' : 'local';
