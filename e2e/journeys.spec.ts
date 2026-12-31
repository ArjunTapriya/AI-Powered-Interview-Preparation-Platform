import { test, expect } from "./fixtures";

test.describe("public access", () => {
  test.use({ signedIn: false });
  test("sample questions, hints, closed registration and sign-in", async ({ page }) => {
    await page.goto("/");
    for (const name of ["System design", "Behavioral", "Coding"]) {
      await page.getByRole("button", { name, exact: true }).click();
      await page.getByText("Show a hint").click();
      await page.getByText("Hide hint").click();
    }
    await page.getByText("Sign in to practice").click();
    await expect(page.getByText(/Registration is closed/)).toBeVisible();
    await page.goto("/auth?mode=signup");
    await expect(page.getByText("Welcome Back")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign Up" })).toHaveCount(0);
    await page.getByLabel("Email Address").fill("arjun@example.com");
    await page.getByText("Show password").click();
    await expect(page.locator("#password")).toHaveAttribute("type", "text");
    await page.locator("#password").fill("Test-only123");
    await page.getByRole("button", { name: "Sign In", exact: true }).click();
    await expect(page.getByText("Daily Prep Streak")).toBeVisible();
  });
  test("redirects signed-out visitors", async ({ page }) => {
    await page.goto("/workspace");
    await expect(page).toHaveURL(/\/auth$/);
  });
});

test("navigation, persona, appearance, saved settings and logout", async ({ page }, info) => {
  await page.goto("/dashboard");
  if (info.project.name === "mobile") await page.getByLabel("Open navigation").click();
  await page.getByRole("combobox", { name: "Interviewer persona" }).selectOption("Silent");
  await page.getByRole("link", { name: "Roadmap" }).click();
  await expect(page.getByText(/Preparation Guide/).first()).toBeVisible();
  await page.getByLabel("Toggle color mode").click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByLabel("Accent color").selectOption("amber");
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "amber");
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByText("Sign out").click();
  await expect(page).toHaveURL(/\/auth$/);
});

test("question series to whiteboard, editor and saved report", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByText("Series 1", { exact: true }).first().click();
  await page.getByRole("button", { name: "Solve", exact: true }).click();
  await page.getByText("System Canvas", { exact: true }).click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.getByText("Problem Specs", { exact: true }).click();
  await page.getByText("Custom Testcases").click();
  await page.getByText("Console Output").click();
  await page.getByText("Finish & Evaluate").click();
  await expect(page.getByText("Review duplicate values.").first()).toBeVisible();
  await page.reload();
  await expect(page.getByText("Review duplicate values.").first()).toBeVisible();
});

test("resource filters, search and saved items survive reload", async ({page}) => {
  await page.goto("/notes");
  for (const name of ["Articles","Practice","Videos","Courses","Cheatsheets","Books","Roadmaps","All"]) {
    const tab = page.getByRole("button", {name,exact:true});
    await tab.click();
    await expect(tab).toHaveAttribute("aria-pressed","true");
  }
  const search = page.getByLabel("Search resources");
  await search.fill("nonexistent-example-test");
  await expect(page.getByRole("status")).toContainText("No matching");
  await search.fill("System Design Primer");
  await page.getByRole("button", { name: "Save System Design Primer", exact:true }).first().click();
  await page.reload();
  await page.getByRole("button", {name:"Saved",exact:true}).click();
  await expect(page.getByRole("button", {name:"Save System Design Primer",exact:true})).toHaveAttribute("aria-pressed","true");
});

test("onboarding and mock practice setup", async ({page}) => {
  await page.goto("/onboarding");
  await page.getByText("Netflix", { exact:true }).click();
  await page.getByText("Next Step").click();
  await page.getByText(/Skip and practice later/).click();
  await page.getByText("Continue",{exact:true}).click();
  await page.getByText(/Enter Dashboard/).click();
  await page.getByText("Start mock interview").click();
  await page.getByText("Real Voice Agent").click();
  await page.getByText("MCQ Mode").click();
  await page.getByText("10 Minutes").click();
  await page.getByPlaceholder(/Paste the text/).fill("Example candidate experience");
});

test("resume upload rejects unsupported input", async ({page}) => {
  await page.goto("/resume");
  await page.getByPlaceholder(/Frontend Engineer/).fill("Frontend Engineer");
  await page.locator('input[type="file"]').setInputFiles({ name:"example.txt", mimeType:"text/plain", buffer: Buffer.from("test") });
  await expect(page.getByText("Only PDF files are supported.")).toBeVisible();
});

