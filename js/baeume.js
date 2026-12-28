// Bäume (seit 28.12.2026). Früher standen nah am Spieler grobe, zackige Modelle und weiter weg glatte Kugeln. Jetzt wächst
// jeder Baum aus diesem Programm: Stamm und Äste sind runde Rohre, die Krone besteht aus „Ballen“, und auf jedem Ballen sitzen
// viele kleine Kärtchen mit gemalten Zweigen. Die nahe und die ferne Fassung entstehen aus denselben Ballen – nur hat die
// ferne weniger und größere Kärtchen. Deshalb behält ein Baum seine Gestalt, wenn man auf ihn zugeht.
//
// Alles, was ein Baum braucht (Zweige, Nadeln, Rinde), steckt in EINEM gemalten Bild mit 16 Feldern. So kostet jede
// Baumsorte nur einen Zeichenaufruf je Stadt-Kästchen.
import * as THREE from 'three';
import { imWind } from './wetter.js';

const wuerfel = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------------------------------------------------------------------------------------------
// Die Sorten. Alle Längen sind Anteile der Baumhöhe (1 = ganz oben).
//  krone: Mitte (Höhe), halbe Breite, halbe Höhe · ballen: wie viele, wie groß · stamm: Halbmesser unten
//  zweig: Felder im Bild · hell: Farbton der Blätter
// ---------------------------------------------------------------------------------------------
export const SORTEN = {
  linde: { saat: 11, krone: [0.63, 0.28, 0.36], ballen: 21, r: 0.118, stamm: 0.026, astAb: 0.27, rinde: 12, zweig: [0, 1], hell: '#aed67c' },
  ahorn: { saat: 23, krone: [0.61, 0.36, 0.34], ballen: 23, r: 0.128, stamm: 0.03, astAb: 0.24, rinde: 12, zweig: [2, 3], hell: '#a3cc6e' },
  eiche: { saat: 37, krone: [0.6, 0.45, 0.34], ballen: 26, r: 0.14, stamm: 0.042, astAb: 0.2, rinde: 12, zweig: [2, 3], hell: '#8fb864' },
  birke: { saat: 41, krone: [0.63, 0.19, 0.37], ballen: 19, r: 0.085, stamm: 0.017, astAb: 0.3, rinde: 13, zweig: [4, 5], hell: '#c4de84', haengt: true },
  kiefer: { saat: 59, krone: [0.74, 0.21, 0.25], ballen: 14, r: 0.1, stamm: 0.02, astAb: 0.58, rinde: 14, zweig: [6, 7], hell: '#88ab7c', flach: 0.62 },
  fichte: { saat: 67, tanne: true, stamm: 0.018, rinde: 14, zweig: [8, 9], hell: '#76a078' },
};

