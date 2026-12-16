const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const EXAMS_FILE = path.join(DATA_DIR, "exams.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

const TRACK_ORDER = ["starter", "basic_comm", "work_comm", "toeic", "ielts"];

const DEFAULT_EXAMS = [
  {
    id: "starter-basic-01",
    type: "STARTER",
    track: "starter",
    title: "Bộ đề cơ bản #01 — Nhập môn: Chào hỏi & Động từ To-be",
    year: "2026",
    isNew: true,
    version: 1,
    durationSec: 240,
    listeningScript: "Hello, my name is Minh. I am a new learner from Da Nang.",
    passage: "My name is Linh. This is my desk. The book is on the table and the pens are in the box.",
    questions: [
      {
        id: "st1-1",
        tags: ["starter_grammar", "to_be"],
        q: "Complete the sentence: She ___ a new student in Class A1.",
        options: ["am", "is", "are"],
        answer: 1,
        explain: "Chủ ngữ số ít 'She' đi với động từ to-be 'is'."
      },
      {
        id: "st1-2",
        tags: ["starter_reading", "detail"],
        q: "Where are the pens in the passage?",
        options: ["On the table", "In the box", "In the bag"],
        answer: 1,
        explain: "Bài đọc nêu rõ: 'the pens are in the box'."
      }
    ]
  },
  {
    id: "basic-comm-01",
    type: "BASIC_COMM",
    track: "basic_comm",
    title: "Bộ đề cơ bản #02 — Giao tiếp cơ bản: Hỏi đường & Đặt lịch",
    year: "2026",
    isNew: true,
    version: 1,
    durationSec: 300,
    listeningScript: "Excuse me, could you tell me where the bus stop is? It is two blocks straight ahead.",
    passage: "Hi Nam, let's meet at the coffee shop near the station at 5:30 PM today so we can review our notes.",
    questions: [
      {
        id: "bc1-1",
        tags: ["comm_listening", "directions"],
        q: "[Nghe] How far is the bus stop?",
        options: ["Two blocks straight ahead", "Behind the supermarket", "Next to the train station"],
        answer: 0,
        explain: "Người nói trả lời 'two blocks straight ahead'."
      },
      {
        id: "bc1-2",
        tags: ["comm_reading", "time"],
        q: "[Đọc hiểu] What time do they plan to meet?",
        options: ["4:00 PM", "5:30 PM", "7:00 PM"],
        answer: 1,
        explain: "Tin nhắn ghi rõ thời gian gặp là '5:30 PM today'."
      }
    ]
  },
  {
    id: "work-comm-01",
    type: "WORK_COMM",
    track: "work_comm",
    title: "Bộ đề cơ bản #03 — Giao tiếp công sở: Tiến độ & Phối hợp",
    year: "2026",
    isNew: true,
    version: 1,
    durationSec: 300,
    listeningScript: "The supplier confirmed the goods will ship tomorrow morning, and I will share the tracking number by noon.",
    passage: "Please update the weekly status sheet before 4 PM today so the team can prepare tomorrow's review meeting.",
    questions: [
      {
        id: "wc1-1",
        tags: ["work_listening", "update"],
        q: "[Nghe] What will be shared by noon?",
        options: ["The tracking number", "The annual budget", "The office key"],
        answer: 0,
        explain: "Người nói cho biết sẽ gửi 'the tracking number by noon'."
      },
      {
        id: "wc1-2",
        tags: ["work_reading", "deadline"],
        q: "[Đọc hiểu] When should the weekly status sheet be updated?",
        options: ["Before 4 PM today", "Next Friday", "After the meeting"],
        answer: 0,
        explain: "Cần cập nhật 'before 4 PM today'."
      }
    ]
  },
  {
    id: "toeic-basic-01",
    type: "TOEIC",
    track: "toeic",
    title: "Bộ đề cơ bản #04 — TOEIC Nền tảng: Ngữ pháp & Văn phòng",
    year: "2026",
    isNew: true,
    version: 1,
    durationSec: 360,
    listeningScript: "Attention all staff: The warehouse inspection scheduled for Tuesday morning has been moved to Thursday at 9 AM.",
    passage: "Memo: Starting next month, supplier packing lists must include item codes, net weight, and batch numbers before customs clearance.",
    questions: [
      {
        id: "tb1-1",
        tags: ["toeic_grammar", "preposition"],
        q: "All monthly reports must be submitted ___ Friday at 5 PM.",
        options: ["by", "until", "since"],
        answer: 0,
        explain: "'By + mốc thời gian' chỉ hạn chót phải nộp trước hoặc đúng thời điểm đó."
      },
      {
        id: "tb1-2",
        tags: ["toeic_reading", "detail"],
        q: "What must supplier packing lists include starting next month?",
        options: [
          "Item codes, net weight, and batch numbers",
          "Driver phone numbers only",
          "Annual tax reports"
        ],
        answer: 0,
        explain: "Phiếu đóng gói cần có mã hàng, trọng lượng tịnh và số lô trước thông quan."
      }
    ]
  },
  {
    id: "ielts-basic-01",
    type: "IELTS",
    track: "ielts",
    title: "Bộ đề cơ bản #05 — IELTS Nền tảng: Đọc hiểu & Paraphrase",
    year: "2026",
    isNew: true,
    version: 1,
    durationSec: 420,
    listeningScript: "Many companies adopt hybrid work to cut commute fatigue, yet spontaneous collaboration still benefits from regular in-person team days.",
    passage: "While digital tools allow distributed teams to track tasks efficiently, complex problem-solving and onboarding often proceed faster when members share context early.",
    questions: [
      {
        id: "ib1-1",
        tags: ["ielts_reading", "tfng"],
        q: "TRUE / FALSE / NOT GIVEN: Digital tools completely replace the value of shared context in complex tasks.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 1,
        explain: "Bài đọc nhấn mạnh việc giải quyết vấn đề phức tạp thường nhanh hơn khi các thành viên sớm chia sẻ ngữ cảnh chung."
      },
      {
        id: "ib1-2",
        tags: ["ielts_vocab", "paraphrase"],
        q: "In the passage, 'distributed teams' refers to teams whose members:",
        options: [
          "Work from different locations rather than one single desk",
          "Only handle accounting invoices",
          "Never use online tools"
        ],
        answer: 0,
        explain: "'Distributed teams' chỉ các nhóm làm việc ở nhiều địa điểm khác nhau."
      }
    ]
  }
];

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, originalHash] = String(stored || "").split(":");
  if (!salt || !originalHash) return false;
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return hash === originalHash;
}

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(EXAMS_FILE)) {
    fs.writeFileSync(EXAMS_FILE, JSON.stringify({ exams: DEFAULT_EXAMS, attempts: [] }, null, 2), "utf8");
  }
  if (!fs.existsSync(USERS_FILE)) {
    const adminPass = process.env.ADMIN_PASSWORD || "Admin@2026";
    const initialUsers = {
      users: [
        {
          id: "admin-01",
          fullName: "Quản trị viên Hệ thống",
          username: "admin",
          emailOrPhone: "admin@hub.local",
          levelNote: "Quản lý toàn hệ thống",
          passwordHash: hashPassword(adminPass),
          role: "admin",
          status: "approved",
          assignedClass: "ADMIN-CORE",
          assignedTrack: "ielts",
          unlockedTracks: [...TRACK_ORDER],
          requestedTrack: "",
          createdAt: new Date().toISOString()
        }
      ],
      sessions: {}
    };
    fs.writeFileSync(USERS_FILE, JSON.stringify(initialUsers, null, 2), "utf8");
  }
}

