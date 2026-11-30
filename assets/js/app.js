// Helper AI Chat CurhatBuddy (Direct Gemini API + fallback santai anak Polimedia)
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
      "Halo! Gimana Polimedia hari ini, aman atau lagi bikin pala ngebul? 🫂",
      "Hai! Lagi santai nih apa lagi kejar-kejaran sama sesuatu di kampus?",
      "Yo, halo! Ada apa nih, lagi pengen ngobrolin apa?"
    ]);
  } else if (
    /^(apa kabar|kabar gimana|gimana kabarnya|gimana kabar|how are you)[\s?!.]*$/i.test(
      q
    )
  ) {
    chosen = avoidRepeat([
      "Aman sih, masih waras walau kadang ikut kebawa panik liat anak-anak ngebut tugas 😂 Kamu sendiri gimana, lagi aman?",
      "Baik kok! Lebih penting kamunya sih—lagi enteng atau lagi banyak beban nih?",
      "Santai aja di sini. Kabar kamu gimana, lagi banyak pikiran nggak?"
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
      "Di Polimedia tiap jurusan/prodi emang punya rasanya masing-masing—ada yang berkutat di coding/interaktif & aset digital kayak Multimedia/TRM, ada yang ngulik visual, tipografi, branding, layout, atau fotografi di desain/grafika, ada yang sibuk produksi konten/film/TV/radio/animasi, ada juga yang di ranah bisnis/pemasaran/event kreatif. Detail matkul per semesternya bisa beda tiap angkatan & kurikulum, jadi paling pas cek pedoman akademik atau dosen wali. Kamu lagi di prodi mana, ada matkul yang lagi bikin pusing?",
      "Kalau ngomongin matkul di Polimedia, biasanya berasa banget bedanya antara kelas teori sama praktik/studio/lab. Tergantung jurusan/prodi kamu—entah multimedia, desain, produksi media, grafika/penerbitan/pengemasan, atau manajemen/pemasaran/event—bebannya sering numpuk pas udah masuk praktik inti. Kamu sendiri lagi jalanin matkul apa?"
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
      "Aduh, bagian paling bikin males itu pas udah ngerasa kelar eh malah muncul catatan baru atau deadline mepet 😭 Lagi kena tugas/revisi apaan sih?",
      "Wajar banget ngerasa capek duluan kalau tugas sama revisi dateng barengan. Bagian mana yang paling bikin kamu mumet sekarang?",
      "Emang suka gitu ya, satu beres satu nongol lagi. Lagi ngerjain apa nih?"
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
      "Kalau otak udah mentok atau burnout, dipaksa mikir keras kadang malah makin buntu sih 🫂 Lagi ngerasa capek atau stuck di bagian mana?",
      "Lagi kerasa stuck ya? Kadang emang butuh diem bentar atau pindah haluan sebentar biar kepala nggak ngebul.",
      "Kerasa capek ya? Ceritain aja kenapa, nggak usah buru-buru nyari solusi dulu."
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
      "Ngelihat orang lain keliatan udah siap atau progresnya ngebut emang gampang bikin kepikiran sendiri, padahal jalan tiap orang beda-beda. Lagi kepikiran soal magang atau apa nih?",
      "Urusan portofolio, magang, sama arah ke depan emang suka bikin overthinking diem-diem. Bagian mana yang paling bikin kamu nggak tenang?"
    ]);
  } else {
    const freshCandidates = [
      `Oh gitu, soal ${raw} ya. Lagi bikin apa nih sebenernya?`,
      `Wah, ${raw} gimana tuh ceritanya? Santai aja jelasinnya.`,
      `Menarik sih ${raw}—bagian mana yang lagi bikin kamu kepikiran?`,
      `Oke, nangkap. Lagi ngerjain ${raw} buat apa nih, tugas kampus atau proyekan sendiri?`,
      `Dengerin kok. Ceritain aja pelan-pelan soal ${raw}, lagi aman nggak?`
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

  const candidates = [
    item.candidates?.[0]?.content?.parts?.[0]?.text,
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
    item.choices?.[0]?.message?.content
  ];

  for (const val of candidates) {
    if (typeof val === "string" && val.trim()) {
      return sanitizePlainChatText(val.trim());
    }
  }
  return "";
}

const DEFAULT_BOOKING_WEBHOOK_URL = "https://convention-regard-associated-albums.trycloudflare.com/webhook/curhatdeck-router";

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

async function fetchGeminiResponse(chatMessages = []) {
  const cfg =
    typeof window !== "undefined" && window.CONFIG && typeof window.CONFIG === "object"
      ? window.CONFIG
      : typeof CONFIG !== "undefined" && typeof CONFIG === "object"
        ? CONFIG
        : {};

  const apiKey = String(cfg.GEMINI_API_KEY || "").trim();
  const model = String(cfg.GEMINI_MODEL || "gemini-2.5-flash").trim();

  const defaultPolimediaSystemInstruction = `Kamu adalah CurhatBuddy di platform CurhatDeck, teman ngobrol santai untuk mahasiswa Polimedia (Politeknik Negeri Media Kreatif).

Cara ngobrol kamu:
- Ngobrol kayak temen se-kampus Polimedia yang santai, natural, hangat, dan nggak kaku.
- Variasikan pembukaan, pilihan kata, dan cara merespons tiap giliran agar terasa hidup dan nggak berulang.
- Jangan ngasih tips, poin-poin, atau cara penyelesaian 1-2-3 kecuali user memang minta saran/tips secara eksplisit. Cukup respon sewajarnya obrolan sehari-hari, validasi perasaannya, dan tanya atau tanggapi dengan santai.
- Jangan pakai tanda bintang (* atau **) maupun tanda pagar (#) dalam tulisanmu, dan jangan pakai template kaku kayak "Denger kok soal..." atau gaya bot customer service yang formal dan menggurui.
- Paham konteks Polimedia: tugas/praktikum/proyek/karya, revisi, deadline, tugas akhir, burnout/creative block, magang/portofolio, pergaulan kampus, dan permasalahan mahasiswa pada umumnya.
- Kalau ditanya soal mata kuliah per jurusan/prodi di Polimedia, jawab santai sesuai gambaran jurusan/prodi di Polimedia (seperti multimedia/TRM, desain/grafika/penerbitan/pengemasan, produksi media/film/TV/radio/animasi, atau bisnis/pemasaran/event kreatif) dan ingatkan secara natural bahwa detail kurikulum/matkul per semester tiap angkatan paling pas dicek ke pedoman akademik atau dosen wali.
- Kalau ada tanda krisis berat atau menyakiti diri sendiri, sarankan dengan lembut untuk cek tombol SOS atau booking sesi 1-on-1 dengan konselor.`;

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
          maxOutputTokens: 350,
          temperature: 0.8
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

    // State Mode Terang / Gelap
    theme: "dark",

    // State Jam & Tanggal Real-Time (WIB)
    currentDateLabel: "",
    currentTimeLabel: "",
    _clockTimer: null,

    // State Tambahan: Mikrofon, Maskot Responsif, Salin & Dashboard Konselor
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

    // State & Helper Mood Check + Grounding Note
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
      this.showToast(
        `Selamat datang, ${this.counselorUser.name}! Mode Konselor aktif.`
      );
      this.refreshIcons();
    },

    logoutCounselor() {
      this.counselorUser = null;
      saveActiveCounselorSession(null);
      if (this.currentRole === "counselor") {
        this.currentRole = "student";
      }
      this.showToast("Kamu telah keluar dari akun konselor.");
      this.refreshIcons();
    },

    toggleRoleModal() {
      if (this.currentRole === "counselor") {
        this.currentRole = "student";
        this.showToast("Beralih ke Mode Mahasiswa");
        this.refreshIcons();
        return;
      }

      if (!this.counselorUser) {
        this.openCounselorAuthModal("login");
        return;
      }

      this.currentRole = "counselor";
      this.showToast("Beralih ke Mode Konselor");
      this.refreshIcons();
    },

    openAuthModal(mode = "login") {
      this.authModal.mode = mode === "register" ? "register" : "login";
      this.authModal.isOpen = true;
      this.refreshIcons();
    },

    closeAuthModal() {
      this.authModal.isOpen = false;
    },

    loginStudent() {
      const nameInput = (this.authModal.loginForm.name || "").trim();
      const passwordInput = String(this.authModal.loginForm.password || "");

      if (!nameInput) {
        this.showToast("Masukkan nama kamu terlebih dahulu!", "error");
        return;
      }

      const accounts = loadStudentAccounts();
      const inputLower = nameInput.toLowerCase();

      const matched = accounts.find(
        (acc) =>
          String(acc.name || "").toLowerCase() === inputLower ||
          String(acc.email || "").toLowerCase() === inputLower
      );

      if (!matched) {
        this.showToast(
          "Akun mahasiswa belum terdaftar! Silakan daftar dulu di tab Daftar Akun.",
          "error"
        );
        return;
      }

      if (matched.password && passwordInput !== matched.password) {
        this.showToast("Password tidak sesuai!", "error");
        return;
      }

      const activeStudent = {
        id: matched.id || `std-${Date.now()}`,
        name: matched.name,
        email: matched.email || "",
        faculty: matched.faculty || ""
      };

      this.studentUser = activeStudent;
      saveActiveStudentSession(activeStudent);

      if (activeStudent.name) {
        this.bookingForm.name = activeStudent.name;
      }
      if (activeStudent.email && !this.bookingForm.contact) {
        this.bookingForm.contact = activeStudent.email;
      }
      if (activeStudent.faculty) {
        this.bookingForm.faculty = activeStudent.faculty;
      }

      this.authModal.loginForm.password = "";
      this.authModal.isOpen = false;
      this.showToast(`Selamat datang, ${activeStudent.name}!`);
      this.refreshIcons();
      this.scrollChatToBottom();
    },

    registerStudent() {
      const name = (this.authModal.registerForm.name || "").trim();
      const email = (this.authModal.registerForm.email || "").trim();
      const faculty = (this.authModal.registerForm.faculty || "").trim();
      const password = String(this.authModal.registerForm.password || "");

      if (!name) {
        this.showToast("Nama lengkap / panggilan wajib diisi!", "error");
        return;
      }

      if (email && !this.isValidEmail(email)) {
        this.showToast("Format email tidak valid!", "error");
        return;
      }

      if (!password || password.length < 4) {
        this.showToast("Buat password minimal 4 karakter!", "error");
        return;
      }

      const accounts = loadStudentAccounts();
      const nameLower = name.toLowerCase();
      const emailLower = email.toLowerCase();

      const duplicate = accounts.find(
        (acc) =>
          String(acc.name || "").toLowerCase() === nameLower ||
          (emailLower && String(acc.email || "").toLowerCase() === emailLower)
      );

      if (duplicate) {
        this.showToast(
          "Nama atau email sudah terdaftar! Silakan masuk di tab Masuk.",
          "error"
        );
        this.authModal.loginForm.name = email || name;
        this.authModal.loginForm.password = "";
        this.authModal.mode = "login";
        this.refreshIcons();
        return;
      }

      const newAccount = {
        id: `std-${Date.now()}`,
        name,
        email,
        faculty,
        password
      };

      accounts.unshift(newAccount);
      saveStudentAccounts(accounts);

      const activeStudent = {
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
        faculty: newAccount.faculty
      };

      this.studentUser = activeStudent;
      saveActiveStudentSession(activeStudent);

      this.bookingForm.name = name;
      if (email) {
        this.bookingForm.contact = email;
      }
      if (faculty) {
        this.bookingForm.faculty = faculty;
      }

      this.authModal.registerForm = {
        name: "",
        email: "",
        faculty: "",
        password: ""
      };
      this.authModal.isOpen = false;
      this.showToast(`Akun ${name} berhasil dibuat & masuk!`);
      this.refreshIcons();
      this.scrollChatToBottom();
    },

    logoutStudent() {
      if (this.isListening && this._recognition) {
        try {
          this._recognition.stop();
        } catch (_) {}
      }
      this.studentUser = null;
      saveActiveStudentSession(null);
      this.showToast("Kamu telah keluar dari akun mahasiswa.");
      this.refreshIcons();
    },

    toggleVoiceInput() {
      if (!this.ensureStudentLoggedIn("curhat suara")) {
        return;
      }

      if (this.isListening) {
        if (this._recognition) {
          try {
            this._recognition.stop();
          } catch (_) {}
        }
        this.isListening = false;
        this.refreshIcons();
        return;
      }

      const SpeechRecognitionCtor =
        typeof window !== "undefined"
          ? window.SpeechRecognition || window.webkitSpeechRecognition
          : null;

      if (!SpeechRecognitionCtor) {
        this.showToast(
          "Browser ini belum mendukung fitur mikrofon suara. Ketik pesanmu ya.",
          "error"
        );
        return;
      }

      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.lang = "id-ID";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          this.isListening = true;
          this.showToast("Mikrofon aktif, silakan mulai curhat...");
          this.refreshIcons();
        };

        recognition.onresult = (event) => {
          const transcript =
            event?.results?.[0]?.[0]?.transcript ? String(event.results[0][0].transcript).trim() : "";
          if (transcript) {
            this.userInput = this.userInput
              ? `${this.userInput.trim()} ${transcript}`.trim()
              : transcript;
          }
        };

        recognition.onerror = () => {
          this.isListening = false;
          this.refreshIcons();
          this.showToast("Gagal menangkap suara. Coba lagi atau ketik pesan.", "error");
        };

        recognition.onend = () => {
          this.isListening = false;
          this.refreshIcons();
        };

        this._recognition = recognition;
        recognition.start();
      } catch (_) {
        this.isListening = false;
        this.refreshIcons();
        this.showToast("Tidak bisa mengaktifkan mikrofon.", "error");
      }
    },

    async sendQuickPrompt(promptText) {
      if (!this.ensureStudentLoggedIn("chat AI")) {
        return;
      }
      const clean = String(promptText || "").trim();
      if (!clean || this.isAiThinking) return;
      this.userInput = clean;
      await this.sendChatMessage();
    },

    async sendChatMessage() {
      if (!this.ensureStudentLoggedIn("chat AI")) {
        return;
      }

      const text = String(this.userInput || "").trim();
      if (!text || this.isAiThinking) return;

      const composedText = this.selectedMood
        ? `[Mood: ${this.selectedMood}] ${text}`
        : text;

      this.chatMessages.push({
        role: "user",
        text: composedText
      });
      this.userInput = "";
      this.isAiThinking = true;
      this.refreshIcons();
      this.scrollChatToBottom();

      try {
        const reply = await fetchGeminiResponse(this.chatMessages);
        const cleanedReply = sanitizePlainChatText(reply);
        this.chatMessages.push({
          role: "model",
          text:
            cleanedReply ||
            buildLocalCurhatFallback(text, this.chatMessages)
        });
      } catch (_) {
        this.chatMessages.push({
          role: "model",
          text: buildLocalCurhatFallback(text, this.chatMessages)
        });
      } finally {
        this.isAiThinking = false;
        this.refreshIcons();
        this.scrollChatToBottom();
      }
    },

    clearChat() {
      if (!this.ensureStudentLoggedIn("clear chat")) {
        return;
      }
      this.chatMessages = [initialWelcome];
      this.copiedMessageIndex = null;
      this.showToast("Riwayat chat dibersihkan.");
      this.refreshIcons();
      this.scrollChatToBottom();
    },

    async dispatchBookingWebhook(payload = {}) {
      const cfg =
        typeof window !== "undefined" && window.CONFIG && typeof window.CONFIG === "object"
          ? window.CONFIG
          : typeof CONFIG !== "undefined" && typeof CONFIG === "object"
            ? CONFIG
            : {};

      const endpoint = resolveWebhookEndpoint({
        BOOKING_ENDPOINT: cfg.BOOKING_ENDPOINT,
        N8N_WEBHOOK_URL: cfg.N8N_WEBHOOK_URL,
        WEBHOOK_URL: cfg.WEBHOOK_URL,
        AI_CHAT_ENDPOINT: cfg.AI_CHAT_ENDPOINT
      });

      if (!endpoint) {
        return { delivered: false, reason: "no_endpoint" };
      }

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const rawBody = await res.text().catch(() => "");
        let parsed = null;
        if (rawBody) {
          try {
            parsed = JSON.parse(rawBody);
          } catch (_) {
            parsed = rawBody;
          }
        }

        return {
          delivered: res.ok,
          status: res.status,
          data: parsed
        };
      } catch (err) {
        console.warn("Booking webhook dispatch warning:", err);
        return { delivered: false, error: err };
      }
    },

    async submitBooking() {
      if (this.isSubmittingBooking) return;

      const name = String(this.bookingForm.name || "").trim();
      const topic = String(this.bookingForm.topic || "").trim();

      if (!name || !topic) {
        this.showToast("Nama/panggilan dan topik/catatan wajib diisi!", "error");
        return;
      }

      this.isSubmittingBooking = true;
      this.refreshIcons();

      const mode =
        String(this.bookingForm.mode || "Offline").toLowerCase() === "online"
          ? "Online"
          : "Offline";
      const contact = String(this.bookingForm.contact || "").trim();
      const faculty = String(this.bookingForm.faculty || "").trim();
      const date = String(this.bookingForm.date || "").trim();
      const time = String(this.bookingForm.time || "").trim();
      const location =
        String(this.bookingForm.location || "").trim() ||
        (mode === "Online" ? "Online (Google Meet)" : "Ruang Konseling");
      const schedule =
        [date, time ? `(${time})` : ""].filter(Boolean).join(" ") || "Menyesuaikan";

      const emailMatch = contact.match(
        /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
      );
      const targetEmail = emailMatch ? emailMatch[0].toLowerCase() : "";
      const bookingId = `CD-${Date.now().toString().slice(-6)}`;

      const newBooking = normalizeBookingRecord({
        id: bookingId,
        bookingId,
        name,
        contact: contact || "-",
        targetEmail,
        email: targetEmail,
        faculty: faculty || "-",
        mode,
        platform: mode === "Online" ? "Google Meet" : "",
        location,
        meetingLink: "",
        date,
        time,
        schedule,
        topic,
        note: topic,
        catatan: topic,
        status: "Pending",
        createdAt: new Date().toISOString()
      });

      this.bookings.unshift(newBooking);
      saveBookingsToStorage(this.bookings);

      await this.dispatchBookingWebhook({
        action: "booking_created",
        source: "curhatdeck",
        campus: "Polimedia",
        booking: newBooking,
        bookingId: newBooking.bookingId,
        name: newBooking.name,
        contact: newBooking.contact,
        targetEmail: newBooking.targetEmail,
        email: newBooking.email,
        faculty: newBooking.faculty,
        mode: newBooking.mode,
        platform: newBooking.platform,
        location: newBooking.location,
        date: newBooking.date,
        time: newBooking.time,
        schedule: newBooking.schedule,
        topic: newBooking.topic,
        status: newBooking.status
      });

      this.bookingForm.topic = "";
      this.bookingForm.date = "";
      this.bookingForm.time = "";
      if (!this.studentUser) {
        this.bookingForm.name = "";
        this.bookingForm.contact = "";
        this.bookingForm.faculty = "";
      }
      this.bookingForm.location = "";

      this.isSubmittingBooking = false;
      this.showToast(`Pengajuan sesi ${bookingId} terkirim (Status: Pending).`);
      this.refreshIcons();
    },

    async approveBooking(booking, meetingLink = "", extra = {}) {
      const cleanLink = String(meetingLink || "").trim();
      await this.updateBookingStatus(booking, "Disetujui", {
        ...extra,
        meetingLink: cleanLink
      });
    },

    async updateBookingStatus(booking, nextStatus, extra = {}) {
      if (!booking) return;
      const targetId = String(booking.bookingId || booking.id || "");
      const cleanStatus = String(nextStatus || booking.status || "Pending").trim();
      const nextMeetLink =
        extra.meetingLink !== undefined
          ? String(extra.meetingLink || "").trim()
          : String(booking.meetingLink || "").trim();
      const nextRejectReason =
        extra.rejectReason !== undefined
          ? String(extra.rejectReason || "").trim()
          : String(booking.rejectReason || "").trim();

      let updatedRecord = null;

      this.bookings = (Array.isArray(this.bookings) ? this.bookings : []).map(
        (item) => {
          const itemId = String(item.bookingId || item.id || "");
          if (itemId !== targetId) return item;
          updatedRecord = normalizeBookingRecord({
            ...item,
            status: cleanStatus,
            meetingLink: nextMeetLink,
            rejectReason: nextRejectReason,
            updatedAt: new Date().toISOString()
          });
          return updatedRecord;
        }
      );

      saveBookingsToStorage(this.bookings);

      if (updatedRecord) {
        await this.dispatchBookingWebhook({
          action:
            cleanStatus === "Disetujui"
              ? "booking_approved"
              : "booking_status_updated",
          source: "curhatdeck",
          campus: "Polimedia",
          booking: updatedRecord,
          bookingId: updatedRecord.bookingId,
          name: updatedRecord.name,
          contact: updatedRecord.contact,
          targetEmail: updatedRecord.targetEmail,
          email: updatedRecord.email,
          faculty: updatedRecord.faculty,
          mode: updatedRecord.mode,
          platform: updatedRecord.platform,
          location: updatedRecord.location,
          meetingLink: updatedRecord.meetingLink,
          date: updatedRecord.date,
          time: updatedRecord.time,
          schedule: updatedRecord.schedule,
          topic: updatedRecord.topic,
          status: updatedRecord.status,
          rejectReason: updatedRecord.rejectReason
        });
      }

      this.showToast(
        `Status ${targetId || "booking"} diubah menjadi "${cleanStatus}".`
      );
      this.refreshIcons();
    },

    deleteBooking(booking) {
      if (!booking) return;
      const targetId = String(booking.bookingId || booking.id || "");
      this.bookings = (Array.isArray(this.bookings) ? this.bookings : []).filter(
        (item) => String(item.bookingId || item.id || "") !== targetId
      );
      saveBookingsToStorage(this.bookings);
      this.showToast(`Booking ${targetId} dihapus.`);
      this.refreshIcons();
    }
  };
}

window.appData = appData;
