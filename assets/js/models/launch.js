import { THREE, C, cylX, tubeX, box, torusX, rod, grp, at, ring, polar, mesh, miniShield } from './_geo.js';

const R = 3.1;
// 有圓孔的井壁：YZ 平面的方形挖去圓孔，沿 X 擠出
function wallWithHole(w, h, t, r, color) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, r, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 48 });
  g.translate(0, 0, -t / 2); g.rotateY(-Math.PI / 2);
  return mesh(g, color, { metal: 0, rough: .95 });
}

export default {
  title: '發進設備（工作井內）',
  intro: '潛盾機從工作井「出發」穿過井壁進入地層：反力架提供初期推力的反力，洞口止水防止地下水與土砂湧入。',
  view: [-0.7, 0.6, 1.3],
  parts: [
    { name: '地盤改良區', shell: true, explode: [7, 0, 0], color: C.green,
      desc: '在井壁外側以高壓噴射灌漿、化學灌漿或冷凍工法等改良地盤，讓潛盾機穿出井壁、尚未建立艙壓前，開挖面仍能自立並止水。',
      tip: '發進前須以鑽孔檢查改良體強度與滲水情形。',
      build: () => at(box(5, 9, 9, C.green, { opacity: .3, metal: 0 }), 2.9, 0, 0) },
    { name: '工作井壁（含鏡面開口）', explode: [4, 0, 0], color: C.light,
      desc: '工作井的擋土牆。潛盾機通過處的牆面稱為「鏡面」，發進前需拆除或使用可直接切削的材料（如玻璃纖維筋）。',
      build: () => at(wallWithHole(12, 12, 0.8, R + 0.35, C.light), 0, 0, 0) },
    { name: '洞口止水裝置', explode: [1.6, 0, 0], color: C.rubber,
      desc: '固定在鏡面開口周圍的橡膠止水環與翻板，在盾殼通過時貼緊盾殼與管片，防止地下水、土砂與背填漿液流入工作井。',
      tip: '通過時要注意橡膠不可被刀盤或盾殼邊緣撕裂；必要時塗油脂。',
      build: () => grp(
        at(torusX(R + 0.05, 0.12, C.rubber), -0.55, 0, 0),
        at(tubeX(R + 0.7, R + 0.3, 0.15, C.steel), -0.5, 0, 0),
        ring(16, (i, a) => { const m = box(0.06, 0.5, 0.9, C.steel); m.position.copy(polar(a, R + 0.35, -0.75)); m.rotation.x = -a; return m; }),
      ) },
    { name: '潛盾機', explode: [0, 5.5, 0], color: C.yellow,
      desc: '在井內組裝、試運轉後，沿發進基座向前推進，切削鏡面進入地層。',
      build: () => at(miniShield(R, 8), -5.3, 0, 0) },
    { name: '發進基座（導軌）', explode: [0, -3, 0], color: C.blue,
      desc: '承托潛盾機的鋼製台座，上方導軌讓機器以正確的高程與方向前進。安裝精度直接影響初期線形。',
      build: () => grp(
        at(box(10, 0.6, 3.2, C.blue), -5.5, -R - 0.3 - 0.4, 0),
        ...[-1.1, 1.1].map(z => at(box(10, 0.25, 0.3, C.dark), -5.5, -R - 0.15, z)),
      ) },
    { name: '臨時管片（假環）', explode: [-3, 0, 0], color: C.concrete,
      desc: '在井內組立、把千斤頂推力傳到反力架的臨時管片或鋼環。初期推進完成後拆除。',
      build: () => grp(...[-9.9, -11.1].map(x => at(tubeX(2.9, 2.6, 1.15, C.concrete, { metal: 0, a0: Math.PI * 0.08, a1: Math.PI * 1.92 }), x, 0, 0))) },
    { name: '反力架', explode: [-6, 0, 0], color: C.red,
      desc: '固定在井內後方的鋼構架，承受初期推進時千斤頂的全部反力，再傳到井壁或井底版。',
      tip: '反力架與支撐要依最大推力檢核，推進中須監測變形。',
      build: () => grp(
        ...[-3.2, 3.2].map(y => at(box(0.8, 0.8, 7.2, C.red), -12.2, y, 0)),
        ...[-3.2, 3.2].map(z => at(box(0.8, 7.2, 0.8, C.red), -12.2, 0, z)),
        rod(0.25, [-12.6, 3, 3], [-15.8, 3, 3], C.dark), rod(0.25, [-12.6, -3, 3], [-15.8, -3, 3], C.dark),
        rod(0.25, [-12.6, 3, -3], [-15.8, 3, -3], C.dark), rod(0.25, [-12.6, -3, -3], [-15.8, -3, -3], C.dark),
      ) },
    { name: '井底版與後方井壁', explode: [0, -6, 0], color: C.concrete,
      desc: '工作井的底版與後牆，最終承受反力架傳來的推力。',
      build: () => grp(at(box(18, 0.8, 12, C.concrete, { metal: 0 }), -7.5, -R - 1.5, 0), at(box(0.8, 10, 12, C.concrete, { metal: 0 }), -16.2, 1.6, 0)) },
  ],
};