function readExamsStore() {
  ensureStorage();
  const parsed = JSON.parse(fs.readFileSync(EXAMS_FILE, "utf8"));
  const existing = Array.isArray(parsed.exams) ? parsed.exams : [];
  // Đảm bảo luôn có đủ các bộ đề cơ bản mặc định nếu chưa có id đó
  const existingIds = new Set(existing.map((e) => e.id));
  const merged = [...existing];
  for (const def of DEFAULT_EXAMS) {
    if (!existingIds.has(def.id)) {
      merged.push(def);
    }
  }
  return {
    exams: merged,
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : []
  };
}

function writeExamsStore(store) {
  ensureStorage();
  fs.writeFileSync(EXAMS_FILE, JSON.stringify(store, null, 2), "utf8");
}

function readUsersStore() {
  ensureStorage();
  const parsed = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    sessions: parsed.sessions && typeof parsed.sessions === "object" ? parsed.sessions : {}
  };
}

function writeUsersStore(store) {
  ensureStorage();
  fs.writeFileSync(USERS_FILE, JSON.stringify(store, null, 2), "utf8");
}

function normalizeUnlockedTracks(u) {
  if (u.role === "admin" || u.role === "teacher") return [...TRACK_ORDER];
  if (u.status !== "approved") return [];
  const base = Array.isArray(u.unlockedTracks) && u.unlockedTracks.length > 0
    ? u.unlockedTracks.filter((t) => TRACK_ORDER.includes(t))
    : [u.assignedTrack && TRACK_ORDER.includes(u.assignedTrack) ? u.assignedTrack : "starter"];
  return Array.from(new Set(base));
}

