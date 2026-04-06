require('dotenv').config();

const BOT_NAME = process.env.BOT_NAME || 'bybit-bot';
const LOOP_INTERVAL_MS = Number(process.env.LOOP_INTERVAL_MS || 30000);
const BYBIT_API_BASE = process.env.BYBIT_API_BASE || 'https://api.bybit.com';
const USE_BYBIT_PING = String(process.env.USE_BYBIT_PING || 'false').toLowerCase() === 'true';

function log(level, message, extra = null) {
  const payload = {
    time: new Date().toISOString(),
    level,
    bot: BOT_NAME,
    message,
    ...(extra ? { extra } : {})
  };

  console.log(JSON.stringify(payload));
}

async function bybitPing() {
  const url = `${BYBIT_API_BASE}/v5/market/time`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Bybit ping failed with status ${response.status}`);
  }

  const data = await response.json();
  return {
    retCode: data.retCode,
    retMsg: data.retMsg,
    time: data.time
  };
}

async function tick() {
  log('info', 'Bot tick');

  if (USE_BYBIT_PING) {
    try {
      const result = await bybitPing();
      log('info', 'Bybit public ping OK', result);
    } catch (error) {
      log('error', 'Bybit public ping failed', { error: error.message });
    }
  }
}

function validateConfig() {
  if (!Number.isFinite(LOOP_INTERVAL_MS) || LOOP_INTERVAL_MS < 1000) {
    throw new Error('LOOP_INTERVAL_MS must be a number >= 1000');
  }
}

function setupShutdown() {
  const shutdown = (signal) => {
    log('info', `Received ${signal}, shutting down`);
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

async function start() {
  validateConfig();
  setupShutdown();

  log('info', 'Bot started', {
    loopIntervalMs: LOOP_INTERVAL_MS,
    bybitApiBase: BYBIT_API_BASE,
    useBybitPing: USE_BYBIT_PING
  });

  await tick();

  setInterval(async () => {
    await tick();
  }, LOOP_INTERVAL_MS);
}

start().catch((error) => {
  log('fatal', 'Bot crashed on startup', { error: error.message });
  process.exit(1);
});
