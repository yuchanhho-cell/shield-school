import { THREE, C, tubeX, cylX, rod, grp, at, polar } from './_geo.js';

const RO = 2.9, RI = 2.6, W = 1.2;     // 示意：外半徑、內半徑、環寬
const D = Math.PI / 180;
const TOP = 90 * D;                    // 頂部
// 分割：K 22.5°、B 67.5°×2、A 67.5°×3（合計 360°）
const SEG = [
  { id: 'K',  name: 'K 管片（楔形封頂塊）', from: -11.25, to: 11.25, color: C.red,
    desc: '最後組立的小型楔形管片，兩側邊為斜面，從軸向（或斜向）插入 B1、B2 之間，把整環「鎖緊」。',
    tip: '插入時注意止水墊不可被刮傷或翻捲；常塗潤滑劑輔助。' },
  { id: 'B1', name: 'B1 管片（鄰接塊）', from: 11.25, to: 78.75, color: C.orange,
    desc: '與 K 管片相鄰的管片，一側邊為配合 K 片的斜面。' },
  { id: 'A1', name: 'A1 管片（標準塊）', from: 78.75, to: 146.25, color: C.concrete,
    desc: '標準管片，兩側邊為平行（徑向）接頭面。' },
  { id: 'A2', name: 'A2 管片（標準塊・底部）', from: 146.25, to: 213.75, color: C.concrete,
    desc: '通常最先組立的底部管片，作為整環組立的基準，須注意真圓度與高程。' },
  { id: 'A3', name: 'A3 管片（標準塊）', from: 213.75, to: 281.25, color: C.concrete,
    desc: '標準管片，由組立機依順序左右交替組立。' },
  { id: 'B2', name: 'B2 管片（鄰接塊）', from: 281.25, to: 348.75, color: C.orange,
    desc: '另一側與 K 管片相鄰的管片。' },
];

const segPart = s => {
  const a0 = TOP + s.from * D, a1 = TOP + s.to * D, mid = (a0 + a1) / 2;
  const dir = polar(mid, 1.8);
  return {
    name: s.name, color: s.color, explode: [0, dir.y, dir.z], desc: s.desc, tip: s.tip,
    build: () => grp(
      tubeX(RO, RI, W, s.color, { a0: a0 + 0.004, a1: a1 - 0.004, metal: 0, rough: .9 }),
      // 注漿孔兼吊裝孔（每片中央）
      (() => { const m = cylX(0.09, 0.34, C.dark); const p = polar(mid, (RO + RI) / 2); m.position.copy(p);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), p.clone().normalize()); return m; })(),
    ),
  };
};

export default {
  title: '一環管片（6 片分割示意：A×3、B×2、K×1）',
  intro: '爆炸時各管片沿徑向外移；後方半透明環示範「錯縫」排列。',
  view: [1.3, 0.5, 0.9],
  parts: [
    ...SEG.map(segPart),
    {
      name: '止水墊（Gasket）', explode: [1.6, 0, 0], color: C.rubber,
      desc: '貼在管片接頭面周圍溝槽的橡膠或水膨脹止水條。相鄰管片壓合後擠壓止水墊形成止水線，是隧道防水的主要防線。',
      tip: '組立前檢查是否黏貼完整、有無破損或脫落；接頭錯位過大會使止水失效。',
      build: () => grp(at(tubeX(RO - 0.06, RO - 0.12, 0.04, C.rubber), W / 2 + 0.02, 0, 0),
        ...SEG.map(s => { const a = TOP + s.from * D; return rod(0.03, polar(a, RO - 0.09, -W / 2).toArray(), polar(a, RO - 0.09, W / 2).toArray(), C.rubber); })),
    },
    {
      name: '片間螺栓（環向接頭）', explode: [0, 0, 0], color: C.blue,
      desc: '連接同一環中相鄰管片的螺栓（彎螺栓或斜螺栓）。組立時先鎖緊，管片脫出盾尾後須再鎖緊（二次鎖緊）。',
      build: () => grp(...SEG.flatMap(s => {
        const a = TOP + s.from * D;
        return [-0.3, 0.3].map(x => rod(0.05, polar(a - 0.12, RI + 0.12, x).toArray(), polar(a + 0.12, RI + 0.12, x).toArray(), C.blue));
      })),
    },
    {
      name: '環間螺栓（縱向接頭）', explode: [2.6, 0, 0], color: C.green,
      desc: '沿隧道軸向連接前後兩環的螺栓，讓隧道縱向成為連續結構，並使止水墊受壓。',
      build: () => grp(...Array.from({ length: 16 }, (_, i) => {
        const a = TOP + (i + 0.5) * 22.5 * D;
        return rod(0.05, polar(a, RI + 0.15, W / 2 - 0.25).toArray(), polar(a, RI + 0.15, W / 2 + 0.35).toArray(), C.green);
      })),
    },
    {
      name: '前一環（錯縫排列）', explode: [-2.6, 0, 0], color: C.light,
      desc: '相鄰兩環的 K 管片位置錯開（錯縫組立），避免縱向接縫連成一直線，提升整體剛性與止水性。',
      tip: '每環 K 片位置依施工計畫的排環表決定，同時兼顧轉向（楔形環）需求。',
      build: () => grp(...SEG.map(s => {
        const sh = 33.75 * D;
        return tubeX(RO, RI, W, s.id === 'K' ? C.red : C.light, { a0: TOP + s.from * D + sh + 0.004, a1: TOP + s.to * D + sh - 0.004, opacity: 0.45, metal: 0 });
      }).map(m => at(m, -W - 0.02, 0, 0))),
    },
  ],
};
