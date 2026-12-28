// Blaulicht über Möwenbrück – Gesichter (seit 29.12.2026): blinzeln und beim Sprechen den Mund bewegen.
//
// Die Figuren haben keine Knochen im Gesicht. Deshalb malt die Grafikkarte: Sie weiß für jeden Punkt der Haut, wo er in Ruhe am Kopf sitzt.
//   • Blinzeln: Von oben schiebt sich ein Lid in Hautfarbe über das Auge, mit einer dunklen Kante (den Wimpern).
//   • Sprechen: Zwischen den Lippen erscheint ein dunkler Spalt, und das Kinn geht ein kleines Stück nach unten.
// Solange niemand blinzelt oder spricht, sieht jedes Gesicht genauso aus wie vorher.
import * as THREE from 'three';

// Wo sitzen Augen und Mund? Alles in Zentimetern vom Kopf-Knochen aus, gemessen am Bild jeder Figur:
// r, l = Mitte vom rechten und linken Auge [x, y] · auge = halbe Breite und Höhe · mund = Mitte der Lippen-Linie [x, y] und halbe Breite · kiefer = wie weit das Kinn mitgeht
const LAGE = {
  polizist: { r: [-3.6, 9.95], l: [3.65, 9.95], auge: [1.7, 0.75], mund: [0, 2.8, 3.0] },
  kim_zivil2: { r: [-3.6, 8.9], l: [2.95, 8.9], auge: [1.45, 0.8], mund: [0.1, 2.35, 2.4] },
  kim_schlaf: { r: [-3.75, 9.1], l: [2.85, 9.1], auge: [1.45, 0.8], mund: [-0.2, 2.8, 2.2] },
  kim_sport: { r: [-3.55, 8.5], l: [3.45, 8.5], auge: [1.7, 0.85], mund: [0, 1.7, 2.9] },
  kim_jacke: { r: [-3.65, 8.5], l: [3.55, 8.5], auge: [1.7, 0.85], mund: [0, 1.6, 2.9] },
  otto: { r: [-3.95, 8.8], l: [3.8, 8.85], auge: [1.6, 0.75], mund: [0, 1.7, 3.1] },
  wendt2: { r: [-3.8, 8.05], l: [2.95, 8.1], auge: [1.6, 0.8], mund: [-0.35, 0.65, 2.5] },
  svea3: { r: [-3.05, 12.15], l: [2.95, 12.15], auge: [1.75, 0.85], mund: [0, 6.2, 2.1], kiefer: 0 },       // Sveas Figur wird nicht verformt, bei ihr wird nur gemalt
  svea3_sport: { r: [-3.4, 12.15], l: [2.6, 12.15], auge: [1.75, 0.85], mund: [-0.35, 6.2, 2.1], kiefer: 0 },
  svea4_dienst: { r: [-3.4, 12.15], l: [2.6, 12.15], auge: [1.75, 0.85], mund: [-0.35, 6.2, 2.1], kiefer: 0 },
};
// Menschen aus MakeHuman haben eigene Augäpfel, deren Lage misst das Spiel selbst. Nur die Lippen-Linie steht hier (Höhe über dem Kopf-Knochen).
const LIPPE = { baecker: 2.1, bruns: 1.88, brinkmann: 1.95, erzieherin: 1.95, hanne: 1.95, harms: 2.1, opfer: 1.9, p2: 2.2, p3: 1.95, p4: 2.1, p5: 1.95, p6: 1.85, p7: 1.8, p8: 2.4, petersen: 1.95, pol1: 2.3, pol2: 1.9, pol3: 2.2, sani: 2.2, selin: 2.05, unfallfahrer: 2.1, w1: 2.1, w2: 2.2, w3: 2.1, zeugin: 1.95 };

const BLINZELN = [2.2, 6.5], LID_ZEIT = 0.17;       // Sekunden bis zum nächsten Blinzeln (von, bis) · so lange dauert einmal Blinzeln
const MUND_AUF = 0.55, KIEFER = 0.45;               // so hoch ist der Spalt bei ganz offenem Mund · so weit geht das Kinn dabei hinunter (Zentimeter)

