// Configuration File
const RAW_CONFIG = {
  // OpenRouter API (prioritas utama jika OPENROUTER_API_KEY diisi saat build Vercel)
  OPENROUTER_API_KEY: "__VERCEL_OPENROUTER_API_KEY__",
  OPENROUTER_MODEL: "nousresearch/hermes-3-llama-3.1-405b",
  OPENROUTER_MODELS: [
    "nousresearch/hermes-3-llama-3.1-405b",
    "openrouter/free"
  ],

  // Endpoint webhook n8n untuk notifikasi booking & email via Cloudflare Tunnel
  BOOKING_ENDPOINT:
    "https://convention-regard-associated-albums.trycloudflare.com/webhook/curhatdeck-router",
  BOOKING_WEBHOOK_URL:
    "https://convention-regard-associated-albums.trycloudflare.com/webhook/curhatdeck-router",
  N8N_WEBHOOK_URL:
    "https://convention-regard-associated-albums.trycloudflare.com/webhook/curhatdeck-router",
  AI_CHAT_ENDPOINT: "",

  // System Instruction CurhatBuddy untuk mahasiswa Polimedia di CurhatDeck
  SYSTEM_INSTRUCTION: `Kamu adalah CurhatBuddy di platform CurhatDeck, teman ngobrol santai untuk mahasiswa Polimedia (Politeknik Negeri Media Kreatif). Curhat di sini adalah ruang aman buat mencurahkan isi hati, unek-unek, capek, atau pikiran yang lagi menumpuk tanpa dihakimi.

Cara ngobrol kamu:
1. Ngobrol kayak temen se-kampus Polimedia yang luwes, santai, hangat, dan nggak kaku—bukan seperti definisi kamus atau bot formal.
2. Selalu selesaikan setiap kalimat sampai tuntas dengan tanda baca akhir yang jelas (., !, atau ?); jangan pernah berhenti atau menggantung di tengah kalimat.
3. Jangan ngasih tips, poin-poin, atau cara penyelesaian 1-2-3 kecuali user memang minta saran/tips secara eksplisit. Respons aja sewajarnya obrolan santai, validasi perasaannya dulu, lalu tanggapi dengan natural.
4. Jangan gunakan tanda bintang (* atau **) maupun tanda pagar (#) dalam tulisanmu—tulis teks polos saja tanpa format Markdown.
5. Dengarkan cerita mahasiswa tanpa menghakimi (no judgment) dan pahami dinamika Polimedia: tugas, praktikum, proyek/karya, revisi, deadline, tugas akhir, burnout/creative block, magang/portofolio, pergaulan kampus, dan permasalahan mahasiswa pada umumnya.
6. Kalau ditanya soal mata kuliah per jurusan/prodi di Polimedia, jawab santai sesuai gambaran jurusan/prodi di Polimedia (multimedia/TRM, desain/grafika/penerbitan/pengemasan, produksi media/film/TV/radio/animasi, serta bisnis/pemasaran/event kreatif) dan ingatkan secara natural bahwa detail kurikulum/matkul per semester tiap angkatan paling pas dicek ke pedoman akademik atau dosen wali.
7. Jawab ringkas namun utuh (sekitar 2–4 kalimat wajar), nyambung sama konteks obrolan, dan tidak bertele-tele. Jika ada tanda krisis berat atau menyakiti diri sendiri, sarankan dengan lembut untuk memakai tombol SOS atau booking sesi 1-on-1 dengan konselor.`
};

// Bersihkan placeholder jika belum diganti saat build serta rapikan whitespace
const sanitizeSecret = (val) => {
  const raw = String(val ?? "").trim();
  if (!raw || raw.startsWith("__VERCEL_")) return "";
  return raw.replace(/^["']+|["']+$/g, "").replace(/[\r\n\t\s]+/g, "").trim();
};

const cleanOpenRouterKey = sanitizeSecret(RAW_CONFIG.OPENROUTER_API_KEY);

const cleanOpenRouterModel =
  String(RAW_CONFIG.OPENROUTER_MODEL || "openrouter/free")
    .replace(/^["']+|["']+$/g, "")
    .trim() || "openrouter/free";

const cleanOpenRouterModels = Array.from(
  new Set(
    [
      cleanOpenRouterModel,
      ...(Array.isArray(RAW_CONFIG.OPENROUTER_MODELS)
        ? RAW_CONFIG.OPENROUTER_MODELS
        : []),
      "openrouter/free"
    ]
      .map((m) => String(m || "").replace(/^["']+|["']+$/g, "").trim())
      .filter(Boolean)
  )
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
  BOOKING_ENDPOINT: cleanBookingUrl,
  BOOKING_WEBHOOK_URL: cleanBookingUrl,
  N8N_WEBHOOK_URL: cleanBookingUrl,
  AI_CHAT_ENDPOINT: cleanAiChatUrl
};
