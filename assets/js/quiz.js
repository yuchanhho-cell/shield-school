// 章節測驗：<div class="quiz"><script type="application/json">[{q, options:[...], answer: 索引, exp}]</script></div>
// 選項順序隨機打亂（避免答案總在同一個位置）
function shuffle(d) {
  const idx = d.options.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return { ...d, options: idx.map(i => d.options[i]), answer: idx.indexOf(d.answer) };
}

export function mountQuiz(el, chapterNo, raw) {
  raw = raw || JSON.parse(el.querySelector('script[type="application/json"]').textContent);
  const data = raw.map(shuffle);
  const name = 'q' + Math.random().toString(36).slice(2, 7);
  el.innerHTML = data.map((d, i) => `
    <div class="q" data-i="${i}">
      <div class="stem">${i + 1}. ${d.q}</div>
      ${d.options.map((o, j) => `<label><input type="radio" name="${name}-${i}" value="${j}">${String.fromCharCode(65 + j)}. ${o}</label>`).join('')}
      <div class="exp">${d.exp}</div>
    </div>`).join('') + `<div class="quiz-score"><span class="txt">共 ${data.length} 題，選完立即顯示對錯與解析。</span><button type="button" hidden>重新作答</button></div>`;

  const scoreTxt = el.querySelector('.quiz-score .txt');
  const resetBtn = el.querySelector('.quiz-score button');
  let answered = 0, correct = 0;

  el.querySelectorAll('.q').forEach(qEl => {
    const d = data[qEl.dataset.i];
    qEl.addEventListener('change', e => {
      if (qEl.classList.contains('answered')) return;
      const pick = Number(e.target.value);
      qEl.classList.add('answered');
      const labels = qEl.querySelectorAll('label');
      labels[d.answer].classList.add('right');
      if (pick !== d.answer) labels[pick].classList.add('wrong'); else correct++;
      qEl.querySelectorAll('input').forEach(x => x.disabled = true);
      answered++;
      scoreTxt.textContent = `已作答 ${answered}/${data.length}，答對 ${correct} 題`;
      if (answered === data.length) {
        const pct = Math.round(correct / data.length * 100);
        scoreTxt.textContent = `完成！得分 ${correct}/${data.length}（${pct} 分）` + (pct >= 80 ? ' 👍 本章通過' : ' — 建議回頭複習後再試一次');
        resetBtn.hidden = false;
        if (chapterNo) {
          try {
            const all = JSON.parse(localStorage.getItem('shield-quiz') || '{}');
            const best = Math.max(correct, all[chapterNo]?.best || 0);
            all[chapterNo] = { best, total: data.length };
            localStorage.setItem('shield-quiz', JSON.stringify(all));
          } catch { /* 無法儲存成績時略過 */ }
        }
      }
    });
  });
  resetBtn.onclick = () => mountQuiz(el, chapterNo, raw);
}
