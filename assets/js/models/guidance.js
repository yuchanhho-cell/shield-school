import { C, cylX, cylY, tubeX, box, sphere, rod, grp, at, ring, polar } from './_geo.js';

const R = 3.1;
const jackGroup = (a0, a1, color) => grp(...Array.from({ length: 4 }, (_, i) => {
  const a = a0 + (a1 - a0) * (i + 0.5) / 4;
  return rod(0.14, polar(a, 2.7, 1).toArray(), polar(a, 2.7, -2.2).toArray(), color);
}));
const Q = Math.PI / 4;

export default {
  title: '測量導向系統與千斤頂分區',
  intro: '全站儀追蹤潛盾機上的標靶，即時算出機頭、機尾相對設計線形的偏差；操作手再以千斤頂分區油壓修正方向。',
  view: [0.6, 0.55, 1.3],
  parts: [
    { name: '盾殼（半透明）', shell: true, explode: [0, 5, 0], color: C.yellow,
      desc: '潛盾機本體。導向系統要算出的是機頭與機尾中心的實際位置與姿態（俯仰、偏擺、滾轉）。',
      build: () => at(tubeX(R, R - 0.1, 8, C.yellow, { opacity: .35 }), 0, 0, 0) },
    { name: '設計線形（DTA）', explode: [0, 0, 0], color: C.green,
      desc: '設計隧道中心線。所有偏差都以它為基準，分為水平偏差與垂直偏差。',
      build: () => rod(0.05, [-24, 0, 0], [8, 0, 0], C.green) },
    { name: '上區千斤頂', explode: [0, 2.2, 0], color: C.red,
      desc: '提高上區油壓 → 機頭往下（俯）。', tip: '分區油壓差越大轉向越快，但管片受力也越不均勻。',
      build: () => jackGroup(Math.PI / 2 - Q, Math.PI / 2 + Q, C.red) },
    { name: '下區千斤頂', explode: [0, -2.2, 0], color: C.green,
      desc: '提高下區油壓 → 機頭往上（仰）。潛盾機頭重，通常下區需要較大的推力來防止機頭下垂。',
      build: () => jackGroup(-Math.PI / 2 - Q, -Math.PI / 2 + Q, C.green) },
    { name: '左區千斤頂', explode: [0, 0, -2.2], color: C.blue,
      desc: '（以面向開挖面為準的左側）提高左區油壓 → 機頭往右轉。',
      build: () => jackGroup(Math.PI - Q, Math.PI + Q, C.blue) },
    { name: '右區千斤頂', explode: [0, 0, 2.2], color: C.purple,
      desc: '提高右區油壓 → 機頭往左轉。實際操作以「小幅、提早修正」為原則，避免蛇行。',
      build: () => jackGroup(-Q, Q, C.purple) },
    { name: '電子標靶（雷射標靶）', explode: [0, 1.2, 0], color: C.cyan,
      desc: '固定在潛盾機內的標靶，接收全站儀的雷射光，量測入射位置與角度；搭配傾斜儀得到俯仰與滾轉。',
      build: () => grp(at(box(0.3, 0.5, 0.5, C.cyan), -3, 1.6, 1.2), at(box(0.05, 0.35, 0.35, C.dark), -3.16, 1.6, 1.2)) },
    { name: '自動追蹤全站儀', explode: [0, 2, 2], color: C.orange,
      desc: '安裝在已完成管片壁上的托架，自動照準標靶並把資料傳回操作室。推進一段距離後須「移站」並重新測定座標。',
      tip: '移站與托架穩定性要定期以人工導線測量複核，避免誤差累積。',
      build: () => grp(at(box(0.8, 0.1, 0.8, C.dark), -15, 1.2, 1.9), at(cylY(0.2, 0.6, C.orange), -15, 1.55, 1.9), at(sphere(0.18, C.dark), -15, 1.95, 1.9)) },
    { name: '雷射光束', explode: [0, 0, 0], color: C.red,
      desc: '全站儀到標靶之間必須通視；台車、管線若擋住光路，導向就會中斷。',
      build: () => rod(0.025, [-15, 1.95, 1.9], [-3.15, 1.6, 1.2], C.red, { opacity: .9 }) },
    { name: '後視稜鏡（基準點）', explode: [0, 2, 2], color: C.brass,
      desc: '位於全站儀後方的已知座標點，用來定向全站儀。',
      build: () => grp(at(box(0.5, 0.08, 0.5, C.dark), -22, 1.2, 1.9), at(sphere(0.15, C.brass), -22, 1.45, 1.9)) },
    { name: '管片隧道', shell: true, explode: [0, -4, 0], color: C.concrete,
      desc: '全站儀與基準點都架設在管片上，因此管片本身的變位也會影響量測。',
      build: () => grp(...Array.from({ length: 16 }, (_, i) => at(tubeX(2.85, 2.55, 1.18, C.concrete, { metal: 0, opacity: .5 }), -4.6 - i * 1.2, 0, 0))) },
    { name: '操作室（導向螢幕）', explode: [0, -2, -3], color: C.blue,
      desc: '操作手在螢幕上看到機頭／機尾偏差與趨勢，決定下一環的油壓分配、中折角度與排環（楔形環 K 片位置）。',
      build: () => at(box(2, 1.6, 1.4, C.blue), -8, -1.3, -1.2) },
  ],
};
