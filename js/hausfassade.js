// Blaulicht über Möwenbrück – die neuen Häuser: Fassaden, die auch aus der Nähe scharf sind und echte Tiefe haben.
//
// Früher war eine Hauswand ein aufgemaltes Bild (4 Fenster in 512 Bildpunkten) – aus der Nähe verschwommen und ganz flach.
// Jetzt gibt es EIN Material für alle Häuser. Die Grafikkarte setzt jede Wand selbst zusammen:
//  - die Wand (Backstein, Putz oder Sandstein) in richtiger Größe, ein Ziegel ist etwa 24 cm breit,
//  - in jedes Feld (etwa 3 m breit, ein Stockwerk hoch) ein Fenster, eine Tür oder ein Schaufenster aus dem Bilderbogen,
//  - und sie rechnet aus, dass dieses Fenster ein paar Zentimeter tief in der Mauer sitzt: Schaut man schräg, sieht man
//    die Kante der Mauer, und die Kante wirft einen Schatten auf das Glas. Das kostet kein einziges Dreieck.
// Was wirklich hervorsteht (Stufen, Markisen, Dachrinnen, Gauben, Balkone, Ladenschilder), baut hausDetails aus einfachen
// Formen. Diese Kleinteile sind in Kästchen von ZELLE Metern geteilt und werden nur in der Nähe gezeichnet.
import * as THREE from 'three';
import { wuerfel } from './stadtplan.js';
import { wandBilder } from './bilder.js';
import { NAMEN, wahrzeichenArt, wahrzeichen } from './wahrzeichen.js';

export const FELD = 3, STOCK = 3.05, EG = 3.5;
export const ZELLE = 120, DETAIL_WEIT = 170;      // Kleinteile: Kästchen in Metern, und bis zu welcher Entfernung man sie sieht
// ?altehaeuser in der Adresse zeigt zum Vergleich die alten Häuser
export const NEUE_HAEUSER = typeof location === 'undefined' || !/altehaeuser/.test(location.search);

// ---- Die Stile. wand: 0 Backstein, 1 Putz, 2 Sandstein, 3 Blech. farbe = Grundfarbe der Wand, rahmen = Fensterrahmen, sturz = Stein über und unter dem Fenster
export const STILE = {
  backstein: { nr: 0, wand: 0, farbe: '#a9553c', rahmen: '#f4f1ea', sturz: '#d3c6b2' },
  dunkel: { nr: 1, wand: 0, farbe: '#824337', rahmen: '#efe9dc', sturz: '#c4b49e' },
  klinker: { nr: 2, wand: 0, farbe: '#d6cbbd', rahmen: '#3d4a57', sturz: '#a79c8e' },
  speicher: { nr: 3, wand: 0, farbe: '#8f4a37', rahmen: '#35614b', sturz: '#cdbd9d' },
  putz: { nr: 4, wand: 1, farbe: '#f4f0e8', rahmen: '#ffffff', sturz: '#e9e4d8' },
  sandstein: { nr: 5, wand: 2, farbe: '#e2d4b4', rahmen: '#f4eedd', sturz: '#cbbb96' },
  modern: { nr: 6, wand: 1, farbe: '#eceeee', rahmen: '#3a434b', sturz: '#b9bfc3' },
  halle: { nr: 7, wand: 3, farbe: '#e6eaec', rahmen: '#55606a', sturz: '#b9bfc3' },
};
export const ART = { og: 0, wohn: 1, laden: 2, tor: 3, glatt: 4, seite: 5 };      // og = Obergeschoss, glatt = ohne Fenster (Giebel), seite = Erdgeschoss ohne Tür

