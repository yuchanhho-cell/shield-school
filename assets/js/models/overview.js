import { C, cylX, tubeX, box, rod, grp, at, miniShield } from './_geo.js';

const Y = -12;     // 隧道中心深度（示意）
const R = 3;

export default {
  title: '潛盾隧道施工系統總覽',
  intro: '地面設施、工作井、地下的潛盾機與後續台車，共同組成一套「地下工廠」。',
  view: [0.8, 0.75, 1.3], zoom: 0.95,
  parts: [
    {
      name: '地層（示意）', shell: true, explode: [0, 7, 0], color: C.soil,
      desc: '潛盾隧道多位於都市地下的軟弱地層或地下水位以下，地表上方可能有道路、建物與管線。',
      build: () => grp(
        at(box(60, 22, 20, C.soil, { opacity: 0.22, metal: 0, rough: 1 }), 18, -11, 0),
      ),
    },
    {
      name: '地面作業區', explode: [0, 10, 0], color: C.concrete,
      desc: '工作井周邊的施工場地：管片堆置場、出土坑、泥水處理或添加材設備、變電與控制室等。',
      tip: '場地動線要把吊裝區、車輛與人員通道分開。',
      build: () => grp(
        at(box(20, 0.3, 18, C.concrete, { metal: 0 }), -2, 0.15, 0),
        ...[0, 1, 2].map(i => at(tubeX(2.9, 2.6, 1.0, C.light, { a0: 0.3, a1: 2.8, metal: 0 }), -9 + i * 1.3, -1.2, 5)),
        at(box(4, 2, 4, C.clay, { metal: 0 }), -8, 1.1, -5),
        at(box(3, 3, 2.5, C.blue), -2.5, 1.65, -6.5),
      ),
    },
    {
      name: '門型吊車', explode: [0, 14, 0], color: C.yellow,
      desc: '跨越工作井的門型吊車，負責吊放管片、材料，以及吊出土斗或土車。',
      tip: '吊掛作業須由合格人員指揮，吊物下方嚴禁人員進入。',
      build: () => grp(
        ...[-6, 6].flatMap(z => [-5, 3].map(x => rod(0.25, [x, 0.3, z], [x, 9, z], C.yellow))),
        rod(0.35, [-5, 9, -6], [-5, 9, 6], C.yellow), rod(0.35, [3, 9, -6], [3, 9, 6], C.yellow),
        at(box(2, 1, 13, C.yellow), -1, 9.5, 0),
        rod(0.04, [-1, 9, 0], [-1, 3, 0], C.dark), at(box(1.4, 0.8, 1.4, C.dark), -1, 2.6, 0),
      ),
    },
    {
      name: '發進工作井', shell: true, explode: [0, 0, 0], color: C.light,
      desc: '潛盾機下放、組裝與開始推進的豎井，也是出土與材料進出隧道的通道。井壁多為連續壁或鋼板樁等擋土結構。',
      build: () => grp(
        at(box(10, 16, 0.6, C.light, { metal: 0 }), 0, -8, -5.3),
        at(box(10, 16, 0.6, C.light, { metal: 0 }), 0, -8, 5.3),
        at(box(0.6, 16, 11.2, C.light, { metal: 0 }), -5.3, -8, 0),
        at(box(10, 0.8, 11.2, C.concrete, { metal: 0 }), 0, -16, 0),
      ),
    },
    {
      name: '已完成的管片隧道', explode: [0, -6, 0], color: C.concrete,
      desc: '潛盾機每推進一環就組立一環管片，管片環一圈圈串接成隧道。',
      build: () => grp(...Array.from({ length: 16 }, (_, i) => at(tubeX(R, R - 0.3, 1.15, C.concrete, { metal: 0, rough: .9 }), 5.6 + i * 1.2, Y, 0))),
    },
    {
      name: '後續台車', explode: [0, -10, 0], color: C.blue,
      desc: '跟在潛盾機後方、在隧道內移動的台車群，搭載油壓設備、電氣盤、添加材或背填注漿設備、輸送帶等。',
      build: () => grp(...[8, 12.5, 17].map(x => grp(
        at(box(4, 2.4, 3.2, C.blue), x, Y - 0.2, 0),
        at(box(4.2, 0.2, 3.6, C.dark), x, Y - 1.5, 0),
      ))),
    },
    {
      name: '出土車與軌道', explode: [0, -13, 0], color: C.orange,
      desc: '以軌道土車（或連續輸送帶）把開挖土運到工作井，再吊到地面出土坑。泥水式則以排泥管送到地面處理。',
      build: () => grp(
        rod(0.06, [-4, Y - 2.4, -0.7], [24, Y - 2.4, -0.7], C.dark), rod(0.06, [-4, Y - 2.4, 0.7], [24, Y - 2.4, 0.7], C.dark),
        at(box(2.4, 1.3, 1.6, C.orange), 0, Y - 1.6, 0), at(box(2.4, 1.3, 1.6, C.orange), 2.8, Y - 1.6, 0),
      ),
    },
    {
      name: '潛盾機', explode: [6, -3, 0], color: C.yellow,
      desc: '位於隧道最前端的「移動式工廠」：一邊開挖、一邊支撐開挖面，並在盾殼保護下組立管片。',
      build: () => at(miniShield(R + 0.1, 8), 29.5, Y, 0),
    },
    {
      name: '通風管', explode: [0, -2, 6], color: C.white,
      desc: '由地面送風機把新鮮空氣送進隧道最前端，維持氧氣濃度並稀釋粉塵、廢氣與可能的有害氣體。',
      build: () => grp(rod(0.4, [-2, 1.5, -3], [-2, Y + 2, -3], C.white), rod(0.4, [-2, Y + 2, -3], [24, Y + 2, -2], C.white)),
    },
  ],
};
