import { nanoid } from "nanoid";
import { readDB, writeDB } from "../config/db.js";

export function getEvents(req, res) {
  const db = readDB();
  const { search = "", category = "" } = req.query;

  let events = db.events;

  if (search) {
    const s = search.toLowerCase();
    events = events.filter(e =>
      e.title.toLowerCase().includes(s) ||
      e.description.toLowerCase().includes(s) ||
      e.location.toLowerCase().includes(s)
    );
  }

  if (category) events = events.filter(e => e.category === category);

  events = events.map(e => ({
    ...e,
    freeSeats: Number(e.seats) - Number(e.booked)
  }));

  events.sort((a, b) => new Date(a.date + " " + a.time) - new Date(b.date + " " + b.time));

  res.json({ success: true, count: events.length, events });
}

export function createEvent(req, res) {
  const { title, description, category, date, time, location, seats } = req.body;

  if (!title || !description || !category || !date || !time || !location || !seats) {
    return res.status(400).json({ success: false, message: "Barcha event maydonlarini to‘ldiring" });
  }

  const db = readDB();

  const event = {
    id: nanoid(),
    userId: req.user.id,
    title,
    description,
    category,
    date,
    time,
    location,
    seats: Number(seats),
    booked: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.events.push(event);
  writeDB(db);

  res.status(201).json({ success: true, event });
}

export function bookEvent(req, res) {
  const db = readDB();
  const event = db.events.find(e => e.id === req.params.id);

  if (!event) {
    return res.status(404).json({ success: false, message: "Event topilmadi" });
  }

  if (Number(event.booked) >= Number(event.seats)) {
    return res.status(400).json({ success: false, message: "Joy qolmagan" });
  }

  event.booked += 1;
  event.updatedAt = new Date().toISOString();

  writeDB(db);

  res.json({ success: true, message: "Eventga yozildingiz", event });
}

export function deleteEvent(req, res) {
  const db = readDB();
  const exists = db.events.some(e => e.id === req.params.id);

  if (!exists) {
    return res.status(404).json({ success: false, message: "Event topilmadi" });
  }

  db.events = db.events.filter(e => e.id !== req.params.id);
  writeDB(db);

  res.json({ success: true, message: "Event o‘chirildi" });
}
