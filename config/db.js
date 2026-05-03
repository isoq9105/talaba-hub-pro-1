import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DB_PATH = path.join(__dirname, "..", "data", "db.json");

export function initDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  if (!fs.existsSync(DB_PATH)) {
    const db = {
      users: [
        {
          id: "admin_user",
          name: "Admin",
          email: "admin@gmail.com",
          password: bcrypt.hashSync("123456", 10),
          role: "admin",
          createdAt: new Date().toISOString()
        }
      ],
      notes: [
        {
          id: "note_1",
          userId: "admin_user",
          title: "Web dasturlash rejasi",
          content: "Frontend, backend, database va deploy qismlarini ketma-ket o‘rganish.",
          category: "Study",
          tag: "backend",
          pinned: true,
          archived: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      tasks: [
        {
          id: "task_1",
          userId: "admin_user",
          title: "Loyihani himoyaga tayyorlash",
          priority: "High",
          status: "todo",
          dueDate: "2026-06-01",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      events: [
        {
          id: "event_1",
          userId: "admin_user",
          title: "JavaScript seminar",
          description: "Talabalar uchun amaliy seminar.",
          category: "IT",
          date: "2026-06-05",
          time: "10:00",
          location: "BuxDU IT fakulteti",
          seats: 40,
          booked: 12,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
    };

    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  }
}

export function readDB() {
  initDB();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

export function writeDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}
