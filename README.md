# Fourworld.js v3.0.0

**Spatial & Pure 4D Native WebGL Game Engine**

Fourworld.js is a zero-dependency JavaScript game engine built from the ground up to simulate **true 4-dimensional Euclidean space (`X, Y, Z, W`)** natively on WebGL and ES Modules.

Rather than treating time as the 4th dimension or relying on pseudo-4D tricks, Fourworld.js performs real-time 4D hyperplane slicing, 6-plane `SO(4)` rotations, 4D physics/raycasting, and 4D spatial audio.

---

## ✨ Features

- **4D Math & `SO(4)` Rotations**
  - `FW.Vector4` & `FW.Matrix4D` (column-major `Float32Array`)
  - `FW.Euler4D` across all 6 orthogonal rotation planes (`xy, xz, yz, xw, yw, zw`)
  - `FW.Rotor4D` double-quaternion rotation with SLERP interpolation
- **4D Polytope Generators (Tetrahedral Decomposition)**
  - `FW.Polytope.createTesseract()` (8-cell / Hypercube)
  - `FW.Polytope.createPentachoron()` (5-cell / 4D Simplex)
  - `FW.Polytope.createHexadecachoron()` (16-cell / Cross-Polytope)
  - `FW.Polytope.createIcositetrachoron()` (24-cell)
  - `FW.Polytope.createHypersphere()` (S³ 3-sphere)
- **Zero-GC Hyperplane Slicer & WebGL Renderer**
  - Real-time slicing of 4D tetrahedral meshes against the camera's W-hyperplane (`FW.Slicer`)
  - Spectral W-shift shading, Fresnel rim glow, two-pass opaque/transparent sorting, and **W-Ghost** hologram projection (`FW.Renderer4D`, `FW.Material4D`)
- **4D Physics & Raycasting**
  - 4D gravity, substepped collision resolution (`Hypersphere` & `AABB4D`), triggers, and `raycast4D()` (`FW.Physics4D`)
- **4D Spatial Audio, Particles & HUD Tools**
  - Web Audio synthesizer with 4D distance attenuation and \(\vert{}\Delta W\vert{}\) low-pass filtering (`FW.Audio4D`)
  - Zero-GC 4D particle bursts (`FW.Particles4D`), 4D reference grid (`FW.Grid4D`), `FW.WAxisRadar`, and `FW.Projector`
- **Game Loop & Input**
  - Fixed-60Hz `FW.Game` loop, `FW.Scene4D` stack management, `FW.Tweens`, and unified keyboard/mouse/wheel/touch `FW.Input4D`

---

## 🚀 Quick Start

1. Place `Fourworld.js` and `index.html` in your project directory.
2. Serve via a local HTTP server (e.g., `npx serve .` or VS Code Live Server) and open `index.html`.

### Minimal Example

```javascript
import { FW } from './Fourworld.js';

const canvas = document.querySelector('canvas');
const game = new FW.Game(canvas);

class My4DScene extends FW.Scene4D {
  onEnter() {
    const tesseract = new FW.Entity4D(FW.Polytope.createTesseract(1.5));
    this.addObject(tesseract);
    this.tesseract = tesseract;
  }

  onUpdate(dt) {
    // Rotate through the 4th spatial dimension (XW and YW planes)
    this.tesseract.rotation.xw += dt * 0.8;
    this.tesseract.rotation.yw += dt * 0.5;
  }
}

game.setScene(new My4DScene());
game.start();
```

---

## 📁 Repository Structure

```text
Fourworld.js/
├── Fourworld.js    # Core 4D engine (ES Module, zero dependencies)
├── index.html      # Interactive WebGL 4D demo
├── LICENSE         # MIT License
└── README.md       # Documentation
```

---

## 📄 License

[MIT License](./LICENSE) © 2026 Fourworld.js Contributors

# Fourworld.js v3.0.0

**Spatial & Pure 4D Native WebGL Game Engine**

👉 **[Live Demo (ブラウザで今すぐ試す)](https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/Fourworld/)**

