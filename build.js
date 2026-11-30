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

  if (openRouterModelRaw) {
    const modelVal = JSON.stringify(openRouterModelRaw);
    content = content.replace(
      /OPENROUTER_MODEL:\s*"[^"]*"/,
      `OPENROUTER_MODEL: ${modelVal}`
    );
  }

  fs.writeFileSync(filePath, content, "utf8");
  console.log("Injected API keys into:", filePath);
  updated++;
}

if (updated === 0) {
  console.warn("Warning: No config.js found in candidate paths.");
}
