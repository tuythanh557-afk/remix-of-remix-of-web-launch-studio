// Server-only session store: every answer is judged here against the server clock,
// and the browser only ever receives a GameView.
import { getRequestIP } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import type { GameView, Leaderboard, LeaderboardEntry } from "./content";
import {
  INJURY_PAUSE_MS,
  applyAnswer,
  applyTrap,
  buildQuestions,
  cooldownRemainingSec,
  currentQuestion,
  drawCoercion,
  finalize,
  isSuspiciouslyFast,
  newCoreState,
  publicLossReason,
  resolveClues,
  trapNote,
  type CoreState,
  type Coercion,
  type Faction,
  type Seed,
  type StepOutcome,
} from "./rules.server";

type Row = Database["public"]["Tables"]["game_sessions"]["Row"];
type Patch = Database["public"]["Tables"]["game_sessions"]["Update"];

/** Allowance for network delay before a late answer counts as a timeout. */
const GRACE_MS = 2000;
/** A "time ran out" report is accepted this early, to absorb clock drift. */
const EARLY_TIMEOUT_MS = 1500;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = a;
  }
  return copy;
}

function subOrders(row: Row): Record<string, string[]> {
  return (row.sub_orders ?? {}) as Record<string, string[]>;
}

function toCore(row: Row): CoreState {
  const coercion: Coercion = {};
  for (const id of ["2", "4"]) {
    const stored = subOrders(row)[`__coercion_${id}`];
    if (stored?.[0]) coercion[id] = { key: stored[0], rescue: stored[1] === "saved" };
  }
  return {
    rulesVersion: subOrders(row)["__rules_version"]?.[0] === "2" ? 2 : 1,
    coercion,
    roleId: row.role_id,
    seed: row.case_seed as Seed,
    faction: row.hidden_faction as Faction,
    stepIndex: row.step_index,
    rawScore: row.raw_score,
    q1Correct: row.q1_correct,
    q4ChoseB: row.q4_chose_b,
    q5Correct: row.q5_correct,
    trapsOpened: row.traps_opened,
  };
}

/** Option keys of the current question in the order this session shows them. */
function displayKeys(row: Row): string[] {
  const q = currentQuestion(toCore(row));
  if (q.type === "BIG") return q.options.map((o) => o.key);
  return subOrders(row)[q.id] ?? q.options.map((o) => o.key);
}

// Exported only so the privacy boundary can be tested with complete private rows.
export function buildView(row: Row, now: number, injured = false): GameView {
  const core = toCore(row);
  const base = {
    sessionId: row.id,
    guestName: row.guest_name,
    roleId: row.role_id,
    clues: resolveClues(core),
    trapsOpened: row.traps_opened,
    trapNotes: row.traps_opened.map((id) => ({ id, text: trapNote(id) })),
  };

  if (row.status !== "ACTIVE") {
    const lossReason = publicLossReason(row.is_win, row.decode_score ?? 0, row.death_reason);
    return {
      ...base,
      bigIndex: 5,
      question: null,
      remainingMs: 0,
      startsInMs: 0,
      injured: false,
      result: {
        win: row.is_win,
        score: row.decode_score ?? 0,
        rank: (row.rank_tier as "S" | "A" | "B" | null) ?? null,
        deathReason: row.death_reason ? lossReason : null,
        lossReason,
      },
    };
  }

  const q = currentQuestion(core);
  const byKey = new Map(q.options.map((o) => [o.key, o.text]));
  const startedAt = new Date(row.step_started_at).getTime();
  const timerMs = q.timer * 1000;
  const mandate = core.coercion?.[q.id];
  return {
    ...base,
    bigIndex: Math.floor(row.step_index / 2) + 1,
    question: {
      id: q.id,
      type: q.type,
      stepLabel: q.stepLabel,
      locked: q.locked,
      ...(mandate
        ? {
            forcedOptionIndex: displayKeys(row).indexOf(mandate.key),
            coercionConsequence: (core.rulesVersion ?? 1) >= 2 ? "injury" as const : "death" as const,
          }
        : {}),
      timer: q.timer,
      title: q.title,
      prompt: q.prompt,
      options: displayKeys(row).map((k) => byKey.get(k) ?? ""),
    },
    remainingMs: Math.max(0, Math.min(timerMs, startedAt + timerMs - now)),
    startsInMs: Math.max(0, startedAt - now),
    injured,
    result: null,
  };
}

