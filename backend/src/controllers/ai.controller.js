import { AIHistory } from '../models/AIHistory.js';
import { SellerProfile } from '../models/SellerProfile.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateAiText, getAiProvider } from '../services/ai.service.js';

// generateText: generates AI content for subscribed sellers and deducts AI credits.
export const generateText = asyncHandler(async (req, res) => {
  const sellerProfile = await SellerProfile.findOne({ user: req.user._id });
  if (!sellerProfile) throw new ApiError(404, 'Seller profile not found');
  if (sellerProfile.plan === 'free') {
    throw new ApiError(403, 'AI Assistant is available for subscribed sellers only. Please upgrade your plan.');
  }
  if (sellerProfile.aiCredits < 1) throw new ApiError(402, 'AI credits exhausted. Please upgrade your plan.');

  const output = await generateAiText(req.body);
  const provider = getAiProvider();

  sellerProfile.aiCredits -= 1;
  await sellerProfile.save();

  const history = await AIHistory.create({
    seller: req.user._id,
    type: req.body.type,
    input: req.body,
    output,
    creditsUsed: 1,
    provider
  });

  res.json({ output, remainingCredits: sellerProfile.aiCredits, provider, history });
});

// listAiHistory: returns the logged-in seller's recent AI generation history.
export const listAiHistory = asyncHandler(async (req, res) => {
  const history = await AIHistory.find({ seller: req.user._id }).sort('-createdAt').limit(50);
  res.json({ history });
});
