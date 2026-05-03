import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { readDB, writeDB } from "../config/db.js";
import { createToken } from "../middlewares/auth.js";

export function register(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Ism, email va parol kerak"
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Parol kamida 6 ta belgi bo‘lsin"
    });
  }

  const db = readDB();

  const exists = db.users.find(
    u => u.email.toLowerCase() === email.toLowerCase()
  );

  if (exists) {
    return res.status(409).json({
      success: false,
      message: "Bu email oldin ro‘yxatdan o‘tgan"
    });
  }

  const user = {
    id: nanoid(),
    name,
    email: email.toLowerCase(),
    password: bcrypt.hashSync(password, 10),
    role: "user",
    createdAt: new Date().toISOString()
  };

  db.users.push(user);
  writeDB(db);

  const token = createToken(user);

  res.status(201).json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
}

export function login(req, res) {
  const { email, password } = req.body;

  const db = readDB();

  const user = db.users.find(
    u => u.email.toLowerCase() === String(email || "").toLowerCase()
  );

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Email yoki parol xato"
    });
  }

  const ok = bcrypt.compareSync(password || "", user.password);

  if (!ok) {
    return res.status(401).json({
      success: false,
      message: "Email yoki parol xato"
    });
  }

  const token = createToken(user);

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || "user"
    }
  });
}

export function me(req, res) {
  res.json({
    success: true,
    user: req.user
  });
}