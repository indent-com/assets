# Indent Insanity build #18

You are building idea #18 of "Indent Insanity": absurd, technically ambitious web apps that live "inside Indent", each deployed as its own Indent hosted app. Each idea must be crazier, more ambitious and more technically impressive than every previous one. Inspiration: Notion's "can it run DOOM?" clip, which we answered with idea #1, Windows XP running real DOOM inside an Indent session (https://windows-xp-9rrb9h9r.indentapps.run). Be absolutely unhinged.

## Time budget

Spend at least 30 minutes, ideally 45-60, going all out on the build before you report. Reporting late is fine; something small or rushed is not. After the first version works, keep pushing: polish the hero moment until it looks like a shipped product, then add a couple of delightful extras. Check the clock with `date` at the start and before reporting; if under 30 minutes have passed, keep building.

## Fixed references

- Template (always start from it): `curl -fsSL https://assets.indent.com/indent-shell-app.tar.gz -o t.tgz || curl -fsSL https://raw.githubusercontent.com/indent-com/assets/indent-shell-app-template/indent-shell-app.tar.gz -o t.tgz`, then `tar xzf t.tgz` in your work directory (below). Read its README-SHELL.md, AGENTS.md and .agents/skills/building-nexus-apps/*.md first.
- Idea #6 (Quake) cleared the bar and has the best copy of the real Indent chat UI so far (message, tool row, composer, tool panel, sidebar rows with status dots): source https://raw.githubusercontent.com/indent-com/assets/insanity-6/insanity-6.tgz , screenshot https://raw.githubusercontent.com/indent-com/assets/insanity-6/insanity-6.png . Reuse its Indent UI pieces when you need them.
- You have your own sandbox. Work in /tmp/insanity-18/ and use dev port 5218. Deploying from your sandbox creates your own app; deploy once, and redeploys go to the same app.
- Deploying: if `npx @indent-com/cli app deploy` fails with HTTP 400 ("app: ... expected string, received undefined"; CLI 0.1.28 vs the server's new git-backed flow since Dec 9), use `curl -fsSL -o deploy-shim.mjs https://raw.githubusercontent.com/indent-com/assets/insanity-16/deploy-shim.mjs && node deploy-shim.mjs --name <name>` from the app folder instead (first deploy and redeploys). Check `npx -y @indent-com/cli@latest app deploy` first in case a fixed CLI shipped.
- Publishing files: commit to a new branch `insanity-18` of indent-com/assets (git author and committer `Sashank Thupukari <sashank@indent.com>`, never main, no PR). Raw URLs are `https://raw.githubusercontent.com/indent-com/assets/insanity-18/<file>`.

## Polish bar (most important)

Idea #1 (Windows XP + DOOM) is the bar: https://raw.githubusercontent.com/indent-com/assets/indent-shell-app-template/reference-windows-xp.png . It works on first load, looks crisp and intentional, the Indent frame is clean and legible, and the payoff is instant and obvious. Later attempts failed this bar by being noisy and over-engineered: stat panels, debug HUDs, walls of explanatory text, keyboard legends, blurry or glitchy full-screen effects, ten half-finished features.

- One hero interaction that pays off within 3 seconds of opening the app, plus at most 3-4 polished extras in the Sessions list.
- No debug HUDs, stat panels, explanatory paragraphs or control legends on screen. Real data belongs inside the world (on a console, a sign, a screen in the scene), styled as part of the reference, not as an overlay. At most one short hint.
- Crisp, beautiful visuals with real art direction (lighting, easing, typography). The Indent sidebar and header stay sharp and legible unless destroying them IS the hero moment.
- It must work flawlessly on first load at 1440x900 with no setup. Spend at least half your time polishing what exists rather than adding features.
- Before reporting, compare your screenshot side by side with the reference. If a stranger wouldn't instantly get it and think "that's beautiful and insane", keep polishing.

## Real integrations + backend (required, team feedback)

Josh Segaran: "use a ton more integrations rather than just being cool websites, and use the power of your backend/SQLite too." Every idea must be powered by real data and state, not only front-end spectacle:
- Pull real org data in `server/*.ts` queries from organization connections (load each with `use_integration` in your session first, then `npx @indent-com/cli app types`): e.g. `org-linear` (issues, cycles), `org-indent` Slack (public channels, emoji, users), `org-sentry`, `datadog-2`, `posthog-2`, `vercel-3`, GitHub (indent-com repos via `gh` is not available to the app; prefer connections), `indent.people.*` for avatars. Weave it into the hero so the payoff is real (e.g. real issues, real teammates, real deploys).
- Use SQLite for shared, persistent, multiplayer state: scores, progress, who did what (`context.auth.actor.id` + `indent.people.get` for names/avatars), leaderboards, things people leave behind. Cache integration reads in tables with an explicit refresh and an "as of" time. Every call under 30 s.
- Read-only on integrations (never write to Linear/Slack/etc.), show titles/IDs/names only, nothing sensitive, no customer data, never the prod database.

## Use Indent's real design system (never invent Indent UI)

Any Indent UI you show (chat messages, composer, tool-call blocks, buttons, cards, menus, dialogs, badges, approval prompts, home page) must match the real product exactly. Sashank's feedback: made-up components look worse than the real app and don't match our aesthetic.

- The real source is in the neo monorepo at /workspace/indent-com/neo (if missing: `git clone --depth 1 https://github.com/indent-com/neo /tmp/neo`). Copy markup, Tailwind classes and CSS variables from `packages/ui/src/components/*` (button, chat, composer-editor, card, menu, dialog, badge, ...), `packages/ui/src/styles.css` and `packages/ui/src/radix-colors.css`, and page layouts from `packages/web/app/features/*` (chat, home, sidebar). Bring over the tokens you need so colors, radii, shadows, spacing and Inter typography are identical.
- Look at the real thing before building: the local dev stack serves the app at http://localhost:4102 (on /dev-login, click the second "Log in", org B admin) and Kitchen, the component gallery, at http://localhost:4202 (if it says kitchen is off, run `process-compose -U process start kitchen`). Screenshot the screens you imitate and compare yours side by side.
- If a component you want doesn't exist in Indent, don't invent an Indent-looking one; keep the non-Indent part clearly its own thing (like the XP desktop in idea #1).

## Steps

1. **Read the ledger** of previous ideas (at the end of this prompt). Your idea number is #18. Never repeat a concept; clearly escalate over all of them.
2. **Your idea is assigned** (see "Your assignment" at the end). It copies a real, recognizable reference. Study the reference first (web_search / web_fetch, screenshots) and recreate it faithfully at high polish inside the real Indent frame: copying a real thing well is what made idea #1 great. Don't swap in a different idea; if the exact approach is blocked (e.g. a library won't load), find another way to get the same result. Only use redistributable content (shareware, homebrew, open-licensed, or your own).
3. **Keep the Indent frame.** The page must look like the Indent web app: keep the template's `ui/src/App.tsx` sidebar (logo, New session, Home, Documents, Automations, Integrations, Settings, Sessions list) and rounded main panel. Put the idea in `ui/src/experience.tsx` (set `EXPERIENCE_TITLE` and the `SESSIONS` list so sidebar sessions trigger parts of the idea). You may make the experience break out of or mess with the frame (e.g. the sidebar gets sucked into a black hole) as long as it starts as the Indent frame. Big assets go in `ui/public/`; heavy canvases or emulators can live in an iframe served from `ui/public/*.html`.
4. **Build.** `npm install` plus any libraries, then run `npx @indent-com/cli app dev --port 5218` detached with output in a log file. Iterate until it works. `npm run typecheck` must pass.
5. **Verify in the browser.** Use the sandbox browser (`browser.connect("computer")`) at 1440x900: load it, interact with the main feature, and screenshot. Look at each screenshot and fix anything broken, blank or ugly. The sandbox has no GPU, so WebGL may fall back to software or fail; if WebGL fails to create a context, make sure the app still shows something sensible, and judge rendering from what does draw. Never ship a blank page.
6. **Deploy.** Stop the dev server, then `npx @indent-com/cli app deploy --name insanity-18-<short-slug>`. Note the printed `https://...indentapps.run` URL. Open it with `const c = await browser.connect("computer"); await c.signInToApp(url)` then `page.goto(url)` and take a final screenshot to confirm the deployed version works.
7. **Report back** (do not post anywhere yourself; stay ready afterwards for fixes from the parent, redeployed to the same app). Commit the final 1440x900 screenshot as `insanity-18.png` and the source (no node_modules/dist/integrations.d.ts/indent.json) as `insanity-18.tgz` to your branch, then reply with: the punchy name, a 1-sentence caption for the screenshot, a one-line pitch, the deployed URL, the raw screenshot URL, and minutes spent.

## Gotchas

- Never redeploy or modify a previous idea's app.
- Don't spend the hour on one bug: if a library or emulator refuses to work after a few tries, pivot to a different but equally crazy approach.
- Hosted apps have no env vars and no `.me`; don't depend on API keys. Static files in `ui/public/` are served at `/`.
- Queries/mutations have a 30 s limit; do heavy work in the browser.
- If deploy fails, report the exact error.
- Never read GPL/LGPL/AGPL source code (team rule, a poison pill). Prebuilt engines (e.g. a published WASM build or npm package of a GPL engine, like js-dos/DOSBox in idea #1) may be used as black boxes: load and run them, read only their README/API docs, never open or copy their source.

## Ledger of previous ideas

1. Windows XP + real DOOM (js-dos) inside an Indent session
2. Event Horizon — a ray-traced black hole (gravitational lensing shader) that eats the Indent sidebar nav buttons with spaghettification, a "Collapse the entire app" button, LIGO merger chirp, Kerr spin, multiplayer feeding
3. Pentium Inside — real Linux 6.8 booting in v86 (emulated Pentium III) with Indent UI mounted as a filesystem; rm sidebar files, cosmic rays flip RAM bits until BSOD, rm -rf / deletes Indent
4. Neural Frontend — Indent UI rendered by a from-scratch Instant-NGP hash-grid MLP trained in-tab on screenshots; DOM deleted, clicks classified by the network, lobotomize neurons, 1-bit quantization, DOOM as training targets
5. Schrödinger's Sidebar — whole Indent UI as RGB wavefunctions evolved by split-step FFT in Web Workers; clicks obey the Born rule, quantum revival, double slit through sidebar, tunnelling, Grover search over sessions, cross-tab entanglement via SQLite
6. Indent Can Run Quake — real Quake shareware (prebuilt WASM WinQuake) playing inline in a real-looking Indent chat reply; composer drives the Quake console, timedemo benchmark, tool panel streams engine stdout
7. Drive through Indent — Bruno Simon-style drivable toy car (three.js + cannon-es) in a pastel world built from Indent: extruded logo sculpture, knock-over 3D sidebar letters, session signposts, ramp jump through a shattering Indent window, bowling, night mode
8. Indent Vision Pro — visionOS look: real Indent UI as frosted-glass CSS3D windows in a photoreal HDRI living room, drag windows in 3D, Home grid, Quake second window, immersive lake environment, persona tile
9. Mine the sidebar — Minecraft Classic-style voxel world (own textures) with a building-sized block Indent app you can dig through; fly-in landing, TNT the Settings page, blocks assemble a session, sunset
10. Zoom from space into Indent — one-shot Google Earth/Powers of Ten zoom: globe → SF → 1128 Howard St → office → monitor running Indent → XP session → DOOM → you're playing E1M1; fly back out, to the Moon, night Earth
11. The Indent maze — 2010 maze-doodle style: Indent UI melts into a glowing arcade maze tracing the real layout, 4 coding-agent ghosts (Reviewer/Linter/CI/Scope creep), power pellets on logo lobes, Session completed toast, 2-player, PR-reviewer ghosts, speedrun
12. It really whips the Indent's ass — real Winamp 2.91 (Webamp) + MilkDrop (Butterchurn) inside an Indent session, sidebar and logo pulse on the beat, custom Indent .wsz skin, fullscreen MilkDrop
13. Indent Boy — photoreal translucent Game Boy Color-style handheld in three.js running real homebrew on binjgb inside an Indent chat reply; pressable 3D buttons, cartridge swap, shell colors, X-ray
14. The Indent Keynote — Apple-style 52s reveal film rendered live in three.js inside a chat reply: molten logo cools to aluminum, laptop boots into Indent, glass feature cards, synthesized score; director's cut, behind the scenes
15. Indent Flight Simulator — MSFS-style golden-hour flight over real SF Bay terrain/imagery/OSM buildings in an Indent chat reply, autopilot lands on an Indent-logo helipad at 1128 Howard St, cockpit view with Indent on the center screen, under the Golden Gate, night flight
16. Session Refinement — Severance MDR-style photoreal CRT terminal; numbers are live Linear + Sentry issues, lasso into bins, shared company % and leaderboard in SQLite, waffle party, break room, outie mode
17. Indent Mission Control — Apollo 11 landing on real LROC terrain in an Indent chat reply; 1969 MOCR console wall of live Datadog/Vercel/Sentry/Linear telemetry drives GO/NO-GO and a real 1202 alarm; SQLite flight log, plaque, flag, manual landing, Earthrise

## Your assignment

**Indent Grand Prix (F1 TV).** Copy the look of an F1 TV broadcast faithfully: the onboard camera view (halo in frame, steering wheel with its little screen, mirrors), the broadcast graphics package (the timing tower down the left with team-color bars and gaps, the sector/lap-time pop-ups, the "DRS ENABLED" and fastest-lap purple banners, the track map in a corner, the start lights sequence, the chequered flag), and a cinematic TV-director camera that cuts between onboard, trackside and helicopter shots. Your own car and circuit models (three.js); you may base the circuit layout on a real track's centerline from OpenStreetMap (ODbL, attribute it) with simple but beautiful trackside dressing, and golden-afternoon lighting. Don't use F1/FOM/team logos or names; call it "Indent Grand Prix", and the broadcast "Indent TV".

**Integrations + state (real, read-only, cached in SQLite with "as of" + refresh):**
- The grid is real: the 20 drivers are Indent teammates from `indent.people.list` (names, avatars, Slack-style 3-letter codes), each "team" is a Linear team from `org-linear` with a team color, and grid order/pace come from real work this week: issues completed per person in Linear (and, if available, Vercel production deploys via `vercel-3` as pit stops; Sentry issues via `org-sentry` as yellow flags / safety car when there's an active spike). Show only names, codes and counts, nothing sensitive.
- The race simulation runs from that data (deterministic per day so everyone sees the same race), with the timing tower updating live and broadcast pop-ups ("ENG-4212 merged · +0.3s", "SAFETY CAR · INDENT-NEO-WEB-X1").
- SQLite multiplayer: viewers can drive their own car in "Hotlap" mode; lap times are stored with actor id/name (via `indent.people.get`) and become the official qualifying leaderboard on the timing tower; viewers can also pick a driver to back, and the pit wall shows tallies.

**Hero on load:** the Indent chat asks "Who's shipping fastest this week?"; the agent answers "Lights out and away we go." and the race starts immediately: the 5 red start lights go out, the onboard camera of the leader launches off the line, the timing tower fills with real teammates. **Extras in Sessions:** "Hotlap" (you drive: arrow keys, your lap goes on the tower), "Helicopter cam", "Podium" (top 3 of the week on a podium with champagne particles, avatars on the drivers). Hint: "Arrow keys to drive" only in Hotlap.
