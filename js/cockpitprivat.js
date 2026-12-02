// Blaulicht über Möwenbrück – das Cockpit von Kims eigenem Auto (dunkelblauer kleiner Geländewagen, kims_auto.glb).
//
// Der Streifenwagen hat sein Cockpit in js/cockpit.js. Kims Auto ist ein modernes Privatauto und sieht innen anders aus:
// runde, weiche Formen, ein frei stehender Bildschirm in der Mitte, eine digitale Anzeige hinter dem Lenkrad,
// Stoffsitze, ein Duftbaum am Spiegel und das Handy auf der Ladeschale. Kim trägt in seinem Auto den roten Pulli.
//
// Alles ist aus einfachen Formen gebaut (keine fertigen Modelle) – im Stil des Spiels: matte Flächen, ruhige Farben.
// Richtungen wie in cockpit.js: +z ist vorn, +x ist links, +y ist oben. Kim sitzt links.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { stab, klotz, baueLenkrad, lueftung } from './cockpitteile.js';

// ---------------------------------------------------------------- Zahlen zum Einstellen
const LACK = 0x2b4489;              // die Farbe von Kims Auto (Motorhaube und Zierleiste)
const ARMATUR = 0x2a2c31;           // oben auf dem Armaturenbrett (dunkel, damit es in der Scheibe nicht spiegelt)
const UNTEN = 0xbdb3a2;             // weiche Verkleidung unten, Türen und Konsole: helles Sandbeige (zweifarbiger Innenraum)
const HOLZ = 0x9b6b42;              // Zierleiste quer über das Brett: helles Holz
const STOFF = 0x4c4f57, STOFF_HELL = 0xc9c0b0;   // Sitze: dunkle Wangen, helle Mitte
const HIMMEL = 0xb9b6ad;            // Dachhimmel
const HAUT = 0xc8977a, PULLI = 0xb3302d;   // Kims Hände und Ärmel (roter Pulli)
const LICHTBAND = 0xffc98a;         // schmales warmes Licht-Band unter der Holzleiste

const farbe = (c, rau = 0.85, metall = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rau, metalness: metall });
const leucht = (c, stark = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: stark, roughness: 0.4 });

// Ein Kasten mit runden Kanten (r = Rundung). Sonst wie klotz().
function rund(w, h, d, r, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.999), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m;
}

// Eine gemalte Fläche (Bildschirm). zeichne(g, B, H) malt hinein. Vorderseite zum Fahrer (−z).
function schirm(breite, hoehe, punkte = 320) {
  const cv = document.createElement('canvas'); cv.width = punkte; cv.height = Math.round(punkte * hoehe / breite);
  const bild = new THREE.CanvasTexture(cv); bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(breite, hoehe), new THREE.MeshBasicMaterial({ map: bild, toneMapped: false }));
  mesh.rotation.y = Math.PI;
  return { mesh, g: cv.getContext('2d'), B: cv.width, H: cv.height, bild };
}
function rundRechteck(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// Motorhaube: eine gewölbte Fläche (vorn tiefer, an den Seiten rund abfallend), dazu zwei leichte Falze.
function motorhaube(mat) {
  const geo = new THREE.PlaneGeometry(1.64, 1.3, 24, 14); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i) + 1.9;          // z läuft von 1,25 (Scheibe) bis 2,55 (vorn)
    const vorn = (z - 1.25) / 1.3, seite = Math.abs(x) / 0.82;
    const falz = Math.exp(-Math.pow((Math.abs(x) - 0.5) / 0.05, 2)) * 0.012;      // zwei feine Kanten auf der Haube
    p.setXYZ(i, x, 1.035 - vorn * 0.09 - vorn * vorn * 0.05 - Math.pow(seite, 4) * 0.075 + falz, z);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// Armaturenbrett im Schnitt (von der Seite gesehen) – wird quer über die ganze Breite gezogen.
// u = nach vorn (z im Wagen), v = Höhe.
function armaturenbrett(mat, breite) {
  const s = new THREE.Shape();
  s.moveTo(1.2, 0.97);                                  // vorn an der Scheibe
  s.quadraticCurveTo(0.95, 1.0, 0.8, 0.985);            // weit nach hinten gewölbte Oberseite
  s.quadraticCurveTo(0.72, 0.98, 0.715, 0.93);          // runde Lippe zum Fahrer
  s.quadraticCurveTo(0.72, 0.86, 0.75, 0.82);
  s.lineTo(0.8, 0.82); s.lineTo(1.05, 0.88); s.lineTo(1.2, 0.9);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: breite, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 3, curveSegments: 10 });
  geo.rotateY(-Math.PI / 2); geo.translate(breite / 2, 0, 0);
  return new THREE.Mesh(geo, mat);
}

