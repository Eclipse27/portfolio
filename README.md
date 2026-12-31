# Rajat Pandey · Portfolio

Two ways to explore my work. **Byte Machine** opens on the first visit. **Mountain Mode** starts at base camp and climbs to sunrise. Click **Switch world** to go straight to the other side, press Shift + W, or type `mountain` in Byte Terminal and `byte` in the base camp terminal.

## Visitor features

- **I’m hiring** opens project evidence, technical skills, source links and contact options. Select a project and choose **Explore architecture** for an interactive system map.
- **Byte** in the corner opens the shared visitor log. Both games, both sets of discoveries and the PNG visitor card read this browser’s local data. Terminal visitor names stay in this tab, and the optional summit initials stay on this device.
- Use `architecture nourishnet`, `simulate interview`, `why-hire-rajat` and `unlock secrets` in either terminal. Byte also understands a small set of project questions. All responses are curated and run locally.
- Press F2 on Byte for the hidden BIOS. Type `motherboard` to see skills by chip.
- Collect the frozen USB at Skills in Mountain, then connect it in Byte’s visitor log. The Void requires the connected drive, two Mountain discoveries including the drive, and a Byte badge or secret. The two-way switch stays direct. Performance mode skips the crossing and reduces ambient effects.
- Vercel serves `public/404.html` for missing pages. When adding a new case slug, update `vercel.json` alongside the case record.

## Routes and motion

- `/` uses the last choice saved on this device, defaulting to Byte. Direct paths `/byte` and `/mountain` always show the requested world.
- Ice spreads over Byte, cracks and breaks into falling shards. Snow changes into amber digits on the way back. Press Escape or Skip to bypass a transition. Reduced motion bypasses both.
- Sound starts on the first interaction. Both worlds share the mute preference.
- Click the Byte computer to play Packet Drop. Four consecutive catches charge a shield. Pink magnets pull in gold for five seconds. Every ten packets advance the wave.
- `/projects/nourishnet` and `/projects/fraudlens` keep their original case studies and return to the Mountain project list.
- Vite builds two independent HTML entries. Vercel rewrites and the local Vite middleware route clean URLs. Use `npm run preview` to check the production build.
- The original Mountain snapshot is on `backup/mountain-original`. Production stays on `main`.

**Live:** https://rajatpandey.is-a.dev

## Mountain features

- **Night-to-sunrise sky:** the sky slowly changes from night to dawn as you scroll, with stars, northern lights and a rising sun.
- **Interactive snow:** falling snow that swirls away from your cursor, plus a trail of ice crystals behind it.
- **Altimeter:** a height meter on the left that rises from 1,200 m to 6,200 m as you scroll. Click it to jump between sections.
- **Mountain range:** layered mountains that move as you scroll and with your mouse. Each project card also gets its own one-of-a-kind ridge.
- **Avatar:** an illustrated avatar that tilts toward your cursor in 3D.
- **Sections:** Journey (a trail that draws itself), Skills, Projects (with a filter), and Resume (typed reveal, then an in-page PDF viewer).
- **Summit:** contact links, with little climbers walking up the peak and one waving by the flag.
- **Ski Run** — steer with arrows, mouse or drag. Tap or press Space to jump, double pickups in the air and clear obstacles. Three snowflakes earn a shield. P pauses.
- **Crevasse rig:** hold the Field Notes card to lower a ladder for the stranded climbers. Let go too early and they fall.
- **Case studies:** `/projects/nourishnet` and `/projects/fraudlens` (content in [`src/cases.ts`](src/cases.ts)).
- **Terminal:** press `~` anywhere (or the footer button). Try `help`.
- **Sound:** wind and snow-crunch ambience, made with the Web Audio API, on after the first interaction unless muted.
- **Avalanche:** spin the scroll wheel really fast.
- **10 hidden secrets:** see the "Secrets" button in the footer.

## Stack

React 19 · TypeScript · Vite · Framer Motion · Lenis · plain CSS · Canvas 2D.

## Run locally

```bash
npm install
npm run dev
```

Build with `npm run build`; the output in `dist/` is a static site.

## Editing content

Shared profile, projects, skills and journey records live in [`src/data.ts`](src/data.ts). Both world entries read the same case records from `src/cases.ts`. Byte-specific content and demos live in `index.html` and `public/machine/`. The shared transition code is in `src/worlds/`. The resume is `public/resume.pdf` and the avatar is `public/avatar.webp`.
