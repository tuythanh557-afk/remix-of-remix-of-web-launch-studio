import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/index";
import { getGameState, startGame } from "@/lib/game.functions";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/site.functions", () => ({ getSiteOrigin: vi.fn() }));
vi.mock("@/lib/game.functions", () => ({
  getGameState: vi.fn(), startGame: vi.fn(), answerQuestion: vi.fn(),
  inspectTrap: vi.fn(), fetchLeaderboard: vi.fn(),
}));

const sessionId = "00000000-0000-4000-8000-000000000001";
const guestToken = "test_guest_resume";

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  localStorage.clear();
  localStorage.setItem("vongnguyet_guest_token", guestToken);
  localStorage.setItem("vongnguyet_session_id", sessionId);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function openPage() {
  const Page = Route.options.component!;
  return render(<QueryClientProvider client={new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })}><Page /></QueryClientProvider>);
}

describe("saved session connection recovery", () => {
  it("keeps the saved session and offers retry instead of starting a new game on network failure", async () => {
    vi.mocked(getGameState).mockRejectedValue(new Error("Network unavailable"));
    openPage();
    await screen.findByRole("button", { name: "Thử lại lượt đang chơi" });
    expect(localStorage.getItem("vongnguyet_session_id")).toBe(sessionId);
    expect(screen.queryByRole("button", { name: "Khởi Ấn Điều Tra" })).toBeNull();
    expect(startGame).not.toHaveBeenCalled();
  });

  it("retries with the same guest and session, clearing the session only after the server confirms it is absent", async () => {
    vi.mocked(getGameState).mockRejectedValueOnce(new Error("Network unavailable")).mockResolvedValueOnce(null);
    openPage();
    fireEvent.click(await screen.findByRole("button", { name: "Thử lại lượt đang chơi" }));
    await waitFor(() => expect(getGameState).toHaveBeenCalledTimes(2));
    expect(getGameState).toHaveBeenLastCalledWith({ data: { sessionId, guestToken } });
    await screen.findByRole("button", { name: "Khởi Ấn Điều Tra" });
    expect(localStorage.getItem("vongnguyet_session_id")).toBeNull();
    expect(startGame).not.toHaveBeenCalled();
  });
});