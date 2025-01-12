import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadImageFiles, uploadProvider } from '../services/uploadService.js';

export const uploadImages = asyncHandler(async (req, res) => {
  const files = req.files || (req.file ? [req.file] : []);
  if (!files.length) throw ApiError.badRequest('Please choose at least one image');

  const type = req.body?.type === 'avatar' ? 'avatar' : 'product';

  // Product imagery is part of the admin catalog; avatars belong to the signed-in user.
  if (type === 'product' && req.user?.role !== 'admin') {
    throw ApiError.forbidden('Only administrators can upload product images');
  }

  const uploaded = await uploadImageFiles(files, { type });

  res.status(201).json({
    success: true,
    message: `${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded`,
    data: { files: uploaded, provider: uploadProvider() },
  });
});
