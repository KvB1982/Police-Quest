// Blaulicht über Möwenbrück – Lotte, der Diensthund (seit 06.12.2026).
//
// Das Modell (assets/modelle/lotte.glb) ist ein Schäferhund aus 3D AI Studio: eine starre Form ohne Knochen, Nase nach +z, Pfoten auf y = 0.
// Damit Lotte laufen, sitzen, liegen und schnuppern kann, bekommt sie hier beim Laden ein Gerüst aus 15 Knochen:
// Rumpf (vorn und hinten), Hals, Kopf, zwei Glieder für den Schwanz und je zwei für jedes Bein.
// Welcher Knochen welchen Teil der Haut bewegt, rechnen wir aus der Lage der Ecken aus (gewichte): Ecken unten an den Beinen
// gehören ganz zum Bein, oben am Rumpf ganz zum Rumpf, dazwischen wird weich gemischt, damit nichts reißt.
// Bewegt wird von Hand (keine Aufnahmen): Trab mit diagonalen Beinpaaren, Atmen, Wedeln, Hinsetzen, Hinlegen, Nase zum Boden.
// Bis das Modell geladen ist (oder wenn es fehlt), bleibt der alte Hund aus Kisten.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const GROSS = 1.08;          // so viel größer als die Datei: Widerrist dann etwa 60 cm, wie bei einer Schäferhündin
const HELLER = 1.15;         // das Fell ist im Bild recht dunkel
// Die Knochen: Name, Eltern-Knochen, Ort in der Datei (Meter, vor dem Vergrößern)
const KNOCHEN = [
  ['wurzel', null, 0, 0.45, 0],
  ['brust', 'wurzel', 0, 0.45, 0.16],
  ['hals', 'brust', 0, 0.5, 0.27],
  ['kopf', 'hals', 0, 0.6, 0.33],
  ['becken', 'wurzel', 0, 0.46, -0.22],
  ['schwanz1', 'becken', 0, 0.46, -0.4],
  ['schwanz2', 'schwanz1', 0, 0.3, -0.46],
  ['vl', 'brust', 0.08, 0.4, 0.22], ['vl2', 'vl', 0.08, 0.2, 0.22],
  ['vr', 'brust', -0.08, 0.4, 0.22], ['vr2', 'vr', -0.08, 0.2, 0.22],
  ['hl', 'becken', 0.1, 0.42, -0.27], ['hl2', 'hl', 0.1, 0.2, -0.35],
  ['hr', 'becken', -0.1, 0.42, -0.27], ['hr2', 'hr', -0.1, 0.2, -0.35],
];
const NR = Object.fromEntries(KNOCHEN.map((k, i) => [k[0], i]));
const glatt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Für jede Ecke: welche Knochen (höchstens 4) und wie stark. Die Grenzen sind am Modell abgemessen (Seitenansicht in Scheiben).
function gewichte(x, y, z) {
  const w = {};
  const dazu = (n, g) => { if (g > 0.001) w[n] = (w[n] || 0) + g; };
  // 1. Schwanz: alles hinter dem Po
  const sw = glatt(-0.37, -0.40, z) * (y > 0.08 ? 1 : 0);
  // 2. Beine: unterhalb des Rumpfs, nicht in der Mitte (dort ist die Brust)
  const seite = x >= 0 ? 'l' : 'r', ax = Math.abs(x);
  const vorn = z > -0.05, breit = glatt(0.025, 0.055, ax);
  const bw = (1 - sw) * breit * (vorn ? glatt(0.42, 0.3, y) * glatt(-0.05, 0.08, z) : glatt(0.45, 0.33, y) * glatt(-0.08, -0.16, z));
  const unten = vorn ? glatt(0.25, 0.17, y) : glatt(0.26, 0.18, y);
  const bein = (vorn ? 'v' : 'h') + seite;
  dazu(bein, bw * (1 - unten)); dazu(bein + '2', bw * unten);
  // 3. Hals und Kopf: vorn oben
  const rest = (1 - sw) * (1 - bw);
  const kw = rest * glatt(0.21, 0.28, z) * glatt(0.44, 0.5, y);
  const kopf = glatt(0.29, 0.35, z);
  dazu('kopf', kw * kopf); dazu('hals', kw * (1 - kopf));
  // 4. Rumpf: vorn die Brust, hinten das Becken
  const rw = rest - kw, b = glatt(-0.14, 0.08, z);
  dazu('brust', rw * b); dazu('becken', rw * (1 - b));
  // Schwanz in zwei Glieder
  const s2 = glatt(0.42, 0.3, y);
  dazu('schwanz1', sw * (1 - s2) * glatt(-0.36, -0.40, z) + 0); dazu('schwanz2', sw * s2);
  const sRest = sw - (w.schwanz1 || 0) - (w.schwanz2 || 0); dazu('becken', sRest);
  // die vier stärksten behalten
  const liste = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), summe = liste.reduce((s, e) => s + e[1], 0) || 1;
  const idx = [0, 0, 0, 0], gew = [0, 0, 0, 0];
  liste.forEach(([n, g], i) => { idx[i] = NR[n]; gew[i] = g / summe; });
  if (!liste.length) { idx[0] = NR.brust; gew[0] = 1; }
  return [idx, gew];
}

