const { SLACK_POST_MESSAGE_URL, getSlackConfig } = require('../config/slack');

const RECENT_EVENT_TTL_MS = 3000;
const recentEvents = new Map();
let warnedUnconfigured = false;

function formatDateTime(value = new Date()) {
  const dt = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dt.getTime())) return 'N/A';
  return dt.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function maskMobile(mobile = '') {
  const str = String(mobile || '').trim();
  const digits = str.replace(/\D/g, '');
  if (digits.length < 6) return str || 'N/A';
  const last4 = digits.slice(-4);
  const prefix = str.startsWith('+91') ? '+91 ' : '';
  return `${prefix}******${last4}`;
}

function isDuplicateEvent(dedupeKey, ttlMs = RECENT_EVENT_TTL_MS) {
  if (!dedupeKey) return false;
  const now = Date.now();
  for (const [key, expiresAt] of recentEvents.entries()) {
    if (expiresAt <= now) recentEvents.delete(key);
  }
  const existing = recentEvents.get(dedupeKey);
  if (existing && existing > now) {
    return true;
  }
  recentEvents.set(dedupeKey, now + ttlMs);
  return false;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function postToSlackWithRetry(payload, config) {
  const totalAttempts = config.maxRetries + 1;

  for (let attempt = 1; attempt <= totalAttempts; attempt += 1) {
    try {
      const isWebApi = config.mode === 'web_api';
      const url = isWebApi ? SLACK_POST_MESSAGE_URL : config.webhookUrl;
      const headers = {
        'Content-Type': 'application/json; charset=utf-8',
        ...(isWebApi ? { Authorization: `Bearer ${config.botToken}` } : {}),
      };
      const body = isWebApi
        ? {
            channel: config.channelId,
            text: payload.text,
            mrkdwn: true,
          }
        : {
            text: payload.text,
          };

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(config.timeoutMs),
      });

      if (res.status === 429) {
        const retryAfterSec = Number(res.headers.get('retry-after')) || 1;
        if (attempt < totalAttempts) {
          await sleep(Math.min(retryAfterSec * 1000, 5000));
          continue;
        }
        throw new Error(`Slack rate-limited (HTTP 429)`);
      }

      if (res.status >= 500 && attempt < totalAttempts) {
        await sleep(attempt * 400);
        continue;
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Slack HTTP ${res.status}: ${errText || res.statusText}`);
      }

      if (isWebApi) {
        const data = await res.json().catch(() => ({}));
        if (!data || data.ok !== true) {
          const slackErr = data?.error || 'unknown_slack_error';
          // Permanent Slack errors (auth/channel) should not be retried
          const permanentErrors = new Set([
            'invalid_auth',
            'not_authed',
            'account_inactive',
            'channel_not_found',
            'not_in_channel',
            'missing_scope',
          ]);
          if (!permanentErrors.has(slackErr) && attempt < totalAttempts) {
            await sleep(attempt * 400);
            continue;
          }
          throw new Error(`Slack Web API error: ${slackErr}`);
        }
      }

      return { ok: true, mode: config.mode };
    } catch (error) {
      const isLastAttempt = attempt >= totalAttempts;
      if (!isLastAttempt && (error.name === 'TimeoutError' || error.name === 'AbortError' || /fetch failed|ECONNRESET|ETIMEDOUT/i.test(error.message))) {
        await sleep(attempt * 400);
        continue;
      }
      throw error;
    }
  }

  return { ok: false };
}

async function sendSlackNotification({ text, dedupeKey = null, dedupeTtlMs = RECENT_EVENT_TTL_MS }) {
  try {
    const config = getSlackConfig();
    if (!config.isReady) {
      if (!warnedUnconfigured) {
        warnedUnconfigured = true;
        console.warn('[Slack] Notifications skipped: SLACK_BOT_TOKEN/SLACK_CHANNEL_ID or SLACK_WEBHOOK_URL not configured.');
      }
      return { ok: false, skipped: true };
    }

    if (dedupeKey && isDuplicateEvent(dedupeKey, dedupeTtlMs)) {
      return { ok: false, deduplicated: true };
    }

    return await postToSlackWithRetry({ text }, config);
  } catch (error) {
    console.error('[Slack] Notification delivery failed:', error.message);
    return { ok: false, error: error.message };
  }
}

async function notifyNewMerchant(merchant) {
  if (!merchant) return { ok: false, skipped: true };
  const text = [
    '🆕 *NEW MERCHANT REGISTERED*',
    '',
    `*Merchant:* ${merchant.name || 'N/A'}`,
    `*Mobile:* ${maskMobile(merchant.mobile_number)}`,
    `*Email:* ${merchant.email || 'Not provided'}`,
    `*Merchant ID:* ${merchant.id}`,
    `*Status:* ${merchant.status || 'active'}`,
    `*Registered At:* ${formatDateTime(merchant.created_at || new Date())}`,
  ].join('\n');

  return sendSlackNotification({
    text,
    dedupeKey: `merchant_registered:${merchant.id}`,
  });
}

async function notifyNewVehicle({ vehicle, merchant }) {
  if (!vehicle) return { ok: false, skipped: true };
  const ownerName = vehicle.owner_name || merchant?.name || 'Tempo Owner';
  const location = [vehicle.area, vehicle.city].filter(Boolean).join(', ') || vehicle.address || 'N/A';

  const text = [
    '🚚 *NEW VEHICLE ADDED*',
    '',
    `*Owner:* ${ownerName}`,
    `*Vehicle:* ${vehicle.vehicle_name || 'N/A'}`,
    `*Type:* ${vehicle.vehicle_name || 'N/A'}`,
    `*Capacity:* ${vehicle.vehicle_capacity || 'N/A'}`,
    `*Location:* ${location}`,
    `*Vehicle ID:* ${vehicle.id}`,
    `*Listing Status:* ${vehicle.status || 'active'}`,
    `*Added At:* ${formatDateTime(vehicle.created_at || new Date())}`,
  ].join('\n');

  return sendSlackNotification({
    text,
    dedupeKey: `vehicle_added:${vehicle.id}`,
  });
}

async function notifyCallNowClicked({ vehicle, customer = null, source = 'Website', clickedAt = new Date() }) {
  if (!vehicle) return { ok: false, skipped: true };
  const location = [vehicle.area, vehicle.city].filter(Boolean).join(', ') || vehicle.address || 'N/A';
  const customerLabel = customer?.id
    ? `${customer.name || 'Customer'} (ID: ${customer.id})`
    : customer?.name || 'Guest';

  const text = [
    '📞 *CUSTOMER CLICKED CALL NOW*',
    '',
    `*Vehicle Owner:* ${vehicle.owner_name || 'Tempo Owner'}`,
    `*Vehicle:* ${vehicle.vehicle_name || 'N/A'}`,
    `*Vehicle Type:* ${vehicle.vehicle_name || 'N/A'}`,
    `*Owner Contact:* ${vehicle.owner_mobile || 'N/A'}`,
    `*Location:* ${location}`,
    `*Vehicle ID:* ${vehicle.id}`,
    `*Customer:* ${customerLabel}`,
    `*Source Page:* ${source || 'Website'}`,
    `*Clicked At:* ${formatDateTime(clickedAt)}`,
  ].join('\n');

  // Every genuine click notifies; only guard against rapid double-fire within 800ms for same vehicle+source
  return sendSlackNotification({
    text,
    dedupeKey: `call_now:${vehicle.id}:${source}:${customer?.id || 'guest'}`,
    dedupeTtlMs: 800,
  });
}

async function notifyNewReview(review) {
  if (!review) return { ok: false, skipped: true };
  const stars = '⭐'.repeat(Math.min(Math.max(Number(review.rating || 5), 1), 5));

  const isPlatform = review.review_type === 'platform' || !review.vehicle_id;
  const text = [
    isPlatform ? '⭐ *NEW PLATFORM REVIEW*' : '⭐ *NEW CUSTOMER REVIEW*',
    '',
    `*Customer:* ${review.reviewer_name || 'Guest'}`,
    ...(isPlatform
      ? ['*Scope:* Website Platform']
      : [
          `*Vehicle:* ${review.vehicle_name || `Vehicle #${review.vehicle_id}`}`,
          `*Owner:* ${review.owner_name || 'N/A'}`,
        ]),
    `*Rating:* ${review.rating}/5 ${stars}`,
    `*Review:* ${review.review_text || ''}`,
    `*Date:* ${formatDateTime(review.created_at || new Date())}`,
  ].join('\n');

  return sendSlackNotification({
    text,
    dedupeKey: `review_added:${review.id}`,
  });
}

async function notifyNewVehicleType({ vehicleType, admin }) {
  if (!vehicleType) return { ok: false, skipped: true };
  const addedBy = admin?.name || admin?.email || 'Admin';

  const text = [
    '🚛 *NEW VEHICLE TYPE ADDED*',
    '',
    `*Type:* ${vehicleType.name}`,
    `*Type ID:* ${vehicleType.id}`,
    `*Added By:* ${addedBy}`,
    `*Date:* ${formatDateTime(vehicleType.created_at || new Date())}`,
  ].join('\n');

  return sendSlackNotification({
    text,
    dedupeKey: `vehicle_type_added:${vehicleType.id}`,
  });
}

async function notifyAdminOtpSent({ admin, email }) {
  const text = [
    '🔐 *ADMIN LOGIN OTP SENT*',
    '',
    `*Admin:* ${admin?.name || 'TempoWala Admin'}`,
    `*Login ID:* ${email}`,
    '*OTP Delivery:* Successfully Sent',
    `*Date:* ${formatDateTime(new Date())}`,
  ].join('\n');

  return sendSlackNotification({
    text,
    dedupeKey: `admin_otp_sent:${email}`,
    dedupeTtlMs: 2000,
  });
}

module.exports = {
  sendSlackNotification,
  notifyNewMerchant,
  notifyNewVehicle,
  notifyCallNowClicked,
  notifyNewReview,
  notifyNewVehicleType,
  notifyAdminOtpSent,
};