// ---------------------------------------------------------------------------------------------
// Das Bild: 4 × 4 Felder. Reihe 1 und 2: Zweige der Laubbäume und der Kiefer, Reihe 3: Tannenzweige und dichtes Laub
// (für das dunkle Innere der Krone), Reihe 4: Rinde.
// ---------------------------------------------------------------------------------------------
const FELD = 256, DICHT = 10, DICHT_NADEL = 11;
let bildFertig = null;
function bild() {
  if (bildFertig) return bildFertig;
  const N = FELD * 4, c = document.createElement('canvas'); c.width = c.height = N;
  const k = c.getContext('2d', { willReadFrequently: true }), w = wuerfel(99);
  const feld = (nr, tu) => { k.save(); k.beginPath(); k.rect((nr % 4) * FELD, Math.floor(nr / 4) * FELD, FELD, FELD); k.clip(); k.translate((nr % 4) * FELD, Math.floor(nr / 4) * FELD); tu(); k.restore(); };
  const ton = (h, warm = 0) => `rgb(${Math.round(h * (1 + warm))},${Math.round(h)},${Math.round(h * (0.86 - warm))})`;
  // Ein Blatt: Form je Art, darauf eine helle Hälfte und die Mittelrippe
  const blatt = (x, y, a, l, art, h) => {
    k.save(); k.translate(x, y); k.rotate(a); k.scale(l, l);
    const warm = (w() - 0.5) * 0.12;
    const umriss = () => {
      k.beginPath(); k.moveTo(0, -0.05);
      if (art === 'lappen') {        // Ahorn und Eiche: gebuchteter Rand
        for (const s of [1, -1]) { const P = [[0.2, 0.05], [0.46, 0.0], [0.34, 0.28], [0.52, 0.46], [0.26, 0.58], [0.2, 0.8], [0, 1]]; if (s < 0) P.reverse(); for (const p of P) k.lineTo(p[0] * s, p[1]); }
      } else { const b = art === 'rund' ? 0.62 : 0.5; k.bezierCurveTo(b, -0.02, b * 0.9, 0.6, 0, 1); k.bezierCurveTo(-b * 0.9, 0.6, -b, -0.02, 0, -0.05); }
      k.closePath();
    };
    umriss(); k.fillStyle = ton(h, warm); k.fill();
    k.save(); umriss(); k.clip(); k.fillStyle = ton(h * 1.12, warm); k.fillRect(0, -0.1, 1, 1.2); k.restore();
    k.strokeStyle = ton(h * 0.8, warm); k.lineWidth = 0.045; k.beginPath(); k.moveTo(0, -0.05); k.lineTo(0, 0.86); k.stroke();
    k.restore();
  };
  // Ein Büschel: Blätter von hinten (dunkel) nach vorn (hell), außen locker, damit der Rand zackelig wird
  const bueschel = (nr, art, anzahl, l) => feld(nr, () => {
    for (let i = 0; i < anzahl; i++) {
      const v = i / anzahl, a = w() * 6.283, r = Math.sqrt(w()) * (FELD / 2 - l * 1.02) * (1 - v * 0.12);
      const x = FELD / 2 + Math.cos(a) * r, y = FELD / 2 + Math.sin(a) * r;
      blatt(x, y, Math.atan2(y - FELD / 2, x - FELD / 2) - Math.PI / 2 + (w() - 0.5) * 1.7, l * (0.75 + w() * 0.45), art, 112 + v * 92 + w() * 30);
    }
  });
  bueschel(0, 'rund', 130, 30); bueschel(1, 'rund', 115, 32); bueschel(2, 'lappen', 125, 35); bueschel(3, 'lappen', 110, 37);
  // Birke: dünne Zweige, die herunterhängen, mit kleinen Blättern
  for (const nr of [4, 5]) feld(nr, () => {
    for (let z = 0; z < 13; z++) {
      let x = 26 + w() * (FELD - 52), y = 8 + w() * 34; const lang = 120 + w() * 90, zug = (w() - 0.5) * 0.3, v = z / 15;
      k.strokeStyle = 'rgb(120,96,70)'; k.lineWidth = 2; k.beginPath(); k.moveTo(x, y); k.lineTo(x + zug * lang, y + lang); k.stroke();
      for (let s = 0; s < lang; s += 9) blatt(Math.max(16, Math.min(FELD - 16, x + zug * s)), y + s, (w() < 0.5 ? 1 : -1) * (0.5 + w() * 0.7), 20 + w() * 9, 'spitz', 125 + v * 70 + w() * 34);
    }
  });
  // Kiefer: Büschel aus langen Nadeln
  for (const nr of [6, 7]) feld(nr, () => {
    for (let b = 0; b < 26; b++) {
      const a0 = w() * 6.283, r = Math.sqrt(w()) * 82, x = 128 + Math.cos(a0) * r, y = 128 + Math.sin(a0) * r, v = b / 26;
      for (let i = 0; i < 46; i++) { const a = w() * 6.283, l = 24 + w() * 18; k.strokeStyle = ton(100 + v * 80 + w() * 45); k.lineWidth = 2.6; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); k.stroke(); }
    }
  });
  // Fichte: ein Zweig von oben gesehen, der Ansatz ist unten im Feld, die Spitze oben
  for (const nr of [8, 9]) feld(nr, () => {
    const ast = (x, y, a, l, tiefe) => {
      const ex = x + Math.sin(a) * l, ey = y - Math.cos(a) * l;
      if (tiefe < 2) for (let s = 0.14; s < 0.97; s += tiefe ? 0.2 : 0.1) for (const q of [-1, 1]) ast(x + (ex - x) * s, y + (ey - y) * s, a + q * (0.75 + w() * 0.2), l * (tiefe ? 0.42 : 0.5) * (1.08 - s * 0.72), tiefe + 1);
      for (let s = 0; s <= 1; s += 5 / l) for (const q of [-1, 1]) {
        const b = a + q * (0.7 + w() * 0.35), n = 9 + w() * 6, px = x + (ex - x) * s, py = y + (ey - y) * s;
        k.strokeStyle = ton(105 + s * 60 + w() * 45); k.lineWidth = 2.8; k.beginPath(); k.moveTo(px, py); k.lineTo(px + Math.sin(b) * n, py - Math.cos(b) * n); k.stroke();
      }
    };
    ast(FELD / 2, FELD - 4, 0, FELD - 26, 0);
  });
  // Dichtes Laub und dichte Nadeln (ohne Löcher) für das Innere der Krone
  feld(DICHT, () => { k.fillStyle = 'rgb(92,100,80)'; k.fillRect(0, 0, FELD, FELD); for (let i = 0; i < 420; i++) blatt(w() * FELD, w() * FELD, w() * 6.283, 34 + w() * 14, 'rund', 84 + i / 420 * 60 + w() * 24); });
  feld(DICHT_NADEL, () => { k.fillStyle = 'rgb(84,92,78)'; k.fillRect(0, 0, FELD, FELD); for (let i = 0; i < 2600; i++) { const x = w() * FELD, y = w() * FELD, a = w() * 6.283; k.strokeStyle = ton(70 + w() * 70); k.lineWidth = 2.6; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); k.stroke(); } });
  // Rinde: 12 Linde/Ahorn/Eiche (Längsrisse), 13 Birke (weiß mit dunklen Querstrichen), 14 Kiefer/Fichte (rötliche Schuppen)
  feld(12, () => {
    k.fillStyle = '#8a7862'; k.fillRect(0, 0, FELD, FELD);
    for (let i = 0; i < 170; i++) { let x = w() * FELD, y = w() * FELD - 40; const l = 30 + w() * 90, d = w() < 0.55; k.strokeStyle = d ? `rgba(66,52,40,${0.35 + w() * 0.4})` : `rgba(176,158,132,${0.25 + w() * 0.35})`; k.lineWidth = 2 + w() * 5; k.beginPath(); k.moveTo(x, y); for (let s = 0; s < l; s += 12) { x += (w() - 0.5) * 7; k.lineTo(x, y + s); } k.stroke(); }
  });
  feld(13, () => {
    k.fillStyle = '#e4e0d6'; k.fillRect(0, 0, FELD, FELD);
    for (let i = 0; i < 60; i++) { k.fillStyle = `rgba(160,152,140,${0.12 + w() * 0.2})`; k.fillRect(w() * FELD, w() * FELD, 20 + w() * 60, 2 + w() * 4); }
    for (let i = 0; i < 26; i++) { k.fillStyle = `rgba(48,42,38,${0.6 + w() * 0.35})`; k.beginPath(); k.ellipse(w() * FELD, w() * FELD, 8 + w() * 24, 2 + w() * 5, 0, 0, 6.283); k.fill(); }
  });
  feld(14, () => {
    k.fillStyle = '#8f6248'; k.fillRect(0, 0, FELD, FELD);
    for (let i = 0; i < 230; i++) { const x = w() * FELD, y = w() * FELD, b = 9 + w() * 16, h = 14 + w() * 26, t = w(); k.fillStyle = t < 0.5 ? `rgba(172,118,84,${0.3 + w() * 0.4})` : `rgba(84,58,46,${0.3 + w() * 0.4})`; k.beginPath(); k.ellipse(x, y, b / 2, h / 2, 0, 0, 6.283); k.fill(); }
  });
  // Durchsichtige Bildpunkte bekommen die mittlere Blattfarbe, sonst hätten die Blätter aus der Ferne einen schwarzen Rand
  const d = k.getImageData(0, 0, N, N), a = d.data;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] < 250) { const v = a[i + 3] / 255; a[i] = a[i] * v + 150 * (1 - v); a[i + 1] = a[i + 1] * v + 152 * (1 - v); a[i + 2] = a[i + 2] * v + 126 * (1 - v); }
  const t = new THREE.DataTexture(new Uint8Array(a.buffer.slice(0)), N, N, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return (bildFertig = t);
}

