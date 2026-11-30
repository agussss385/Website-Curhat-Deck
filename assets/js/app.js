// Helper AI Chat CurhatBuddy (n8n + OpenRouter + Gemini + fallback santai anak Polimedia)
function sanitizePlainChatText(text = "") {
  let clean = String(text || "");

  // Hapus heading tanda pagar (#, ##, ###, dst.)
  clean = clean.replace(/^\s{0,3}#{1,6}\s+/gm, "");

  // Hapus karakter '#' yang berdiri sendiri atau menempel pada tag
  clean = clean.replace(/(^|\s)#([A-Za-z0-9_]+)/g, "$1$2");

  // Bersihkan tanda bold/italic bintang (**teks**, *teks*, __teks__, _teks_)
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
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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

  if (String(cfg.OPENROUTER_API_KEY || "").trim()) {
    try {
      return await fetchOpenRouterResponse(cleanMessages, cfg, systemInstruction);
    } catch (err) {
      console.warn("OpenRouter fallback triggered:", err);
    }
  }

  const apiKey = String(cfg.GEMINI_API_KEY || "").trim();
  const model = String(cfg.GEMINI_MODEL || "gemini-3-flash-preview").trim();

  if (!apiKey) {
    return buildLocalCurhatFallback(lastUserText, cleanMessages);
  }

  const contents = cleanMessages.slice(-6).map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.text }]
  }));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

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
    if (extracted) {
      return sanitizePlainChatText(extracted);
    }

    throw new Error("Respons Gemini kosong atau teks tidak ditemukan.");
  } catch (err) {
    console.warn("Direct Gemini fallback triggered:", err);
    return buildLocalCurhatFallback(lastUserText, cleanMessages);
  } finally {
    clearTimeout(timeoutId);
  }
}

window.fetchGeminiResponse = fetchGeminiResponse;

const STUDENT_ACCOUNTS_STORAGE_KEY = "curhatdeck_student_accounts_v1";
const STUDENT_SESSION_STORAGE_KEY = "curhatdeck_student_session_v1";
const COUNSELOR_ACCOUNTS_STORAGE_KEY = "curhatdeck_counselor_accounts_v1";
const COUNSELOR_SESSION_STORAGE_KEY = "curhatdeck_counselor_session_v1";
const BOOKINGS_STORAGE_KEY = "curhatdeck_bookings_v1";
const THEME_STORAGE_KEY = "curhatdeck_theme_v1";

