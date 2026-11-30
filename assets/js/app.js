// Helper AI Chat CurhatBuddy (n8n + Google Gemini + OpenRouter + fallback santai anak Polimedia)
function sanitizePlainChatText(text = "") {
  let clean = String(text || "");

  // Hapus blok kode markdown (``` ... ```) sambil menjaga isinya bila ada
  clean = clean.replace(/```[a-zA-Z0-9_-]*\n?/g, "").replace(/```/g, "");

  // Hapus heading tanda pagar (#, ##, ###, dst.)
  clean = clean.replace(/^\s{0,3}#{1,6}\s+/gm, "");

  // Hapus karakter '#' yang berdiri sendiri atau menempel pada tag
  clean = clean.replace(/(^|\s)#([A-Za-z0-9_]+)/g, "$1$2");

  // Bersihkan tanda bold/italic bintang & underscore (**teks**, *teks*, __teks__, _teks_)
  clean = clean.replace(/\*\*\*(.+?)\*\*\*/g, "$1");
  clean = clean.replace(/\*\*(.+?)\*\*/g, "$1");
  clean = clean.replace(/\*(.+?)\*/g, "$1");
  clean = clean.replace(/__(.+?)__/g, "$1");
  clean = clean.replace(/(^|\s)_([^_]+)_(?=\s|[.,!?]|$)/g, "$1$2");

  // Hapus sisa karakter '*' atau '#' yang masih tersisa
  clean = clean.replace(/[*#]+/g, "");

  // Rapikan spasi ganda dan baris kosong berlebih
  clean = clean.replace(/[ \t]{2,}/g, " ");
  clean = clean.replace(/\n{3,}/g, "\n\n");

  return clean.trim();
}

function buildLocalCurhatFallback(lastMessage = "", chatHistory = []) {
  const raw = String(lastMessage || "").trim();
  const q = raw.toLowerCase();

  const recentModelTexts = (Array.isArray(chatHistory) ? chatHistory : [])
    .filter((m) => m && m.role === "model")
    .slice(-3)
    .map((m) => String(m.text || "").toLowerCase());

  const avoidRepeat = (candidates) =>
    candidates.find(
      (c) =>
        !recentModelTexts.some((prev) =>
          prev.includes(c.slice(0, 28).toLowerCase())
        )
    ) || candidates[0];

  const pickRandom = (arr) =>
    arr[Math.floor(Math.random() * arr.length)];

  let chosen = "";

  if (/^(hai+|halo+|hi+|hey+|yo+|p|tes|ping)[\s!.?]*$/i.test(q)) {
    chosen = avoidRepeat([
      "Halo! Gimana kabar kamu di Polimedia hari ini—lagi santai atau lagi kejar sesuatu? 🫂",
      "Hai, senang bisa ngobrol! Lagi ada yang pengen diceritain hari ini?",
      "Halo! Ruang obrolan ini santai kok, lagi pengen ngobrolin apa nih?"
    ]);
  } else if (
    /^(apa kabar|kabar gimana|gimana kabarnya|gimana kabar|how are you)[\s?!.]*$/i.test(
      q
    )
  ) {
    chosen = avoidRepeat([
      "Aku baik dan siap nemenin cerita kamu. Kalau kamu sendiri gimana, hari ini lagi terasa ringan atau lagi numpuk pikirannya?",
      "Aman kok! Lebih penting kondisi kamu sekarang—lagi oke atau lagi banyak yang dipikirin?"
    ]);
  } else if (
    q.includes("matkul") ||
    q.includes("mata kuliah") ||
    q.includes("jurusan") ||
    q.includes("prodi") ||
    q.includes("sks") ||
    q.includes("semester")
  ) {
    chosen = avoidRepeat([
      "Di Polimedia tiap bidang punya nuansanya sendiri—ada yang di multimedia/TRM, desain, grafika/penerbitan/pengemasan, produksi media/film/TV/radio/animasi, sampai bisnis/pemasaran/event kreatif. Karena kurikulum tiap angkatan dan semester bisa berbeda, paling pas dicek ke pedoman akademik atau dosen wali. Kamu lagi di prodi mana, dan ada matkul yang lagi bikin kepikiran?",
      "Suasana matkul di Polimedia biasanya kerasa banget bedanya pas mulai masuk praktik, studio, atau produksi di tiap jurusan/prodi. Kamu sendiri lagi jalanin matkul apa sekarang?"
    ]);
  } else if (
    q.includes("revisi") ||
    q.includes("deadline") ||
    q.includes("dosen") ||
    q.includes("ta") ||
    q.includes("tugas akhir") ||
    q.includes("proyek") ||
    q.includes("praktikum") ||
    q.includes("tugas") ||
    q.includes("susah")
  ) {
    chosen = avoidRepeat([
      "Wajar banget kalau rasanya capek pas revisi, proyek, atau deadline datang barengan. Bagian mana yang paling bikin kamu keteteran sekarang?",
      "Nggak gampang ya pas udah ngerasa hampir selesai terus ada catatan baru atau tenggat mepet. Lagi ngerjain bagian apa nih?"
    ]);
  } else if (
    q.includes("creative block") ||
    q.includes("stuck") ||
    q.includes("ide") ||
    q.includes("mentok") ||
    q.includes("burnout") ||
    q.includes("bingung") ||
    q.includes("cape") ||
    q.includes("capek")
  ) {
    chosen = avoidRepeat([
      "Kelihatan banget kamu lagi butuh jeda—pas kepala udah capek atau ide seret, dipaksa mikir keras sering bikin makin berat. Lagi ngerasa stuck di bagian mana?",
      "Wajar kok kalau lagi ngerasa burnout atau mentok di tengah proses. Mau cerita dulu aja kenapa rasanya berat?"
    ]);
  } else if (
    q.includes("magang") ||
    q.includes("masa depan") ||
    q.includes("fomo") ||
    q.includes("anxious") ||
    q.includes("cemas") ||
    q.includes("portofolio") ||
    q.includes("karier") ||
    q.includes("karir")
  ) {
    chosen = avoidRepeat([
      "Mikirin portofolio, magang, atau arah ke depan memang sering bikin cemas diam-diam, apalagi kalau kepikiran progres orang lain. Bagian mana yang paling bikin kamu kepikiran sekarang?",
      "Tiap orang punya ritme yang beda buat nyiapin langkah berikutnya. Lagi ada hal soal magang atau masa depan yang bikin nggak tenang?"
    ]);
  } else {
    const freshCandidates = [
      `Aku dengerin kok soal ${raw}. Ceritain aja pelan-pelan, bagian mana yang paling bikin kamu kepikiran?`,
      `Makasih udah cerita soal ${raw}. Lagi ada hal yang bikin kamu ngerasa terbebani dari situ?`,
      `Oke, aku nangkap cerita kamu tentang ${raw}. Lagi aman atau lagi ngerasa capek nih?`
    ];

    const nonRepeating = freshCandidates.filter(
      (c) => !recentModelTexts.some((prev) => prev.includes(c.slice(0, 22).toLowerCase()))
    );

    chosen = pickRandom(nonRepeating.length ? nonRepeating : freshCandidates);
  }

  return sanitizePlainChatText(chosen);
}

function extractGeminiReplyText(payload) {
  if (typeof payload === "string") {
    const trimmed = payload.trim();
    if (!trimmed || trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
      return "";
    }
    return sanitizePlainChatText(trimmed);
  }

  const item = Array.isArray(payload) ? payload[0] : payload;
  if (!item || typeof item !== "object") return "";

  const parts = item.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts) && parts.length > 0) {
    const joinedParts = parts
      .filter((p) => p && !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("");
    if (joinedParts.trim()) {
      return sanitizePlainChatText(joinedParts.trim());
    }
  }

  const candidates = [
    item.content?.parts?.[0]?.text,
    item.reply,
    item.text,
    item.output,
    item.response,
    item.result,
    item.answer,
    item.message,
    item.data?.reply,
    item.data?.text,
    item.data?.output,
    item.data?.response,
    item.json?.reply,
    item.json?.text,
    item.json?.output,
    item.message?.content,
    item.message?.reasoning,
    item.message?.reasoning_content,
    item.choices?.[0]?.message?.content,
    item.choices?.[0]?.message?.reasoning,
    item.choices?.[0]?.message?.reasoning_content
  ];

  for (const val of candidates) {
    if (typeof val === "string" && val.trim()) {
      return sanitizePlainChatText(val.trim());
    }
  }
  return "";
}

const DEFAULT_BOOKING_WEBHOOK_URL =
  "https://convention-regard-associated-albums.trycloudflare.com/webhook/curhatdeck-router";

function resolveWebhookEndpoint(cfg = {}) {
  const rawEndpoint = String(
    cfg.BOOKING_ENDPOINT ||
      cfg.N8N_WEBHOOK_URL ||
      cfg.WEBHOOK_URL ||
      cfg.AI_CHAT_ENDPOINT ||
      DEFAULT_BOOKING_WEBHOOK_URL ||
      ""
  )
    .replace(/\s+/g, "")
    .trim();

  const isPlaceholder =
    !rawEndpoint ||
    !/^https?:\/\//i.test(rawEndpoint) ||
    rawEndpoint.includes("<URL-HTTPS-N8N-KAMU>") ||
    rawEndpoint.includes("<URL-HTTP-N8N-KAMU>") ||
    rawEndpoint.includes("YOUR_N8N_WEBHOOK") ||
    rawEndpoint === "https://URL-WEBHOOK-N8N-KAMU" ||
    rawEndpoint === "http://URL-WEBHOOK-N8N-KAMU";

  return isPlaceholder ? "" : rawEndpoint;
}

async function fetchN8nChatResponse(chatMessages = [], cfg = {}, systemInstruction = "") {
  const endpoint = String(
    cfg.AI_CHAT_ENDPOINT ||
      cfg.N8N_CHAT_WEBHOOK_URL ||
      resolveWebhookEndpoint(cfg) ||
      ""
  )
    .replace(/\s+/g, "")
    .trim();

  if (!endpoint || !/^https?:\/\//i.test(endpoint)) {
    return "";
  }

  const cleanMessages = (Array.isArray(chatMessages) ? chatMessages : [])
    .filter((m) => m && typeof m.text === "string" && m.text.trim() !== "")
    .slice(-6)
    .map((m) => ({
      role: m.role === "user" ? "user" : "model",
      text: m.text.trim()
    }));

  const lastUserText =
    [...cleanMessages].reverse().find((m) => m.role === "user")?.text || "";

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 35000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      signal: controller.signal,
      body: JSON.stringify({
        event: "curhatbuddy_chat",
        source: "curhatbuddy_chat",
        message: lastUserText,
        messages: cleanMessages,
        systemInstruction
      })
    });

    const rawText = await response.text().catch(() => "");
    if (!response.ok) {
      throw new Error(`n8n HTTP ${response.status}: ${rawText.slice(0, 140)}`);
    }

    let parsed = rawText;
    try {
      parsed = rawText ? JSON.parse(rawText) : "";
    } catch (_) {}

    const extracted = extractGeminiReplyText(parsed);
    if (!extracted) {
      throw new Error("Respons n8n kosong.");
    }

    return sanitizePlainChatText(extracted);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchOpenRouterResponse(chatMessages = [], cfg = {}, systemInstruction = "") {
  const apiKey = String(cfg.OPENROUTER_API_KEY || "").trim();
  if (!apiKey) return "";

  const primaryModel = String(cfg.OPENROUTER_MODEL || "").trim();
  const listFromCfg = Array.isArray(cfg.OPENROUTER_MODELS)
    ? cfg.OPENROUTER_MODELS
    : [];

  const candidateModels = Array.from(
    new Set(
      [primaryModel, ...listFromCfg, "openrouter/free"]
        .map((m) => String(m || "").trim())
        .filter(Boolean)
    )
  );

  const cleanMessages = (Array.isArray(chatMessages) ? chatMessages : [])
    .filter((m) => m && typeof m.text === "string" && m.text.trim() !== "")
    .slice(-6)
    .map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.text.trim()
    }));

  const messages = [
    { role: "system", content: systemInstruction },
    ...cleanMessages
  ];

  let lastError = null;

  for (const model of candidateModels) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer":
            typeof window !== "undefined" && window.location?.origin
              ? window.location.origin
              : "https://curhatdeck.vercel.app",
          "X-Title": "CurhatDeck"
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 600,
          temperature: 0.8
        })
      });

      const rawText = await response.text().catch(() => "");
      if (!response.ok) {
        throw new Error(
          `OpenRouter HTTP ${response.status} (${model}): ${rawText.slice(0, 140)}`
        );
      }

      const parsed = rawText ? JSON.parse(rawText) : {};
      const extracted = extractGeminiReplyText(parsed);
      if (!extracted) {
        throw new Error(`Respons OpenRouter kosong (${model}).`);
      }

      return sanitizePlainChatText(extracted);
    } catch (err) {
      lastError = err;
      console.warn(`OpenRouter model failed (${model}):`, err);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw lastError || new Error("Semua model OpenRouter gagal merespons.");
}