function sanitizeUser(u) {
  return {
    id: u.id,
    fullName: u.fullName,
    username: u.username,
    emailOrPhone: u.emailOrPhone || "",
    levelNote: u.levelNote || "",
    role: u.role,
    status: u.status,
    desiredTrack: u.desiredTrack || "starter",
    assignedClass: u.assignedClass || "",
    assignedTrack: u.assignedTrack || "starter",
    unlockedTracks: normalizeUnlockedTracks(u),
    requestedTrack: u.requestedTrack || "",
    createdAt: u.createdAt
  };
}

function authMiddleware(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "").trim();
  if (!token) return res.status(401).json({ error: "Chưa đăng nhập." });
  const store = readUsersStore();
  const userId = store.sessions[token];
  const user = store.users.find((u) => u.id === userId);
  if (!user) return res.status(401).json({ error: "Phiên đăng nhập hết hạn." });
  req.user = user;
  req.token = token;
  next();
}

// --- API TÀI KHOẢN, LỘ TRÌNH & PHÊ DUYỆT XẾP LỚP ---

app.post("/api/auth/register", (req, res) => {
  const { fullName, username, password, emailOrPhone, levelNote, role, desiredTrack } = req.body || {};
  const cleanUser = String(username || "").trim().toLowerCase();
  if (!fullName || !cleanUser || !password || password.length < 6) {
    return res.status(400).json({ error: "Nhập đủ họ tên, tên đăng nhập và mật khẩu tối thiểu 6 ký tự." });
  }
  const safeRole = role === "teacher" ? "teacher" : "student";
  const track = TRACK_ORDER.includes(desiredTrack) ? desiredTrack : "starter";
  const store = readUsersStore();
  if (store.users.some((u) => u.username === cleanUser)) {
    return res.status(400).json({ error: "Tên đăng nhập này đã tồn tại." });
  }

  const newUser = {
    id: "u-" + Date.now(),
    fullName: String(fullName).trim(),
    username: cleanUser,
    emailOrPhone: String(emailOrPhone || "").trim(),
    levelNote: String(levelNote || "").trim(),
    passwordHash: hashPassword(password),
    role: safeRole,
    status: "pending",
    desiredTrack: track,
    assignedClass: "",
    assignedTrack: track,
    unlockedTracks: [],
    requestedTrack: "",
    createdAt: new Date().toISOString()
  };

  store.users.push(newUser);
  writeUsersStore(store);
  res.json({
    ok: true,
    message: "Đăng ký thành công! Vui lòng chờ Quản trị viên/Giáo viên phê duyệt và xếp lớp.",
    user: sanitizeUser(newUser)
  });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  const cleanUser = String(username || "").trim().toLowerCase();
  const store = readUsersStore();
  const user = store.users.find((u) => u.username === cleanUser);
  if (!user || !verifyPassword(String(password || ""), user.passwordHash)) {
    return res.status(401).json({ error: "Sai tên đăng nhập hoặc mật khẩu." });
  }

  const token = crypto.randomBytes(24).toString("hex");
  store.sessions[token] = user.id;
  writeUsersStore(store);
  res.json({ ok: true, token, user: sanitizeUser(user) });
});

app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.json({ ok: true, user: sanitizeUser(req.user) });
});

app.post("/api/auth/logout", authMiddleware, (req, res) => {
  const store = readUsersStore();
  delete store.sessions[req.token];
  writeUsersStore(store);
  res.json({ ok: true });
});

app.post("/api/student/request-next-track", authMiddleware, (req, res) => {
  if (req.user.role !== "student" || req.user.status !== "approved") {
    return res.status(403).json({ error: "Chỉ học viên đã được duyệt lớp mới gửi yêu cầu mở cấp độ." });
  }
  const store = readUsersStore();
  const target = store.users.find((u) => u.id === req.user.id);
  const unlocked = normalizeUnlockedTracks(target);
  const highestIdx = Math.max(...unlocked.map((t) => TRACK_ORDER.indexOf(t)));
  const nextTrack = TRACK_ORDER[highestIdx + 1];
  if (!nextTrack) {
    return res.status(400).json({ error: "Bạn đã mở khóa cấp độ cao nhất trong lộ trình." });
  }
  target.requestedTrack = nextTrack;
  writeUsersStore(store);
  res.json({ ok: true, user: sanitizeUser(target), requestedTrack: nextTrack });
});

app.get("/api/admin/users", authMiddleware, (req, res) => {
  if (req.user.role !== "admin" && req.user.role !== "teacher") {
    return res.status(403).json({ error: "Bạn không có quyền xem danh sách học viên." });
  }
  const store = readUsersStore();
  res.json({ users: store.users.map(sanitizeUser) });
});

