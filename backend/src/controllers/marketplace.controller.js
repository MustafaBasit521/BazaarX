import { Product } from '../models/Product.js';
import { RecommendationEvent } from '../models/RecommendationEvent.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// listMarketplaceProducts: lists active marketplace products with search, filters, and sorting.
export const listMarketplaceProducts = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, seller, sort } = req.query;
  const filter = { status: 'active' };
  const sortOptions = {
    newest: '-createdAt',
    name_asc: { name: 1 },
    name_desc: { name: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 }
  };

  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (seller) filter.seller = seller;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const products = await Product.find(filter)
    .populate('sellerProfile', 'shopName slug logoUrl')
    .sort(q && !sort ? { score: { $meta: 'textScore' } } : sortOptions[sort] || '-createdAt')
    .limit(60);

  res.json({ products });
});

// getMarketplaceProduct: returns one active marketplace product for the public detail page.
export const getMarketplaceProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, status: 'active' }).populate(
    'sellerProfile',
    'shopName slug logoUrl bannerUrl description'
  );

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (req.user) {
    await RecommendationEvent.create({
      customer: req.user._id,
      action: 'view',
      product: product._id,
      seller: product.seller,
      category: product.category
    });
  }

  res.json({ product });
});
