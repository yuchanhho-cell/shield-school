import { C, cylX, tubeX, box, coneX, rod, grp, at, rot, ring } from './_geo.js';

const R = 3.0, ZE = 4.5, ZS = -4.5;   // 左：土壓式；右：泥水式（以 z 分開）

const shell = z => at(tubeX(R, R - 0.1, 5, C.yellow, { metal: .5 }), 0, 0, z);
const head = z => grp(
  at(tubeX(R, R - 0.25, 0.45, C.dark, { metal: .6 }), 2.7, 0, z),
  ring(3, (i, a) => at(rot(box(0.4, 2 * R - 0.4, 0.45, C.dark), a, 0, 0), 2.7, 0, z)),
  at(coneX(0.4, 0.5, C.red), 3.1, 0, z),
);

export default {
  title: '土壓平衡式（左） vs 泥水平衡式（右）',
  intro: '兩者都要讓開挖艙內的壓力抵住開挖面的土壓與水壓，差別在「用什麼」來加壓與排土。',
  view: [1.6, 0.6, 0.2], zoom: 1.0,
  parts: [
    { name: '[共通] 盾殼', shell: true, explode: [0, 4, 0], color: C.yellow,
      desc: '兩種機型都有鋼製盾殼，保護內部作業空間。',
      build: () => grp(shell(ZE), shell(ZS)) },
    { name: '[共通] 刀盤', explode: [3, 0, 0], color: C.dark,
      desc: '旋轉切削開挖面。泥水式刀盤後方的艙室充滿泥水；土壓式則充滿改良後的土。',
      build: () => grp(head(ZE), head(ZS)) },
    { name: '[共通] 隔板', explode: [1.2, 0, 0], color: C.steel,
      desc: '分隔加壓艙室與機內常壓空間。',
      build: () => grp(at(cylX(R - 0.1, 0.15, C.steel), 1.4, 0, ZE), at(cylX(R - 0.1, 0.15, C.steel), 1.4, 0, ZS)) },

    { name: '[土壓式] 土艙內改良土', explode: [2, 0, 0], color: C.soil,
      desc: '切下的土加入泡沫、聚合物等添加材，變成像牙膏般具流動性、不透水的「塑流狀」土，以它的壓力支撐開挖面。',
      tip: '土的狀態是成敗關鍵：太乾扭矩高、易泥餅；太稀易噴湧。',
      build: () => at(cylX(R - 0.15, 1.1, C.soil, { opacity: .6, metal: 0 }), 2.0, 0, ZE) },
    { name: '[土壓式] 螺旋輸送機', explode: [0, -3.5, 2], color: C.orange,
      desc: '由轉速控制排土量。推進量與排土量的平衡決定土艙壓力。',
      build: () => rod(0.4, [2.0, -2.2, ZE], [-4.5, 0, ZE], C.orange) },
    { name: '[土壓式] 皮帶輸送機／土車', explode: [-3, -2, 2], color: C.dark,
      desc: '螺旋輸送機排出的土，經皮帶輸送機落入土車或連續輸送帶運出隧道。',
      build: () => grp(at(box(4, 0.2, 1, C.dark), -6.5, 0, ZE), at(box(2.2, 1.2, 1.6, C.orange), -9.5, -0.6, ZE)) },

    { name: '[泥水式] 泥水艙（含泥水）', explode: [2, 0, 0], color: C.slurry,
      desc: '艙內充滿加壓的膨潤土泥水。泥水在開挖面形成「泥膜」並滲入地層，以泥水壓力支撐開挖面。',
      tip: '泥水比重、黏度要依地層調整；泥膜形成不良時易漏泥、開挖面失穩。',
      build: () => at(cylX(R - 0.15, 1.1, C.slurry, { opacity: .5, metal: 0 }), 2.0, 0, ZS) },
    { name: '[泥水式] 沉浸牆與氣墊艙', explode: [0.6, 0, -2.5], color: C.water,
      desc: '部分泥水式在隔板前方多一道沉浸牆，後方上部保留壓縮空氣（氣墊）。以氣壓精準控制泥水壓力，緩衝壓力波動。',
      build: () => grp(
        at(cylX(R - 0.2, 0.1, C.steel, { opacity: .8 }), 0.9, -0.4, ZS),
        at(tubeX(R - 0.2, 0.05, 0.7, C.water, { a0: 0.6, a1: Math.PI - 0.6, opacity: .45 }), 0.45, 0, ZS),
      ) },
    { name: '[泥水式] 送泥管', explode: [0, 2.5, -2], color: C.blue,
      desc: '由地面泥水處理設備，將調整好的泥水以泵浦打入泥水艙。',
      build: () => rod(0.22, [1.6, 1.2, ZS - 1], [-9, 1.2, ZS - 1], C.blue) },
    { name: '[泥水式] 排泥管', explode: [0, -2.5, -2], color: C.clay,
      desc: '把混有開挖土砂的泥水抽出，送到地面處理。排泥流量與送泥流量的差，可用來估算開挖土量。',
      build: () => rod(0.22, [1.6, -1.6, ZS + 0.8], [-9, -1.6, ZS + 0.8], C.clay) },
    { name: '[泥水式] 碎石機', explode: [1, -2.5, 0], color: C.red,
      desc: '在排泥口前破碎大顆礫石或障礙物，避免排泥管阻塞。',
      build: () => at(box(0.8, 0.6, 1.2, C.red), 1.8, -2.3, ZS) },
    { name: '[泥水式] 地面泥水處理設備', explode: [-3, 3, -2], color: C.green,
      desc: '以振動篩、旋流器（除砂器）、壓濾機等把土砂與泥水分離，泥水調整後回送使用。需要較大的地面場地。',
      build: () => grp(at(box(3, 2.5, 3, C.green), -11, 1.5, ZS), at(cylX(0.8, 2.5, C.green, { r2: 0.3 }), -11, 4, ZS)) },
  ],
};
