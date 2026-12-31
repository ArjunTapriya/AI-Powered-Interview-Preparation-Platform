import { test as base, expect } from "@playwright/test";

const user = {
  name: "Sam Taylor", email: "arjun@example.com", isLoggedIn: true, targetCompany: "Example",
  roleDepth: "Mid-level", prepWeeks: 4, diagnosticCompleted: true, streakCount: 3,
  radarScores: { correctness: 80, speed: 70, architecture: 75, communication: 85 },
  manualCompletedQuestions: [], subscriptionTier: "FREE",
};
const question = { id: "pair", title: "Find a pair", description: "Return two indices.", difficulty: "Easy", timeLimit: 20, codeTemplate: "function solve() {}", type: "DSA" };
const session = { id: "saved", company: question.title, type: "DSA", date: "2026-01-02", overallScore: 78, durationMin: 12, metrics: user.radarScores, feedbackNotes: ["Review duplicate values."], transcript: [] };

export const test = base.extend<{ signedIn: boolean }>({
  signedIn: [true, { option: true }],
  page: async ({ page, signedIn }, runTest) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:5173") return route.continue();
      if (url.origin !== "http://localhost:4000") return route.abort();
      const path = url.pathname.slice(4);
      const data = path === "/execution/run" ? { status:"ACCEPTED", stdout:"Sample output" }
        : path.startsWith("/execution/submit/") ? { status:"ACCEPTED", passedTests:2, totalTests:2 }
        : path.startsWith("/mentor/") ? { response:"Consider using a map." }
        : path === "/questions/generate-mcq" ? { questions: [{ question:"Which is FIFO?", options:["Queue","Stack"], correctAnswer:"Queue" }] }
        : path === "/ai-feedback/conversations" ? (route.request().method() === "POST" ? { id: "chat" } : [])
        : path.endsWith("/message") ? { reply: { id: "reply", role: "assistant", content: "Try a timed practice session." } } : path === "/questions/sets" ? { sets: { set1: [question], set2: [], set3: [] } }
        : path === "/interviews" ? { sessions: [session] }
        : path.endsWith("/report") || path === "/ai/practice-report" ? { session }
        : path.startsWith("/auth/") ? { user, token: { accessToken: "ui-test" } }
        : path.startsWith("/users/") ? { user }
        : path.startsWith("/ai/prep-guide") ? { steps: [], completedIndices: [] }
        : { activity: [], progress: [], questions: [], messages: [], plans: [], sessions: [] };
      await route.fulfill({ json: { success: true, data } });
    });
    if (signedIn) await page.addInitScript(profile => {
      if (!sessionStorage.getItem("seeded")) {
        localStorage.setItem("interview_prep_user", JSON.stringify(profile));
        localStorage.setItem("interview_prep_token", "ui-test");
        localStorage.setItem("interview_prep_streak", "3");
        sessionStorage.setItem("seeded", "1");
      }
    }, user);
    await runTest(page);
    expect(errors).toEqual([]);
  },
});
export { expect };
