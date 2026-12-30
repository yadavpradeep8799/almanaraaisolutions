/* Al Manara: one 3D demo per section, all drawn on a single canvas.
   Each <div class="v" data-v="name"> in the page is a window into its own small scene. Needs three.min.js (r160). */
{
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
const phys = (color, roughness, o) => new T.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: .12, ...o });
const M = { white: phys(0xfaf8f3, .32, { clearcoat: .5 }), pale: phys(0xbdd4f2, .38, { clearcoat: .4 }), blue: phys(0x0560e0, .2), light: phys(0x4d9dff, .2), navy: phys(0x0a1f40, .25, { metalness: .35 }) };
const lam = (c, o) => phys(c, .25, o);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function mesh(g, m, x = 0, y = 0, z = 0, parent) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; }
const extrude = (shape, depth, bevel = 0) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 28 });
// rounded box standing on y: soft edges are what catch the studio light
function rbox(w, h, d) {
  const b = Math.min(w, h, d) * .5 * .32, c = Math.min(b, .07), x = w / 2 - c, y = h / 2 - c, r = Math.min(x, y) * .3, s = new T.Shape();
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const q = Math.min(r, .12); if (q < r) { const t = new T.Shape(); t.moveTo(-x + q, -y); t.lineTo(x - q, -y); t.quadraticCurveTo(x, -y, x, -y + q); t.lineTo(x, y - q); t.quadraticCurveTo(x, y, x - q, y); t.lineTo(-x + q, y); t.quadraticCurveTo(-x, y, -x, y - q); t.lineTo(-x, -y + q); t.quadraticCurveTo(-x, -y, -x + q, -y); return extrude(t, d - 2 * c, c).translate(0, 0, -d / 2 + c); }
  return extrude(s, d - 2 * c, c).translate(0, 0, -d / 2 + c);
}
const box = (p, m, w, h, d, x = 0, y = 0, z = 0) => mesh(rbox(w, h, d), m, x, y + h / 2, z, p);
const cyl = (p, m, r1, r2, h, x = 0, y = 0, z = 0, s = 48) => mesh(new T.CylinderGeometry(r1, r2, h, s), m, x, y + h / 2, z, p);
function archShape(w, h, t) { // outer width, total height, wall thickness
  const r = w / 2, s = new T.Shape();
  s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0);
  if (t) { s.lineTo(r - t, 0); s.lineTo(r - t, h - r); s.absarc(0, h - r, r - t, 0, Math.PI, false); s.lineTo(-r + t, 0); }
  s.closePath(); return s;
}
const winMat = phys(0x0c2f66, .08, { metalness: .5, emissive: 0x2f7fe0, emissiveIntensity: .18 });
function windows(p, cols, rows, w, h, z, y0, face = 0, m = winMat) {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const u = (i - (cols - 1) / 2) * w / cols, b = mesh(new T.BoxGeometry(w / cols * .5, h / rows * .55, .06), m, 0, y0 + (j + .5) * h / rows, 0, p);
    b.castShadow = false;
    if (face) { b.rotation.y = Math.PI / 2; b.position.x = z * face; b.position.z = u; } else { b.position.x = u; b.position.z = z; }
  }
}
const L = {
  retail(g) {
    box(g, M.white, 3.8, 2.1, 2.6); box(g, M.pale, 4, .22, 2.8, 0, 2.1);
    box(g, winMat, 2.1, 1.05, .08, -.65, .25, 1.3); box(g, M.navy, .75, 1.3, .08, 1.2, 0, 1.3);
    for (let i = 0; i < 8; i++) { const a = box(g, i % 2 ? M.white : M.blue, .475, .1, 1, -1.66 + i * .475, 1.62, 1.72); a.rotation.x = .42; }
    const bag = new T.Group(); box(bag, M.blue, 1.05, 1.15, .6);
    const h = mesh(new T.TorusGeometry(.27, .06, 10, 24, Math.PI), M.blue, 0, 1.12, 0, bag); h.castShadow = true;
    bag.position.set(0, 2.32, 0); g.add(bag);
  },
  estate(g) {
    [[-1.1, 6.6, 0, 1.8], [1, 4.7, .3, 1.7]].forEach(([x, h, z, w]) => {
      const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
      box(t, M.white, w, h, w); windows(t, 3, Math.round(h * 1.5), w, h - .5, w / 2 + .01, .3);
      [-1, 1].forEach(f => windows(t, 3, Math.round(h * 1.5), w, h - .5, w / 2 + .01, .3, f));
      for (let y = 1.2; y < h - .4; y += 1.34) box(t, M.light, w * .8, .08, .4, 0, y, w / 2 + .16);
      box(t, M.blue, w * .55, .4, w * .55, 0, h);
    });
  },
  logistics(g) {
    box(g, M.white, 3.6, 1.7, 2.6, -.6);
    const r = mesh(new T.CylinderGeometry(1.32, 1.32, 3.7, 30, 1, false, 0, Math.PI), M.light, -.6, 1.7, 0, g); r.rotation.z = Math.PI / 2; r.scale.x = .42;
    [-1.7, -.55, .6].forEach(x => box(g, M.navy, .85, 1.15, .08, x, 0, 1.3));
    [[2.2, 0, .6, 'blue'], [2.2, .66, .6, 'white'], [2.2, 0, -.5, 'light'], [2.2, .66, -.5, 'blue'], [2.2, 1.32, .1, 'light']].forEach(([x, y, z, m]) => box(g, M[m], 1.7, .62, .8, x, y, z));
    const t = new T.Group(); t.position.set(-.2, 0, 2.1); g.add(t);
    box(t, M.blue, 1.4, .72, .66, -.3, .24); box(t, M.white, .55, .56, .62, .75, .24); box(t, winMat, .06, .24, .5, 1.02, .48);
    [-.7, .05, .75].forEach(x => { const w = mesh(new T.CylinderGeometry(.17, .17, .74, 16), M.navy, x, .17, 0, t); w.rotation.x = Math.PI / 2; });
  },
  education(g) {
    box(g, M.white, 4.4, 1.9, 2.2); windows(g, 6, 1, 4.3, 1.2, 1.11, .35);
    box(g, M.pale, 2.2, .16, 1, 0, 0, 1.5);
    for (let i = 0; i < 4; i++) cyl(g, M.white, .1, .12, 1.7, -.84 + i * .56, .16, 1.75, 14);
    const s = new T.Shape(); s.moveTo(-1.25, 0); s.lineTo(1.25, 0); s.lineTo(0, .8); s.closePath();
    mesh(extrude(s, 1), M.white, 0, 1.86, 1, g);
    cyl(g, M.navy, .62, .5, .5, 0, 2.4, -.1); const c = box(g, M.blue, 1.75, .11, 1.75, 0, 2.9, -.1); c.rotation.y = Math.PI / 4;
    box(g, M.light, .07, .6, .07, 1.02, 2.4, -.1);
  },
  health(g) {
    box(g, M.white, 3.8, 2, 2.3); box(g, M.white, 1.7, 3.6, 1.9, -.2, 0, .3); windows(g, 5, 1, 3.7, 1.2, 1.16, .5);
    box(g, M.navy, .8, .9, .08, -.2, 0, 1.27);
    box(g, M.blue, 1.15, .4, .16, -.2, 2.42, 1.3); box(g, M.blue, .4, 1.15, .16, -.2, 2.045, 1.3); box(g, M.light, 1.5, .1, .8, -.2, 1.1, 1.6);
  },
  office(g) {
    [[0, 2.9], [.25, 2.7], [-.2, 2.5]].forEach(([x, w], i) => {
      box(g, M.white, w, .2, 2.4, x, i * 1.4); box(g, winMat, w - .3, 1.2, 2.1, x, i * 1.4 + .2);
      for (let k = 0; k < 6; k++) box(g, M.white, .07, 1.2, .08, x - (w - .4) / 2 + k * (w - .4) / 5, i * 1.4 + .2, 1.08);
    });
    box(g, M.white, 2.7, .2, 2.4, -.2, 4.2);
    box(g, M.blue, 1.3, .85, .42, -.2, 4.4); const h = mesh(new T.TorusGeometry(.22, .055, 8, 20, Math.PI), M.blue, -.2, 5.24, 0, g); h.scale.y = .8;
  }
};

