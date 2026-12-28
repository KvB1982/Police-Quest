// Innenruhe: Was IN einem begehbaren Haus steht (Wände, Möbel, Türen, Leute), wird nicht gezeichnet, solange du weit weg bist.
// Von draußen sieht man dort nur die Hülle des Hauses. Früher malte die Grafikkarte die Schreibtische der Wache auch dann,
// wenn du am Supermarkt standst – über 1.500 unnütze Zeichenaufrufe.
//
// Wir schalten nicht "visible" um (das benutzt die Geschichte schon für vieles), sondern die Ebenen (layers): Ein Ding ohne
// Ebene wird von keiner Kamera gemalt. Beim Näherkommen bekommt es seine alte Ebene zurück.
import * as THREE from 'three';
import { WACHE_UMRISS, WACHE_X, WACHE_Z } from './wache.js';
import { MUSEUM_HAUS } from './museum.js';
import { LAEDEN } from './laeden.js';
import { raster } from './kacheln.js';

const AB = 60, ZURUECK = 50;      // weiter als 60 m weg: aus. Näher als 50 m: wieder an (der Unterschied verhindert Flackern)
const INNEN = 0.35, HOCH = 3;     // nur, was so weit von der Außenmauer weg ist und niedriger bleibt (die Mauer selbst sieht man ja von draußen)
const WINZIG = 250;                // draußen: Ein Ding von 1 m Halbmesser ist ab 250 m nur noch ein paar Bildpunkte groß – dann auch aus (große Dinge entsprechend später)
const HAEUSER = [...WACHE_UMRISS.map(r => [r[0] + WACHE_X, r[1] + WACHE_Z, r[2] + WACHE_X, r[3] + WACHE_Z]), MUSEUM_HAUS, ...LAEDEN.map(L => L.HAUS)];

// In welchem begehbaren Haus liegt diese Stelle? (-1 = in keinem)
export const hausNummer = (x, z) => HAEUSER.findIndex(h => x > h[0] && x < h[2] && z > h[1] && z < h[3]);

// Liegt dieses Stück ganz im Inneren eines Hauses? Nach dieser Nummer werden die Möbel aufgeteilt (kacheln.js), draußen nach Stücken von 50 m.
const DRAUSSEN = raster(50);
export const innenKachel = (x1, z1, x2, z2, y2) => { const i = y2 > HOCH ? -1 : HAEUSER.findIndex(h => x1 > h[0] + INNEN && x2 < h[2] - INNEN && z1 > h[1] + INNEN && z2 < h[3] - INNEN); return i >= 0 ? i : DRAUSSEN(x1, z1, x2, z2); };

export class Innenruhe {
  constructor(gruppe, stadt) { this.gruppe = gruppe; this.stadt = stadt; this.aus = HAEUSER.map(() => false); this.kasten = new WeakMap(); this.alt = new WeakMap(); this.zeit = 0; this.b = new THREE.Box3(); }
  // Wo steht dieses Ding, wie groß ist es (r), und in welchem Haus (i, -1 = in keinem)? Leute können gehen, deshalb zählt bei ihnen, wo sie gerade sind.
  lage(o, leute) {
    if (leute.has(o)) { const { x, z } = o.position; return { x, z, r: 1.1, i: HAEUSER.findIndex(h => x > h[0] + INNEN && x < h[2] - INNEN && z > h[1] + INNEN && z < h[3] - INNEN) }; }
    let k = this.kasten.get(o);
    if (!k) { const b = this.b.setFromObject(o); if (b.isEmpty()) return null;
      k = { x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, r: Math.hypot(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) / 2,
        i: b.max.y > HOCH ? -1 : HAEUSER.findIndex(h => b.min.x > h[0] + INNEN && b.max.x < h[2] - INNEN && b.min.z > h[1] + INNEN && b.max.z < h[3] - INNEN) };
      this.kasten.set(o, k); }
    return k;
  }
  // leute = die Figuren aller Personen (Set)
  schritt(dt, x, z, kam, leute) {
    if ((this.zeit -= dt) > 0) return; this.zeit = 0.4;
    HAEUSER.forEach((h, i) => { const weit = (px, pz) => Math.hypot(Math.max(h[0] - px, 0, px - h[2]), Math.max(h[1] - pz, 0, pz - h[3])), d = Math.min(weit(x, z), weit(kam.x, kam.z)); if (d > AB) this.aus[i] = true; else if (d < ZURUECK) this.aus[i] = false; });
    for (const o of this.gruppe.children) {
      if (o === this.stadt) continue;
      const k = this.lage(o, leute); if (!k) continue;
      const weg = (k.i >= 0 && this.aus[k.i]) || Math.hypot(k.x - kam.x, k.z - kam.z) > k.r * (o.userData.ruht ? 235 : WINZIG);
      if (!weg && !o.userData.ruht) continue;
      o.userData.ruht = weg;
      o.traverse(m => { if (!m.isMesh) return; if (weg) { if (m.layers.mask) { this.alt.set(m, m.layers.mask); m.layers.mask = 0; } } else if (this.alt.has(m)) { m.layers.mask = this.alt.get(m); this.alt.delete(m); } });
    }
  }
}
