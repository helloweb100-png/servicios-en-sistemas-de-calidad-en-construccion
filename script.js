/* ==========================================================
   SSCal · script.js
   Vanilla JS + anime.js 3.2.2 (solo torre del hero). La página es
   completa sin la librería: la torre queda dibujada y estática.
   ========================================================== */
'use strict';
window.__sscal = true;

/* Único lugar donde vive el número de WhatsApp (10 dígitos, sin 52) */
const WHATSAPP_NUMERO = "5575008779";

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const html = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const waUrl = (msg) => `https://wa.me/52${WHATSAPP_NUMERO}?text=${encodeURIComponent(msg)}`;
let heroStarted = false;

/* ---------- WhatsApp ---------- */
(function whatsapp() {
  if (!WHATSAPP_NUMERO) {
    $$('[data-wa]').forEach(e => { e.hidden = true; });
    const f = $('#wa'); if (f) f.hidden = true;
    return;
  }
  $$('[data-wa-msg]').forEach(a => {
    a.href = waUrl(a.dataset.waMsg);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  const tip = $('#waTip');
  if (tip) {
    setTimeout(() => { tip.classList.add('show'); setTimeout(() => tip.classList.remove('show'), 6000); }, 6000);
  }
})();

/* ---------- Cargador ---------- */
function startHero() {
  if (heroStarted) return;
  heroStarted = true;
  $$('[data-hero]').forEach(e => e.classList.add('in'));
}
(function cargador() {
  const el = $('#cargador'), tt = $('#cargadorT');
  if (!el) { startHero(); return; }
  const END = reduce ? 600 : 1700;
  let finished = false;
  const finish = () => {
    if (finished) return; finished = true;
    if (tt) tt.textContent = 'NIVELADO · 100 %';
    el.classList.add('listo');
    setTimeout(() => {
      el.classList.add('salir');
      startHero();
      setTimeout(() => { el.style.visibility = 'hidden'; el.style.pointerEvents = 'none'; }, 650);
    }, 120);
  };
  const tick = () => {
    const t = performance.now();
    const pct = Math.min(100, Math.round(t / END * 100));
    if (tt && pct < 100) tt.textContent = `NIVELANDO… ${pct} %`;
    if (t < END) requestAnimationFrame(tick); else finish();
  };
  tick();
  setTimeout(finish, 2000);
})();

/* ---------- Titulares: máscara por palabra (h2 de solo texto) ---------- */
$$('h2.rv').forEach(h => {
  if (h.children.length) return;
  const words = h.textContent.trim().split(/\s+/);
  h.classList.replace('rv', 'mask');
  h.innerHTML = words.map((w, i) =>
    `<span class="mask__l" style="display:inline-block;vertical-align:top;padding-bottom:.1em;margin-bottom:-.1em"><span class="mask__in" style="--l:${(i * 0.5).toFixed(1)}">${w}</span></span>`
  ).join(' ');
});

/* ---------- Manifiesto: palabras que se encienden ---------- */
const manif = $('#manifiesto');
let manifWords = [];
(function () {
  const h = $('[data-words]');
  if (!h) return;
  const words = []; let prevSpace = true;
  h.childNodes.forEach(n => {
    const k = n.nodeType === 1;
    n.textContent.split(/(\s+)/).forEach(tok => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { prevSpace = true; return; }
      if (prevSpace || !words.length) words.push({ t: tok, k }); else words[words.length - 1].t += tok;
      prevSpace = false;
    });
  });
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  h.innerHTML = words.map(w => `<span class="w${w.k ? ' k' : ''}" aria-hidden="true">${w.t}</span>`).join('');
  manifWords = $$('.w', h);
  manif.classList.add('js-on');
})();

/* ---------- Reveal (IntersectionObserver + respaldo por geometría) ---------- */
const rvEls = $$('.rv, .mask');
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && (heroStarted || !e.target.hasAttribute('data-hero'))) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .15, rootMargin: '0px 0px -8% 0px' })
  : null;