// ---------------------------------------------------------------------------------------------
// Der Bilderbogen: 8 × 2 Felder mit Fenstern, Türen und Schaufenstern. Zwei Bilder:
// farbe = wie es aussieht; maske = rot: hier ist Glas (spiegelt den Himmel), grün: hier brennt abends Licht, blau: Rahmen (bekommt die Farbe des Hauses)
// ---------------------------------------------------------------------------------------------
const FB = 256, FH = 512;
function bogen() {
  const neu = () => { const c = document.createElement('canvas'); c.width = FB * 8; c.height = FH * 2; return [c, c.getContext('2d')]; };
  const [cf, F] = neu(), [cm, M] = neu(), w = wuerfel(2024);
  F.fillStyle = '#ffffff'; F.fillRect(0, 0, cf.width, cf.height); M.fillStyle = '#0000ff'; M.fillRect(0, 0, cm.width, cm.height);
  let ox = 0, oy = 0;
  const feld = nr => { ox = nr % 8 * FB; oy = Math.floor(nr / 8) * FH; };
  const rf = (x, y, b, h, f) => { F.fillStyle = f; F.fillRect(ox + x, oy + y, b, h); }, rm = (x, y, b, h, f) => { M.fillStyle = f; M.fillRect(ox + x, oy + y, b, h); };
  // Glasscheibe: dunkler Raum dahinter, oben heller Schatten vom Rahmen
  const glas = (x, y, b, h) => { const g = F.createLinearGradient(0, oy + y, 0, oy + y + h); g.addColorStop(0, '#141c24'); g.addColorStop(0.5, '#26333e'); g.addColorStop(1, '#1b252d'); F.fillStyle = g; F.fillRect(ox + x, oy + y, b, h); rm(x, y, b, h, '#ffff00'); };
  // Sprosse: heller Balken mit Licht- und Schattenkante
  const balken = (x, y, b, h) => { rf(x, y, b, h, '#f2f2f2'); rm(x, y, b, h, '#0000ff'); if (b > h) { rf(x, y, b, 2, '#ffffff'); rf(x, y + h - 3, b, 3, '#a9a9a9'); } else { rf(x, y, 2, h, '#ffffff'); rf(x + b - 3, y, 3, h, '#b4b4b4'); } };
  const stoff = (x, y, b, h, f, falten) => { for (let i = 0; i < b; i++) { const s = 0.8 + 0.2 * Math.sin(i * falten + x); F.fillStyle = f; F.globalAlpha = 1; F.fillRect(ox + x + i, oy + y, 1, h); F.fillStyle = `rgba(0,0,0,${(1 - s) * 0.9})`; F.fillRect(ox + x + i, oy + y, 1, h); } rm(x, y, b, h, '#40ff00'); };
  const rahmen = (dick) => { rf(0, 0, FB, FH, '#ededed'); rm(0, 0, FB, FH, '#0000ff'); rf(0, 0, FB, 3, '#ffffff'); rf(0, FH - 5, FB, 5, '#9c9c9c'); rf(dick - 4, dick - 4, FB - 2 * dick + 8, FH - 2 * dick + 8, '#b9b9b9'); };
  // 0–3: Sprossenfenster (oben ein Oberlicht, unten zwei Flügel) mit verschiedenen Vorhängen
  for (let n = 0; n < 4; n++) {
    feld(n); rahmen(20); glas(20, 20, 216, 472);
    if (n === 0) { stoff(20, 20, 52, 472, '#efe8d8', 0.45); stoff(184, 20, 52, 472, '#efe8d8', 0.45); }
    if (n === 1) { stoff(20, 170, 216, 200, '#f6f3ea', 0.3); }
    if (n === 2) { rf(20, 20, 216, 210, '#d9cfb8'); rm(20, 20, 216, 210, '#20ff00'); for (let y = 30; y < 230; y += 14) rf(20, y, 216, 2, '#b4a88e'); }
    if (n === 3) { for (let i = 0; i < 26; i++) { F.fillStyle = ['#3f6b3a', '#4f7f45', '#2f5530'][i % 3]; F.beginPath(); F.ellipse(ox + 60 + w() * 130, oy + 370 + w() * 80, 14, 7, w() * 3, 0, 7); F.fill(); } rf(70, 440, 50, 52, '#a5533a'); rf(150, 446, 44, 46, '#d8d3c6'); }
    balken(119, 150, 18, 342); balken(20, 140, 216, 18); if (n % 2 === 0) balken(20, 310, 216, 9);
    for (const x of [112, 137]) rf(x, 330, 6, 22, '#8d8d8d');       // die Griffe
  }
  // 4, 5: breites modernes Fenster mit drei Scheiben (einmal mit Rollo)
  for (const n of [4, 5]) { feld(n); rahmen(9); glas(9, 16, 238, 480); if (n === 5) { rf(9, 16, 156, 230, '#cfd3d4'); rm(9, 16, 156, 230, '#20ff00'); for (let y = 30; y < 246; y += 16) rf(9, y, 156, 3, '#a9aeb0'); } else stoff(170, 16, 70, 480, '#dfe3e2', 0.35); balken(84, 0, 6, FH); balken(166, 0, 6, FH); }
  // 6: kleines Speicherfenster mit vielen Eisensprossen
  feld(6); rahmen(16); glas(16, 16, 224, 480); for (const x of [68, 124, 180]) balken(x, 16, 8, 480); for (const y of [100, 190, 280, 370]) balken(16, y, 224, 8);
  // 7: Ladeluke aus Brettern
  feld(7); rm(0, 0, FB, FH, '#0000ff'); for (let x = 0; x < FB; x += 32) { const v = 200 + Math.floor(w() * 45); rf(x, 0, 32, FH, `rgb(${v},${v},${v})`); rf(x, 0, 2, FH, '#6a6a6a'); } rf(126, 0, 5, FH, '#444'); for (const y of [70, 410]) { rf(8, y, 104, 14, '#3a3a3a'); rf(144, y, 104, 14, '#3a3a3a'); rm(8, y, 104, 14, '#000'); rm(144, y, 104, 14, '#000'); }
  // 8–10: Haustüren mit Kassetten, Oberlicht, Klinke, Briefschlitz
  [['#6b4227', '#4e2f1b'], ['#2f4f6a', '#223a4f'], ['#3b5f46', '#2a4533']].forEach(([f, d], n) => { feld(8 + n); rf(0, 0, FB, FH, '#e9e6df'); rm(0, 0, FB, FH, '#0000ff');
    glas(24, 22, 208, 74); balken(124, 22, 8, 74); rf(22, 110, 212, 402, f); rm(22, 110, 212, 402, '#000000');
    const kass = (x, y, b, h) => { rf(x, y, b, h, d); rf(x + 5, y + 5, b - 5, h - 5, f); F.fillStyle = 'rgba(255,255,255,0.16)'; F.fillRect(ox + x + 5, oy + y + h - 5, b - 5, 5); F.fillRect(ox + x + b - 5, oy + y + 5, 5, h - 5); };
    if (n === 1) { kass(50, 140, 156, 150); glas(62, 152, 132, 126); } else { kass(48, 136, 70, 160); kass(138, 136, 70, 160); }
    kass(48, 330, 70, 150); kass(138, 330, 70, 150); rf(92, 306, 72, 14, '#c9a24a'); rf(212, 300, 10, 34, '#d9b860'); rf(196, 306, 24, 7, '#d9b860'); rf(22, 496, 212, 16, '#8a8272'); });
  // 11: Ladentür mit viel Glas
  feld(11); rahmen(22); glas(22, 22, 212, 80); glas(44, 128, 168, 340); balken(22, 102, 212, 16); rf(196, 250, 9, 90, '#c9c9c9'); rm(196, 250, 9, 90, '#000'); rf(70, 210, 90, 56, '#f4efe2'); rm(70, 210, 90, 56, '#00a000'); F.fillStyle = '#7a2f2a'; F.font = '700 26px Arial'; F.textAlign = 'center'; F.fillText('OFFEN', ox + 115, oy + 247);
  // 12, 13: Schaufenster mit Auslage
  for (const n of [12, 13]) { feld(n); rahmen(10); glas(10, 14, 236, 440); rf(0, 454, FB, 58, '#dcdcdc'); rf(10, 466, 236, 34, '#c4c4c4');
    const waerme = F.createLinearGradient(0, oy + 14, 0, oy + 454); waerme.addColorStop(0, 'rgba(190,160,110,0.55)'); waerme.addColorStop(1, 'rgba(90,70,50,0.35)'); F.fillStyle = waerme; F.fillRect(ox + 10, oy + 14, 236, 440);
    rf(10, 330, 236, 10, '#9a7a56'); rf(10, 430, 236, 24, '#8a6a48');
    const bunt = n === 12 ? ['#b8433a', '#e2b53a', '#3f7a5a', '#dcd2bd', '#3a5a8a'] : ['#e9e2d2', '#c98a5a', '#7a4a6a', '#4a7a8a', '#d8a020'];
    for (let y of [330, 430]) for (let x = 20; x < 226;) { const b = 16 + w() * 26, h = 34 + w() * 52; if (x + b > 238) break; rf(x, y - h, b, h, bunt[Math.floor(w() * 5)]); F.fillStyle = 'rgba(255,255,255,0.25)'; F.fillRect(ox + x + 2, oy + y - h + 2, 4, h - 4); x += b + 7; }
    rm(10, 14, 236, 440, '#b0ff00'); for (const x of [60, 128, 196]) { F.fillStyle = '#fff3d0'; F.beginPath(); F.arc(ox + x, oy + 40, 9, 0, 7); F.fill(); } }
  // 14: großes Tor, 15: schmales Hallenfenster
  feld(14); rm(0, 0, FB, FH, '#0000ff'); for (let y = 0; y < FH; y += 34) { rf(0, y, FB, 34, '#e2e2e2'); rf(0, y + 28, FB, 6, '#9a9a9a'); rf(0, y, FB, 3, '#fafafa'); } rf(104, 430, 48, 8, '#444');
  feld(15); rahmen(12); glas(12, 20, 232, 472); for (const x of [84, 160]) balken(x, 20, 8, 472);
  const tex = (c, farbig) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (farbig) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return [tex(cf, true), tex(cm, false)];
}

