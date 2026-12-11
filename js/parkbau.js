// Blaulicht über Möwenbrück – baut den Stadtpark in 3D (Plan dazu: js/parkplan.js).
// Alles Feste (Ufer, Laufweg, Steg, Brücke, Insel, Spielplatz, Pavillon, Beete, Schilf, Steine, Seerosen) landet in den
// großen "Eimern" der Stadt und kostet deshalb keinen einzigen Zeichenaufruf mehr. Eigene Formen haben nur das Wasser
// (es bewegt sich, siehe js/wasser.js), die Enten und das kleine Segelboot.

import * as THREE from 'three';
import { SEE, TEICH, INSEL, BRUECKE, STEG, SPIELPLATZ, PAVILLON, WEG_AB, WEG_BREIT, teichRand, seeRand } from './parkplan.js';
import { wasserMaterial } from './wasser.js';

const { sin, cos, hypot, PI } = Math;
const WASSER_HOCH = 0.06;        // so hoch liegt das Wasser über der Wiese (ein Loch im Boden gibt es nicht)
const STEG_HOCH = 0.14;          // Steg und Brücke: niedrige Holzbohlen, damit Kim eben darüber gehen kann
const C = hex => new THREE.Color(hex);

// Ein Dreieck, das nach oben schaut. Das Bodenbild wiederholt sich alle k Meter (wie bei Eimer.boden).
function oben(e, a, b, c, f, k = 3) {
  const quer = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (quer < 0) [b, c] = [c, b];
  for (const p of [a, b, c]) e.ecke(p, 0, 1, 0, p[0] / k, -p[2] / k, f);
}
// Ein Band zwischen zwei Linien aus Punkten [x, z] (z. B. inneres und äußeres Ufer), auf Höhe y
function band(e, innen, aussen, y, f, k = 3, y2 = y) {
  for (let i = 0; i < innen.length - 1; i++) {
    const a = [innen[i][0], y, innen[i][1]], b = [innen[i + 1][0], y, innen[i + 1][1]], c = [aussen[i + 1][0], y2, aussen[i + 1][1]], d = [aussen[i][0], y2, aussen[i][1]];
    oben(e, a, b, c, f, k); oben(e, a, c, d, f, k);
  }
}
// Ein Balken von a nach b (beliebig schräg), d dick und b breit – für Schaukel, Rutsche, Geländer
function balken(e, a, b, dick, f, breit = dick) {
  const r = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...r) || 1; r[0] /= l; r[1] /= l; r[2] /= l;
  let s = Math.abs(r[1]) > 0.95 ? [1, 0, 0] : [-r[2], 0, r[0]]; const sl = hypot(...s); s = s.map(v => v / sl * breit / 2);
  let o = [r[1] * s[2] - r[2] * s[1], r[2] * s[0] - r[0] * s[2], r[0] * s[1] - r[1] * s[0]]; const ol = hypot(...o) || 1; o = o.map(v => v / ol * dick / 2);
  const P = (p, i, j) => [p[0] + s[0] * i + o[0] * j, p[1] + s[1] * i + o[1] * j, p[2] + s[2] * i + o[2] * j];
  const A = [P(a, -1, -1), P(a, 1, -1), P(a, 1, 1), P(a, -1, 1)], B = [P(b, -1, -1), P(b, 1, -1), P(b, 1, 1), P(b, -1, 1)];
  const mitte = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // jede Seite so herum, dass sie nach außen schaut
  const seite = (p, q, u, v) => {
    const nx = (q[1] - p[1]) * (v[2] - p[2]) - (q[2] - p[2]) * (v[1] - p[1]), ny = (q[2] - p[2]) * (v[0] - p[0]) - (q[0] - p[0]) * (v[2] - p[2]), nz = (q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0]);
    const m = [(p[0] + u[0]) / 2 - mitte[0], (p[1] + u[1]) / 2 - mitte[1], (p[2] + u[2]) / 2 - mitte[2]];
    if (nx * m[0] + ny * m[1] + nz * m[2] >= 0) e.quad(p, q, u, v, f, 0.01, 0.02, 0.01, 0.02); else e.quad(v, u, q, p, f, 0.01, 0.02, 0.01, 0.02);
  };
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; seite(A[i], A[j], B[j], B[i]); }
  seite(A[0], A[1], A[2], A[3]); seite(B[0], B[1], B[2], B[3]);
}
// Eine runde Scheibe (n Ecken), Mitte auf Höhe ym, Rand auf Höhe yr
function runde(e, x, z, r, ym, yr, f, k = 3, n = 14, dreh = 0) {
  for (let i = 0; i < n; i++) { const a = dreh + i / n * 2 * PI, b = dreh + (i + 1) / n * 2 * PI; oben(e, [x, ym, z], [x + cos(a) * r, yr, z + sin(a) * r], [x + cos(b) * r, yr, z + sin(b) * r], f, k); }
}
// Ein Kegel oder Kegelstumpf (Dach, Blüte): Ring unten (r0, y0), Ring oben (r1, y1)
function kegel(e, x, z, r0, y0, r1, y1, f, n = 8, dreh = 0) {
  for (let i = 0; i < n; i++) {
    const a = dreh + i / n * 2 * PI, b = dreh + (i + 1) / n * 2 * PI;
    const p = [x + cos(a) * r0, y0, z + sin(a) * r0], q = [x + cos(b) * r0, y0, z + sin(b) * r0], u = [x + cos(b) * r1, y1, z + sin(b) * r1], v = [x + cos(a) * r1, y1, z + sin(a) * r1];
    if (r1 > 0.001) e.quad(q, p, v, u, f, 0.01, 0.02, 0.01, 0.02); else e.drei(q, p, [x, y1, z], f);
  }
}

