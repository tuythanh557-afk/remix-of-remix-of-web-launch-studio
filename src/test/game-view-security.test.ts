import { describe, expect, it } from "vitest";
import type { Database } from "@/integrations/supabase/types";
import { buildView } from "@/lib/game/sessions.server";

type Row = Database["public"]["Tables"]["game_sessions"]["Row"];

const NOW = Date.parse("2026-12-22T16:00:00.000Z");

function privateRow(overrides: Partial<Row> = {}): Row {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    guest_token: "private_guest_token",
    guest_name: "Khách",
    role_id: 1,
    case_seed: "SEED_A",
    hidden_faction: "BLACK",
    step_index: 0,
    step_started_at: new Date(NOW).toISOString(),
    raw_score: 55,
    q1_correct: true,
    q4_chose_b: true,
    q5_correct: true,
    traps_opened: [],
    sub_orders: {
      __rules_version: ["2"],
      __coercion_2: ["A", "fatal"],
      "1.1": ["b", "a"],
    },
    status: "ACTIVE",
    is_win: false,
    decode_score: null,
    rank_tier: null,
    death_reason: null,
    duration_sec: null,
    created_at: new Date(NOW - 1000).toISOString(),
    finished_at: null,
    ip_hash: "private_ip_hash",
    is_flagged: false,
    ...overrides,
  };
}

describe("private session data stays out of the browser DTO", () => {
  it("returns only public game fields and keeps locked clue text sealed", () => {
    const view = buildView(privateRow(), NOW);

    expect(Object.keys(view).sort()).toEqual(
      [
        "sessionId",
        "guestName",
        "roleId",
        "clues",
        "trapsOpened",
        "trapNotes",
        "bigIndex",
        "question",
        "remainingMs",
        "startsInMs",
        "injured",
        "result",
      ].sort(),
    );
    expect(view.clues.find((clue) => clue.id === "C")?.text).toBeNull();

    const serialized = JSON.stringify(view);
    for (const privateValue of [
      "private_guest_token",
      "private_ip_hash",
      "SEED_A",
      "BLACK",
      "__coercion_2",
      "fatal",
    ]) {
      expect(serialized).not.toContain(privateValue);
    }
  });

  it("publishes the compulsory display index without publishing its private rescue draw", () => {
    const view = buildView(
      privateRow({
        step_index: 2,
        sub_orders: { __rules_version: ["1"], __coercion_2: ["A", "saved"] },
      }),
      NOW,
    );

    expect(view.question?.forcedOptionIndex).toBe(0);
    expect(view.question?.coercionConsequence).toBe("death");
    expect(JSON.stringify(view)).not.toContain("saved");
    expect(JSON.stringify(view)).not.toContain("__coercion_2");
  });

  it("sanitizes a stored raw death description before ending the game", () => {
    const view = buildView(
      privateRow({
        status: "LOSS",
        death_reason: "Ngộ độc khí trầm và trúng ám tiễn từ bóng tối.",
        finished_at: new Date(NOW).toISOString(),
      }),
      NOW,
    );

    expect(view.result?.deathReason).toContain("Trúng độc.");
    expect(JSON.stringify(view)).not.toContain("ám tiễn");
    expect(JSON.stringify(view)).not.toContain("private_guest_token");
  });
});
