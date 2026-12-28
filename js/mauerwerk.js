// Mauerwerk: die Mauern der begehbaren Häuser (Wache, Museum, Läden, Fleetufer 7) mit denselben scharfen Fassaden wie die
// übrige Stadt (js/hausfassade.js). Ein Mauerwerk hat EINEN Stil und EINE Farbe; es baut Seiten mit Fenstern, glatte Mauerstücke
// und Giebel, alle mit demselben Material. welt.js hängt sie in die Hüllen der Häuser.
import * as THREE from 'three';
import { Eimer, lokal } from './stadtbau.js';
import { fassadenMaterial, STILE, ART } from './hausfassade.js';
import { pfannen } from './bilder.js';

export function mauerwerk(stil, farbe, nr, ebenen) {
  const S = STILE[stil] || STILE.putz, f = new THREE.Color(farbe || '#ffffff');
  const mat = fassadenMaterial(true); mat.clippingPlanes = ebenen;
  const netz = e => { const g = e.form(); g.setAttribute('hausNr', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(nr), 1)); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
  return {
    mat,
    // Eine ganze Hausseite, Feld für Feld. P(u, y, v) macht aus "u Meter nach rechts, y hoch, v nach außen" einen Ort.
    // tueren = [[Mitte, halbe Breite, Höhe]]: Dort bleibt ein Loch. frei = [[Mitte, halbe Breite, von, bis]]: Dort kommt kein Fenster hin (Schild, Markise).
    seite(P, von, bis, y1, y2, stock, { tueren = [], frei = [], dick = 0.44, unten = null } = {}) {
      const e = new Eimer(true), n = Math.max(1, Math.round((bis - von) / 3)), b = (bis - von) / n, hS = (y2 - y1) / stock;
      const glatt = (u1, v1, u2, v2) => { if (u2 - u1 < 0.005 || v2 - v1 < 0.005) return; e.bau = [1, 1, S.nr, ART.glatt]; e.quad(P(u1, v1, 0), P(u2, v1, 0), P(u2, v2, 0), P(u1, v2, 0), f, u1, v1, u2, v2); };
      for (let i = 0; i < n; i++) for (let j = 0; j < stock; j++) {
        const u1 = von + i * b, u2 = u1 + b, v1 = y1 + j * hS, v2 = v1 + hS, m = (u1 + u2) / 2;
        const t = tueren.filter(q => q[0] + q[1] > u1 && q[0] - q[1] < u2 && q[2] > v1);
        if (t.length) {       // hier ist ein Stück einer Tür: links, rechts und darüber glatte Mauer
          let ab = u1; for (const [tm, th, ho] of t.sort((p, q) => p[0] - q[0])) { const l = Math.max(u1, tm - th), r = Math.min(u2, tm + th); glatt(ab, v1, l, v2); glatt(l, Math.min(ho, v2), r, v2); ab = r; } glatt(ab, v1, u2, v2); continue;
        }
        if (frei.some(q => q[0] + q[1] > m - 0.75 && q[0] - q[1] < m + 0.75 && q[2] < v2 - 0.4 && q[3] > v1 + 0.5)) { glatt(u1, v1, u2, v2); continue; }
        e.bau = [b, hS, S.nr, j === 0 && unten ? ART[unten] : ART.og]; e.quad(P(u1, v1, 0), P(u2, v1, 0), P(u2, v2, 0), P(u1, v2, 0), f, i, j, i + 1, j + 1);
      }
      e.bau = [1, 1, S.nr, ART.glatt];       // die Mauerkanten in der Türöffnung
      for (const [tm, th, ho] of tueren) { e.quad(P(tm - th, ho, -dick), P(tm + th, ho, -dick), P(tm + th, ho, 0), P(tm - th, ho, 0), f, 0, 0, th * 2, dick); for (const s of [-1, 1]) e.quad(P(tm + s * th, y1, -dick), P(tm + s * th, y1, 0), P(tm + s * th, ho, 0), P(tm + s * th, ho, -dick), f, 0, y1, dick, ho); }
      return netz(e);
    },
    // Ein glatter Mauerklotz
    kiste(x1, z1, x2, z2, y1, y2) { const e = new Eimer(true); e.bau = [1, 1, S.nr, ART.glatt]; lokal(e, { x: 0, z: 0, dreh: 0 }).kisteUV(x1, y1, z1, x2, y2, z2, f); return netz(e); },
    // Eine fertige Form (z. B. ein ausgeschnittener Giebel), deren Bild-Stellen schon in Metern gerechnet sind
    form(geo) {
      const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, a = new Float32Array(n * 3), b = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { a.set([f.r, f.g, f.b], i * 3); b.set([1, 1, S.nr, ART.glatt], i * 4); }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('bau', new THREE.BufferAttribute(b, 4)); g.setAttribute('hausNr', new THREE.BufferAttribute(new Float32Array(n).fill(nr), 1));
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
    },
  };
}

// Dachpfannen auf eine Dachform legen: Die Bild-Stelle jeder Ecke wird aus ihrer Lage gerechnet (waagerecht am Dach entlang, und schräg hinauf).
let pfannenBild = null;
export function dachMitPfannen(geo, farbe, ebenen) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2), A = new THREE.Vector3(), B = new THREE.Vector3(), CC = new THREE.Vector3(), N = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); CC.fromBufferAttribute(p, i + 2);
    N.subVectors(B, A).cross(W.subVectors(CC, A)).normalize(); if (N.y < 0) N.negate();
    U.set(0, 1, 0).cross(N).normalize(); W.crossVectors(N, U);
    for (let k = 0; k < 3; k++) { A.fromBufferAttribute(p, i + k); uv[(i + k) * 2] = A.dot(U) / 3; uv[(i + k) * 2 + 1] = A.dot(W) / 3; }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); pfannenBild ||= pfannen();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pfannenBild, color: farbe, roughness: 0.75, side: THREE.DoubleSide, clippingPlanes: ebenen })); m.castShadow = m.receiveShadow = true; return m;
}
