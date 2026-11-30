# Fourworld.js V4.0.0

**Pure 4D Native WebGL Game Engine — Zero Dependencies, Zero-GC Architecture (v4.0.0)**

[![Live Demo](https://shields.io)](https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/fourworld.js/)
[![License: MIT](https://shields.io)](./LICENSE)

Fourworld.js is a self-contained, standard 4-dimensional game engine built natively on WebGL and the Web Audio API. Unlike 3D engines that simulate 4D through simple wireframe projections, Fourworld.js decomposes true 4D polytopes into tetrahedral cells, slices them in real time against an arbitrarily tilted 4D camera hyperplane, and renders solid 3D cross-sections with 4D lighting, spectral W-shifting, 4D rigid-body physics, and 4D spatial audio.

---

## Live Interactive Demo

Try Fourworld.js directly in your browser with zero installation:

👉 **[Launch 4D Interactive Playground (`https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/fourworld.js/`)](https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/fourworld.js/)**

*(Includes real-time polytope switching, 600-Cell, Clifford Torus, 4D dimensional morphing, hyperplane tilt controls, `perspective4D` mode, W-Sonar pulses, W-Shadows, W-Echo trails, and 4D spatial audio.)*

---

## Core Features

- **Pure 4D Math & SO(4) Rotations**:
  - 4-component Euclidean vectors (`FW.Vector4`), 6-plane Euler angles (`XY, XZ, YZ, XW, YW, ZW`), and gimbal-lock-free double-quaternion rotors (`FW.Rotor4D`) with SLERP interpolation.
- **Complete 4D Observer Camera (`FW.Camera4D`)**:
  - **6-Plane Orientation & Hyperplane Tilt**: Rotating the camera in `XW`, `YW`, or `ZW` tilts the active slice hyperplane normal in real time (`getSliceNormal()`), revealing completely different 3D cross-sections of the same 4D object.
  - **Dual Projection Modes (`projectionMode`)**: Switch seamlessly between `'slice'` (hyperplane cross-section) and `'perspective4D'` (full 4D-to-3D perspective projection via `wFocalLength`).
  - **Built-in Damped 4D Controller (`attachControls`)**: One-line setup for 3D look, 4D hyperplane tilt (`Shift+Drag` or `I/J/K/L`), W-slice travel (`Wheel` or `R/F`), and 6-axis + W-axis movement (`WASD + QE + RF`).
- **Zero-GC Hyperplane Slicer (`FW.Slicer`)**:
  - Real-time tetrahedral hyperplane intersection using pre-allocated `Float32Array` pools to prevent garbage collection stutters at 60Hz+.
- **Native 4D Polytope Generators, Morphing & Serialization (`FW.Polytope`)**:
  - **Regular & Uniform 4D Solids**: Pentachoron (5-cell), Tesseract (8-cell), Hexadecachoron (16-cell), Icositetrachoron (24-cell), Hexecontachoron (600-cell), and Hypersphere (S³).
  - **4D Topological Primitives**: Clifford Torus (`createCliffordTorus`), Duocylinder (`createDuocylinder`), Spherinder (`createSpherinder`), and generic 3D-to-4D W-extrusion (`createHyperprism`).
  - **4D Dimensional Morphing (`FW.MorphPolytope4D`)**: Real-time Zero-GC vertex interpolation and 4D normal recalculation between two distinct 4D polytopes.
  - **Merging & JSON Serialization**: Combine multiple polytopes (`Polytope.merge`) and save/load custom 4D assets via `toJSON()` / `fromJSON()`.
- **4D Spatial Perception Systems**:
  - **W-Sonar (`FW.WSonar4D`)**: Emits expanding 4D hyperspherical scan waves (`pulse`) that reveal wireframe contours of hidden objects in other W-slices.
  - **W-Shadow Projection (`renderWShadows`)**: Projects 4D shadows of objects floating in other W-coordinates onto the active hyperplane along `lightDir4D`.
  - **W-Echo Trail (`FW.WEchoTrail`)**: Leaves fading 3D cross-sectional afterimages behind as the camera moves along the W-axis.
  - **W-Ghost Holograms & W-Axis Radar (`FW.WAxisRadar`)**: Renders semi-transparent silhouettes of nearby out-of-slice objects and a 2D HUD radar showing entity W-coordinates.
- **Rotation-Aware 4D Physics & Gravity Wells (`FW.Physics4D`)**:
  - Substepped 4D rigid-body solver with `Hypersphere`, `AABB4D`, and rotation-tracking `OBB4D` (4D SAT) colliders, triggers, `raycast4D`, and `FW.GravityWell4D` spatial fields (`attract`, `repel`, `warpW`).
- **4D Spatial Audio (`FW.Audio4D`)**:
  - Procedural Web Audio synthesizer featuring 4D Euclidean distance attenuation and `|ΔW|` low-pass frequency muffling.
- **Extensible Architecture & Developer Experience**:
  - Built-in `FW.EventEmitter`, plugin system (`FW.use`), real-time `FW.DebugHUD4D`, WebGL context loss recovery, and complete `dispose()` lifecycle cleanup.

---

## Quick Start

### 1. Project Structure

```text
your-project/
├── index.html
├── fourworld.js
├── README.md
└── LICENSE
```

### 2. Minimal Example

```html
<canvas id="canvas" style="width: 100vw; height: 100vh; display: block;"></canvas>
<script type="module">
  import { FW } from './fourworld.js';

  const game = new FW.Game(document.getElementById('canvas'));
  game.enableDebugHUD();

  const scene = new FW.Scene4D();
  scene.showWShadows = true;
  scene.echoTrail = new FW.WEchoTrail();
  scene.camera.attachControls(game.input);

  // Create a 4D Tesseract (Hypercube)
  const tesseract = new FW.Entity4D(FW.Polytope.createTesseract(1.6));
  scene.addObject(tesseract);

  scene.onUpdate = (dt) => {
    // Rotate simultaneously in 3D (XZ) and 4D (XW, YW) planes
    tesseract.rotation.xz += dt * 0.5;
    tesseract.rotation.xw += dt * 0.8;
    tesseract.rotation.yw += dt * 0.4;

    if (game.input.isDown('Space')) {
      scene.sonar.pulse(scene.camera.position, 6.0, 12.0);
    }
  };

  game.setScene(scene);
  game.start();
</script>
```

---

## Default Controls (`Camera4D.attachControls`)

| Input | Action |
| :--- | :--- |
| **`W` / `A` / `S` / `D`** | Move in 3D space (X / Z axes) |
| **`Q` / `E`** | Move down / up (Y axis) |
| **`R` / `F` or `Mouse Wheel`** | Shift camera hyperplane along the 4th dimension (**W-axis**) |
| **`Mouse Drag` / `Touch`** | Rotate 3D camera view |
| **`Shift + Drag` or `I` / `J` / `K` / `L`** | Tilt 4D camera hyperplane (`XW` / `YW` rotation planes) |

---

## Core API Reference

| Class / Namespace | Description |
| :--- | :--- |
| `FW.Vector4` | 4D Euclidean vector `(x, y, z, w)` with dot product, distance, lerp, and normalization. |
| `FW.Euler4D` / `FW.Rotor4D` | 6-plane 4D angles and double-quaternion SO(4) rotation with SLERP. |
| `FW.Matrix4D` | Column-major 4x4 transformation and 3D view/projection matrix. |
| `FW.Polytope` | Indexed tetrahedral 4D solid (`createTesseract`, `createPentachoron`, `createHexadecachoron`, `createIcositetrachoron`, `createHexecontachoron`, `createHypersphere`, `createCliffordTorus`, `createDuocylinder`, `createSpherinder`, `createHyperprism`, `merge`, `toJSON`, `fromJSON`). |
| `FW.MorphPolytope4D` | Zero-GC real-time vertex & 4D normal interpolator between two polytopes. |
| `FW.Slicer` | Zero-GC hyperplane slicer and 4D perspective projector. |
| `FW.Renderer4D` | Native WebGL 1.0/2.0 renderer with two-pass opaque/transparent sorting, W-Ghost, and W-Shadow rendering. |
| `FW.Material4D` | Spectral W-color mapping, Fresnel rim glow, opacity, W-Ghost, and W-Shadow flags. |
| `FW.Camera4D` | 4D observer camera with 6-plane tilt, `slice` / `perspective4D` modes, `shake4D`, and `attachControls`. |
| `FW.WSonar4D` | 4D hyperspherical sonar wave emitter and wireframe scanline renderer. |
| `FW.WEchoTrail` | Ring-buffer 3D cross-sectional afterimage trail along the W-axis. |
| `FW.Physics4D` | 4D collision detection (`hypersphere`, `aabb4d`, `obb4d`), impulse solver, triggers, and `raycast4D`. |
| `FW.GravityWell4D` | 4D spatial force field supporting attraction, repulsion, and W-axis warping (`warpW`). |
| `FW.Audio4D` | Procedural Web Audio synthesizer with 4D distance attenuation and `|ΔW|` low-pass filtering. |
| `FW.WAxisRadar` | 2D Canvas overlay displaying entity positions along the W-axis. |
| `FW.DebugHUD4D` | Lightweight real-time telemetry HUD (FPS, tetrahedra, triangles, 4D position, 6-plane angles). |
| `FW.Game` / `FW.Scene4D` | Fixed-60Hz update accumulator, scene stack, plugin hooks (`FW.use`), and `dispose()` cleanup. |

---

## Universal Module Support

Fourworld.js v4.0.0 works out of the box in ES Modules, standard `<script>` tags, and Node.js environments:

```javascript
// ES Modules
import { FW, Fourworld } from './fourworld.js';

// Browser Global (<script src="fourworld.js"></script>)
const vec = new window.FW.Vector4(1, 2, 3, 4);
```

---

## Running Locally

Serve the directory using any local HTTP server:

```bash
# Python
python3 -m http.server 8080

# Node.js
npx serve .
```

Then open `http://localhost:8080` in a WebGL-capable browser.

---

## License

MIT License — see [LICENSE](./LICENSE) for full terms.
