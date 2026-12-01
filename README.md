# Stefano Zanolli · portfolio

Personal site: firmware and embedded security work, plus the side projects.
Live at [stek765.github.io/Portfolio-Modern](https://stek765.github.io/Portfolio-Modern/).

Two pages:

- **Home**: an oscilloscope hero where noise settles into a clean signal, the work as case studies, About, the path from internship to thesis, and a sunset at the end.
- **Side projects**: tools for a business, the Stek Blog, websites and templates in an endless rail, smaller repos, university and book notes, and the album *Dystopia*.

The small pixel-art scenes (walking home with a briefcase, the desk at night, the sunset) are drawn on `<canvas>` by hand, block by block, with no libraries and no image files.

## Stack

Next.js 15 as a static export, React, CSS modules. No UI kit and no animation library: the motion is CSS and `requestAnimationFrame`, capped at 30 fps for the canvases and paused when they are off screen.

## Run

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static site in out/
```

For GitHub Pages the site lives under `/Portfolio-Modern`, so the publish build sets the base path:

```bash
BASE_PATH=/Portfolio-Modern npm run build
```

## Where things are

| Path | What |
|---|---|
| `app/page.tsx` | home |
| `app/more/page.tsx` | side projects |
| `lib/content.ts` | all the text and links, facts only |
| `components/` | one file per piece: `Scope`, `PixelGuy`, `GoingHome`, `NightDesk`, `SitesRail`, `Dystopia`, `Quotes`, … |
| `public/img/` | screenshots, covers, photos (webp) |