// Feiner Kies für Parkwege, Ufer und Spielplatz: ein kleines Bild aus hellen und dunklen Körnchen (selbst gemalt)
let sand = null;
export function sandBild() {
  if (sand) return sand;
  const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d');
  k.fillStyle = '#e8e4da'; k.fillRect(0, 0, 128, 128);
  let s = 5; const zf = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 2600; i++) { const h = 190 + Math.floor(zf() * 65); k.fillStyle = `rgb(${h},${h - 4},${h - 12})`; k.fillRect(zf() * 128, zf() * 128, 1 + zf() * 1.6, 1 + zf() * 1.6); }
  for (let i = 0; i < 260; i++) { k.fillStyle = 'rgba(120,105,85,0.5)'; k.fillRect(zf() * 128, zf() * 128, 1.2, 1.2); }
  sand = new THREE.CanvasTexture(c); sand.wrapS = sand.wrapT = THREE.RepeatWrapping; sand.colorSpace = THREE.SRGBColorSpace; sand.anisotropy = 4;
  return sand;
}

// ---------------------------------------------------------------------------------------------
// Alles Feste im Park. E(name) = Eimer der Stadt ('gehweg', 'gras', 'steg', 'farbe'), park = P.park aus dem Stadtplan
// ---------------------------------------------------------------------------------------------
export function parkBauen(P, E) {
  const park = P.park, F = E('farbe'), N = 72;
  const ring = (t, ab, n = N) => Array.from({ length: n + 1 }, (_, i) => teichRand(t, i / n * 2 * PI, ab));

  // ---- Ufer: ein heller Sandstreifen, der flach ins Wasser läuft; am kleinen Teich schmaler
  band(E('sand'), ring(SEE, -0.9), ring(SEE, 1.7), 0.03, C('#e3d2a4'), 2.2, 0.05);
  band(E('sand'), ring(TEICH, -0.7, 40), ring(TEICH, 1.1, 40), 0.03, C('#dccb9e'), 2.2, 0.05);
  // ---- der Laufweg rund um den See: feiner heller Kies
  band(E('sand'), ring(SEE, WEG_AB - WEG_BREIT / 2), ring(SEE, WEG_AB + WEG_BREIT / 2), 0.05, C('#ead9b4'), 2);
  // schmale dunklere Kante links und rechts, damit der Weg sauber im Rasen liegt
  for (const ab of [WEG_AB - WEG_BREIT / 2 - 0.12, WEG_AB + WEG_BREIT / 2]) band(E('sand'), ring(SEE, ab), ring(SEE, ab + 0.12), 0.055, C('#a89a7c'), 2);

  // ---- Insel: flacher Hügel mit Sandrand
  const iRand = (r, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * PI, k = 1 + 0.08 * sin(3 * a + 1) + 0.05 * sin(5 * a); return [INSEL.x + cos(a) * r * k, INSEL.z + sin(a) * r * k]; });
  band(E('sand'), iRand(INSEL.r - 0.5), iRand(INSEL.r + 0.9), 0.1, C('#e3d2a4'), 2.2, 0.065);
  { const R = iRand(INSEL.r - 0.5), g = E('gras'); for (let i = 0; i < R.length - 1; i++) oben(g, [INSEL.x, 0.16, INSEL.z], [R[i][0], 0.1, R[i][1]], [R[i + 1][0], 0.1, R[i + 1][1]], C('#8fbf68'), 6); }

  // ---- Holz: Bootssteg und Brücke (Bohlen, Pfähle, Geländer)
  const holz = C('#ffffff'), pfahl = C('#5a4a3a'), dunkel = C('#6b5a48'), gelaender = C('#7a6650');
  { const s = STEG, x1 = s.x - s.b / 2, x2 = s.x + s.b / 2;
    E('steg').boden([x1, s.z0, x2, s.z1], STEG_HOCH, holz, 2.5);
    F.kiste(x1, 0.02, s.z0, x2, STEG_HOCH - 0.005, s.z1, dunkel);
    for (let z = s.z0 + 0.3; z < s.z1 - 1; z += 3) for (const x of [x1 - 0.1, x2 + 0.1]) F.kiste(x - 0.11, 0, z - 0.11, x + 0.11, 0.75, z + 0.11, pfahl);
    // ganz vorn ein Querstück (ein T) mit zwei Pollern zum Festmachen
    E('steg').boden([s.x - 2.6, s.z0 - 1.6, s.x + 2.6, s.z0], STEG_HOCH, holz, 2.5); F.kiste(s.x - 2.6, 0.02, s.z0 - 1.6, s.x + 2.6, STEG_HOCH - 0.005, s.z0, dunkel);
    for (const x of [s.x - 2.4, s.x + 2.4]) F.kiste(x - 0.1, 0, s.z0 - 1.5, x + 0.1, 0.55, s.z0 - 1.3, pfahl);
    // ein Rettungsring an einem Pfosten und ein Schild „Bootsverleih“
    F.kiste(x2 + 0.02, 0, s.z1 - 1.2, x2 + 0.14, 1.5, s.z1 - 1.08, pfahl); kegel(F, x2 + 0.2, s.z1 - 1.14, 0.26, 1.12, 0.26, 1.2, C('#e8472e'), 10);
    F.kiste(x1 - 1.06, 0, s.z1 - 0.3, x1 - 0.94, 2.1, s.z1 - 0.18, pfahl); F.kiste(x1 - 1.8, 1.6, s.z1 - 0.17, x1 - 0.2, 2.1, s.z1 - 0.11, C('#2f5d7a')); F.kiste(x1 - 1.7, 1.78, s.z1 - 0.11, x1 - 0.3, 1.92, s.z1 - 0.105, C('#f4f0e6'));
  }
  { const b = BRUECKE, z1 = b.z - b.b / 2, z2 = b.z + b.b / 2;
    E('steg').boden([b.x0, z1, b.x1, z2], STEG_HOCH, holz, 2.5);
    F.kiste(b.x0, 0.02, z1, b.x1, STEG_HOCH - 0.005, z2, dunkel);
    for (const z of [z1 + 0.06, z2 - 0.06]) {       // Geländer mit leichtem Bogen: in der Mitte am höchsten
      const n = 6, hoch = i => 0.95 + 0.16 * sin(i / n * PI);
      for (let i = 0; i <= n; i++) { const x = b.x0 + (b.x1 - b.x0) * i / n; F.kiste(x - 0.06, 0, z - 0.06, x + 0.06, hoch(i) + 0.04, z + 0.06, gelaender); }
      for (let i = 0; i < n; i++) { const xa = b.x0 + (b.x1 - b.x0) * i / n, xb = b.x0 + (b.x1 - b.x0) * (i + 1) / n;
        balken(F, [xa, hoch(i), z], [xb, hoch(i + 1), z], 0.08, gelaender, 0.1); balken(F, [xa, hoch(i) - 0.45, z], [xb, hoch(i + 1) - 0.45, z], 0.05, gelaender, 0.06); }
    }
  }

  // ---- Schilf: Büschel aus dünnen Halmen im flachen Wasser, manche mit braunem Kolben
  let saat = 7; const zf = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
  const HALM = ['#5f8f3f', '#6f9a44', '#7fa652', '#557f3a', '#8aa75a'];
  for (const s of park.schilf) for (let i = 0; i < s.n; i++) {
    const [x, z] = teichRand(s.t, (s.g + (zf() - 0.5) * 9) * PI / 180, -0.2 - zf() * 1.3), h = 0.9 + zf() * 0.9, kipp = (zf() - 0.5) * 0.3, kipp2 = (zf() - 0.5) * 0.3;
    balken(F, [x, 0.03, z], [x + kipp, h, z + kipp2], 0.035, C(HALM[i % 5]));
    if (i % 3 === 0) balken(F, [x + kipp * 0.82, h * 0.82, z + kipp2 * 0.82], [x + kipp, h * 1.0, z + kipp2], 0.085, C('#5a3d26'));
    if (i % 2 === 0) { const w = zf() * 6.28; balken(F, [x, 0.03, z], [x + cos(w) * 0.35, h * 0.55, z + sin(w) * 0.35], 0.03, C(HALM[(i + 2) % 5])); }
  }
  // ---- Steine am Ufer (flache Brocken mit schrägem Kopf)
  for (const s of park.steine) { const f = C(['#8d8a84', '#9a968c', '#7f7c78', '#a39f96'][Math.floor(s.r * 40) % 4]);
    kegel(F, s.x, s.z, s.r, 0.02, s.r * 0.62, s.h, f, 6, s.dreh); runde(F, s.x, s.z, s.r * 0.62, s.h * 1.08, s.h, f, 3, 6, s.dreh); }
  // ---- Seerosen: flache Blätter mit einem Schlitz, einige mit Blüte
  for (const r of park.rosen) {
    const n = 9, f = C(['#3f7f3c', '#4a8a42', '#377536'][Math.floor(r.r * 50) % 3]), y = WASSER_HOCH + 0.012;
    for (let i = 0; i < n - 1; i++) { const a = r.dreh + i / n * 2 * PI, b = r.dreh + (i + 1) / n * 2 * PI; oben(F, [r.x, y, r.z], [r.x + cos(a) * r.r, y, r.z + sin(a) * r.r], [r.x + cos(b) * r.r, y, r.z + sin(b) * r.r], f); }
    if (r.bluete) { kegel(F, r.x + 0.08, r.z + 0.05, 0.05, y, 0.14, y + 0.1, C(r.bluete), 6); runde(F, r.x + 0.08, r.z + 0.05, 0.07, y + 0.07, y + 0.05, C('#f2c63a'), 3, 6); }
  }

  // ---- Blumenbeete: Steinrand, dunkle Erde, bunte Blumen in Ringen
  const BLUMEN = [['#e8472e', '#f2c63a', '#f4f0f2'], ['#c64fa8', '#f2a0c8', '#f4f0f2'], ['#3f6fd0', '#f2c63a', '#f08a2e']];
  for (const b of park.beete) {
    kegel(F, b.x, b.z, b.r + 0.18, 0, b.r, 0.2, C('#a9a59c'), 16); runde(F, b.x, b.z, b.r, 0.26, 0.17, C('#4a3a2c'), 3, 16);
    const farben = BLUMEN[b.farben];
    for (let k = 0; k < 3; k++) { const rr = b.r * (0.82 - k * 0.3), n = Math.max(1, Math.round(rr * 9));
      for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + k, x = b.x + cos(a) * rr, z = b.z + sin(a) * rr, h = 0.34 + k * 0.07 + zf() * 0.08;
        F.kiste(x - 0.07, 0.18, z - 0.07, x + 0.07, h - 0.08, z + 0.07, C('#4f8a3c')); F.kiste(x - 0.1, h - 0.08, z - 0.1, x + 0.1, h + 0.02, z + 0.1, C(farben[k])); } }
    kegel(F, b.x, b.z, 0.5, 0.2, 0.0, 1.0, C('#3f7a3a'), 7);       // in der Mitte ein kleiner Buchsbaum
  }

  // ---- Pavillon: achteckiger Sockel, weiße Pfosten, grünes Kupferdach mit Spitze
  { const p = PAVILLON, weiss = C('#f1ede2'), dach = C('#5f9484'), n = 8, w0 = PI / 8;
    kegel(F, p.x, p.z, p.r + 0.25, 0, p.r, 0.3, C('#b9b3a6'), n, w0); runde(F, p.x, p.z, p.r, 0.3, 0.3, C('#c9b48e'), 3, n, w0);
    for (let i = 0; i < n; i++) { const a = w0 + i / n * 2 * PI, b = w0 + (i + 1) / n * 2 * PI, x = p.x + cos(a) * (p.r - 0.25), z = p.z + sin(a) * (p.r - 0.25), x2 = p.x + cos(b) * (p.r - 0.25), z2 = p.z + sin(b) * (p.r - 0.25);
      F.kiste(x - 0.09, 0.3, z - 0.09, x + 0.09, 3.1, z + 0.09, weiss);
      balken(F, [x, 3.0, z], [x2, 3.0, z2], 0.22, weiss, 0.12);                               // Balken unter dem Dach
      if (i !== 4) { balken(F, [x, 1.15, z], [x2, 1.15, z2], 0.07, weiss, 0.09); balken(F, [x, 0.55, z], [x2, 0.55, z2], 0.05, weiss, 0.06);       // Brüstung (eine Seite offen: zum Weg hin)
        for (let k = 1; k < 5; k++) { const mx = x + (x2 - x) * k / 5, mz = z + (z2 - z) * k / 5; F.kiste(mx - 0.025, 0.55, mz - 0.025, mx + 0.025, 1.15, mz + 0.025, weiss); } }
    }
    kegel(F, p.x, p.z, p.r + 0.55, 3.1, 0.35, 4.7, dach, n, w0); runde(F, p.x, p.z, p.r + 0.55, 3.12, 3.12, C('#e9e4d6'), 3, n, w0);
    kegel(F, p.x, p.z, 0.35, 4.7, 0.5, 4.95, dach, n, w0); kegel(F, p.x, p.z, 0.5, 4.95, 0, 5.7, dach, n, w0); F.kiste(p.x - 0.03, 5.6, p.z - 0.03, p.x + 0.03, 6.3, p.z + 0.03, C('#c9a23a'));
    // zwei Notenständer und eine Bank im Pavillon – am Sonntag spielt hier die Hafenkapelle
    F.kiste(p.x - 1.2, 0.3, p.z + 1.6, p.x + 1.2, 0.75, p.z + 2.0, C('#8a6a48'));
    for (const sx of [-0.8, 0.8]) { F.kiste(p.x + sx - 0.02, 0.3, p.z - 0.52, p.x + sx + 0.02, 1.3, p.z - 0.48, C('#33373c')); F.kiste(p.x + sx - 0.22, 1.2, p.z - 0.56, p.x + sx + 0.22, 1.5, p.z - 0.52, C('#33373c')); }
  }

  // ---- Spielplatz: Sandfläche mit Holzrand, Schaukel, Rutsche mit Turm, Wippe, Sandkasten, Federtier
  { const [x1, z1, x2, z2] = SPIELPLATZ, rot = C('#d8402e'), blau = C('#2f6fb0'), gelb = C('#f2c230'), stamm = C('#9a7a52'), grau = C('#59626a');
    E('sand').boden([x1, z1, x2, z2], 0.04, C('#ecd9a6'), 2.2);
    for (const [a, b, c, d] of [[x1 - 0.2, z1 - 0.2, x2 + 0.2, z1], [x1 - 0.2, z2, x2 + 0.2, z2 + 0.2], [x1 - 0.2, z1, x1, z2], [x2, z1, x2 + 0.2, z2]]) {
      if (b > z2 - 0.1 && a < 127) { F.kiste(a, 0, b, 124.5, 0.22, d, stamm); F.kiste(129.5, 0, b, c, 0.22, d, stamm); }       // im Süden eine Lücke: der Eingang
      else if (a < x1 && d - b > 5) { F.kiste(a, 0, b, c, 0.22, 389.6, stamm); F.kiste(a, 0, 392.9, c, 0.22, d, stamm); }          // im Westen eine Lücke zum Stichweg
      else F.kiste(a, 0, b, c, 0.22, d, stamm); }
    // Schaukel (zwei Sitze): zwei A-Böcke, Querbalken, Ketten, Sitze – der eine Sitz schwingt gerade ein wenig aus
    { const sx = 123, sz = 387, h = 2.5;
      for (const ex of [-2.2, 2.2]) for (const ez of [-1.1, 1.1]) balken(F, [sx + ex, 0, sz + ez], [sx + ex * 0.93, h, sz], 0.12, blau);
      balken(F, [sx - 2.2, h, sz], [sx + 2.2, h, sz], 0.12, blau);
      for (const [ox, aus] of [[-1.0, 0], [1.0, 0.55]]) { const zz = sz + aus, yy = 0.55 + aus * 0.18;
        for (const k of [-0.24, 0.24]) balken(F, [sx + ox + k, h, sz], [sx + ox + k, yy, zz], 0.025, grau);
        F.kiste(sx + ox - 0.3, yy - 0.03, zz - 0.11, sx + ox + 0.3, yy + 0.02, zz + 0.11, rot); } }
    // Rutsche: Turm mit Dach, Leiter, rote Rutschbahn mit Seitenwänden
    { const tx = 130.2, tz = 387.2, ph = 1.5;
      for (const [ex, ez] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) F.kiste(tx + ex - 0.06, 0, tz + ez - 0.06, tx + ex + 0.06, ph + 1.35, tz + ez + 0.06, stamm);
      F.kiste(tx - 0.66, ph - 0.08, tz - 0.66, tx + 0.66, ph, tz + 0.66, stamm);
      kegel(F, tx, tz, 1.05, ph + 1.35, 0, ph + 2.05, gelb, 4, PI / 4);
      for (let i = 1; i < 6; i++) F.kiste(tx - 0.4, i * 0.25 - 0.03, tz - 0.74 - 0.02, tx + 0.4, i * 0.25 + 0.03, tz - 0.7, grau);       // Leiter
      for (const ex of [-0.42, 0.42]) F.kiste(tx + ex - 0.03, 0, tz - 0.75, tx + ex + 0.03, ph, tz - 0.69, grau);
      balken(F, [tx, ph - 0.02, tz + 0.66], [tx, 0.16, tz + 3.4], 0.06, rot, 0.7);                                                   // die Bahn
      for (const ex of [-0.36, 0.36]) balken(F, [tx + ex, ph + 0.12, tz + 0.66], [tx + ex, 0.3, tz + 3.4], 0.26, rot, 0.05);
      F.kiste(tx - 0.35, 0.1, tz + 3.4, tx + 0.35, 0.16, tz + 3.9, rot); }
    // Wippe
    { const wx = 123.2, wz = 393.8; kegel(F, wx, wz, 0.28, 0, 0.1, 0.55, grau, 6); balken(F, [wx - 1.7, 0.86, wz], [wx + 1.7, 0.3, wz], 0.07, gelb, 0.26);
      for (const [k, y] of [[-1.3, 0.8], [1.3, 0.37]]) { F.kiste(wx + k - 0.02, y, wz - 0.2, wx + k + 0.02, y + 0.3, wz - 0.16, grau); F.kiste(wx + k - 0.02, y, wz + 0.16, wx + k + 0.02, y + 0.3, wz + 0.2, grau); F.kiste(wx + k - 0.02, y + 0.26, wz - 0.2, wx + k + 0.02, y + 0.3, wz + 0.2, grau); } }
    // Sandkasten mit Eimer, Schaufel und einer kleinen Burg
    { const kx = 131.5, kz = 394.3, r = 1.7;
      for (const [a, b, c, d] of [[kx - r, kz - r, kx + r, kz - r + 0.16], [kx - r, kz + r - 0.16, kx + r, kz + r], [kx - r, kz - r, kx - r + 0.16, kz + r], [kx + r - 0.16, kz - r, kx + r, kz + r]]) F.kiste(a, 0, b, c, 0.3, d, stamm);
      runde(F, kx, kz, r - 0.16, 0.13, 0.1, C('#f4e4b4'), 3, 4, PI / 4);
      kegel(F, kx - 0.5, kz + 0.3, 0.38, 0.1, 0.22, 0.4, C('#e6d29c'), 8); kegel(F, kx - 0.5, kz + 0.3, 0.2, 0.4, 0.12, 0.62, C('#e6d29c'), 8);
      kegel(F, kx + 0.6, kz - 0.4, 0.11, 0.1, 0.15, 0.34, rot, 8); balken(F, [kx + 0.2, 0.13, kz + 0.7], [kx + 0.62, 0.16, kz + 0.9], 0.03, blau, 0.09); }
    // Federtier: ein kleines gelbes Pferdchen auf einer Feder
    { const fx = 127.3, fz = 393.2; kegel(F, fx, fz, 0.09, 0, 0.09, 0.42, grau, 6); F.kiste(fx - 0.5, 0.42, fz - 0.13, fx + 0.45, 0.78, fz + 0.13, gelb);
      F.kiste(fx + 0.3, 0.7, fz - 0.11, fx + 0.6, 1.16, fz + 0.11, gelb); F.kiste(fx + 0.5, 0.98, fz - 0.1, fx + 0.82, 1.14, fz + 0.1, gelb); F.kiste(fx + 0.36, 0.98, fz - 0.3, fx + 0.42, 1.04, fz + 0.3, grau); }
    // Klettergerüst: ein Würfel aus Stangen
    { const gx = 126.6, gz = 387.4, s = 0.9, f = C('#3f9a5a');
      for (const y of [0.9, 1.8]) for (const [a, b] of [[[-s, -s], [s, -s]], [[s, -s], [s, s]], [[s, s], [-s, s]], [[-s, s], [-s, -s]], [[0, -s], [0, s]]]) balken(F, [gx + a[0], y, gz + a[1]], [gx + b[0], y, gz + b[1]], 0.06, f);
      for (const [a, b] of [[-s, -s], [s, -s], [s, s], [-s, s], [0, -s], [0, s]]) F.kiste(gx + a - 0.03, 0, gz + b - 0.03, gx + a + 0.03, 1.83, gz + b + 0.03, f); }
  }
}

