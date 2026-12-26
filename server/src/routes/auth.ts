import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import type { Config } from "../config.js";
import { HttpError } from "../lib/errors.js";
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
} from "../middleware/auth.js";
import { User, toPublicUser } from "../models/User.js";

const Credentials = z.object({
  email: z.email().transform((e) => e.toLowerCase().trim()),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(200),
});

const BCRYPT_ROUNDS = 10;
const WRONG_LOGIN = "Email or password is wrong.";

export function authRouter(config: Config) {
  const router = Router();
  const production = config.NODE_ENV === "production";

  router.post("/register", async (req, res) => {
    const { email, password } = Credentials.parse(req.body);
    if (await User.exists({ email }))
      throw new HttpError("CONFLICT", "That email already has an account.");
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({ email, passwordHash });
    setAuthCookie(res, user.id, config.JWT_SECRET, production);
    res.status(201).json({ user: toPublicUser(user) });
  });

  router.post("/login", async (req, res) => {
    const { email, password } = Credentials.parse(req.body);
    const user = await User.findOne({ email });
    // Always compare (Sombrello had this line commented out, so any password worked).
    const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !ok) throw new HttpError("UNAUTHORIZED", WRONG_LOGIN);
    setAuthCookie(res, user.id, config.JWT_SECRET, production);
    res.json({ user: toPublicUser(user) });
  });

  router.post("/logout", (_req, res) => {
    clearAuthCookie(res, production);
    res.status(204).end();
  });

  router.get("/me", requireAuth(config.JWT_SECRET), async (req, res) => {
    const user = await User.findById(req.userId);
    if (!user) throw new HttpError("UNAUTHORIZED", "Please log in.");
    res.json({ user: toPublicUser(user) });
  });

  return router;
}
