import { C, cylX, cylY, tubeX, box, coneX, rod, grp, at, rot, ring, polar } from './_geo.js';

const R = 3.1, X = 0;                 // 刀盤面在 x = 0，正面朝 +X
const SP = 6;                          // 輪輻數
const spokeA = i => (i / SP) * Math.PI * 2;  // 輪輻的極座標角

// 輪輻方向放置：沿 polar 角 a 的半徑 r
const onSpoke = (obj, a, r, x) => { const p = polar(a, r, x); obj.position.copy(p); return obj; };

export default {
  title: '刀盤與刀具（輪輻＋面板式示意）',
  intro: '面板開口讓切下的土進入開挖艙；開口率、刀具配置會依地層設計。',
  view: [1.4, 0.6, 1.0],
  parts: [
    {
      name: '刀盤本體（輪輻與面板）', explode: [0, 0, 0],
      desc: '由外環、輪輻與面板組成的鋼構，支撐所有刀具並傳遞扭矩。面板之間的開口讓土砂進入開挖艙，開口大小影響排土與開挖面支撐。',
      tip: '外環與面板會磨耗，常在表面堆焊耐磨層或加裝耐磨板。',
      build: () => grp(
        at(tubeX(R, R - 0.3, 0.6, C.dark, { metal: .6 }), X, 0, 0),
        ring(SP, (i, a) => {
          const g = grp(at(box(0.6, R - 0.7, 0.55, C.dark, { metal: .6 }), 0, (R - 0.7) / 2 + 0.6, 0));
          return rot(g, -a + Math.PI / 2, 0, 0);
        }),
        ring(SP, (i, a) => at(tubeX(R - 0.3, 0.8, 0.35, C.steel, { metal: .5, a0: a + 0.12, a1: a + 0.7 }), X - 0.05, 0, 0)),
        at(cylX(0.85, 0.6, C.dark, { metal: .6 }), X, 0, 0),
      ),
    },
    {
      name: '中心刀（魚尾刀）', explode: [3.4, 0, 0], color: C.red,
      desc: '位於刀盤中心、突出最多的刀具。中心處切削線速度最低，需專用的中心刀先行破土。',
      build: () => grp(at(coneX(0.55, 0.8, C.red), X + 0.7, 0, 0), at(box(0.15, 1.4, 0.2, C.red), X + 0.45, 0, 0)),
    },
    {
      name: '滾刀 (Disc Cutter)', explode: [2.5, 0, 0], color: C.light,
      desc: '可自由轉動的圓盤刀，在推力下壓碎岩石或礫石。適用於卵礫石層、軟岩或需要破碎障礙物時。',
      tip: '定期檢查刀圈磨耗量與是否偏磨（不轉而磨成平面）。',
      build: () => grp(...Array.from({ length: SP }, (_, i) => {
        const a = spokeA(i);
        return [1.2, 1.8, 2.4].map((r, k) => onSpoke(rot(grp(
          cylY(0.24, 0.1, C.light, { metal: .9, rough: .3 }), cylY(0.1, 0.22, C.dark)), -(a + 0.12 * (k % 2 ? 1 : -1)), 0, 0), a + 0.12 * (k % 2 ? 1 : -1), r, X + 0.45));
      }).flat()),
    },
    {
      name: '切刀 (Cutter Bit)', explode: [1.6, 0, 0], color: C.yellow,
      desc: '沿開口邊緣排列的齒狀刮削刀，前端鑲有超硬合金，用來切削軟弱土層（黏土、粉土、砂）。',
      build: () => grp(...Array.from({ length: SP }, (_, i) => {
        const a = spokeA(i);
        return [0.9, 1.3, 1.7, 2.1, 2.5].flatMap(r => [0.33, -0.33].map(s => {
          const p = polar(a, r, X + 0.38).add(polar(a + Math.PI / 2, s));
          const m = box(0.22, 0.16, 0.16, C.yellow, { metal: .7 }); m.position.copy(p); m.rotation.x = -a; return m;
        }));
      }).flat()),
    },
    {
      name: '外周刀（保徑刀）', explode: [0.7, 0, 0], color: C.orange,
      desc: '裝在刀盤外緣的刀具，確保開挖直徑足夠，並保護刀盤外環不被磨耗。外周刀一旦磨耗，開挖直徑變小，盾殼會被土層夾住。',
      tip: '外周刀磨耗量是決定換刀時機的關鍵指標之一。',
      build: () => ring(18, (i, a) => {
        const m = box(0.3, 0.22, 0.22, C.orange, { metal: .7 }); m.position.copy(polar(a, R - 0.05, X + 0.32)); m.rotation.x = -a; return m;
      }),
    },
    {
      name: '仿形刀（超挖刀）', explode: [0, 1.6, 0], color: C.purple,
      desc: '可由油壓伸出刀盤外緣的刀具，在曲線段或需要修正方向時，局部擴挖單側，讓機身更容易轉向。',
      tip: '超挖會增加尾隙與地盤損失，使用範圍與時間應記錄並加強背填。',
      build: () => grp(
        rod(0.14, [X + 0.1, R - 0.6, 0], [X + 0.3, R + 0.2, 0], C.purple),
        at(box(0.3, 0.6, 0.3, C.dark), X - 0.2, R - 0.8, 0),
      ),
    },
    {
      name: '注加材噴口', explode: [1.0, 0, 0], color: C.cyan,
      desc: '在刀盤面噴出泡沫、聚合物或膨潤土等添加材，改善土的流動性與止水性，降低扭矩、減少刀具磨耗與泥餅。',
      tip: '噴口阻塞會造成泥餅；注入率與壓力要與推進速度同步監看。',
      build: () => ring(SP, (i, a) => {
        const m = cylX(0.1, 0.25, C.cyan); m.position.copy(polar(a + Math.PI / SP, 1.5, X + 0.15)); return m;
      }),
    },
    {
      name: '攪拌棒', explode: [-1.6, 0, 0], color: C.green,
      desc: '裝在刀盤背面，隨刀盤旋轉攪拌艙內土砂，使其均勻、避免堆積與固結。',
      build: () => ring(4, (i, a) => rod(0.15, polar(a, 1.9, X - 0.3).toArray(), polar(a, 1.9, X - 1.2).toArray(), C.green), Math.PI / 4),
    },
    {
      name: '中心旋轉接頭與連接法蘭', explode: [-3.2, 0, 0], color: C.blue,
      desc: '連接刀盤與主軸承的法蘭，中心旋轉接頭讓添加材、油壓管路能通到轉動中的刀盤。',
      build: () => grp(at(cylX(1.6, 0.4, C.blue, { metal: .5 }), X - 0.6, 0, 0), at(cylX(0.5, 1.2, C.steel), X - 1.3, 0, 0)),
    },
  ],
};
