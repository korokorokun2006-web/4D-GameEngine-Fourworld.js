# Fourworld.js v4.0.0

**Pure 4D Native WebGL — Standard 4D Game Engine**

Fourworld.js is a zero-dependency, standalone **4-dimensional (X, Y, Z, W) game engine** built directly on native WebGL 1.0/2.0.  
It integrates a 6-plane 4D mathematical rotation engine, a tetrahedral cell polytope library, a Zero-GC real-time 4D hyperplane slicer, 4D-to-3D perspective projection, 4D rigid-body physics (Hypersphere, 4D AABB, and rotation-aware 4D OBB with 4D SAT), 4D spatial audio, and an event-driven scene/plugin architecture into a single file.

<a href="https://digivated.com/projects/listing/3dd56205-ccd3-46df-a73c-7db6c46ece7e" data-digivated-project="3dd56205-ccd3-46df-a73c-7db6c46ece7e" target="_blank" rel="noopener">
  <img src="https://digivated.com/badge/3dd56205-ccd3-46df-a73c-7db6c46ece7e?theme=dark" alt="Featured on Digivated" width="250" height="54">
</a>

👉 **[Launch Live Demo](https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/)**

### 🎥 Gameplay Video / プレイ動画
[[https://img.youtube.com/vi/xWTLS6cz6TA/maxresdefault.jpg]](https://youtu.be/xWTLS6cz6TA)

👉 **Watch on YouTube:** https://youtu.be/xWTLS6cz6TA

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
* **4D Spatial Audio (`Audio4D`)**: Synthesizes Web Audio API tones modulated by 4D Euclidean distance attenuation ($d_{4D}$) and $\vert{}\Delta W\vert{}$ low-pass frequency cutoff.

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

---

### 2. 4D Polytopes, Morphing & Serialization (`Polytope`, `MorphPolytope4D`)

* **`new FW.Polytope(vertices, tetrahedra, normals4D)`**
  * Stores 4D solids as packed `Float32Array` vertices (`x, y, z, w`), indexed tetrahedral cells (`Uint16Array|Uint32Array`, 4 indices each), outward 4D unit `normals4D`, and `boundingRadius4D`.
  * Properties: `vertices`, `vertexCount`, `tetrahedra`, `tetraCount`, `normals4D`, `boundingRadius4D`.
  * Methods: `recomputeBoundingRadius()`, `merge(other, otherTransform)`, `toJSON()`.
  * Static Generators & Utilities:
    * `FW.Polytope.createTesseract(size = 1)`: 8-cell / Hypercube (40 tetrahedra).
    * `FW.Polytope.createPentachoron(size = 1)`: 5-cell / 4D Simplex (5 tetrahedra).
    * `FW.Polytope.createHexadecachoron(size = 1)`: 16-cell / 4D Cross-Polytope (16 tetrahedra).
    * `FW.Polytope.createIcositetrachoron(size = 1)`: 24-cell (96 tetrahedra).
    * `FW.Polytope.createHypersphere(radius = 1, segments = 4)`: 3-sphere ($S^3$) tetrahedral boundary shell.
    * `FW.Polytope.createCliffordTorus(majorRadius = 0.7, minorRadius = 0.7, uSegments = 16, vSegments = 16, thickness = 0.14)`: 4D Clifford Torus ($S^1 \times S^1$).
    * `FW.Polytope.createDuocylinder(radius1 = 0.75, radius2 = 0.75, segments1 = 14, segments2 = 14)`: 4D Duocylinder ($D^2 \times D^2$).
    * `FW.Polytope.createSpherinder(radius = 0.75, heightW = 1.2, segments = 12)`: 4D Spherinder ($S^2 \times I$).
    * `FW.Polytope.createHexecontachoron(size = 1)`: 600-cell / Tetraplex (120 vertices, 600 regular tetrahedra).
    * `FW.Polytope.createHyperprism(baseVertices3D, baseIndices3D, heightW = 1, capped = true)`: Extrudes any 3D triangle mesh along the W-axis.
    * `FW.Polytope.merge(polytopes, transforms)`: Merges multiple polytopes with optional `{ position, rotation, scale }` transforms.
    * `FW.Polytope.computeTetraNormals(vertices, tetrahedra)`, `FW.Polytope.computeTetraNormalsInto(vertices, tetrahedra, outNormals)`, `FW.Polytope.fromJSON(json)`.
* **`new FW.MorphPolytope4D(polyA, polyB, options)`**
  * Real-time Zero-GC dimensional morphing between two polytopes.
  * Options: `{ progress = 0, speed = 0, loop = false }`.
  * Properties: `progress`, `speed`, `loop`, `polytope`.
  * Methods: `setProgress(t)`, `update(dt)`.

---

### 3. Hyperplane Slicer, Material4D & WebGL Renderer (`Slicer`, `Material4D`, `Renderer4D`)

* **`new FW.Slicer(maxTriangles = 16384)`**
  * Zero-GC 4D hyperplane slicer and 4D perspective projector with automatic buffer expansion.
  * Properties: `maxTriangles`, `stride` (`9` floats per vertex: `pos(3) + normal4D(4) + rimFactor(1) + deltaW(1)`), `vertexBuffer`, `vertexCount`, `bufferResized`.
  * Methods: `begin()`, `slicePolytope(polytope, rotMatrix, position, scale, wCameraOrCamera)`.
* **`new FW.Material4D(options)`**
  * 4D spectral material parameters for GLSL rendering, W-Ghost holograms, and W-Shadows.
  * Options / Properties: `baseColor` (`[0.35, 0.72, 1.0]`), `coolColor` (`[0.1, 0.55, 1.0]`), `warmColor` (`[1.0, 0.35, 0.65]`), `rimColor` (`[0.6, 0.95, 1.0]`), `rimPower` (`2.2`), `rimIntensity` (`1.35`), `wRange` (`2.5`), `opacity` (`0.92`), `ambient` (`0.25`), `ghostRange` (`0.0`), `ghostOpacity` (`0.18`), `castWShadow` (`true`).
* **`new FW.Renderer4D(canvas, options)`** *(mixes in `FW.EventEmitter`)*
  * Native WebGL 1.0/2.0 4D renderer with two-pass opaque/transparent sorting, W-Ghost projection, W-Shadow hyperplane projection, dynamic VBO resizing, and context lost/restored handling.
  * Options: `{ alpha = false, antialias = true, clearColor = [0.03, 0.04, 0.08, 1.0], lightDir4D, maxTriangles = 16384, wShadowRange = 4.5, wShadowOpacity = 0.22 }`.
  * Properties: `canvas`, `gl`, `clearColor`, `lightDir4D`, `slicer`, `defaultMaterial`, `wShadowRange`, `wShadowOpacity`, `contextLost`, `stats` (`{ triangles, activeTetrahedra, drawCalls }`).
  * Methods: `setSize(width, height)`, `clear()`, `renderGrid(grid, camera)`, `renderLines(buffer, vertCount, camera, additive = false)`, `renderObjects(objects, camera)`, `renderWShadows(objects, camera)`, `renderParticles(particles, camera)`, `dispose()`.
  * Events: `'contextlost'`, `'contextrestored'`.

---

### 4. Pure 4D Spatial Visualizers (`WSonar4D`, `WEchoTrail`, `Grid4D`, `Particles4D`)

* **`new FW.WSonar4D(options)`**
  * 4D hyperspherical sonar system emitting expanding waves that reveal wireframe scanline contours of off-slice objects.
  * Options / Properties: `maxWaves` (`16`), `bandWidth` (`0.45`), `maxLineVertices` (`16384`), `lineBuffer`.
  * Methods: `pulse(origin, speed = 6.0, maxRadius = 14.0, color = [0.2, 0.9, 1.0])`, `update(dt)`, `buildScanlines(entities)`, `render(renderer, entities, camera)`.
* **`new FW.WEchoTrail(options)`**
  * W-axis hyperplane afterimage trail capturing 3D cross-sectional wireframe slices as the camera traverses W.
  * Options / Properties: `maxEchoes` (`10`), `maxVertsPerEcho` (`2048`), `wThreshold` (`0.25`), `echoLife` (`1.1`), `color` (`[0.45, 0.85, 1.0]`).
  * Methods: `update(dt, camera, entities)`, `capture(camera, entities)`, `render(renderer, camera)`, `clear()`.
* **`new FW.Grid4D(options)`**
  * 4D reference spatial grid rendered with `gl.LINES` whose intensity and hue shift by W-distance from the camera.
  * Options / Properties: `size` (`10`), `divisions` (`10`), `wLayers` (`3`), `wSpacing` (`1.5`), `y` (`-1.5`), `maxVertices`, `buffer`.
  * Methods: `build(cameraW)`.
* **`new FW.Particles4D(maxParticles = 2048)`**
  * Zero-GC 4D particle system rendered with additive `gl.POINTS` when crossing the camera's W-hyperplane.
  * Properties: `maxParticles`, `sliceThickness` (`1.2`), `activeCount`, `renderBuffer`.
  * Methods: `spawn(x, y, z, w, vx, vy, vz, vw, life = 1.0, size = 0.12, color)`, `burst(origin, count = 48, speed = 3.0, color)`, `update(dt, damping)`, `buildRenderBuffer(cameraW)`.

---

### 5. 4D Camera, Controls & HUD Projector (`Camera4D`, `Projector`)

* **`new FW.Camera4D(options)`**
  * Manages 3D perspective/view, 6-plane 4D orientation (`Euler4D` / `Rotor4D`), hyperplane tilt, `projectionMode` (`'slice' | 'perspective4D'`), 4D camera shake, and damped 4D controls.
  * Options / Properties: `position`, `target`, `up`, `rotation`, `rotor`, `projectionMode` (`'slice'`), `wFocalLength` (`3.5`), `fov` (`Math.PI / 3`), `aspect` (`16 / 9`), `near` (`0.1`), `far` (`200`), `w` (getter/setter for `position.w`).
  * Methods: `getRotationMatrix()`, `getSliceNormal()`, `attachControls(input, options)` (`{ moveSpeed = 4.5, lookSensitivity = 0.0055, tiltSensitivity = 0.0045, wSpeed = 2.5, damping = 10.0, lookDistance = 5.0 }`), `detachControls()`, `shake4D(intensity, duration = 0.3)`, `update(dt)`, `getEffectivePosition()`, `getViewProjectionMatrix()`.
* **`FW.Projector`**
  * HUD projection bridge mapping 4D world coordinates to 2D screen pixels.
  * Methods: `FW.Projector.toScreen(vec4, camera4D, width, height)` returning `{ x, y, z, w, dw, visible }`.

---

### 6. Game Loop, Physics, Gravity Wells, Audio & HUD (`Entity4D`, `Scene4D`, `Physics4D`, `GravityWell4D`, `Audio4D`, `WAxisRadar`, `DebugHUD4D`, `Tweens`, `Input4D`, `Game`)

* **`new FW.Entity4D(polytope, material)`** *(alias: `FW.Mesh4D`, mixes in `FW.EventEmitter`)*
  * 4D scene object with 4D transform, optional `rotor`, `velocity`, `collider`, and collision/trigger callbacks.
  * Properties: `polytope`, `material`, `position`, `rotation`, `rotor`, `scale`, `velocity`, `visible`, `tag`, `collider`, `onCollision`, `onTrigger`.
  * Methods: `getRotationMatrix()`.
  * Events: `'collision'`, `'trigger'`, `'warpW'`.
* **`new FW.Scene4D()`** *(mixes in `FW.EventEmitter`)*
  * Manages entities, camera, grid, particles, W-Sonar, W-Echo, and W-Shadows.
  * Properties: `entities`, `camera`, `grid`, `particles`, `sonar`, `echoTrail`, `showGrid`, `showWShadows`.
  * Methods: `addObject(entity)`, `removeObject(entity)`, `onEnter(game)`, `onExit(game)`, `onUpdate(dt, game)`, `onRender(renderer)`, `dispose()`.
  * Events: `'entityAdded'`, `'entityRemoved'`, `'enter'`, `'exit'`, `'update'`, `'render'`.
* **`new FW.Physics4D(gravity)`**
  * 4D physics engine with substepped gravity integration, `GravityWell4D` fields, impulse resolution, triggers, and 4D raycasting.
  * Properties: `gravity` (`Vector4`, default `(0, -9.8, 0, 0)`), `gravityWells`.
  * Methods: `addGravityWell(well)`, `removeGravityWell(well)`, `resolvePair(a, b)`, `step(entities, dt, substeps = 2)`, `raycast4D(originVec4, dirVec4, maxDistance, entities, ignoreEntity)` returning `{ entity, distance, point, normal, deltaW } | null`.
  * Static Collider Factories: `FW.Physics4D.createHypersphereCollider(radius, mass = 1, restitution = 0.5, isTrigger = false)`, `FW.Physics4D.createAABB4DCollider(halfExtents, mass = 1, restitution = 0.4, isTrigger = false)`, `FW.Physics4D.createOBB4DCollider(halfExtents, mass = 1, restitution = 0.4, isTrigger = false)`.
* **`new FW.GravityWell4D(options)`**
  * 4D spatial force field supporting attraction, repulsion, and W-axis warping.
  * Options / Properties: `position`, `strength` (`12.0`), `radius` (`8.0`), `minDistance` (`0.4`), `wWeight` (`1.5`), `mode` (`'attract' | 'repel' | 'warpW'`), `warpRadius` (`0.85`), `warpTargetW` (`0.0`), `enabled` (`true`).
  * Methods: `apply(entities, dt)`.
* **`new FW.Audio4D()`**
  * Web Audio API 4D spatial synthesizer with $d_{4D}$ distance attenuation and $|\Delta W|$ lowpass filtering.
  * Properties: `ctx`, `masterGain`, `maxDistance` (`24`), `wCutoffScale` (`1.8`).
  * Methods: `unlock()`, `playTone4D(sourcePos, listenerCam, options)` (`{ freq = 440, duration = 0.25, type = 'sine', volume = 0.4 }`), `dispose()`.
* **`new FW.WAxisRadar(canvas2D, options)`**
  * 2D Canvas radar displaying entity W-coordinates relative to the camera.
  * Options / Properties: `canvas`, `ctx`, `wRange` (`6.0`).
  * Methods: `render(entities, camera4D)`.
* **`new FW.DebugHUD4D(game, options)`**
  * Lightweight overlay HUD displaying FPS, active tetrahedra, rendered triangles, 4D camera position, projection mode, and 6-plane angles.
  * Options: `{ container = document.body, refreshInterval = 0.12 }`.
  * Methods: `update(dtFrame)`, `setVisible(visible)`, `dispose()`.
* **`new FW.Tweens()`**
  * 4D property tweening engine.
  * Static Easings (`FW.Tweens.Easings`): `linear`, `easeInQuad`, `easeOutQuad`, `easeInOutQuad`, `easeOutCubic`, `easeInOutCubic`, `easeOutBack`.
  * Methods: `to(target, toProps, duration, options)` (`{ easing, onComplete }`), `update(dt)`, `clear()`.
* **`new FW.Input4D(element = window)`**
  * Unified keyboard, mouse drag, wheel W-axis, and touch input manager.
  * Properties: `keys`, `pointerDown`, `pointerX`, `pointerY`, `deltaX`, `deltaY`, `wheelW`.
  * Methods: `isDown(code)`, `getMoveVector4(out)`, `consumeDeltas()`, `dispose()`.
* **`new FW.Game(canvas, options)`** *(mixes in `FW.EventEmitter`)*
  * Fixed 60Hz update accumulator and variable render loop with scene stack, plugin hooks, resize handling, and full cleanup.
  * Options: `{ gravity, autoResize = true, ...rendererOptions }`.
  * Properties: `canvas`, `renderer`, `input`, `physics`, `audio`, `tweens`, `debugHUD`, `fixedDelta` (`1 / 60`).
  * Methods: `enableDebugHUD(options)`, `resize()`, `getCurrentScene()`, `setScene(scene)`, `pushScene(scene)`, `popScene()`, `start()`, `stop()`, `dispose()`.
  * Events: `'sceneEnter'`, `'start'`, `'stop'`.

---

## License

MIT License — Copyright (c) 2026 Fourworld.js Contributors