// ---------------------------------------------------------------------------------------------
// Das Material. Drei Kniffe: (1) Alle Kärtchen haben die Richtung der Kronen-Oberfläche als "Normale" – so liegt das Licht
// weich auf der ganzen Krone statt auf jedem Kärtchen anders. (2) In der Ferne wird das Bild kleiner und die Blätter würden
// durchsichtig; der Zuschlag nach Bildstufe hält die Krone dicht. (3) Blätter zittern im Wind ein wenig (Merkmal "zitter").
// ---------------------------------------------------------------------------------------------
export function laubMaterial() {
  const m = new THREE.MeshLambertMaterial({ map: bild(), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });       // Lambert = mattes Licht, rechnet deutlich schneller als "Standard"
  imWind(m);
  const wind = m.onBeforeCompile;
  m.onBeforeCompile = sh => {
    wind(sh);
    sh.vertexShader = 'attribute float zitter;\nvarying float vBlatt;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vBlatt = zitter;
      transformed += zitter * (0.0012 + 0.0025 * uWind) * vec3(sin(uZeit * 3.1 + position.y * 60.0), sin(uZeit * 3.9 + position.x * 70.0), sin(uZeit * 2.7 + position.z * 65.0));`);
    sh.fragmentShader = 'varying float vBlatt;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 bT = vMapUv * ${FELD * 4}.0; float bStufe = max(0.0, 0.5 * log2(max(dot(dFdx(bT), dFdx(bT)), dot(dFdy(bT), dFdy(bT))))); diffuseColor.a *= 1.0 + bStufe * 0.22;
        vec3 bFlach = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));       // Kärtchen, die man fast von der Kante sieht, wären nur Striche: weglassen
        if (vBlatt > 0.01) diffuseColor.a *= smoothstep(0.08, 0.38, abs(dot(bFlach, normalize(vViewPosition)))); }`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      normal = normalize(vNormal);
      { vec3 bBlick = normalize(vViewPosition); normal = normalize(normal + bBlick * max(0.0, 0.25 - dot(normal, bBlick))); }`);
  };
  m.customProgramCacheKey = () => 'laub';
  return m;
}

// ---------------------------------------------------------------------------------------------
// Einen Baum wachsen lassen (1 Einheit hoch). fern = die sparsame Fassung.
// ---------------------------------------------------------------------------------------------
const fertigeFormen = new Map();
export function baumGeo(sorte, fern = false) {
  const key = sorte + fern; if (fertigeFormen.has(key)) return fertigeFormen.get(key);
  const S = SORTEN[sorte], w = wuerfel(S.saat), p = [], n = [], u = [], c = [], zi = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z), hell = new THREE.Color(S.hell);
  const uv = (nr, x, y) => { const R = 3 / FELD, q = v => R + v * (1 - 2 * R); return [((nr % 4) + q(x)) / 4, (Math.floor(nr / 4) + q(y)) / 4]; };
  const ecke = (P, N, U, F, z) => { p.push(P.x, P.y, P.z); n.push(N.x, N.y, N.z); u.push(U[0], U[1]); c.push(F[0], F[1], F[2]); zi.push(z); };
  const viereck = (A, NN, FF, nr, z) => { const U = [uv(nr, 0, 1), uv(nr, 1, 1), uv(nr, 1, 0), uv(nr, 0, 0)]; for (const i of [0, 1, 2, 0, 2, 3]) ecke(A[i], NN[i], U[i], FF[i], z); };
  // Ein Rohr durch die Punkte P mit den Halbmessern R (Stamm, Ast)
  const rohr = (P, R, seiten) => {
    const ringe = P.map((q, i) => {
      const t = V(0, 0, 0).subVectors(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
      const a = V(0, 0, 0).crossVectors(t, Math.abs(t.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), b = V(0, 0, 0).crossVectors(t, a);
      return Array.from({ length: seiten + 1 }, (_, j) => { const g = j / seiten * 6.2832, N = V(0, 0, 0).addScaledVector(a, Math.cos(g)).addScaledVector(b, Math.sin(g)); return [q.clone().addScaledVector(N, R[i]), N]; });
    });
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < seiten; j++) {
      const A = ringe[i][j], B = ringe[i][j + 1], C = ringe[i + 1][j + 1], D = ringe[i + 1][j], f = y => { const k = y < 0.02 ? 0.72 : 0.95; return [k, k, k]; };
      const x0 = j / seiten, x1 = (j + 1) / seiten, y0 = i % 2, y1 = 1 - y0, U = [uv(S.rinde, x0, y0), uv(S.rinde, x1, y0), uv(S.rinde, x1, y1), uv(S.rinde, x0, y1)], E = [A, B, C, D];
      for (const q of [0, 2, 1, 0, 3, 2]) ecke(E[q][0], E[q][1], U[q], f(E[q][0].y), 0);
    }
  };
  const farbe = (h, stich = 0) => [hell.r * h * (1 + stich), hell.g * h, hell.b * h * (1 - stich)];

  if (S.tanne) {
    const oben = 0.985;
    rohr([V(0, 0, 0), V(0, 0.04, 0), V(0, 0.5, 0), V(0, oben, 0)], [S.stamm * 1.5, S.stamm, S.stamm * 0.6, 0.002], fern ? 4 : 8);
    const etagen = fern ? 9 : 16;
    // das dunkle Innere: ein schmaler Kegel, damit man nicht hindurchschaut
    const kern = 6, kr = fern ? 0.19 : 0.13;
    for (let j = 0; j < kern; j++) {
      const a = j / kern * 6.2832, b = (j + 1) / kern * 6.2832, A = V(Math.cos(a) * kr, 0.14, Math.sin(a) * kr), B = V(Math.cos(b) * kr, 0.14, Math.sin(b) * kr), T = V(0, 0.93, 0), F = farbe(fern ? 0.8 : 0.55);
      const na = V(Math.cos(a), 0.3, Math.sin(a)).normalize(), nb = V(Math.cos(b), 0.3, Math.sin(b)).normalize();
      ecke(A, na, uv(DICHT_NADEL, 0, 1), F, 0); ecke(T, V(0, 1, 0), uv(DICHT_NADEL, 0.5, 0), F, 0); ecke(B, nb, uv(DICHT_NADEL, 1, 1), F, 0);
    }
    for (let e = 0; e < etagen; e++) {
      const v = e / (etagen - 1), y = 0.17 + Math.pow(v, 0.92) * 0.79, lang = (0.27 * Math.pow(1 - v, 0.85) + 0.035) * (0.92 + w() * 0.16), zahl = Math.round((fern ? 6 : 11) - v * (fern ? 2 : 5)), dreh = w() * 6.28;
      for (let i = 0; i < zahl; i++) {
        const a = dreh + i / zahl * 6.2832 + (w() - 0.5) * 0.25, l = lang * (0.86 + w() * 0.28), D = V(Math.cos(a), 0, Math.sin(a)), Q = V(-D.z, 0, D.x), b = l * (fern ? 0.75 : 0.5);
        const faellt = l * (0.62 - v * 0.35), hoch = 0.02, F = farbe((0.72 + v * 0.42) * (0.88 + w() * 0.24), (w() - 0.5) * 0.08), Fi = F.map(q => q * 0.55);
        const punkt = (t, s) => V(0, y + hoch * Math.sin(t * 3.14) - faellt * t * t * 0.75 - faellt * t * 0.25 - Math.abs(s) * b * 0.2, 0).addScaledVector(D, l * t).addScaledVector(Q, s * b * (1.02 - 0.42 * t));
        const N = V(D.x * 0.8, 0.62, D.z * 0.8).normalize(), teile = fern ? 1 : 2;
        for (let t = 0; t < teile; t++) {
          const t0 = t / teile, t1 = (t + 1) / teile, E = [punkt(t0, -1), punkt(t0, 1), punkt(t1, 1), punkt(t1, -1)], U = [uv(S.zweig[i % 2], 0, 1 - t0), uv(S.zweig[i % 2], 1, 1 - t0), uv(S.zweig[i % 2], 1, 1 - t1), uv(S.zweig[i % 2], 0, 1 - t1)];
          const misch = q => F.map((f, j) => Fi[j] + (f - Fi[j]) * q);
          for (const q of [0, 1, 2, 0, 2, 3]) ecke(E[q], N, U[q], misch(q < 2 ? t0 : t1), q < 2 ? t0 : 1);
        }
      }
    }
  } else {
    const [ky, kb, kh] = S.krone, M = V(0, ky, 0), flach = S.flach || 0.9;
    // Die Ballen: gleichmäßig um die Krone verteilt (Goldener Winkel), dazu einer in der Mitte
    const ballen = [];
    for (let i = 0; i < S.ballen; i++) {
      const h = 1 - (i + 0.5) / S.ballen * 1.72, a = i * 2.39996 + w() * 0.5, q = Math.sqrt(Math.max(0, 1 - h * h)), r = S.r * (0.82 + w() * 0.36), ab = 0.86 + w() * 0.2;
      ballen.push({ m: V(Math.cos(a) * q * (kb - r * 0.55) * ab, ky + h * (kh - r * 0.7) * ab, Math.sin(a) * q * (kb - r * 0.55) * ab), r, ton: 0.9 + w() * 0.2, stich: (w() - 0.5) * 0.12 });
    }
    // Stamm, leicht krumm, unten mit Wurzelanlauf; die Äste gehen zu den Ballen
    const kx = (w() - 0.5) * 0.05, kz = (w() - 0.5) * 0.05, st = S.stamm, mitte = y => V(kx * Math.sin(y * 4), y, kz * Math.sin(y * 3.3)), ende = ky + kh * 0.45;
    const hoehen = fern ? [0, S.astAb, ende] : [0, 0.025, 0.09, S.astAb * 0.7, S.astAb, (S.astAb + ende) / 2, ende];
    rohr(hoehen.map(mitte), hoehen.map(y => st * (y < 0.01 ? (fern ? 1.25 : 1.75) : y < 0.03 ? 1.28 : 1.05 - 0.85 * Math.pow(y / ende, 1.5))), fern ? 5 : 10);
    ballen.forEach((b, i) => {
      if (fern && (i % 4 || b.m.y > ky)) return;
      const y = S.astAb + (Math.max(0, b.m.y - S.astAb)) * 0.42 * (0.8 + w() * 0.3), A = mitte(y), Z = b.m.clone(), H = A.clone().lerp(Z, 0.5); H.y -= 0.02 + w() * 0.02;
      const bogen = t => A.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(H, 2 * t * (1 - t)).addScaledVector(Z, t * t);       // weiche Kurve von A über H nach Z
      rohr(fern ? [A, Z] : [A, bogen(0.3), bogen(0.62), Z], fern ? [st * 0.4, st * 0.1] : [st * 0.4, st * 0.25, st * 0.15, st * 0.05], fern ? 3 : 5);
    });
    // Wie hell ist eine Stelle? Unten und innen in der Krone dunkler, oben heller.
    const licht = P => { const o = (P.y - (ky - kh)) / (2 * kh), i = Math.min(1, Math.hypot(P.x / kb, (P.y - ky) / kh, P.z / kb)); return (0.52 + 0.5 * Math.max(0, Math.min(1, o))) * (0.6 + 0.45 * i); };
    const nor = (P, b) => { const A = P.clone().sub(b.m).normalize(), B = P.clone().sub(M); B.y *= kb / kh; B.normalize(); return A.multiplyScalar(0.75).add(B.multiplyScalar(0.6)).add(V(0, 0.28, 0)).normalize(); };
    // Jeder Ballen ist oben heller als unten – daran sieht man, dass die Krone aus einzelnen Laub-Wolken besteht
    const unter = (P, b) => 0.84 + 0.3 * Math.max(-1, Math.min(1, (P.y - b.m.y) / (b.r * 1.2)));
    // Das dunkle Innere (in der Ferne eins für die ganze Krone)
    if (!S.haengt) for (const b of fern ? [{ m: M, r: 1, ton: 0.8, stich: 0 }] : ballen) {
      const g = fern ? new THREE.OctahedronGeometry(1, 0).scale((kb - S.r) * 0.95, (kh - S.r) * 0.95 / flach, (kb - S.r) * 0.95) : new THREE.OctahedronGeometry(b.r * (S.flach ? 0.45 : 0.62), 1), a = g.attributes.position;
      for (let i = 0; i < a.count; i++) { const P = V(a.getX(i), a.getY(i) * flach, a.getZ(i)).add(b.m), j = i % 3; ecke(P, nor(P, b), uv(S.flach ? DICHT_NADEL : DICHT, j === 1 ? 0.6 : j === 2 ? 0.3 : 0, j === 2 ? 0.6 : 0), farbe(licht(P) * 0.62 * b.ton, b.stich), 0); }
    }
    for (const b of ballen) {
      const zahl = fern ? 4 : (S.haengt ? 13 : 22), dreh = w() * 6.28;
      for (let i = 0; i < zahl; i++) {
        const h = 1 - (i + 0.5) / zahl * 2, a = dreh + i * 2.39996, q = Math.sqrt(1 - h * h), D = V(Math.cos(a) * q, h, Math.sin(a) * q);
        const ab = b.r * (fern ? 0.42 : 0.66 + w() * 0.36), O = b.m.clone().add(V(D.x * ab, D.y * ab * flach, D.z * ab));
        // Richtung des Kärtchens: nach außen, ein bisschen verkippt
        const R = S.haengt ? V(D.x, 0, D.z).normalize() : D.clone().add(V((w() - 0.5) * 0.9, (w() - 0.5) * 0.9, (w() - 0.5) * 0.9)).normalize();
        const X = V(0, 0, 0).crossVectors(V(0, 1, 0), R); if (X.lengthSq() < 0.01) X.set(1, 0, 0); X.normalize();
        const Y = V(0, 0, 0).crossVectors(R, X);
        if (!S.haengt) { const g = w() * 6.28, X2 = X.clone().multiplyScalar(Math.cos(g)).addScaledVector(Y, Math.sin(g)); Y.multiplyScalar(Math.cos(g)).addScaledVector(X, -Math.sin(g)); X.copy(X2); }
        const g = b.r * (fern ? 1.12 : 0.68) * (0.85 + w() * 0.35), gy = S.haengt ? g * 1.35 : g;
        const E = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => O.clone().addScaledVector(X, s * g).addScaledVector(Y, t * gy));
        const t = b.ton * (0.88 + w() * 0.24), st2 = b.stich + (w() - 0.5) * 0.08;
        viereck(E, E.map(P => nor(P, b)), E.map(P => farbe(licht(P) * t * unter(P, b), st2)), S.zweig[i % 2], 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry(); let hoch = 0; for (let i = 1; i < p.length; i += 3) hoch = Math.max(hoch, p[i]);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p.map(q => q / hoch), 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.setAttribute('zitter', new THREE.Float32BufferAttribute(zi, 1));
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  fertigeFormen.set(key, geo); return geo;
}

// Welche Sorte steht wo? Eine Straße hat eine einheitliche Allee, im Park und in den Gärten ist es bunt gemischt.
// b = { x, z, art, strasse, h }, viertel = Name des Viertels
export function sorteFuer(b, viertel) {
  const z = Math.abs(Math.sin(b.x * 12.9898 + b.z * 78.233) * 43758.5453) % 1;
  if (b.art === 'fichte') return z < 0.55 ? 'fichte' : 'kiefer';
  if (b.strasse) return viertel === 'einzel' || viertel === 'reihe' ? 'ahorn' : 'linde';
  if (viertel === 'park' || viertel === 'wall') return z < 0.36 ? 'eiche' : z < 0.64 ? 'linde' : z < 0.84 ? 'ahorn' : 'birke';
  return z < 0.42 ? 'ahorn' : z < 0.7 ? 'linde' : 'birke';
}
// Kein Baum ist genau so grün wie der nächste (wird mit den Farben im Bild malgenommen)
export const TOENE = ['#ffffff', '#eef4e2', '#fbf6dc', '#e2ecd8', '#f6fff0'];