export function gesichtEinrichten(gruppe, modell, datei) {
  const teile = []; let kopf = null; modell.traverse(o => { if (o.isSkinnedMesh) { teile.push(o); const i = o.skeleton.bones.findIndex(b => /Head$/.test(b.name)); if (i >= 0 && !kopf) kopf = { knochen: o.skeleton.bones[i], inv: o.skeleton.boneInverses[i] }; } });
  if (!kopf) return null;
  const K = new THREE.Vector3().setFromMatrixPosition(kopf.inv.clone().invert()), cm = K.y > 10 ? 1 : 0.01;       // manche Modelle rechnen in Zentimetern, manche in Metern
  const aepfel = teile.find(o => /low-poly/.test(o.material.name)); let L = LAGE[datei], ziele = teile;
  if (!L) {
    if (!aepfel) return null;
    const P = aepfel.geometry.attributes.position, r = [[9e9, -9e9, 9e9, -9e9], [9e9, -9e9, 9e9, -9e9]];
    for (let i = 0; i < P.count; i++) { const q = r[P.getX(i) > K.x ? 1 : 0], x = (P.getX(i) - K.x) / cm, y = (P.getY(i) - K.y) / cm; q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); q[2] = Math.min(q[2], y); q[3] = Math.max(q[3], y); }
    const m = q => [(q[0] + q[1]) / 2, (q[2] + q[3]) / 2 - 0.05];
    L = { r: m(r[0]), l: m(r[1]), auge: [1.6, 0.85], mund: [0, LIPPE[datei] || 2.0, 2.0] };
    ziele = teile.filter(o => o === aepfel || /body/.test(o.material.name));
  }
  // Hautfarbe für die Lider: ein Punkt auf der Wange unter jedem Auge. Und wie weit vorn liegen Lippen und Augen?
  const such = (x, y) => { let b = null, d = 9e9; for (const o of ziele) { if (o === aepfel) continue; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const z = (P.getZ(i) - K.z) / cm; if (z < 2) continue; const w = ((P.getX(i) - K.x) / cm - x) ** 2 + ((P.getY(i) - K.y) / cm - y) ** 2 - z * 0.03; if (w < d) { d = w; b = { o, i, z }; } } } return b; };
  const wr = such(L.r[0] - 0.3, L.r[1] - 1.9), wl = such(L.l[0] + 0.3, L.l[1] - 1.9), vorn = such(L.mund[0], L.mund[1]); if (!wr || !wl || !vorn) return null;
  const uv = w => { const a = w.o.geometry.attributes.uv, v = new THREE.Vector2(a.getX(w.i), a.getY(w.i)), t = w.o.material.map; if (t) { t.updateMatrix(); v.applyMatrix3(t.matrix); } return v; };
  if (!wr.o.material.map || !wr.o.geometry.attributes.uv) return null;
  const U = { gMitte: { value: K.clone() }, gCm: { value: cm }, gAugen: { value: new THREE.Vector4(L.r[0], L.r[1], L.l[0], L.l[1]) }, gAuge: { value: new THREE.Vector2(...L.auge) }, gMund: { value: new THREE.Vector3(...L.mund) },
    gHaut: { value: wr.o.material.map }, gHautFarbe: { value: wr.o.material.color }, gUv: { value: new THREE.Vector4(...uv(wr).toArray(), ...uv(wl).toArray()) }, gZu: { value: 0 }, gAuf: { value: 0 }, gKiefer: { value: L.kiefer != null ? L.kiefer : KIEFER }, gSpalt: { value: aepfel && !LAGE[datei] ? 0.3 : MUND_AUF } };
  for (const o of ziele) {
    const m = o.material = o.material.clone(), vorher = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (vorher) vorher.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform vec3 gMitte, gMund; uniform float gCm, gAuf, gKiefer; varying vec3 vGes;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vGes = (position - gMitte) / gCm;
{ float t = gMund.y - vGes.y;       // so weit unter der Lippen-Linie
  float k = smoothstep(-0.05, 0.25, t) * (1.0 - smoothstep(3.5, 6.5, t)) * smoothstep(0.0, 4.0, vGes.z) * (1.0 - smoothstep(gMund.z * 0.7, gMund.z * 2.2, abs(vGes.x - gMund.x)));
  transformed.y -= k * gAuf * gKiefer * gCm; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec4 gAugen, gUv; uniform vec2 gAuge; uniform vec3 gMund, gHautFarbe; uniform sampler2D gHaut; uniform float gZu, gAuf, gSpalt; varying vec3 vGes;`).replace('#include <map_fragment>', `#include <map_fragment>
if (vGes.z > 0.0) {
  if (gZu > 0.01) for (int i = 0; i < 2; i++) { vec2 m = i == 0 ? gAugen.xy : gAugen.zw, d = (vGes.xy - m) / gAuge; float b = 1.0 - d.x * d.x;
    if (b > 0.0) { float bogen = sqrt(b), kante = mix(bogen, -bogen * 0.8, gZu), w = 0.07;
      float lid = smoothstep(kante - w, kante + w, d.y) * (1.0 - smoothstep(bogen * 1.1 + 0.1, bogen * 1.1 + 0.35, d.y)) * smoothstep(0.0, 0.2, b);
      diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(gHaut, i == 0 ? gUv.xy : gUv.zw, 2.0).rgb * gHautFarbe * 0.88, lid);
      diffuseColor.rgb *= 1.0 - 0.65 * (1.0 - smoothstep(0.05, 0.22, abs(d.y - kante))) * smoothstep(0.0, 0.3, b) * min(1.0, gZu * 3.0); } }
  if (gAuf > 0.01) { float dx = (vGes.x - gMund.x) / (gMund.z * (0.9 - 0.15 * gAuf)), b = 1.0 - dx * dx;
    if (b > 0.0) { float h = b * gAuf * gSpalt, y = vGes.y - gMund.y, s = smoothstep(-h - 0.06, -h + 0.06, y) * (1.0 - smoothstep(h * 0.35 - 0.02, h * 0.35 + 0.08, y)) * min(1.0, h * 9.0);
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.05, 0.014, 0.014), vec3(0.12, 0.095, 0.08), smoothstep(-h * 0.35, -h * 0.1, y) * smoothstep(0.12, 0.3, h)), s); } }
}`); };
    const key = m.customProgramCacheKey; m.customProgramCacheKey = () => key.call(m) + '|gesicht'; m.needsUpdate = true;
  }
  return { U, kopf, mund: new THREE.Vector3(K.x + L.mund[0] * cm, K.y + L.mund[1] * cm, K.z + vorn.z * cm), warten: Math.random() * BLINZELN[1], lid: 0, t: Math.random() * 50 };
}

// Jedes Bild: Lider und Mund weiterbewegen. spricht = sagt die Figur gerade etwas? schlaeft = Augen zu
export function gesichtSchritt(G, dt, spricht, schlaeft) {
  if (!G) return; G.t += dt;
  if (G.lid > 0) G.lid -= dt; else if ((G.warten -= dt) < 0) { G.lid = LID_ZEIT; G.warten = Math.random() < 0.15 ? 0.12 : BLINZELN[0] + Math.random() * (BLINZELN[1] - BLINZELN[0]); }
  G.schlaf = Math.max(0, Math.min(1, (G.schlaf || 0) + (schlaeft ? dt * 2 : -dt * 3)));
  G.U.gZu.value = Math.max(G.schlaf, G.lid > 0 ? Math.sin(Math.min(1, G.lid / LID_ZEIT) * Math.PI) ** 0.6 : 0);
  // Silben: Zwei Wellen, die nicht zusammenpassen, ergeben ein unregelmäßiges Auf und Zu, dazwischen kleine Pausen
  const s = spricht ? Math.max(0, 0.5 + 0.38 * Math.sin(G.t * 21) + 0.3 * Math.sin(G.t * 13.3 + 1) - 0.12) * (Math.sin(G.t * 2.3) + Math.sin(G.t * 1.37) > -1.3 ? 1 : 0.08) : 0;
  G.U.gAuf.value += (Math.min(1, s) - G.U.gAuf.value) * Math.min(1, dt * 22);
}
// Wo ist der Mund gerade in der Welt? (für Tasse, Löffel und Zahnbürste)
export const mundOrt = (G, ziel) => ziel.copy(G.mund).applyMatrix4(G.kopf.inv).applyMatrix4(G.kopf.knochen.matrixWorld);
