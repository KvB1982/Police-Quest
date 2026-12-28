// Blaulicht über Möwenbrück – der Plan vom Stadtpark (ohne three.js, in node testbar).
// Seit 11.12.2026 (Kristian: „Stadtpark besser und detaillierter bauen … Laufweg, größerer See“):
// ein großer See mit geschwungenem Ufer, ein Laufweg rundherum, eine Insel mit Brücke, ein Bootssteg,
// ein Spielplatz, ein Pavillon, Blumenbeete, Bänke und Laternen. Gebaut wird das alles in js/parkbau.js.
//
// Richtungen: x = nach Osten, z = nach Süden. Winkel a läuft einmal um den See (0 = Osten, 90° = Süden).

const { sin, cos, hypot, atan2, PI } = Math;
const GRAD = PI / 180;

// Der große See („der große Teich“, wie ihn alle in Möwenbrück nennen): Mitte und halbe Breite / halbe Länge
export const SEE = { x: 64, z: 370, rx: 30, rz: 22, see: true };
export const TEICH = { x: 118, z: 470, rx: 15, rz: 11 };          // der kleine Teich weiter südlich
export const INSEL = { x: 46, z: 368, r: 5.5 };                    // die kleine Insel im See
export const BRUECKE = { x0: 32.6, x1: 41.4, z: 368, b: 2.4 };     // Holzbrücke vom Westufer auf die Insel
export const STEG = { x: 64, z0: 380.5, z1: 393.6, b: 2.4 };       // der Bootssteg am Südufer
export const SPIELPLATZ = [118, 384, 136, 398];
export const PAVILLON = { x: 122, z: 356, r: 3.6 };
export const WEG_AB = 6, WEG_BREIT = 3;                            // der Laufweg: so weit vom Ufer weg, so breit

// Das Ufer ist kein glattes Ei: Diese Zahl macht aus dem Oval eine geschwungene Linie (1 = genau das Oval).
const schwung = (t, a) => t.see ? 1 + 0.09 * sin(2 * a + 0.6) + 0.06 * sin(3 * a + 2.1) + 0.035 * sin(5 * a + 0.3) : 1;
// Punkt am Ufer bei Winkel a. ab = so viele Meter weiter draußen (minus = im Wasser)
export function teichRand(t, a, ab = 0) {
  const k = schwung(t, a), c = cos(a), s = sin(a), nx = c / t.rx, nz = s / t.rz, l = hypot(nx, nz);
  return [t.x + k * t.rx * c + ab * nx / l, t.z + k * t.rz * s + ab * nz / l];
}
// Liegt die Stelle im Wasser? ab = Rand dazu (plus = auch ein Streifen am Ufer zählt)
export function imTeich(t, x, z, ab = 0) {
  const dx = (x - t.x) / (t.rx + ab), dz = (z - t.z) / (t.rz + ab);
  return hypot(dx, dz) < schwung(t, atan2(dz, dx));
}
export const seeRand = (a, ab = 0) => teichRand(SEE, a, ab);
export const imSee = (x, z, ab = 0) => imTeich(SEE, x, z, ab);
const aufInsel = (x, z, ab = 0) => hypot(x - INSEL.x, z - INSEL.z) < INSEL.r + ab;
const aufSteg = (x, z) => Math.abs(x - STEG.x) <= STEG.b / 2 && z >= STEG.z0 && z <= STEG.z1 + 2;
const aufBruecke = (x, z) => Math.abs(z - BRUECKE.z) <= BRUECKE.b / 2 && x >= BRUECKE.x0 - 2 && x <= BRUECKE.x1 + 1;
// Kann man hier stehen, obwohl ringsum Wasser ist?
export const trocken = (x, z) => aufInsel(x, z, -0.3) || aufSteg(x, z) || aufBruecke(x, z);

// Die Laufrunde für Kapitel 4: Start am Wegekreuz, dann Nordufer, Westufer, Südufer (am Bootssteg) – immer mitten auf dem Laufweg
const aufWeg = grad => seeRand(grad * GRAD, WEG_AB).map(v => Math.round(v * 10) / 10);
export const LAUF = { nord: aufWeg(-90), west: aufWeg(180), sued: aufWeg(84), ost: aufWeg(0) };

// Eine ganze Runde um den See auf dem Laufweg, vom Bootssteg über das Westufer (für den Wettlauf an Tag 4)
export const SEERUNDE = Array.from({ length: 73 }, (_, i) => aufWeg(84 + i * 5));

