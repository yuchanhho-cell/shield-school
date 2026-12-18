import { C, cylX, tubeX, box, coneX, torusX, rod, grp, at, rot, ring } from './_geo.js';

const R = 3.1;            // 盾殼外半徑（示意：外徑約 6.2 m）

export default {
  title: '潛盾機整體構造（土壓平衡式示意）',
  intro: '前方是開挖面，後方是已組立的管片隧道。建議先按「剖面」看內部，再拉爆炸滑桿。',
  view: [0.9, 0.5, 1.4],
  parts: [
    {
      name: '刀盤 (Cutterhead)', explode: [6, 0, 0],
      desc: '位於最前端，旋轉切削開挖面土體。面板上裝有各種刀具，開口讓切下的土進入開挖艙。',
      tip: '監看扭矩、轉速與貫入度；扭矩異常升高常代表泥餅、礫石或刀具磨耗。',
      build: () => grp(
        at(tubeX(R + 0.02, R - 0.3, 0.55, C.dark, { metal: .6 }), 4.35, 0, 0),
        ring(6, (i, a) => at(rot(box(0.5, R * 2 - 0.4, 0.55, C.dark, { metal: .6 }), a, 0, 0), 4.35, 0, 0)),
        at(cylX(0.7, 0.6, C.steel), 4.35, 0, 0),
        at(coneX(0.45, 0.5, C.red), 4.85, 0, 0),
        ring(6, (i, a) => grp([1.1, 1.7, 2.3].map(r => at(rot(cylX(0.18, 0.1, C.light, { metal: .8 }), a, 0, 0), 4.7, r * Math.sin(a), r * Math.cos(a)))), Math.PI / 6),
      ),
    },
    {
      name: '開挖艙（土艙）', explode: [3.2, 0, 0], color: C.soil,
      desc: '刀盤與隔板之間的空間，充滿切削下來並經改良的土。以艙內土壓抵抗開挖面的土壓與水壓，維持開挖面穩定。',
      tip: '艙內設多個土壓計；須依施工計畫設定的上下限控制土壓。',
      build: () => at(cylX(R - 0.12, 0.95, C.soil, { opacity: 0.55, rough: 1, metal: 0 }), 3.6, 0, 0),
    },
    {
      name: '隔板 (Bulkhead)', explode: [1.8, 0, 0],
      desc: '分隔開挖艙與機內常壓空間的鋼板牆，承受艙內壓力，並設有土壓計、注加材管、人員艙門與螺旋輸送機開口。',
      build: () => grp(
        at(cylX(R - 0.1, 0.16, C.steel, { metal: .5 }), 3.05, 0, 0),
        ring(4, (i, a) => at(cylX(0.12, 0.25, C.cyan), 3.0, 1.9 * Math.sin(a), 1.9 * Math.cos(a)), Math.PI / 4),
      ),
    },
    {
      name: '主驅動（主軸承與馬達）', explode: [0.8, 0, 0],
      desc: '大型主軸承與環列的油壓或電動馬達，經減速機驅動刀盤旋轉。',
      tip: '主軸承密封與潤滑油需每日點檢；油溫、油中含水或金屬粉是重要警訊。',
      build: () => grp(
        at(cylX(1.5, 0.9, C.blue, { metal: .5 }), 2.45, 0, 0),
        ring(8, (i, a) => at(cylX(0.22, 0.9, C.dark), 1.7, 1.15 * Math.sin(a), 1.15 * Math.cos(a))),
      ),
    },
    {
      name: '前盾', shell: true, explode: [0.6, 5, 0],
      desc: '盾殼前段鋼殼，保護開挖面後方空間，承受周圍土壓與水壓，內部安裝主驅動與隔板。',
      build: () => at(tubeX(R, R - 0.12, 3.0, C.yellow, { metal: .5 }), 2.6, 0, 0),
    },
    {
      name: '人員艙 (Man Lock)', explode: [0, 2.2, 0],
      desc: '需進入加壓的開挖艙（例如換刀）時使用的加壓／減壓艙室，讓人員逐步適應壓力變化。',
      tip: '屬異常氣壓作業，須依法規程序加減壓並由合格人員操作。詳見第 9 章。',
      build: () => grp(at(cylX(0.55, 1.4, C.orange), 2.0, 2.2, 0.9), at(cylX(0.4, 0.06, C.dark), 2.72, 2.2, 0.9)),
    },
    {
      name: '中折千斤頂', explode: [0, 0, 0],
      desc: '連接前盾與中盾（或中盾與盾尾）的短千斤頂，可讓機身前段彎折，協助曲線推進與姿態修正。',
      build: () => ring(10, (i, a) => rod(0.1, [0.55, 2.85 * Math.sin(a), 2.85 * Math.cos(a)], [1.35, 2.85 * Math.sin(a), 2.85 * Math.cos(a)], C.purple)),
    },
    {
      name: '中盾', shell: true, explode: [0, 5, 0],
      desc: '盾殼中段，主要安裝推進千斤頂的支撐環；以中折機構與前盾相連。',
      build: () => at(tubeX(R, R - 0.12, 2.0, C.yellow, { metal: .5 }), 0.1, 0, 0),
    },
    {
      name: '推進千斤頂 (Thrust Jacks)', explode: [-0.6, 0, 0],
      desc: '沿圓周環列的油壓千斤頂，以撐靴頂在已組立的管片上，反推機器前進。分區控制油壓即可調整推進方向。',
      tip: '撐靴要確實貼合管片面；偏心頂推是管片破損的主因之一。',
      build: () => ring(16, (i, a) => grp(
        rod(0.13, [0.9, 2.7 * Math.sin(a), 2.7 * Math.cos(a)], [-1.4, 2.7 * Math.sin(a), 2.7 * Math.cos(a)], C.green),
        at(rot(box(0.12, 0.4, 0.5, C.dark), a, 0, 0), -1.5, 2.7 * Math.sin(a), 2.7 * Math.cos(a)),
      ), Math.PI / 16),
    },
    {
      name: '管片組立機 (Erector)', explode: [0, -1.2, -3.5],
      desc: '可旋轉、伸縮、前後滑動的機械手臂，夾持管片並放到正確位置，再由人員鎖上螺栓。',
      tip: '操作時任何人不得站在管片下方或旋轉半徑內。',
      build: () => grp(
        at(tubeX(2.35, 2.05, 0.35, C.red, { metal: .5 }), -2.2, 0, 0),
        at(box(0.4, 1.5, 0.5, C.red), -2.2, -1.4, 0),
        at(box(0.7, 0.2, 1.0, C.dark), -2.2, -2.2, 0),
      ),
    },
    {
      name: '盾尾', shell: true, explode: [-0.8, 5, 0],
      desc: '盾殼最後段，管片在其保護下組立。盾尾內面與管片外面之間保留間隙，由盾尾刷密封。',
      build: () => at(tubeX(R, R - 0.08, 3.6, C.yellow, { metal: .5 }), -3.2, 0, 0),
    },
    {
      name: '盾尾刷 (Tail Seal)', explode: [-2, 0, 0], color: C.rubber,
      desc: '盾尾內側多排鋼絲刷，刷間填充盾尾油脂，防止地下水、背填漿液與土砂從盾尾間隙流入隧道。',
      build: () => grp([-4.7, -4.35, -4.0].map(x => torusX(2.96, 0.08, C.rubber))
        .map((m, i) => at(m, [-4.7, -4.35, -4.0][i], 0, 0))),
    },
    {
      name: '管片環', explode: [-4, 0, 0], color: C.concrete,
      desc: '預鑄鋼筋混凝土管片組成的環狀襯砌，是隧道永久結構，也是推進千斤頂的反力來源。',
      build: () => grp([-2.9, -4.1, -5.3, -6.5].map(x => at(tubeX(2.9, 2.6, 1.18, C.concrete, { metal: 0, rough: .9 }), x, 0, 0))),
    },
    {
      name: '螺旋輸送機 (Screw Conveyor)', explode: [-0.5, -4.2, 0],
      desc: '從開挖艙底部斜向後方的螺旋排土機。控制轉速即控制排土量，是土壓平衡式維持艙壓的關鍵。',
      tip: '排土量（體積或重量）要與理論開挖量比對，過多代表超挖、可能導致沉陷。',
      build: () => grp(
        rod(0.42, [3.4, -2.3, 0], [-3.8, -0.2, 0], C.orange),
        at(box(0.8, 0.6, 0.8, C.dark), -3.9, -0.5, 0),
      ),
    },
  ],
};
