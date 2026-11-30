# Fourworld.js v4.0.0

**Pure 4D Native WebGL — Standard 4D Game Engine**

Fourworld.js is a zero-dependency **4-dimensional (X, Y, Z, W) game engine** powered by pure native WebGL 1.0/2.0.  
It packs real-time 4D hyperplane slicing, 4D-to-3D perspective projection, 6-plane rotations, 4D rigid-body physics, 4D spatial audio, and a Zero-GC (zero garbage collection) runtime architecture into a single standalone file.

👉 **[Launch Live Demo](https://korokorokun2006-web/4D-GameEngine-Fourworld.js/index.html)**

---

## Features

* **4D Math & Rotation Engine (`Vector4`, `Euler4D`, `Rotor4D`, `Matrix4D`)**
  * Full support for all **6 orthogonal rotation planes (XY, XZ, YZ, XW, YW, ZW)** in 4D Euclidean space.
  * Double-quaternion rotors (`Rotor4D`) with SLERP interpolation to prevent gimbal lock.
* **4D Polytope Generators & Morphing (`Polytope`, `MorphPolytope4D`)**
  * Represents every 4D solid as an indexed mesh of tetrahedral cells.
  * **Built-in Generators**:
    * `createTesseract` — 8-cell / Hypercube
    * `createPentachoron` — 5-cell / 4D Simplex
    * `createHexadecachoron` — 16-cell / 4D Cross-Polytope
    * `createIcositetrachoron` — 24-cell
    * `createHexecontachoron` — 600-cell / Tetraplex
    * `createHypersphere` — 3-sphere ($S^3$)
    * `createCliffordTorus` — Clifford Torus ($S^1 \times S^1$)
    * `createDuocylinder` — Duocylinder ($D^2 \times D^2$)
    * `createSpherinder` — Spherinder ($S^2 \times I$)
    * `createHyperprism` — Extrudes any 3D triangle mesh along the W-axis into a 4D hyperprism
  * Real-time topology-aligned dimensional morphing (`MorphPolytope4D`) and JSON serialization (`toJSON` / `fromJSON`).
* **Zero-GC Hyperplane Slicer & Native WebGL Renderer (`Slicer`, `Renderer4D`)**
  * **Slice Mode**: Real-time cross-sectional slicing of 4D solids against arbitrary tilted 4D camera hyperplanes.
  * **Perspective4D Mode**: Full 4D-to-3D perspective projection using `wFocalLength`.
  * **W-Ghost & W-Shadow**: Holographic ghost rendering for off-slice entities and 4D directional shadow projection onto the active W-hyperplane.
* **4D Spatial Visualizers (`WSonar4D`, `WEchoTrail`, `Grid4D`, `Particles4D`, `WAxisRadar`)**
  * **W-Sonar**: Expanding 4D hyperspherical sonar pulses that reveal wireframe scanlines of objects hidden in other W-slices.
  * **W-Echo**: Afterimage wireframe trails left behind when traversing the W-axis.
  * **W-Axis Radar**: 2D canvas HUD displaying all scene entities' relative W-coordinates.
* **4D Physics & Spatial Audio (`Physics4D`, `GravityWell4D`, `Audio4D`)**
  * 4D collision detection, impulse resolution, triggers, and 4D raycasting (`raycast4D`) for **Hyperspheres**, **4D AABBs**, and rotation-aware **4D OBBs (4D SAT)**.
  * 4D Gravity Wells (`GravityWell4D`) supporting attraction, repulsion, and W-axis dimensional warping.
  * Web Audio API spatializer with 4D Euclidean distance attenuation ($d_{4D}$) and $|\Delta W|$ low-pass filtering.

---

## Quick Start

1. Place `fourworld.js` and `index.html` in the same directory.
2. Start a local HTTP server (required for ES Modules) and open `index.html` in your browser:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (npx)
npx serve .
```

Visit `http://localhost:8000` locally, or try it immediately in your browser via **[Live Demo](https://github.io)**.

---

## Basic Usage

```html
<canvas id="gl-canvas"></canvas>
<script type="module">
  import { FW } from './fourworld.js';

  const canvas = document.getElementById('gl-canvas');
  const game = new FW.Game(canvas, {
    gravity: new FW.Vector4(0, 0, 0, 0)
  });
  game.enableDebugHUD();

  const scene = new FW.Scene4D();
  scene.camera.position.set(0, 1.5, 6, 0);
  scene.camera.attachControls(game.input);

  // Create and add a 4D Tesseract (Hypercube)
  const tesseract = new FW.Entity4D(
    FW.Polytope.createTesseract(1.6),
    new FW.Material4D({ ghostRange: 2.5 })
  );
  scene.addObject(tesseract);

  // Rotate across 4D planes every frame
  scene.on('update', (dt) => {
    tesseract.rotation.xw += 0.6 * dt;
    tesseract.rotation.yz += 0.4 * dt;
  });

  game.setScene(scene);
  game.start();
</script>
```

---

## Demo Controls

| Key / Input | Action |
| :--- | :--- |
| **W / A / S / D** or **Arrow Keys** | Move horizontally in 3D (X / Z) |
| **Space / E** | Move up (+Y) |
| **Q** | Move down (-Y) |
| **R / F** or **Mouse Wheel** | Traverse the **W-Axis** (4D slice position) |
| **Mouse Drag** | 3D camera look rotation |
| **Shift + Drag** or **I / J / K / L** | 4D hyperplane tilt rotation (XW / YW) |
| **P** | Toggle projection mode (`slice` / `perspective4D`) |
| **Enter** | Emit a W-Sonar pulse |

---

## License

MIT License — Copyright (c) 2026 Fourworld.js Contributors
