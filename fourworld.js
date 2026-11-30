/**
 * Fourworld.js v4.0.0 (Pure 4D Native WebGL - Standard 4D Game Engine)
 *
 * MIT License
 *
 * Copyright (c) 2026 Fourworld.js Contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

/**
 * Fourworld.js root namespace.
 * @namespace FW
 */
var FW = {
  VERSION: '4.0.0',
  EPSILON: 1e-6,
  _plugins: []
};

// ============================================================================
// 0. EVENT EMITTER & PLUGIN ARCHITECTURE
// ============================================================================

/**
 * Lightweight EventEmitter for Scene4D, Entity4D, Renderer4D, and Game.
 * @class
 */
FW.EventEmitter = function EventEmitter() {
  this._listeners = Object.create(null);
};

/**
 * Registers an event listener.
 * @param {string} event
 * @param {Function} fn
 * @returns {FW.EventEmitter}
 */
FW.EventEmitter.prototype.on = function (event, fn) {
  if (typeof fn !== 'function') return this;
  if (!this._listeners) this._listeners = Object.create(null);
  var list = this._listeners[event];
  if (!list) {
    list = [];
    this._listeners[event] = list;
  }
  list.push(fn);
  return this;
};

/**
 * Registers a one-time event listener.
 * @param {string} event
 * @param {Function} fn
 * @returns {FW.EventEmitter}
 */
FW.EventEmitter.prototype.once = function (event, fn) {
  if (typeof fn !== 'function') return this;
  var self = this;
  var wrapper = function () {
    self.off(event, wrapper);
    fn.apply(self, arguments);
  };
  wrapper._original = fn;
  return this.on(event, wrapper);
};

/**
 * Removes a registered event listener. If fn is omitted, removes all listeners for the event.
 * @param {string} event
 * @param {Function} [fn]
 * @returns {FW.EventEmitter}
 */
FW.EventEmitter.prototype.off = function (event, fn) {
  if (!this._listeners) return this;
  if (!fn) {
    delete this._listeners[event];
    return this;
  }
  var list = this._listeners[event];
  if (!list) return this;
  for (var i = list.length - 1; i >= 0; i--) {
    if (list[i] === fn || list[i]._original === fn) {
      list.splice(i, 1);
    }
  }
  if (list.length === 0) delete this._listeners[event];
  return this;
};

/**
 * Emits an event to all registered listeners without allocating rest arrays in the hot path.
 * @param {string} event
 * @param {*} [a1]
 * @param {*} [a2]
 * @param {*} [a3]
 * @returns {FW.EventEmitter}
 */
FW.EventEmitter.prototype.emit = function (event, a1, a2, a3) {
  if (!this._listeners) return this;
  var list = this._listeners[event];
  if (!list || list.length === 0) return this;
  for (var i = 0; i < list.length; i++) {
    var fn = list[i];
    if (fn) fn.call(this, a1, a2, a3);
  }
  return this;
};

/**
 * Removes all event listeners from this emitter.
 * @returns {FW.EventEmitter}
 */
FW.EventEmitter.prototype.removeAllListeners = function () {
  this._listeners = Object.create(null);
  return this;
};

/**
 * Mixes EventEmitter methods onto a target constructor prototype.
 * @param {Function} Ctor
 */
FW.EventEmitter.mixin = function (Ctor) {
  var proto = Ctor.prototype;
  proto.on = FW.EventEmitter.prototype.on;
  proto.once = FW.EventEmitter.prototype.once;
  proto.off = FW.EventEmitter.prototype.off;
  proto.emit = FW.EventEmitter.prototype.emit;
  proto.removeAllListeners = FW.EventEmitter.prototype.removeAllListeners;
};

/**
 * Installs a third-party Fourworld.js plugin.
 * Plugins may be a function `plugin(FW, options)` or an object with `install(FW, options)`
 * and optional lifecycle hooks `onGameInit(game)`, `onSceneEnter(scene, game)`, `onUpdate(dt, game)`.
 * @param {Function|{name?:string, install:Function, onGameInit?:Function, onSceneEnter?:Function, onUpdate?:Function}} plugin
 * @param {Object} [options]
 * @returns {Object} FW root namespace
 */
FW.use = function (plugin, options) {
  if (!plugin) return FW;
  for (var i = 0; i < FW._plugins.length; i++) {
    if (FW._plugins[i].plugin === plugin) return FW;
  }
  var entry = {
    plugin: plugin,
    name: plugin.name || ('plugin_' + FW._plugins.length),
    options: options || {}
  };
  FW._plugins.push(entry);
  if (typeof plugin === 'function') {
    plugin(FW, entry.options);
  } else if (typeof plugin.install === 'function') {
    plugin.install(FW, entry.options);
  }
  return FW;
};

// ============================================================================
// 1. 4D MATH & TRANSFORM ENGINE
// ============================================================================

/**
 * 4-dimensional Euclidean vector (x, y, z, w).
 * @class
 * @param {number} [x=0]
 * @param {number} [y=0]
 * @param {number} [z=0]
 * @param {number} [w=0]
 */
FW.Vector4 = function Vector4(x, y, z, w) {
  this.x = x || 0;
  this.y = y || 0;
  this.z = z || 0;
  this.w = w || 0;
};

/**
 * Sets all four components.
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {number} w
 * @returns {FW.Vector4}
 */
FW.Vector4.prototype.set = function (x, y, z, w) {
  this.x = x;
  this.y = y;
  this.z = z;
  this.w = w;
  return this;
};

/**
 * Copies components from another Vector4.
 * @param {FW.Vector4} v
 * @returns {FW.Vector4}
 */
FW.Vector4.prototype.copy = function (v) {
  this.x = v.x;
  this.y = v.y;
  this.z = v.z;
  this.w = v.w;
  return this;
};

/**
 * Returns a new Vector4 with identical components.
 * @returns {FW.Vector4}
 */
FW.Vector4.prototype.clone = function () {
  return new FW.Vector4(this.x, this.y, this.z, this.w);
};

/**
 * Adds another Vector4 to this vector.
 * @param {FW.Vector4} v
 * @returns {FW.Vector4}
 */
FW.Vector4.prototype.add = function (v) {
  this.x += v.x;
  this.y += v.y;
  this.z += v.z;
  this.w += v.w;
  return this;
};

/**
 * Subtracts another Vector4 from this vector.
 * @param {FW.Vector4} v
 * @returns {FW.Vector4}
 */
FW.Vector4.prototype.sub = function (v) {
  this.x -= v.x;
  this.y -= v.y;
  this.z -= v.z;
  this.w -= v.w;
  return this;
};

/**
 * Multiplies this vector by a scalar.
 * @param {number} s
 * @returns {FW.Vector4}
 */
FW.Vector4.prototype.scale = function (s) {
  this.x *= s;
  this.y *= s;
  this.z *= s;
  this.w *= s;
  return this;
};

/**
 * Computes the 4D dot product with another Vector4.
 * @param {FW.Vector4} v
 * @returns {number}
 */
FW.Vector4.prototype.dot = function (v) {
  return this.x * v.x + this.y * v.y + this.z * v.z + this.w * v.w;
};

/**
 * Returns the squared 4D Euclidean length.
 * @returns {number}
 */
FW.Vector4.prototype.lengthSq = function () {
  return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
};

/**
 * Returns the 4D Euclidean length.
 * @returns {number}
 */
FW.Vector4.prototype.length = function () {
  return Math.sqrt(this.lengthSq());
};

/**
 * Returns the squared 4D Euclidean distance to another Vector4.
 * @param {FW.Vector4} v
 * @returns {number}
 */
FW.Vector4.prototype.distanceToSq = function (v) {
  var dx = this.x - v.x;
  var dy = this.y - v.y;
  var dz = this.z - v.z;
  var dw = this.w - v.w;
  return dx * dx + dy * dy + dz * dz + dw * dw;
};

/**
 * Returns the 4D Euclidean distance to another Vector4.
 * @param {FW.Vector4} v
 * @returns {number}
 */
FW.Vector4.prototype.distanceTo = function (v) {
  return Math.sqrt(this.distanceToSq(v));
};

/**
 * Normalizes this vector to unit 4D length.
 * @returns {FW.Vector4}
 */
FW.Vector4.prototype.normalize = function () {
  var len = this.length();
  if (len > FW.EPSILON) {
    var inv = 1 / len;
    this.x *= inv;
    this.y *= inv;
    this.z *= inv;
    this.w *= inv;
  } else {
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.w = 0;
  }
  return this;
};

/**
 * Linearly interpolates this vector toward target v by factor t.
 * @param {FW.Vector4} v
 * @param {number} t
 * @returns {FW.Vector4}
 */
FW.Vector4.prototype.lerp = function (v, t) {
  this.x += (v.x - this.x) * t;
  this.y += (v.y - this.y) * t;
  this.z += (v.z - this.z) * t;
  this.w += (v.w - this.w) * t;
  return this;
};

/**
 * Checks approximate equality with another Vector4.
 * @param {FW.Vector4} v
 * @param {number} [eps=1e-6]
 * @returns {boolean}
 */
FW.Vector4.prototype.equals = function (v, eps) {
  var e = eps !== undefined ? eps : FW.EPSILON;
  return (
    Math.abs(this.x - v.x) <= e &&
    Math.abs(this.y - v.y) <= e &&
    Math.abs(this.z - v.z) <= e &&
    Math.abs(this.w - v.w) <= e
  );
};

/**
 * Writes components into an array or TypedArray at offset.
 * @param {number[]|Float32Array} [out]
 * @param {number} [offset=0]
 * @returns {number[]|Float32Array}
 */
FW.Vector4.prototype.toArray = function (out, offset) {
  var arr = out || [0, 0, 0, 0];
  var i = offset || 0;
  arr[i] = this.x;
  arr[i + 1] = this.y;
  arr[i + 2] = this.z;
  arr[i + 3] = this.w;
  return arr;
};

/**
 * Represents 4D Euler angles across all 6 orthogonal rotation planes.
 * @class
 * @param {number} [xy=0]
 * @param {number} [xz=0]
 * @param {number} [yz=0]
 * @param {number} [xw=0]
 * @param {number} [yw=0]
 * @param {number} [zw=0]
 */
FW.Euler4D = function Euler4D(xy, xz, yz, xw, yw, zw) {
  this.xy = xy || 0;
  this.xz = xz || 0;
  this.yz = yz || 0;
  this.xw = xw || 0;
  this.yw = yw || 0;
  this.zw = zw || 0;
};

/**
 * Sets all 6 plane angles in radians.
 * @param {number} xy
 * @param {number} xz
 * @param {number} yz
 * @param {number} xw
 * @param {number} yw
 * @param {number} zw
 * @returns {FW.Euler4D}
 */
FW.Euler4D.prototype.set = function (xy, xz, yz, xw, yw, zw) {
  this.xy = xy;
  this.xz = xz;
  this.yz = yz;
  this.xw = xw;
  this.yw = yw;
  this.zw = zw;
  return this;
};

/**
 * Copies angles from another Euler4D.
 * @param {FW.Euler4D} e
 * @returns {FW.Euler4D}
 */
FW.Euler4D.prototype.copy = function (e) {
  this.xy = e.xy;
  this.xz = e.xz;
  this.yz = e.yz;
  this.xw = e.xw;
  this.yw = e.yw;
  this.zw = e.zw;
  return this;
};

/**
 * Clones this Euler4D instance.
 * @returns {FW.Euler4D}
 */
FW.Euler4D.prototype.clone = function () {
  return new FW.Euler4D(this.xy, this.xz, this.yz, this.xw, this.yw, this.zw);
};

/**
 * Converts these 6 plane angles into a 4x4 rotation Matrix4D.
 * @param {FW.Matrix4D} [out]
 * @returns {FW.Matrix4D}
 */
FW.Euler4D.prototype.toMatrix4D = function (out) {
  var m = out || new FW.Matrix4D();
  return m.fromEuler4D(this);
};

/**
 * Converts these 6 plane angles into a Rotor4D.
 * @param {FW.Rotor4D} [out]
 * @returns {FW.Rotor4D}
 */
FW.Euler4D.prototype.toRotor4D = function (out) {
  var r = out || new FW.Rotor4D();
  return r.fromEuler4D(this);
};

/**
 * Double-quaternion representation of a 4D SO(4) rotation.
 * Uses left and right unit quaternions (qL, qR) where v' = qL * v * qR^-1.
 * @class
 */
FW.Rotor4D = function Rotor4D() {
  this.lx = 0; this.ly = 0; this.lz = 0; this.lw = 1;
  this.rx = 0; this.ry = 0; this.rz = 0; this.rw = 1;
};

/**
 * Resets this rotor to identity.
 * @returns {FW.Rotor4D}
 */
FW.Rotor4D.prototype.identity = function () {
  this.lx = 0; this.ly = 0; this.lz = 0; this.lw = 1;
  this.rx = 0; this.ry = 0; this.rz = 0; this.rw = 1;
  return this;
};

/**
 * Copies from another Rotor4D.
 * @param {FW.Rotor4D} r
 * @returns {FW.Rotor4D}
 */
FW.Rotor4D.prototype.copy = function (r) {
  this.lx = r.lx; this.ly = r.ly; this.lz = r.lz; this.lw = r.lw;
  this.rx = r.rx; this.ry = r.ry; this.rz = r.rz; this.rw = r.rw;
  return this;
};

/**
 * Clones this Rotor4D.
 * @returns {FW.Rotor4D}
 */
FW.Rotor4D.prototype.clone = function () {
  return new FW.Rotor4D().copy(this);
};

/**
 * Normalizes both left and right unit quaternions.
 * @returns {FW.Rotor4D}
 */
FW.Rotor4D.prototype.normalize = function () {
  var lLen = Math.sqrt(this.lx * this.lx + this.ly * this.ly + this.lz * this.lz + this.lw * this.lw);
  if (lLen > FW.EPSILON) {
    var invL = 1 / lLen;
    this.lx *= invL; this.ly *= invL; this.lz *= invL; this.lw *= invL;
  } else {
    this.lx = 0; this.ly = 0; this.lz = 0; this.lw = 1;
  }
  var rLen = Math.sqrt(this.rx * this.rx + this.ry * this.ry + this.rz * this.rz + this.rw * this.rw);
  if (rLen > FW.EPSILON) {
    var invR = 1 / rLen;
    this.rx *= invR; this.ry *= invR; this.rz *= invR; this.rw *= invR;
  } else {
    this.rx = 0; this.ry = 0; this.rz = 0; this.rw = 1;
  }
  return this;
};

/**
 * Sets this rotor to a simple rotation in one of the 6 coordinate planes.
 * @param {'xy'|'xz'|'yz'|'xw'|'yw'|'zw'} plane
 * @param {number} angle Radians
 * @returns {FW.Rotor4D}
 */
FW.Rotor4D.prototype.fromPlaneAngle = function (plane, angle) {
  var half = angle * 0.5;
  var s = Math.sin(half);
  var c = Math.cos(half);
  this.identity();
  switch (plane) {
    case 'xy':
      this.lz = s; this.lw = c;
      this.rz = -s; this.rw = c;
      break;
    case 'xz':
      this.ly = -s; this.lw = c;
      this.ry = s; this.rw = c;
      break;
    case 'yz':
      this.lx = s; this.lw = c;
      this.rx = -s; this.rw = c;
      break;
    case 'xw':
      this.lx = s; this.lw = c;
      this.rx = s; this.rw = c;
      break;
    case 'yw':
      this.ly = s; this.lw = c;
      this.ry = s; this.rw = c;
      break;
    case 'zw':
      this.lz = s; this.lw = c;
      this.rz = s; this.rw = c;
      break;
  }
  return this;
};

/**
 * Multiplies this rotor by another rotor (this = this * other).
 * @param {FW.Rotor4D} b
 * @returns {FW.Rotor4D}
 */
FW.Rotor4D.prototype.multiply = function (b) {
  var alx = this.lx, aly = this.ly, alz = this.lz, alw = this.lw;
  var blx = b.lx, bly = b.ly, blz = b.lz, blw = b.lw;
  this.lx = alw * blx + alx * blw + aly * blz - alz * bly;
  this.ly = alw * bly - alx * blz + aly * blw + alz * blx;
  this.lz = alw * blz + alx * bly - aly * blx + alz * blw;
  this.lw = alw * blw - alx * blx - aly * bly - alz * blz;

  var arx = this.rx, ary = this.ry, arz = this.rz, arw = this.rw;
  var brx = b.rx, bry = b.ry, brz = b.rz, brw = b.rw;
  this.rx = arw * brx + arx * brw + ary * brz - arz * bry;
  this.ry = arw * bry - arx * brz + ary * brw + arz * brx;
  this.rz = arw * brz + arx * bry - ary * brx + arz * brw;
  this.rw = arw * brw - arx * brx - ary * bry - arz * brz;
  return this;
};

var _tmpRotor = new FW.Rotor4D();

/**
 * Builds this rotor from 6 Euler4D plane angles.
 * @param {FW.Euler4D} e
 * @returns {FW.Rotor4D}
 */
FW.Rotor4D.prototype.fromEuler4D = function (e) {
  this.identity();
  if (e.xy !== 0) this.multiply(_tmpRotor.fromPlaneAngle('xy', e.xy));
  if (e.xz !== 0) this.multiply(_tmpRotor.fromPlaneAngle('xz', e.xz));
  if (e.yz !== 0) this.multiply(_tmpRotor.fromPlaneAngle('yz', e.yz));
  if (e.xw !== 0) this.multiply(_tmpRotor.fromPlaneAngle('xw', e.xw));
  if (e.yw !== 0) this.multiply(_tmpRotor.fromPlaneAngle('yw', e.yw));
  if (e.zw !== 0) this.multiply(_tmpRotor.fromPlaneAngle('zw', e.zw));
  return this.normalize();
};

function _slerpQuat(ax, ay, az, aw, bx, by, bz, bw, t, out, prefix) {
  var dot = ax * bx + ay * by + az * bz + aw * bw;
  if (dot < 0) {
    bx = -bx; by = -by; bz = -bz; bw = -bw;
    dot = -dot;
  }
  var s0, s1;
  if (dot > 0.9995) {
    s0 = 1 - t;
    s1 = t;
  } else {
    var theta = Math.acos(Math.min(1, Math.max(-1, dot)));
    var sinTheta = Math.sin(theta);
    s0 = Math.sin((1 - t) * theta) / sinTheta;
    s1 = Math.sin(t * theta) / sinTheta;
  }
  out[prefix + 'x'] = s0 * ax + s1 * bx;
  out[prefix + 'y'] = s0 * ay + s1 * by;
  out[prefix + 'z'] = s0 * az + s1 * bz;
  out[prefix + 'w'] = s0 * aw + s1 * bw;
}

/**
 * Spherical linear interpolation (SLERP) between this rotor and target rotor b.
 * @param {FW.Rotor4D} b
 * @param {number} t Interpolation factor [0..1]
 * @returns {FW.Rotor4D}
 */
FW.Rotor4D.prototype.slerp = function (b, t) {
  _slerpQuat(this.lx, this.ly, this.lz, this.lw, b.lx, b.ly, b.lz, b.lw, t, this, 'l');
  _slerpQuat(this.rx, this.ry, this.rz, this.rw, b.rx, b.ry, b.rz, b.rw, t, this, 'r');
  return this.normalize();
};

/**
 * Rotates a 4D vector using this double-quaternion rotor (v' = qL * v * qR^-1).
 * @param {FW.Vector4} v
 * @param {FW.Vector4} [out]
 * @returns {FW.Vector4}
 */
FW.Rotor4D.prototype.rotateVector4 = function (v, out) {
  var res = out || new FW.Vector4();
  var vx = v.x, vy = v.y, vz = v.z, vw = v.w;
  var lx = this.lx, ly = this.ly, lz = this.lz, lw = this.lw;
  var tx = lw * vx + lx * vw + ly * vz - lz * vy;
  var ty = lw * vy - lx * vz + ly * vw + lz * vx;
  var tz = lw * vz + lx * vy - ly * vx + lz * vw;
  var tw = lw * vw - lx * vx - ly * vy - lz * vz;

  var rx = -this.rx, ry = -this.ry, rz = -this.rz, rw = this.rw;
  res.x = tw * rx + tx * rw + ty * rz - tz * ry;
  res.y = tw * ry - tx * rz + ty * rw + tz * rx;
  res.z = tw * rz + tx * ry - ty * rx + tz * rw;
  res.w = tw * rw - tx * rx - ty * ry - tz * rz;
  return res;
};

var _tmpVec4 = new FW.Vector4();

/**
 * Converts this Rotor4D into a 4x4 rotation Matrix4D.
 * @param {FW.Matrix4D} [out]
 * @returns {FW.Matrix4D}
 */
FW.Rotor4D.prototype.toMatrix4D = function (out) {
  var m = out || new FW.Matrix4D();
  var e = m.elements;
  this.rotateVector4(_tmpVec4.set(1, 0, 0, 0), _tmpVec4);
  e[0] = _tmpVec4.x; e[1] = _tmpVec4.y; e[2] = _tmpVec4.z; e[3] = _tmpVec4.w;
  this.rotateVector4(_tmpVec4.set(0, 1, 0, 0), _tmpVec4);
  e[4] = _tmpVec4.x; e[5] = _tmpVec4.y; e[6] = _tmpVec4.z; e[7] = _tmpVec4.w;
  this.rotateVector4(_tmpVec4.set(0, 0, 1, 0), _tmpVec4);
  e[8] = _tmpVec4.x; e[9] = _tmpVec4.y; e[10] = _tmpVec4.z; e[11] = _tmpVec4.w;
  this.rotateVector4(_tmpVec4.set(0, 0, 0, 1), _tmpVec4);
  e[12] = _tmpVec4.x; e[13] = _tmpVec4.y; e[14] = _tmpVec4.z; e[15] = _tmpVec4.w;
  return m;
};

/**
 * Column-major 4x4 matrix backed by Float32Array(16).
 * Used for 4D linear transformations (rotations in 6 planes) and 3D view/projection matrices.
 * @class
 */
FW.Matrix4D = function Matrix4D() {
  this.elements = new Float32Array(16);
  this.identity();
};

/**
 * Resets to the 4x4 identity matrix.
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.identity = function () {
  var e = this.elements;
  e[0] = 1; e[1] = 0; e[2] = 0; e[3] = 0;
  e[4] = 0; e[5] = 1; e[6] = 0; e[7] = 0;
  e[8] = 0; e[9] = 0; e[10] = 1; e[11] = 0;
  e[12] = 0; e[13] = 0; e[14] = 0; e[15] = 1;
  return this;
};

/**
 * Copies elements from another Matrix4D.
 * @param {FW.Matrix4D} m
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.copy = function (m) {
  this.elements.set(m.elements);
  return this;
};

/**
 * Clones this Matrix4D.
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.clone = function () {
  return new FW.Matrix4D().copy(this);
};

/**
 * Multiplies this = a * b.
 * @param {FW.Matrix4D} a
 * @param {FW.Matrix4D} b
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.multiplyMatrices = function (a, b) {
  var ae = a.elements;
  var be = b.elements;
  var te = this.elements;

  var a00 = ae[0], a01 = ae[4], a02 = ae[8], a03 = ae[12];
  var a10 = ae[1], a11 = ae[5], a12 = ae[9], a13 = ae[13];
  var a20 = ae[2], a21 = ae[6], a22 = ae[10], a23 = ae[14];
  var a30 = ae[3], a31 = ae[7], a32 = ae[11], a33 = ae[15];

  var b00 = be[0], b01 = be[4], b02 = be[8], b03 = be[12];
  var b10 = be[1], b11 = be[5], b12 = be[9], b13 = be[13];
  var b20 = be[2], b21 = be[6], b22 = be[10], b23 = be[14];
  var b30 = be[3], b31 = be[7], b32 = be[11], b33 = be[15];

  te[0] = a00 * b00 + a01 * b10 + a02 * b20 + a03 * b30;
  te[4] = a00 * b01 + a01 * b11 + a02 * b21 + a03 * b31;
  te[8] = a00 * b02 + a01 * b12 + a02 * b22 + a03 * b32;
  te[12] = a00 * b03 + a01 * b13 + a02 * b23 + a03 * b33;

  te[1] = a10 * b00 + a11 * b10 + a12 * b20 + a13 * b30;
  te[5] = a10 * b01 + a11 * b11 + a12 * b21 + a13 * b31;
  te[9] = a10 * b02 + a11 * b12 + a12 * b22 + a13 * b32;
  te[13] = a10 * b03 + a11 * b13 + a12 * b23 + a13 * b33;

  te[2] = a20 * b00 + a21 * b10 + a22 * b20 + a23 * b30;
  te[6] = a20 * b01 + a21 * b11 + a22 * b21 + a23 * b31;
  te[10] = a20 * b02 + a21 * b12 + a22 * b22 + a23 * b32;
  te[14] = a20 * b03 + a21 * b13 + a22 * b23 + a23 * b33;

  te[3] = a30 * b00 + a31 * b10 + a32 * b20 + a33 * b30;
  te[7] = a30 * b01 + a31 * b11 + a32 * b21 + a33 * b31;
  te[11] = a30 * b02 + a31 * b12 + a32 * b22 + a33 * b32;
  te[15] = a30 * b03 + a31 * b13 + a32 * b23 + a33 * b33;

  return this;
};

/**
 * Multiplies this = this * m.
 * @param {FW.Matrix4D} m
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.multiply = function (m) {
  return this.multiplyMatrices(this, m);
};

/**
 * Sets this matrix to a 4D rotation in the specified coordinate plane.
 * @param {'xy'|'xz'|'yz'|'xw'|'yw'|'zw'} plane
 * @param {number} angle Radians
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.makeRotationPlane = function (plane, angle) {
  this.identity();
  var c = Math.cos(angle);
  var s = Math.sin(angle);
  var e = this.elements;
  switch (plane) {
    case 'xy':
      e[0] = c; e[4] = -s;
      e[1] = s; e[5] = c;
      break;
    case 'xz':
      e[0] = c; e[8] = -s;
      e[2] = s; e[10] = c;
      break;
    case 'yz':
      e[5] = c; e[9] = -s;
      e[6] = s; e[10] = c;
      break;
    case 'xw':
      e[0] = c; e[12] = -s;
      e[3] = s; e[15] = c;
      break;
    case 'yw':
      e[5] = c; e[13] = -s;
      e[7] = s; e[15] = c;
      break;
    case 'zw':
      e[10] = c; e[14] = -s;
      e[11] = s; e[15] = c;
      break;
  }
  return this;
};

var _rotM = new FW.Matrix4D();

/**
 * Builds a 4x4 4D rotation matrix from Euler4D angles.
 * @param {FW.Euler4D} euler
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.fromEuler4D = function (euler) {
  this.identity();
  if (euler.xy !== 0) this.multiply(_rotM.makeRotationPlane('xy', euler.xy));
  if (euler.xz !== 0) this.multiply(_rotM.makeRotationPlane('xz', euler.xz));
  if (euler.yz !== 0) this.multiply(_rotM.makeRotationPlane('yz', euler.yz));
  if (euler.xw !== 0) this.multiply(_rotM.makeRotationPlane('xw', euler.xw));
  if (euler.yw !== 0) this.multiply(_rotM.makeRotationPlane('yw', euler.yw));
  if (euler.zw !== 0) this.multiply(_rotM.makeRotationPlane('zw', euler.zw));
  return this;
};

/**
 * Transforms a Vector4 by this 4x4 matrix.
 * @param {FW.Vector4} v
 * @param {FW.Vector4} [out]
 * @returns {FW.Vector4}
 */
