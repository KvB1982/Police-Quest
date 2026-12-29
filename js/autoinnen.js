// Blaulicht über Möwenbrück – Autos von innen und nach einem Unfall (seit 29.12.2026).
//
// Die Autos sind aus einem Stück. Hier schneiden wir die Fahrertür mit einer geraden Kante heraus (tuerTrennen), bauen einen Innenraum
// mit Sitzen, Lenkrad und Armaturenbrett (innenraum), verkleiden die Tür von innen (tuerInnen) und verbeulen die Schnauze (verbeulen).
// Maße in Metern: x = links im Auto ist plus, y = oben, z = vorn ist plus.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- Dreiecke als Listen von Zahlen: eine Ecke = alle Angaben hintereinander (Ort, Richtung, Bildstelle) ----------
function lesen(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo, namen = Object.keys(g.attributes).filter(n => n !== 'position'); namen.unshift('position');
  const breit = namen.map(n => g.attributes[n].itemSize), ecken = [];
  for (let i = 0; i < g.attributes.position.count; i++) { const e = []; namen.forEach((n, k) => { for (let s = 0; s < breit[k]; s++) e.push(g.attributes[n].getComponent(i, s)); }); ecken.push(e); }
  return { namen, breit, ecken };
}
function schreiben({ namen, breit }, ecken) {
  const geo = new THREE.BufferGeometry(); let ab = 0;
  namen.forEach((n, k) => { const f = new Float32Array(ecken.length * breit[k]); ecken.forEach((e, i) => { for (let s = 0; s < breit[k]; s++) f[i * breit[k] + s] = e[ab + s]; }); geo.setAttribute(n, new THREE.BufferAttribute(f, breit[k])); ab += breit[k]; });
  geo.computeBoundingBox(); geo.computeBoundingSphere(); return geo;
}
const zwischen = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// Ein Vieleck an einer Linie in zwei Teile schneiden. L = [a, b, c]: drinnen ist, wo a·z + b·y kleiner als c ist
function teilen(eck, [a, b, c]) {
  const drin = [], raus = [], d = eck.map(e => a * e[2] + b * e[1] - c);
  eck.forEach((e, i) => { const j = (i + 1) % eck.length; (d[i] <= 0 ? drin : raus).push(e);
    if ((d[i] <= 0) !== (d[j] <= 0)) { const m = zwischen(e, eck[j], d[i] / (d[i] - d[j])); drin.push(m); raus.push(m); } });
  return [drin, raus];
}
const faecher = (eck, ziel) => { for (let i = 1; i + 1 < eck.length; i++) ziel.push(eck[0], eck[i], eck[i + 1]); };

const TUER_OBEN = 0.72;       // so weit hinten (Anteil der Türlänge) endet die schräge Säule neben der Windschutzscheibe am Dach