async function fetchRow(sessionId: string, guestToken: string): Promise<Row | null> {
  const { data, error } = await supabaseAdmin
    .from("game_sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("guest_token", guestToken)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Saves the result of one step. The update only lands if the session is still on the
 * step it was judged for, so an answer can never be changed or submitted twice.
 */
async function persist(row: Row, outcome: StepOutcome, nextStartAt: number, endedAt: number) {
  const s = outcome.state;
  const patch: Patch = {
    raw_score: s.rawScore,
    q1_correct: s.q1Correct,
    q4_chose_b: s.q4ChoseB,
    q5_correct: s.q5Correct,
    traps_opened: s.trapsOpened,
  };
  if (outcome.finished) {
    const final = finalize(s, outcome.dead);
    const created = new Date(row.created_at).getTime();
    patch.status = final.win ? "WIN" : "LOSS";
    patch.is_win = final.win;
    patch.decode_score = final.score;
    patch.rank_tier = final.rank;
    patch.death_reason = outcome.deathReason;
    patch.duration_sec = Math.max(1, Math.round((endedAt - created) / 1000));
    patch.is_flagged = isSuspiciouslyFast(endedAt - created, s.stepIndex + (outcome.dead ? 1 : 0));
    patch.finished_at = new Date(endedAt).toISOString();
  } else {
    patch.step_index = s.stepIndex;
    if (s.stepIndex !== row.step_index) {
      patch.step_started_at = new Date(nextStartAt).toISOString();
    }
  }

  const { data, error } = await supabaseAdmin
    .from("game_sessions")
    .update(patch)
    .eq("id", row.id)
    .eq("status", "ACTIVE")
    .eq("step_index", row.step_index)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** Resolves every question whose clock ran out while the player was away. */
async function settleTimeouts(row: Row, now: number): Promise<Row> {
  let current = row;
  for (let i = 0; i < 12 && current.status === "ACTIVE"; i++) {
    const q = currentQuestion(toCore(current));
    const deadline = new Date(current.step_started_at).getTime() + q.timer * 1000;
    if (now <= deadline + GRACE_MS) break;
    const saved = await persist(current, applyAnswer(toCore(current), null), deadline, deadline);
    if (!saved) {
      const fresh = await fetchRow(current.id, current.guest_token);
      if (!fresh) break;
      current = fresh;
    } else {
      current = saved;
    }
  }
  return current;
}

async function hashIp(ip: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export type StartResult = { ok: true; view: GameView } | { ok: false; retryAfterSec: number };

export async function startSession(input: {
  guestToken: string;
  guestName: string;
  roleId: number;
}): Promise<StartResult> {
  // Ad-hoc cooldown: one new session per network address every 30 seconds. Only a
  // one-way hash of the address is stored; without an address the guest token is used.
  const ip = getRequestIP({ xForwardedFor: true }) ?? null;
  const ipHash = ip ? await hashIp(ip) : null;
  const recent = supabaseAdmin
    .from("game_sessions")
    .select("created_at")
    .order("created_at", { ascending: false })
    .limit(1);
  const last = await (ipHash
    ? recent.eq("ip_hash", ipHash)
    : recent.eq("guest_token", input.guestToken)
  ).maybeSingle();
  if (last.error) throw new Error(last.error.message);
  const wait = cooldownRemainingSec(
    last.data ? new Date(last.data.created_at).getTime() : null,
    Date.now(),
  );
  if (wait > 0) return { ok: false, retryAfterSec: wait };

  const core = newCoreState(input.roleId, 2);
  const orders: Record<string, string[]> = { "__rules_version": ["2"] };
  for (const q of buildQuestions(core.seed, core.rulesVersion)) {
    if (q.type === "SUB") orders[q.id] = shuffle(q.options.map((o) => o.key));
  }
  const coercion = drawCoercion(core.seed, (size) => Math.floor(Math.random() * size));
  for (const [id, mandate] of Object.entries(coercion)) {
    // Kept in the existing private session JSON, never included in GameView.
    orders[`__coercion_${id}`] = [mandate.key, mandate.rescue ? "saved" : "fatal"];
  }
  const name = input.guestName || `Khach_${input.guestToken.slice(-4).toUpperCase()}`;
  const { data, error } = await supabaseAdmin
    .from("game_sessions")
    .insert({
      guest_token: input.guestToken,
      guest_name: name,
      role_id: core.roleId,
      case_seed: core.seed,
      hidden_faction: core.faction,
      sub_orders: orders,
      ip_hash: ipHash,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return { ok: true, view: buildView(data, Date.now()) };
}

export async function getSessionView(input: {
  sessionId: string;
  guestToken: string;
}): Promise<GameView | null> {
  const row = await fetchRow(input.sessionId, input.guestToken);
  if (!row) return null;
  const now = Date.now();
  return buildView(await settleTimeouts(row, now), now);
}

export async function submitAnswer(input: {
  sessionId: string;
  guestToken: string;
  questionId: string;
  optionIndex: number | null;
}): Promise<GameView | null> {
  const found = await fetchRow(input.sessionId, input.guestToken);
  if (!found) return null;
  const now = Date.now();
  const row = await settleTimeouts(found, now);
  if (row.status !== "ACTIVE") return buildView(row, now);

  const core = toCore(row);
  const q = currentQuestion(core);
  // An answer for a question that is no longer current is ignored: no going back.
  if (q.id !== input.questionId) return buildView(row, now);

  let choice: string | null = null;
  if (input.optionIndex === null) {
    const deadline = new Date(row.step_started_at).getTime() + q.timer * 1000;
    if (now < deadline - EARLY_TIMEOUT_MS) return buildView(row, now);
  } else {
    const key = displayKeys(row)[input.optionIndex];
    if (!key) return buildView(row, now);
    choice = key;
  }

  const outcome = applyAnswer(core, choice);
  const nextStart = outcome.injured ? now + INJURY_PAUSE_MS : now;
  const saved = await persist(row, outcome, nextStart, now);
  if (!saved) {
    const fresh = await fetchRow(input.sessionId, input.guestToken);
    return fresh ? buildView(fresh, now) : null;
  }
  return buildView(saved, now, outcome.injured);
}

export async function openTrap(input: {
  sessionId: string;
  guestToken: string;
  trapId: number;
}): Promise<GameView | null> {
  const found = await fetchRow(input.sessionId, input.guestToken);
  if (!found) return null;
  const now = Date.now();
  const row = await settleTimeouts(found, now);
  if (row.status !== "ACTIVE") return buildView(row, now);
  const outcome = applyTrap(toCore(row), input.trapId);
  const saved = await persist(row, outcome, now, now);
  if (!saved) {
    const fresh = await fetchRow(input.sessionId, input.guestToken);
    return fresh ? buildView(fresh, now) : null;
  }
  return buildView(saved, now);
}

const BOARD_COLUMNS =
  "id, guest_name, guest_token, is_win, decode_score, rank_tier, duration_sec" as const;

type BoardRow = Pick<
  Row,
  "id" | "guest_name" | "guest_token" | "is_win" | "decode_score" | "rank_tier" | "duration_sec"
>;

// The board never carries the card played, the hidden faction or which answer failed.
function toEntry(r: BoardRow): LeaderboardEntry {
  return {
    id: r.id,
    name: r.guest_name,
    tag: r.guest_token.slice(-4).toUpperCase(),
    win: r.is_win,
    score: r.decode_score ?? 0,
    rank: r.rank_tier,
    durationSec: r.duration_sec ?? 0,
  };
}

function boardQuery() {
  return supabaseAdmin
    .from("game_sessions")
    .select(BOARD_COLUMNS)
    .neq("status", "ACTIVE")
    .order("is_win", { ascending: false })
    .order("decode_score", { ascending: false })
    .order("duration_sec", { ascending: true })
    .limit(50);
}

export async function getLeaderboard(guestToken: string | null): Promise<Leaderboard> {
  // Suspiciously fast runs stay visible to their owner but never reach the public board.
  const top = await boardQuery().eq("is_flagged", false);
  if (top.error) throw new Error(top.error.message);
  let mine: LeaderboardEntry[] = [];
  if (guestToken) {
    const own = await boardQuery().eq("guest_token", guestToken);
    if (own.error) throw new Error(own.error.message);
    mine = own.data.map(toEntry);
  }
  return { top: top.data.map(toEntry), mine };
}