FW.Matrix4D.prototype.transformVector4 = function (v, out) {
  var res = out || new FW.Vector4();
  var e = this.elements;
  var x = v.x, y = v.y, z = v.z, w = v.w;
  res.x = e[0] * x + e[4] * y + e[8] * z + e[12] * w;
  res.y = e[1] * x + e[5] * y + e[9] * z + e[13] * w;
  res.z = e[2] * x + e[6] * y + e[10] * z + e[14] * w;
  res.w = e[3] * x + e[7] * y + e[11] * z + e[15] * w;
  return res;
};

/**
 * Transforms a Vector4 by the transpose (inverse for orthonormal rotation) of this 4x4 matrix.
 * @param {FW.Vector4} v
 * @param {FW.Vector4} [out]
 * @returns {FW.Vector4}
 */
FW.Matrix4D.prototype.transformVector4Transposed = function (v, out) {
  var res = out || new FW.Vector4();
  var e = this.elements;
  var x = v.x, y = v.y, z = v.z, w = v.w;
  res.x = e[0] * x + e[1] * y + e[2] * z + e[3] * w;
  res.y = e[4] * x + e[5] * y + e[6] * z + e[7] * w;
  res.z = e[8] * x + e[9] * y + e[10] * z + e[11] * w;
  res.w = e[12] * x + e[13] * y + e[14] * z + e[15] * w;
  return res;
};

/**
 * Builds a 3D perspective projection matrix (column-major, WebGL NDC [-1,1]).
 * @param {number} fovRad Vertical field of view in radians
 * @param {number} aspect Viewport width / height
 * @param {number} near Near clip plane
 * @param {number} far Far clip plane
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.makePerspective = function (fovRad, aspect, near, far) {
  var f = 1.0 / Math.tan(fovRad * 0.5);
  var nf = 1 / (near - far);
  var e = this.elements;
  e[0] = f / (aspect || 1); e[1] = 0; e[2] = 0; e[3] = 0;
  e[4] = 0; e[5] = f; e[6] = 0; e[7] = 0;
  e[8] = 0; e[9] = 0; e[10] = (far + near) * nf; e[11] = -1;
  e[12] = 0; e[13] = 0; e[14] = 2 * far * near * nf; e[15] = 0;
  return this;
};

/**
 * Builds a 3D lookAt view matrix from eye (xyz), target (xyz), and up (xyz).
 * @param {FW.Vector4|{x:number,y:number,z:number}} eye
 * @param {FW.Vector4|{x:number,y:number,z:number}} target
 * @param {{x:number,y:number,z:number}} [up]
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.makeLookAt = function (eye, target, up) {
  var ux = up ? up.x : 0;
  var uy = up ? up.y : 1;
  var uz = up ? up.z : 0;

  var zx = eye.x - target.x;
  var zy = eye.y - target.y;
  var zz = eye.z - target.z;
  var zLen = Math.sqrt(zx * zx + zy * zy + zz * zz);
  if (zLen < FW.EPSILON) {
    zz = 1; zLen = 1;
  }
  zx /= zLen; zy /= zLen; zz /= zLen;

  var xx = uy * zz - uz * zy;
  var xy = uz * zx - ux * zz;
  var xz = ux * zy - uy * zx;
  var xLen = Math.sqrt(xx * xx + xy * xy + xz * xz);
  if (xLen < FW.EPSILON) {
    xx = 1; xy = 0; xz = 0;
  } else {
    xx /= xLen; xy /= xLen; xz /= xLen;
  }

  var yx = zy * xz - zz * xy;
  var yy = zz * xx - zx * xz;
  var yz = zx * xy - zy * xx;

  var e = this.elements;
  e[0] = xx; e[4] = xy; e[8] = xz; e[12] = -(xx * eye.x + xy * eye.y + xz * eye.z);
  e[1] = yx; e[5] = yy; e[9] = yz; e[13] = -(yx * eye.x + yy * eye.y + yz * eye.z);
  e[2] = zx; e[6] = zy; e[10] = zz; e[14] = -(zx * eye.x + zy * eye.y + zz * eye.z);
  e[3] = 0;  e[7] = 0;  e[11] = 0;  e[15] = 1;
  return this;
};

/**
 * Transposes this 4x4 matrix in place.
 * @returns {FW.Matrix4D}
 */
FW.Matrix4D.prototype.transpose = function () {
  var e = this.elements;
  var t;
  t = e[1]; e[1] = e[4]; e[4] = t;
  t = e[2]; e[2] = e[8]; e[8] = t;
  t = e[3]; e[3] = e[12]; e[12] = t;
  t = e[6]; e[6] = e[9]; e[9] = t;
  t = e[7]; e[7] = e[13]; e[13] = t;
  t = e[11]; e[11] = e[14]; e[14] = t;
  return this;
};

// ============================================================================
// 2. 4D POLYTOPE GENERATORS, MORPHING & SERIALIZATION
// ============================================================================

/**
 * Represents a 4D polytope composed of 4D vertices and tetrahedral cells.
 * Every 4D solid is stored as an indexed collection of tetrahedra (4 vertex indices each).
 * Pre-computes boundingRadius4D for fast W-axis hyperplane culling.
 * @class
 * @param {Float32Array} vertices Packed x,y,z,w vertex coordinates (4 floats per vertex)
 * @param {Uint16Array|Uint32Array} tetrahedra Packed 4 vertex indices per tetrahedron
 * @param {Float32Array} [normals4D] Optional 4D normal per tetrahedron (4 floats per tetrahedron)
 */
FW.Polytope = function Polytope(vertices, tetrahedra, normals4D) {
  this.vertices = vertices;
  this.vertexCount = vertices.length / 4;
  this.tetrahedra = tetrahedra;
  this.tetraCount = tetrahedra.length / 4;
  this.normals4D = normals4D || FW.Polytope.computeTetraNormals(vertices, tetrahedra);
  this.boundingRadius4D = 0;
  this.recomputeBoundingRadius();
};

/**
 * Recomputes boundingRadius4D in place without allocating.
 * @returns {number}
 */
FW.Polytope.prototype.recomputeBoundingRadius = function () {
  var maxR2 = 0;
  var verts = this.vertices;
  for (var i = 0; i < this.vertexCount; i++) {
    var o = i * 4;
    var x = verts[o];
    var y = verts[o + 1];
    var z = verts[o + 2];
    var w = verts[o + 3];
    var r2 = x * x + y * y + z * z + w * w;
    if (r2 > maxR2) maxR2 = r2;
  }
  this.boundingRadius4D = Math.sqrt(maxR2);
  return this.boundingRadius4D;
};

/**
 * Computes outward 4D unit normal for each tetrahedron in place into an existing Float32Array (Zero-GC).
 * @param {Float32Array} vertices
 * @param {Uint16Array|Uint32Array} tetrahedra
 * @param {Float32Array} outNormals
 * @returns {Float32Array}
 */
FW.Polytope.computeTetraNormalsInto = function (vertices, tetrahedra, outNormals) {
  var count = tetrahedra.length / 4;
  for (var i = 0; i < count; i++) {
    var i0 = tetrahedra[i * 4] * 4;
    var i1 = tetrahedra[i * 4 + 1] * 4;
    var i2 = tetrahedra[i * 4 + 2] * 4;
    var i3 = tetrahedra[i * 4 + 3] * 4;

    var cx = (vertices[i0] + vertices[i1] + vertices[i2] + vertices[i3]) * 0.25;
    var cy = (vertices[i0 + 1] + vertices[i1 + 1] + vertices[i2 + 1] + vertices[i3 + 1]) * 0.25;
    var cz = (vertices[i0 + 2] + vertices[i1 + 2] + vertices[i2 + 2] + vertices[i3 + 2]) * 0.25;
    var cw = (vertices[i0 + 3] + vertices[i1 + 3] + vertices[i2 + 3] + vertices[i3 + 3]) * 0.25;

    var ax = vertices[i1] - vertices[i0], ay = vertices[i1 + 1] - vertices[i0 + 1], az = vertices[i1 + 2] - vertices[i0 + 2], aw = vertices[i1 + 3] - vertices[i0 + 3];
    var bx = vertices[i2] - vertices[i0], by = vertices[i2 + 1] - vertices[i0 + 1], bz = vertices[i2 + 2] - vertices[i0 + 2], bw = vertices[i2 + 3] - vertices[i0 + 3];
    var dx = vertices[i3] - vertices[i0], dy = vertices[i3 + 1] - vertices[i0 + 1], dz = vertices[i3 + 2] - vertices[i0 + 2], dw = vertices[i3 + 3] - vertices[i0 + 3];

    var nx = (ay * (bz * dw - bw * dz) - az * (by * dw - bw * dy) + aw * (by * dz - bz * dy));
    var ny = -(ax * (bz * dw - bw * dz) - az * (bx * dw - bw * dx) + aw * (bx * dz - bz * dx));
    var nz = (ax * (by * dw - bw * dy) - ay * (bx * dw - bw * dx) + aw * (bx * dy - by * dx));
    var nw = -(ax * (by * dz - bz * dy) - ay * (bx * dz - bz * dx) + az * (bx * dy - by * dx));

    var len = Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw);
    if (len < FW.EPSILON) {
      nx = cx; ny = cy; nz = cz; nw = cw;
      len = Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw) || 1;
    }
    if (nx * cx + ny * cy + nz * cz + nw * cw < 0) {
      nx = -nx; ny = -ny; nz = -nz; nw = -nw;
    }
    var inv = 1 / len;
    outNormals[i * 4] = nx * inv;
    outNormals[i * 4 + 1] = ny * inv;
    outNormals[i * 4 + 2] = nz * inv;
    outNormals[i * 4 + 3] = nw * inv;
  }
  return outNormals;
};

/**
 * Computes outward 4D unit normal for each tetrahedron via 4D centroid/wedge approximation.
 * @param {Float32Array} vertices
 * @param {Uint16Array|Uint32Array} tetrahedra
 * @returns {Float32Array}
 */
FW.Polytope.computeTetraNormals = function (vertices, tetrahedra) {
  var normals = new Float32Array(tetrahedra.length);
  return FW.Polytope.computeTetraNormalsInto(vertices, tetrahedra, normals);
};

function _pushCube5TetraExact(out, v000, v100, v010, v110, v001, v101, v011, v111) {
  out.push(v000, v110, v101, v011);
  out.push(v100, v000, v110, v101);
  out.push(v010, v000, v110, v011);
  out.push(v001, v000, v101, v011);
  out.push(v111, v110, v101, v011);
}

/**
 * Creates a Tesseract (8-cell / Hypercube) decomposed into 40 tetrahedra.
 * @param {number} [size=1] Side length
 * @returns {FW.Polytope}
 */
FW.Polytope.createTesseract = function (size) {
  var h = (size !== undefined ? size : 1) * 0.5;
  var verts = new Float32Array(16 * 4);
  for (var i = 0; i < 16; i++) {
    verts[i * 4]     = (i & 1) ? h : -h;
    verts[i * 4 + 1] = (i & 2) ? h : -h;
    verts[i * 4 + 2] = (i & 4) ? h : -h;
    verts[i * 4 + 3] = (i & 8) ? h : -h;
  }

  var tets = [];
  for (var axis = 0; axis < 4; axis++) {
    for (var sign = 0; sign < 2; sign++) {
      var idx = function (a, b, c) {
        var bits = [0, 0, 0, 0];
        var free = [a, b, c];
        var fi = 0;
        for (var k = 0; k < 4; k++) {
          bits[k] = (k === axis) ? sign : free[fi++];
        }
        return bits[0] | (bits[1] << 1) | (bits[2] << 2) | (bits[3] << 3);
      };
      _pushCube5TetraExact(
        tets,
        idx(0, 0, 0), idx(1, 0, 0), idx(0, 1, 0), idx(1, 1, 0),
        idx(0, 0, 1), idx(1, 0, 1), idx(0, 1, 1), idx(1, 1, 1)
      );
    }
  }
  return new FW.Polytope(verts, new Uint16Array(tets));
};

/**
 * Creates a Pentachoron (5-cell / 4D Simplex) decomposed into 5 tetrahedra.
 * @param {number} [size=1] Circumradius scale
 * @returns {FW.Polytope}
 */
FW.Polytope.createPentachoron = function (size) {
  var s = (size !== undefined ? size : 1) * 0.7;
  var verts = new Float32Array(5 * 4);
  var r5 = [
    [ 1,  1,  1, -1 / Math.sqrt(5)],
    [ 1, -1, -1, -1 / Math.sqrt(5)],
    [-1,  1, -1, -1 / Math.sqrt(5)],
    [-1, -1,  1, -1 / Math.sqrt(5)],
    [ 0,  0,  0,  4 / Math.sqrt(5)]
  ];
  for (var i = 0; i < 5; i++) {
    var len = Math.sqrt(r5[i][0] * r5[i][0] + r5[i][1] * r5[i][1] + r5[i][2] * r5[i][2] + r5[i][3] * r5[i][3]);
    verts[i * 4] = (r5[i][0] / len) * s;
    verts[i * 4 + 1] = (r5[i][1] / len) * s;
    verts[i * 4 + 2] = (r5[i][2] / len) * s;
    verts[i * 4 + 3] = (r5[i][3] / len) * s;
  }
  var tets = new Uint16Array([
    0, 1, 2, 3,
    0, 1, 2, 4,
    0, 1, 3, 4,
    0, 2, 3, 4,
    1, 2, 3, 4
  ]);
  return new FW.Polytope(verts, tets);
};

/**
 * Creates a Hexadecachoron (16-cell / 4D Cross-Polytope) decomposed into 16 tetrahedra.
 * @param {number} [size=1] Radius
 * @returns {FW.Polytope}
 */
FW.Polytope.createHexadecachoron = function (size) {
  var r = (size !== undefined ? size : 1) * 0.75;
  var verts = new Float32Array([
    r, 0, 0, 0,   -r, 0, 0, 0,
    0, r, 0, 0,    0, -r, 0, 0,
    0, 0, r, 0,    0, 0, -r, 0,
    0, 0, 0, r,    0, 0, 0, -r
  ]);
  var tets = [];
  for (var sx = 0; sx < 2; sx++) {
    for (var sy = 0; sy < 2; sy++) {
      for (var sz = 0; sz < 2; sz++) {
        for (var sw = 0; sw < 2; sw++) {
          tets.push(sx, 2 + sy, 4 + sz, 6 + sw);
        }
      }
    }
  }
  return new FW.Polytope(verts, new Uint16Array(tets));
};

/**
 * Creates an Icositetrachoron (24-cell) decomposed into 96 tetrahedra.
 * @param {number} [size=1] Scale factor
 * @returns {FW.Polytope}
 */
FW.Polytope.createIcositetrachoron = function (size) {
  var s = (size !== undefined ? size : 1) * 0.6;
  var invSqrt2 = 1 / Math.SQRT2 * s;
  var vList = [];
  for (var i = 0; i < 4; i++) {
    for (var j = i + 1; j < 4; j++) {
      for (var si = -1; si <= 1; si += 2) {
        for (var sj = -1; sj <= 1; sj += 2) {
          var v = [0, 0, 0, 0];
          v[i] = si * invSqrt2;
          v[j] = sj * invSqrt2;
          vList.push(v);
        }
      }
    }
  }
  var verts = new Float32Array(24 * 4);
  for (var vi = 0; vi < 24; vi++) {
    verts[vi * 4] = vList[vi][0];
    verts[vi * 4 + 1] = vList[vi][1];
    verts[vi * 4 + 2] = vList[vi][2];
    verts[vi * 4 + 3] = vList[vi][3];
  }

  var cellNormals = [];
  for (var a = 0; a < 4; a++) {
    for (var sa = -1; sa <= 1; sa += 2) {
      var cn = [0, 0, 0, 0];
      cn[a] = sa;
      cellNormals.push(cn);
    }
  }
  for (var sx = -1; sx <= 1; sx += 2) {
    for (var sy = -1; sy <= 1; sy += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        for (var sw = -1; sw <= 1; sw += 2) {
          cellNormals.push([sx * 0.5, sy * 0.5, sz * 0.5, sw * 0.5]);
        }
      }
    }
  }

  var tets = [];
  for (var ci = 0; ci < cellNormals.length; ci++) {
    var n = cellNormals[ci];
    var cellVerts = [];
    for (var k = 0; k < 24; k++) {
      var dot = (vList[k][0] * n[0] + vList[k][1] * n[1] + vList[k][2] * n[2] + vList[k][3] * n[3]) / invSqrt2;
      if (dot > 0.99) {
        cellVerts.push(k);
      }
    }
    var p0 = cellVerts[0];
    var p1 = -1;
    var minDot = Infinity;
    for (var m = 1; m < cellVerts.length; m++) {
      var q = cellVerts[m];
      var d = vList[p0][0] * vList[q][0] + vList[p0][1] * vList[q][1] + vList[p0][2] * vList[q][2] + vList[p0][3] * vList[q][3];
      if (d < minDot) {
        minDot = d;
        p1 = q;
      }
    }
    var eq = [];
    for (var m2 = 0; m2 < cellVerts.length; m2++) {
      if (cellVerts[m2] !== p0 && cellVerts[m2] !== p1) {
        eq.push(cellVerts[m2]);
      }
    }
    var e0 = eq[0];
    var ordered = [e0];
    var rest = [eq[1], eq[2], eq[3]];
    var oppIdx = 0;
    var smallest = Infinity;
    for (var r = 0; r < 3; r++) {
      var q2 = rest[r];
      var d2 = vList[e0][0] * vList[q2][0] + vList[e0][1] * vList[q2][1] + vList[e0][2] * vList[q2][2] + vList[e0][3] * vList[q2][3];
      if (d2 < smallest) {
        smallest = d2;
        oppIdx = r;
      }
    }
    var eOpp = rest.splice(oppIdx, 1)[0];
    ordered.push(rest[0], eOpp, rest[1]);

    for (var e = 0; e < 4; e++) {
      tets.push(p0, p1, ordered[e], ordered[(e + 1) % 4]);
    }
  }

  return new FW.Polytope(verts, new Uint16Array(tets));
};

/**
 * Creates a Hypersphere (3-sphere S^3) approximated as a tetrahedral boundary shell.
 * @param {number} [radius=1]
 * @param {number} [segments=4] Subdivision count per cube face axis
 * @returns {FW.Polytope}
 */
FW.Polytope.createHypersphere = function (radius, segments) {
  var rad = radius !== undefined ? radius : 1;
  var seg = Math.max(2, Math.min(10, segments !== undefined ? segments : 4));
  var step = 2 / seg;
  var vertMap = Object.create(null);
  var vertArr = [];
  var tets = [];

  function getVert(ix, iy, iz, iw) {
    var key = ix + ',' + iy + ',' + iz + ',' + iw;
    if (vertMap[key] !== undefined) return vertMap[key];
    var x = -1 + ix * step;
    var y = -1 + iy * step;
    var z = -1 + iz * step;
    var w = -1 + iw * step;
    var len = Math.sqrt(x * x + y * y + z * z + w * w) || 1;
    var idx = vertArr.length / 4;
    vertArr.push((x / len) * rad, (y / len) * rad, (z / len) * rad, (w / len) * rad);
    vertMap[key] = idx;
    return idx;
  }

  for (var axis = 0; axis < 4; axis++) {
    for (var side = 0; side < 2; side++) {
      var fixed = side === 0 ? 0 : seg;
      for (var a = 0; a < seg; a++) {
        for (var b = 0; b < seg; b++) {
          for (var c = 0; c < seg; c++) {
            var idxFn = function (da, db, dc) {
              var coords = [0, 0, 0, 0];
              var vals = [a + da, b + db, c + dc];
              var vi = 0;
              for (var k = 0; k < 4; k++) {
                coords[k] = (k === axis) ? fixed : vals[vi++];
              }
              return getVert(coords[0], coords[1], coords[2], coords[3]);
            };
            _pushCube5TetraExact(
              tets,
              idxFn(0, 0, 0), idxFn(1, 0, 0), idxFn(0, 1, 0), idxFn(1, 1, 0),
              idxFn(0, 0, 1), idxFn(1, 0, 1), idxFn(0, 1, 1), idxFn(1, 1, 1)
            );
          }
        }
      }
    }
  }

  var IndexArray = vertArr.length / 4 > 65535 ? Uint32Array : Uint16Array;
  return new FW.Polytope(new Float32Array(vertArr), new IndexArray(tets));
};

/**
 * Creates a 4D Clifford Torus (S^1 x S^1 embedded in S^3 with radial shell thickness)
 * decomposed into tetrahedral cells.
 * @param {number} [majorRadius=0.7] Radius in the XY plane
 * @param {number} [minorRadius=0.7] Radius in the ZW plane
 * @param {number} [uSegments=16] Angular subdivisions in XY
 * @param {number} [vSegments=16] Angular subdivisions in ZW
 * @param {number} [thickness=0.14] Radial shell thickness in 4D
 * @returns {FW.Polytope}
 */
FW.Polytope.createCliffordTorus = function (majorRadius, minorRadius, uSegments, vSegments, thickness) {
  var R1 = majorRadius !== undefined ? majorRadius : 0.7;
  var R2 = minorRadius !== undefined ? minorRadius : 0.7;
  var uSeg = Math.max(4, uSegments !== undefined ? uSegments : 16);
  var vSeg = Math.max(4, vSegments !== undefined ? vSegments : 16);
  var thick = thickness !== undefined ? thickness : 0.14;

  var vertArr = [];
  var tets = [];
  var ringStride = vSeg;

  // Inner and outer shell layers along the 4D radial direction
  for (var layer = 0; layer < 2; layer++) {
    var scaleOff = layer === 0 ? (1 - thick) : (1 + thick);
    for (var iu = 0; iu < uSeg; iu++) {
      var u = (iu / uSeg) * Math.PI * 2;
      var cu = Math.cos(u);
      var su = Math.sin(u);
      for (var iv = 0; iv < vSeg; iv++) {
        var v = (iv / vSeg) * Math.PI * 2;
        var cv = Math.cos(v);
        var sv = Math.sin(v);
        vertArr.push(R1 * cu * scaleOff, R1 * su * scaleOff, R2 * cv * scaleOff, R2 * sv * scaleOff);
      }
    }
  }

  var layerOffset = uSeg * vSeg;
  for (var iu2 = 0; iu2 < uSeg; iu2++) {
    var nextU = (iu2 + 1) % uSeg;
    for (var iv2 = 0; iv2 < vSeg; iv2++) {
      var nextV = (iv2 + 1) % vSeg;
      var i00 = iu2 * ringStride + iv2;
      var i10 = nextU * ringStride + iv2;
      var i01 = iu2 * ringStride + nextV;
      var i11 = nextU * ringStride + nextV;

      _pushCube5TetraExact(
        tets,
        i00, i10, i01, i11,
        layerOffset + i00, layerOffset + i10, layerOffset + i01, layerOffset + i11
      );
    }
  }

  var IndexArray = vertArr.length / 4 > 65535 ? Uint32Array : Uint16Array;
  return new FW.Polytope(new Float32Array(vertArr), new IndexArray(tets));
};