function loadStudentAccounts() {
  try {
    const raw = localStorage.getItem(STUDENT_ACCOUNTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveStudentAccounts(accounts) {
  try {
    localStorage.setItem(
      STUDENT_ACCOUNTS_STORAGE_KEY,
      JSON.stringify(Array.isArray(accounts) ? accounts : [])
    );
  } catch (_) {}
}

function loadActiveStudentSession() {
  try {
    const raw = localStorage.getItem(STUDENT_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.name) {
      return parsed;
    }
  } catch (_) {}
  return null;
}

function saveActiveStudentSession(session) {
  try {
    if (session) {
      localStorage.setItem(
        STUDENT_SESSION_STORAGE_KEY,
        JSON.stringify(session)
      );
    } else {
      localStorage.removeItem(STUDENT_SESSION_STORAGE_KEY);
    }
  } catch (_) {}
}

function loadCounselorAccounts() {
  try {
    const raw = localStorage.getItem(COUNSELOR_ACCOUNTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveCounselorAccounts(accounts) {
  try {
    localStorage.setItem(
      COUNSELOR_ACCOUNTS_STORAGE_KEY,
      JSON.stringify(Array.isArray(accounts) ? accounts : [])
    );
  } catch (_) {}
}

function loadActiveCounselorSession() {
  try {
    const raw = localStorage.getItem(COUNSELOR_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.name) {
      return parsed;
    }
  } catch (_) {}
  return null;
}

function saveActiveCounselorSession(session) {
  try {
    if (session) {
      localStorage.setItem(
        COUNSELOR_SESSION_STORAGE_KEY,
        JSON.stringify(session)
      );
    } else {
      localStorage.removeItem(COUNSELOR_SESSION_STORAGE_KEY);
    }
  } catch (_) {}
}

function normalizeBookingRecord(raw) {
  if (!raw || typeof raw !== "object") return null;
  const bookingId = String(raw.bookingId || raw.id || `CD-${Date.now()}`).trim();
  const mode = /^online$/i.test(String(raw.mode || "").trim()) ? "Online" : "Offline";
  const location = String(
    raw.location || (mode === "Online" ? "Online (Google Meet)" : "Ruang Konseling")
  ).trim();
  const date = String(raw.date || "").trim();
  const time = String(raw.time || "").trim();
  const schedule = String(
    raw.schedule || [date, time ? `(${time})` : ""].filter(Boolean).join(" ") || "-"
  ).trim();
  const contact = String(raw.contact || raw.targetEmail || raw.email || "-").trim();
  const emailMatch = contact.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const resolvedEmail = String(
    raw.targetEmail || raw.email || (emailMatch ? emailMatch[0] : "") || ""
  )
    .trim()
    .toLowerCase();
  const topic = String(
    raw.topic || raw.note || raw.catatan || raw.topik || "-"
  ).trim();

  return {
    ...raw,
    id: bookingId,
    bookingId,
    name: String(raw.name || "Mahasiswa").trim(),
    contact,
    targetEmail: resolvedEmail,
    email: resolvedEmail,
    faculty: String(raw.faculty || raw.major || "-").trim(),
    mode,
    platform: mode === "Online" ? "Google Meet" : "",
    location,
    meetingLink: String(raw.meetingLink || raw.meetLink || "").trim(),
    date,
    time,
    schedule,
    topic,
    note: topic,
    catatan: topic,
    status: String(raw.status || "Pending").trim() || "Pending"
  };
}

function loadBookingsFromStorage() {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeBookingRecord).filter(Boolean);
  } catch (_) {
    return [];
  }
}

function saveBookingsToStorage(list) {
  try {
    const normalized = (Array.isArray(list) ? list : [])
      .map(normalizeBookingRecord)
      .filter(Boolean);
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(normalized));
  } catch (_) {}
}

function appData() {
  const initialWelcome = {
    role: "model",
    text: "Halo! Aku CurhatBuddy 🫂 Mau ngobrolin masalah di Polimedia, matkul per jurusan, tugas/revisi, atau apa aja yang lagi kepikiran? Santai aja di sini."
  };

  return {
    currentRole: "student",
    activeTab: "ai-chat",
    counselorStatus: "Online",
    counselorUser: null,
    showSosModal: false,
    studentUser: null,
    userInput: "",
    isAiThinking: false,
    chatMessages: [initialWelcome],
    isSubmittingBooking: false,
    bookings: [],
    bookingForm: {
      name: "",
      contact: "",
      faculty: "",
      mode: "Offline",
      platform: "Google Meet",
      location: "",
      date: "",
      time: "",
      topic: ""
    },
    toast: {
      show: false,
      type: "success",
      message: "",
      _timer: null
    },
    authModal: {
      isOpen: false,
      mode: "login",
      loginForm: {
        name: "",
        password: ""
      },
      registerForm: {
        name: "",
        email: "",
        faculty: "",
        password: ""
      }
    },
    counselorAuthModal: {
      isOpen: false,
      mode: "login",
      loginForm: {
        identifier: "",
        password: ""
      },
      registerForm: {
        name: "",
        email: "",
        specialty: "",
        code: "",
        password: ""
      }
    },

    theme: "dark",
    currentDateLabel: "",
    currentTimeLabel: "",
    _clockTimer: null,

    isListening: false,
    speechSupported:
      typeof window !== "undefined" &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
    _recognition: null,
    isBuddyHovered: false,
    copiedMessageIndex: null,
    bookingFilterStatus: "Semua",
    bookingFilterMode: "Semua",
    bookingSearch: "",
    copiedBookingKey: "",

    selectedMood: "",
    moodOptions: [
      { label: "Overthinking", emoji: "🌀", prompt: "Kepala lagi penuh banget dan gampang overthinking nih." },
      { label: "Revisi & Deadline", emoji: "🎬", prompt: "Lagi kejar-kejaran sama revisi dan deadline kampus." },
      { label: "Creative Block", emoji: "🎨", prompt: "Ide lagi seret banget dan kerasa stuck pas berkarya." },
      { label: "Butuh Temen Ngobrol", emoji: "🫂", prompt: "Pengen ngobrol santai aja biar kepala agak lega." }
    ],
    groundingNotes: [
      "Nggak semua hal harus beres hari ini. Tarik napas pelan dulu.",
      "Progres pelan tetap progres—nggak perlu bandingin ritme kamu sama orang lain.",
      "Kalau kepala udah penuh, tumpahin aja pelan-pelan di sini tanpa nahan sendiri."
    ],
    groundingIndex: 0,

    get isDark() {
      return this.theme !== "light";
    },

    get buddyBubbleText() {
      if (this.isListening) {
        return "Dengerin suara kamu nih... 🎙️";
      }
      if (this.isAiThinking) {
        return "Lagi nyusun jawaban buat kamu... ✨";
      }
      if (this.isBuddyHovered) {
        return this.studentUser
          ? `Siap nemenin ${this.studentUser.name} ngobrol!`
          : "Klik chat atau login dulu yuk!";
      }
      if (this.studentUser) {
        return `Halo ${this.studentUser.name}! CurhatBuddy siap`;
      }
      return "CurhatBuddy • Login dulu ya";
    },

    get bookingStats() {
      const list = Array.isArray(this.bookings) ? this.bookings : [];
      return {
        total: list.length,
        pending: list.filter((b) => (b.status || "Pending") === "Pending").length,
        approved: list.filter((b) => b.status === "Disetujui").length,
        done: list.filter((b) => b.status === "Selesai").length
      };
    },

    get filteredBookings() {
      const q = String(this.bookingSearch || "").trim().toLowerCase();
      return (Array.isArray(this.bookings) ? this.bookings : []).filter((b) => {
        const currentStatus = b.status || "Pending";
        const currentMode = b.mode || "Offline";

        const matchStatus =
          this.bookingFilterStatus === "Semua" ||
          currentStatus === this.bookingFilterStatus;

        const matchMode =
          this.bookingFilterMode === "Semua" ||
          currentMode === this.bookingFilterMode;

        const hay = [
          b.bookingId,
          b.id,
          b.name,
          b.faculty,
          b.major,
          b.contact,
          b.targetEmail,
          b.email,
          b.topic,
          b.note,
          b.catatan,
          b.meetingLink
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        const matchSearch = !q || hay.includes(q);
        return matchStatus && matchMode && matchSearch;
      });
    },

    initTheme() {
      try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === "light" || saved === "dark") {
          this.theme = saved;
        } else if (
          typeof window !== "undefined" &&
          window.matchMedia &&
          window.matchMedia("(prefers-color-scheme: light)").matches
        ) {
          this.theme = "light";
        }
      } catch (_) {}
      this.applyThemeClass();
    },

    applyThemeClass() {
      if (typeof document === "undefined") return;
      const isLight = this.theme === "light";
      document.documentElement.classList.toggle("light", isLight);
      document.body.classList.toggle("theme-light", isLight);
    },

    toggleTheme() {
      this.theme = this.theme === "light" ? "dark" : "light";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, this.theme);
      } catch (_) {}
      this.applyThemeClass();
      this.showToast(
        this.theme === "light" ? "Mode Terang aktif ☀️" : "Mode Gelap aktif 🌙"
      );
      this.refreshIcons();
    },

    updateClock() {
      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, "0");

      try {
        this.currentDateLabel = new Intl.DateTimeFormat("id-ID", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
          timeZone: "Asia/Jakarta"
        }).format(now);

        const parts = new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "Asia/Jakarta"
        }).formatToParts(now);

        const hh = parts.find((p) => p.type === "hour")?.value || pad2(now.getHours());
        const mm = parts.find((p) => p.type === "minute")?.value || pad2(now.getMinutes());
        const ss = parts.find((p) => p.type === "second")?.value || pad2(now.getSeconds());

        this.currentTimeLabel = `${hh}:${mm}:${ss} WIB`;
      } catch (_) {
        this.currentDateLabel = now.toLocaleDateString("id-ID", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric"
        });
        this.currentTimeLabel = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())} WIB`;
      }
    },

    startClock() {
      this.updateClock();
      if (this._clockTimer) {
        clearInterval(this._clockTimer);
      }
      this._clockTimer = setInterval(() => {
        this.updateClock();
      }, 1000);
    },

    init() {
      this.initTheme();
      this.startClock();

      this.bookings = loadBookingsFromStorage();

      const savedStudent = loadActiveStudentSession();
      if (savedStudent) {
        this.studentUser = savedStudent;
        if (savedStudent.faculty && !this.bookingForm.faculty) {
          this.bookingForm.faculty = savedStudent.faculty;
        }
        if (savedStudent.name && !this.bookingForm.name) {
          this.bookingForm.name = savedStudent.name;
        }
        if (savedStudent.email && !this.bookingForm.contact) {
          this.bookingForm.contact = savedStudent.email;
        }
      }

      const savedCounselor = loadActiveCounselorSession();
      if (savedCounselor) {
        this.counselorUser = savedCounselor;
      }

      this.refreshIcons();
      this.scrollChatToBottom();
    },

    isValidEmail(val) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || "").trim());
    },

    ensureStudentLoggedIn(featureLabel = "fitur ini") {
      if (this.studentUser) {
        return true;
      }
      this.showToast(
        `Silakan login terlebih dahulu untuk memakai ${featureLabel}.`,
        "error"
      );
      this.openAuthModal("login");
      return false;
    },

    showToast(message, type = "success") {
      this.toast.message = message;
      this.toast.type = type;
      this.toast.show = true;

      if (this.toast._timer) {
        clearTimeout(this.toast._timer);
      }

      this.toast._timer = setTimeout(() => {
        this.toast.show = false;
      }, 3500);
    },

    refreshIcons() {
      this.$nextTick(() => {
        if (window.lucide && typeof window.lucide.createIcons === "function") {
          try {
            window.lucide.createIcons();
          } catch (_) {}
        }
      });
    },

    scrollChatToBottom() {
      this.$nextTick(() => {
        const win = document.getElementById("chatWindow");
        if (win) {
          win.scrollTop = win.scrollHeight;
        }
      });
    },

    nextGroundingNote() {
      if (!Array.isArray(this.groundingNotes) || this.groundingNotes.length === 0) {
        return;
      }
      this.groundingIndex = (this.groundingIndex + 1) % this.groundingNotes.length;
      this.refreshIcons();
    },

    setMood(moodObj) {
      if (!moodObj || !moodObj.label) return;
      this.selectedMood =
        this.selectedMood === moodObj.label ? "" : moodObj.label;

      if (this.selectedMood && moodObj.prompt && !this.userInput.trim()) {
        this.userInput = moodObj.prompt;
      }
      this.refreshIcons();
    },

    async copyAiReply(text, index) {
      const content = sanitizePlainChatText(String(text || ""));
      if (!content) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(content);
        } else {
          const temp = document.createElement("textarea");
          temp.value = content;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        this.copiedMessageIndex = index;
        this.showToast("Balasan AI disalin ke clipboard.");
        this.refreshIcons();
        setTimeout(() => {
          if (this.copiedMessageIndex === index) {
            this.copiedMessageIndex = null;
            this.refreshIcons();
          }
        }, 1800);
      } catch (_) {
        this.showToast("Gagal menyalin teks.", "error");
      }
    },

    async copyBookingCode(booking) {
      const code = String(booking?.bookingId || booking?.id || "").trim();
      if (!code) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
        }
        this.copiedBookingKey = code;
        this.showToast(`Kode booking ${code} disalin.`);
        setTimeout(() => {
          if (this.copiedBookingKey === code) {
            this.copiedBookingKey = "";
          }
        }, 1800);
      } catch (_) {}
    },

    openAuthModal(mode = "login") {
      this.authModal.mode = mode === "register" ? "register" : "login";
      if (this.studentUser && !this.authModal.loginForm.name) {
        this.authModal.loginForm.name = this.studentUser.name || "";
      }
      this.authModal.isOpen = true;
      this.refreshIcons();
    },

    closeAuthModal() {
      this.authModal.isOpen = false;
      this.refreshIcons();
    },

    registerStudent() {
      const name = String(this.authModal.registerForm.name || "").trim();
      const email = String(this.authModal.registerForm.email || "")
        .trim()
        .toLowerCase();
      const faculty = String(this.authModal.registerForm.faculty || "").trim();
      const password = String(this.authModal.registerForm.password || "");

      if (!name) {
        this.showToast("Nama lengkap wajib diisi!", "error");
        return;
      }

      if (!email || !this.isValidEmail(email)) {
        this.showToast("Masukkan email yang valid!", "error");
        return;
      }

      if (!password || password.length < 4) {
        this.showToast("Password minimal 4 karakter!", "error");
        return;
      }

      const accounts = loadStudentAccounts();
      const exists = accounts.some(
        (acc) =>
          String(acc.email || "").toLowerCase() === email ||
          String(acc.name || "").toLowerCase() === name.toLowerCase()
      );

      if (exists) {
        this.showToast(
          "Akun mahasiswa sudah terdaftar. Silakan masuk.",
          "error"
        );
        this.authModal.loginForm.name = name;
        this.authModal.mode = "login";
        this.refreshIcons();
        return;
      }

      const newAcc = {
        id: `std-${Date.now()}`,
        name,
        email,
        faculty: faculty || "Polimedia",
        password
      };

      accounts.unshift(newAcc);
      saveStudentAccounts(accounts);

      this.authModal.loginForm.name = name;
      this.authModal.loginForm.password = "";
      this.authModal.registerForm = {
        name: "",
        email: "",
        faculty: "",
        password: ""
      };
      this.authModal.mode = "login";
      this.showToast(`Akun ${name} berhasil dibuat! Silakan masuk.`);
      this.refreshIcons();
    },

    loginStudent() {
      const nameInput = String(this.authModal.loginForm.name || "").trim();
      const password = String(this.authModal.loginForm.password || "");

      if (!nameInput) {
        this.showToast("Masukkan nama atau email mahasiswa!", "error");
        return;
      }

      const accounts = loadStudentAccounts();
      const qLower = nameInput.toLowerCase();
      const matched = accounts.find(
        (acc) =>
          String(acc.name || "").toLowerCase() === qLower ||
          String(acc.email || "").toLowerCase() === qLower
      );

      if (matched && matched.password && password !== matched.password) {
        this.showToast("Password tidak sesuai!", "error");
        return;
      }

      const sessionUser = matched
        ? {
            id: matched.id,
            name: matched.name,
            email: matched.email,
            faculty: matched.faculty || "Polimedia"
          }
        : {
            id: `std-${Date.now()}`,
            name: nameInput,
            email: this.isValidEmail(nameInput) ? nameInput : "",
            faculty: "Polimedia"
          };

      this.studentUser = sessionUser;
      saveActiveStudentSession(sessionUser);

      if (!this.bookingForm.name) this.bookingForm.name = sessionUser.name;
      if (!this.bookingForm.contact && sessionUser.email) {
        this.bookingForm.contact = sessionUser.email;
      }
      if (!this.bookingForm.faculty && sessionUser.faculty) {
        this.bookingForm.faculty = sessionUser.faculty;
      }

      this.authModal.loginForm.password = "";
      this.authModal.isOpen = false;
      this.showToast(`Selamat datang, ${sessionUser.name}!`);
      this.refreshIcons();
    },

    logoutStudent() {
      this.studentUser = null;
      saveActiveStudentSession(null);
      this.showToast("Kamu sudah keluar dari akun mahasiswa.");
      this.refreshIcons();
    },

    openCounselorAuthModal(mode = "login") {
      this.counselorAuthModal.mode = mode === "register" ? "register" : "login";
      if (this.counselorUser && !this.counselorAuthModal.loginForm.identifier) {
        this.counselorAuthModal.loginForm.identifier =
          this.counselorUser.email || this.counselorUser.name || "";
      }
      this.counselorAuthModal.isOpen = true;
      this.refreshIcons();
    },

    closeCounselorAuthModal() {
      this.counselorAuthModal.isOpen = false;
      this.refreshIcons();
    },

    toggleRoleModal() {
      if (this.counselorUser) {
        this.switchRole(
          this.currentRole === "counselor" ? "student" : "counselor"
        );
        return;
      }
      this.openCounselorAuthModal("login");
    },

    registerCounselor() {
      const name = (this.counselorAuthModal.registerForm.name || "").trim();
      const email = (this.counselorAuthModal.registerForm.email || "")
        .trim()
        .toLowerCase();
      const specialty = (
        this.counselorAuthModal.registerForm.specialty || ""
      ).trim();
      const code = (this.counselorAuthModal.registerForm.code || "").trim();
      const password = String(
        this.counselorAuthModal.registerForm.password || ""
      );

      if (!name) {
        this.showToast("Nama lengkap konselor wajib diisi!", "error");
        return;
      }

      if (!email || !this.isValidEmail(email)) {
        this.showToast("Masukkan email konselor yang valid!", "error");
        return;
      }

      if (!password || password.length < 4) {
        this.showToast("Password konselor minimal 4 karakter!", "error");
        return;
      }

      const accounts = loadCounselorAccounts();
      const existingIndex = accounts.findIndex(
        (acc) => String(acc.email || "").toLowerCase() === email
      );

      if (existingIndex >= 0) {
        this.showToast(
          "Email konselor sudah terdaftar. Silakan masuk di tab Masuk Konselor.",
          "error"
        );
        this.counselorAuthModal.loginForm.identifier = email;
        this.counselorAuthModal.mode = "login";
        this.refreshIcons();
        return;
      }

      const newAccount = {
        id: `cns-${Date.now()}`,
        name,
        email,
        specialty: specialty || "Konseling Mahasiswa Polimedia",
        code,
        password
      };

      accounts.unshift(newAccount);
      saveCounselorAccounts(accounts);

      this.counselorAuthModal.loginForm.identifier = email;
      this.counselorAuthModal.loginForm.password = "";
      this.counselorAuthModal.registerForm = {
        name: "",
        email: "",
        specialty: "",
        code: "",
        password: ""
      };
      this.counselorAuthModal.mode = "login";
      this.showToast(
        `Akun konselor ${name} berhasil didaftarkan! Silakan masuk.`
      );
      this.refreshIcons();
    },

    loginCounselor() {
      const identifier = (
        this.counselorAuthModal.loginForm.identifier || ""
      ).trim();
      const password = String(this.counselorAuthModal.loginForm.password || "");

      if (!identifier) {
        this.showToast("Masukkan email atau nama konselor terlebih dahulu!", "error");
        return;
      }

      const accounts = loadCounselorAccounts();
      const idLower = identifier.toLowerCase();

      const matched = accounts.find(
        (acc) =>
          String(acc.email || "").toLowerCase() === idLower ||
          String(acc.name || "").toLowerCase() === idLower
      );

      if (!matched) {
        this.showToast(
          "Akun konselor belum terdaftar! Silakan daftar dulu di tab Daftar Konselor.",
          "error"
        );
        return;
      }

      if (matched.password && password !== matched.password) {
        this.showToast("Password konselor tidak sesuai!", "error");
        return;
      }

      this.counselorUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        specialty: matched.specialty || "Konseling Mahasiswa Polimedia",
        code: matched.code || ""
      };

      saveActiveCounselorSession(this.counselorUser);
      this.currentRole = "counselor";
      this.counselorStatus = "Online";
      this.counselorAuthModal.loginForm.password = "";
      this.counselorAuthModal.isOpen = false;
      this.showToast(`Masuk sebagai konselor: ${this.counselorUser.name}`);
      this.refreshIcons();
    },

    logoutCounselor() {
      this.counselorUser = null;
      saveActiveCounselorSession(null);
      this.currentRole = "student";
      this.showToast("Keluar dari akun konselor.");
      this.refreshIcons();
    },

    switchRole(role) {
      if (role === "counselor") {
        if (!this.counselorUser) {
          this.openCounselorAuthModal("login");
          return;
        }
        this.currentRole = "counselor";
        this.showToast(`Mode Konselor aktif (${this.counselorUser.name})`);
      } else {
        this.currentRole = "student";
        this.showToast("Mode Mahasiswa aktif");
      }
      this.refreshIcons();
    },

    clearChat() {
      this.chatMessages = [
        {
          role: "model",
          text: "Obrolan direset. Mau mulai cerita dari mana nih hari ini?"
        }
      ];
      this.refreshIcons();
      this.scrollChatToBottom();
    },

    async sendQuickPrompt(promptText = "") {
      if (!this.ensureStudentLoggedIn("CurhatBuddy AI")) {
        return;
      }
      return this.sendMessage(promptText);
    },

    async sendChatMessage(customPrompt = "") {
      return this.sendMessage(customPrompt);
    },

    async sendMessage(customPrompt = "") {
      if (this.isAiThinking) return;

      const textToSend = String(customPrompt || this.userInput || "").trim();
      if (!textToSend) return;

      if (!customPrompt) {
        this.userInput = "";
      }

      this.chatMessages.push({
        role: "user",
        text: textToSend
      });

      this.isAiThinking = true;
      this.refreshIcons();
      this.scrollChatToBottom();

      try {
        const reply = await fetchGeminiResponse(this.chatMessages);
        this.chatMessages.push({
          role: "model",
          text: sanitizePlainChatText(reply)
        });
      } catch (_) {
        this.chatMessages.push({
          role: "model",
          text: buildLocalCurhatFallback(textToSend, this.chatMessages)
        });
      } finally {
        this.isAiThinking = false;
        this.refreshIcons();
        this.scrollChatToBottom();
      }
    },

    toggleVoiceInput() {
      if (!this.speechSupported) {
        this.showToast("Browser kamu belum mendukung input suara.", "error");
        return;
      }

      if (this.isListening && this._recognition) {
        try {
          this._recognition.stop();
        } catch (_) {}
        this.isListening = false;
        this.refreshIcons();
        return;
      }

      const SpeechRec =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRec();
      rec.lang = "id-ID";
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        this.isListening = true;
        this.refreshIcons();
      };

      rec.onresult = (event) => {
        const transcript =
          event.results?.[0]?.[0]?.transcript
            ? String(event.results[0][0].transcript).trim()
            : "";
        if (transcript) {
          this.userInput = this.userInput
            ? `${this.userInput.trim()} ${transcript}`
            : transcript;
        }
      };

      rec.onerror = () => {
        this.showToast("Gagal menangkap suara. Coba lagi ya.", "error");
      };

      rec.onend = () => {
        this.isListening = false;
        this.refreshIcons();
      };

      this._recognition = rec;
      try {
        rec.start();
      } catch (_) {
        this.isListening = false;
        this.refreshIcons();
      }
    },

    async notifyWebhook(eventType, payload) {
      const cfg =
        typeof window !== "undefined" && window.CONFIG && typeof window.CONFIG === "object"
          ? window.CONFIG
          : {};
      const endpoint = resolveWebhookEndpoint(cfg);
      if (!endpoint) return;

      try {
        await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event: eventType, ...payload })
        });
      } catch (_) {}
    },

    async submitBooking() {
      if (this.isSubmittingBooking) return;

      const name = String(
        this.bookingForm.name || this.studentUser?.name || ""
      ).trim();
      const contact = String(
        this.bookingForm.contact || this.studentUser?.email || ""
      ).trim();
      const faculty = String(
        this.bookingForm.faculty || this.studentUser?.faculty || "Polimedia"
      ).trim();
      const mode = this.bookingForm.mode === "Online" ? "Online" : "Offline";
      const date = String(this.bookingForm.date || "").trim();
      const time = String(this.bookingForm.time || "").trim();
      const topic = String(this.bookingForm.topic || "").trim();

      if (!name) {
        this.showToast("Nama mahasiswa wajib diisi!", "error");
        return;
      }
      if (!contact) {
        this.showToast("Kontak / email wajib diisi!", "error");
        return;
      }
      if (!date || !time) {
        this.showToast("Tanggal dan jam sesi wajib dipilih!", "error");
        return;
      }
      if (!topic) {
        this.showToast("Topik / catatan singkat wajib diisi!", "error");
        return;
      }

      this.isSubmittingBooking = true;
      this.refreshIcons();

      const newRecord = normalizeBookingRecord({
        bookingId: `CD-${Date.now().toString().slice(-6)}`,
        name,
        contact,
        faculty,
        mode,
        platform: mode === "Online" ? this.bookingForm.platform || "Google Meet" : "",
        location:
          mode === "Online"
            ? "Online (Google Meet)"
            : this.bookingForm.location || "Ruang Konseling",
        date,
        time,
        topic,
        status: "Pending",
        createdAt: new Date().toISOString()
      });

      this.bookings = [newRecord, ...this.bookings];
      saveBookingsToStorage(this.bookings);

      await this.notifyWebhook("booking_created", newRecord);

      this.bookingForm.date = "";
      this.bookingForm.time = "";
      this.bookingForm.topic = "";
      this.isSubmittingBooking = false;
      this.showToast(`Booking ${newRecord.bookingId} terkirim!`);
      this.refreshIcons();
    },

    async updateBookingStatus(bookingId, nextStatus) {
      const idStr = String(bookingId || "").trim();
      let updatedItem = null;

      this.bookings = this.bookings.map((b) => {
        if ((b.bookingId || b.id) === idStr) {
          updatedItem = normalizeBookingRecord({ ...b, status: nextStatus });
          return updatedItem;
        }
        return b;
      });

      saveBookingsToStorage(this.bookings);
      if (updatedItem) {
        await this.notifyWebhook("booking_status_updated", updatedItem);
        this.showToast(`Status ${idStr} diubah menjadi ${nextStatus}.`);
      }
      this.refreshIcons();
    },

    deleteBooking(bookingId) {
      const idStr = String(bookingId || "").trim();
      this.bookings = this.bookings.filter(
        (b) => (b.bookingId || b.id) !== idStr
      );
      saveBookingsToStorage(this.bookings);
      this.showToast(`Jadwal ${idStr} dihapus.`);
      this.refreshIcons();
    }
  };
}

window.appData = appData;