let vorlage = null;
const NOCHMAL = [2000, 6000, 15000];
function ladeVorlage() {
  if (vorlage) return vorlage;
  vorlage = new Promise(ok => {
    let versuch = 0;
    const holen = () => new GLTFLoader().load(new URL('../assets/modelle/lotte.glb', import.meta.url).href, g => {
      let netz = null; g.scene.traverse(o => { if (o.isMesh && !netz) netz = o; });
      if (!netz) return ok(null);
      const geo = netz.geometry, p = geo.attributes.position, n = p.count;
      const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const [a, b] = gewichte(p.getX(i), p.getY(i), p.getZ(i)); si.set(a, i * 4); sw.set(b, i * 4); }
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
      geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
      const alt = netz.material;
      const mat = new THREE.MeshStandardMaterial({ map: alt.map, roughness: 0.92, metalness: 0, color: new THREE.Color(HELLER, HELLER, HELLER) });
      if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
      ok({ geo, mat });
    }, undefined, () => { if (versuch < NOCHMAL.length) setTimeout(holen, NOCHMAL[versuch++]); else { vorlage = null; ok(null); } });
    holen();
  });
  return vorlage;
}

// Baut aus der Vorlage einen Hund mit eigenem Gerüst und hängt ihn an die Gruppe g (der Kisten-Hund verschwindet).
export function hundEinsetzen(g) {
  ladeVorlage().then(v => {
    if (!v) return;
    const knochen = KNOCHEN.map(([name]) => { const b = new THREE.Bone(); b.name = name; return b; });
    KNOCHEN.forEach(([, eltern, x, y, z], i) => {
      const b = knochen[i];
      if (eltern === null) b.position.set(x, y, z);
      else { const e = KNOCHEN[NR[eltern]]; b.position.set(x - e[2], y - e[3], z - e[4]); knochen[NR[eltern]].add(b); }
    });
    const haut = new THREE.SkinnedMesh(v.geo, v.mat);
    haut.add(knochen[0]); haut.bind(new THREE.Skeleton(knochen));
    haut.castShadow = true; haut.frustumCulled = false;
    const huelle = new THREE.Group(); huelle.scale.setScalar(GROSS); huelle.add(haut);
    for (const k of g.userData.kisten || []) k.visible = false;
    g.add(huelle);
    const K = Object.fromEntries(knochen.map(b => [b.name, b]));
    g.userData.hundAnim = { K, grund: knochen.map(b => b.position.clone()), phase: 0, tempo: 0, steht: 0, sitz: 0, lieg: 0, schnupper: 0, zeit: Math.random() * 10 };
    g.userData.schwanz = null;
  });
}

// Das Spiel meldet jedes Bild, wie schnell Lotte gerade läuft (m/s).
export function hundTempo(g, tempo) { const A = g.userData.hundAnim; if (A) A.tempo = tempo; }

