# Project memory

## Product intent & audience

- Static portfolio site ("ECHO") imported from GitHub: `Jishnu09-siuu/ECHO-WEBSITE` — monochrome editorial portfolio; owner persona "VEER".
- Audience: visitors viewing the owner's portfolio/projects.

## Brand personality & voice

- Monochrome, editorial, gallery-like, premium/cinematic. Dark background, black & white only; avoid colors, gradients, excessive glow, generic "AI landing page" styling.

## Visual design & UX direction

- Plain HTML/CSS/JS (self-contained, relative imports); Vite dev/build with `public/` output; GSAP for animation.
- Site features: interactive 3D "works wheel", liquid-style carousel, scroll-driven animations, experience section.
- Typography: Plus Jakarta Sans used for hero/intro text.
- Intro animation (`intro-animation.js`, isolated module, reusable/removable): 5-scene GSAP timeline — falling 'i' with stationary dot + rotating stem → stem-swept clip-path reveal of "V=IR" → VEER name reveal → canvas particle dissolve (~1,500 white particles) → black screen. Skip via click/Escape; "Replay Intro" button; reduced-motion fallback (static VEER frame); responsive, no layout shifts. Scene durations centralized in a `TIMING` object; Scene 2 rotation angles `rotation: ±30`.

## Decisions, constraints & rationale

- Source pulled from GitHub (core files + images); duplicate zips/backups skipped.
- Intro replaced old "ECHO." orbital preloader; particle dissolve intentionally ends on black — homepage integration deferred.
- Fixed console errors: broken dynamic works-wheel import (now static); dangling source-map ref in `assets/string-tune.mjs` (removed).
- Files touched: `intro-animation.js` (new), `index.html` (loader markup/CSS/script replaced; module tag), `assets/string-tune.mjs`, `package.json` (GSAP).
- Authentication: none in the project.

## Open questions & assumptions

- Homepage handoff from the intro (and replay-on-navigation behavior) still to be built as part of the pending rework.
- Site content/copy beyond the intro remains unedited from the original repo; future restyling/new pages not yet specified.
- Confirm Plus Jakarta Sans matches the site's primary typefaces for full consistency.