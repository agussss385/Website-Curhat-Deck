const fs = require("fs");

const candidates = [
  "./assets/js/config.js",
  "./config.js",
  "./js/config.js"
];

const keyVal = JSON.stringify((process.env.GEMINI_API_KEY || "").trim());
let updated = 0;

for (const filePath of candidates) {
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, "utf8");
  content = content
    .replace('"__VERCEL_GEMINI_API_KEY__"', keyVal)
    .replace(/GEMINI_API_KEY:\s*"[^"]*"/, `GEMINI_API_KEY: ${keyVal}`);
  fs.writeFileSync(filePath, content, "utf8");
  console.log("Injected GEMINI_API_KEY into:", filePath);
  updated++;
}

if (updated === 0) {
  console.warn("Warning: No config.js found in candidate paths.");
}
