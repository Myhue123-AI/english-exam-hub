const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const EXAMS_FILE = path.join(DATA_DIR, "exams.json");

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

const DEFAULT_EXAMS = [
  {
    id: "toeic-2026-01",
    type: "TOEIC",
    title: "Đề luyện TOEIC thực chiến #01 (2026)",
    year: "2026",
    isNew: true,
    version: 1,
    durationSec: 300,
    listeningScript:
      "Attention all staff: The warehouse inspection scheduled for Tuesday morning has been moved to Thursday at 9 AM.",
    passage:
      "Memo: Starting next month, supplier packing lists must include item codes, net weight, and batch numbers before customs clearance.",
    questions: [
      {
        id: "t1-1",
        tags: ["toeic_listening", "detail"],
        q: "[Nghe] When is the warehouse inspection now scheduled?",
        options: ["Thursday at 9 AM", "Tuesday morning", "Friday afternoon"],
        answer: 0,
        explain: "Bản tin nghe thông báo lịch kiểm tra kho đổi sang 9 giờ sáng thứ Năm."
      },
      {
        id: "t1-2",
        tags: ["toeic_reading", "detail"],
        q: "[Đọc hiểu] What must be included on supplier packing lists starting next month?",
        options: [
          "Item codes, net weight, and batch numbers",
          "Driver phone numbers only",
          "Annual tax reports"
        ],
        answer: 0,
        explain: "Thông báo nêu rõ phiếu đóng gói cần có mã hàng, trọng lượng tịnh và số lô trước thông quan."
      }
    ]
  },
  {
    id: "ielts-2026-01",
    type: "IELTS",
    title: "Đề luyện IELTS Reading & Listening #01 (2026)",
    year: "2026",
    isNew: true,
    version: 1,
    durationSec: 360,
    listeningScript:
      "Many companies adopt hybrid work to cut commute fatigue, yet spontaneous collaboration still benefits from regular in-person team days.",
    passage:
      "While digital tools allow distributed teams to track tasks efficiently, complex problem-solving and onboarding often proceed faster when members share context early.",
    questions: [
      {
        id: "i1-1",
        tags: ["ielts_reading", "tfng"],
        q: "TRUE / FALSE / NOT GIVEN: Digital tools completely replace the value of shared context in complex tasks.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 1,
        explain: "Bài đọc chỉ ra việc giải quyết vấn đề phức tạp và hội nhập thường nhanh hơn khi các thành viên sớm chia sẻ ngữ cảnh chung."
      },
      {
        id: "i1-2",
        tags: ["ielts_vocab", "reading"],
        q: "In the passage, 'distributed teams' refers to teams whose members:",
        options: [
          "Work from different locations rather than one single desk",
          "Only handle accounting invoices",
          "Never use online tools"
        ],
        answer: 0,
        explain: "'Distributed teams' chỉ các nhóm làm việc phân tán ở nhiều địa điểm."
      }
    ]
  }
];

function ensureExamsFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(EXAMS_FILE)) {
    fs.writeFileSync(EXAMS_FILE, JSON.stringify({ exams: DEFAULT_EXAMS, attempts: [] }, null, 2), "utf8");
  }
}

function readStore() {
  ensureExamsFile();
  const raw = fs.readFileSync(EXAMS_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return {
    exams: Array.isArray(parsed.exams) ? parsed.exams : DEFAULT_EXAMS,
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : []
  };
}

function writeStore(store) {
  ensureExamsFile();
  fs.writeFileSync(EXAMS_FILE, JSON.stringify(store, null, 2), "utf8");
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get("/api/exams", (req, res) => {
  const store = readStore();
  res.json({ exams: store.exams });
});

app.post("/api/exams/publish", (req, res) => {
  const exam = req.body;
  if (!exam || !exam.id || !exam.title || !Array.isArray(exam.questions) || exam.questions.length === 0) {
    return res.status(400).json({ error: "Thiếu id, title hoặc danh sách questions." });
  }
  for (const q of exam.questions) {
    if (!q.q || !Array.isArray(q.options) || q.options.length < 2 || typeof q.answer !== "number") {
      return res.status(400).json({ error: "Mỗi câu hỏi cần có q, options (>= 2) và answer (chỉ số đáp án)." });
    }
  }

  const store = readStore();
  const idx = store.exams.findIndex((item) => item.id === exam.id);
  if (idx >= 0) {
    exam.version = (store.exams[idx].version || 1) + 1;
    exam.isNew = true;
    store.exams[idx] = exam;
  } else {
    exam.version = exam.version || 1;
    exam.isNew = exam.isNew !== undefined ? exam.isNew : true;
    store.exams.unshift(exam);
  }

  writeStore(store);
  res.json({ ok: true, exam });
});

app.post("/api/attempts", (req, res) => {
  const { examId, title, score, total, percent, wrongTags } = req.body || {};
  const store = readStore();
  store.attempts.push({
    examId,
    title,
    score,
    total,
    percent,
    wrongTags: wrongTags || [],
    createdAt: new Date().toISOString()
  });
  writeStore(store);
  res.json({ ok: true });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});