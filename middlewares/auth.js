import jwt from "jsonwebtoken";
import { readDB } from "../config/db.js";

const SECRET = process.env.JWT_SECRET || "talaba_hub_secret_key";

export function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    SECRET,
    { expiresIn: "7d" }
  );
}

export function auth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, message: "Avval login qiling" });
    }

    const decoded = jwt.verify(token, SECRET);
    const db = readDB();
    const user = db.users.find(u => u.id === decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: "User topilmadi" });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    next();
  } catch {
    res.status(401).json({ success: false, message: "Token xato yoki eskirgan" });
  }
}
