const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'travel_tempo_rental',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  },
  admin: {
    defaultEmail: (process.env.ADMIN_DEFAULT_EMAIL || 'codelock2021@gmail.com').trim().toLowerCase(),
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'happy_traveller_dev_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
  otp: {
    mode: (process.env.OTP_MODE || 'test').trim().toLowerCase(),
    testOtp: String(process.env.TEST_OTP || '123456').trim(),
    expiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES) || 5,
  },
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || process.env.SMTP_USER || 'TempoWala Admin <codelock2021@gmail.com>',
  },
  google: {
    mapsApiKey: (process.env.GOOGLE_MAPS_API_KEY || '').trim(),
    placesApiKey: (process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '').trim(),
  },
  search: {
    defaultRadiusKm: Number(process.env.DEFAULT_SEARCH_RADIUS_KM) || 15,
    minDbResultsBeforeFallback: Number(process.env.MIN_DB_RESULTS_BEFORE_FALLBACK) || 5,
  },
  slack: {
    enabled: process.env.SLACK_NOTIFICATIONS_ENABLED !== 'false',
    botToken: (process.env.SLACK_BOT_TOKEN || process.env.SLACK_API_TOKEN || '').trim(),
    channelId: (process.env.SLACK_CHANNEL_ID || '').trim(),
    webhookUrl: (process.env.SLACK_WEBHOOK_URL || '').trim(),
    timeoutMs: Number(process.env.SLACK_REQUEST_TIMEOUT_MS) || 5000,
    maxRetries: Number(process.env.SLACK_MAX_RETRIES) || 2,
  },
  androidAppLinks: {
    packageName: (process.env.ANDROID_APP_PACKAGE || 'com.tempowala.app').trim(),
    sha256Fingerprints: (process.env.ANDROID_SHA256_CERT_FINGERPRINTS || '')
      .split(',')
      .map((fp) => fp.trim())
      .filter(Boolean),
  },
};

module.exports = env;