/**
 * Creates a 4D Duocylinder (D^2 x D^2: x^2+y^2 <= r1^2, z^2+w^2 <= r2^2)
 * decomposed into tetrahedral cells across both boundary 3-manifolds (S^1 x D^2 and D^2 x S^1).
 * @param {number} [radius1=0.75] Disk radius in XY
 * @param {number} [radius2=0.75] Disk radius in ZW
 * @param {number} [segments1=14] Angular segments in XY
 * @param {number} [segments2=14] Angular segments in ZW
 * @returns {FW.Polytope}
 */
FW.Polytope.createDuocylinder = function (radius1, radius2, segments1, segments2) {
  var r1 = radius1 !== undefined ? radius1 : 0.75;
  var r2 = radius2 !== undefined ? radius2 : 0.75;
  var s1 = Math.max(4, segments1 !== undefined ? segments1 : 14);
  var s2 = Math.max(4, segments2 !== undefined ? segments2 : 14);

  var vertArr = [];
  var tets = [];

  // Manifold A: (r1*cos u, r1*sin u, 0, 0) center + Clifford boundary (r1*cos u, r1*sin u, r2*cos v, r2*sin v)
  // Manifold B: (0, 0, r2*cos v, r2*sin v) center + Clifford boundary
  var boundaryStart = 0;
  for (var iu = 0; iu < s1; iu++) {
    var u = (iu / s1) * Math.PI * 2;
    var cu = Math.cos(u), su = Math.sin(u);
    for (var iv = 0; iv < s2; iv++) {
      var v = (iv / s2) * Math.PI * 2;
      vertArr.push(r1 * cu, r1 * su, r2 * Math.cos(v), r2 * Math.sin(v));
    }
  }

  var axisAStart = vertArr.length / 4;
  for (var ia = 0; ia < s1; ia++) {
    var ua = (ia / s1) * Math.PI * 2;
    vertArr.push(r1 * Math.cos(ua), r1 * Math.sin(ua), 0, 0);
  }

  var axisBStart = vertArr.length / 4;
  for (var ib = 0; ib < s2; ib++) {
    var vb = (ib / s2) * Math.PI * 2;
    vertArr.push(0, 0, r2 * Math.cos(vb), r2 * Math.sin(vb));
  }

  for (var u0 = 0; u0 < s1; u0++) {
    var u1 = (u0 + 1) % s1;
    var a0 = axisAStart + u0;
    var a1 = axisAStart + u1;
    for (var v0 = 0; v0 < s2; v0++) {
      var v1 = (v0 + 1) % s2;
      var p00 = boundaryStart + u0 * s2 + v0;
      var p10 = boundaryStart + u1 * s2 + v0;
      var p01 = boundaryStart + u0 * s2 + v1;
      var p11 = boundaryStart + u1 * s2 + v1;

      // Wedge from axis A circle to boundary quad (decomposed into 3 tetrahedra)
      tets.push(a0, a1, p00, p01);
      tets.push(a1, p00, p10, p11);
      tets.push(a1, p00, p01, p11);

      // Wedge from axis B circle to boundary quad
      var b0 = axisBStart + v0;
      var b1 = axisBStart + v1;
      tets.push(b0, b1, p00, p10);
      tets.push(b1, p00, p01, p11);
      tets.push(b1, p00, p10, p11);
    }
  }

  var IndexArray = vertArr.length / 4 > 65535 ? Uint32Array : Uint16Array;
  return new FW.Polytope(new Float32Array(vertArr), new IndexArray(tets));
};

/**
 * Creates a 4D Spherinder (3D sphere extruded along the W-axis: S^2 x I)
 * decomposed into tetrahedral cells including lateral walls and two 3-ball endcaps.
 * @param {number} [radius=0.75] 3D sphere radius
 * @param {number} [heightW=1.2] Extent along the W axis
 * @param {number} [segments=12] Latitudinal/longitudinal resolution
 * @returns {FW.Polytope}
 */
FW.Polytope.createSpherinder = function (radius, heightW, segments) {
  var rad = radius !== undefined ? radius : 0.75;
  var hw = (heightW !== undefined ? heightW : 1.2) * 0.5;
  var seg = Math.max(4, segments !== undefined ? segments : 12);
  var rings = Math.max(3, Math.floor(seg * 0.75));

  // Build 3D UV sphere triangles first, then extrude along W via createHyperprism
  var verts3D = [];
  var tris3D = [];

  for (var r = 0; r <= rings; r++) {
    var phi = (r / rings) * Math.PI;
    var sinPhi = Math.sin(phi);
    var cosPhi = Math.cos(phi);
    for (var s = 0; s <= seg; s++) {
      var theta = (s / seg) * Math.PI * 2;
      verts3D.push(
        rad * sinPhi * Math.cos(theta),
        rad * cosPhi,
        rad * sinPhi * Math.sin(theta)
      );
    }
  }

  var rowStride = seg + 1;
  for (var r2 = 0; r2 < rings; r2++) {
    for (var s2 = 0; s2 < seg; s2++) {
      var i00 = r2 * rowStride + s2;
      var i10 = (r2 + 1) * rowStride + s2;
      var i01 = r2 * rowStride + (s2 + 1);
      var i11 = (r2 + 1) * rowStride + (s2 + 1);
      if (r2 !== 0) tris3D.push(i00, i10, i11);
      if (r2 !== rings - 1) tris3D.push(i00, i11, i01);
    }
  }

  return FW.Polytope.createHyperprism(verts3D, tris3D, hw * 2, true);
};

/**
 * Creates a Hexecontachoron (600-cell / Tetraplex) with 120 vertices and 600 regular tetrahedral cells.
 * @param {number} [size=1] Circumradius scale
 * @returns {FW.Polytope}
 */
FW.Polytope.createHexecontachoron = function (size) {
  var scale = size !== undefined ? size : 1;
  var phi = (1 + Math.sqrt(5)) * 0.5;
  var invPhi = 1 / phi;
  var raw = [];

  // 1) 8 vertices: permutations of (+-1, 0, 0, 0)
  for (var a = 0; a < 4; a++) {
    for (var sa = -1; sa <= 1; sa += 2) {
      var v = [0, 0, 0, 0];
      v[a] = sa;
      raw.push(v);
    }
  }

  // 2) 16 vertices: (+-0.5, +-0.5, +-0.5, +-0.5)
  for (var sx = -1; sx <= 1; sx += 2) {
    for (var sy = -1; sy <= 1; sy += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        for (var sw = -1; sw <= 1; sw += 2) {
          raw.push([sx * 0.5, sy * 0.5, sz * 0.5, sw * 0.5]);
        }
      }
    }
  }

  // 3) 96 vertices: even permutations of (+-phi/2, +-0.5, +-1/(2*phi), 0)
  var evenPerms = [
    [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2],
    [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0],
    [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1],
    [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0]
  ];
  var baseVals = [phi * 0.5, 0.5, invPhi * 0.5, 0];
  for (var p = 0; p < evenPerms.length; p++) {
    var perm = evenPerms[p];
    for (var s0 = -1; s0 <= 1; s0 += 2) {
      for (var s1 = -1; s1 <= 1; s1 += 2) {
        for (var s2 = -1; s2 <= 1; s2 += 2) {
          var vp = [0, 0, 0, 0];
          vp[perm[0]] = s0 * baseVals[0];
          vp[perm[1]] = s1 * baseVals[1];
          vp[perm[2]] = s2 * baseVals[2];
          vp[perm[3]] = 0;
          raw.push(vp);
        }
      }
    }
  }

  var n = raw.length; // 120
  var verts = new Float32Array(n * 4);
  for (var i = 0; i < n; i++) {
    verts[i * 4] = raw[i][0] * scale;
    verts[i * 4 + 1] = raw[i][1] * scale;
    verts[i * 4 + 2] = raw[i][2] * scale;
    verts[i * 4 + 3] = raw[i][3] * scale;
  }

  // Adjacent vertices on unit 600-cell satisfy dot product == phi / 2 (~0.809017)
  var adjDotMin = phi * 0.5 - 0.02;
  var adj = new Array(n);
  for (var i2 = 0; i2 < n; i2++) adj[i2] = [];

  for (var u = 0; u < n; u++) {
    var vu = raw[u];
    for (var w = u + 1; w < n; w++) {
      var vw = raw[w];
      var dot = vu[0] * vw[0] + vu[1] * vw[1] + vu[2] * vw[2] + vu[3] * vw[3];
      if (dot > adjDotMin) {
        adj[u].push(w);
      }
    }
  }

  // Find all 600 4-cliques (ordered u < v < k < l)
  var adjLookup = new Uint8Array(n * n);
  for (var u2 = 0; u2 < n; u2++) {
    for (var idx = 0; idx < adj[u2].length; idx++) {
      adjLookup[u2 * n + adj[u2][idx]] = 1;
    }
  }

  var tets = [];
  for (var a0 = 0; a0 < n; a0++) {
    var na = adj[a0];
    for (var bi = 0; bi < na.length; bi++) {
      var a1 = na[bi];
      for (var ci = bi + 1; ci < na.length; ci++) {
        var a2 = na[ci];
        if (!adjLookup[a1 * n + a2]) continue;
        for (var di = ci + 1; di < na.length; di++) {
          var a3 = na[di];
          if (adjLookup[a1 * n + a3] && adjLookup[a2 * n + a3]) {
            tets.push(a0, a1, a2, a3);
          }
        }
      }
    }
  }

  return new FW.Polytope(verts, new Uint16Array(tets));
};

/**
 * Extrudes any 3D triangle mesh along the W-axis into a 4D Hyperprism.
 * Each 3D triangle (a, b, c) forms a 4D triangular prism decomposed into 3 tetrahedra,
 * plus optional 3D endcap tetrahedra anchored at the 3D centroid.
 * @param {number[]|Float32Array} baseVertices3D Packed x,y,z coordinates (3 floats per vertex)
 * @param {number[]|Uint16Array|Uint32Array} baseIndices3D Packed triangle indices (3 indices per triangle)
 * @param {number} [heightW=1] Total extrusion length along W
 * @param {boolean} [capped=true] Whether to close the W = -h/2 and W = +h/2 3D endcaps
 * @returns {FW.Polytope}
 */
FW.Polytope.createHyperprism = function (baseVertices3D, baseIndices3D, heightW, capped) {
  var hw = (heightW !== undefined ? heightW : 1) * 0.5;
  var addCaps = capped !== false;
  var v3Count = baseVertices3D.length / 3;
  var triCount = baseIndices3D.length / 3;

  var cx = 0, cy = 0, cz = 0;
  for (var i = 0; i < v3Count; i++) {
    cx += baseVertices3D[i * 3];
    cy += baseVertices3D[i * 3 + 1];
    cz += baseVertices3D[i * 3 + 2];
  }
  if (v3Count > 0) {
    cx /= v3Count; cy /= v3Count; cz /= v3Count;
  }

  var totalVerts = v3Count * 2 + (addCaps ? 2 : 0);
  var verts = new Float32Array(totalVerts * 4);
  for (var v = 0; v < v3Count; v++) {
    var x = baseVertices3D[v * 3];
    var y = baseVertices3D[v * 3 + 1];
    var z = baseVertices3D[v * 3 + 2];
    // Bottom copy (w = -hw)
    verts[v * 4] = x;
    verts[v * 4 + 1] = y;
    verts[v * 4 + 2] = z;
    verts[v * 4 + 3] = -hw;
    // Top copy (w = +hw)
    var tv = (v3Count + v) * 4;
    verts[tv] = x;
    verts[tv + 1] = y;
    verts[tv + 2] = z;
    verts[tv + 3] = hw;
  }

  var capBotIdx = v3Count * 2;
  var capTopIdx = v3Count * 2 + 1;
  if (addCaps) {
    verts[capBotIdx * 4] = cx;
    verts[capBotIdx * 4 + 1] = cy;
    verts[capBotIdx * 4 + 2] = cz;
    verts[capBotIdx * 4 + 3] = -hw;

    verts[capTopIdx * 4] = cx;
    verts[capTopIdx * 4 + 1] = cy;
    verts[capTopIdx * 4 + 2] = cz;
    verts[capTopIdx * 4 + 3] = hw;
  }

  var tets = [];
  for (var t = 0; t < triCount; t++) {
    var a0 = baseIndices3D[t * 3];
    var b0 = baseIndices3D[t * 3 + 1];
    var c0 = baseIndices3D[t * 3 + 2];
    var a1 = a0 + v3Count;
    var b1 = b0 + v3Count;
    var c1 = c0 + v3Count;

    // Prism -> 3 tetrahedra
    tets.push(a0, b0, c0, c1);
    tets.push(a0, b0, b1, c1);
    tets.push(a0, a1, b1, c1);

    if (addCaps) {
      tets.push(a0, b0, c0, capBotIdx);
      tets.push(a1, b1, c1, capTopIdx);
    }
  }

  var IndexArray = totalVerts > 65535 ? Uint32Array : Uint16Array;
  return new FW.Polytope(verts, new IndexArray(tets));
};

/**
 * Merges multiple Polytopes (with optional local 4D transforms) into a single Polytope.
 * @param {FW.Polytope[]} polytopes
 * @param {Array<{position?:FW.Vector4, rotation?:FW.Euler4D, scale?:FW.Vector4}>} [transforms]
 * @returns {FW.Polytope}
 */
FW.Polytope.merge = function (polytopes, transforms) {
  var totalVerts = 0;
  var totalTetIdx = 0;
  for (var i = 0; i < polytopes.length; i++) {
    totalVerts += polytopes[i].vertexCount;
    totalTetIdx += polytopes[i].tetraCount * 4;
  }

  var verts = new Float32Array(totalVerts * 4);
  var IndexArray = totalVerts > 65535 ? Uint32Array : Uint16Array;
  var tets = new IndexArray(totalTetIdx);
  var rotMat = new FW.Matrix4D();

  var vCursor = 0;
  var tCursor = 0;
  for (var p = 0; p < polytopes.length; p++) {
    var poly = polytopes[p];
    var tr = transforms && transforms[p] ? transforms[p] : null;
    var pos = tr && tr.position ? tr.position : null;
    var scl = tr && tr.scale ? tr.scale : null;
    var hasRot = !!(tr && tr.rotation);
    if (hasRot) rotMat.fromEuler4D(tr.rotation);

    var px = pos ? pos.x : 0, py = pos ? pos.y : 0, pz = pos ? pos.z : 0, pw = pos ? pos.w : 0;
    var sx = scl ? scl.x : 1, sy = scl ? scl.y : 1, sz = scl ? scl.z : 1, sw = scl ? scl.w : 1;
    var m = rotMat.elements;
    var srcV = poly.vertices;

    for (var vi = 0; vi < poly.vertexCount; vi++) {
      var so = vi * 4;
      var doff = (vCursor + vi) * 4;
      var x = srcV[so] * sx;
      var y = srcV[so + 1] * sy;
      var z = srcV[so + 2] * sz;
      var w = srcV[so + 3] * sw;
      if (hasRot) {
        verts[doff]     = m[0] * x + m[4] * y + m[8] * z  + m[12] * w + px;
        verts[doff + 1] = m[1] * x + m[5] * y + m[9] * z  + m[13] * w + py;
        verts[doff + 2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w + pz;
        verts[doff + 3] = m[3] * x + m[7] * y + m[11] * z + m[15] * w + pw;
      } else {
        verts[doff]     = x + px;
        verts[doff + 1] = y + py;
        verts[doff + 2] = z + pz;
        verts[doff + 3] = w + pw;
      }
    }

    var srcT = poly.tetrahedra;
    for (var ti = 0; ti < srcT.length; ti++) {
      tets[tCursor++] = srcT[ti] + vCursor;
    }
    vCursor += poly.vertexCount;
  }

  return new FW.Polytope(verts, tets);
};

/**
 * Merges another Polytope into a new combined Polytope.
 * @param {FW.Polytope} other
 * @param {{position?:FW.Vector4, rotation?:FW.Euler4D, scale?:FW.Vector4}} [otherTransform]
 * @returns {FW.Polytope}
 */
FW.Polytope.prototype.merge = function (other, otherTransform) {
  return FW.Polytope.merge([this, other], [null, otherTransform || null]);
};

/**
 * Serializes this Polytope into a plain JSON-compatible object.
 * @returns {Object}
 */
FW.Polytope.prototype.toJSON = function () {
  return {
    format: 'FourworldPolytope',
    version: FW.VERSION,
    vertexCount: this.vertexCount,
    tetraCount: this.tetraCount,
    vertices: Array.prototype.slice.call(this.vertices),
    tetrahedra: Array.prototype.slice.call(this.tetrahedra),
    normals4D: Array.prototype.slice.call(this.normals4D)
  };
};

/**
 * Deserializes a Polytope from a JSON string or parsed object.
 * @param {string|Object} json
 * @returns {FW.Polytope}
 */
FW.Polytope.fromJSON = function (json) {
  var data = typeof json === 'string' ? JSON.parse(json) : json;
  var verts = new Float32Array(data.vertices);
  var vCount = verts.length / 4;
  var IndexArray = vCount > 65535 ? Uint32Array : Uint16Array;
  var tets = new IndexArray(data.tetrahedra);
  var normals = data.normals4D ? new Float32Array(data.normals4D) : null;
  return new FW.Polytope(verts, tets, normals);
};

/**
 * Real-time Zero-GC 4D Dimensional Morphing system between two Polytopes.
 * Aligns both topologies on construction into a unified Polytope and interpolates
 * vertex coordinates and 4D tetrahedron normals in place.
 * @class
 * @param {FW.Polytope} polyA Source polytope (progress = 0)
 * @param {FW.Polytope} polyB Target polytope (progress = 1)
 * @param {Object} [options]
 */
FW.MorphPolytope4D = function MorphPolytope4D(polyA, polyB, options) {
  var opts = options || {};
  this.progress = opts.progress !== undefined ? opts.progress : 0;
  this.speed = opts.speed !== undefined ? opts.speed : 0;
  this.loop = !!opts.loop;
  this._dir = 1;

  var maxT = Math.max(polyA.tetraCount, polyB.tetraCount);
  var totalVerts = maxT * 4;
  this._srcA = new Float32Array(totalVerts * 4);
  this._srcB = new Float32Array(totalVerts * 4);
  var curVerts = new Float32Array(totalVerts * 4);
  var IndexArray = totalVerts > 65535 ? Uint32Array : Uint16Array;
  var tets = new IndexArray(maxT * 4);

  for (var t = 0; t < maxT; t++) {
    var ta = t % polyA.tetraCount;
    var tb = t % polyB.tetraCount;
    for (var k = 0; k < 4; k++) {
      var dstV = t * 4 + k;
      tets[dstV] = dstV;

      var ia = polyA.tetrahedra[ta * 4 + k] * 4;
      var ib = polyB.tetrahedra[tb * 4 + k] * 4;
      var o = dstV * 4;
      this._srcA[o] = polyA.vertices[ia];
      this._srcA[o + 1] = polyA.vertices[ia + 1];
      this._srcA[o + 2] = polyA.vertices[ia + 2];
      this._srcA[o + 3] = polyA.vertices[ia + 3];

      this._srcB[o] = polyB.vertices[ib];
      this._srcB[o + 1] = polyB.vertices[ib + 1];
      this._srcB[o + 2] = polyB.vertices[ib + 2];
      this._srcB[o + 3] = polyB.vertices[ib + 3];
    }
  }

  this.polytope = new FW.Polytope(curVerts, tets);
  this.setProgress(this.progress);
};

/**
 * Sets morph interpolation progress [0..1] in place (Zero-GC).
 * @param {number} t
 * @returns {FW.Polytope}
 */
FW.MorphPolytope4D.prototype.setProgress = function (t) {
  var k = t < 0 ? 0 : (t > 1 ? 1 : t);
  this.progress = k;
  var a = this._srcA;
  var b = this._srcB;
  var dst = this.polytope.vertices;
  var invK = 1 - k;
  for (var i = 0; i < dst.length; i++) {
    dst[i] = a[i] * invK + b[i] * k;
  }
  FW.Polytope.computeTetraNormalsInto(dst, this.polytope.tetrahedra, this.polytope.normals4D);
  this.polytope.recomputeBoundingRadius();
  return this.polytope;
};

/**
 * Advances automatic morph animation if speed > 0 (Zero-GC).
 * @param {number} dt
 * @returns {FW.Polytope}
 */
FW.MorphPolytope4D.prototype.update = function (dt) {
  if (this.speed === 0) return this.polytope;
  var next = this.progress + this.speed * this._dir * dt;
  if (this.loop) {
    if (next >= 1) { next = 1; this._dir = -1; }
    else if (next <= 0) { next = 0; this._dir = 1; }
  } else {
    if (next >= 1) next = 1;
    else if (next <= 0) next = 0;
  }
  return this.setProgress(next);
};

// ============================================================================
// 3. ZERO-GC HYPERPLANE SLICER, 4D PERSPECTIVE & NATIVE WEBGL RENDERER
// ============================================================================

/**
 * Zero-GC 4D hyperplane slicer and 4D perspective projector with automatic buffer growth.
 * Supports arbitrary tilted slice hyperplanes (via camera rotation/rotor) as well as
 * full 4D-to-3D perspective projection (`perspective4D`).
 * @class
 * @param {number} [maxTriangles=16384]
 */
FW.Slicer = function Slicer(maxTriangles) {
  this.maxTriangles = maxTriangles || 16384;
  // Per vertex stride: pos(3) + normal4D(4) + rimFactor(1) + deltaW(1) = 9 floats
  this.stride = 9;
  this.vertexBuffer = new Float32Array(this.maxTriangles * 3 * this.stride);
  this.vertexCount = 0;
  this.bufferResized = false;

  // Pre-allocated scratch buffers (Zero-GC)
  this._worldVerts = new Float32Array(4096 * 4);
  this._worldNormals = new Float32Array(4096 * 4);
  this._d = new Float32Array(4);
  this._above = new Uint8Array(4);
  this._below = new Uint8Array(4);
  this._pts = new Float32Array(4 * 3);
  this._idxs = new Int32Array(4);
  this._pairs = new Uint8Array(8);
  this._defaultSliceNormal = new FW.Vector4(0, 0, 0, 1);
  this._defaultCamPos = new FW.Vector4(0, 0, 0, 0);
  this._projVerts = new Float32Array(4 * 3);
};

/**
 * Ensures scratch buffers can hold the polytope's vertices and tetrahedra.
 * @private
 */
FW.Slicer.prototype._ensureCapacity = function (vCount, tCount) {
  if (vCount * 4 > this._worldVerts.length) {
    this._worldVerts = new Float32Array(vCount * 4);
  }
  if (tCount * 4 > this._worldNormals.length) {
    this._worldNormals = new Float32Array(tCount * 4);
  }
};

/**
 * Automatically doubles vertexBuffer capacity when neededTriangles exceeds maxTriangles.
 * Sets this.bufferResized = true so Renderer4D can expand the GPU VBO.
 * @param {number} neededTriangles
 * @private
 */
FW.Slicer.prototype._ensureTriangleCapacity = function (neededTriangles) {
  if (neededTriangles <= this.maxTriangles) return;
  var newMax = this.maxTriangles;
  while (newMax < neededTriangles) {
    newMax *= 2;
  }
  var newBuffer = new Float32Array(newMax * 3 * this.stride);
  newBuffer.set(this.vertexBuffer.subarray(0, this.vertexCount * this.stride));
  this.vertexBuffer = newBuffer;
  this.maxTriangles = newMax;
  this.bufferResized = true;
};

/**
 * Resets the vertex counter before slicing a new batch/object.
 */
FW.Slicer.prototype.begin = function () {
  this.vertexCount = 0;
};

/**
 * Slices (or 4D-perspective-projects) a polytope transformed by rotMatrix, position, and scale.
 * Backwards-compatible with v3.0.0 numeric `wCamera`, and also accepts a `FW.Camera4D` instance
 * to support tilted 4D slice hyperplanes and `perspective4D` mode.
 * @param {FW.Polytope} polytope
 * @param {FW.Matrix4D} rotMatrix 4x4 rotation matrix
 * @param {FW.Vector4} position 4D world position
 * @param {FW.Vector4} scale 4D scale
 * @param {number|FW.Camera4D} wCameraOrCamera Camera W-slice coordinate or Camera4D instance
 * @returns {number} Number of vertices generated for this polytope
 */
FW.Slicer.prototype.slicePolytope = function (polytope, rotMatrix, position, scale, wCameraOrCamera) {
  var sx = scale.x, sy = scale.y, sz = scale.z, sw = scale.w;
  var px = position.x, py = position.y, pz = position.z, pw = position.w;
  var maxScale = Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz), Math.abs(sw));

  var isCam = typeof wCameraOrCamera === 'object' && wCameraOrCamera !== null;
  var cam = isCam ? wCameraOrCamera : null;
  var projMode = cam ? cam.projectionMode : 'slice';
  var camPos = cam ? cam.getEffectivePosition() : this._defaultCamPos.set(0, 0, 0, wCameraOrCamera);
  var sliceN = cam ? cam.getSliceNormal() : this._defaultSliceNormal;
  var nxS = sliceN.x, nyS = sliceN.y, nzS = sliceN.z, nwS = sliceN.w;

  // Signed hyperplane distance from object center to camera's tilted hyperplane
  var centerDeltaW = (px - camPos.x) * nxS + (py - camPos.y) * nyS + (pz - camPos.z) * nzS + (pw - camPos.w) * nwS;

  if (projMode !== 'perspective4D') {
    if (Math.abs(centerDeltaW) > polytope.boundingRadius4D * maxScale) {
      return 0;
    }
  }

  var vCount = polytope.vertexCount;
  var tCount = polytope.tetraCount;
  this._ensureCapacity(vCount, tCount);

  var srcV = polytope.vertices;
  var dstV = this._worldVerts;
  var m = rotMatrix.elements;

  for (var i = 0; i < vCount; i++) {
    var o = i * 4;
    var x = srcV[o] * sx;
    var y = srcV[o + 1] * sy;
    var z = srcV[o + 2] * sz;
    var w = srcV[o + 3] * sw;
    dstV[o]     = m[0] * x + m[4] * y + m[8] * z  + m[12] * w + px;
    dstV[o + 1] = m[1] * x + m[5] * y + m[9] * z  + m[13] * w + py;
    dstV[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w + pz;
    dstV[o + 3] = m[3] * x + m[7] * y + m[11] * z + m[15] * w + pw;
  }

  var srcN = polytope.normals4D;
  var dstN = this._worldNormals;
  for (var ni = 0; ni < tCount; ni++) {
    var no = ni * 4;
    var nx = srcN[no], ny = srcN[no + 1], nz = srcN[no + 2], nw = srcN[no + 3];
    dstN[no]     = m[0] * nx + m[4] * ny + m[8] * nz  + m[12] * nw;
    dstN[no + 1] = m[1] * nx + m[5] * ny + m[9] * nz  + m[13] * nw;
    dstN[no + 2] = m[2] * nx + m[6] * ny + m[10] * nz + m[14] * nw;
    dstN[no + 3] = m[3] * nx + m[7] * ny + m[11] * nz + m[15] * nw;
  }

  if (projMode === 'perspective4D') {
    return this._projectPerspective4D(polytope, cam, camPos, sliceN, centerDeltaW);
  }

  var tets = polytope.tetrahedra;
  var out = this.vertexBuffer;
  var startVert = this.vertexCount;
  var cpx = camPos.x, cpy = camPos.y, cpz = camPos.z, cpw = camPos.w;

  var d = this._d;
  var above = this._above;
  var below = this._below;
  var pts = this._pts;
  var idxs = this._idxs;
  var pairs = this._pairs;

  for (var t = 0; t < tCount; t++) {
    var to = t * 4;
    var idx0 = tets[to] * 4;
    var idx1 = tets[to + 1] * 4;
    var idx2 = tets[to + 2] * 4;
    var idx3 = tets[to + 3] * 4;

    d[0] = (dstV[idx0] - cpx) * nxS + (dstV[idx0 + 1] - cpy) * nyS + (dstV[idx0 + 2] - cpz) * nzS + (dstV[idx0 + 3] - cpw) * nwS;
    d[1] = (dstV[idx1] - cpx) * nxS + (dstV[idx1 + 1] - cpy) * nyS + (dstV[idx1 + 2] - cpz) * nzS + (dstV[idx1 + 3] - cpw) * nwS;
    d[2] = (dstV[idx2] - cpx) * nxS + (dstV[idx2 + 1] - cpy) * nyS + (dstV[idx2 + 2] - cpz) * nzS + (dstV[idx2 + 3] - cpw) * nwS;
    d[3] = (dstV[idx3] - cpx) * nxS + (dstV[idx3 + 1] - cpy) * nyS + (dstV[idx3 + 2] - cpz) * nzS + (dstV[idx3 + 3] - cpw) * nwS;

    var aCount = 0;
    var bCount = 0;
    for (var k = 0; k < 4; k++) {
      if (d[k] >= 0) {
        above[aCount++] = k;
      } else {
        below[bCount++] = k;
      }
    }

    if (aCount === 0 || bCount === 0) continue;

    var nOff = t * 4;
    var wnx = dstN[nOff], wny = dstN[nOff + 1], wnz = dstN[nOff + 2], wnw = dstN[nOff + 3];
    idxs[0] = idx0;
    idxs[1] = idx1;
    idxs[2] = idx2;
    idxs[3] = idx3;

    if (aCount === 1 || bCount === 1) {
      this._ensureTriangleCapacity((this.vertexCount / 3) + 1);
      out = this.vertexBuffer;

      var solo = aCount === 1 ? above[0] : below[0];
      var others = aCount === 1 ? below : above;
      var sIdx = idxs[solo];
      var dSolo = d[solo];

      for (var p = 0; p < 3; p++) {
        var oCorner = others[p];
        var oIdx = idxs[oCorner];
        var dw = dSolo - d[oCorner];
        var frac = Math.abs(dw) < 1e-6 ? 0.5 : dSolo / dw;
        pts[p * 3]     = dstV[sIdx]     + (dstV[oIdx]     - dstV[sIdx])     * frac;
        pts[p * 3 + 1] = dstV[sIdx + 1] + (dstV[oIdx + 1] - dstV[sIdx + 1]) * frac;
        pts[p * 3 + 2] = dstV[sIdx + 2] + (dstV[oIdx + 2] - dstV[sIdx + 2]) * frac;
      }

      this._emitTriangle(
        pts[0], pts[1], pts[2],
        pts[3], pts[4], pts[5],
        pts[6], pts[7], pts[8],
        wnx, wny, wnz, wnw, centerDeltaW, out
      );
    } else {
      this._ensureTriangleCapacity((this.vertexCount / 3) + 2);
      out = this.vertexBuffer;

      var a0 = above[0], a1 = above[1];
      var b0 = below[0], b1 = below[1];
      pairs[0] = a0; pairs[1] = b0;
      pairs[2] = a0; pairs[3] = b1;
      pairs[4] = a1; pairs[5] = b1;
      pairs[6] = a1; pairs[7] = b0;

      for (var q = 0; q < 4; q++) {
        var cA = pairs[q * 2];
        var cB = pairs[q * 2 + 1];
        var iA = idxs[cA];
        var iB = idxs[cB];
        var dw2 = d[cA] - d[cB];
        var frac2 = Math.abs(dw2) < 1e-6 ? 0.5 : d[cA] / dw2;
        pts[q * 3]     = dstV[iA]     + (dstV[iB]     - dstV[iA])     * frac2;
        pts[q * 3 + 1] = dstV[iA + 1] + (dstV[iB + 1] - dstV[iA + 1]) * frac2;
        pts[q * 3 + 2] = dstV[iA + 2] + (dstV[iB + 2] - dstV[iA + 2]) * frac2;
      }

      this._emitTriangle(
        pts[0], pts[1], pts[2],
        pts[3], pts[4], pts[5],
        pts[6], pts[7], pts[8],
        wnx, wny, wnz, wnw, centerDeltaW, out
      );
      this._emitTriangle(
        pts[0], pts[1], pts[2],
        pts[6], pts[7], pts[8],
        pts[9], pts[10], pts[11],
        wnx, wny, wnz, wnw, centerDeltaW, out
      );
    }
  }

  return this.vertexCount - startVert;
};

