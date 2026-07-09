import { randomUUID } from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// uploadBufferToCloudinary: streams an uploaded image buffer to Cloudinary.
const uploadBufferToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image'
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

const extensionByMime = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};

// saveLocalImage: stores an uploaded image on local disk for development/testing.
const saveLocalImage = async (file, req) => {
  const uploadDir = path.resolve('uploads', 'products');
  await fs.mkdir(uploadDir, { recursive: true });

  const extension = extensionByMime[file.mimetype] || path.extname(file.originalname).toLowerCase() || '.jpg';
  const filename = `${randomUUID()}${extension}`;
  const diskPath = path.join(uploadDir, filename);
  await fs.writeFile(diskPath, file.buffer);

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/uploads/products/${filename}`;
};

// uploadImage: uploads a seller image to Cloudinary or local storage and returns its URL.
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(422, 'Image file is required');
  }

  if (!isCloudinaryConfigured) {
    const url = await saveLocalImage(req.file, req);
    return res.status(201).json({
      url,
      storage: 'local',
      message: 'Image uploaded locally. Use Cloudinary/S3 in production for permanent storage.'
    });
  }

  const result = await uploadBufferToCloudinary(req.file.buffer, 'bazaarx');
  res.status(201).json({
    url: result.secure_url,
    publicId: result.public_id,
    storage: 'cloudinary'
  });
});