test("chat sends a prompt and displays the reply", async ({page}) => {
  await page.goto("/ai-feedback");
  await page.getByPlaceholder("Ask anything...").fill("How do I practice?");
  await page.getByPlaceholder("Ask anything...").press("Enter");
  await expect(page.getByText("Try a timed practice session.")).toBeVisible();
});

test("whiteboard strokes survive tab switches and can be cleared", async ({ page }) => {
  await page.goto("/workspace");
  await page.getByText("System Canvas", { exact:true }).click();
  const canvas = page.getByLabel("System design whiteboard");
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  const hasInk = () => canvas.evaluate(el => {
    const board = el as HTMLCanvasElement;
    return board.getContext("2d")!.getImageData(0, 0, board.width, board.height).data.some(value => value !== 0);
  });
  await page.mouse.move(box.x + 30, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 120, { steps: 4 });
  await page.mouse.up();
  expect(await hasInk()).toBe(true);
  await page.getByText("Problem Specs", { exact:true }).click();
  await page.getByText("System Canvas", { exact:true }).click();
  expect(await hasInk()).toBe(true);
  await page.getByTitle("Clear whiteboard").click();
  expect(await hasInk()).toBe(false);
});

test("editor drafts, custom input, execution, submission and hints", async ({page}) => {
  await page.goto("/workspace");
  await page.getByText("Topics", {exact:true}).click();
  await expect(page.getByText("Topics: DSA")).toBeVisible();
  await page.getByText("Companion", {exact:true}).click();
  await expect(page.getByText(/Your interviewer is/)).toBeVisible();
  const editor = page.getByLabel("Code editor");
  await editor.fill("return 42;");
  const language = page.getByLabel("Programming language");
  await language.selectOption("python");
  await language.selectOption("javascript");
  await expect(editor).toHaveValue("return 42;");
  await page.getByText("Custom Testcases").click();
  await page.getByPlaceholder(/Provide standard input/).fill("42");
  await page.getByText("Run Code", {exact:true}).click();
  await expect(page.getByText("Sample output")).toBeVisible();
  await page.getByText("Submit Code", {exact:true}).click();
  await expect(page.getByText(/Passed Tests: 2/)).toBeVisible();
  await page.getByRole("button", {name:/Hint/}).click();
  await expect(page.getByText("Consider using a map.")).toBeVisible();
});

test("mock interview validates resume and accepts an answer", async ({page}) => {
  await page.goto("/interview-practice");
  const start = page.getByText(/Start Practice Room/i);
  await start.click();
  await expect(page.getByRole("alert")).toContainText(/Upload a PDF/);
  await page.getByPlaceholder(/Paste the text/).fill("Example experience in software engineering");
  await start.click();
  await expect(page.getByText("Which is FIFO?")).toBeVisible();
  const choice = page.getByRole("button", {name:/Queue/});
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed","true");
});

test("unavailable payment provider cannot create a live order", async ({page}) => {
  await page.goto("/pricing");
  await page.getByText("Upgrade to Pro", {exact:true}).click();
  await expect(page.getByText(/Checkout is unavailable/)).toBeVisible();
});

test("diagnostic keeps failed code editable and only completes after passing", async ({page}) => {
  let count = 0;
  await page.route("**/execution/run", async route => {
    const body = route.request().postDataJSON();
    expect(body.language).toBe("javascript");
    expect(body.sourceCode).toContain("PREP_RESULT:");
    await route.fulfill({json:{success:true,data:{stdout: "PREP_RESULT:" + (++count === 1 ? 1 : 3)}}});
  });
  await page.goto("/onboarding");
  await page.getByText("Next Step").click();
  await page.getByText("Continue", {exact:true}).click();
  await page.getByText("Analyze Code", {exact:true}).click();
  await expect(page.getByText("1 of 3 test cases passed.")).toBeVisible();
  await expect(page.locator("textarea")).toBeEditable();
  await page.getByText("Analyze Code", {exact:true}).click();
  await expect(page.getByText(/3 of 3 test cases passed/)).toBeVisible();
  await expect(page.getByText("Enter Dashboard")).toBeVisible();
});

test("an expired private session cannot display a saved dashboard", async ({ page }) => {
  await page.route("**/api/users/me", route => route.fulfill({ status: 401, json: { success: false } }));
  await page.route("**/api/auth/refresh", route => route.fulfill({ status: 401, json: { success: false } }));
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/auth$/);
  await expect(page.getByText("Daily Prep Streak")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("interview_prep_token"))).toBeNull();
});
