# Physics Studio

An interactive, browser-based visualization platform for high-school physics, developed as part of the **AI4Life × Physics** research project. Physics Studio turns core concepts into hands-on classroom demonstrations: adjust a parameter or switch a scenario, and the animation, force and velocity vectors, live readings, formulas, and motion graphs update together.

## Live Demo

Try Physics Studio in your browser: <https://moonwhite-sec.github.io/Physics-Studio/>

## Features

- **19 interactive models** organized by chapter for Compulsory Volumes 1 and 2 of the Chinese high-school physics curriculum. Browse by volume or search by topic.
- **Linked parameters and scenarios** with live sliders, typical-scenario presets, and sub-cases for side-by-side classroom comparisons.
- **Vectors and free-body diagrams**: velocity and force arrows with on-canvas resolution, plus a separate free-body diagram synchronized with the animation.
- **Formulas and motion graphs**: core equations and derivation steps typeset with local KaTeX 0.16.11, alongside live readings and v–t / x–t graphs.
- **Classroom presentation controls**: fullscreen mode, play/pause, single-step playback, speed selection, timeline scrubbing, reset, and trail clearing.
- **Works offline**: every asset is bundled. No installation, build step, backend, or network connection is required.

## Quick Start

Open [`index.html`](index.html) in a modern browser, then choose a model from the Model Center to enter the demonstration workbench.

Alternatively, serve the folder with any static HTTP server. For example, run the following command in the project root:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Included Models

| Volume | Models |
| --- | --- |
| Compulsory Volume 1 (8) | Uniformly Accelerated Linear Motion; Free Fall and Vertical Upward Throw; Pursuit and Meeting; Composition and Resolution of Forces; Dynamic Equilibrium of Forces; Newton's Second Law; Blocks, Planks, and Connected Bodies; Overweight and Weightlessness |
| Compulsory Volume 2 (11) | Conditions for Curvilinear Motion; Boat Crossing a River; Horizontal Projectile Motion; Oblique Projectile Motion; Circular Motion and Centripetal Force; Universal Gravitation and Cosmic Velocities; Satellite Orbit Transfer (Hohmann Transfer); Satellite Pursuit and Docking; Binary Star Systems; Cosmic Velocities (Newton's Cannonball); Law of Conservation of Mechanical Energy |

## Project Structure

```text
.
├── index.html          # Model Center: volume/chapter browsing, filtering, and search
├── lab.html            # Shared demonstration workbench
├── css/                # Theme, home page, and workbench styles
├── js/
│   ├── core.js         # Canvas 2D drawing and math utilities
│   ├── home.js         # Model Center interactions
│   ├── lab.js          # Workbench scheduling and views
│   └── models/         # Model registry, shared helpers, and 19 model modules
└── assets/katex/       # Bundled KaTeX 0.16.11 script, styles, and fonts
```

## Technical Notes

Physics Studio is built with vanilla HTML5, CSS3, and JavaScript. Rendering uses a custom Canvas 2D toolkit, and formulas are typeset with the bundled KaTeX distribution. Each physics model is an independent module. From the current parameters and playback time, the workbench computes a single physical state and derives the canvas, readings, formulas, and graphs from it. AI assisted during development only; it is not part of the runtime experience.

Development-time functional and stability checks have been completed. The platform has not yet been evaluated in continuous real-classroom use.

## Team

- **Project Lead**: He Kaiyu
- **Team Members**: He Kaiyu, Dai Chengze, Xu Huizhong
- **Advisors**: Zheng Zijie, Tang Shi'an