/* ---------- drawing text and screens onto 3D surfaces (English or Arabic) ---------- */
let ar = false; const caps = s => typeof s === 'string' ? s.replace(/(^|[\s(])([a-z])/g, (m, a, b) => a + b.toUpperCase()) : s, L2 = p => caps(Array.isArray(p) ? p[ar ? 1 : 0] : p), redraw = [];
const FONT = 'Alexandria,Montserrat,"Segoe UI",Tahoma,sans-serif', K = { white: '#fff' };
const IC = { chat: 'M4 5h16v11H10l-4 4v-4H4z', check: 'M5 12.5l4.500 4.500L19 7.500', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20c.8-4 4-5.500 7.500-5.500s6.700 1.500 7.500 5.500', clock: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 8v4.500l3 2', mail: 'M3.500 6h17v12h-17zM3.500 7l8.500 6 8.500-6', phone: 'M6 3.500h3l1.500 4-2 1.500c1 2.500 3 4.500 5.500 5.500l1.500-2 4 1.500v3c0 1.500-1 2.500-2.500 2.500C10 19.500 4 13 4 6c0-1.500.5-2.500 2-2.500z', web: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM3.500 12h17M12 3.500c-5 5-5 12 0 17M12 3.500c5 5 5 12 0 17', doc: 'M6 3.500h8l4 4v13H6zM9 11h6M9 15h6', warn: 'M12 4L3 20h18zM12 10v5M12 17.500v.5', bell: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4', chart: 'M4 20h16M7 17v-5M12 17V7M17 17v-8' };
function tex(w, h, paint, k = 2) {
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const g = {
    w, h, x,
    r(X, Y, W, H, r, f, st) { if (ar) X = w - X - W; x.beginPath(); x.roundRect(X, Y, W, H, r); if (f) { x.fillStyle = f; x.fill(); } if (st) { x.strokeStyle = st; x.lineWidth = 1.5; x.stroke(); } },
    // text from the reading edge; wraps inside W; returns the next baseline
    t(s, X, Y, size, weight, color, W = 9999, lh = 1.4) { s = String(L2(s)); x.font = `${weight} ${size}px ${FONT}`; x.fillStyle = color; x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left'; x.textBaseline = 'alphabetic'; let l = '', y = Y; for (const q of s.split(' ')) { if (l && x.measureText(l + ' ' + q).width > W) { x.fillText(l, ar ? w - X : X, y); y += size * lh; l = q; } else l = l ? l + ' ' + q : q; } x.fillText(l, ar ? w - X : X, y); return y + size * lh; },
    m(s, size, weight, W = 9999) { x.font = `${weight} ${size}px ${FONT}`; let l = '', n = 1, mx = 0; for (const q of String(L2(s)).split(' ')) { const u = l ? l + ' ' + q : q; if (l && x.measureText(u).width > W) { n++; mx = Math.max(mx, x.measureText(l).width); l = q; } else l = u; } return [n, Math.max(mx, x.measureText(l).width)]; },
    // one line, made smaller if needed so it never wraps
    f(s, X, Y, size, weight, color, W) { while (size > 9 && this.m(s, size, weight)[1] > W) size -= .5; this.t(s, X, Y, size, weight, color); },
    i(n, X, Y, s, color, lw = 2) { x.save(); x.translate(ar ? w - X - s : X, Y); x.scale(s / 24, s / 24); x.strokeStyle = color; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(IC[n])); x.restore(); }
  };
  const go = () => { x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); paint(g); t.needsUpdate = true; }; go(); redraw.push(go);
  return { t, go };
}
// colours come from theme.js, so a theme change recolours every model and screen
const shades = [];
function theme(p) { Object.assign(K, { ink: p.ink, grey: p.grey, blue: p.main, soft: p.pale, line: p.line, navy: p.dark, tint: p.soft, on: p.ondark, accent: p.accent });
  M.blue.color.set(p.main); M.light.color.set(p.accent); M.navy.color.set(p.d2); M.pale.color.set(p.pale2); winMat.color.set(p.d2); winMat.emissive.set(p.main); device.body.color.set(p.dark).lerp(new T.Color(0x101010), .5); ballM.color.set(p.accent); ballM.emissive.set(p.accent); shades.forEach(m => m.color.set(p.dark)); redraw.forEach(f => f()); }
