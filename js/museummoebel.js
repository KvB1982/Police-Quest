// Blaulicht über Möwenbrück – die Einrichtung des Stadtmuseums: Vitrinen, Schiffsmodell, Kanone, Bilder, Kasse, Depot …
//
// Alles ist aus einfachen Formen gebaut: K = Kiste, R = Rolle, S = Kugel, B = Bild, G = Glas, L = leuchtet.
// Jede Form schaut nach vorn (+z), der Nullpunkt liegt unten in der Mitte. Wo etwas steht, sagt js/museum.js.
// Bilder an der Wand (gemaelde, steuerrad, notausgang …) haben ihre MITTE im Nullpunkt: Die Höhe gibt museum.js mit y an.
// Aufgerufen wird das hier von moebelForm in js/einrichtung.js: Kennt sie eine Form nicht, fragt sie museumForm.
// Alle Bilder, Namen und Gegenstände sind ausgedacht.

import * as THREE from 'three';
import { moebelForm } from './einrichtung.js';

const mat = (farbe, extra = {}) => new THREE.MeshLambertMaterial({ color: farbe, ...extra });
const dunkel = (farbe, k = 0.72) => '#' + new THREE.Color(farbe).multiplyScalar(k).getHexString();
const zufall = saat => { let n = saat * 7.3 + 11; return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; }; };
const SCHWARZ = '#1d2126', WEISS = '#f2f2ee', CHROM = '#c9ced4', STAHL = '#8d949b', HOLZ = '#5a3b22', HOLZ_HELL = '#9a7550',
  MESSING = '#c9a24a', GOLD = '#d9b23a', BRONZE = '#8a6a3a', SAMT = '#6a1f2a', SAND = '#e6d9bc', PAPIER = '#efe3c2', TEER = '#2a2520';

