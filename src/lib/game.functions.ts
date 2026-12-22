import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  getLeaderboard,
  getSessionView,
  openTrap,
  startSession,
  submitAnswer,
} from "./game/sessions.server";

// Guests have no account: a session is reachable only with its unguessable id plus the
// guest token that created it. Neither grants more than playing that one session.
const guestToken = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/);
const sessionRef = z.object({ sessionId: z.string().uuid(), guestToken });

export const startGame = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        guestToken,
        guestName: z.string().trim().max(16),
        roleId: z.number().int().min(1).max(6),
      })
      .parse(d),
  )
  .handler(async ({ data }) => startSession(data));

export const getGameState = createServerFn({ method: "POST" })
  .inputValidator((d) => sessionRef.parse(d))
  .handler(async ({ data }) => getSessionView(data));

export const answerQuestion = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    sessionRef
      .extend({
        questionId: z.string().max(4),
        optionIndex: z.number().int().min(0).max(3).nullable(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => submitAnswer(data));

export const inspectTrap = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    sessionRef.extend({ trapId: z.union([z.literal(1), z.literal(2)]) }).parse(d),
  )
  .handler(async ({ data }) => openTrap(data));

// POST keeps the private guest token out of URLs, browser history and request logs.
export const fetchLeaderboard = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ guestToken: guestToken.nullable() }).parse(d))
  .handler(async ({ data }) => getLeaderboard(data.guestToken));
