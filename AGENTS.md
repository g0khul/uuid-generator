# UUID generator

One page, one job: pick a UUID version, get UUIDs, copy them. Everything runs in the browser; there is no backend. Don't add features, pages or explanatory copy the tool doesn't need.

## Commands

```bash
npm run dev     # http://localhost:3000
npm run build   # static site in out/
npm run lint
npx tsc --noEmit
```

## Files

```
src/app/layout.tsx     <head>, SEO metadata, fonts, footer badge, pre-paint theme script
src/app/page.tsx       title, theme toggle, JSON-LD
src/app/generator.tsx  the tool: versions, count, format, the ticket, copy/download
src/app/theme.tsx      light/dark toggle
src/app/github.tsx     GitHub link with live star count
src/app/globals.css    colour tokens, theme override, ticket styles
src/app/robots.ts, sitemap.ts
src/app/icon.svg, favicon.ico, apple-icon.png   tab icon, legacy favicon, iOS home-screen icon (same design)
src/lib/uuid.ts        versions, generation, formatting, version-digit lookup
src/lib/site.ts        domain, title, description, GitHub repo (the only place each is set)
src/types/gokhul-badge.d.ts
```

## Rules

- **Static export only** (`output: "export"`). No API routes, server actions, request-time data, `cacheComponents` or anything else that needs a server.
- **Lean.** The only runtime dependency besides Next and React is `uuid`. Don't add packages for what a few lines can do, and keep config minimal.
- **Random and time-based ids are browser-only.** The prerendered HTML shows a placeholder (`firstIds` in `generator.tsx`); never generate them during server render.
- **GitHub stars** come from the public API in the visitor's browser, cached per session. Never add a token: anything in this static site is public. If the request fails, the button shows without a count.
- **Named versions (v5, v3)** are deterministic: same namespace and name give the same UUID, so they always produce exactly one.

## Design

The tool has its own look, independent of gokhul.dev: a take-a-number ticket machine. A grey counter, a paper ticket with a perforated tear line, dispenser red.

- Use the colour tokens in `globals.css` (`counter`, `paper`, `ink`, `faint`, `rule`, `red`, `red-soft`, available as Tailwind colours like `bg-paper` and `text-red`), never raw colours.
- Fonts: Bricolage Grotesque for UI, Martian Mono for UUIDs, both through `next/font`. No runtime font requests.
- The version digit in every UUID is red (`<Id>` with `versionAt`).
- A single UUID always fits on one line: `.ticket .big` sizes it from `--len` and the font's measured width per character.
- Light/dark follows the system until the toggle is clicked; the choice is saved and set as `data-theme` on `<html>` before paint. Tailwind compiles `light-dark()` into variables driven by `color-scheme`, so a theme override must set `color-scheme` in source CSS. Changing it at runtime does nothing.
- Copy is plain sentence case. No all-caps labels.
- The footer `<gokhul-badge>` loads from `https://www.gokhul.dev/badge.js` and keeps gokhul.dev's design. Leave it as is.

## Before finishing a change

- `npx tsc --noEmit`, `npm run lint` and `npm run build` all pass.
- The page works at 320px, 390px and desktop widths, in both themes.
- Don't commit or push. The owner reviews and commits.

---

The blocks below are managed by Next.js: `next dev` rewrites them in place. Don't edit or remove them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