// ---------------------------------------------------------------------------------------------
// Das Material. Jede Ecke einer Wand trägt: uv = (Feld, Stockwerk) als Zahl, "bau" = (Breite eines Felds, Höhe eines Stockwerks, Stil, Art)
// ---------------------------------------------------------------------------------------------
const LICHT = { himmel: { value: new THREE.Color('#b9d3ea') }, licht: { value: 0 } };       // Farbe des Himmels im Glas, wie stark abends Licht brennt
export function fassadenLicht(name) {
  LICHT.himmel.value.set({ abend: '#8f7f86', nacht: '#0b1224' }[name] || '#a9c8e4');
  LICHT.licht.value = name === 'abend' ? 0.75 : name === 'nacht' ? 1.15 : 0;
}
// huelle = true: für die begehbaren Häuser (js/mauerwerk.js) – dort meldet niemand sonst das Merkmal hausNr an
let bilder = null;
export function fassadenMaterial(huelle = false) {
  bilder ||= [bogen(), wandBilder()];
  const [[farben, maske], [ziegel, putz, quader]] = bilder, S = Object.values(STILE);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide });
  const liste = f => ({ value: S.map(s => new THREE.Color(s[f])) });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { tBogen: { value: farben }, tMaske: { value: maske }, tZiegel: { value: ziegel }, tPutz: { value: putz }, tQuader: { value: quader },
      uWand: liste('farbe'), uRahmen: liste('rahmen'), uSturz: liste('sturz'), uHimmel: LICHT.himmel, uLicht: LICHT.licht });
    sh.vertexShader = (huelle ? 'attribute float hausNr;\n' : '') + 'attribute vec4 bau;\nflat varying vec4 vBau;\nvarying vec2 vFeld;\nflat varying float vNr;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBau = bau; vFeld = uv; vNr = hausNr;');
    sh.fragmentShader = `uniform sampler2D tBogen, tMaske, tZiegel, tPutz, tQuader;
uniform vec3 uWand[8], uRahmen[8], uSturz[8], uHimmel;
uniform float uLicht;
flat varying vec4 vBau; varying vec2 vFeld; flat varying float vNr;      // flat = nicht zwischen den Ecken mischen, sonst würfelt jeder Bildpunkt anders
float fRauh; vec3 fLeucht;
float zufall(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float wolkig(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(zufall(i), zufall(i + vec2(1, 0)), f.x), mix(zufall(i + vec2(0, 1)), zufall(i + vec2(1, 1)), f.x), f.y); }
// Wie viel von einem Bildpunkt (Breite f) liegt zwischen -h und h? 0 bis 1. So flimmern ferne Fenster nicht.
float deckt(float p, float h, float f) { return clamp((min(p + f * 0.5, h) - max(p - f * 0.5, -h)) / f, 0.0, 1.0); }
float rechteck(vec2 p, vec2 h, vec2 f) { return deckt(p.x, h.x, f.x) * deckt(p.y, h.y, f.y); }
` + sh.fragmentShader.replace('#include <color_fragment>', `
  int stil = int(vBau.z + 0.5), art = int(vBau.w + 0.5);
  vec2 mass = vBau.xy, meter = vFeld * mass;                        // wo auf der Wand sind wir, in Metern
  vec2 dx = dFdx(meter), dy = dFdy(meter), f = max(abs(dx) + abs(dy), vec2(0.0005));
  vec2 id = floor(vFeld), p = (fract(vFeld) - 0.5) * mass;          // welches Feld, und wo im Feld (0/0 = Mitte)
  float wuerfel1 = zufall(id + vNr * 7.13), wuerfel2 = zufall(id * 1.7 + vNr * 3.31 + 5.0);
  // ---- die Wand
  vec3 wand; float hell;
  if (stil < 4) { vec3 z = textureGrad(tZiegel, meter / 1.24, dx / 1.24, dy / 1.24).rgb; wand = mix(uWand[stil] * (0.42 + 2.9 * z.r), mix(uWand[stil] * 1.15, vec3(0.42, 0.36, 0.31), 0.6), clamp((z.b - z.r) * 2.0, 0.0, 1.0)); }
  else if (stil == 5) wand = uWand[5] * textureGrad(tQuader, meter / vec2(2.4, 1.2), dx / vec2(2.4, 1.2), dy / vec2(2.4, 1.2)).rgb * 1.12;
  else if (stil == 7) wand = uWand[7] * (0.9 + 0.1 * smoothstep(0.0, 0.3, abs(fract(meter.x * 4.0) - 0.5) * 2.0));
  else wand = uWand[stil] * textureGrad(tPutz, meter / 2.0, dx / 2.0, dy / 2.0).rgb * 1.06;
  wand *= vColor;
  wand *= 0.86 + 0.24 * wolkig(meter * 0.45 + vNr) - 0.08 * wolkig(vec2(meter.x * 3.0 + vNr, meter.y * 0.35));        // Flecken und Laufspuren vom Regen
  fRauh = 0.93; fLeucht = vec3(0.0);
  vec3 stein = uSturz[stil] * (0.92 + 0.12 * wolkig(meter * 6.0));
  // ---- was sitzt in diesem Feld? halb = halbe Größe der Öffnung, mitte = ihre Mitte, tief = wie tief in der Mauer, bild = Feld im Bilderbogen
  vec2 halb = vec2(0.62, 0.86), mitte = vec2(0.0, 0.02); float tief = 0.16, bild = floor(wuerfel1 * 4.0), rund = 0.0; bool auf = art != 4, rahmenStein = stil != 4 || art != 0;
  if (stil == 6) { halb = vec2(mass.x * 0.5 - 0.14, 0.74); tief = 0.12; bild = wuerfel1 < 0.6 ? 4.0 : 5.0; rahmenStein = false; }
  if (stil == 5) rund = 0.16;
  if (stil == 3) { halb = vec2(0.46, 0.62); rund = 0.2; bild = 6.0; tief = 0.22; if (art == 0 && mod(id.x, 4.0) == 1.0) { halb = vec2(0.72, 1.12); mitte.y = -0.2; bild = 7.0; rund = 0.0; } }
  if (stil == 7) { halb = vec2(1.1, 0.42); mitte.y = 0.3; bild = 15.0; tief = 0.08; rahmenStein = false; auf = art != 4 && (art != 0 || mod(id.y, 3.0) == 1.0); }
  if (art == 1 || art == 2 || art == 3 || art == 5) {
    if (stil != 3 && stil != 7) { mitte.y = 0.05; halb.y = min(halb.y, 0.84); }
    if (art == 1 && mod(id.x, 6.0) == 2.0) { halb = vec2(0.58, 1.17); mitte.y = -mass.y * 0.5 + 0.32 + 1.17; bild = 8.0 + floor(zufall(vec2(vNr, 3.0)) * 3.0); tief = 0.26; rund = 0.0; }
    if (art == 2) { rund = 0.0; rahmenStein = false; if (mod(id.x, 4.0) == 2.0) { halb = vec2(0.6, 1.2); mitte.y = -mass.y * 0.5 + 1.36; bild = 11.0; tief = 0.5; } else { halb = vec2(mass.x * 0.5 - 0.17, 1.13); mitte.y = -mass.y * 0.5 + 1.43; bild = 12.0 + floor(wuerfel1 * 2.0); tief = 0.14; } }
    if (art == 3 && mod(id.x, 2.0) == 1.0) { halb = vec2(1.2, 1.3); mitte.y = -mass.y * 0.5 + 1.3; bild = 14.0; tief = 0.2; rund = 0.0; }
    if (art == 3 && stil == 7 && mod(id.x, 2.0) == 0.0) auf = false;
  }
  vec2 q = p - mitte; float bogenAb = rund * q.x * q.x / (halb.x * halb.x);
  vec2 qb = vec2(q.x, q.y + (q.y > 0.0 ? bogenAb : 0.0));             // oben runde Fenster
  // Sockel, Gesims zwischen den Stockwerken, dunkler zum Boden hin
  if (art == 1 || art == 2 || art == 3 || art == 5) { float so = 1.0 - smoothstep(0.42 - f.y, 0.42 + f.y, meter.y); wand = mix(wand, stein * 0.62, art == 2 ? 0.0 : so); wand *= 0.72 + 0.28 * smoothstep(0.0, 0.9, meter.y); wand *= 1.0 - 0.35 * deckt(meter.y - 0.40, 0.012, f.y); }
  if (art == 0 && stil != 7) { float ab = p.y + mass.y * 0.5; wand = mix(wand, stil < 4 ? wand * 1.16 : stein, deckt(ab - 0.09, 0.07, f.y) * (stil == 6 ? 0.0 : 0.85)); wand *= 1.0 - 0.45 * deckt(ab - 0.005, 0.02, f.y); }
  if (art == 2) { vec3 holz = mix(vec3(0.05, 0.11, 0.13), mix(vec3(0.16, 0.05, 0.05), vec3(0.05, 0.10, 0.07), step(0.66, zufall(vec2(vNr, 9.0)))), step(0.33, zufall(vec2(vNr, 9.0)))); wand = mix(wand, holz * (0.85 + 0.3 * wolkig(meter * vec2(30.0, 2.0))), 1.0 - smoothstep(2.62, 2.62 + f.y, meter.y)); }        // der Laden: ein Vorbau aus bemaltem Holz
  if (auf && rahmenStein) {        // Sturz über dem Fenster und Fensterbank darunter, jeweils mit Schatten
    float ob = q.y - halb.y + bogenAb;
    float st = deckt(q.x, halb.x + 0.12, f.x) * deckt(ob - 0.12, 0.1, f.y);
    wand = mix(wand, stein * (0.9 + 0.1 * step(0.02, abs(fract(q.x * 3.2 + 0.5) - 0.5))), st);
    if (bild < 7.0) { float ba = deckt(q.x, halb.x + 0.14, f.x), un = q.y + halb.y; wand = mix(wand, stein * 1.08, ba * deckt(un + 0.05, 0.05, f.y)); wand *= 1.0 - 0.45 * ba * deckt(un + 0.15, 0.05, f.y); }
  } else if (auf && stil == 4) { vec2 r = abs(qb) - halb; float rr = (1.0 - smoothstep(0.1, 0.1 + f.x, max(r.x, r.y))); wand = mix(wand, stein * 1.05, rr); wand *= 1.0 - 0.35 * deckt(q.x, halb.x + 0.12, f.x) * deckt(q.y + halb.y + 0.14, 0.04, f.y); }
  diffuseColor.rgb = wand;
  float offen = auf ? rechteck(qb, halb, f) : 0.0;
  if (offen > 0.001) {
    // Der Blick geht schräg in die Öffnung hinein bis zum Fenster, das "tief" Meter weiter hinten sitzt
    vec3 nN = normalize(vNormal), oben = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), quer = normalize(cross(oben, nN)), blick = normalize(-vViewPosition);
    #ifdef DOUBLE_SIDED
      if (!gl_FrontFacing) { nN = -nN; }
    #endif
    float rein = max(0.12, -dot(blick, nN)), fern = clamp(1.0 - max(f.x, f.y) * 4.0, 0.0, 1.0);
    vec2 schraeg = clamp(vec2(dot(blick, quer), dot(blick, oben)) / rein, -4.0, 4.0) * tief * fern;
    vec2 t = qb + schraeg, u = t / halb * 0.5 + 0.5;
    vec3 farbe;
    if (max(abs(t.x) - halb.x, abs(t.y) - halb.y) > 0.0) {            // man sieht auf die Kante der Mauer
      farbe = (stil == 4 || stil == 6 ? wand : mix(wand, stein * 0.8, t.y < -halb.y ? 0.8 : 0.0)) * (t.y > halb.y ? 0.42 : t.y < -halb.y ? 0.95 : 0.62);
      if (art == 2) farbe = wand * 0.7;
    } else {
      vec2 ort = vec2(mod(bild, 8.0), 1.0 - floor(bild / 8.0)), uvB = (ort + clamp(u, 0.012, 0.988)) / vec2(8.0, 2.0), k = 1.0 / (halb * 2.0 * vec2(8.0, 2.0));
      vec3 b = textureGrad(tBogen, uvB, dx * k, dy * k).rgb, m = textureGrad(tMaske, uvB, dx * k, dy * k).rgb;
      b *= mix(vec3(1.0), art == 2 ? vec3(0.35, 0.34, 0.32) : (stil == 3 || stil == 7 || bild < 8.0) ? uRahmen[stil] : vec3(1.0), m.b);
      if (bild < 4.0) b = mix(b, b * (0.75 + 0.4 * wuerfel2), m.g * (1.0 - m.r));
      // Spiegelung: flach angeschaut spiegelt Glas mehr, und jede Scheibe ein kleines bisschen anders
      vec3 zurueck = reflect(blick, normalize(nN + quer * (wuerfel1 - 0.5) * 0.05 + oben * (wuerfel2 - 0.5) * 0.04));
      float hoch = dot(zurueck, oben), fresnel = 0.10 + 0.75 * pow(1.0 - rein, 3.0);
      vec3 bild2 = mix(uHimmel * 0.42, uHimmel, smoothstep(-0.05, 0.22, hoch + 0.05 * wolkig(vec2(dot(zurueck, quer) * 9.0 + id.x, hoch * 7.0))));
      fLeucht += bild2 * fresnel * m.r;
      fRauh = mix(0.75, 0.18, m.r);
      float an = step(wuerfel2, art == 2 ? 0.9 : bild > 6.5 && bild < 11.0 ? 0.5 : 0.56);
      fLeucht += m.g * an * uLicht * mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.50, 0.17), step(0.2, wuerfel1)) * (0.75 + 0.45 * u.y) * (0.75 + 1.0 * dot(b, vec3(0.33)));
      farbe = b;
    }
    // Der Schatten der Mauerkante: Scheint die Sonne schräg, liegt oben und an einer Seite ein Schatten auf dem Fenster
    #if NUM_DIR_LIGHTS > 0
      vec3 s = directionalLights[0].direction; float sn = dot(s, nN);
      if (sn > 0.02) { vec2 z = t + clamp(vec2(dot(s, quer), dot(s, oben)) / sn, -4.0, 4.0) * tief * fern; float ausser = max(abs(z.x) - halb.x, abs(z.y) - halb.y); farbe *= 1.0 - 0.5 * smoothstep(-0.01, 0.015, ausser); }
    #endif
    float rand = max(abs(t.x) / halb.x, abs(t.y) / halb.y); farbe *= 1.0 - 0.28 * smoothstep(0.86, 1.0, rand);
    diffuseColor.rgb = mix(wand, farbe, offen); fLeucht *= offen; fRauh = mix(0.93, fRauh, offen);
  }`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = fRauh;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += fLeucht;');
  };
  mat.customProgramCacheKey = () => huelle ? 'fassadeHuelle' : 'fassade';
  return mat;
}