// ---------- Die Fahrertür heraustrennen ----------
// Zurück: { tuer, rest, umriss, seite, … } oder null, wenn es nicht passt. seite(y) = wie weit außen das Blech in dieser Höhe ist.
export function tuerTrennen(geo, R, lang) {
  if (!geo.boundingBox) geo.computeBoundingBox();
  const bb = geo.boundingBox, hoch = bb.max.y, D = lesen(geo), E = D.ecken;
  const zf = R.vorn - R.r * 1.12, zr = zf - lang, yu = R.r * 0.8, yo = hoch * 0.915, gurt = hoch * 0.625;       // vorn, hinten, unten, oben, Unterkante vom Fenster
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), T = [];
  for (let i = 0; i < E.length; i += 3) { a.fromArray(E[i]); b.fromArray(E[i + 1]); c.fromArray(E[i + 2]); n.crossVectors(b.clone().sub(a), c.clone().sub(a)); const fl = n.length(); n.normalize();
    T.push({ i, x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3, z: (a.z + b.z + c.z) / 3, nx: n.x, fl, y0: Math.min(a.y, b.y, c.y), y1: Math.max(a.y, b.y, c.y), z1: Math.max(a.z, b.z, c.z) }); }
  // Wie weit außen ist das Blech? In 14 Höhen der mittlere Wert aller Dreiecke, die nach links schauen (nach Fläche gewichtet)
  const N = 14, stufen = [];
  for (let k = 0; k <= N; k++) { const y = yu + (yo - yu) * k / N, w = [];
    for (const t of T) if (t.nx > 0.55 && t.x > bb.max.x * 0.55 && t.z < zf && t.z > zr && t.y0 < y + 0.04 && t.y1 > y - 0.04) w.push([t.x, t.fl]);
    w.sort((p, q) => p[0] - q[0]); const halb = w.reduce((s, p) => s + p[1], 0) / 2; let s = 0, x = null; for (const p of w) { s += p[1]; if (s >= halb) { x = p[0]; break; } } stufen.push(x); }
  if (stufen.filter(x => x !== null).length < 8) return null;
  for (let k = 0; k <= N; k++) if (stufen[k] === null) stufen[k] = stufen[k - 1] ?? stufen.find(x => x !== null);
  const seite = y => { const k = Math.max(0, Math.min(N - 0.001, (y - yu) / (yo - yu) * N)), i = Math.floor(k); return stufen[i] + (stufen[i + 1] - stufen[i]) * (k - i); };
  // Oben vorn folgt die Kante der schrägen Säule neben der Windschutzscheibe
  const saeule = zf - lang * TUER_OBEN, umriss = [[zr, yu], [zf, yu], [zf, gurt], [saeule, yo], [zr, yo]];       // [z, y], gegen den Uhrzeiger
  const linien = umriss.map((p, i) => { const q = umriss[(i + 1) % umriss.length], la = q[1] - p[1], lb = -(q[0] - p[0]); return [la, lb, la * p[0] + lb * p[1]]; });
  const tuer = [], rest = [];
  for (const t of T) {
    const drei = [E[t.i], E[t.i + 1], E[t.i + 2]], s = seite(t.y);
    // Der Außenspiegel bleibt ganz und geht mit der Tür mit (ganz vorn sind wir strenger, dort beginnt schon der Kotflügel)
    if (t.x > (t.z < zf - 0.12 ? s : Math.max(s, seite(gurt))) + 0.03 && t.y > gurt - 0.1 && t.y < gurt + 0.26 && t.z < zf + 0.12 && t.z > zf - 0.6) { tuer.push(...drei); continue; }
    if (t.x < s - 0.24 || (t.x < s - 0.13 && t.nx > 0.25)) { rest.push(...drei); continue; }        // liegt weiter innen: gehört nicht zur Tür
    let eck = drei;
    for (const L of linien) { const [drin, raus] = teilen(eck, L); if (raus.length > 2) faecher(raus, rest); eck = drin; if (eck.length < 3) break; }
    if (eck.length > 2) faecher(eck, tuer);
  }
  if (tuer.length < 90) return null;
  // Hat das Modell selbst schon Sitze? (Dann liegen viele Dreiecke mitten im Wagen.)
  const sitze = T.filter(t => Math.abs(t.x) < seite(gurt) - 0.3 && Math.abs(t.x) > 0.12 && t.y > yu + 0.2 && t.y < gurt && t.z < zf - 0.35 && t.z > zr - 0.6).length;
  return { tuer: schreiben(D, tuer), rest: schreiben(D, rest), umriss, seite, zf, zr, yu, yo, gurt, hoch, sitze, x: bb.max.x };
}

