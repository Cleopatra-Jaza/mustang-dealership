<div align="center">

![Mustang 3D Dealership Banner](assets/banner.svg)

# MUSTANG DEALERSHIP

**A cinematic, real-time 3D Mustang showroom built with vanilla web tech.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Site-d6001c?style=for-the-badge&logo=githubpages&logoColor=white)](https://cleopatra-jaza.github.io/mustang-dealership/)
[![Three.js](https://img.shields.io/badge/Three.js-r128-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Web Audio API](https://img.shields.io/badge/Web_Audio_API-V8_Synth-ff1a35?style=for-the-badge&logo=audacity&logoColor=white)](https://developer.mozilla.org/docs/Web/API/Web_Audio_API)
[![License: MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](./LICENSE)

</div>

---

## Architectural Highlights

- **Procedural 3D WebGL hero (Three.js r128):** The home page renders a real-time Mustang scene in code (`js/hero3d.js`) with an extruded fastback silhouette, neon grid floor, speed streaks, ember particles, mouse parallax, and scroll-driven camera orbit. It includes performance guards (pause when hidden/off-screen), reduced-motion handling, and a safe fallback to the static hero image when WebGL is unavailable.
- **Web Audio V8 engine synthesis:** `js/main.js` builds a browser-native engine rumble using layered oscillators, filtering, and LFO modulation (no sampled engine audio file required), with start/stop/mute controls and racing-page audio sync.
- **Interactive 360° showroom viewer:** `js/mustangs.js` powers the collection grid and modal viewer with per-model data, drag-to-rotate frame logic (`assets/360/<model-id>/frame_*.jpg` when present), zoom/fullscreen controls, and resilient fallback to the model image.
- **Live order configurator + summary export:** `js/order.js` drives model/year/option selection, live estimated pricing, form validation, confirmation modal, generated order reference, and downloadable plain-text order summary.
- **Multi-page premium front-end system:** Five pages (`index.html`, `mustangs.html`, `order.html`, `racing.html`, `contact.html`) share a dark neon-red design system (`css/style.css`, `css/hero3d.css`) with responsive layout, animated reveals, and no build step.

## Project Structure

```text
mustang-dealership/
├── assets/
│   ├── banner.svg
│   ├── hero.mp4
│   ├── cars/
│   │   ├── mustang-convertible-2024.webp
│   │   ├── mustang-dark-horse-2024.webp
│   │   ├── mustang-dark-horse-premium-2024.webp
│   │   ├── mustang-ecoboost-2024.webp
│   │   ├── mustang-gt-2024.webp
│   │   ├── mustang-gt-premium-2024.webp
│   │   └── mustang-mach-1-2023.webp
│   ├── fonts/
│   ├── images/
│   │   └── hero-bg.jpg
│   └── videos/
├── css/
│   ├── hero3d.css
│   └── style.css
├── js/
│   ├── contact.js
│   ├── hero3d.js
│   ├── main.js
│   ├── mustangs.js
│   ├── order.js
│   └── racing.js
├── contact.html
├── index.html
├── mustangs.html
├── order.html
├── racing.html
├── LICENSE
└── README.md
```

## Quick Start

```bash
git clone https://github.com/Cleopatra-Jaza/mustang-dealership.git
cd mustang-dealership
```

Run locally with any static server (recommended):

```bash
# Python 3
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

**Alternative:** open `index.html` directly, or use the VS Code Live Server extension.

## Pages

- `index.html` — 3D hero landing page and brand experience
- `mustangs.html` — Mustang collection + 360° viewer
- `order.html` — configurator/order request flow
- `racing.html` — racing media showcase
- `contact.html` — contact and showroom info

## Notes

- 360° viewer expects optional frame sequences at `assets/360/<model-id>/frame_0.jpg` ... `frame_35.jpg`; if missing, the viewer falls back to the model image.
- This is an independent demo/showroom concept and is not affiliated with Ford Motor Company.

## License

This project is licensed under the [MIT License](./LICENSE).
