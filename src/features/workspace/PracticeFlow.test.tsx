import { expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "../../store/AppContext";
import { PracticeWorkspace } from "./components/PracticeWorkspace";
import { EvaluationReport } from "../evaluation/components/EvaluationReport";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("keeps failed practice editable, then opens the saved report instead of stale history", async () => {
  localStorage.setItem("interview_prep_token", "test-token");
  localStorage.setItem("interview_prep_eval_id", "previous");
  const session = {
    id: "saved-session", company: "Reverse a Linked List", type: "DSA",
    date: "2026-12-30", durationMin: 1, overallScore: 82,
    metrics: { correctness: 90, speed: 78, communication: 80, architecture: 80 },
    feedbackNotes: ["Check the empty list case."], transcript: [],
  };
  let attempts = 0;
  vi.stubGlobal("fetch", vi.fn(async (url: string, options: RequestInit) => {
    if (!url.endsWith("/ai/practice-report")) return Response.json({ success: true, data: { sets: {} } });
    attempts++;
    const payload = JSON.parse(String(options.body));
    expect(payload).toMatchObject({ durationMin: 1, type: "DSA", codeSnippet: "return head;" });
    expect(payload).not.toHaveProperty("overallScore");
    if (attempts === 1) return Response.json({ message: "Please retry." }, { status: 503 });
    return Response.json({ success: true, data: { session } });
  }));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/workspace"]}>
        <AppProvider>
          <Routes>
            <Route path="/workspace" element={<PracticeWorkspace />} />
            <Route path="/evaluation" element={<EvaluationReport />} />
          </Routes>
        </AppProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
  const editor = screen.getByDisplayValue(/function reverseList/);
  fireEvent.change(editor, { target: { value: "return head;" } });
  const finish = screen.getByRole("button", { name: /Finish & Evaluate/ });
  fireEvent.click(finish);
  expect(await screen.findByRole("alert")).toHaveTextContent("Please retry.");
  expect(editor).toHaveValue("return head;");
  expect(localStorage.getItem("interview_prep_eval_id")).toBe("previous");
  fireEvent.click(finish);
  expect(await screen.findByText("Check the empty list case.")).toBeInTheDocument();
  expect(localStorage.getItem("interview_prep_eval_id")).toBe(session.id);
  expect(JSON.parse(localStorage.getItem("interview_prep_history")!)).toEqual([session]);
});
