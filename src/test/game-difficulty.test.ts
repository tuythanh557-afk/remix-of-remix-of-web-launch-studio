import { describe, expect, it } from "vitest";
import { applyAnswer, buildQuestions, newCoreState } from "@/lib/game/rules.server";

describe("harder questions preserve fair scoring", () => {
  it.each(["SEED_A", "SEED_B"] as const)("new theories in %s do not earn solution points", (seed) => {
    for (const stepIndex of [0, 4]) {
      const state = { ...newCoreState(3, 2), seed, stepIndex, rawScore: 25 };
      const out = applyAnswer(state, "E");
      expect(out.dead).toBe(false);
      expect(out.state.rawScore).toBe(25);
      expect(out.state.q1Correct).toBe(false);
      expect(out.state.stepIndex).toBe(stepIndex + 1);
    }
  });

  it.each([1, 2, 3, 4, 5, 6])("role %s cannot safely move contaminated evidence", (roleId) => {
    const out = applyAnswer({ ...newCoreState(roleId, 2), stepIndex: 1 }, "c");
    expect(out.dead).toBe(true);
    expect(out.finished).toBe(true);
    expect(out.state.rawScore).toBe(0);
    const safe = applyAnswer({ ...newCoreState(roleId, 2), stepIndex: 1 }, "b");
    expect(safe.dead).toBe(false);
    expect(safe.state.rawScore).toBe(5);
  });

  it.each([1, 2, 3, 4, 5, 6])("role %s retains a safe archive route beside the new disclosure trap", (roleId) => {
    const state = { ...newCoreState(roleId, 2), stepIndex: 5, rawScore: 50 };
    const out = applyAnswer(state, "c");
    expect(out.dead).toBe(state.faction === "WHITE");
    if (!out.dead) {
      expect(out.injured).toBe(true);
      expect(out.state.rawScore).toBe(40);
    }
    const safe = applyAnswer(state, "b");
    expect(safe.dead).toBe(false);
    expect(safe.state.rawScore).toBe(55);
  });

  it("new distractors do not change the mandated choices or their draw odds", () => {
    for (const seed of ["SEED_A", "SEED_B"] as const) {
      const locked = buildQuestions(seed, 2).filter((q) => q.locked);
      expect(locked.map((q) => q.id)).toEqual(["2", "4"]);
      for (const q of locked) expect(q.options.map((o) => o.key)).toEqual(["A", "B"]);
    }
  });
});