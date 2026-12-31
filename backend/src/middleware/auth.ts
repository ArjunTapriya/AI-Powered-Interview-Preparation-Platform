import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UnauthorizedError } from "../utils/AppError";

export const OWNER_EMAIL = "arjun@example.com";
const audience = "interview-prep-private";

export interface JwtPayload {
  userId: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

const verified = new WeakSet<Request>();

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  if (verified.has(req)) return next();
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedError("Access token is required");
    }

    const token = authHeader.slice(7);

    const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: [env.JWT_ALGORITHM], audience });

    if (typeof decoded === "string" || typeof decoded.userId !== "string" || !decoded.userId || decoded.email !== OWNER_EMAIL || typeof decoded.exp !== "number") {
      throw new UnauthorizedError("Invalid access token payload");
    }

    verified.add(req);
    req.user = { userId: decoded.userId, email: OWNER_EMAIL };
    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      next(error);
      return;
    }
    next(new UnauthorizedError("Invalid or expired access token"));
  }
}

export function signToken(payload: JwtPayload): string {
  if (payload.email !== OWNER_EMAIL) throw new UnauthorizedError("Invalid credentials");
  return jwt.sign(payload, env.JWT_SECRET, { audience, expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"], algorithm: env.JWT_ALGORITHM });
}
