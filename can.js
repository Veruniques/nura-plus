/* NURA+ can: label artwork (canvas) and 3D model (three.js).
   Label units: 1 = can radius. Front artwork was measured off the "Návrh B" render. */
const NURA = (() => {
  const LABEL_H = 4.06;
  /* print runs over the shoulder and round the base; only the lip and the very bottom stay metal */
  const OVER = .60, UNDER = .345, PAINT_H = LABEL_H + OVER + UNDER;
  const CANS = [
    { id: 'zluta', name: ['FIBER', 'SODA'], nameW: [.98, 1.0], flavour: 'broskev a vanilka', flavW: 1.13,
      bg: '#ffe594', ink: '#45211c', sun: ['#fff3c4', '#ffdf9f', '#ffb06a', '#ff8a47', '#f9722f'],
      scene: ['Otevřená jedna pokladna', 'z osmi.'], no: ['Frontu', 'si nevybereš.'], yes: 'Pití ano.', plus: 'Broskev + vanilka',
      line: ['Broskev asi čekáš.', 'Vanilku možná ne.'] },
    { id: 'modra', name: ['PROTEIN', 'WATER'], nameW: [1.43, 1.16], flavour: 'modrá malina a limetka', flavW: 1.45,
      bg: '#c9e8ef', ink: '#1c2440', sun: ['#e0ea4a', '#c3dc6a', '#5fb8cf', '#3f78c8', '#2c4fc0'],
      scene: ['Jedna čárka.', 'Když stojíš na židli.'], no: ['Signál', 'si nevybereš.'], yes: 'Příchuť ano.', plus: 'Modrá malina + limetka',
      line: ['Jestli máš dneska', 'trénink, se neptáme.'] },
    { id: 'ruzova', name: ['FUNCTIONAL', 'WATER'], nameW: [1.98, 1.18], flavour: 'jahoda a citron', flavW: .99,
      bg: '#fbb0a9', ink: '#43131d', sun: ['#ffd34a', '#ffbd4f', '#ff8a4c', '#f0504a', '#e2333f'],
      scene: ['Hotel u moře.', 'Okno do dvora.'], no: ['Výhled', 'si nevybereš.'], yes: 'Plechovku ano.', plus: 'Jahoda + citron',
      line: ['Jahoda by to vzala nasladko.', 'Citron má jiný názor.'] }
  ];
  /* wordmark, in measured pixels: x 118–1478, y 1434–1828; y needs stretching by 615/517 */
  const LOGO = 'M118 1440V1807H186V1600L441 1828V1452H372V1666Z' +
    'M487 1452V1680C487 1765 550 1812 638 1812S788 1765 788 1680V1452H718V1682C718 1730 685 1756 638 1756S556 1730 556 1682V1452Z' +
    'M830 1452H965C1045 1452 1094 1494 1094 1557C1094 1608 1062 1645 1006 1660L1108 1807H1028L934 1665H900V1807H830ZM900 1507V1612H958C1000 1612 1023 1592 1023 1558C1023 1527 1000 1507 958 1507Z' +
    'M1298 1434L1115 1807H1193L1298 1588L1403 1807H1481Z' +
    'M1283.500 1684H1310.500V1714H1345V1742H1310.500V1772H1283.500V1742H1249V1714H1283.500Z';

  const PITCH = .148, SUN_R = .774, STRETCH = SUN_R / (194 / 37 * PITCH);
  /* A circle seen through reeded glass: half-height of rib i at t∈[-1,1]; dx slides the circle. */
  function ribHeight(i, t, dx = 0) {
    const src = i * PITCH - t * PITCH * .92 - dx, r = SUN_R / STRETCH;
    const k = r * r - src * src;
    return k > 0 ? Math.sqrt(k) * STRETCH : 0;
  }

  function drawSun(c, can, cx, cy, s = 1) {
    c.save(); c.translate(cx, cy); c.scale(s, s);
    const g = c.createLinearGradient(0, -SUN_R, 0, SUN_R);
    can.sun.forEach((col, i) => g.addColorStop([0, .22, .52, .76, 1][i], col));
    for (let i = -6; i <= 6; i++) {
      const x0 = i * PITCH, w = PITCH / 2;
      c.beginPath();
      for (let k = 0; k <= 24; k++) { const t = k / 12 - 1; c[k ? 'lineTo' : 'moveTo'](x0 + t * w, -ribHeight(i, t)); }
      for (let k = 24; k >= 0; k--) { const t = k / 12 - 1; c.lineTo(x0 + t * w, ribHeight(i, t)); }
      c.closePath(); c.fillStyle = g; c.fill();
      const sh = c.createLinearGradient(x0 - w, 0, x0 + w, 0);
      sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(30,10,40,.17)');
      c.fillStyle = sh; c.fill();
    }
    c.restore();
  }

  /* text at baseline y with a given size; if w is set, the line is fitted to that width */
  function text(c, str, x, y, size, weight, w) {
    c.save(); c.translate(x, y); c.scale(size / 100, size / 100);
    c.font = `${weight} 100px Jost, "Century Gothic", Futura, sans-serif`; c.textAlign = 'center';
    if (w) { const m = c.measureText(str).width * size / 100; c.scale(w / m, 1); }
    c.fillText(str, 0, 0); c.restore();
  }

  /* another language for the print: { claim, info, zluta: {flavour, scene, no, yes, plus, line}, ... } or null for Czech */
  let over = null; const setText = o => { over = o || null; };
  const wide = (c, s, size) => { c.save(); c.font = '500 100px Jost, "Century Gothic", Futura, sans-serif'; const w = c.measureText(s).width * size / 100; c.restore(); return w; };

  function drawFront(c, can) {
    const Y = v => v / 517;
    c.fillStyle = can.ink;
    text(c, can.name[0], 0, Y(227), .366, 600, can.nameW[0]);
    text(c, can.name[1], 0, Y(412), .366, 600, can.nameW[1]);
    text(c, can.flavour, 0, Y(519), .150, 500, can.w0 ? can.flavW : 0);
    drawSun(c, can, 0, Y(1016));
    c.save(); c.scale(1 / 615, 1 / 517); c.translate(-799.500, 0); c.fillStyle = can.ink; c.fill(new Path2D(LOGO)); c.restore();
    [...'BODY'].forEach((l, i) => text(c, l, [-1.045, -.835, -.61, -.415][i], Y(1922), .190, 500));
    text(c, '&', -.068, Y(1922), .190, 500);
    [...'BRAIN'].forEach((l, i) => text(c, l, [.283, .484, .682, .855, 1.032][i], Y(1922), .190, 500));
const [c1, c2] = over ? over.claim : ['Žízeň si nevybírá.', 'Ty ano.'], s1 = .115, w1 = wide(c, c1, s1), w2 = wide(c, c2, s1), x0 = -(w1 + w2 + .18) / 2;
    text(c, c1, x0 + w1 / 2, Y(2030), s1, 500); text(c, c2, x0 + w1 + .18 + w2 / 2, Y(2030), s1, 500);
    c.fillRect(x0 + w1 + .086, Y(1984), .008, Y(62));
  }

  function drawBack(c, can) {
    c.fillStyle = can.ink;
    /* situation first, then what you can't pick, the minus, and what you can; long lines shrink to the visible width */
    const big = (s, y, size, w) => text(c, s, 0, y, Math.min(size, size * 1.62 / (wide(c, s, size) * 1.06)), w);
    can.scene.forEach((l, i) => big(l, .34 + i * .175, .152, 500));
    big(can.no[0], .94, .40, 650); big(can.no[1], 1.23, .27, 650);
    /* the minus; the can itself is the upright */
    const g = c.createLinearGradient(-.86, 0, .86, 0);
    can.sun.slice(1).forEach((col, i) => g.addColorStop(i / 3, col));
    c.fillStyle = g; c.fillRect(-.86, 1.42, 1.72, .20);
    c.fillStyle = can.ink; big(can.yes, 1.98, .36, 650);
    text(c, can.plus, 0, 2.40, .160, 650);
    can.line.forEach((l, i) => text(c, l, 0, 2.60 + i * .155, .126, 450));
    c.fillRect(-.86, 2.92, 1.72, .008);
    (over ? over.info : ['Složení, alergeny, výživové údaje', 'a objem doplníme', 'ze schválené etikety.']).forEach((l, i) => text(c, l, 0, 3.15 + i * .125, .100, 450));
    c.save(); c.translate(0, 3.55); c.scale(.36 / 615, .36 / 517); c.translate(-799.500, -1434); c.fill(new Path2D(LOGO)); c.restore();
  }

  function labelCanvas(base, W) {
    const can = { ...base, w0: !over, ...(over && over[base.id]) };
    const S = W / (2 * Math.PI), el = document.createElement('canvas');
    el.width = W; el.height = Math.round(PAINT_H * S);
    const c = el.getContext('2d');
    c.fillStyle = can.bg; c.fillRect(0, 0, W, el.height);
    c.save(); c.translate(W / 2, OVER * S); c.scale(S, S); drawFront(c, can); c.restore();
    for (const x of [0, W]) { c.save(); c.translate(x, OVER * S); c.scale(S, S); drawBack(c, can); c.restore(); }
    return el;
  }

  /* ---------- three.js ---------- */
  function studio(renderer) {
    const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
    s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: '#a6a6ab', side: THREE.BackSide })));
    const lamp = (x, y, z, w, h, d, k, col = '#ffffff') => {
      const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k) }));
      m.position.set(x, y, z); m.scale.set(w, h, d); m.lookAt(0, 0, 0); s.add(m);
    };
    lamp(-13, 4, 9, 5, 18, .2, 5); lamp(13, 4, 9, 5, 18, .2, 5);
    lamp(0, 18, 2, 11, 7, .2, 1.7); lamp(0, -16, 6, 30, 16, .2, 1.1, '#f3f1f1');
    lamp(-9, 2, -14, 4, 20, .2, 3); lamp(9, 2, -14, 4, 20, .2, 3);
    lamp(-4.5, 0, 17, 2.4, 26, .2, .12, '#3c3c46'); lamp(4.5, 0, 17, 2.4, 26, .2, .12, '#3c3c46');
    const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .025).texture;
    p.dispose(); return t;
  }

  let shell;
  function shellParts() {
    if (shell) return shell;
    const v = a => a.map(([x, y]) => new THREE.Vector2(x, y));
    const T = LABEL_H / 2, B = -T;
    const curve = (pts, n) => new THREE.SplineCurve(v(pts)).getPoints(n);
    const base = curve([[.72, B - .43], [.77, B - .44], [.82, B - .41], [.93, B - .25], [.99, B - .09], [1, B]], 60), cut = base.findIndex(p => p.y > B - UNDER && p.x > .8);
    const paint = [...base.slice(cut), ...curve([[1, T - .22], [1, T - .06], [.989, T + .11], [.950, T + .30], [.905, T + .46], [.885, T + OVER]], 48)];
    const foot = [
      ...curve([[0, B - .27], [.5, B - .29], [.70, B - .38]], 10),
      ...base.slice(0, cut + 1)
    ];
    const lip = [
      new THREE.Vector2(.878, T + OVER - .01),
      ...curve([[.885, T + .605], [.90, T + .64], [.925, T + .665], [.93, T + .70], [.905, T + .735], [.875, T + .735], [.86, T + .70], [.85, T + .58]], 26),
      ...curve([[.845, T + .56], [.80, T + .53], [.76, T + .56], [.72, T + .585], [0, T + .585]], 20)
    ];
    const tab = new THREE.Shape(); tab.absellipse(0, 0, .17, .29, 0, Math.PI * 2);
    const hole = new THREE.Path(); hole.absellipse(0, .10, .095, .11, 0, Math.PI * 2, true); tab.holes.push(hole);
    const mouth = new THREE.Shape(); mouth.absellipse(0, 0, .25, .21, 0, Math.PI * 2);
    const label = new THREE.LatheGeometry(paint, 128), lp = label.attributes.position, uv = label.attributes.uv;
    for (let i = 0; i < lp.count; i++) uv.setY(i, (lp.getY(i) - (B - UNDER)) / PAINT_H);
    shell = {
      foot: new THREE.LatheGeometry(foot, 96), lip: new THREE.LatheGeometry(lip, 96), label,
      tab: new THREE.ExtrudeGeometry(tab, { depth: .03, bevelSize: .015, bevelThickness: .015, bevelSegments: 3, curveSegments: 32 }),
      mouth: new THREE.ShapeGeometry(mouth, 32),
      rivet: new THREE.CylinderGeometry(.06, .07, .05, 24),
      top: T + .585
    };
    return shell;
  }

  function makeCan(can, renderer, texW) {
    const p = shellParts(), g = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: '#e9e6e6', metalness: 1, roughness: .2, envMapIntensity: 1 });
    const tex = new THREE.CanvasTexture(labelCanvas(can, texW));
    tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const paper = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .58, metalness: 0, clearcoat: .10, clearcoatRoughness: .45, envMapIntensity: .74 });
    const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); return m; };
    add(p.foot, metal); add(p.lip, metal);
    add(p.label, paper).rotation.y = Math.PI;
    const tab = add(p.tab, metal); tab.rotation.x = -Math.PI / 2; tab.position.set(0, p.top + .035, -.12);
    add(p.rivet, metal).position.set(0, p.top + .05, .06);
    const m = add(p.mouth, new THREE.MeshStandardMaterial({ color: '#b9b4b6', metalness: 1, roughness: .38 }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, p.top + .004, .42);
    g.userData.tex = tex;
    return g;
  }

  return { CANS, LOGO, LABEL_H, PITCH, SUN_R, ribHeight, labelCanvas, setText, drawSun, studio, makeCan };
})();
