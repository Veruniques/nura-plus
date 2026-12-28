{
  /* Before launch, set the address that stores sign-ups (it gets a POST with {email}) and the preview note goes away. */
  const SIGNUP_URL = '';
  /* E-shop address: every buying button then leads there and the sign-up form goes away. Map address: shows the map link. */
  const ESHOP_URL = '', MAP_URL = '';

  /* colours per can; the words are in lang.js */
  const F = [
    { file: 'zluta', kind: 'Fiber Soda', tint: '#fff6dc', soft: '#ffe7a0', dusk: '#f8d778', deep: '#e9692a', ink: '#4f2b28' },
    { file: 'modra', kind: 'Protein Water', tint: '#e6f3f7', soft: '#c6e5ec', dusk: '#a4d0dc', deep: '#2c4fc0', ink: '#242c45' },
    { file: 'ruzova', kind: 'Functional Water', tint: '#feedea', soft: '#fcc3bc', dusk: '#f5a49c', deep: '#e2333f', ink: '#4a1c26' }
  ];
  let lang = 'cs', T = LANG.cs, sent = false, step = 0; try { const l = localStorage.getItem('nura-lang'); if (LANG[l]) lang = l; } catch (e) {}
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement;
  const mod = i => ((i % 3) + 3) % 3, mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };

  /* ---------- state ---------- */
  let target = 1, slot = 1, cur = 1, flip = null, open = false, det = 0, hover = false, drag = 0, spin = 0, spinV = 0, half = 0, turn = 0, W, H, S, K = {}, sm = scrollY, px = 0, py = 0, mx = 0, my = 0, intro = calm ? 1 : 0;

  /* ---------- rolling type ---------- */
  const wrap = (str, col) => { const b = document.createElement('b'); b.setAttribute('aria-hidden', 'true'); b.style.color = col; for (const ch of str) { const s = document.createElement('s'); s.textContent = ch === ' ' ? '\u00a0' : ch; b.append(s); } return b; };
  const rolls = $$('[data-roll]').map(el => ({ el, txt: el.textContent }));
  function roll(first) {
    let n = 0, group = null;
    for (const { el, txt } of rolls) {
      const g = el.closest('.split'); if (g !== group) { group = g; n = 0; }
      const old = $('b:not(.old)', el), now = wrap(txt, F[cur].deep);
      $$('.old', el).forEach(o => o.remove()); if (old) old.className = 'old'; else el.textContent = '';
      el.append(now); if (calm) { old && old.remove(); continue; }
      [...now.children].forEach((s, i) => {
        const o = { duration: 780, delay: (first ? 250 : 60) + (n + (i * 7 % 4) * .6) * 26, easing: 'cubic-bezier(.76,0,.2,1)', fill: 'backwards' };
        s.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], o);
        n++;
      });
      if (old) { const L = old.children.length; [...old.children].forEach((s, i) => { const a = s.animate([{ transform: 'none' }, { transform: 'translateY(-105%)' }], { duration: 780, delay: 60 + (n - txt.length + (i * 7 % 4) * .6 + i) * 26, easing: 'cubic-bezier(.76,0,.2,1)', fill: 'both' }); if (i === L - 1) setTimeout(() => old.remove(), 1500); }); }
    }
  }
  function swapText(q, v) {
    $$(q).forEach(e => { if (e.textContent === v) return; if (calm) { e.textContent = v; return; }
      e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 180 }).onfinish = () => { e.textContent = v; e.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); }; });
  }

  let ground = '', fx = null, since = 9;
  function paint() {
    const f = F[cur], y = scrollY, g = y > K.close - S * .55 && y < K.pick - S * .55 ? '#f5f4f4' : f.tint;
    const grey = g === '#f5f4f4', key = g + open; if (key === ground) return; ground = key;
    document.body.style.backgroundColor = open ? f.soft : g; fx && fx.ground(open ? f.soft : grey ? '#f1f0f1' : f.tint, open ? f.dusk : grey ? '#dddcdf' : f.soft, f.deep);
  }
  function show(first) {
    const f = F[cur]; for (const k of ['soft', 'deep', 'ink']) root.style.setProperty('--' + k, f[k]);
    swapText('[data-name]', f.name); swapText('[data-kind]', f.kind); swapText('[data-line]', f.line); swapText('[data-desc]', f.desc); swapText('[data-pick]', f.pick); swapText('[data-what]', f.name + ', ' + f.fact.replace(' · ', ', ')); swapText('[data-fact]', f.fact); swapText('[data-wow]', f.wow); $('[data-take]').textContent = f.take;
    $$('[data-go]').forEach((b, i) => b.setAttribute('aria-pressed', i === cur)); $$('.hit img,.grab img').forEach(i => i.src = f.file + '-predek.webp'); roll(first); if (H) paint();
  }

  /* next can: a slide in the picker, a somersault everywhere else (the label swaps while we look at the lid) */
  const inPick = () => !open && K.k > .5;
  function go(d) {
    if (!d) return; if (flip) { slot = target; flip = null; }
    target += d; cur = mod(target); hover = false; half = 0; spin = spinV = 0; tip.classList.remove('on');
    if (calm) slot = target; else if (!inPick()) { flip = { t: 0, d: Math.sign(d) }; since = 0; }
    show(); kick();
  }
  const goTo = i => { let d = i - cur; if (d > 1) d -= 3; if (d < -1) d += 3; go(d); };

  /* ---------- detail ---------- */
  const box = $('#detail'), page = $('#page'), cv = $('#scena'), tip = $('#tip'); let back, timer;
  function openDetail(mode) {
    if (open) return; box.dataset.mode = mode === 'quiz' ? 'quiz' : 'can'; box.setAttribute('aria-labelledby', mode === 'quiz' ? 'q-title' : 'd-name'); open = true; back = document.activeElement; hover = false; half = 0; spin = spinV = 0; tip.classList.remove('on'); clearTimeout(timer);
    const bar = innerWidth - root.clientWidth; root.style.overflow = 'hidden'; root.classList.add('od'); paint(); if (bar) document.body.style.paddingRight = bar + 'px';
    box.hidden = false; box.offsetWidth; box.classList.add('on'); cv.classList.add('top'); page.inert = true; $('#shut').focus({ preventScroll: true }); kick();
  }
  function shut() {
    if (!open) return; open = false; half = 0; spin = spinV = 0; box.classList.remove('on'); page.inert = false; root.classList.remove('od'); paint(); root.style.overflow = document.body.style.paddingRight = '';
    back && back.focus({ preventScroll: true }); timer = setTimeout(() => { box.hidden = true; cv.classList.remove('top'); }, calm ? 0 : 520); kick();
  }
  $$('[data-quiz]').forEach(b => b.onclick = () => { ans = []; ask(); openDetail('quiz'); $('#q-title').focus({ preventScroll: true }); });
  $('#shut').onclick = shut; $('#turn').onclick = () => { half += 1; kick(); }; $('[data-detail]').onclick = () => openDetail();
  $$('[data-step]').forEach(b => b.onclick = () => go(+b.dataset.step)); $$('[data-go]').forEach(b => b.onclick = () => goTo(+b.dataset.go));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') shut();
    if (e.target.matches('input') || open && box.dataset.mode === 'quiz') return;
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (open || scrollY < S * .5 || inPick() && scrollY < K.pick + S * .5)) { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); }
  });

  /* ---------- quiz: which one is for me? (questions and points are in quiz.js) ---------- */
  let ans = []; const quiz = $('#quiz');
  const score = () => ans.reduce((s, a, q) => s.map((v, i) => v + QUIZ_POINTS[q][a][i]), [0, 0, 0]);
  const leader = () => { const s = score(), top = Math.max(...s), last = ans[QUIZ_POINTS.length - 1]; return !top ? -1 : last !== undefined && s[last] === top ? last : s.indexOf(top); };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  function ask() {
    const Q = T.quiz, n = ans.length, all = QUIZ_POINTS.length, title = el('h2', '', n < all ? Q.q[n][0] : Q.take[leader()]); title.id = 'q-title'; title.tabIndex = -1;
    const link = (txt, fn) => { const b = el('button', 'lost', txt); b.onclick = fn; return b; }, turnTo = () => { const l = leader(); if (l >= 0 && l !== cur) goTo(l); ask(); $('#q-title').focus({ preventScroll: true }); };
    if (n < all) {
      const bar = el('div', 'steps'); bar.append(el('i')); bar.firstChild.style.width = (n + 1) / all * 100 + '%';
      const list = el('div', 'opts'); Q.q[n].slice(1).forEach(([txt], i) => { const b = el('button', '', txt); b.onclick = () => { ans.push(i); turnTo(); }; list.append(b); });
      quiz.replaceChildren(el('p', '', `${n + 1} ${Q.of} ${all}`), bar, title, list); if (n) quiz.append(link(Q.back, () => { ans.pop(); turnTo(); }));
    } else {
      const w = leader(), s = score(), why = ans.map((a, q) => [QUIZ_POINTS[q][a][w], Q.q[q][a + 1][1], q]).filter(r => r[0]).sort((a, b) => b[0] - a[0] || a[2] - b[2]).slice(0, 2).sort((a, b) => a[2] - b[2]);
      const max = Math.max(...s), bars = el('div', 'bars'); bars.append(el('p', '', Q.points));
      F.map((f, i) => i).sort((a, b) => (b === w) - (a === w) || s[b] - s[a]).forEach(i => { const r = el('div', i === w ? 'win' : ''), t = el('span'), k = el('i'); k.style.width = s[i] / max * 100 + '%'; t.append(k); r.append(el('b', '', F[i].kind), t, el('em', '', s[i])); bars.append(r); });
      const ctl = el('div', 'ctl'), take = el('button', 'btn', F[w].take), inside = el('button', 'btn white', T.inside);
      take.onclick = () => { shut(); if (ESHOP_URL) return location.assign(ESHOP_URL); $('#eshop').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }; inside.onclick = () => { box.dataset.mode = 'can'; box.setAttribute('aria-labelledby', 'd-name'); $('#shut').focus({ preventScroll: true }); };
      ctl.append(take, inside); quiz.replaceChildren(el('p', '', F[w].name + ', ' + F[w].fact.replace(' · ', ', ')), title, el('p', 'desc', why.map(r => r[1]).join(' ')), bars, ctl, link(Q.again, () => { ans = []; ask(); $('#q-title').focus({ preventScroll: true }); }), el('p', 'tiny', Q.note));
    }
    quiz.scrollTop = 0; if (!calm) [...quiz.children].forEach((e, i) => e.className !== 'steps' && e.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 35, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  }

  /* ---------- swipe, click, hover ---------- */
  $$('[data-drag]').forEach(el => {
    const free = el.classList.contains('grab'), stage = el.classList.contains('stage'); let x0 = null, last = 0, moved = 0, block = false;
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('pointerdown', e => { if (e.button) return; x0 = last = e.clientX; moved = 0; block = false; });
    const move = e => { if (x0 === null) return; const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx)); if (moved < 6) return; block = true; tip.classList.remove('on'); if (free) { spinV = (e.clientX - last) * .011; spin += spinV; } else drag = dx; last = e.clientX; kick(); };
    const end = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (free || moved < 6) return; const go1 = e.type !== 'pointercancel' && Math.abs(dx) > 46;
      if (go1 && stage) { slot -= dx / K.gap; drag = 0; } if (go1) { const s = dx < 0 ? 1 : -1; go(s); if (!stage) drag = 0; } else drag = 0; kick(); };
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    el.addEventListener('click', e => {
      if (block) { block = false; e.preventDefault(); return; } if (free) { half += 1; kick(); return; }
      if (stage && e.detail) { const b = el.getBoundingClientRect(), o = (e.clientX - b.left - b.width / 2) / K.pose.r; if (Math.abs(o) > 1.6) { go(Math.sign(o)); return; } }
      openDetail();
    });
  });
  $$('.hit').forEach(h => {
    h.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !e.buttons) { hover = true; tip.classList.add('on'); kick(); } });
    h.addEventListener('pointerleave', () => { hover = false; tip.classList.remove('on'); kick(); });
  });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; tip.style.transform = `translate(${e.clientX + 16}px,${e.clientY + 18}px)`; });

  /* ---------- scroll: callouts, then the story. Each step moves one flavour on, so the fourth step (about us) and the sign-up are back at the one you picked. ---------- */
  const cards = $$('.card'), cells = q => rolls.filter(r => r.el.closest(q));
  function onScroll() {
    paint(); const q = (scrollY - K.close) / S; [[-.22, .5], [.72, 1.4], [1.62, 2.55]].forEach(([a, z], i) => cards[i].classList.toggle('on', q > a && q < z));
    /* text steps aside while a can flies past it */
    const fade = (q, v) => { const e = $(q); v = clamp(v); if (e.fade === v) return; e.fade = v; e.style.opacity = v; e.style.visibility = v <= 0 ? 'hidden' : ''; }, away = 1 - (scrollY - S * .04) / (S * .2);
    fade('.info', away); fade('.side', away); fade('.pick > div', (scrollY - K.pick + S * .32) / (S * .22)); fade('.choice', Math.min((scrollY - K.pick + S * .32) / (S * .22), 1 - (scrollY - K.pick - S * .05) / (S * .22))); fade('.story .pin', (scrollY - K.story + S * .3) / (S * .22));
    const p = (scrollY - K.story) / S, s = p > 2.1 ? 3 : p > 1.3 ? 2 : p > .5 ? 1 : 0;
    if (s !== step && !open) { const d = s - step; step = s; cells('.story').forEach((c, i) => c.txt = T.story[s][i]); swapText('[data-scene]', T.scene[s]); go(d); }
    kick();
  }

  if (ESHOP_URL) { $$('[data-shop], #shop').forEach(a => a.href = ESHOP_URL); $('#shop').hidden = false; $('#f').hidden = true; }
  if (MAP_URL) { $('[data-map]').href = MAP_URL; $('[data-map]').hidden = false; }
  const f = $('#f'), m = $('#msg'), inp = $('#email'); if (SIGNUP_URL) m.textContent = '';
  f.addEventListener('submit', async e => {
    e.preventDefault(); inp.removeAttribute('aria-invalid');
    if (!inp.checkValidity()) { inp.setAttribute('aria-invalid', 'true'); m.textContent = T.bad; inp.focus(); return; }
    try { if (SIGNUP_URL) { const r = await fetch(SIGNUP_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: inp.value }) }); if (!r.ok) throw r; } m.textContent = SIGNUP_URL ? T.ok : T.okPreview; f.reset(); sent = true; $('.fin .split').setAttribute('aria-label', T.done.join(' ')); cells('.fin').forEach((r, i) => r.txt = T.done[i]); fit(); roll(); }
    catch (x) { m.textContent = T.fail; }
  });

  /* ---------- 3D ---------- */
  let draw = () => {}, live = false, prev = 0, clock = 0, busy = 0, awake = 0, odd = false; const phone = Math.min(innerWidth, innerHeight) < 600;
  const kick = () => { busy = 1; awake = 1.4; if (!live) { live = true; prev = performance.now(); requestAnimationFrame(loop); } };
  function loop(now) {
    /* on a phone, a can that only levitates gets every other frame: same look, half the battery */
    if (phone && awake <= 0 && !flip && (odd = !odd) && now - prev < 24) { requestAnimationFrame(loop); return; }
    const gone = (now - prev) / 1000, dt = Math.min(.05, gone); prev = now; clock += dt; const full = awake > 0 || flip; awake -= dt; draw(dt, full ? gone : 0);
    if (calm && !busy) { live = false; return; } if (calm) busy = 0; requestAnimationFrame(loop);
  }
  /* Poses are in screen pixels: centre x/y, r = can radius, then rotation; sh = floor shadow. */
  function measure() {
    W = root.clientWidth; H = cv.clientHeight || innerHeight; S = $('.pin').clientHeight; const at = q => { const el = $(q + ' .hit'), b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 - el.closest('.pin,section').getBoundingClientRect().top, r: b.height / 5.3 }; };
    const top = el => el.getBoundingClientRect().top + scrollY, m = W <= 760; K.close = top($('.close')); K.pick = top($('.pick')); K.story = top($('.story')); K.fin = top($('.fin')); K.gap = m ? W * .47 : Math.min(W * .34, 620);
    const hero = { ...at('.hero'), rx: .1, ry: 0, rz: .07, sh: 1 };
    K.pose = { ...at('.pick'), rx: .1, ry: 0, rz: 0, sh: 1 };
    const u = Math.min(S, W * 1.05), a = { x: W * (m ? .46 : .37), y: S * (m ? .54 : .74), r: u * (m ? .28 : .27), rx: .92, ry: -.25, rz: -.22, sh: 0 },
      b = { x: W * (m ? .5 : .38), y: S * (m ? .37 : .5), r: u * (m ? .34 : .40), rx: .02, ry: .22, rz: -.13, sh: 0 },
      c = { x: W * (m ? .5 : .60), y: S * (m ? .40 : .72), r: u * (m ? .27 : .30), rx: .05, ry: Math.PI + .12, rz: .09, sh: 0 }, C = K.close;
    const story = { ...at('.story'), rx: .1, ry: Math.PI * 4, rz: .07, sh: 1 };
    K.keys = [[0, hero], [S * .08, hero], [C, a], [C + S * .32, a], [C + S * .88, b], [C + S * 1.25, b], [C + S * 1.8, c], [K.pick - S * .85, c], [K.pick - S * .05, { ...K.pose, ry: Math.PI * 2 }], [K.pick + S * .12, { ...K.pose, ry: Math.PI * 2 }], [K.story - S * .05, story], [K.fin - S * .9, story], [K.fin - S * .05, { ...story, ...at('.fin'), rz: -.06 }]];
    K.det = m ? { x: W / 2, y: S * .225, r: Math.min(S * .067, W * .2), rx: .1, ry: 0, rz: .05, sh: 1 } : { x: W * .27, y: S * .5, r: Math.min(S * .155, W * .115), rx: .08, ry: 0, rz: .06, sh: 1 };
  }
  const blend = (a, b, k) => { const o = {}; for (const i in a) o[i] = mix(a[i], b[i], k); return o; };
  function poseAt(s) { const q = K.keys; let i = 0; while (i < q.length - 2 && s > q[i + 1][0]) i++; return blend(q[i][1], q[i + 1][1], smooth((s - q[i][0]) / (q[i + 1][0] - q[i][0]))); }

  /* how often the browser lets us draw when there is nothing to draw: 60 a second, or 30 in low power mode */
  const pace = () => new Promise(done => { const t = [], f = now => { t.push(now); if (t.length < 9) return requestAnimationFrame(f); done(t.slice(1).map((v, i) => v - t[i]).sort((a, b) => a - b)[3] / 1000); }; requestAnimationFrame(f); setTimeout(() => done(1 / 60), 700); });
  async function start() {
    const beat = pace(); try { await Promise.all([450, 500, 600, 650].map(w => document.fonts.load(w + ' 20px Jost', 'aáěřůŽ'))); } catch (e) {}
    const small = Math.min(innerWidth, innerHeight) < 600, r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: 'high-performance' });
        const scene = new THREE.Scene(), D = 18, cam = new THREE.PerspectiveCamera(26, 1, 1, 60); cam.position.z = D; scene.environment = NURA.studio(r);
    const key = new THREE.DirectionalLight('#ffffff', 2.1); key.position.set(-9, 6, 10); scene.add(key);
    const cans = NURA.CANS.map(c => {
      const o = new THREE.Group(), tilt = new THREE.Group(), model = NURA.makeCan(c, r, small ? 2048 : 4096), mats = [];
      model.traverse(n => n.material && !mats.includes(n.material) && mats.push(n.material)); mats.forEach(m => m.transparent = true) /* always, switching it recompiles the shader mid-flip */; tilt.add(model); o.add(tilt); scene.add(o); return { o, tilt, model, mats };
    });
    fx = FX.create(r, scene, cam, cans, $('#svetlo'), small, await beat); ground = ''; if (!fx.ok) $('#svetlo').remove();
    const shown = [0, 0, 0];
    cansNow = cans;
    let had = '', lockW = 0, lockH = 0, seen = '';
    const resize = () => {
      /* phone browser bars change the height while you scroll: keep the canvases at the tallest size instead of rebuilding them */
      if (small) { const w = root.clientWidth, layers = [cv, $('#svetlo')].filter(Boolean); if (w !== lockW) { lockW = w; lockH = 0; layers.forEach(e => e.style.removeProperty('height')); } const h = Math.max(lockH, cv.clientHeight, innerHeight); if (h !== lockH) { lockH = h; layers.forEach(e => e.style.setProperty('height', h + 'px', 'important')); }
        const sig = [w, h, $('.pin').clientHeight, page.offsetHeight].join(); if (sig === seen) return; seen = sig; }
      fit(); measure(); const d = Math.min(devicePixelRatio || 1, 2), now = [W, H, d].join(); if (now !== had) { had = now; fx.resize(W, H, d); cam.aspect = W / H; cam.updateProjectionMatrix(); } onScroll(); };

    draw = (dt, raw) => {
      const j = dt >= 1 || calm, e = v => j ? 1 : 1 - Math.exp(-dt * v), U = H / (2 * D * Math.tan(13 * Math.PI / 180));
      sm = mix(sm, scrollY, e(9)); mx = mix(mx, px, e(4)); my = mix(my, py, e(4)); det = mix(det, open ? 1 : 0, e(6.5)); intro = Math.min(1, intro + dt / 1.5);
      K.k = smooth((scrollY - K.pick + S * .62) / (S * .5)) * (1 - smooth((scrollY - K.pick - S * .2) / (S * .4)));
      const k = K.k * (1 - det), wantTurn = half * Math.PI + (hover && !drag ? Math.PI : 0); turn = mix(turn, wantTurn, e(6));
      let p = poseAt(sm); p.ry %= Math.PI * 2; if (p.ry > Math.PI) p.ry -= Math.PI * 2; p = blend(p, K.det, det);
      if (!flip) slot = mix(slot, target, e(6));
      let fa = 0, jump = 0; if (flip) { flip.t += dt / 1.0; const t = clamp(flip.t), q = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; fa = q * Math.PI * 2; jump = Math.sin(Math.PI * t); if (q >= .25) slot = target; if (flip.t >= 1) flip = null; }
      if (!drag && open) { spin += spinV; spinV *= Math.exp(-dt * 3); }
      const live0 = drag * (1 - k) * .008, vis = slot - drag * k / K.gap, idle = calm ? 0 : 1, land = 1 - (1 - intro) ** 4;
      cans.forEach((c, i) => {
        let off = ((i - vis + 1.5) % 3 + 3) % 3 - 1.5; const side = Math.min(1, Math.abs(off)), mid = 1 - side;
        const show = Math.abs(off) < .5 ? mix(1, 1 - side * .7, k) : mix(0, Math.abs(off) <= 1 ? 1 - side * .7 : .3 * clamp((1.45 - Math.abs(off)) / .4), k);
        c.o.visible = show > .01; shown[i] = show; if (!c.o.visible) return;
        const s = p.r * (1 - .3 * side * k) / U, bob = Math.sin(clock * 1.25) * .045 * idle * p.sh * mid;
        const X = (p.x + off * K.gap * k - W / 2) / U, Y = (H / 2 - p.y) / U;
        c.o.position.set(X, Y, 0); c.o.scale.setScalar(s);
        c.tilt.position.y = bob + jump * .85 + (1 - land) * 6;
        const face = Math.atan2(-X, D) * .9, par = mid * (1 - det * .5);
        c.tilt.rotation.set(p.rx + my * .025 * par + fa, 0, p.rz + (k ? off * -.16 * k : 0) - mx * .018 * par + Math.sin(fa / 2) * .22 * (flip ? flip.d : 0));
        c.model.rotation.y = p.ry + face + off * .8 * k + (turn + spin + live0) * (Math.abs(off) < .5 ? 1 : 0) /* no idle or pointer spin: the print would slide under the still highlights */ + (1 - land) * -5;
        c.mats.forEach(m => m.opacity = show); c.model.renderOrder = show < .99 ? 1 : 0; /* fading cans after the solid one */
      });
      since += dt; fx.burst(calm ? 9 : since);
      fx.render({ t: calm ? 0 : clock, dt: j ? 1 : dt, raw, U, sh: p.sh * land, fade: mix(W <= 760 ? .4 : 2.3, W <= 760 ? .6 : 1.05, k), vis: shown, main: mod(Math.round(slot)), dust: mix(.45, 1, p.sh) * (1 - det * .65), back: true });
    };
    resize(); fx.warm(); addEventListener('resize', resize); new ResizeObserver(resize).observe(page);
    window.nura = { step: dt => { clock += dt; draw(dt); } };
    kick();
  }
  /* biggest type that still fits beside the can, per section and row, in the current language */
  const pen = document.createElement('canvas').getContext('2d');
  const em = t => { pen.font = '500 100px Jost, "Century Gothic", Futura, sans-serif'; return [...t].reduce((w, ch) => w + pen.measureText(ch).width / 100 - .05, 0) + .05; };  /* letter by letter, as they are set */
  function fit() {
    const w = root.clientWidth, slim = w <= 760, r = Math.min(innerHeight * .142, w * .086), side = slim ? w - 30 : (w - r * 2.32) / 2 - Math.max(w * .02, 16);
    const need = (sets, k) => Math.max(...sets.map(t => slim ? em(t[k]) + em(t[k + 1]) + .27 : Math.max(em(t[k]), em(t[k + 1])))), put = (q, n, sets, k) => $(q).style.setProperty(n, (side / need(sets, k)).toFixed(1) + 'px');
    put('.hero', '--m1', [T.hero], 0); put('.hero', '--m2', [T.hero], 2); put('.story', '--m1', T.story, 0); put('.story', '--m2', T.story, 2);
    $('.fin').style.setProperty('--m1', (side / Math.max(...[T.fin, T.done].flat().map(em))).toFixed(1) + 'px');
  }

  /* ---------- languages ---------- */
  let cansNow = null;
  function setLang(l, first) {
    lang = l; T = LANG[l]; root.lang = l; F.forEach((f, i) => Object.assign(f, T.f[i])); try { if (!first) localStorage.setItem('nura-lang', l); } catch (e) {}
    const set = (q, v) => $$(q).forEach(e => e.textContent = v), aria = (q, v) => $$(q).forEach(e => e.setAttribute('aria-label', v));
    set('header nav a:nth-child(1)', T.nav[0]); set('header nav a:nth-child(2)', T.nav[1]); set('header nav .btn', T.nav[2]);
    set('.info p', T.sub); set('[data-quiz]', T.quiz.open); set('.c1 h2', T.cold[0]); set('.c1 p', T.cold[1]); set('.c3 h2', T.back[0]); set('.c3 p', T.back[1]);
    set('.pick h2', T.which); set('[data-detail]', T.inside); set('#tip', T.inside); set('.where .big', T.first); set('[data-where]', ESHOP_URL ? T.whereOpen : T.where); set('#shop', T.shop); set('[data-map]', T.map); set('form label', T.form); set('.field .btn', T.yes); $('#email').placeholder = T.mail;
    set('#msg', sent ? (SIGNUP_URL ? T.ok : T.okPreview) : SIGNUP_URL ? '' : T.preview); set('#turn', T.turn); set('.panel .note', T.note);
    $$('.panel summary').forEach((e, i) => e.textContent = T.acc[i]); set('.panel details p', T.acc[2]); set('[data-scene]', T.scene[step]);
    aria('.hit', T.aria.open); aria('[data-step="-1"]', T.aria.prev); aria('[data-step="1"]', T.aria.next); aria('#shut', T.aria.shut); aria('.thumbs', T.aria.pick); $$('[data-go]').forEach((b, i) => b.setAttribute('aria-label', T.f[i].name));
    const end = sent ? T.done : T.fin; aria('.hero .split', T.hero.join(' ')); aria('.story .split', T.story.map((t, i) => T.scene[i] + ' ' + t.join(' ')).join(' ')); aria('.fin .split', end.join(' '));
    cells('.hero').forEach((c, i) => c.txt = T.hero[i]); cells('.story').forEach((c, i) => c.txt = T.story[step][i]); cells('.fin').forEach((c, i) => c.txt = end[i]);
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l)); NURA.setText(T.can);
    fit(); measure(); show(first);
    if (cansNow) { cansNow.forEach((c, i) => { const t = c.model.userData.tex; t.image = NURA.labelCanvas(NURA.CANS[i], t.image.width); t.needsUpdate = true; }); kick(); }
  }
  $$('[data-lang]').forEach(b => b.onclick = () => b.dataset.lang !== lang && setLang(b.dataset.lang));
  document.fonts.load('500 20px Jost', 'aěľ').then(() => { fit(); measure(); }, () => {});
  setLang(lang, true); addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (window.THREE) start().catch(e => { console.error(e); root.classList.add('flat'); }); else root.classList.add('flat');
}
