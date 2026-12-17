import { describe, expect, it } from "vitest";
import {
  applyAnswer,
  applyTrap,
  drawCoercion,
  cooldownRemainingSec,
  isSuspiciouslyFast,
  finalize,
  newCoreState,
  resolveClues,
  publicLossReason,
  buildQuestions,
  type CoreState,
  type StepOutcome,
} from "@/lib/game/rules.server";

function play(roleId: number, keys: (string | null)[]): StepOutcome {
  let state: CoreState = newCoreState(roleId);
  let last: StepOutcome | undefined;
  for (const key of keys) {
    last = applyAnswer(state, key);
    if (last.finished) return last;
    state = last.state;
  }
  if (!last) throw new Error("no answers");
  return last;
}

// Best line for a White-faction investigator in the main branch.
const PERFECT_A = ["B", "b", "B", "c", "B", "b", "B", "c", "C", "c"];

describe("game rules", () => {
  it("a flawless run wins with 100 points and rank S", () => {
    const out = play(3, PERFECT_A);
    expect(out.finished).toBe(true);
    expect(out.dead).toBe(false);
    expect(out.state.rawScore).toBe(110);
    expect(finalize(out.state, out.dead)).toEqual({ win: true, score: 100, rank: "S" });
  });

  it("the Guard card flips the culprit to the Physician", () => {
    const guardPicksHimself = play(2, PERFECT_A);
    expect(finalize(guardPicksHimself.state, false).win).toBe(false);
    const guardPicksPhysician = play(2, [...PERFECT_A.slice(0, 8), "A", "c"]);
    expect(finalize(guardPicksPhysician.state, false)).toEqual({ win: true, score: 100, rank: "S" });
  });

  it("question 2A kills the Black faction before any points, but spares the framed Guard", () => {
    const consort = play(1, ["B", "b", "A"]);
    expect(consort.dead).toBe(true);
    expect(consort.state.rawScore).toBe(20);
    const guard = play(2, ["B", "b", "A"]);
    expect(guard.dead).toBe(false);
    expect(guard.state.rawScore).toBe(30);
  });

  it("question 4A kills the White faction and only costs others the better answer", () => {
    expect(play(3, [...PERFECT_A.slice(0, 6), "A"]).dead).toBe(true);
    const neutral = play(6, [...PERFECT_A.slice(0, 6), "A"]);
    expect(neutral.dead).toBe(false);
    expect(neutral.state.rawScore).toBe(65 + 5);
  });

  it("a small-question trap kills its own faction and wounds the others for 10 points", () => {
    expect(play(5, ["B", "b", "B", "b"]).dead).toBe(true);
    const white = play(3, ["B", "b", "B", "b"]);
    expect(white.dead).toBe(false);
    expect(white.injured).toBe(true);
    expect(white.state.rawScore).toBe(35 - 10);
  });

  it("running out of time scores nothing on a big question and is fatal on a small one", () => {
    const big = play(3, [null]);
    expect(big.dead).toBe(false);
    expect(big.state.rawScore).toBe(0);
    expect(play(3, ["B", null]).dead).toBe(true);
  });

  it("claiming two culprits after a wrong question 1 costs 15 points", () => {
    const out = play(3, ["A", "b", "B", "c", "B", "b", "B"]);
    expect(out.state.rawScore).toBe(5 + 15 + 5 + 20 + 5 + 15 - 15);
  });

  it("the final retreat trap distinguishes Black and Neutral deaths", () => {
    const black = play(1, [...PERFECT_A.slice(0, 9), "b"]);
    const neutral = play(6, [...PERFECT_A.slice(0, 9), "b"]);
    expect(black.dead).toBe(true);
    expect(neutral.dead).toBe(true);
    expect(black.deathReason).toBeTruthy();
    expect(neutral.deathReason).toBeTruthy();
    expect(black.deathReason).not.toBe(neutral.deathReason);
  });

  it("a wrong final culprit loses even with a high score", () => {
    const out = play(3, [...PERFECT_A.slice(0, 8), "B", "c"]);
    expect(out.state.rawScore).toBe(90);
    expect(finalize(out.state, false)).toEqual({ win: false, score: 90, rank: null });
  });

  it("ranks: 75-89 is A, 60-74 is B, below 60 loses", () => {
    const base = { ...play(3, PERFECT_A).state };
    expect(finalize({ ...base, rawScore: 89 }, false).rank).toBe("A");
    expect(finalize({ ...base, rawScore: 74 }, false).rank).toBe("B");
    expect(finalize({ ...base, rawScore: 59 }, false).win).toBe(false);
  });

  it("one sealed item costs 15 points, the second one kills", () => {
    const first = applyTrap(newCoreState(3), 1);
    expect(first.dead).toBe(false);
    expect(first.state.rawScore).toBe(-15);
    expect(applyTrap(first.state, 1).state.rawScore).toBe(-15);
    expect(applyTrap(first.state, 2).dead).toBe(true);
  });

  it("clues unlock with progress and locked clues carry no text", () => {
    const start = resolveClues(newCoreState(1));
    expect(start.filter((c) => c.unlocked).map((c) => c.id)).toEqual(["A", "B"]);
    expect(start.find((c) => c.id === "F")?.text).toBeNull();
    expect(start.find((c) => c.id === "A")?.isMine).toBe(true);
    const afterQ3 = resolveClues({ ...newCoreState(1), stepIndex: 5 });
    expect(afterQ3.every((c) => c.unlocked)).toBe(true);
  });

  it("a new session is allowed only 30 seconds after the previous one", () => {
    expect(cooldownRemainingSec(null, 1_000_000)).toBe(0);
    expect(cooldownRemainingSec(1_000_000, 1_000_000)).toBe(30);
    expect(cooldownRemainingSec(1_000_000, 1_012_500)).toBe(18);
    expect(cooldownRemainingSec(1_000_000, 1_030_000)).toBe(0);
  });

  it("runs answered faster than a person can read are flagged", () => {
    expect(isSuspiciouslyFast(8_000, 10)).toBe(true);
    expect(isSuspiciouslyFast(20_000, 10)).toBe(false);
    expect(isSuspiciouslyFast(2_000, 2)).toBe(false);
  });

  it("draws a mandate for both locked questions and no others", () => {
    expect(drawCoercion("SEED_A", () => 0)).toEqual({
      "2": { key: "A", rescue: true }, "4": { key: "A", rescue: true },
    });
    expect(drawCoercion("SEED_B", (size) => size - 1)).toEqual({
      "2": { key: "B", rescue: false }, "4": { key: "B", rescue: false },
    });
  });

  it.each([1, 2, 3, 4, 5, 6])("ignores a non-mandated answer for role %s", (roleId) => {
    for (const stepIndex of [2, 6]) {
      const state = { ...newCoreState(roleId), stepIndex,
        coercion: { "2": { key: "B", rescue: false }, "4": { key: "B", rescue: false } } };
      const out = applyAnswer(state, "A");
      expect(out.state).toBe(state);
      expect(out.finished).toBe(false);
      expect(out.dead).toBe(false);
    }
  });

  it("rescues exactly 15 of the 100 equally likely draws from a lethal mandate", () => {
    let rescued = 0;
    for (let roll = 0; roll < 100; roll++) {
      const coercion = drawCoercion("SEED_A", (size) => size === 100 ? roll : 0);
      const state = { ...newCoreState(1), stepIndex: 2, coercion };
      const first = applyAnswer(state, "A");
      expect(applyAnswer(state, "A")).toEqual(first);
      if (!first.dead) {
        rescued++;
        expect(first.state.rawScore).toBe(10);
        expect(first.state.stepIndex).toBe(3);
      }
    }
    expect(rescued).toBe(15);
  });

  it("executes the mandate on timeout, with the same stored rescue outcome", () => {
    const state = { ...newCoreState(3), stepIndex: 6,
      coercion: { "4": { key: "A", rescue: false } } };
    expect(applyAnswer(state, null).dead).toBe(true);
    expect(applyAnswer(state, null)).toEqual(applyAnswer(state, "A"));
    const saved = applyAnswer({ ...state, coercion: { "4": { key: "A", rescue: true } } }, null);
    expect(saved.dead).toBe(false);
    expect(saved.state.stepIndex).toBe(7);
  });

  it("a rescued player can win but still needs the right culprit and enough points", () => {
    let state: CoreState = { ...newCoreState(3), coercion: {
      "2": { key: "B", rescue: false }, "4": { key: "A", rescue: true },
    } };
    for (const key of [...PERFECT_A.slice(0, 6), "A", "c", "C", "c"]) {
      const out = applyAnswer(state, key);
      expect(out.dead).toBe(false);
      state = { ...state, ...out.state };
    }
    expect(finalize(state, false)).toEqual({ win: true, score: 100, rank: "S" });
    expect(finalize({ ...state, q5Correct: false }, false).win).toBe(false);
    expect(finalize({ ...state, rawScore: 59 }, false).win).toBe(false);
  });

  it("reports assassination without revealing factions, the killer or the failed answer", () => {
    const out = play(3, ["B", "b", "B", "c", "B", "a"]);
    expect(publicLossReason(false, out.state.rawScore, out.deathReason)).toBe("Bị sát hại. Bạn đi tìm hung thủ, chẳng may lại thành nạn nhân tiếp theo.");
  });

  it("reports poison without exposing which items were poisoned", () => {
    const first = applyTrap(newCoreState(3), 1);
    const second = applyTrap(first.state, 2);
    expect(publicLossReason(false, 0, second.deathReason)).toBe("Trúng độc. Bạn còn định phá án, chất độc đã cho bạn nghỉ sớm.");
  });

  it("reports survival timeout without revealing a safe choice", () => {
    const out = play(3, ["B", null]);
    expect(publicLossReason(false, 15, out.deathReason)).toBe("Không kịp thoát khỏi nguy hiểm. Bạn cân nhắc rất kỹ, tiếc là nguy hiểm không kiên nhẫn đến thế.");
  });

  it("reports execution without exposing the private evidence", () => {
    const out = play(1, ["B", "b", "A"]);
    expect(publicLossReason(false, 20, out.deathReason)).toBe("Bị xử tử. Bạn chưa kịp chốt vụ án, triều đình đã chốt án của bạn.");
  });

  it("distinguishes insufficient points from an unsolved case, but never identifies an answer", () => {
    expect(publicLossReason(false, 59, null)).toBe("Chưa đủ điểm giải mã.");
    expect(publicLossReason(false, 60, null)).toBe("Chưa phá được án.");
    expect(publicLossReason(true, 100, null)).toBeNull();
  });

  it("redacts every legacy death description and unknown stored text", () => {
    const allowed = ["Trúng độc. Bạn còn định phá án, chất độc đã cho bạn nghỉ sớm.", "Bị xử tử. Bạn chưa kịp chốt vụ án, triều đình đã chốt án của bạn.", "Bị sát hại. Bạn đi tìm hung thủ, chẳng may lại thành nạn nhân tiếp theo.", "Tử vong trong quá trình điều tra. Hồ sơ vẫn còn mở, chỉ có người điều tra là hết ca vĩnh viễn."];
    for (const seed of ["SEED_A", "SEED_B"] as const) {
      for (const question of buildQuestions(seed)) for (const option of question.options) {
        for (const reason of [option.deathReason, ...Object.values(option.deathReasons ?? {})]) {
          if (!reason) continue;
          const summary = publicLossReason(false, 0, reason);
          expect(allowed).toContain(summary);
          expect(summary).not.toBe(reason);
        }
      }
    }
    expect(publicLossReason(false, 0, "Thái Y Viện Phán, BLACK, đáp án A")).toBe("Tử vong trong quá trình điều tra. Hồ sơ vẫn còn mở, chỉ có người điều tra là hết ca vĩnh viễn.");
  });
});