/**
 * Projects all tetrahedral faces from 4D into 3D using W-axis perspective (`wFocalLength`).
 * Zero-GC implementation using pre-allocated buffers.
 * @private
 */
FW.Slicer.prototype._projectPerspective4D = function (polytope, cam, camPos, sliceN, centerDeltaW) {
  var tCount = polytope.tetraCount;
  var tets = polytope.tetrahedra;
  var dstV = this._worldVerts;
  var dstN = this._worldNormals;
  var focal = Math.max(0.25, cam.wFocalLength || 3.5);
  var startVert = this.vertexCount;
  var nxS = sliceN.x, nyS = sliceN.y, nzS = sliceN.z, nwS = sliceN.w;
  var cpx = camPos.x, cpy = camPos.y, cpz = camPos.z, cpw = camPos.w;
  var pv = this._projVerts;
  var d = this._d;

  this._ensureTriangleCapacity((this.vertexCount / 3) + tCount * 4);
  var out = this.vertexBuffer;

  for (var t = 0; t < tCount; t++) {
    var to = t * 4;
    var nOff = t * 4;
    var wnx = dstN[nOff], wny = dstN[nOff + 1], wnz = dstN[nOff + 2], wnw = dstN[nOff + 3];

    var behind = false;
    for (var k = 0; k < 4; k++) {
      var vi = tets[to + k] * 4;
      var vx = dstV[vi], vy = dstV[vi + 1], vz = dstV[vi + 2], vw = dstV[vi + 3];
      var dw = (vx - cpx) * nxS + (vy - cpy) * nyS + (vz - cpz) * nzS + (vw - cpw) * nwS;
      var denom = focal + dw;
      if (denom <= 0.15) {
        behind = true;
        break;
      }
      var persp = focal / denom;
      d[k] = dw;
      pv[k * 3]     = cpx + (vx - cpx) * persp;
      pv[k * 3 + 1] = cpy + (vy - cpy) * persp;
      pv[k * 3 + 2] = cpz + (vz - cpz) * persp;
    }
    if (behind) continue;

    var avgW = (d[0] + d[1] + d[2] + d[3]) * 0.25 + (centerDeltaW * 0.0);
    // Emit the 4 triangular faces of the tetrahedron
    this._emitTriangle(pv[0], pv[1], pv[2], pv[3], pv[4], pv[5], pv[6], pv[7], pv[8], wnx, wny, wnz, wnw, avgW, out);
    this._emitTriangle(pv[0], pv[1], pv[2], pv[3], pv[4], pv[5], pv[9], pv[10], pv[11], wnx, wny, wnz, wnw, avgW, out);
    this._emitTriangle(pv[0], pv[1], pv[2], pv[6], pv[7], pv[8], pv[9], pv[10], pv[11], wnx, wny, wnz, wnw, avgW, out);
    this._emitTriangle(pv[3], pv[4], pv[5], pv[6], pv[7], pv[8], pv[9], pv[10], pv[11], wnx, wny, wnz, wnw, avgW, out);
  }

  return this.vertexCount - startVert;
};

/**
 * Emits a single triangle with 4D normal and rim/barycentric metadata into out.
 * @private
 */
FW.Slicer.prototype._emitTriangle = function (
  x0, y0, z0, x1, y1, z1, x2, y2, z2,
  nx, ny, nz, nw, deltaW, out
) {
  var ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
  var vx = x2 - x0, vy = y2 - y0, vz = z2 - z0;
  var cx = uy * vz - uz * vy;
  var cy = uz * vx - ux * vz;
  var cz = ux * vy - uy * vx;

  if (cx * nx + cy * ny + cz * nz < 0) {
    var tx = x1, ty = y1, tz = z1;
    x1 = x2; y1 = y2; z1 = z2;
    x2 = tx; y2 = ty; z2 = tz;
  }

  var base = this.vertexCount * this.stride;
  out[base] = x0; out[base + 1] = y0; out[base + 2] = z0;
  out[base + 3] = nx; out[base + 4] = ny; out[base + 5] = nz; out[base + 6] = nw;
  out[base + 7] = 1.0; out[base + 8] = deltaW;

  out[base + 9] = x1; out[base + 10] = y1; out[base + 11] = z1;
  out[base + 12] = nx; out[base + 13] = ny; out[base + 14] = nz; out[base + 15] = nw;
  out[base + 16] = 0.0; out[base + 17] = deltaW;

  out[base + 18] = x2; out[base + 19] = y2; out[base + 20] = z2;
  out[base + 21] = nx; out[base + 22] = ny; out[base + 23] = nz; out[base + 24] = nw;
  out[base + 25] = 0.5; out[base + 26] = deltaW;

  this.vertexCount += 3;
};

/**
 * 4D spectral material parameters for GLSL rendering, including W-Ghost hologram and W-Shadow settings.
 * @class
 * @param {Object} [options]
 */
FW.Material4D = function Material4D(options) {
  var opts = options || {};
  this.baseColor = opts.baseColor ? opts.baseColor.slice() : [0.35, 0.72, 1.0];
  this.coolColor = opts.coolColor ? opts.coolColor.slice() : [0.1, 0.55, 1.0];
  this.warmColor = opts.warmColor ? opts.warmColor.slice() : [1.0, 0.35, 0.65];
  this.rimColor = opts.rimColor ? opts.rimColor.slice() : [0.6, 0.95, 1.0];
  this.rimPower = opts.rimPower !== undefined ? opts.rimPower : 2.2;
  this.rimIntensity = opts.rimIntensity !== undefined ? opts.rimIntensity : 1.35;
  this.wRange = opts.wRange !== undefined ? opts.wRange : 2.5;
  this.opacity = opts.opacity !== undefined ? opts.opacity : 0.92;
  this.ambient = opts.ambient !== undefined ? opts.ambient : 0.25;
  this.ghostRange = opts.ghostRange !== undefined ? opts.ghostRange : 0.0;
  this.ghostOpacity = opts.ghostOpacity !== undefined ? opts.ghostOpacity : 0.18;
  this.castWShadow = opts.castWShadow !== undefined ? opts.castWShadow : true;
};

/**
 * Native WebGL 1.0/2.0 4D Renderer.
 * Compiles GLSL spectral shaders, performs opaque/transparent two-pass sorting,
 * W-Ghost projection, W-Shadow hyperplane projection, W-Sonar, W-Echo, dynamic VBO resizing,
 * and WebGL context lost/restored handling.
 * @class
 * @param {HTMLCanvasElement} canvas
 * @param {Object} [options]
 */
FW.Renderer4D = function Renderer4D(canvas, options) {
  var opts = options || {};
  this.canvas = canvas;
  this._glOpts = {
    alpha: opts.alpha !== undefined ? opts.alpha : false,
    antialias: opts.antialias !== undefined ? opts.antialias : true,
    depth: true
  };
  this.gl = canvas.getContext('webgl2', this._glOpts) ||
            canvas.getContext('webgl', this._glOpts) ||
            canvas.getContext('experimental-webgl', this._glOpts);

  if (!this.gl) {
    throw new Error('Fourworld.js: WebGL is not supported in this browser.');
  }

  this.clearColor = opts.clearColor || [0.03, 0.04, 0.08, 1.0];
  this.lightDir4D = opts.lightDir4D || new FW.Vector4(0.5, 0.8, 0.4, 0.35).normalize();
  this.slicer = new FW.Slicer(opts.maxTriangles || 16384);
  this.defaultMaterial = new FW.Material4D();
  this.wShadowRange = opts.wShadowRange !== undefined ? opts.wShadowRange : 4.5;
  this.wShadowOpacity = opts.wShadowOpacity !== undefined ? opts.wShadowOpacity : 0.22;
  this.contextLost = false;

  // Frame telemetry stats for DebugHUD4D
  this.stats = {
    triangles: 0,
    activeTetrahedra: 0,
    drawCalls: 0
  };

  // Pre-allocated sort & W-shadow scratch arrays (Zero-GC)
  this._transparentList = [];
  this._transparentDistSq = new Float32Array(256);
  this._shadowVerts = new Float32Array(4096 * 4);
  this._shadowMat = new FW.Material4D({
    baseColor: [0.04, 0.06, 0.12],
    coolColor: [0.02, 0.08, 0.18],
    warmColor: [0.14, 0.04, 0.12],
    rimColor: [0.22, 0.45, 0.72],
    rimIntensity: 0.45,
    ambient: 0.85,
    opacity: 0.22
  });

  this._initShaders();
  this._initBuffers();
  this._bindContextEvents();
  this.setSize(canvas.width || 800, canvas.height || 600);
};

FW.EventEmitter.mixin(FW.Renderer4D);

FW.Renderer4D.prototype._bindContextEvents = function () {
  if (!this.canvas || !this.canvas.addEventListener) return;
  var self = this;
  this._onContextLost = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    self.contextLost = true;
    self.emit('contextlost', e);
  };
  this._onContextRestored = function (e) {
    self.contextLost = false;
    self._initShaders();
    self._initBuffers();
    self.setSize(self.canvas.width || 800, self.canvas.height || 600);
    self.emit('contextrestored', e);
  };
  this.canvas.addEventListener('webglcontextlost', this._onContextLost, false);
  this.canvas.addEventListener('webglcontextrestored', this._onContextRestored, false);
};

FW.Renderer4D.prototype._compileShader = function (type, src) {
  var gl = this.gl;
  var shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    var err = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error('Fourworld.js Shader Compile Error: ' + err);
  }
  return shader;
};

FW.Renderer4D.prototype._createProgram = function (vsSrc, fsSrc) {
  var gl = this.gl;
  var vs = this._compileShader(gl.VERTEX_SHADER, vsSrc);
  var fs = this._compileShader(gl.FRAGMENT_SHADER, fsSrc);
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    var err = gl.getProgramInfoLog(prog);
    throw new Error('Fourworld.js Program Link Error: ' + err);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return prog;
};

FW.Renderer4D.prototype._initShaders = function () {
  var gl = this.gl;

  var meshVS = [
    'precision highp float;',
    'attribute vec3 aPosition;',
    'attribute vec4 aNormal4D;',
    'attribute float aEdgeFactor;',
    'attribute float aDeltaW;',
    'uniform mat4 uViewProj;',
    'varying vec3 vWorldPos;',
    'varying vec4 vNormal4D;',
    'varying float vEdgeFactor;',
    'varying float vDeltaW;',
    'void main() {',
    '  vWorldPos = aPosition;',
    '  vNormal4D = aNormal4D;',
    '  vEdgeFactor = aEdgeFactor;',
    '  vDeltaW = aDeltaW;',
    '  gl_Position = uViewProj * vec4(aPosition, 1.0);',
    '}'
  ].join('\n');

  var meshFS = [
    'precision highp float;',
    'varying vec3 vWorldPos;',
    'varying vec4 vNormal4D;',
    'varying float vEdgeFactor;',
    'varying float vDeltaW;',
    'uniform vec3 uCameraPos;',
    'uniform vec4 uLightDir4D;',
    'uniform vec3 uBaseColor;',
    'uniform vec3 uCoolColor;',
    'uniform vec3 uWarmColor;',
    'uniform vec3 uRimColor;',
    'uniform float uRimPower;',
    'uniform float uRimIntensity;',
    'uniform float uWRange;',
    'uniform float uOpacity;',
    'uniform float uAmbient;',
    'void main() {',
    '  vec4 n4 = normalize(vNormal4D);',
    '  vec4 l4 = normalize(uLightDir4D);',
    '  float diff4D = max(dot(n4, l4), 0.0);',
    '  float wNorm = clamp(vDeltaW / max(uWRange, 0.001), -1.0, 1.0);',
    '  vec3 spectral = wNorm < 0.0',
    '    ? mix(uBaseColor, uCoolColor, -wNorm)',
    '    : mix(uBaseColor, uWarmColor, wNorm);',
    '  vec3 viewDir = normalize(uCameraPos - vWorldPos);',
    '  vec3 n3 = normalize(n4.xyz + vec3(0.0001));',
    '  float fresnel = pow(1.0 - clamp(abs(dot(viewDir, n3)), 0.0, 1.0), uRimPower);',
    '  float sliceEdge = pow(abs(vEdgeFactor - 0.5) * 2.0, 3.0) * 0.45;',
    '  vec3 lit = spectral * (uAmbient + diff4D * (1.0 - uAmbient));',
    '  vec3 glow = uRimColor * (fresnel * uRimIntensity + sliceEdge);',
    '  gl_FragColor = vec4(lit + glow, uOpacity);',
    '}'
  ].join('\n');

  this.meshProgram = this._createProgram(meshVS, meshFS);
  this.meshLoc = {
    aPosition: gl.getAttribLocation(this.meshProgram, 'aPosition'),
    aNormal4D: gl.getAttribLocation(this.meshProgram, 'aNormal4D'),
    aEdgeFactor: gl.getAttribLocation(this.meshProgram, 'aEdgeFactor'),
    aDeltaW: gl.getAttribLocation(this.meshProgram, 'aDeltaW'),
    uViewProj: gl.getUniformLocation(this.meshProgram, 'uViewProj'),
    uCameraPos: gl.getUniformLocation(this.meshProgram, 'uCameraPos'),
    uLightDir4D: gl.getUniformLocation(this.meshProgram, 'uLightDir4D'),
    uBaseColor: gl.getUniformLocation(this.meshProgram, 'uBaseColor'),
    uCoolColor: gl.getUniformLocation(this.meshProgram, 'uCoolColor'),
    uWarmColor: gl.getUniformLocation(this.meshProgram, 'uWarmColor'),
    uRimColor: gl.getUniformLocation(this.meshProgram, 'uRimColor'),
    uRimPower: gl.getUniformLocation(this.meshProgram, 'uRimPower'),
    uRimIntensity: gl.getUniformLocation(this.meshProgram, 'uRimIntensity'),
    uWRange: gl.getUniformLocation(this.meshProgram, 'uWRange'),
    uOpacity: gl.getUniformLocation(this.meshProgram, 'uOpacity'),
    uAmbient: gl.getUniformLocation(this.meshProgram, 'uAmbient')
  };

  var lineVS = [
    'precision highp float;',
    'attribute vec3 aPosition;',
    'attribute vec4 aColor;',
    'uniform mat4 uViewProj;',
    'varying vec4 vColor;',
    'void main() {',
    '  vColor = aColor;',
    '  gl_Position = uViewProj * vec4(aPosition, 1.0);',
    '}'
  ].join('\n');

  var lineFS = [
    'precision highp float;',
    'varying vec4 vColor;',
    'void main() {',
    '  gl_FragColor = vColor;',
    '}'
  ].join('\n');

  this.lineProgram = this._createProgram(lineVS, lineFS);
  this.lineLoc = {
    aPosition: gl.getAttribLocation(this.lineProgram, 'aPosition'),
    aColor: gl.getAttribLocation(this.lineProgram, 'aColor'),
    uViewProj: gl.getUniformLocation(this.lineProgram, 'uViewProj')
  };

  var pointVS = [
    'precision highp float;',
    'attribute vec3 aPosition;',
    'attribute vec4 aColor;',
    'attribute float aSize;',
    'uniform mat4 uViewProj;',
    'uniform float uViewportHeight;',
    'varying vec4 vColor;',
    'void main() {',
    '  vColor = aColor;',
    '  vec4 clip = uViewProj * vec4(aPosition, 1.0);',
    '  gl_Position = clip;',
    '  gl_PointSize = clamp((aSize * uViewportHeight) / max(clip.w, 0.1), 1.0, 96.0);',
    '}'
  ].join('\n');

  var pointFS = [
    'precision highp float;',
    'varying vec4 vColor;',
    'void main() {',
    '  vec2 c = gl_PointCoord * 2.0 - 1.0;',
    '  float r2 = dot(c, c);',
    '  if (r2 > 1.0) discard;',
    '  float falloff = pow(1.0 - r2, 2.0);',
    '  gl_FragColor = vec4(vColor.rgb, vColor.a * falloff);',
    '}'
  ].join('\n');

  this.pointProgram = this._createProgram(pointVS, pointFS);
  this.pointLoc = {
    aPosition: gl.getAttribLocation(this.pointProgram, 'aPosition'),
    aColor: gl.getAttribLocation(this.pointProgram, 'aColor'),
    aSize: gl.getAttribLocation(this.pointProgram, 'aSize'),
    uViewProj: gl.getUniformLocation(this.pointProgram, 'uViewProj'),
    uViewportHeight: gl.getUniformLocation(this.pointProgram, 'uViewportHeight')
  };
};

FW.Renderer4D.prototype._initBuffers = function () {
  var gl = this.gl;
  this.meshVBO = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, this.meshVBO);
  gl.bufferData(gl.ARRAY_BUFFER, this.slicer.vertexBuffer.byteLength, gl.DYNAMIC_DRAW);

  this.lineVBO = gl.createBuffer();
  this.pointVBO = gl.createBuffer();
};

/**
 * Resizes the WebGL canvas and updates viewport.
 * @param {number} width
 * @param {number} height
 */
FW.Renderer4D.prototype.setSize = function (width, height) {
  var w = Math.max(1, Math.floor(width));
  var h = Math.max(1, Math.floor(height));
  this.canvas.width = w;
  this.canvas.height = h;
  if (!this.contextLost && this.gl) {
    this.gl.viewport(0, 0, w, h);
  }
};

/**
 * Clears color and depth buffers and resets per-frame render telemetry.
 */
FW.Renderer4D.prototype.clear = function () {
  if (this.contextLost) return;
  var gl = this.gl;
  var c = this.clearColor;
  gl.clearColor(c[0], c[1], c[2], c[3]);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  this.stats.triangles = 0;
  this.stats.activeTetrahedra = 0;
  this.stats.drawCalls = 0;
};

/**
 * Draws a 4D Grid4D using gl.LINES.
 * @param {FW.Grid4D} grid
 * @param {FW.Camera4D} camera
 */
