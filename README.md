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
- **Responsive on phones, tablets, and computers**: adaptive three-column or tabbed workspaces, touch-friendly controls, readable formulas, and a landscape full-screen theater mode for phones.
- **Works offline**: every asset is bundled. No installation, build step, backend, or network connection is required.

## Quick Start

Open [`index.html`](index.html) in a modern browser, then choose a model from the Model Center to enter the demonstration workbench.

Alternatively, serve the folder with any static HTTP server. For example, run the following command in the project root:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Using on Different Devices

- **Desktop and laptop, plus landscape tablets:** the workbench shows parameters, the live canvas, and readings/free-body diagrams/formulas side by side. Full-screen mode gives the canvas and playback controls the whole window.
- **Phones and portrait tablets:** a bottom workspace bar switches between **Demo**, **Parameters & Scenarios**, and **Data & Formulas**. Every function remains available, including sliders, case presets, live readings, graphs, free-body diagrams, lesson cards, and formula steps. Panels scroll independently and use the full screen width.
- **Landscape full-screen on phones:** tap the full-screen icon in the workbench. On supported mobile browsers, full-screen requests landscape orientation automatically. If the browser cannot lock orientation, an on-screen guide asks you to rotate the device; in landscape the canvas fills the stage and only the exit control and compact playback strip remain. Tap **Exit Full Screen** to return to the workspace.
- **Reading formulas on small screens:** the formula derivation dialog opens as a full-screen sheet on phones with a fixed header. Fractions and multi-step equations keep their KaTeX layout; when an equation is wider than its card, swipe horizontally inside that card. Help dialogs and controls respect device safe areas and enlarge touch targets.

Screenshots and layout checks are performed at desktop, tablet portrait/landscape, phone portrait/landscape, and compact-phone viewports. Real-device browser support for automatic orientation lock varies by platform; the rotate guide and exit button provide the manual fallback.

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

Physics Studio is built with vanilla HTML5, CSS3, and JavaScript. Rendering uses a custom Canvas 2D toolkit, and formulas are typeset with the bundled KaTeX distribution. Each physics model is an independent module. From the current parameters and playback time, the workbench computes a single physical state and derives the canvas, readings, formulas, and graphs from it. The responsive layout uses fluid `minmax()` grids, mobile/tablet workspace tabs, dynamic viewport units, safe-area insets, and canvas re-measurement after resize, rotation, and full-screen changes. Narrow-canvas annotations in selected models adjust their positions so labels remain legible. AI assisted during development only; it is not part of the runtime experience.

Development-time functional and stability checks have been completed. The platform has not yet been evaluated in continuous real-classroom use.

## Team

- **Project Lead**: He Kaiyu
- **Team Members**: He Kaiyu, Dai Chengze, Xu Huizhong
- **Advisors**: Zheng Zijie, Tang Shi'an
