// Blaulicht über Möwenbrück – die Einrichtung von Bäckerei Kruse und Kita Sonnenhang: Verkaufstheke, Brotregal, Backofen,
// Teigtisch, Mehlsäcke, Garderobe mit kleinen Haken, Kindertische, Spielteppich, Sandkasten, Rutsche, Schaukel …
//
// Alles ist aus einfachen Formen gebaut: K = Kiste, R = Rolle, S = Kugel, G = Glas, L = leuchtet.
// Jede Form schaut nach vorn (+z), der Nullpunkt liegt unten in der Mitte. Wo etwas steht, sagt js/laeden.js.
// Aufgerufen wird das hier von moebelForm in js/einrichtung.js: Kennt sie eine Form nicht, fragt sie geschaeftForm.
// Alle Namen, Brote und Bilder sind ausgedacht.

import * as THREE from 'three';

const mat = (farbe, extra = {}) => new THREE.MeshLambertMaterial({ color: farbe, ...extra });
const dunkel = (farbe, k = 0.72) => '#' + new THREE.Color(farbe).multiplyScalar(k).getHexString();
const zufall = saat => { let n = Math.abs(saat * 7.3 + 11) % 233280; return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; }; };
const WEISS = '#f4f2ea', SCHWARZ = '#1d2126', STAHL = '#b9c0c6', STAHL_DUNKEL = '#6d747b', HOLZ = '#9a7550', HOLZ_DUNKEL = '#5a3b22',
  KRUSTE = '#a8682a', KRUSTE_HELL = '#d2a05a', KRUSTE_DUNKEL = '#7a4a1e', TEIG = '#ead9b0', SACK = '#d9c9a0', SAND = '#e2cf9a';
// Die bunten Farben der Kita
const BUNT = ['#e8623a', '#f2c94c', '#5aa9e6', '#7fc8a9', '#c77dd8', '#ef8fa8'];

// Gemalte Bilder (Tafel mit Kreide, Kinderbilder, Straßenteppich): einmal malen, dann merken
const bilder = new Map();
function male(key, bb, hh, malen) {
  if (bilder.has(key)) return bilder.get(key);
  const c = document.createElement('canvas'); c.width = bb; c.height = hh; malen(c.getContext('2d'), bb, hh);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; bilder.set(key, t); return t;
}
const tafelBild = zeilen => male('tafel' + zeilen.join('|'), 256, 384, (x, bb, hh) => {
  x.fillStyle = '#23302a'; x.fillRect(0, 0, bb, hh); x.strokeStyle = '#f4f2ea'; x.lineWidth = 3; x.strokeRect(10, 10, bb - 20, hh - 20);
  x.fillStyle = '#f4f2ea'; x.textAlign = 'center';
  zeilen.forEach((z, i) => { x.font = (i === 0 ? 'bold 34px' : '38px') + ' "Comic Sans MS", "Segoe Print", sans-serif'; if (i === zeilen.length - 1) x.fillStyle = '#f2d27a'; x.fillText(z, bb / 2, 78 + i * 76); });
});
// Ein Kinderbild: Sonne, Haus, Strichmännchen, Schiff oder Polizeiauto, mit Wachsmalstiften gemalt
const kinderBild = nr => male('kind' + nr, 128, 96, (x, bb, hh) => {
  const w = zufall(nr * 13 + 5); x.fillStyle = ['#fffdf2', '#f2f8ff', '#fff4e6'][nr % 3]; x.fillRect(0, 0, bb, hh); x.lineWidth = 4; x.lineCap = 'round';
  x.strokeStyle = '#5aa9e6'; x.beginPath(); x.moveTo(4, 12 + w() * 6); x.lineTo(bb - 4, 10 + w() * 8); x.stroke();                 // Himmel-Strich oben
  x.strokeStyle = '#5fae4a'; x.beginPath(); x.moveTo(4, hh - 8); x.lineTo(bb - 4, hh - 10); x.stroke();                             // Wiese unten
  x.fillStyle = '#f2c94c'; x.beginPath(); x.arc(102, 26, 11, 0, 7); x.fill();                                                        // Sonne
  const art = nr % 4;
  if (art === 0) { x.fillStyle = '#e8623a'; x.fillRect(22, 46, 38, 34); x.fillStyle = '#a03a2a'; x.beginPath(); x.moveTo(16, 46); x.lineTo(41, 24); x.lineTo(66, 46); x.fill(); }       // Haus
  if (art === 1) { x.strokeStyle = '#2a2a2a'; x.beginPath(); x.arc(40, 40, 8, 0, 7); x.moveTo(40, 48); x.lineTo(40, 68); x.moveTo(28, 56); x.lineTo(52, 56); x.moveTo(40, 68); x.lineTo(32, 82); x.moveTo(40, 68); x.lineTo(48, 82); x.stroke(); }       // Strichmännchen
  if (art === 2) { x.fillStyle = '#8a5a2a'; x.beginPath(); x.moveTo(16, 62); x.lineTo(74, 62); x.lineTo(64, 78); x.lineTo(26, 78); x.fill(); x.fillStyle = '#f4f2ea'; x.beginPath(); x.moveTo(44, 28); x.lineTo(44, 58); x.lineTo(68, 58); x.fill(); }       // Schiff
  if (art === 3) { x.fillStyle = '#3a5ad8'; x.fillRect(14, 52, 60, 20); x.fillRect(28, 40, 30, 14); x.fillStyle = '#2a2a2a'; for (const px of [26, 44, 62]) { x.beginPath(); x.arc(px, 74, 6, 0, 7); x.fill(); } x.fillStyle = '#39b7ff'; x.fillRect(38, 30, 10, 10); }       // Polizeiauto mit drei Rädern auf dieser Seite
});
const strassenBild = () => male('strassenteppich', 384, 256, (x, bb, hh) => {
  x.fillStyle = '#7fb86a'; x.fillRect(0, 0, bb, hh); x.strokeStyle = '#5b5f66'; x.lineWidth = 34; x.lineJoin = 'round';
  x.strokeRect(50, 44, bb - 100, hh - 88); x.beginPath(); x.moveTo(bb / 2, 44); x.lineTo(bb / 2, hh - 44); x.moveTo(50, hh / 2); x.lineTo(bb - 50, hh / 2); x.stroke();
  x.strokeStyle = '#f4f2ea'; x.lineWidth = 3; x.setLineDash([12, 10]); x.strokeRect(50, 44, bb - 100, hh - 88); x.beginPath(); x.moveTo(bb / 2, 44); x.lineTo(bb / 2, hh - 44); x.moveTo(50, hh / 2); x.lineTo(bb - 50, hh / 2); x.stroke(); x.setLineDash([]);
  const haus = (px, py, fa) => { x.fillStyle = fa; x.fillRect(px, py, 34, 26); x.fillStyle = '#a03a2a'; x.beginPath(); x.moveTo(px - 4, py); x.lineTo(px + 17, py - 16); x.lineTo(px + 38, py); x.fill(); };
  haus(100, 92, '#f2c94c'); haus(250, 92, '#e8623a'); haus(100, 176, '#5aa9e6'); haus(250, 176, '#f4f2ea');
  x.fillStyle = '#3a8a4a'; for (const [px, py] of [[160, 84], [224, 196], [18, 20], [366, 236], [18, 236], [366, 20]]) { x.beginPath(); x.arc(px, py, 10, 0, 7); x.fill(); }
  x.strokeStyle = '#c9a24a'; x.lineWidth = 8; x.strokeRect(4, 4, bb - 8, hh - 8);
});

// Ein Heft oder eine Postkarte: buntes Feld mit einem hellen Streifen als Titel und einem einfachen Bildchen
const heftBild = nr => male('heft' + nr, 64, 88, (x, bb, hh) => {
  const w = zufall(nr * 7 + 3), fa = ['#d8473a', '#2f6fb8', '#f2c94c', '#3a9a6a', '#8a5ac8', '#e87a2a', '#1f2f3f', '#e86a9a'][nr % 8];
  x.fillStyle = fa; x.fillRect(0, 0, bb, hh); x.fillStyle = '#ffffff'; x.fillRect(5, 6, bb - 10, 15);
  x.fillStyle = 'rgba(255,255,255,0.85)'; const art = nr % 3;
  if (art === 0) { x.beginPath(); x.arc(bb / 2, 54, 16 + w() * 5, 0, 7); x.fill(); }
  if (art === 1) { x.fillRect(12, 34, bb - 24, 36); x.fillStyle = fa; x.fillRect(18, 40, bb - 36, 10); }
  if (art === 2) { x.beginPath(); x.moveTo(10, 74); x.lineTo(bb / 2, 32); x.lineTo(bb - 10, 74); x.fill(); }
});
const kartenBild = nr => male('karte' + nr, 64, 44, (x, bb, hh) => {
  const art = nr % 4; x.fillStyle = ['#8fc8f0', '#f2b06a', '#bfe0f4', '#7fb8e0'][art]; x.fillRect(0, 0, bb, hh);
  x.fillStyle = '#2f6f9a'; x.fillRect(0, hh - 14, bb, 14);       // das Meer
  if (art === 0) { x.fillStyle = '#f4f2ea'; x.fillRect(28, 8, 8, 24); x.fillStyle = '#c0392b'; x.fillRect(28, 14, 8, 5); x.fillRect(26, 5, 12, 4); }       // Leuchtturm
  if (art === 1) { x.fillStyle = '#f6e27a'; x.beginPath(); x.arc(bb / 2, hh - 14, 10, Math.PI, 0); x.fill(); }                                               // Sonnenuntergang
  if (art === 2) { x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.moveTo(16, 18); x.lineTo(26, 12); x.lineTo(36, 18); x.lineTo(46, 12); x.stroke(); }       // Möwe
  if (art === 3) { x.fillStyle = '#7a4a2a'; x.fillRect(18, 24, 28, 6); x.fillStyle = '#f4f2ea'; x.beginPath(); x.moveTo(32, 6); x.lineTo(32, 23); x.lineTo(46, 23); x.fill(); }       // Segelboot
  x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.strokeRect(1, 1, bb - 2, hh - 2);
});

// Eine Titelseite des Möwenbrücker Kuriers: blauer Kopf, dicke Schlagzeile, ein graues Foto, Spalten aus feinen Strichen
const titelBild = nr => male('titel' + nr, 128, 176, (x, bb, hh) => {
  const w = zufall(nr * 17 + 3); x.fillStyle = ['#f6f1e4', '#f2ecdc', '#f8f5ec'][nr % 3]; x.fillRect(0, 0, bb, hh);
  x.fillStyle = '#1f3f66'; x.fillRect(6, 6, bb - 12, 22); x.fillStyle = '#f6f1e4'; x.font = 'bold 15px Georgia, serif'; x.textAlign = 'center'; x.fillText('KURIER', bb / 2, 23);
  x.fillStyle = '#1d2126'; x.fillRect(8, 36, bb - 16 - w() * 30, 9); x.fillRect(8, 49, bb - 40 - w() * 40, 9);
  const links = nr % 2 === 0, fx = links ? 8 : 66; x.fillStyle = ['#8a9aa8', '#9a8a78', '#7f8f84', '#a89a8a'][nr % 4]; x.fillRect(fx, 66, 54, 44);
  x.fillStyle = '#5d666f'; x.fillRect(fx + 8, 92, 38, 18); x.beginPath(); x.arc(fx + 40, 78, 6, 0, 7); x.fill();
  x.fillStyle = '#6d747b'; for (let y = 68; y < hh - 8; y += 5) { if (y < 112) x.fillRect(links ? 68 : 8, y, 52 - w() * 8, 2); else { x.fillRect(8, y, 52 - w() * 6, 2); x.fillRect(68, y, 52 - w() * 6, 2); } }
});
// Die Themenwand der Redaktion: Zettel, Fotos und rote Fäden auf Kork
const themenBild = () => male('themen', 384, 192, (x, bb, hh) => {
  const w = zufall(77); x.fillStyle = '#b98a55'; x.fillRect(0, 0, bb, hh); x.fillStyle = '#a87a48'; for (let i = 0; i < 400; i++) x.fillRect(w() * bb, w() * hh, 2, 2);
  const punkte = [];
  for (let i = 0; i < 11; i++) { const px = 22 + (i % 6) * 60 + w() * 14, py = 18 + Math.floor(i / 6) * 86 + w() * 22, foto = i % 3 === 1; punkte.push([px + 22, py + 6]);
    x.save(); x.translate(px, py); x.rotate((w() - 0.5) * 0.16); x.fillStyle = foto ? '#e9ecee' : ['#fff2a8', '#f6f1e4', '#cfe6f2'][i % 3]; x.fillRect(0, 0, 46, foto ? 52 : 60);
    if (foto) { x.fillStyle = '#6d7f8f'; x.fillRect(4, 4, 38, 34); } else { x.fillStyle = '#555'; for (let y = 10; y < 54; y += 7) x.fillRect(5, y, 36 - w() * 12, 2); }
    x.restore(); x.fillStyle = '#c0392b'; x.beginPath(); x.arc(px + 22, py + 6, 3.5, 0, 7); x.fill(); }
  x.strokeStyle = '#c0392b'; x.lineWidth = 1.6; x.beginPath(); for (const [a, b2] of [[0, 7], [7, 3], [3, 10], [1, 8], [4, 9]]) { x.moveTo(...punkte[a]); x.lineTo(...punkte[b2]); } x.stroke();
});

export const GESCHAEFT_FORMEN = ['backtheke', 'brotregal', 'kuehlregal', 'auslage_brot', 'stehtisch', 'backofen', 'teigtisch', 'knetmaschine', 'blechwagen',
  'mehlsaecke', 'kundenstopper', 'brotkorb', 'pflanzkuebel', 'kindergarderobe', 'kindertisch', 'spielregal', 'kuschelecke', 'holzzaun', 'sandkasten',
  'rutsche', 'schaukel', 'kinderbilder', 'spielteppich', 'baukloetze', 'sitzkreis', 'bobbycar',
  'kiosktheke', 'kioskregal', 'zeitschriftenregal', 'kartenstaender', 'schluesselwand', 'zeitungsstaender', 'eistruhe',
  'empfangstheke', 'titelwand', 'druckmaschine', 'papierrollen', 'setzkasten', 'zeitungsbuendel', 'themenwand', 'schreibkram',
  'kneipentresen', 'flaschenregal', 'kneipentisch', 'dartscheibe', 'musikbox', 'klavier', 'bierfaesser', 'fasstisch', 'rettungsring', 'fotowand', 'kochtopf',
  'pfandschalter', 'goldwaage', 'schmuckvitrine', 'uhrenwand', 'instrumentenwand', 'pfandregal', 'kofferstapel', 'nummernfaecher', 'uhrensockel', 'pfandbuch', 'hecht', 'pfandzeichen',
  'marktregal', 'kuehlwand', 'tiefkuehltruhe', 'obststand', 'kassenband', 'einkaufswagen', 'wagenreihe', 'wagenbox', 'einkaufskoerbe', 'leergutautomat', 'blumenstand', 'werbepylon'];