// Untere Hälfte des Armaturenbretts (weich, warmes Grau), ebenfalls im Schnitt
function brettUnten(mat, breite) {
  const s = new THREE.Shape();
  s.moveTo(0.75, 0.83); s.quadraticCurveTo(0.7, 0.72, 0.78, 0.6); s.lineTo(1.0, 0.52); s.lineTo(1.05, 0.86); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: breite, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.01, bevelSegments: 2, curveSegments: 8 });
  geo.rotateY(-Math.PI / 2); geo.translate(breite / 2, 0, 0);
  return new THREE.Mesh(geo, mat);
}

// Ein Sitz mit Wangen und Kopfstütze: Mitte heller Stoff mit Rillen, Wangen dunkler.
function sitz(x, z, stoff, hell, naht) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  // Sitzfläche
  g.add(rund(0.5, 0.12, 0.52, 0.05, stoff, 0, 0.5, 0));
  g.add(rund(0.3, 0.04, 0.44, 0.02, hell, 0, 0.57, 0.01));
  for (const s of [-1, 1]) g.add(rund(0.1, 0.09, 0.5, 0.04, stoff, s * 0.21, 0.58, 0));
  // Lehne (leicht nach hinten gekippt)
  const lehne = new THREE.Group(); lehne.position.set(0, 0.56, -0.25); lehne.rotation.x = -0.18; g.add(lehne);
  lehne.add(rund(0.5, 0.66, 0.12, 0.05, stoff, 0, 0.33, -0.04));
  lehne.add(rund(0.3, 0.56, 0.04, 0.02, hell, 0, 0.32, 0.03));
  for (let k = 0; k < 5; k++) lehne.add(klotz(0.29, 0.006, 0.006, naht, 0, 0.1 + k * 0.1, 0.05));      // Steppnähte
  for (const s of [-1, 1]) lehne.add(rund(0.1, 0.6, 0.12, 0.05, stoff, s * 0.21, 0.31, 0.02, 0, -s * 0.25));
  // Kopfstütze auf zwei Stangen
  for (const s of [-1, 1]) lehne.add(stab([s * 0.06, 0.64, -0.04], [s * 0.06, 0.74, -0.04], 0.007, farbe(0xa9adb3, 0.3, 0.8)));
  lehne.add(rund(0.26, 0.17, 0.1, 0.045, stoff, 0, 0.8, -0.04));
  return g;
}

