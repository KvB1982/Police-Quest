// Blaulicht über Möwenbrück – die Einrichtung von Antiquariat und Gildehaus: Bücherregale, Ladentisch, Globus,
// Standuhr, lange Gildetafel, Kamin, Silberschrank, Treppe, Kartentisch …
//
// Alles ist aus einfachen Formen gebaut: K = Kiste, R = Rolle, S = Kugel, G = Glas, L = leuchtet.
// Jede Form schaut nach vorn (+z), der Nullpunkt liegt unten in der Mitte. Wo etwas steht, sagt js/laeden.js.
// Aufgerufen wird das hier von moebelForm in js/einrichtung.js: Kennt sie eine Form nicht, fragt sie ladenForm.
// Alle Bücher, Namen und Gegenstände sind ausgedacht.

import * as THREE from 'three';

const mat = (farbe, extra = {}) => new THREE.MeshLambertMaterial({ color: farbe, ...extra });
const dunkel = (farbe, k = 0.72) => '#' + new THREE.Color(farbe).multiplyScalar(k).getHexString();
const zufall = saat => { let n = Math.abs(saat * 7.3 + 11) % 233280; return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; }; };
const SCHWARZ = '#1d2126', WEISS = '#f2f2ee', SILBER = '#d4d8dc', STAHL = '#5d646b', HOLZ = '#5a3b22', HOLZ_HELL = '#9a7550',
  MESSING = '#c9a24a', GOLD = '#d9b23a', PAPIER = '#efe3c2', LEDER = '#5a2a1a', EISEN = '#2e2b28', ZIEGEL = '#8a3f2c';
// Farben für Buchrücken: alte Leinen- und Lederbände
const RUECKEN = ['#6a1f22', '#1f3a5a', '#2f4a2a', '#5a3a1a', '#7a5a2a', '#3a2a3a', '#8a6a4a', '#2a2a2a', '#9a3a2a', '#c9b48a', '#46586a'];

export const LADEN_FORMEN = ['buecherregal', 'raritaeten', 'ladentisch', 'buechertisch', 'buecherstapel', 'lesesessel', 'globus', 'standuhr', 'auslage',
  'schreibtisch_alt', 'buchpresse', 'tresor', 'karteischrank', 'scherben', 'buecherkarren', 'gildetafel', 'kamin', 'silberschrank', 'archivschrank',
  'treppe', 'fahne', 'gildetruhe', 'kronleuchter', 'kartentisch', 'knotentafel', 'fernrohr', 'beet_weich', 'teetisch', 'erdkruemel', 'schliessfaecher'];

