# Rajat Pandey · Portfolio

My personal portfolio, built around one idea: **scrolling is a climb.** You start at base camp at night under the northern lights, and you reach the summit at sunrise.

**Live:** https://portfolio-xi-liart-19.vercel.app

## What's inside

- **Night-to-sunrise sky:** the sky slowly changes from night to dawn as you scroll, with stars, northern lights and a rising sun.
- **Interactive snow:** falling snow that swirls away from your cursor, plus a trail of ice crystals behind it.
- **Altimeter:** a height meter on the left that rises from 1,200 m to 6,200 m as you scroll. Click it to jump between sections.
- **Mountain range:** layered mountains that move as you scroll and with your mouse. Each project card also gets its own one-of-a-kind ridge.
- **Avatar:** an illustrated avatar that tilts toward your cursor in 3D.
- **Sections:** Journey (a trail that draws itself), Skills, Projects (with a filter), and Resume (typed reveal, then an in-page PDF viewer).
- **Summit:** contact links, with little climbers walking up the peak and one waving by the flag.
- **Ski Run:** a small ski game.
- **Crevasse rig:** hold the Field Notes card to lower a ladder for the stranded climbers. Let go too early and they fall.
- **Case studies:** `/projects/nourishnet` and `/projects/fraudlens` (content in [`src/cases.ts`](src/cases.ts)).
- **Terminal:** press `~` anywhere (or the footer button). Try `help`.
- **Sound:** wind and snow-crunch ambience, made with the Web Audio API, off by default.
- **Avalanche:** spin the scroll wheel really fast.
- **9 hidden secrets:** see the "Secrets" button in the footer.

## Stack

React 19 · TypeScript · Vite · Framer Motion · Lenis · plain CSS · Canvas 2D

## Run locally

```bash
npm install
npm run dev
```

Build with `npm run build`; the output in `dist/` is a static site.

## Editing content

All text, projects, skills and the journey live in [`src/data.ts`](src/data.ts). The resume is `public/resume.pdf` and the avatar is `public/avatar.webp`.