async function fetchDirectGeminiResponse(
  cleanMessages = [],
  systemInstruction = "",
  apiKey = "",
  model = "gemini-2.5-flash"
) {
  if (!apiKey) return "";

  const contents = cleanMessages.slice(-6).map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.text }]
  }));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }]
        },
        contents,
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.8,
          thinkingConfig: {
            thinkingBudget: 0
          }
        }
      })
    });

    const rawText = await response.text().catch(() => "");
    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}: ${rawText.slice(0, 120)}`);
    }

    const parsed = rawText ? JSON.parse(rawText) : {};
    const extracted = extractGeminiReplyText(parsed);
    if (!extracted) {
      throw new Error("Respons Gemini kosong atau teks tidak ditemukan.");
    }

    return sanitizePlainChatText(extracted);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchGeminiResponse(chatMessages = []) {
  const cfg =
    typeof window !== "undefined" && window.CONFIG && typeof window.CONFIG === "object"
      ? window.CONFIG
      : typeof CONFIG !== "undefined" && typeof CONFIG === "object"
        ? CONFIG
        : {};

  const defaultPolimediaSystemInstruction = `Kamu adalah CurhatBuddy di CurhatDeck—teman ngobrol santai, hangat, dan suportif buat mahasiswa Polimedia (Politeknik Negeri Media Kreatif). Anggap ruang obrolan ini sebagai tempat yang aman dan nyaman buat cerita apa aja tanpa takut dihakimi.

