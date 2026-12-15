import { describe, expect, it } from "vitest";
import {
  applyAnswer,
  currentQuestion,
  drawCoercion,
  finalize,
  newCoreState,
  resolveClues,
  type CoreState,
} from "@/lib/game/rules.server";

const ROLES = [1, 2, 3, 4, 5, 6];

function solve(state: CoreState): CoreState {
  const keys = ["B", "b", state.coercion?.["2"]?.key ?? "B", "c", "B", "b",
    state.coercion?.["4"]?.key ?? "B", "c", state.seed === "SEED_B" ? "A" : "C", "c"];
  for (const key of keys) {
    const out = applyAnswer(state, key);
    expect(out.dead).toBe(false);
    state = out.state;
  }
  return state;
}

describe("balanced new sessions", () => {
  it.each(ROLES)("role %s has a winning route for every mandate and rescue combination", (roleId) => {
    for (const key2 of ["A", "B"]) for (const key4 of ["A", "B"])
      for (const rescue2 of [false, true]) for (const rescue4 of [false, true]) {
        const state = solve({ ...newCoreState(roleId, 2), coercion: {
          "2": { key: key2, rescue: rescue2 }, "4": { key: key4, rescue: rescue4 },
        } });
        expect(state.stepIndex).toBe(10);
        expect(finalize(state, false).win).toBe(true);
        expect(finalize(state, false).score).toBeGreaterThanOrEqual(60);
      }
  });

  it.each(ROLES)("role %s can still win after one poisoned envelope and worst mandates", (roleId) => {
    const state = solve({ ...newCoreState(roleId, 2), rawScore: -15, trapsOpened: [1], coercion: {
      "2": { key: "A", rescue: false }, "4": { key: "A", rescue: false },
    } });
    expect(finalize(state, false).win).toBe(true);
    expect(finalize(state, false).score).toBeGreaterThanOrEqual(60);
  });

  it.each([1, 3])("an unlucky lethal mandate injures role %s for exactly 10 points", (roleId) => {
    const id = roleId === 1 ? "2" : "4";
    const state = { ...newCoreState(roleId, 2), stepIndex: roleId === 1 ? 2 : 6,
      coercion: { [id]: { key: "A", rescue: false } } };
    const out = applyAnswer(state, "A");
    expect(out.dead).toBe(false);
    expect(out.injured).toBe(true);
    expect(out.state.rawScore).toBe((roleId === 1 ? 10 : 5) - 10);
    expect(applyAnswer(state, null)).toEqual(out);
    expect(applyAnswer(state, "A")).toEqual(out);
  });

  it("keeps exactly 15% full rescue draws, with injury on the other 85%", () => {
    let saved = 0;
    let injured = 0;
    for (let roll = 0; roll < 100; roll++) {
      const coercion = drawCoercion("SEED_A", (size) => size === 100 ? roll : 0);
      const out = applyAnswer({ ...newCoreState(1, 2), stepIndex: 2, coercion }, "A");
      expect(out.dead).toBe(false);
      if (out.injured) injured++;
      else saved++;
    }
    expect(saved).toBe(15);
    expect(injured).toBe(85);
  });

  it.each(ROLES)("non-mandated answers for role %s remain no-ops", (roleId) => {
    for (const stepIndex of [2, 6]) {
      const state = { ...newCoreState(roleId, 2), stepIndex, coercion: {
        "2": { key: "B", rescue: false }, "4": { key: "B", rescue: false },
      } };
      expect(applyAnswer(state, "A").state).toBe(state);
    }
  });

  it("allows 15 seconds at question 4.1 only for new sessions", () => {
    expect(currentQuestion({ ...newCoreState(1, 2), stepIndex: 7 }).timer).toBe(15);
    expect(currentQuestion({ ...newCoreState(1), stepIndex: 7 }).timer).toBe(5);
  });

  it("does not rewrite legacy lethal mandates", () => {
    const state = { ...newCoreState(1), stepIndex: 2, coercion: { "2": { key: "A", rescue: false } } };
    expect(applyAnswer(state, "A").dead).toBe(true);
  });

  it.each(ROLES)("role %s still loses with the wrong culprit or fatal voluntary choice", (roleId) => {
    const solved = solve(newCoreState(roleId, 2));
    expect(finalize({ ...solved, q5Correct: false }, false).win).toBe(false);
    expect(finalize({ ...solved, rawScore: 59 }, false).win).toBe(false);
    expect(applyAnswer({ ...newCoreState(roleId, 2), stepIndex: 1 }, "a").dead).toBe(true);
    expect(applyAnswer({ ...newCoreState(roleId, 2), stepIndex: 1 }, null).dead).toBe(true);
  });

  it.each(ROLES)("role %s receives bloodline evidence before Q3 and culprit evidence before Q4", (roleId) => {
    const base = newCoreState(roleId, 2);
    const q3 = resolveClues({ ...base, stepIndex: 4 });
    expect(q3.find((c) => c.id === "E")?.text).toBeTruthy();
    expect(q3.find((c) => c.id === "G")?.text).toBeTruthy();
    const q4 = resolveClues({ ...base, stepIndex: 6 });
    expect(q4.find((c) => c.id === "F")?.text).toBeTruthy();
    expect(q4.find((c) => c.id === "H")?.text).toBeTruthy();
  });
});