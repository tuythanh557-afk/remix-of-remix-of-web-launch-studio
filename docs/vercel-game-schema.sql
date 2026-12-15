-- Run ONLY in the owner's new external data project, not in Lovable Cloud.
-- This transaction intentionally fails if the table already exists: never replace data.
BEGIN;

CREATE TABLE public.game_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  guest_token text NOT NULL,
  guest_name text NOT NULL,
  role_id smallint NOT NULL,
  case_seed text NOT NULL,
  hidden_faction text NOT NULL,
  step_index smallint NOT NULL DEFAULT 0,
  step_started_at timestamptz NOT NULL DEFAULT now(),
  raw_score integer NOT NULL DEFAULT 0,
  q1_correct boolean NOT NULL DEFAULT false,
  q4_chose_b boolean NOT NULL DEFAULT false,
  q5_correct boolean NOT NULL DEFAULT false,
  traps_opened smallint[] NOT NULL DEFAULT '{}'::smallint[],
  sub_orders jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'ACTIVE',
  is_win boolean NOT NULL DEFAULT false,
  decode_score integer,
  rank_tier text,
  death_reason text,
  duration_sec integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  ip_hash text,
  is_flagged boolean NOT NULL DEFAULT false,
  CONSTRAINT game_sessions_pkey PRIMARY KEY (id)
);

GRANT ALL ON TABLE public.game_sessions TO service_role;
REVOKE ALL ON TABLE public.game_sessions FROM PUBLIC, anon, authenticated;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
-- No browser policies: hidden answers and guest tokens must remain server-only.

CREATE INDEX game_sessions_guest_idx
  ON public.game_sessions (guest_token, finished_at DESC);
CREATE INDEX game_sessions_leaderboard_idx
  ON public.game_sessions (is_win DESC, decode_score DESC, duration_sec)
  WHERE status <> 'ACTIVE';
CREATE INDEX game_sessions_ip_created_idx
  ON public.game_sessions (ip_hash, created_at DESC);

COMMIT;

-- Verify after import, using the project's private SQL editor:
-- SELECT count(*) FROM public.game_sessions;
-- SELECT relrowsecurity FROM pg_class WHERE oid = 'public.game_sessions'::regclass;
-- SELECT count(*) FROM pg_policies WHERE schemaname = 'public' AND tablename = 'game_sessions';
-- SELECT has_table_privilege('anon', 'public.game_sessions', 'SELECT') AS anon_read,
--        has_table_privilege('authenticated', 'public.game_sessions', 'SELECT') AS signed_in_read,
--        has_table_privilege('service_role', 'public.game_sessions', 'INSERT') AS server_write;