export function geschaeftForm(q) {
  if (!GESCHAEFT_FORMEN.includes(q.form)) return null;
  // Steht ein Möbel quer (um eine Vierteldrehung gedreht), sind Breite und Tiefe vertauscht: q.b und q.t gelten immer für den Raum.
  const quer = q.t !== undefined && q.h !== undefined && Math.abs(Math.sin(q.dreh || 0)) > 0.7;
  const g = new THREE.Group(), f = q.farbe || HOLZ, b = (quer ? q.t : q.b) || 1, t = (quer ? q.b : q.t) || 1, h = q.h || 1;
  const dazu = m => { m.castShadow = true; g.add(m); return m; };
  const K = (kb, kh, kt, x, y, z, farbe = f, extra) => { const k = new THREE.Mesh(new THREE.BoxGeometry(kb, kh, kt), mat(farbe, extra)); k.position.set(x, y, z); return dazu(k); };
  const R = (r, hoch, x, y, z, farbe = f, achse = 'y', r2 = r, seg = 14) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, hoch, seg), mat(farbe)); if (achse === 'x') k.rotation.z = Math.PI / 2; if (achse === 'z') k.rotation.x = Math.PI / 2; k.position.set(x, y, z); return dazu(k); };
  const S = (r, x, y, z, farbe = f, sy = 1, sx = 1, sz = 1) => { const k = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat(farbe)); k.position.set(x, y, z); k.scale.set(sx, sy, sz); return dazu(k); };
  const G = (gb, gh, gt, x, y, z, farbe = '#d8f0ff', dicht = 0.22) => { const k = new THREE.Mesh(new THREE.BoxGeometry(gb, gh, gt), new THREE.MeshLambertMaterial({ color: farbe, transparent: true, opacity: dicht, depthWrite: false })); k.position.set(x, y, z); g.add(k); return k; };
  const L = (kb, kh, kt, x, y, z, farbe, leucht, stark = 0.8) => K(kb, kh, kt, x, y, z, farbe, { emissive: leucht, emissiveIntensity: stark });
  // Ein Bild auf einer flachen Tafel. liegt = flach auf dem Boden, sonst schaut es nach +z.
  const B = (bild, bb, bh, x, y, z, liegt = false) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(bb, bh), new THREE.MeshLambertMaterial({ map: bild })); if (liegt) k.rotation.x = -Math.PI / 2; k.position.set(x, y, z); g.add(k); return k; };
  const beine = (bb, bt, hoch, dick, farbe, x0 = 0, z0 = 0) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(dick, hoch, dick, x0 + sx * (bb / 2 - dick), hoch / 2, z0 + sz * (bt / 2 - dick), farbe); };
  const w = zufall((q.x || 1) * 3.1 + (q.z || 2) * 1.7 + b * 5);
  const eins = liste => liste[Math.floor(w() * liste.length)];
  // Eine kleine Goldwaage aus Messing: Fuß, Säule, Balken und zwei Schalen an Kettchen (für den Pfandschalter und den Schreibtisch)
  const waage = (x, y, z) => { const mes = '#c9a24a'; K(0.22, 0.03, 0.12, x, y + 0.015, z, HOLZ_DUNKEL); R(0.012, 0.26, x, y + 0.16, z, mes); const ba = K(0.32, 0.012, 0.012, x, y + 0.28, z, mes); ba.rotation.z = 0.08;
    for (const s of [-1, 1]) { const hy = y + 0.28 + s * 0.0125; K(0.004, 0.13, 0.004, x + s * 0.15, hy - 0.065, z, mes); R(0.055, 0.012, x + s * 0.15, hy - 0.135, z, mes, 'y', 0.035, 12); } S(0.014, x - 0.15, y + 0.142, z, '#e0b050'); };
  // Backwaren: ein Laib Brot (lang oder rund), ein Brötchen, eine Schnecke
  const laib = (x, y, z, lang = 0.3, dreh = 0) => { const k = S(0.09, x, y + 0.07, z, eins([KRUSTE, KRUSTE_DUNKEL, KRUSTE_HELL]), 0.8, lang / 0.18, 1); k.rotation.y = dreh; return k; };
  const rund = (x, y, z, r = 0.13) => S(r, x, y + r * 0.55, z, eins([KRUSTE, KRUSTE_DUNKEL]), 0.6);
  const broetchen = (x, y, z) => S(0.045, x, y + 0.03, z, eins([KRUSTE_HELL, KRUSTE]), 0.7, 1.25);
  const schnecke = (x, y, z) => { R(0.055, 0.03, x, y + 0.015, z, KRUSTE_HELL, 'y', 0.055, 10); R(0.03, 0.012, x, y + 0.036, z, WEISS, 'y', 0.03, 8); };
  const kuebel = (x, z, r = 0.24, hoch = 0.42, farbe = '#b0563c') => { R(r * 0.8, hoch, x, hoch / 2, z, farbe, 'y', r); R(r * 0.9, 0.03, x, hoch - 0.02, z, '#3a2a1e', 'y', r * 0.9); };
  // Ein kleiner Kinderstuhl: Sitz in 30 cm Höhe, bunte Lehne
  const stuehlchen = (x, z, dreh, farbe) => {
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = dreh; g.add(s);
    const k = (kb, kh, kt, px, py, pz, fa) => { const m = new THREE.Mesh(new THREE.BoxGeometry(kb, kh, kt), mat(fa)); m.position.set(px, py, pz); m.castShadow = true; s.add(m); };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k(0.03, 0.29, 0.03, sx * 0.12, 0.145, sz * 0.12, HOLZ);
    k(0.3, 0.025, 0.3, 0, 0.3, 0, farbe); for (const sx of [-1, 1]) k(0.03, 0.3, 0.03, sx * 0.12, 0.46, -0.135, HOLZ); k(0.3, 0.12, 0.025, 0, 0.56, -0.135, farbe);
  };

  switch (q.form) {
    // ------------------------------------------------------------------ Bäckerei
    case 'backtheke': {       // die lange Verkaufstheke: unten Holz, darüber eine schräge Glasvitrine voller Kuchen, rechts die Kasse
      const u = 0.86, kasse = 1.3, vb = b - kasse;       // u = Höhe des Unterbaus, vb = Breite der Vitrine
      K(b, u, t, 0, u / 2, 0, f); K(b + 0.06, 0.04, t + 0.06, 0, u + 0.02, 0, '#e8e2d6'); K(b, 0.1, t + 0.02, 0, 0.05, 0, dunkel(f, 0.6));
      for (let x = -b / 2 + 0.45; x < b / 2 - 0.2; x += 0.9) K(0.7, u - 0.3, 0.01, x, u / 2 + 0.03, t / 2 + 0.005, dunkel(f, 0.85));       // Füllungen vorn
      const vx = -b / 2 + vb / 2, vh = h - u - 0.04;
      for (const sx of [-1, 1]) K(0.03, vh, t - 0.1, vx + sx * (vb / 2 - 0.015), u + 0.04 + vh / 2, 0, STAHL);
      K(vb, 0.03, t - 0.3, vx, h, -0.1, STAHL); K(vb - 0.06, 0.015, t - 0.2, vx, u + 0.04 + vh * 0.5, -0.03, '#e8eef2');       // Deckel und ein Glasboden
      const scheibe = G(vb - 0.04, vh + 0.03, 0.015, vx, u + 0.04 + vh / 2, t / 2 - 0.14, '#d8f0ff', 0.2); scheibe.rotation.x = -0.28;       // die schräge Scheibe zum Kunden
      L(vb - 0.1, 0.02, 0.04, vx, h - 0.03, 0.1, '#fff6d8', '#ffe9a8', 0.9);       // Lichtleiste
      for (let x = vx - vb / 2 + 0.3; x < vx + vb / 2 - 0.2; x += 0.62) {       // Bleche mit Kuchen und Gebäck in zwei Etagen
        for (const [y, z] of [[u + 0.05, 0.02], [u + 0.05 + vh * 0.5, -0.06]]) {
          K(0.52, 0.012, 0.34, x, y, z, STAHL); const art = Math.floor(w() * 4);
          if (art === 0) for (let i = 0; i < 6; i++) schnecke(x - 0.17 + (i % 3) * 0.17, y + 0.008, z - 0.08 + Math.floor(i / 3) * 0.16);
          if (art === 1) { K(0.46, 0.05, 0.28, x, y + 0.03, z, '#e8d08a'); K(0.46, 0.012, 0.28, x, y + 0.062, z, '#f4e6c0'); }       // Streuselkuchen
          if (art === 2) for (let i = 0; i < 8; i++) broetchen(x - 0.19 + (i % 4) * 0.125, y + 0.006, z - 0.07 + Math.floor(i / 4) * 0.14);
          if (art === 3) { K(0.46, 0.04, 0.28, x, y + 0.026, z, '#c98a4a'); for (let i = 0; i < 5; i++) S(0.02, x - 0.18 + i * 0.09, y + 0.055, z + (i % 2 - 0.5) * 0.12, '#8a1f2a'); }       // Kirschkuchen
        }
      }
      for (let x = vx - vb / 2 + 0.3; x < vx + vb / 2 - 0.2; x += 0.62) K(0.12, 0.05, 0.005, x, u + 0.09, t / 2 - 0.07, WEISS);       // Preisschildchen
      // rechts neben der Vitrine: Kasse, Kartengerät, Tütenstapel, ein Körbchen mit Brezeln, der Zettel für die Kita-Kinder
      const kx = b / 2 - kasse / 2, y = u + 0.04;
      K(0.36, 0.1, 0.34, kx - 0.15, y + 0.05, -0.05, '#2a2e33'); const schirm = K(0.3, 0.22, 0.02, kx - 0.15, y + 0.24, -0.12, '#2a2e33'); schirm.rotation.x = -0.25; L(0.26, 0.17, 0.005, kx - 0.15, y + 0.245, -0.105, '#bfe6ff', '#7fc8ff', 0.5).rotation.x = -0.25;
      K(0.09, 0.03, 0.15, kx + 0.2, y + 0.02, 0.18, '#3a3f45'); for (let i = 0; i < 5; i++) K(0.2, 0.012, 0.28, kx + 0.38, y + 0.006 + i * 0.012, -0.12, '#c9a878');
      R(0.13, 0.08, kx + 0.36, y + 0.04, 0.18, '#b98a55', 'y', 0.11, 10); for (let i = 0; i < 4; i++) S(0.045, kx + 0.31 + (i % 2) * 0.1, y + 0.1, 0.14 + Math.floor(i / 2) * 0.08, KRUSTE_DUNKEL, 0.5);
      K(0.16, 0.22, 0.005, kx - 0.45, y + 0.13, t / 2 - 0.02, WEISS).rotation.x = -0.15; K(0.03, 0.05, 0.05, kx - 0.45, y + 0.025, t / 2 - 0.05, STAHL_DUNKEL);
      break; }
    case 'brotregal': {       // schräges Holzregal an der Wand hinter der Theke: Brote, groß wie Wagenräder
      const n = 4, hoch = (h - 0.3) / n;
      for (const sx of [-1, 1]) K(0.05, h, t, sx * (b / 2 - 0.025), h / 2, 0, f); K(b, h, 0.02, 0, h / 2, -t / 2 + 0.01, dunkel(f, 0.8)); K(b + 0.06, 0.07, t + 0.04, 0, h + 0.035, 0, dunkel(f, 0.7));
      K(b, 0.3, t, 0, 0.15, 0, dunkel(f, 0.85));       // Sockel mit Schubladen
      for (let x = -b / 2 + 0.5; x < b / 2; x += 0.9) K(0.3, 0.03, 0.02, x, 0.2, t / 2 + 0.01, STAHL);
      for (let i = 0; i < n; i++) {
        const y = 0.3 + i * hoch; const brett = K(b - 0.1, 0.025, t, 0, y + 0.03, 0.01, f); brett.rotation.x = 0.22; K(b - 0.1, 0.05, 0.02, 0, y + 0.03, t / 2, f);
        for (let x = -b / 2 + 0.25; x < b / 2 - 0.15; ) {
          const art = w();
          if (art < 0.4) { const k = laib(x + 0.1, y + 0.03, 0.02, 0.34, Math.PI / 2); k.rotation.x = 0.22; x += 0.24; }
          else if (art < 0.75) { const k = rund(x + 0.14, y + 0.04, 0.02, 0.14); k.rotation.x = 0.22; x += 0.33; }
          else if (art < 0.9) { for (let j = 0; j < 3; j++) broetchen(x + 0.05 + j * 0.1, y + 0.05, 0.05); x += 0.36; }
          else x += 0.2;
        }
        for (let x = -b / 2 + 0.5; x < b / 2 - 0.2; x += 1.15) K(0.14, 0.045, 0.005, x, y + 0.035, t / 2 + 0.012, WEISS);       // Namensschilder: Hafenkruste, Möwenlaib …
      }
      break; }
    case 'kuehlregal': {       // Kühlregal mit Glastür: Milch, Saft, belegte Brötchen
      K(b, h, t, 0, h / 2, -0.02, '#e9ecee'); K(b - 0.08, h - 0.3, t - 0.1, 0, h / 2 + 0.05, 0.04, '#f8fbff');
      for (let i = 0; i < 4; i++) { const y = 0.22 + i * (h - 0.4) / 4; K(b - 0.1, 0.015, t - 0.12, 0, y, 0.03, STAHL);
        for (let x = -b / 2 + 0.12; x < b / 2 - 0.08; x += 0.1) { const fa = eins(['#f4f2ea', '#f2a03a', '#5aa9e6', '#c0392b', '#7fc8a9']); if (i < 3) R(0.035, 0.2, x, y + 0.11, 0.08, fa, 'y', 0.035, 8); else K(0.08, 0.07, 0.12, x, y + 0.045, 0.08, '#e2c48a'); } }
      G(b - 0.06, h - 0.26, 0.015, 0, h / 2 + 0.05, t / 2 + 0.005, '#d8f0ff', 0.18); K(0.025, 0.5, 0.03, b / 2 - 0.08, h / 2, t / 2 + 0.025, STAHL);
      L(b - 0.1, 0.03, 0.03, 0, h - 0.12, t / 2 - 0.05, '#ffffff', '#dff2ff', 0.8); K(b, 0.12, 0.02, 0, h - 0.06, t / 2, '#3d6a8a');
      break; }
    case 'auslage_brot': {       // Auslage im Schaufenster: gestufte Bretter mit Broten, Körben – oder eine Torte auf dem Ständer
      K(b, h * 0.5, t, 0, h * 0.25, 0, f); K(b, h * 0.5, t * 0.5, 0, h * 0.75, t * 0.25, f); K(b + 0.04, 0.02, t + 0.04, 0, 0.01, 0, dunkel(f, 0.7));
      K(b, 0.008, t * 0.5, 0, h * 0.5 + 0.004, -t * 0.25, '#f2e6c8'); K(b, 0.008, t * 0.5, 0, h + 0.004, t * 0.25, '#f2e6c8');       // Leinentuch
      for (let x = -b / 2 + 0.22; x < b / 2 - 0.15; x += 0.42) {
        if (w() < 0.5) laib(x, h * 0.5, -t * 0.25, 0.3, 0.4 + w()); else { R(0.13, 0.07, x, h * 0.5 + 0.035, -t * 0.25, '#b98a55', 'y', 0.1, 10); for (let i = 0; i < 4; i++) broetchen(x - 0.05 + (i % 2) * 0.1, h * 0.5 + 0.06, -t * 0.25 - 0.04 + Math.floor(i / 2) * 0.08); }
        if (q.torte && Math.abs(x) < 0.3) { R(0.03, 0.14, x, h + 0.07, t * 0.25, WEISS); R(0.17, 0.015, x, h + 0.15, t * 0.25, WEISS, 'y', 0.17); R(0.14, 0.11, x, h + 0.21, t * 0.25, '#f6e9ef', 'y', 0.14); for (let i = 0; i < 8; i++) S(0.018, x + Math.cos(i * 0.785) * 0.11, h + 0.275, t * 0.25 + Math.sin(i * 0.785) * 0.11, '#c0392b'); }
        else rund(x, h, t * 0.25, 0.12);
      }
      break; }
    case 'stehtisch': {       // runder Stehtisch mit zwei Kaffeetassen und einem Zuckerstreuer
      R(0.26, 0.03, 0, 0.015, 0, STAHL_DUNKEL, 'y', 0.26); R(0.035, h - 0.05, 0, h / 2, 0, STAHL_DUNKEL); R(b / 2, 0.035, 0, h - 0.018, 0, q.farbe || '#e8e2d6', 'y', b / 2, 20);
      for (const [x, z] of [[-0.14, 0.08], [0.16, -0.1]]) { R(0.06, 0.008, x, h + 0.004, z, WEISS, 'y', 0.06, 10); R(0.032, 0.06, x, h + 0.035, z, WEISS, 'y', 0.038, 10); R(0.03, 0.004, x, h + 0.062, z, '#4a2e1a', 'y', 0.03, 10); }
      R(0.025, 0.1, 0.02, h + 0.05, 0.16, '#d8f0ff', 'y', 0.025, 8); R(0.027, 0.02, 0.02, h + 0.11, 0.16, STAHL, 'y', 0.02, 8);
      break; }
    case 'backofen': {       // der große Etagenofen aus Stahl: drei Klappen mit Scheibe, dahinter glüht es warm, oben die Haube
      K(b, h, t, 0, h / 2, 0, STAHL); K(b + 0.04, 0.1, t + 0.04, 0, 0.05, 0, STAHL_DUNKEL); K(b, 0.25, t * 0.7, 0, h + 0.125, -t * 0.15, STAHL_DUNKEL); R(0.14, 0.5, b / 2 - 0.4, h + 0.4, -t * 0.2, STAHL);
      for (let i = 0; i < 3; i++) { const y = 0.42 + i * 0.5;
        K(b - 0.5, 0.36, 0.03, -0.18, y, t / 2 + 0.015, STAHL_DUNKEL); L(b - 0.8, 0.2, 0.01, -0.18, y, t / 2 + 0.032, '#3a1a08', '#ff8a2a', 0.75);
        for (let x = -b / 2 + 0.5; x < b / 2 - 0.75; x += 0.14) S(0.04, x, y - 0.06, t / 2 + 0.03, KRUSTE_HELL, 0.7);       // Brötchen hinter der Scheibe
        R(0.018, b - 0.7, -0.18, y + 0.21, t / 2 + 0.07, SCHWARZ, 'x'); }
      K(0.3, h - 0.5, 0.02, b / 2 - 0.2, h / 2 + 0.1, t / 2 + 0.01, '#3a3f45');       // Bedienfeld
      for (let i = 0; i < 3; i++) { L(0.16, 0.07, 0.01, b / 2 - 0.2, 0.52 + i * 0.5, t / 2 + 0.025, '#102018', '#6aff8a', 0.7); R(0.03, 0.03, b / 2 - 0.2, 0.38 + i * 0.5, t / 2 + 0.03, SCHWARZ, 'z'); }
      break; }
    case 'teigtisch': {       // Arbeitstisch voller Mehl: Teig unter einem Tuch, Nudelholz, Teigschaber, ein Blech mit Rohlingen
      K(b, 0.06, t, 0, h - 0.03, 0, f); beine(b, t, h - 0.06, 0.07, STAHL_DUNKEL); K(b - 0.2, 0.03, t - 0.2, 0, 0.25, 0, STAHL);
      K(b - 0.3, 0.004, t - 0.25, 0.05, h + 0.002, 0, '#f6f2e6');       // Mehl
      S(0.3, -b / 2 + 0.55, h + 0.08, 0, '#f2ead8', 0.5, 1.2, 1);       // der Teigberg unter dem Tuch
      const holz = R(0.035, 0.5, 0.2, h + 0.04, 0.2, '#c9a878', 'x', 0.035, 10); holz.rotation.y = 0.5; K(0.12, 0.01, 0.09, 0.15, h + 0.006, -0.25, STAHL);
      K(0.6, 0.015, 0.4, b / 2 - 0.45, h + 0.008, -0.1, STAHL_DUNKEL); for (let i = 0; i < 6; i++) S(0.05, b / 2 - 0.62 + (i % 3) * 0.17, h + 0.035, -0.19 + Math.floor(i / 3) * 0.18, TEIG, 0.6);
      R(0.11, 0.12, -0.25, h + 0.06, -0.3, STAHL, 'y', 0.08); K(0.3, 0.2, 0.3, -0.5, 0.36, 0.1, SACK);
      break; }
    case 'knetmaschine': {       // Knetmaschine: schwerer Sockel, großer Kessel, darüber der Arm mit dem Haken
      K(b * 0.8, 0.25, t * 0.9, 0, 0.125, 0, '#d9dcdf'); K(b * 0.5, h - 0.25, 0.28, 0, 0.25 + (h - 0.25) / 2, -t / 2 + 0.2, '#d9dcdf'); K(b * 0.5, 0.25, t * 0.75, 0, h - 0.125, -0.04, '#d9dcdf');
      R(0.3, 0.42, 0, 0.47, 0.1, STAHL, 'y', 0.34, 16); R(0.31, 0.02, 0, 0.66, 0.1, TEIG, 'y', 0.31, 16); R(0.025, 0.4, 0, h - 0.42, 0.1, STAHL_DUNKEL);
      L(0.05, 0.05, 0.02, -0.1, h - 0.1, t * 0.34, '#2a8a3a', '#3aff6a', 0.5); K(0.05, 0.05, 0.02, 0.1, h - 0.1, t * 0.34, '#c0392b');
      break; }
    case 'blechwagen': {       // Wagen auf Rollen mit vielen Blechen übereinander
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K(0.035, h, 0.035, sx * (b / 2 - 0.02), h / 2 + 0.06, sz * (t / 2 - 0.02), STAHL); R(0.04, 0.03, sx * (b / 2 - 0.02), 0.04, sz * (t / 2 - 0.02), SCHWARZ, 'x'); }
      K(b, 0.03, t, 0, h + 0.05, 0, STAHL);
      for (let i = 0; i < 8; i++) { const y = 0.25 + i * (h - 0.3) / 8; K(b - 0.06, 0.012, t - 0.04, 0, y, 0, STAHL_DUNKEL);
        if (i % 3 !== 2) for (let j = 0; j < 6; j++) S(0.05, -b / 2 + 0.17 + (j % 2) * 0.32, y + 0.035, -t / 2 + 0.17 + Math.floor(j / 2) * 0.27, i < 4 ? TEIG : KRUSTE_HELL, 0.65, 1.2); }
      break; }
    case 'mehlsaecke': {       // ein Stapel Mehlsäcke, der oberste ist offen
      const lagen = Math.max(1, Math.round(h / 0.24)), je = Math.max(1, Math.round(b / 0.62));
      for (let l = 0; l < lagen; l++) for (let i = 0; i < je - (l % 2); i++) {
        const x = (i - (je - 1 - (l % 2)) / 2) * 0.62, s = S(0.3, x, 0.12 + l * 0.22, (w() - 0.5) * 0.08, eins([SACK, '#cdbb8e', '#e2d4ae']), 0.42, 1, (t * 0.9) / 0.6); s.rotation.y = (w() - 0.5) * 0.25;
        K(0.22, 0.1, 0.005, x, 0.14 + l * 0.22, t * 0.45, '#8a3a2a');       // roter Aufdruck „Mehl“
      }
      if (q.h) { const y = lagen * 0.22 + 0.02; R(0.2, 0.3, b / 2 - 0.35, y + 0.15, 0, SACK, 'y', 0.24, 10); R(0.19, 0.01, b / 2 - 0.35, y + 0.3, 0, '#fbf8ee', 'y', 0.19, 10); K(0.05, 0.02, 0.26, b / 2 - 0.3, y + 0.32, 0.05, STAHL).rotation.x = -0.5; }
      break; }
    case 'kundenstopper': {       // aufgestellte Tafel vor dem Laden, mit Kreide beschrieben
      for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(0, 0, s * 0.17); p.rotation.x = -s * 0.18; g.add(p);
        const rahmen = new THREE.Mesh(new THREE.BoxGeometry(b, h, 0.03), mat(HOLZ_DUNKEL)); rahmen.position.y = h / 2; rahmen.castShadow = true; p.add(rahmen);
        const bild = new THREE.Mesh(new THREE.PlaneGeometry(b - 0.08, h - 0.14), new THREE.MeshLambertMaterial({ map: tafelBild(q.zeilen || ['Heute frisch']) })); bild.position.set(0, h / 2 + 0.03, s * 0.017); if (s < 0) bild.rotation.y = Math.PI; p.add(bild); }
      break; }
    case 'brotkorb': {       // großer Weidenkorb voller Brötchen
      R(0.26, 0.3, 0, 0.15, 0, '#b98a55', 'y', 0.32, 12); R(0.33, 0.03, 0, 0.3, 0, '#9a7040', 'y', 0.33, 12);
      for (let i = 0; i < 14; i++) { const a = w() * 6.28, r = w() * 0.22; broetchen(Math.cos(a) * r, 0.3 + w() * 0.05, Math.sin(a) * r); }
      break; }
    case 'pflanzkuebel': {       // Terrakotta-Kübel mit einem runden Buchsbaum und ein paar Blumen
      kuebel(0, 0, 0.26, 0.44); S(0.3, 0, 0.72, 0, '#3f7a3a', 1.05); S(0.2, 0.12, 0.9, 0.06, '#4a8a42');
      for (let i = 0; i < 6; i++) { const a = i * 1.05; S(0.035, Math.cos(a) * 0.2, 0.46, Math.sin(a) * 0.2, eins(['#e8623a', '#f2c94c', '#f4f2ea'])); }
      break; }
    // ------------------------------------------------------------------ Kita
    case 'kindergarderobe': {       // niedrige Garderobe: Bank mit Hausschuhen, darüber Haken, über jedem Haken ein Bildchen, oben ein Fach für Mützen
      K(b, 0.04, t, 0, 0.3, 0, f); for (let x = -b / 2 + 0.02; x <= b / 2; x += (b - 0.04) / 4) K(0.035, 0.3, t, x, 0.15, 0, f);
      K(b, h - 0.3, 0.025, 0, 0.3 + (h - 0.3) / 2, -t / 2 + 0.0125, dunkel(f, 0.9)); K(b, 0.03, t * 0.7, 0, h, -t * 0.15, f); K(b, 0.03, t * 0.7, 0, h - 0.22, -t * 0.15, f);
      const n = Math.max(3, Math.round(b / 0.35));
      for (let i = 0; i < n; i++) { const x = -b / 2 + (i + 0.5) * b / n, fa = BUNT[i % BUNT.length];
        K(0.025, 0.025, 0.07, x, h - 0.42, -t / 2 + 0.06, STAHL_DUNKEL); K(0.11, 0.11, 0.008, x, h - 0.32, -t / 2 + 0.03, WEISS); S(0.035, x, h - 0.32, -t / 2 + 0.035, fa, 1, 1, 0.3);       // Haken und Bildchen
        if (w() < 0.45) K(0.16, 0.1, 0.14, x, h - 0.15, -t * 0.15, eins(BUNT));       // eine Mütze oder ein Beutel im Fach
        if (w() < 0.25) { K(0.2, 0.34, 0.07, x, h - 0.62, -t / 2 + 0.1, eins(BUNT)); }       // ein vergessener Turnbeutel
        for (const sx of [-1, 1]) K(0.06, 0.04, 0.14, x + sx * 0.045, 0.02, 0.02, fa); }       // Hausschuhe unter der Bank
      break; }
    case 'kindertisch': {       // niedriger Tisch mit sechs bunten Stühlchen. malen = Stifte und Bilder, essen = Teller und Becher
      K(b, 0.035, t, 0, h - 0.018, 0, f); beine(b, t, h - 0.035, 0.05, dunkel(f, 0.8));
      const reihe = t > b; const lang = reihe ? t : b, kurz = reihe ? b : t;
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const p = (i - 1) * lang / 3.2, a = kurz / 2 + 0.2;
        stuehlchen(reihe ? s * a : p, reihe ? p : s * a, reihe ? (s > 0 ? -Math.PI / 2 : Math.PI / 2) : (s > 0 ? Math.PI : 0), BUNT[(i * 2 + (s > 0 ? 1 : 0)) % BUNT.length]); }
      if (q.malen) {
        for (let i = 0; i < 3; i++) { const bild = B(kinderBild(3 + i * 4), 0.26, 0.2, (w() - 0.5) * (b - 0.5), h + 0.004 + i * 0.001, (i - 1) * t / 3.4, true); bild.rotation.z = (w() - 0.5) * 1.2; }
        R(0.045, 0.1, 0.1, h + 0.05, 0.12, '#5aa9e6', 'y', 0.045, 10); for (let i = 0; i < 9; i++) { const s = R(0.006, 0.14, 0.1 + (w() - 0.5) * 0.05, h + 0.12, 0.12 + (w() - 0.5) * 0.05, BUNT[i % BUNT.length], 'y', 0.006, 5); s.rotation.z = (w() - 0.5) * 0.5; }
        for (let i = 0; i < 6; i++) { const s = R(0.006, 0.14, (w() - 0.5) * (b - 0.4), h + 0.008, (w() - 0.5) * (t - 0.4), BUNT[(i + 2) % BUNT.length], 'x', 0.006, 5); s.rotation.y = w() * 3; }
        K(0.1, 0.012, 0.05, -0.3, h + 0.006, -0.35, '#c0392b');       // Schere
      } else if (q.essen) {
        for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const p = (i - 1) * lang / 3.2, a = kurz / 2 - 0.2, x = reihe ? s * a : p, z = reihe ? p : s * a; R(0.09, 0.012, x, h + 0.006, z, WEISS, 'y', 0.07, 10); R(0.03, 0.07, x + 0.1, h + 0.035, z + 0.08, BUNT[(i + (s > 0 ? 3 : 0)) % BUNT.length], 'y', 0.035, 8); }
        R(0.13, 0.07, 0, h + 0.035, 0, '#b98a55', 'y', 0.1, 10); for (let i = 0; i < 5; i++) S(0.04, (w() - 0.5) * 0.14, h + 0.09, (w() - 0.5) * 0.14, KRUSTE_HELL, 0.7);
      } else { K(0.3, 0.02, 0.3, 0, h + 0.01, 0, '#7fc8a9'); for (let i = 0; i < 9; i++) K(0.07, 0.035, 0.07, -0.08 + (i % 3) * 0.08, h + 0.037, -0.08 + Math.floor(i / 3) * 0.08, BUNT[i % BUNT.length]); }       // ein Steckspiel
      break; }
    case 'spielregal': {       // niedriges Regal mit bunten Kisten voller Spielzeug – oder mit Bilderbüchern
      K(b, 0.03, t, 0, h, 0, f); K(b, 0.06, t, 0, 0.03, 0, f); K(b, h, 0.02, 0, h / 2, -t / 2 + 0.01, dunkel(f, 0.85)); K(b, 0.025, t, 0, h / 2, 0, f);
      const n = Math.max(2, Math.round(b / 0.5)); for (let i = 0; i <= n; i++) K(0.03, h, t, -b / 2 + i * b / n, h / 2, 0, f);
      for (let i = 0; i < n; i++) for (let e = 0; e < 2; e++) { const x = -b / 2 + (i + 0.5) * b / n, y = 0.06 + e * h / 2, fb = b / n - 0.08;
        if (q.inhalt === 'buecher') { for (let px = x - fb / 2 + 0.03; px < x + fb / 2 - 0.03; px += 0.035 + w() * 0.03) K(0.028, h / 2 - 0.14 - w() * 0.08, t - 0.14, px, y + (h / 2 - 0.14) / 2, 0.02, eins(BUNT)); }
        else if (w() < 0.75) { K(fb, h / 2 - 0.16, t - 0.06, x, y + (h / 2 - 0.16) / 2, 0.03, BUNT[(i * 2 + e) % BUNT.length]); K(0.12, 0.03, 0.02, x, y + h / 4 - 0.02, t / 2 + 0.01, WEISS); }
        else { S(0.1, x - 0.06, y + 0.1, 0.02, eins(BUNT)); K(0.14, 0.1, 0.12, x + 0.1, y + 0.05, 0, eins(BUNT)); } }
      S(0.11, -b / 2 + 0.3, h + 0.12, 0, '#8a5a3a'); S(0.07, -b / 2 + 0.3, h + 0.27, 0, '#8a5a3a'); for (const sx of [-1, 1]) S(0.03, -b / 2 + 0.3 + sx * 0.06, h + 0.33, 0, '#8a5a3a');       // ein Teddy obendrauf
      R(0.1, 0.22, b / 2 - 0.3, h + 0.11, 0, '#f2c94c', 'y', 0.02, 10);       // und ein Stapelturm
      break; }
    case 'kuschelecke': {       // Matratze in der Ecke mit Kissen, Decke und dem Seehund Robbi aus Stoff
      K(b, h * 0.6, t, 0, h * 0.3, 0, '#5aa9e6'); K(b, h * 0.4, 0.25, 0, h * 0.8, -t / 2 + 0.125, '#3d7fb8'); K(0.25, h * 0.4, t, -b / 2 + 0.125, h * 0.8, 0, '#3d7fb8');
      for (let i = 0; i < 6; i++) { const k = S(0.22, -b / 2 + 0.45 + w() * (b - 0.8), h * 0.6 + 0.09, -t / 2 + 0.45 + w() * (t - 0.9), BUNT[i % BUNT.length], 0.4); k.rotation.y = w() * 3; }
      K(0.9, 0.04, 0.7, b / 2 - 0.55, h * 0.6 + 0.02, t / 2 - 0.45, '#f2c94c').rotation.y = 0.3;       // Decke
      S(0.14, 0.1, h * 0.6 + 0.12, 0.25, '#9aa3ab', 0.7, 2.1, 1); S(0.1, 0.38, h * 0.6 + 0.17, 0.25, '#9aa3ab'); S(0.018, 0.46, h * 0.6 + 0.2, 0.29, SCHWARZ); K(0.12, 0.02, 0.2, -0.2, h * 0.6 + 0.08, 0.25, '#7d868e');       // Robbi (ein Auge)
      // ein kleiner Stoff-Himmel darüber
      R(0.5, 0.5, -b / 2 + 0.55, 1.3, -t / 2 + 0.55, '#f6e9ef', 'y', 0.05, 12);
      break; }
    case 'holzzaun': {       // bunter Lattenzaun um den Kita-Hof
      const lang = Math.max(b, t), n = Math.max(2, Math.round(lang / 0.2)), laengs = b >= t;
      const stab = (p, hoch, dick, breit, farbe, y) => K(laengs ? breit : dick, hoch, laengs ? dick : breit, laengs ? p : 0, y, laengs ? 0 : p, farbe);
      for (const y of [0.3, h - 0.25]) K(laengs ? lang : 0.05, 0.07, laengs ? 0.05 : lang, 0, y, 0, HOLZ);
      for (let i = 0; i < n; i++) { const p = -lang / 2 + (i + 0.5) * lang / n; stab(p, h - 0.06, 0.03, 0.12, BUNT[i % BUNT.length], h / 2 + 0.03); }
      for (let p = -lang / 2; p <= lang / 2 + 0.01; p += lang / Math.max(1, Math.round(lang / 2.4))) stab(p, h + 0.05, 0.1, 0.1, HOLZ_DUNKEL, (h + 0.05) / 2);
      break; }
    case 'sandkasten': {       // Sandkasten mit Holzrand, darin eine halb fertige Burg mit Möwenfeder, Eimer, Schaufel, Förmchen
      K(b - 0.2, 0.16, t - 0.2, 0, 0.08, 0, SAND);
      for (const s of [-1, 1]) { K(b, h, 0.16, 0, h / 2, s * (t / 2 - 0.08), HOLZ); K(0.16, h, t, s * (b / 2 - 0.08), h / 2, 0, HOLZ); }
      R(0.3, 0.26, -0.3, 0.29, 0.2, '#d8c48a', 'y', 0.42, 10); R(0.14, 0.2, -0.3, 0.52, 0.2, '#d8c48a', 'y', 0.2, 8); for (const [dx, dz] of [[-0.3, -0.25], [0.3, -0.2], [0.05, 0.38]]) R(0.07, 0.16, -0.3 + dx, 0.24, 0.2 + dz, '#d8c48a', 'y', 0.1, 8);
      const feder = K(0.012, 0.22, 0.05, -0.3, 0.72, 0.2, WEISS); feder.rotation.z = 0.25;       // die Möwenfeder als Fahne
      R(0.09, 0.16, 0.7, 0.24, -0.5, '#e8623a', 'y', 0.07, 10); K(0.07, 0.015, 0.26, 0.45, 0.18, -0.2, '#5aa9e6').rotation.y = 0.7; S(0.07, 0.9, 0.19, 0.4, '#f2c94c', 0.6); K(0.12, 0.05, 0.12, 0.2, 0.19, 0.75, '#7fc8a9');
      break; }
    case 'rutsche': {       // Rutsche: Leiter hinten, Podest oben, die rote Bahn nach vorn hinunter
      const ph = h * 0.72, lz = -t / 2 + 0.5;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(0.07, ph, 0.07, sx * (b / 2 - 0.1), ph / 2, lz + sz * 0.3, HOLZ_DUNKEL);
      K(b - 0.1, 0.05, 0.7, 0, ph, lz, HOLZ); for (const sx of [-1, 1]) { K(0.05, h - ph, 0.05, sx * (b / 2 - 0.1), ph + (h - ph) / 2, lz - 0.3, '#f2c94c'); K(0.05, 0.05, 0.7, sx * (b / 2 - 0.1), h - 0.03, lz, '#f2c94c'); }
      for (let i = 1; i < 6; i++) K(b - 0.25, 0.04, 0.06, 0, i * ph / 6, lz - 0.36 - (6 - i) * 0.05, '#f2c94c');       // Sprossen
      const lang = Math.hypot(t - 1.0, ph - 0.1), winkel = Math.atan2(ph - 0.1, t - 1.0), mz = lz + 0.35 + (t - 1.0) / 2;
      const bahn = K(b - 0.25, 0.04, lang, 0, ph / 2 + 0.05, mz, '#e8473a'); bahn.rotation.x = winkel;
      for (const sx of [-1, 1]) { const rand = K(0.04, 0.16, lang, sx * (b / 2 - 0.13), ph / 2 + 0.12, mz, '#c0392b'); rand.rotation.x = winkel; }
      break; }
    case 'schaukel': {       // Schaukel mit zwei Sitzen an einem Holzgestell
      for (const s of [-1, 1]) { for (const k of [-1, 1]) { const bein = K(0.09, h + 0.1, 0.09, s * (b / 2 + 0.45), h / 2, k * 0.5, HOLZ_DUNKEL); bein.rotation.x = -k * 0.24; } }
      R(0.05, b + 1.1, 0, h, 0, HOLZ_DUNKEL, 'x', 0.05, 8);
      for (const sx of [-1, 1]) { const x = sx * b * 0.35, schwung = sx * 0.12; for (const k of [-1, 1]) { const seil = K(0.015, h - 0.5, 0.015, x + k * 0.2, h / 2 + 0.24, schwung * 2, '#c9b48a'); seil.rotation.x = -schwung; } K(0.48, 0.035, 0.18, x, 0.5, schwung * 5, sx > 0 ? '#e8623a' : '#5aa9e6'); }
      break; }
    case 'kinderbilder': {       // eine Reihe Kinderbilder an der Wand (q.b = wie breit), mit bunten Klammern an einer Schnur – oder ein Elternbrett mit Zetteln
      if (q.zettel) { K(b, 0.9, 0.03, 0, 1.0, 0, '#b98a55'); K(b + 0.06, 0.96, 0.02, 0, 1.0, -0.01, HOLZ_DUNKEL);
        for (let i = 0; i < 5; i++) { const z = K(0.3 + w() * 0.12, 0.2 + w() * 0.14, 0.005, -b / 2 + 0.3 + (i % 3) * (b - 0.6) / 2, 1.2 - Math.floor(i / 3) * 0.42, 0.02, i === 1 ? '#fff2a8' : WEISS); z.rotation.z = (w() - 0.5) * 0.12; S(0.015, z.position.x, z.position.y + 0.1, 0.03, eins(BUNT)); }
        K(0.34, 0.04, 0.006, -b / 2 + 0.3 + (b - 0.6) / 2, 1.14, 0.024, '#c0392b');       // die rote Zeile: Ausfahrt freihalten!
        break; }
      K(b, 0.01, 0.01, 0, 1.36, 0.02, '#c9b48a'); const n = Math.max(2, Math.floor(b / 0.5));
      for (let i = 0; i < n; i++) { const x = -b / 2 + (i + 0.5) * b / n, bild = B(kinderBild(i + Math.round(Math.abs(q.x || 0) * 3)), 0.42, 0.32, x, 1.16, 0.025); bild.rotation.z = (w() - 0.5) * 0.1; K(0.03, 0.06, 0.02, x, 1.34, 0.03, BUNT[i % BUNT.length]); }
      break; }
    case 'spielteppich': { B(strassenBild(), b, t, 0, 0.035, 0, true);       // Teppich mit aufgemalten Straßen; mitten auf der Kreuzung parkt ein kleines Polizeiauto
      K(0.2, 0.07, 0.1, 0.05, 0.1, 0, '#2f5fd0'); K(0.1, 0.05, 0.09, 0.04, 0.16, 0, '#f4f2ea'); L(0.03, 0.02, 0.05, 0.04, 0.195, 0, '#39b7ff', '#39b7ff', 0.8); for (const sx of [-1, 1]) for (const sz of [-1, 1]) R(0.022, 0.02, 0.05 + sx * 0.06, 0.06, sz * 0.05, SCHWARZ, 'z', 0.022, 8);
      K(0.18, 0.08, 0.09, -b * 0.3, 0.1, t * 0.28, '#e8623a'); K(0.16, 0.06, 0.08, b * 0.28, 0.09, -t * 0.3, '#f2c94c');
      break; }
    case 'baukloetze': {       // ein Turm aus Bauklötzen und ein paar verstreute
      for (let i = 0; i < 5; i++) K(0.12, 0.1, 0.12, (w() - 0.5) * 0.03, 0.08 + i * 0.1, (w() - 0.5) * 0.03, BUNT[i % BUNT.length]).rotation.y = w();
      R(0.06, 0.1, 0, 0.63, 0, '#f2c94c', 'y', 0.0, 8);
      for (let i = 0; i < 7; i++) { const k = K(0.12, 0.1, 0.12, (w() - 0.5) * 0.9, 0.08, (w() - 0.5) * 0.9, BUNT[(i + 3) % BUNT.length]); k.rotation.y = w() * 3; }
      break; }
    case 'sitzkreis': {       // runde Sitzkissen im Kreis für den Morgenkreis, in der Mitte eine Klangschale
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; R(0.19, 0.07, Math.cos(a) * 0.95, 0.065, Math.sin(a) * 0.95, BUNT[i % BUNT.length], 'y', 0.19, 12); }
      R(0.3, 0.012, 0, 0.036, 0, '#f2e6c8', 'y', 0.3, 14); R(0.06, 0.06, 0, 0.07, 0, '#c9a24a', 'y', 0.09, 10);
      break; }
    case 'bobbycar': {       // Rutschauto
      const fa = q.farbe || '#e8473a'; K(0.3, 0.14, 0.52, 0, 0.17, 0, fa); K(0.26, 0.08, 0.2, 0, 0.27, 0.14, fa); K(0.24, 0.03, 0.2, 0, 0.255, -0.1, SCHWARZ);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) R(0.075, 0.06, sx * 0.17, 0.075, sz * 0.17, SCHWARZ, 'x', 0.075, 10);
      R(0.012, 0.16, 0, 0.36, 0.14, SCHWARZ); R(0.07, 0.02, 0, 0.44, 0.14, SCHWARZ, 'y', 0.07, 10);
      break; }
    // ------------------------------------------------------------------ Kiosk
    case 'kiosktheke': {       // Theke im Kiosk: vorn bunte Schokoriegel im Fach, oben Bonbongläser, Kasse und ein Stapel Fahrpläne
      const u = 0.92;
      K(b, u, t, 0, u / 2, 0, f); K(b + 0.06, 0.04, t + 0.08, 0, u + 0.02, 0, '#e8e2d6'); K(b, 0.1, t + 0.02, 0, 0.05, 0, dunkel(f, 0.6));
      K(b - 0.3, 0.3, 0.14, 0, 0.62, t / 2 + 0.07, '#f4f2ea');       // schräges Fach vorn für die Riegel
      for (let x = -b / 2 + 0.28; x < b / 2 - 0.2; x += 0.16) K(0.13, 0.05, 0.1, x, 0.79, t / 2 + 0.07, eins(['#d8473a', '#f2c94c', '#2f6fb8', '#7a4a2a', '#3a9a6a', '#e87a2a', '#8a5ac8']));
      for (let x = -b / 2 + 0.28; x < b / 2 - 0.2; x += 0.2) K(0.16, 0.06, 0.005, x, 0.6, t / 2 + 0.143, eins(['#d8473a', '#f2c94c', '#2f6fb8', '#3a9a6a']));
      const y = u + 0.04;
      for (let i = 0; i < 5; i++) {       // fünf Bonbongläser mit rotem Deckel
        const x = -b / 2 + 0.4 + i * 0.36, fa = ['#2a2a2a', '#7fd84a', '#f2a0c0', '#f2c94c', '#e8473a'][i];
        R(0.1, 0.16, x, y + 0.08, 0.05, fa, 'y', 0.1, 12); const glas = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 12), new THREE.MeshLambertMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.28, depthWrite: false })); glas.position.set(x, y + 0.13, 0.05); g.add(glas);
        R(0.125, 0.03, x, y + 0.275, 0.05, '#c0392b', 'y', 0.125, 12);
      }
      const kx = b / 2 - 0.7;       // rechts: Kasse mit Bildschirm, Kartengerät, Fahrpläne, eine Schale für das Wechselgeld
      K(0.36, 0.1, 0.34, kx, y + 0.05, -0.05, '#2a2e33'); const schirm = K(0.3, 0.22, 0.02, kx, y + 0.24, -0.12, '#2a2e33'); schirm.rotation.x = -0.25; L(0.26, 0.17, 0.005, kx, y + 0.245, -0.105, '#bfe6ff', '#7fc8ff', 0.5).rotation.x = -0.25;
      K(0.09, 0.03, 0.15, kx + 0.34, y + 0.02, 0.16, '#3a3f45'); R(0.09, 0.02, kx - 0.36, y + 0.01, 0.16, '#3a3f45', 'y', 0.07, 12);
      for (let i = 0; i < 6; i++) K(0.15, 0.008, 0.21, kx - 0.75, y + 0.004 + i * 0.008, 0.05, i % 2 ? '#fff6da' : '#f2c94c').rotation.y = (w() - 0.5) * 0.2;
      K(0.3, 0.26, 0.2, -b / 2 + 2.5, y + 0.13, -0.05, '#f4f2ea'); K(0.26, 0.1, 0.005, -b / 2 + 2.5, y + 0.17, 0.053, '#d8473a');       // Ständer mit Losen
      K(0.4, 0.04, 0.3, -b / 2 + 3.2, y + 0.02, 0.05, '#c9ced2'); for (let i = 0; i < 4; i++) R(0.035, 0.12, -b / 2 + 3.06 + i * 0.09, y + 0.1, 0.05, eins(['#f2c94c', '#e87a2a', '#7fc8a9']), 'y', 0.035, 8);       // Kaugummi-Rollen
      break; }
    case 'kioskregal': {       // das Regal hinter der Theke: Chips, Kekse, Dosen, oben große Gläser, in der Mitte die Kaffeemaschine
      K(b, h, 0.03, 0, h / 2, -t / 2 + 0.015, dunkel(f, 0.85)); for (const sx of [-1, 1]) K(0.04, h, t, sx * (b / 2 - 0.02), h / 2, 0, f); K(b, 0.06, t, 0, 0.03, 0, f); K(b, 0.05, t, 0, h - 0.025, 0, f);
      const n = 5, bunt = ['#d8473a', '#f2c94c', '#2f6fb8', '#3a9a6a', '#e87a2a', '#8a5ac8', '#f4f2ea', '#e86a9a', '#7a4a2a'];
      for (let i = 1; i < n; i++) K(b - 0.06, 0.03, t - 0.04, 0, i * h / n, 0.01, f);
      for (let i = 0; i < n; i++) { const y = i * h / n + (i ? 0.015 : 0.06);
        for (let x = -b / 2 + 0.16; x < b / 2 - 0.1;) {
          if (i === 2 && Math.abs(x) < 0.5) { x += 0.2; continue; }       // Platz für die Kaffeemaschine
          const art = (i + Math.floor(w() * 2)) % 4, fa = eins(bunt);
          if (art === 0) { K(0.2, 0.28, 0.1, x, y + 0.14, 0.04, fa); K(0.14, 0.08, 0.005, x, y + 0.17, 0.092, WEISS); x += 0.24; }                 // Chipstüte
          else if (art === 1) { K(0.14, 0.2, 0.14, x, y + 0.1, 0.03, fa); K(0.1, 0.06, 0.005, x, y + 0.12, 0.103, '#fff6da'); x += 0.17; }       // Keksschachtel
          else if (art === 2) { R(0.045, 0.14, x, y + 0.07, 0.04, fa, 'y', 0.045, 8); x += 0.115; }                                               // Dose
          else { R(0.08, 0.2, x, y + 0.1, 0.03, fa, 'y', 0.08, 10); R(0.085, 0.025, x, y + 0.21, 0.03, '#c0392b', 'y', 0.085, 10); x += 0.2; }   // Glas mit Deckel
        } }
      const ky = 2 * h / n + 0.015; K(0.5, 0.3, 0.3, 0, ky + 0.15, 0.02, '#2a2e33'); K(0.5, 0.03, 0.32, 0, ky + 0.31, 0.02, STAHL); K(0.3, 0.02, 0.14, 0, ky + 0.01, 0.12, STAHL);
      R(0.035, 0.07, -0.07, ky + 0.055, 0.12, WEISS, 'y', 0.03, 8); L(0.1, 0.04, 0.005, 0.15, ky + 0.24, 0.173, '#7fd84a', '#7fd84a', 0.7);
      K(1.5, 0.3, 0.02, 0, h + 0.2, -t / 2 + 0.03, '#2f5f86'); K(1.3, 0.08, 0.005, 0, h + 0.24, -t / 2 + 0.042, '#fff6da'); K(0.9, 0.05, 0.005, 0, h + 0.13, -t / 2 + 0.042, '#f2c94c');       // Preistafel
      break; }
    case 'zeitschriftenregal': {       // Wandregal mit schräg gestellten Heften in fünf Reihen
      K(b, h, 0.04, 0, h / 2, -t / 2 + 0.02, '#e9ecee'); for (const sx of [-1, 1]) K(0.03, h, t, sx * (b / 2 - 0.015), h / 2, 0, '#c9ced2');
      let nr = Math.floor(w() * 8);
      for (let i = 0; i < 5; i++) { const y = 0.22 + i * (h - 0.3) / 5;
        K(b - 0.06, 0.02, t * 0.7, 0, y, 0.02, '#c9ced2'); K(b - 0.06, 0.07, 0.015, 0, y + 0.035, t * 0.35 + 0.02, '#c9ced2');
        for (let x = -b / 2 + 0.16; x < b / 2 - 0.1; x += 0.235) { const heft = B(heftBild(nr++), 0.21, 0.29, x, y + 0.17, t * 0.2); heft.rotation.x = -0.22; } }
      K(b, 0.14, 0.03, 0, h + 0.07, -t / 2 + 0.03, '#2f5f86');
      break; }
    case 'kartenstaender': {       // drehbarer Ständer mit Postkarten auf vier Seiten
      R(0.24, 0.04, 0, 0.02, 0, '#2a2e33', 'y', 0.24, 14); R(0.02, h, 0, h / 2, 0, STAHL); R(0.05, 0.05, 0, h, 0, '#2a2e33', 'y', 0.02, 8);
      let nr = 0;
      for (let s = 0; s < 4; s++) { const p = new THREE.Group(); p.rotation.y = s * Math.PI / 2 + 0.4; g.add(p);
        const tafel = new THREE.Mesh(new THREE.BoxGeometry(0.36, h - 0.75, 0.012), mat('#c9ced2')); tafel.position.set(0, 0.6 + (h - 0.75) / 2, 0.19); tafel.castShadow = true; p.add(tafel);
        for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const k = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.105), new THREE.MeshLambertMaterial({ map: kartenBild(nr++) })); k.position.set(sx * 0.085, 0.69 + i * (h - 0.9) / 6, 0.2); k.rotation.x = -0.12; p.add(k); } }
      break; }
    case 'schluesselwand': {       // das Schlüsselbrett für die Schließfächer: Haken in Reihen, kleine Schlüssel mit Nummernschildchen, oben der Zettel
      K(b, 0.9, 0.04, 0, 1.3, -t / 2 + 0.02, '#7a5232'); K(b + 0.06, 0.96, 0.02, 0, 1.3, -t / 2 + 0.005, HOLZ_DUNKEL);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const x = -b / 2 + 0.12 + i * (b - 0.24) / 7, y = 1.62 - r * 0.2;
        R(0.008, 0.03, x, y, -t / 2 + 0.055, STAHL, 'z', 0.008, 6);
        if (r === 1 && i === 3) continue;       // ein Haken ist leer
        K(0.012, 0.07, 0.004, x, y - 0.045, -t / 2 + 0.065, '#c9a24a'); K(0.04, 0.035, 0.004, x, y - 0.1, -t / 2 + 0.065, eins(['#f4f2ea', '#f2c94c', '#f4f2ea'])); }
      K(0.5, 0.2, 0.005, 0, 1.9, -t / 2 + 0.045, '#fff2a8').rotation.z = 0.03; K(0.4, 0.02, 0.006, 0, 1.94, -t / 2 + 0.05, '#c0392b'); K(0.36, 0.012, 0.006, 0, 1.88, -t / 2 + 0.05, '#555');
      K(b, 0.72, t + 0.3, 0, 0.36, 0.09, '#8d97a1'); K(b + 0.04, 0.03, t + 0.34, 0, 0.735, 0.09, '#5d666f');       // darunter ein kleiner Schrank mit Thermoskanne und Tasse
      R(0.05, 0.26, -0.3, 0.88, 0.1, '#c0392b', 'y', 0.05, 10); R(0.04, 0.08, -0.08, 0.79, 0.14, WEISS, 'y', 0.035, 8);
      break; }
    case 'zeitungsstaender': {       // Zeitungsständer vor dem Kiosk: schräge Fächer mit gefalteten Zeitungen, oben ein Schild
      for (const sx of [-1, 1]) K(0.03, h, t, sx * (b / 2 - 0.015), h / 2, 0, '#2f5f86'); K(b, 0.04, t, 0, 0.02, 0, '#2f5f86');
      for (let i = 0; i < 3; i++) { const y = 0.25 + i * 0.36, brett = K(b - 0.06, 0.02, t * 0.8, 0, y, 0, '#c9ced2'); brett.rotation.x = 0.45;
        for (let x = -b / 2 + 0.2; x < b / 2 - 0.1; x += 0.3) { const z = K(0.26, 0.03, 0.34, x, y + 0.03, 0, i === 1 ? '#f2ece0' : '#f8f6f0'); z.rotation.x = 0.45; const kopf = K(0.22, 0.032, 0.06, x, y + 0.075, -0.1, eins(['#1f2f3f', '#c0392b', '#2f5f86'])); kopf.rotation.x = 0.45; } }
      K(b, 0.2, 0.03, 0, h - 0.1, -t / 2 + 0.02, '#2f5f86'); K(b - 0.2, 0.07, 0.005, 0, h - 0.1, -t / 2 + 0.037, '#fff6da');
      break; }
    case 'eistruhe': {       // Eistruhe mit Schiebedeckel aus Glas und einem bunten Bild vorn
      K(b, h - 0.06, t, 0, (h - 0.06) / 2, 0, '#f4f6f8'); K(b + 0.02, 0.1, t + 0.02, 0, 0.05, 0, '#2f5f86'); G(b - 0.06, 0.03, t - 0.06, 0, h - 0.03, 0, '#d8f0ff', 0.35); K(b, 0.03, 0.04, 0, h - 0.03, 0, STAHL);
      for (const sz of [-1, 1]) K(b, 0.04, 0.03, 0, h - 0.03, sz * (t / 2 - 0.015), STAHL);
      for (let x = -b / 2 + 0.15; x < b / 2 - 0.1; x += 0.15) for (const z of [-0.14, 0.14]) K(0.11, 0.05, 0.2, x, h - 0.12, z, eins(['#f2a0c0', '#7fc8f0', '#f2c94c', '#7a4a2a', '#7fd84a', '#f4f2ea']));
      K(b - 0.16, 0.42, 0.005, 0, 0.5, t / 2 + 0.004, '#7fc8f0'); for (let i = 0; i < 4; i++) { const x = -b / 2 + 0.26 + i * (b - 0.52) / 3; R(0.05, 0.14, x, 0.42, t / 2 + 0.01, '#e2c48a', 'y', 0.0, 8).rotation.x = Math.PI; S(0.06, x, 0.56, t / 2 + 0.01, ['#f2a0c0', '#f4f2ea', '#7a4a2a', '#7fd84a'][i], 1, 1, 0.2); }
      break; }
    // ------------------------------------------------------------ Redaktion des Möwenbrücker Kuriers (seit 06.12.2026)
    case 'empfangstheke': {       // Empfang: vorn (bei +z) stehen die Besucher. Hohe Front mit dem Namen der Zeitung, dahinter Arbeitsplatte, Bildschirm, Telefon, Klingel
      K(b, 1.05, 0.1, 0, 0.525, t / 2 - 0.05, f); K(b + 0.04, 0.05, 0.38, 0, 1.075, t / 2 - 0.16, dunkel(f, 0.6)); K(b, 0.04, t - 0.12, 0, 0.76, -0.06, '#d8cfbd'); K(b - 0.1, 0.1, 0.05, 0, 0.05, t / 2 - 0.01, SCHWARZ);
      for (const sx of [-1, 1]) K(0.06, 1.05, t, sx * (b / 2 - 0.03), 0.525, 0, dunkel(f, 0.85));
      K(b * 0.62, 0.3, 0.012, 0, 0.62, t / 2 + 0.006, '#1f3f66'); K(b * 0.5, 0.1, 0.006, 0, 0.66, t / 2 + 0.014, '#f6f1e4'); K(b * 0.34, 0.03, 0.006, 0, 0.55, t / 2 + 0.014, '#c9a24a');
      K(0.5, 0.32, 0.03, -b * 0.22, 1.0, -0.2, SCHWARZ).rotation.x = -0.1; K(0.06, 0.2, 0.06, -b * 0.22, 0.86, -0.22, SCHWARZ); K(0.4, 0.02, 0.14, -b * 0.22, 0.79, 0.0, SCHWARZ);       // Bildschirm und Tastatur
      K(0.22, 0.06, 0.2, b * 0.2, 0.81, -0.05, '#2a2e33'); K(0.06, 0.04, 0.2, b * 0.2 - 0.07, 0.86, -0.05, '#3a3f45');                                                                    // Telefon
      R(0.05, 0.03, b * 0.32, 1.115, t / 2 - 0.16, '#c9a24a', 'y', 0.05, 10); S(0.012, b * 0.32, 1.14, t / 2 - 0.16, '#c9a24a');                                                              // Klingel
      for (let i = 0; i < 4; i++) K(0.24, 0.012, 0.32, -b * 0.34, 1.106 + i * 0.012, t / 2 - 0.16, i % 2 ? '#f6f1e4' : '#efe8d6').rotation.y = (w() - 0.5) * 0.2;                             // ein Stapel Zeitungen zum Mitnehmen
      break; }
    case 'titelwand': {       // gerahmte Titelseiten nebeneinander an der Wand (q.b = wie breit, q.ab = ab welcher Nummer)
      const n = Math.max(1, Math.floor(b / 0.62)), ab = q.ab || 0;
      for (let i = 0; i < n; i++) { const x = -b / 2 + (i + 0.5) * b / n; K(0.5, 0.68, 0.03, x, 1.02, 0, i % 2 ? HOLZ_DUNKEL : '#2a2e33'); B(titelBild(ab + i), 0.44, 0.62, x, 1.02, 0.017); }
      break; }
    case 'themenwand': K(b, 1.0, 0.04, 0, 0.95, 0, HOLZ_DUNKEL); B(themenBild(), b - 0.08, 0.92, 0, 0.95, 0.022); break;       // Korkwand voller Zettel und Fotos
    case 'druckmaschine': {       // alte Druckmaschine aus Gusseisen: schwerer Sockel, Walzen, Schwungrad, hinten läuft das Papier hinein, vorn liegen die fertigen Bogen
      const eisen = '#2f3a3a', gruen = '#3d5a4c';
      K(b, 0.5, t, 0, 0.25, 0, eisen); K(b - 0.2, 0.08, t - 0.1, 0, 0.54, 0, '#1d2424');
      for (const sz of [-1, 1]) { K(b - 0.5, h - 0.58, 0.1, 0, 0.58 + (h - 0.58) / 2, sz * (t / 2 - 0.1), gruen); K(b - 0.5, 0.06, 0.14, 0, h, sz * (t / 2 - 0.1), eisen); }
      for (let i = 0; i < 4; i++) { const x = -b / 2 + 0.75 + i * (b - 1.5) / 3; R(i % 2 ? 0.2 : 0.26, t - 0.34, x, 0.9 + (i % 2) * 0.38, 0, i % 2 ? '#1d2126' : STAHL, 'z', i % 2 ? 0.2 : 0.26, 16); R(0.05, t - 0.1, x, 0.9 + (i % 2) * 0.38, 0, STAHL_DUNKEL, 'z', 0.05, 8); }
      R(0.46, 0.08, b / 2 - 0.5, 1.0, t / 2 + 0.06, eisen, 'z', 0.46, 18); R(0.36, 0.09, b / 2 - 0.5, 1.0, t / 2 + 0.06, gruen, 'z', 0.36, 18); R(0.08, 0.14, b / 2 - 0.5, 1.0, t / 2 + 0.08, '#c9a24a', 'z', 0.08, 10);       // Schwungrad
      for (let i = 0; i < 6; i++) { const sp = K(0.04, 0.7, 0.03, b / 2 - 0.5, 1.0, t / 2 + 0.07, eisen); sp.rotation.z = i * Math.PI / 6; }
      K(0.9, 0.04, t - 0.3, -b / 2 + 0.36, 0.8, 0, STAHL_DUNKEL); for (let i = 0; i < 5; i++) K(0.7, 0.012, t - 0.5, -b / 2 + 0.34, 0.826 + i * 0.012, 0, i % 2 ? '#f6f1e4' : '#efe8d6');       // fertige Bogen
      K(0.3, 0.2, 0.06, 0, 0.3, t / 2 + 0.03, '#c9a24a'); K(0.24, 0.05, 0.005, 0, 0.32, t / 2 + 0.062, eisen);       // Schild des Herstellers
      R(0.03, 0.5, -b / 2 + 0.9, 1.3, t / 2 - 0.05, '#c0392b', 'y', 0.03, 8); S(0.06, -b / 2 + 0.9, 1.58, t / 2 - 0.05, '#c0392b');       // Hebel
      break; }
    case 'papierrollen': {       // dicke Rollen Zeitungspapier: zwei liegen, eine steht obendrauf
      const r = Math.min(b / 4.2, 0.48), lang = Math.min(t, 1.2);
      for (const sx of [-1, 1]) { R(r, lang, sx * (r + 0.02), r, 0, '#efe8d6', 'z', r, 18); R(r * 0.22, lang + 0.02, sx * (r + 0.02), r, 0, '#8a6a4a', 'z', r * 0.22, 10); R(r + 0.005, 0.1, sx * (r + 0.02), r, 0, '#7a5a3a', 'z', r + 0.005, 18); }
      R(r * 0.9, lang * 0.8, 0, r * 1.75 + r * 0.9, 0, '#f6f1e4', 'z', r * 0.9, 18); R(r * 0.2, lang * 0.8 + 0.02, 0, r * 1.75 + r * 0.9, 0, '#8a6a4a', 'z', r * 0.2, 10);
      for (const sx of [-1, 1]) K(0.08, 0.1, lang * 0.9, sx * (2 * r + 0.06), 0.05, 0, HOLZ_DUNKEL);
      break; }
    case 'setzkasten': {       // Schrank mit flachen Schubladen für Bleibuchstaben, obendrauf ein schräger Kasten mit vielen kleinen Fächern
      K(b, h, t, 0, h / 2, 0, f); K(b + 0.04, 0.04, t + 0.04, 0, h + 0.02, 0, dunkel(f, 0.7));
      const n = Math.round(h / 0.11); for (let i = 0; i < n; i++) { const y = 0.06 + i * (h - 0.08) / n; K(b - 0.08, (h - 0.08) / n - 0.02, 0.02, 0, y + 0.04, t / 2 + 0.005, dunkel(f, 1.2)); K(0.12, 0.015, 0.02, 0, y + 0.04, t / 2 + 0.02, '#c9a24a'); }
      const k = new THREE.Group(); k.position.set(0, h + 0.14, -0.04); k.rotation.x = 0.5; g.add(k);
      const br = new THREE.Mesh(new THREE.BoxGeometry(b - 0.1, 0.05, t - 0.06), mat(dunkel(f, 0.8))); br.castShadow = true; k.add(br);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry((b - 0.2) / 9 - 0.015, 0.02, (t - 0.14) / 4 - 0.015), mat((i + j) % 3 ? '#8d97a1' : '#5d666f')); m.position.set(-(b - 0.2) / 2 + (i + 0.5) * (b - 0.2) / 9, 0.03, -(t - 0.14) / 2 + (j + 0.5) * (t - 0.14) / 4); k.add(m); }
      break; }
    case 'zeitungsbuendel': {       // verschnürte Zeitungsbündel auf dem Boden
      for (const [x, z, n] of [[0, 0, 3], [0.42, 0.06, 2], [0.2, -0.4, 1]]) for (let i = 0; i < n; i++) { const p = K(0.36, 0.2, 0.28, x, 0.1 + i * 0.205, z, i % 2 ? '#efe8d6' : '#f6f1e4'); p.rotation.y = (w() - 0.5) * 0.3; K(0.37, 0.205, 0.015, x, 0.1 + i * 0.205, z, '#8a6a4a').rotation.y = p.rotation.y; K(0.3, 0.004, 0.06, x, 0.203 + i * 0.205, z - 0.08, '#1f3f66').rotation.y = p.rotation.y; }
      break; }
    case 'schreibkram': {           // Fenjas Unordnung: Namensschild, drei Notizblöcke, ein angebissenes Fischbrötchen, ein Fernglas (liegt auf dem Tisch)
      K(0.26, 0.07, 0.03, -0.56, 0.035, 0.33, '#c9a24a').rotation.x = -0.35; K(0.2, 0.035, 0.005, -0.56, 0.04, 0.347, '#2a2f36').rotation.x = -0.35;
      for (const [x, z, f, d] of [[-0.66, 0.02, '#f0d75a', 0.3], [0.5, 0.33, '#e9eef2', -0.5], [0.27, 0.31, '#f2c9b0', 0.2]]) { const p = K(0.15, 0.025, 0.21, x, 0.0125, z, f); p.rotation.y = d; const r = K(0.15, 0.012, 0.025, x - Math.sin(d) * -0.09, 0.03, z - Math.cos(d) * 0.09, '#3a4048'); r.rotation.y = d; }
      K(0.2, 0.006, 0.2, -0.02, 0.003, 0.32, '#f6f1e4');                                                   // Papier unter dem Brötchen
      R(0.06, 0.03, -0.02, 0.02, 0.32, '#d8a868'); K(0.13, 0.012, 0.08, -0.02, 0.04, 0.32, '#c9ccd2'); R(0.06, 0.022, -0.02, 0.056, 0.32, '#c98f4e');
      for (const s of [-1, 1]) { R(0.028, 0.13, -0.3 + s * 0.035, 0.03, 0.3, '#22262c', 'z'); R(0.036, 0.03, -0.3 + s * 0.035, 0.03, 0.235, '#3a4048', 'z'); }
      K(0.05, 0.02, 0.04, -0.3, 0.035, 0.31, '#22262c');
      break; }
    // ------------------------------------------------------------ Hafenkneipe „Zum Rostigen Anker“ (seit 06.12.2026)
    case 'kneipentresen': {       // der lange Tresen: vorn (bei +z) sitzen die Gäste. Dunkles Holz, Fußstange aus Messing, Zapfsäule, Gläser, Schild
      const mes = '#c9a24a';
      K(b, h - 0.06, t - 0.16, 0, (h - 0.06) / 2, -0.04, f); K(b + 0.1, 0.06, t + 0.12, 0, h - 0.03, 0, dunkel(f, 0.62)); K(b, 0.12, t - 0.1, 0, 0.06, -0.02, SCHWARZ);
      for (let x = -b / 2 + 0.4; x < b / 2 - 0.2; x += 0.8) K(0.62, h - 0.42, 0.012, x, h / 2 + 0.02, t / 2 - 0.115, dunkel(f, 1.25));       // Füllungen vorn
      R(0.022, b - 0.1, 0, 0.2, t / 2 + 0.06, mes, 'x'); for (let x = -b / 2 + 0.3; x < b / 2; x += 1.1) K(0.03, 0.03, 0.2, x, 0.2, t / 2 - 0.03, mes);       // Fußstange
      const zx = -b * 0.18; R(0.07, 0.34, zx, h + 0.17, -0.05, mes, 'y', 0.05, 12); K(0.5, 0.06, 0.1, zx, h + 0.34, -0.05, mes); R(0.09, 0.02, zx, h + 0.01, -0.05, STAHL_DUNKEL, 'y', 0.09, 12);       // Zapfsäule
      for (const sx of [-1, 0, 1]) { K(0.03, 0.03, 0.14, zx + sx * 0.17, h + 0.33, 0.06, mes); K(0.035, 0.16, 0.035, zx + sx * 0.17, h + 0.45, 0.1, SCHWARZ).rotation.x = 0.3; }
      K(0.5, 0.02, 0.24, zx, h + 0.012, 0.14, STAHL);                                                                                         // Tropfblech
      K(0.34, 0.16, 0.012, zx, h + 0.52, -0.06, WEISS); K(0.26, 0.03, 0.006, zx, h + 0.54, -0.052, '#c0392b');                                // Schild „Fassbrause“
      for (let i = 0; i < 7; i++) { const x = b * 0.08 + (i % 4) * 0.11, z = -0.12 + Math.floor(i / 4) * 0.12; G(0.07, 0.13, 0.07, x, h + 0.066, z, '#e8f6ff', 0.4); }       // saubere Gläser
      for (const [x, farbe] of [[-b * 0.38, '#e8b83a'], [b * 0.33, '#f2d9a0']]) { G(0.075, 0.14, 0.075, x, h + 0.07, 0.1, farbe, 0.75); K(0.07, 0.02, 0.07, x, h + 0.15, 0.1, WEISS); R(0.055, 0.006, x, h + 0.003, 0.1, '#e9e2cf', 'y', 0.055, 10); }       // zwei volle Gläser auf Deckeln
      K(0.3, 0.2, 0.26, b * 0.42, h + 0.1, -0.08, '#3a3028'); K(0.26, 0.06, 0.04, b * 0.42, h + 0.23, -0.16, '#2a2a2a');                       // alte Kasse
      K(0.3, 0.012, 0.16, -b * 0.42, h + 0.006, -0.1, '#b8c8d8');                                                                             // Wischlappen
      break; }
    case 'flaschenregal': {       // das Regal hinter dem Tresen: Unterschrank, Spiegel, drei Borde voller Flaschen, ganz oben ein Buddelschiff
      K(b, 0.9, t, 0, 0.45, 0, f); K(b + 0.04, 0.04, t + 0.04, 0, 0.92, 0, dunkel(f, 0.62));
      for (let x = -b / 2 + 0.35; x < b / 2 - 0.1; x += 0.7) { K(0.6, 0.7, 0.012, x, 0.47, t / 2 + 0.006, dunkel(f, 1.25)); S(0.02, x + 0.22, 0.5, t / 2 + 0.02, '#c9a24a'); }
      K(b, h - 0.94, 0.05, 0, 0.94 + (h - 0.94) / 2, -t / 2 + 0.025, f); K(b - 0.3, h - 1.2, 0.01, 0, 0.94 + (h - 0.94) / 2, -t / 2 + 0.055, '#9fb4c0', { emissive: '#30424c', emissiveIntensity: 0.35 });       // Spiegel
      for (const sx of [-1, 1]) K(0.06, h - 0.94, t * 0.7, sx * (b / 2 - 0.03), 0.94 + (h - 0.94) / 2, -t * 0.15, f);
      K(b, 0.06, t * 0.75, 0, h, -t * 0.12, dunkel(f, 0.62));
      const farben = ['#3d6a3a', '#7a4a1e', '#e8f0f2', '#c9a24a', '#2f5f86', '#8a2a24', '#d8d0b0'];
      for (let r = 0; r < 3; r++) { const y = 1.0 + r * 0.36; if (r) K(b - 0.12, 0.025, t * 0.6, 0, y - 0.013, -t * 0.12, dunkel(f, 0.8));
        for (let x = -b / 2 + 0.16; x < b / 2 - 0.1; x += 0.115 + w() * 0.05) { const fa = eins(farben), hh = 0.2 + w() * 0.08; R(0.036, hh, x, y + hh / 2, -t * 0.12, fa, 'y', 0.036, 8); R(0.014, 0.08, x, y + hh + 0.04, -t * 0.12, fa, 'y', 0.02, 6); K(0.05, 0.07, 0.004, x, y + hh * 0.5, -t * 0.12 + 0.037, '#f2ead6'); } }
      // das Buddelschiff: eine liegende Flasche auf zwei Klötzchen, darin ein kleiner Rumpf mit Segel
      const by = h + 0.14; for (const sx of [-1, 1]) K(0.04, 0.05, 0.1, sx * 0.12, h + 0.055, -t * 0.12, HOLZ_DUNKEL);
      const fl = G(0.34, 0.14, 0.14, 0, by, -t * 0.12, '#cfeede', 0.38); fl.geometry = new THREE.CylinderGeometry(0.075, 0.075, 0.34, 12); fl.rotation.z = Math.PI / 2;
      R(0.025, 0.1, 0.22, by, -t * 0.12, '#cfeede', 'x', 0.04, 8); R(0.026, 0.03, 0.28, by, -t * 0.12, '#a87a4a', 'x', 0.026, 8);
      K(0.16, 0.025, 0.04, -0.02, by - 0.035, -t * 0.12, '#6a3a22'); K(0.006, 0.09, 0.006, -0.02, by + 0.01, -t * 0.12, '#3a2a1a'); K(0.07, 0.06, 0.004, -0.02, by + 0.015, -t * 0.12, WEISS);
      break; }
    case 'kneipentisch': {       // Wirtshaustisch aus dunklem Holz. q.rund = der Stammtisch (rund, mit Messingschild und Wimpel), q.karten = ein verlassenes Kartenspiel
      if (q.rund) { R(b / 2, 0.05, 0, h - 0.025, 0, f, 'y', b / 2, 22); R(0.07, h - 0.08, 0, (h - 0.05) / 2, 0, dunkel(f, 0.7)); R(0.32, 0.05, 0, 0.025, 0, dunkel(f, 0.7), 'y', 0.36, 12); }
      else { K(b, 0.05, t, 0, h - 0.025, 0, f); K(b - 0.2, 0.08, t - 0.2, 0, h - 0.09, 0, dunkel(f, 0.8)); beine(b - 0.1, t - 0.1, h - 0.05, 0.07, dunkel(f, 0.7)); }
      const n = q.rund ? 5 : 3; for (let i = 0; i < n; i++) { const a = i * 6.28 / n + w(), r = (q.rund ? b : Math.min(b, t)) * 0.3; const d = K(0.09, 0.005, 0.09, Math.cos(a) * r * (q.rund ? 1 : b / t), h + 0.003, Math.sin(a) * r, i % 2 ? '#e9e2cf' : '#c0392b'); d.rotation.y = w() * 3; }       // Bierdeckel
      if (q.rund) { R(0.012, 0.3, 0, h + 0.15, 0, '#c9a24a'); R(0.06, 0.02, 0, h + 0.01, 0, '#c9a24a', 'y', 0.06, 10); K(0.24, 0.1, 0.01, 0, h + 0.33, 0, '#c9a24a'); K(0.2, 0.025, 0.012, 0, h + 0.34, 0, '#3a2a1a');       // Ständer mit dem Messingschild „Stammtisch“
        const wi = K(0.16, 0.12, 0.004, 0.2, h + 0.18, 0.12, '#2f5f86'); wi.rotation.y = 0.5; R(0.006, 0.26, 0.13, h + 0.13, 0.16, '#c9a24a'); R(0.04, 0.012, 0.13, h + 0.006, 0.16, '#c9a24a', 'y', 0.04, 8); }
      else if (q.karten) { for (let i = 0; i < 9; i++) { const c = K(0.06, 0.003, 0.09, (w() - 0.5) * 0.5, h + 0.003 + i * 0.0006, (w() - 0.5) * 0.3, i % 3 ? WEISS : '#2f5f86'); c.rotation.y = w() * 3; }
        K(0.07, 0.03, 0.1, b * 0.3, h + 0.015, -t * 0.25, '#2f5f86'); K(0.14, 0.012, 0.2, -b * 0.33, h + 0.006, t * 0.2, '#f2ead6').rotation.y = 0.3; R(0.007, 0.15, -b * 0.26, h + 0.016, t * 0.24, '#e8b83a', 'x'); }
      else { R(0.035, 0.2, 0, h + 0.1, 0, '#3d6a3a', 'y', 0.035, 8); R(0.014, 0.07, 0, h + 0.235, 0, '#3d6a3a', 'y', 0.02, 6); R(0.012, 0.09, 0, h + 0.31, 0, WEISS, 'y', 0.012, 6); S(0.014, 0, h + 0.37, 0, '#ffd27a', 1.5).material.emissive = new THREE.Color('#ff9a2a'); }       // Kerze in der Flasche
      break; }
    case 'dartscheibe': {       // Dartscheibe auf einem Holzbrett an der Wand (Mitte in 1,1 m Höhe), drei Pfeile stecken
      K(0.9, 0.9, 0.03, 0, 1.05, 0.015, HOLZ_DUNKEL);
      for (const [r, fa, d] of [[0.3, SCHWARZ, 0.04], [0.26, '#e9e2cf', 0.045], [0.2, '#8a2a24', 0.05], [0.14, '#e9e2cf', 0.055], [0.08, '#2e6a3a', 0.06], [0.03, '#c0392b', 0.065]]) R(r, 0.01, 0, 1.05, d, fa, 'z', r, 24);
      for (const [x, y, fa] of [[0.04, 0.06, '#e8b83a'], [-0.15, -0.08, '#2f5f86'], [0.36, 0.3, '#c0392b']]) { R(0.006, 0.12, x, 1.05 + y, 0.12, STAHL, 'z'); K(0.04, 0.04, 0.004, x, 1.05 + y, 0.18, fa); K(0.004, 0.04, 0.04, x, 1.05 + y, 0.18, fa); }
      for (let i = 0; i < 16; i++) { const a = w() * 6.28, r = 0.33 + w() * 0.1; R(0.006, 0.004, Math.cos(a) * r, 1.05 + Math.sin(a) * r, 0.032, SCHWARZ, 'z', 0.006, 5); }       // Löcher im Brett
      break; }
    case 'musikbox': {       // alte Musikbox: runder Bogen oben, leuchtende Seiten, vorn die Tasten und das Fenster mit den Platten
      const rot = '#8a2a24';
      K(b, h * 0.62, t, 0, h * 0.31, 0, rot); const bo = R(b / 2, t, 0, h * 0.62, 0, rot, 'z', b / 2, 20); bo.scale.z = (h * 0.38) / (b / 2);
      K(b + 0.04, 0.1, t + 0.04, 0, 0.05, 0, SCHWARZ);
      for (const sx of [-1, 1]) L(0.07, h * 0.56, 0.02, sx * (b / 2 - 0.08), h * 0.33, t / 2 + 0.01, '#ffd27a', '#ffb03a', 0.9);
      const fe = R(b / 2 - 0.14, 0.02, 0, h * 0.64, t / 2 + 0.005, '#20262e', 'z', b / 2 - 0.14, 20); fe.scale.z = 0.8;
      for (let i = 0; i < 5; i++) R(0.11, 0.012, -0.16 + i * 0.08, h * 0.66, t / 2 + 0.02 + i * 0.002, i % 2 ? '#1d2126' : '#2a2e33', 'z', 0.11, 14);       // Schallplatten
      L(b - 0.3, 0.12, 0.02, 0, h * 0.4, t / 2 + 0.012, '#f6f1e4', '#fff2c0', 0.5); for (let i = 0; i < 8; i++) K(0.04, 0.035, 0.02, -b / 2 + 0.2 + i * (b - 0.4) / 7, h * 0.3, t / 2 + 0.014, i === 6 ? '#b8b0a0' : WEISS);       // Titel und Tasten
      K(b - 0.3, h * 0.2, 0.012, 0, h * 0.13, t / 2 + 0.006, '#c9a24a'); for (let y = 0.06; y < h * 0.2; y += 0.035) K(b - 0.36, 0.008, 0.014, 0, h * 0.04 + y, t / 2 + 0.008, '#6a4a18');       // Lautsprecher-Gitter
      K(0.16, 0.12, 0.004, b / 2 - 0.05, h * 0.5, t / 2 + 0.03, '#fff2a8').rotation.z = 0.12;       // der Zettel
      break; }
    case 'klavier': {       // altes Klavier: hoher Kasten, Tasten, zwei Pedale, auf dem Deckel ein Schifferklavier
      K(b, h, t * 0.55, 0, h / 2, -t * 0.22, f); K(b + 0.04, 0.04, t * 0.62, 0, h + 0.02, -t * 0.2, dunkel(f, 0.7)); K(b, 0.1, t, 0, 0.68, 0, f); for (const sx of [-1, 1]) K(0.08, 0.68, t, sx * (b / 2 - 0.04), 0.34, 0, f);
      K(b - 0.2, 0.02, 0.16, 0, 0.74, t / 2 - 0.1, '#efe8d0'); for (let i = 0; i < 20; i++) { if (i % 7 === 2 || i % 7 === 6) continue; K(0.025, 0.02, 0.1, -b / 2 + 0.15 + i * (b - 0.3) / 20, 0.755, t / 2 - 0.13, SCHWARZ); }
      K(b - 0.3, 0.3, 0.012, 0, 1.0, t * 0.055 + 0.006, dunkel(f, 1.3)); K(0.4, 0.26, 0.01, 0, 0.98, t * 0.055 + 0.02, '#f2ead6').rotation.x = -0.15;       // Notenblatt
      for (const sx of [-1, 1]) K(0.05, 0.02, 0.12, sx * 0.08, 0.06, t * 0.15, '#c9a24a');
      K(0.2, 0.2, 0.16, -b * 0.25, h + 0.14, -t * 0.2, '#8a2a24'); K(0.16, 0.18, 0.15, -b * 0.25 + 0.17, h + 0.13, -t * 0.2, '#2a2a2a'); K(0.2, 0.2, 0.16, -b * 0.25 + 0.34, h + 0.14, -t * 0.2, '#8a2a24');       // Schifferklavier
      for (let i = 0; i < 5; i++) K(0.012, 0.025, 0.02, -b * 0.25 + 0.445, h + 0.08 + i * 0.03, -t * 0.2, WEISS);
      break; }
    case 'bierfaesser': {       // Fässer: unten eine Reihe liegend auf Kanthölzern, obendrauf eine zweite Reihe, eins steht daneben
      const r = Math.min(t / 2, 0.36), fa = '#8a6238', reif = '#4a4f55';
      const fass = (x, y, z, steht) => { const k = R(r * 0.86, r * 2.3, x, y, z, fa, steht ? 'y' : 'z', r * 0.86, 14); for (const s of [-0.75, -0.3, 0.3, 0.75]) R(r * (0.9 + (0.75 - Math.abs(s)) * 0.14), 0.04, steht ? x : x, steht ? y + s * r * 1.1 : y, steht ? z : z + s * r * 1.1, reif, steht ? 'y' : 'z', r * (0.9 + (0.75 - Math.abs(s)) * 0.14), 14); R(r, r * 1.2, x, y, z, fa, steht ? 'y' : 'z', r, 14); return k; };
      const n = Math.max(1, Math.floor((b - r * 2.2) / (r * 2.06)));
      for (const sz of [-1, 1]) K(n * r * 2.06, 0.08, 0.1, -b / 2 + n * r * 1.03, 0.04, sz * r * 0.7, HOLZ_DUNKEL);
      for (let i = 0; i < n; i++) { fass(-b / 2 + r * 1.03 + i * r * 2.06, r + 0.08, 0); R(0.03, 0.04, -b / 2 + r * 1.03 + i * r * 2.06, r + 0.08 - r * 0.5, r * 1.15 + 0.01, '#c9a24a', 'z'); }
      for (let i = 0; i < n - 1; i++) fass(-b / 2 + r * 2.06 + i * r * 2.06, r * 2.78 + 0.08, 0);
      fass(b / 2 - r, r * 1.15, 0, true); K(0.34, 0.2, 0.004, b / 2 - r, r * 1.3, r + 0.003, '#2a2a2a'); K(0.26, 0.03, 0.006, b / 2 - r, r * 1.36, r + 0.004, WEISS); K(0.2, 0.03, 0.006, b / 2 - r - 0.02, r * 1.26, r + 0.004, WEISS);       // die Kreide-Schrift
      break; }
    case 'fasstisch': {       // ein Fass als Stehtisch vor der Tür, obendrauf eine runde Platte und eine Sturmlaterne
      const r = 0.34; R(r * 0.86, 1.0, 0, 0.5, 0, '#8a6238', 'y', r * 0.86, 14); R(r, 0.5, 0, 0.5, 0, '#8a6238', 'y', r, 14); for (const y of [0.1, 0.3, 0.7, 0.9]) R(r * 0.93, 0.04, 0, y, 0, '#4a4f55', 'y', r * 0.93, 14);
      R(0.42, 0.04, 0, 1.03, 0, HOLZ_DUNKEL, 'y', 0.42, 18); R(0.06, 0.02, 0.1, 1.06, 0, SCHWARZ, 'y', 0.06, 8); L(0.07, 0.11, 0.07, 0.1, 1.125, 0, '#ffe9a8', '#ffb03a', 0.9); R(0.03, 0.03, 0.1, 1.195, 0, SCHWARZ, 'y', 0.05, 8);
      break; }
    case 'rettungsring': {       // Rettungsring an der Wand (Mitte in 1,05 m Höhe), rot-weiß, mit Leine
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.07, 10, 24), mat(WEISS)); ring.position.set(0, 1.05, 0.08); dazu(ring);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785, st = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.074, 10, 6, 0.5), mat('#c0392b')); st.position.set(0, 1.05, 0.08); st.rotation.z = a - 0.25; dazu(st); }
      K(0.3, 0.1, 0.006, 0, 0.6, 0.006, '#f2ead6');       // der Zettel darunter
      break; }
    case 'fotowand': {       // viele alte Fotos in verschiedenen Rahmen an der Wand
      let x = -b / 2 + 0.05, i = 0;
      while (x < b / 2 - 0.3) { const fb = 0.26 + w() * 0.2; for (const y of [1.2, 0.72]) { const fh = 0.24 + w() * 0.12, dy = (w() - 0.5) * 0.08; K(fb, fh, 0.025, x + fb / 2, y + dy, 0.013, i % 3 ? HOLZ_DUNKEL : '#2a2a2a'); K(fb - 0.06, fh - 0.06, 0.006, x + fb / 2, y + dy, 0.028, eins(['#c8c2b4', '#b0aa9c', '#d6cdb8', '#a8a498']));
          K((fb - 0.06) * 0.7, (fh - 0.06) * 0.35, 0.004, x + fb / 2, y + dy - (fh - 0.06) * 0.22, 0.032, eins(['#6d6a62', '#7a766c', '#58544c'])); i++; }
        x += fb + 0.06; }
      break; }
    case 'kochtopf': R(0.2, 0.26, 0, 0.13, 0, STAHL, 'y', 0.2, 16); R(0.185, 0.01, 0, 0.255, 0, '#7a5a3a', 'y', 0.185, 16); for (const sx of [-1, 1]) K(0.08, 0.02, 0.05, sx * 0.23, 0.2, 0, SCHWARZ); K(0.03, 0.02, 0.5, 0.08, 0.27, 0.12, HOLZ).rotation.y = 0.4; break;       // großer Topf mit Kochlöffel (steht auf dem Herd)
    // ---------------------------------------------------------------- Pfandhaus Bruns
    case 'pfandschalter': {       // der Schalter: unten dunkles Holz, oben ein Gitter aus Messing mit Durchreiche. Vorn (bei +z) stehen die Kunden
      const mes = '#c9a24a', gh = 0.8, gy = h + 0.05, dx = q.durch || 0;
      K(b, h, t - 0.1, 0, h / 2, 0, f); K(b + 0.08, 0.05, t + 0.06, 0, h + 0.025, 0, dunkel(f, 0.62)); K(b, 0.1, t - 0.06, 0, 0.05, 0.01, SCHWARZ);
      for (let x = -b / 2 + 0.5; x < b / 2 - 0.2; x += 0.9) K(0.72, h - 0.4, 0.012, x, h / 2 + 0.02, t / 2 - 0.045, dunkel(f, 1.25));       // Füllungen vorn
      K(b, 0.05, 0.05, 0, gy + gh, 0.1, mes); for (const sx of [-1, 1]) K(0.05, gh, 0.05, sx * (b / 2 - 0.025), gy + gh / 2, 0.1, mes);       // Rahmen vom Gitter
      for (let x = -b / 2 + 0.16; x < b / 2 - 0.1; x += 0.15) { const offen = Math.abs(x - dx) < 0.36, hh = offen ? gh - 0.32 : gh; R(0.009, hh, x, gy + gh - hh / 2, 0.1, mes, 'y', 0.009, 6); }
      K(0.78, 0.03, 0.05, dx, gy + 0.32, 0.1, mes); K(b, 0.02, 0.03, 0, gy + gh * 0.62, 0.1, mes);                                               // Oberkante der Durchreiche, Querstange
      K(0.62, 0.012, 0.44, dx, h + 0.056, 0.02, '#2e5a3a');                                                                                     // grüner Filz
      K(1.2, 0.22, 0.03, dx, gy + gh + 0.14, 0.1, dunkel(f, 0.62)); K(1.0, 0.035, 0.006, dx, gy + gh + 0.18, 0.118, mes); K(0.7, 0.025, 0.006, dx, gy + gh + 0.11, 0.118, '#f2ead6');       // Schild
      waage(dx - 1.25, h + 0.05, -0.1);
      K(0.34, 0.22, 0.3, dx + 1.3, h + 0.16, -0.08, '#3a3028'); K(0.3, 0.08, 0.05, dx + 1.3, h + 0.31, -0.18, '#2a2a2a'); for (let i = 0; i < 6; i++) R(0.016, 0.02, dx + 1.2 + (i % 3) * 0.1, h + 0.28, -0.02 + Math.floor(i / 3) * 0.07, '#e9e2cf', 'y', 0.016, 8);       // alte Kasse
      R(0.05, 0.03, dx + 0.55, h + 0.065, 0.16, mes, 'y', 0.02, 12); R(0.008, 0.02, dx + 0.55, h + 0.09, 0.16, SCHWARZ);                         // Klingel
      for (let i = 0; i < 4; i++) K(0.16, 0.004, 0.09, dx - 0.5 + (w() - 0.5) * 0.06, h + 0.054 + i * 0.004, -0.14, '#f2d27a').rotation.y = (w() - 0.5) * 0.5;       // Pfandscheine
      break; }
    case 'goldwaage': waage(0, 0, 0); R(0.045, 0.008, 0.3, 0.005, 0.08, STAHL, 'y', 0.045, 14); R(0.04, 0.004, 0.3, 0.011, 0.08, '#cfe6f2', 'y', 0.04, 14); K(0.02, 0.012, 0.12, 0.3, 0.006, 0.19, HOLZ_DUNKEL); K(0.1, 0.03, 0.06, -0.3, 0.015, 0.1, '#2a2a2a'); break;       // Waage, Lupe und Prüfstein
    case 'schmuckvitrine': {       // flache Vitrine: Holzsockel, blauer Samt unter Glas, darauf Ringe, Ketten und Uhren (q.inhalt 'uhren' = nur Uhren)
      const hu = h - 0.26, mes = '#c9a24a', gold = '#e0b050', silber = '#cfd5da';
      K(b, hu, t, 0, hu / 2, 0, f); K(b + 0.04, 0.06, t + 0.04, 0, 0.03, 0, dunkel(f, 0.6)); K(b - 0.06, 0.02, t - 0.06, 0, hu + 0.01, 0, '#1d2a4a');
      G(b - 0.04, 0.24, t - 0.04, 0, hu + 0.14, 0, '#d8f0ff', 0.2); for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(0.025, 0.26, 0.025, sx * (b / 2 - 0.02), hu + 0.13, sz * (t / 2 - 0.02), mes);
      K(b, 0.02, 0.025, 0, hu + 0.26, t / 2 - 0.02, mes); K(b, 0.02, 0.025, 0, hu + 0.26, -t / 2 + 0.02, mes);
      const y = hu + 0.022;
      for (let x = -b / 2 + 0.14; x < b / 2 - 0.1; x += 0.2) for (const z of [-t * 0.22, t * 0.2]) {
        const art = q.inhalt === 'uhren' ? 3 : Math.floor(w() * 4), zz = z + (w() - 0.5) * 0.05;
        if (art === 0) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12), mat(eins([gold, gold, silber]))); r.position.set(x, y + 0.024, zz); r.rotation.y = w() * 3; dazu(r); S(0.009, x, y + 0.05, zz, eins(['#c0392b', '#2f6fb8', '#e8f6ff', '#3a9a6a'])); K(0.05, 0.012, 0.05, x, y + 0.006, zz, '#f2ead6'); }       // Ring auf einem Kissen
        else if (art === 1) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.004, 5, 18), mat(eins([gold, silber]))); k.position.set(x, y + 0.005, zz); k.rotation.x = Math.PI / 2; k.scale.y = 1.3; dazu(k); S(0.012, x, y + 0.012, zz + 0.07, eins(['#c0392b', '#2f6fb8', '#8a5ac8', gold])); }       // Kette mit Anhänger
        else if (art === 2) { S(0.022, x, y + 0.012, zz, eins([gold, silber, '#8a5ac8', '#3a9a6a']), 0.5); K(0.012, 0.008, 0.06, x, y + 0.006, zz, gold); }       // Brosche
        else { K(0.035, 0.008, 0.16, x, y + 0.004, zz, eins(['#3a2a1e', SCHWARZ, silber, '#7a4a2a'])); R(0.028, 0.012, x, y + 0.012, zz, eins([gold, silber, silber]), 'y', 0.028, 12); R(0.022, 0.004, x, y + 0.02, zz, eins([WEISS, '#1d2a4a', WEISS]), 'y', 0.022, 12); }       // Armbanduhr
        K(0.03, 0.002, 0.018, x + 0.06, y + 0.002, zz + 0.05, '#f2ead6');       // der winzige Zettel mit der Nummer
      }
      break; }
    case 'uhrenwand': {       // eine Wand voller Uhren (hängen zwischen 0,5 und 1,45 m): runde, eckige, eine Kuckucksuhr mit Pendel
      const zeiger = (x, y, z, r, farbe = SCHWARZ) => { for (const [lang, a] of [[r * 0.55, w() * 6.28], [r * 0.8, w() * 6.28]]) { const k = K(0.012, lang, 0.004, x + Math.sin(a) * lang / 2, y + Math.cos(a) * lang / 2, z, farbe); k.rotation.z = -a; } R(0.012, 0.008, x, y, z, farbe, 'z', 0.012, 8); };
      const rahmen = ['#3a2418', '#c9a24a', SCHWARZ, '#8a2a24', '#2f5f86', HOLZ, '#e9e2cf'];
      const ku = -b / 2 + 0.36;       // die Kuckucksuhr hängt ganz links
      K(0.34, 0.36, 0.14, ku, 1.08, 0.07, '#5a3b22'); for (const s of [-1, 1]) { const d = K(0.3, 0.04, 0.2, ku + s * 0.1, 1.33, 0.1, '#3e2a1a'); d.rotation.z = -s * 0.7; }
      R(0.1, 0.01, ku, 1.08, 0.145, '#f2ead6', 'z', 0.1, 16); zeiger(ku, 1.08, 0.152, 0.1); K(0.07, 0.07, 0.01, ku, 1.24, 0.145, SCHWARZ);       // das Türchen, hinter dem der Kuckuck fehlt
      K(0.008, 0.3, 0.008, ku, 0.76, 0.07, '#c9a24a'); R(0.035, 0.01, ku, 0.6, 0.07, '#c9a24a', 'z', 0.035, 10);
      for (const s of [-1, 1]) { K(0.004, 0.22 + s * 0.05, 0.004, ku + s * 0.09, 0.79 - s * 0.025, 0.07, STAHL_DUNKEL); R(0.02, 0.08, ku + s * 0.09, 0.64 - s * 0.05, 0.07, '#5a3b22', 'y', 0.012, 8); }       // die Gewichte (Tannenzapfen)
      let x = -b / 2 + 0.8, i = 0;
      while (x < b / 2 - 0.2) { const r = 0.13 + w() * 0.07;
        for (const y0 of [1.24, 0.74]) { const rr = y0 < 1 ? r * 0.85 : r, y = y0 + (w() - 0.5) * 0.08, fa = rahmen[i % rahmen.length], eckig = i % 4 === 3;
          if (eckig) { K(rr * 2, rr * 2, 0.05, x + r, y, 0.025, fa); K(rr * 1.7, rr * 1.7, 0.01, x + r, y, 0.052, '#f2ead6'); }
          else { R(rr, 0.05, x + r, y, 0.025, fa, 'z', rr, 20); R(rr * 0.86, 0.01, x + r, y, 0.052, i % 5 === 2 ? '#1d2a4a' : '#f2ead6', 'z', rr * 0.86, 20); }
          zeiger(x + r, y, 0.06, rr * 0.85, i % 5 === 2 ? '#e0b050' : SCHWARZ); i++; }
        x += r * 2 + 0.1; }
      break; }
    case 'instrumentenwand': {       // Instrumente an der Wand: zwei Gitarren, eine Geige, eine Trompete, darunter ein Schifferklavier auf einem Bord
      const gitarre = (x, y, gr, holz, schraeg) => { const p = new THREE.Group(); p.position.set(x, y, 0.07); p.rotation.z = schraeg; g.add(p);
        const teil = (m, px, py, pz) => { m.position.set(px, py, pz); m.castShadow = true; p.add(m); return m; };
        const rund = (r, py, fa) => { const m = teil(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.09 * gr, 18), mat(fa)), 0, py, 0); m.rotation.x = Math.PI / 2; return m; };
        rund(0.19 * gr, 0, holz); rund(0.145 * gr, 0.24 * gr, holz); rund(0.05 * gr, 0.08 * gr, SCHWARZ).position.z = 0.012 * gr;
        teil(new THREE.Mesh(new THREE.BoxGeometry(0.05 * gr, 0.5 * gr, 0.03 * gr), mat('#3a2418')), 0, 0.6 * gr, 0.02 * gr); teil(new THREE.Mesh(new THREE.BoxGeometry(0.075 * gr, 0.14 * gr, 0.03 * gr), mat(dunkel(holz, 0.6))), 0, 0.92 * gr, 0.02 * gr);
        teil(new THREE.Mesh(new THREE.BoxGeometry(0.1 * gr, 0.02 * gr, 0.02 * gr), mat('#3a2418')), 0, -0.07 * gr, 0.05 * gr);
        teil(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.004), mat('#f2d27a')), 0.1 * gr, 0.42 * gr, 0.04); };
      gitarre(-b / 2 + 0.4, 0.5, 1, '#c98a3a', 0.06); gitarre(-b / 2 + 1.0, 0.52, 0.95, '#8a2a24', -0.05); gitarre(-b / 2 + 1.5, 0.82, 0.55, '#7a4a1e', 0.1);       // die kleine ist die Geige
      const tx = b / 2 - 0.55, ty = 1.2, mes = '#d8b24a';       // die Trompete
      R(0.014, 0.5, tx, ty, 0.06, mes, 'x'); R(0.014, 0.34, tx - 0.02, ty - 0.08, 0.06, mes, 'x'); R(0.02, 0.2, tx + 0.34, ty, 0.06, mes, 'x', 0.09, 14); R(0.012, 0.05, tx - 0.27, ty, 0.06, STAHL, 'x', 0.02, 8);
      for (const dxv of [-0.08, -0.02, 0.04]) R(0.014, 0.13, tx + dxv, ty - 0.01, 0.06, mes, 'y', 0.014, 8); K(0.07, 0.05, 0.004, tx - 0.1, ty - 0.17, 0.05, '#f2d27a');
      K(0.8, 0.03, 0.24, b / 2 - 0.55, 0.62, 0.12, HOLZ_DUNKEL); for (const sx of [-1, 1]) K(0.03, 0.14, 0.2, b / 2 - 0.55 + sx * 0.3, 0.54, 0.1, HOLZ_DUNKEL);       // das Bord
      const ax = b / 2 - 0.55; K(0.16, 0.3, 0.18, ax - 0.2, 0.79, 0.12, '#8a2a24'); K(0.16, 0.3, 0.18, ax + 0.2, 0.79, 0.12, '#8a2a24'); for (let i = 0; i < 6; i++) K(0.03, 0.28, 0.17, ax - 0.1 + i * 0.04, 0.79, 0.12, i % 2 ? '#1d2126' : '#3a3a3a');
      for (let i = 0; i < 7; i++) K(0.008, 0.03, 0.02, ax - 0.285, 0.68 + i * 0.035, 0.12, i % 2 ? WEISS : SCHWARZ);
      break; }
    case 'pfandregal': {       // offenes Regal voller Pfänder: Fernseher, Radio, Fotoapparat, Toaster, Lampe, Bohrmaschine, Helm … An allem hängt ein gelber Zettel
      K(b, h, 0.03, 0, h / 2, -t / 2 + 0.015, dunkel(f, 0.85)); for (const sx of [-1, 1]) K(0.04, h, t, sx * (b / 2 - 0.02), h / 2, 0, f); K(b, 0.06, t, 0, 0.03, 0, f); K(b, 0.04, t, 0, h - 0.02, 0, f);
      const n = 4, zettel = (x, y) => K(0.06, 0.045, 0.004, x, y, t / 2 - 0.02, '#f2d27a'); let nr = Math.floor(w() * 9);
      for (let i = 1; i < n; i++) K(b - 0.06, 0.03, t - 0.04, 0, i * h / n, 0.01, f);
      for (let i = 0; i < n; i++) { const y = i * h / n + (i ? 0.015 : 0.06);
        for (let x = -b / 2 + 0.12; x < b / 2 - 0.3;) { const art = nr++ % 9;
          if (art === 0) { K(0.5, 0.34, 0.2, x + 0.25, y + 0.17, 0, '#2a2a2a'); K(0.42, 0.26, 0.01, x + 0.25, y + 0.18, 0.1, '#4a5a66'); zettel(x + 0.44, y + 0.04); x += 0.58; }                                            // Fernseher
          else if (art === 1) { K(0.34, 0.2, 0.16, x + 0.17, y + 0.1, 0, '#7a4a2a'); K(0.16, 0.12, 0.01, x + 0.1, y + 0.1, 0.081, '#d8c9a0'); for (const dy of [0.06, 0.14]) R(0.02, 0.02, x + 0.27, y + dy, 0.085, '#e9e2cf', 'z', 0.02, 8); zettel(x + 0.3, y + 0.22); x += 0.42; }       // Radio
          else if (art === 2) { K(0.16, 0.1, 0.07, x + 0.08, y + 0.05, 0.04, SCHWARZ); R(0.035, 0.07, x + 0.08, y + 0.05, 0.1, '#3a3a3a', 'z', 0.035, 12); K(0.04, 0.02, 0.04, x + 0.13, y + 0.11, 0.04, STAHL); zettel(x + 0.17, y + 0.03); x += 0.26; }       // Fotoapparat
          else if (art === 3) { K(0.26, 0.18, 0.14, x + 0.13, y + 0.09, 0.02, STAHL); for (const dz of [-0.02, 0.05]) K(0.2, 0.01, 0.025, x + 0.13, y + 0.181, dz, SCHWARZ); K(0.02, 0.05, 0.03, x + 0.27, y + 0.1, 0.02, SCHWARZ); zettel(x + 0.13, y + 0.06); x += 0.36; }       // Toaster
          else if (art === 4) { R(0.07, 0.02, x + 0.1, y + 0.01, 0, '#c9a24a', 'y', 0.07, 12); R(0.012, 0.22, x + 0.1, y + 0.12, 0, '#c9a24a'); R(0.11, 0.14, x + 0.1, y + 0.29, 0, '#e9d9a8', 'y', 0.06, 12); zettel(x + 0.19, y + 0.03); x += 0.3; }       // Tischlampe
          else if (art === 5) { K(0.22, 0.07, 0.07, x + 0.13, y + 0.16, 0.02, '#2f8a5a'); K(0.06, 0.14, 0.06, x + 0.07, y + 0.08, 0.02, '#2a2a2a'); R(0.008, 0.1, x + 0.29, y + 0.16, 0.02, STAHL, 'x'); zettel(x + 0.2, y + 0.03); x += 0.4; }       // Bohrmaschine
          else if (art === 6) { S(0.11, x + 0.12, y + 0.1, 0, eins(['#c0392b', '#f2c94c', '#f4f2ea', '#2f6fb8']), 0.9); K(0.2, 0.02, 0.1, x + 0.12, y + 0.07, 0.09, SCHWARZ); zettel(x + 0.24, y + 0.03); x += 0.32; }       // Helm
          else if (art === 7) { for (const s of [-1, 1]) { R(0.03, 0.14, x + 0.1 + s * 0.04, y + 0.045, 0.02, SCHWARZ, 'z', 0.04, 10); } K(0.06, 0.03, 0.05, x + 0.1, y + 0.05, 0, SCHWARZ); zettel(x + 0.2, y + 0.03); x += 0.3; }       // Fernglas
          else { R(0.07, 0.24, x + 0.09, y + 0.12, 0, eins(['#2f5f86', '#e9e2cf', '#8a2a24']), 'y', 0.04, 12); R(0.03, 0.06, x + 0.09, y + 0.27, 0, '#e9e2cf', 'y', 0.045, 10); zettel(x + 0.17, y + 0.03); x += 0.28; }       // Vase
        } }
      break; }
    case 'kofferstapel': {       // vier alte Koffer aufeinander, der oberste voller Aufkleber
      let y = 0; const fa = ['#6a4a30', '#2f4a3a', '#7a2a22', '#b08a5a'];
      for (let i = 0; i < 4; i++) { const kb = 0.82 - i * 0.07, kh = 0.24 - i * 0.02, kt = 0.52 - i * 0.04, dr = (w() - 0.5) * 0.3, p = new THREE.Group(); p.position.y = y; p.rotation.y = dr; g.add(p);
        const teil = (bb, hh, tt, x, yy, z, farbe) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bb, hh, tt), mat(farbe)); m.position.set(x, yy, z); m.castShadow = true; p.add(m); };
        teil(kb, kh, kt, 0, kh / 2, 0, fa[i]); for (const sx of [-1, 1]) teil(0.05, kh + 0.01, kt + 0.01, sx * kb * 0.28, kh / 2, 0, dunkel(fa[i], 0.6)); teil(0.16, 0.03, 0.03, 0, kh / 2, kt / 2 + 0.02, '#3a2418');
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) teil(0.05, kh + 0.012, 0.05, sx * (kb / 2 - 0.02), kh / 2, sz * (kt / 2 - 0.02), '#c9a24a');
        if (i === 3) for (const [x, z, f2] of [[-0.18, -0.08, '#d8473a'], [0.02, 0.06, '#2f6fb8'], [0.2, -0.1, '#f2c94c'], [-0.05, -0.14, '#3a9a6a'], [0.16, 0.1, '#f4f2ea']]) teil(0.12, 0.004, 0.08, x, kh + 0.002, z, f2);
        y += kh; }
      break; }
    case 'nummernfaecher': {       // Fächerschrank bis unter die Decke: in jedem Fach ein Umschlag oder eine Schachtel, vorn eine Nummer
      const sp = Math.max(4, Math.round(b / 0.42)), zl = Math.max(3, Math.round(h / 0.36)), fb = b / sp, fh = (h - 0.1) / zl;
      K(b, h, 0.03, 0, h / 2, -t / 2 + 0.015, dunkel(f, 0.8)); K(b, 0.1, t, 0, 0.05, 0, dunkel(f, 0.7)); K(b, 0.04, t, 0, h - 0.02, 0, f);
      for (let i = 0; i <= sp; i++) K(0.03, h - 0.1, t, -b / 2 + i * fb, 0.1 + (h - 0.1) / 2, 0, f); for (let j = 1; j < zl; j++) K(b, 0.025, t, 0, 0.1 + j * fh, 0, f);
      for (let i = 0; i < sp; i++) for (let j = 0; j < zl; j++) { const x = -b / 2 + (i + 0.5) * fb, y = 0.1 + j * fh + 0.013, art = Math.floor(w() * 5);
        K(fb * 0.5, 0.035, 0.006, x, y + fh - 0.05, t / 2 + 0.003, '#f2ead6');       // das Nummernschild
        if (art === 0) continue;       // leeres Fach
        if (art === 1) K(fb * 0.7, fh * 0.5, t * 0.6, x, y + fh * 0.25, 0, '#b08a5a');
        else if (art === 2) { for (let k2 = 0; k2 < 3; k2++) K(fb * 0.66, 0.02, t * 0.7, x + (w() - 0.5) * 0.03, y + 0.01 + k2 * 0.022, 0, eins(['#d8c9a0', '#e9e2cf', '#c8b68a'])); }
        else if (art === 3) { K(fb * 0.5, fh * 0.36, t * 0.5, x - 0.03, y + fh * 0.18, 0, '#3a4a5a'); K(fb * 0.3, 0.012, t * 0.3, x - 0.03, y + fh * 0.37, 0, '#c9a24a'); }
        else R(fb * 0.2, fh * 0.55, x, y + fh * 0.275, 0, eins(['#7a4a2a', '#2f5f86', '#8a8a84']), 'y', fb * 0.2, 10); }
      break; }
    case 'uhrensockel': {       // schmaler Sockel mit Glashaube: darunter liegt auf einem Kissen eine silberne Taschenuhr mit Kette
      K(b, h, t, 0, h / 2, 0, f); K(b + 0.05, 0.05, t + 0.05, 0, 0.025, 0, dunkel(f, 0.6)); K(b + 0.04, 0.03, t + 0.04, 0, h + 0.015, 0, dunkel(f, 0.6));
      K(b * 0.62, 0.04, t * 0.62, 0, h + 0.05, 0, '#5a1f2a'); const u = R(0.05, 0.014, 0, h + 0.085, 0, '#cfd5da', 'y', 0.05, 18); u.rotation.x = 0.25; R(0.014, 0.02, 0, h + 0.1, -0.055, '#cfd5da', 'y', 0.014, 8);
      const ke = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.004, 5, 16, 4), mat('#cfd5da')); ke.position.set(0.07, h + 0.073, 0.02); ke.rotation.x = Math.PI / 2; dazu(ke);
      G(b * 0.86, 0.3, t * 0.86, 0, h + 0.18, 0, '#d8f0ff', 0.22); K(0.2, 0.002, 0.07, 0, h + 0.032, t / 2 - 0.04, '#f2ead6');
      break; }
    case 'pfandbuch': {       // das aufgeschlagene Pfandbuch (liegt auf dem Schreibtisch), daneben ein Federhalter
      K(0.62, 0.03, 0.42, 0, 0.015, 0, '#3a2418'); for (const sx of [-1, 1]) { K(0.28, 0.035, 0.38, sx * 0.145, 0.045, 0, '#efe6cc'); for (let i = 0; i < 9; i++) K(0.22, 0.002, 0.008, sx * 0.145, 0.064, -0.15 + i * 0.036, '#6d665a'); K(0.002, 0.002, 0.34, sx * 0.145 + 0.05, 0.064, 0, '#c0392b'); }
      K(0.012, 0.012, 0.2, 0.42, 0.006, 0.02, SCHWARZ).rotation.y = 0.5; K(0.025, 0.004, 0.3, 0.02, 0.066, 0.02, '#8a2a24');
      break; }
    case 'hecht': {       // ein ausgestopfter Hecht auf einem Brett an der Wand (in 1,1 m Höhe), darunter der Pfandzettel
      K(1.1, 0.34, 0.03, 0, 1.1, 0.015, HOLZ_DUNKEL); S(0.1, 0, 1.1, 0.1, '#5a7a4a', 0.75, 4.2, 0.55); S(0.07, 0.36, 1.1, 0.1, '#6a8a56', 0.6, 2.2, 0.5); S(0.09, 0, 1.065, 0.1, '#d8d6b8', 0.5, 3.6, 0.5);
      const fl = (x, y, bb, hh, dr) => { const k = K(bb, hh, 0.012, x, y, 0.1, '#4a6a3e'); k.rotation.z = dr; }; fl(-0.47, 1.1, 0.14, 0.2, 0); fl(-0.2, 1.19, 0.14, 0.06, 0.2); fl(-0.18, 1.02, 0.12, 0.05, -0.2); fl(0.12, 1.02, 0.08, 0.05, -0.3);
      S(0.014, 0.42, 1.12, 0.135, SCHWARZ); K(0.24, 0.08, 0.006, 0, 0.84, 0.006, '#f2d27a');
      break; }
    case 'pfandzeichen': {       // die drei goldenen Kugeln der Pfandleiher an einem Ausleger über der Tür (hängen in 2,7 m Höhe vor der Wand)
      const gold = '#e0b050', y = 2.75; K(0.05, 0.05, 0.9, 0, y + 0.42, 0.45, SCHWARZ); const st = K(0.03, 0.03, 0.7, 0, y + 0.2, 0.3, SCHWARZ); st.rotation.x = -0.6;
      K(0.6, 0.03, 0.03, 0, y + 0.3, 0.8, SCHWARZ); for (const sx of [-1, 1]) { K(0.012, 0.16, 0.012, sx * 0.24, y + 0.21, 0.8, SCHWARZ); S(0.13, sx * 0.24, y, 0.8, gold); } K(0.012, 0.4, 0.012, 0, y + 0.09, 0.8, SCHWARZ); S(0.13, 0, y - 0.24, 0.8, gold);
      break; }
    // ------------------------------------------------------------ Supermarkt Deichkauf (seit 06.12.2026)
    case 'marktregal': {       // Regal im Supermarkt, 5 Böden voller Ware. q.doppelt = steht frei im Gang, Ware auf beiden Seiten. q.sorte = was drin steht
      const FARBEN = { nudeln: ['#f2c94c', '#e8a03a', '#c0392b', '#f4f2ea', '#3d6a8a'], suess: ['#7a4a2a', '#c0392b', '#8a4ac0', '#f2c94c', '#5aa9e6', '#ef8fa8'], dosen: ['#c0392b', '#5fae4a', '#b9c0c6', '#f2a03a', '#3d6a8a'],
        drogerie: ['#f4f2ea', '#7fc8f0', '#ef8fa8', '#7fc8a9', '#c77dd8'], getraenke: ['#5fae4a', '#f2a03a', '#c0392b', '#3d6a8a', '#f4f2ea', '#7a4a2a'], muesli: ['#f2c94c', '#e8623a', '#5aa9e6', '#7fc8a9', '#a8682a'] };
      const farben = FARBEN[q.sorte] || FARBEN.dosen, seiten = q.doppelt ? [-1, 1] : [1], tief = q.doppelt ? t / 2 : t;
      K(b, 0.12, t, 0, 0.06, 0, '#3a3f45'); K(b, h - 0.12, 0.04, 0, h / 2 + 0.06, q.doppelt ? 0 : -t / 2 + 0.02, '#e9ecee');
      for (const sx of [-1, 1]) K(0.04, h, t, sx * (b / 2 - 0.02), h / 2, 0, '#d2d6da');
      for (const s of seiten) for (let i = 0; i < 5; i++) {
        const y = 0.14 + i * (h - 0.2) / 5, zm = q.doppelt ? s * tief / 2 : 0;
        K(b - 0.06, 0.025, tief - 0.04, 0, y, zm, '#f4f6f8'); K(b - 0.06, 0.035, 0.012, 0, y + 0.01, zm + s * (tief / 2 - 0.02), i % 2 ? '#c0392b' : '#f2c94c');       // Boden und Preisleiste
        for (let x = -b / 2 + 0.06; x < b / 2 - 0.2; ) { const lang = 0.32 + w() * 0.3, hoch = 0.14 + w() * 0.14; if (x + lang > b / 2 - 0.05) break; if (w() > 0.06) K(lang - 0.03, hoch, tief - 0.14, x + lang / 2, y + 0.012 + hoch / 2, zm, eins(farben)); x += lang; }
      }
      break; }
    case 'kuehlwand': {       // offene Kühlwand an der Mauer: Milch, Joghurt, Käse, Wurst. Oben ein blaues Band mit Licht
      K(b, h, 0.08, 0, h / 2, -t / 2 + 0.04, '#f4f6f8'); K(b, 0.3, t, 0, 0.15, 0, '#2a2f36'); K(b, 0.22, t, 0, h - 0.11, 0, '#2f6f9a'); L(b - 0.1, 0.03, 0.05, 0, h - 0.24, t / 2 - 0.08, '#ffffff', '#dff2ff', 0.9);
      for (let x = -b / 2; x <= b / 2 + 0.01; x += b / Math.max(1, Math.round(b / 2.5))) K(0.05, h, t, Math.max(-b / 2 + 0.025, Math.min(b / 2 - 0.025, x)), h / 2, 0, '#e2e6ea');
      for (let i = 0; i < 4; i++) { const y = 0.34 + i * (h - 0.62) / 4, tt = t - 0.12 - i * 0.06; K(b - 0.08, 0.02, tt, 0, y, -t / 2 + 0.08 + tt / 2, '#f8fbff');
        for (let x = -b / 2 + 0.08; x < b / 2 - 0.3; ) { const lang = 0.3 + w() * 0.3; const fa = eins(i === 3 ? ['#f4f2ea', '#f4f2ea', '#5aa9e6', '#7fc8a9'] : i === 2 ? ['#f4f2ea', '#ef8fa8', '#f2c94c', '#7fc8a9'] : ['#f2c94c', '#e8a03a', '#c0392b', '#f4f2ea', '#d8a0a0']);
          K(lang - 0.04, i === 3 ? 0.24 : 0.13, tt - 0.12, x + lang / 2, y + 0.01 + (i === 3 ? 0.12 : 0.065), -t / 2 + 0.1 + tt / 2, fa); x += lang; } }
      break; }
    case 'tiefkuehltruhe': {       // Tiefkühltruhe mitten im Gang: weiße Wanne, Glasdeckel, darin Pizza, Eis und Erbsen
      K(b, h - 0.1, t, 0, (h - 0.1) / 2, 0, '#f4f6f8'); K(b + 0.03, 0.14, t + 0.03, 0, 0.07, 0, '#2f6f9a'); K(b + 0.02, 0.05, t + 0.02, 0, h - 0.075, 0, STAHL); G(b - 0.08, 0.03, t - 0.08, 0, h - 0.03, 0, '#d8f0ff', 0.3); K(0.03, 0.04, t, 0, h - 0.03, 0, STAHL);
      for (let x = -b / 2 + 0.16; x < b / 2 - 0.1; x += 0.3) for (let z = -t / 2 + 0.16; z < t / 2 - 0.1; z += 0.28) K(0.25, 0.06, 0.23, x, h - 0.2 + w() * 0.04, z, eins(['#c0392b', '#f2c94c', '#5fae4a', '#7fc8f0', '#f4f2ea', '#8a4ac0', '#e8623a']));
      break; }
    case 'obststand': {       // Obst und Gemüse: schräge Kisten aus Holz in zwei Stufen, voll mit Äpfeln, Orangen, Bananen, Salat. q.insel = von beiden Seiten
      const SORTEN = [['#c0392b', 0.05], ['#7fb83a', 0.05], ['#f2a03a', 0.052], ['#f2d23a', 0.045], ['#5fae4a', 0.085], ['#e8623a', 0.04], ['#8a3a8a', 0.045], ['#d9c9a0', 0.05]];
      const seiten = q.insel ? [-1, 1] : [1], tief = q.insel ? t / 2 : t;
      K(b, 0.5, t, 0, 0.25, 0, '#4a7a3a'); if (!q.insel) K(b, h, 0.05, 0, h / 2, -t / 2 + 0.025, '#4a7a3a'); else K(b, h - 0.2, 0.05, 0, (h - 0.2) / 2, 0, '#4a7a3a');
      let nr = Math.floor(w() * 8);
      for (const s of seiten) for (let stufe = 0; stufe < 2; stufe++) {
        const zz = q.insel ? s * (tief * (stufe ? 0.28 : 0.72)) : (stufe ? -t / 2 + tief * 0.28 : -t / 2 + tief * 0.74), yy = 0.52 + stufe * 0.3, kt = tief * 0.44;
        for (let x = -b / 2 + 0.04; x < b / 2 - 0.5; x += 0.62) {
          const kiste = new THREE.Group(); kiste.position.set(x + 0.29, yy, zz); kiste.rotation.x = s * 0.3; g.add(kiste);
          const k = (kb, kh, kt2, px, py, pz, fa) => { const m = new THREE.Mesh(new THREE.BoxGeometry(kb, kh, kt2), mat(fa)); m.position.set(px, py, pz); m.castShadow = true; kiste.add(m); };
          k(0.58, 0.03, kt, 0, 0, 0, '#c9a56a'); for (const sx of [-1, 1]) k(0.02, 0.12, kt, sx * 0.28, 0.06, 0, '#b98a55'); for (const sz of [-1, 1]) k(0.58, 0.12, 0.02, 0, 0.06, sz * (kt / 2 - 0.01), '#b98a55');
          const [fa, r] = SORTEN[nr++ % SORTEN.length];
          for (let i = 0; i < 4; i++) for (let j = 0; j < Math.max(2, Math.floor(kt / 0.13)); j++) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat(fa)); m.position.set(-0.2 + i * 0.135 + (j % 2) * 0.03, 0.07 + (w() < 0.4 ? r * 0.8 : 0), -kt / 2 + 0.08 + j * 0.125); if (fa === '#f2d23a') m.scale.set(1.9, 0.6, 0.7); kiste.add(m); }
          k(0.14, 0.09, 0.008, 0.18, 0.2, -s * (kt / 2 - 0.02), '#f4f2ea');       // Preisschild
        }
      }
      break; }
    case 'kassenband': {       // Kasse: Die Kunden kommen von +x und gehen nach −x. Vorn das schwarze Band, hinten Scanner, Kasse und die Ablage. Die Kassiererin sitzt bei −z
      K(b, 0.84, t, 0, 0.42, 0, '#d2d6da'); K(b + 0.02, 0.1, t + 0.02, 0, 0.05, 0, '#3a3f45'); K(b * 0.5, 0.02, t - 0.3, b * 0.2, 0.86, 0.06, '#15181c');       // das Band
      K(b * 0.5, 0.05, 0.04, b * 0.2, 0.87, t / 2 - 0.06, STAHL); K(0.22, 0.012, t - 0.34, -b * 0.1, 0.852, 0.06, '#9fd0e8');       // Scanner-Glas
      K(b * 0.34, 0.02, t - 0.1, -b * 0.31, 0.86, 0, STAHL); K(0.03, 0.1, t - 0.1, -b / 2 + 0.03, 0.9, 0, STAHL);       // Ablage hinter dem Scanner
      K(0.42, 0.3, 0.36, -b * 0.08, 0.99, -t / 2 + 0.1, '#2a2f36'); L(0.34, 0.24, 0.01, -b * 0.08, 1.14, -t / 2 - 0.1, '#1d2126', '#3fa0e0', 0.5).rotation.x = 0.25;       // Kasse mit Bildschirm (zur Kassiererin)
      K(0.1, 0.14, 0.06, -b * 0.02, 0.96, t / 2 - 0.12, '#2a2f36').rotation.x = -0.5;       // Kartenleser
      K(0.02, 0.05, t - 0.4, b * 0.02, 0.9, 0.06, '#c0392b');       // Warentrenner
      for (let i = 0; i < 4; i++) K(0.16 + w() * 0.12, 0.08 + w() * 0.12, 0.14, b * 0.1 + i * b * 0.09, 0.93, 0.02 + (w() - 0.5) * 0.2, eins(['#c0392b', '#f2c94c', '#5fae4a', '#f4f2ea', '#3d6a8a']));       // Ware auf dem Band
      K(0.04, 1.3, 0.04, -b / 2 + 0.1, 1.5, -t / 2 + 0.05, STAHL); L(0.34, 0.34, 0.06, -b / 2 + 0.1, 2.3, -t / 2 + 0.05, q.offen ? '#2f8a4a' : '#8a2f2f', q.offen ? '#3fe07a' : '#e04a3f', 0.7);       // Leuchte mit der Kassen-Nummer
      K(0.5, 0.5, 0.12, b * 0.36, 1.12, -t / 2 + 0.06, '#e9ecee'); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) K(0.1, 0.08, 0.05, b * 0.36 - 0.17 + j * 0.115, 0.95 + i * 0.15, -t / 2 + 0.15, eins(['#7a4a2a', '#c0392b', '#f2c94c', '#5fae4a', '#8a4ac0']));       // Kaugummi und Schokoriegel
      break; }
    case 'einkaufswagen': case 'wagenreihe': case 'wagenbox': {       // Einkaufswagen aus Draht: einer, eine Reihe ineinander geschoben (q.n), oder das Glashäuschen mit zwei Reihen
      const wagen = (x0, z0) => { const d = '#aeb6bd';
        for (const sx of [-1, 1]) { K(0.015, 0.4, 0.78, x0 + sx * 0.26, 0.78, z0, d); K(0.02, 0.02, 0.8, x0 + sx * 0.26, 0.98, z0, d); K(0.02, 0.02, 0.86, x0 + sx * 0.24, 0.22, z0 + 0.02, d); K(0.02, 0.5, 0.02, x0 + sx * 0.25, 0.48, z0 - 0.36, d); }
        K(0.52, 0.4, 0.015, x0, 0.78, z0 + 0.39, d); K(0.52, 0.4, 0.015, x0, 0.78, z0 - 0.39, d); K(0.52, 0.015, 0.78, x0, 0.585, z0, d);
        R(0.016, 0.56, x0, 1.03, z0 - 0.44, '#c0392b', 'x'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) R(0.05, 0.03, x0 + sx * 0.24, 0.05, z0 + sz * 0.38, SCHWARZ, 'x'); };
      const n = q.n || 1;
      if (q.form === 'einkaufswagen') wagen(0, 0);
      else if (q.form === 'wagenreihe') for (let i = 0; i < n; i++) wagen(0, -(n - 1) * 0.14 + i * 0.28);
      else {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(0.06, h, 0.06, sx * (b / 2 - 0.03), h / 2, sz * (t / 2 - 0.03), STAHL_DUNKEL);
        K(b + 0.2, 0.05, t + 0.3, 0, h + 0.02, 0, STAHL_DUNKEL); G(b, 0.02, t + 0.1, 0, h - 0.03, 0, '#d8f0ff', 0.3); for (const sx of [-1, 1]) G(0.02, h - 0.3, t - 0.1, sx * (b / 2 - 0.03), h / 2 + 0.1, 0, '#d8f0ff', 0.2); G(b - 0.1, h - 0.3, 0.02, 0, h / 2 + 0.1, -t / 2 + 0.03, '#d8f0ff', 0.2);
        for (const sx of [-1, 1]) for (let i = 0; i < n; i++) wagen(sx * b * 0.22, -t / 2 + 0.6 + i * 0.28);
        L(b * 0.6, 0.3, 0.05, 0, h + 0.2, t / 2 + 0.1, '#c0392b', '#e04a3f', 0.35);
      }
      break; }
    case 'einkaufskoerbe': {       // ein Stapel roter Einkaufskörbe
      const n = q.n || 6; R(0.05, 0.06, 0, 0.03, 0, SCHWARZ); K(0.5, 0.04, 0.36, 0, 0.08, 0, STAHL_DUNKEL);
      for (let i = 0; i < n; i++) { const y = 0.12 + i * 0.07; K(0.46, 0.22, 0.02, 0, y + 0.11, 0.15, '#c0392b'); K(0.46, 0.22, 0.02, 0, y + 0.11, -0.15, '#c0392b'); for (const sx of [-1, 1]) K(0.02, 0.22, 0.32, sx * 0.22, y + 0.11, 0, '#c0392b'); if (i === 0) K(0.44, 0.02, 0.3, 0, y + 0.01, 0, '#a02a22'); }
      const y = 0.12 + n * 0.07 + 0.16; K(0.34, 0.015, 0.02, 0, y + 0.1, 0, SCHWARZ); for (const sx of [-1, 1]) K(0.015, 0.14, 0.02, sx * 0.17, y + 0.03, 0, SCHWARZ);
      break; }
    case 'leergutautomat': {       // Pfandautomat: grauer Schrank mit grüner Front, rundem Loch für Flaschen, Fach für Kisten und Bon-Drucker
      K(b, h, t, 0, h / 2, 0, '#d2d6da'); K(b - 0.1, h - 0.5, 0.02, 0, h / 2 + 0.1, t / 2 + 0.01, '#3f9a5a');
      R(0.17, 0.03, -b * 0.16, 1.25, t / 2 + 0.02, '#f4f6f8', 'z', 0.17, 20); R(0.13, 0.04, -b * 0.16, 1.25, t / 2 + 0.025, '#15181c', 'z', 0.13, 20);
      L(0.3, 0.2, 0.02, b * 0.22, 1.42, t / 2 + 0.025, '#1d2126', '#7fe0a0', 0.6); K(0.2, 0.04, 0.02, b * 0.22, 1.16, t / 2 + 0.025, '#15181c'); L(0.1, 0.1, 0.03, b * 0.22, 1.0, t / 2 + 0.025, '#f2c94c', '#f2c94c', 0.5);
      K(b - 0.3, 0.42, 0.03, 0, 0.42, t / 2 + 0.015, '#15181c'); K(b - 0.26, 0.03, 0.2, 0, 0.2, t / 2 + 0.1, STAHL);
      break; }
    case 'blumenstand': {       // Blumen in schwarzen Eimern auf drei Stufen
      for (let stufe = 0; stufe < 3; stufe++) { const y = stufe * 0.28, z = t / 2 - 0.2 - stufe * (t - 0.3) / 3; K(b, 0.04, (t - 0.1) / 3, 0, y + 0.3, z, STAHL_DUNKEL); for (const sx of [-1, 1]) K(0.04, y + 0.3, 0.04, sx * (b / 2 - 0.04), (y + 0.3) / 2, z, STAHL_DUNKEL);
        for (let x = -b / 2 + 0.2; x < b / 2 - 0.1; x += 0.36) { R(0.11, 0.26, x, y + 0.45, z, SCHWARZ, 'y', 0.14, 10); const fa = eins(['#e8623a', '#f2c94c', '#ef8fa8', '#c77dd8', '#f4f2ea', '#c0392b']);
          for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.09 : 0; R(0.006, 0.3, x + Math.cos(a) * r, y + 0.7, z + Math.sin(a) * r, '#4a8a3a', 'y', 0.006, 5); S(0.05, x + Math.cos(a) * r, y + 0.87 + (i % 2) * 0.04, z + Math.sin(a) * r, fa); } } }
      break; }
    case 'werbepylon': {       // der hohe Werbemast an der Einfahrt: rotes Schild mit dem Namen, darunter die Öffnungszeiten. Leuchtet nachts
      const bild = male('pylon' + (q.text || ''), 512, 512, (x, bb, hh) => { x.fillStyle = '#c0392b'; x.fillRect(0, 0, bb, hh * 0.62); x.fillStyle = '#f4f2ea'; x.fillRect(0, hh * 0.62, bb, hh * 0.38);
        x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 96px Arial, Helvetica, sans-serif'; x.fillText(q.text || 'MARKT', bb / 2, hh * 0.3, bb - 40);
        x.fillStyle = '#f2c94c'; x.fillRect(40, hh * 0.5, bb - 80, 14); x.fillStyle = '#2a2f36'; x.font = '700 58px Arial, Helvetica, sans-serif'; x.fillText(q.zeile || '7 bis 24 Uhr', bb / 2, hh * 0.74, bb - 40); x.font = '500 40px Arial, Helvetica, sans-serif'; x.fillText(q.unten || 'Parkplatz', bb / 2, hh * 0.9, bb - 40); });
      for (const sx of [-1, 1]) K(0.18, h - b, 0.18, sx * (b / 2 - 0.3), (h - b) / 2, 0, STAHL_DUNKEL); K(b, b, 0.3, 0, h - b / 2, 0, '#8a2a22');
      for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.PlaneGeometry(b - 0.12, b - 0.12), new THREE.MeshLambertMaterial({ map: bild, emissive: '#ffffff', emissiveMap: bild, emissiveIntensity: 0.45 })); k.position.set(0, h - b / 2, s * 0.156); if (s < 0) k.rotation.y = Math.PI; g.add(k); }
      break; }
  }
  return g;
}
