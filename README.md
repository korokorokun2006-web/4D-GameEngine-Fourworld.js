markdown
# Fourworld.js v4.0.0

**Pure 4D Native WebGL — Standard 4D Game Engine**

Fourworld.js is a zero-dependency, standalone **4-dimensional (X, Y, Z, W) game engine** built directly on native WebGL 1.0/2.0.  
It integrates a 6-plane 4D mathematical rotation engine, a tetrahedral cell polytope library, a Zero-GC real-time 4D hyperplane slicer, 4D-to-3D perspective projection, 4D rigid-body physics (Hypersphere, 4D AABB, and rotation-aware 4D OBB with 4D SAT), 4D spatial audio, and an event-driven scene/plugin architecture into a single file.

👉 **[Launch Live Demo](https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/)**

---

## Table of Contents

1. [Core Architecture & Features](#core-architecture--features)
2. [Installation & Quick Start](#installation--quick-start)
3. [Complete 4D Scene Example](#complete-4d-scene-example)
4. [Interactive Demo Controls](#interactive-demo-controls)
5. [API Reference](#api-reference)
   - [0. Namespace, Events & Plugins (`FW`, `EventEmitter`)](#0-namespace-events--plugins-fw-eventemitter)
   - [1. 4D Math & Transform Engine (`Vector4`, `Euler4D`, `Rotor4D`, `Matrix4D`)](#1-4d-math--transform-engine-vector4-euler4d-rotor4d-matrix4d)
   - [2. 4D Polytopes, Morphing & Serialization (`Polytope`, `MorphPolytope4D`)](#2-4d-polytopes-morphing--serialization-polytope-morphpolytope4d)
   - [3. Hyperplane Slicer, Material4D & WebGL Renderer (`Slicer`, `Material4D`, `Renderer4D`)](#3-hyperplane-slicer-material4d--webgl-renderer-slicer-material4d-renderer4d)
   - [4. Pure 4D Spatial Visualizers (`WSonar4D`, `WEchoTrail`, `Grid4D`, `Particles4D`)](#4-pure-4d-spatial-visualizers-wsonar4d-wechotrail-grid4d-particles4d)
   - [5. 4D Camera, Controls & HUD Projector (`Camera4D`, `Projector`)](#5-4d-camera-controls--hud-projector-camera4d-projector)
   - [6. Game Loop, Physics, Gravity Wells, Audio & HUD (`Entity4D`, `Scene4D`, `Physics4D`, `GravityWell4D`, `Audio4D`, `WAxisRadar`, `DebugHUD4D`, `Tweens`, `Input4D`, `Game`)](#6-game-loop-physics-gravity-wells-audio--hud)
6. [License](#license)

---

## Core Architecture & Features

* **Zero-GC Runtime Design**: Hot paths—including hyperplane slicing, double-quaternion rotation, 4D OBB SAT collision resolution, W-Sonar scanline extraction, W-Echo trails, and 4D particle rendering—operate on pre-allocated `Float32Array` / `Uint8Array` / `Int32Array` scratch buffers with dynamic VBO expansion to eliminate garbage collection stalls.
* **True 6-Plane 4D Rotations (`SO(4)`)**: Supports both `FW.Euler4D` across all six orthogonal planes (`XY`, `XZ`, `YZ`, `XW`, `YW`, `ZW`) and `FW.Rotor4D` double-quaternion representations ($v' = q_L v q_R^{-1}$) with spherical linear interpolation (`slerp`).
* **10 Built-in 4D Polytope Generators**: Every 4D solid is decomposed into indexed tetrahedral cells (`4` vertices per tetrahedron) with outward 4D unit normals (`normals4D`) and `boundingRadius4D` for fast hyperplane culling.
* **Dual 4D Rendering Modes**:
  * `'slice'`: Intersects 4D tetrahedral cells against the camera's tilted 3D hyperplane ($R_{\text{cam}} \cdot (0,0,0,1)^T$) to produce exact 3D cross-sectional meshes in real time.
  * `'perspective4D'`: Projects all tetrahedral faces from 4D into 3D space using W-axis focal perspective (`wFocalLength`).
* **4D Depth & Spatial Cues**:
  * **Spectral W-Shading**: Smoothly interpolates fragment colors between `coolColor` ($-\Delta W$), `baseColor` ($\Delta W = 0$), and `warmColor` ($+\Delta W$), combined with 3D Fresnel rim lighting and slice-edge highlights.
  * **W-Ghost Holograms**: Renders translucent cross-sectional projections of off-slice entities within `ghostRange`.
  * **W-Shadow Projection**: Projects directional 4D shadows onto the active camera hyperplane along `renderer.lightDir4D`.
  * **W-Sonar & W-Echo**: Expanding 4D hyperspherical sonar pulses and W-axis movement afterimage trails.
* **4D Rigid-Body Physics & Raycasting**: Fixed 60Hz substep integrator supporting 4D gravity, `GravityWell4D` fields (`attract`, `repel`, `warpW`), 4D impulse resolution, triggers, and `raycast4D` across Hyperspheres, 4D AABBs, and rotation-aware 4D OBBs.
* **4D Spatial Audio (`Audio4D`)**: Synthesizes Web Audio API tones modulated by 4D Euclidean distance attenuation ($d_{4D}$) and $|\Delta W|$ low-pass frequency cutoff.

---

## Installation & Quick Start

### 1. Project Setup

Place `fourworld.js` and your `index.html` in the same directory:

```text
project-root/
├── index.html
├── fourworld.js
└── README.md
```

### 2. Import Options

**ES Module (`<script type="module">`)**:
```javascript
import { FW, Fourworld } from './fourworld.js';
```

**Global Namespace (`globalThis` / `window`)**:
`FW` and `Fourworld` are automatically attached to `globalThis` and `window`.

### 3. Run Locally

Because ES Modules require HTTP(S), serve the directory with any static web server:

```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .
```

Open `http://localhost:8000` locally, or test immediately online via the **[Live Demo](https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/)**.

---

## Complete 4D Scene Example

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Fourworld.js v4.0.0 Example</title>
  <style>
    html, body, canvas { margin: 0; width: 100%; height: 100%; display: block; background: #070a14; }
  </style>
</head>
<body>
  <canvas id="gl-canvas"></canvas>
  <script type="module">
    import { FW } from './fourworld.js';

    const canvas = document.getElementById('gl-canvas');
    const game = new FW.Game(canvas, {
      gravity: new FW.Vector4(0, 0, 0, 0)
    });
    game.enableDebugHUD();

    const scene = new FW.Scene4D();
    scene.showGrid = true;
    scene.showWShadows = true;
    scene.echoTrail = new FW.WEchoTrail({ maxEchoes: 8, wThreshold: 0.25, echoLife: 1.2 });

    scene.camera.position.set(0, 1.8, 7.5, 0);
    scene.camera.target.set(0, 0, 0, 0);
    scene.camera.attachControls(game.input, { moveSpeed: 5.5, wSpeed: 3.0 });

    // Create a Tesseract (8-cell) with W-Ghost hologram support
    const tesseract = new FW.Entity4D(
      FW.Polytope.createTesseract(1.7),
      new FW.Material4D({
        baseColor: [0.25, 0.75, 1.0],
        coolColor: [0.1, 0.4, 1.0],
        warmColor: [1.0, 0.3, 0.6],
        ghostRange: 3.0,
        ghostOpacity: 0.22,
        castWShadow: true
      })
    );
    tesseract.collider = FW.Physics4D.createOBB4DCollider(new FW.Vector4(0.85, 0.85, 0.85, 0.85), 1.0, 0.6);
    scene.addObject(tesseract);

    // Create a real-time dimensional morph between a Pentachoron (5-cell) and Hexecontachoron (600-cell)
    const morpher = new FW.MorphPolytope4D(
      FW.Polytope.createPentachoron(1.6),
      FW.Polytope.createHexecontachoron(1.3),
      { speed: 0.35, loop: true }
    );
    const morphEntity = new FW.Entity4D(morpher.polytope);
    morphEntity.position.set(0, 0.5, -3.5, 0.7);
    scene.addObject(morphEntity);

    // Add a 4D Gravity Well
    const well = new FW.GravityWell4D({
      position: new FW.Vector4(0, 0, 0, 0),
      strength: 6.0,
      radius: 10.0,
      mode: 'attract'
    });
    game.physics.addGravityWell(well);

    scene.on('update', (dt) => {
      tesseract.rotation.xw += 0.55 * dt;
      tesseract.rotation.yz += 0.35 * dt;

      morpher.update(dt);
      morphEntity.rotation.xw += 0.45 * dt;
      morphEntity.rotation.zw -= 0.35 * dt;

      if (game.input.isDown('Enter')) {
        scene.sonar.pulse(scene.camera.position, 7.5, 16.0, [0.25, 0.95, 1.0]);
        game.audio.playTone4D(scene.camera.position, scene.camera, { freq: 520, duration: 0.3 });
      }
    });

    game.setScene(scene);
    game.start();
  </script>
</body>
</html>
```

---

## Interactive Demo Controls

| Key / Input | Action |
| :--- | :--- |
| **W / A / S / D** or **Arrow Keys** | Move horizontally in 3D (`X` / `Z` axes) |
| **Space / E** | Move up (`+Y` axis) |
| **Q** | Move down (`-Y` axis) |
| **R / F** or **Mouse Wheel** | Traverse the **4th Dimension (`W` axis)** |
| **Mouse Drag** (or 1-Finger Touch) | Rotate 3D camera view (`XZ` yaw / `YZ` pitch) |
| **Shift + Drag** or **I / J / K / L** | Tilt the 4D slice hyperplane (`XW` / `YW` planes) |
| **Two-Finger Pinch** (Touch) | Traverse the **4th Dimension (`W` axis)** |
| **P** | Toggle projection mode (`slice` / `perspective4D`) |
| **Enter** | Emit a 4D `WSonar4D` hyperspherical pulse |

---

## API Reference

### 0. Namespace, Events & Plugins (`FW`, `EventEmitter`)

* **`FW.VERSION`**: `'4.0.0'`
* **`FW.EPSILON`**: `1e-6`
* **`FW.use(plugin, options)`**: Registers a plugin function `plugin(FW, options)` or plugin object `{ name?, install(FW, options), onGameInit?(game), onSceneEnter?(scene, game), onUpdate?(dt, game) }`.
* **`FW.EventEmitter`**: Lightweight zero-allocation event emitter mixed into `Scene4D`, `Entity4D`, `Renderer4D`, and `Game`.
  * Methods: `.on(event, fn)`, `.once(event, fn)`, `.off(event, fn)`, `.emit(event, a1, a2, a3)`, `.removeAllListeners()`, `FW.EventEmitter.mixin(Ctor)`.

---

### 1. 4D Math & Transform Engine (`Vector4`, `Euler4D`, `Rotor4D`, `Matrix4D`)

* **`new FW.Vector4(x = 0, y = 0, z = 0, w = 0)`**
  * Methods: `set(x, y, z, w)`, `copy(v)`, `clone()`, `add(v)`, `sub(v)`, `scale(s)`, `dot(v)`, `lengthSq()`, `length()`, `distanceToSq(v)`, `distanceTo(v)`, `normalize()`, `lerp(v, t)`, `equals(v, eps)`, `toArray(out, offset)`.
* **`new FW.Euler4D(xy = 0, xz = 0, yz = 0, xw = 0, yw = 0, zw = 0)`**
  * Represents angles in radians across all 6 orthogonal 4D rotation planes.
  * Methods: `set(xy, xz, yz, xw, yw, zw)`, `copy(e)`, `clone()`, `toMatrix4D(out)`, `toRotor4D(out)`.
* **`new FW.Rotor4D()`**
  * Double-quaternion representation $(q_L, q_R)$ of a 4D $SO(4)$ rotation ($v' = q_L v q_R^{-1}$).
• Methods: identity(), copy(r), clone(), normalize(), fromPlaneAngle(plane, angle), multiply(b), fromEuler4D(e), slerp(b, t), rotateVector4(v, out), toMatrix4D(out).
• new FW.Matrix4D()
	• Column-major Float32Array(16) 4x4 matrix for 4D rotations and 3D view/projection matrices.
	• Methods: identity(), copy(m), clone(), multiplyMatrices(a, b), multiply(m), makeRotationPlane(plane, angle), fromEuler4D(euler), transformVector4(v, out), transformVector4Transposed(v, out), makePerspective(fovRad, aspect, near, far), makeLookAt(eye, target, up), transpose().

- **FW.Matrix4D**: 4x4 matrix for 4D rotations and 3D view/projection (`identity()`, `copy()`, `multiply()`, `makePerspective()`, etc.)
- **Polytope & MorphPolytope4D**: 4D polytope generators (Tesseract, Pentachoron, Hypersphere, etc.) and Zero-GC real-time dimensional morphing (`createTesseract()`, `merge()`, `setProgress()`, etc.)
- **Slicer, Material4D & Renderer4D**: 4D hyperplane slicer, 4D spectral material settings, and native WebGL 4D renderer (`slicePolytope()`, `renderObjects()`, etc.)
- **Visualizers**: 4D hyperspherical sonar (`WSonar4D`), W-axis afterimage trail (`WEchoTrail`), 4D reference grid (`Grid4D`), and 4D particle system (`Particles4D`)
- **Camera4D & Projector**: 4D camera controls, 6-plane rotation matrices, and 4D world-to-screen HUD projection (`toScreen()`)
- **Game Loop, Physics & HUD**: `Entity4D`, `Scene4D`, 4D gravity wells (`GravityWell4D`), `Physics4D` with 4D collision resolution & raycasting, 4D spatial audio, W-axis radar, debug HUD, tweens, and input management

---

## License

MIT License — Copyright (c) 2026 Fourworld.js Contributors
