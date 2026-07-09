import { env } from '../config/env.js';

// ── Mock templates (used when no AI key is configured) ──────────────────────
// mockGenerate: creates safe template-based AI output when no real provider is configured.
const mockGenerate = ({ type, prompt, tone, productName }) => {
  const toneText = tone ? `${tone} ` : '';
  const productText = productName ? ` for ${productName}` : '';
  const templates = {
    description: `✨ ${productName || 'This product'} — ${prompt}. Built with care and designed for everyday use. Crafted to deliver quality you can feel. Don't miss out — grab yours today!`,
    caption: `🛍️ Introducing ${productName || 'something special'}! ${prompt} — The perfect pick for those who love quality. Shop now and treat yourself. 💚`,
    hashtags: `#BazaarX #SmallBusiness #OnlineShopping #${(productName || 'NewArrival').replace(/\s+/g, '')} #ShopLocal #MadeWithLove`,
    reply: `Hi! Thank you so much for reaching out. We really appreciate your message. ${prompt} Please don't hesitate to ask if you need anything else — we're always here to help! 😊`,
    insight: `📊 Sales Insight: Focus on improving product visibility through better images and descriptions. ${prompt} Consider running a limited-time discount to boost initial traction. Respond to customer inquiries within 2 hours to increase conversion rates.`
  };
  return templates[type] || prompt;
};

// ── Gemini AI generator ─────────────────────────────────────────────────────
// geminiGenerate: sends the seller prompt to Gemini and returns generated content.
const geminiGenerate = async ({ type, prompt, tone, productName }) => {
  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(env.geminiApiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const toneInstruction = tone ? `Write in a ${tone} tone.` : '';
  const productContext = productName ? `Product name: "${productName}".` : '';

  const prompts = {
    description: `You are an expert e-commerce copywriter. ${productContext} ${toneInstruction}
Write a compelling product description for an online marketplace. The seller provided this context: "${prompt}".
Make it 3-4 sentences. Highlight key benefits, quality, and a clear reason to buy. Do not use markdown.`,

    caption: `You are a social media expert for small businesses. ${productContext} ${toneInstruction}
Write an engaging social media caption for this product launch: "${prompt}".
Include 1-2 emojis, a catchy hook, and a simple call to action. Keep it under 150 characters. Do not use markdown.`,

    hashtags: `Generate 10 relevant hashtags for an e-commerce product. ${productContext}
Context: "${prompt}". Include a mix of popular and niche hashtags. Format as space-separated hashtags starting with #.`,

    reply: `You are a friendly customer support agent for a small online shop. ${toneInstruction}
A customer sent this message: "${prompt}".
Write a professional, empathetic reply that resolves their concern. Keep it concise and warm. Do not use markdown.`,

    insight: `You are an e-commerce business analyst. A seller provided this context: "${prompt}".
Give 3 actionable, specific insights to improve their sales performance. Focus on product listing quality, pricing strategy, and customer engagement. Be concrete and practical. Use plain text, no markdown.`
  };

  const result = await model.generateContent(prompts[type] || prompt);
  return result.response.text().trim();
};

// withTimeout: prevents slow AI requests from hanging the API forever.
const withTimeout = (promise, ms, label) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    })
  ]);
};

// ── Main export ─────────────────────────────────────────────────────────────
// generateAiText: chooses the configured AI provider and falls back to mock output on failure.
export const generateAiText = async (params) => {
  if (env.aiProvider === 'gemini' && env.geminiApiKey) {
    try {
      return await withTimeout(geminiGenerate(params), env.aiTimeoutMs, 'Gemini API');
    } catch (error) {
      console.error('Gemini API error, falling back to mock:', error.message);
      return mockGenerate(params);
    }
  }
  return mockGenerate(params);
};

// getAiProvider: exposes which AI provider is currently active.
export const getAiProvider = () =>
  env.aiProvider === 'gemini' && env.geminiApiKey ? 'gemini' : 'mock';
