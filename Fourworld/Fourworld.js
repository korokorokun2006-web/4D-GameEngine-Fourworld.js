/**
 * Fourworld.js v3.0.0 (Pure 4D Native WebGL - ES Modules)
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
  VERSION: '3.0.0',
  EPSILON: 1e-6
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
// 2. 4D POLYTOPE GENERATORS (TETRAHEDRON DECOMPOSITION)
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

  var maxR2 = 0;
  for (var i = 0; i < this.vertexCount; i++) {
    var o = i * 4;
    var x = vertices[o];
    var y = vertices[o + 1];
    var z = vertices[o + 2];
    var w = vertices[o + 3];
    var r2 = x * x + y * y + z * z + w * w;
    if (r2 > maxR2) maxR2 = r2;
  }
  this.boundingRadius4D = Math.sqrt(maxR2);
};

/**
 * Computes outward 4D unit normal for each tetrahedron via 4D centroid/wedge approximation.
 * @param {Float32Array} vertices
 * @param {Uint16Array|Uint32Array} tetrahedra
 * @returns {Float32Array}
 */
FW.Polytope.computeTetraNormals = function (vertices, tetrahedra) {
  var count = tetrahedra.length / 4;
  var normals = new Float32Array(count * 4);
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
    normals[i * 4] = nx * inv;
    normals[i * 4 + 1] = ny * inv;
    normals[i * 4 + 2] = nz * inv;
    normals[i * 4 + 3] = nw * inv;
  }
  return normals;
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

// ============================================================================
// 3. ZERO-GC HYPERPLANE SLICER & NATIVE WEBGL RENDERER
// ============================================================================

/**
 * Zero-GC 4D hyperplane slicer with automatic buffer growth and W-bounding culling.
 * Pre-allocates Float32Array/Int32Array/Uint8Array pools and slices tetrahedral polytopes against w = wCamera.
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
 * Slices a polytope transformed by rotMatrix, position, and scale against wCamera.
 * Performs early 4D W-bounding culling and Zero-GC tetrahedron slicing.
 * @param {FW.Polytope} polytope
 * @param {FW.Matrix4D} rotMatrix 4x4 rotation matrix
 * @param {FW.Vector4} position 4D world position
 * @param {FW.Vector4} scale 4D scale
 * @param {number} wCamera Camera W-slice coordinate
 * @returns {number} Number of vertices generated for this polytope
 */
FW.Slicer.prototype.slicePolytope = function (polytope, rotMatrix, position, scale, wCamera) {
  var sx = scale.x, sy = scale.y, sz = scale.z, sw = scale.w;
  var pw = position.w;
  var maxScale = Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz), Math.abs(sw));

  // Early 4D W-bounding culling
  if (Math.abs(pw - wCamera) > polytope.boundingRadius4D * maxScale) {
    return 0;
  }

  var vCount = polytope.vertexCount;
  var tCount = polytope.tetraCount;
  this._ensureCapacity(vCount, tCount);

  var srcV = polytope.vertices;
  var dstV = this._worldVerts;
  var m = rotMatrix.elements;
  var px = position.x, py = position.y, pz = position.z;

  // Transform all vertices to 4D world space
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

  var tets = polytope.tetrahedra;
  var out = this.vertexBuffer;
  var startVert = this.vertexCount;
  var deltaWObj = pw - wCamera;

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

    d[0] = dstV[idx0 + 3] - wCamera;
    d[1] = dstV[idx1 + 3] - wCamera;
    d[2] = dstV[idx2 + 3] - wCamera;
    d[3] = dstV[idx3 + 3] - wCamera;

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
        wnx, wny, wnz, wnw, deltaWObj, out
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
        wnx, wny, wnz, wnw, deltaWObj, out
      );
      this._emitTriangle(
        pts[0], pts[1], pts[2],
        pts[6], pts[7], pts[8],
        pts[9], pts[10], pts[11],
        wnx, wny, wnz, wnw, deltaWObj, out
      );
    }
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
 * 4D spectral material parameters for GLSL rendering, including W-Ghost hologram settings.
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
};

/**
 * Native WebGL 1.0/2.0 4D Renderer.
 * Compiles GLSL spectral shaders, performs opaque/transparent two-pass sorting,
 * W-Ghost projection, and dynamic VBO resizing.
 * @class
 * @param {HTMLCanvasElement} canvas
 * @param {Object} [options]
 */
