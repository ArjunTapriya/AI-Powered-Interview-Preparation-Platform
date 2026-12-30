import { beforeEach, expect, it, vi } from "vitest";
import { practiceSchema, savePracticeReport } from "./practiceReport";
import { createInterviewSchema } from "../interviews/interviews.validation";

const { evaluate, createSession } = vi.hoisted(() => ({ evaluate: vi.fn(), createSession: vi.fn() }));
vi.mock("./ai.providers/gemini.provider", () => ({ GeminiProvider: class { evaluate = evaluate; } }));
vi.mock("../interviews/interviews.service", () => ({ interviewsService: { createSession } }));

const input = practiceSchema.parse({
  company: "Find a pair", type: "DSA", durationMin: 1, language: "javascript",
  description: "Return two indices", codeSnippet: "return []", optimalCode: "reference",
  transcript: [{ speaker: "Candidate", text: "Use a map", timestamp: "0:12" }],
  tests: { passed: 1, total: 4 },
});

beforeEach(() => vi.clearAllMocks());

it("persists the real transcript, respects zero and uses the matching test ratio", async () => {
  evaluate.mockResolvedValue(JSON.stringify({
    correctness: 99, speed: 0, architecture: 60, communication: 75, feedbackNotes: ["Handle duplicates."],
  }));
  createSession.mockResolvedValue({ id: "saved" });
  expect(await savePracticeReport("owner", input)).toEqual({ id: "saved" });
  const [owner, payload] = createSession.mock.calls[0];
  expect(owner).toBe("owner");
  expect(createInterviewSchema.parse(payload)).toMatchObject({
    metrics: { correctness: 25, speed: 0 }, overallScore: 40, transcript: input.transcript,
  });
  expect(JSON.parse(evaluate.mock.calls[0][1])).not.toHaveProperty("optimalCode");
});

it("rejects invalid assessments without saving fabricated scores", async () => {
  evaluate.mockResolvedValue('{"correctness":101}');
  await expect(savePracticeReport("owner", input)).rejects.toMatchObject({ statusCode: 503 });
  expect(createSession).not.toHaveBeenCalled();
});

it("rejects impossible test counts and client-supplied scores", () => {
  expect(practiceSchema.safeParse({ ...input, tests: { passed: 2, total: 1 } }).success).toBe(false);
  expect(practiceSchema.safeParse({ ...input, overallScore: 100 }).success).toBe(false);
});
