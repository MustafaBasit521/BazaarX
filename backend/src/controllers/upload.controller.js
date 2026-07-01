import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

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

export const uploadImage = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured) {
    throw new ApiError(503, 'Image upload is not configured yet. Add Cloudinary credentials to backend .env.');
  }

  if (!req.file) {
    throw new ApiError(422, 'Image file is required');
  }

  const result = await uploadBufferToCloudinary(req.file.buffer, 'bazaarx');
  res.status(201).json({
    url: result.secure_url,
    publicId: result.public_id
  });
});
