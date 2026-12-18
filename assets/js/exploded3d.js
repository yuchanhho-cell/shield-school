// 3D 可旋轉爆炸圖元件
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';

const HL = new THREE.Color(0x1aa3ff);
const hex = c => '#' + c.toString(16).padStart(6, '0');

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

function fallback(el, model) {
  el.style.display = 'block';
  el.innerHTML = `<div class="x3d-fallback"><b>${model.title}</b>（此裝置不支援 3D 顯示，改以構造表呈現）
  <div class="table-wrap"><table><tr><th>部件</th><th>功能</th><th>重點</th></tr>
  ${model.parts.map(p => `<tr><td>${p.name}</td><td>${p.desc}</td><td>${p.tip || ''}</td></tr>`).join('')}</table></div></div>`;
}

export function mount(el, model) {
  if (!webglOK()) return fallback(el, model);

  const half = Math.ceil(model.parts.length / 2);
  // 按鈕上只顯示簡短名稱（去掉括號內的英文或補充），完整名稱在說明欄
  const short = n => n.replace(/\s*[（(][^）)]*[）)]\s*/g, '').trim() || n;
  const chipRow = (list, offset, pos) => `<div class="x3d-chips ${pos}">${list.map((p, k) =>
    `<button type="button" class="x3d-chip" data-i="${offset + k}" title="${p.name}"><span class="sw"></span>${offset + k + 1}. ${short(p.name)}</button>`).join('')}</div>`;
  el.innerHTML = `
    <div class="x3d-stage"><canvas></canvas>
      <div class="x3d-title">${model.title}</div>
      <div class="x3d-tag"></div>
      ${chipRow(model.parts.slice(0, half), 0, 'top')}
      ${chipRow(model.parts.slice(half), half, 'bottom')}
      <div class="x3d-hint">拖曳旋轉・滾輪/雙指縮放・右鍵平移・點下方按鈕或部件看說明</div></div>
    <div class="x3d-panel">
      <div class="x3d-ctrl">
        <label>爆炸程度 <input type="range" min="0" max="100" value="0"></label>
        <button data-act="toggle">💥 爆炸</button>
        ${model.parts.some(p => p.shell) ? '<button data-act="cut">剖面</button>' : ''}
        <button data-act="spin">自轉</button>
        <button data-act="reset">重設</button>
      </div>
      <div class="x3d-info"><h4>點選任一部件</h4><p>在 3D 圖上點部件，或點圖上方、下方的按鈕，即可看到名稱、功能與操作重點。</p>
        ${model.intro ? `<p class="tip">${model.intro}</p>` : ''}</div>
    </div>`;

  const stage = el.querySelector('.x3d-stage');
  const canvas = el.querySelector('canvas');
  const tag = el.querySelector('.x3d-tag');
  const slider = el.querySelector('input[type=range]');
  const info = el.querySelector('.x3d-info');
  const listItems = [...el.querySelectorAll('.x3d-chip')].sort((a, b) => a.dataset.i - b.dataset.i);

  const mobile = matchMedia('(max-width: 820px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(8, 14, 10); scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, 0.8); fill.position.set(-10, -4, -8); scene.add(fill);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 1000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;

  const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0); // 剖面：移除 z>0 的一半
  const root = new THREE.Group(); scene.add(root);
  const meshes = [];
  const parts = model.parts.map((p, i) => {
    const obj = p.build();
    const holder = new THREE.Group(); holder.add(obj); root.add(holder);
    const mats = new Set();
    obj.traverse(o => {
      if (o.isMesh) {
        o.userData.part = i; meshes.push(o);
        if (Array.isArray(o.material)) o.material.forEach(m => mats.add(m)); else mats.add(o.material);
      }
    });
    mats.forEach(m => { m.userData.base = { opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite }; if (p.shell) m.side = THREE.DoubleSide; });
    const first = [...mats][0];
    listItems[i].querySelector('.sw').style.background = hex(p.color ?? first.color.getHex());
    return { def: p, holder, mats: [...mats], dir: new THREE.Vector3(...(p.explode || [0, 0, 0])) };
  });

  // 鏡頭：以爆炸後外框決定距離，組合/爆炸都看得到
  const fitBox = new THREE.Box3();
  function setExplode(t) {
    parts.forEach(p => p.holder.position.copy(p.dir).multiplyScalar(t));
  }
  setExplode(1); fitBox.setFromObject(root); setExplode(0);
  const center = fitBox.getCenter(new THREE.Vector3());
  const size = fitBox.getSize(new THREE.Vector3()).length();
  const viewDir = new THREE.Vector3(...(model.view || [1, 0.55, 1.3])).normalize();
  let userMoved = false;
  controls.addEventListener('start', () => { userMoved = true; });
  function resetView() {
    userMoved = false;
    // 依畫面長寬比決定距離，讓爆炸後的模型也盡量完整入鏡
    const v = THREE.MathUtils.degToRad(camera.fov);
    const h = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
    const dist = (size / 2) / Math.tan(Math.min(v, h) / 2) * 0.85 * (model.zoom || 1) * (Number(el.dataset.zoom) || 1);
    controls.target.copy(center);
    camera.position.copy(center).addScaledVector(viewDir, dist);
    camera.near = size / 100; camera.far = size * 20; camera.updateProjectionMatrix();
    controls.update();
  }
  resetView();

  // 爆炸程度
  let t = 0, target = 0;
  const toggleBtn = el.querySelector('[data-act=toggle]');
  slider.oninput = () => { target = t = slider.value / 100; setExplode(ease(t)); syncBtn(); wake(); };
  toggleBtn.onclick = () => { target = target > 0.5 ? 0 : 1; syncBtn(); wake(); };
  const syncBtn = () => { toggleBtn.textContent = target > 0.5 ? '🔧 組合' : '💥 爆炸'; toggleBtn.classList.toggle('on', target > 0.5); };
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

  // 剖面
  let cut = false;
  const cutBtn = el.querySelector('[data-act=cut]');
  if (cutBtn) cutBtn.onclick = () => {
    cut = !cut; cutBtn.classList.toggle('on', cut);
    parts.forEach(p => { if (p.def.shell) p.mats.forEach(m => { m.clippingPlanes = cut ? [clip] : []; m.needsUpdate = true; }); });
    wake();
  };
  // 自轉
  const spinBtn = el.querySelector('[data-act=spin]');
  spinBtn.onclick = () => { controls.autoRotate = !controls.autoRotate; spinBtn.classList.toggle('on', controls.autoRotate); wake(); };
  el.querySelector('[data-act=reset]').onclick = () => { resetView(); select(-1); wake(); };

  // 選取 / 高亮
  let selected = -1;
  function select(i) {
    selected = i;
    parts.forEach((p, j) => p.mats.forEach(m => {
      const b = m.userData.base;
      if (i < 0) { m.emissive.setHex(0); m.opacity = b.opacity; m.transparent = b.transparent; m.depthWrite = b.depthWrite; }
      else if (j === i) { m.emissive.copy(HL).multiplyScalar(0.45); m.opacity = b.opacity; m.transparent = b.transparent; m.depthWrite = b.depthWrite; }
      else { m.emissive.setHex(0); m.transparent = true; m.opacity = Math.min(b.opacity, 0.18); m.depthWrite = false; }
      m.needsUpdate = true;
    }));
    listItems.forEach((li, j) => li.classList.toggle('on', j === i));
    if (i < 0) {
      info.innerHTML = `<h4>點選任一部件</h4><p>在 3D 圖上點部件，或點圖上方、下方的按鈕，即可看到名稱、功能與操作重點。</p>${model.intro ? `<p class="tip">${model.intro}</p>` : ''}`;
    } else {
      const d = parts[i].def;
      info.innerHTML = `<h4>${i + 1}. ${d.name}</h4><p>${d.desc}</p>${d.tip ? `<p class="tip">🔧 ${d.tip}</p>` : ''}`;
    }
    wake();
  }
  listItems.forEach((li, i) => li.onclick = () => select(selected === i ? -1 : i));

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function pick(ev) {
    const r = canvas.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    // 選取中時，半透明部件也可點；剖面時忽略被切掉的面
    const hits = ray.intersectObjects(meshes, false).filter(h => {
      if (!h.object.visible) return false;
      const p = parts[h.object.userData.part];
      if (cut && p.def.shell && h.point.z > 0) return false;
      return true;
    });
    return hits.length ? hits[0].object.userData.part : -1;
  }
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) {
      const i = pick(e); select(i === selected ? -1 : i);
    }
    down = null;
  });
  let hoverT = 0;
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || down) return;
    const now = performance.now(); if (now - hoverT < 50) return; hoverT = now;
    const i = pick(e);
    const r = canvas.getBoundingClientRect();
    if (i >= 0) { tag.style.display = 'block'; tag.textContent = parts[i].def.name; tag.style.left = (e.clientX - r.left) + 'px'; tag.style.top = (e.clientY - r.top) + 'px'; canvas.style.cursor = 'pointer'; }
    else { tag.style.display = 'none'; canvas.style.cursor = 'grab'; }
  });
  canvas.addEventListener('pointerleave', () => tag.style.display = 'none');

  // 尺寸
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (!userMoved) resetView();
    wake();
  }
  new ResizeObserver(resize).observe(stage);

  // 只在可見時渲染
  let visible = true, running = false, idle = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); }).observe(el);
  controls.addEventListener('change', wake);
  function wake() { idle = 0; if (!running && visible) { running = true; requestAnimationFrame(loop); } }
  function loop() {
    if (Math.abs(target - t) > 0.001) { t += Math.sign(target - t) * Math.min(Math.abs(target - t), 0.025); slider.value = Math.round(t * 100); setExplode(ease(t)); idle = 0; }
    controls.update();
    renderer.render(scene, camera);
    idle++;
    if (visible && (controls.autoRotate || idle < 30)) requestAnimationFrame(loop); else running = false;
  }
  resize(); wake();
}