if (io) rvEls.forEach(el => { if (!el.hasAttribute('data-hero')) io.observe(el); });
function revealGeo(all) {
  const vh = innerHeight;
  rvEls.forEach(el => {
    if (el.classList.contains('in')) return;
    if (el.hasAttribute('data-hero') && !heroStarted) return;
    if (all || el.getBoundingClientRect().top < vh * .95) el.classList.add('in');
  });
}
window.addEventListener('load', () => setTimeout(() => revealGeo(), 2000));
setTimeout(() => { startHero(); revealGeo(true); }, 6000);
if (reduce) { startHero(); revealGeo(true); }

/* ---------- Header / menú móvil ---------- */
const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
function toggleMenu(open) {
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu.classList.toggle('open', open);
  menu.setAttribute('aria-hidden', !open);
}
if (burger) {
  burger.addEventListener('click', () => toggleMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });
}

/* ---------- Torre isométrica del hero ---------- */
(function torre() {
  const host = $('#torre');
  if (!host) return;
  const iso = (x, y, z) => [260 + (x - y) * .866, 470 + (x + y) * .5 - z];
  const P = (x, y, z) => { const [a, b] = iso(x, y, z); return a.toFixed(1) + ',' + b.toFixed(1); };
  const cota = (a, b, t, ox, oy) => {
    const [x1, y1] = a, [x2, y2] = b;
    return `<g><path class="cota" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}M${x1.toFixed(1)} ${(y1 - 5).toFixed(1)}V${(y1 + 5).toFixed(1)}M${x2.toFixed(1)} ${(y2 - 5).toFixed(1)}V${(y2 + 5).toFixed(1)}"/><text class="cotat" x="${((x1 + x2) / 2 + ox).toFixed(1)}" y="${((y1 + y2) / 2 + oy).toFixed(1)}" text-anchor="middle">${t}</text></g>`;
  };
  let s = '<svg viewBox="0 0 520 640" aria-hidden="true" focusable="false">';
  s += `<polygon class="planta" pathLength="1" points="${P(-104, -104, 0)} ${P(104, -104, 0)} ${P(104, 104, 0)} ${P(-104, 104, 0)}"/>`;
  s += `<g class="cotas">${cota(iso(-90, 118, 0), iso(90, 118, 0), 'A', 0, 24)}${cota(iso(118, -40, 0), iso(118, 90, 0), 'B', 16, 22)}</g>`;
  [[-90, -90], [90, -90], [90, 90], [-90, 90]].forEach(c => {
    s += `<path class="col" pathLength="1" d="M${P(c[0], c[1], 0).replace(',', ' ')}L${P(c[0], c[1], 204).replace(',', ' ')}"/>`;
  });
  const H = 34;
  for (let n = 0; n < 8; n++) {
    const h = n < 6 ? 90 : 70, z0 = n * H, z1 = z0 + H;
    s += `<g class="nivel ok" data-n="${n}">`;
    s += `<polygon class="l" points="${P(-h, h, z0)} ${P(h, h, z0)} ${P(h, h, z1)} ${P(-h, h, z1)}"/>`;
    s += `<polygon class="r" points="${P(h, -h, z0)} ${P(h, h, z0)} ${P(h, h, z1)} ${P(h, -h, z1)}"/>`;
    s += `<polygon class="t" points="${P(-h, -h, z1)} ${P(h, -h, z1)} ${P(h, h, z1)} ${P(-h, h, z1)}"/>`;
    s += `<path class="v" d="M${P(-h, h, z0 + 17).replace(',', ' ')}L${P(h, h, z0 + 17).replace(',', ' ')}M${P(h, -h, z0 + 17).replace(',', ' ')}L${P(h, h, z0 + 17).replace(',', ' ')}"/>`;
    s += '</g>';
  }
  for (let n = 0; n < 8; n++) {
    const y = 470 - (n + .5) * H - 8;
    s += `<g class="pill" data-n="${n}"><rect x="2" y="${y.toFixed(1)}" width="98" height="16" rx="8"/><text x="51" y="${(y + 11).toFixed(1)}" text-anchor="middle">NIVEL ${n + 1} · CONFORME</text></g>`;
  }
  s += `<polygon class="scan" points="${P(-100, -100, 0)} ${P(100, -100, 0)} ${P(100, 100, 0)} ${P(-100, 100, 0)}"/>`;
  /* grúa */
  let zig = 'M444 470V70M458 470V70';
  for (let y = 470, k = 0; y > 70; y -= 28, k++) zig += `M${k % 2 ? 444 : 458} ${y}L${k % 2 ? 458 : 444} ${y - 28}`;
  s += `<g class="grua"><path class="mastil" d="${zig}"/><rect x="432" y="466" width="40" height="8" fill="#0B2A4A"/><path class="mastil" d="M444 70L451 40L458 70"/>`;
  s += `<g class="pluma"><path class="jib" d="M500 70H230"/><path class="mastil" d="M451 40L230 70M451 40L500 70"/><rect x="486" y="70" width="18" height="14" fill="#0B2A4A"/>`;
  s += `<g class="gancho-up"><g class="gancho-sw"><path class="mastil" d="M330 70V150"/><rect x="316" y="150" width="28" height="16" fill="#FFC21A" stroke="#0B2A4A" stroke-width="1.5"/></g></g></g></g></svg>`;
  host.innerHTML = s;

  const levels = $$('.nivel', host), pills = $$('.pill', host);
  if (!window.anime || reduce) return;           /* estático y completo */
  const A = window.anime;
  const draws = $$('.planta,.col', host);
  draws.forEach(e => e.classList.add('dd'));
  host.insertAdjacentHTML('afterbegin', '');
  const st = document.createElement('style');
  st.textContent = '.torre .dd{stroke-dasharray:1!important}';
  document.head.appendChild(st);
  levels.forEach(l => { l.style.opacity = 0; });
  pills.forEach(p => { p.style.opacity = 0; });
  const tl = A.timeline({
    loop: true, autoplay: true, easing: 'easeOutCubic',
    loopBegin() { levels.forEach(l => l.classList.remove('ok')); }
  });
  tl.add({ targets: draws, strokeDashoffset: [1, 0], opacity: [0, 1], duration: 800, easing: 'easeInOutSine' }, 0)
    .add({ targets: levels, translateY: [60, 0], opacity: [0, 1], duration: 520, delay: A.stagger(180) }, 800)
    .add({
      targets: $('.scan', host), translateY: [0, -290],
      opacity: [{ value: .9, duration: 200 }, { value: .9, duration: 2200 }, { value: 0, duration: 200 }],
      duration: 2600, easing: 'linear'
    }, 2600);
  levels.forEach((l, n) => {
    const at = 2600 + (n + 1) / 8 * 2300;
    tl.add({ targets: l, opacity: [1, 1], duration: 10, begin() { l.classList.add('ok'); } }, at)
      .add({ targets: pills[n], opacity: [0, 1], translateX: [-10, 0], duration: 300, easing: 'easeOutQuad' }, at);
  });
  tl.add({ targets: $('.gancho-up', host), translateY: [0, -46], duration: 2800, easing: 'easeInOutSine' }, 5200)
    .add({ targets: pills, opacity: [1, 0], duration: 300, easing: 'linear' }, 8000)
    .add({ targets: levels, translateY: [0, 40], opacity: [1, 0], duration: 500, delay: A.stagger(40, { direction: 'reverse' }) }, 8000)
    .add({ targets: draws, opacity: [1, 0], duration: 700, easing: 'linear' }, 8000)
    .add({ targets: $('.gancho-up', host), translateY: [-46, 0], duration: 800, easing: 'easeInOutSine' }, 8000);
})();