// ---------------------------------------------------------------------------------------------
// Das Wasser von See und Teich: eine Form aus Ringen. Jede Ecke weiß, wie tief es dort ist (0 = Ufer, 1 = Mitte) –
// daraus macht js/wasser.js helles Flachwasser, dunkle Mitte und die Spiegelung der Bäume am Rand.
// ---------------------------------------------------------------------------------------------
function teichForm(t, insel) {
  const N = 72, STUFEN = [[1, 0], [0.965, 0.1], [0.9, 0.3], [0.78, 0.6], [0.55, 0.95], [0.28, 1], [0, 1]];
  const p = [], tief = [], idx = [];
  STUFEN.forEach(([s, ti]) => { for (let i = 0; i < N; i++) {
    const [rx, rz] = teichRand(t, i / N * 2 * PI), x = t.x + (rx - t.x) * s, z = t.z + (rz - t.z) * s;
    let d = ti; if (insel) d = Math.min(d, Math.max(0, (hypot(x - insel.x, z - insel.z) - insel.r) / 5));
    p.push(x, WASSER_HOCH, z); tief.push(d);
  } });
  for (let j = 0; j < STUFEN.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('tief', new THREE.Float32BufferAttribute(tief, 1)); g.setIndex(idx);
  // welche Seite oben ist, hängt von der Reihenfolge ab: zur Sicherheit beide Seiten zeichnen
  return g;
}

// Die beweglichen Sachen im Park. Zurück kommt { gruppe, schritt(dt), licht(name) }.
export function parkLeben(P) {
  const park = P.park, gruppe = new THREE.Group();
  const mat = wasserMaterial({ ufer: true, welle: 0.8 }); mat.side = THREE.DoubleSide;
  for (const [t, insel] of [[SEE, INSEL], [TEICH, null]]) { const m = new THREE.Mesh(teichForm(t, insel), mat); m.frustumCulled = true; m.renderOrder = 1; gruppe.add(m); }

  // ---- Enten: Körper, Hals, Kopf, Schnabel, Schwanz – jede als eine kleine Form aus Kisten
  const farbMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const kisten = liste => {       // [x1, y1, z1, x2, y2, z2, farbe] → eine Form
    const teile = liste.map(([x1, y1, z1, x2, y2, z2, f]) => { const g = new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1).translate((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2).toNonIndexed(); const c = C(f), n = g.attributes.position.count, farben = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) farben.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(farben, 3)); return g; });
    let n = 0; for (const g of teile) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    for (const g of teile) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); col.set(g.attributes.color.array, o); o += g.attributes.position.count * 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
  };
  // vorn ist +z
  const erpel = kisten([[-0.09, 0, -0.17, 0.09, 0.13, 0.15, '#b9b2a4'], [-0.07, 0.02, -0.24, 0.07, 0.11, -0.17, '#3a3a3a'], [-0.06, 0.02, 0.13, 0.06, 0.12, 0.2, '#6b4630'],
    [-0.035, 0.1, 0.1, 0.035, 0.24, 0.16, '#f1efe8'], [-0.05, 0.2, 0.08, 0.05, 0.3, 0.2, '#1f5a3c'], [-0.03, 0.22, 0.2, 0.03, 0.25, 0.28, '#e6b422']]);
  const ente = kisten([[-0.085, 0, -0.16, 0.085, 0.12, 0.14, '#8a6a48'], [-0.065, 0.02, -0.22, 0.065, 0.1, -0.16, '#6b5038'],
    [-0.035, 0.09, 0.09, 0.035, 0.22, 0.15, '#9a7a56'], [-0.048, 0.19, 0.07, 0.048, 0.28, 0.19, '#8a6a48'], [-0.028, 0.21, 0.19, 0.028, 0.24, 0.26, '#d98a2a']]);
  const enten = park.enten.map((e, i) => { const m = new THREE.Mesh(i % 2 ? ente : erpel, farbMat); m.scale.setScalar(1.5); m.castShadow = true; gruppe.add(m); return { ...e, m, w: e.wo }; });
  // ---- das Spielzeug-Segelboot der Kinder: roter Rumpf, weißes Segel; es treibt in kleinen Bögen am Südufer
  const segler = new THREE.Mesh(kisten([[-0.09, 0, -0.26, 0.09, 0.09, 0.2, '#d8402e'], [-0.06, 0, 0.2, 0.06, 0.08, 0.3, '#d8402e'], [-0.012, 0.09, -0.02, 0.012, 0.62, 0.02, '#6b4a2e'],
    [-0.008, 0.14, -0.24, 0.008, 0.56, -0.02, '#f6f3ea'], [-0.008, 0.14, 0.02, 0.008, 0.4, 0.2, '#f6f3ea']]), farbMat);
  segler.castShadow = true; gruppe.add(segler);

  let uhr = 0;
  return {
    gruppe,
    schritt(dt) {
      uhr += dt;
      for (const e of enten) {       // jede Ente zieht langsam ihren Kreis und wippt dabei ein wenig
        e.w += e.tempo * dt / e.r;
        const x = e.x + cos(e.w) * e.r, z = e.z + sin(e.w) * e.r * 0.7, vor = e.tempo > 0 ? 1 : -1;
        e.m.position.set(x, WASSER_HOCH - 0.03 + sin(uhr * 2.1 + e.wo) * 0.012, z);
        e.m.rotation.set(sin(uhr * 1.3 + e.wo) * 0.05, Math.atan2(-sin(e.w) * vor, cos(e.w) * 0.7 * vor), 0);
      }
      const s = park.segler, w = uhr * 0.12;
      segler.position.set(s.x + sin(w) * 2.2, WASSER_HOCH - 0.02, s.z + sin(w * 2.3) * 0.8); segler.rotation.set(0, 1.2 + sin(w * 1.7) * 0.7, sin(uhr * 1.6) * 0.07);
    },
  };
}
