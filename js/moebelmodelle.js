// Fertige Modelle statt selbst gebauter Möbel (seit 28.12.2026, erzeugt mit Meshy, Dateien assets/modelle/m_*.glb).
//
// Ein Möbel steht in den Daten weiter mit seinem alten Namen (form: 'stuhl'). moebelForm (js/einrichtung.js) baut die einfache Form
// und hängt den Zettel aus dieser Datei daran (userData.statt). Beim Bauen des Ortes sammelt welt.js alle Zettel ein: Bis die Datei
// geladen ist, steht die einfache Form da, danach das Modell. Kommt die Datei nie an, bleibt die einfache Form stehen.
// Gleiche Modelle im selben Haus sind Kopien (Instanzen) – 28 Stühle in der Kneipe kosten nur einen Zeichenaufruf.
//
// Ein neues Modell für ein vorhandenes Möbel ist EIN Eintrag in STATT.
import * as THREE from 'three';
import * as MOD from './modelle.js';
import { hausNummer } from './innenruhe.js';

const V = Math.PI / 2, HOLZSTUHL = ['#4a2f1c', '#3e2a1a', '#a07a4a'];
// form: { modell, mass: [breit, hoch, tief] in Metern (vorn = +z), dreh: Modell drehen, damit vorn nach +z zeigt, y: so hoch steht es,
//   von, bis: nur diese Teile der einfachen Form werden ersetzt (der Rest bleibt stehen: Wecker auf dem Nachttisch, Podest der Kogge),
//   rest: die Teile, die stehen bleiben, rücken von Höhe um nach Höhe y und werden mal-so groß (Zifferblatt der Standuhr, Schifferklavier auf dem Klavier, Zettel an der Glocke) }
const STATT = {
  stuhl: q => HOLZSTUHL.includes(q.farbe) ? { modell: 'm_stuhl_holz', mass: [0.48, 0.96, 0.52] } : { modell: 'm_stuhl_polster', mass: [0.5, 0.88, 0.58] },
  drehstuhl: () => ({ modell: 'm_drehstuhl', mass: [0.62, 0.94, 0.62] }),
  barhocker: () => ({ modell: 'm_barhocker', mass: [0.36, 0.75, 0.36] }),
  bett: q => ({ modell: 'm_bett', mass: [(q.b || 1.4) + 0.12, 0.88, (q.t || 2.05) + 0.04] }),
  nachttisch: () => ({ modell: 'm_nachttisch', mass: [0.5, 0.53, 0.44], bis: 6 }),
  kogge: q => ({ modell: 'm_kogge', mass: [(q.t || 3) * 0.54, (q.t || 3) * 0.8, (q.t || 3) * 0.78], dreh: V, y: 0.59, von: 3 }),
  kanone: () => ({ modell: 'm_kanone', mass: [0.92, 0.94, 1.9], dreh: V, bis: -4 }),
  anker: () => ({ modell: 'm_anker', mass: [1.14, 1.6, 0.46] }),
  galionsfigur: () => ({ modell: 'm_galionsfigur', mass: [0.8, 1.95, 1.0] }),
  ruestung: () => ({ modell: 'm_ruestung', mass: [0.86, 2.05, 0.98] }),
  glocke: () => ({ modell: 'm_glocke', mass: [1.2, 1.36, 1.0], bis: -1, rest: { um: 1.15, y: 0.62, mal: 1 } }),
  kahn: q => ({ modell: 'm_kahn', mass: [q.b || 4.4, 0.95, q.t || 1.5], y: 0.25, von: 2 }),
  linse: () => ({ modell: 'm_linse', mass: [1.04, 1.75, 0.99] }),
  globus: () => ({ modell: 'm_globus', mass: [0.76, 1.05, 0.76] }),
  lesesessel: () => ({ modell: 'm_lesesessel', mass: [0.94, 1.05, 0.8] }),
  standuhr: () => ({ modell: 'm_standuhr', mass: [0.57, 2.1, 0.32], bis: 7, rest: { um: 1.8, y: 1.665, mal: 0.78 } }),
  fahrrad: () => ({ modell: 's_fahrrad', mass: [0.6, 1.12, 1.8] }),
  klavier: q => ({ modell: 'm_klavier', mass: [1.5, 1.38, 0.68], bis: -8, rest: { um: q.h || 1.25, y: 1.38, mal: 1 } }),
};
export const zettel = q => (STATT[q.form] ? STATT[q.form](q) : null);