const slabM = phys(0xffffff, .35, { clearcoat: .6 });
// a solid rounded slab with a printed face; w is world width, the face keeps the drawing's proportions
function slab(p, w, uw, uh, paint, o = {}) {
  const h = w * uh / uw, d = o.d || .12, r = o.r === undefined ? .16 : o.r, g = new T.Group(), s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const f = new T.ShapeGeometry(s, 12), a = f.attributes.position, uv = f.attributes.uv; for (let i = 0; i < a.count; i++) uv.setXY(i, a.getX(i) / w + .5, a.getY(i) / h + .5);
  mesh(extrude(s, d, .025), o.m || slabM, 0, 0, -d - .03, g); const q = tex(uw, uh, paint, o.k || 2), face = new T.Mesh(f, new T.MeshBasicMaterial({ map: q.t, transparent: true, toneMapped: false })); face.position.z = .002; g.add(face);
  g.userData.go = q.go; if (p) p.add(g); return g;
}
// a floating label: icon (or step number), a title and one plain line
const label = (p, x, y, z, icon, title, sub, o = {}) => {
  const g = slab(p, o.w || 3, 312, 92, c => { const on = o.blue, gd = o.gold; c.r(0, 0, 312, 92, 0, gd ? K.accent : on ? K.blue : K.white); c.r(14, 18, 56, 56, 28, on || gd ? '#fff' : o.bad ? '#ece8e1' : K.soft); const n = typeof icon === 'number';
    if (n) { c.x.font = `700 28px ${FONT}`; c.x.fillStyle = K.blue; c.x.textAlign = 'center'; c.x.fillText(icon, ar ? 312 - 42 : 42, 56); } else c.i(icon, 28, 32, 28, o.bad ? K.grey : K.blue, 2.2);
    const s = sub && L2(sub); c.f(title, 84, s ? 42 : 54, 21, 650, on ? '#fff' : K.ink, 212); if (s) c.f(sub, 84, 68, 16, 400, on ? '#fff' : gd ? K.ink : K.grey, 212); }, { r: .2, k: 2.6, m: o.gold ? M.light : o.blue ? M.blue : slabM, ...o });
  g.position.set(x, y, z); g.userData.home = g.position.clone(); return g;
};
const MSG = [[0, ['Hello, what is the price for 20 office chairs?', 'مرحبًا، كم سعر 20 كرسي مكتب؟']], [1, ['Hello! I can help with that. What is your name?', 'أهلًا! تسعدني مساعدتك. ما اسمك؟']], [0, ['Salim, from a trading company', 'سالم، من شركة تجارية']], [1, ['Thank you, Salim. Our sales team will call you on Sunday.', 'شكرًا يا سالم. سيتصل بك فريق المبيعات يوم الأحد.']]];
const chat = st => c => {
  c.r(0, 0, 320, 660, 0, K.tint); c.r(0, 0, 320, 92, 0, K.blue); c.r(18, 34, 42, 42, 21, '#fff'); c.i('chat', 28, 44, 22, K.blue, 2.4); c.t(['Your business', 'شركتك'], 72, 54, 18, 650, '#fff'); c.t(['AI assistant is online', 'المساعد الذكي متصل'], 72, 75, 13, 400, '#fff');
  let y = 112; MSG.slice(0, st.k).forEach(([me, s]) => { const [n, w] = c.m(s, 17, 400, 212), W = w + 30, H = n * 24 + 38, X = me ? 320 - W - 14 : 14; c.r(X, y, W, H, 16, me ? K.blue : '#fff'); c.t(me ? ['AI assistant', 'المساعد الذكي'] : ['Customer', 'العميل'], X + 15, y + 20, 12, 600, me ? K.on : K.grey); c.t(s, X + 15, y + 42, 17, 400, me ? '#fff' : K.ink, 214, 24 / 17); y += H + 12; });
  c.r(14, 604, 292, 42, 21, '#fff'); c.t(['Type a message', 'اكتب رسالة'], 32, 630, 15, 400, K.grey);
};
const STAGES = [['New', 'جديد'], ['Contacted', 'تم التواصل'], ['Meeting', 'اجتماع'], ['Proposal', 'عرض سعر']];
const NAMES = [['Trading company', 'شركة تجارية'], ['School', 'مدرسة'], ['Clinic', 'عيادة'], ['Property agency', 'وكالة عقارية'], ['Furniture shop', 'متجر أثاث'], ['Law office', 'مكتب محاماة'], ['Distributor', 'شركة توزيع']];
const dash = c => {
  c.r(0, 0, 960, 600, 0, '#fff'); c.r(0, 0, 176, 600, 0, K.navy); c.t(['Your CRM', 'نظام عملائك'], 24, 52, 22, 650, '#fff');
  [['Customers', 'العملاء'], ['Sales', 'المبيعات'], ['Tasks', 'المهام'], ['Reports', 'التقارير']].forEach((s, i) => { if (i === 1) c.r(12, 126, 152, 44, 10, K.blue); c.t(s, 28, 106 + i * 50, 18, 500, '#fff'); });
  c.t(['All your customers in one place', 'كل عملائك في مكان واحد'], 204, 54, 27, 650, K.ink);
  [[['New enquiries', 'استفسارات جديدة'], 3], [['Calls today', 'مكالمات اليوم'], 2], [['Proposals sent', 'عروض مرسلة'], 1]].forEach(([s, n], i) => { c.r(204 + i * 246, 80, 230, 104, 14, i ? K.soft : K.blue); c.t(n, 224 + i * 246, 132, 42, 650, i ? K.ink : '#fff'); c.t(s, 224 + i * 246, 164, 17, 400, i ? K.grey : '#fff'); });
  STAGES.forEach((s, i) => { c.r(204 + i * 184, 206, 170, 370, 14, K.soft); c.t(s, 220 + i * 184, 238, 18, 650, K.ink); [3, 2, 1, 1][i] && [...Array([3, 2, 1, 1][i])].forEach((_, j) => { const n = [0, 3, 5, 7][i] + j, on = !i && !j; c.r(214 + i * 184, 254 + j * 88, 150, 76, 10, on ? K.blue : '#fff', on ? null : K.line); c.f(i || j ? NAMES[n % 7] : ['Salim', 'سالم'], 226 + i * 184, 284 + j * 88, 16, 600, on ? '#fff' : K.ink, 128); c.t(on ? ['20 chairs', '20 كرسيًا'] : ['Enquiry', 'استفسار'], 226 + i * 184, 310 + j * 88, 14, 400, on ? '#fff' : K.grey); }); });
};
const device = { body: phys(0x0b1a33, .22, { metalness: .5 }), metal: phys(0xdcdad5, .3, { metalness: .65, clearcoat: .3 }) };
function phone(p, st, s = 1) { const g = new T.Group(); g.scale.setScalar(s); p.add(g); mesh(rbox(2.28, 4.6, .26), device.body, 0, 2.3, -.15, g); const f = slab(g, 2.1, 320, 660, chat(st), { r: .2, d: .02, m: device.body, k: 2.6 }); f.position.set(0, 2.3, .03); g.userData.go = f.userData.go; const n = mesh(new T.CapsuleGeometry(.05, .4, 6, 12).rotateZ(Math.PI / 2), device.body, 0, 4.4, .05, g); n.castShadow = false; return g; }
function laptop(p, paint = dash) {
  const g = new T.Group(); p.add(g); mesh(rbox(5.7, .2, 3.7), device.metal, 0, .1, 1.7, g); const kb = slab(g, 5, 500, 190, c => { for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) c.r(4 + i * 35.300, 4 + r * 37, 31, 32, 5, r === 4 && i > 3 && i < 9 ? '#232322' : '#2b2b2a'); }, { d: .005, r: .02, m: device.metal }); kb.rotation.x = -Math.PI / 2; kb.position.set(0, .23, 1.2); mesh(rbox(1.7, .02, 1), device.metal, 0, .21, 2.85, g);
  const lid = new T.Group(); lid.position.set(0, .16, -.12); lid.rotation.x = -.2; g.add(lid); mesh(rbox(5.7, 3.72, .14), device.body, 0, 1.88, -.1, lid); const f = slab(lid, 5.42, 960, 600, paint, { r: .06, d: .01, m: device.body, k: 1.7 }); f.position.set(0, 1.88, .01); return g;
}
const pop = (g, on, dt, still) => { const k = still ? 1 : 1 - Math.exp(-dt * 8), s = g.userData.s === undefined ? (g.userData.s = on) : (g.userData.s += (on - g.userData.s) * k); g.scale.setScalar(Math.max(.001, s)); g.visible = s > .02; };
const bob = (g, t, i) => { const h = g.userData.home; if (h) g.position.y = h.y + .06 * Math.sin(t * 1.3 + i * 1.7); };
const tube = (p, pts, m = M.blue, r = .045) => { const c = new T.CatmullRomCurve3(pts.map(q => V(...q))); mesh(new T.TubeGeometry(c, 80, r, 10), m, 0, 0, 0, p); return c; };
const ballM = phys(0x4d9dff, .1, { emissive: 0x2f8cff, emissiveIntensity: .35 });