export function bauePrivat(LENKRAD_WEIT, ax, ay, az) {
  const gruppe = new THREE.Group();
  const add = m => { gruppe.add(m); return m; };

  // ---- Stoffe
  const lack = new THREE.MeshStandardMaterial({ color: LACK, roughness: 0.45, metalness: 0.15 });
  const oben = farbe(ARMATUR, 0.9), unten = farbe(UNTEN, 0.95), dunkel = farbe(0x0f1013, 1), gummi = farbe(0x0a0b0c, 0.9);
  const klavier = farbe(0x111216, 0.25, 0.2);          // glänzend schwarz um die Bildschirme
  const chrom = farbe(0xc8ccd2, 0.25, 0.9), silber = farbe(0x8d939b, 0.4, 0.6);
  const zier = farbe(HOLZ, 0.55, 0.0);                  // Zierleiste aus hellem Holz
  const stoff = farbe(STOFF, 1), hell = farbe(STOFF_HELL, 1), naht = farbe(0x50535a, 1);
  const himmel = farbe(HIMMEL, 1), saeule = farbe(0x5a5c62, 1), tuerStoff = farbe(0x7d7873, 1);
  const glas = new THREE.MeshBasicMaterial({ color: 0x4d5b6b, toneMapped: false });
  const band = leucht(LICHTBAND, 0.35);

  // ---- Motorhaube in Wagenfarbe, davor nichts (die Stadt schaut durch), dahinter der schwarze Kasten unter der Scheibe
  add(motorhaube(lack));
  add(rund(1.74, 0.05, 0.12, 0.02, gummi, 0, 1.0, 1.26));
  for (const s of [-1, 1]) add(rund(0.05, 0.03, 0.05, 0.012, gummi, s * 0.32, 1.035, 1.3));        // Düsen der Scheibenwaschanlage

  // ---- Armaturenbrett: dunkle gewölbte Oberseite, Zierleiste in Wagenfarbe mit Licht-Band, weiche untere Hälfte
  add(armaturenbrett(oben, 1.76));
  add(brettUnten(unten, 1.72));
  add(rund(1.66, 0.06, 0.035, 0.016, zier, 0, 0.85, 0.735));
  for (let k = 0; k < 6; k++) add(klotz(1.6, 0.0025, 0.002, farbe(0x7d5432, 0.6), 0, 0.826 + k * 0.0085, 0.716));     // Maserung
  add(klotz(1.6, 0.006, 0.006, band, 0, 0.82, 0.73));
  // seitliche runde Düsen links und rechts außen, zwei flache Schlitze in der Mitte (unter dem Bildschirm)
  for (const s of [-1, 1]) {
    const d = lueftung(0.05, silber, dunkel); d.position.set(s * 0.76, 0.9, 0.73); d.rotation.y = s * 0.15; add(d);
    add(rund(0.24, 0.035, 0.03, 0.012, klavier, s * 0.13, 0.885, 0.72));
    for (let k = 0; k < 4; k++) add(klotz(0.22, 0.003, 0.012, silber, s * 0.13, 0.875 + k * 0.007, 0.705));
  }
  // Klima-Bedienung: Leiste mit Tasten und zwei Drehreglern mit kleiner Temperatur-Anzeige
  add(rund(0.36, 0.06, 0.04, 0.015, klavier, 0, 0.79, 0.73));
  for (const s of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.025, 20), silber); k.rotation.x = Math.PI / 2; k.position.set(s * 0.14, 0.79, 0.706); add(k);
    add(klotz(0.03, 0.012, 0.003, leucht(s > 0 ? 0xff8a4a : 0x5ab4ff, 0.9), s * 0.14, 0.79, 0.692));
  }
  for (let k = 0; k < 5; k++) add(rund(0.03, 0.018, 0.01, 0.004, farbe(0x2a2d33, 0.6), 0.06 - k * 0.03, 0.79, 0.708));
  // Handschuhfach (Fuge und Griff) vor dem Beifahrer
  add(klotz(0.46, 0.004, 0.006, dunkel, -0.42, 0.72, 0.74)); add(rund(0.08, 0.016, 0.014, 0.006, silber, -0.42, 0.7, 0.745));

  // ---- Bildschirm in der Mitte: frei stehend über dem Brett, mit Radio, Uhr und kleiner Karte
  const mitte = schirm(0.27, 0.16, 384);
  mitte.mesh.position.set(0, 1.075, 0.79); mitte.mesh.rotation.x = 0.12; add(mitte.mesh);
  add(rund(0.29, 0.18, 0.02, 0.012, klavier, 0, 1.075, 0.802, 0.12));
  add(rund(0.07, 0.09, 0.06, 0.02, oben, 0, 1.0, 0.83));         // Fuß des Bildschirms

  // ---- Digitale Anzeige hinter dem Lenkrad, in einem flachen Gehäuse mit kleinem Dach
  const kombi = schirm(0.3, 0.09, 384);
  // Es steht vor der runden Lippe des Bretts und schaut über den Lenkradkranz hinweg (sonst verdeckt ihn das Lenkrad).
  const ky = 1.085, kz = 0.69;
  kombi.mesh.position.set(ax, ky, kz); kombi.mesh.rotation.x = 0.22; add(kombi.mesh);
  add(rund(0.33, 0.115, 0.03, 0.015, klavier, ax, ky, kz + 0.017, 0.22));
  add(rund(0.36, 0.022, 0.07, 0.01, oben, ax, ky + 0.065, kz + 0.04, 0.05));       // kleines Dach gegen die Sonne
  add(rund(0.2, 0.09, 0.06, 0.015, oben, ax, ky - 0.08, kz + 0.04));              // Fuß auf dem Brett

  // ---- Lenkrad mit Kims Händen im roten Pulli, Lenksäule mit Verkleidung und zwei Hebeln
  const ly = ay - 0.40, lz = az + 0.6;
  const lenk = baueLenkrad('strasse', { r: 0.185, naht: 0x8a8d94, handschuh: HAUT, aermel: PULLI, weit: LENKRAD_WEIT, armDick: 1.15 });
  lenk.halter.position.set(ax, ly, lz); lenk.halter.rotation.x = 0.4; add(lenk.halter);
  add(stab([ax, ly - 0.01, lz + 0.04], [ax, ly - 0.08, 0.74], 0.045, unten, 0.06));
  for (const s of [-1, 1]) add(stab([ax + s * 0.04, ly - 0.03, lz + 0.11], [ax + s * 0.2, ly - 0.02, lz + 0.09], 0.008, dunkel));
  // Startknopf rechts neben der Säule
  { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16), chrom); k.rotation.x = Math.PI / 2; k.position.set(ax - 0.24, 0.8, 0.74); add(k);
    add(klotz(0.012, 0.012, 0.003, leucht(0xff5a2a, 0.5), ax - 0.24, 0.8, 0.733)); }

  // ---- Mittelkonsole: steigt zum Brett an, Ladeschale mit Handy, Wahlhebel, zwei Becherhalter, gepolsterte Armlehne
  add(rund(0.27, 0.32, 0.42, 0.05, unten, 0, 0.6, 0.5, -0.45));
  add(rund(0.25, 0.24, 1.0, 0.05, unten, 0, 0.52, -0.02));
  add(rund(0.21, 0.012, 0.66, 0.004, klavier, 0, 0.645, 0.08));           // glänzende Platte oben
  // Ladeschale und Handy (Bildschirm leuchtet schwach)
  add(rund(0.11, 0.01, 0.17, 0.004, farbe(0x1d1f24, 0.9), 0, 0.71, 0.5, -0.45));
  add(rund(0.075, 0.009, 0.15, 0.008, farbe(0x23262c, 0.4), 0, 0.719, 0.5, -0.45));
  add(rund(0.066, 0.002, 0.138, 0.006, leucht(0x1a2a44, 0.35), 0, 0.724, 0.498, -0.45));
  // Wahlhebel (Automatik): kurzer Knauf mit silbernem Ring, daneben die Anzeige P R N D
  add(rund(0.1, 0.012, 0.16, 0.006, klavier, 0, 0.652, 0.26));
  add(stab([0, 0.655, 0.27], [0, 0.71, 0.275], 0.016, gummi, 0.018));
  { const k = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), farbe(0x1a1b1f, 0.5)); k.position.set(0, 0.725, 0.278); k.scale.set(1, 0.8, 1.25); add(k);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.004, 6, 20), chrom); r.rotation.x = Math.PI / 2; r.position.set(0, 0.71, 0.276); add(r); }
  ['P', 'R', 'N', 'D'].forEach((_, i) => add(klotz(0.01, 0.002, 0.008, leucht(i === 3 ? 0xffffff : 0x55606e, i === 3 ? 0.9 : 0.4), 0.035, 0.66, 0.31 - i * 0.017)));
  // Becherhalter mit Kims Kaffeebecher zum Mitnehmen (mit Deckel und Papp-Manschette)
  for (const zb of [0.08, -0.04]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 18), dunkel); h.position.set(0, 0.646, zb); add(h); }
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.029, 0.12, 18), farbe(0xf1ece2, 0.8)); b.position.set(0, 0.7, 0.08); add(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0365, 0.033, 0.04, 18), farbe(0x9a7350, 0.95)); m.position.set(0, 0.7, 0.08); add(m);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.014, 18), farbe(0x2b2b2e, 0.6)); d.position.set(0, 0.767, 0.08); add(d); }
  // Armlehne zwischen den Sitzen (Stoff mit Naht)
  add(rund(0.24, 0.08, 0.36, 0.035, stoff, 0, 0.69, -0.34));
  add(klotz(0.2, 0.004, 0.32, naht, 0, 0.731, -0.34));

  // ---- Boden mit Fußmatten, Wand zum Motorraum
  add(klotz(1.84, 0.04, 3.3, farbe(0x1c1d20, 1), 0, 0.3, -0.45));
  for (const s of [-1, 1]) add(rund(0.46, 0.012, 0.5, 0.01, farbe(0x26272b, 1), s * 0.38, 0.326, 0.5));
  add(klotz(1.84, 0.4, 0.05, dunkel, 0, 0.5, 1.02));

  // ---- Türen: Verkleidung mit Stoff-Einsatz, Armlehne, Griff, Fensterschalter, Lautsprecher; Fensterkante; Säulen; Dach
  for (const s of [-1, 1]) {
    add(rund(0.07, 0.7, 2.0, 0.03, unten, s * 0.91, 0.64, 0.2));                          // vordere Tür
    add(rund(0.07, 0.7, 1.3, 0.03, unten, s * 0.91, 0.64, -1.3));                         // hinten
    add(rund(0.02, 0.16, 0.7, 0.02, tuerStoff, s * 0.873, 0.78, 0.1));                    // Stoff-Einsatz
    add(rund(0.09, 0.05, 0.46, 0.025, oben, s * 0.86, 0.71, 0.05));                       // Armlehne
    add(rund(0.03, 0.025, 0.1, 0.01, chrom, s * 0.868, 0.86, 0.38));                       // Türöffner
    add(rund(0.05, 0.012, 0.09, 0.005, klavier, s * 0.85, 0.737, -0.02));                 // Fensterschalter
    { const l = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), farbe(0x1a1b1e, 1)); l.position.set(s * 0.872, 0.48, 0.55); l.rotation.y = -s * Math.PI / 2; add(l);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.006, 6, 24), silber); r.position.copy(l.position); r.rotation.y = s * Math.PI / 2; add(r); }
    add(rund(0.1, 0.045, 2.3, 0.02, oben, s * 0.88, 0.975, -0.05));                       // Fensterkante
    // Säulen (mit dunklem Stoff bezogen, damit sie nicht blenden) und Dachholm
    add(stab([s * 0.87, 0.97, 1.21], [s * 0.72, 1.5, 0.52], 0.04, saeule));
    add(stab([s * 0.9, 0.98, -0.5], [s * 0.76, 1.5, -0.5], 0.06, saeule));
    add(stab([s * 0.9, 0.98, -1.75], [s * 0.74, 1.5, -1.45], 0.08, saeule));
    add(stab([s * 0.74, 1.5, 0.52], [s * 0.75, 1.5, -1.5], 0.045, himmel));
    // Sonnenblende mit kleinem Spiegel-Deckel
    add(rund(0.34, 0.016, 0.16, 0.008, himmel, s * 0.38, 1.47, 0.46, -0.3));
    add(rund(0.12, 0.004, 0.06, 0.002, farbe(0x9c988f, 1), s * 0.38, 1.46, 0.47, -0.3));
    // Außenspiegel: Gehäuse in Wagenfarbe, Glas zum Fahrer
    add(rund(0.21, 0.12, 0.08, 0.03, lack, s * 1.06, 1.05, 1.0, 0, -s * 0.25));
    const g = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.09), glas); g.position.set(s * 1.055, 1.05, 0.958); g.rotation.y = Math.PI - s * 0.25; add(g);
    add(rund(0.12, 0.03, 0.05, 0.012, gummi, s * 0.95, 1.0, 1.03));
    // Haltegriff über der Beifahrertür
    if (s < 0) add(stab([s * 0.74, 1.4, 0.15], [s * 0.74, 1.4, -0.15], 0.012, oben));
  }
  add(rund(1.56, 0.04, 2.1, 0.02, himmel, 0, 1.525, -0.5));                            // Dachhimmel
  add(rund(1.5, 0.06, 0.08, 0.025, himmel, 0, 1.5, 0.52));
  add(rund(1.5, 0.08, 0.1, 0.03, himmel, 0, 1.49, -1.47));
  // Leselampen-Kasten mit zwei Lämpchen vorn am Dach
  add(rund(0.3, 0.035, 0.12, 0.015, farbe(0xa39f96, 0.8), 0, 1.495, 0.4));
  for (const x of [0.07, -0.07]) add(rund(0.05, 0.006, 0.03, 0.003, farbe(0xe8e2d2, 0.5), x, 1.476, 0.4));

  // ---- Innenspiegel mit Duftbaum (ein kleines Möwen-Bäumchen, Kim mag Möwenbrück)
  add(stab([0, 1.48, 0.47], [0, 1.43, 0.45], 0.012, oben));
  add(rund(0.26, 0.075, 0.03, 0.02, oben, 0, 1.405, 0.448));
  { const g = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.055), glas); g.position.set(0, 1.405, 0.432); g.rotation.y = Math.PI; add(g); }
  const duft = new THREE.Group(); duft.position.set(0.05, 1.37, 0.45); add(duft);
  duft.add(stab([0, 0, 0], [0, -0.08, 0], 0.0015, farbe(0xeeeeee, 1)));
  { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.022, -0.03); s.lineTo(0.012, -0.03); s.lineTo(0.03, -0.06); s.lineTo(0.015, -0.06); s.lineTo(0.035, -0.095); s.lineTo(-0.035, -0.095); s.lineTo(-0.015, -0.06); s.lineTo(-0.03, -0.06); s.lineTo(-0.012, -0.03); s.lineTo(-0.022, -0.03); s.closePath();
    const b = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: false }), farbe(0x3aa860, 0.9)); b.position.set(0, -0.075, 0); duft.add(b); }

  // ---- Sitze: Kims Sitz, der Beifahrersitz, hinten die Rückbank; auf dem Beifahrersitz liegt Kims Jacke
  add(sitz(ax, az - 0.05, stoff, hell, naht));
  add(sitz(-ax, az - 0.05, stoff, hell, naht));
  add(rund(1.5, 0.14, 0.5, 0.05, stoff, 0, 0.5, -1.15));
  add(rund(1.5, 0.6, 0.13, 0.05, stoff, 0, 0.84, -1.45, -0.15));
  for (const x of [-0.5, 0, 0.5]) add(rund(0.24, 0.15, 0.09, 0.04, stoff, x, 1.22, -1.52, -0.15));
  add(rund(1.5, 0.03, 0.5, 0.01, dunkel, 0, 0.97, -1.72));                               // Hutablage
  { const j = rund(0.42, 0.06, 0.34, 0.03, farbe(0x3b4b3e, 1), -ax, 0.6, az + 0.02, 0, 0.3, 0.05); add(j);
    add(rund(0.12, 0.04, 0.2, 0.02, farbe(0x3b4b3e, 1), -ax + 0.2, 0.6, az - 0.08, 0, 0.9, 0.1)); }

  gruppe.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });

  // ---------------------------------------------------------------- Bildschirme malen
  let zMitte = '', zKombi = '';
  function maleMitte(uhr) {
    if (uhr === zMitte) return; zMitte = uhr;
    const { g, B, H } = mitte;
    const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#16233a'); v.addColorStop(1, '#0a101b');
    g.fillStyle = v; g.fillRect(0, 0, B, H);
    // oben: Leiste mit Uhr und Außentemperatur
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, 0, B, H * 0.15);
    g.textBaseline = 'middle'; g.fillStyle = '#e9eef6'; g.font = `bold ${H * 0.1}px sans-serif`; g.textAlign = 'left'; g.fillText(uhr || '', B * 0.04, H * 0.075);
    g.textAlign = 'right'; g.fillStyle = '#9fb3d1'; g.fillText('🌡 8 °C', B * 0.96, H * 0.075);
    // links: Radio mit Plattencover (eine gemalte Möwe) und Lautstärke
    rundRechteck(g, B * 0.04, H * 0.22, B * 0.46, H * 0.7, H * 0.05); g.fillStyle = '#1b2b46'; g.fill();
    rundRechteck(g, B * 0.07, H * 0.28, H * 0.3, H * 0.3, H * 0.03); g.fillStyle = '#ffb347'; g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = H * 0.018; g.beginPath(); g.moveTo(B * 0.09, H * 0.44); g.quadraticCurveTo(B * 0.115, H * 0.38, B * 0.135, H * 0.43); g.quadraticCurveTo(B * 0.155, H * 0.38, B * 0.18, H * 0.44); g.stroke();
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `bold ${H * 0.085}px sans-serif`; g.fillText('Möwenwelle', B * 0.25, H * 0.36);
    g.fillStyle = '#9fb3d1'; g.font = `${H * 0.07}px sans-serif`; g.fillText('98,4 MHz', B * 0.25, H * 0.48);
    g.fillStyle = '#c8d4e6'; g.font = `${H * 0.065}px sans-serif`; g.fillText('Morgenmusik', B * 0.07, H * 0.7);
    g.fillStyle = '#2c3e5e'; g.fillRect(B * 0.07, H * 0.8, B * 0.4, H * 0.025); g.fillStyle = '#ffb347'; g.fillRect(B * 0.07, H * 0.8, B * 0.17, H * 0.025);
    // rechts: kleine Karte mit Pfeil
    g.save(); rundRechteck(g, B * 0.53, H * 0.22, B * 0.43, H * 0.7, H * 0.05); g.clip();
    g.fillStyle = '#1f2d24'; g.fillRect(B * 0.53, H * 0.22, B * 0.43, H * 0.7);
    g.fillStyle = '#2e5c8a'; g.fillRect(B * 0.53, H * 0.22, B * 0.08, H * 0.7);           // Fleet
    g.strokeStyle = '#7a8796'; g.lineWidth = H * 0.04;
    for (const [x1, y1, x2, y2] of [[0.65, 0.22, 0.7, 0.92], [0.53, 0.55, 0.96, 0.5], [0.85, 0.22, 0.8, 0.92]]) { g.beginPath(); g.moveTo(B * x1, H * y1); g.lineTo(B * x2, H * y2); g.stroke(); }
    g.strokeStyle = '#4fb3ff'; g.lineWidth = H * 0.035; g.beginPath(); g.moveTo(B * 0.69, H * 0.9); g.lineTo(B * 0.675, H * 0.52); g.lineTo(B * 0.82, H * 0.5); g.lineTo(B * 0.85, H * 0.22); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(B * 0.69, H * 0.68); g.lineTo(B * 0.67, H * 0.78); g.lineTo(B * 0.71, H * 0.78); g.fill();
    g.restore();
    mitte.bild.needsUpdate = true;
  }
  function maleKombi(a, max) {
    const kmh = Math.round(Math.abs(a.v || 0) * 3.6), gang = (a.v || 0) < -0.3 ? 'R' : Math.abs(a.v || 0) < 0.2 ? 'P' : 'D';
    const dreh = Math.min(1, Math.max(0, ((a.drehzahl || 800) - 800) / 5700)), stufe = Math.round(dreh * 40);
    const key = kmh + gang + stufe; if (key === zKombi) return; zKombi = key;
    const { g, B, H } = kombi;
    g.fillStyle = '#06090e'; g.fillRect(0, 0, B, H);
    const bogen = (mx, anteil, f) => {
      const my = H * 0.6, r = H * 0.42, von = Math.PI * 0.8, bis = Math.PI * 2.2;
      g.lineCap = 'round'; g.lineWidth = H * 0.06;
      g.strokeStyle = '#1a2330'; g.beginPath(); g.arc(mx, my, r, von, bis); g.stroke();
      g.strokeStyle = f; g.beginPath(); g.arc(mx, my, r, von, von + (bis - von) * Math.max(0.005, anteil)); g.stroke();
    };
    // links das Tempo als Bogen und große Zahl, rechts die Leistung (Drehzahl)
    bogen(B * 0.2, kmh / Math.max(60, (max || 26) * 3.6), '#4fb3ff');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#ffffff'; g.font = `bold ${H * 0.36}px sans-serif`; g.fillText(String(kmh), B * 0.2, H * 0.58);
    g.fillStyle = '#7f8ea3'; g.font = `${H * 0.12}px sans-serif`; g.fillText('km/h', B * 0.2, H * 0.84);
    bogen(B * 0.8, dreh, dreh > 0.85 ? '#ff5a3a' : '#ffb347');
    g.fillStyle = '#ffffff'; g.font = `bold ${H * 0.3}px sans-serif`; g.fillText(gang, B * 0.8, H * 0.6);
    // Mitte: Tempolimit-Schild, Tankanzeige, Kilometerstand
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(B * 0.5, H * 0.34, H * 0.15, 0, 7); g.fill();
    g.strokeStyle = '#e02a2a'; g.lineWidth = H * 0.04; g.beginPath(); g.arc(B * 0.5, H * 0.34, H * 0.13, 0, 7); g.stroke();
    g.fillStyle = '#111'; g.font = `bold ${H * 0.14}px sans-serif`; g.fillText('50', B * 0.5, H * 0.35);
    g.fillStyle = '#2a3442'; g.fillRect(B * 0.4, H * 0.66, B * 0.2, H * 0.05); g.fillStyle = '#7fe08a'; g.fillRect(B * 0.4, H * 0.66, B * 0.14, H * 0.05);
    g.fillStyle = '#7f8ea3'; g.font = `${H * 0.1}px sans-serif`; g.fillText('⛽  48 512 km', B * 0.5, H * 0.85);
    kombi.bild.needsUpdate = true;
  }

  // Einmal pro Bild (nur wenn du in deinem Auto sitzt)
  function schritt(a, s, LENKRAD_MAL) {
    lenk.stelle(-(a.lenkWinkel || 0) * LENKRAD_MAL);
    maleMitte(s.uhr || '');
    maleKombi(a, s.max);
    duft.rotation.z = Math.max(-0.5, Math.min(0.5, (a.ay || 0) * 0.05));      // der Duftbaum pendelt in der Kurve
    duft.rotation.x = Math.max(-0.4, Math.min(0.4, -(a.nicken || 0) * 4));
  }
  gruppe.userData.lenk = lenk.halter;      // zum Prüfen: Lenkrad ausblenden
  return { gruppe, schritt };
}