app.post("/api/admin/users/:id/approve", authMiddleware, (req, res) => {
  if (req.user.role !== "admin" && req.user.role !== "teacher") {
    return res.status(403).json({ error: "Chỉ Quản trị viên hoặc Giáo viên mới có quyền duyệt và xếp lớp." });
  }
  const { status, assignedClass, assignedTrack, unlockedTracks, role, approveRequested } = req.body || {};
  const store = readUsersStore();
  const target = store.users.find((u) => u.id === req.params.id);
  if (!target) return res.status(404).json({ error: "Không tìm thấy tài khoản." });

  if (status && req.user.role === "admin") target.status = status;
  else if (status === "approved" && target.status !== "approved") target.status = "approved";

  if (assignedClass !== undefined) target.assignedClass = String(assignedClass).trim();
  if (assignedTrack && TRACK_ORDER.includes(assignedTrack)) target.assignedTrack = assignedTrack;
  if (role && req.user.role === "admin" && ["student", "teacher", "admin"].includes(role)) {
    target.role = role;
  }

  let nextUnlocked = normalizeUnlockedTracks(target);
  if (Array.isArray(unlockedTracks) && unlockedTracks.length > 0) {
    nextUnlocked = unlockedTracks.filter((t) => TRACK_ORDER.includes(t));
  }
  if (target.assignedTrack && !nextUnlocked.includes(target.assignedTrack)) {
    nextUnlocked.push(target.assignedTrack);
  }
  if (approveRequested && target.requestedTrack && TRACK_ORDER.includes(target.requestedTrack)) {
    if (!nextUnlocked.includes(target.requestedTrack)) {
      nextUnlocked.push(target.requestedTrack);
    }
    target.assignedTrack = target.requestedTrack;
    target.requestedTrack = "";
  } else if (approveRequested && !target.requestedTrack) {
    const highestIdx = Math.max(-1, ...nextUnlocked.map((t) => TRACK_ORDER.indexOf(t)));
    const nextT = TRACK_ORDER[highestIdx + 1];
    if (nextT) {
      nextUnlocked.push(nextT);
      target.assignedTrack = nextT;
    }
  }

  target.unlockedTracks = Array.from(new Set(nextUnlocked));
  if (target.status === "approved" && target.unlockedTracks.length === 0) {
    target.unlockedTracks = [target.assignedTrack || "starter"];
  }

  writeUsersStore(store);
  res.json({ ok: true, user: sanitizeUser(target) });
});

// --- API ĐỀ THI & KẾT QUẢ ---

app.get("/api/health", (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get("/api/exams", (req, res) => {
  const store = readExamsStore();
  res.json({ exams: store.exams });
});

app.post("/api/exams/publish", authMiddleware, (req, res) => {
  if (req.user.role !== "admin" && req.user.role !== "teacher") {
    return res.status(403).json({ error: "Chỉ Giáo viên hoặc Quản trị viên mới được xuất bản đề." });
  }
  const exam = req.body;
  if (!exam || !exam.id || !exam.title || !Array.isArray(exam.questions) || exam.questions.length === 0) {
    return res.status(400).json({ error: "Thiếu id, title hoặc danh sách questions." });
  }

  const store = readExamsStore();
  if (!exam.track || !TRACK_ORDER.includes(exam.track)) {
    exam.track = "toeic";
  }
  const idx = store.exams.findIndex((item) => item.id === exam.id);
  if (idx >= 0) {
    exam.version = (store.exams[idx].version || 1) + 1;
    exam.isNew = true;
    store.exams[idx] = exam;
  } else {
    exam.version = exam.version || 1;
    exam.isNew = true;
    store.exams.unshift(exam);
  }

  writeExamsStore(store);
  res.json({ ok: true, exam });
});

app.post("/api/attempts", (req, res) => {
  const { userId, fullName, assignedClass, track, examId, title, score, total, percent } = req.body || {};
  const store = readExamsStore();
  store.attempts.push({
    userId: userId || "guest",
    fullName: fullName || "Học viên",
    assignedClass: assignedClass || "",
    track: track || "",
    examId,
    title,
    score,
    total,
    percent,
    createdAt: new Date().toISOString()
  });
  writeExamsStore(store);
  res.json({ ok: true });
});

app.get("/api/attempts", authMiddleware, (req, res) => {
  if (req.user.role !== "admin" && req.user.role !== "teacher") {
    return res.status(403).json({ error: "Không có quyền xem bảng điểm tổng hợp." });
  }
  const store = readExamsStore();
  res.json({ attempts: store.attempts });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  ensureStorage();
  console.log(`Server running on port ${PORT}`);
});