// Ein eigener kleiner Würfel: Der Park darf den Zufall der übrigen Stadt nicht verschieben.
function wuerfel(saat) { let s = saat >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Trägt den Park in den Stadtplan P ein (Teiche, Wege, Sperrflächen, Bänke, Laternen …) und nimmt Bäume weg, die im Weg stehen.
export function parkPlanen(P) {
  const w = wuerfel(1112), zw = (a, b) => a + w() * (b - a);
  P.teiche.push(SEE, TEICH);
  const park = P.park = { insel: INSEL, bruecke: BRUECKE, steg: STEG, spielplatz: SPIELPLATZ, pavillon: PAVILLON, beete: [], schilf: [], steine: [], rosen: [], enten: [], boote: [] };

  // ---- Wo man nicht hinkann: das Wasser, Zeile für Zeile in schmalen Streifen (Steg, Brücke und Insel bleiben frei)
  for (const t of [SEE, TEICH]) for (let z = Math.floor(t.z - t.rz * 1.2); z < t.z + t.rz * 1.2; z++) {
    let von = null;
    for (let x = Math.floor(t.x - t.rx * 1.2); x <= t.x + t.rx * 1.2 + 0.25; x += 0.25) {
      const nass = imTeich(t, x, z + 0.5) && !(t.see && trocken(x, z + 0.5));
      if (nass && von === null) von = x;
      if (!nass && von !== null) { if (x - von > 0.3) P.sperre.push([von, z, x - 0.25, z + 1]); von = null; }
    }
  }

  // ---- Wege: die zwei alten geraden Wege, dazu Stichwege (der Laufweg um den See ist rund und steht nicht in dieser Liste)
  const sued = seeRand(90 * GRAD, WEG_AB)[1];
  P.hof.push({ r: [20, 418, 196, 421], art: 'weg' }, { r: [104, 300, 107, 520], art: 'weg' },
    { r: [62.5, sued, 65.5, 418], art: 'weg' },                                  // vom Bootssteg hinunter zum Querweg
    { r: [107, 390, SPIELPLATZ[0], 392.5], art: 'weg' },                        // zum Spielplatz
    { r: [107, 354.8, PAVILLON.x - PAVILLON.r, 357.2], art: 'weg' });            // zum Pavillon

  // ---- Bänke am Laufweg (schauen aufs Wasser), an den alten Wegen und auf der Insel
  const bank = (x, z, zuX, zuZ) => P.deko.push({ art: 'bank', x, z, dreh: atan2(zuX - x, zuZ - z) });
  for (const g of [52, 118, 150, 213, 247, 293, 322]) { const [x, z] = seeRand(g * GRAD, WEG_AB + WEG_BREIT / 2 + 0.9); bank(x, z, SEE.x, SEE.z); }
  for (const z of [362, 378]) bank(108, z, SEE.x, z);
  bank(INSEL.x + 1.6, INSEL.z + 2.6, INSEL.x + 9, INSEL.z + 9);
  for (const sx of [-1, 1]) { bank(105.5 + sx * 16, 416.9, 105.5 + sx * 16, 430); P.deko.push({ art: 'muelltonne', x: 105.5 + sx * 19, z: 416.9, dreh: 0 }); }
  bank(127, 399.2, 127, 391); P.deko.push({ art: 'muelltonne', x: 130.2, z: 399.2, dreh: 0 }, { art: 'muelltonne', x: 66.6, z: sued + 2.6, dreh: 0 });
  // ---- alte Laternen am Laufweg und an den geraden Wegen (leuchten am Abend)
  const lampe = (x, z) => P.laternen.push({ x, z, alt: true, dreh: 0 });
  for (const g of [38, 76, 104, 140, 172, 196, 228, 262, 284, 318]) lampe(...seeRand(g * GRAD, WEG_AB + WEG_BREIT / 2 + 1));
  for (const z of [330, 350, 370, 390, 410, 440, 460, 480, 500]) lampe(108.2, z);
  for (const x of [35, 60, 85, 128, 150, 172]) lampe(x, 422.2);

  // ---- Blumenbeete (rund, mit Steinrand)
  for (const [x, z, r, farben] of [[48, 413.5, 2.2, 0], [76, 413.5, 2.2, 1], [140, 413.5, 2.2, 2], [164, 413.5, 2.2, 0], [113, 361.5, 1.8, 1], [113, 350.5, 1.8, 2]]) {
    park.beete.push({ x, z, r, farben }); P.sperre.push([x - r * 0.75, z - r * 0.75, x + r * 0.75, z + r * 0.75]);
  }
  // ---- Schilf am Ufer (nicht am Steg, nicht an der Brücke), Steine, Seerosen
  for (const g of [18, 40, 66, 112, 135, 158, 200, 226, 252, 276, 304, 338]) park.schilf.push({ t: SEE, g, n: 16 + Math.floor(w() * 10) });
  for (const g of [30, 150, 250, 310]) park.schilf.push({ t: TEICH, g, n: 14 });
  for (let i = 0; i < 34; i++) { const g = zw(0, 360); if (Math.abs(g - 90) < 9 || Math.abs(g - 180) < 9) continue; const [x, z] = seeRand(g * GRAD, zw(-0.3, 1.3)); park.steine.push({ x, z, r: zw(0.22, 0.6), h: zw(0.14, 0.42), dreh: zw(0, 3) }); }
  for (const [g, ab, n] of [[25, -5, 9], [140, -4.5, 11], [205, -4, 7], [300, -5, 10], [330, -3.5, 6]]) { const [mx, mz] = seeRand(g * GRAD, ab);
    for (let i = 0; i < n; i++) { const x = mx + zw(-3, 3), z = mz + zw(-2.4, 2.4); if (imSee(x, z, -1.2) && !aufInsel(x, z, 1)) park.rosen.push({ x, z, r: zw(0.28, 0.5), dreh: zw(0, 6), bluete: w() < 0.4 ? (w() < 0.5 ? '#f4f0f2' : '#f0a8c4') : null }); } }
  // ---- Ruderboote am Steg und eins draußen auf dem See; Enten und ein Spielzeug-Segelboot schwimmen (js/parkbau.js bewegt sie)
  park.boote.push({ x: STEG.x - 2.1, z: STEG.z0 + 3.2, dreh: 0.06 }, { x: STEG.x + 2.1, z: STEG.z0 + 6.4, dreh: PI - 0.08 }, { x: STEG.x - 2.15, z: STEG.z0 + 8.6, dreh: -0.05 }, { x: 78, z: 362, dreh: 1.1 });
  for (const [x, z] of [[72, 386], [75, 384.5], [70.5, 383.5], [88, 372], [52, 356], [58, 380], [86, 358]]) park.enten.push({ x, z, r: zw(1.2, 3.2), tempo: zw(0.25, 0.5) * (w() < 0.5 ? -1 : 1), wo: zw(0, 6) });
  park.segler = { x: 70, z: 388.6 };

  // ---- feste Hindernisse: Schaukel, Rutsche, Pavillon
  P.sperre.push([120.6, 386.4, 125.4, 387.6], [129.4, 386.2, 131, 390.6], [PAVILLON.x - 3.3, PAVILLON.z - 3.3, PAVILLON.x + 3.3, PAVILLON.z + 3.3]);

  // ---- Bäume: keine im Wasser, auf den Wegen, auf dem Spielplatz, am Pavillon oder in den Beeten. Dafür eine alte Weide auf der Insel.
  const imRe = (b, r, rand = 0) => b.x > r[0] - rand && b.x < r[2] + rand && b.z > r[1] - rand && b.z < r[3] + rand;
  P.baeume = P.baeume.filter(b => !imSee(b.x, b.z, WEG_AB + WEG_BREIT / 2 + 1.6) && !imTeich(TEICH, b.x, b.z, 3)
    && !P.hof.some(h => h.art === 'weg' && h.r && imRe(b, h.r, 1.6) && h.r[0] < 200 && h.r[1] > 290 && h.r[2] > 15)
    && !imRe(b, SPIELPLATZ, 2) && hypot(b.x - PAVILLON.x, b.z - PAVILLON.z) > PAVILLON.r + 3
    && !park.beete.some(q => hypot(b.x - q.x, b.z - q.z) < q.r + 1.5)
    && !P.deko.some(d => d.art === 'bank' && hypot(b.x - d.x, b.z - d.z) < 1.6) && !P.laternen.some(l => l.alt && hypot(b.x - l.x, b.z - l.z) < 1.2));
  P.baeume.push({ x: INSEL.x - 1.2, z: INSEL.z - 1, h: 10.5, art: 'laub' });
}
