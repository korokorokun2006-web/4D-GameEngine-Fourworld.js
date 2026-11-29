# Fourworld.js v2.0.0

**Zero-Dependency, Pure 4D (X, Y, Z, W) Native WebGL Spatial Game Engine for JavaScript.**

[![License: MIT](https://shields.io)](https://opensource.org)
[![Version](https://shields.io)]()
[![Dependencies](https://shields.io)]()

**Fourworld.js** is a lightweight, zero-dependency 4D spatial game engine built directly on top of **native WebGL 1.0/2.0** and **Web Audio API**. Unlike wireframe projection demos, Fourworld.js decomposes 4D polytopes into tetrahedral cells and slices them in real time against a 3D viewing hyperplane ($w = w_{\text{camera}}$), rendering solid 3D cross-sections with 4D spectral shaders, 4D physics, and 4D spatial audio.

> **Note:** The 4th axis (`W`) is implemented as a **pure 4th spatial dimension** orthogonal to X, Y, and Z — not time.

---

## Key Features

- **Zero External Dependencies:** No Three.js, no Phaser, no bundlers required. Drop a single `<script src="Fourworld.js"></script>` tag into your HTML and launch in milliseconds.
- **True 4D Real-Time Hyperplane Slicing:** Decomposes 4D solids into tetrahedra and computes exact 3D cross-sections every frame using a **Zero-GC `Float32Array` object pool**.
- **Built-in 4D Polytopes:** One-line generators for **Tesseract (8-cell)**, **Pentachoron (5-cell)**, **Hexadecachoron (16-cell)**, **Icositetrachoron (24-cell)**, and **Hypersphere (3-Sphere $S^3$)**.
- **6-Plane 4D Rotations & Double-Quaternion SLERP:** Full support for `XY`, `XZ`, `YZ`, **`XW`**, **`YW`**, and **`ZW`** rotations via `FW.Euler4D`, `FW.Matrix4D`, and singularity-free `FW.Rotor4D`.
- **4D Spectral GLSL Shaders (`FW.Material4D`):** Automatic hue shifting based on $\Delta w = w_{\text{obj}} - w_{\text{cam}}$, 4D Hodge-dual normal lighting, and Fresnel neon rim glow along cross-section edges.
- **4D Spatial Audio (`FW.Audio4D`):** Procedural Web Audio API synthesizer featuring 4D Euclidean distance attenuation ($d_{4D}$) and $|\Delta w|$-modulated lowpass filtering (sounds from distant W-hyperplanes sound muffled through hyperspace).
- **Complete Game Loop & Physics (`FW.Game`, `FW.Physics4D`):** Fixed 60Hz 4D gravity and collision resolution (4D AABB & 4D Hypersphere), 4D particles, 4D camera shake, tweens, unified input, 2D HUD projector, and W-axis radar.

---

## Quick Start

### 1. Include `Fourworld.js`

```html
<canvas id="game-canvas" style="width: 100vw; height: 100vh; display: block;"></canvas>
<canvas id="w-radar" width="280" height="64" style="position: fixed; bottom: 16px; right: 16px;"></canvas>

<script src="Fourworld.js"></script>
<script>
  const canvas = document.getElementById('game-canvas');
  const game = new FW.Game(canvas, {
    gravity: new FW.Vector4(0, 0, 0, 0),
    clearColor: [0.03, 0.04, 0.08, 1.0]
  });

  const scene = new FW.Scene4D();
  scene.camera.position.set(0, 2.5, 7.5, 0);

  // Create a 4D Icositetrachoron (24-cell)
  const cell24 = new FW.Entity4D(
    FW.Polytope.createIcositetrachoron(2.5),
    new FW.Material4D({
      baseColor: [0.65, 0.35, 0.98],
      rimColor: [0.4, 0.95, 1.0]
    })
  );
  scene.addObject(cell24);

  const radar = new FW.WAxisRadar(document.getElementById('w-radar'), { wRange: 4.0 });

  scene.onUpdate = function (dt, g) {
    FW.Scene4D.prototype.onUpdate.call(this, dt, g);

    // Rotate across 4D hyperspatial planes (XW & ZW)
    cell24.rotation.xw += 0.7 * dt;
    cell24.rotation.zw += 0.5 * dt;

    // Move camera along the 4th spatial axis (W) with R / F keys or mouse wheel
    const deltas = g.input.consumeDeltas();
    this.camera.w += deltas.dw;
    if (g.input.isDown('KeyR')) this.camera.w += 1.5 * dt;
    if (g.input.isDown('KeyF')) this.camera.w -= 1.5 * dt;

    radar.render(this.entities, this.camera);
  };

  game.setScene(scene);
  game.start();
</script>
```

---

## Core API Reference

| Module / Class | Description |
| :--- | :--- |
| **`FW.Vector4(x, y, z, w)`** | 4D Euclidean vector math (`add`, `sub`, `scale`, `dot`, `length`, `distanceTo`, `normalize`, `lerp`). |
| **`FW.Euler4D(xy, xz, yz, xw, yw, zw)`** | 6-plane 4D rotation angles in radians. |
| **`FW.Rotor4D()`** | Double-quaternion $SO(4)$ rotation with `fromPlaneAngle`, `fromEuler4D`, and `slerp`. |
| **`FW.Matrix4D()`** | Column-major 4×4 matrix for 4D rotations and 3D perspective/view transforms. |
| **`FW.Polytope`** | Static generators: `createTesseract(size)`, `createPentachoron(size)`, `createHexadecachoron(size)`, `createIcositetrachoron(size)`, `createHypersphere(radius, segments)`. |
| **`FW.Material4D(options)`** | Spectral shader settings (`baseColor`, `coolColor`, `warmColor`, `rimColor`, `rimPower`, `rimIntensity`, `wRange`, `opacity`). |
| **`FW.Entity4D(polytope, material)`** | 4D scene entity (`position`, `rotation`, `rotor`, `scale`, `velocity`, `collider`). Alias: `FW.Mesh4D`. |
| **`FW.Particles4D(maxParticles)`** | Zero-GC 4D particle emitter (`spawn`, `burst`). Renders particles intersecting the camera's W-slice. |
| **`FW.Camera4D(options)`** | Integrated 3D camera + W-slice plane (`position`, `target`, `w`, `shake4D(intensity, duration)`). |
| **`FW.Physics4D(gravity)`** | 4D gravity and collision solver (`createHypersphereCollider`, `createAABB4DCollider`). |
| **`FW.Audio4D()`** | Web Audio API 4D spatial synth (`playTone4D(sourcePos, listenerCam, options)`). |
| **`FW.Tweens()`** | Smooth property interpolation (`to(target, props, duration, options)`). |
| **`FW.Input4D(element)`** | Unified keyboard (`WASD` + `QE` + `RF`), mouse drag, wheel W-slice, and multi-touch input. |
| **`FW.Projector.toScreen(...)`** | Projects 4D world coordinates to 2D screen pixel coordinates for HUD overlays. |
| **`FW.WAxisRadar(canvas, options)`** | Renders a real-time 2D minimap of entity W-positions relative to the camera. |

---

## 日本語概要 (Overview in Japanese)

**Fourworld.js v2.0.0** は、Three.js や Phaser.js などの外部ライブラリを**一切使用しない（完全ゼロ依存）**、ネイティブ WebGL 1.0/2.0 と Web Audio API のみで動作する**純血4次元空間（X, Y, Z, W）ゲームエンジン**です。

- **純粋な第4の空間軸（W軸）:** 時間軸ではなく、X・Y・Zすべてに直交する空間軸として実装。
- **リアルタイム超平面スライス:** 四面体分割された4次元多胞体（超立方体・正五胞体・正十六胞体・正二十四胞体・超球）をカメラのW超平面で毎フレーム輪切りにし、ソリッドな3D断面として高速描画（Zero-GC設計）。
- **4Dスペクトルシェーダー＆4D空間音響:** W軸の距離（$\Delta w$）に応じて色相と断面エッジの発光が変化し、音もローパスフィルタで「別次元からくぐもって聞こえる」演出を標準搭載。

---

## License

Released under the [MIT License](LICENSE).
Copyright (c) 2026 Fourworld.js Contributors.

