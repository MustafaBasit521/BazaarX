import { Product } from '../models/Product.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';

export const createProduct = asyncHandler(async (req, res) => {
  const sellerProfile = await SellerProfile.findOne({ user: req.user._id });
  if (!sellerProfile) throw new ApiError(404, 'Seller profile not found');

  const baseSlug = slugify(req.body.name);
  const product = await Product.create({
    ...req.body,
    seller: req.user._id,
    sellerProfile: sellerProfile._id,
    slug: `${baseSlug}-${Date.now().toString(36)}`
  });

  res.status(201).json({ message: 'Product created', product });
});

export const listMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id }).sort('-createdAt');
  res.json({ products });
});

export const getMyProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, seller: req.user._id });
  if (!product) throw new ApiError(404, 'Product not found');

  res.json({ product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, seller: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ message: 'Product updated', product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: req.params.id, seller: req.user._id });
  if (!product) throw new ApiError(404, 'Product not found');

  res.json({ message: 'Product deleted' });
});
