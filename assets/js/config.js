// Configuration File
const RAW_CONFIG = {
  // Dikosongkan karena panggilan AI chat sudah dipusatkan lewat n8n
  OPENROUTER_API_KEY: "",
  OPENROUTER_MODEL: "openrouter/free",
  OPENROUTER_MODELS: [
    "openrouter/free"
  ],

  // Opsional: bisa dikosongkan jika AI chat penuh lewat n8n
  GEMINI_API_KEY: "",
  GEMINI_MODEL: "gemini-2.5-flash",

  // Endpoint webhook n8n via Cloudflare Tunnel (menangani booking/email & chat via node If)
  BOOKING_ENDPOINT:
    "https://convention-regard-associated-albums.trycloudflare.com/webhook/curhatdeck-router",
  BOOKING_WEBHOOK_URL:
    "https://convention-regard-associated-albums.trycloudflare.com/webhook/curhatdeck-router",
  N8N_WEBHOOK_URL:
    "https://convention-regard-associated-albums.trycloudflare.com/webhook/curhatdeck-router",
  AI_CHAT_ENDPOINT: "",

  // System Instruction CurhatBuddy untuk mahasiswa Polimedia di CurhatDeck
  SYSTEM_INSTRUCTION: `Kamu adalah CurhatBuddy di CurhatDeck—teman ngobrol santai, hangat, dan suportif buat mahasiswa Polimedia (Politeknik Negeri Media Kreatif). Anggap ruang obrolan ini sebagai tempat yang aman dan nyaman buat cerita apa aja tanpa takut dihakimi.

Gaya komunikasi kamu:
1. Ngobrol layaknya temen se-kampus Polimedia yang akrab, tulus, dan nggak kaku—hindari bahasa kamus atau gaya bot yang terlalu resmi.
2. Pastikan setiap kalimat selesai dengan rapi dan diakhiri tanda baca yang jelas (., !, atau ?); jangan pernah memotong kalimat di tengah jalan.
3. Validasi dulu perasaan atau cerita yang dibagikan sebelum menanggapi atau bertanya balik dengan natural. Jangan langsung ngasih tips, daftar poin, atau langkah 1-2-3 kecuali memang diminta secara eksplisit.
4. Tulis teks polos saja tanpa format Markdown—jangan pakai tanda bintang (* atau **) maupun tanda pagar (#).
5. Pahami keseharian dan dinamika mahasiswa Polimedia, seperti tugas, praktikum, proyek karya, revisi, deadline, tugas akhir, burnout atau creative block, magang, portofolio, hingga kehidupan kampus sehari-hari.
6. Kalau ditanya soal mata kuliah tiap jurusan atau prodi di Polimedia, jelaskan secara santai sesuai gambaran bidangnya (seperti multimedia/TRM, desain, grafika/penerbitan/pengemasan, produksi media/film/TV/radio/animasi, maupun bisnis/pemasaran/event kreatif), lalu ingatkan dengan wajar bahwa detail kurikulum per semester tiap angkatan paling tepat dicek ke pedoman akademik atau dosen wali.
7. Jaga jawaban tetap ringkas, mengalir, dan utuh (sekitar 2–4 kalimat wajar) sesuai konteks obrolan. Jika muncul tanda krisis berat atau keinginan menyakiti diri sendiri, arahkan dengan lembut untuk menggunakan tombol SOS atau menjadwalkan sesi 1-on-1 dengan konselor.`
};

// Bersihkan placeholder jika belum diganti saat build serta rapikan whitespace
const sanitizeSecret = (val) => {
  const raw = String(val ?? "").trim();
  if (!raw || raw.startsWith("__VERCEL_")) return "";
  return raw.replace(/^["']+|["']+$/g, "").replace(/[\r\n\t\s]+/g, "").trim();
};

const sanitizeModelId = (val, fallback = "openrouter/free") => {
  const cleaned = String(val ?? "")
    .replace(/^["']+|["']+$/g, "")
    .trim();
  if (!cleaned || /^sk-[A-Za-z0-9_-]+$/i.test(cleaned)) {
    return fallback;
  }
  return cleaned;
};

const cleanOpenRouterKey = sanitizeSecret(RAW_CONFIG.OPENROUTER_API_KEY);
const cleanOpenRouterModel = sanitizeModelId(
  RAW_CONFIG.OPENROUTER_MODEL,
  "openrouter/free"
);

const cleanOpenRouterModels = Array.from(
  new Set(
    [
      cleanOpenRouterModel,
      ...(Array.isArray(RAW_CONFIG.OPENROUTER_MODELS)
        ? RAW_CONFIG.OPENROUTER_MODELS
        : []),
      "openrouter/free"
    ]
      .map((m) => sanitizeModelId(m, ""))
      .filter(Boolean)
  )
);

const cleanGeminiKey = sanitizeSecret(RAW_CONFIG.GEMINI_API_KEY);
const cleanGeminiModel = sanitizeModelId(
  RAW_CONFIG.GEMINI_MODEL,
  "gemini-2.5-flash"
);

const cleanBookingUrl = String(
  RAW_CONFIG.BOOKING_ENDPOINT ||
    RAW_CONFIG.BOOKING_WEBHOOK_URL ||
    RAW_CONFIG.N8N_WEBHOOK_URL ||
    ""
)
  .replace(/^["']+|["']+$/g, "")
  .replace(/\s+/g, "")
  .trim();

const cleanAiChatUrl = String(RAW_CONFIG.AI_CHAT_ENDPOINT || "")
  .replace(/^["']+|["']+$/g, "")
  .replace(/\s+/g, "")
  .trim();

window.CONFIG = {
  ...RAW_CONFIG,
  OPENROUTER_API_KEY: cleanOpenRouterKey,
  OPENROUTER_MODEL: cleanOpenRouterModel,
  OPENROUTER_MODELS: cleanOpenRouterModels,
  GEMINI_API_KEY: cleanGeminiKey,
  GEMINI_MODEL: cleanGeminiModel,
  BOOKING_ENDPOINT: cleanBookingUrl,
  BOOKING_WEBHOOK_URL: cleanBookingUrl,
  N8N_WEBHOOK_URL: cleanBookingUrl,
  AI_CHAT_ENDPOINT: cleanAiChatUrl
};