// Ein Bild weiter. art: 'liegen' (auf ihrem Platz), 'folgen' (läuft mit dir), 'spur' (Nase am Boden auf der Fährte)
export function hundSchritt(g, dt, art) {
  const A = g.userData.hundAnim; if (!A) return;
  const K = A.K, t = (A.zeit += dt), tempo = A.tempo;
  A.steht = tempo > 0.2 ? 0 : A.steht + dt;
  // Wohin soll die Haltung gehen? Liegen auf dem Platz, sitzen, wenn sie eine Weile bei dir wartet, sonst stehen.
  const sollLieg = art === 'liegen' && tempo < 0.2 ? 1 : 0;
  const sollSitz = !sollLieg && art !== 'spur' && A.steht > 2.5 ? 1 : 0;
  const sollNase = art === 'spur' && tempo > 0.2 ? 1 : 0;
  const weich = (ist, soll, wie) => ist + (soll - ist) * Math.min(1, dt * wie);
  A.lieg = weich(A.lieg, sollLieg, 2.2); A.sitz = weich(A.sitz, sollSitz, 3); A.schnupper = weich(A.schnupper, sollNase, 4);
  const L = A.lieg, S = A.sitz, N = A.schnupper;
  // Gangart: Trab mit diagonalen Paaren (vorn links + hinten rechts). Ein Schritt-Paar ist etwa 1,1 m lang.
  const lauf = Math.min(1, tempo / 1.2);
  A.phase += dt * tempo / 1.1 * Math.PI * 2;
  const p = A.phase, amp = lauf * Math.min(0.62, 0.32 + tempo * 0.06);
  const schwung = (ph) => -amp * Math.sin(ph);                       // Bein nach vorn = negativ
  const heben = (ph) => lauf * Math.max(0, Math.cos(ph)) * (0.5 + Math.min(0.5, tempo * 0.08));
  for (const k of Object.values(K)) k.rotation.set(0, 0, 0);
  K.wurzel.position.copy(A.grund[0]);
  // Laufen
  K.vl.rotation.x = schwung(p); K.hr.rotation.x = schwung(p) * 0.85;
  K.vr.rotation.x = schwung(p + Math.PI); K.hl.rotation.x = schwung(p + Math.PI) * 0.85;
  K.vl2.rotation.x = heben(p) * 1.1; K.vr2.rotation.x = heben(p + Math.PI) * 1.1;
  K.hr2.rotation.x = -heben(p) * 0.6; K.hl2.rotation.x = -heben(p + Math.PI) * 0.6;
  K.wurzel.position.y += -lauf * 0.012 * Math.abs(Math.sin(p)) + Math.sin(t * 2.1) * 0.003 * (1 - lauf);
  K.wurzel.rotation.z = lauf * Math.sin(p) * 0.03;
  K.kopf.rotation.x = lauf * Math.sin(p * 2) * 0.04;
  // Stehen: atmen, ab und zu umsehen
  K.brust.scale.setScalar(1 + Math.sin(t * 2.1) * 0.008 * (1 - lauf));
  K.hals.rotation.y = (1 - lauf) * Math.sin(t * 0.37) * 0.25 * (1 - N);
  // Schwanz: wedeln, beim Laufen locker mitschwingen, beim Liegen langsam
  K.schwanz1.rotation.x = -0.15 * lauf;
  K.schwanz1.rotation.y = Math.sin(t * (L > 0.5 ? 3 : 8)) * (L > 0.5 ? 0.15 : lauf ? 0.12 : 0.35);
  K.schwanz2.rotation.y = Math.sin(t * (L > 0.5 ? 3 : 8) - 0.8) * 0.2;
  // Schnuppern: Hals und Kopf zum Boden
  K.hals.rotation.x += N * 0.75; K.kopf.rotation.x += N * 0.35 + N * Math.sin(t * 11) * 0.04;
  // Sitzen: Rumpf vorn hoch, Po auf den Boden, Hinterbeine nach vorn gefaltet, Vorderbeine bleiben senkrecht
  if (S > 0.001) {
    const ph = 0.62 * S;
    K.wurzel.rotation.x += -ph; K.wurzel.position.y += -0.17 * S; K.wurzel.position.z += -0.02 * S;
    for (const v of ['vl', 'vr']) { K[v].rotation.x = K[v].rotation.x * (1 - S) + ph * 1.0; K[v + '2'].rotation.x *= (1 - S); }
    for (const h of ['hl', 'hr']) { const s = h === 'hl' ? 1 : -1;
      K[h].rotation.x = K[h].rotation.x * (1 - S) - 1.05 * S; K[h].rotation.z = s * 0.18 * S; K[h + '2'].rotation.x = K[h + '2'].rotation.x * (1 - S) + 1.75 * S; }
    K.hals.rotation.x += 0.3 * S; K.kopf.rotation.x += 0.2 * S;
    K.schwanz1.rotation.x += 0.9 * S;
  }
  // Liegen (wie eine Sphinx): Bauch am Boden, Vorderbeine nach vorn, Hinterbeine seitlich untergeschlagen, Schwanz flach nach hinten
  if (L > 0.001) {
    K.wurzel.position.y += -0.27 * L;
    for (const v of ['vl', 'vr']) { K[v].rotation.x = K[v].rotation.x * (1 - L) - 1.15 * L; K[v + '2'].rotation.x = K[v + '2'].rotation.x * (1 - L) - 0.35 * L; }
    for (const h of ['hl', 'hr']) { const s = h === 'hl' ? 1 : -1;
      K[h].rotation.x = K[h].rotation.x * (1 - L) - 1.36 * L; K[h].rotation.z = s * 0.2 * L; K[h + '2'].rotation.x = K[h + '2'].rotation.x * (1 - L) + 0.6 * L; }
    K.hals.rotation.x += -0.1 * L; K.kopf.rotation.x += 0.12 * L;
    K.schwanz1.rotation.x += 1.15 * L;
  }
}

// Zum Ansehen im Werkzeug tools/hund.html
export const HUND = { KNOCHEN, gewichte, ladeVorlage };