// Die Form auf ihr Maß bringen (eigene Kopie je Maß, weil z. B. zwei Koggen verschieden groß sind)
const formen = new Map();
function massForm(s, mo) {
  const key = s.modell + s.mass; if (formen.has(key)) return formen.get(key);
  const g = mo.geo.clone(); if (s.dreh) g.rotateY(s.dreh);
  g.computeBoundingBox(); const b = g.boundingBox, gr = b.getSize(new THREE.Vector3());
  g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(s.mass[0] / gr.x, s.mass[1] / gr.y, s.mass[2] / gr.z);
  g.computeBoundingBox(); g.computeBoundingSphere(); formen.set(key, g); return g;
}

// Alle Zettel unter den Möbeln "wurzeln" einsammeln und einlösen.
//  fest = true: Möbel, die sich nie bewegen. Ihre einfachen Teile kommen in ein eigenes Netz (über backen), das nach dem Laden verschwindet.
//  fest = false: Möbel, die sich bewegen (Bürostuhl, der vom Tisch rollt) – das Modell hängt dann direkt am Möbel.
export function einloesen(wurzeln, gruppe, schnitt, backen, fest = true) {
  const sorten = new Map();
  for (const w of wurzeln) { w.updateMatrixWorld(true); w.traverse(g => {
    const s = g.userData.statt; if (!s) return;
    const n = g.children.length, alt = g.children.slice(s.von || 0, s.bis === undefined ? n : s.bis < 0 ? n + s.bis : s.bis);
    if (s.rest) for (const k of g.children) if (!alt.includes(k)) { const { um, y, mal } = s.rest; k.position.set(k.position.x * mal, y + (k.position.y - um) * mal, k.position.z); k.scale.multiplyScalar(mal); }
    const key = s.modell + s.mass; if (!sorten.has(key)) sorten.set(key, { s, orte: [] });
    sorten.get(key).orte.push({ g, alt });
  }); }
  for (const { s, orte } of sorten.values()) {
    if (!fest) { MOD.lade(s.modell).then(mo => { if (mo) for (const { g, alt } of orte) { for (const k of alt) k.visible = false; g.add(netz(new THREE.Mesh(massForm(s, mo), mo.mat), s.y)); } }); continue; }
    // Bis zum Laden: die einfachen Teile aller Möbel dieser Sorte in einer Gruppe
    const ersatz = new THREE.Group(); gruppe.add(ersatz);
    const stellen = orte.map(({ g, alt }) => { const h = new THREE.Group(); h.applyMatrix4(g.matrixWorld); ersatz.add(h); for (const k of alt) h.add(k); return g.matrixWorld.clone(); });
    const einfach = backen([ersatz], ersatz); if (einfach) einfach.material.clippingPlanes = [schnitt];
    MOD.lade(s.modell).then(mo => {
      if (!mo) return;
      gruppe.remove(ersatz); ersatz.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
      const geo = massForm(s, mo), hoch = new THREE.Matrix4().makeTranslation(0, s.y || 0, 0), mat = mo.mat.clone(); mat.clippingPlanes = [schnitt]; mat.side = THREE.DoubleSide;       // von beiden Seiten zu sehen (das Segel der Kogge ist hauchdünn)
      // je Haus ein Netz, damit innenruhe.js ferne Häuser als Ganzes weglassen kann
      const jeHaus = new Map(); for (const m of stellen) { const k = hausNummer(m.elements[12], m.elements[14]); if (!jeHaus.has(k)) jeHaus.set(k, []); jeHaus.get(k).push(m); }
      for (const liste of jeHaus.values()) { const im = new THREE.InstancedMesh(geo, mat, liste.length); liste.forEach((m, i) => im.setMatrixAt(i, m.clone().multiply(hoch))); im.computeBoundingSphere(); im.computeBoundingBox(); gruppe.add(netz(im, 0)); }
    });
  }
}
const netz = (m, y = 0) => { m.position.y = y; m.castShadow = m.receiveShadow = true; return m; };
