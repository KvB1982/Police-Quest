// Blaulicht über Möwenbrück – der Fernseher läuft (seit 11.12.2026, Kristian: „Fernseher soll dann auch laufen“).
//
// Das Bild auf dem Fernseher ist selbst gemalt: eine kleine Malfläche, die etwa zwölfmal pro Sekunde neu gemalt wird.
// Zwei Programme:
//   'tv'    – Fernsehen: Nachrichten, Wetterkarte, Fußball, ein Naturfilm vom Meer (wechselt alle paar Sekunden)
//   'spiel' – die Spielkonsole: ein Rennspiel, die Straße läuft auf einen zu
// Alles ist ausgedacht: keine echten Sender, keine echten Spiele.
//
// main.js ruft:  const tv = baueFernseher();  gruppe.add(tv.gruppe);  tv.stelle(x, y, z, dreh);  tv.an('tv' | 'spiel' | null);  tv.schritt(dt)
import * as THREE from 'three';

const BREIT = 256, HOCH = 144;      // Bildpunkte der Malfläche
const TAKT = 1 / 12;                // so oft wird neu gemalt (Sekunden)
const SENDUNG = 7;                  // so viele Sekunden läuft eine Sendung, dann kommt die nächste
const SCHEIN = 0.9;                 // so hell leuchtet der Fernseher ins Zimmer