/* ---------- one scene per section ---------- */
const VIEW = {
  // the whole business in one picture: message in, AI reply, CRM, follow-up
  hero(g) {
    const st = { k: 4 }, lp = laptop(g); lp.position.set(1.05, 0, -1.3); lp.rotation.y = -.16; const ph = phone(g, st, .86); ph.position.set(-2.55, .05, 1.15); ph.rotation.set(-.06, .3, 0);
    const lb = [label(g, -2.35, 5.05, .3, 1, ['Customer writes', 'العميل يكتب'], ['WhatsApp, website, phone', 'واتساب، الموقع، الهاتف']), label(g, 1.45, 5.35, -.8, 2, ['AI replies', 'المساعد الذكي يرد'], ['Day or night', 'ليلًا ونهارًا'], { gold: 1 }), label(g, 2.5, 1.15, 1.9, 4, ['Your team calls', 'فريقك يتصل'], ['Reminder on Sunday', 'تذكير يوم الأحد']), label(g, -.35, .62, 2.8, 3, ['Saved in your CRM', 'يُحفظ في نظامك'], ['Name, request, history', 'الاسم والطلب والسجل'], { gold: 1 })];
    const cv = tube(g, [[-2.5, 4.55, .2], [-.6, 5.9, -.9], [1.5, 4.8, -1.2], [3.95, 3.4, -.6], [3.4, 1.6, 1.5]]), bs = [0, 1, 2].map(() => mesh(new T.SphereGeometry(.12, 20, 14), ballM, 0, 0, 0, g));
    return (t, dt, still) => { const c = still ? 9 : t % 13, k = c < 1.8 ? 1 : c < 3 ? 2 : c < 4.200 ? 3 : 4; if (k !== st.k) { st.k = k; ph.userData.go(); } [.3, 1.8, 7, 5.2].forEach((s, i) => { pop(lb[i], c > s && (still || c < 12.6) ? 1 : 0, dt, still); bob(lb[i], t, i); }); bs.forEach((b, i) => cv.getPointAt((t * .12 + i / 3) % 1, b.position)); };
  },
  // same desk, before and after
  mess(g, api) {
    box(g, M.white, 7.4, .26, 4.300, 0, 0, 0); g.children[0].position.y = .13; const lp = laptop(g); lp.scale.setScalar(.74); lp.position.set(.4, .26, -1.25);
    const st = { k: 4 }, ph = phone(g, st, .55); ph.position.set(-2.75, .27, .8); ph.rotation.set(-.12, .35, 0); box(g, M.blue, 1.75, .3, 1.35, 2.6, .26, 1.1);
    const names = [['Excel list', 'قائمة إكسل'], ['Invoice', 'فاتورة'], ['Notes', 'ملاحظات'], ['Call back?', 'معاودة الاتصال؟'], ['Order', 'طلب'], ['Old list', 'قائمة قديمة']];
    const ps = [...Array(18)].map((_, i) => { const q = slab(g, 1.15, 200, 150, c => { c.r(0, 0, 200, 150, 0, i % 4 === 3 ? K.soft : '#fff'); c.t(names[i % 6], 16, 40, 24, 650, K.ink); for (let j = 0; j < 4; j++) c.r(16, 62 + j * 20, [150, 168, 120, 90][j], 8, 4, K.line); }, { d: .015, r: .03, k: 1.2 }); const a = rnd() * 6.3, R = 1 + rnd() * 2.2; q.userData = { a: V(Math.cos(a) * R * 1.1, .7 + rnd() * 3.700, .4 + Math.sin(a) * R * .55 + .9), r: V((rnd() - .5) * 1.5, (rnd() - .5) * 1.2, (rnd() - .5) * 1.9), b: V(2.6, .6 + i * .045, 1.1) }; return q; });
    const bad = [label(g, -2.3, 5.5, 1.1, 'warn', ['7 messages waiting', '7 رسائل تنتظر'], ['Nobody has replied', 'لم يرد أحد'], { bad: 1 }), label(g, 2.05, 5.2, .6, 'warn', ['Customer lost', 'عميل ضائع'], ['Nobody called back', 'لم يتصل به أحد'], { bad: 1 }), label(g, .5, .95, 2.7, 'warn', ['3 different lists', '3 قوائم مختلفة'], ['Which one is right?', 'أيها الصحيح؟'], { bad: 1 })];
    const good = [label(g, -2.1, 4.3, 1, 'chat', ['Everyone gets a reply', 'رد على كل رسالة'], ['By AI or your team', 'من المساعد الذكي أو فريقك']), label(g, 2.1, 4.65, .2, 'clock', ['Nobody is forgotten', 'لا أحد يُنسى'], ['Reminders are set', 'التذكيرات جاهزة'], { blue: 1 }), label(g, .1, .95, 2.7, 'user', ['One customer list', 'قائمة عملاء واحدة'], ['Everyone sees the same', 'يراها الجميع'])];
    let m = 0, to = 0; api.mess = v => { to = v; st.k = v ? 4 : 1; ph.userData.go(); }; st.k = 1; ph.userData.go();
    return (t, dt, still) => { m = still ? to : m + (to - m) * (1 - Math.exp(-dt * 2.6)); ps.forEach((q, i) => { const u = smooth(m * 1.5 - i * .025), d = q.userData; q.position.lerpVectors(d.a, d.b, u); q.position.y += Math.sin(u * Math.PI) * 1.2 + (1 - u) * .1 * Math.sin(t + i); q.rotation.set(mix(d.r.x + .1 * Math.sin(t * .7 + i), -Math.PI / 2, u), mix(d.r.y, 0, u), mix(d.r.z, 0, u)); }); bad.forEach((l, i) => { pop(l, to < .5 ? 1 : 0, dt, still); bob(l, t, i); }); good.forEach((l, i) => { pop(l, to > .5 ? 1 : 0, dt, still); bob(l, t, i); }); };
  },
  ai(g) {
    const st = { k: 4 }, ph = phone(g, st, 1.25); ph.position.set(0, .05, 0); ph.rotation.set(-.04, -.2, 0);
    const lb = [label(g, -2.6, 4.75, .9, 'chat', ['Customer asks', 'العميل يسأل'], ['At any time', 'في أي وقت']), label(g, 2.75, 3.6, .9, 'check', ['AI answers', 'المساعد الذكي يجيب'], ['Using your information', 'من معلومات شركتك'], { blue: 1 }), label(g, -2.6, 1.35, .9, 'user', ['Hard question?', 'سؤال صعب؟'], ['It goes to your team', 'يُحوَّل إلى فريقك'])];
    return (t, dt, still) => { const c = still ? 9 : t % 11, k = c < 1.8 ? 1 : c < 3.2 ? 2 : c < 4.6 ? 3 : 4; if (k !== st.k) { st.k = k; ph.userData.go(); } [.4, 1.8, 5.6].forEach((s, i) => { pop(lb[i], c > s ? 1 : 0, dt, still); bob(lb[i], t, i); }); };
  },
  sales(g) {
    const B = new T.Group(); B.position.set(0, 2.95, 0); B.rotation.set(-.06, -.2, 0); g.add(B);
    slab(B, 7.2, 720, 500, c => { c.r(0, 0, 720, 500, 0, '#fff'); c.t(['Every deal, step by step', 'كل صفقة خطوة بخطوة'], 26, 48, 26, 650, K.ink); STAGES.forEach((s, i) => { c.r(20 + i * 172, 72, 162, 408, 14, K.soft); c.t(s, 36 + i * 172, 106, 20, 650, K.ink); }); }, { d: .2 });
    const px = i => (ar ? -1 : 1) * (-2.59 + i * 1.72), card = (s, blue) => slab(B, 1.44, 150, 74, c => { c.r(0, 0, 150, 74, 0, blue ? K.blue : '#fff'); c.f(s, 12, 32, 16.5, 650, blue ? '#fff' : K.ink, 126); c.t(['Next: call', 'التالي: اتصال'], 12, 56, 13.500, 400, blue ? '#fff' : K.grey); }, { r: .1, d: .1, k: 3 });
    const fixed = [[0, 1], [0, 2], [1, 1], [2, 1], [3, 1]].map(([c, r], i) => { const q = card(NAMES[i + 1]); q.userData = { ...q.userData, c, r }; return q; }), hot = card(['Salim', 'سالم'], 1), l = label(g, 1.9, .62, 2, 'bell', ['Reminder sent', 'أُرسل تذكير'], ['So no customer is missed', 'حتى لا يُنسى أي عميل'], { gold: 1 });
    return (t, dt, still) => { fixed.forEach(q => q.position.set(px(q.userData.c), .98 - q.userData.r * .92, .22)); const c = still ? 2 : (t * .42) % 5, a = Math.min(3, Math.floor(c)), u = a < 3 ? smooth((c - a - .45) / .5) : 0; hot.position.set(mix(px(a), px(Math.min(3, a + 1)), u), .98, .24 + Math.sin(u * Math.PI) * .9); hot.rotation.y = Math.sin(u * Math.PI) * .35; bob(l, t, 1); };
  },
  crm(g) {
    const W = slab(g, 4.9, 490, 500, c => { c.r(0, 0, 490, 500, 0, '#fff'); c.r(0, 0, 490, 128, 0, K.blue); c.r(26, 28, 72, 72, 36, '#fff'); c.i('user', 44, 46, 36, K.blue, 2.2); c.t(['Salim', 'سالم'], 118, 62, 30, 650, '#fff'); c.t(['Trading company', 'شركة تجارية'], 118, 92, 18, 400, '#fff');
      [[['Wants', 'الطلب'], ['20 office chairs', '20 كرسي مكتب']], [['Last message', 'آخر رسالة'], ['Today, on WhatsApp', 'اليوم عبر واتساب']], [['Handled by', 'المسؤول'], ['Sales team', 'فريق المبيعات']], [['Next step', 'الخطوة التالية'], ['Call on Sunday', 'اتصال يوم الأحد']]].forEach(([a, b], i) => { if (i === 3) c.r(16, 404, 458, 80, 14, K.soft); c.t(a, 32, 166 + i * 88, 16.5, 400, K.grey); c.t(b, 32, 194 + i * 88, 23, 600, i === 3 ? K.blue : K.ink); if (i < 2) c.r(32, 214 + i * 88, 426, 1.5, 0, K.line); }); }, { d: .2, k: 2.4 });
    W.position.set(0, 2.85, -.2); W.rotation.set(-.04, .16, 0);
    const src = [['chat', ['WhatsApp', 'واتساب'], -3.1, 5], ['mail', ['Email', 'البريد'], 3.1, 4.55], ['phone', ['Phone calls', 'المكالمات'], -3.15, 2.75], ['web', ['Website', 'الموقع'], 3.1, 1.9]].map(([i, s, x, y], n) => { const l = label(g, x, y, 1.1, i, s, null, { w: 2.3, blue: n % 2 }); const b = [0, 1].map(() => mesh(new T.SphereGeometry(.1, 16, 12), ballM, 0, 0, 0, g)); return { l, b, x, y }; });
    return t => src.forEach((s, i) => { bob(s.l, t, i); s.b.forEach((b, j) => { const u = (t * .35 + i * .23 + j * .5) % 1; b.position.set(mix(s.x * .75, 0, u), mix(s.y, 2.9, u) + Math.sin(u * 3.14) * .3, mix(1, .3, u)); b.scale.setScalar(Math.sin(u * Math.PI)); }); });
  },
  flow(g) {
    box(g, M.navy, 7.6, .34, 1.9, 0, 1.05, 0); box(g, M.light, 7.62, .1, .1, 0, 1.17, .96); [-3.2, -1.1, 1.1, 3.2].forEach(x => box(g, device.metal, .22, 1.05, 1.4, x, 0, 0)); const rs = [...Array(12)].map((_, i) => { const r = mesh(new T.CylinderGeometry(.13, .13, 1.8, 18), device.metal, -3.5 + i * .636, 1.36, 0, g); r.rotation.x = Math.PI / 2; return r; });
    const mc = new T.Group(); g.add(mc); box(mc, M.white, 2.3, .85, 2.3, 0, 3.05, 0); [-1.02, 1.02].forEach(x => { box(mc, M.white, .26, 1.7, .3, x, 1.4, 1); box(mc, M.white, .26, 1.7, .3, x, 1.4, -1); }); box(mc, M.blue, 2.36, .16, 2.36, 0, 3.86, 0);
    const pl = slab(mc, 1.9, 190, 60, c => { c.r(0, 0, 190, 60, 0, K.blue); c.t(['Your rules', 'قواعد عملك'], 30, 38, 23, 650, '#fff'); }, { d: .03, r: .06, k: 3 }); pl.position.set(0, 3.45, 1.2);
    const gear = (n, r) => { const s = new T.Shape(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, q = 6.2832 / n; [[0, r], [.22, r], [.32, r + .17], [.62, r + .17], [.72, r]].forEach(([f, R], j) => { const x = Math.cos(a + f * q) * R, y = Math.sin(a + f * q) * R; i || j ? s.lineTo(x, y) : s.moveTo(x, y); }); } s.closePath(); const h = new T.Path(); h.absarc(0, 0, r * .36, 0, 6.2832, true); s.holes.push(h); return extrude(s, .26, .03); };
    const a = mesh(gear(11, .62), M.light, -.42, 4.75, 0, mc), b = mesh(gear(8, .42), M.blue, .72, 4.62, 0, mc);
    const docs = [...Array(5)].map(() => { const q = new T.Group(), mk = ok => slab(q, 1.05, 105, 130, c => { c.r(0, 0, 105, 130, 0, ok ? K.blue : '#fff'); c.t(ok ? ['Done', 'تم'] : ['Request', 'طلب'], 12, 28, 18, 650, ok ? '#fff' : K.ink); if (ok) c.i('check', 24, 44, 58, '#fff', 3); else for (let j = 0; j < 4; j++) c.r(12, 46 + j * 18, [80, 70, 80, 46][j], 7, 3, K.line); }, { d: .05, r: .06, k: 3 }); q.userData = { a: mk(0), b: mk(1) }; g.add(q); return q; });
    const lb = [label(g, -2.5, 5.05, .7, 1, ['Request comes in', 'يصل الطلب'], ['Order, leave, invoice', 'طلب، إجازة، فاتورة'], { w: 2.7 }), label(g, 2.55, 4.45, .7, 3, ['Everyone is told', 'يُبلَّغ الجميع'], ['No chasing needed', 'دون ملاحقة'], { w: 2.7, blue: 1 }), label(g, 0, .5, 1.9, 2, ['Checked and approved', 'مراجعة واعتماد'], ['Automatically', 'تلقائيًا'], { w: 2.7 })];
    return t => { const d = ar ? -1 : 1; docs.forEach((q, i) => { const u = (t * .09 + i / 5) % 1, x = -3.7 + u * 7.4; q.position.set(x * d, 2.13, .1); q.rotation.y = .18; q.userData.a.visible = x < 0; q.userData.b.visible = x >= 0; q.scale.setScalar(smooth(u * 14) * smooth((1 - u) * 14) + .001); }); rs.forEach(r => { r.rotation.y = t * 2; }); a.rotation.z = t * .7; b.rotation.z = -t * 1; lb.forEach((l, i) => { l.position.x = l.userData.home.x * d; bob(l, t, i); }); };
  },
  data(g) {
    const R = slab(g, 5.4, 540, 420, c => { c.r(0, 0, 540, 420, 0, '#fff'); c.t(['Monthly sales report', 'تقرير المبيعات الشهري'], 28, 50, 27, 650, K.ink); c.t(['Sample figures', 'أرقام نموذجية'], 28, 78, 16, 400, K.grey); for (let i = 0; i < 5; i++) c.r(28, 130 + i * 58, 484, 1.5, 0, K.line); }, { d: .2 }); R.position.set(.6, 2.95, -.9); R.rotation.x = -.05;
    box(g, M.pale, 5.2, .2, 1.3, .6, .78, .1); const hs = [1, 1.45, 1.3, 2.05, 2.75], bars = hs.map((h, i) => { const b = mesh(rbox(.66, 1, .66).translate(0, .5, 0), i === 4 ? M.blue : i % 2 ? M.light : M.pale, 0, .98, .1, g); return b; }); box(g, M.white, 5.2, .78, 1.3, .6, 0, .1);
    const sh = [...Array(6)].map((_, i) => slab(g, 1.25, 180, 130, c => { c.r(0, 0, 180, 130, 0, '#fff'); c.r(0, 0, 180, 30, 0, K.blue); c.t(['Excel', 'إكسل'], 10, 22, 17, 650, '#fff'); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) c.r(8 + k * 56, 38 + r * 23, 52, 18, 2, K.soft); }, { d: .02, r: .04, k: 1.5 }));
    const lb = [label(g, -2.35, 5.3, .8, 'doc', ['Many Excel files', 'ملفات إكسل كثيرة'], ['Cleaned and joined', 'تُنظف وتُدمج'], { w: 2.8 }), label(g, 2.5, 5.55, .2, 'chart', ['One clear report', 'تقرير واحد واضح'], ['Always up to date', 'محدّث دائمًا'], { w: 2.8, gold: 1 })];
    return (t, dt, still) => { const d = ar ? -1 : 1, c = still ? 4 : t % 9; bars.forEach((b, i) => { b.position.x = .6 + d * (i - 2) * .98; b.scale.y = Math.max(.02, hs[i] * smooth((c - .6 - i * .35) / 1.2) * (1 - smooth((c - 8.3) / .6))); }); sh.forEach((s, i) => { const u = (t * .16 + i / 6) % 1; s.position.set(mix(-3.3, -1.4, u), mix(4.3 - (i % 3) * 1.1, 1.3, u) + Math.sin(u * 3.14) * .7, mix(1.9, .7, u)); s.rotation.set(-.2 - u, .5 - u, (i % 2 ? .3 : -.3) * (1 - u)); s.scale.setScalar(smooth(u * 6) * smooth((1 - u) * 5) + .001); }); lb.forEach((l, i) => bob(l, t, i)); };
  },
  consult(g) {
    const pts = [[-3.4, .12, 1.8], [-1.6, .12, 2.1], [-.9, .12, .4], [.8, .12, .1], [1.2, .12, -1.5], [3.200, .12, -1.7]], cv = tube(g, pts, M.blue, .13), ball = mesh(new T.SphereGeometry(.3, 28, 20), ballM, 0, 0, 0, g);
    const lb = [[.06, 1.5, ['Look at your work', 'ندرس عملك'], ['What takes time?', 'ما الذي يأخذ الوقت؟']], [.38, 2.5, ['Pick what helps', 'نختار المفيد'], ['Not everything needs AI', 'ليس كل شيء يحتاج إلى الذكاء الاصطناعي']], [.68, 3.4, ['Make a plan', 'نضع خطة'], ['Steps, cost, time', 'الخطوات والتكلفة والوقت']], [.97, 4.5, ['Build and support', 'ننفذ وندعم'], ['With your team', 'مع فريقك']]].map(([u, h, a, b], i) => { const p = cv.getPointAt(u); cyl(g, M.navy, .05, .05, h, p.x, 0, p.z, 12); cyl(g, i % 2 ? M.light : M.blue, .36, .42, .2, p.x, 0, p.z); return label(g, p.x + (i === 0 ? .75 : i === 3 ? -.6 : 0), h + .4, p.z + .05, i + 1, a, b, { w: 2.75, blue: i === 3 }); });
    return t => { cv.getPointAt((t * .1) % 1, ball.position); ball.position.y = .42; lb.forEach((l, i) => { l.scale.setScalar(1 + .015 * Math.sin(t * 1.5 + i)); }); };
  },
  industry(g, api) {
    const b = new T.Group(); g.add(b); b.position.y = .6; cyl(b, M.white, 3.7, 3.7, .26, 0, -.26, 0, 96); cyl(b, M.blue, 3.95, 3.95, .3, 0, -.58, 0, 96);
    [[-2.9, 1.4], [2.95, 1.3], [-2.6, -1.8]].forEach(([x, z]) => { const p = new T.Group(); p.position.set(x, 0, z); p.scale.setScalar(.82); b.add(p); cyl(p, M.navy, .05, .08, 1.45, 0, 0, 0, 10); for (let k = 0; k < 8; k++) { const l = mesh(new T.ConeGeometry(.15, .85, 5).scale(1, 1, .45).rotateZ(-Math.PI / 2 - .5).translate(.36, -.13, 0), M.light, 0, 1.47, 0, p); l.rotation.y = k * Math.PI / 4; } });
    const fit = { retail: .92, estate: .74, logistics: .9, education: .92, health: .95, office: .82 }, all = {}; let cur = 'retail'; for (const k in L) { const q = new T.Group(); L[k](q); q.position.z = -.35; q.scale.setScalar(.001); b.add(q); all[k] = q; }
    const txt = { retail: [['New order', 'طلب جديد'], ['Customer saved', 'حُفظ العميل']], estate: [['Viewing booked', 'حُجزت المعاينة'], ['Agent informed', 'أُبلغ الوكيل']], logistics: [['Order on the way', 'الطلب في الطريق'], ['Customer informed', 'أُبلغ العميل']], education: [['Admission question', 'سؤال عن القبول'], ['Parent answered', 'تم الرد']], health: [['Appointment set', 'حُدد الموعد'], ['Reminder sent', 'أُرسل تذكير']], office: [['Document approved', 'اعتُمد المستند'], ['Client informed', 'أُبلغ العميل']] };
    const o = { bell: 0 }, l = slab(g, 3, 312, 92, c => { c.r(0, 0, 312, 92, 0, K.blue); c.r(14, 18, 56, 56, 28, '#fff'); c.i('check', 28, 32, 28, K.blue, 2.8); c.f(txt[cur][0], 84, 42, 21, 650, '#fff', 212); c.f(txt[cur][1], 84, 68, 16, 400, '#fff', 212); }, { r: .2, m: M.blue }); l.position.set(1.7, 4.6, 1.6); l.userData.home = l.position.clone();
    api.industry = k => { cur = k; l.userData.home.y = { estate: 6, office: 5.7, health: 5.1 }[k] || 4.75; l.userData.go(); l.userData.s = 0; };
    return (t, dt, still) => { b.rotation.y = -.35 + .3 * Math.sin(t * .4); for (const k in all) { const q = all[k], to = k === cur ? fit[k] : .001; q.scale.setScalar(still ? to : mix(q.scale.x, to, 1 - Math.exp(-dt * 7))); q.visible = q.scale.x > .02; } pop(l, 1, dt, still); bob(l, t, 0); };
  },
  // the logo itself, solid
  logo(g) {
    const G = new T.Group(); g.add(G); G.scale.setScalar(1.22); cyl(G, M.white, 3, 3.05, .28, 0, 0, 0, 96); cyl(G, M.blue, 3.12, 3.12, .1, 0, 0, 0, 96);
    mesh(extrude(archShape(2.9, 3.9, .72), .7, .05), M.white, -1.02, .3, -.45, G); mesh(extrude(archShape(2.9, 4.05, .72), .8, .05), M.blue, 1.05, .3, -.35, G); [.8, 1.35, 1.95].forEach((h, i) => box(G, i === 1 ? M.blue : M.light, .36, h, .44, .55 + i * .47, .3, .1));
    const bits = [[1.95, 4.35, .44], [2.4, 4.8, .32], [2.05, 5.15, .28], [2.75, 5.35, .38]].map(([x, y, s]) => box(G, M.light, s, s, s, x - .1, y - .45, .1)); return t => { G.rotation.y = -.25 + .35 * Math.sin(t * .4); bits.forEach((b, i) => { b.rotation.y = t * .6 + i; }); };
  },
  steps(g, api) {
    const W = [['Understand', 'نفهم'], ['Identify', 'نحدد'], ['Design', 'نصمم'], ['Implement', 'ننفذ'], ['Improve', 'نطوّر']]; let hot = 0, man = false; api.step = i => { man = i >= 0; if (man) hot = i; };
    const S = W.map((w, i) => { const h = 1.2 + i * .68, q = new T.Group(); g.add(q); const b = box(q, M.white, 1.42, h, 2); const f = slab(q, 1.32, 132, 84, c => { c.x.textAlign = 'center'; c.x.fillStyle = K.blue; c.x.font = `700 40px ${FONT}`; c.x.fillText(i + 1, 66, 42); c.x.fillStyle = K.ink; c.x.font = `650 18px ${FONT}`; c.x.direction = ar ? 'rtl' : 'ltr'; c.x.fillText(L2(w), 66, 72); }, { d: .001, r: .02, k: 3 }); f.children[0].visible = false; f.position.set(0, h - .5, 1.012); return { q, b, h, f }; });
    const ball = mesh(new T.SphereGeometry(.36, 32, 24), M.blue, 0, 0, 0, g), flag = label(g, 0, 0, 0, 'check', ['Running for you', 'يعمل لأجلك'], null, { w: 2.2, blue: 1 }); let x = 0;
    return (t, dt, still) => { const d = ar ? -1 : 1; if (!man) hot = still ? 4 : Math.floor((t * .55) % 5.8) % 5; const c = Math.min(4, hot); x += (c - x) * (still ? 1 : 1 - Math.exp(-dt * 5)); S.forEach((s, i) => { s.q.position.set(d * (i - 2) * 1.5, 0, 0); s.b.material = i <= c ? (i === c ? M.light : M.pale) : M.white; }); const a = Math.floor(x), u = x - a, h = mix(S[a].h, S[Math.min(4, a + 1)].h, smooth(u)); ball.position.set(d * (x - 2) * 1.5, h + .37 + Math.sin(u * Math.PI) * .7, 0); flag.position.set(d * (x - 2) * 1.32, h + 1.5, .2); pop(flag, c === 4 ? 1 : 0, dt, still); };
  },
  contact(g) {
    const C = slab(g, 4.3, 430, 430, c => { c.r(0, 0, 430, 430, 0, '#fff'); c.r(0, 0, 430, 104, 0, K.navy); c.t(['Free consultation', 'استشارة مجانية'], 28, 66, 30, 650, '#fff'); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const on = r === 1 && k === 3; c.r(26 + k * 65, 126 + r * 72, 54, 58, 12, on ? K.blue : K.soft); if (on) c.i('check', 26 + k * 65 + 11, 126 + r * 72 + 13, 32, '#fff', 3.2); } }, { d: .3 }); C.position.set(.55, 2.7, -.4); C.rotation.set(-.06, -.22, 0); [-1.2, 1.2].forEach(x => { const r = mesh(new T.TorusGeometry(.26, .07, 12, 30), device.metal, x, 2.15, -.1, C); r.rotation.y = Math.PI / 2; });
    const E = new T.Group(); g.add(E); box(E, M.white, 2.5, 1.65, .2, 0, -.82, 0); const f = new T.Shape(); f.moveTo(-1.2, .78); f.lineTo(1.2, .78); f.lineTo(0, -.2); f.closePath(); mesh(extrude(f, .05, .02), M.light, 0, 0, .1, E); mesh(new T.SphereGeometry(.24, 24, 16), M.blue, 1.2, .8, .15, E);
    const l = label(g, -1.6, 4.9, .9, 'phone', ['We call you back', 'نتصل بك'], ['No cost for the first talk', 'اللقاء الأول مجاني']); return t => { E.position.set(-2.2, 1.55 + .12 * Math.sin(t * 1.2), 1.7); E.rotation.set(-.1, .35 + .08 * Math.sin(t), -.08); bob(l, t, 1); };
  }
};