FW.Renderer4D = function Renderer4D(canvas, options) {
  var opts = options || {};
  this.canvas = canvas;
  var glOpts = {
    alpha: opts.alpha !== undefined ? opts.alpha : false,
    antialias: opts.antialias !== undefined ? opts.antialias : true,
    depth: true
  };
  this.gl = canvas.getContext('webgl2', glOpts) ||
            canvas.getContext('webgl', glOpts) ||
            canvas.getContext('experimental-webgl', glOpts);

  if (!this.gl) {
    throw new Error('Fourworld.js: WebGL is not supported in this browser.');
  }

  this.clearColor = opts.clearColor || [0.03, 0.04, 0.08, 1.0];
  this.lightDir4D = opts.lightDir4D || new FW.Vector4(0.5, 0.8, 0.4, 0.35).normalize();
  this.slicer = new FW.Slicer(opts.maxTriangles || 16384);
  this.defaultMaterial = new FW.Material4D();

  // Pre-allocated sort arrays for Zero-GC opaque/transparent two-pass rendering
  this._transparentList = [];
  this._transparentDistSq = new Float32Array(256);

  this._initShaders();
  this._initBuffers();
  this.setSize(canvas.width || 800, canvas.height || 600);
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
  this.gl.viewport(0, 0, w, h);
};

/**
 * Clears color and depth buffers.
 */
FW.Renderer4D.prototype.clear = function () {
  var gl = this.gl;
  var c = this.clearColor;
  gl.clearColor(c[0], c[1], c[2], c[3]);
  gl.enable(gl.DEPTH_TEST);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
};

/**
 * Draws a 4D Grid4D using gl.LINES.
 * @param {FW.Grid4D} grid
 * @param {FW.Camera4D} camera
 */
FW.Renderer4D.prototype.renderGrid = function (grid, camera) {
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
};

/**
 * Slices and renders a list of 4D objects (Entity4D / Mesh4D) in two passes:
 * Pass 1: Opaque objects (opacity >= 0.999) with depthMask(true).
 * Pass 2: Transparent objects (opacity < 0.999) and W-Ghost projections sorted back-to-front with depthMask(false).
 * @param {Array} objects
 * @param {FW.Camera4D} camera
 */