export function baueFernseher() {
  const c = document.createElement('canvas'); c.width = BREIT; c.height = HOCH;
  const x = c.getContext('2d');
  const bild = new THREE.CanvasTexture(c); bild.colorSpace = THREE.SRGBColorSpace;
  const gruppe = new THREE.Group();
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(1.03, 0.57), new THREE.MeshBasicMaterial({ map: bild }));
  const licht = new THREE.PointLight('#9fc4ff', 0, 5, 1.6); licht.position.set(0, 0, 0.7);
  gruppe.add(schirm, licht); gruppe.visible = false;
  let was = null, t = 0, rest = 0;

  // ---- die Sendungen. t = Sekunden seit dem Einschalten
  const rund = (mx, my, r, farbe) => { x.fillStyle = farbe; x.beginPath(); x.arc(mx, my, r, 0, 7); x.fill(); };
  const kasten = (a, b, w, h, farbe) => { x.fillStyle = farbe; x.fillRect(a, b, w, h); };
  const nachrichten = () => {
    kasten(0, 0, BREIT, HOCH, '#17335c'); kasten(0, 0, BREIT, 18, '#0f2444');
    for (let i = 0; i < 5; i++) kasten(150 + i * 22, 28 + Math.sin(t * 0.6 + i) * 3, 16, 52, i % 2 ? '#24508c' : '#2d62a8');       // die Wand im Studio
    rund(78, 62, 17, '#e2b58f'); kasten(50, 80, 56, 50, '#3a3f4a'); kasten(72, 80, 12, 22, '#f2f2f2');       // die Sprecherin: Kopf, Jacke, Bluse
    kasten(60, 44, 36, 10, '#6a4a2a'); kasten(74, 68 + (Math.sin(t * 9) > 0.3 ? 1 : 0), 8, 2, '#8a3a30');      // Haare, Mund (bewegt sich)
    kasten(0, 108, BREIT, 22, '#c0392b'); kasten(0, 130, BREIT, 14, '#f2f2f2');
    x.fillStyle = '#ffffff'; x.font = '700 13px Arial, sans-serif'; x.fillText('NACHRICHTEN', 8, 124);
    x.fillStyle = '#1b1e23'; x.font = '11px Arial, sans-serif'; x.fillText('Möwenbrück · Hafen · Wetter · Sport · Möwenbrück · Hafen · Wetter · Sport', 8 - (t * 28) % 150, 141);
  };
  const wetter = () => {
    kasten(0, 0, BREIT, HOCH, '#5aa0d8');
    x.fillStyle = '#6fae5a'; x.beginPath(); x.moveTo(40, 144); x.lineTo(60, 70); x.lineTo(110, 40); x.lineTo(190, 52); x.lineTo(226, 100); x.lineTo(210, 144); x.fill();       // das Land
    const sonne = (mx, my) => { rund(mx, my, 9, '#ffd23a'); x.strokeStyle = '#ffd23a'; x.lineWidth = 2; for (let i = 0; i < 8; i++) { const w = i * 0.785 + t * 0.5; x.beginPath(); x.moveTo(mx + Math.cos(w) * 12, my + Math.sin(w) * 12); x.lineTo(mx + Math.cos(w) * 16, my + Math.sin(w) * 16); x.stroke(); } };
    const wolke = (mx, my) => { rund(mx, my, 9, '#f4f6f8'); rund(mx + 10, my + 2, 7, '#f4f6f8'); rund(mx - 10, my + 3, 6, '#f4f6f8'); };
    sonne(100, 70); sonne(170, 110); wolke(140 + Math.sin(t * 0.4) * 8, 66); wolke(80 + Math.sin(t * 0.3 + 2) * 6, 112);
    x.fillStyle = '#ffffff'; x.font = '700 14px Arial, sans-serif'; x.fillText('18°', 112, 96); x.fillText('16°', 182, 134);
    kasten(0, 0, BREIT, 18, '#1d4f7c'); x.fillStyle = '#ffffff'; x.font = '700 12px Arial, sans-serif'; x.fillText('DAS WETTER', 8, 13);
  };
  const fussball = () => {
    kasten(0, 0, BREIT, HOCH, '#2f8a3f'); for (let i = 0; i < 8; i += 2) kasten(i * 32, 0, 32, HOCH, '#35963f');
    x.strokeStyle = '#eaf4ea'; x.lineWidth = 2; x.strokeRect(10, 10, BREIT - 20, HOCH - 20); x.beginPath(); x.moveTo(128, 10); x.lineTo(128, 134); x.stroke(); x.beginPath(); x.arc(128, 72, 20, 0, 7); x.stroke();
    for (let i = 0; i < 10; i++) rund(128 + Math.sin(t * 0.7 + i * 2.1) * 90, 72 + Math.cos(t * 0.5 + i * 1.3) * 48, 4, i % 2 ? '#d93a2f' : '#f2f2f2');       // die Spieler laufen
    rund(128 + Math.sin(t * 1.3) * 70, 72 + Math.sin(t * 2.1) * 36, 2.5, '#ffffff');       // der Ball
    kasten(8, 6, 70, 16, '#10202c'); x.fillStyle = '#ffffff'; x.font = '700 11px Arial, sans-serif'; x.fillText('MÖW 1 : 1 HAF', 12, 18);
  };
  const meer = () => {
    const g = x.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, '#f6b26b'); g.addColorStop(1, '#f9e0a8'); x.fillStyle = g; x.fillRect(0, 0, BREIT, 80);
    rund(180, 70, 22, '#ffe9a8'); kasten(0, 78, BREIT, 66, '#2c6a94');
    for (let i = 0; i < 7; i++) kasten((i * 43 + t * 12) % 300 - 30, 88 + i * 8, 26, 2, '#7fb4d6');       // Wellen
    const bx = 60 + (t * 6) % 160; kasten(bx, 84, 30, 6, '#3a2a1a'); x.fillStyle = '#f4f1e6'; x.beginPath(); x.moveTo(bx + 14, 84); x.lineTo(bx + 14, 58); x.lineTo(bx + 30, 84); x.fill();       // ein Segelboot
    for (let i = 0; i < 3; i++) { const mx = 40 + i * 50 + Math.sin(t + i) * 10, my = 30 + i * 8 + Math.sin(t * 2 + i) * 3; x.strokeStyle = '#3a3a3a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(mx - 6, my); x.lineTo(mx, my + 3); x.lineTo(mx + 6, my); x.stroke(); }       // Möwen
  };
  const rennen = () => {
    kasten(0, 0, BREIT, 70, '#6ab6ee'); kasten(0, 70, BREIT, 74, '#3f9a4a');
    for (let i = 0; i < 6; i++) { const mx = (i * 60 - t * 8) % 320; x.fillStyle = '#4f7f5a'; x.beginPath(); x.moveTo(mx - 40, 70); x.lineTo(mx, 40 + (i % 3) * 8); x.lineTo(mx + 40, 70); x.fill(); }       // Berge am Horizont
    const kurve = Math.sin(t * 0.5) * 40;       // die Straße biegt mal links, mal rechts
    x.fillStyle = '#4a4f57'; x.beginPath(); x.moveTo(128 + kurve - 6, 70); x.lineTo(128 + kurve + 6, 70); x.lineTo(236, 144); x.lineTo(20, 144); x.fill();
    for (let i = 0; i < 6; i++) { const k = ((i / 6 + t * 1.4) % 1), y = 70 + k * k * 74, m = 128 + kurve * (1 - k * k), w = 1 + k * 5; kasten(m - w / 2, y, w, 4 + k * 8, '#f2f2f2'); }       // Mittelstreifen laufen auf dich zu
    const ax = 128 + Math.sin(t * 1.7) * 26; kasten(ax - 16, 112, 32, 14, '#d93a2f'); kasten(ax - 11, 104, 22, 10, '#9a2a22'); kasten(ax - 17, 124, 8, 6, '#15181c'); kasten(ax + 9, 124, 8, 6, '#15181c');       // dein Rennauto von hinten
    const gx = 128 + kurve * 0.6 + Math.sin(t * 0.9) * 14, gk = (t * 0.23) % 1; kasten(gx - 5 - gk * 6, 78 + gk * 20, 10 + gk * 12, 5 + gk * 6, '#2d62a8');       // ein Gegner weiter vorn
    kasten(6, 6, 84, 16, '#10202c'); x.fillStyle = '#ffd23a'; x.font = '700 11px Arial, sans-serif'; x.fillText('RUNDE 2/3  ' + (120 + Math.floor(Math.sin(t * 0.5) * 30 + 30)) + ' km/h', 10, 18);
  };
  const SENDUNGEN = [nachrichten, wetter, fussball, meer];

  return {
    gruppe,
    // Wohin gehört das Bild? (x, y, z) = Mitte des Bildschirms, dreh = wohin er schaut
    stelle(px, py, pz, dreh) { gruppe.position.set(px, py, pz); gruppe.rotation.y = dreh; },
    // Einschalten ('tv' oder 'spiel') oder ausschalten (null)
    an(art) { if (art !== was) { was = art || null; t = 0; rest = 0; } gruppe.visible = !!was; licht.intensity = was ? SCHEIN : 0; },
    laeuft: () => was,
    schritt(dt) {
      if (!was) return;
      t += dt; rest -= dt; if (rest > 0) return; rest = TAKT;
      if (was === 'spiel') rennen(); else SENDUNGEN[Math.floor(t / SENDUNG) % SENDUNGEN.length]();
      bild.needsUpdate = true;
      licht.intensity = SCHEIN * (0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1));       // das Licht flackert leicht mit dem Bild
    },
  };
}
