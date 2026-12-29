// Kacheln (seit 29.12.2026): Eine riesige Form in viele kleine aufteilen.
// Früher steckten alle Möbel der ganzen Stadt in EINER Form mit 660.000 Dreiecken. Die Grafikkarte kann nur ganze Formen weglassen,
// also malte sie immer alle Möbel, auch die hinter dir, und für die Schatten gleich noch einmal. Jetzt gibt es eine Form je Haus und je
// Stück Stadt. Was nicht im Bild ist, fällt weg. Zu sehen ist genau dasselbe wie vorher.
import * as THREE from 'three';

// netz = die große Form. welche(x1, z1, x2, z2, y2) sagt für ein Dreieck (kleinster und größter Ort), in welche Kachel es gehört (Text oder Zahl).
// Gibt die Liste der neuen Formen zurück; sie teilen sich das Material, hängen am selben Platz und übernehmen alle Schalter.
export function kacheln(netz, welche) {
  const geo = netz.geometry.index ? netz.geometry.toNonIndexed() : netz.geometry, p = geo.attributes.position.array, zahl = geo.attributes.position.count / 3, gruppen = new Map();
  for (let i = 0; i < zahl; i++) { const a = i * 9, k = welche(Math.min(p[a], p[a + 3], p[a + 6]), Math.min(p[a + 2], p[a + 5], p[a + 8]), Math.max(p[a], p[a + 3], p[a + 6]), Math.max(p[a + 2], p[a + 5], p[a + 8]), Math.max(p[a + 1], p[a + 4], p[a + 7]));
    let l = gruppen.get(k); if (!l) gruppen.set(k, l = []); l.push(i); }
  const platz = netz.parent, neu = [];
  for (const liste of gruppen.values()) {
    const g = new THREE.BufferGeometry();
    for (const [name, at] of Object.entries(geo.attributes)) { const n = at.itemSize * 3, feld = new at.array.constructor(liste.length * n); liste.forEach((i, k) => feld.set(at.array.subarray(i * n, i * n + n), k * n)); g.setAttribute(name, new THREE.BufferAttribute(feld, at.itemSize, at.normalized)); }
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, netz.material); m.position.copy(netz.position); m.quaternion.copy(netz.quaternion); m.scale.copy(netz.scale); m.castShadow = netz.castShadow; m.receiveShadow = netz.receiveShadow; m.renderOrder = netz.renderOrder;
    if (platz) platz.add(m); neu.push(m);
  }
  if (platz) platz.remove(netz); netz.geometry.dispose(); if (geo !== netz.geometry) geo.dispose();
  return neu;
}
// Einfaches Raster: Kacheln von "weit" Metern
export const raster = weit => (x1, z1, x2, z2) => Math.floor((x1 + x2) / 2 / weit) + '/' + Math.floor((z1 + z2) / 2 / weit);
