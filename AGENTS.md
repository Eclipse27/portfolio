# AGENTS.md

Guidance for AI coding agents (OpenAI Codex and others) working in this repository.

## Project

A personal portfolio site built as a static single-page app. Concept: **scrolling is a climb**, from base camp at night to the summit at sunrise. There is no backend, no database and no secret configuration.

## Stack

- Vite 8, React 19, TypeScript 7 (`tsc -b` type check in the build)
- framer-motion (UI motion), Lenis (smooth scroll), Canvas 2D (snow, ski game, avalanche)
- Plain CSS in `src/styles.css`: **no Tailwind, no UI kit, no router library**
- Self-hosted fonts via Fontsource (Bricolage Grotesque, Inter Tight, Instrument Serif, JetBrains Mono): don't add Google Fonts links
- `@vercel/analytics` for page views; Open-Meteo (no key) for the weather chip, fetched in the visitor's browser
- oxlint for linting
- Hosted on Vercel; every push to `main` deploys automatically

## Layout

```text
index.html            meta/OG tags, favicon, inline fallback styles
vite.config.ts        React plugin + "static-content" plugin (see below)
vercel.json           rewrite /projects/:slug → /index.html
public/               avatar, resume.pdf, og.jpg, favicon, robots.txt, sitemap.xml,
                      search-console verification file (keep it), case-study images
src/main.tsx          fonts, analytics, route switch (/projects/<slug> → CaseStudy, else App)
src/App.tsx           home page: global layers + sections
src/sections.tsx      Hero, About, Journey, Skills, Projects, Resume, Contact
src/CaseStudy.tsx     case-study page (lazy-loaded)
src/data.ts           ALL site content (profile, journey, skills, projects, achievements, camps)
src/cases.ts          case-study content
src/components/       Sky, Snow, Cursor, Nav, Altimeter, Mountains, Avatar, Climbers,
                      CrevasseRig, SkiGame, EasterEggs, Avalanche, Terminal, SoundToggle,
                      Toasts, Reveal
src/lib/              eggs.ts (secrets + event helpers), sound.ts (Web Audio synth),
                      weather.ts, ridge.ts (seeded mountain paths)
```

### How pieces talk
Components communicate through window CustomEvents sent with `emit()` from `src/lib/eggs.ts`. Reuse existing events: `egg:toast`, `egg:found`, `egg:panel`, `egg:ski`, `egg:terminal`, `egg:avalanche`, `snow:burst`, `snow:blizzard`, `snow:puff`, `sound:set`. There is no global store.

Browser storage keys: `rp-secrets`, `rp-sound`, `rp-ski-best`, `rp-ski-last` (localStorage), `rp-weather` (sessionStorage).

### Static content plugin
`vite.config.ts` writes the real page content (from `src/data.ts`) and a schema.org `Person` JSON-LD block into `index.html` at build time, so crawlers and tools that don't run JavaScript see a real page. React replaces it on mount. Keep it working; if you add SEO-relevant content to `data.ts`, add it to the plugin too. Don't add a site-wide canonical tag (it would hide the case-study pages).

## Commands

```bash
npm ci             # install exact versions from package-lock.json
npm run dev        # dev server, http://localhost:5173
npm run build      # tsc -b && vite build → dist/
npm run preview    # serve dist/, http://localhost:4173
npm run lint       # oxlint
```

## Coding standards

- TypeScript everywhere; keep `tsc -b` clean (`noUnusedLocals`, `noUnusedParameters` are on).
- Edit content in `src/data.ts` / `src/cases.ts`, not inside components.
- New case study: add an entry to `CASES` in `src/cases.ts`; the route already works.
- New secret: add it to `SECRETS` in `src/lib/eggs.ts` and call `unlock(id, title, text)`; the footer counter and Secrets panel update automatically.
- Every new animation must respect `prefers-reduced-motion`.
- Keep components small and self-contained; match the existing style (function components, hooks, plain CSS classes).
- Don't remove existing features or easter eggs unless asked.

## Design preferences

- Theme: mountains and winter, night → sunrise. Palette from `src/styles.css`: night `#07101f`, ice `#8fd3ff`, glacier `#cfe8f5`, aurora `#7cf5c8`, warm accents `#f4a86e` / `#ffd166`.
- Playful touches (easter eggs, mini-games, jokes) are welcome when they fit the theme.
- The site must look original, not like a template.
- Favicon: the navy "RP" monogram with ice/mint peaks (`public/favicon.svg`, plus `public/apple-touch-icon.png`). Keep it unless the owner asks for a change.

## Development workflow

1. Make the change.
2. `npm run build` must pass and `npm run lint` must show 0 errors.
3. Check it in a browser at desktop and mobile widths, with no console or page errors. For SEO changes, inspect the built HTML.
4. Commit directly to `main` (no pull request unless the owner asks), with one focused commit and a clear imperative message.
5. Push, wait for the Vercel deployment to finish, and confirm the live site shows the change.
6. Don't force-push or rewrite history.

## Restrictions

- **is-a.dev domain request:** the owner's subdomain request in `is-a-dev/register` was submitted by the owner. That project does not accept AI-generated pull requests. **Never open, edit, push to, comment on or otherwise act on is-a.dev pull requests or branches.** You may only explain to the owner what to change. When the owner says it is merged, update the site URL in `index.html`, `vite.config.ts`, `public/robots.txt`, `public/sitemap.xml` and `README.md`.
- **Privacy:** never add a phone number, home address or other private contact details to any page, file or commit. The résumé PDF is supplied by the owner; don't extract personal details from it into the site.
- **Secrets:** never commit `.env` files, tokens or keys. This project needs none.
- **Factual accuracy:** every claim about a project (numbers, results, team, dates) must come from the owner's résumé, the project's own repository and results files, or the owner directly. Don't invent or round up achievements. Keep the "honest notes" sections in case studies. Credit collaborators as they are credited now.
- Keep `public/google*.html` (search engine verification).
