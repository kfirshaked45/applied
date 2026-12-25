import type { CookieOptions, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import { HttpError } from "../lib/errors.js";

export const COOKIE_NAME = "token";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

function cookieOptions(production: boolean): CookieOptions {
  return {
    httpOnly: true, // JS in the browser can't read it, so an XSS bug can't steal it
    sameSite: "lax", // not sent on cross-site POSTs, which blocks basic CSRF
    secure: production, // HTTPS only in production
    maxAge: SEVEN_DAYS_MS,
    path: "/",
  };
}

export function setAuthCookie(
  res: Response,
  userId: string,
  secret: string,
  production: boolean,
) {
  const token = jwt.sign({ sub: userId }, secret, { expiresIn: "7d" });
  res.cookie(COOKIE_NAME, token, cookieOptions(production));
}

export function clearAuthCookie(res: Response, production: boolean) {
  const { maxAge: _maxAge, ...opts } = cookieOptions(production);
  res.clearCookie(COOKIE_NAME, opts);
}

/** Rejects the request with 401 unless it carries a valid token. Sets req.userId. */
export function requireAuth(secret: string): RequestHandler {
  return (req, _res, next) => {
    const token: unknown = req.cookies?.[COOKIE_NAME];
    if (typeof token !== "string")
      throw new HttpError("UNAUTHORIZED", "Please log in.");
    try {
      const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
      if (typeof payload === "string" || typeof payload.sub !== "string")
        throw new Error("bad payload");
      req.userId = payload.sub;
    } catch {
      throw new HttpError(
        "UNAUTHORIZED",
        "Your session expired. Please log in again.",
      );
    }
    next();
  };
}
