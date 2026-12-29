// Ferne Fassung (seit 29.12.2026): Wer weit weg steht, braucht keine 30.000 Dreiecke.
// Das Spiel legt ein feines Gitter über die Figur (oder das Auto). Alle Ecken in einem Kästchen werden zu einer einzigen, Dreiecke, die dabei
// zusammenfallen, sind weg. Das Kästchen ist so klein, dass man in der Entfernung keinen Unterschied sieht. Kommt man näher, ist sofort
// wieder das volle Modell da. Die Dateien werden dafür nicht geändert und die Figur wird nicht verformt.
import * as THREE from 'three';

// Ab welcher Entfernung (Meter) gilt welche Kästchengröße (Meter)? Puffer = so viel näher muss man kommen, bis zurückgeschaltet wird.
const FIGUR = [[27, 0.014], [55, 0.03]], AUTO = [[40, 0.03], [80, 0.07]], PUFFER = 3;
const auge = new THREE.Vector3(), ort = new THREE.Vector3(), autos = new Set(), formen = new WeakMap(), nahZu = new WeakMap();
let zoom = 1, frei = true;       // zoom: ein enger Blickwinkel holt alles näher heran. frei: höchstens eine neue Fassung pro Bild ausrechnen

// Die Form mit weniger Dreiecken. Alle Ecken (auch Knochen-Gewichte und Bildstellen) bleiben gemeinsam, nur die Liste der Dreiecke ist kürzer.
function weniger(geo, kasten) {
  const P = geo.attributes.position, X = geo.index, n = P.count, zahl = X ? X.count : n, wer = new Uint32Array(n), chef = new Uint32Array(n), neu = [];
  // Das Bild einer Figur besteht aus vielen Stücken. Nur Ecken aus demselben Stück dürfen zusammen, sonst verschmieren die Farben.
  const oben = a => { while (chef[a] !== a) a = chef[a] = chef[chef[a]]; return a; }; for (let i = 0; i < n; i++) chef[i] = i;
  for (let i = 0; i < zahl; i += 3) { const a = oben(X ? X.getX(i) : i); chef[oben(X ? X.getX(i + 1) : i + 1)] = a; chef[oben(X ? X.getX(i + 2) : i + 2)] = oben(a); }
  // Je Kästchen und Stück bleibt die Ecke, die der Mitte am nächsten ist. So treffen sich zwei Stücke an der Naht an derselben Stelle.
  const platz = new Map(), nr = new Uint32Array(n), beste = [], weg = [];
  for (let i = 0; i < n; i++) { const x = P.getX(i) / kasten, y = P.getY(i) / kasten, z = P.getZ(i) / kasten, rx = Math.round(x), ry = Math.round(y), rz = Math.round(z), d = (x - rx) ** 2 + (y - ry) ** 2 + (z - rz) ** 2;
    const k = ((rx + 512) * 1024 + ry + 512) * 1024 + rz + 512 + oben(i) * 1073741824; let q = platz.get(k); if (q === undefined) { platz.set(k, q = beste.length); beste.push(i); weg.push(d); } else if (d < weg[q]) { beste[q] = i; weg[q] = d; } nr[i] = q; }
  for (let i = 0; i < n; i++) wer[i] = beste[nr[i]];
  for (let i = 0; i < zahl; i += 3) { const a = wer[X ? X.getX(i) : i], b = wer[X ? X.getX(i + 1) : i + 1], c = wer[X ? X.getX(i + 2) : i + 2]; if (a !== b && b !== c && a !== c) neu.push(a, b, c); }
  if (neu.length > zahl * 0.8) return geo;       // bringt nichts
  const g = new THREE.BufferGeometry(); for (const [name, at] of Object.entries(geo.attributes)) g.setAttribute(name, at);
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(neu) : new Uint16Array(neu), 1)); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; return g;
}
// Die volle Form eines Netzes, auch wenn gerade die ferne zu sehen ist
export const nahForm = netz => nahZu.get(netz.geometry) || netz.geometry;
// mass = so viele Meter ist eine Einheit im Modell groß
function stufe(netz, weit, tafel, mass) {
  const nah = nahForm(netz), alt = netz.userData.fern || 0; let s = 0;
  tafel.forEach(([ab], i) => { if (weit > ab - (alt > i ? PUFFER : 0)) s = i + 1; });
  if (s === alt && (s === 0) === (netz.geometry === nah)) return;
  let ziel = nah;
  if (s) { if (!formen.has(nah)) formen.set(nah, []); const L = formen.get(nah);
    if (!L[s]) { if (!frei) return; frei = false; L[s] = weniger(nah, tafel[s - 1][1] / mass); if (L[s] !== nah) nahZu.set(L[s], nah); }
    ziel = L[s]; }
  netz.userData.fern = ziel === nah ? 0 : s; netz.geometry = ziel;
}
// einmal pro Bild, bevor gemalt wird: Wo ist die Kamera? Dazu alle Autos umschalten.
export function fernBild(kamera) {
  kamera.getWorldPosition(auge); zoom = Math.tan(kamera.fov * Math.PI / 360) / Math.tan(25 * Math.PI / 180); frei = true;
  for (const a of autos) stufe(a, a.getWorldPosition(ort).distanceTo(auge) * zoom, AUTO, 1);
}
export const fernAuto = netz => autos.add(netz);
// für jede Figur mit Knochen (polizistBewegen): haeute = ihre Netze, mass = Meter je Einheit
export function fernFigur(gruppe) {
  const H = gruppe.userData.haeute; if (!H) return;
  const weit = gruppe.getWorldPosition(ort).distanceTo(auge) * zoom; for (const { netz, mass } of H) stufe(netz, weit, FIGUR, mass);
}
