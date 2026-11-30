// Helper AI Chat CurhatBuddy (n8n + Google Gemini + OpenRouter + fallback santai anak Polimedia)
function sanitizePlainChatText(text = "") {
  let clean = String(text || "");

  clean = clean.replace(/```[a-zA-Z0-9_-]*\n?/g, "").replace(/```/g, "");
  clean = clean.replace(/^\s{0,3}#{1,6}\s+/gm, "");
  clean = clean.replace(/(^|\s)#([A-Za-z0-9_]+)/g, "$1$2");
  clean = clean.replace(/\*\*\*(.+?)\*\*\*/g, "$1");
  clean = clean.replace(/\*\*(.+?)\*\*/g, "$1");
  clean = clean.replace(/\*(.+?)\*/g, "$1");
  clean = clean.replace(/__(.+?)__/g, "$1");
  clean = clean.replace(/(^|\s)_([^_]+)_(?=\s|[.,!?]|$)/g, "$1$2");
  clean = clean.replace(/[*#]+/g, "");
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

  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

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
      (c) =>
        !recentModelTexts.some((prev) =>
          prev.includes(c.slice(0, 22).toLowerCase())
        )
    );

    chosen = pickRandom(nonRepeating.length ? nonRepeating : freshCandidates);
  }

  return sanitizePlainChatText(chosen);
}

function extractGeminiReplyText(payload) {
  if (typeof payload === "string") {
    const trimmed = payload.trim();
    if (
      !trimmed ||
      trimmed.startsWith("<!DOCTYPE") ||
      trimmed.startsWith("<html")
    ) {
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
    item.choices?.[0]?.message?.content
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
    rawEndpoint.includes("YOUR_N8N_WEBHOOK");

  return isPlaceholder ? "" : rawEndpoint;
}

async function fetchN8nChatResponse(
  chatMessages = [],
  cfg = {},
  systemInstruction = ""
) {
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
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: { maxOutputTokens: 1024, temperature: 0.8 }
      })
    });

    const rawText = await response.text().catch(() => "");
    if (!response.ok) {
      throw new Error(
        `Gemini HTTP ${response.status}: ${rawText.slice(0, 120)}`
      );
    }

    const parsed = rawText ? JSON.parse(rawText) : {};
    const extracted = extractGeminiReplyText(parsed);
    if (!extracted) {
      throw new Error("Respons Gemini kosong.");
    }

    return sanitizePlainChatText(extracted);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchGeminiResponse(chatMessages = []) {
  const cfg =
    typeof window !== "undefined" &&
    window.CONFIG &&
    typeof window.CONFIG === "object"
      ? window.CONFIG
      : {};

  const systemInstruction = String(
    cfg.SYSTEM_INSTRUCTION ||
      "Kamu adalah CurhatBuddy di CurhatDeck—teman ngobrol santai mahasiswa Polimedia."
  ).trim();

  const cleanMessages = (Array.isArray(chatMessages) ? chatMessages : [])
    .filter((m) => m && typeof m.text === "string" && m.text.trim() !== "")
    .map((m) => ({
      role: m.role === "user" ? "user" : "model",
      text: m.text.trim()
    }));

  const lastUserText =
    [...cleanMessages].reverse().find((m) => m.role === "user")?.text || "";

  const n8nEndpoint = resolveWebhookEndpoint(cfg);
  if (n8nEndpoint) {
    try {
      const n8nReply = await fetchN8nChatResponse(
        cleanMessages,
        cfg,
        systemInstruction
      );
      if (n8nReply) return n8nReply;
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
      if (geminiReply) return geminiReply;
    } catch (err) {
      console.warn("Direct Gemini fallback triggered:", err);
    }
  }

  return buildLocalCurhatFallback(lastUserText, cleanMessages);
}

window.fetchGeminiResponse = fetchGeminiResponse;

// Local Storage Keys
const STUDENT_ACCOUNTS_KEY = "curhatdeck_student_accounts_v1";
const STUDENT_SESSION_KEY = "curhatdeck_student_session_v1";
const COUNSELOR_ACCOUNTS_KEY = "curhatdeck_counselor_accounts_v1";
const COUNSELOR_SESSION_KEY = "curhatdeck_counselor_session_v1";
const BOOKINGS_KEY = "curhatdeck_bookings_v1";
const THEME_KEY = "curhatdeck_theme_v1";

function loadStorageJSON(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function saveStorageJSON(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (_) {}
}

function appData() {
  return {
    currentRole: "student",
    activeTab: "ai-chat",
    counselorStatus: "Online",
    counselorUser: null,
    studentUser: null,
    showSosModal: false,
    userInput: "",
    isAiThinking: false,
    chatMessages: [
      {
        role: "model",
        text: "Halo! Aku CurhatBuddy 🫂 Mau ngobrolin masalah di Polimedia, matkul per jurusan, tugas/revisi, atau apa aja yang lagi kepikiran? Santai aja di sini."
      }
    ],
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
    toast: { show: false, type: "success", message: "", _timer: null },
    authModal: {
      isOpen: false,
      mode: "login",
      loginForm: { name: "", password: "" },
      registerForm: { name: "", email: "", faculty: "", password: "" }
    },
    counselorAuthModal: {
      isOpen: false,
      mode: "login",
      loginForm: { identifier: "", password: "" },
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
      {
        label: "Overthinking",
        emoji: "🌀",
        prompt: "Kepala lagi penuh banget dan gampang overthinking nih."
      },
      {
        label: "Revisi & Deadline",
        emoji: "🎬",
        prompt: "Lagi kejar-kejaran sama revisi dan deadline kampus."
      },
      {
        label: "Creative Block",
        emoji: "🎨",
        prompt: "Ide lagi seret banget dan kerasa stuck pas berkarya."
      },
      {
        label: "Butuh Temen Ngobrol",
        emoji: "🫂",
        prompt: "Pengen ngobrol santai aja biar kepala agak lega."
      }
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

    get currentStudentSession() {
      return this.studentUser;
    },

    get currentCounselorSession() {
      return this.counselorUser;
    },

    get buddyBubbleText() {
      if (this.isListening) return "Dengerin suara kamu nih... 🎙️";
      if (this.isAiThinking) return "Lagi nyusun jawaban buat kamu... ✨";
      if (this.isBuddyHovered) {
        return this.studentUser
          ? `Siap nemenin ${this.studentUser.name} ngobrol!`
          : "Klik chat atau login dulu yuk!";
      }
      if (this.studentUser) return `Halo ${this.studentUser.name}! CurhatBuddy siap`;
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
          b.name,
          b.faculty,
          b.contact,
          b.targetEmail,
          b.topic
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return matchStatus && matchMode && (!q || hay.includes(q));
      });
    },

    init() {
      this.initTheme();
      this.startClock();
      this.bookings = loadStorageJSON(BOOKINGS_KEY, []);
      this.studentUser = loadStorageJSON(STUDENT_SESSION_KEY, null);
      this.counselorUser = loadStorageJSON(COUNSELOR_SESSION_KEY, null);

      if (this.studentUser) {
        if (this.studentUser.name) this.bookingForm.name = this.studentUser.name;
        if (this.studentUser.email)
          this.bookingForm.contact = this.studentUser.email;
        if (this.studentUser.faculty)
          this.bookingForm.faculty = this.studentUser.faculty;
      }

      this.refreshIcons();
      this.scrollChatToBottom();
    },

    initTheme() {
      try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === "light" || saved === "dark") {
          this.theme = saved;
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
        localStorage.setItem(THEME_KEY, this.theme);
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
        this.currentTimeLabel = `${pad2(now.getHours())}:${pad2(
          now.getMinutes()
        )}:${pad2(now.getSeconds())} WIB`;
      } catch (_) {
        this.currentDateLabel = now.toLocaleDateString();
        this.currentTimeLabel = `${pad2(now.getHours())}:${pad2(
          now.getMinutes()
        )} WIB`;
      }
    },

    startClock() {
      this.updateClock();
      if (this._clockTimer) clearInterval(this._clockTimer);
      this._clockTimer = setInterval(() => this.updateClock(), 1000);
    },

    showToast(message, type = "success") {
      this.toast.message = message;
      this.toast.type = type;
      this.toast.show = true;
      if (this.toast._timer) clearTimeout(this.toast._timer);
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
        if (win) win.scrollTop = win.scrollHeight;
      });
    },

    ensureStudentLoggedIn(featureLabel = "fitur ini") {
      if (this.studentUser) return true;
      this.showToast(
        `Silakan login terlebih dahulu untuk memakai ${featureLabel}.`,
        "error"
      );
      this.openAuthModal("login");
      return false;
    },

    nextGroundingNote() {
      if (!this.groundingNotes.length) return;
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
        await navigator.clipboard.writeText(content);
        this.copiedMessageIndex = index;
        this.showToast("Balasan AI disalin ke clipboard.");
        setTimeout(() => {
          if (this.copiedMessageIndex === index) this.copiedMessageIndex = null;
        }, 1800);
      } catch (_) {
        this.showToast("Gagal menyalin.", "error");
      }
    },

    async copyTextValue(text, label = "Teks", key = "") {
      const val = String(text || "").trim();
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        if (key) {
          this.copiedBookingKey = key;
          setTimeout(() => {
            if (this.copiedBookingKey === key) this.copiedBookingKey = "";
          }, 1800);
        }
        this.showToast(`${label} disalin ke clipboard.`);
      } catch (_) {
        this.showToast(`Gagal menyalin ${label.toLowerCase()}.`, "error");
      }
    },

    toggleVoiceInput() {
      if (!this.ensureStudentLoggedIn("input suara CurhatBuddy")) return;
      if (!this.speechSupported) {
        this.showToast("Browser belum mendukung Web Speech API.", "error");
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
      const recognition = new SpeechRec();
      recognition.lang = "id-ID";
      recognition.interimResults = true;

      const baseInput = this.userInput ? `${this.userInput.trim()} ` : "";
      let finalTranscript = "";

      this._recognition = recognition;
      this.isListening = true;
      this.showToast("Mulai bicara... klik mic lagi untuk stop.");
      this.refreshIcons();

      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) finalTranscript += transcript;
          else interim += transcript;
        }
        this.userInput = `${baseInput}${finalTranscript}${interim}`.trim();
      };

      recognition.onerror = () => {
        this.isListening = false;
        this._recognition = null;
        this.refreshIcons();
      };

      recognition.onend = () => {
        this.isListening = false;
        this._recognition = null;
        this.refreshIcons();
      };

      try {
        recognition.start();
      } catch (_) {
        this.isListening = false;
      }
    },

    switchRole(role) {
      if (role === "counselor") {
        if (!this.counselorUser) {
          this.showToast("Silakan login akun konselor terlebih dahulu.", "error");
          this.openCounselorAuthModal("login");
          return;
        }
        this.currentRole = "counselor";
        this.activeTab = "dashboard";
        this.showToast("Masuk ke Mode Konselor.");
      } else {
        this.currentRole = "student";
        this.activeTab = "ai-chat";
        this.showToast("Kembali ke Mode Mahasiswa.");
      }
      this.refreshIcons();
    },

    setActiveTab(tab) {
      if (tab === "counselor-portal" && !this.counselorUser) {
        this.openCounselorAuthModal("login");
        return;
      }
      if (tab === "counselor-portal" && this.counselorUser) {
        this.currentRole = "counselor";
        this.activeTab = "dashboard";
        this.refreshIcons();
        return;
      }
      if (
        (tab === "ai-chat" || tab === "booking") &&
        !this.ensureStudentLoggedIn(
          tab === "ai-chat" ? "chat CurhatBuddy" : "booking sesi konseling"
        )
      ) {
        return;
      }
      this.activeTab = tab;
      this.refreshIcons();
      if (tab === "ai-chat") this.scrollChatToBottom();
    },

    openAuthModal(mode = "login") {
      this.authModal.mode = mode === "register" ? "register" : "login";
      this.authModal.isOpen = true;
      this.refreshIcons();
    },

    openStudentLogin(mode = "login") {
      return this.openAuthModal(mode);
    },

    closeAuthModal() {
      this.authModal.isOpen = false;
      this.refreshIcons();
    },

    submitStudentAuth() {
      if (this.authModal.mode === "register") {
        const name = String(this.authModal.registerForm.name || "").trim();
        const email = String(this.authModal.registerForm.email || "")
          .trim()
          .toLowerCase();
        const faculty = String(this.authModal.registerForm.faculty || "").trim();
        const password = String(this.authModal.registerForm.password || "");

        if (!name || !email || !faculty || !password) {
          this.showToast("Lengkapi semua kolom pendaftaran.", "error");
          return;
        }

        const accounts = loadStorageJSON(STUDENT_ACCOUNTS_KEY, []);
        const newAcc = { id: `STU-${Date.now()}`, name, email, faculty, password };
        accounts.push(newAcc);
        saveStorageJSON(STUDENT_ACCOUNTS_KEY, accounts);

        const session = { id: newAcc.id, name, email, faculty };
        saveStorageJSON(STUDENT_SESSION_KEY, session);
        this.studentUser = session;
        this.currentRole = "student";

        this.bookingForm.name = name;
        this.bookingForm.contact = email;
        this.bookingForm.faculty = faculty;

        this.authModal.isOpen = false;
        this.showToast(`Selamat bergabung, ${name}!`);
        this.refreshIcons();
        return;
      }

      const identifier = String(this.authModal.loginForm.name || "").trim();
      const password = String(this.authModal.loginForm.password || "");

      const accounts = loadStorageJSON(STUDENT_ACCOUNTS_KEY, []);
      const matched = accounts.find(
        (acc) =>
          String(acc.name).toLowerCase() === identifier.toLowerCase() ||
          String(acc.email).toLowerCase() === identifier.toLowerCase()
      );

      if (!matched || String(matched.password) !== password) {
        this.showToast("Nama/Email atau Password salah.", "error");
        return;
      }

      const session = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        faculty: matched.faculty
      };
      saveStorageJSON(STUDENT_SESSION_KEY, session);
      this.studentUser = session;
      this.currentRole = "student";

      this.bookingForm.name = matched.name;
      this.bookingForm.contact = matched.email;
      if (matched.faculty) this.bookingForm.faculty = matched.faculty;

      this.authModal.isOpen = false;
      this.showToast(`Selamat datang kembali, ${session.name}.`);
      this.refreshIcons();
    },

    logoutStudent() {
      saveStorageJSON(STUDENT_SESSION_KEY, null);
      this.studentUser = null;
      this.showToast("Kamu telah keluar dari akun mahasiswa.");
      this.refreshIcons();
    },

    openCounselorAuthModal(mode = "login") {
      this.counselorAuthModal.mode = mode === "register" ? "register" : "login";
      this.counselorAuthModal.isOpen = true;
      this.refreshIcons();
    },

    openCounselorLogin(mode = "login") {
      return this.openCounselorAuthModal(mode);
    },

    closeCounselorAuthModal() {
      this.counselorAuthModal.isOpen = false;
      this.refreshIcons();
    },

    submitCounselorAuth() {
      if (this.counselorAuthModal.mode === "register") {
        const name = String(this.counselorAuthModal.registerForm.name || "").trim();
        const email = String(this.counselorAuthModal.registerForm.email || "")
          .trim()
          .toLowerCase();
        const specialty = String(
          this.counselorAuthModal.registerForm.specialty || ""
        ).trim();
        const code = String(this.counselorAuthModal.registerForm.code || "").trim();
        const password = String(this.counselorAuthModal.registerForm.password || "");

        if (!name || !email || !specialty || !code || !password) {
          this.showToast("Lengkapi semua kolom registrasi konselor.", "error");
          return;
        }

        if (code.toUpperCase() !== "KONSELOR-PM") {
          this.showToast("Kode verifikasi konselor salah.", "error");
          return;
        }

        const accounts = loadStorageJSON(COUNSELOR_ACCOUNTS_KEY, []);
        const newAcc = { id: `CNS-${Date.now()}`, name, email, specialty, password };
        accounts.push(newAcc);
        saveStorageJSON(COUNSELOR_ACCOUNTS_KEY, accounts);

        const session = { id: newAcc.id, name, email, specialty };
        saveStorageJSON(COUNSELOR_SESSION_KEY, session);
        this.counselorUser = session;
        this.currentRole = "counselor";
        this.activeTab = "dashboard";

        this.counselorAuthModal.isOpen = false;
        this.showToast(`Akun konselor aktif: ${name}.`);
        this.refreshIcons();
        return;
      }

      const identifier = String(
        this.counselorAuthModal.loginForm.identifier || ""
      ).trim();
      const password = String(this.counselorAuthModal.loginForm.password || "");

      const accounts = loadStorageJSON(COUNSELOR_ACCOUNTS_KEY, []);
      const matched = accounts.find(
        (acc) =>
          String(acc.name).toLowerCase() === identifier.toLowerCase() ||
          String(acc.email).toLowerCase() === identifier.toLowerCase()
      );

      if (!matched || String(matched.password) !== password) {
        this.showToast("Email/Nama atau Password konselor salah.", "error");
        return;
      }

      const session = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        specialty: matched.specialty
      };
      saveStorageJSON(COUNSELOR_SESSION_KEY, session);
      this.counselorUser = session;
      this.currentRole = "counselor";
      this.activeTab = "dashboard";

      this.counselorAuthModal.isOpen = false;
      this.showToast(`Masuk sebagai konselor: ${session.name}.`);
      this.refreshIcons();
    },

    logoutCounselor() {
      saveStorageJSON(COUNSELOR_SESSION_KEY, null);
      this.counselorUser = null;
      if (this.currentRole === "counselor") {
        this.currentRole = "student";
        this.activeTab = "ai-chat";
      }
      this.showToast("Akun konselor telah keluar.");
      this.refreshIcons();
    },

    toggleCounselorStatus() {
      this.counselorStatus =
        this.counselorStatus === "Online" ? "Offline" : "Online";
      this.showToast(`Status konselor diubah ke ${this.counselorStatus}.`);
      this.refreshIcons();
    },

    clearChat() {
      this.chatMessages = [
        {
          role: "model",
          text: "Halo! Aku CurhatBuddy 🫂 Mau ngobrolin masalah di Polimedia, matkul per jurusan, tugas/revisi, atau apa aja yang lagi kepikiran? Santai aja di sini."
        }
      ];
      this.refreshIcons();
      this.scrollChatToBottom();
    },

    async sendMessage() {
      if (!this.ensureStudentLoggedIn("chat CurhatBuddy")) return;
      const text = String(this.userInput || "").trim();
      if (!text || this.isAiThinking) return;

      this.chatMessages.push({ role: "user", text });
      this.userInput = "";
      this.isAiThinking = true;
      this.refreshIcons();
      this.scrollChatToBottom();

      try {
        const historyForAi = this.chatMessages.slice(-8);
        const replyText = await window.fetchGeminiResponse(historyForAi);
        const cleanedReply =
          sanitizePlainChatText(replyText) ||
          buildLocalCurhatFallback(text, historyForAi);

        this.chatMessages.push({ role: "model", text: cleanedReply });
      } catch (err) {
        console.error("Chat error:", err);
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

    sendChatMessage() {
      return this.sendMessage();
    },

    async sendWebhookNotification(payload) {
      const cfg = window.CONFIG || {};
      const endpoint = resolveWebhookEndpoint(cfg);
      if (!endpoint) return { sent: false, reason: "URL belum diset." };

      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify(payload)
        });
        return { sent: res.ok };
      } catch (err) {
        return { sent: false, reason: err?.message };
      }
    },

    async submitBooking() {
      if (!this.ensureStudentLoggedIn("booking sesi konseling")) return;
      if (this.isSubmittingBooking) return;

      const { name, contact, faculty, mode, location, date, time, topic } =
        this.bookingForm;
      if (!name || !contact || !faculty || !date || !time || !topic) {
        this.showToast("Lengkapi semua kolom booking.", "error");
        return;
      }

      this.isSubmittingBooking = true;
      this.refreshIcons();

      const bookingId = `CD-${Date.now().toString().slice(-6)}`;
      const newBooking = {
        id: bookingId,
        bookingId,
        name,
        contact,
        targetEmail: contact.toLowerCase(),
        faculty,
        mode,
        location: mode === "Online" ? "Online (Google Meet)" : location,
        date,
        time,
        schedule: `${date} (${time})`,
        topic,
        status: "Pending"
      };

      this.bookings.unshift(newBooking);
      saveStorageJSON(BOOKINGS_KEY, this.bookings);

      await this.sendWebhookNotification({
        event: "booking_created",
        ...newBooking
      });

      this.bookingForm.topic = "";
      this.bookingForm.time = "";
      this.bookingForm.date = "";
      this.isSubmittingBooking = false;

      this.showToast(`Booking ${bookingId} berhasil dibuat!`);
      this.refreshIcons();
    },

    async updateBookingStatus(booking, nextStatus) {
      if (!booking) return;
      const targetId = booking.bookingId || booking.id;
      const idx = this.bookings.findIndex(
        (b) => (b.bookingId || b.id) === targetId
      );
      if (idx === -1) return;

      this.bookings[idx].status = nextStatus;
      if (nextStatus === "Disetujui" && this.bookings[idx].mode === "Online") {
        this.bookings[idx].meetingLink = `https://meet.google.com/curhat-${targetId.toLowerCase()}`;
      }
      this.bookings = [...this.bookings];
      saveStorageJSON(BOOKINGS_KEY, this.bookings);

      await this.sendWebhookNotification({
        event: "booking_status_updated",
        ...this.bookings[idx]
      });

      this.showToast(`Status booking ${targetId} diubah ke ${nextStatus}.`);
      this.refreshIcons();
    },

    triggerSos() {
      this.showSosModal = true;
      this.refreshIcons();
    },

    closeSosModal() {
      this.showSosModal = false;
      this.refreshIcons();
    }
  };
}

window.appData = appData;
