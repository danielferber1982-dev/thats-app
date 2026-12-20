// Parametrisches Massenmodell des Hauses (Thats App)
// Grundlage: Bauantragspläne 1:100 / Lageplan 1:500
// Koordinaten der Pläne: px = Richtung Nord (0 = Südgiebel Haus), py = Richtung West (0 = Ostfassade),
// h = Höhe über EFH ±0.00 = 296,05 m NN. three.js: x = Ost, y = oben, z = Süd.

export const D = {
  L: 10.915, B: 7.79,            // Hauptbaukörper Nord-Süd / Ost-West (Außenmaß)
  eave: 3.46, ridge: 7.79,       // Wand/Dach-Schnittpunkt Traufe, First (48°)
  k: Math.tan(48 * Math.PI / 180),
  bay: { x0: 4.0, x1: 10.54, y1: 11.79, ridge: 7.09 }, // Zwerchgiebel West
  ovE: 0.6, ovG: 0.3, t: 0.25,   // Überstand Traufe / Ortgang, Dachstärke
  base: -0.3, cellar: -3.3,
};

export function build(THREE, opt = {}) {
  const P = (x, y, h) => new THREE.Vector3(-y, h, -x);
  const root = new THREE.Group();
  const groups = {};
  const grp = n => groups[n] || (groups[n] = Object.assign(new THREE.Group(), { name: n }), root.add(groups[n]), groups[n]);

  const M = {};
  const mat = (n, c, o = {}) => M[n] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide, name: n, ...o });
  mat('putz', 0xf2efe8); mat('holz', 0x8e857a); mat('dach', 0x3a3f46, { roughness: 0.55, metalness: 0.3 });
  mat('glas', 0x1f2c38, { roughness: 0.15, metalness: 0.4 }); mat('tor', 0x4a4e54, { roughness: 0.5 });
  mat('beton', 0xb8b4ab); mat('gruen', 0x7f9e5c); mat('rasen', 0x9fbb7c); mat('wiese', 0xb3c79a); mat('grenze', 0x6a3d8f); mat('pflaster', 0xc4beb2);
  mat('strasse', 0x5a5d61); mat('stahl', 0x2d3136, { metalness: 0.6, roughness: 0.4 }); mat('kamin', 0x6d6a66);

  // Mesh aus konvexen Polygonen (Plankoordinaten)
  function polys(list, m, g, name) {
    const pos = [];
    for (const p of list) for (let i = 1; i < p.length - 1; i++)
      for (const v of [p[0], p[i], p[i + 1]]) { const q = P(...v); pos.push(q.x, q.y, q.z); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, M[m]); mesh.name = name || m;
    mesh.castShadow = mesh.receiveShadow = true; grp(g).add(mesh); return mesh;
  }
  // Prisma: Polygon (Liste [x,y,h]) um Vektor d verschoben
  function prism(poly, d, m, g, name) {
    const top = poly.map(v => [v[0] + d[0], v[1] + d[1], v[2] + d[2]]);
    const f = [poly, top.slice().reverse()];
    for (let i = 0; i < poly.length; i++) { const j = (i + 1) % poly.length; f.push([poly[i], poly[j], top[j], top[i]]); }
    return polys(f, m, g, name);
  }
  const box = (x0, x1, y0, y1, z0, z1, m, g, n) => prism([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, z1 - z0], m, g, n);
  // Profil in (y,h)-Ebene entlang x extrudieren
  const extX = (prof, x0, x1, m, g, n) => prism(prof.map(([y, h]) => [x0, y, h]), [x1 - x0, 0, 0], m, g, n);
  const extY = (prof, y0, y1, m, g, n) => prism(prof.map(([x, h]) => [x, y0, h]), [0, y1 - y0, 0], m, g, n);
  const slab = (pts, t, m, g, n) => prism(pts, [0, 0, t], m, g, n);
  const winY = (y, x0, x1, z0, z1, m = 'glas') => polys([[[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]], m, 'fenster');
  const winX = (x, y0, y1, z0, z1, m = 'glas') => polys([[[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]]], m, 'fenster');

  const { L, B, eave, ridge, k, bay, ovE, ovG, t, base, cellar } = D;
  const hE = eave - ovE * k; // Traufkante 2,79

  // --- Hauptbaukörper mit Giebeln
  extX([[0, base], [B, base], [B, eave], [B / 2, ridge], [0, eave]], 0, L, 'putz', 'haus', 'Hauptbaukoerper');
  // --- Zwerchgiebel West (Wohnen/Schlafen)
  extY([[bay.x0, base], [bay.x1, base], [bay.x1, eave], [(bay.x0 + bay.x1) / 2, bay.ridge], [bay.x0, eave]], B / 2, bay.y1, 'putz', 'haus', 'Zwerchgiebel');
  // --- Satteldach 48°
  const xa = -ovG, xb = L + ovG;
  slab([[xa, -ovE, hE], [xb, -ovE, hE], [xb, B / 2, ridge], [xa, B / 2, ridge]], t, 'dach', 'dach', 'Dach Ost');
  slab([[xa, B / 2, ridge], [xb, B / 2, ridge], [xb, B + ovE, hE], [xa, B + ovE, hE]], t, 'dach', 'dach', 'Dach West');
  // --- Zwerchgiebeldach mit Kehlen
  const cx = (bay.x0 + bay.x1) / 2, ys = B / 2 + (ridge - bay.ridge) / k, ye = bay.y1 + ovG;
  const xs = bay.x0 - ovE, xn = bay.x1 + ovE;
  slab([[cx, ys, bay.ridge], [cx, ye, bay.ridge], [xs, ye, hE], [xs, ys + (cx - xs), hE]], t, 'dach', 'dach', 'Zwerchdach Sued');
  slab([[cx, ys, bay.ridge], [xn, ys + (xn - cx), hE], [xn, ye, hE], [cx, ye, bay.ridge]], t, 'dach', 'dach', 'Zwerchdach Nord');
  // --- Schleppgaube Ost (B 3,99, DN 25°)
  const g0 = 3.95, g1 = 8.0, gf = 4.95, k25 = Math.tan(25 * Math.PI / 180);
  const gy = (gf - eave) / (k - k25), gh = gf + gy * k25;
  extX([[0, eave], [0, gf], [gy, gh + 0.01], [gy, gh - 0.4]], g0, g1, 'holz', 'haus', 'Gaube');
  slab([[g0 - 0.2, -0.35, gf - 0.35 * k25], [g1 + 0.2, -0.35, gf - 0.35 * k25], [g1 + 0.2, gy + 0.1, gh + 0.1 * k25], [g0 - 0.2, gy + 0.1, gh + 0.1 * k25]], 0.18, 'dach', 'dach', 'Gaubendach');
  // --- Kamin
  box(6.75, 7.25, 6.75, 7.25, 5.0, 8.3, 'kamin', 'dach', 'Kamin');

  // --- Keller
  box(0, L, 0, B, cellar, base, 'beton', 'keller', 'Keller');
  box(bay.x0, bay.x1, B, bay.y1, cellar, base, 'beton', 'keller', 'Keller West');

  // --- Doppelgarage mit begrüntem Flachdach
  box(-11.99, -5.0, 0, 8.99, base, 2.72, 'holz', 'garage', 'Garage');
  box(-11.84, -5.15, 0.15, 8.84, 2.72, 2.80, 'gruen', 'garage', 'Gruendach');
  // --- Freisitz: Wände Ost/West + Pergola
  box(-5.0, 0, 0.85, 1.05, base, 2.6, 'holz', 'garage', 'Freisitz Ost');
  box(-5.0, 0, 7.4, 7.6, base, 2.6, 'holz', 'garage', 'Freisitz West');
  for (let y = 1.15; y < 7.4; y += 0.52) box(-5.0, 0, y, y + 0.08, 2.42, 2.62, 'holz', 'garage', 'Pergola');
  // --- Vordach Eingang
  box(8.3, L + 0.05, -1.2, 0, 2.5, 2.65, 'stahl', 'haus', 'Vordach');

  // --- Fenster und Türen
  const e = -0.03;
  winY(e, 1.07, 2.14, 1.40, 2.15); winY(e, 3.53, 4.38, 0.66, 1.88); winY(e, 4.49, 5.56, 0.66, 1.88);
  winY(e, 6.41, 7.48, 1.20, 1.94); winY(e, 8.55, 9.60, -0.25, 2.10);
  winY(e, 4.49, 5.51, 3.85, 4.75); winY(e, 6.37, 7.44, 3.85, 4.75);
  winX(L + 0.03, 2.48, 5.19, 1.35, 2.10); winX(L + 0.03, 2.55, 3.66, 2.70, 4.74); winX(L + 0.03, 4.18, 5.26, 2.70, 4.74);
  winX(bay.x1 + 0.03, 8.7, 10.7, 1.35, 2.0);
  winX(-0.03, 2.1, 3.1, 2.70, 5.0); winX(-0.03, 4.7, 5.7, 2.70, 5.0);
  winX(bay.x0 - 0.03, 9.1, 11.2, -0.05, 2.10);
  winY(bay.y1 + 0.03, 6.02, 8.44, 0.27, 2.47); winY(bay.y1 + 0.03, 6.10, 8.45, 3.10, 5.41);
  winY(B + 0.03, 0.7, 3.4, -0.05, 2.4);
  { const yA = 3.895 + (ridge - 5.1) / k, yB = 3.895 + (ridge - 4.2) / k, o = t + 0.02;
    polys([[[1.5, yA, 5.1 + o], [2.66, yA, 5.1 + o], [2.66, yB, 4.2 + o], [1.5, yB, 4.2 + o]]], 'glas', 'fenster', 'Dachfenster'); }
  winY(e, -10.92, -5.9, -0.1, 2.05, 'tor'); winY(9.02, -8.68, -6.26, -0.05, 2.0, 'tor');
  winY(0.82, -4.57, -1.8, 1.3, 2.1); winY(0.82, -1.25, -0.3, -0.2, 2.2);
  winY(7.63, -4.6, -2.0, 1.45, 2.1);

  // --- Gelände (Höhenfeld) mit Kellerabgang Nord und Lichthof West
  const X0 = -12.0, X1 = 14.3, Y0 = -6.0, Y1 = 21.2;
  const z = (x, y) => y < -6 ? -0.55 : y < 0 ? -0.55 + 0.25 * (y + 6) / 6 : y < 15 ? -0.30 + 0.25 * y / 15 : y < 20.2 ? -0.05 + 1.55 * (y - 15) / 5.2 : 1.56;
  const holes = [[L, 12.1, 0.3, 7.0], [5.6, 9.0, bay.y1, 13.2]];
  const brk = (a, b, s, extra) => [...new Set([...Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(3)), ...extra])].sort((p, q) => p - q);
  const xsG = brk(X0, X1, 0.5, [L, 12.1, 5.6, 9.0, -40, -30, -22, -17, -14, 16, 19, 24, 32, 40]);
  const ysG = brk(Y0, Y1, 0.5, [0.3, 7.0, 0, bay.y1, 13.2, 15, 20.2, 24, 32, 45]);
  const gp = [], gu = [];
  for (let i = 0; i < xsG.length - 1; i++) for (let j = 0; j < ysG.length - 1; j++) {
    const a = xsG[i], b = xsG[i + 1], c = ysG[j], d = ysG[j + 1], mx = (a + b) / 2, my = (c + d) / 2;
    if (holes.some(([h0, h1, h2, h3]) => mx > h0 && mx < h1 && my > h2 && my < h3)) continue;
    const q = [[a, c, z(a, c)], [b, c, z(b, c)], [b, d, z(b, d)], [a, d, z(a, d)]];
    (mx > X0 && mx < X1 && my < Y1 ? gp : gu).push(q);
  }
  const ground = polys(gp, 'rasen', 'gelaende', 'Grundstueck'); ground.castShadow = false;
  polys(gu, 'wiese', 'umgebung', 'Umgebung').castShadow = false;
  // Grundstücksgrenze (vereinfacht als Rechteck)
  const lim = (x0, x1, y0, y1) => { const n = 24; for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 0.5) / n;
    const A = [x0 + (x1 - x0) * f0, y0 + (y1 - y0) * f0], Bp = [x0 + (x1 - x0) * f1, y0 + (y1 - y0) * f1];
    const w = 0.06, dx = Bp[0] - A[0], dy = Bp[1] - A[1], l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
    polys([[[A[0] - nx, A[1] - ny, z(...A) + 0.05], [Bp[0] - nx, Bp[1] - ny, z(...Bp) + 0.05], [Bp[0] + nx, Bp[1] + ny, z(...Bp) + 0.05], [A[0] + nx, A[1] + ny, z(...A) + 0.05]]], 'grenze', 'gelaende', 'Grenze'); } };
  lim(X0, X1, Y0 + 0.1, Y0 + 0.1); lim(X1, X1, Y0, Y1); lim(X1, X0, Y1 - 0.1, Y1 - 0.1); lim(X0 + 0.05, X0 + 0.05, Y1, Y0);
  // Zufahrt + Weg zum Eingang (folgen dem Gelände)
  const pave = (x0, x1, y0, y1) => polys([[[x0, y0, z(x0, y0) + 0.03], [x1, y0, z(x1, y0) + 0.03], [x1, y1, z(x1, y1) + 0.03], [x0, y1, z(x0, y1) + 0.03]]], 'pflaster', 'gelaende', 'Pflaster');
  pave(-12.0, -5.0, -6.0, 0); pave(8.3, 10.9, -6.0, 0); pave(-5.0, 0, 0, 7.4); pave(0, 4.0, B, 9.8);
  // Umgebung: Straße Ost, Weg West
  polys([[[-40, -6.02, -0.53], [40, -6.02, -0.53], [40, -12.5, -0.53], [-40, -12.5, -0.53]]], 'strasse', 'umgebung', 'Strasse');
  // Kellerabgang Nord: Stützwände, Treppe, Podest, Geländer
  const cf = -2.78;
  box(12.1, 12.3, 0.1, 7.2, cf - 0.2, -0.2, 'beton', 'keller', 'Stuetzwand');
  box(L, 12.3, 0.1, 0.3, cf - 0.2, -0.25, 'beton', 'keller', 'Stuetzwand');
  box(L, 12.3, 7.0, 7.2, cf - 0.2, -0.2, 'beton', 'keller', 'Stuetzwand');
  const n = 14, rise = (-0.3 - cf) / n, run = (3.7 - 0.45) / n;
  for (let i = 0; i < n; i++) box(L, 12.1, 0.45 + i * run, 3.7, cf - 0.1, -0.3 - (i + 1) * rise, 'beton', 'keller', 'Kellertreppe');
  box(L, 12.1, 3.7, 7.0, cf - 0.1, cf, 'beton', 'keller', 'Podest');
  box(12.17, 12.23, 0.1, 7.2, 0.85, 0.92, 'stahl', 'keller', 'Gelaender');
  for (let y = 0.15; y <= 7.2; y += 1.0) box(12.17, 12.23, y, y + 0.05, -0.2, 0.9, 'stahl', 'keller', 'Gelaender');
  // Lichthof West
  box(5.4, 9.2, 13.2, 13.4, -1.6, 0.05, 'beton', 'keller', 'Lichthof');
  box(5.4, 5.6, bay.y1, 13.4, -1.6, 0.05, 'beton', 'keller', 'Lichthof');
  box(9.0, 9.2, bay.y1, 13.4, -1.6, 0.05, 'beton', 'keller', 'Lichthof');
  box(5.6, 9.0, bay.y1, 13.2, -1.7, -1.6, 'beton', 'keller', 'Lichthof Boden');

  if (opt.northArrow !== false) {
    const g = grp('nordpfeil');
    const s = new THREE.Shape(); s.moveTo(0, 2.2); s.lineTo(1, -1.2); s.lineTo(0, -0.5); s.lineTo(-1, -1.2); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0xc0392b, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.copy(P(18, -9, -0.55)); g.add(m);
  }
  return { root, groups, materials: M, P };
}