FW.Renderer4D.prototype.renderGrid = function (grid, camera) {
  if (this.contextLost) return;
  var gl = this.gl;
  var vertCount = grid.build(camera.w);
  if (vertCount === 0) return;

  var vp = camera.getViewProjectionMatrix();
  gl.useProgram(this.lineProgram);
  gl.uniformMatrix4fv(this.lineLoc.uViewProj, false, vp.elements);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  gl.bindBuffer(gl.ARRAY_BUFFER, this.lineVBO);
  gl.bufferData(gl.ARRAY_BUFFER, grid.buffer.subarray(0, vertCount * 7), gl.DYNAMIC_DRAW);

  var stride = 7 * 4;
  gl.enableVertexAttribArray(this.lineLoc.aPosition);
  gl.vertexAttribPointer(this.lineLoc.aPosition, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(this.lineLoc.aColor);
  gl.vertexAttribPointer(this.lineLoc.aColor, 4, gl.FLOAT, false, stride, 3 * 4);

  gl.drawArrays(gl.LINES, 0, vertCount);
  this.stats.drawCalls++;
};

/**
 * Draws colored 3D line segments (stride 7: x,y,z,r,g,b,a) using lineProgram.
 * @param {Float32Array} buffer
 * @param {number} vertCount
 * @param {FW.Camera4D} camera
 * @param {boolean} [additive=false]
 */
FW.Renderer4D.prototype.renderLines = function (buffer, vertCount, camera, additive) {
  if (this.contextLost || vertCount <= 0) return;
  var gl = this.gl;
  var vp = camera.getViewProjectionMatrix();
  gl.useProgram(this.lineProgram);
  gl.uniformMatrix4fv(this.lineLoc.uViewProj, false, vp.elements);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);

  gl.bindBuffer(gl.ARRAY_BUFFER, this.lineVBO);
  gl.bufferData(gl.ARRAY_BUFFER, buffer.subarray(0, vertCount * 7), gl.DYNAMIC_DRAW);

  var stride = 7 * 4;
  gl.enableVertexAttribArray(this.lineLoc.aPosition);
  gl.vertexAttribPointer(this.lineLoc.aPosition, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(this.lineLoc.aColor);
  gl.vertexAttribPointer(this.lineLoc.aColor, 4, gl.FLOAT, false, stride, 3 * 4);

  gl.drawArrays(gl.LINES, 0, vertCount);
  gl.depthMask(true);
  this.stats.drawCalls++;
};

/**
 * Uploads material uniforms and draws sliced vertices from slicer.vertexBuffer.
 * Handles dynamic VBO expansion when slicer.bufferResized is true.
 * @private
 */
FW.Renderer4D.prototype._drawSlicedMesh = function (mat, vertCount, opacity) {
  var gl = this.gl;
  var floatStride = this.slicer.stride;

  if (this.slicer.bufferResized) {
    gl.bufferData(gl.ARRAY_BUFFER, this.slicer.vertexBuffer.byteLength, gl.DYNAMIC_DRAW);
    this.slicer.bufferResized = false;
  }

  gl.uniform3fv(this.meshLoc.uBaseColor, mat.baseColor);
  gl.uniform3fv(this.meshLoc.uCoolColor, mat.coolColor);
  gl.uniform3fv(this.meshLoc.uWarmColor, mat.warmColor);
  gl.uniform3fv(this.meshLoc.uRimColor, mat.rimColor);
  gl.uniform1f(this.meshLoc.uRimPower, mat.rimPower);
  gl.uniform1f(this.meshLoc.uRimIntensity, mat.rimIntensity);
  gl.uniform1f(this.meshLoc.uWRange, mat.wRange);
  gl.uniform1f(this.meshLoc.uOpacity, opacity);
  gl.uniform1f(this.meshLoc.uAmbient, mat.ambient);

  gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.slicer.vertexBuffer.subarray(0, vertCount * floatStride));
  gl.drawArrays(gl.TRIANGLES, 0, vertCount);
  this.stats.triangles += (vertCount / 3) | 0;
  this.stats.drawCalls++;
};

/**
 * Slices and renders a list of 4D objects (Entity4D / Mesh4D) in two passes:
 * Pass 1: Opaque objects (opacity >= 0.999) with depthMask(true).
 * Pass 2: Transparent objects (opacity < 0.999) and W-Ghost projections sorted back-to-front with depthMask(false).
 * @param {Array} objects
 * @param {FW.Camera4D} camera
 */
FW.Renderer4D.prototype.renderObjects = function (objects, camera) {
  if (this.contextLost) return;
  var gl = this.gl;
  var vp = camera.getViewProjectionMatrix();
  var camPos = camera.getEffectivePosition();

  gl.useProgram(this.meshProgram);
  gl.uniformMatrix4fv(this.meshLoc.uViewProj, false, vp.elements);
  gl.uniform3f(this.meshLoc.uCameraPos, camPos.x, camPos.y, camPos.z);
  gl.uniform4f(
    this.meshLoc.uLightDir4D,
    this.lightDir4D.x, this.lightDir4D.y, this.lightDir4D.z, this.lightDir4D.w
  );

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  var floatStride = this.slicer.stride;
  var byteStride = floatStride * 4;

  gl.bindBuffer(gl.ARRAY_BUFFER, this.meshVBO);
  gl.enableVertexAttribArray(this.meshLoc.aPosition);
  gl.vertexAttribPointer(this.meshLoc.aPosition, 3, gl.FLOAT, false, byteStride, 0);
  gl.enableVertexAttribArray(this.meshLoc.aNormal4D);
  gl.vertexAttribPointer(this.meshLoc.aNormal4D, 4, gl.FLOAT, false, byteStride, 3 * 4);
  gl.enableVertexAttribArray(this.meshLoc.aEdgeFactor);
  gl.vertexAttribPointer(this.meshLoc.aEdgeFactor, 1, gl.FLOAT, false, byteStride, 7 * 4);
  gl.enableVertexAttribArray(this.meshLoc.aDeltaW);
  gl.vertexAttribPointer(this.meshLoc.aDeltaW, 1, gl.FLOAT, false, byteStride, 8 * 4);

  var transList = this._transparentList;
  transList.length = 0;

  // Pass 1: Opaque objects (material.opacity >= 0.999)
  gl.depthMask(true);
  for (var i = 0; i < objects.length; i++) {
    var obj = objects[i];
    if (!obj.visible || !obj.polytope) continue;

    this.stats.activeTetrahedra += obj.polytope.tetraCount;
    var mat = obj.material || this.defaultMaterial;
    if (mat.opacity < 0.999) {
      transList.push(obj);
      continue;
    }

    this.slicer.begin();
    var rotMat = obj.getRotationMatrix();
    var vertCount = this.slicer.slicePolytope(
      obj.polytope, rotMat, obj.position, obj.scale, camera
    );

    if (vertCount > 0) {
      this._drawSlicedMesh(mat, vertCount, mat.opacity);
    } else if (mat.ghostRange > 0 && Math.abs(obj.position.w - camPos.w) <= mat.ghostRange) {
      transList.push(obj);
    }
  }

  // Pass 2: Transparent & W-Ghost objects sorted back-to-front by 3D squared distance
  var tCount = transList.length;
  if (tCount > 0) {
    if (tCount > this._transparentDistSq.length) {
      var newCap = this._transparentDistSq.length;
      while (newCap < tCount) newCap *= 2;
      this._transparentDistSq = new Float32Array(newCap);
    }
    var distSqArr = this._transparentDistSq;
    for (var ti = 0; ti < tCount; ti++) {
      var to = transList[ti];
      var dx = to.position.x - camPos.x;
      var dy = to.position.y - camPos.y;
      var dz = to.position.z - camPos.z;
      distSqArr[ti] = dx * dx + dy * dy + dz * dz;
    }

    for (var si = 1; si < tCount; si++) {
      var keyObj = transList[si];
      var keyDist = distSqArr[si];
      var sj = si - 1;
      while (sj >= 0 && distSqArr[sj] < keyDist) {
        transList[sj + 1] = transList[sj];
        distSqArr[sj + 1] = distSqArr[sj];
        sj--;
      }
      transList[sj + 1] = keyObj;
      distSqArr[sj + 1] = keyDist;
    }

    gl.depthMask(false);
    for (var j = 0; j < tCount; j++) {
      var tObj = transList[j];
      var tMat = tObj.material || this.defaultMaterial;

      this.slicer.begin();
      var tRotMat = tObj.getRotationMatrix();
      var tVertCount = this.slicer.slicePolytope(
        tObj.polytope, tRotMat, tObj.position, tObj.scale, camera
      );
      var effectiveOpacity = tMat.opacity;

      if (tVertCount === 0) {
        var rawDeltaW = tObj.position.w - camPos.w;
        var absDeltaW = Math.abs(rawDeltaW);
        if (tMat.ghostRange > 0 && absDeltaW <= tMat.ghostRange) {
          var origW = tObj.position.w;
          tObj.position.w = camPos.w;
          tVertCount = this.slicer.slicePolytope(
            tObj.polytope, tRotMat, tObj.position, tObj.scale, camera
          );
          tObj.position.w = origW;

          if (tVertCount > 0) {
            var vBuf = this.slicer.vertexBuffer;
            for (var vi = 0; vi < tVertCount; vi++) {
              vBuf[vi * floatStride + 8] = rawDeltaW;
            }
            effectiveOpacity = tMat.ghostOpacity * (1.0 - absDeltaW / tMat.ghostRange);
          }
        }
      }

      if (tVertCount > 0 && effectiveOpacity > 0.0001) {
        this._drawSlicedMesh(tMat, tVertCount, effectiveOpacity);
      }
    }
    gl.depthMask(true);
  }
};

/**
 * Projects 4D shadows (W-Shadow) of objects floating in other W-coordinates onto the current
 * camera W-hyperplane along `renderer.lightDir4D` (Zero-GC).
 * @param {FW.Entity4D[]} objects
 * @param {FW.Camera4D} camera
 */
FW.Renderer4D.prototype.renderWShadows = function (objects, camera) {
  if (this.contextLost || camera.projectionMode === 'perspective4D') return;
  var lx = this.lightDir4D.x;
  var ly = this.lightDir4D.y;
  var lz = this.lightDir4D.z;
  var lw = this.lightDir4D.w;
  var safeLw = Math.abs(lw) < 0.08 ? (lw >= 0 ? 0.08 : -0.08) : lw;

  var gl = this.gl;
  var vp = camera.getViewProjectionMatrix();
  var camPos = camera.getEffectivePosition();
  var sliceN = camera.getSliceNormal();
  var nxS = sliceN.x, nyS = sliceN.y, nzS = sliceN.z, nwS = sliceN.w;
  var denomLight = lx * nxS + ly * nyS + lz * nzS + safeLw * nwS;
  if (Math.abs(denomLight) < 0.05) denomLight = denomLight >= 0 ? 0.05 : -0.05;

  gl.useProgram(this.meshProgram);
  gl.uniformMatrix4fv(this.meshLoc.uViewProj, false, vp.elements);
  gl.uniform3f(this.meshLoc.uCameraPos, camPos.x, camPos.y, camPos.z);
  gl.uniform4f(this.meshLoc.uLightDir4D, lx, ly, lz, lw);

  var floatStride = this.slicer.stride;
  var byteStride = floatStride * 4;
  gl.bindBuffer(gl.ARRAY_BUFFER, this.meshVBO);
  gl.enableVertexAttribArray(this.meshLoc.aPosition);
  gl.vertexAttribPointer(this.meshLoc.aPosition, 3, gl.FLOAT, false, byteStride, 0);
  gl.enableVertexAttribArray(this.meshLoc.aNormal4D);
  gl.vertexAttribPointer(this.meshLoc.aNormal4D, 4, gl.FLOAT, false, byteStride, 3 * 4);
  gl.enableVertexAttribArray(this.meshLoc.aEdgeFactor);
  gl.vertexAttribPointer(this.meshLoc.aEdgeFactor, 1, gl.FLOAT, false, byteStride, 7 * 4);
  gl.enableVertexAttribArray(this.meshLoc.aDeltaW);
  gl.vertexAttribPointer(this.meshLoc.aDeltaW, 1, gl.FLOAT, false, byteStride, 8 * 4);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);

  for (var i = 0; i < objects.length; i++) {
    var obj = objects[i];
    if (!obj.visible || !obj.polytope) continue;
    var mat = obj.material || this.defaultMaterial;
    if (!mat.castWShadow) continue;

    var dwObj = (obj.position.x - camPos.x) * nxS + (obj.position.y - camPos.y) * nyS +
                (obj.position.z - camPos.z) * nzS + (obj.position.w - camPos.w) * nwS;
    var absDW = Math.abs(dwObj);
    var maxScale = Math.max(Math.abs(obj.scale.x), Math.abs(obj.scale.y), Math.abs(obj.scale.z), Math.abs(obj.scale.w));
    var minThreshold = obj.polytope.boundingRadius4D * maxScale * 0.5;
    if (absDW <= minThreshold || absDW > this.wShadowRange) continue;

    // Project object center onto the active hyperplane along lightDir4D
    var tHit = -dwObj / denomLight;
    var savedX = obj.position.x, savedY = obj.position.y, savedZ = obj.position.z, savedW = obj.position.w;
    obj.position.x = savedX + lx * tHit;
    obj.position.y = savedY + ly * tHit;
    obj.position.z = savedZ + lz * tHit;
    obj.position.w = savedW + safeLw * tHit;

    this.slicer.begin();
    var vertCount = this.slicer.slicePolytope(
      obj.polytope, obj.getRotationMatrix(), obj.position, obj.scale, camera
    );

    obj.position.set(savedX, savedY, savedZ, savedW);

    if (vertCount > 0) {
      var vBuf = this.slicer.vertexBuffer;
      for (var vi = 0; vi < vertCount; vi++) {
        vBuf[vi * floatStride + 8] = dwObj;
      }
      var fade = 1.0 - (absDW / this.wShadowRange);
      this._drawSlicedMesh(this._shadowMat, vertCount, this.wShadowOpacity * fade);
    }
  }

  gl.depthMask(true);
};

/**
 * Renders a 4D Particles4D system using additive gl.POINTS.
 * @param {FW.Particles4D} particles
 * @param {FW.Camera4D} camera
 */