FW.Renderer4D.prototype.renderObjects = function (objects, camera) {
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

    var mat = obj.material || this.defaultMaterial;
    if (mat.opacity < 0.999) {
      transList.push(obj);
      continue;
    }

    this.slicer.begin();
    var rotMat = obj.getRotationMatrix();
    var vertCount = this.slicer.slicePolytope(
      obj.polytope, rotMat, obj.position, obj.scale, camPos.w
    );

    if (vertCount > 0) {
      this._drawSlicedMesh(mat, vertCount, mat.opacity);
    } else if (mat.ghostRange > 0 && Math.abs(obj.position.w - camPos.w) <= mat.ghostRange) {
      // Opaque object outside W-slice within ghostRange renders as semi-transparent W-Ghost in Pass 2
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

    // Zero-GC insertion sort descending (furthest first)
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
        tObj.polytope, tRotMat, tObj.position, tObj.scale, camPos.w
      );
      var effectiveOpacity = tMat.opacity;

      if (tVertCount === 0) {
        var rawDeltaW = tObj.position.w - camPos.w;
        var absDeltaW = Math.abs(rawDeltaW);
        if (tMat.ghostRange > 0 && absDeltaW <= tMat.ghostRange) {
          var origW = tObj.position.w;
          tObj.position.w = camPos.w;
          tVertCount = this.slicer.slicePolytope(
            tObj.polytope, tRotMat, tObj.position, tObj.scale, camPos.w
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
 * Renders a 4D Particles4D system using additive gl.POINTS.
 * @param {FW.Particles4D} particles
 * @param {FW.Camera4D} camera
 */
FW.Renderer4D.prototype.renderParticles = function (particles, camera) {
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
};

// ============================================================================
// 4. 4D SPATIAL GRID, PARTICLES, CAMERA & PROJECTOR
// ============================================================================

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

/**
 * 4D Camera managing 3D perspective/view, W-axis hyperplane position, and 4D camera shake.
 * @class
 * @param {Object} [options]
 */
FW.Camera4D = function Camera4D(options) {
  var opts = options || {};
  this.position = opts.position ? opts.position.clone() : new FW.Vector4(0, 1.5, 5, 0);
  this.target = opts.target ? opts.target.clone() : new FW.Vector4(0, 0, 0, 0);
  this.up = { x: 0, y: 1, z: 0 };
  this.fov = opts.fov !== undefined ? opts.fov : Math.PI / 3;
  this.aspect = opts.aspect !== undefined ? opts.aspect : 16 / 9;
  this.near = opts.near !== undefined ? opts.near : 0.1;
  this.far = opts.far !== undefined ? opts.far : 200;

  this._view = new FW.Matrix4D();
  this._proj = new FW.Matrix4D();
  this._viewProj = new FW.Matrix4D();

  this._shakeIntensity = 0;
  this._shakeDuration = 0;
  this._shakeTimer = 0;
  this._shakeOffset = new FW.Vector4();
  this._effectivePos = new FW.Vector4();
};

Object.defineProperty(FW.Camera4D.prototype, 'w', {
  get: function () { return this.position.w; },
  set: function (val) { this.position.w = val; }
});

/**
 * Triggers a 4-dimensional camera shake across X, Y, Z, and W.
 */
FW.Camera4D.prototype.shake4D = function (intensity, duration) {
  this._shakeIntensity = intensity;
  this._shakeDuration = duration || 0.3;
  this._shakeTimer = this._shakeDuration;
};

/**
 * Advances camera shake state.
 */
FW.Camera4D.prototype.update = function (dt) {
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
// 5. GAME ENGINE CORE (Entity4D, Scene4D, Game, Tweens, Input4D, Physics4D, Audio4D, WAxisRadar)
// ============================================================================

/**
 * 4D Scene Object combining a Polytope, Material4D, 4D transform, and optional physics body.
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
};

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
 * Base 4D Scene class managing entities, camera, grid, and particles.
 * @class
 */
FW.Scene4D = function Scene4D() {
  this.entities = [];
  this.camera = new FW.Camera4D();
  this.grid = new FW.Grid4D();
  this.particles = new FW.Particles4D();
  this.showGrid = true;
};

/**
 * Adds an Entity4D to the scene.
 * @param {FW.Entity4D} entity
 * @returns {FW.Entity4D}
 */
FW.Scene4D.prototype.addObject = function (entity) {
  this.entities.push(entity);
  return entity;
};

/**
 * Removes an Entity4D from the scene.
 * @param {FW.Entity4D} entity
 */
FW.Scene4D.prototype.removeObject = function (entity) {
  var idx = this.entities.indexOf(entity);
  if (idx !== -1) this.entities.splice(idx, 1);
};

/** @param {FW.Game} game */
FW.Scene4D.prototype.onEnter = function (game) { void game; };
/** @param {FW.Game} game */
FW.Scene4D.prototype.onExit = function (game) { void game; };
/**
 * Fixed-timestep update hook (60Hz).
 * @param {number} dt
 * @param {FW.Game} game
 */
FW.Scene4D.prototype.onUpdate = function (dt, game) {
  this.camera.update(dt);
  this.particles.update(dt);
  void game;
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
  renderer.renderObjects(this.entities, this.camera);
  if (this.particles) {
    renderer.renderParticles(this.particles, this.camera);
  }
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

  if (this.element && this.element.addEventListener) {
    this._bindEvents();
  }
};

FW.Input4D.prototype._bindEvents = function () {
  var self = this;
  var keyTarget = typeof window !== 'undefined' ? window : this.element;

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
 * Consumes accumulated pointer deltas and wheel W-offset at the end of a frame.
 * @returns {{dx:number, dy:number, dw:number}}
 */
FW.Input4D.prototype.consumeDeltas = function () {
  var res = { dx: this.deltaX, dy: this.deltaY, dw: this.wheelW };
  this.deltaX = 0;
  this.deltaY = 0;
  this.wheelW = 0;
  return res;
};

/**
 * 4D Physics Engine supporting 4D gravity, substeps, triggers, 4D AABB, 4D Hypersphere collisions, and 4D raycasting.
 * @class
 * @param {FW.Vector4} [gravity]
 */
FW.Physics4D = function Physics4D(gravity) {
  this.gravity = gravity || new FW.Vector4(0, -9.8, 0, 0);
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
 * Tests and resolves 4D collision (or trigger overlap) between two Entity4D objects.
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

  return true;
};

/**
 * Steps 4D gravity integration and pairwise collision resolution with substepping.
 * @param {FW.Entity4D[]} entities
 * @param {number} dt
 * @param {number} [substeps=2]
 */
FW.Physics4D.prototype.step = function (entities, dt, substeps) {
  var steps = (substeps !== undefined && substeps >= 1) ? (substeps | 0) : 2;
  var subDt = dt / steps;
  var gx = this.gravity.x, gy = this.gravity.y, gz = this.gravity.z, gw = this.gravity.w;

  for (var s = 0; s < steps; s++) {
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
 * Supports hypersphere (4D quadratic) and aabb4d (4D slab method) colliders.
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
        if (c <= 0) {
          t = 0;
        } else {
          continue;
        }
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
    } else if (col.type === 'aabb4d') {
      var he = col.halfExtents;
      var tMin = 0;
      var tMax = closestT;
      var hitAxis = -1;
      var hitSign = 0;
      var missed = false;

      // X slab
      if (Math.abs(dx) < FW.EPSILON) {
        if (ox < px - he.x || ox > px + he.x) missed = true;
      } else {
        var invX = 1 / dx;
        var tx1 = (px - he.x - ox) * invX;
        var tx2 = (px + he.x - ox) * invX;
        var sx = -1;
        if (tx1 > tx2) { var tmpX = tx1; tx1 = tx2; tx2 = tmpX; sx = 1; }
        if (tx1 > tMin) { tMin = tx1; hitAxis = 0; hitSign = sx; }
        if (tx2 < tMax) { tMax = tx2; }
        if (tMin > tMax) missed = true;
      }
      if (missed) continue;

      // Y slab
      if (Math.abs(dy) < FW.EPSILON) {
        if (oy < py - he.y || oy > py + he.y) missed = true;
      } else {
        var invY = 1 / dy;
        var ty1 = (py - he.y - oy) * invY;
        var ty2 = (py + he.y - oy) * invY;
        var sy = -1;
        if (ty1 > ty2) { var tmpY = ty1; ty1 = ty2; ty2 = tmpY; sy = 1; }
        if (ty1 > tMin) { tMin = ty1; hitAxis = 1; hitSign = sy; }
        if (ty2 < tMax) { tMax = ty2; }
        if (tMin > tMax) missed = true;
      }
      if (missed) continue;

      // Z slab
      if (Math.abs(dz) < FW.EPSILON) {
        if (oz < pz - he.z || oz > pz + he.z) missed = true;
      } else {
        var invZ = 1 / dz;
        var tz1 = (pz - he.z - oz) * invZ;
        var tz2 = (pz + he.z - oz) * invZ;
        var sz = -1;
        if (tz1 > tz2) { var tmpZ = tz1; tz1 = tz2; tz2 = tmpZ; sz = 1; }
        if (tz1 > tMin) { tMin = tz1; hitAxis = 2; hitSign = sz; }
        if (tz2 < tMax) { tMax = tz2; }
        if (tMin > tMax) missed = true;
      }
      if (missed) continue;

      // W slab
      if (Math.abs(dw) < FW.EPSILON) {
        if (ow < pw - he.w || ow > pw + he.w) missed = true;
      } else {
        var invW = 1 / dw;
        var tw1 = (pw - he.w - ow) * invW;
        var tw2 = (pw + he.w - ow) * invW;
        var sw = -1;
        if (tw1 > tw2) { var tmpW = tw1; tw1 = tw2; tw2 = tmpW; sw = 1; }
        if (tw1 > tMin) { tMin = tw1; hitAxis = 3; hitSign = sw; }
        if (tw2 < tMax) { tMax = tw2; }
        if (tMin > tMax) missed = true;
      }
      if (missed || tMax < 0 || tMin > closestT) continue;

      closestT = tMin;
      hitEntity = ent;
      hitNx = 0; hitNy = 0; hitNz = 0; hitNw = 0;
      if (hitAxis === 0) hitNx = hitSign;
      else if (hitAxis === 1) hitNy = hitSign;
      else if (hitAxis === 2) hitNz = hitSign;
      else if (hitAxis === 3) hitNw = hitSign;
      else {
        // Ray origin is inside the AABB4D
        hitNx = -dx; hitNy = -dy; hitNz = -dz; hitNw = -dw;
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
    var unlock = function () { self.unlock(); };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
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
 * Main Fourworld 4D Game Engine Loop.
 * Runs a fixed 60Hz physics/update accumulator and variable frame rendering with resize support.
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

  this.fixedDelta = 1 / 60;
  this._scenes = [];
  this._running = false;
  this._rafId = 0;
  this._lastTime = 0;
  this._accumulator = 0;

  if (opts.autoResize !== false && typeof window !== 'undefined') {
    var self = this;
    this._onResize = function () { self.resize(); };
    window.addEventListener('resize', this._onResize);
    this.resize();
  }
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
  scene.onEnter(this);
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
  scene.onEnter(this);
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
    next.onEnter(this);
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
    var dt = Math.min(0.1, (now - self._lastTime) * 0.001);
    self._lastTime = now;
    self._accumulator += dt;

    var scene = self.getCurrentScene();
    while (self._accumulator >= self.fixedDelta) {
      self.tweens.update(self.fixedDelta);
      if (scene) {
        self.physics.step(scene.entities, self.fixedDelta);
        scene.onUpdate(self.fixedDelta, self);
      }
      self._accumulator -= self.fixedDelta;
    }

    if (scene) {
      scene.onRender(self.renderer);
    }
    self._rafId = requestAnimationFrame(tick);
  };
  this._rafId = requestAnimationFrame(tick);
};

/**
 * Stops the game loop.
 */
FW.Game.prototype.stop = function () {
  this._running = false;
  if (this._rafId && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(this._rafId);
  }
};

export { FW, FW as Fourworld };
export default FW;