// ---------------------------------------------------------------------------------------------
// Gemalte Bilder: Ölbilder, Plakate, Infotafeln. Jedes Bild wird nur einmal gemalt.
// ---------------------------------------------------------------------------------------------
const bilder = new Map();
function male(key, b, h, maler) {
  if (bilder.has(key)) return bilder.get(key);
  const c = document.createElement('canvas'); c.width = b; c.height = h; maler(c.getContext('2d'), b, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; bilder.set(key, t); return t;
}
// Pinselstriche über ein Bild legen, damit es nach Öl auf Leinwand aussieht, dazu ein dunkler Firnis am Rand
function oel(x, B, H, saat) {
  const w = zufall(saat);
  for (let i = 0; i < B * H / 90; i++) { x.fillStyle = `rgba(${w() < 0.5 ? '20,14,6' : '255,240,210'},${0.03 + w() * 0.05})`; x.fillRect(w() * B, w() * H, 3 + w() * 9, 1 + w() * 2); }
  const v = x.createRadialGradient(B / 2, H / 2, Math.min(B, H) * 0.3, B / 2, H / 2, Math.max(B, H) * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,18,5,0.5)'); x.fillStyle = v; x.fillRect(0, 0, B, H);
}
const himmel = (x, B, H, oben, unten, bis = 0.6) => { const v = x.createLinearGradient(0, 0, 0, H * bis); v.addColorStop(0, oben); v.addColorStop(1, unten); x.fillStyle = v; x.fillRect(0, 0, B, H); };
function segler(x, px, py, s, segel = '#e9dcc0') {       // eine Kogge von der Seite: Rumpf, Mast, ein großes Rahsegel
  x.fillStyle = '#3a2614'; x.beginPath(); x.moveTo(px - 40 * s, py); x.lineTo(px + 40 * s, py); x.lineTo(px + 52 * s, py - 18 * s); x.lineTo(px - 50 * s, py - 20 * s); x.fill();
  x.fillRect(px - 50 * s, py - 30 * s, 16 * s, 12 * s); x.fillRect(px + 32 * s, py - 28 * s, 18 * s, 10 * s);
  x.fillStyle = '#2a1a0c'; x.fillRect(px - 2 * s, py - 95 * s, 4 * s, 76 * s);
  x.fillStyle = segel; x.beginPath(); x.moveTo(px - 30 * s, py - 88 * s); x.lineTo(px + 30 * s, py - 88 * s); x.quadraticCurveTo(px + 40 * s, py - 60 * s, px + 30 * s, py - 32 * s); x.lineTo(px - 30 * s, py - 32 * s); x.quadraticCurveTo(px - 20 * s, py - 60 * s, px - 30 * s, py - 88 * s); x.fill();
  x.fillStyle = '#a3262a'; x.fillRect(px - 30 * s, py - 66 * s, 60 * s, 7 * s); x.fillRect(px - 1 * s, py - 108 * s, 14 * s, 8 * s);
}
function person(x, px, py, s, rock, haut = '#e0b48a', hut = null) {       // eine kleine gemalte Figur ohne Gesicht
  x.fillStyle = rock; x.fillRect(px - 7 * s, py - 30 * s, 14 * s, 30 * s); x.fillStyle = haut; x.beginPath(); x.arc(px, py - 36 * s, 6 * s, 0, 7); x.fill();
  if (hut) { x.fillStyle = hut; x.fillRect(px - 9 * s, py - 43 * s, 18 * s, 3 * s); x.fillRect(px - 5 * s, py - 50 * s, 10 * s, 7 * s); }
}
function portrait(x, B, H, { grund, rock, kragen, haar, buch, alt }) {       // ein ernstes Bildnis (Gesicht nur angedeutet)
  const v = x.createRadialGradient(B * 0.45, H * 0.35, 10, B / 2, H / 2, H * 0.8); v.addColorStop(0, grund[0]); v.addColorStop(1, grund[1]); x.fillStyle = v; x.fillRect(0, 0, B, H);
  x.fillStyle = rock; x.beginPath(); x.moveTo(B * 0.12, H); x.quadraticCurveTo(B * 0.2, H * 0.55, B * 0.5, H * 0.5); x.quadraticCurveTo(B * 0.8, H * 0.55, B * 0.88, H); x.fill();
  x.fillStyle = kragen; x.beginPath(); x.ellipse(B * 0.5, H * 0.52, B * 0.24, H * 0.06, 0, 0, 7); x.fill();
  x.fillStyle = '#d9a982'; x.beginPath(); x.ellipse(B * 0.5, H * 0.36, B * 0.13, H * 0.12, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(120,70,40,0.35)'; x.beginPath(); x.ellipse(B * 0.47, H * 0.4, B * 0.08, H * 0.05, 0, 0, 7); x.fill();
  x.fillStyle = haar; x.beginPath(); x.ellipse(B * 0.5, H * 0.27, B * 0.14, H * 0.06, 0, Math.PI, 0); x.fill(); if (alt) { x.fillRect(B * 0.4, H * 0.42, B * 0.2, H * 0.06); }
  if (buch) { x.fillStyle = '#5a1a14'; x.save(); x.translate(B * 0.62, H * 0.75); x.rotate(-0.25); x.fillRect(-B * 0.12, -H * 0.08, B * 0.24, H * 0.15); x.fillStyle = '#c9a24a'; x.fillRect(-B * 0.1, -H * 0.02, B * 0.2, 3); x.restore(); }
}
export function museumBild(art) {
  const masse = { hafen: [1024, 232], zeitleiste: [1024, 240], kaufmann: [256, 288], stifter: [320, 190], seekarte: [512, 256], sturm: [512, 272], fischer: [512, 290],
    altstadt: [512, 256], plakat700: [256, 512], banner_feder: [192, 512], banner_700: [192, 512], monitore: [512, 256], alarm: [256, 256] }[art] || [512, 256];
  return male('mus' + art, masse[0], masse[1], (x, B, H) => {
    const w = zufall(art.length * 13);
    if (art === 'hafen') {       // der Hafen von Möwenbrück vor 300 Jahren: Kai, Speicher, Kräne, Koggen
      himmel(x, B, H, '#7d93a6', '#e3cf9e', 0.6); x.fillStyle = 'rgba(255,240,200,0.5)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(80 + i * 170, 40 + w() * 40, 70, 14, 0, 0, 7); x.fill(); }
      for (let i = 0; i < 9; i++) { const px = 20 + i * 60, hh = 70 + w() * 50; x.fillStyle = ['#7a4a30', '#8a5a3a', '#6a4028'][i % 3]; x.fillRect(px, H * 0.62 - hh, 54, hh); x.beginPath(); x.moveTo(px, H * 0.62 - hh); x.lineTo(px + 27, H * 0.62 - hh - 30); x.lineTo(px + 54, H * 0.62 - hh); x.fill();
        x.fillStyle = 'rgba(30,20,10,0.6)'; for (let j = 0; j < 3; j++) x.fillRect(px + 8 + j * 16, H * 0.62 - hh + 14, 8, 12); }
      x.fillStyle = '#5a4a3a'; x.fillRect(570, 40, 14, 100); x.fillRect(560, 40, 70, 8); x.strokeStyle = '#3a2a1a'; x.lineWidth = 2; x.beginPath(); x.moveTo(625, 48); x.lineTo(625, 110); x.stroke();       // Holzkran
      x.fillStyle = '#8a7a5a'; x.fillRect(0, H * 0.62, B, 12);       // Kai
      const v = x.createLinearGradient(0, H * 0.66, 0, H); v.addColorStop(0, '#46606a'); v.addColorStop(1, '#2a3a40'); x.fillStyle = v; x.fillRect(0, H * 0.66, B, H * 0.34);
      x.strokeStyle = 'rgba(220,230,220,0.25)'; x.lineWidth = 2; for (let i = 0; i < 40; i++) { const px = w() * B, py = H * 0.7 + w() * H * 0.28; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 14, py); x.stroke(); }
      segler(x, 690, H * 0.86, 1.15); segler(x, 860, H * 0.8, 0.9, '#ddd0b0'); segler(x, 380, H * 0.9, 0.75);
      for (let i = 0; i < 7; i++) { x.fillStyle = '#6a4a28'; x.beginPath(); x.ellipse(120 + i * 24, H * 0.6, 9, 12, 0, 0, 7); x.fill(); }       // Fässer am Kai
      person(x, 250, H * 0.62, 0.9, '#3a3a5a'); person(x, 290, H * 0.62, 0.9, '#6a2a2a'); person(x, 960, H * 0.62, 1.1, '#1a1a2a', '#e0b48a', '#1a1a1a');
      x.fillStyle = WEISS; x.beginPath(); x.moveTo(963, H * 0.62 - 52); x.quadraticCurveTo(985, H * 0.62 - 75, 990, H * 0.62 - 60); x.quadraticCurveTo(975, H * 0.62 - 58, 963, H * 0.62 - 52); x.fill();       // die Feder am Hut
      oel(x, B, H, 3);
    } else if (art === 'kaufmann') portrait(x, B, H, { grund: ['#4a3a2a', '#140e08'], rock: '#1a1612', kragen: '#6a4a2a', haar: '#3a2a1a', buch: true, alt: true }), oel(x, B, H, 5);
    else if (art === 'stifter') {       // die Stifter des Museums: ein Ehepaar um 1900
      x.fillStyle = '#3a4a3a'; x.fillRect(0, 0, B, H); x.save(); x.translate(-B * 0.22, 0); portrait(x, B, H, { grund: ['#4a5a48', '#1a2018'], rock: '#22201c', kragen: WEISS, haar: '#555', alt: true }); x.restore();
      x.save(); x.translate(B * 0.22, 0); x.globalAlpha = 0.95; portrait(x, B, H, { grund: ['rgba(0,0,0,0)', 'rgba(0,0,0,0)'], rock: '#3a1a2a', kragen: '#d9d0c0', haar: '#6a5a4a' }); x.restore(); oel(x, B, H, 7);
    } else if (art === 'seekarte') {       // alte Seekarte: Küste, Windrose, Kompasslinien
      x.fillStyle = '#e8d8a8'; x.fillRect(0, 0, B, H); x.fillStyle = '#b8a070'; x.beginPath(); x.moveTo(0, 60); x.quadraticCurveTo(150, 90, 220, 50); x.quadraticCurveTo(300, 20, 512, 70); x.lineTo(512, 0); x.lineTo(0, 0); x.fill();
      x.strokeStyle = 'rgba(120,60,30,0.5)'; x.lineWidth = 1; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(330, 160); x.lineTo(330 + Math.cos(i * 0.39) * 400, 160 + Math.sin(i * 0.39) * 400); x.stroke(); }
      x.fillStyle = '#7a2a1a'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 14 : 44; x.lineTo(330 + Math.cos(a) * r, 160 + Math.sin(a) * r); } x.fill();
      x.fillStyle = '#5a3a1a'; x.font = 'italic 22px serif'; x.fillText('Mare Germanicum', 40, 200); x.fillText('Möwenbrück', 160, 40); x.fillStyle = 'rgba(90,60,30,0.5)'; for (let i = 0; i < 30; i++) x.fillText('·', w() * B, 90 + w() * 150);
      segler(x, 120, 150, 0.35);
    } else if (art === 'sturm') {       // Schiff im Sturm: dunkler Himmel, hohe Wellen
      himmel(x, B, H, '#1e2630', '#5a6a6a', 0.7); x.fillStyle = 'rgba(255,250,220,0.3)'; x.beginPath(); x.moveTo(380, 0); x.lineTo(330, 90); x.lineTo(350, 90); x.lineTo(310, 170); x.lineTo(390, 70); x.lineTo(365, 70); x.fill();
      x.fillStyle = '#2a3a3a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(i * 100 - 40, H); x.quadraticCurveTo(i * 100 + 20, H * 0.5 - w() * 50, i * 100 + 90, H); x.fill(); }
      x.save(); x.translate(230, 190); x.rotate(-0.3); segler(x, 0, 0, 0.9, '#c8c0a8'); x.restore();
      x.fillStyle = 'rgba(240,250,250,0.6)'; for (let i = 0; i < 25; i++) { x.beginPath(); x.arc(w() * B, H * 0.6 + w() * H * 0.3, 2 + w() * 5, 0, 7); x.fill(); } oel(x, B, H, 9);
    } else if (art === 'fischer') {       // Fischer bei der Arbeit am Strand
      himmel(x, B, H, '#9ab0c0', '#f0e0b8', 0.55); x.fillStyle = '#5a7a8a'; x.fillRect(0, H * 0.5, B, H * 0.15); x.fillStyle = '#d8c090'; x.fillRect(0, H * 0.65, B, H * 0.35);
      x.fillStyle = '#4a3020'; x.beginPath(); x.moveTo(60, H * 0.72); x.lineTo(260, H * 0.72); x.lineTo(240, H * 0.82); x.lineTo(80, H * 0.82); x.fill();
      person(x, 310, H * 0.86, 1.3, '#2a3a5a', '#d0a070', '#3a2a1a'); person(x, 370, H * 0.88, 1.2, '#6a5a3a'); x.strokeStyle = 'rgba(60,50,40,0.7)'; x.lineWidth = 1; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(320 + i * 6, H * 0.8); x.lineTo(300 + i * 10, H * 0.95); x.stroke(); }
      oel(x, B, H, 11);
    } else if (art === 'zeitleiste') {       // Tafel der Sonderausstellung: 700 Jahre auf einem Strahl
      x.fillStyle = '#1d2a3a'; x.fillRect(0, 0, B, H); x.fillStyle = '#e8c96a'; x.font = 'bold 40px Georgia, serif'; x.fillText('700 Jahre Möwenbrück', 30, 52);
      x.fillStyle = '#e8c96a'; x.fillRect(30, 140, B - 60, 6);
      [['1326', 'Stadtrecht'], ['1412', 'Hanse'], ['1612', 'Fischergilde'], ['1717', 'Sturmflut'], ['1911', 'Neuer Hafen'], ['2026', 'Heute']].forEach(([j, t], i) => {
        const px = 60 + i * 180; x.beginPath(); x.arc(px, 143, 12, 0, 7); x.fill(); x.font = 'bold 30px Georgia, serif'; x.fillText(j, px - 34, 110); x.fillStyle = '#d8dce0'; x.font = '20px Arial, sans-serif'; x.fillText(t, px - 40, 186);
        x.fillStyle = '#4a5a6a'; x.fillRect(px - 40, 200, 80, 4); x.fillStyle = '#e8c96a'; });
    } else if (art === 'altstadt') {       // Tafel: alter Stadtplan mit Überschrift
      x.fillStyle = '#f0e6cc'; x.fillRect(0, 0, B, H); x.fillStyle = '#1d2a3a'; x.fillRect(0, 0, B, 44); x.fillStyle = '#e8c96a'; x.font = 'bold 26px Georgia, serif'; x.fillText('Die Altstadt um 1600', 16, 31);
      x.fillStyle = '#9fc0d0'; x.fillRect(0, 200, B, 56); x.strokeStyle = '#8a6a4a'; x.lineWidth = 4; x.beginPath(); x.arc(256, 210, 150, Math.PI, 2 * Math.PI); x.stroke();
      x.fillStyle = '#b05a3a'; for (let i = 0; i < 40; i++) x.fillRect(120 + w() * 270, 90 + w() * 100, 12, 9); x.fillStyle = '#6a3a2a'; x.fillRect(240, 100, 26, 40);
    } else if (art === 'plakat700') {       // Plakat der Ausstellung
      const v = x.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#1d3a5a'); v.addColorStop(1, '#0e1a2a'); x.fillStyle = v; x.fillRect(0, 0, B, H);
      x.fillStyle = '#e8c96a'; x.textAlign = 'center'; x.font = 'bold 120px Georgia, serif'; x.fillText('700', B / 2, 170); x.font = 'bold 30px Georgia, serif'; x.fillText('JAHRE', B / 2, 210); x.font = 'bold 28px Georgia, serif'; x.fillText('MÖWENBRÜCK', B / 2, 250);
      segler(x, B / 2, 400, 1.0, '#e8dcc0'); x.fillStyle = '#d8dce0'; x.font = '20px Arial, sans-serif'; x.fillText('Ab 1. Dezember', B / 2, 470); x.fillText('Stadtmuseum', B / 2, 496);
    } else if (art === 'banner_feder' || art === 'banner_700') {       // Fahnen an der Fassade
      x.fillStyle = art === 'banner_feder' ? '#7a1f2a' : '#1d3a5a'; x.fillRect(0, 0, B, H); x.fillStyle = '#e8c96a'; x.fillRect(0, 0, B, 10); x.fillRect(0, H - 10, B, 10); x.textAlign = 'center';
      if (art === 'banner_feder') { x.fillStyle = WEISS; x.beginPath(); x.moveTo(60, 340); x.quadraticCurveTo(90, 160, 150, 90); x.quadraticCurveTo(140, 230, 70, 340); x.fill(); x.strokeStyle = '#bbb'; x.lineWidth = 2; x.beginPath(); x.moveTo(62, 340); x.quadraticCurveTo(100, 220, 148, 95); x.stroke();
        x.fillStyle = '#e8c96a'; x.font = 'bold 24px Georgia, serif'; x.fillText('Hafen', B / 2, 400); x.fillText('und Hanse', B / 2, 432); }
      else { x.fillStyle = '#e8c96a'; x.font = 'bold 84px Georgia, serif'; x.fillText('700', B / 2, 210); x.font = 'bold 26px Georgia, serif'; x.fillText('Jahre', B / 2, 250); x.font = '20px Arial, sans-serif'; x.fillStyle = WEISS; x.fillText('ab 1. Dez.', B / 2, 420); }
    } else if (art === 'monitore') {       // vier schwarze Bildschirme: Strom weg
      x.fillStyle = '#05070a'; x.fillRect(0, 0, B, H); x.fillStyle = 'rgba(120,140,160,0.18)'; for (let i = 0; i < 4; i++) { const px = 8 + (i % 2) * 252, py = 6 + Math.floor(i / 2) * 124; x.fillRect(px + 10, py + 8, 60, 2); x.fillRect(px + 12, py + 14, 40, 2); }
      x.fillStyle = 'rgba(255,255,255,0.05)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(200, 0); x.lineTo(0, 150); x.fill();
    } else if (art === 'alarm') {       // Bedienfeld der Alarmanlage
      x.fillStyle = '#d8dadc'; x.fillRect(0, 0, B, H); x.fillStyle = '#1a2a1a'; x.fillRect(24, 24, 208, 60); x.fillStyle = '#9fe08a'; x.font = 'bold 18px monospace'; x.fillText('ALARM  LINIE 3', 36, 50); x.fillText('SAAL WEST', 36, 74);
      for (let i = 0; i < 12; i++) { x.fillStyle = '#6a6e72'; x.fillRect(40 + (i % 3) * 60, 104 + Math.floor(i / 3) * 34, 44, 26); x.fillStyle = WEISS; x.font = '16px Arial'; x.fillText('123456789*0#'[i], 56 + (i % 3) * 60, 123 + Math.floor(i / 3) * 34); }
    } else {
      x.fillStyle = '#888'; x.fillRect(0, 0, B, H);
    }
  });
}
// Infotafel an einer Stele: Überschrift und ein paar Zeilen (die Schrift darunter ist nur angedeutet)
function steleBild(text) {
  return male('stele' + text, 256, 192, (x, B, H) => {
    const w = zufall(text.length * 7); x.fillStyle = '#20262e'; x.fillRect(0, 0, B, H); x.fillStyle = '#e8c96a'; x.fillRect(16, 16, 40, 4);
    x.fillStyle = WEISS; let gr = 30; x.font = `bold ${gr}px Georgia, serif`; while (x.measureText(text).width > B - 32 && gr > 14) { gr -= 2; x.font = `bold ${gr}px Georgia, serif`; } x.fillText(text, 16, 56);
    x.fillStyle = 'rgba(230,230,230,0.55)'; for (let i = 0; i < 7; i++) x.fillRect(16, 78 + i * 15, (B - 40) * (0.6 + w() * 0.4), 4);
  });
}
// Notausgang: grünes Schild mit laufendem Männchen, Tür und Pfeil (leuchtet)
function notBild() {
  return male('notausgang', 256, 128, (x, B, H) => {
    x.fillStyle = '#0f8a4a'; x.fillRect(0, 0, B, H); x.fillStyle = WEISS; x.fillRect(150, 18, 70, 92); x.fillStyle = '#0f8a4a'; x.fillRect(160, 28, 50, 82);
    x.fillStyle = WEISS; x.beginPath(); x.arc(110, 30, 11, 0, 7); x.fill(); x.lineWidth = 11; x.strokeStyle = WEISS; x.lineCap = 'round';
    x.beginPath(); x.moveTo(104, 46); x.lineTo(96, 76); x.lineTo(118, 100); x.moveTo(96, 76); x.lineTo(76, 104); x.moveTo(100, 54); x.lineTo(124, 66); x.moveTo(100, 54); x.lineTo(78, 62); x.stroke();
    x.beginPath(); x.moveTo(20, 64); x.lineTo(56, 64); x.stroke(); x.beginPath(); x.moveTo(20, 64); x.lineTo(34, 50); x.moveTo(20, 64); x.lineTo(34, 78); x.stroke();
  });
}
// Ein Fischernetz als durchsichtiges Bild (Maschen)
function netzBild() {
  const t = male('netz', 128, 128, (x) => { x.strokeStyle = '#6a5a40'; x.lineWidth = 3; for (let i = -128; i < 256; i += 18) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); x.beginPath(); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export const MUSEUM_FORMEN = ['vitrine', 'hochvitrine', 'kogge', 'kanone', 'anker', 'galionsfigur', 'sockel', 'saeule', 'museumsbank', 'kasse', 'shopregal', 'schliessfaecher',
  'garderobe', 'aufsteller', 'spendenbox', 'stadtmodell', 'ruestung', 'glocke', 'kistenstapel', 'leiter', 'kahn', 'linse', 'fischkisten', 'reuse', 'werkbank', 'staffelei',
  'waerterpult', 'alarmzentrale', 'gemaelde', 'stellwand', 'banner', 'steuerrad', 'stele', 'bodenstrahler', 'notausgang', 'kamera_museum', 'schirmstaender', 'umzugskarton',
  'werkzeugkiste', 'netz', 'ruder', 'kiste_holz', 'hubwagen', 'monitorwand', 'schluesselkasten', 'erstehilfe', 'museumstufen', 'portalsaeule', 'kandelaber', 'parkbank', 'radbuegel'];

export function museumForm(q) {
  if (!MUSEUM_FORMEN.includes(q.form)) return null;
  const quer = q.t !== undefined && q.h !== undefined && Math.abs(Math.sin(q.dreh || 0)) > 0.7;
  const g = new THREE.Group(), f = q.farbe || HOLZ, b = (quer ? q.t : q.b) || 1, t = (quer ? q.b : q.t) || 1, h = q.h || 1;
  const dazu = m => { m.castShadow = true; g.add(m); return m; };
  const K = (kb, kh, kt, x, y, z, farbe = f, extra) => { const k = new THREE.Mesh(new THREE.BoxGeometry(kb, kh, kt), mat(farbe, extra)); k.position.set(x, y, z); return dazu(k); };
  const R = (r, hoch, x, y, z, farbe = f, achse = 'y', r2 = r, seg = 14) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, hoch, seg), mat(farbe)); if (achse === 'x') k.rotation.z = Math.PI / 2; if (achse === 'z') k.rotation.x = Math.PI / 2; k.position.set(x, y, z); return dazu(k); };
  const S = (r, x, y, z, farbe = f, sy = 1, sx = 1, sz = 1) => { const k = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mat(farbe)); k.position.set(x, y, z); k.scale.set(sx, sy, sz); return dazu(k); };
  const T = (r, d, x, y, z, farbe = f, bogen = Math.PI * 2, seg = 20) => { const k = new THREE.Mesh(new THREE.TorusGeometry(r, d, 6, seg, bogen), mat(farbe)); k.position.set(x, y, z); return dazu(k); };       // Ring (steht in der x-y-Ebene)
  const B = (bild, bb, bh, x, y, z, extra = {}) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(bb, bh), new THREE.MeshLambertMaterial({ map: bild, ...extra })); k.position.set(x, y, z); g.add(k); return k; };
  const BL = (bild, bb, bh, x, y, z) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(bb, bh), new THREE.MeshBasicMaterial({ map: bild })); k.position.set(x, y, z); g.add(k); return k; };       // Bild, das selbst leuchtet
  const G = (gb, gh, gt, x, y, z, farbe = '#d8f0ff', dicht = 0.22) => { const k = new THREE.Mesh(new THREE.BoxGeometry(gb, gh, gt), new THREE.MeshLambertMaterial({ color: farbe, transparent: true, opacity: dicht, depthWrite: false })); k.position.set(x, y, z); g.add(k); return k; };
  const L = (kb, kh, kt, x, y, z, farbe, leucht, stark = 0.8) => K(kb, kh, kt, x, y, z, farbe, { emissive: leucht, emissiveIntensity: stark });
  const stange = (x1, y1, z1, x2, y2, z2, d = 0.02, farbe = '#3a2a1a') => { const a = new THREE.Vector3(x1, y1, z1), e = new THREE.Vector3(x2, y2, z2), l = a.distanceTo(e);       // dünne Stange von a nach e (Taue, Streben)
    const k = new THREE.Mesh(new THREE.BoxGeometry(d, d, l), mat(farbe)); k.position.copy(a).add(e).multiplyScalar(0.5); k.lookAt(e); return dazu(k); };
  const w = zufall((q.x || 1) * 3.1 + (q.z || 2) * 1.7 + b);

  switch (q.form) {
    case 'vitrine': {       // Pultvitrine: Holzschrank, oben Samt unter Glas, darin das Ausstellungsstück
      const hu = h - 0.28, samt = q.inhalt === 'muenzen' || q.inhalt === 'schmuck' ? '#1d2a4a' : SAMT;
      K(b, hu, t, 0, hu / 2, 0, f); K(b + 0.04, 0.06, t + 0.04, 0, 0.03, 0, dunkel(f, 0.6));
      for (const sx of [-1, 1]) K(0.02, hu - 0.16, 0.01, sx * (b / 2 - 0.1), hu / 2, t / 2 + 0.005, dunkel(f, 0.8));
      K(b * 0.3, 0.05, 0.01, 0, hu - 0.12, t / 2 + 0.006, MESSING);       // Messingschild vorn
      K(b - 0.06, 0.02, t - 0.06, 0, hu + 0.01, 0, samt);
      G(b - 0.04, 0.26, t - 0.04, 0, hu + 0.15, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(0.03, 0.28, 0.03, sx * (b / 2 - 0.02), hu + 0.14, sz * (t / 2 - 0.02), MESSING);
      K(b, 0.025, 0.03, 0, hu + 0.28, t / 2 - 0.015, MESSING); K(b, 0.025, 0.03, 0, hu + 0.28, -t / 2 + 0.015, MESSING);
      const y = hu + 0.03;
      if (q.inhalt === 'leer') { K(0.5, 0.05, 0.6, 0, y + 0.02, 0, dunkel(SAMT, 1.25)); K(0.14, 0.01, 0.48, 0.04, y + 0.05, 0.02, dunkel(SAMT, 0.6)); K(0.16, 0.005, 0.1, 0.3, y + 0.003, 0.4, PAPIER); }       // Kissen mit Abdruck: hier lag die Feder
      else if (q.inhalt === 'buchleer') { const st = K(0.6, 0.12, 0.4, 0, y + 0.08, 0, dunkel(f, 0.8)); st.rotation.x = -0.35; K(0.5, 0.01, 0.34, 0, y + 0.15, 0.02, dunkel(SAMT, 0.7)).rotation.x = -0.35; K(0.16, 0.005, 0.1, -0.5, y + 0.003, 0.3, PAPIER); }       // Buchpult, leer
      else if (q.inhalt === 'muenzen') { for (let i = 0; i < 42; i++) R(0.025, 0.008, -b / 2 + 0.18 + (i % 7) * (b - 0.36) / 6, y + 0.005, -t / 2 + 0.2 + Math.floor(i / 7) * (t - 0.4) / 5, i % 9 === 0 ? CHROM : GOLD, 'y', 0.025, 10); R(0.09, 0.12, b / 2 - 0.25, y + 0.06, t / 2 - 0.22, '#6a5a40', 'y', 0.11); }
      else if (q.inhalt === 'schmuck') { for (let i = 0; i < 6; i++) T(0.035, 0.008, -0.4 + i * 0.16, y + 0.04, -0.15, i % 2 ? GOLD : CHROM).rotation.x = -1.2; for (let i = 0; i < 14; i++) S(0.016, -0.35 + i * 0.05, y + 0.016, 0.15 + Math.sin(i * 0.45) * 0.08, i === 7 ? '#a3262a' : GOLD); K(0.12, 0.06, 0.1, 0.4, y + 0.03, 0.2, '#3a2a1a'); }
      else if (q.inhalt === 'karten') { for (let i = 0; i < 3; i++) { const k = K(0.48, 0.006, 0.36, -0.5 + i * 0.5, y + 0.004 + i * 0.002, (i - 1) * 0.06, PAPIER); k.rotation.y = (i - 1) * 0.12; K(0.3, 0.007, 0.2, -0.5 + i * 0.5, y + 0.006 + i * 0.002, (i - 1) * 0.06, i === 1 ? '#c8b080' : '#d0b888').rotation.y = (i - 1) * 0.12; } }
      else if (q.inhalt === 'kompass') { R(0.11, 0.06, -0.15, y + 0.03, 0, MESSING, 'y', 0.11, 20); R(0.09, 0.01, -0.15, y + 0.065, 0, WEISS, 'y', 0.09, 20); K(0.015, 0.012, 0.15, -0.15, y + 0.072, 0, '#a3262a').rotation.y = 0.6;
        stange(0.1, y + 0.01, 0.1, 0.25, y + 0.2, 0, 0.015, MESSING); stange(0.25, y + 0.2, 0, 0.4, y + 0.01, 0.1, 0.015, MESSING); T(0.15, 0.01, 0.25, y + 0.08, 0.05, MESSING, Math.PI / 2.5).rotation.z = 3.6; }
      break; }
    case 'hochvitrine': {       // hohe Glasvitrine an der Wand: Sockel, Glas, Böden, oben eine Leiste
      K(b, 0.35, t, 0, 0.175, 0, f); K(b, 0.12, t, 0, h - 0.06, 0, f); G(b - 0.04, h - 0.47, t - 0.04, 0, 0.35 + (h - 0.47) / 2, 0); K(b - 0.04, h - 0.47, 0.02, 0, 0.35 + (h - 0.47) / 2, -t / 2 + 0.02, SAMT);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(0.03, h - 0.47, 0.03, sx * (b / 2 - 0.02), 0.35 + (h - 0.47) / 2, sz * (t / 2 - 0.02), MESSING);
      for (const y of [0.37, 0.85, 1.32]) { G(b - 0.06, 0.015, t - 0.08, 0, y, 0, '#e8f6ff', 0.4);
        if (q.inhalt === 'kruege') for (let i = 0; i < 3; i++) { const x = (i - 1) * b * 0.28, z = (w() - 0.5) * 0.1, farbe = ['#8a5a3a', '#6a6a5a', '#b88a5a'][i]; R(0.06, 0.2, x, y + 0.11, z, farbe, 'y', 0.05); S(0.075, x, y + 0.1, z, farbe, 1.1); T(0.035, 0.008, x + 0.08, y + 0.13, z, farbe).rotation.y = Math.PI / 2; }
        else for (let i = 0; i < 2; i++) { const x = (i - 0.5) * b * 0.42; K(0.22, 0.28, 0.01, x, y + 0.15, -0.02, PAPIER).rotation.x = -0.12; R(0.025, 0.01, x, y + 0.06, 0.01, '#a3262a', 'z'); } }
      break; }
    case 'kogge': {       // großes Modell einer Kogge auf einem Podest (der Rumpf liegt in der Länge t)
      K(b, 0.55, t, 0, 0.275, 0, '#3a2a20'); K(b + 0.06, 0.04, t + 0.06, 0, 0.57, 0, MESSING); K(b * 0.5, 0.06, 0.01, 0, 0.35, t / 2 + 0.005, MESSING);
      const y0 = 0.62, L2 = t * 0.42;
      for (const z of [-L2 * 0.5, L2 * 0.5]) K(0.08, 0.14, 0.12, 0, y0 + 0.07, z, '#2a1a10');       // Böcke
      K(0.34, 0.22, L2 * 1.6, 0, y0 + 0.24, 0, '#6a4228'); K(0.48, 0.2, L2 * 1.75, 0, y0 + 0.42, 0, '#7a5030'); K(0.52, 0.05, L2 * 1.8, 0, y0 + 0.54, 0, '#3a2414');
      for (const sz of [-1, 1]) { const k = K(0.3, 0.2, 0.5, 0, y0 + 0.36, sz * L2 * 0.92, '#6a4228'); k.rotation.x = sz * 0.5; }       // Bug und Heck laufen spitz zu
      K(0.5, 0.26, 0.5, 0, y0 + 0.68, -L2 * 0.72, '#7a5030'); K(0.46, 0.2, 0.36, 0, y0 + 0.65, L2 * 0.78, '#7a5030');       // Kastelle hinten und vorn
      for (const sx of [-1, 1]) for (let i = 0; i < 8; i++) K(0.02, 0.08, 0.02, sx * 0.25, y0 + 0.6, -L2 * 0.5 + i * L2 * 0.14, '#3a2414');       // Reling
      R(0.03, 2.1, 0, y0 + 1.55, 0, '#3a2614'); K(1.1, 0.04, 0.04, 0, y0 + 2.2, 0.02, '#3a2614'); K(1.0, 0.04, 0.04, 0, y0 + 1.0, 0.02, '#3a2614');
      const segel = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.15, 4, 4), mat('#e6dcc0', { side: THREE.DoubleSide })); const p = segel.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.cos(p.getX(i) * 1.5) * (1 - Math.abs(p.getY(i)) * 0.8)); segel.geometry.computeVertexNormals(); segel.position.set(0, y0 + 1.6, 0.08); g.add(segel);
      { const streif = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.12), mat('#a3262a', { side: THREE.DoubleSide })); streif.position.set(0, y0 + 1.75, 0.2); g.add(streif); }
      K(0.02, 0.12, 0.2, 0, y0 + 2.66, 0.1, '#a3262a');       // Wimpel oben
      stange(0, y0 + 2.55, 0, 0, y0 + 0.6, L2 * 1.05, 0.01); stange(0, y0 + 2.55, 0, 0, y0 + 0.75, -L2 * 0.95, 0.01); for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) stange(0, y0 + 2.2 - i * 0.3, 0, sx * 0.27, y0 + 0.58, -0.15 + i * 0.15, 0.008);
      R(0.015, 0.5, 0, y0 + 0.62, L2 * 1.0 + 0.25, '#3a2614', 'z');       // Bugspriet
      break; }
    case 'kanone': {       // Schiffskanone auf einer Holzlafette mit vier kleinen Rädern, daneben Kugeln
      K(0.5, 0.18, 1.1, 0, 0.22, -0.1, '#4a3020'); K(0.08, 0.3, 1.0, -0.22, 0.4, -0.12, '#4a3020'); K(0.08, 0.3, 1.0, 0.22, 0.4, -0.12, '#4a3020');
      for (const sx of [-1, 1]) for (const z of [-0.5, 0.3]) { R(0.12, 0.07, sx * 0.3, 0.12, z, '#3a2414', 'x', 0.12, 12); R(0.03, 0.08, sx * 0.3, 0.12, z, '#22262b', 'x'); }
      R(0.13, 1.5, 0, 0.55, 0.15, '#2a2c2e', 'z', 0.1, 16); R(0.16, 0.12, 0, 0.55, -0.62, '#2a2c2e', 'z'); S(0.08, 0, 0.55, -0.72, '#2a2c2e'); R(0.12, 0.08, 0, 0.55, 0.88, '#2a2c2e', 'z', 0.14, 16); R(0.07, 0.02, 0, 0.55, 0.93, '#0a0a0a', 'z');
      for (const [x, z, y] of [[0.4, 0.55, 0.08], [0.55, 0.55, 0.08], [0.475, 0.68, 0.08], [0.475, 0.6, 0.2]]) S(0.08, x, y, z, '#1a1c1e');
      break; }
    case 'anker': {       // großer Eisenanker auf einem Steinsockel
      K(0.9, 0.12, 0.5, 0, 0.06, 0, '#b8ad98'); R(0.05, 1.35, 0, 0.82, 0, '#2e3134'); T(0.1, 0.025, 0, 1.56, 0, '#2e3134'); K(0.75, 0.08, 0.08, 0, 1.35, 0, '#4a3a2a');
      const arm = T(0.36, 0.045, 0, 0.5, 0, '#2e3134', Math.PI); arm.rotation.z = Math.PI; for (const sx of [-1, 1]) { const s = K(0.14, 0.1, 0.05, sx * 0.36, 0.58, 0, '#2e3134'); s.rotation.z = sx * 0.7; }
      break; }
    case 'galionsfigur': {       // eine Frau aus Holz, die sich nach vorn lehnt (früher vorn am Bug eines Schiffs)
      K(0.7, 0.2, 0.7, 0, 0.1, 0, '#3a2a20'); const kleid = '#d8cdb8', blau = '#3a5a7a', holz = '#a07a52';
      const k = R(0.2, 1.05, 0, 0.75, 0.05, kleid, 'y', 0.12); k.rotation.x = 0.25; R(0.15, 0.3, 0, 1.33, 0.2, kleid, 'y', 0.13).rotation.x = 0.35; K(0.3, 0.08, 0.24, 0, 1.2, 0.17, blau).rotation.x = 0.35;
      S(0.1, 0, 1.6, 0.34, holz, 1.15); S(0.11, 0, 1.63, 0.3, '#6a4a2a', 1.05, 1.05, 1.1); K(0.08, 0.35, 0.08, 0, 1.4, 0.22, '#6a4a2a').rotation.x = 0.6;       // Kopf und Haare
      for (const sx of [-1, 1]) { const a = R(0.04, 0.5, sx * 0.17, 1.38, 0.42, holz); a.rotation.x = 1.1; a.rotation.z = -sx * 0.2; }
      break; }
    case 'sockel': {       // weißer Sockel, darauf eine Büste, eine Vase oder ein Taucherhelm
      const hs = 1.05; K(b, hs, t, 0, hs / 2, 0, '#ebe6da'); K(b + 0.06, 0.05, t + 0.06, 0, hs + 0.025, 0, '#d9d3c4'); K(b + 0.06, 0.08, t + 0.06, 0, 0.04, 0, '#d9d3c4'); K(b * 0.5, 0.05, 0.01, 0, hs - 0.15, t / 2 + 0.005, MESSING);
      const y = hs + 0.05;
      if (q.drauf === 'bueste') { K(0.36, 0.12, 0.2, 0, y + 0.06, 0, '#4a4a4a'); S(0.2, 0, y + 0.2, 0, BRONZE, 0.55, 1.1, 0.7); R(0.06, 0.12, 0, y + 0.34, 0, BRONZE); S(0.1, 0, y + 0.47, 0.01, BRONZE, 1.2, 0.95, 1.05); S(0.105, 0, y + 0.51, -0.01, dunkel(BRONZE, 0.8), 0.7); }
      else if (q.drauf === 'vase') { R(0.08, 0.04, 0, y + 0.02, 0, '#2a4a8a'); R(0.15, 0.18, 0, y + 0.13, 0, '#e8ecf2', 'y', 0.08); S(0.16, 0, y + 0.27, 0, '#e8ecf2', 0.9); R(0.07, 0.16, 0, y + 0.42, 0, '#e8ecf2', 'y', 0.1); R(0.1, 0.03, 0, y + 0.51, 0, '#2a4a8a');
        for (let i = 0; i < 3; i++) T(0.155, 0.012, 0, y + 0.2 + i * 0.07, 0, '#2a4a8a').rotation.x = Math.PI / 2; }
      else { K(0.36, 0.08, 0.36, 0, y + 0.04, 0, '#8a5a30'); S(0.19, 0, y + 0.27, 0, '#b8743a', 1.05); R(0.15, 0.06, 0, y + 0.1, 0, '#8a5a30');
        for (const [ax, az] of [[0, 1], [0.95, 0.3], [-0.95, 0.3]]) { R(0.065, 0.04, ax * 0.18, y + 0.29, az * 0.18, '#8a5a30', 'z').rotation.y = Math.atan2(ax, az); R(0.05, 0.045, ax * 0.185, y + 0.29, az * 0.185, '#1a2a30', 'z').rotation.y = Math.atan2(ax, az); } }
      break; }
    case 'saeule': {       // alte Sandstein-Säule aus dem abgerissenen Rathaus, als Ausstellungsstück
      K(b, 0.12, t, 0, 0.06, 0, '#cfc2a2'); R(b * 0.36, h - 0.3, 0, (h - 0.3) / 2 + 0.12, 0, SAND, 'y', b * 0.32, 16); K(b * 0.9, 0.18, t * 0.9, 0, h - 0.09, 0, '#d8caa8');
      for (let i = 0; i < 8; i++) K(0.02, h - 0.4, 0.02, Math.sin(i * 0.785) * b * 0.33, (h - 0.3) / 2 + 0.12, Math.cos(i * 0.785) * b * 0.33, '#d0c29e');
      break; }
    case 'museumsbank': {       // Bank aus Leder ohne Lehne
      K(b, 0.12, t, 0, 0.4, 0, '#3a2420'); for (let i = 0; i < 3; i++) K(0.02, 0.005, t - 0.04, (i - 1) * b / 3, 0.462, 0, '#2a1814');
      for (const sx of [-1, 1]) { K(0.06, 0.34, t - 0.08, sx * (b / 2 - 0.12), 0.17, 0, '#1d1d1d'); K(0.06, 0.04, t - 0.08, sx * (b / 2 - 0.12), 0.02, 0, '#1d1d1d'); }
      K(b - 0.3, 0.03, 0.04, 0, 0.12, 0, '#1d1d1d'); break; }
    case 'kasse': {       // Kassentresen: Holz, Sandstein-Platte, Kasse, Kartenleser, Faltblätter, Eintrittskarten, Klingel
      K(b, h - 0.05, t, 0, (h - 0.05) / 2, 0, HOLZ_HELL); K(b + 0.06, 0.05, t + 0.08, 0, h - 0.025, 0, '#d8cdb4');
      for (let i = 0; i < 5; i++) K(b / 5 - 0.06, h - 0.25, 0.01, -b / 2 + (i + 0.5) * b / 5, (h - 0.05) / 2, t / 2 + 0.005, dunkel(HOLZ_HELL, 0.85));
      K(0.6, 0.08, 0.3, -0.4, 0.78, -t / 2 + 0.2, '#ddd'); K(0.45, 0.3, 0.03, -0.4, h + 0.17, -0.05, '#22262b').rotation.x = -0.3; K(0.4, 0.25, 0.01, -0.4, h + 0.17, -0.035, '#0a0c0e').rotation.x = -0.3;       // Kasse mit schwarzem Bildschirm
      K(0.09, 0.03, 0.16, 0.2, h + 0.015, 0.1, '#22262b'); K(0.07, 0.03, 0.01, 0.2, h + 0.05, 0.03, '#22262b').rotation.x = -0.4;       // Kartenleser
      for (let i = 0; i < 3; i++) K(0.22, 0.03, 0.3, 0.75 + i * 0.26, h + 0.015 + i * 0.002, 0.15, ['#1d3a5a', '#7a1f2a', '#e8c96a'][i]);       // Faltblätter
      R(0.06, 0.08, 1.4, h + 0.04, 0.0, '#e8e2d0', 'x'); S(0.04, -1.3, h + 0.03, 0.2, MESSING, 0.6);       // Kartenrolle, Klingel
      { const hocker = new THREE.Group(); hocker.position.set(-0.4, 0, -t / 2 - 0.45); g.add(hocker); const k = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 14), mat('#3a2420')); k.position.y = 0.72; hocker.add(k); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), mat(CHROM)); s.position.y = 0.36; hocker.add(s); }
      break; }
    case 'shopregal': {       // Regal im Museumsladen: Bücher oder Andenken (Schiffchen, Tassen, Postkarten)
      for (const sx of [-1, 1]) K(0.04, h, t, sx * (b / 2 - 0.02), h / 2, 0, '#e8e2d4'); K(b, h, 0.02, 0, h / 2, -t / 2 + 0.01, '#d8d0c0');
      for (let i = 0; i < 5; i++) { const y = 0.06 + i * (h - 0.1) / 4; K(b - 0.06, 0.03, t, 0, y, 0, '#e8e2d4'); if (i === 4) break;
        if (q.buecher) { for (let x = -b / 2 + 0.06; x < b / 2 - 0.08;) { const d = 0.03 + w() * 0.03; K(d - 0.004, 0.2 + w() * 0.06, t - 0.12, x + d / 2, y + 0.13, 0, ['#1d3a5a', '#7a1f2a', '#e8c96a', '#2e5a3a', '#d8d0c0', '#3a2a1a'][Math.floor(w() * 6)]); x += d; } }
        else if (i % 2) for (let x = -b / 2 + 0.15; x < b / 2 - 0.1; x += 0.22) { R(0.04, 0.09, x, y + 0.06, 0.05, ['#f2f2ee', '#1d3a5a', '#a3262a'][Math.floor(w() * 3)]); }
        else for (let x = -b / 2 + 0.2; x < b / 2 - 0.15; x += 0.36) { K(0.08, 0.06, 0.25, x, y + 0.05, 0, '#6a4228'); K(0.01, 0.16, 0.01, x, y + 0.13, 0, '#3a2614'); K(0.01, 0.1, 0.12, x + 0.005, y + 0.15, 0, WEISS); } }
      break; }
    case 'schliessfaecher': {       // Schließfächer für Taschen: Reihen aus Fächern mit Nummern und orangen Schlüsseln
      K(b, h, t, 0, h / 2, 0, '#9aa3ab'); const sp = Math.max(2, Math.round(b / 0.4)), zl = 4;
      for (let i = 0; i < sp; i++) for (let j = 0; j < zl; j++) { const x = -b / 2 + (i + 0.5) * b / sp, y = 0.12 + (j + 0.5) * (h - 0.16) / zl; K(b / sp - 0.03, (h - 0.16) / zl - 0.03, 0.01, x, y, t / 2 + 0.006, '#b8c0c8');
        K(0.03, 0.03, 0.02, x + b / sp * 0.32, y, t / 2 + 0.016, (i + j) % 3 ? '#e8801a' : '#444'); K(0.05, 0.025, 0.005, x - b / sp * 0.2, y + 0.08, t / 2 + 0.012, WEISS); }
      break; }
    case 'garderobe': {       // Kleiderstange mit Bügeln und zwei Mänteln, Hutablage
      for (const sx of [-1, 1]) { K(0.04, h, 0.04, sx * (b / 2 - 0.02), h / 2, 0, CHROM); K(0.04, 0.03, t, sx * (b / 2 - 0.02), 0.02, 0, CHROM); } R(0.015, b, 0, h - 0.25, 0, CHROM, 'x'); K(b, 0.02, t * 0.8, 0, h - 0.05, 0, CHROM);
      for (let i = 0; i < 7; i++) { const x = -b / 2 + 0.2 + i * (b - 0.4) / 6; K(0.36, 0.02, 0.02, x, h - 0.3, 0, '#8a6a4a').rotation.z = 0.05; if (i === 2 || i === 5) K(0.42, 0.85, 0.18, x, h - 0.75, 0, i === 2 ? '#2a3a4a' : '#5a3a2a'); }
      break; }
    case 'aufsteller': {       // Kunden-Stopper mit dem Plakat der Ausstellung
      for (const s of [-1, 1]) { const k = K(b, h, 0.03, 0, h / 2, s * 0.14, '#22262b'); k.rotation.x = -s * 0.14; const bild = B(museumBild(q.bild || 'plakat700'), b - 0.08, h - 0.1, 0, h / 2, s * 0.14 + s * 0.018); bild.rotation.x = -s * 0.14; if (s < 0) bild.rotation.y = Math.PI; }
      break; }
    case 'spendenbox': {       // Spendenkasten aus Plexiglas auf einem Ständer, ein paar Münzen und Scheine darin
      R(0.15, 0.03, 0, 0.015, 0, '#22262b'); R(0.025, 0.8, 0, 0.42, 0, '#22262b'); K(0.34, 0.03, 0.34, 0, 0.83, 0, '#22262b'); G(0.32, 0.34, 0.32, 0, 1.01, 0, '#e8f6ff', 0.35);
      for (let i = 0; i < 8; i++) R(0.018, 0.005, (w() - 0.5) * 0.24, 0.85 + i * 0.002, (w() - 0.5) * 0.24, i % 2 ? GOLD : CHROM, 'y', 0.018, 8); K(0.12, 0.004, 0.06, 0.05, 0.87, 0, '#7aa86a').rotation.y = 0.5;
      K(0.34, 0.02, 0.34, 0, 1.19, 0, '#22262b'); K(0.08, 0.005, 0.01, 0, 1.201, 0, '#000'); K(0.3, 0.1, 0.005, 0, 1.05, 0.162, WEISS); break; }
    case 'stadtmodell': {       // die Altstadt im Kleinen auf einem Tisch, unter Glas
      K(b, h - 0.3, t, 0, (h - 0.3) / 2, 0, '#e8e2d4'); K(b + 0.04, 0.04, t + 0.04, 0, h - 0.28, 0, '#c8c0b0');
      const y = h - 0.26; K(b - 0.1, 0.01, t - 0.1, 0, y, 0, '#a8b08a'); K(b - 0.1, 0.012, 0.36, 0, y + 0.002, -t / 2 + 0.25, '#5a8aa8'); K(0.12, 0.013, t * 0.6, 0.6, y + 0.003, 0.1, '#5a8aa8');       // Hafen und Fleet
      for (let i = 0; i < 70; i++) { const px = (w() - 0.5) * (b - 0.4), pz = -t / 2 + 0.55 + w() * (t - 0.8); if (Math.abs(px - 0.6) < 0.12 || (Math.abs(px + 0.2) < 0.3 && Math.abs(pz - 0.1) < 0.25)) continue;
        const hb = 0.06 + w() * 0.05, hh = 0.06 + w() * 0.06; K(hb, hh, 0.07, px, y + hh / 2, pz, ['#e8dcc0', '#c89070', '#d8c8a8'][i % 3]); const d = K(hb * 0.75, 0.05, 0.075, px, y + hh + 0.02, pz, '#a8442a'); d.rotation.z = Math.PI / 4; d.scale.set(1, 1, 1); }
      K(0.18, 0.12, 0.34, -0.2, y + 0.06, 0.1, '#b8a888'); R(0.04, 0.32, -0.2, y + 0.22, -0.05, '#b8a888'); R(0.05, 0.12, -0.2, y + 0.43, -0.05, '#5a8a7a', 'y', 0.001, 8);       // Marienkirche
      R(0.004, 0.08, 0.5, y + 0.04, -t / 2 + 0.52, '#ddd'); K(0.035, 0.022, 0.002, 0.52, y + 0.07, -t / 2 + 0.52, '#d0202a');       // das rote Fähnchen am alten Fischerhaus
      G(b - 0.04, 0.36, t - 0.04, 0, y + 0.18, 0, '#e8f6ff', 0.15); for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(0.025, 0.37, 0.025, sx * (b / 2 - 0.02), y + 0.18, sz * (t / 2 - 0.02), CHROM);
      break; }
    case 'ruestung': {       // Rüstung der alten Stadtwache auf einem Ständer, daneben eine Hellebarde
      K(0.5, 0.06, 0.4, 0, 0.03, 0, '#3a2a20'); R(0.025, 0.9, 0, 0.5, 0, '#3a2a20');
      const eisen = '#8a9096'; for (const sx of [-1, 1]) { R(0.06, 0.5, sx * 0.1, 0.55, 0, eisen, 'y', 0.05); R(0.065, 0.12, sx * 0.1, 0.32, 0.01, eisen); }
      K(0.36, 0.1, 0.22, 0, 0.85, 0, dunkel(eisen, 0.8)); S(0.21, 0, 1.12, 0, eisen, 1.2, 1.0, 0.65); for (const sx of [-1, 1]) { S(0.09, sx * 0.24, 1.36, 0, eisen, 0.8); R(0.045, 0.4, sx * 0.27, 1.1, 0.02, eisen); }
      R(0.06, 0.1, 0, 1.46, 0, '#d8b090'); S(0.12, 0, 1.6, 0, eisen, 0.75); K(0.36, 0.02, 0.12, 0, 1.56, 0, eisen); K(0.02, 0.08, 0.2, 0, 1.68, 0, eisen);       // Helm mit Kamm und Krempe
      R(0.015, 1.95, 0.36, 0.975, 0.05, '#5a3a20'); K(0.16, 0.18, 0.01, 0.42, 1.88, 0.05, eisen); K(0.04, 0.24, 0.01, 0.36, 2.02, 0.05, eisen); break; }
    case 'glocke': {       // alte Ratsglocke in einem Holzgestell, mit Zettel
      for (const sx of [-1, 1]) { K(0.1, h, 0.1, sx * (b / 2 - 0.05), h / 2, 0, '#6a4a2a'); K(0.1, 0.06, t, sx * (b / 2 - 0.05), 0.03, 0, '#6a4a2a'); }
      K(b, 0.12, 0.12, 0, h - 0.06, 0, '#6a4a2a'); R(0.05, 0.1, 0, h - 0.17, 0, '#3a3020');
      const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.5, 18, 1, true), mat(BRONZE, { side: THREE.DoubleSide })); gl.position.set(0, h - 0.5, 0); dazu(gl); S(0.16, 0, h - 0.25, 0, BRONZE, 0.5); T(0.34, 0.03, 0, h - 0.75, 0, BRONZE).rotation.x = Math.PI / 2;
      K(0.12, 0.16, 0.005, 0.22, h - 0.55, 0.3, WEISS).rotation.x = 0.3; break; }
    case 'kistenstapel': {       // Transportkisten der Leihgaben, eine offen mit Holzwolle
      K(b, 0.6, t, 0, 0.3, 0, '#b98a55'); K(b * 0.6, 0.5, t * 0.7, -b * 0.15, 0.85, -t * 0.1, '#a87a48'); K(b * 0.4, 0.4, t * 0.5, b * 0.28, 0.8, t * 0.2, '#c99a65');
      K(b * 0.36, 0.05, t * 0.46, b * 0.28, 1.0, t * 0.2, '#d8c088'); for (const [x, y, z] of [[0, 0.3, t / 2 + 0.003], [-b * 0.15, 0.85, -t * 0.1 + t * 0.35 + 0.003]]) { K(0.3, 0.1, 0.004, x, y, z, '#c0202a'); K(0.24, 0.04, 0.005, x, y, z + 0.002, WEISS); }
      for (const x of [-b / 2 + 0.05, b / 2 - 0.05]) K(0.04, 0.6, 0.02, x, 0.3, t / 2 + 0.01, '#8a6a3a'); break; }
    case 'leiter': {       // Stehleiter aus Aluminium
      for (const s of [-1, 1]) { for (const sx of [-1, 1]) { const k = K(0.04, h, 0.03, sx * b * 0.4, h / 2, s * 0.22, CHROM); k.rotation.x = -s * 0.22; }
        if (s < 0) for (let i = 1; i < 7; i++) { const y = i * h / 7; K(b * 0.8, 0.03, 0.08, 0, y, -0.22 + y * 0.22, '#aab0b6'); } }
      K(b * 0.86, 0.04, 0.24, 0, h, 0, '#3a6ac0'); break; }
    case 'kahn': {       // geteerter Fischerkahn auf Holzböcken (die Länge ist b), mit Bänken, Rudern, Netz und Laterne
      for (const x of [-b * 0.3, b * 0.3]) K(0.14, 0.25, t * 0.7, x, 0.125, 0, '#6a4a2a');
      const y0 = 0.25; K(b * 0.8, 0.08, t * 0.5, 0, y0 + 0.04, 0, TEER);
      for (const sz of [-1, 1]) { const s = K(b * 0.86, 0.5, 0.05, 0, y0 + 0.3, sz * t * 0.36, '#3a2e24'); s.rotation.x = sz * 0.45; K(b * 0.86, 0.05, 0.07, 0, y0 + 0.53, sz * t * 0.44, '#6a4a2a'); }
      for (const sx of [-1, 1]) { const st = K(0.5, 0.5, t * 0.62, sx * b * 0.45, y0 + 0.3, 0, '#3a2e24'); st.rotation.z = sx * 0.6; st.scale.z = 0.8; }       // Bug und Heck
      K(0.08, 0.6, 0.08, b * 0.53, y0 + 0.5, 0, '#3a2e24');
      for (const x of [-b * 0.15, b * 0.2]) K(0.2, 0.04, t * 0.78, x, y0 + 0.36, 0, '#8a6a4a');
      for (const sz of [-1, 1]) { const r = K(b * 0.62, 0.03, 0.07, -0.1, y0 + 0.56, sz * t * 0.42, '#b08a5a'); r.rotation.y = sz * 0.05; }
      K(0.5, 0.12, 0.4, -b * 0.3, y0 + 0.14, 0.05, '#7a6a4a'); K(0.1, 0.16, 0.1, b * 0.36, y0 + 0.16, -0.1, '#2a2a22'); G(0.08, 0.1, 0.08, b * 0.36, y0 + 0.16, -0.1, '#ffe0a0', 0.5);
      break; }
    case 'linse': {       // Linse vom Leuchtturm: viele Glasringe auf einem Messingfuß
      R(0.4, 0.12, 0, 0.06, 0, '#3a3a3a'); R(0.3, 0.5, 0, 0.37, 0, MESSING, 'y', 0.22); K(0.04, 1.35, 0.04, -0.38, 1.25, 0, MESSING); K(0.04, 1.35, 0.04, 0.38, 1.25, 0, MESSING);
      for (let i = 0; i < 9; i++) { const y = 0.7 + i * 0.15, r = 0.36 - Math.abs(i - 4) * 0.035; const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 6, 22), new THREE.MeshLambertMaterial({ color: '#cfefff', transparent: true, opacity: 0.45, depthWrite: false })); ring.rotation.x = Math.PI / 2; ring.position.set(0, y, 0); g.add(ring); }
      { const kern = R(0.12, 0.25, 0, 1.3, 0, '#e8f8ff'); kern.material.transparent = true; kern.material.opacity = 0.6; kern.material.depthWrite = false; } R(0.36, 0.05, 0, 2.0, 0, MESSING); S(0.14, 0, 2.05, 0, MESSING, 0.6); break; }
    case 'fischkisten': {       // gestapelte Fischkisten aus Holz, eine Taurolle davor
      for (let i = 0; i < 3; i++) { const y = 0.12 + i * 0.26, x = (i % 2 ? 0.05 : -0.04); K(b * 0.9, 0.24, t * 0.8, x, y, 0, i === 1 ? '#5a7a9a' : '#a8885a'); K(b * 0.8, 0.2, t * 0.7, x, y + 0.03, 0, i === 1 ? '#3a5a7a' : '#7a5a3a'); K(0.3, 0.06, 0.005, x, y, t * 0.4 + 0.003, WEISS); }
      for (let i = 0; i < 4; i++) T(0.18 - i * 0.03, 0.03, b * 0.2, 0.05 + i * 0.04, t / 2 + 0.25, '#c8b088').rotation.x = Math.PI / 2; break; }
    case 'reuse': {       // Fischreuse: Ringe aus Holz, dazwischen Netz
      for (let i = 0; i < 5; i++) { const r = 0.3 - i * 0.03, z = -t / 2 + 0.1 + i * (t - 0.2) / 4; T(r, 0.015, 0, r + 0.02, z, '#7a5a3a'); }
      const n = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.17, t - 0.2, 14, 1, true), new THREE.MeshLambertMaterial({ map: netzBild(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); n.rotation.x = Math.PI / 2; n.position.set(0, 0.3, 0); g.add(n); break; }
    case 'werkbank': {       // Werkbank des Restaurators: Schraubstock, Pinsel, Leim, Lampe, Schachtel mit weißen Handschuhen
      K(b, 0.06, t, 0, h - 0.03, 0, '#b08a5a'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) K(0.06, h - 0.06, 0.06, sx * (b / 2 - 0.06), (h - 0.06) / 2, sz * (t / 2 - 0.06), '#7a5a3a'); K(b - 0.1, 0.03, t - 0.1, 0, 0.18, 0, '#7a5a3a');
      K(0.16, 0.1, 0.12, -b / 2 + 0.15, h + 0.05, t / 2 - 0.08, '#3a5a8a'); R(0.01, 0.14, -b / 2 + 0.15, h + 0.06, t / 2, CHROM, 'x');
      for (let i = 0; i < 4; i++) R(0.012, 0.2, 0.1 + i * 0.05, h + 0.05, -0.15, ['#c8a060', '#3a2a1a', '#a3262a', '#c8a060'][i], 'z').rotation.z = 0.1 * i;
      R(0.04, 0.12, 0.5, h + 0.06, 0.05, WEISS); R(0.03, 0.1, 0.6, h + 0.05, -0.05, '#e8c040');
      K(0.24, 0.08, 0.16, -0.3, h + 0.04, 0.05, '#e8e2d4'); for (let i = 0; i < 3; i++) K(0.08, 0.02, 0.12, -0.36 + i * 0.06, h + 0.085, 0.05, WEISS);
      R(0.06, 0.03, b / 2 - 0.2, h + 0.015, -t / 2 + 0.12, SCHWARZ); stange(b / 2 - 0.2, h + 0.03, -t / 2 + 0.12, b / 2 - 0.25, h + 0.5, -t / 2 + 0.25, 0.02, SCHWARZ); L(0.14, 0.08, 0.14, b / 2 - 0.3, h + 0.48, -t / 2 + 0.35, '#fff8e0', '#ffe8a0', 0.6);
      K(b, 0.6, 0.02, 0, h + 0.4, -t / 2 + 0.01, '#9a9a8a'); for (let i = 0; i < 6; i++) K(0.03, 0.18 + w() * 0.1, 0.03, -b / 2 + 0.3 + i * 0.25, h + 0.4, -t / 2 + 0.04, i % 2 ? CHROM : '#a3262a');       // Werkzeugwand
      break; }
    case 'staffelei': {       // Staffelei mit einem Bild, das gerade restauriert wird
      for (const sx of [-1, 1]) { const k = K(0.04, h, 0.04, sx * 0.25, h / 2, 0, '#8a6a4a'); k.rotation.z = sx * 0.1; } const hinten = K(0.04, h * 0.9, 0.04, 0, h * 0.45, -0.3, '#8a6a4a'); hinten.rotation.x = -0.32;
      K(0.6, 0.04, 0.08, 0, 0.75, 0.04, '#8a6a4a'); K(0.6, 0.5, 0.03, 0, 1.03, 0.04, '#d8c8a8'); B(museumBild('fischer'), 0.56, 0.46, 0, 1.03, 0.058).material.color.set('#c8bca0');
      K(0.26, 0.2, 0.004, 0.1, 1.08, 0.06, '#e8dcc0'); break; }
    case 'waerterpult': {       // Pult des Wärters: Wachbuch (offen), Telefon, Funkgerät, Taschenlampen-Ladestation, Lampe
      K(b, 0.05, t, 0, h - 0.025, 0, '#7a6a5a'); K(b, h - 0.05, 0.03, 0, (h - 0.05) / 2, -t / 2 + 0.015, '#5a5048'); for (const sx of [-1, 1]) K(0.04, h - 0.05, t, sx * (b / 2 - 0.02), (h - 0.05) / 2, 0, '#5a5048');
      K(0.6, h - 0.05, t - 0.05, b / 2 - 0.34, (h - 0.05) / 2, 0, '#6a6058'); for (let i = 0; i < 3; i++) K(0.5, 0.2, 0.01, b / 2 - 0.34, 0.15 + i * 0.22, t / 2 - 0.02, '#7a7068');
      K(0.5, 0.025, 0.34, -0.3, h + 0.012, 0.08, '#f4efe0'); K(0.01, 0.03, 0.34, -0.3, h + 0.02, 0.08, '#3a2a1a'); K(0.52, 0.015, 0.36, -0.3, h + 0.002, 0.08, '#1d3a5a');
      for (let i = 0; i < 6; i++) K(0.16, 0.003, 0.012, -0.42, h + 0.026, -0.04 + i * 0.04, '#666'); K(0.03, 0.003, 0.03, -0.2, h + 0.027, 0.02, '#1a3a8a');       // Zeilen und der dicke Haken
      K(0.2, 0.06, 0.16, 0.4, h + 0.03, 0.05, '#22262b'); K(0.2, 0.04, 0.05, 0.4, h + 0.08, 0.05, '#22262b');       // Telefon
      K(0.08, 0.2, 0.05, 0.75, h + 0.1, -0.15, '#22262b'); K(0.01, 0.12, 0.01, 0.77, h + 0.26, -0.15, '#22262b'); L(0.02, 0.02, 0.01, 0.75, h + 0.16, -0.12, '#2ad05a', '#2ad05a', 1.2);
      R(0.06, 0.02, -0.9, h + 0.01, -0.15, SCHWARZ); stange(-0.9, h + 0.02, -0.15, -0.85, h + 0.4, -0.1, 0.015, SCHWARZ); R(0.06, 0.1, -0.82, h + 0.38, -0.03, '#2a4a3a', 'y', 0.02);
      break; }
    case 'alarmzentrale': {       // grauer Kasten der Alarmanlage mit Bedienfeld und blinkendem roten Licht, darunter Kabelkanal
      K(b, h * 0.6, t, 0, h * 0.62, 0, '#c8cacc'); B(museumBild('alarm'), b * 0.5, h * 0.4, -b * 0.15, h * 0.65, t / 2 + 0.003);
      L(0.05, 0.05, 0.02, b * 0.3, h * 0.82, t / 2 + 0.01, '#ff2020', '#ff2020', 2); L(0.05, 0.05, 0.02, b * 0.3, h * 0.72, t / 2 + 0.01, '#204020', '#30c030', 0.2);
      K(0.08, h * 0.32, 0.06, b * 0.3, h * 0.16, 0, '#9aa0a6'); K(b * 0.9, 0.06, 0.04, 0, h * 0.95, t / 2 - 0.02, '#9aa0a6'); break; }
    // ---------------- Bilder und Sachen an der Wand (Mitte = Nullpunkt)
    case 'gemaelde': {       // Ölbild im goldenen Rahmen, darüber eine kleine Bilderleuchte, darunter ein Messingschild
      const hb = q.hoch || 0.8; K(b + 0.16, hb + 0.16, 0.06, 0, 0, 0.03, '#a8822a'); K(b + 0.05, hb + 0.05, 0.065, 0, 0, 0.034, '#6a4a18');
      B(museumBild(q.bild), b, hb, 0, 0, 0.07); K(b * 0.35, 0.025, 0.08, 0, hb / 2 + 0.16, 0.08, MESSING); K(0.03, 0.03, 0.08, 0, hb / 2 + 0.12, 0.04, MESSING);
      K(0.22, 0.06, 0.01, 0, -hb / 2 - 0.16, 0.01, MESSING); break; }
    case 'stellwand': {       // freistehende Ausstellungswand mit einer großen Tafel auf beiden Seiten
      const hw = 1.45; K(b, hw, q.t || 0.12, 0, hw / 2 + 0.05, 0, '#f0ece2'); K(b + 0.02, 0.05, (q.t || 0.12) + 0.1, 0, 0.025, 0, '#2a2a2a');
      B(museumBild(q.bild), b - 0.2, hw * 0.55, 0, hw * 0.62, (q.t || 0.12) / 2 + 0.004); const r = B(museumBild(q.bild), b - 0.2, hw * 0.55, 0, hw * 0.62, -(q.t || 0.12) / 2 - 0.004); r.rotation.y = Math.PI; break; }
    case 'banner': {       // Fahne an einem Ausleger an der Fassade (hängt von 4,2 m bis 1,9 m)
      K(0.06, 0.06, 0.9, 0, 4.25, 0.45, '#2a2a2a'); K(0.08, 0.2, 0.06, 0, 4.25, 0.03, '#2a2a2a'); K(0.04, 0.04, 0.8, 0, 1.9, 0.48, '#2a2a2a');
      // zwei Bilder Rücken an Rücken: So ist die Schrift von beiden Seiten richtig herum zu lesen
      for (const s of [1, -1]) { const bb = B(museumBild(q.bild), 0.8, 2.3, s * 0.004, 3.07, 0.48); bb.rotation.y = s * Math.PI / 2; } break; }
    case 'steuerrad': {       // Steuerrad eines Schiffs an der Wand
      T(0.3, 0.03, 0, 0, 0.06, '#6a4228', Math.PI * 2, 28); T(0.18, 0.02, 0, 0, 0.06, '#6a4228', Math.PI * 2, 24); R(0.07, 0.08, 0, 0, 0.06, '#4a3020', 'z');
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = K(0.035, 0.42, 0.035, Math.sin(a) * 0.23, Math.cos(a) * 0.23, 0.06, '#6a4228'); k.rotation.z = -a; R(0.022, 0.12, Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.06, '#6a4228').rotation.z = -a; }
      R(0.025, 0.08, 0, 0, 0.02, MESSING, 'z'); break; }
    case 'stele': {       // Infostele: schräge Tafel auf einem Fuß
      K(0.34, 0.03, 0.2, 0, 0.015, 0, '#20262e'); K(0.05, 0.9, 0.05, 0, 0.47, 0, '#20262e'); const tf = K(0.36, 0.28, 0.03, 0, 0.98, 0.02, '#20262e'); tf.rotation.x = -0.55;
      const bi = BL(steleBild(q.text || 'Ausstellung'), 0.34, 0.255, 0, 0.98 + 0.009, 0.02 + 0.015); bi.rotation.x = -0.55; break; }
    case 'bodenstrahler': {       // kleiner Strahler am Boden, leuchtet nach oben
      R(0.07, 0.05, 0, 0.025, 0, '#22262b'); const k = R(0.05, 0.1, 0, 0.09, 0.02, '#22262b'); k.rotation.x = -0.4; L(0.06, 0.01, 0.06, 0, 0.14, 0.04, '#fff6d0', '#fff2b0', 1.4).rotation.x = -0.4; break; }
    case 'notausgang': {       // grünes Notausgang-Schild, leuchtet
      K(0.42, 0.22, 0.04, 0, 0, 0.02, '#e8e8e8'); BL(notBild(), 0.38, 0.19, 0, 0, 0.042); break; }
    case 'kamera_museum': {       // Überwachungskamera an der Wand (Höhe 1,3 m), mit kleinem roten Licht
      K(0.1, 0.14, 0.04, 0, 1.32, 0.02, '#e8e8e8'); K(0.04, 0.04, 0.2, 0, 1.36, 0.12, '#e8e8e8'); K(0.12, 0.1, 0.24, 0, 1.33, 0.3, '#f2f2f2').rotation.x = 0.25; R(0.035, 0.03, 0, 1.31, 0.43, SCHWARZ, 'z');
      L(0.015, 0.015, 0.01, 0.04, 1.36, 0.42, '#401010', '#401010', 0.1); break; }
    case 'schirmstaender': R(0.12, 0.5, 0, 0.25, 0, '#4a4a4a', 'y', 0.11); for (const [x, farbe] of [[-0.04, '#1d3a5a'], [0.05, '#2a2a2a']]) { R(0.012, 0.8, x, 0.55, 0, '#3a2a1a'); T(0.04, 0.01, x - 0.04, 0.95, 0, farbe, Math.PI); K(0.08, 0.4, 0.06, x, 0.5, 0, farbe); } break;
    case 'umzugskarton': K(0.5, 0.36, 0.38, 0, 0.18, 0, '#c8a070'); K(0.5, 0.005, 0.06, 0, 0.362, 0, '#b8b0a0'); K(0.2, 0.1, 0.005, 0.1, 0.22, 0.192, WEISS); K(0.14, 0.004, 0.14, -0.1, 0.364, 0.05, '#e8c96a').rotation.y = 0.3; break;
    case 'werkzeugkiste': K(0.45, 0.22, 0.22, 0, 0.11, 0, '#c0202a'); K(0.46, 0.04, 0.23, 0, 0.23, 0, '#a01a22'); K(0.2, 0.03, 0.03, 0, 0.28, 0, SCHWARZ); for (const sx of [-1, 1]) K(0.03, 0.05, 0.03, sx * 0.1, 0.26, 0, SCHWARZ); K(0.05, 0.04, 0.01, 0, 0.18, 0.115, CHROM); break;
    case 'netz': {       // Fischernetz an der Wand, oben an einer Stange, mit Korken
      K(b, 0.05, 0.05, 0, 1.38, 0.04, '#6a4a2a'); const n = B(netzBild(), b, 1.05, 0, 0.85, 0.035, { transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }); n.material.map.repeat.set(b * 1.5, 1.6);
      for (let i = 0; i < Math.round(b * 2); i++) S(0.04, -b / 2 + 0.2 + i * 0.5, 0.36 + (i % 2) * 0.04, 0.06, i % 3 ? '#e8701a' : '#d8c8a8', 0.7, 1.2); break; }
    case 'ruder': { const k = K(0.05, 2.0, 0.04, 0, 1.0, 0.12, '#a07a4a'); k.rotation.z = 0.12; const bl = K(0.18, 0.6, 0.025, -0.1, 0.32, 0.12, '#a07a4a'); bl.rotation.z = 0.12; break; }
    case 'kiste_holz': { const s = q.klein ? 0.65 : 1; K(0.8 * s, 0.6 * s, 0.6 * s, 0, 0.3 * s, 0, '#b98a55'); for (const y of [0.08, 0.52]) K(0.82 * s, 0.06 * s, 0.62 * s, 0, y * s, 0, '#9a7040'); K(0.04, 0.6 * s, 0.62 * s, 0, 0.3 * s, 0, '#9a7040'); K(0.3 * s, 0.12 * s, 0.004, 0.15 * s, 0.3 * s, 0.302 * s, '#222'); break; }
    case 'hubwagen': { K(0.55, 0.08, 1.15, 0, 0.06, 0.2, '#c0202a'); for (const sx of [-1, 1]) K(0.16, 0.06, 1.1, sx * 0.18, 0.04, 0.22, '#c0202a'); K(0.16, 0.25, 0.12, 0, 0.18, -0.4, '#c0202a'); stange(0, 0.3, -0.44, 0, 1.1, -0.62, 0.035, '#c0202a'); K(0.3, 0.04, 0.04, 0, 1.12, -0.63, SCHWARZ);
      K(0.8, 0.12, 1.0, 0, 0.16, 0.25, '#c8a878'); K(0.7, 0.5, 0.7, 0, 0.47, 0.25, '#b98a55'); break; }
    case 'monitorwand': {       // vier Bildschirme an einem Gestell (alle schwarz: der Strom ist weg)
      K(b, 0.06, 0.06, 0, 1.38, 0.03, '#3a3a3a'); for (let i = 0; i < 4; i++) { const x = -b / 2 + (i % 2 + 0.5) * b / 2, y = 1.1 - Math.floor(i / 2) * 0.36; K(b / 2 - 0.08, 0.32, 0.05, x, y, 0.07, '#15181c'); }
      B(museumBild('monitore'), b - 0.2, 0.64, 0, 0.92, 0.1); for (const sx of [-1, 1]) K(0.04, 0.5, 0.04, sx * b * 0.3, 1.15, 0.03, '#3a3a3a'); break; }
    case 'schluesselkasten': {       // Schlüsselkasten an der Wand, Glastür offen, Haken 7 ist leer
      K(0.5, 0.6, 0.08, 0, 1.15, 0.04, '#8a6a4a'); K(0.46, 0.56, 0.01, 0, 1.15, 0.085, '#e8e2d4');
      for (let i = 0; i < 12; i++) { const x = -0.16 + (i % 4) * 0.11, y = 1.33 - Math.floor(i / 4) * 0.18; K(0.012, 0.012, 0.04, x, y, 0.1, CHROM); K(0.04, 0.015, 0.003, x, y - 0.035, 0.092, WEISS); if (i !== 6) { K(0.02, 0.05, 0.01, x, y - 0.03, 0.11, i % 3 ? MESSING : CHROM); R(0.015, 0.01, x, y - 0.065, 0.11, ['#c0202a', '#2a6ac0', '#2ac06a'][i % 3], 'z'); } }
      const tuer = G(0.46, 0.56, 0.01, 0.23, 1.15, 0.32, '#e8f6ff', 0.3); tuer.rotation.y = -1.2; break; }
    case 'erstehilfe': K(0.36, 0.28, 0.12, 0, 1.2, 0.06, '#1a8a4a'); K(0.14, 0.04, 0.005, 0, 1.2, 0.122, WEISS); K(0.04, 0.14, 0.005, 0, 1.2, 0.122, WEISS); break;
    // ---------------- draußen vor dem Museum
    case 'museumstufen': {       // drei flache Stufen aus Sandstein vor der Tür, links und rechts eine Wange
      const breit = q.b || 4.6; for (let i = 0; i < 3; i++) K(breit - 0.4, 0.035 * (3 - i), 0.75, 0, 0.0175 * (3 - i), -0.9 + i * 0.75, i % 2 ? '#d8ccae' : '#cfc2a2');
      for (const sx of [-1, 1]) { K(0.35, 0.5, 2.25, sx * (breit / 2 - 0.1), 0.25, -0.15, '#cbbd9a'); K(0.4, 0.06, 2.3, sx * (breit / 2 - 0.1), 0.53, -0.15, '#d8caa8'); }
      break; }
    case 'portalsaeule': { K(0.6, 0.3, 0.6, 0, 0.15, 0, '#cbbd9a'); R(0.2, 3.7, 0, 2.15, 0, SAND, 'y', 0.18, 16); K(0.56, 0.25, 0.56, 0, 4.12, 0, '#d8caa8'); for (let i = 0; i < 10; i++) K(0.02, 3.5, 0.02, Math.sin(i * 0.628) * 0.19, 2.15, Math.cos(i * 0.628) * 0.19, '#d4c6a2'); break; }
    case 'kandelaber': { R(0.14, 0.4, 0, 0.2, 0, '#1d2421', 'y', 0.18); R(0.05, 2.6, 0, 1.6, 0, '#1d2421'); for (const sx of [-1, 1]) { K(0.5, 0.04, 0.04, sx * 0.22, 2.75, 0, '#1d2421'); K(0.2, 0.06, 0.2, sx * 0.45, 2.73, 0, '#1d2421'); L(0.16, 0.26, 0.16, sx * 0.45, 2.88, 0, '#fff0c0', '#ffd88a', 0.9); R(0.12, 0.12, sx * 0.45, 3.06, 0, '#1d2421', 'y', 0.02, 4); } break; }
    case 'parkbank': { for (let i = 0; i < 3; i++) K(b || 1.8, 0.04, 0.12, 0, 0.45, -0.15 + i * 0.14, '#8a6a4a'); for (let i = 0; i < 2; i++) K(b || 1.8, 0.1, 0.03, 0, 0.62 + i * 0.14, -0.25, '#8a6a4a');
      for (const sx of [-1, 1]) { K(0.05, 0.45, 0.45, sx * 0.75, 0.225, -0.02, '#2a2e2a'); K(0.05, 0.45, 0.05, sx * 0.75, 0.68, -0.25, '#2a2e2a'); } break; }
    case 'radbuegel': { const n = Math.round(b / 0.8); for (let i = 0; i < n; i++) { const bu = T(0.36, 0.025, -b / 2 + 0.4 + i * 0.8, 0.04, 0, STAHL, Math.PI); bu.rotation.y = Math.PI / 2; }
      const rad = moebelForm({ form: 'fahrrad', farbe: '#2a6a4a' }); rad.position.set(-b / 2 + 0.55, 0, 0.15); g.add(rad); break; }
  }
  return g;
}
