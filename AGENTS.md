<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Game truth (hidden factions, scoring, death traps, culprit, clue texts) lives only in `src/lib/game/rules.server.ts`; the browser gets a `GameView` from server functions. Why: players must not be able to read answers from client code.
- `src/lib/game/content.ts` is the only game module client code may import, and it holds nothing that reveals a faction or an answer. Why: it ships in the browser bundle.
- Small-question options are sent in the session's shuffled order and answered by display index, never by their own key. Why: the original key order gives away the safe option.
- `game_sessions` is reached only through `supabaseAdmin` in `src/lib/game/sessions.server.ts`, with no anon or authenticated policies; callers are identified by session id plus guest token. Why: the table stores hidden state, and guests have no accounts.
- Timers are judged by the server clock (`step_started_at`); every write is guarded on the current `step_index`. Why: reloads must not reset a timer or change a sealed answer.
- New sessions are limited ad hoc to one per hashed IP per cooldown window, checked in `startSession`; raw IPs are never stored. Why: the design doc asks for it and the platform has no rate-limit primitive.
- Rule changes get a case in `src/test/game-rules.test.ts`.
- End results sanitize all stored death descriptions through the server's allowlisted loss summaries, including legacy rows; never send raw reasons or identify a failed answer. Why: players should understand a loss without learning the plot.
- New sessions persist rules version 2, random mandates and independent 15% full-rescue draws in private `sub_orders` metadata; unlucky lethal mandates instead injure for 10 points and all small questions allow 15 seconds. Missing version means legacy rules; only the mandate index and public consequence reach GameView. Other answers are no-ops and timeout executes the mandate. Why: every role needs a skill-based winning path without rerolling risk or changing existing sessions.
- CardsScreen shuffles a full, unique role deck once after mounting and keeps that order until selection; card backs contain no role metadata. Why: each draw has random positions without duplicates or identity leaks in the rendered cards.
- BackgroundMusic lives in the main game's persistent header, uses a trimmed CDN audio asset with preload="none", and plays only from its toggle button. Why: music survives screen changes without blocking the countdown, autoplay rejection, or downloads before consent.
- Presentation motion uses short, one-shot CSS opacity/transform animations in styles.css and is disabled for prefers-reduced-motion. Why: transitions should feel gentle without delaying controls or changing game timers.
- Colors are oklch tokens in `src/styles.css` (`bg-silk`, `text-ink`, `border-wood`, ...); components never use hex or arbitrary color classes.
- Resolve share-cover and music asset pointers through `src/lib/media.ts` using their existing public Lovable asset host. Why: Vercel does not serve `/__l5e` paths, while crawlers and audio need reachable absolute URLs.
- The desk screen fills the viewport exactly (`h-dvh`, panels scroll inside); below `md` the question scroll and the evidence mat are two tabs, from `md` up they sit side by side. The countdown stays in the sticky header and in any open `ScrollDialog`. Why: the clock and the confirm bar must never scroll out of sight.
- Load the owner's complete font pack through `src/fonts.css`, imported by `src/styles.css`, as embedded WOFF2 data URLs with the supplied weights, styles and unicode ranges; do not also request Google Fonts. Why: external hosting such as Vercel does not serve Lovable's asset routes, so the exact fonts must travel with the CSS.
- Use `font-display` for headings, `font-subtitle` for subtitles and uppercase labels, `font-sans`/`font-serif` for body and story text, and `font-mono` with tabular figures for digits; keep the body font as heading punctuation fallback. Why: typography roles remain consistent across game screens and layout previews.
- `/xem-thu` is the owner's layout-preview panel; it shows `/xem-thu/khung` in device-sized iframes and drives them over a `BroadcastChannel`. Both use only made-up content from `src/lib/preview-sample.ts`, call no server function and are `noindex`. Why: Tailwind breakpoints follow the viewport, so only an iframe shows a true device layout, and real questions must not ship in the browser bundle.
- Vercel builds select Nitro's Vercel preset only when the Vercel build flag is set; external schema setup stays in docs and uses a separate private data project with the existing server environment names. Why: external hosting cannot reuse Cloud's private credentials, and must not change the working Cloud database or expose game state.
