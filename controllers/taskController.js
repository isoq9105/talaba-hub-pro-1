import { nanoid } from "nanoid";
import { readDB, writeDB } from "../config/db.js";

export function getTasks(req, res) {
  const db = readDB();
  const { search = "", status = "", priority = "" } = req.query;

  let tasks = db.tasks.filter(t => t.userId === req.user.id);

  if (search) {
    const s = search.toLowerCase();
    tasks = tasks.filter(t => t.title.toLowerCase().includes(s));
  }

  if (status) tasks = tasks.filter(t => t.status === status);
  if (priority) tasks = tasks.filter(t => t.priority === priority);

  tasks.sort((a, b) => new Date(a.dueDate || "2099-12-31") - new Date(b.dueDate || "2099-12-31"));

  res.json({ success: true, count: tasks.length, tasks });
}

export function createTask(req, res) {
  const { title, priority, status, dueDate } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: "Task nomi kerak" });
  }

  const db = readDB();

  const task = {
    id: nanoid(),
    userId: req.user.id,
    title,
    priority: priority || "Medium",
    status: status || "todo",
    dueDate: dueDate || "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.tasks.push(task);
  writeDB(db);

  res.status(201).json({ success: true, task });
}

export function updateTask(req, res) {
  const db = readDB();
  const task = db.tasks.find(t => t.id === req.params.id && t.userId === req.user.id);

  if (!task) {
    return res.status(404).json({ success: false, message: "Task topilmadi" });
  }

  ["title", "priority", "status", "dueDate"].forEach(key => {
    if (req.body[key] !== undefined) task[key] = req.body[key];
  });

  task.updatedAt = new Date().toISOString();
  writeDB(db);

  res.json({ success: true, task });
}

export function deleteTask(req, res) {
  const db = readDB();
  const exists = db.tasks.some(t => t.id === req.params.id && t.userId === req.user.id);

  if (!exists) {
    return res.status(404).json({ success: false, message: "Task topilmadi" });
  }

  db.tasks = db.tasks.filter(t => !(t.id === req.params.id && t.userId === req.user.id));
  writeDB(db);

  res.json({ success: true, message: "Task o‘chirildi" });
}
