import { expect, it, vi } from "vitest";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { authenticate, signToken, OWNER_EMAIL } from "./auth";
import { env } from "../config/env";

vi.mock("../config/env", () => ({
  env: { JWT_SECRET: "test-only", JWT_ALGORITHM: "HS256", JWT_EXPIRES_IN: "15m" },
}));

const owner = { userId: "owner", email: OWNER_EMAIL };
function check(token: string) {
  const next = vi.fn();
  authenticate({ headers: { authorization: "Bearer " + token } } as Request, {} as Response, next);
  return next;
}

it("accepts a current owner session", () => {
  expect(check(signToken(owner))).toHaveBeenCalledWith();
});

it("refuses previous sessions and other signed accounts", () => {
  const previous = jwt.sign(owner, env.JWT_SECRET, { expiresIn: "15m" });
  const other = jwt.sign({ userId: "another", email: "another@example.test" }, env.JWT_SECRET,
    { audience: "interview-prep-private", expiresIn: "15m" });
  for (const token of [previous, other]) {
    expect(check(token)).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  }
});