window.show3d = function (canvas, views, ready) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); R.setClearColor(0, 0); R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.42; R.setScissorTest(true);
  const tent = new T.Scene(), panel = (c, i, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); tent.add(m); };
  tent.background = new T.Color(0x66655f); panel(0xffffff, 9, 6, 3, [0, 7, 2]); panel(0xffffff, 5, 2, 7, [-7, 2, 3]); panel(0xffe6c4, 5, 2, 7, [7, 1, -3]); panel(0xffffff, 3, 7, .7, [2, 2, 8]); panel(0x1c1b19, 1, 16, 16, [0, -7, 0]);
  const env = new T.PMREMGenerator(R).fromScene(tent, .03).texture, api = {}, cam = new T.PerspectiveCamera(26, 1, .5, 120), TAN = Math.tan(13 * Math.PI / 180);
  const list = views.map(el => ({ el, k: el.dataset.v, dark: el.dataset.dark !== undefined, rot: 0, vel: 0, st: null }));
  const make = q => { const S = new T.Scene(), g = new T.Group(); S.environment = env; S.add(g); const l = new T.DirectionalLight(0xffffff, 2.300); l.position.set(-3, 15, 5.5); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.normalBias = .03; l.shadow.radius = 6; Object.assign(l.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, far: 50 }); const rim = new T.DirectionalLight(0xfff0dc, 1.8); rim.position.set(7, 4, -7); const f = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new T.ShadowMaterial({ color: THEME.dark, opacity: q.dark ? .42 : .17 })); f.receiveShadow = true; shades.push(f.material); S.add(l, rim, f); q.st = { S, g, up: VIEW[q.k](g, api) }; ready?.(q.k, api); };
  let W = 0, H = 0, pr = 1, px = 0, py = 0, ex = 0, ey = 0, slow = 0, time = 0, cap = innerWidth < 700 ? 1.6 : 1.75;
  const size = () => { pr = Math.min(devicePixelRatio || 1, cap); R.setPixelRatio(pr); R.setSize(W, H, false); };
  list.forEach(q => { let x = null; q.el.onpointerdown = e => { x = e.clientX; q.el.setPointerCapture(e.pointerId); }; q.el.onpointermove = e => { if (x !== null) { q.vel = (e.clientX - x) * .006; q.rot += q.vel; x = e.clientX; } }; q.el.onpointerup = q.el.onpointercancel = () => { x = null; }; });
  theme(window.THEME);
  // build the first two at once so the hero is ready; the rest just before they are needed
  list.slice(0, 2).forEach(make);
  return {
    api, theme, warm() { const q = list.find(v => !v.st); if (q) make(q); return !!q; }, pointer(x, y) { px = x; py = y; }, lang(v) { ar = v; redraw.forEach(f => f()); },
    draw(dt, still) {
      const w = canvas.clientWidth, h = canvas.clientHeight, top = canvas.offsetTop; if (w !== W || h !== H) { W = w; H = h; size(); } if (!still) time += dt;
      if (dt > .036) slow++; else slow = Math.max(0, slow - 1); if (slow > 60 && cap > .9) { cap *= .8; slow = 0; size(); }
      ex += (px - ex) * .06; ey += (py - ey) * .06; R.setScissor(0, 0, W, H); R.setViewport(0, 0, W, H); R.clear();
      for (const q of list) {
        const b = q.el.getBoundingClientRect(), r = { left: b.left, width: b.width, height: b.height, top: b.top - top, bottom: b.bottom - top }; if (r.bottom < -40 || r.top > H + 40 || !r.width) continue; if (!q.st) make(q);
        const a = r.width / r.height, d = Math.max(3.45 / TAN, 4.55 / TAN / a) * (innerWidth > 900 ? 1.32 : 1.06), s = clamp((r.top + r.height / 2 - H / 2) / H, -1, 1); q.vel *= .92; if (!still) q.rot += q.vel * .3 - q.rot * .012;
        q.st.g.rotation.y = q.rot + (still ? 0 : ex * .1 + s * .35); q.st.up(time, dt, still);
        cam.aspect = a; cam.position.set(0, 3 + d * (.13 + (still ? 0 : s * .06 - ey * .02)), d); cam.lookAt(0, 2.85, 0); cam.near = Math.max(.5, d - 12); cam.far = d + 40; cam.updateProjectionMatrix();
        const y = H - r.bottom; R.setViewport(r.left, y, r.width, r.height); R.setScissor(r.left, y, r.width, r.height); R.render(q.st.S, cam); if (!q.live) { q.live = true; q.el.classList.add('live'); }
      }
    }
  };
};
}
