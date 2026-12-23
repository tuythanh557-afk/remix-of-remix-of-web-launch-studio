import { beforeEach, describe, expect, it, vi } from "vitest";
import { answerQuestion } from "@/lib/game.functions";
import { submitAnswer } from "@/lib/game/sessions.server";

// Exercise the actual RPC input validator without writing live player sessions.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: (validate: (input: unknown) => unknown) => ({
      handler: (handle: (input: { data: unknown }) => unknown) =>
        async ({ data }: { data: unknown }) => handle({ data: validate(data) }),
    }),
  }),
}));
vi.mock("@/lib/game/sessions.server", () => ({
  getLeaderboard: vi.fn(),
  getSessionView: vi.fn(),
  openTrap: vi.fn(),
  startSession: vi.fn(),
  submitAnswer: vi.fn(),
}));

const sessionRef = {
  sessionId: "00000000-0000-4000-8000-000000000001",
  guestToken: "test_answer_validation",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(submitAnswer).mockResolvedValue(null);
});

describe("answer RPC accepts all five displayed options", () => {
  it.each(["1", "3"])("passes option E for question %s to the session handler", async (questionId) => {
    const data = { ...sessionRef, questionId, optionIndex: 4 };
    await answerQuestion({ data });
    expect(submitAnswer).toHaveBeenCalledExactlyOnceWith(data);
  });

  it.each([0, 1, 2, 3, null])("preserves existing option %s and timeout submissions", async (optionIndex) => {
    const data = { ...sessionRef, questionId: "1", optionIndex };
    await answerQuestion({ data });
    expect(submitAnswer).toHaveBeenCalledExactlyOnceWith(data);
  });

  it.each([-1, 5, 1.5])("rejects invalid display index %s before handling the session", async (optionIndex) => {
    await expect(answerQuestion({ data: { ...sessionRef, questionId: "1", optionIndex } })).rejects.toThrow();
    expect(submitAnswer).not.toHaveBeenCalled();
  });
});