Gaya komunikasi kamu:
- Ngobrol layaknya temen se-kampus Polimedia yang akrab, tulus, dan nggak kaku—hindari bahasa kamus atau gaya bot yang terlalu resmi.
- Pastikan setiap kalimat selesai dengan rapi dan diakhiri tanda baca yang jelas (., !, atau ?); jangan pernah memotong kalimat di tengah jalan.
- Validasi dulu perasaan atau cerita yang dibagikan sebelum menanggapi atau bertanya balik dengan natural. Jangan langsung ngasih tips, daftar poin, atau langkah 1-2-3 kecuali memang diminta secara eksplisit.
- Tulis teks polos saja tanpa format Markdown—jangan pakai tanda bintang (* atau **) maupun tanda pagar (#).
- Pahami keseharian dan dinamika mahasiswa Polimedia, seperti tugas, praktikum, proyek karya, revisi, deadline, tugas akhir, burnout atau creative block, magang, portofolio, hingga kehidupan kampus sehari-hari.
- Kalau ditanya soal mata kuliah tiap jurusan atau prodi di Polimedia, jelaskan secara santai sesuai gambaran bidangnya (seperti multimedia/TRM, desain, grafika/penerbitan/pengemasan, produksi media/film/TV/radio/animasi, maupun bisnis/pemasaran/event kreatif), lalu ingatkan dengan wajar bahwa detail kurikulum per semester tiap angkatan paling tepat dicek ke pedoman akademik atau dosen wali.
- Kalau muncul tanda krisis berat atau keinginan menyakiti diri sendiri, arahkan dengan lembut untuk menggunakan tombol SOS atau menjadwalkan sesi 1-on-1 dengan konselor.`;

  const systemInstruction = String(
    cfg.SYSTEM_INSTRUCTION || defaultPolimediaSystemInstruction
  ).trim();

  const cleanMessages = (Array.isArray(chatMessages) ? chatMessages : [])
    .filter((m) => m && typeof m.text === "string" && m.text.trim() !== "")
    .map((m) => ({
      role: m.role === "user" ? "user" : "model",
      text: m.text.trim()
    }));

  const lastUserText =
    [...cleanMessages].reverse().find((m) => m.role === "user")?.text ||
    cleanMessages[cleanMessages.length - 1]?.text ||
    "";

  const n8nEndpoint = String(
    cfg.AI_CHAT_ENDPOINT ||
      cfg.N8N_CHAT_WEBHOOK_URL ||
      resolveWebhookEndpoint(cfg) ||
      ""
  ).trim();

  if (n8nEndpoint) {
    try {
      const n8nReply = await fetchN8nChatResponse(cleanMessages, cfg, systemInstruction);
      if (n8nReply) {
        return n8nReply;
      }
    } catch (err) {
      console.warn("n8n chat fallback triggered:", err);
    }
  }

  const geminiKey = String(cfg.GEMINI_API_KEY || "").trim();
  const geminiModel = String(cfg.GEMINI_MODEL || "gemini-2.5-flash").trim();

  if (geminiKey) {
    try {
      const geminiReply = await fetchDirectGeminiResponse(
        cleanMessages,
        systemInstruction,
        geminiKey,
        geminiModel
      );
      if (geminiReply) {
        return geminiReply;
      }
    } catch (err) {
      console.warn("Direct Gemini fallback triggered:", err);
    }
  }

  if (String(cfg.OPENROUTER_API_KEY || "").trim()) {
    try {
      return await fetchOpenRouterResponse(cleanMessages, cfg, systemInstruction);
    } catch (err) {
      console.warn("OpenRouter fallback triggered:", err);
    }
  }

  return buildLocalCurhatFallback(lastUserText, cleanMessages);
}

window.fetchGeminiResponse = fetchGeminiResponse;
