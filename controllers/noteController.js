import { nanoid } from "nanoid";
import { readDB, writeDB } from "../config/db.js";

export function getNotes(req, res) {
  const db = readDB();
  const { search = "", category = "", tag = "", archived = "false" } = req.query;

  let notes = db.notes.filter(n => n.userId === req.user.id);

  notes = notes.filter(n => String(n.archived) === archived);

  if (search) {
    const s = search.toLowerCase();
    notes = notes.filter(n =>
      n.title.toLowerCase().includes(s) ||
      n.content.toLowerCase().includes(s)
    );
  }

  if (category) notes = notes.filter(n => n.category === category);
  if (tag) notes = notes.filter(n => n.tag === tag);

  notes.sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.updatedAt) - new Date(a.updatedAt));

  res.json({ success: true, count: notes.length, notes });
}

export function createNote(req, res) {
  const { title, content, category, tag } = req.body;

  if (!title || !content) {
    return res.status(400).json({ success: false, message: "Title va content kerak" });
  }

  const db = readDB();

  const note = {
    id: nanoid(),
    userId: req.user.id,
    title,
    content,
    category: category || "General",
    tag: tag || "none",
    pinned: false,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.notes.push(note);
  writeDB(db);

  res.status(201).json({ success: true, note });
}

export function updateNote(req, res) {
  const db = readDB();
  const note = db.notes.find(n => n.id === req.params.id && n.userId === req.user.id);

  if (!note) {
    return res.status(404).json({ success: false, message: "Note topilmadi" });
  }

  ["title", "content", "category", "tag", "pinned", "archived"].forEach(key => {
    if (req.body[key] !== undefined) note[key] = req.body[key];
  });

  note.updatedAt = new Date().toISOString();
  writeDB(db);

  res.json({ success: true, note });
}

export function deleteNote(req, res) {
  const db = readDB();
  const exists = db.notes.some(n => n.id === req.params.id && n.userId === req.user.id);

  if (!exists) {
    return res.status(404).json({ success: false, message: "Note topilmadi" });
  }

  db.notes = db.notes.filter(n => !(n.id === req.params.id && n.userId === req.user.id));
  writeDB(db);

  res.json({ success: true, message: "Note o‘chirildi" });
}
