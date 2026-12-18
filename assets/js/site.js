// 全站共用：頁首、頁尾、章節目錄、上下章、3D 圖與測驗掛載
export const SITE_NAME = '潛盾技術學校';   // ← 之後要換校名，改這一行即可

export const CHAPTERS = [
  { no: 1,  file: '01-intro.html',        title: '潛盾工法概論',           desc: '原理、發展、適用條件，與明挖、NATM 的比較。' },
  { no: 2,  file: '02-machine.html',      title: '潛盾機整體構造',         desc: '從刀盤到盾尾，認識每一個主要部件。' },
  { no: 3,  file: '03-types.html',        title: '土壓平衡式與泥水平衡式', desc: '開挖面如何保持穩定？兩大機型的差異與選用。' },
  { no: 4,  file: '04-cutterhead.html',   title: '刀盤與刀具',             desc: '滾刀、切刀、刮刀與磨耗管理。' },
  { no: 5,  file: '05-segments.html',     title: '管片與環片組立',         desc: '管片構造、組立順序、止水與螺栓。' },
  { no: 6,  file: '06-process.html',      title: '施工流程：發進到到達',   desc: '工作井、發進、初期推進、正式推進與到達。' },
  { no: 7,  file: '07-grouting.html',     title: '背填灌漿與盾尾密封',     desc: '尾隙、同步注漿、盾尾刷與油脂。' },
  { no: 8,  file: '08-guidance.html',     title: '測量導向與姿態控制',     desc: '導向系統、千斤頂分區與蛇行修正。' },
  { no: 9,  file: '09-safety.html',       title: '安全衛生',               desc: '進艙換刀、異常氣壓、坑內環境與吊裝。' },
  { no: 10, file: '10-troubleshoot.html', title: '常見異常與處置',         desc: '沉陷、噴發、噴湧、管片破損與偏移。' },
];

const inChapter = location.pathname.includes('/chapters/');
const root = inChapter ? '../' : './';
const chapterNo = Number(document.body.dataset.chapter || 0);

const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#0b6e99"/><circle cx="20" cy="20" r="12" fill="none" stroke="#fff" stroke-width="2.5"/>${[0,60,120,180,240,300].map(a=>`<line x1="20" y1="20" x2="${20+12*Math.cos(a*Math.PI/180)}" y2="${20+12*Math.sin(a*Math.PI/180)}" stroke="#fff" stroke-width="2.5"/>`).join('')}<circle cx="20" cy="20" r="3.5" fill="#e08a00"/></svg>`;

function header() {
  const h = document.createElement('header');
  h.className = 'site-header';
  h.innerHTML = `<div class="in">
    <a class="logo" href="${root}index.html">${LOGO}<span class="site-name">${SITE_NAME}</span></a>
    <button class="menu-btn" aria-label="選單">☰</button>
    <nav>
      <a href="${root}index.html" class="${chapterNo ? '' : 'on'}">首頁</a>
      <a href="${root}index.html#courses">課程章節</a>
      <a href="${root}chapters/${CHAPTERS[0].file}" class="${chapterNo ? 'on' : ''}">開始上課</a>
      <a href="${root}index.html#about">關於本站</a>
    </nav></div>`;
  h.querySelector('.menu-btn').onclick = () => h.querySelector('nav').classList.toggle('open');
  document.body.prepend(h);
}

function footer() {
  const f = document.createElement('footer');
  f.className = 'site-footer';
  f.innerHTML = `<div class="in">
    <p>© ${new Date().getFullYear()} ${SITE_NAME}｜新進工程與操作人員潛盾工法教材</p>
    <p>本站教材僅供教學參考。圖中 3D 模型為簡化示意，比例與細部不代表任何特定廠牌機型。實際作業請以原廠操作手冊、核定之施工計畫與主管機關最新法規為準。</p>
  </div>`;
  document.body.append(f);
}

function chapterChrome() {
  if (!chapterNo) return;
  const art = document.querySelector('article');
  // 右側章節內目錄
  const heads = [...art.querySelectorAll('h2')];
  heads.forEach((h, i) => { if (!h.id) h.id = 's' + (i + 1); });
  const toc = document.querySelector('.toc');
  if (toc) {
    toc.innerHTML = `<h3>第 ${chapterNo} 章 本章內容</h3><ol>${heads.map(h => `<li><a href="#${h.id}">${h.textContent}</a></li>`).join('')}</ol>
      <h3 style="margin-top:18px">所有章節</h3><ol>${CHAPTERS.map(c => `<li><a href="${c.file}" class="${c.no === chapterNo ? 'on' : ''}">${c.no}. ${c.title}</a></li>`).join('')}</ol>`;
    const links = [...toc.querySelectorAll('a[href^="#"]')];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-20% 0px -70% 0px' });
    heads.forEach(h => io.observe(h));
  }
  // 上一章 / 下一章
  const prev = CHAPTERS[chapterNo - 2], next = CHAPTERS[chapterNo];
  const p = document.createElement('nav');
  p.className = 'pager';
  p.innerHTML = (prev ? `<a class="prev" href="${prev.file}"><small>← 上一章</small>${prev.no}. ${prev.title}</a>` : '') +
                (next ? `<a class="next" href="${next.file}"><small>下一章 →</small>${next.no}. ${next.title}</a>` : `<a class="next" href="../index.html#courses"><small>完成全部課程 🎉</small>回到課程首頁</a>`);
  art.append(p);
  document.title = `第${chapterNo}章 ${CHAPTERS[chapterNo - 1].title}｜${SITE_NAME}`;
}

function homeCards() {
  const box = document.querySelector('#chapter-cards');
  if (!box) return;
  let scores = {};
  try { scores = JSON.parse(localStorage.getItem('shield-quiz') || '{}'); } catch { }
  box.innerHTML = CHAPTERS.map(c => {
    const s = scores[c.no];
    return `<a class="card" href="chapters/${c.file}"><span class="no">CHAPTER ${String(c.no).padStart(2, '0')}</span>
      <h3>${c.title}</h3><p>${c.desc}</p>${s ? `<span class="done">✔ 測驗最佳成績 ${s.best}/${s.total}</span>` : ''}</a>`;
  }).join('');
}

async function mountViewers() {
  const els = [...document.querySelectorAll('.x3d[data-model]')];
  if (!els.length) return;
  const { mount } = await import('./exploded3d.js');
  for (const el of els) {
    try {
      const mod = await import(`./models/${el.dataset.model}.js`);
      mount(el, mod.default);
    } catch (e) {
      console.error(e);
      el.innerHTML = `<div class="x3d-fallback">3D 圖載入失敗：${e.message}</div>`;
    }
  }
}

async function mountQuizzes() {
  const els = document.querySelectorAll('.quiz');
  if (!els.length) return;
  const { mountQuiz } = await import('./quiz.js');
  els.forEach(el => mountQuiz(el, chapterNo));
}

document.querySelectorAll('.site-name').forEach(n => n.textContent = SITE_NAME);
header();
footer();
chapterChrome();
homeCards();
mountQuizzes();
mountViewers();
