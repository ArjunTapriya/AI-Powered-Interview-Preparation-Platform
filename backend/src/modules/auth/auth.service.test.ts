import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcrypt";
import { authRepository } from "./auth.repository";
import { authService } from "./auth.service";
import { authRefreshRepository } from "./auth.refresh.repository";

vi.mock("./auth.repository", () => ({ authRepository: { findByEmail: vi.fn() } }));

vi.mock("./auth.refresh.repository", () => ({
  authRefreshRepository: {
    findValidToken: vi.fn(),
    revokeToken: vi.fn(),
    consumeToken: vi.fn().mockResolvedValue(true),
    revokeAllForUser: vi.fn(),
    createToken: vi.fn(),
  },
}));

// Mock process.env
vi.mock("../../config/env", () => ({
  env: {
    JWT_SECRET: "test-secret",
    JWT_EXPIRES_IN: "15m",
    JWT_ALGORITHM: "HS256",
    REFRESH_TOKEN_EXPIRES_IN: "7d",
  },
}));

describe("AuthService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects other accounts without creating a session", async () => {
    await expect(authService.login({ email: "other@example.test", password: "test-only" }))
      .rejects.toThrow("Invalid credentials");
    expect(authRepository.findByEmail).not.toHaveBeenCalled();
    expect(authRefreshRepository.createToken).not.toHaveBeenCalled();
  });

  it("requires the owner's password before issuing tokens", async () => {
    const email = "arjun@example.com";
    const password = "synthetic-test-only";
    vi.mocked(authRepository.findByEmail).mockResolvedValue({
      email, id: "owner", password: await bcrypt.hash(password, 4),
      createdAt: new Date(), updatedAt: new Date(),
    } as NonNullable<Awaited<ReturnType<typeof authRepository.findByEmail>>>);
    await expect(authService.login({ email, password: "not-the-password" })).rejects.toThrow("Invalid credentials");
    expect(authRefreshRepository.createToken).not.toHaveBeenCalled();
    await expect(authService.login({ email, password })).resolves.toMatchObject({ user: { email } });
  });

  it("rejects refresh for a different account", async () => {
    vi.mocked(authRefreshRepository.findValidToken).mockResolvedValueOnce({
      userId: "other", user: { id: "other", email: "other@example.test" },
    } as NonNullable<Awaited<ReturnType<typeof authRefreshRepository.findValidToken>>>);
    await expect(authService.refreshTokens("test")).rejects.toThrow("Invalid or expired");
    expect(authRefreshRepository.createToken).not.toHaveBeenCalled();
  });

  describe("refreshTokens", () => {
    it("should throw UnauthorizedError if token validation fails", async () => {
      vi.mocked(authRefreshRepository.findValidToken).mockResolvedValueOnce(null);

      await expect(authService.refreshTokens("invalid-token")).rejects.toThrow("Invalid or expired refresh token");
      expect(authRefreshRepository.findValidToken).toHaveBeenCalledWith("invalid-token");
    });

    it("should issue new access and refresh tokens", async () => {
      const mockUser = {
        id: "user-1",
        email: "arjun@example.com",
        name: "Test User",
        role: "USER",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(authRefreshRepository.findValidToken).mockResolvedValueOnce({
        id: "rt-1",
        userId: "user-1",
        user: mockUser,
        expiresAt: new Date(Date.now() + 100000),
      } as any);
      vi.mocked(authRefreshRepository.revokeToken).mockResolvedValueOnce(undefined as any);
      vi.mocked(authRefreshRepository.createToken).mockResolvedValueOnce("new-refresh-token" as any);

      const result = await authService.refreshTokens("valid-token");

      expect(result).toHaveProperty("token");
      expect(result).toHaveProperty("refreshToken");
      expect(result.refreshToken).toBe("new-refresh-token");
      expect(authRefreshRepository.consumeToken).toHaveBeenCalledWith("valid-token");
      expect(authRefreshRepository.createToken).toHaveBeenCalledWith(
        mockUser.id,
        expect.any(Date)
      );
    });
  });

  describe("logout", () => {
    it("should revoke the specific token", async () => {
      vi.mocked(authRefreshRepository.revokeToken).mockResolvedValueOnce(undefined as any);

      await authService.logout("valid-token");

      expect(authRefreshRepository.revokeToken).toHaveBeenCalledWith("valid-token");
    });
  });

  describe("logoutAll", () => {
    it("should revoke all tokens for a user", async () => {
      vi.mocked(authRefreshRepository.revokeAllForUser).mockResolvedValueOnce(undefined as any);

      await authService.logoutAll("user-1");

      expect(authRefreshRepository.revokeAllForUser).toHaveBeenCalledWith("user-1");
    });
  });
});