// ---------- Viele kleine Teile zu einer Form zusammenfügen (kostet dann nur einen Zeichenaufruf) ----------
class Teile {
  constructor() { this.pos = []; this.nor = []; this.far = []; }
  dazu(geo, farbe, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    const c = new THREE.Color(farbe), n = g.attributes.position.count; this.pos.push(...g.attributes.position.array); this.nor.push(...g.attributes.normal.array); for (let i = 0; i < n; i++) this.far.push(c.r, c.g, c.b);
  }
  kasten(b, h, t, farbe, x, y, z, rx = 0, rund = 0.03) { this.dazu(new RoundedBoxGeometry(b, h, t, 2, Math.min(rund, b / 2.01, h / 2.01, t / 2.01)), farbe, x, y, z, rx); }
  netz() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.far, 3));
    return new THREE.Mesh(g, INNEN_MAT);
  }
}
// Drinnen ist es unter dem Dach dunkel. Ein klein wenig eigenes Licht, damit man die Sitze erkennt.
const INNEN_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
const HELL = 0.16;
INNEN_MAT.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor * ${HELL.toFixed(2)} * clamp( length( ambientLightColor ), 0.0, 1.0 );`); };
const STOFF = '#565b66', STOFF2 = '#3b3f48', PLASTIK = '#2b2e34', MATTE = '#24262b', SILBER = '#b9bec5', HIMMEL = '#b9b6ae';

// ---------- Der Innenraum ----------
export function innenraum(M) {
  const T = new Teile(), xi = M.seite(M.gurt) - 0.1, xs = M.x * 0.42, zm = (M.zf + M.zr) / 2, boden = M.yu - 0.01, lang = M.zf - M.zr + 1.0, zb = M.zf - lang / 2;
  T.kasten(xi * 2, 0.04, lang, MATTE, 0, boden, zb);                                                    // Boden
  const hv = M.zf - TUER_OBEN * (M.zf - M.zr) - 0.05, hh = M.zr - 0.85; T.kasten(M.seite(M.yo) * 2 - 0.24, 0.02, hv - hh, HIMMEL, 0, M.yo - 0.015, (hv + hh) / 2);                            // Himmel
  T.kasten(xi * 2, M.gurt - boden, 0.05, MATTE, 0, (M.gurt + boden) / 2, M.zf + 0.04);                    // Spritzwand
  // Beifahrertür von innen
  T.kasten(0.06, M.gurt - boden - 0.02, lang - 0.05, STOFF2, -xi + 0.02, (M.gurt + boden) / 2, zb); T.kasten(0.09, 0.06, 0.5, PLASTIK, -xi + 0.08, M.gurt - 0.26, zm - 0.02);
  // Armaturenbrett: Wulst, Kante, Handschuhfach, Bildschirm, Lüftung, Haube über den Anzeigen
  const zd = M.zf - 0.06, yd = M.gurt - 0.12;
  T.kasten(xi * 2 - 0.04, 0.2, 0.3, PLASTIK, 0, yd, zd, 0, 0.08); T.kasten(xi * 2 - 0.06, 0.035, 0.03, SILBER, 0, yd - 0.04, zd - 0.15); T.kasten(0.42, 0.15, 0.06, STOFF2, -xs, yd - 0.15, zd - 0.06);
  T.kasten(0.24, 0.14, 0.03, '#0c0f14', 0.02, yd + 0.13, zd - 0.12, 0.2, 0.012); T.kasten(0.21, 0.11, 0.01, '#2d5f8a', 0.02, yd + 0.13, zd - 0.138, 0.2, 0.004);
  T.kasten(0.36, 0.08, 0.18, PLASTIK, xs, yd + 0.12, zd - 0.06, 0, 0.035);
  for (const x of [-0.17, 0.2]) T.kasten(0.1, 0.05, 0.02, '#111317', x, yd + 0.03, zd - 0.155, 0, 0.006);
  // Lenkrad: Kranz, Nabe, drei Speichen, Säule
  const zl = zm + 0.33, yl = M.gurt - 0.06, kipp = 0.42, c = Math.cos(kipp), s = Math.sin(kipp), am = (x, y) => [xs + x, yl + y * c, zl + y * s];
  T.dazu(new THREE.TorusGeometry(0.18, 0.017, 8, 28), '#17181b', xs, yl, zl, kipp); T.kasten(0.13, 0.1, 0.05, '#1f2126', xs, yl, zl, kipp, 0.024);
  for (const x of [-0.11, 0.11]) T.kasten(0.12, 0.03, 0.02, SILBER, ...am(x, 0), kipp, 0.008); T.kasten(0.035, 0.12, 0.02, SILBER, ...am(0, -0.11), kipp, 0.008);
  T.dazu(new THREE.CylinderGeometry(0.035, 0.045, 0.26, 10), PLASTIK, xs, yl - 0.05, zl + 0.13, Math.PI / 2 + kipp);
  // Mittelkonsole, Schalthebel, Handbremse, Pedale
  T.kasten(0.2, 0.24, 0.95, PLASTIK, 0, boden + 0.13, zm - 0.02); T.dazu(new THREE.CylinderGeometry(0.009, 0.012, 0.15, 8), SILBER, 0, boden + 0.31, zm + 0.16, -0.15); T.dazu(new THREE.SphereGeometry(0.03, 10, 8), '#17181b', 0, boden + 0.39, zm + 0.15);
  T.kasten(0.03, 0.03, 0.22, '#17181b', 0.02, boden + 0.29, zm - 0.18, 0.2, 0.012);
  for (const [x, b] of [[-0.12, 0.07], [0, 0.07], [0.1, 0.05]]) T.kasten(b, 0.08, 0.015, SILBER, xs - x, boden + 0.13, M.zf - 0.08, -0.5, 0.004);
  // Zwei Sitze vorn: Kissen mit Wangen, Lehne, Kopfstütze
  const ys = Math.max(boden + 0.2, 0.47);
  for (const x of [xs, -xs]) {
    T.kasten(0.44, 0.13, 0.5, STOFF, x, ys, zm - 0.1, -0.08, 0.05); T.kasten(0.4, ys - boden - 0.05, 0.42, PLASTIK, x, (ys + boden) / 2 - 0.02, zm - 0.12);
    const zl2 = M.zr + 0.13, r = -0.22, ob = (y, z = 0) => [ys + 0.02 + y * Math.cos(r) - z * Math.sin(r), zl2 + y * Math.sin(r) + z * Math.cos(r)];
    T.kasten(0.43, 0.6, 0.12, STOFF, x, ...ob(0.32), r, 0.055);
    for (const w of [-0.2, 0.2]) { T.kasten(0.07, 0.13, 0.46, STOFF2, x + w, ys + 0.04, zm - 0.1, -0.08, 0.034); T.kasten(0.07, 0.46, 0.13, STOFF2, x + w, ...ob(0.27, 0.05), r, 0.034); }
    for (const w of [-0.06, 0.06]) T.dazu(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 6), SILBER, x + w, ...ob(0.65), r);
    T.kasten(0.25, 0.15, 0.09, STOFF, x, ...ob(0.75, 0.01), r, 0.042);
  }
  // Rückbank und Gurt an der Säule
  T.kasten(xi * 2 - 0.1, 0.16, 0.45, STOFF, 0, ys, M.zr - 0.52, 0, 0.05); T.kasten(xi * 2 - 0.1, 0.55, 0.12, STOFF, 0, ys + 0.3, M.zr - 0.78, -0.2, 0.05);
  T.kasten(0.012, 0.75, 0.045, '#15161a', M.seite(M.gurt) - 0.13, M.gurt - 0.02, M.zr - 0.02, 0, 0.005);
  return T.netz();
}
// Der Rahmen um das Loch in der Karosserie: So sieht man an der Schnittkante Blech und Dichtung statt ins Leere
export function tuerRahmen(M, tief = 0.13, farbe = '#1a1b1e') {
  const T = new Teile(), pos = [], u = M.umriss;
  u.forEach((p, i) => { const q = u[(i + 1) % u.length], st = 6; for (let k = 0; k < st; k++) { const a = k / st, b = (k + 1) / st, z1 = p[0] + (q[0] - p[0]) * a, y1 = p[1] + (q[1] - p[1]) * a, z2 = p[0] + (q[0] - p[0]) * b, y2 = p[1] + (q[1] - p[1]) * b, x1 = M.seite(y1) - 0.004, x2 = M.seite(y2) - 0.004;
    const t1 = y1 > M.gurt ? tief * 0.6 : tief, t2 = y2 > M.gurt ? tief * 0.6 : tief;       // am Fensterrahmen schmaler
    pos.push(x1, y1, z1, x2, y2, z2, x2 - t2, y2, z2, x1, y1, z1, x2 - t2, y2, z2, x1 - t1, y1, z1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); T.dazu(g, farbe); return T.netz();
}
// Die Tür von innen: Verkleidung, Armlehne, Griff, Ablagefach, Lautsprecher und die Kanten der Tür
export function tuerInnen(M) {
  const kante = tuerRahmen(M, 0.07, '#1f2125'), T = new Teile(); T.pos.push(...kante.geometry.attributes.position.array); T.nor.push(...kante.geometry.attributes.normal.array); T.far.push(...kante.geometry.attributes.color.array);
  const zm = (M.zf + M.zr) / 2, b = M.zf - M.zr - 0.02, x = Math.min(M.seite(M.yu + 0.12), M.seite(M.gurt)) - 0.085;
  T.kasten(0.03, M.gurt - M.yu - 0.03, b, STOFF2, x, (M.gurt + M.yu) / 2, zm, 0, 0.012); T.kasten(0.035, 0.22, b - 0.16, STOFF, x - 0.012, M.gurt - 0.17, zm - 0.02, 0, 0.016);
  T.kasten(0.085, 0.055, 0.52, PLASTIK, x - 0.045, M.gurt - 0.31, zm - 0.1, 0, 0.025); T.kasten(0.02, 0.03, 0.12, SILBER, x - 0.035, M.gurt - 0.12, zm + 0.3, 0, 0.009);
  T.kasten(0.06, 0.12, 0.6, PLASTIK, x - 0.03, M.yu + 0.12, zm - 0.12, 0, 0.02); T.dazu(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 20), '#17181b', x - 0.022, M.yu + 0.15, zm + 0.36, 0, 0, Math.PI / 2);
  return T.netz();
}

// ---------- Nach dem Aufprall ----------
// Die Schnauze wird eingedrückt: Erst teilen wir die großen Dreiecke vorn in kleine (jede Kante für sich, dann bleiben keine Ritzen),
// dann schieben wir jede Ecke ein Stück nach hinten. Die Haube wölbt sich hoch, der Stoßfänger hängt schief. Dieselbe Stelle rückt immer gleich weit.
// tief = so weit wird die Nase eingedrückt, ab = ab hier (z) beginnt der Schaden
export function verbeulen(geo, R, { tief = 0.42, zone = 0.95 } = {}) {
  if (!geo.boundingBox) geo.computeBoundingBox();
  const D = lesen(geo), bb = geo.boundingBox, vorn = bb.max.z, ab = vorn - zone, B = bb.max.x, FEIN = 0.11;
  let E = D.ecken;
  for (let runde = 0; runde < 4; runde++) { const neu = [];
    for (let i = 0; i < E.length; i += 3) { const a = E[i], b = E[i + 1], c = E[i + 2];
      const lang = (p, q) => Math.max(p[2], q[2]) > ab && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > FEIN, ka = lang(a, b), kb = lang(b, c), kc = lang(c, a);
      if (!ka && !kb && !kc) { neu.push(a, b, c); continue; }
      const ab_ = ka && zwischen(a, b, 0.5), bc = kb && zwischen(b, c, 0.5), ca = kc && zwischen(c, a, 0.5);
      if (ka && kb && kc) neu.push(a, ab_, ca, ab_, b, bc, ca, bc, c, ab_, bc, ca);
      else faecherOhne(neu, [a, ab_, b, bc, c, ca]); }
    E = neu; }
  // Beulen: ein paar Wellen, die nicht zueinander passen, sehen zerknittert aus
  const knit = (x, y, z) => Math.sin(x * 9.1 + z * 5.3 + 1.3) * 0.5 + Math.sin(x * 17.7 - y * 13.1 + 0.4) * 0.3 + Math.sin(y * 21.3 + z * 15.7) * 0.2;
  // Rund um die Vorderräder bleibt das Blech, wo es ist, sonst stünde das Rad frei in der Luft
  const radFrei = (x, y, z) => { if (!R) return 1; const d = (Math.hypot(z - R.vorn, y - R.r) / R.r - 1.12) / 0.55, t = Math.max(0, Math.min(1, d)), innen = Math.max(0, Math.min(1, (R.x - 0.34 - Math.abs(x)) / 0.12)); return Math.max(t * t * (3 - 2 * t), innen); };
  const mess = v => { let [x, y, z] = v; if (z <= ab) return v; const k = (z - ab) / zone, w = k * k * (3 - 2 * k) * radFrei(x, y, z), schief = 1 + 0.35 * x / B;        // links stärker als rechts
    const f = knit(x, y, z), haube = Math.max(0, Math.min(1, (y - 0.62) / 0.2));
    const e = v.slice(); e[2] = z - w * tief * schief * (0.86 + 0.22 * f); e[0] = x * (1 + 0.05 * w) + f * 0.03 * w;
    // Die Haube knickt in der Mitte nach oben, unten sackt der Stoßfänger auf einer Seite ab
    e[1] = y + haube * Math.sin(Math.PI * Math.min(1, k * 1.25)) * (0.17 + 0.05 * f) * (1 - 0.35 * Math.abs(x) / B) + (1 - haube) * w * (f * 0.025 - 0.07 * Math.max(0, x / B)); e[1] = Math.max(0.05, e[1]); return e; };
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), alt = new THREE.Vector3();
  const neu = E.map(mess), nAb = D.namen.indexOf('normal') < 0 ? -1 : D.breit.slice(0, D.namen.indexOf('normal')).reduce((s, v) => s + v, 0);
  if (nAb >= 0) for (let i = 0; i < neu.length; i += 3) { if (neu[i] === E[i] && neu[i + 1] === E[i + 1] && neu[i + 2] === E[i + 2]) continue;
    a.fromArray(neu[i]); b.fromArray(neu[i + 1]); c.fromArray(neu[i + 2]); n.crossVectors(b.sub(a), c.sub(a)); if (n.lengthSq() < 1e-14) continue; n.normalize();
    for (let j = 0; j < 3; j++) { if (neu[i + j] === E[i + j]) continue; alt.fromArray(neu[i + j], nAb).lerp(n, 0.75).normalize().toArray(neu[i + j], nAb); } }
  return schreiben(D, neu);
}
// Ein Dreieck, bei dem nur ein oder zwei Kanten geteilt sind, wieder in Dreiecke zerlegen
function faecherOhne(ziel, [a, ab, b, bc, c, ca]) {
  if (ab && bc) ziel.push(ab, b, bc, a, ab, bc, a, bc, c); else if (bc && ca) ziel.push(bc, c, ca, a, b, bc, a, bc, ca); else if (ca && ab) ziel.push(a, ab, ca, ab, b, c, ab, c, ca);
  else if (ab) ziel.push(a, ab, c, ab, b, c); else if (bc) ziel.push(a, b, bc, a, bc, c); else ziel.push(a, b, ca, b, c, ca);
}
