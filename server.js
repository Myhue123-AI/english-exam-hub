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
    fs.writeFileSync(
      EXAMS_FILE,
      JSON.stringify({ exams: DEFAULT_EXAMS, attempts: [], lessonProgress: [] }, null, 2),
      "utf8"
    );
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
  const existingIds = new Set(existing.map((e) => e.id));
  const merged = [...existing];
  for (const def of DEFAULT_EXAMS) {
    if (!existingIds.has(def.id)) {
      merged.push(def);
    }
  }
  return {
    exams: merged,
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    lessonProgress: Array.isArray(parsed.lessonProgress) ? parsed.lessonProgress : []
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

// --- API ĐỀ THI, TIẾN ĐỘ BÀI HỌC & KẾT QUẢ ---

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

app.post("/api/lesson-progress", authMiddleware, (req, res) => {
  const { track, lessonTitle, isCorrect, xpEarned } = req.body || {};
  if (!lessonTitle) {
    return res.status(400).json({ error: "Thiếu tên bài học." });
  }
  const store = readExamsStore();
  const safeTrack = TRACK_ORDER.includes(track) ? track : (req.user.assignedTrack || "starter");
  const entry = {
    id: "lp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    userId: req.user.id,
    fullName: req.user.fullName,
    assignedClass: req.user.assignedClass || "",
    track: safeTrack,
    lessonTitle: String(lessonTitle).trim(),
    isCorrect: Boolean(isCorrect),
    xpEarned: Number(xpEarned) || 0,
    completedAt: new Date().toISOString()
  };
  store.lessonProgress.push(entry);
  writeExamsStore(store);
  res.json({ ok: true, entry });
});

app.get("/api/progress/me", authMiddleware, (req, res) => {
  const store = readExamsStore();
  const myLessons = store.lessonProgress.filter((item) => item.userId === req.user.id);
  const myAttempts = store.attempts.filter((item) => item.userId === req.user.id);
  res.json({
    ok: true,
    lessonProgress: myLessons,
    attempts: myAttempts
  });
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
  res.json({
    attempts: store.attempts,
    lessonProgress: store.lessonProgress
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  ensureStorage();
  console.log(`Server running on port ${PORT}`); }); ```  ---  ### 2. Cập nhật file `public/index.html`  Bạn thay toàn bộ nội dung file `public/index.html` bằng đoạn code dưới đây (đã bỏ thông tin đăng nhập quản trị công khai, thêm mục **Tiến độ của tôi** cho học viên và bổ sung cột/bảng theo dõi tiến độ từng bài học + lọc theo lớp cho giáo viên/quản trị viên):  ```html <!DOCTYPE html> <html lang="vi"> <head> <meta charset="UTF-8" /> <meta name="viewport" content="width=device-width, initial-scale=1.0" /> <title>English & Exam Hub — Đào Tạo, Khóa Lộ Trình & Theo Dõi Tiến Độ</title> <style> :root { --bg: #f4f7fb; --surface: #ffffff; --surface-soft: #eef3f9; --text: #0f172a; --muted: #475569; --primary: #0284c7; --primary-dark: #0369a1; --accent: #16a34a; --warn: #d97706; --danger: #dc2626; --border: #dbe3ee; } * { box-sizing: border-box; } body { margin: 0; font-family: "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.55; } .topbar { background: var(--surface); border-bottom: 1px solid var(--border); padding: 12px 20px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 20; } .brand { font-size: 1.08rem; font-weight: 700; color: var(--primary-dark); } .badges { display: flex; flex-wrap: wrap; gap: 8px; font-size: 0.85rem; align-items: center; } .badge-item { background: var(--surface-soft); border: 1px solid var(--border); padding: 4px 10px; border-radius: 999px; font-weight: 600; } .shell { display: grid; grid-template-columns: 260px 1fr; min-height: calc(100vh - 58px); } @media (max-width: 860px) { .shell { grid-template-columns: 1fr; } .sidebar { display: flex; overflow-x: auto; border-right: none !important; border-bottom: 1px solid var(--border); padding: 10px !important; } } .sidebar { background: var(--surface); border-right: 1px solid var(--border); padding: 14px; display: flex; flex-direction: column; gap: 6px; } .nav-btn { background: transparent; border: 1px solid transparent; color: var(--muted); padding: 10px 12px; border-radius: 8px; text-align: left; cursor: pointer; font-size: 0.92rem; white-space: nowrap; } .nav-btn:hover { background: var(--surface-soft); color: var(--text); } .nav-btn.active { background: #e0f2fe; color: var(--primary-dark); border-color: #7dd3fc; font-weight: 700; } .content { padding: 20px; max-width: 1180px; width: 100\%; margin: 0 auto; } .auth-wrap { max-width: 480px; margin: 34px auto; padding: 0 16px; } .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 16px; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04); } h1, h2, h3 { margin-top: 0; } .muted { color: var(--muted); font-size: 0.9rem; } .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; } .btn { background: var(--primary); color: #fff; border: none; padding: 8px 13px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 0.88rem; } .btn:hover { background: var(--primary-dark); } .btn-ghost { background: var(--surface-soft); color: var(--text); border: 1px solid var(--border); } .btn-green { background: var(--accent); color: #fff; } .btn-warn { background: var(--warn); color: #fff; } .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; } .chip { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.76rem; font-weight: 600; background: #e0f2fe; color: var(--primary-dark); margin-left: 6px; } .chip.ok { background: #dcfce7; color: #166534; } .chip.warn { background: #fef3c7; color: #92400e; } .chip.lock { background: #fee2e2; color: #991b1b; } .opt-btn { display: block; width: 100\%; text-align: left; background: var(--surface-soft); border: 1px solid var(--border); color: var(--text); padding: 9px 12px; border-radius: 8px; margin: 6px 0; cursor: pointer; } .feedback { margin-top: 10px; padding: 10px 12px; border-radius: 8px; background: var(--surface-soft); border-left: 3px solid var(--primary); font-size: 0.92rem; } textarea, input, select { width: 100\%; border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; font-family: inherit; background: #fff; color: var(--text); margin-top: 4px; margin-bottom: 11px; } textarea { min-height: 160px; font-family: ui-monospace, monospace; font-size: 0.84rem; } .box { background: var(--surface-soft); border: 1px solid var(--border); border-radius: 8px; padding: 12px; margin-bottom: 12px; } table { width: 100\%; border-collapse: collapse; font-size: 0.86rem; } th, td { border-bottom: 1px solid var(--border); padding: 8px 6px; text-align: left; vertical-align: top; } th { background: var(--surface-soft); } .auth-hero { display: flex; gap: 12px; align-items: center; background: linear-gradient(135deg, #e0f2fe 0\%, #f0fdf4 100\%); border: 1px solid #bae6fd; border-radius: 10px; padding: 12px; margin-bottom: 14px; } .auth-hero svg { width: 68px; height: 68px; flex-shrink: 0; } .loading-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.52); display: none; align-items: center; justify-content: center; z-index: 99; padding: 16px; } .loading-overlay.show { display: flex; } .loading-box { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 22px 24px; max-width: 340px; width: 100\%; text-align: center; } .loading-box svg { width: 92px; height: 92px; margin: 0 auto 10px; display: block; } .progress-bar-wrap { background: var(--surface-soft); border: 1px solid var(--border); border-radius: 999px; height: 10px; overflow: hidden; margin-top: 6px; } .progress-bar-fill { background: var(--primary); height: 100\%; transition: width 0.25s ease; } </style> </head> <body> <div id="auth-loading" class="loading-overlay"> <div class="loading-box"> <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg"> <circle cx="60" cy="60" r="54" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/> <rect x="26" y="34" width="68" height="48" rx="6" fill="#ffffff" stroke="#0369a1" stroke-width="2.5"/> <line x1="60" y1="34" x2="60" y2="82" stroke="#0369a1" stroke-width="2"/> <text x="35" y="56" fill="#0284c7" font-family="Arial, sans-serif" font-size="14" font-weight="700">ABC</text> <text x="67" y="55" fill="#16a34a" font-family="Arial, sans-serif" font-size="10" font-weight="700">IELTS</text> <text x="67" y="71" fill="#d97706" font-family="Arial, sans-serif" font-size="10" font-weight="700">TOEIC</text> </svg> <div id="loading-text" style="font-weight:700;color:var(--primary-dark)">Đang xử lý...</div> <div class="muted">Vui lòng đợi trong giây lát</div> </div> </div>  <div id="app-root"></div>  <script> const TRACKS = [ { id: "starter", name: "1. Nhập môn", desc: "Từ vựng nền tảng, phát âm cơ bản và cấu trúc câu đơn." }, { id: "basic_comm", name: "2. Giao tiếp cơ bản", desc: "Hội thoại hằng ngày, hỏi đường, đặt lịch hẹn." }, { id: "work_comm", name: "3. Giao tiếp công sở", desc: "Báo cáo tiến độ, lịch giao hàng, trao đổi công việc." }, { id: "toeic", name: "4. TOEIC cơ bản", desc: "Ngữ pháp chuẩn bài thi, đọc hiểu thương mại, luyện đề." }, { id: "ielts", name: "5. IELTS cơ bản", desc: "Đọc hiểu học thuật, paraphrase, từ vựng & luyện đề." } ];  const LESSONS = [ { track: "starter", title: "Nhập môn: Đại từ & To-be", grammar: "I am / He-She-It is / We-You-They are.", reading: "Hi, I am Lan. My team is friendly and helpful.", q: "Who is friendly?", options: ["Lan's team", "The driver", "The manager"], answer: 0, explain: "Câu thứ hai ghi: 'My team is friendly'." }, { track: "starter", title: "Nhập môn: Giới từ vị trí cơ bản", grammar: "Dùng in / on / at đúng ngữ cảnh vị trí.", reading: "The book is on the table and the pens are in the box.", q: "Where is the book?", options: ["On the table", "In the box", "Under the chair"], answer: 0, explain: "Câu đọc nêu rõ: 'The book is on the table'." }, { track: "basic_comm", title: "Giao tiếp cơ bản: Hẹn giờ & Địa điểm", grammar: "Dùng 'at + giờ' và 'Let's meet at...'.", reading: "Let's meet at the coffee shop near the station at 5:30 PM.", q: "Where is the coffee shop?", options: ["Near the station", "In the park", "At the airport"], answer: 0, explain: "Bài đọc ghi 'near the station'." }, { track: "work_comm", title: "Công sở: Cập nhật tiến độ", grammar: "Phân biệt 'on schedule' và 'delayed'.", reading: "Please update the weekly status sheet before 4 PM today.", q: "What is the deadline?", options: ["Before 4 PM today", "Next Monday", "Tomorrow noon"], answer: 0, explain: "Hạn cập nhật là 'before 4 PM today'." }, { track: "toeic", title: "TOEIC cơ bản: Giới từ chỉ hạn chót", grammar: "'By + deadline' dùng cho mốc hoàn thành.", reading: "All travel claims must be submitted by Friday at 4 PM.", q: "When must claims be submitted?", options: ["By Friday at 4 PM", "By Tuesday morning", "Next month"], answer: 0, explain: "Mốc hạn chót là 'by Friday at 4 PM'." }, { track: "ielts", title: "IELTS cơ bản: Paraphrase ý chính", grammar: "Tìm cụm từ đồng nghĩa thay vì khớp từng từ.", reading: "Green spaces lower local summer temperatures and support exercise.", q: "What do green spaces help with?", options: ["Cooling and daily exercise", "Only traffic lights", "Airport security"], answer: 0, explain: "Ý chính là làm mát và hỗ trợ tập thể dục." } ];  let authToken = localStorage.getItem("ehub_token") \vert{}\vert{} ""; let currentUser = null; let authMode = "login"; let currentView = "tracks"; let selectedTrack = "starter"; let classFilter = ""; let state = { xp: 0, exams: [], myLessons: [], myAttempts: [] };  function setLoading(show, text = "Đang xử lý...") { const el = document.getElementById("auth-loading"); const txt = document.getElementById("loading-text"); if (txt) txt.textContent = text; if (el) el.classList.toggle("show", Boolean(show)); }  function authHeaders() { return { "Content-Type": "application/json", "Authorization": `Bearer ${authToken}` };
    }

    function isTrackUnlocked(trackId) {
      if (!currentUser) return false;
      if (currentUser.role === "admin" || currentUser.role === "teacher") return true;
      return Array.isArray(currentUser.unlockedTracks) && currentUser.unlockedTracks.includes(trackId);
    }

    function trackName(trackId) {
      return TRACKS.find(t => t.id === trackId)?.name || trackId;
    }

    async function checkSession() {
      if (!authToken) { renderApp(); return; }
      setLoading(true, "Đang đồng bộ hồ sơ & tiến độ học...");
      try {
        const res = await fetch("/api/auth/me", { headers: authHeaders() });
        if (!res.ok) throw new Error();
        const data = await res.json();
        currentUser = data.user;
        const unlocked = currentUser.unlockedTracks || [];
        selectedTrack = unlocked.includes(currentUser.assignedTrack)
          ? currentUser.assignedTrack
          : (unlocked[0] || "starter");
        await Promise.all([fetchExams(), fetchMyProgress()]);
      } catch {
        authToken = "";
        currentUser = null;
        localStorage.removeItem("ehub_token");
      } finally {
        setLoading(false);
      }
      renderApp();
    }

    async function fetchExams() {
      try {
        const res = await fetch("/api/exams");
        const data = await res.json();
        state.exams = data.exams || [];
      } catch {}
    }

    async function fetchMyProgress() {
      if (!authToken) return;
      try {
        const res = await fetch("/api/progress/me", { headers: authHeaders() });
        if (!res.ok) return;
        const data = await res.json();
        state.myLessons = data.lessonProgress || [];
        state.myAttempts = data.attempts || [];
        const earnedXp = state.myLessons.reduce((sum, item) => sum + (Number(item.xpEarned) || 0), 0);
        state.xp = earnedXp;
      } catch {}
    }

    function renderApp() {
      const root = document.getElementById("app-root");
      if (!currentUser) return renderAuthScreen(root);
      if (currentUser.status !== "approved") return renderPendingScreen(root);
      renderMainShell(root);
    }

    function renderAuthScreen(root) {
      root.innerHTML = `
        <div class="auth-wrap">
          <div class="card">
            <div class="auth-hero">
              <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="60" cy="60" r="54" fill="#ffffff" stroke="#7dd3fc" stroke-width="2"/>
                <path d="M28 42C28 38.6863 30.6863 36 34 36H60V84H34C30.6863 84 28 81.3137 28 78V42Z" fill="#0284c7"/>
                <path d="M60 36H86C89.3137 36 92 38.6863 92 42V78C92 81.3137 89.3137 84 86 84H60V36Z" fill="#16a34a"/>
                <text x="34" y="64" fill="#ffffff" font-family="Arial, sans-serif" font-size="14" font-weight="700">A-Z</text>
                <text x="67" y="63" fill="#ffffff" font-family="Arial, sans-serif" font-size="12" font-weight="700">EN</text>
              </svg>
              <div>
                <div style="font-weight:700;color:var(--primary-dark)">English & Exam Hub</div>
                <div class="muted">Xếp lớp & mở khóa lộ trình theo phê duyệt • Theo dõi tiến độ học tập</div>
              </div>
            </div>

            <div class="row" style="margin-bottom:14px">
              <button class="btn ${authMode === "login" ? "" : "btn-ghost"}" onclick="authMode='login';renderApp()">Đăng nhập</button>
              <button class="btn ${authMode === "register" ? "" : "btn-ghost"}" onclick="authMode='register';renderApp()">Đăng ký học viên / GV</button>
            </div>

            ${authMode === "login" ? `
              <form id="login-form">
                <label>Tên đăng nhập</label>
                <input id="l-user" required placeholder="Nhập tên đăng nhập" />
                <label>Mật khẩu</label>
                <input id="l-pass" type="password" required placeholder="Nhập mật khẩu" />
                <button type="submit" class="btn" style="width:100%">Đăng nhập</button>
              </form>
            ` : `
              <form id="reg-form">
                <label>Họ và tên học viên / giáo viên</label>
                <input id="r-name" required placeholder="Ví dụ: Trần Thị B" />
                <label>Tên đăng nhập</label>
                <input id="r-user" required placeholder="Ví dụ: tranthib" />
                <label>Email hoặc Số điện thoại</label>
                <input id="r-contact" required placeholder="Ví dụ: 0901234567 hoặc email" />
                <label>Mật khẩu (tối thiểu 6 ký tự)</label>
                <input id="r-pass" type="password" minlength="6" required />
                <label>Vai trò</label>
                <select id="r-role">
                  <option value="student">Học viên</option>
                  <option value="teacher">Giáo viên</option>
                </select>
                <label>Lộ trình / Mục tiêu mong muốn</label>
                <select id="r-track">
                  ${TRACKS.map(t => `<option value="${t.id}">${t.name}</option>`).join("")}
                </select>
                <label>Ghi chú trình độ hiện tại (để giáo viên xếp lớp phù hợp)</label>
                <input id="r-note" placeholder="Ví dụ: Mất gốc từ vựng, cần luyện TOEIC 500+" />
                <button type="submit" class="btn btn-green" style="width:100%">Gửi hồ sơ & Chờ xếp lớp</button>
              </form>
            `}
            <div id="auth-msg"></div>
          </div>
        </div>
      `;

      if (authMode === "login") {
        document.getElementById("login-form").onsubmit = async (e) => {
          e.preventDefault();
          setLoading(true, "Đang đăng nhập...");
          try {
            const res = await fetch("/api/auth/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                username: document.getElementById("l-user").value,
                password: document.getElementById("l-pass").value
              })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Đăng nhập thất bại");
            authToken = data.token;
            localStorage.setItem("ehub_token", authToken);
            currentUser = data.user;
            const unlocked = currentUser.unlockedTracks || [];
            selectedTrack = unlocked.includes(currentUser.assignedTrack)
              ? currentUser.assignedTrack
              : (unlocked[0] || "starter");
            await Promise.all([fetchExams(), fetchMyProgress()]);
            renderApp();
          } catch (err) {
            renderApp();
            document.getElementById("auth-msg").innerHTML = `<div class="feedback" style="border-color:var(--danger)">❌ ${err.message}</div>`;
          } finally {
            setLoading(false);
          }
        };
      } else {
        document.getElementById("reg-form").onsubmit = async (e) => {
          e.preventDefault();
          setLoading(true, "Đang gửi hồ sơ đăng ký...");
          try {
            const res = await fetch("/api/auth/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                fullName: document.getElementById("r-name").value,
                username: document.getElementById("r-user").value,
                emailOrPhone: document.getElementById("r-contact").value,
                password: document.getElementById("r-pass").value,
                role: document.getElementById("r-role").value,
                desiredTrack: document.getElementById("r-track").value,
                levelNote: document.getElementById("r-note").value
              })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Đăng ký thất bại");
            document.getElementById("auth-msg").innerHTML = `<div class="feedback">✅ ${data.message}</div>`;
          } catch (err) {
            document.getElementById("auth-msg").innerHTML = `<div class="feedback" style="border-color:var(--danger)">❌ ${err.message}</div>`;
          } finally {
            setLoading(false);
          }
        };
      }
    }

    function renderPendingScreen(root) {
      root.innerHTML = `
        <div class="auth-wrap">
          <div class="card">
            <h2>Hồ sơ đang chờ xếp lớp & mở khóa lộ trình</h2>
            <p>Học viên/Giáo viên: <strong>${currentUser.fullName}</strong> (<code>${currentUser.username}</code>)</p>
            <div class="box">
              <div><strong>Liên hệ:</strong> ${currentUser.emailOrPhone || "—"}</div>
              <div><strong>Ghi chú trình độ:</strong> ${currentUser.levelNote || "—"}</div>
              <div><strong>Trạng thái:</strong> <span class="chip warn">Chờ phê duyệt xếp lớp</span></div>
            </div>
            <div class="row">
              <button class="btn" onclick="checkSession()">Kiểm tra đã được xếp lớp chưa</button>
              <button class="btn btn-ghost" onclick="logout()">Đăng xuất</button>
            </div>
          </div>
        </div>
      `;
    }

    window.logout = async function() {
      try { await fetch("/api/auth/logout", { method: "POST", headers: authHeaders() }); } catch {}
      authToken = "";
      currentUser = null;
      localStorage.removeItem("ehub_token");
      renderApp();
    };

    function renderMainShell(root) {
      const roleLabel = currentUser.role === "admin" ? "Quản trị viên" : currentUser.role === "teacher" ? "Giáo viên" : "Học viên";
      const isStaff = currentUser.role === "admin" || currentUser.role === "teacher";

      root.innerHTML = `
        <header class="topbar">
          <div class="brand">English & Exam Hub</div>
          <div class="badges">
            <span class="badge-item">${currentUser.fullName} (${roleLabel})</span>
            <span class="badge-item">Lớp: ${currentUser.assignedClass || "Chưa gán tên lớp"}</span>
            <span class="badge-item">XP: ${state.xp}</span>
            <button class="btn btn-ghost" style="padding:5px 10px" onclick="logout()">Đăng xuất</button>
          </div>
        </header>
        <div class="shell">
          <aside class="sidebar">
            <button class="nav-btn ${currentView === "tracks" ? "active" : ""}" onclick="currentView='tracks';renderApp()">1. Lộ trình & Bài học</button>
            <button class="nav-btn ${currentView === "exams" ? "active" : ""}" onclick="currentView='exams';renderApp()">2. Bộ đề cơ bản (${state.exams.length})</button>
            <button class="nav-btn ${currentView === "my_progress" ? "active" : ""}" onclick="currentView='my_progress';fetchMyProgress().then(()=>renderApp())">3. Tiến độ của tôi</button>
            ${isStaff ? `<button class="nav-btn ${currentView === "updates" ? "active" : ""}" onclick="currentView='updates';renderApp()">4. Thêm bộ đề mới</button>` : ""}
            ${isStaff ? `<button class="nav-btn ${currentView === "admin" ? "active" : ""}" onclick="currentView='admin';renderApp()">5. Học viên, Xếp lớp & Tiến độ</button>` : ""}
          </aside>
          <main class="content" id="view-body"></main>
        </div>
      `;

      const body = document.getElementById("view-body");
      if (currentView === "tracks") drawTracks(body);
      else if (currentView === "exams") drawExams(body);
      else if (currentView === "my_progress") drawMyProgress(body);
      else if (currentView === "updates") drawUpdates(body);
      else if (currentView === "admin") drawAdmin(body);
    }

    function drawTracks(root) {
      const unlocked = isTrackUnlocked(selectedTrack);
      const lessons = LESSONS.filter(l => l.track === selectedTrack);
      window._lessons = lessons;

      root.innerHTML = `
        <div class="card">
          <h2>Lộ trình học tập (Chỉ mở cấp độ đã được phê duyệt)</h2>
          <div class="row" style="margin-bottom:10px">
            ${TRACKS.map(t => {
              const ok = isTrackUnlocked(t.id);
              return `<button class="btn ${selectedTrack === t.id ? "" : "btn-ghost"}" onclick="selectedTrack='${t.id}';renderApp()">
                ${t.name} ${ok ? '<span class="chip ok">Đã mở</span>' : '<span class="chip lock">🔒 Khóa</span>'}
              </button>`;
            }).join("")}
          </div>
          ${currentUser.role === "student" ? `
            <div class="box">
              <strong>Trạng thái lộ trình của bạn:</strong>
              ${currentUser.requestedTrack
                ? `<span class="chip warn">Đang chờ duyệt mở cấp: ${trackName(currentUser.requestedTrack)}</span>`
                : `<button class="btn btn-warn" style="margin-left:8px" onclick="requestNextTrack()">Xin phê duyệt mở cấp độ tiếp theo</button>`}
            </div>
          ` : ""}
        </div>

        ${!unlocked ? `
          <div class="card">
            <h3>🔒 Cấp độ này đang bị khóa</h3>
            <p class="muted">Bạn cần được Quản trị viên hoặc Giáo viên phê duyệt mở khóa cấp độ này trước khi học và làm bài.</p>
          </div>
        ` : `
          <div class="grid-2">
            ${lessons.map((l, i) => {
              const done = state.myLessons.some(item => item.lessonTitle === l.title && item.isCorrect);
              return `
                <div class="card">
                  <h3>${l.title}${done ? '<span class="chip ok">Đã hoàn thành</span>' : ""}</h3>
                  <p><strong>Ngữ pháp:</strong> ${l.grammar}</p>
                  <div class="box"><strong>Đoạn đọc:</strong><br/>${l.reading}</div>
                  <p><strong>Câu hỏi:</strong> ${l.q}</p>${l.options.map((op, oi) => `<button class="opt-btn" onclick="checkLesson(${i},${oi})">${op}</button>`).join("")}
                  <div id="l-fb-${i}"></div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      `;
    }

    window.checkLesson = async function(i, oi) {
      const l = window._lessons[i];
      const ok = oi === l.answer;
      const xpEarned = ok ? 10 : 0;
      document.getElementById(`l-fb-${i}`).innerHTML = `<div class="feedback">${ok ? "✅ Đúng (+10 XP)! Đang lưu tiến độ... " : "❌ Chưa đúng. "}${l.explain}</div>`; try { await fetch("/api/lesson-progress", { method: "POST", headers: authHeaders(), body: JSON.stringify({ track: l.track, lessonTitle: l.title, isCorrect: ok, xpEarned }) }); await fetchMyProgress(); document.getElementById(`l-fb-${i}`).innerHTML = `<div class="feedback">${ok ? "✅ Đúng (+10 XP) — Đã lưu vào tiến độ cá nhân! " : "❌ Chưa đúng — Đã ghi nhận lượt luyện tập. "}${l.explain}</div>`;
      } catch {}
    };

    window.requestNextTrack = async function() {
      const res = await fetch("/api/student/request-next-track", {
        method: "POST",
        headers: authHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        currentUser = data.user;
        renderApp();
      } else {
        alert(data.error);
      }
    };

    function drawMyProgress(root) {
      const correctTitles = new Set(
        state.myLessons.filter(item => item.isCorrect).map(item => item.lessonTitle)
      );

      root.innerHTML = `
        <div class="card">
          <h2>Tiến độ học tập cá nhân — ${currentUser.fullName}</h2>
          <p class="muted">Lớp hiện tại: <strong>${currentUser.assignedClass \vert{}\vert{} "Chưa xếp lớp"}</strong> • Tổng XP tích lũy: <strong>${state.xp}</strong></p>

          <div class="grid-2">
            ${TRACKS.map(t => {
              const totalInTrack = LESSONS.filter(l => l.track === t.id).length;
              const doneInTrack = LESSONS.filter(l => l.track === t.id && correctTitles.has(l.title)).length;
              const pct = totalInTrack ? Math.round((doneInTrack / totalInTrack) * 100) : 0;
              const unlocked = isTrackUnlocked(t.id);
              return `
                <div class="box">
                  <div class="row" style="justify-content:space-between">
                    <strong>${t.name}</strong>
                    <span class="chip ${unlocked ? "ok" : "lock"}">${unlocked ? "Đã mở" : "Khóa"}</span>
                  </div>
                  <div class="muted">Bài học hoàn thành: <strong>${doneInTrack}/${totalInTrack}</strong> (${pct}%)</div>
                  <div class="progress-bar-wrap">
                    <div class="progress-bar-fill" style="width:${pct}%"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <h3>Lịch sử bài học đã làm (${state.myLessons.length} lượt)</h3>
            ${state.myLessons.length === 0
              ? `<p class="muted">Bạn chưa làm bài học nào trong mục Lộ trình.</p>`
              : `<ul>${state.myLessons.slice().reverse().map(lp => `
                  <li>
                    <strong>${lp.lessonTitle}</strong> <span class="chip">${trackName(lp.track)}</span>
                    <div class="muted">${lp.isCorrect ? "✅ Hoàn thành đúng" : "❌ Cần ôn lại"} • +${lp.xpEarned \vert{}\vert{} 0} XP • ${new Date(lp.completedAt).toLocaleString("vi-VN")}</div>
                  </li>
                `).join("")}</ul>`
            }
          </div>

          <div class="card">
            <h3>Lịch sử làm đề thi (${state.myAttempts.length} bài nộp)</h3>
            ${state.myAttempts.length === 0
              ? `<p class="muted">Bạn chưa nộp bài kiểm tra nào trong Bộ đề cơ bản.</p>`
              : `<ul>${state.myAttempts.slice().reverse().map(att => `
                  <li>
                    <strong>${att.title}</strong>: <strong>${att.score}/${att.total} (${att.percent}%)</strong>
                    <div class="muted">${att.createdAt ? new Date(att.createdAt).toLocaleString("vi-VN") : ""}</div>
                  </li>
                `).join("")}</ul>`
            }
          </div>
        </div>
      `;
    }

    function drawExams(root) {
      const visibleExams = state.exams.filter(ex => isTrackUnlocked(ex.track || "starter"));
      root.innerHTML = `
        <div class="card">
          <h2>Kho bộ đề cơ bản (${visibleExams.length} bộ đề khả dụng theo cấp độ đã mở)</h2>
          ${visibleExams.map(ex => `
            <div class="box">
              <div class="row" style="justify-content:space-between">
                <div>
                  <strong>${ex.title}</strong> <span class="chip">${ex.type}</span>
                  <div class="muted">${ex.questions.length} câu hỏi • Cấp độ: ${trackName(ex.track || "starter")}</div>
                </div>
                <button class="btn" onclick="openExam('${ex.id}')">Làm bài</button>
              </div>
            </div>
          `).join("")}
        </div>
        <div id="exam-runner"></div>
      `;
    }

    window.openExam = function(id) {
      const ex = state.exams.find(x => x.id === id);
      if (!ex) return;
      document.getElementById("exam-runner").innerHTML = `
        <div class="card">
          <h3>${ex.title}</h3>${ex.listeningScript ? `<div class="box"><button class="btn" onclick="speakText('${ex.listeningScript.replace(/'/g, "\\'")}')">🔊 Nghe nội dung</button> <span class="muted">${ex.listeningScript}</span></div>` : ""}
          ${ex.passage ? `<div class="box"><strong>Đoạn đọc:</strong><br/>${ex.passage}</div>` : ""}
          <form id="run-ex-form">
            ${ex.questions.map((q, qi) => `
              <div style="margin-bottom:12px">
                <div><strong>Câu ${qi + 1}:</strong> ${q.q}</div>
                ${q.options.map((op, oi) => `<label style="display:
