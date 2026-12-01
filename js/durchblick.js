// Durchblick: Häuser, die zwischen Kamera und Kim stehen, werden bis auf einen niedrigen Mauerrest weggenommen –
// wie bei einem Puppenhaus. Immer das GANZE Haus, nie nur eine Hälfte: Früher schnitt eine gerade Ebene quer durchs
// ganze Bild, dann standen links und rechts halbe Häuser mit offenen Schnittkanten da (Kristian: „Häuser werden je nach
// Perspektive abgeschnitten und nur halb dargestellt“). Jetzt prüft der Rechner für jedes Haus einzeln, ob es den Blick
// auf Kim verdeckt. Alle anderen Häuser – auch ganz vorn am Bildrand – bleiben ganz stehen.
//
// So funktioniert es:
//  - Jedes Stadthaus hat eine Nummer (in stadtbau.js an jeder Ecke als "hausNr" gespeichert, mit +1, damit 0 = kein Haus).
//  - Klötze = die Kästen der Häuser (Grundriss, Drehung, Höhe). Durchblick.schritt schaut jedes Bild, durch welche Klötze
//    die Sichtlinien von der Kamera zu Kim gehen, und schreibt deren Nummern in uWeg.
//  - Die Grafikkarte wirft an diesen Häusern alles weg, was höher als STUMPF ist.
//  - Bäume (Instanzen) werden weggenommen, wenn ihr Stamm im Streifen zwischen Kamera und Kim steht (uKam, uZiel, uKeil).
//  - Häuser, die aus vielen Einzelteilen bestehen (Hüllen von Wache, Museum, Läden), bekommen einen eigenen Schalter (ganz).
import * as THREE from 'three';

export const MAX = 24;            // so viele Häuser können gleichzeitig weggenommen sein
export const STUMPF = 1.1;        // so hoch bleibt der Mauerrest stehen (Meter) – man sieht noch, wo das Haus ist
const NACHLAUF = 0.35;            // so lange (Sekunden) bleibt ein Haus noch weg, wenn es den Blick nicht mehr verdeckt (sonst flackert es)
const KEIL = 3.2;                 // Bäume: so breit (nach jeder Seite) ist der Streifen bei Kim, in dem sie weggenommen werden
const RAND = 0.25;                // die Häuser sind beim Prüfen so viel größer (Meter), damit auch knappe Fälle zählen

// Die Werte für die Grafikkarte, gemeinsam für alle Materialien
export const U = {
  uWeg: { value: new Float32Array(MAX) },
  uStumpf: { value: STUMPF },
  uKam: { value: new THREE.Vector2(0, 1e6) },
  uZiel: { value: new THREE.Vector2(0, 1e6) },
  uKeil: { value: 0 },
};

// Hängt etwas an ein Material, ohne das, was schon dranhängt (z. B. der Wind an den Bäumen), zu verlieren.
function anhaengen(mat, name, tu) {
  const vorher = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { if (vorher) vorher.call(mat, sh, r); tu(sh); };
  const key = mat.customProgramCacheKey;
  mat.customProgramCacheKey = () => (key ? key.call(mat) : '') + '|' + name;
  mat.needsUpdate = true;
  return mat;
}
// Gemeinsamer Teil: die Höhe in der Welt merken und oben wegwerfen, wenn das Ding gerade "weg" ist.
const FRAG = sh => {
  sh.fragmentShader = 'uniform float uStumpf;\nvarying float vWeg;\nvarying float vWegY;\n' +
    sh.fragmentShader.replace('void main() {', 'void main() {\n  if (vWeg > 0.5 && vWegY > uStumpf) discard;');
  sh.uniforms.uStumpf = U.uStumpf;
};

