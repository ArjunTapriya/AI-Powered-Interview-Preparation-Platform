import { test, expect } from "./fixtures";

const routes = {
  "": "Think out loud", auth: "Welcome Back", onboarding: "Next Step",
  dashboard: "Daily Prep Streak", roadmap: "Preparation Guide",
  "interview-practice": "Practice Settings", "ai-feedback": "New Chat",
  notes: "Explore Resources", resume: "Upload PDF Resume", evaluation: "Find a pair",
  "series/1": "Find a pair", workspace: "Finish & Evaluate", pricing: "Upgrade to Pro",
};

for (const [route, text] of Object.entries(routes)) {
  test(`renders /${route} without horizontal overflow`, async ({ page }) => {
    await page.goto("/" + route);
    const main = page.getByRole("main");
    await expect(main).toContainText(new RegExp(text, "i"));
    await page.evaluate(() => document.fonts.ready);
    expect(await main.evaluate(el => [el, el.parentElement!, document.documentElement]
      .every(node => node.scrollWidth <= node.clientWidth + 1))).toBe(true);
  });
}
