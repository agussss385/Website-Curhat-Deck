import fs from "node:fs";

const candidates = [
  "./assets/js/config.js",
  "./config.js",
  "./js/config.js"
];

const openRouterKeyVal = JSON.stringify(
  (process.env.OPENROUTER_API_KEY || "").trim()
);
const openRouterModelRaw = (process.env.OPENROUTER_MODEL || "").trim();
const geminiKeyVal = JSON.stringify((process.env.GEMINI_API_KEY || "").trim());
const webhookUrlRaw = (
  process.env.N8N_WEBHOOK_URL ||
  process.env.BOOKING_ENDPOINT ||
  ""
).trim();
const aiChatUrlRaw = (process.env.AI_CHAT_ENDPOINT || "").trim();

const isValidModelId = (m) =>
  Boolean(m) && !/^sk-[A-Za-z0-9_-]+$/i.test(m) && !m.startsWith("__VERCEL_");

let updated = 0;

for (const filePath of candidates) {
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, "utf8");

  content = content
    .replace('"__VERCEL_OPENROUTER_API_KEY__"', openRouterKeyVal)
    .replace(
      /OPENROUTER_API_KEY:\s*"[^"]*"/,
      `OPENROUTER_API_KEY: ${openRouterKeyVal}`
    )
    .replace('"__VERCEL_GEMINI_API_KEY__"', geminiKeyVal)
    .replace(/GEMINI_API_KEY:\s*"[^"]*"/, `GEMINI_API_KEY: ${geminiKeyVal}`);

  if (isValidModelId(openRouterModelRaw)) {
    const modelVal = JSON.stringify(openRouterModelRaw);
    content = content.replace(
      /OPENROUTER_MODEL:\s*"[^"]*"/,
      `OPENROUTER_MODEL: ${modelVal}`
    );
  }

  if (webhookUrlRaw && /^https?:\/\//i.test(webhookUrlRaw)) {
    const urlVal = JSON.stringify(webhookUrlRaw);
    content = content
      .replace(/BOOKING_ENDPOINT:\s*"[^"]*"/, `BOOKING_ENDPOINT: ${urlVal}`)
      .replace(/BOOKING_WEBHOOK_URL:\s*"[^"]*"/, `BOOKING_WEBHOOK_URL: ${urlVal}`)
      .replace(/N8N_WEBHOOK_URL:\s*"[^"]*"/, `N8N_WEBHOOK_URL: ${urlVal}`);
  }

  if (aiChatUrlRaw && /^https?:\/\//i.test(aiChatUrlRaw)) {
    const chatUrlVal = JSON.stringify(aiChatUrlRaw);
    content = content.replace(
      /AI_CHAT_ENDPOINT:\s*"[^"]*"/,
      `AI_CHAT_ENDPOINT: ${chatUrlVal}`
    );
  }

  fs.writeFileSync(filePath, content, "utf8");
  console.log("Injected API keys into:", filePath);
  updated++;
}

if (updated === 0) {
  console.warn("Warning: No config.js found in candidate paths.");
}
