import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

// تحميل المتغيرات من .env.local بدون مكتبات خارجية
function loadEnvLocal() {
  const envPath = join(process.cwd(), '.env.local');
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || '';
const LOCAL_WEBHOOK_URL =
  process.env.LOCAL_WEBHOOK_URL || 'http://localhost:3000/api/telegram/webhook';

if (!TOKEN) {
  console.error('❌ TELEGRAM_BOT_TOKEN غير موجود في .env.local');
  process.exit(1);
}

const API_BASE = `https://api.telegram.org/bot${TOKEN}`;

async function init() {
  const meRes = await fetch(`${API_BASE}/getMe`);
  const meData = await meRes.json();
  if (!meData.ok) {
    console.error('❌ فشل الاتصال بتيليجرام (تأكد من صحة التوكن):', meData);
    process.exit(1);
  }
  console.log(`✅ متصل بالبوت: @${meData.result.username} (ID: ${meData.result.id})`);

  // إيقاف أي Webhook مؤقتاً حتى يعمل Long Polling محلياً
  await fetch(`${API_BASE}/deleteWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ drop_pending_updates: true }),
  });

  console.log(`🚀 جسر التجربة المحلي جاهز -> ${LOCAL_WEBHOOK_URL}`);
  console.log('💬 جرّب الآن إرسال رسالة للبوت في الخاص أو القروب...\n');
}

async function pollLoop() {
  let offset = 0;

  while (true) {
    try {
      const res = await fetch(
        `${API_BASE}/getUpdates?timeout=25&offset=${offset}`,
        { signal: AbortSignal.timeout(35_000) }
      );
      const data = await res.json();

      if (!data.ok) {
        console.error('⚠️ خطأ من getUpdates:', data.description || data);
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }

      for (const update of data.result || []) {
        offset = update.update_id + 1;
        const msg = update.message;
        const chatType = msg?.chat?.type || 'unknown';
        const from = msg?.from?.username || msg?.from?.first_name || 'user';
        const preview = (msg?.text || msg?.caption || '').slice(0, 60);
        console.log(`📩 [${chatType}] ${from}: ${preview}`);

        fetch(LOCAL_WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(SECRET ? { 'x-telegram-bot-api-secret-token': SECRET } : {}),
          },
          body: JSON.stringify(update),
          signal: AbortSignal.timeout(45_000),
        })
          .then(async (webhookRes) => {
            if (!webhookRes.ok) {
              console.error(
                `⚠️ رد Webhook بحالة ${webhookRes.status}:`,
                await webhookRes.text()
              );
            }
          })
          .catch((err) => {
            console.error(
              `❌ تعذر الوصول إلى ${LOCAL_WEBHOOK_URL}:`,
              err.message
            );
          });
      }
    } catch (err) {
      console.error('⚠️ خطأ اتصال في Polling:', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

await init();
await pollLoop();