// Stadthäuser: die Hausnummer steht an jeder Ecke (Merkmal hausNr).
export function hausMaterial(mat) {
  return anhaengen(mat, 'durchblickHaus', sh => {
    sh.uniforms.uWeg = U.uWeg;
    sh.vertexShader = `attribute float hausNr;\nuniform float uWeg[${MAX}];\nvarying float vWeg;\nvarying float vWegY;\n` + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vWeg = 0.0;
      if (hausNr > 0.5) for (int i = 0; i < ${MAX}; i++) if (abs(hausNr - uWeg[i]) < 0.5) vWeg = 1.0;
      vWegY = (modelMatrix * vec4(transformed, 1.0)).y;`);
    FRAG(sh);
  });
}

// Ein Haus aus vielen Teilen mit einem eigenen Schalter (u.value 0 = steht, 1 = weg)
export function ganzMaterial(mat, u) {
  return anhaengen(mat, 'durchblickGanz', sh => {
    sh.uniforms.uGanz = u;
    sh.vertexShader = 'uniform float uGanz;\nvarying float vWeg;\nvarying float vWegY;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vWeg = uGanz;
      vWegY = (modelMatrix * vec4(transformed, 1.0)).y;`);
    FRAG(sh);
  });
}

// Bäume (Instanzen): weg, wenn der Stamm im Streifen zwischen Kim (uZiel) und Kamera (uKam) steht.
// Der Streifen wird zur Kamera hin etwas breiter, so wie das Bild.
export function baumMaterial(mat) {
  return anhaengen(mat, 'durchblickBaum', sh => {
    Object.assign(sh.uniforms, { uKam: U.uKam, uZiel: U.uZiel, uKeil: U.uKeil });
    sh.vertexShader = 'uniform vec2 uKam;\nuniform vec2 uZiel;\nuniform float uKeil;\nvarying float vWeg;\nvarying float vWegY;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      #ifdef USE_INSTANCING
        vec2 bOrt = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz;
        vWegY = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).y;
      #else
        vec2 bOrt = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz;
        vWegY = (modelMatrix * vec4(transformed, 1.0)).y;
      #endif
      vec2 bLang = uKam - uZiel;
      float bL2 = max(1.0, dot(bLang, bLang));
      float bT = dot(bOrt - uZiel, bLang) / bL2;
      vec2 bQuer = bOrt - (uZiel + bLang * clamp(bT, 0.0, 1.0));
      vWeg = (uKeil > 0.0 && bT > -0.04 && bT < 1.0 && length(bQuer) < uKeil * (1.0 + bT * 0.6)) ? 1.0 : 0.0;`);
    FRAG(sh);
  });
}

// Geht die Strecke von a nach b (beides [x, y, z] im Haus gerechnet) durch den Kasten k = [x1, y1, z1, x2, y2, z2]?
function strecheTrifft(a, b, k) {
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) {
    const d = b[i] - a[i], lo = k[i] - RAND, hi = k[i + 3] + RAND;
    if (Math.abs(d) < 1e-9) { if (a[i] < lo || a[i] > hi) return false; continue; }
    let u = (lo - a[i]) / d, v = (hi - a[i]) / d; if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false;
  }
  return true;
}

// Ein Klotz: { x, z, c, s (Drehung wie lokal() in stadtbau.js), box: [x1, y1, z1, x2, y2, z2] im Haus gerechnet,
//              nr (Hausnummer +1) ODER u (eigener Schalter) }
export class Durchblick {
  constructor() { this.kloetze = []; this.zeit = new Map(); }
  dazu(liste) {
    for (const k of liste) {
      // Mitte des Kastens in der Welt (für die schnelle Vorprüfung) und wie weit er von dort höchstens reicht
      const cx = (k.box[0] + k.box[3]) / 2, cz = (k.box[2] + k.box[5]) / 2;
      k.mx = k.x + cx * k.c + cz * k.s; k.mz = k.z - cx * k.s + cz * k.c;
      k.r = Math.hypot(k.box[3] - k.box[0], k.box[5] - k.box[2]) / 2 + 2; this.kloetze.push(k);
    }
  }
  // Ins Haus rechnen: Welt (X, Z) → Haus (px, pz), umgekehrt zu lokal() in stadtbau.js
  lokal(k, p) { const dx = p[0] - k.x, dz = p[2] - k.z; return [dx * k.c - dz * k.s, p[1], dx * k.s + dz * k.c]; }
  // an = ob überhaupt weggenommen werden soll, kam = Kamera (Vector3), kim = { x, z, y } (y = wie hoch Kim steht, z. B. in der Wohnung)
  schritt(dt, an, kam, kim) {
    const weg = [];
    if (an) {
      // Die Sichtlinien: zu Kopf, Bauch und Füßen von Kim und zu zwei Stellen neben ihm (damit man auch sieht, wo er hinläuft)
      const vx = kam.x - kim.x, vz = kam.z - kim.z, l = Math.hypot(vx, vz) || 1, qx = -vz / l, qz = vx / l;
      const ziele = [[0, 0.2], [0, 1.0], [0, 1.8], [-1.6, 0.6], [1.6, 0.6]].map(([q, y]) => [kim.x + qx * q, y + (kim.y || 0), kim.z + qz * q]);
      const A = [kam.x, kam.y, kam.z], mx = (kam.x + kim.x) / 2, mz = (kam.z + kim.z) / 2, halb = l / 2 + 3;
      for (const k of this.kloetze) {
        if (Math.abs(k.mx - mx) > halb + k.r || Math.abs(k.mz - mz) > halb + k.r) continue;       // weit weg vom Blick: gar nicht erst rechnen
        const a = this.lokal(k, A);
        if (ziele.some(z => strecheTrifft(a, this.lokal(k, z), k.box))) this.zeit.set(k, NACHLAUF);
      }
      U.uKam.value.set(kam.x, kam.z); U.uZiel.value.set(kim.x, kim.z); U.uKeil.value = KEIL;
    } else { this.zeit.clear(); U.uKeil.value = 0; }
    for (const [k, t] of this.zeit) { if (t <= 0) { this.zeit.delete(k); if (k.u) k.u.value = 0; continue; } this.zeit.set(k, t - dt); weg.push(k); }
    // die nächsten zuerst, falls es mehr als MAX sind
    if (weg.length > MAX) weg.sort((p, q) => Math.hypot(p.x - kim.x, p.z - kim.z) - Math.hypot(q.x - kim.x, q.z - kim.z));
    const w = U.uWeg.value; w.fill(-9); let i = 0;
    for (const k of weg) { if (k.u) k.u.value = 1; else if (i < MAX) w[i++] = k.nr; }
    for (const k of this.kloetze) if (k.u && !this.zeit.has(k)) k.u.value = 0;
    return weg.length;
  }
}

// Ein Haus aus vielen Teilen (z. B. die Hülle der Wache) als Klotz: Kasten um alles, ein eigener Schalter für alle Materialien.
// Nimmt dabei die alte Schnitt-Ebene aus den Materialien heraus.
export function huelleAlsKlotz(obj, alteEbene) {
  const u = { value: 0 }, fertig = new Set();
  obj.traverse(o => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || fertig.has(m)) continue; fertig.add(m);
      if (m.clippingPlanes) m.clippingPlanes = m.clippingPlanes.filter(p => p !== alteEbene);
      ganzMaterial(m, u);
    }
  });
  const sichtbar = obj.visible; obj.visible = true;
  const b = new THREE.Box3().setFromObject(obj); obj.visible = sichtbar;
  return { x: 0, z: 0, c: 1, s: 0, box: [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z], u };
}
// Benutzt dieses Ding (oder etwas darin) noch die alte Schnitt-Ebene?
export function nutztEbene(obj, ebene) {
  let ja = false;
  obj.traverse(o => { if (ja || !o.isMesh || o.isInstancedMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m?.clippingPlanes?.includes(ebene)) ja = true; });
  return ja;
}
