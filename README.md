<div align="center">

# MUSTANG DEALERSHIP

### Experience the Power. Explore the Legend.

A multi-page Ford Mustang dealership website with a full-screen, real-time **3D hero** — a procedural Mustang driving through a neon-red grid, built with Three.js. No frameworks, no build step.

[![Live demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-d6001c?style=for-the-badge&logo=github&logoColor=white)](https://cleopatra-jaza.github.io/mustang-dealership/)
[![HTML5](https://img.shields.io/badge/HTML5-0a0a0b?style=for-the-badge&logo=html5&logoColor=d6001c)](#-built-with)
[![CSS3](https://img.shields.io/badge/CSS3-0a0a0b?style=for-the-badge&logo=css3&logoColor=d6001c)](#-built-with)
[![JavaScript](https://img.shields.io/badge/JavaScript-0a0a0b?style=for-the-badge&logo=javascript&logoColor=ff1a35)](#-built-with)
[![Three.js](https://img.shields.io/badge/Three.js-0a0a0b?style=for-the-badge&logo=threedotjs&logoColor=ff1a35)](#-the-3d-hero)
[![License: MIT](https://img.shields.io/badge/License-MIT-d6001c?style=for-the-badge)](LICENSE)

</div>

> **Disclaimer:** independent fan / concept project. Not affiliated with, endorsed by, or an official website of Ford Motor Company. "Ford" and "Mustang" are trademarks of their respective owners.

---

## ✨ Highlights

| | |
|---|---|
| 🎬 **Full-screen 3D hero** | Procedural Mustang, scrolling neon grid, speed streaks and embers rendered live with Three.js. Mouse leans the car, scrolling orbits the camera front → side → rear. |
| 🚘 **Mustang collection** | 7 models (EcoBoost, GT, Dark Horse, GT Premium, Dark Horse Premium, Convertible, Mach 1) with specs, prices and tags. |
| 🔄 **360° viewer** | Drag-to-rotate viewer fed by 36 frames per model, with a safe per-model fallback image. |
| 🧾 **Order flow** | Model, year and options with a live price summary, field validation, confirmation modal and a downloadable order summary. |
| 🔊 **Engine sound** | A Mustang-style V8 rumble synthesised with the Web Audio API. No audio files needed. |
| 🏁 **Racing page** | Full-screen video hero with play/pause, mute and fullscreen controls. |
| 📩 **Contact page** | Validated contact form, embedded map and showroom details. |
| 📱 **Responsive** | Mobile menu, fluid layouts and a lighter 3D scene on small screens. |
| ♿ **Respects the user** | `prefers-reduced-motion` gets a still 3D frame; no WebGL falls back to a photo. |

## 🎬 The 3D hero

Everything in the hero is generated in code, so there are no 3D models or textures to download.

- **Car:** the Mustang silhouette (long hood, fastback, short deck, real wheel arches) is a 2D path extruded into 3D, with glowing edge lines, spinning wheels, twin headlights and the signature three-bar tail lights.
- **World:** a scrolling grid floor, 110 speed streaks and floating embers sell the feeling of speed.
- **Colours** are read from the CSS variables in `css/style.css` (`--red`, `--red-bright`, `--black`), so changing the theme changes the scene.
- **Interaction:** mouse moves the camera, scrolling orbits it around the car.
- **Performance:** the loop pauses when the tab is hidden or the hero leaves the viewport, pixel ratio is capped, and mobile gets fewer particles.
- **Fallbacks:** no WebGL → the still photo (`assets/images/hero-bg.jpg`); reduced motion → a single still frame.

Code lives in [`js/hero3d.js`](js/hero3d.js) and [`css/hero3d.css`](css/hero3d.css). Three.js `r128` is loaded from cdnjs.

## 🛠️ Built with

- **HTML5** and **CSS3** (custom properties, grid, flexbox, glassmorphism, animations)
- **Vanilla JavaScript** (ES6+): validation, 360° viewer, scroll reveal, order flow
- **Three.js r128** for the 3D hero
- **Web Audio API** for the engine sound
- **Google Fonts:** Bebas Neue and Inter

## 📂 Project structure

```text
mustang-dealership/
├── index.html          # Home: 3D hero, features, CTA
├── mustangs.html       # Collection + 360° viewer
├── order.html          # Order form with live summary
├── racing.html         # Racing video hero
├── contact.html        # Contact form + map
├── css/
│   ├── style.css       # Global design system (red / black theme)
│   └── hero3d.css      # 3D hero styles
├── js/
│   ├── main.js         # Loader, navbar, menu, scroll reveal, engine sound
│   ├── hero3d.js       # Three.js 3D hero
│   ├── mustangs.js     # Model data + 360° viewer
│   ├── order.js        # Order form logic
│   ├── racing.js       # Video controls
│   └── contact.js      # Contact form logic
├── assets/
│   ├── images/hero-bg.jpg   # Hero fallback photo
│   ├── fonts/               # Saved Google Fonts CSS
│   ├── cars/                # Model photos (see "Assets")
│   ├── 360/<model-id>/      # frame_0.jpg … frame_35.jpg
│   └── videos/racing.mp4    # Racing page video
├── LICENSE
└── README.md
```

## 🚀 Run locally

```bash
git clone https://github.com/Cleopatra-Jaza/mustang-dealership.git
cd mustang-dealership
```

Open `index.html` in your browser, or use the **Live Server** extension in VS Code. Any static server also works:

```bash
npx serve .
# or
python -m http.server 8000
```

## 🌐 Deployment (GitHub Pages)

1. Push the project to the `main` branch.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then select `main` and `/ (root)`.
4. Save. The site goes live at `https://cleopatra-jaza.github.io/mustang-dealership/`.

## 🖼️ Assets

The page code expects these media files, and the site degrades gracefully if any are missing:

| Path | Used by | If missing |
|---|---|---|
| `assets/cars/<model>-<year>.webp` | Collection cards | Neutral "image unavailable" placeholder |
| `assets/cars/image-unavailable.webp` | Placeholder | Inline SVG placeholder |
| `assets/360/<model-id>/frame_0.jpg … frame_35.jpg` | 360° viewer | The model's own card image |
| `assets/hero.mp4` | Racing page | Poster image |

Third-party images, videos and logos may have their own licences. Check them before publishing.

## 🧭 Roadmap

- [x] Multi-page responsive site (home, collection, order, racing, contact)
- [x] Full-screen 3D hero with mouse and scroll interaction
- [x] Synthesised engine sound
- [x] 360° viewer with safe fallbacks
- [x] Model photos added to `assets/cars/`
- [ ] Add 360° frames (`assets/360/<model-id>/frame_0.jpg … frame_35.jpg`)
- [x] Racing video added
- [ ] Replace the 3D silhouette with a licensed `.glb` Mustang model
- [ ] Accessibility audit and Lighthouse pass
- [ ] Add screenshots to this README

## 🤝 Contributing

Suggestions and improvements are welcome. For larger changes please open an issue first.

## 📄 License

Released under the [MIT License](LICENSE). Third-party assets may carry separate licences.

<div align="center">

Built with ❤️ and a love for muscle cars. 🏁

</div>
