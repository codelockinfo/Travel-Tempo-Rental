const env = require('./env');

const SLACK_POST_MESSAGE_URL = 'https://slack.com/api/chat.postMessage';

function getSlackConfig() {
  const { enabled, botToken, channelId, webhookUrl, timeoutMs, maxRetries } = env.slack;
  const hasWebApi = Boolean(botToken && channelId);
  const hasWebhook = Boolean(webhookUrl);

  return {
    enabled,
    botToken,
    channelId,
    webhookUrl,
    timeoutMs: Math.max(Number(timeoutMs) || 5000, 1000),
    maxRetries: Math.min(Math.max(Number(maxRetries) || 0, 0), 5),
    mode: hasWebApi ? 'web_api' : hasWebhook ? 'webhook' : 'unconfigured',
    isReady: Boolean(enabled && (hasWebApi || hasWebhook)),
  };
}

module.exports = {
  SLACK_POST_MESSAGE_URL,
  getSlackConfig,
};
