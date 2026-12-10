<div align="center">

  <a href="https://github.io">
    <img src="assets/banner.svg" alt="Mustang 3D Dealership Banner" width="100%" />
  </a>

  <p align="center">
    <strong>A zero-dependency, real-time 3D automotive showroom built with Vanilla JS, Three.js & Web Audio API.</strong>
  </p>

  <p align="center">
    <a href="https://github.io">
      <img src="https://shields.io" alt="Live Demo" />
    </a>
    <img src="https://shields.io" alt="Three.js" />
    <img src="https://shields.io" alt="JavaScript" />
    <img src="https://shields.io" alt="Web Audio" />
    <img src="https://shields.io" alt="License" />
  </p>

</div>

---

## 🏎️ Architectural Highlights

* **🎬 Procedural 3D Hero Stage (`js/hero3d.js`)**: Extrudes a 2D Mustang fastback silhouette into a live 3D mesh with glowing neon edges, spinning wheels, twin headlights, tri-bar taillights, scrolling grid, and 110 speed streaks—no external `.glb` models needed.
* **🔊 Real-Time V8 Engine Synth (`js/main.js`)**: Synthesizes an authentic muscle-car exhaust rumble mathematically in the browser using the native **Web Audio API**.
* **🔄 360° Interactive Turntable (`js/mustangs.js`)**: Drag-to-rotate showcase supporting 36 frames across 7 models (*EcoBoost, GT, Dark Horse, GT Premium, Dark Horse Premium, Convertible, Mach 1*) with graceful fallback images.
* **🧾 Dynamic Build & Price (`js/order.js`)**: Interactive configurator with model/year selection, live pricing breakdown, form validation, confirmation modal, and downloadable order summary.
* **🏁 Racing & Showroom Experience (`racing.html`, `contact.html`)**: Full-screen racing video hero with custom playback controls, embedded map, and validated contact form.
* **⚡ Adaptive Performance & Accessibility**: Throttles particles on mobile, pauses WebGL rendering when tabs are hidden, falls back to static imagery without WebGL, and respects `prefers-reduced-motion`.

---

## 📂 Project Structure

```text
mustang-dealership/
├── index.html          # Home page with real-time 3D Three.js hero
├── mustangs.html       # 7-model Mustang collection + 360° interactive viewer
├── order.html          # Custom order configurator with live price summary
├── racing.html         # Full-screen racing video showcase
├── contact.html        # Showroom contact form & interactive map
├── css/
│   ├── style.css       # Global neon-red & obsidian design system
│   └── hero3d.css      # 3D canvas stage & HUD overlay styles
├── js/
│   ├── main.js         # Loader, navigation, scroll reveal & Web Audio V8 synth
│   ├── hero3d.js       # Procedural Three.js Mustang, grid, embers & camera orbit
│   ├── mustangs.js     # Vehicle specs database & 360° frame controller
│   ├── order.js        # Live pricing calculator & order validation
│   ├── racing.js       # Custom video player controls
│   └── contact.js      # Contact form validation
└── assets/
    ├── banner.svg      # Custom animated SVG README banner
    ├── cars/           # High-res Mustang trim photography
    ├── 360/            # 36-frame turntable sequences per model
    ├── images/         # Fallback hero & UI imagery
    └── videos/         # Track racing footage
```

---

## 🛠️ Quick Start

```bash
git clone https://github.com
cd mustang-dealership
npx serve .
```

> Or open `index.html` directly using the **Live Server** extension in VS Code.

---

<div align="center">
  <sub>Disclaimer: Independent fan & concept project. Not affiliated with or endorsed by Ford Motor Company.</sub>
</div>