FW.Renderer4D.prototype.renderParticles = function (particles, camera) {
  if (this.contextLost) return;
  var gl = this.gl;
  var count = particles.buildRenderBuffer(camera.w);
  if (count === 0) return;

  var vp = camera.getViewProjectionMatrix();
  gl.useProgram(this.pointProgram);
  gl.uniformMatrix4fv(this.pointLoc.uViewProj, false, vp.elements);
  gl.uniform1f(this.pointLoc.uViewportHeight, this.canvas.height);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.depthMask(false);

  gl.bindBuffer(gl.ARRAY_BUFFER, this.pointVBO);
  gl.bufferData(gl.ARRAY_BUFFER, particles.renderBuffer.subarray(0, count * 8), gl.DYNAMIC_DRAW);

  var stride = 8 * 4;
  gl.enableVertexAttribArray(this.pointLoc.aPosition);
  gl.vertexAttribPointer(this.pointLoc.aPosition, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(this.pointLoc.aColor);
  gl.vertexAttribPointer(this.pointLoc.aColor, 4, gl.FLOAT, false, stride, 3 * 4);
  gl.enableVertexAttribArray(this.pointLoc.aSize);
  gl.vertexAttribPointer(this.pointLoc.aSize, 1, gl.FLOAT, false, stride, 7 * 4);

  gl.drawArrays(gl.POINTS, 0, count);
  gl.depthMask(true);
  this.stats.drawCalls++;
};

/**
 * Releases all WebGL shaders, buffers, and event listeners.
 */
FW.Renderer4D.prototype.dispose = function () {
  if (this.canvas && this.canvas.removeEventListener) {
    this.canvas.removeEventListener('webglcontextlost', this._onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this._onContextRestored);
  }
  if (this.gl && !this.contextLost) {
    var gl = this.gl;
    if (this.meshProgram) gl.deleteProgram(this.meshProgram);
    if (this.lineProgram) gl.deleteProgram(this.lineProgram);
    if (this.pointProgram) gl.deleteProgram(this.pointProgram);
    if (this.meshVBO) gl.deleteBuffer(this.meshVBO);
    if (this.lineVBO) gl.deleteBuffer(this.lineVBO);
    if (this.pointVBO) gl.deleteBuffer(this.pointVBO);
  }
  this.meshProgram = null;
  this.lineProgram = null;
  this.pointProgram = null;
  this.meshVBO = null;
  this.lineVBO = null;
  this.pointVBO = null;
  this.removeAllListeners();
};

// ============================================================================
// 4. PURE 4D VISUAL & SPATIAL SYSTEMS (W-Sonar, W-Echo, Grid4D, Particles4D)
// ============================================================================

/**
 * W-Sonar: 4D Hypersphere Sonar System.
 * Emits expanding 4D hyperspherical waves (`pulse`) that reveal wireframe scanline contours
 * of objects located in other W-slices. Zero-GC pre-allocated wave and line buffers.
 * @class
 * @param {Object} [options]
 */
FW.WSonar4D = function WSonar4D(options) {
  var opts = options || {};
  this.maxWaves = opts.maxWaves || 16;
  this.bandWidth = opts.bandWidth !== undefined ? opts.bandWidth : 0.45;
  this.maxLineVertices = opts.maxLineVertices || 16384;
  this.lineBuffer = new Float32Array(this.maxLineVertices * 7);

  this._waves = new Array(this.maxWaves);
  for (var i = 0; i < this.maxWaves; i++) {
    this._waves[i] = {
      active: false,
      origin: new FW.Vector4(),
      radius: 0,
      speed: 4,
      maxRadius: 12,
      color: [0.2, 0.9, 1.0]
    };
  }
  this._cursor = 0;
  this._scratchVerts = new Float32Array(4096 * 4);
};

/**
 * Triggers an expanding 4D hyperspherical sonar pulse.
 * @param {FW.Vector4} origin 4D wave center
 * @param {number} [speed=6] Expansion speed (units/sec)
 * @param {number} [maxRadius=14] Maximum 4D radius
 * @param {number[]} [color=[0.2, 0.9, 1.0]] RGB color [0..1]
 */
FW.WSonar4D.prototype.pulse = function (origin, speed, maxRadius, color) {
  var w = this._waves[this._cursor];
  this._cursor = (this._cursor + 1) % this.maxWaves;
  w.active = true;
  w.origin.copy(origin);
  w.radius = 0.05;
  w.speed = speed !== undefined ? speed : 6.0;
  w.maxRadius = maxRadius !== undefined ? maxRadius : 14.0;
  if (color) {
    w.color[0] = color[0];
    w.color[1] = color[1];
    w.color[2] = color[2];
  } else {
    w.color[0] = 0.2;
    w.color[1] = 0.92;
    w.color[2] = 1.0;
  }
};

/**
 * Advances all active sonar waves (Zero-GC).
 * @param {number} dt
 */
FW.WSonar4D.prototype.update = function (dt) {
  for (var i = 0; i < this.maxWaves; i++) {
    var w = this._waves[i];
    if (!w.active) continue;
    w.radius += w.speed * dt;
    if (w.radius >= w.maxRadius) {
      w.active = false;
    }
  }
};

/**
 * Builds scanline line segments for all entities intersected by active sonar waves (Zero-GC).
 * @param {FW.Entity4D[]} entities
 * @returns {number} Vertex count in this.lineBuffer
 */
FW.WSonar4D.prototype.buildScanlines = function (entities) {
  var out = this.lineBuffer;
  var maxVerts = this.maxLineVertices;
  var vertCount = 0;

  var anyActive = false;
  for (var wi = 0; wi < this.maxWaves; wi++) {
    if (this._waves[wi].active) { anyActive = true; break; }
  }
  if (!anyActive) return 0;

  var edgePairs = [0, 1, 0, 2, 0, 3, 1, 2, 1, 3, 2, 3];

  for (var ei = 0; ei < entities.length; ei++) {
    var ent = entities[ei];
    if (!ent.visible || !ent.polytope) continue;
    var poly = ent.polytope;
    var maxScale = Math.max(Math.abs(ent.scale.x), Math.abs(ent.scale.y), Math.abs(ent.scale.z), Math.abs(ent.scale.w));
    var boundR = poly.boundingRadius4D * maxScale;

    for (var wj = 0; wj < this.maxWaves; wj++) {
      var wave = this._waves[wj];
      if (!wave.active) continue;

      var distCenter = ent.position.distanceTo(wave.origin);
      if (Math.abs(distCenter - wave.radius) > boundR + this.bandWidth) continue;

      if (poly.vertexCount * 4 > this._scratchVerts.length) {
        this._scratchVerts = new Float32Array(poly.vertexCount * 4);
      }

      var sv = this._scratchVerts;
      var srcV = poly.vertices;
      var m = ent.getRotationMatrix().elements;
      var px = ent.position.x, py = ent.position.y, pz = ent.position.z, pw = ent.position.w;
      var sx = ent.scale.x, sy = ent.scale.y, sz = ent.scale.z, sw = ent.scale.w;

      for (var vi = 0; vi < poly.vertexCount; vi++) {
        var o = vi * 4;
        var x = srcV[o] * sx, y = srcV[o + 1] * sy, z = srcV[o + 2] * sz, w = srcV[o + 3] * sw;
        sv[o]     = m[0] * x + m[4] * y + m[8] * z  + m[12] * w + px;
        sv[o + 1] = m[1] * x + m[5] * y + m[9] * z  + m[13] * w + py;
        sv[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w + pz;
        sv[o + 3] = m[3] * x + m[7] * y + m[11] * z + m[15] * w + pw;
      }

      var fade = Math.max(0, 1.0 - wave.radius / wave.maxRadius);
      var ox = wave.origin.x, oy = wave.origin.y, oz = wave.origin.z, ow = wave.origin.w;
      var tets = poly.tetrahedra;
      var rC = wave.color[0], gC = wave.color[1], bC = wave.color[2];

      for (var t = 0; t < poly.tetraCount; t++) {
        var to = t * 4;
        for (var e = 0; e < 12; e += 2) {
          if (vertCount + 2 > maxVerts) return vertCount;
          var aIdx = tets[to + edgePairs[e]] * 4;
          var bIdx = tets[to + edgePairs[e + 1]] * 4;

          var mx = (sv[aIdx] + sv[bIdx]) * 0.5 - ox;
          var my = (sv[aIdx + 1] + sv[bIdx + 1]) * 0.5 - oy;
          var mz = (sv[aIdx + 2] + sv[bIdx + 2]) * 0.5 - oz;
          var mw = (sv[aIdx + 3] + sv[bIdx + 3]) * 0.5 - ow;
          var dEdge = Math.sqrt(mx * mx + my * my + mz * mz + mw * mw);
          var shellDist = Math.abs(dEdge - wave.radius);
          if (shellDist > this.bandWidth) continue;

          var alpha = (1.0 - shellDist / this.bandWidth) * fade * 0.9;
          var base = vertCount * 7;
          out[base] = sv[aIdx]; out[base + 1] = sv[aIdx + 1]; out[base + 2] = sv[aIdx + 2];
          out[base + 3] = rC; out[base + 4] = gC; out[base + 5] = bC; out[base + 6] = alpha;

          out[base + 7] = sv[bIdx]; out[base + 8] = sv[bIdx + 1]; out[base + 9] = sv[bIdx + 2];
          out[base + 10] = rC; out[base + 11] = gC; out[base + 12] = bC; out[base + 13] = alpha;
          vertCount += 2;
        }
      }
    }
  }
  return vertCount;
};

/**
 * Renders active W-Sonar scanlines onto the WebGL canvas.
 * @param {FW.Renderer4D} renderer
 * @param {FW.Entity4D[]} entities
 * @param {FW.Camera4D} camera
 */
FW.WSonar4D.prototype.render = function (renderer, entities, camera) {
  var vertCount = this.buildScanlines(entities);
  if (vertCount > 0) {
    renderer.renderLines(this.lineBuffer, vertCount, camera, true);
  }
};

/**
 * W-Echo: W-Axis Hyperplane Afterimage Trail.
 * Captures 3D cross-sectional wireframe slices left behind as the camera moves along the W-axis.
 * Zero-GC pre-allocated ring buffer.
 * @class
 * @param {Object} [options]
 */
FW.WEchoTrail = function WEchoTrail(options) {
  var opts = options || {};
  this.maxEchoes = opts.maxEchoes || 10;
  this.maxVertsPerEcho = opts.maxVertsPerEcho || 2048;
  this.wThreshold = opts.wThreshold !== undefined ? opts.wThreshold : 0.25;
  this.echoLife = opts.echoLife !== undefined ? opts.echoLife : 1.1;
  this.color = opts.color ? opts.color.slice() : [0.45, 0.85, 1.0];

  this._lastW = null;
  this._echoes = new Array(this.maxEchoes);
  for (var i = 0; i < this.maxEchoes; i++) {
    this._echoes[i] = {
      active: false,
      age: 0,
      w: 0,
      vertCount: 0,
      positions: new Float32Array(this.maxVertsPerEcho * 3)
    };
  }
  this._cursor = 0;
  this._renderBuffer = new Float32Array(this.maxEchoes * this.maxVertsPerEcho * 7);
  this._slicer = new FW.Slicer(2048);
};

/**
 * Updates echo ages and captures a new W-slice snapshot whenever camera.w moves by wThreshold.
 * @param {number} dt
 * @param {FW.Camera4D} camera
 * @param {FW.Entity4D[]} entities
 */
FW.WEchoTrail.prototype.update = function (dt, camera, entities) {
  for (var i = 0; i < this.maxEchoes; i++) {
    var ec = this._echoes[i];
    if (!ec.active) continue;
    ec.age += dt;
    if (ec.age >= this.echoLife) {
      ec.active = false;
    }
  }

  if (this._lastW === null) {
    this._lastW = camera.w;
    return;
  }

  if (Math.abs(camera.w - this._lastW) >= this.wThreshold) {
    this.capture(camera, entities);
    this._lastW = camera.w;
  }
};

/**
 * Captures the current W-hyperplane 3D slice outline into the echo ring buffer (Zero-GC).
 * @param {FW.Camera4D} camera
 * @param {FW.Entity4D[]} entities
 */
FW.WEchoTrail.prototype.capture = function (camera, entities) {
  var slot = this._echoes[this._cursor];
  this._cursor = (this._cursor + 1) % this.maxEchoes;
  slot.active = true;
  slot.age = 0;
  slot.w = camera.w;
  slot.vertCount = 0;

  var posOut = slot.positions;
  var maxVerts = this.maxVertsPerEcho;
  var stride = this._slicer.stride;

  for (var i = 0; i < entities.length; i++) {
    var ent = entities[i];
    if (!ent.visible || !ent.polytope) continue;
    this._slicer.begin();
    var vCount = this._slicer.slicePolytope(ent.polytope, ent.getRotationMatrix(), ent.position, ent.scale, camera);
    if (vCount === 0) continue;

    var sb = this._slicer.vertexBuffer;
    for (var v = 0; v < vCount; v += 3) {
      if (slot.vertCount + 6 > maxVerts) return;
      var b0 = v * stride;
      var b1 = (v + 1) * stride;
      var b2 = (v + 2) * stride;
      var d = slot.vertCount * 3;
      // Triangle edges as 3 line segments
      posOut[d] = sb[b0]; posOut[d + 1] = sb[b0 + 1]; posOut[d + 2] = sb[b0 + 2];
      posOut[d + 3] = sb[b1]; posOut[d + 4] = sb[b1 + 1]; posOut[d + 5] = sb[b1 + 2];

      posOut[d + 6] = sb[b1]; posOut[d + 7] = sb[b1 + 1]; posOut[d + 8] = sb[b1 + 2];
      posOut[d + 9] = sb[b2]; posOut[d + 10] = sb[b2 + 1]; posOut[d + 11] = sb[b2 + 2];

      posOut[d + 12] = sb[b2]; posOut[d + 13] = sb[b2 + 1]; posOut[d + 14] = sb[b2 + 2];
      posOut[d + 15] = sb[b0]; posOut[d + 16] = sb[b0 + 1]; posOut[d + 17] = sb[b0 + 2];
      slot.vertCount += 6;
    }
  }
};

/**
 * Renders all active W-Echo trails onto the WebGL canvas.
 * @param {FW.Renderer4D} renderer
 * @param {FW.Camera4D} camera
 */
FW.WEchoTrail.prototype.render = function (renderer, camera) {
  var out = this._renderBuffer;
  var totalVerts = 0;
  var rC = this.color[0], gC = this.color[1], bC = this.color[2];

  for (var i = 0; i < this.maxEchoes; i++) {
    var ec = this._echoes[i];
    if (!ec.active || ec.vertCount === 0) continue;
    var alpha = Math.max(0, 1.0 - ec.age / this.echoLife) * 0.45;
    var src = ec.positions;
    for (var v = 0; v < ec.vertCount; v++) {
      var s = v * 3;
      var d = totalVerts * 7;
      out[d] = src[s];
      out[d + 1] = src[s + 1];
      out[d + 2] = src[s + 2];
      out[d + 3] = rC;
      out[d + 4] = gC;
      out[d + 5] = bC;
      out[d + 6] = alpha;
      totalVerts++;
    }
  }

  if (totalVerts > 0) {
    renderer.renderLines(out, totalVerts, camera, true);
  }
};

/**
 * Clears all active echo frames.
 */
FW.WEchoTrail.prototype.clear = function () {
  for (var i = 0; i < this.maxEchoes; i++) {
    this._echoes[i].active = false;
  }
  this._lastW = null;
};

/**
 * 4D Reference Spatial Grid rendered with gl.LINES.
 * Glow intensity and hue shift dynamically based on W-distance from camera.
 * @class
 * @param {Object} [options]
 */
FW.Grid4D = function Grid4D(options) {
  var opts = options || {};
  this.size = opts.size !== undefined ? opts.size : 10;
  this.divisions = opts.divisions !== undefined ? opts.divisions : 10;
  this.wLayers = opts.wLayers !== undefined ? opts.wLayers : 3;
  this.wSpacing = opts.wSpacing !== undefined ? opts.wSpacing : 1.5;
  this.y = opts.y !== undefined ? opts.y : -1.5;

  var linesPerLayer = (this.divisions + 1) * 2;
  var totalLayers = this.wLayers * 2 + 1;
  this.maxVertices = linesPerLayer * 2 * totalLayers;
  this.buffer = new Float32Array(this.maxVertices * 7);
};

/**
 * Populates the vertex buffer for the current camera W-coordinate.
 * @param {number} cameraW
 * @returns {number} Vertex count
 */
FW.Grid4D.prototype.build = function (cameraW) {
  var half = this.size * 0.5;
  var step = this.size / this.divisions;
  var idx = 0;
  var out = this.buffer;
  var baseLayer = Math.round(cameraW / this.wSpacing);

  for (var lw = -this.wLayers; lw <= this.wLayers; lw++) {
    var wPos = (baseLayer + lw) * this.wSpacing;
    var dw = wPos - cameraW;
    var dist = Math.abs(dw);
    var alpha = Math.max(0.04, 0.55 * Math.exp(-dist * 0.65));

    var r = dw > 0 ? Math.min(1, 0.25 + dist * 0.35) : 0.1;
    var g = Math.max(0.18, 0.7 - dist * 0.22);
    var b = dw < 0 ? Math.min(1, 0.35 + dist * 0.35) : 0.45;

    for (var i = 0; i <= this.divisions; i++) {
      var c = -half + i * step;
      out[idx++] = -half; out[idx++] = this.y; out[idx++] = c;
      out[idx++] = r; out[idx++] = g; out[idx++] = b; out[idx++] = alpha;
      out[idx++] = half;  out[idx++] = this.y; out[idx++] = c;
      out[idx++] = r; out[idx++] = g; out[idx++] = b; out[idx++] = alpha;

      out[idx++] = c; out[idx++] = this.y; out[idx++] = -half;
      out[idx++] = r; out[idx++] = g; out[idx++] = b; out[idx++] = alpha;
      out[idx++] = c; out[idx++] = this.y; out[idx++] = half;
      out[idx++] = r; out[idx++] = g; out[idx++] = b; out[idx++] = alpha;
    }
  }
  return idx / 7;
};

/**
 * Zero-GC 4D Particle System (X, Y, Z, W).
 * Only particles passing near the camera W-hyperplane are rendered via additive gl.POINTS.
 * @class
 * @param {number} [maxParticles=2048]
 */
FW.Particles4D = function Particles4D(maxParticles) {
  this.maxParticles = maxParticles || 2048;
  this.sliceThickness = 1.2;
  this.activeCount = 0;

  this.x = new Float32Array(this.maxParticles);
  this.y = new Float32Array(this.maxParticles);
  this.z = new Float32Array(this.maxParticles);
  this.w = new Float32Array(this.maxParticles);
  this.vx = new Float32Array(this.maxParticles);
  this.vy = new Float32Array(this.maxParticles);
  this.vz = new Float32Array(this.maxParticles);
  this.vw = new Float32Array(this.maxParticles);
  this.life = new Float32Array(this.maxParticles);
  this.maxLife = new Float32Array(this.maxParticles);
  this.size = new Float32Array(this.maxParticles);
  this.r = new Float32Array(this.maxParticles);
  this.g = new Float32Array(this.maxParticles);
  this.b = new Float32Array(this.maxParticles);

  this.renderBuffer = new Float32Array(this.maxParticles * 8);
  this._cursor = 0;
};

/**
 * Spawns a single 4D particle.
 */
FW.Particles4D.prototype.spawn = function (x, y, z, w, vx, vy, vz, vw, life, size, color) {
  var i = this._cursor;
  this._cursor = (this._cursor + 1) % this.maxParticles;

  this.x[i] = x; this.y[i] = y; this.z[i] = z; this.w[i] = w;
  this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.vw[i] = vw;
  var l = life || 1.0;
  this.life[i] = l;
  this.maxLife[i] = l;
  this.size[i] = size || 0.12;
  if (color) {
    this.r[i] = color[0]; this.g[i] = color[1]; this.b[i] = color[2];
  } else {
    this.r[i] = 0.5; this.g[i] = 0.9; this.b[i] = 1.0;
  }
  if (this.activeCount < this.maxParticles) this.activeCount++;
};

/**
 * Emits a 4D spherical burst of particles.
 */
FW.Particles4D.prototype.burst = function (origin, count, speed, color) {
  var n = count || 48;
  var spd = speed || 3.0;
  for (var i = 0; i < n; i++) {
    var dx = Math.random() * 2 - 1;
    var dy = Math.random() * 2 - 1;
    var dz = Math.random() * 2 - 1;
    var dw = Math.random() * 2 - 1;
    var len = Math.sqrt(dx * dx + dy * dy + dz * dz + dw * dw) || 1;
    var s = spd * (0.4 + Math.random() * 0.6) / len;
    this.spawn(
      origin.x, origin.y, origin.z, origin.w,
      dx * s, dy * s, dz * s, dw * s,
      0.5 + Math.random() * 0.8,
      0.08 + Math.random() * 0.12,
      color
    );
  }
};

/**
 * Updates all active particles in 4D space.
 */
FW.Particles4D.prototype.update = function (dt, damping) {
  var damp = damping !== undefined ? Math.pow(damping, dt * 60) : 1.0;
  for (var i = 0; i < this.activeCount; i++) {
    if (this.life[i] <= 0) continue;
    this.life[i] -= dt;
    this.vx[i] *= damp;
    this.vy[i] *= damp;
    this.vz[i] *= damp;
    this.vw[i] *= damp;
    this.x[i] += this.vx[i] * dt;
    this.y[i] += this.vy[i] * dt;
    this.z[i] += this.vz[i] * dt;
    this.w[i] += this.vw[i] * dt;
  }
};

/**
 * Filters particles crossing the camera's W hyperplane and writes into renderBuffer.
 * @param {number} cameraW
 * @returns {number} Number of visible particles
 */
FW.Particles4D.prototype.buildRenderBuffer = function (cameraW) {
  var count = 0;
  var out = this.renderBuffer;
  var thick = this.sliceThickness;

  for (var i = 0; i < this.activeCount; i++) {
    if (this.life[i] <= 0) continue;
    var dw = Math.abs(this.w[i] - cameraW);
    if (dw > thick) continue;

    var wFade = 1.0 - dw / thick;
    var lifeFade = Math.max(0, this.life[i] / this.maxLife[i]);
    var alpha = wFade * lifeFade;

    var o = count * 8;
    out[o] = this.x[i];
    out[o + 1] = this.y[i];
    out[o + 2] = this.z[i];
    out[o + 3] = this.r[i];
    out[o + 4] = this.g[i];
    out[o + 5] = this.b[i];
    out[o + 6] = alpha;
    out[o + 7] = this.size[i] * (0.5 + 0.5 * wFade);
    count++;
  }
  return count;
};

// ============================================================================
// 5. 4D CAMERA, CONTROLS & PROJECTOR
// ============================================================================

/**
 * 4D Camera managing 3D perspective/view, 6-plane 4D orientation (Euler4D / Rotor4D),
 * hyperplane tilt, projectionMode ('slice' | 'perspective4D'), 4D camera shake,
 * and built-in damped 4D controller (`attachControls`).
 * @class
 * @param {Object} [options]
 */
FW.Camera4D = function Camera4D(options) {
  var opts = options || {};
  this.position = opts.position ? opts.position.clone() : new FW.Vector4(0, 1.5, 5, 0);
  this.target = opts.target ? opts.target.clone() : new FW.Vector4(0, 0, 0, 0);
  this.up = { x: 0, y: 1, z: 0 };
  this.rotation = opts.rotation ? opts.rotation.clone() : new FW.Euler4D(0, 0, 0, 0, 0, 0);
  this.rotor = opts.rotor ? opts.rotor.clone() : null;
  this.projectionMode = opts.projectionMode || 'slice';
  this.wFocalLength = opts.wFocalLength !== undefined ? opts.wFocalLength : 3.5;

  this.fov = opts.fov !== undefined ? opts.fov : Math.PI / 3;
  this.aspect = opts.aspect !== undefined ? opts.aspect : 16 / 9;
  this.near = opts.near !== undefined ? opts.near : 0.1;
  this.far = opts.far !== undefined ? opts.far : 200;

  this._view = new FW.Matrix4D();
  this._proj = new FW.Matrix4D();
  this._viewProj = new FW.Matrix4D();
  this._rotMatrix = new FW.Matrix4D();
  this._sliceNormal = new FW.Vector4(0, 0, 0, 1);
  this._wAxisUnit = new FW.Vector4(0, 0, 0, 1);

  this._shakeIntensity = 0;
  this._shakeDuration = 0;
  this._shakeTimer = 0;
  this._shakeOffset = new FW.Vector4();
  this._effectivePos = new FW.Vector4();
  this._controls = null;
};

Object.defineProperty(FW.Camera4D.prototype, 'w', {
  get: function () { return this.position.w; },
  set: function (val) { this.position.w = val; }
});

/**
 * Returns the camera's 4x4 4D rotation matrix (from Rotor4D if present, otherwise Euler4D).
 * @returns {FW.Matrix4D}
 */
FW.Camera4D.prototype.getRotationMatrix = function () {
  if (this.rotor) {
    return this.rotor.toMatrix4D(this._rotMatrix);
  }
  return this._rotMatrix.fromEuler4D(this.rotation);
};

/**
 * Computes and returns the tilted 4D slice hyperplane unit normal: R_cam * (0, 0, 0, 1)^T.
 * @returns {FW.Vector4}
 */
FW.Camera4D.prototype.getSliceNormal = function () {
  var rot = this.getRotationMatrix();
  return rot.transformVector4(this._wAxisUnit, this._sliceNormal).normalize();
};

/**
 * Attaches a built-in damped 4D camera controller driven by an Input4D instance.
 * Enables 3D look rotation (drag), 4D XW/YW tilt (Shift+drag or I/K/J/L),
 * W-axis slice movement (wheel or R/F), and 6-axis + W-axis local movement (WASD + QE + RF).
 * @param {FW.Input4D} input
 * @param {Object} [options]
 * @returns {{update:Function, detach:Function}}
 */
FW.Camera4D.prototype.attachControls = function (input, options) {
  var opts = options || {};
  var cam = this;
  var moveSpeed = opts.moveSpeed !== undefined ? opts.moveSpeed : 4.5;
  var lookSensitivity = opts.lookSensitivity !== undefined ? opts.lookSensitivity : 0.0055;
  var tiltSensitivity = opts.tiltSensitivity !== undefined ? opts.tiltSensitivity : 0.0045;
  var wSpeed = opts.wSpeed !== undefined ? opts.wSpeed : 2.5;
  var damping = opts.damping !== undefined ? opts.damping : 10.0;
  var lookDistance = opts.lookDistance !== undefined ? opts.lookDistance : 5.0;

  var dx = cam.target.x - cam.position.x;
  var dy = cam.target.y - cam.position.y;
  var dz = cam.target.z - cam.position.z;
  var horiz = Math.sqrt(dx * dx + dz * dz) || 1;
  var initYaw = Math.atan2(dx, -dz);
  var initPitch = Math.atan2(dy, horiz);

  var ctrl = {
    enabled: true,
    yaw: initYaw,
    pitch: initPitch,
    targetYaw: initYaw,
    targetPitch: initPitch,
    targetXW: cam.rotation.xw,
    targetYW: cam.rotation.yw,
    vel: new FW.Vector4(0, 0, 0, 0),
    moveInput: new FW.Vector4(0, 0, 0, 0),
    update: function (dt) {
      if (!ctrl.enabled || !input) return;
      var deltas = input.consumeDeltas();
      var shiftHeld = input.isDown('ShiftLeft') || input.isDown('ShiftRight');

      if (shiftHeld) {
        ctrl.targetXW += deltas.dx * tiltSensitivity;
        ctrl.targetYW += deltas.dy * tiltSensitivity;
      } else {
        ctrl.targetYaw += deltas.dx * lookSensitivity;
        ctrl.targetPitch = Math.max(-1.45, Math.min(1.45, ctrl.targetPitch - deltas.dy * lookSensitivity));
      }

      // Keyboard 4D hyperplane tilt (J/L for XW, I/K for YW)
      if (input.isDown('KeyJ')) ctrl.targetXW -= 1.2 * dt;
      if (input.isDown('KeyL')) ctrl.targetXW += 1.2 * dt;
      if (input.isDown('KeyI')) ctrl.targetYW += 1.2 * dt;
      if (input.isDown('KeyK')) ctrl.targetYW -= 1.2 * dt;

      var lerpFactor = 1.0 - Math.exp(-damping * dt);
      ctrl.yaw += (ctrl.targetYaw - ctrl.yaw) * lerpFactor;
      ctrl.pitch += (ctrl.targetPitch - ctrl.pitch) * lerpFactor;

      cam.rotation.xz = ctrl.yaw;
      cam.rotation.yz = ctrl.pitch;
      cam.rotation.xw += (ctrl.targetXW - cam.rotation.xw) * lerpFactor;
      cam.rotation.yw += (ctrl.targetYW - cam.rotation.yw) * lerpFactor;

      // Local 6-axis + W-axis movement (WASD + QE + RF)
      input.getMoveVector4(ctrl.moveInput);
      var sinY = Math.sin(ctrl.yaw), cosY = Math.cos(ctrl.yaw);
      var fwdX = sinY, fwdZ = -cosY;
      var rightX = cosY, rightZ = sinY;

      var desiredVx = (rightX * ctrl.moveInput.x - fwdX * ctrl.moveInput.z) * moveSpeed;
      var desiredVy = ctrl.moveInput.y * moveSpeed;
      var desiredVz = (rightZ * ctrl.moveInput.x - fwdZ * ctrl.moveInput.z) * moveSpeed;
      var desiredVw = ctrl.moveInput.w * wSpeed + (deltas.dw * 12.0);

      ctrl.vel.x += (desiredVx - ctrl.vel.x) * lerpFactor;
      ctrl.vel.y += (desiredVy - ctrl.vel.y) * lerpFactor;
      ctrl.vel.z += (desiredVz - ctrl.vel.z) * lerpFactor;
      ctrl.vel.w += (desiredVw - ctrl.vel.w) * lerpFactor;

      cam.position.x += ctrl.vel.x * dt;
      cam.position.y += ctrl.vel.y * dt;
      cam.position.z += ctrl.vel.z * dt;
      cam.position.w += ctrl.vel.w * dt;

      var cosP = Math.cos(ctrl.pitch), sinP = Math.sin(ctrl.pitch);
      cam.target.x = cam.position.x + fwdX * cosP * lookDistance;
      cam.target.y = cam.position.y + sinP * lookDistance;
      cam.target.z = cam.position.z + fwdZ * cosP * lookDistance;
      cam.target.w = cam.position.w;
    },
    detach: function () {
      ctrl.enabled = false;
      if (cam._controls === ctrl) cam._controls = null;
    }
  };

  this._controls = ctrl;
  return ctrl;
};

/**
 * Detaches any active camera controller.
 */
FW.Camera4D.prototype.detachControls = function () {
  if (this._controls) {
    this._controls.detach();
    this._controls = null;
  }
};

/**
 * Triggers a 4-dimensional camera shake across X, Y, Z, and W.
 */
FW.Camera4D.prototype.shake4D = function (intensity, duration) {
  this._shakeIntensity = intensity;
  this._shakeDuration = duration || 0.3;
  this._shakeTimer = this._shakeDuration;
};

/**
 * Advances camera controls (if attached) and camera shake state.
 */
FW.Camera4D.prototype.update = function (dt) {
  if (this._controls && this._controls.enabled) {
    this._controls.update(dt);
  }
  if (this._shakeTimer > 0) {
    this._shakeTimer = Math.max(0, this._shakeTimer - dt);
    var k = (this._shakeTimer / this._shakeDuration) * this._shakeIntensity;
    this._shakeOffset.set(
      (Math.random() * 2 - 1) * k,
      (Math.random() * 2 - 1) * k,
      (Math.random() * 2 - 1) * k,
      (Math.random() * 2 - 1) * k * 0.5
    );
  } else {
    this._shakeOffset.set(0, 0, 0, 0);
  }
};

/**
 * Returns effective 4D camera position including 4D shake offset.
 * @returns {FW.Vector4}
 */
FW.Camera4D.prototype.getEffectivePosition = function () {
  return this._effectivePos.copy(this.position).add(this._shakeOffset);
};

/**
 * Computes and returns the combined 3D View-Projection matrix.
 * @returns {FW.Matrix4D}
 */
FW.Camera4D.prototype.getViewProjectionMatrix = function () {
  var pos = this.getEffectivePosition();
  this._view.makeLookAt(pos, this.target, this.up);
  this._proj.makePerspective(this.fov, this.aspect, this.near, this.far);
  return this._viewProj.multiplyMatrices(this._proj, this._view);
};

/**
 * HUD projection bridge for mapping 4D world coordinates to 2D screen pixels.
 * @namespace FW.Projector
 */
FW.Projector = {
  toScreen: function (vec4, camera4D, width, height) {
    var vp = camera4D.getViewProjectionMatrix().elements;
    var x = vec4.x, y = vec4.y, z = vec4.z;
    var cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
    var cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
    var cz = vp[2] * x + vp[6] * y + vp[10] * z + vp[14];
    var cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];

    var dw = vec4.w - camera4D.w;
    if (cw <= FW.EPSILON) {
      return { x: -9999, y: -9999, z: 1, w: vec4.w, dw: dw, visible: false };
    }
    var invW = 1 / cw;
    var ndcX = cx * invW;
    var ndcY = cy * invW;
    var ndcZ = cz * invW;

    return {
      x: (ndcX * 0.5 + 0.5) * width,
      y: (1 - (ndcY * 0.5 + 0.5)) * height,
      z: ndcZ,
      w: vec4.w,
      dw: dw,
      visible: ndcZ >= -1 && ndcZ <= 1 && ndcX >= -1.2 && ndcX <= 1.2 && ndcY >= -1.2 && ndcY <= 1.2
    };
  }
};

// ============================================================================
// 6. GAME ENGINE CORE (Entity4D, Scene4D, Tweens, Input4D, Physics4D, GravityWell4D, Audio4D, DebugHUD4D, Game)
// ============================================================================

/**
 * 4D Scene Object combining a Polytope, Material4D, 4D transform, event emitter, and optional physics body.
 * @class
 * @param {FW.Polytope} polytope
 * @param {FW.Material4D} [material]
 */
FW.Entity4D = function Entity4D(polytope, material) {
  this.polytope = polytope;
  this.material = material || new FW.Material4D();
  this.position = new FW.Vector4(0, 0, 0, 0);
  this.rotation = new FW.Euler4D(0, 0, 0, 0, 0, 0);
  this.rotor = null;
  this.scale = new FW.Vector4(1, 1, 1, 1);
  this.velocity = new FW.Vector4(0, 0, 0, 0);
  this.visible = true;
  this.tag = '';
  this.collider = null;
  this.onCollision = null;
  this.onTrigger = null;
  this._rotMatrix = new FW.Matrix4D();
  this._listeners = Object.create(null);
};

FW.EventEmitter.mixin(FW.Entity4D);

/**
 * Returns the 4x4 rotation matrix for this entity.
 * Uses Rotor4D if assigned, otherwise Euler4D.
 * @returns {FW.Matrix4D}
 */
FW.Entity4D.prototype.getRotationMatrix = function () {
  if (this.rotor) {
    return this.rotor.toMatrix4D(this._rotMatrix);
  }
  return this._rotMatrix.fromEuler4D(this.rotation);
};

/**
 * Alias for FW.Entity4D.
 * @class
 */
FW.Mesh4D = FW.Entity4D;

/**
 * Base 4D Scene class managing entities, camera, grid, particles, W-Sonar, W-Echo, W-Shadows, and events.
 * @class
 */
FW.Scene4D = function Scene4D() {
  this.entities = [];
  this.camera = new FW.Camera4D();
  this.grid = new FW.Grid4D();
  this.particles = new FW.Particles4D();
  this.sonar = new FW.WSonar4D();
  this.echoTrail = null;
  this.showGrid = true;
  this.showWShadows = false;
  this._listeners = Object.create(null);
};

FW.EventEmitter.mixin(FW.Scene4D);

/**
 * Adds an Entity4D to the scene and emits `entityAdded`.
 * @param {FW.Entity4D} entity
 * @returns {FW.Entity4D}
 */
FW.Scene4D.prototype.addObject = function (entity) {
  this.entities.push(entity);
  this.emit('entityAdded', entity);
  return entity;
};

/**
 * Removes an Entity4D from the scene and emits `entityRemoved`.
 * @param {FW.Entity4D} entity
 */
FW.Scene4D.prototype.removeObject = function (entity) {
  var idx = this.entities.indexOf(entity);
  if (idx !== -1) {
    this.entities.splice(idx, 1);
    this.emit('entityRemoved', entity);
  }
};

/** @param {FW.Game} game */
FW.Scene4D.prototype.onEnter = function (game) {
  this.emit('enter', game);
};

/** @param {FW.Game} game */
FW.Scene4D.prototype.onExit = function (game) {
  this.emit('exit', game);
};

/**
 * Fixed-timestep update hook (60Hz).
 * @param {number} dt
 * @param {FW.Game} game
 */
FW.Scene4D.prototype.onUpdate = function (dt, game) {
  this.camera.update(dt);
  this.particles.update(dt);
  if (this.sonar) this.sonar.update(dt);
  if (this.echoTrail) this.echoTrail.update(dt, this.camera, this.entities);
  this.emit('update', dt, game);
};

/**
 * Render hook.
 * @param {FW.Renderer4D} renderer
 */
FW.Scene4D.prototype.onRender = function (renderer) {
  renderer.clear();
  if (this.showGrid && this.grid) {
    renderer.renderGrid(this.grid, this.camera);
  }
  if (this.showWShadows) {
    renderer.renderWShadows(this.entities, this.camera);
  }
  renderer.renderObjects(this.entities, this.camera);
  if (this.echoTrail) {
    this.echoTrail.render(renderer, this.camera);
  }
  if (this.sonar) {
    this.sonar.render(renderer, this.entities, this.camera);
  }
  if (this.particles) {
    renderer.renderParticles(this.particles, this.camera);
  }
  this.emit('render', renderer);
};

/**
 * Releases scene resources and listeners.
 */
FW.Scene4D.prototype.dispose = function () {
  this.camera.detachControls();
  this.entities.length = 0;
  if (this.echoTrail) this.echoTrail.clear();
  this.removeAllListeners();
};

/**
 * Easing functions and 4D Tween engine (4D position & 6-plane rotation).
 * @class
 */
FW.Tweens = function Tweens() {
  this._list = [];
};

FW.Tweens.Easings = {
  linear: function (t) { return t; },
  easeInQuad: function (t) { return t * t; },
  easeOutQuad: function (t) { return t * (2 - t); },
  easeInOutQuad: function (t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; },
  easeOutCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
  easeInOutCubic: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
  easeOutBack: function (t) {
    var c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
};

/**
 * Creates a tween animating properties on target.
 */
FW.Tweens.prototype.to = function (target, toProps, duration, options) {
  var opts = options || {};
  var keys = Object.keys(toProps);
  var fromProps = {};
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    fromProps[k] = target[k] !== undefined ? target[k] : 0;
  }
  var easingFn = typeof opts.easing === 'function'
    ? opts.easing
    : (FW.Tweens.Easings[opts.easing || 'easeInOutQuad'] || FW.Tweens.Easings.linear);

  var tween = {
    target: target,
    keys: keys,
    from: fromProps,
    to: toProps,
    duration: Math.max(0.0001, duration),
    elapsed: 0,
    easing: easingFn,
    onComplete: opts.onComplete || null,
    done: false
  };
  this._list.push(tween);
  return tween;
};

/**
 * Updates all active tweens.
 * @param {number} dt
 */
FW.Tweens.prototype.update = function (dt) {
  for (var i = this._list.length - 1; i >= 0; i--) {
    var tw = this._list[i];
    tw.elapsed += dt;
    var raw = Math.min(1, tw.elapsed / tw.duration);
    var k = tw.easing(raw);
    for (var j = 0; j < tw.keys.length; j++) {
      var key = tw.keys[j];
      tw.target[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * k;
    }
    if (raw >= 1) {
      tw.done = true;
      this._list.splice(i, 1);
      if (tw.onComplete) tw.onComplete(tw.target);
    }
  }
};

/**
 * Removes all active tweens.
 */
FW.Tweens.prototype.clear = function () {
  this._list.length = 0;
};

/**
 * Unified 4D Input Manager (Keyboard, Mouse Drag, Wheel W-axis, Touch).
 * @class
 * @param {HTMLElement} [element=window]
 */
FW.Input4D = function Input4D(element) {
  this.element = element || (typeof window !== 'undefined' ? window : null);
  this.keys = Object.create(null);
  this.pointerDown = false;
  this.pointerX = 0;
  this.pointerY = 0;
  this.deltaX = 0;
  this.deltaY = 0;
  this.wheelW = 0;
  this._lastTouchDist = 0;
  this._deltasOut = { dx: 0, dy: 0, dw: 0 };

  if (this.element && this.element.addEventListener) {
    this._bindEvents();
  }
};

FW.Input4D.prototype._bindEvents = function () {
  var self = this;
  var keyTarget = typeof window !== 'undefined' ? window : this.element;
  this._keyTarget = keyTarget;

  this._onKeyDown = function (e) { self.keys[e.code] = true; };
  this._onKeyUp = function (e) { self.keys[e.code] = false; };
  keyTarget.addEventListener('keydown', this._onKeyDown);
  keyTarget.addEventListener('keyup', this._onKeyUp);

  this._onMouseDown = function (e) {
    self.pointerDown = true;
    self.pointerX = e.clientX;
    self.pointerY = e.clientY;
  };
  this._onMouseMove = function (e) {
    if (self.pointerDown) {
      self.deltaX += e.clientX - self.pointerX;
      self.deltaY += e.clientY - self.pointerY;
    }
    self.pointerX = e.clientX;
    self.pointerY = e.clientY;
  };
  this._onMouseUp = function () { self.pointerDown = false; };
  this._onWheel = function (e) {
    self.wheelW += e.deltaY * 0.003;
  };

  this._onTouchStart = function (e) {
    if (e.touches.length === 1) {
      self.pointerDown = true;
      self.pointerX = e.touches[0].clientX;
      self.pointerY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      var dx = e.touches[0].clientX - e.touches[1].clientX;
      var dy = e.touches[0].clientY - e.touches[1].clientY;
      self._lastTouchDist = Math.sqrt(dx * dx + dy * dy);
    }
  };
  this._onTouchMove = function (e) {
    if (e.touches.length === 1 && self.pointerDown) {
      self.deltaX += e.touches[0].clientX - self.pointerX;
      self.deltaY += e.touches[0].clientY - self.pointerY;
      self.pointerX = e.touches[0].clientX;
      self.pointerY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      var dx = e.touches[0].clientX - e.touches[1].clientX;
      var dy = e.touches[0].clientY - e.touches[1].clientY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      self.wheelW += (self._lastTouchDist - dist) * 0.015;
      self._lastTouchDist = dist;
    }
  };
  this._onTouchEnd = function () { self.pointerDown = false; };

  this.element.addEventListener('mousedown', this._onMouseDown);
  keyTarget.addEventListener('mousemove', this._onMouseMove);
  keyTarget.addEventListener('mouseup', this._onMouseUp);
  this.element.addEventListener('wheel', this._onWheel, { passive: true });
  this.element.addEventListener('touchstart', this._onTouchStart, { passive: true });
  this.element.addEventListener('touchmove', this._onTouchMove, { passive: true });
  this.element.addEventListener('touchend', this._onTouchEnd);
};

/**
 * Returns true if the given KeyboardEvent.code is currently pressed.
 * @param {string} code
 * @returns {boolean}
 */
FW.Input4D.prototype.isDown = function (code) {
  return !!this.keys[code];
};

/**
 * Computes a normalized 4D movement vector from WASD (XZ), QE (Y), and RF (W).
 * @param {FW.Vector4} [out]
 * @returns {FW.Vector4}
 */
FW.Input4D.prototype.getMoveVector4 = function (out) {
  var v = out || new FW.Vector4();
  var x = (this.isDown('KeyD') || this.isDown('ArrowRight') ? 1 : 0) -
          (this.isDown('KeyA') || this.isDown('ArrowLeft') ? 1 : 0);
  var y = (this.isDown('KeyE') || this.isDown('Space') ? 1 : 0) -
          (this.isDown('KeyQ') ? 1 : 0);
  var z = (this.isDown('KeyS') || this.isDown('ArrowDown') ? 1 : 0) -
          (this.isDown('KeyW') || this.isDown('ArrowUp') ? 1 : 0);
  var w = (this.isDown('KeyR') ? 1 : 0) -
          (this.isDown('KeyF') ? 1 : 0);
  v.set(x, y, z, w);
  if (v.lengthSq() > 1) v.normalize();
  return v;
};

/**
 * Consumes accumulated pointer deltas and wheel W-offset at the end of a frame (Zero-GC).
 * @returns {{dx:number, dy:number, dw:number}}
 */
FW.Input4D.prototype.consumeDeltas = function () {
  var res = this._deltasOut;
  res.dx = this.deltaX;
  res.dy = this.deltaY;
  res.dw = this.wheelW;
  this.deltaX = 0;
  this.deltaY = 0;
  this.wheelW = 0;
  return res;
};

/**
 * Detaches all DOM event listeners registered by Input4D.
 */
FW.Input4D.prototype.dispose = function () {
  if (this._keyTarget && this._keyTarget.removeEventListener) {
    this._keyTarget.removeEventListener('keydown', this._onKeyDown);
    this._keyTarget.removeEventListener('keyup', this._onKeyUp);
    this._keyTarget.removeEventListener('mousemove', this._onMouseMove);
    this._keyTarget.removeEventListener('mouseup', this._onMouseUp);
  }
  if (this.element && this.element.removeEventListener) {
    this.element.removeEventListener('mousedown', this._onMouseDown);
    this.element.removeEventListener('wheel', this._onWheel);
    this.element.removeEventListener('touchstart', this._onTouchStart);
    this.element.removeEventListener('touchmove', this._onTouchMove);
    this.element.removeEventListener('touchend', this._onTouchEnd);
  }
  this.keys = Object.create(null);
};

/**
 * 4D Gravity Well spatial force field.
 * Applies attraction, repulsion, or W-axis warping based on 4D Euclidean distance
 * with configurable W-axis sensitivity (`wWeight`).
 * @class
 * @param {Object} [options]
 */
FW.GravityWell4D = function GravityWell4D(options) {
  var opts = options || {};
  this.position = opts.position ? opts.position.clone() : new FW.Vector4(0, 0, 0, 0);
  this.strength = opts.strength !== undefined ? opts.strength : 12.0;
  this.radius = opts.radius !== undefined ? opts.radius : 8.0;
  this.minDistance = opts.minDistance !== undefined ? opts.minDistance : 0.4;
  this.wWeight = opts.wWeight !== undefined ? opts.wWeight : 1.5;
  this.mode = opts.mode || 'attract'; // 'attract' | 'repel' | 'warpW'
  this.warpRadius = opts.warpRadius !== undefined ? opts.warpRadius : 0.85;
  this.warpTargetW = opts.warpTargetW !== undefined ? opts.warpTargetW : 0.0;
  this.enabled = opts.enabled !== undefined ? opts.enabled : true;
};

/**
 * Applies this 4D gravity well to an array of Entity4D objects (Zero-GC).
 * @param {FW.Entity4D[]} entities
 * @param {number} dt
 */
FW.GravityWell4D.prototype.apply = function (entities, dt) {
  if (!this.enabled) return;
  var wx = this.position.x, wy = this.position.y, wz = this.position.z, ww = this.position.w;
  var rMaxSq = this.radius * this.radius;
  var minD = this.minDistance;
  var wMul = this.wWeight;

  for (var i = 0; i < entities.length; i++) {
    var ent = entities[i];
    if (!ent.collider || ent.collider.isStatic) continue;

    var dx = wx - ent.position.x;
    var dy = wy - ent.position.y;
    var dz = wz - ent.position.z;
    var dw = ww - ent.position.w;
    var dSq = dx * dx + dy * dy + dz * dz + (dw * dw * wMul);
    if (dSq > rMaxSq || dSq < FW.EPSILON) continue;

    var dist = Math.sqrt(dSq);
    if (this.mode === 'warpW' && dist <= this.warpRadius) {
      ent.position.w = this.warpTargetW;
      ent.emit('warpW', this);
      continue;
    }

    var effDist = Math.max(minD, dist);
    var accel = (this.strength / (effDist * effDist)) * (1.0 - dist / this.radius);
    if (this.mode === 'repel') accel = -accel;

    var invD = accel * dt / dist;
    ent.velocity.x += dx * invD;
    ent.velocity.y += dy * invD;
    ent.velocity.z += dz * invD;
    ent.velocity.w += dw * invD * wMul;
  }
};

/**
 * 4D Physics Engine supporting 4D gravity, GravityWell4D fields, substeps, triggers,
 * 4D AABB, rotation-aware 4D OBB (Rotor4D / Euler4D), 4D Hypersphere collisions, and 4D raycasting.
 * @class
 * @param {FW.Vector4} [gravity]
 */
FW.Physics4D = function Physics4D(gravity) {
  this.gravity = gravity || new FW.Vector4(0, -9.8, 0, 0);
  this.gravityWells = [];

  // Zero-GC scratch vectors and matrices for 4D OBB SAT & raycasting
  this._matA = new FW.Matrix4D();
  this._matB = new FW.Matrix4D();
  this._diff = new FW.Vector4();
  this._localP = new FW.Vector4();
  this._localDir = new FW.Vector4();
  this._localN = new FW.Vector4();
  this._worldN = new FW.Vector4();
  this._axes = new Float32Array(8 * 4);
  this._heA = new Float32Array(4);
  this._heB = new Float32Array(4);
};

/**
 * Registers a FW.GravityWell4D field with this physics world.
 * @param {FW.GravityWell4D} well
 * @returns {FW.GravityWell4D}
 */
FW.Physics4D.prototype.addGravityWell = function (well) {
  this.gravityWells.push(well);
  return well;
};

/**
 * Removes a FW.GravityWell4D field from this physics world.
 * @param {FW.GravityWell4D} well
 */
FW.Physics4D.prototype.removeGravityWell = function (well) {
  var idx = this.gravityWells.indexOf(well);
  if (idx !== -1) this.gravityWells.splice(idx, 1);
};

/**
 * Creates a 4D Hypersphere collider descriptor.
 * @param {number} radius
 * @param {number} [mass=1]
 * @param {number} [restitution=0.5]
 * @param {boolean} [isTrigger=false]
 * @returns {Object}
 */
FW.Physics4D.createHypersphereCollider = function (radius, mass, restitution, isTrigger) {
  var trig = typeof isTrigger === 'object' && isTrigger !== null ? !!isTrigger.isTrigger : !!isTrigger;
  return {
    type: 'hypersphere',
    radius: radius || 0.5,
    mass: mass !== undefined ? mass : 1,
    restitution: restitution !== undefined ? restitution : 0.5,
    isStatic: mass === 0,
    isTrigger: trig
  };
};

/**
 * Creates a 4D AABB collider descriptor.
 * @param {FW.Vector4} halfExtents
 * @param {number} [mass=1]
 * @param {number} [restitution=0.4]
 * @param {boolean} [isTrigger=false]
 * @returns {Object}
 */
FW.Physics4D.createAABB4DCollider = function (halfExtents, mass, restitution, isTrigger) {
  var trig = typeof isTrigger === 'object' && isTrigger !== null ? !!isTrigger.isTrigger : !!isTrigger;
  return {
    type: 'aabb4d',
    halfExtents: halfExtents || new FW.Vector4(0.5, 0.5, 0.5, 0.5),
    mass: mass !== undefined ? mass : 1,
    restitution: restitution !== undefined ? restitution : 0.4,
    isStatic: mass === 0,
    isTrigger: trig
  };
};

/**
 * Creates a rotation-aware 4D Oriented Bounding Box (OBB4D) collider descriptor
 * that automatically tracks the entity's 6-plane Rotor4D or Euler4D orientation.
 * @param {FW.Vector4} halfExtents
 * @param {number} [mass=1]
 * @param {number} [restitution=0.4]
 * @param {boolean} [isTrigger=false]
 * @returns {Object}
 */
FW.Physics4D.createOBB4DCollider = function (halfExtents, mass, restitution, isTrigger) {
  var trig = typeof isTrigger === 'object' && isTrigger !== null ? !!isTrigger.isTrigger : !!isTrigger;
  return {
    type: 'obb4d',
    halfExtents: halfExtents || new FW.Vector4(0.5, 0.5, 0.5, 0.5),
    mass: mass !== undefined ? mass : 1,
    restitution: restitution !== undefined ? restitution : 0.4,
    isStatic: mass === 0,
    isTrigger: trig
  };
};

/**
 * Tests and resolves 4D collision (or trigger overlap) between two Entity4D objects.
 * Supports hypersphere, aabb4d, and rotation-aware obb4d colliders (Zero-GC).
 * @param {FW.Entity4D} a
 * @param {FW.Entity4D} b
 * @returns {boolean} True if colliding / overlapping
 */
FW.Physics4D.prototype.resolvePair = function (a, b) {
  var ca = a.collider;
  var cb = b.collider;
  if (!ca || !cb || (ca.isStatic && cb.isStatic)) return false;

  var nx = 0, ny = 0, nz = 0, nw = 0, penetration = 0;

  if (ca.type === 'hypersphere' && cb.type === 'hypersphere') {
    var dx = b.position.x - a.position.x;
    var dy = b.position.y - a.position.y;
    var dz = b.position.z - a.position.z;
    var dw = b.position.w - a.position.w;
    var distSq = dx * dx + dy * dy + dz * dz + dw * dw;
    var rSum = ca.radius + cb.radius;
    if (distSq >= rSum * rSum) return false;
    var dist = Math.sqrt(distSq);
    if (dist < FW.EPSILON) {
      nx = 0; ny = 1; nz = 0; nw = 0;
      penetration = rSum;
    } else {
      var inv = 1 / dist;
      nx = dx * inv; ny = dy * inv; nz = dz * inv; nw = dw * inv;
      penetration = rSum - dist;
    }
  } else if (ca.type === 'aabb4d' && cb.type === 'aabb4d') {
    var ox = (ca.halfExtents.x + cb.halfExtents.x) - Math.abs(b.position.x - a.position.x);
    if (ox <= 0) return false;
    var oy = (ca.halfExtents.y + cb.halfExtents.y) - Math.abs(b.position.y - a.position.y);
    if (oy <= 0) return false;
    var oz = (ca.halfExtents.z + cb.halfExtents.z) - Math.abs(b.position.z - a.position.z);
    if (oz <= 0) return false;
    var ow = (ca.halfExtents.w + cb.halfExtents.w) - Math.abs(b.position.w - a.position.w);
    if (ow <= 0) return false;

    penetration = ox;
    nx = b.position.x >= a.position.x ? 1 : -1;
    if (oy < penetration) { penetration = oy; nx = 0; ny = b.position.y >= a.position.y ? 1 : -1; nz = 0; nw = 0; }
    if (oz < penetration) { penetration = oz; nx = 0; ny = 0; nz = b.position.z >= a.position.z ? 1 : -1; nw = 0; }
    if (ow < penetration) { penetration = ow; nx = 0; ny = 0; nz = 0; nw = b.position.w >= a.position.w ? 1 : -1; }
  } else if (ca.type === 'obb4d' && cb.type === 'hypersphere' || ca.type === 'hypersphere' && cb.type === 'obb4d') {
    var obb = ca.type === 'obb4d' ? a : b;
    var sphO = ca.type === 'hypersphere' ? a : b;
    var oMat = obb.getRotationMatrix();
    var heO = obb.collider.halfExtents;
    var radO = sphO.collider.radius;

    this._diff.set(
      sphO.position.x - obb.position.x,
      sphO.position.y - obb.position.y,
      sphO.position.z - obb.position.z,
      sphO.position.w - obb.position.w
    );
    oMat.transformVector4Transposed(this._diff, this._localP);

    var lx = Math.max(-heO.x, Math.min(this._localP.x, heO.x));
    var ly = Math.max(-heO.y, Math.min(this._localP.y, heO.y));
    var lz = Math.max(-heO.z, Math.min(this._localP.z, heO.z));
    var lw = Math.max(-heO.w, Math.min(this._localP.w, heO.w));

    var dlx = this._localP.x - lx;
    var dly = this._localP.y - ly;
    var dlz = this._localP.z - lz;
    var dlw = this._localP.w - lw;
    var dlSq = dlx * dlx + dly * dly + dlz * dlz + dlw * dlw;
    if (dlSq >= radO * radO) return false;

    var dl = Math.sqrt(dlSq);
    var signO = (ca.type === 'hypersphere') ? -1 : 1;
    if (dl < FW.EPSILON) {
      this._localN.set(0, signO, 0, 0);
      penetration = radO;
    } else {
      var invDl = signO / dl;
      this._localN.set(dlx * invDl, dly * invDl, dlz * invDl, dlw * invDl);
      penetration = radO - dl;
    }
    oMat.transformVector4(this._localN, this._worldN);
    nx = this._worldN.x; ny = this._worldN.y; nz = this._worldN.z; nw = this._worldN.w;
  } else if (ca.type === 'obb4d' || cb.type === 'obb4d') {
    // OBB4D vs OBB4D or OBB4D vs AABB4D using 4D SAT across the 8 face normals
    var matA = ca.type === 'obb4d' ? a.getRotationMatrix() : this._matA.identity();
    var matB = cb.type === 'obb4d' ? b.getRotationMatrix() : this._matB.identity();
    var ae = matA.elements;
    var be = matB.elements;
    var axes = this._axes;

    for (var ai = 0; ai < 4; ai++) {
      var ao = ai * 4;
      axes[ao] = ae[ao]; axes[ao + 1] = ae[ao + 1]; axes[ao + 2] = ae[ao + 2]; axes[ao + 3] = ae[ao + 3];
      axes[16 + ao] = be[ao]; axes[16 + ao + 1] = be[ao + 1]; axes[16 + ao + 2] = be[ao + 2]; axes[16 + ao + 3] = be[ao + 3];
    }

    this._heA[0] = ca.halfExtents.x; this._heA[1] = ca.halfExtents.y; this._heA[2] = ca.halfExtents.z; this._heA[3] = ca.halfExtents.w;
    this._heB[0] = cb.halfExtents.x; this._heB[1] = cb.halfExtents.y; this._heB[2] = cb.halfExtents.z; this._heB[3] = cb.halfExtents.w;

    var tX = b.position.x - a.position.x;
    var tY = b.position.y - a.position.y;
    var tZ = b.position.z - a.position.z;
    var tW = b.position.w - a.position.w;

    var minPen = Infinity;
    for (var k = 0; k < 8; k++) {
      var ko = k * 4;
      var ax = axes[ko], ay = axes[ko + 1], az = axes[ko + 2], aw = axes[ko + 3];

      var rA =
        this._heA[0] * Math.abs(ax * ae[0]  + ay * ae[1]  + az * ae[2]  + aw * ae[3]) +
        this._heA[1] * Math.abs(ax * ae[4]  + ay * ae[5]  + az * ae[6]  + aw * ae[7]) +
        this._heA[2] * Math.abs(ax * ae[8]  + ay * ae[9]  + az * ae[10] + aw * ae[11]) +
        this._heA[3] * Math.abs(ax * ae[12] + ay * ae[13] + az * ae[14] + aw * ae[15]);

      var rB =
        this._heB[0] * Math.abs(ax * be[0]  + ay * be[1]  + az * be[2]  + aw * be[3]) +
        this._heB[1] * Math.abs(ax * be[4]  + ay * be[5]  + az * be[6]  + aw * be[7]) +
        this._heB[2] * Math.abs(ax * be[8]  + ay * be[9]  + az * be[10] + aw * be[11]) +
        this._heB[3] * Math.abs(ax * be[12] + ay * be[13] + az * be[14] + aw * be[15]);

      var projT = tX * ax + tY * ay + tZ * az + tW * aw;
      var overlap = (rA + rB) - Math.abs(projT);
      if (overlap <= 0) return false;
      if (overlap < minPen) {
        minPen = overlap;
        var sgn = projT >= 0 ? 1 : -1;
        nx = ax * sgn; ny = ay * sgn; nz = az * sgn; nw = aw * sgn;
      }
    }
    penetration = minPen;
  } else {
    var sph = ca.type === 'hypersphere' ? a : b;
    var box = ca.type === 'aabb4d' ? a : b;
    var sc = sph.collider, bc = box.collider;
    var he = bc.halfExtents;

    var cx = Math.max(box.position.x - he.x, Math.min(sph.position.x, box.position.x + he.x));
    var cy = Math.max(box.position.y - he.y, Math.min(sph.position.y, box.position.y + he.y));
    var cz = Math.max(box.position.z - he.z, Math.min(sph.position.z, box.position.z + he.z));
    var cw = Math.max(box.position.w - he.w, Math.min(sph.position.w, box.position.w + he.w));

    var sdx = sph.position.x - cx;
    var sdy = sph.position.y - cy;
    var sdz = sph.position.z - cz;
    var sdw = sph.position.w - cw;
    var dSq = sdx * sdx + sdy * sdy + sdz * sdz + sdw * sdw;
    if (dSq >= sc.radius * sc.radius) return false;
    var d = Math.sqrt(dSq);
    var sign = (ca.type === 'hypersphere') ? -1 : 1;
    if (d < FW.EPSILON) {
      nx = 0; ny = sign; nz = 0; nw = 0;
      penetration = sc.radius;
    } else {
      var invD = sign / d;
      nx = sdx * invD; ny = sdy * invD; nz = sdz * invD; nw = sdw * invD;
      penetration = sc.radius - d;
    }
  }

  // Trigger colliders skip positional push-back and velocity impulse
  if (ca.isTrigger || cb.isTrigger) {
    if (typeof a.onTrigger === 'function') a.onTrigger(b);
    if (typeof b.onTrigger === 'function') b.onTrigger(a);
    a.emit('trigger', b);
    b.emit('trigger', a);
    return true;
  }

  var invMassA = ca.isStatic ? 0 : 1 / ca.mass;
  var invMassB = cb.isStatic ? 0 : 1 / cb.mass;
  var totalInvMass = invMassA + invMassB;
  if (totalInvMass <= 0) return false;

  // Positional push-back
  var corr = penetration / totalInvMass;
  a.position.x -= nx * corr * invMassA;
  a.position.y -= ny * corr * invMassA;
  a.position.z -= nz * corr * invMassA;
  a.position.w -= nw * corr * invMassA;

  b.position.x += nx * corr * invMassB;
  b.position.y += ny * corr * invMassB;
  b.position.z += nz * corr * invMassB;
  b.position.w += nw * corr * invMassB;

  // Impulse resolution
  var rvx = b.velocity.x - a.velocity.x;
  var rvy = b.velocity.y - a.velocity.y;
  var rvz = b.velocity.z - a.velocity.z;
  var rvw = b.velocity.w - a.velocity.w;
  var velAlongNormal = rvx * nx + rvy * ny + rvz * nz + rvw * nw;
  if (velAlongNormal <= 0) {
    var e = Math.min(ca.restitution, cb.restitution);
    var j = -(1 + e) * velAlongNormal / totalInvMass;

    a.velocity.x -= j * invMassA * nx;
    a.velocity.y -= j * invMassA * ny;
    a.velocity.z -= j * invMassA * nz;
    a.velocity.w -= j * invMassA * nw;

    b.velocity.x += j * invMassB * nx;
    b.velocity.y += j * invMassB * ny;
    b.velocity.z += j * invMassB * nz;
    b.velocity.w += j * invMassB * nw;
  }

  if (typeof a.onCollision === 'function') a.onCollision(b);
  if (typeof b.onCollision === 'function') b.onCollision(a);
  a.emit('collision', b);
  b.emit('collision', a);

  return true;
};

/**
 * Steps 4D gravity integration, registered GravityWell4D fields, and pairwise collision resolution.
 * @param {FW.Entity4D[]} entities
 * @param {number} dt
 * @param {number} [substeps=2]
 */
FW.Physics4D.prototype.step = function (entities, dt, substeps) {
  var steps = (substeps !== undefined && substeps >= 1) ? (substeps | 0) : 2;
  var subDt = dt / steps;
  var gx = this.gravity.x, gy = this.gravity.y, gz = this.gravity.z, gw = this.gravity.w;

  for (var s = 0; s < steps; s++) {
    for (var w = 0; w < this.gravityWells.length; w++) {
      this.gravityWells[w].apply(entities, subDt);
    }

    for (var i = 0; i < entities.length; i++) {
      var e = entities[i];
      if (!e.collider || e.collider.isStatic) continue;
      e.velocity.x += gx * subDt;
      e.velocity.y += gy * subDt;
      e.velocity.z += gz * subDt;
      e.velocity.w += gw * subDt;

      e.position.x += e.velocity.x * subDt;
      e.position.y += e.velocity.y * subDt;
      e.position.z += e.velocity.z * subDt;
      e.position.w += e.velocity.w * subDt;
    }

    for (var a = 0; a < entities.length; a++) {
      if (!entities[a].collider) continue;
      for (var b = a + 1; b < entities.length; b++) {
        if (!entities[b].collider) continue;
        this.resolvePair(entities[a], entities[b]);
      }
    }
  }
};

/**
 * Casts a 4D ray P(t) = origin + dir * t (0 <= t <= maxDistance) against all entities with colliders.
 * Supports hypersphere, aabb4d, and rotation-aware obb4d colliders.
 * @param {FW.Vector4} originVec4
 * @param {FW.Vector4} dirVec4
 * @param {number} maxDistance
 * @param {FW.Entity4D[]} entities
 * @param {FW.Entity4D} [ignoreEntity]
 * @returns {{entity:FW.Entity4D, distance:number, point:FW.Vector4, normal:FW.Vector4, deltaW:number}|null}
 */
FW.Physics4D.prototype.raycast4D = function (originVec4, dirVec4, maxDistance, entities, ignoreEntity) {
  var ox = originVec4.x, oy = originVec4.y, oz = originVec4.z, ow = originVec4.w;
  var dx = dirVec4.x, dy = dirVec4.y, dz = dirVec4.z, dw = dirVec4.w;
  var dirLen = Math.sqrt(dx * dx + dy * dy + dz * dz + dw * dw);
  if (dirLen < FW.EPSILON) return null;

  var invDirLen = 1 / dirLen;
  dx *= invDirLen;
  dy *= invDirLen;
  dz *= invDirLen;
  dw *= invDirLen;

  var closestT = (maxDistance !== undefined && maxDistance !== null) ? maxDistance : Infinity;
  var hitEntity = null;
  var hitNx = 0, hitNy = 0, hitNz = 0, hitNw = 0;

  for (var i = 0; i < entities.length; i++) {
    var ent = entities[i];
    if (!ent || ent === ignoreEntity || !ent.collider) continue;

    var col = ent.collider;
    var px = ent.position.x, py = ent.position.y, pz = ent.position.z, pw = ent.position.w;

    if (col.type === 'hypersphere') {
      var mx = ox - px;
      var my = oy - py;
      var mz = oz - pz;
      var mw = ow - pw;

      var b = mx * dx + my * dy + mz * dz + mw * dw;
      var c = (mx * mx + my * my + mz * mz + mw * mw) - col.radius * col.radius;
      var disc = b * b - c;
      if (disc < 0) continue;

      var sqrtDisc = Math.sqrt(disc);
      var t = -b - sqrtDisc;
      if (t < 0) {
        if (c <= 0) t = 0;
        else continue;
      }
      if (t > closestT) continue;

      closestT = t;
      hitEntity = ent;
      var hx = ox + dx * t - px;
      var hy = oy + dy * t - py;
      var hz = oz + dz * t - pz;
      var hw = ow + dw * t - pw;
      var hLen = Math.sqrt(hx * hx + hy * hy + hz * hz + hw * hw);
      if (hLen < FW.EPSILON) {
        hitNx = -dx; hitNy = -dy; hitNz = -dz; hitNw = -dw;
      } else {
        var invH = 1 / hLen;
        hitNx = hx * invH; hitNy = hy * invH; hitNz = hz * invH; hitNw = hw * invH;
      }
    } else if (col.type === 'aabb4d' || col.type === 'obb4d') {
      var he = col.halfExtents;
      var isOBB = col.type === 'obb4d';
      var rotMat = isOBB ? ent.getRotationMatrix() : null;
      var rox, roy, roz, row, rdx, rdy, rdz, rdw;

      if (isOBB) {
        this._diff.set(ox - px, oy - py, oz - pz, ow - pw);
        rotMat.transformVector4Transposed(this._diff, this._localP);
        this._diff.set(dx, dy, dz, dw);
        rotMat.transformVector4Transposed(this._diff, this._localDir);
        rox = this._localP.x; roy = this._localP.y; roz = this._localP.z; row = this._localP.w;
        rdx = this._localDir.x; rdy = this._localDir.y; rdz = this._localDir.z; rdw = this._localDir.w;
      } else {
        rox = ox - px; roy = oy - py; roz = oz - pz; row = ow - pw;
        rdx = dx; rdy = dy; rdz = dz; rdw = dw;
      }

      var tMin = 0;
      var tMax = closestT;
      var hitAxis = -1;
      var hitSign = 0;
      var missed = false;

      // X slab
      if (Math.abs(rdx) < FW.EPSILON) {
        if (rox < -he.x || rox > he.x) missed = true;
      } else {
        var invX = 1 / rdx;
        var tx1 = (-he.x - rox) * invX;
        var tx2 = (he.x - rox) * invX;
        var sx = -1;
        if (tx1 > tx2) { var tmpX = tx1; tx1 = tx2; tx2 = tmpX; sx = 1; }
        if (tx1 > tMin) { tMin = tx1; hitAxis = 0; hitSign = sx; }
        if (tx2 < tMax) { tMax = tx2; }
        if (tMin > tMax) missed = true;
      }
      if (missed) continue;

      // Y slab
      if (Math.abs(rdy) < FW.EPSILON) {
        if (roy < -he.y || roy > he.y) missed = true;
      } else {
        var invY = 1 / rdy;
        var ty1 = (-he.y - roy) * invY;
        var ty2 = (he.y - roy) * invY;
        var sy = -1;
        if (ty1 > ty2) { var tmpY = ty1; ty1 = ty2; ty2 = tmpY; sy = 1; }
        if (ty1 > tMin) { tMin = ty1; hitAxis = 1; hitSign = sy; }
        if (ty2 < tMax) { tMax = ty2; }
        if (tMin > tMax) missed = true;
      }
      if (missed) continue;

      // Z slab
      if (Math.abs(rdz) < FW.EPSILON) {
        if (roz < -he.z || roz > he.z) missed = true;
      } else {
        var invZ = 1 / rdz;
        var tz1 = (-he.z - roz) * invZ;
        var tz2 = (he.z - roz) * invZ;
        var sz = -1;
        if (tz1 > tz2) { var tmpZ = tz1; tz1 = tz2; tz2 = tmpZ; sz = 1; }
        if (tz1 > tMin) { tMin = tz1; hitAxis = 2; hitSign = sz; }
        if (tz2 < tMax) { tMax = tz2; }
        if (tMin > tMax) missed = true;
      }
      if (missed) continue;

      // W slab
      if (Math.abs(rdw) < FW.EPSILON) {
        if (row < -he.w || row > he.w) missed = true;
      } else {
        var invW = 1 / rdw;
        var tw1 = (-he.w - row) * invW;
        var tw2 = (he.w - row) * invW;
        var sw = -1;
        if (tw1 > tw2) { var tmpW = tw1; tw1 = tw2; tw2 = tmpW; sw = 1; }
        if (tw1 > tMin) { tMin = tw1; hitAxis = 3; hitSign = sw; }
        if (tw2 < tMax) { tMax = tw2; }
        if (tMin > tMax) missed = true;
      }
      if (missed || tMax < 0 || tMin > closestT) continue;

      closestT = tMin;
      hitEntity = ent;
      var lnx = 0, lny = 0, lnz = 0, lnw = 0;
      if (hitAxis === 0) lnx = hitSign;
      else if (hitAxis === 1) lny = hitSign;
      else if (hitAxis === 2) lnz = hitSign;
      else if (hitAxis === 3) lnw = hitSign;
      else {
        lnx = -rdx; lny = -rdy; lnz = -rdz; lnw = -rdw;
      }

      if (isOBB) {
        this._localN.set(lnx, lny, lnz, lnw);
        rotMat.transformVector4(this._localN, this._worldN);
        hitNx = this._worldN.x; hitNy = this._worldN.y; hitNz = this._worldN.z; hitNw = this._worldN.w;
      } else {
        hitNx = lnx; hitNy = lny; hitNz = lnz; hitNw = lnw;
      }
    }
  }

  if (!hitEntity) return null;

  var ptX = ox + dx * closestT;
  var ptY = oy + dy * closestT;
  var ptZ = oz + dz * closestT;
  var ptW = ow + dw * closestT;

  return {
    entity: hitEntity,
    distance: closestT,
    point: new FW.Vector4(ptX, ptY, ptZ, ptW),
    normal: new FW.Vector4(hitNx, hitNy, hitNz, hitNw),
    deltaW: ptW - ow
  };
};

/**
 * 4D Spatial Audio Engine using Web Audio API.
 * Computes 4D Euclidean distance attenuation (d_4D) and |deltaW| lowpass filtering.
 * @class
 */
FW.Audio4D = function Audio4D() {
  this.ctx = null;
  this.masterGain = null;
  this.maxDistance = 24;
  this.wCutoffScale = 1.8;
  this._unlocked = false;

  if (typeof window !== 'undefined') {
    var self = this;
    this._unlockHandler = function () { self.unlock(); };
    window.addEventListener('pointerdown', this._unlockHandler, { once: true, passive: true });
    window.addEventListener('keydown', this._unlockHandler, { once: true, passive: true });
  }
};

/**
 * Safely initializes and resumes the Web Audio API AudioContext.
 * @returns {boolean}
 */
FW.Audio4D.prototype.unlock = function () {
  if (typeof window === 'undefined') return false;
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return false;
  if (!this.ctx) {
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.6;
    this.masterGain.connect(this.ctx.destination);
  }
  if (this.ctx.state === 'suspended') {
    this.ctx.resume().catch(function () {});
  }
  this._unlocked = true;
  return true;
};

/**
 * Plays a synthesized 4D spatialized tone with 4D distance attenuation and |deltaW| lowpass modulation.
 */
FW.Audio4D.prototype.playTone4D = function (sourcePos, listenerCam, options) {
  if (!this.ctx && !this.unlock()) return;
  if (this.ctx.state === 'suspended') return;

  var opts = options || {};
  var freq = opts.freq || 440;
  var duration = opts.duration || 0.25;
  var type = opts.type || 'sine';
  var volume = opts.volume !== undefined ? opts.volume : 0.4;

  var d4D = sourcePos.distanceTo(listenerCam.position);
  if (d4D >= this.maxDistance) return;

  var atten = Math.max(0, 1 - d4D / this.maxDistance);
  atten = atten * atten * volume;

  var deltaW = Math.abs(sourcePos.w - listenerCam.w);
  var cutoff = Math.max(180, 16000 * Math.exp(-deltaW * this.wCutoffScale));

  var now = this.ctx.currentTime;
  var osc = this.ctx.createOscillator();
  var filter = this.ctx.createBiquadFilter();
  var gain = this.ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(cutoff, now);
  filter.Q.value = 1.2;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, atten), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(this.masterGain);

  osc.start(now);
  osc.stop(now + duration + 0.02);
};

/**
 * Releases the Web Audio API context and removes unlock listeners.
 */
FW.Audio4D.prototype.dispose = function () {
  if (typeof window !== 'undefined' && this._unlockHandler) {
    window.removeEventListener('pointerdown', this._unlockHandler);
    window.removeEventListener('keydown', this._unlockHandler);
    this._unlockHandler = null;
  }
  if (this.ctx && typeof this.ctx.close === 'function') {
    this.ctx.close().catch(function () {});
  }
  this.ctx = null;
  this.masterGain = null;
  this._unlocked = false;
};

/**
 * 2D Canvas W-Axis Radar displaying all scene objects' W-coordinates relative to the camera.
 * @class
 * @param {HTMLCanvasElement} canvas2D
 * @param {Object} [options]
 */
FW.WAxisRadar = function WAxisRadar(canvas2D, options) {
  var opts = options || {};
  this.canvas = canvas2D;
  this.ctx = canvas2D.getContext('2d');
  this.wRange = opts.wRange !== undefined ? opts.wRange : 6.0;
};

/**
 * Renders the W-axis radar onto the 2D canvas.
 */
FW.WAxisRadar.prototype.render = function (entities, camera4D) {
  var ctx = this.ctx;
  var w = this.canvas.width;
  var h = this.canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(10, 14, 24, 0.78)';
  ctx.fillRect(0, 0, w, h);

  var cy = h * 0.5;
  ctx.strokeStyle = 'rgba(120, 180, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(12, cy);
  ctx.lineTo(w - 12, cy);
  ctx.stroke();

  var camX = w * 0.5;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(camX, 6);
  ctx.lineTo(camX, h - 6);
  ctx.stroke();

  var usableW = w - 24;
  for (var i = 0; i < entities.length; i++) {
    var ent = entities[i];
    if (!ent.visible) continue;
    var dw = ent.position.w - camera4D.w;
    var norm = Math.max(-1, Math.min(1, dw / this.wRange));
    var px = camX + norm * (usableW * 0.5);
    var dist = Math.abs(dw);

    ctx.fillStyle = dw < -0.15 ? '#38bdf8' : (dw > 0.15 ? '#f472b6' : '#a7f3d0');
    var radius = dist < 0.5 ? 5 : 3.5;
    ctx.beginPath();
    ctx.arc(px, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.font = '10px monospace';
  ctx.fillText('W: ' + camera4D.w.toFixed(2), 8, 13);
};

/**
 * Built-in lightweight 4D Debug Overlay HUD displaying FPS, active tetrahedra,
 * rendered triangles, camera 4D coordinates (X, Y, Z, W), projection mode, and 6-plane angles.
 * @class
 * @param {FW.Game} game
 * @param {Object} [options]
 */
FW.DebugHUD4D = function DebugHUD4D(game, options) {
  var opts = options || {};
  this.game = game;
  this.container = opts.container || (typeof document !== 'undefined' ? document.body : null);
  this.refreshInterval = opts.refreshInterval !== undefined ? opts.refreshInterval : 0.12;
  this.visible = true;

  this._frameCount = 0;
  this._elapsed = 0;
  this._fps = 0;
  this._el = null;

  if (typeof document !== 'undefined' && this.container) {
    var el = document.createElement('pre');
    el.style.cssText = [
      'position:fixed',
      'top:10px',
      'left:10px',
      'z-index:99999',
      'margin:0',
      'padding:8px 10px',
      'background:rgba(8,12,22,0.82)',
      'color:#7dd3fc',
      'border:1px solid rgba(56,189,248,0.35)',
      'border-radius:6px',
      'font:11px/1.4 monospace',
      'pointer-events:none',
      'white-space:pre'
    ].join(';');
    this.container.appendChild(el);
    this._el = el;
  }
};

/**
 * Updates FPS counter and refreshes overlay text at `refreshInterval`.
 * @param {number} dtFrame Frame delta in seconds
 */
FW.DebugHUD4D.prototype.update = function (dtFrame) {
  this._frameCount++;
  this._elapsed += dtFrame;
  if (this._elapsed < this.refreshInterval) return;

  this._fps = Math.round(this._frameCount / this._elapsed);
  this._frameCount = 0;
  this._elapsed = 0;

  if (!this._el || !this.visible) return;
  var scene = this.game ? this.game.getCurrentScene() : null;
  var stats = this.game && this.game.renderer ? this.game.renderer.stats : { triangles: 0, activeTetrahedra: 0 };
  var cam = scene ? scene.camera : null;

  if (!cam) {
    this._el.textContent = 'Fourworld.js v' + FW.VERSION + ' | FPS: ' + this._fps;
    return;
  }

  var p = cam.position;
  var r = cam.rotation;
  this._el.textContent =
    'Fourworld v' + FW.VERSION + ' | FPS: ' + this._fps + ' | Mode: ' + cam.projectionMode + '\n' +
    'Tetras: ' + stats.activeTetrahedra + ' | Tris: ' + stats.triangles + '\n' +
    'Pos4D : (' + p.x.toFixed(2) + ', ' + p.y.toFixed(2) + ', ' + p.z.toFixed(2) + ', ' + p.w.toFixed(2) + ')\n' +
    'Rot6P : XY:' + r.xy.toFixed(2) + ' XZ:' + r.xz.toFixed(2) + ' YZ:' + r.yz.toFixed(2) +
    ' XW:' + r.xw.toFixed(2) + ' YW:' + r.yw.toFixed(2) + ' ZW:' + r.zw.toFixed(2);
};

/**
 * Toggles overlay visibility.
 * @param {boolean} visible
 */
FW.DebugHUD4D.prototype.setVisible = function (visible) {
  this.visible = !!visible;
  if (this._el) {
    this._el.style.display = this.visible ? 'block' : 'none';
  }
};

/**
 * Removes the debug HUD DOM element.
 */
FW.DebugHUD4D.prototype.dispose = function () {
  if (this._el && this._el.parentNode) {
    this._el.parentNode.removeChild(this._el);
  }
  this._el = null;
  this.game = null;
};

/**
 * Main Fourworld 4D Game Engine Loop.
 * Runs a fixed 60Hz physics/update accumulator and variable frame rendering with resize support,
 * plugin hooks, event emitter, DebugHUD4D integration, and full resource disposal (`dispose`).
 * @class
 * @param {HTMLCanvasElement} canvas
 * @param {Object} [options]
 */
FW.Game = function Game(canvas, options) {
  var opts = options || {};
  this.canvas = canvas;
  this.renderer = new FW.Renderer4D(canvas, opts);
  this.input = new FW.Input4D(canvas);
  this.physics = new FW.Physics4D(opts.gravity);
  this.audio = new FW.Audio4D();
  this.tweens = new FW.Tweens();
  this.debugHUD = null;

  this.fixedDelta = 1 / 60;
  this._scenes = [];
  this._running = false;
  this._rafId = 0;
  this._lastTime = 0;
  this._accumulator = 0;
  this._listeners = Object.create(null);

  if (opts.autoResize !== false && typeof window !== 'undefined') {
    var self = this;
    this._onResize = function () { self.resize(); };
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  for (var i = 0; i < FW._plugins.length; i++) {
    var plg = FW._plugins[i].plugin;
    if (plg && typeof plg.onGameInit === 'function') {
      plg.onGameInit(this);
    }
  }
};

FW.EventEmitter.mixin(FW.Game);

/**
 * Enables the built-in 4D Debug Overlay HUD in a single call.
 * @param {Object} [options]
 * @returns {FW.DebugHUD4D}
 */
FW.Game.prototype.enableDebugHUD = function (options) {
  if (!this.debugHUD) {
    this.debugHUD = new FW.DebugHUD4D(this, options);
  } else {
    this.debugHUD.setVisible(true);
  }
  return this.debugHUD;
};

/**
 * Synchronizes canvas dimensions and active scene camera aspect ratio.
 */
FW.Game.prototype.resize = function () {
  var dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
  var w = (this.canvas.clientWidth || this.canvas.width || 800) * dpr;
  var h = (this.canvas.clientHeight || this.canvas.height || 600) * dpr;
  this.renderer.setSize(w, h);
  var active = this.getCurrentScene();
  if (active && active.camera) {
    active.camera.aspect = w / Math.max(1, h);
  }
};

/**
 * Returns the currently active Scene4D.
 * @returns {FW.Scene4D|null}
 */
FW.Game.prototype.getCurrentScene = function () {
  return this._scenes.length > 0 ? this._scenes[this._scenes.length - 1] : null;
};

FW.Game.prototype._notifySceneEnter = function (scene) {
  scene.onEnter(this);
  for (var i = 0; i < FW._plugins.length; i++) {
    var plg = FW._plugins[i].plugin;
    if (plg && typeof plg.onSceneEnter === 'function') {
      plg.onSceneEnter(scene, this);
    }
  }
  this.emit('sceneEnter', scene);
};

/**
 * Replaces the current scene stack with a new Scene4D.
 * @param {FW.Scene4D} scene
 */
FW.Game.prototype.setScene = function (scene) {
  while (this._scenes.length > 0) {
    var old = this._scenes.pop();
    old.onExit(this);
  }
  this._scenes.push(scene);
  this.resize();
  this._notifySceneEnter(scene);
};

/**
 * Pushes a new Scene4D onto the scene stack.
 * @param {FW.Scene4D} scene
 */
FW.Game.prototype.pushScene = function (scene) {
  var prev = this.getCurrentScene();
  if (prev) prev.onExit(this);
  this._scenes.push(scene);
  this.resize();
  this._notifySceneEnter(scene);
};

/**
 * Pops the top Scene4D from the scene stack.
 */
FW.Game.prototype.popScene = function () {
  if (this._scenes.length === 0) return;
  var old = this._scenes.pop();
  old.onExit(this);
  var next = this.getCurrentScene();
  if (next) {
    this.resize();
    this._notifySceneEnter(next);
  }
};

/**
 * Starts the fixed-60Hz update + variable render loop.
 */
FW.Game.prototype.start = function () {
  if (this._running) return;
  this._running = true;
  this._lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  this._accumulator = 0;

  var self = this;
  var tick = function (now) {
    if (!self._running) return;
    var rawDt = Math.max(0.0001, (now - self._lastTime) * 0.001);
    var dt = Math.min(0.1, rawDt);
    self._lastTime = now;
    self._accumulator += dt;

    var scene = self.getCurrentScene();
    while (self._accumulator >= self.fixedDelta) {
      self.tweens.update(self.fixedDelta);
      if (scene) {
        self.physics.step(scene.entities, self.fixedDelta);
        scene.onUpdate(self.fixedDelta, self);
      }
      for (var i = 0; i < FW._plugins.length; i++) {
        var plg = FW._plugins[i].plugin;
        if (plg && typeof plg.onUpdate === 'function') {
          plg.onUpdate(self.fixedDelta, self);
        }
      }
      self._accumulator -= self.fixedDelta;
    }

    if (scene) {
      scene.onRender(self.renderer);
    }
    if (self.debugHUD) {
      self.debugHUD.update(rawDt);
    }
    self._rafId = requestAnimationFrame(tick);
  };
  this._rafId = requestAnimationFrame(tick);
  this.emit('start');
};

/**
 * Stops the game loop.
 */
FW.Game.prototype.stop = function () {
  this._running = false;
  if (this._rafId && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(this._rafId);
    this._rafId = 0;
  }
  this.emit('stop');
};

/**
 * Stops the game loop and releases all WebGL, Audio, Input, Scene, and DebugHUD resources.
 */
FW.Game.prototype.dispose = function () {
  this.stop();
  if (typeof window !== 'undefined' && this._onResize) {
    window.removeEventListener('resize', this._onResize);
    this._onResize = null;
  }
  while (this._scenes.length > 0) {
    var sc = this._scenes.pop();
    sc.onExit(this);
    if (typeof sc.dispose === 'function') sc.dispose();
  }
  if (this.debugHUD) {
    this.debugHUD.dispose();
    this.debugHUD = null;
  }
  if (this.tweens) this.tweens.clear();
  if (this.input && typeof this.input.dispose === 'function') this.input.dispose();
  if (this.audio && typeof this.audio.dispose === 'function') this.audio.dispose();
  if (this.renderer && typeof this.renderer.dispose === 'function') this.renderer.dispose();
  this.removeAllListeners();
};

// ============================================================================
// 7. UNIVERSAL EXPORTS (ESM + Browser Global + UMD-safe)
// ============================================================================

if (typeof globalThis !== 'undefined') {
  globalThis.FW = FW;
  globalThis.Fourworld = FW;
}
if (typeof window !== 'undefined') {
  window.FW = FW;
  window.Fourworld = FW;
}

export { FW, FW as Fourworld };
export default FW;
