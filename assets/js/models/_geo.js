// 建模小工具：所有模型以「隧道軸 = X 軸、前方(開挖面) = +X」為慣例
import * as THREE from 'three';
export { THREE };

export const C = {
  steel: 0x8e9aa6, dark: 0x4f5962, light: 0xc9d1d8, yellow: 0xe3a71a, orange: 0xd9762b,
  red: 0xc0392b, blue: 0x2e86c1, green: 0x3c9d5d, concrete: 0xbdb7aa, rubber: 0x262626,
  soil: 0x9b7b55, sand: 0xc8a96a, clay: 0x7d6a58, water: 0x4aa3df, white: 0xf0f0f0,
  purple: 0x8e44ad, brass: 0xb8923a, cyan: 0x24b3b3, slurry: 0x8a6d4e, grout: 0xb0a48a,
};

export function mat(color, o = {}) {
  const op = o.opacity ?? 1;
  return new THREE.MeshStandardMaterial({
    color, metalness: o.metal ?? 0.3, roughness: o.rough ?? 0.6,
    transparent: op < 1, opacity: op, depthWrite: op >= 1,
    side: o.side ?? THREE.FrontSide, emissive: 0x000000,
  });
}
export const mesh = (g, color, o = {}) => new THREE.Mesh(g, mat(color, o));

/** 圓柱，軸向 X；o.r2 = 前端(+X)半徑 */
export function cylX(r, len, color, o = {}) {
  const g = new THREE.CylinderGeometry(o.r2 ?? r, r, len, o.seg ?? 48, 1, o.open ?? false);
  g.rotateZ(-Math.PI / 2);
  return mesh(g, color, o);
}
/** 圓柱，軸向 Y（直立） */
export function cylY(r, len, color, o = {}) {
  return mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, len, o.seg ?? 32), color, o);
}
/**
 * 圓管或扇形環，軸向 X。角度 a 的位置 = polar(a, r) → (0, r·sin a, r·cos a)
 * o.a0 / o.a1：起訖角（弧度），省略為整圈
 */
export function tubeX(rOut, rIn, len, color, o = {}) {
  const a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2;
  const s = new THREE.Shape();
  if (Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6) {
    s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h);
  } else {
    s.absarc(0, 0, rOut, a0, a1, false);
    s.absarc(0, 0, rIn, a1, a0, true);
    s.closePath();
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: o.seg ?? 48 });
  g.translate(0, 0, -len / 2);
  g.rotateY(-Math.PI / 2);
  return mesh(g, color, o);
}
export const polar = (a, r, x = 0) => new THREE.Vector3(x, r * Math.sin(a), r * Math.cos(a));

export function box(w, h, d, color, o = {}) { return mesh(new THREE.BoxGeometry(w, h, d), color, o); }
export function sphere(r, color, o = {}) { return mesh(new THREE.SphereGeometry(r, 32, 16), color, o); }
/** 圓錐，尖端朝 +X */
export function coneX(r, len, color, o = {}) {
  const g = new THREE.ConeGeometry(r, len, o.seg ?? 32); g.rotateZ(-Math.PI / 2); return mesh(g, color, o);
}
/** 圓環(甜甜圈)，軸向 X */
export function torusX(R, r, color, o = {}) {
  const g = new THREE.TorusGeometry(R, r, 12, o.seg ?? 64); g.rotateY(Math.PI / 2); return mesh(g, color, o);
}
/** 由 from 到 to 的圓桿 */
export function rod(r, from, to, color, o = {}) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const m = mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, len, o.seg ?? 16), color, o);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}
/** 箭頭 */
export function arrow(from, to, color, r = 0.08) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const dir = b.clone().sub(a).normalize();
  const head = Math.min(a.distanceTo(b) * 0.35, r * 6);
  const neck = b.clone().addScaledVector(dir, -head);
  const g = grp(rod(r, from, neck.toArray(), color));
  const c = mesh(new THREE.ConeGeometry(r * 2.4, head, 16), color);
  c.position.copy(neck).addScaledVector(dir, head / 2);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  g.add(c);
  return g;
}
/** 任意平面形狀擠出：pts 為 [[x,y],...]，沿 Z 擠出 depth（置中） */
export function prism(pts, depth, color, o = {}) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return mesh(g, color, o);
}
export function grp(...objs) { const g = new THREE.Group(); objs.flat().forEach(o => o && g.add(o)); return g; }
export function at(obj, x = 0, y = 0, z = 0) { obj.position.set(x, y, z); return obj; }
export function rot(obj, x = 0, y = 0, z = 0) { obj.rotation.set(x, y, z); return obj; }
/** 在圓周上等距排列 n 個物件：fn(i, angle) 回傳物件 */
export function ring(n, fn, a0 = 0) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) g.add(fn(i, a0 + (i / n) * Math.PI * 2));
  return g;
}

/** 簡化潛盾機外形（供總覽類圖使用） */
export function miniShield(R = 3, L = 8, color = C.yellow) {
  return grp(
    at(cylX(R, L, color, { metal: 0.5 }), 0, 0, 0),
    at(cylX(R * 1.02, 0.4, C.dark), L / 2 + 0.2, 0, 0),
    at(ring(6, (i, a) => at(rot(box(0.12, R * 1.9, 0.3, C.dark), a, 0, 0), L / 2 + 0.45, 0, 0)), 0, 0, 0),
  );
}