export function ladenForm(q) {
  if (!LADEN_FORMEN.includes(q.form)) return null;
  // Steht ein Möbel quer (um eine Vierteldrehung gedreht), sind Breite und Tiefe vertauscht: q.b und q.t gelten immer für den Raum.
  const quer = q.t !== undefined && q.h !== undefined && Math.abs(Math.sin(q.dreh || 0)) > 0.7;
  const g = new THREE.Group(), f = q.farbe || HOLZ, b = (quer ? q.t : q.b) || 1, t = (quer ? q.b : q.t) || 1, h = q.h || 1;
  const dazu = m => { m.castShadow = true; g.add(m); return m; };
  const K = (kb, kh, kt, x, y, z, farbe = f, extra) => { const k = new THREE.Mesh(new THREE.BoxGeometry(kb, kh, kt), mat(farbe, extra)); k.position.set(x, y, z); return dazu(k); };
  const R = (r, hoch, x, y, z, farbe = f, achse = 'y', r2 = r, seg = 14) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, hoch, seg), mat(farbe)); if (achse === 'x') k.rotation.z = Math.PI / 2; if (achse === 'z') k.rotation.x = Math.PI / 2; k.position.set(x, y, z); return dazu(k); };
  const S = (r, x, y, z, farbe = f, sy = 1) => { const k = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(farbe)); k.position.set(x, y, z); k.scale.y = sy; return dazu(k); };
  const T = (r, d, x, y, z, farbe = f, bogen = Math.PI * 2) => { const k = new THREE.Mesh(new THREE.TorusGeometry(r, d, 6, 20, bogen), mat(farbe)); k.position.set(x, y, z); return dazu(k); };
  const G = (gb, gh, gt, x, y, z, farbe = '#d8f0ff', dicht = 0.22) => { const k = new THREE.Mesh(new THREE.BoxGeometry(gb, gh, gt), new THREE.MeshLambertMaterial({ color: farbe, transparent: true, opacity: dicht, depthWrite: false })); k.position.set(x, y, z); g.add(k); return k; };
  const L = (kb, kh, kt, x, y, z, farbe, leucht, stark = 0.8) => K(kb, kh, kt, x, y, z, farbe, { emissive: leucht, emissiveIntensity: stark });
  const beine = (bb, bt, hoch, dick, farbe, x0 = 0, z0 = 0) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(dick, hoch, dick, x0 + sx * (bb / 2 - dick), hoch / 2, z0 + sz * (bt / 2 - dick), farbe); };
  const w = zufall((q.x || 1) * 3.1 + (q.z || 2) * 1.7 + b * 5);
  // Eine Reihe Bücher auf einem Brett: von x0 bis x0 + breit, auf Höhe y, in der Tiefe z. luecke = [von, bis] bleibt frei.
  const buchReihe = (x0, y, z, breit, tief, hochMax, farben = RUECKEN, luecke = null) => {
    for (let x = x0; x < x0 + breit - 0.04; ) {
      const d = 0.03 + w() * 0.045, hb = hochMax * (0.68 + w() * 0.32);
      if (luecke && x + d > luecke[0] && x < luecke[1]) { x = luecke[1]; continue; }
      if (w() < 0.06 && x < x0 + breit - 0.3) { K(0.24, 0.05, tief * 0.8, x + 0.12, y + 0.025, z, farben[Math.floor(w() * farben.length)]); x += 0.26; continue; }       // ein liegendes Buch
      if (w() > 0.04) { const k = K(d - 0.004, hb, tief - w() * 0.06, x + d / 2, y + hb / 2, z, farben[Math.floor(w() * farben.length)]); if (w() < 0.08) k.rotation.z = 0.12; }
      x += d;
    }
  };
  const stuhl = (x, z, dreh, farbe = HOLZ, polster = '#6a1f22') => {       // Holzstuhl mit gepolsterter Sitzfläche und hoher Lehne
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = dreh; g.add(s);
    const k = (kb, kh, kt, px, py, pz, fa) => { const m = new THREE.Mesh(new THREE.BoxGeometry(kb, kh, kt), mat(fa)); m.position.set(px, py, pz); m.castShadow = true; s.add(m); };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k(0.04, 0.45, 0.04, sx * 0.19, 0.225, sz * 0.19, farbe);
    k(0.44, 0.05, 0.44, 0, 0.47, 0, farbe); k(0.38, 0.04, 0.38, 0, 0.51, 0.01, polster);
    for (const sx of [-1, 1]) k(0.04, 0.6, 0.04, sx * 0.19, 0.78, -0.2, farbe); k(0.42, 0.08, 0.04, 0, 1.05, -0.2, farbe); k(0.1, 0.4, 0.025, 0, 0.78, -0.2, farbe);
  };

  switch (q.form) {
    case 'buecherregal': {       // hohes Holzregal an der Wand, voller alter Bücher
      const n = Math.max(3, Math.round(h / 0.38)), tief = t;
      for (const sx of [-1, 1]) K(0.04, h, tief, sx * (b / 2 - 0.02), h / 2, 0, f);
      K(b, h, 0.02, 0, h / 2, -tief / 2 + 0.01, dunkel(f, 0.8)); K(b + 0.06, 0.08, tief + 0.04, 0, h + 0.04, 0, dunkel(f, 0.7)); K(b, 0.1, tief, 0, 0.05, 0, dunkel(f, 0.7));
      for (let i = 0; i < n; i++) { const y = 0.1 + i * (h - 0.14) / n; K(b - 0.06, 0.025, tief, 0, y, 0, f); buchReihe(-b / 2 + 0.05, y + 0.012, 0.02, b - 0.1, tief - 0.06, (h - 0.14) / n - 0.06); }
      if (q.schild) { K(0.3, 0.07, 0.01, 0, h - 0.12, tief / 2 + 0.005, PAPIER); }       // kleines Schild oben: das Fach (Seefahrt, Märchen …)
      break; }
    case 'raritaeten': {       // Glasschrank für die seltenen Bücher – das Schloss ist herausgebrochen, in der Mitte fehlt ein Buch
      K(b, 0.3, t, 0, 0.15, 0, f); K(b + 0.06, 0.1, t + 0.04, 0, h - 0.05, 0, dunkel(f, 0.7));
      for (const sx of [-1, 1]) K(0.05, h - 0.4, t, sx * (b / 2 - 0.025), 0.3 + (h - 0.4) / 2, 0, f);
      K(b, h - 0.4, 0.02, 0, 0.3 + (h - 0.4) / 2, -t / 2 + 0.01, '#3a1a14');
      for (let i = 0; i < 4; i++) { const y = 0.32 + i * (h - 0.42) / 4; K(b - 0.08, 0.02, t - 0.04, 0, y, 0, f);
        buchReihe(-b / 2 + 0.06, y + 0.01, 0, b - 0.12, t - 0.12, (h - 0.42) / 4 - 0.08, ['#4a1a14', '#3a2a1a', '#1f2a3a', '#5a3a1a', '#2a3a2a'], i === 2 ? [-0.1, 0.06] : null);
        for (let x = -b / 2 + 0.1; x < b / 2 - 0.1; x += 0.11) if (w() < 0.5) K(0.006, 0.02, 0.005, x, y + 0.12, t / 2 - 0.05, GOLD); }       // Goldschrift auf den Rücken
      K(0.1, 0.06, 0.01, -0.02, 0.32 + 2 * (h - 0.42) / 4 + 0.04, t / 2 - 0.06, WEISS);       // das Kärtchen in der Lücke
      for (const sx of [-1, 1]) { G(b / 2 - 0.05, h - 0.42, 0.015, sx * b / 4, 0.3 + (h - 0.42) / 2, t / 2 - 0.01); K(b / 2 - 0.05, 0.03, 0.02, sx * b / 4, h - 0.13, t / 2, f); K(b / 2 - 0.05, 0.03, 0.02, sx * b / 4, 0.31, t / 2, f); K(0.03, h - 0.42, 0.02, sx * (b / 2 - 0.035), 0.3 + (h - 0.42) / 2, t / 2, f); }
      const tuer = G(b / 2 - 0.05, h - 0.42, 0.015, b / 4 + 0.12, 0.3 + (h - 0.42) / 2, t / 2 + 0.22); tuer.rotation.y = -0.6;       // eine Tür steht offen
      K(0.04, 0.07, 0.02, 0.02, 1.05, t / 2 + 0.03, MESSING); K(0.05, 0.03, 0.04, 0.25, 0.02, t / 2 + 0.25, MESSING);       // Rest vom Schloss, das herausgebrochene Stück liegt am Boden
      break; }
    case 'ladentisch': {       // Ladentisch aus dunklem Holz, darauf eine alte Registrierkasse, eine Klingel, Packpapier
      K(b, h - 0.05, t, 0, (h - 0.05) / 2, 0, f); K(b + 0.08, 0.05, t + 0.08, 0, h - 0.025, 0, dunkel(f, 0.7));
      for (let x = -b / 2 + 0.3; x < b / 2 - 0.2; x += 0.55) K(0.4, h - 0.3, 0.01, x + 0.12, (h - 0.05) / 2, t / 2 + 0.005, dunkel(f, 0.85));       // Füllungen vorn
      const y = h;
      // die Registrierkasse aus Messing: Gehäuse, Tasten schräg, Anzeige oben, Kurbel an der Seite
      K(0.42, 0.22, 0.34, -b / 2 + 0.4, y + 0.11, -0.02, MESSING); const ta = K(0.38, 0.03, 0.18, -b / 2 + 0.4, y + 0.24, 0.08, '#8a6a2a'); ta.rotation.x = 0.5;
      for (let i = 0; i < 12; i++) R(0.012, 0.02, -b / 2 + 0.27 + (i % 4) * 0.085, y + 0.27 + Math.floor(i / 4) * 0.02, 0.06 + Math.floor(i / 4) * -0.035, WEISS, 'y', 0.012, 8);
      K(0.3, 0.1, 0.04, -b / 2 + 0.4, y + 0.38, -0.12, MESSING); K(0.22, 0.06, 0.01, -b / 2 + 0.4, y + 0.38, -0.098, '#2a2420');
      K(0.38, 0.06, 0.02, -b / 2 + 0.4, y + 0.04, 0.16, '#a07a2a'); R(0.015, 0.14, -b / 2 + 0.64, y + 0.14, -0.02, SCHWARZ, 'x'); S(0.025, -b / 2 + 0.72, y + 0.14, -0.02, '#6a1f22');
      R(0.05, 0.03, 0.1, y + 0.015, 0.1, MESSING, 'y', 0.05); S(0.04, 0.1, y + 0.04, 0.1, MESSING, 0.6); R(0.006, 0.03, 0.1, y + 0.08, 0.1, MESSING);       // Tischklingel
      K(0.5, 0.01, 0.4, b / 2 - 0.45, y + 0.005, -0.05, '#b89a6a'); R(0.04, 0.32, b / 2 - 0.2, y + 0.05, -0.12, '#b89a6a', 'z');       // Packpapier und Rolle
      for (let i = 0; i < 4; i++) K(0.22, 0.035, 0.3, 0.45, y + 0.02 + i * 0.035, -0.08, RUECKEN[i * 3 % RUECKEN.length]).rotation.y = (i - 1.5) * 0.08;       // ein Stapel Bücher, eingepackt zum Abholen
      K(0.12, 0.004, 0.08, -0.25, y + 0.003, 0.15, PAPIER);       // Quittungsblock
      break; }
    case 'buechertisch': {       // Tisch mitten im Laden: Bücherstapel, ein paar aufgeschlagen, ein Schildchen
      K(b, 0.05, t, 0, h - 0.025, 0, f); beine(b - 0.1, t - 0.1, h - 0.05, 0.06, dunkel(f, 0.7));
      for (let i = 0; i < 6; i++) { const x = -b / 2 + 0.25 + (i % 3) * (b - 0.5) / 2, z = (Math.floor(i / 3) - 0.5) * (t - 0.4), n = 2 + Math.floor(w() * 4);
        for (let j = 0; j < n; j++) K(0.22 + w() * 0.06, 0.035, 0.3, x + (w() - 0.5) * 0.03, h + 0.018 + j * 0.036, z, RUECKEN[Math.floor(w() * RUECKEN.length)]).rotation.y = (w() - 0.5) * 0.3; }
      for (const sx of [-1, 1]) { const k = K(0.2, 0.01, 0.28, sx * 0.12, h + 0.01, 0, PAPIER); k.rotation.z = sx * 0.12; }       // ein aufgeschlagenes Buch in der Mitte
      K(0.16, 0.09, 0.01, b / 2 - 0.15, h + 0.06, t / 2 - 0.05, WEISS).rotation.x = -0.3;
      break; }
    case 'buecherstapel': {       // drei Stapel Bücher auf dem Boden
      for (let s = 0; s < 3; s++) { const n = 4 + Math.floor(w() * 6), x = (s - 1) * 0.36, z = (w() - 0.5) * 0.2;
        for (let j = 0; j < n; j++) K(0.24 + w() * 0.08, 0.04, 0.3 + w() * 0.05, x + (w() - 0.5) * 0.04, 0.02 + j * 0.041, z, RUECKEN[Math.floor(w() * RUECKEN.length)]).rotation.y = (w() - 0.5) * 0.35; }
      break; }
    case 'lesesessel': {       // Ohrensessel aus grünem Leder
      const sf = q.farbe || '#2f4a3a';
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) R(0.03, 0.14, sx * 0.3, 0.07, sz * 0.28, HOLZ, 'y', 0.02);
      K(0.76, 0.22, 0.7, 0, 0.25, 0, sf); K(0.6, 0.1, 0.56, 0, 0.41, 0.05, dunkel(sf, 1.12));
      K(0.76, 0.75, 0.16, 0, 0.72, -0.28, sf);
      for (const sx of [-1, 1]) { K(0.12, 0.26, 0.6, sx * 0.33, 0.5, 0.02, sf); R(0.06, 0.6, sx * 0.33, 0.63, 0.02, sf, 'z'); K(0.12, 0.34, 0.2, sx * 0.32, 0.9, -0.24, sf); }       // Armlehnen und Ohren
      for (let i = 0; i < 5; i++) S(0.012, -0.24 + i * 0.12, 0.82, -0.195, MESSING);
      break; }
    case 'globus': {       // Globus auf einem Holzständer
      for (let i = 0; i < 3; i++) { const a = i * 2.09; K(0.04, 0.6, 0.04, Math.sin(a) * 0.14, 0.3, Math.cos(a) * 0.14, HOLZ).rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); }
      R(0.18, 0.04, 0, 0.62, 0, HOLZ, 'y', 0.18, 20);
      const kugel = new THREE.Group(); kugel.position.y = 0.9; kugel.rotation.z = 0.4; g.add(kugel);
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14), mat('#6a8aa0')); k.castShadow = true; kugel.add(k);
      for (const [la, lo, r] of [[0.5, 0.3, 0.12], [-0.4, 1.4, 0.1], [0.2, 2.6, 0.14], [0.9, 4, 0.08], [-0.2, 5, 0.09]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat('#c9b07a')); l.position.set(Math.cos(la) * Math.cos(lo) * 0.2, Math.sin(la) * 0.2, Math.cos(la) * Math.sin(lo) * 0.2); l.scale.set(1, 0.6, 1); kugel.add(l); }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.012, 6, 28), mat(MESSING)); ring.rotation.y = Math.PI / 2; kugel.add(ring);
      break; }
    case 'standuhr': {       // Standuhr mit Pendel hinter Glas
      K(0.5, 0.15, 0.32, 0, 0.075, 0, f); K(0.4, 1.4, 0.28, 0, 0.85, 0, f); K(0.5, 0.5, 0.32, 0, 1.8, 0, f); K(0.56, 0.08, 0.36, 0, 2.09, 0, dunkel(f, 0.7));
      G(0.3, 1.0, 0.01, 0, 0.9, 0.145); R(0.008, 0.8, 0, 1.0, 0.1, MESSING); R(0.07, 0.015, 0, 0.6, 0.1, MESSING, 'z', 0.07, 16);
      R(0.18, 0.02, 0, 1.8, 0.16, WEISS, 'z', 0.18, 24); T(0.18, 0.012, 0, 1.8, 0.17, MESSING);
      K(0.01, 0.12, 0.01, 0, 1.84, 0.175, SCHWARZ); K(0.09, 0.01, 0.01, 0.04, 1.8, 0.175, SCHWARZ);
      break; }
    case 'auslage': {       // niedriges Podest im Schaufenster: Bücher stehen aufgeklappt, eine Seekarte, ein Logbuch
      K(b, h, t, 0, h / 2, 0, '#6a1f22'); K(b + 0.04, 0.03, t + 0.04, 0, h + 0.015, 0, dunkel('#6a1f22', 0.7));
      for (let i = 0; i < 5; i++) { const x = -b / 2 + 0.25 + i * (b - 0.5) / 4, k = K(0.22, 0.3, 0.03, x, h + 0.15, (w() - 0.5) * 0.1, RUECKEN[(i * 4) % RUECKEN.length]); k.rotation.x = 0.25; k.rotation.y = (w() - 0.5) * 0.4; K(0.16, 0.003, 0.08, x, h + 0.33, 0.04, GOLD).rotation.x = 0.25; }
      K(0.5, 0.005, 0.35, 0, h + 0.005, t / 2 - 0.2, '#d9c69a').rotation.y = 0.2;       // Seekarte
      break; }
    case 'schreibtisch_alt': {       // schwerer Schreibtisch mit grüner Bankerlampe, Lupe, Papieren und einer Tasse Tee
      K(b, 0.06, t, 0, h - 0.03, 0, f); for (const sx of [-1, 1]) { K(0.42, h - 0.06, t - 0.06, sx * (b / 2 - 0.23), (h - 0.06) / 2, 0, f); for (let i = 0; i < 3; i++) { K(0.36, 0.2, 0.01, sx * (b / 2 - 0.23), 0.15 + i * 0.24, t / 2 - 0.02, dunkel(f, 0.85)); K(0.06, 0.02, 0.02, sx * (b / 2 - 0.23), 0.2 + i * 0.24, t / 2 - 0.005, MESSING); } }
      K(b * 0.6, 0.008, t * 0.6, 0, h + 0.004, 0.02, '#2f4a3a');       // grüne Schreibunterlage
      R(0.07, 0.02, -b / 2 + 0.25, h + 0.01, -t / 2 + 0.15, MESSING, 'y', 0.07); R(0.01, 0.3, -b / 2 + 0.25, h + 0.16, -t / 2 + 0.15, MESSING);
      { const s = R(0.06, 0.3, -b / 2 + 0.25, h + 0.33, -t / 2 + 0.25, '#1f5a3a', 'x', 0.06); s.material.emissive = new THREE.Color('#1f5a3a'); s.material.emissiveIntensity = 0.3; L(0.24, 0.02, 0.08, -b / 2 + 0.25, h + 0.28, -t / 2 + 0.25, '#fff3cf', '#ffd98a', 1.2).castShadow = false; }
      for (let i = 0; i < 3; i++) K(0.21, 0.004, 0.3, 0.1 + i * 0.04, h + 0.01 + i * 0.004, 0.05 + i * 0.02, PAPIER).rotation.y = (i - 1) * 0.2;
      T(0.04, 0.008, 0.35, h + 0.01, 0.1, MESSING).rotation.x = Math.PI / 2; K(0.012, 0.012, 0.1, 0.42, h + 0.01, 0.15, SCHWARZ).rotation.y = 0.8;       // Lupe
      R(0.04, 0.07, b / 2 - 0.25, h + 0.035, 0.05, WEISS, 'y', 0.035); R(0.065, 0.008, b / 2 - 0.25, h + 0.004, 0.05, WEISS); R(0.032, 0.002, b / 2 - 0.25, h + 0.068, 0.05, '#7a4a2a');       // Teetasse
      for (let i = 0; i < 4; i++) K(0.2, 0.035, 0.28, b / 2 - 0.3, h + 0.02 + i * 0.036, -t / 2 + 0.2, RUECKEN[(i * 5) % RUECKEN.length]).rotation.y = i * 0.1;
      break; }
    case 'buchpresse': {       // Werktisch mit einer Buchpresse aus Gusseisen
      K(b, 0.05, t, 0, 0.9, 0, HOLZ_HELL); beine(b - 0.08, t - 0.08, 0.88, 0.06, dunkel(HOLZ_HELL, 0.7));
      K(0.5, 0.05, 0.4, -0.1, 0.95, 0, EISEN); for (const sx of [-1, 1]) K(0.05, 0.5, 0.05, -0.1 + sx * 0.22, 1.2, 0, EISEN); K(0.5, 0.06, 0.1, -0.1, 1.45, 0, EISEN);
      R(0.02, 0.45, -0.1, 1.25, 0, STAHL); K(0.42, 0.04, 0.34, -0.1, 1.1, 0, EISEN); R(0.012, 0.36, -0.1, 1.5, 0, EISEN, 'x');
      K(0.3, 0.08, 0.3, -0.1, 1.01, 0, '#6a1f22');       // ein Buch, das gerade geklebt wird
      R(0.05, 0.08, b / 2 - 0.2, 0.96, 0.1, '#e8e0c8', 'y', 0.05); R(0.008, 0.2, b / 2 - 0.15, 1.02, -0.1, HOLZ_HELL).rotation.z = 0.4;       // Leimtopf und Pinsel
      break; }
    case 'tresor': {       // kleiner Tresor mit Drehrad
      K(b, h, t, 0, h / 2, 0, '#4a5058'); K(b - 0.08, h - 0.08, 0.02, 0, h / 2, t / 2 + 0.005, '#5a6068');
      R(0.07, 0.03, 0.05, h / 2 + 0.05, t / 2 + 0.02, '#c9ced4', 'z', 0.07, 18); K(0.12, 0.03, 0.03, 0.05, h / 2 - 0.12, t / 2 + 0.02, '#c9ced4');
      for (const sy of [0.2, h - 0.2]) K(0.04, 0.1, 0.03, -b / 2 + 0.06, sy, t / 2 + 0.02, '#2a2e33');
      break; }
    case 'karteischrank': {       // Karteischrank mit vielen kleinen Schubladen
      K(b, h, t, 0, h / 2, 0, f);
      const sp = Math.max(2, Math.round(b / 0.32)), ze = Math.max(3, Math.round(h / 0.2));
      for (let i = 0; i < sp; i++) for (let j = 0; j < ze; j++) { const x = -b / 2 + (i + 0.5) * b / sp, y = (j + 0.5) * h / ze; K(b / sp - 0.03, h / ze - 0.03, 0.01, x, y, t / 2 + 0.005, dunkel(f, 1.12)); K(0.06, 0.015, 0.02, x, y - 0.02, t / 2 + 0.015, MESSING); K(0.05, 0.025, 0.005, x, y + 0.03, t / 2 + 0.012, WEISS); }
      break; }
    case 'scherben': {       // Glassplitter auf dem Boden
      for (let i = 0; i < 26; i++) { const k = G(0.03 + w() * 0.09, 0.006, 0.02 + w() * 0.07, (w() - 0.5) * b, 0.012, (w() - 0.5) * (t || b), '#e8f6ff', 0.55); k.rotation.y = w() * 3; }
      break; }
    case 'buecherkarren': {       // Holzkarren mit Büchern zum Stöbern, vor dem Laden
      K(b, 0.06, t, 0, 0.65, 0, f); for (const sx of [-1, 1]) K(b, 0.25, 0.03, 0, 0.8, sx * (t / 2 - 0.015), f); for (const sx of [-1, 1]) K(0.03, 0.25, t, sx * (b / 2 - 0.015), 0.8, 0, f);
      for (const sx of [-1, 1]) { R(0.3, 0.05, sx * (b / 2 - 0.25), 0.3, t / 2 + 0.05, '#3a2a1a', 'z', 0.3, 18); R(0.03, 0.06, sx * (b / 2 - 0.25), 0.3, t / 2 + 0.06, MESSING, 'z'); }
      K(0.06, 0.65, 0.06, -b / 2 + 0.05, 0.32, -t / 2 + 0.05, f); K(0.06, 0.65, 0.06, b / 2 - 0.05, 0.32, -t / 2 + 0.05, f);
      for (let r = 0; r < 2; r++) buchReihe(-b / 2 + 0.06, 0.68, (r - 0.5) * (t / 2), b - 0.12, t / 2 - 0.05, 0.26);
      K(0.3, 0.16, 0.01, 0, 1.0, t / 2 + 0.01, WEISS);       // Schild „Jedes Buch 1 €“
      break; }
    case 'schliessfaecher': {       // Schließfächer am Busbahnhof: Blechschränke mit vielen kleinen Türen, Schlüssel und Nummernschild
      K(b, h, t, 0, h / 2 + 0.08, 0, f); K(b + 0.04, 0.08, t + 0.04, 0, 0.04, 0, STAHL); K(b + 0.06, 0.05, t + 0.06, 0, h + 0.105, 0, dunkel(f, 0.8));
      const sp = Math.max(2, Math.round(b / 0.52)), ze = Math.max(2, Math.round(h / 0.46));
      for (let i = 0; i < sp; i++) for (let j = 0; j < ze; j++) {
        const x = -b / 2 + (i + 0.5) * b / sp, y = 0.08 + (j + 0.5) * h / ze, tb = b / sp - 0.035, th = h / ze - 0.035;
        K(tb, th, 0.012, x, y, t / 2 + 0.006, dunkel(f, j % 2 ? 1.08 : 1.02));       // die Tür
        for (let k = 0; k < 3; k++) K(tb * 0.6, 0.008, 0.004, x, y - th / 2 + 0.06 + k * 0.025, t / 2 + 0.014, dunkel(f, 0.75));       // Lüftungsschlitze unten
        R(0.022, 0.02, x + tb / 2 - 0.07, y + 0.05, t / 2 + 0.02, MESSING, 'z');       // Schloss mit Schlüssel
        K(0.012, 0.05, 0.012, x + tb / 2 - 0.07, y + 0.05, t / 2 + 0.035, MESSING);
        K(0.1, 0.05, 0.004, x - tb / 2 + 0.09, y + th / 2 - 0.06, t / 2 + 0.014, WEISS);       // Nummernschild
      }
      K(0.5, 0.3, 0.01, -b / 2 + 0.3, h + 0.33, t / 2 - 0.05, '#f2c230'); K(0.4, 0.06, 0.004, -b / 2 + 0.3, h + 0.36, t / 2 - 0.04, SCHWARZ);       // gelbes Schild „Schließfächer“
      break; }
    case 'gildetafel': {       // lange Tafel der Gilde mit Läufer, Kerzenleuchtern und Stühlen rundherum (die Länge ist b)
      K(b, 0.07, t, 0, 0.76, 0, f); K(b - 0.3, 0.1, t - 0.25, 0, 0.67, 0, dunkel(f, 0.8));
      for (let x = -b / 2 + 0.25; x <= b / 2 - 0.2; x += (b - 0.5) / 3) for (const sz of [-1, 1]) K(0.1, 0.72, 0.1, x, 0.36, sz * (t / 2 - 0.15), dunkel(f, 0.7));
      K(b - 0.6, 0.006, 0.4, 0, 0.8, 0, '#1f3a5a'); K(b - 0.6, 0.007, 0.06, 0, 0.801, 0, GOLD);       // blauer Läufer mit Goldstreifen
      for (const x of [-b / 4, b / 4]) { R(0.06, 0.03, x, 0.81, 0, SILBER); R(0.015, 0.25, x, 0.94, 0, SILBER); for (const sx of [-1, 0, 1]) { R(0.02, 0.18, x + sx * 0.1, 1.15, 0, WEISS); L(0.012, 0.03, 0.012, x + sx * 0.1, 1.255, 0, '#fff0c0', '#ffcc66', 1.2).castShadow = false; } K(0.22, 0.015, 0.015, x, 1.06, 0, SILBER); }
      const n = Math.max(2, Math.round((b - 0.6) / 0.75));
      for (let i = 0; i < n; i++) { const x = -b / 2 + 0.3 + (i + 0.5) * (b - 0.6) / n; for (const sz of [-1, 1]) { stuhl(x, sz * (t / 2 + 0.3), sz > 0 ? Math.PI : 0); K(0.24, 0.01, 0.24, x, 0.805, sz * (t / 2 - 0.25), WEISS); } }
      stuhl(-b / 2 - 0.35, 0, Math.PI / 2, f, '#1f3a5a'); stuhl(b / 2 + 0.35, 0, -Math.PI / 2, f, '#1f3a5a');       // an den Kopfenden: die Stühle des Gildemeisters und seines Stellvertreters
      break; }
    case 'kamin': {       // Kamin aus Backstein mit Sims, Glut und einer Schiffsuhr obendrauf
      K(b, h, t, 0, h / 2, 0, ZIEGEL); K(b + 0.14, 0.08, t + 0.12, 0, h + 0.04, 0.02, dunkel(HOLZ, 0.9));
      K(b - 0.6, h * 0.55, 0.05, 0, h * 0.28, t / 2 - 0.02, '#1a1614'); K(b - 0.5, 0.08, t, 0, h * 0.58, 0.02, '#a8a090');
      for (let i = 0; i < 3; i++) R(0.05, 0.5, (i - 1) * 0.12, 0.1, t / 2 - 0.15, '#4a3020', 'x').rotation.y = (i - 1) * 0.3;
      L(0.5, 0.04, 0.2, 0, 0.07, t / 2 - 0.15, '#c04a1a', '#ff6a20', 1.0).castShadow = false;
      K(b + 0.4, 0.1, 0.3, 0, -0.05 + 0.05, t / 2 + 0.15, '#6a6a68');       // Steinplatte davor
      K(0.28, 0.22, 0.12, 0, h + 0.19, 0, HOLZ); R(0.08, 0.02, 0, h + 0.2, 0.07, WEISS, 'z', 0.08, 18); T(0.08, 0.01, 0, h + 0.2, 0.075, MESSING);       // Schiffsuhr
      for (const sx of [-1, 1]) { R(0.04, 0.2, sx * (b / 2 - 0.15), h + 0.18, 0, MESSING); L(0.015, 0.03, 0.015, sx * (b / 2 - 0.15), h + 0.3, 0, '#fff0c0', '#ffcc66', 1).castShadow = false; }
      break; }
    case 'silberschrank': {       // Glasvitrine mit dem Silber vom Stiftungsfest: Pokale, Schalen, Becher – alles noch da
      K(b, 0.35, t, 0, 0.175, 0, f); K(b + 0.04, 0.1, t + 0.04, 0, h - 0.05, 0, dunkel(f, 0.7)); G(b - 0.04, h - 0.45, t - 0.04, 0, 0.35 + (h - 0.45) / 2, 0);
      K(b - 0.04, h - 0.45, 0.02, 0, 0.35 + (h - 0.45) / 2, -t / 2 + 0.02, '#1f2a4a');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(0.03, h - 0.45, 0.03, sx * (b / 2 - 0.02), 0.35 + (h - 0.45) / 2, sz * (t / 2 - 0.02), dunkel(f, 0.7));
      for (const [j, y] of [[0, 0.37], [1, 0.85], [2, 1.32]]) { G(b - 0.06, 0.015, t - 0.08, 0, y, 0, '#e8f6ff', 0.4);
        for (let i = 0; i < 3; i++) { const x = (i - 1) * b * 0.28;
          if ((i + j) % 3 === 0) { R(0.05, 0.03, x, y + 0.02, 0, SILBER); R(0.012, 0.12, x, y + 0.09, 0, SILBER); R(0.04, 0.12, x, y + 0.21, 0, SILBER, 'y', 0.08); T(0.04, 0.008, x + 0.08, y + 0.22, 0, SILBER).rotation.y = Math.PI / 2; }       // Pokal
          else if ((i + j) % 3 === 1) { const s = R(0.13, 0.015, x, y + 0.14, -0.05, SILBER, 'z', 0.13, 20); s.rotation.x = Math.PI / 2 - 0.25; }       // Schale, aufgestellt
          else { R(0.04, 0.12, x, y + 0.07, 0, SILBER, 'y', 0.045); R(0.035, 0.12, x + 0.09, y + 0.07, 0.04, SILBER, 'y', 0.04); } } }
      break; }
    case 'archivschrank': {       // hoher Schrank mit Glastüren: lauter gleich dicke Bände der Gilde, einer fehlt
      K(b, h, t, 0, h / 2, -0.02, dunkel(f, 0.85)); K(b + 0.08, 0.1, t + 0.04, 0, h + 0.05, 0, dunkel(f, 0.7));
      const n = 5;
      for (let i = 0; i < n; i++) { const y = 0.1 + i * (h - 0.15) / n; K(b - 0.08, 0.03, t - 0.04, 0, y, 0.01, f);
        const dick = 0.075, hb = (h - 0.15) / n - 0.08;
        for (let x = -b / 2 + 0.08, k = 0; x < b / 2 - 0.1; x += dick, k++) {
          if (i === 2 && q.luecke !== undefined && Math.abs(x - q.luecke) < dick * 0.6) { K(0.06, 0.04, 0.005, x + dick / 2, y + 0.04, t / 2 - 0.05, WEISS); continue; }       // hier stand es: nur ein Zettel liegt da
          K(dick - 0.006, hb, t - 0.14, x + dick / 2, y + 0.015 + hb / 2, 0, i === 2 ? '#3a2014' : ['#3a2014', '#2a1a10', '#4a2a18'][k % 3]);
          K(dick - 0.03, 0.02, 0.005, x + dick / 2, y + hb * 0.7, t / 2 - 0.07, GOLD); } }
      for (const sx of [-1, 1]) { G(b / 2 - 0.05, h - 0.2, 0.015, sx * b / 4, h / 2, t / 2 - 0.01); K(0.03, h - 0.2, 0.02, sx * (b / 2 - 0.03), h / 2, t / 2, f); K(0.02, 0.06, 0.02, sx * 0.04, h / 2, t / 2 + 0.01, MESSING); }
      break; }
    case 'treppe': {       // Holztreppe nach oben mit Geländer (steigt nach hinten an, die Länge ist t)
      const n = Math.max(6, Math.round(t / 0.28)), stufe = t / n, steig = 2.6 / n;
      for (let i = 0; i < n; i++) { K(b, steig * (i + 1), stufe, 0, steig * (i + 1) / 2, t / 2 - (i + 0.5) * stufe, i % 2 ? f : dunkel(f, 0.92)); K(b + 0.02, 0.025, stufe + 0.02, 0, steig * (i + 1) + 0.01, t / 2 - (i + 0.5) * stufe, dunkel(f, 0.7)); }
      for (let i = 0; i < n; i += 2) K(0.03, 0.85, 0.03, -b / 2 + 0.03, steig * (i + 1) + 0.42, t / 2 - (i + 0.5) * stufe, '#3a2a1a');
      { const lauf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, Math.hypot(t, 2.6)), mat('#3a2a1a')); lauf.position.set(-b / 2 + 0.03, 1.3 + 0.88, 0); lauf.rotation.x = Math.atan2(2.6, t); lauf.castShadow = true; g.add(lauf); }
      R(0.05, 1.0, -b / 2 + 0.03, 0.5, t / 2 - 0.05, '#3a2a1a'); S(0.06, -b / 2 + 0.03, 1.05, t / 2 - 0.05, MESSING);       // Pfosten mit Messingknauf
      break; }
    case 'fahne': {       // Gildefahne an einer Stange im Ständer: blau mit weißem Anker
      R(0.18, 0.08, 0, 0.04, 0, '#3a2a1a'); R(0.02, 2.4, 0, 1.2, 0, HOLZ); S(0.04, 0, 2.42, 0, GOLD);
      K(0.8, 1.0, 0.01, 0.41, 1.85, 0, '#1f3a6a'); K(0.8, 0.06, 0.012, 0.41, 1.38, 0, GOLD);
      K(0.05, 0.4, 0.014, 0.41, 1.88, 0, WEISS); K(0.24, 0.04, 0.014, 0.41, 2.02, 0, WEISS); T(0.12, 0.022, 0.41, 1.72, 0, WEISS, Math.PI).rotation.z = Math.PI;       // der Anker
      break; }
    case 'gildetruhe': {       // schwere Truhe mit Eisenbändern und Schloss
      K(b, h * 0.75, t, 0, h * 0.375, 0, f); K(b + 0.02, h * 0.15, t - 0.08, 0, h * 0.82, 0, f); K(b + 0.02, h * 0.08, t - 0.3, 0, h * 0.93, 0, f);       // Kasten und gewölbter Deckel
      for (const x of [-b / 2 + 0.12, 0, b / 2 - 0.12]) K(0.06, h * 0.76, t + 0.02, x, h * 0.38, 0, EISEN);
      K(0.12, 0.14, 0.03, 0, h * 0.6, t / 2 + 0.02, MESSING);
      break; }
    case 'kronleuchter': {       // Leuchter aus Messing mit Kerzen; hängt über der Tafel (q.y = Höhe)
      const y = q.y || 2.4;
      T(0.5, 0.025, 0, y, 0, MESSING).rotation.x = Math.PI / 2; S(0.08, 0, y, 0, MESSING); R(0.012, 0.6, 0, y + 0.3, 0, MESSING);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5; R(0.02, 0.14, x, y + 0.08, z, WEISS); L(0.012, 0.03, 0.012, x, y + 0.17, z, '#fff0c0', '#ffcc66', 1.4).castShadow = false; }
      g.traverse(m => { if (m.isMesh) m.castShadow = false; });
      break; }
    case 'kartentisch': {       // Kartentisch: eine Seekarte unter Glas, Zirkel, Lineal, Kompass
      K(b, 0.06, t, 0, h - 0.03, 0, f); beine(b - 0.1, t - 0.1, h - 0.06, 0.08, dunkel(f, 0.7)); K(b - 0.2, 0.1, t - 0.2, 0, h - 0.12, 0, dunkel(f, 0.85));
      K(b - 0.2, 0.005, t - 0.2, 0, h + 0.003, 0, '#d9c69a'); K((b - 0.2) * 0.35, 0.006, t - 0.2, -(b - 0.2) * 0.32, h + 0.004, 0, '#8ab0c0');       // Land und Meer
      for (let i = 0; i < 6; i++) K(0.008, 0.007, t - 0.25, -b / 2 + 0.2 + i * (b - 0.4) / 5, h + 0.005, 0, '#b8a478');
      G(b - 0.16, 0.01, t - 0.16, 0, h + 0.012, 0, '#e8f6ff', 0.25);
      K(0.5, 0.01, 0.05, 0.1, h + 0.02, 0.15, '#c9b48a').rotation.y = 0.4; for (const sx of [-1, 1]) K(0.008, 0.008, 0.16, 0.35 + sx * 0.03, h + 0.02, -0.15, MESSING).rotation.y = sx * 0.2;
      R(0.08, 0.04, -b / 2 + 0.3, h + 0.03, -t / 2 + 0.25, MESSING, 'y', 0.08, 18); R(0.065, 0.005, -b / 2 + 0.3, h + 0.052, -t / 2 + 0.25, WEISS, 'y', 0.065, 18);
      break; }
    case 'knotentafel': {       // Tafel an der Wand mit Seemannsknoten (Mitte im Nullpunkt, Höhe y)
      const y = q.y || 1.0, hb = q.hoch || 0.8;
      K(b, hb, 0.04, 0, y, 0, HOLZ); K(b - 0.08, hb - 0.08, 0.01, 0, y, 0.025, '#2f4a3a');
      for (let i = 0; i < 8; i++) { const x = -b / 2 + 0.2 + (i % 4) * (b - 0.4) / 3, yy = y + (i < 4 ? 0.16 : -0.16); K(0.02, 0.2, 0.02, x, yy, 0.04, '#d9c69a'); T(0.04, 0.012, x, yy - 0.02, 0.05, '#d9c69a').rotation.y = i * 0.5; S(0.03, x, yy + 0.05, 0.05, '#c9b48a'); }
      K(b * 0.5, 0.06, 0.01, 0, y + hb / 2 - 0.07, 0.032, PAPIER);
      break; }
    case 'fernrohr': {       // Fernrohr aus Messing auf einem Dreibein
      for (let i = 0; i < 3; i++) { const a = i * 2.09; const k = K(0.03, 1.2, 0.03, Math.sin(a) * 0.2, 0.6, Math.cos(a) * 0.2, HOLZ); k.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); }
      const r = R(0.045, 0.9, 0, 1.25, 0.1, MESSING, 'z', 0.06); r.rotation.x = Math.PI / 2 - 0.25; R(0.07, 0.08, 0, 1.36, 0.52, MESSING, 'z').rotation.x = Math.PI / 2 - 0.25;
      break; }
    case 'beet_weich': {       // Blumenbeet mit weicher Erde: an den Rändern Büsche, in der Mitte zertrampelt
      K(b, 0.12, t, 0, 0.06, 0, '#9a968c'); K(b - 0.16, 0.13, t - 0.16, 0, 0.07, 0, '#4a3624');
      for (let i = 0; i < 9; i++) { const x = (w() - 0.5) * (b - 0.5), z = (w() - 0.5) * (t - 0.5); if (Math.abs(x) < b * 0.18) continue; const r = 0.18 + w() * 0.14; S(r, x, 0.13 + r * 0.6, z, ['#3f7a3a', '#4f8a3f', '#356b34'][i % 3], 0.8); if (w() > 0.5) S(0.05, x + 0.08, 0.15 + r * 1.2, z, ['#e8c84a', '#d86a8a', '#f2f2f2'][i % 3]); }
      for (let i = 0; i < 4; i++) { const k = K(0.1, 0.05, 0.03, (w() - 0.5) * 0.4, 0.15, (w() - 0.5) * 0.4, '#3f7a3a'); k.rotation.set(1.3, w() * 3, 0); }       // abgeknickte Stängel
      break; }
    case 'teetisch': {       // kleiner Tisch mit Teekanne, Tassen und Keksdose
      K(b, 0.04, t, 0, h - 0.02, 0, f); beine(b - 0.08, t - 0.08, h - 0.04, 0.05, dunkel(f, 0.7));
      S(0.09, 0, h + 0.08, 0, WEISS, 0.85); R(0.02, 0.1, 0.1, h + 0.08, 0, WEISS, 'x', 0.01); T(0.05, 0.01, -0.09, h + 0.09, 0, WEISS).rotation.y = Math.PI / 2;
      for (const sx of [-1, 1]) { R(0.035, 0.06, sx * 0.25, h + 0.03, 0.1, '#1f3a6a', 'y', 0.03); R(0.06, 0.008, sx * 0.25, h + 0.004, 0.1, WEISS); }
      R(0.08, 0.1, 0.15, h + 0.05, -0.15, '#a3262a', 'y', 0.08, 16);
      break; }
    case 'erdkruemel': {       // ein paar Krümel Erde auf dem Boden
      for (let i = 0; i < 14; i++) K(0.02 + w() * 0.04, 0.012, 0.02 + w() * 0.04, (w() - 0.5) * b, 0.012, (w() - 0.5) * b, '#3a2a1a').castShadow = false;
      break; }
  }
  return g;
}
