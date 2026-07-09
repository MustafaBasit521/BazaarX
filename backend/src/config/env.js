import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  adminClientUrl: process.env.ADMIN_CLIENT_URL || 'http://localhost:5174',
  corsOrigins: process.env.CORS_ORIGINS || '',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bazaarx',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  jsonLimit: process.env.JSON_LIMIT || '1mb',
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX || 300),
  uploadMaxBytes: Number(process.env.UPLOAD_MAX_BYTES || 5 * 1024 * 1024),
  aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS || 12000),
  commissionRate: Number(process.env.BAZAARX_COMMISSION_RATE || 10),
  paymentMode: process.env.PAYMENT_MODE || 'development',
  jazzcashMerchantId: process.env.JAZZCASH_MERCHANT_ID || '',
  jazzcashPassword: process.env.JAZZCASH_PASSWORD || '',
  jazzcashIntegritySalt: process.env.JAZZCASH_INTEGRITY_SALT || '',
  payfastMerchantId: process.env.PAYFAST_MERCHANT_ID || '',
  payfastSecret: process.env.PAYFAST_SECRET || '',
  aiProvider: process.env.AI_PROVIDER || 'mock',
  openAiApiKey: process.env.OPENAI_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  mailFrom: process.env.MAIL_FROM || process.env.SMTP_USER || 'BazaarX <no-reply@bazaarx.local>',
  mailEnabled: process.env.MAIL_ENABLED !== 'false'
};