// ---------------------------------------------------------------------------------------------
// Ladenschilder: zwölf ausgedachte Läden auf einem Bild
// ---------------------------------------------------------------------------------------------
const LAEDEN = ['Uhren Lüders', 'Blumen Petersen', 'Salon Welle', 'Tee & Kluntje', 'Fahrrad Bohlen', 'Apotheke am Fleet', 'Schuhe Jensen', 'Bücher Wiebke', 'Optik Hansen', 'Modehaus Thams', 'Spielwaren Pütt', 'Eisen Carl'], EISDIELE = 12, NAME_AB = 13;       // Zeile 12: die Eisdiele, danach die Schriftzüge der wichtigen Gebäude
const LADEN_FARBE = ['#1f2f3f', '#2f4f3a', '#5a2333', '#6b4a22', '#23424a', '#2f5a3a'];
const ZEILEN = NAME_AB + Object.keys(NAMEN).length;
function schilderBild() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = ZEILEN * 88; const k = c.getContext('2d'); k.scale(1, 88 / 128);
  Object.values(NAMEN).forEach(([n, grund, schrift], j) => { const i = NAME_AB + j; k.fillStyle = grund; k.fillRect(0, i * 128, 1024, 128); k.fillStyle = schrift; k.font = '800 104px Arial, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(n.split('').join('\u200a'), 512, i * 128 + 70, 960); });
  [...LAEDEN, 'Eiscafé Venezia'].forEach((n, i) => { k.fillStyle = LADEN_FARBE[i % 6]; k.fillRect(0, i * 128, 1024, 128); k.strokeStyle = '#d9b860'; k.lineWidth = 5; k.strokeRect(10, i * 128 + 10, 1004, 108); k.fillStyle = '#f0dfae'; k.font = `700 74px ${i % 2 ? 'Georgia, serif' : 'Arial, sans-serif'}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(n, 512, i * 128 + 68, 940); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const schildMaterial = () => new THREE.MeshStandardMaterial({ map: schilderBild(), vertexColors: true, roughness: 0.8 });

// ---------------------------------------------------------------------------------------------
// Ein Haus bauen. e = { wand, dach, flach, fest, nah, schild }: wohin die Flächen kommen (Eimer aus stadtbau.js, schon gedreht).
// fest = immer zu sehen (Gauben, Schornsteine, Gesims), nah = Kleinteile, nur in der Nähe.
// ---------------------------------------------------------------------------------------------
const C = hex => new THREE.Color(hex);
const WEISS = C('#f2efe8'), ZINK = C('#8b9299'), STUFE = C('#a9a398'), GLAS = C('#26333e'), EISEN = C('#2c3136');
export function neuesHaus(h, e, saat) {
  const w = wuerfel(saat * 31 + 7), S = STILE[h.stil] || STILE.putz, f = C(h.farbe), stein = C(S.sturz);
  const x1 = -h.b / 2, z1 = -h.t / 2, x2 = h.b / 2, z2 = h.t / 2;
  const y1 = h.typ === 'einzel' ? EG + 0.2 : h.h, WZ = wahrzeichenArt(h), yE = h.typ === 'einzel' ? y1 : Math.min(WZ === 'Feuerwache' ? 4.7 : EG, y1), stock = Math.max(1, Math.round((y1 - yE) / STOCK)), hS = (y1 - yE) / stock;
  const art = h.typ === 'speicher' || h.stil === 'halle' ? 'tor' : h.laden ? 'laden' : 'wohn', laden = art === 'laden';
  // Eine Wand von a nach b. vorn = hier ist die Haustür oder der Laden
  const wand = (ax, az, bx, bz, vorn) => {
    const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / FELD)), b = l / n;
    const t = Math.floor(n / 2), ab = vorn ? (laden ? (2 - t % 4 + 4) % 4 : (2 - t % 6 + 6) % 6) : 0;       // so verschoben, dass die Tür in der Mitte sitzt
    e.wand.bau = [b, yE, S.nr, ART[vorn && (WZ === 'Feuerwache' || WZ === 'Seenotretter') ? 'glatt' : (vorn && WZ !== 'Rathaus' && WZ !== 'Schule') || art === 'tor' ? art : 'seite']]; e.wand.quad([ax, 0, az], [bx, 0, bz], [bx, yE, bz], [ax, yE, az], f, ab, 0, ab + n, 1);
    e.wand.bau = [b, hS, S.nr, ART[WZ === 'Seenotretter' && bz === az ? 'glatt' : 'og']]; if (y1 > yE + 0.5) e.wand.quad([ax, yE, az], [bx, yE, bz], [bx, y1, bz], [ax, y1, az], f, 0, 0, n, stock);
    return { n, b, ab };
  };
  const V = wand(x1, z2, x2, z2, true), H = wand(x2, z1, x1, z1); wand(x2, z2, x2, z1); wand(x1, z1, x1, z2);
  const feldX = i => x1 + (i + 0.5) * V.b;
  const glatt = () => { e.wand.bau = [1, 1, S.nr, ART.glatt]; };
  // Dreieck einer Giebelwand: Bild-Stelle = Meter, damit die Ziegel gleich groß bleiben
  const giebel = (a, b, c) => { glatt(); const l = Math.hypot(b[0] - a[0], b[2] - a[2]); e.wand.dreiUV(a, b, c, f, [0, 0], [l, 0], [l / 2, c[1] - a[1]]); };
  const klotz = (a, b, c, d, g, i) => { glatt(); e.wand.kisteUV(a, b, c, d, g, i, f); };
  const D = h.dach, df = C(D.farbe);
  // eine Gaube: kleines Fenster-Häuschen auf dem Dach. m = Mitte, vor = wie weit vorn, seite = wohin sie schaut; P rechnet (quer, hoch, nach vorn) um
  const gaube = (P, breit) => {
    const b = breit / 2, F = e.fest, q = (a, c, d, g, col) => F.quad(P(...a), P(...c), P(...d), P(...g), col, 0.01, 0.02, 0.01, 0.02);
    q([-b, 0, 0], [b, 0, 0], [b, 1.35, 0], [-b, 1.35, 0], WEISS); q([-b + 0.14, 0.2, 0.02], [b - 0.14, 0.2, 0.02], [b - 0.14, 1.2, 0.02], [-b + 0.14, 1.2, 0.02], GLAS);
    q([-0.04, 0.2, 0.04], [0.04, 0.2, 0.04], [0.04, 1.2, 0.04], [-0.04, 1.2, 0.04], WEISS);
    q([b, 0, 0], [b, 0, -2.2], [b, 1.35, -2.2], [b, 1.35, 0], ZINK); q([-b, 0, -2.2], [-b, 0, 0], [-b, 1.35, 0], [-b, 1.35, -2.2], ZINK);
    const o = 0.18; e.dach.quad(P(-b - o, 1.3, 0.2), P(b + o, 1.3, 0.2), P(b + o, 1.75, -2.6), P(-b - o, 1.75, -2.6), df, 0, 0, breit / 3, 0.9); q([-b - o, 1.2, 0.2], [b + o, 1.2, 0.2], [b + o, 1.32, 0.2], [-b - o, 1.32, 0.2], WEISS);
  };
  if (D.art === 'flach') {
    e.flach.boden([x1, z1, x2, z2], y1 - 0.4, df, 4);
    for (const [a, b, c, d] of [[x1 - 0.12, z2 - 0.18, x2 + 0.12, z2 + 0.12], [x1 - 0.12, z1 - 0.12, x2 + 0.12, z1 + 0.18], [x2 - 0.18, z1, x2 + 0.12, z2], [x1 - 0.12, z1, x1 + 0.18, z2]]) e.fest.kiste(a, y1 - 0.12, b, c, y1 + 0.1, d, stein);       // Abdeckung der Brüstung
    if (h.typ === 'city' || h.typ === 'wohnblock') { const mx = x1 + h.b * (0.3 + w() * 0.4), mz = z1 + h.t * (0.3 + w() * 0.4), g = C('#9aa0a6'); e.fest.kiste(mx - 1.6, y1 - 0.4, mz - 1.4, mx + 1.6, y1 + 1.7, mz + 1.4, g); e.fest.kiste(mx - 1.75, y1 + 1.7, mz - 1.55, mx + 1.75, y1 + 1.82, mz + 1.55, ZINK); e.fest.kiste(mx + 2.4, y1 - 0.4, mz - 0.4, mx + 3.4, y1 + 0.5, mz + 0.5, ZINK); }
  } else {
    const yr = y1 + D.h, ue = 0.4, um = D.first === 'x' ? 0 : 1;       // um = 1: das Dach läuft von vorn nach hinten, dann sind x und z vertauscht
    const A = um ? z2 : x2, B = um ? x2 : z2, P = um ? (l, y, q) => [q, y, -l] : (l, y, q) => [l, y, q];       // l = am First entlang, q = quer dazu
    const st = D.h / B, yu = y1 - ue * st, sg = Math.hypot(B + ue, yr - yu) / 3, vorsprung = h.treppe ? 0 : 0.22, L = A + vorsprung;
    e.dach.quad(P(-L, yu, B + ue), P(L, yu, B + ue), P(L, yr, 0), P(-L, yr, 0), df, 0, 0, 2 * L / 3, sg);
    e.dach.quad(P(L, yu, -B - ue), P(-L, yu, -B - ue), P(-L, yr, 0), P(L, yr, 0), df, 0, 0, 2 * L / 3, sg);
    giebel(P(A, y1, B), P(A, y1, -B), P(A, yr, 0)); giebel(P(-A, y1, -B), P(-A, y1, B), P(-A, yr, 0));
    const K = (l1, y0, q1, l2, y3, q2, col, ziel = e.fest) => { const a = P(l1, y0, q1), b = P(l2, y3, q2); ziel.kiste(Math.min(a[0], b[0]), y0, Math.min(a[2], b[2]), Math.max(a[0], b[0]), y3, Math.max(a[2], b[2]), col); };
    K(-L, yr - 0.06, -0.14, L, yr + 0.1, 0.14, df.clone().multiplyScalar(0.75));       // Firstziegel
    for (const s of [1, -1]) {
      K(-A - 0.02, y1 - 0.42, s * (B + 0.14), A + 0.02, y1 - 0.12, s * (B - 0.02), stein);       // Gesims unter dem Dach
      K(-L, yu - 0.09, s * (B + ue + 0.1), L, yu + 0.03, s * (B + ue - 0.06), ZINK, e.nah);       // Dachrinne
      K(A - 0.32, 0.1, s * (B + 0.13), A - 0.22, yu, s * (B + 0.03), ZINK, e.nah);                 // Fallrohr
      if (!h.treppe) for (const g of [1, -1]) { const o = 0.16, l = g * (L + 0.02); const a = P(l, yu - o, s * (B + ue)), b = P(l, yr - o, 0), c = P(l, yr + 0.02, 0), d = P(l, yu + 0.02, s * (B + ue)); if (g * s > 0) e.fest.quad(a, b, c, d, WEISS, 0.01, 0.02, 0.01, 0.02); else e.fest.quad(b, a, d, c, WEISS, 0.01, 0.02, 0.01, 0.02); }       // weißes Brett am Dachrand
    }
    if (h.treppe) for (const s of [A, -A]) for (let k = 0; k < 4; k++) { const hb = B * (1 - (k + 0.3) / 4.4), a = P(s - 0.3, 0, -hb), b = P(s + 0.3, 0, hb), u = y1 + k * D.h / 3.7, o = y1 + (k + 1) * D.h / 3.7 + 0.5;       // Treppengiebel mit heller Abdeckung
      const q = [Math.min(a[0], b[0]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[2], b[2])]; klotz(q[0], u, q[1], q[2], o, q[3]); e.fest.kiste(q[0] - 0.07, o, q[1] - 0.07, q[2] + 0.07, o + 0.12, q[3] + 0.07, stein); }
    if (h.schornstein) { const l = -A + 2 * A * 0.3, a = P(l - 0.35, 0, 0.6), b = P(l + 0.35, 0, 1.35), q = [Math.min(a[0], b[0]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[2], b[2])]; klotz(q[0], yr - 1.6, q[1], q[2], yr + 0.9, q[3]); e.fest.kiste(q[0] - 0.08, yr + 0.9, q[1] - 0.08, q[2] + 0.08, yr + 1.02, q[3] + 0.08, stein); e.fest.kiste(q[0] + 0.15, yr + 1.02, q[1] + 0.15, q[2] - 0.15, yr + 1.35, q[3] - 0.15, C('#8a4a38')); }
    // Gauben auf den Dachflächen, die lang genug sind
    if (h.typ !== 'speicher' && h.typ !== 'gewerbe' && D.h > 3 && 2 * A > 6 && w() < 0.75) {
      const n = Math.min(5, Math.max(1, Math.floor(2 * A / (w() < 0.5 ? 4.2 : 6)))), q0 = B * 0.62;
      for (const s of [1, -1]) for (let i = 0; i < n; i++) { const l = -A + 2 * A * (i + 0.5) / n; if (h.schornstein && s > 0 && Math.abs(l + A - 2 * A * 0.3) < 1.3) continue; gaube((a, y, v) => P(l + a * s, y1 + (B - q0) * st + y, s * (q0 + v)), 1.4); }
    }
    // Giebel zur Straße: Fenster im Giebel oder eine Ladeluke mit Balken und Haken (alte Kaufmannshäuser)
    if (D.h > 2.4 && B > 2.2) for (const s of [1, -1]) {
      const V3 = (q, y, v) => P(s * -(A + (h.treppe ? 0.3 : 0) + v), y, q * s), Q = (a, b, c, d, v, col) => e.fest.quad(V3(a, b, v), V3(c, b, v), V3(c, d, v), V3(a, d, v), col, 0.01, 0.02, 0.01, 0.02), yy = y1 + D.h * 0.2;
      Q(-0.62, yy, 0.62, yy + 1.5, 0.03, stein); Q(-0.5, yy + 0.12, 0.5, yy + 1.4, 0.05, h.typ === 'speicher' ? C('#35614b') : WEISS); if (h.typ !== 'speicher') { Q(-0.42, yy + 0.2, -0.03, yy + 1.32, 0.07, GLAS); Q(0.03, yy + 0.2, 0.42, yy + 1.32, 0.07, GLAS); }
      if (h.typ === 'speicher' || (h.typ === 'alt' && w() < 0.35)) { const a = V3(-0.1, yy + 1.9, -0.1), b = V3(0.1, yy + 2.1, 1.3); e.nah.kiste(Math.min(a[0], b[0]), yy + 1.9, Math.min(a[2], b[2]), Math.max(a[0], b[0]), yy + 2.1, Math.max(a[2], b[2]), C('#4a3426')); }
    }
  }
  // ---- vorn: Stufen vor der Haustür, Markise und Schild am Laden, Lampe, Blumenkasten, Balkone
  const N = e.nah, uv = [0.01, 0.02, 0.01, 0.02];
  if (art === 'wohn' && (!WZ || WZ === 'Seniorenheim')) for (let i = 0; i < V.n; i++) if ((i + V.ab) % 6 === 2) {
    const m = feldX(i); N.kiste(m - 0.95, 0, z2, m + 0.95, 0.16, z2 + 0.55, STUFE); N.kiste(m - 0.8, 0.16, z2, m + 0.8, 0.32, z2 + 0.3, STUFE);
    if (w() < 0.6) { N.kiste(m - 0.95, 2.78, z2, m + 0.95, 2.86, z2 + 0.8, w() < 0.5 ? ZINK : WEISS); for (const s of [-0.8, 0.8]) N.drei([m + s, 2.4, z2], [m + s, 2.78, z2 + 0.6], [m + s, 2.78, z2], EISEN); }
    N.kiste(m + 0.85, 2.0, z2, m + 0.99, 2.3, z2 + 0.16, C('#f4e6b8')); N.kiste(m - 1.12, 1.25, z2, m - 0.84, 1.6, z2 + 0.09, EISEN);       // Lampe und Briefkasten
  }
  if (laden) {
    const nr = h.schild === 'Eisdiele' ? EISDIELE : Math.floor(w() * LAEDEN.length), breit = Math.min(h.b - 0.6, 5.2), stoff = [C('#b8433a'), C('#2f6f5a'), C('#2e5f8e'), C('#c98a2a')][Math.floor(w() * 4)], creme = C('#f4eedd');
    e.nah.kiste(x1 + 0.05, 2.62, z2, x2 - 0.05, 3.22, z2 + 0.14, C(LADEN_FARBE[nr % 6]).multiplyScalar(0.8)); e.nah.kiste(x1, 3.22, z2, x2, 3.32, z2 + 0.26, stein);
    e.schild.quad([-breit / 2, 2.64, z2 + 0.16], [breit / 2, 2.64, z2 + 0.16], [breit / 2, 3.2, z2 + 0.16], [-breit / 2, 3.2, z2 + 0.16], WEISS, 0.5 - breit / 9.2, 1 - (nr + 1) / ZEILEN, 0.5 + breit / 9.2, 1 - nr / ZEILEN);
    if (w() < 0.6) for (let i = 0; i < V.n; i++) if ((i + V.ab) % 4 !== 2) { const a = x1 + i * V.b + 0.12, l = V.b - 0.24, n = 8;
      for (let k = 0; k < n; k++) { const p = a + l * k / n, q = a + l * (k + 1) / n, c = k % 2 ? creme : stoff; N.quad([p, 2.1, z2 + 1.25], [q, 2.1, z2 + 1.25], [q, 2.62, z2 + 0.1], [p, 2.62, z2 + 0.1], c, ...uv); N.quad([q, 2.08, z2 + 1.25], [p, 2.08, z2 + 1.25], [p, 2.6, z2 + 0.1], [q, 2.6, z2 + 0.1], c, ...uv); N.kiste(p, 1.92, z2 + 1.23, q, 2.1, z2 + 1.26, c); } }
  }
  if ((h.typ === 'wohnblock' || h.typ === 'reihe' || WZ === 'Seniorenheim' || (h.typ === 'city' && h.stil === 'putz')) && stock >= 2 && w() < 0.7) {
    const jede = 2 + Math.floor(w() * 2), gel = w() < 0.5 ? EISEN : C('#c9d2d6');
    for (let s = 0; s < stock; s++) for (let i = 1; i < V.n - 1; i += jede) { const m = feldX(i), y = yE + s * hS + 0.12, zv = z2 + 1.25;       // Balkon: Platte, Geländer aus Stäben
      e.fest.kiste(m - 1.3, y - 0.08, z2, m + 1.3, y + 0.08, zv, stein);
      N.kiste(m - 1.28, y + 0.98, zv - 0.06, m + 1.28, y + 1.05, zv, gel); for (const s2 of [-1.28, 1.22]) N.kiste(m + s2, y + 0.98, z2, m + s2 + 0.06, y + 1.05, zv, gel);
      for (let k = 0; k <= 13; k++) { const a = m - 1.27 + k * 0.194; N.quad([a, y, zv - 0.03], [a + 0.035, y, zv - 0.03], [a + 0.035, y + 1, zv - 0.03], [a, y + 1, zv - 0.03], gel, ...uv); }
      if (w() < 0.4) { N.kiste(m - 1.0, y + 0.72, zv, m + 0.2, y + 0.95, zv + 0.2, C('#8a5a3a')); for (let k = 0; k < 5; k++) N.kiste(m - 0.95 + k * 0.23, y + 0.93, zv + 0.02, m - 0.8 + k * 0.23, y + 1.12, zv + 0.17, C(['#c8413a', '#e58fa8', '#4f7f45', '#e2b53a'][k % 4])); }
    }
  } else if ((h.typ === 'alt' || h.typ === 'reihe') && !laden && w() < 0.45) for (let i = 0; i < V.n; i++) if (w() < 0.5) {       // Blumenkästen vor den Fenstern im ersten Stock
    const m = feldX(i), y = yE + hS * 0.5 + 0.02 - 0.98; N.kiste(m - 0.55, y, z2 + 0.02, m + 0.55, y + 0.18, z2 + 0.24, C('#7a4a30')); for (let k = 0; k < 6; k++) N.kiste(m - 0.52 + k * 0.175, y + 0.16, z2 + 0.05, m - 0.39 + k * 0.175, y + 0.3 + (k % 2) * 0.05, z2 + 0.22, C(['#4f7f45', '#c8413a', '#3f6b3a', '#e9d8e0'][k % 4])); }
  // Rathaus, Bahnhof, Feuerwache …: was sie unverwechselbar macht (js/wahrzeichen.js)
  if (WZ) wahrzeichen(WZ, h, { ...e, schrift: e.schild, farbe: f, farbeWand: C(S.farbe).multiplyScalar(0.8), glatt, namen: Object.fromEntries(Object.keys(NAMEN).map((k, i) => [k, NAME_AB + i])), zeile: nr => [0, 1 - (nr + 1) / ZEILEN, 1, 1 - nr / ZEILEN] });
  // ein Turm (Rathaus, Bahnhof)
  if (h.turm) {
    const tx = h.turm[0] - h.x, tz = h.turm[1] - h.z, tb = h.turm[2], th = h.turm[3], a = tb / 2, n = Math.max(1, Math.round(tb / FELD)), so = Math.round(th / STOCK);
    e.wand.bau = [tb / n, th / so, S.nr, ART.og]; const tw = (ax, az, bx, bz) => e.wand.quad([ax, 0, az], [bx, 0, bz], [bx, th, bz], [ax, th, az], f, 0, 0, n, so);
    tw(tx - a, tz + a, tx + a, tz + a); tw(tx + a, tz - a, tx - a, tz - a); tw(tx + a, tz + a, tx + a, tz - a); tw(tx - a, tz - a, tx - a, tz + a);
    const o = a + 0.4, sp = [tx, th + tb * 1.5, tz], c = [[tx - o, th, tz + o], [tx + o, th, tz + o], [tx + o, th, tz - o], [tx - o, th, tz - o]]; for (let i = 0; i < 4; i++) e.dach.drei(c[i], c[(i + 1) % 4], sp, df, 0.5, 0.5);
    e.fest.kiste(tx - o, th - 0.3, tz - o, tx + o, th + 0.02, tz + o, stein);
  }
}
