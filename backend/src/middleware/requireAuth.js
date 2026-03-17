import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export async function requireAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Missing auth token" });

    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ message: "Server misconfigured: JWT_SECRET missing" });

    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.sub).lean();
    if (!user) return res.status(401).json({ message: "Invalid token" });

    req.user = { id: String(user._id), email: user.email, name: user.name };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

