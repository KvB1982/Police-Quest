// Blaulicht über Möwenbrück – das eigene Gesicht der wichtigen Gebäude: Rathaus, Bahnhof, Feuerwache, Krankenhaus, Schule …
// neuesHaus (js/hausfassade.js) baut zuerst das normale Haus; hier kommt dazu, woran man es von Weitem erkennt.
// Alles ist aus einfachen Formen und landet in denselben großen Formen wie die übrige Stadt. Alle Gebäude sind ausgedacht.
//
// Gebaut wird immer an einer Seite des Hauses: q = nach rechts (0 = Mitte der Seite), y = hoch, v = von der Wand nach außen.
import * as THREE from 'three';

const C = hex => new THREE.Color(hex);
const HELL = C('#ded3bf'), WEISS = C('#f4f2ec'), STAHL = C('#59626a'), ZINK = C('#8b9299'), GLAS = C('#3a5468'), GOLD = C('#e2b53a'), SCHWARZ = C('#1c1f22'), HOLZ = C('#5a3a26'), KUPFER = C('#5f9484'), ROT = C('#c0322a'), BLAU = C('#1f5fa8'), STEIN = C('#a9a398');
const uv = [0.01, 0.02, 0.01, 0.02];

// Werkzeug für eine Seite: 's' = vorn (z+), 'n' = hinten, 'o' = Osten, 'w' = Westen
function seite(h, e, wo) {
  const b = h.b / 2, t = h.t / 2;
  const P = { s: (q, y, v) => [q, y, t + v], n: (q, y, v) => [-q, y, -t - v], o: (q, y, v) => [b + v, y, -q], w: (q, y, v) => [-b - v, y, q] }[wo];
  const W = {
    P, lang: wo === 's' || wo === 'n' ? h.b : h.t,
    // Klotz von (q1, y1, v1) bis (q2, y2, v2); ziel = in welche Form er kommt (fest = immer zu sehen, nah = nur in der Nähe)
    k(q1, y1, v1, q2, y2, v2, f, ziel = e.fest) { const a = P(q1, 0, v1), c = P(q2, 0, v2); ziel.kiste(Math.min(a[0], c[0]), y1, Math.min(a[2], c[2]), Math.max(a[0], c[0]), y2, Math.max(a[2], c[2]), f); },
    // derselbe Klotz, aber gemauert wie das Haus
    mauer(q1, y1, v1, q2, y2, v2, f) { const a = P(q1, 0, v1), c = P(q2, 0, v2); e.glatt(); e.wand.kisteUV(Math.min(a[0], c[0]), y1, Math.min(a[2], c[2]), Math.max(a[0], c[0]), y2, Math.max(a[2], c[2]), f || e.farbe); },
    // flache Tafel
    q(q1, y1, q2, y2, v, f, ziel = e.fest) { ziel.quad(P(q1, y1, v), P(q2, y1, v), P(q2, y2, v), P(q1, y2, v), f, ...uv); },
    // Rundbogen-Fläche (Rechteck mit Halbkreis darauf): Mitte q, halbe Breite r, von yu bis yo (dort beginnt der Bogen)
    bogen(q, r, yu, yo, v, f, ziel = e.fest, n = 12) { W.q(q - r, yu, q + r, yo, v, f, ziel); for (let i = 0; i < n; i++) { const a = Math.PI * i / n, c = Math.PI * (i + 1) / n; ziel.drei(P(q, yo, v), P(q + Math.cos(a) * r, yo + Math.sin(a) * r, v), P(q + Math.cos(c) * r, yo + Math.sin(c) * r, v), f); } },
    scheibe(q, y, r, v, f, ziel = e.fest, n = 20) { for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n, c = 2 * Math.PI * (i + 1) / n; ziel.drei(P(q, y, v), P(q + Math.cos(a) * r, y + Math.sin(a) * r, v), P(q + Math.cos(c) * r, y + Math.sin(c) * r, v), f); } },
    // eine Uhr: goldener Ring, helles Blatt, zwölf Striche, Zeiger auf zehn nach zehn
    uhr(q, y, r, v) {
      W.scheibe(q, y, r * 1.13, v, GOLD); W.scheibe(q, y, r, v + 0.03, C('#f7f3e6'), e.glas);
      const strich = (w, r1, r2, d) => { const s = Math.sin(w), c = Math.cos(w), p = (a, o) => P(q + s * a + c * o, y + c * a - s * o, v + 0.06); e.fest.quad(p(r1, d), p(r2, d), p(r2, -d), p(r1, -d), SCHWARZ, ...uv); };
      for (let i = 0; i < 12; i++) strich(i * Math.PI / 6, r * 0.8, r * 0.95, r * 0.035); strich(-Math.PI / 3 + 0.09, 0, r * 0.5, r * 0.05); strich(Math.PI / 3, 0, r * 0.75, r * 0.035);
    },
    // Schriftzug aus dem Schilderbild (Zeile nr)
    schild(q, y, breit, hoch, v, nr) { const [u1, v1, u2, v2] = e.zeile(nr); W.k(q - breit / 2 - 0.08, y - hoch / 2 - 0.08, v - 0.12, q + breit / 2 + 0.08, y + hoch / 2 + 0.08, v - 0.01, STAHL); e.schrift.quad(P(q - breit / 2, y - hoch / 2, v), P(q + breit / 2, y - hoch / 2, v), P(q + breit / 2, y + hoch / 2, v), P(q - breit / 2, y + hoch / 2, v), WEISS, u1, v1, u2, v2); },
    // Glasfläche mit Rahmen und Sprossen; leuchtet abends
    glasfront(q1, y1, q2, y2, v, feldB, feldH, f = STAHL) { W.q(q1, y1, q2, y2, v, GLAS, e.glas); const n = Math.max(1, Math.round((q2 - q1) / feldB)), m = Math.max(1, Math.round((y2 - y1) / feldH)); for (let i = 0; i <= n; i++) { const q = q1 + (q2 - q1) * i / n; W.k(q - 0.05, y1, v - 0.02, q + 0.05, y2, v + 0.08, f); } for (let i = 0; i <= m; i++) { const y = y1 + (y2 - y1) * i / m; W.k(q1, y - 0.05, v - 0.02, q2, y + 0.05, v + 0.08, f); } },
    fahne(q, y, v, farben) { W.k(q - 0.04, y, v, q + 0.04, y + 0.08, v + 2.2, WEISS, e.nah); for (let i = 0; i < farben.length; i++) { const y2 = y - i * 0.5, a = P(q, y2, v + 0.4), b = P(q, y2, v + 2.0), c = P(q, y2 - 0.5, v + 2.0), d = P(q, y2 - 0.5, v + 0.4); e.nah.quad(a, d, c, b, farben[i], ...uv); } },
  };
  return W;
}