/* ---------- Malla estructural (canvas del hero) ---------- */
(function malla() {
  const cv = $('#malla'), hero = $('#inicio');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, nodes = [], vis = true, raf = 0;
  const m = { x: -999, y: -999 };
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = innerWidth < 720 ? 36 : 72;
    nodes = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, y9: i % 9 === 0
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      const dx = m.x - n.x, dy = m.y - n.y, d = Math.hypot(dx, dy);
      if (d < 160 && d > 1) { n.x += dx * .012; n.y += dy * .012; }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) {
          ctx.strokeStyle = `rgba(11,42,74,${(1 - d / 140) * .18})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const n of nodes) {
      ctx.strokeStyle = 'rgba(11,42,74,.25)';
      ctx.beginPath(); ctx.moveTo(n.x - 5, n.y); ctx.lineTo(n.x + 5, n.y); ctx.moveTo(n.x, n.y - 5); ctx.lineTo(n.x, n.y + 5); ctx.stroke();
      ctx.fillStyle = n.y9 ? '#FFC21A' : '#0B2A4A';
      ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
    }
  }
  function loop() { if (vis && !document.hidden) { draw(); raf = requestAnimationFrame(loop); } else raf = 0; }
  function run() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }
  size(); draw();
  window.addEventListener('resize', () => { size(); if (reduce) draw(); });
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; }, { passive: true });
  hero.addEventListener('pointerleave', () => { m.x = m.y = -999; });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  run();
})();

/* ---------- Inclinación de la torre con el puntero ---------- */
(function tiltHero() {
  const hero = $('#inicio'), t = $('#torre');
  if (!t || reduce || !matchMedia('(pointer:fine)').matches) return;
  hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    t.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
    t.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { t.style.setProperty('--ry', '0deg'); t.style.setProperty('--rx', '0deg'); });
})();

/* ---------- Dibujo / fade / pop ligados a --p ---------- */
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const rng = s => s.split('-').map(Number);
const drawItems = $$('[data-draw]').map(el => ({ el, r: rng(el.dataset.draw), host: el.closest('[data-pin],[data-scrub]') }));
const fadeItems = $$('[data-fade]').map(el => ({ el, r: rng(el.dataset.fade), host: el.closest('[data-pin],[data-scrub]') }));
const popItems = $$('[data-pop]').map(el => ({ el, r: rng(el.dataset.pop), host: el.closest('[data-pin],[data-scrub]') }));
drawItems.forEach(d => { d.el.style.strokeDasharray = '1'; });
function applyDraw() {
  drawItems.forEach(({ el, r, host }) => {
    const p = host && host._p != null ? host._p : 1;
    el.style.strokeDashoffset = (1 - clamp((p - r[0]) / (r[1] - r[0]))).toFixed(4);
  });
  fadeItems.forEach(({ el, r, host }) => {
    const p = host && host._p != null ? host._p : 1;
    el.style.opacity = clamp((p - r[0]) / (r[1] - r[0])).toFixed(3);
  });
  popItems.forEach(({ el, r, host }) => {
    const p = host && host._p != null ? host._p : 1;
    const t = clamp((p - r[0]) / (r[1] - r[0]));
    el.style.opacity = t.toFixed(3);
    el.style.transform = `scale(${Math.max(.001, easeOutBack(t)).toFixed(3)})`;
  });
}

/* ---------- Progreso por sección ---------- */
const scrubs = $$('[data-scrub]'), pins = $$('[data-pin]');
const setP = (el, p) => { el._p = p; el.style.setProperty('--p', p.toFixed(4)); };

/* Plano */
const plano = $('#plano'), lienzo = $('.plano__lienzo'), planoTxt = $('.plano__txt');
function updatePlano() {
  if (!plano) return;
  const p = plano._p;
  const t = reduce ? 1 : 1 - Math.pow(1 - clamp(p / .45), 3);
  lienzo.style.setProperty('--iy', (14 * (1 - t)).toFixed(2) + 'vh');
  lienzo.style.setProperty('--ix', (8 * (1 - t)).toFixed(2) + 'vw');
  lienzo.style.setProperty('--r', (36 * (1 - t)).toFixed(2) + 'px');
  planoTxt.classList.toggle('on', p > .55);
}

/* Manifiesto */
function updateManif() {
  if (!manifWords.length) return;
  const p = manif._p, n = manifWords.length;
  const t = reduce ? n : clamp((p - .1) / .72) * n;
  manifWords.forEach((w, i) => {
    const o = .18 + .82 * clamp(t - i);
    w.style.opacity = o.toFixed(2);
    if (w.classList.contains('k')) w.classList.toggle('lit', o > .97);
  });
}

/* Capas */
const capaCards = $$('.capa'), slabs = $$('.slab'), pill = $('#pill');
let capaAct = -1;
function updateCapas(vh) {
  if (!capaCards.length) return;
  const desk = innerWidth >= 1024, target = vh * (desk ? .5 : .7);
  let best = 0, bd = Infinity;
  capaCards.forEach((c, i) => {
    const r = c.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - target);
    if (d < bd) { bd = d; best = i; }
  });
  if (best === capaAct) return;
  capaAct = best;
  capaCards.forEach((c, i) => c.classList.toggle('on', i === best));
  slabs.forEach((s, i) => s.classList.toggle('on', i === best));
  if (pill) pill.textContent = capaCards[best].dataset.label;
}
(function tiltCapas() {
  const st = $('#stage'), sc = $('.capas__sc');
  if (!st || reduce || !matchMedia('(pointer:fine)').matches) return;
  st.addEventListener('pointermove', e => {
    const r = st.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    sc.style.setProperty('--tx3', (-y * 10).toFixed(2) + 'deg');
    sc.style.setProperty('--ty4', (x * 12).toFixed(2) + 'deg');
  }, { passive: true });
  st.addEventListener('pointerleave', () => { sc.style.setProperty('--tx3', '0deg'); sc.style.setProperty('--ty4', '0deg'); });
})();

/* Método */
const metodo = $('#metodo'), rail = $('#rail'), nodos = $$('.nodo');
function updateMetodo(vh) {
  if (!metodo) return;
  const pinned = innerWidth >= 900 && !reduce;
  if (pinned) {
    const p = metodo._p, max = Math.max(0, rail.scrollWidth - innerWidth);
    metodo.style.setProperty('--tx', (-p * max).toFixed(1) + 'px');
    nodos.forEach((n, i) => n.classList.toggle('done', p >= i * .22 + .04));
  } else {
    const r = $('.metodo__sticky', metodo).getBoundingClientRect();
    metodo.style.setProperty('--p', clamp((vh * .65 - r.top - 160) / (r.height - 160)).toFixed(4));
    metodo.style.setProperty('--tx', '0px');
  }
}

/* Curva S */
const curva = $('#curva');
const curvaPaths = [['prog', '#c-prog', '#d-prog'], ['fis', '#c-fis', '#d-fis'], ['fin', '#c-fin', '#d-fin']].map(([k, pa, dt]) => ({ k, path: $(pa), dot: $(dt), on: true, off: 0, ph: ({ prog: 0, fis: .33, fin: .66 })[k] }));
let curvaVis = false, curvaRaf = 0;
$$('.tg').forEach(b => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on);
  const c = curvaPaths.find(x => x.k === b.dataset.toggle);
  c.on = on; $('#l-' + c.k).classList.toggle('off', !on); c.dot.style.opacity = on ? 1 : 0;
}));
function curvaLoop(ts) {
  if (!curvaVis || document.hidden) { curvaRaf = 0; return; }
  curvaPaths.forEach(c => {
    if (!c.path) return;
    const len = c.path.getTotalLength(), drawn = clamp(((curva._p || 0) - .15) / .4);
    const t = ((ts / 14000) + c.ph) % 1 * drawn;
    const pt = c.path.getPointAtLength(len * t);
    c.dot.setAttribute('cx', pt.x.toFixed(1)); c.dot.setAttribute('cy', pt.y.toFixed(1));
    c.dot.style.opacity = c.on && drawn > .05 ? 1 : 0;
  });
  curvaRaf = requestAnimationFrame(curvaLoop);
}
function curvaVisible(v) {
  curvaVis = v;
  if (v && !curvaRaf && !reduce) curvaRaf = requestAnimationFrame(curvaLoop);
  if (reduce) curvaPaths.forEach(c => { if (c.path) { const pt = c.path.getPointAtLength(c.path.getTotalLength()); c.dot.setAttribute('cx', pt.x); c.dot.setAttribute('cy', pt.y); } });
}

/* Expediente */
const exp = $('#expediente');
(function expediente() {
  if (!exp) return;
  exp.classList.add('js-on');
  const CK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" pathLength="1"/><path d="M7 12.5l3.2 3.2L17 9" pathLength="1"/></svg>';
  $$('.chk li').forEach(li => li.insertAdjacentHTML('afterbegin', CK));
  const tabs = $$('[role=tab]', exp), panels = $$('.chk', exp), sello = $('.sello', exp), doc = $('#doc'), ring = $('#ring'), ringT = $('#ringT');
  let cur = 0, touched = false, timers = [], vis = false, rot = 0, started = false;
  const setRing = n => { ring.style.strokeDashoffset = (163.4 * (1 - n / 4)).toFixed(1); ringT.textContent = `${n} de 4 puntos`; };
  function setTab(i) {
    cur = i; timers.forEach(clearTimeout); timers = [];
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.hidden = k !== i; });
    const lis = $$('li', panels[i]);
    lis.forEach(l => l.classList.remove('on'));
    sello.classList.remove('on'); setRing(0);
    lis.forEach((l, k) => timers.push(setTimeout(() => { l.classList.add('on'); setRing(k + 1); }, 350 + k * 420)));
    timers.push(setTimeout(() => {
      sello.classList.add('on'); doc.classList.add('shake');
      setTimeout(() => doc.classList.remove('shake'), 350);
    }, 350 + 4 * 420 + 150));
  }
  panels.forEach((p, k) => { p.hidden = k !== 0; });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { touched = true; setTab(i); });
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = (cur + (e.key === 'ArrowRight' ? 1 : 2)) % 3; touched = true; setTab(n); tabs[n].focus();
      }
    });
  });
  window.__expVis = v => {
    vis = v;
    if (v && !started) { started = true; setTab(0); }
    if (v && !rot && !reduce) rot = setInterval(() => { if (vis && !touched && !document.hidden) setTab((cur + 1) % 3); }, 5000);
  };
  /* tilt 3D del documento */
  const wrap = $('#docWrap');
  if (matchMedia('(pointer:fine)').matches && !reduce) {
    wrap.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      doc.style.setProperty('--ry2', (x * 12).toFixed(2) + 'deg');
      doc.style.setProperty('--rx2', (-y * 12).toFixed(2) + 'deg');
    }, { passive: true });
    wrap.addEventListener('pointerleave', () => { doc.style.setProperty('--ry2', '0deg'); doc.style.setProperty('--rx2', '0deg'); });
  }
})();

/* Perfiles: spotlight */
$$('[data-spot]').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  c.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true }));

/* FAQ */
$$('.acc button').forEach(b => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') !== 'true';
  $$('.acc button').forEach(o => o.setAttribute('aria-expanded', 'false'));
  b.setAttribute('aria-expanded', open);
}));

/* Formulario y preselección de servicio */
function preseleccionarServicio(valor) {
  const s = $('#f-serv');
  if (s && Array.from(s.options).some(o => o.value === valor || o.text === valor)) s.value = valor;
}
$$('[data-servicio]').forEach(a => a.addEventListener('click', () => preseleccionarServicio(a.dataset.servicio)));
(function formulario() {
  const f = $('#form'); if (!f) return;
  const ok = $('#formOk');
  const mark = (inp, msg) => {
    const box = inp.closest('.f'); box.classList.toggle('bad', !!msg);
    const e = $('.err', box); if (e) e.textContent = msg || '';
  };
  f.addEventListener('submit', ev => {
    ev.preventDefault();
    if (!WHATSAPP_NUMERO) return;
    const n = $('#f-nombre'), t = $('#f-tipo');
    mark(n, n.value.trim() ? '' : 'Escribe tu nombre');
    mark(t, t.value ? '' : 'Elige qué vas a construir');
    if (!n.value.trim() || !t.value) { (n.value.trim() ? t : n).focus(); return; }
    const serv = $('#f-serv').value || 'por definir', zona = $('#f-zona').value.trim() || 'por definir', extra = $('#f-msg').value.trim();
    const msg = `Hola, soy ${n.value.trim()}. Quiero platicar sobre mi obra: ${t.value}. Servicio de interés: ${serv}. Zona: ${zona}. ${extra}`.trim();
    const a = document.createElement('a');
    a.href = waUrl(msg); a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    ok.hidden = false;
  });
})();

/* Regla de obra */
const reglaSecs = [['inicio', '01 INICIO'], ['manifiesto', '02 MANIFIESTO'], ['plano', '03 PLANO'], ['capas', '04 SERVICIOS'], ['metodo', '05 MÉTODO'], ['curva', '06 CONTROL'], ['expediente', '07 EXPEDIENTE'], ['perfiles', '08 PERFILES'], ['quien', '09 QUIÉN'], ['faq', '10 PREGUNTAS'], ['contacto', '11 CONTACTO']]
  .map(([id, l]) => ({ el: document.getElementById(id), l })).filter(x => x.el);
const reglaLab = $('#reglaLab');
let reglaAct = '';

/* Cinta: inclinación según velocidad */
const cintas = $('.cintas');
let lastY = scrollY, skT = 0;

/* ---------- Bucle de scroll ---------- */
let ticking = false;
function update() {
  ticking = false;
  const vh = innerHeight, sy = scrollY;
  const max = html.scrollHeight - vh;
  html.style.setProperty('--scroll', (max > 0 ? sy / max : 0).toFixed(4));
  hdr.classList.toggle('solid', sy > 40);
  html.style.setProperty('--rp', (max > 0 ? sy / max : 0).toFixed(4));

  scrubs.forEach(el => {
    const r = el.getBoundingClientRect();
    setP(el, reduce ? 1 : clamp((vh - r.top) / (vh + r.height)));
  });
  pins.forEach(el => {
    const r = el.getBoundingClientRect();
    setP(el, reduce ? 1 : clamp(-r.top / Math.max(1, r.height - vh)));
  });
  applyDraw();
  updatePlano(); updateManif(); updateCapas(vh); updateMetodo(vh);

  if (curva) { const r = curva.getBoundingClientRect(); curvaVisible(r.top < vh && r.bottom > 0); }
  if (exp && window.__expVis) { const r = exp.getBoundingClientRect(); window.__expVis(r.top < vh * .7 && r.bottom > vh * .2); }

  /* hero: parallax */
  const hero = $('#inicio'), tw = $('#torreWrap');
  if (tw && !reduce) {
    const hp = clamp(sy / hero.offsetHeight);
    tw.style.setProperty('--ty', (sy * .35).toFixed(1) + 'px');
    tw.style.setProperty('--sc', (1 - .08 * hp).toFixed(3));
  }

  /* regla */
  let act = reglaSecs[0];
  reglaSecs.forEach(s => { if (s.el.getBoundingClientRect().top <= vh * .5) act = s; });
  if (reglaLab && act.l !== reglaAct) { reglaAct = act.l; reglaLab.textContent = act.l; }

  /* cinta */
  if (cintas && !reduce) {
    skT = clamp((sy - lastY) * .06, -4, 4); lastY = sy;
    cintas.style.setProperty('--sk', skT.toFixed(2) + 'deg');
    clearTimeout(update._t);
    update._t = setTimeout(() => cintas.style.setProperty('--sk', '0deg'), 160);
  }
  revealGeo();
}
function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
addEventListener('scroll', req, { passive: true });
addEventListener('resize', req);
addEventListener('load', req);
update();

/* ---------- Cursor retícula ---------- */
(function cursor() {
  const c = $('.cursor');
  if (!c || reduce || !matchMedia('(pointer:fine)').matches || innerWidth < 1024) return;
  html.classList.add('has-cursor');
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
  function move() {
    cx += (x - cx) * .18; cy += (y - cy) * .18;
    c.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;
    raf = (Math.abs(x - cx) > .3 || Math.abs(y - cy) > .3) ? requestAnimationFrame(move) : 0;
  }
  document.addEventListener('pointerover', e => { c.classList.toggle('big', !!e.target.closest('a,button,[data-hover]')); });
})();
