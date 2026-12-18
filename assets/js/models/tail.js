import { C, tubeX, torusX, rod, grp, at, ring, polar } from './_geo.js';

// 示意尺寸（尾隙刻意放大，方便觀看）
const RS = 3.1, RSI = 2.98;   // 盾尾殼外/內半徑
const RO = 2.85, RI = 2.55;   // 管片外/內半徑
const TAIL_END = -3;          // 盾尾末端 x

export default {
  title: '盾尾密封與背填灌漿（剖面示意，間隙已放大）',
  intro: '盾殼往前推，管片留在原地，盾尾末端與地盤之間就出現「尾隙」，要立即以漿液填滿。',
  view: [0.3, 0.45, 1.4],
  parts: [
    { name: '周圍地盤', shell: true, explode: [0, 5, 0], color: C.soil,
      desc: '開挖直徑略大於盾殼外徑。盾尾通過後，地盤與管片間的空隙若不立即填充，地盤就會往內擠，造成地表沉陷。',
      build: () => at(tubeX(4.6, RS + 0.02, 10, C.soil, { opacity: .25, metal: 0 }), -2, 0, 0) },
    { name: '盾尾殼', shell: true, explode: [3, 3, 0], color: C.yellow,
      desc: '潛盾機的最後段鋼殼，管片在它的保護下組立。',
      build: () => at(tubeX(RS, RSI, 4.6, C.yellow, { metal: .5 }), TAIL_END + 2.3, 0, 0) },
    { name: '同步注漿管', explode: [3, 0, 0], color: C.orange,
      desc: '沿盾殼內嵌的注漿管，出口在盾尾末端，推進的同時把漿液注入尾隙（同步注漿）。',
      tip: '每環注漿量與注漿壓力須記錄；注漿管阻塞要立即處理，否則尾隙會填不滿。',
      build: () => ring(4, (i, a) => rod(0.07, polar(a, RS - 0.06, TAIL_END - 0.05).toArray(), polar(a, RS - 0.06, TAIL_END + 4.5).toArray(), C.orange), Math.PI / 4) },
    { name: '盾尾刷（3 排鋼絲刷）', explode: [0, 0, 0], color: C.rubber,
      desc: '焊在盾尾內面的鋼絲刷，刷毛壓在管片外表面上，隨盾尾移動而滑過管片，阻擋水、土砂與漿液。常見為 3 排。',
      tip: '盾尾刷一旦損壞，在地層中很難更換；保持油脂飽滿是保護刷子的關鍵。',
      build: () => grp(...[0.3, 0.75, 1.2].map(dx => at(tubeX(RSI, RO, 0.16, C.rubber, { rough: 1 }), TAIL_END + dx, 0, 0))) },
    { name: '盾尾油脂', explode: [0, -3, 0], color: C.yellow,
      desc: '填在盾尾刷之間的高黏度油脂，與刷子共同形成密封，並潤滑、保護刷毛。由專用泵浦自動或手動補充。',
      tip: '油脂注入量、壓力異常下降或驟增，都可能是密封失效的警訊。',
      build: () => grp(...[0.525, 0.975].map(dx => at(tubeX(RSI - 0.01, RO + 0.01, 0.28, C.yellow, { metal: .2, rough: .3 }), TAIL_END + dx, 0, 0))) },
    { name: '管片', explode: [-3, 0, 0], color: C.concrete,
      desc: '已組立的管片環。脫出盾尾後，外側就是尾隙。',
      build: () => grp(...[-6.6, -5.4, -4.2, -3.0, -1.8, -0.6, 0.6].map(x => at(tubeX(RO, RI, 1.18, C.concrete, { metal: 0, rough: .9 }), x, 0, 0))) },
    { name: '背填漿液（填滿尾隙）', explode: [-3, -3.5, 0], color: C.grout,
      desc: '注入尾隙的漿液，凝固後讓管片與地盤緊密結合，防止沉陷、固定管片位置並提供額外止水。常用水泥系或「A 液＋B 液」雙液型。',
      tip: '雙液型漿液於注入點混合後在短時間內膠凝，可減少漿液流失與管片浮動。',
      build: () => at(tubeX(RS + 0.02, RO + 0.005, 4, C.grout, { opacity: .85, metal: 0 }), TAIL_END - 2, 0, 0) },
    { name: '尾隙（尚未填充的空隙）', explode: [0, 0, 0], color: C.red,
      desc: '紅色區域代表若注漿跟不上推進，會暫時留下的空隙——這正是地表沉陷的主要來源之一。',
      build: () => at(tubeX(RS + 0.02, RO + 0.005, 0.15, C.red, { opacity: .7 }), TAIL_END - 0.08, 0, 0) },
  ],
};