const BAUEN = {
  // Das Rathaus: ein Vorbau mit Treppengiebel, drei Torbögen und Balkon, gemauerte Streifen an der Fassade, Uhren am Turm
  Rathaus(h, e) {
    const S = seite(h, e, 's'), H = h.h, V = 0.9;
    for (let q = -26; q <= 26; q += 5.27) if (Math.abs(q) > 9) S.mauer(q - 0.35, 0.4, 0, q + 0.35, H - 0.45, 0.22);
    S.k(-29, 3.42, 0, 29, 3.62, 0.3, HELL);
    S.mauer(-8, 0, -0.2, 8, H, V);
    for (let i = 0; i < 5; i++) { const b = 8 * (1 - i / 5.4), y = H + i * 1.7; S.mauer(-b, y, -0.5, b, y + 1.7, V); S.k(-b - 0.12, y + 1.7, -0.6, b + 0.12, y + 1.84, V + 0.1, HELL); }
    for (const q of [-5.2, 0, 5.2]) {
      const m = q === 0; S.bogen(q, 1.55, 0.3, 2.7, V + 0.03, HELL); S.bogen(q, 1.25, 0.3, 2.7, V + 0.06, m ? HOLZ : GLAS, m ? e.fest : e.glas);
      if (m) { S.q(-0.03, 0.3, 0.03, 3.9, V + 0.09, SCHWARZ); for (const s of [-0.22, 0.22]) S.k(s - 0.04, 1.4, V + 0.06, s + 0.04, 1.75, V + 0.14, GOLD); } else for (const s of [-0.42, 0.42]) S.q(q + s - 0.04, 0.3, q + s + 0.04, 3.6, V + 0.09, WEISS);
      S.bogen(q, 1.3, 5.2, 8.6, V + 0.03, HELL); S.bogen(q, 1.05, 5.35, 8.6, V + 0.06, GLAS, e.glas); S.q(q - 0.04, 5.35, q + 0.04, 9.6, V + 0.09, WEISS); for (const y of [6.6, 8.1]) S.q(q - 1.05, y, q + 1.05, y + 0.08, V + 0.09, WEISS);
      S.q(q - 0.75, 10.6, q + 0.75, 12.3, V + 0.03, HELL); S.q(q - 0.55, 10.75, q + 0.55, 12.15, V + 0.06, GLAS, e.glas); S.q(q - 0.04, 10.75, q + 0.04, 12.15, V + 0.09, WEISS);
    }
    S.k(-2.6, 0, V, 2.6, 0.16, V + 0.9, STEIN); S.k(-2.2, 0.16, V, 2.2, 0.32, V + 0.5, STEIN);
    S.k(-7.4, 4.95, V, 7.4, 5.15, V + 0.9, HELL); S.k(-7.4, 6.0, V + 0.82, 7.4, 6.08, V + 0.9, SCHWARZ, e.nah); for (let q = -7.35; q <= 7.4; q += 0.3) S.k(q, 5.15, V + 0.84, q + 0.04, 6.0, V + 0.88, SCHWARZ, e.nah);
    S.schild(0, 4.45, 5.4, 0.55, V + 0.14, e.namen.Rathaus);
    S.uhr(0, H + 3.0, 1.35, V + 0.04);
    for (const q of [-6.6, 6.6]) S.fahne(q, 9.9, V, q < 0 ? [WEISS, ROT] : [BLAU, WEISS, BLAU]);
    // der Turm: Uhren auf allen vier Seiten, helle Bänder, vier Ecktürmchen
    const [tx, tz, tb, th] = [h.turm[0] - h.x, h.turm[1] - h.z, h.turm[2], h.turm[3]], a = tb / 2, T = { b: tb, t: tb };
    const EE = { ...e, fest: rueck(e.fest, tx, tz), glas: rueck(e.glas, tx, tz), schrift: e.schrift };
    for (const w of ['s', 'n', 'o', 'w']) { const t = seite(T, EE, w); t.q(-2.3, th - 7.2, 2.3, th - 2.6, 0.04, e.farbeWand); t.uhr(0, th - 4.9, 1.8, 0.08); }
    for (const y of [th - 8, th - 1.4]) EE.fest.kiste(-a - 0.2, y, -a - 0.2, a + 0.2, y + 0.35, a + 0.2, HELL);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * a, z = sz * a; EE.fest.kiste(x - 0.7, th - 2, z - 0.7, x + 0.7, th + 1.8, z + 0.7, HELL); const E4 = [[x - 0.85, th + 1.8, z + 0.85], [x + 0.85, th + 1.8, z + 0.85], [x + 0.85, th + 1.8, z - 0.85], [x - 0.85, th + 1.8, z - 0.85]]; for (let i = 0; i < 4; i++) EE.fest.drei(E4[i], E4[(i + 1) % 4], [x, th + 5, z], KUPFER); }
    EE.fest.kiste(-0.12, th + tb * 1.5 - 0.6, -0.12, 0.12, th + tb * 1.5 + 1.6, 0.12, GOLD);
  },
  // Der Bahnhof: zum Busbahnhof hin (Osten) eine hohe Halle mit großem Bogenfenster und Uhr, davor ein langes Vordach
  Bahnhof(h, e) {
    const S = seite(h, e, 'o'), top = 18, V = 1;
    S.mauer(-12, 0, -10, 12, top, V); S.k(-12.3, top, -10.3, 12.3, top + 0.35, V + 0.3, HELL); for (const s of [-1, 1]) { S.mauer(s * 11 - 1, 0, V, s * 11 + 1, top + 1.6, V + 0.5); S.k(s * 11 - 1.2, top + 1.6, V - 1, s * 11 + 1.2, top + 1.9, V + 0.7, HELL); }
    S.bogen(0, 8.1, 5.4, 6.4, V + 0.04, HELL, e.fest, 24); S.bogen(0, 7.5, 5.4, 6.4, V + 0.08, GLAS, e.glas, 24);
    for (let q = -6; q <= 6; q += 1.5) S.k(q - 0.07, 5.4, V + 0.06, q + 0.07, 6.4 + Math.sqrt(56.2 - q * q), V + 0.18, STAHL); for (const [y, b] of [[6.4, 7.5], [8.8, 7.1], [11.2, 5.7]]) S.k(-b, y - 0.07, V + 0.06, b, y + 0.07, V + 0.18, STAHL);
    S.uhr(0, 10, 1.7, V + 0.24); S.schild(0, 15.9, 9, 1.35, V + 0.2, e.namen.Bahnhof);
    S.k(-26, 4.0, 0, 26, 4.25, 3.4, C('#d9dfe2')); S.k(-26, 3.85, 3.3, 26, 4.35, 3.45, C('#3f6b5a')); for (let q = -24; q <= 24; q += 6) { S.k(q - 0.12, 0, 3.0, q + 0.12, 4.0, 3.24, C('#3f6b5a')); }
    for (const q of [-7.2, -2.4, 2.4, 7.2]) { S.k(q - 1.9, 0, V, q + 1.9, 3.5, V + 0.06, HELL); S.glasfront(q - 1.7, 0.1, q + 1.7, 3.3, V + 0.08, 1.7, 3.2, C('#6b4a2e')); }
    const W = seite(h, e, 'w'); W.k(-30, 4.3, 0, 30, 4.6, 5, C('#d9dfe2')); for (let q = -27; q <= 27; q += 9) W.k(q - 0.14, 0, 4.2, q + 0.14, 4.3, 4.48, C('#3f6b5a')); W.schild(0, 5.4, 8, 1.0, 0.3, e.namen.Bahnhof);
    const Q = seite(h, e, 's'); Q.uhr(0, h.h + 2.4, 1.2, 0.05);
  },
  // Die Feuerwache: sieben rote Tore, darüber ein weißes Band, daneben der Turm, in dem die Schläuche trocknen
  Feuerwache(h, e) {
    const S = seite(h, e, 's');
    for (let i = 0; i < 7; i++) { const q = -21 + i * 5.1, a = q - 2, b = q + 2;
      S.k(a - 0.2, 0, 0, b + 0.2, 4.35, 0.1, WEISS); S.q(a, 0, b, 4.1, 0.13, ROT); for (let y = 0.55; y < 4.1; y += 0.6) S.q(a, y, b, y + 0.04, 0.15, C('#8f221c')); S.q(a + 0.25, 1.85, b - 0.25, 2.7, 0.16, GLAS, e.glas); for (let k = 1; k < 4; k++) S.q(a + 0.25 + k * 0.875 - 0.04, 1.85, a + 0.25 + k * 0.875 + 0.04, 2.7, 0.18, WEISS);
      S.k(q - 0.25, 4.45, 0.1, q + 0.25, 4.6, 0.4, C('#f4e6b8')); for (const s of [a - 0.45, b + 0.45]) S.k(s - 0.1, 0, 0.3, s + 0.1, 0.9, 0.5, C('#e8b820'), e.nah); }
    S.k(-24.1, 4.7, 0, 24.1, 5.1, 0.12, WEISS); S.schild(-6, h.h + 0.75, 11, 1.3, 0.05, e.namen.Feuerwache); for (const q of [-10.5, -1.5]) S.k(q - 0.06, h.h - 0.2, -0.3, q + 0.06, h.h + 0.5, -0.15, STAHL);
    // rechts die Tür und der Schlauchturm
    S.k(15.9, 0, 0, 17.7, 2.6, 0.08, WEISS); S.q(16.05, 0.1, 17.55, 2.45, 0.1, ROT); S.q(16.3, 1.3, 17.3, 2.2, 0.12, GLAS, e.glas);
    S.mauer(18.6, 0, -5, 24, 19, 0.5); S.k(18.4, 19, -5.2, 24.2, 19.35, 0.7, WEISS); S.k(18.5, 14.6, -5.1, 24.1, 15.0, 0.6, WEISS); for (let i = 0; i < 6; i++) S.k(19.6, 15.6 + i * 0.5, 0.5, 23, 15.85 + i * 0.5, 0.62, STAHL); for (const y of [6.4, 9.4, 12.2]) { S.q(20.6, y, 22, y + 1.6, 0.53, WEISS); S.q(20.75, y + 0.15, 21.85, y + 1.45, 0.56, GLAS, e.glas); }
    S.k(21.1, 19.35, -2.6, 21.5, 21.2, -2.2, STAHL); S.k(20.8, 21.2, -2.9, 21.8, 21.7, -1.9, ROT);       // die Sirene
  },
  // Das Krankenhaus: Glasturm mit Treppenhaus, Vordach mit Eingang, Schild auf dem Dach und ein Landeplatz für den Hubschrauber
  Krankenhaus(h, e) {
    const S = seite(h, e, 's'), H = h.h;
    S.k(-3.4, 0, 0, 3.4, H + 1.6, 1.2, C('#dfe6ea')); S.glasfront(-2.8, 3.8, 2.8, H + 1, 1.22, 1.4, 1.55, WEISS); S.glasfront(-2.6, 0.1, 2.6, 3.2, 1.24, 1.3, 3.1, STAHL);
    S.k(-7, 3.5, 0, 7, 3.85, 5, WEISS); S.k(-7.05, 3.4, 4.9, 7.05, 3.95, 5.1, BLAU); for (const q of [-6.4, 6.4]) S.k(q - 0.13, 0, 4.4, q + 0.13, 3.5, 4.66, STAHL);
    S.schild(-14, H + 1.4, 15, 1.7, 0.05, e.namen.Krankenhaus); for (const q of [-20, -14, -8]) S.k(q - 0.06, H - 0.2, -0.4, q + 0.06, H + 1, -0.2, STAHL);
    for (let s = 1; s <= 6; s++) for (const g of [-1, 1]) S.k(Math.min(g * 3.4, g * 25), 3.5 + s * (H - 3.5) / 6 - 0.32, 0, Math.max(g * 3.4, g * 25), 3.5 + s * (H - 3.5) / 6 - 0.12, 0.14, C('#7fb6cf'));
    const y = H + 1.3, D = [];       // der Landeplatz
    e.fest.kiste(6, y - 0.35, -10, 22, y, 6, C('#5d646b')); for (const x of [7, 21]) for (const z of [-9, 5]) e.fest.kiste(x - 0.2, H - 0.4, z - 0.2, x + 0.2, y - 0.3, z + 0.2, STAHL);
    for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, b = (i + 1) * Math.PI / 14, p = (w, r) => [14 + Math.cos(w) * r, y + 0.03, -2 + Math.sin(w) * r]; e.fest.quad(p(b, 6), p(b, 6.6), p(a, 6.6), p(a, 6), WEISS, ...uv); }
    for (const [a, b, c, d] of [[-2.2, -3, -1.2, 3], [1.2, -3, 2.2, 3], [-1.2, -0.5, 1.2, 0.5]]) e.fest.boden([14 + a, -2 + b, 14 + c, -2 + d], y + 0.04, WEISS);
  },
  // Die Schule: bunte Streifen zwischen den Fenstern, ein gläserner Eingang über zwei Stockwerke, Uhr und Vordach
  Schule(h, e) {
    const S = seite(h, e, 's'), bunt = ['#e2574c', '#f2b53a', '#4f9a6a', '#3f7fb8', '#e08a3a'].map(C), n = Math.round(h.b / 3), b = h.b / n;
    for (const w of ['s', 'n']) { const T = seite(h, e, w); for (let i = 1; i < n; i++) { const q = -h.b / 2 + i * b; if (Math.abs(q) < 5.2) continue; T.k(q - 0.24, 3.75, 0, q + 0.24, h.h - 0.5, 0.09, bunt[(i * 2 + (w === 'n' ? 1 : 0)) % 5]); } }
    S.k(-4.9, 0, 0, 4.9, h.h + 0.9, 0.5, WEISS); S.glasfront(-4.3, 3.7, 4.3, 7.4, 0.52, 1.44, 1.85, STAHL); for (const q of [-2.2, 2.2]) S.glasfront(q - 1.7, 0.1, q + 1.7, 3.0, 0.52, 1.7, 2.9, C('#3f7fb8'));
    S.k(-5.4, 3.1, 0.5, 5.4, 3.35, 2.8, C('#f2b53a')); for (const q of [-5, 5]) S.k(q - 0.1, 0, 2.4, q + 0.1, 3.1, 2.6, STAHL);
    S.uhr(0, h.h - 1.5, 0.95, 0.54); S.schild(-14, h.h + 0.75, 13, 1.1, 0.05, e.namen.Schule); for (const q of [-19, -9]) S.k(q - 0.05, h.h - 0.2, -0.3, q + 0.05, h.h + 0.4, -0.15, STAHL);
  },
  Seniorenheim(h, e) {
    const S = seite(h, e, 's'); S.k(-3.2, 2.95, 0, 3.2, 3.15, 2.6, WEISS); for (const q of [-3, 3]) S.k(q - 0.1, 0, 2.3, q + 0.1, 2.95, 2.5, WEISS); S.schild(0, 3.75, 7.5, 0.75, 0.14, e.namen.Seniorenheim);
  },
  // Die Seenotretter: zwei große Bootstore zum Wasser, Schild auf beiden Seiten
  Seenotretter(h, e) {
    for (const w of ['s', 'n']) { const S = seite(h, e, w); S.schild(0, h.h - 0.9, 9, 1.0, 0.14, e.namen.Seenotretter);
      for (const q of [-6.5, 6.5]) { S.k(q - 3.2, 0, 0, q + 3.2, 5.2, 0.1, WEISS); S.q(q - 3, 0, q + 3, 5, 0.13, C('#e4662a')); for (let y = 0.8; y < 5; y += 0.8) S.q(q - 3, y, q + 3, y + 0.05, 0.15, C('#a8431a')); S.q(q - 2.6, 2.5, q + 2.6, 3.1, 0.16, GLAS, e.glas); } }
  },
  Busbahnhof(h, e) { const S = seite(h, e, 'o'); S.schild(0, h.h + 0.7, 9, 1.1, 0.05, e.namen.Busbahnhof); S.glasfront(-8, 0.1, 8, 3.3, 0.12, 2, 1.6, STAHL); },
};
// Verschiebt alles, was in einen Eimer kommt (für den Turm, der nicht in der Mitte des Hauses steht)
function rueck(z, dx, dz) {
  const m = p => [p[0] + dx, p[1], p[2] + dz];
  return { quad: (a, b, c, d, f, ...u) => z.quad(m(a), m(b), m(c), m(d), f, ...u), drei: (a, b, c, f, ...u) => z.drei(m(a), m(b), m(c), f, ...u), kiste: (x1, y1, z1, x2, y2, z2, f) => z.kiste(x1 + dx, y1, z1 + dz, x2 + dx, y2, z2 + dz, f) };
}
export const NAMEN = { Rathaus: ['RATHAUS', '#e8dcc4', '#4a3426'], Bahnhof: ['BAHNHOF', '#2d5c4c', '#f6f1e4'], Feuerwache: ['FEUERWACHE', '#c0322a', '#ffffff'], Krankenhaus: ['KRANKENHAUS', '#1f5fa8', '#ffffff'], Schule: ['SCHULE AM SONNENHANG', '#f4efe2', '#2f5f86'],
  Seniorenheim: ['ABENDSONNE', '#f6e3c4', '#8a4a2a'], Seenotretter: ['SEENOTRETTER', '#e4662a', '#ffffff'], Busbahnhof: ['BUSBAHNHOF', '#2d5c4c', '#f6f1e4'] };
export const wahrzeichenArt = h => h.typ === 'besonders' && h.schild ? Object.keys(BAUEN).find(k => h.schild.startsWith(k)) || null : null;
export function wahrzeichen(art, h, e) { BAUEN[art](h, e); }
