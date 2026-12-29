// Blaulicht über Möwenbrück – baut aus den Daten eines Ortes (daten.js) die 3D-Welt.
// Drinnen besteht alles aus einfachen Formen: Kisten, Rollen, Kugeln. Die große Stadt baut stadtbau.js.
// Fertige Modelle (assets/modelle/) ersetzen die Kisten, sobald sie geladen sind.

import * as THREE from 'three';
import { polizistBewegen, ladePolizist, polizistSitz, polizistBlick, polizistSchellen } from './polizist.js';
import * as MOD from './modelle.js';
import { baueStadt, radForm, RAD_BREIT } from './stadtbau.js';
import * as BILD from './bilder.js';
import { mauerwerk, dachMitPfannen } from './mauerwerk.js';
import { moebelForm, backen } from './einrichtung.js';
import { einloesen } from './moebelmodelle.js';
import { WACHE_X, WACHE_Z, WACHE_UMRISS } from './wache.js';
import { MUSEUM_X, MUSEUM_Z } from './museum.js';
import { LAEDEN } from './laeden.js';
import { hundEinsetzen, hundTempo } from './hund.js';
import { kacheln } from './kacheln.js';
import { fernAuto, nahForm } from './fern.js';
import { innenKachel } from './innenruhe.js';
import { tuerTrennen, tuerInnen, tuerRahmen, innenraum, verbeulen } from './autoinnen.js';
import { WX, WZ, STOCK, HAUS, KERN, DACH, HAUSTUER } from './wohnung.js';

const mat = (farbe, extra = {}) => new THREE.MeshLambertMaterial({ color: farbe, ...extra });
const kiste = (b, h, t, farbe, extra) => new THREE.Mesh(new THREE.BoxGeometry(b, h, t), mat(farbe, extra));

// ---------------------------------------------------------------------------------------------
// Eine Figur aus einfachen Formen. look = Farben für Hemd, Hose, Haut, Haar, Mütze, Rucksack …
// ---------------------------------------------------------------------------------------------
export function figur(look = {}) {
  const g = new THREE.Group();
  const bauch = look.bauch || 1;
  const bein = () => { const b = new THREE.Group(); const m = kiste(0.2, 0.8, 0.22, look.hose || '#333'); m.position.y = -0.4; b.add(m); b.position.y = 0.8; return b; };
  const arm = () => { const a = new THREE.Group(); const m = kiste(0.15, 0.62, 0.17, look.hemd || '#888'); m.position.y = -0.3; a.add(m);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(look.haut || '#f0c8a0')); hand.position.y = -0.65; a.add(hand); a.position.y = 1.42; return a; };
  const bl = bein(), br = bein(); bl.position.x = -0.13; br.position.x = 0.13;
  const al = arm(), ar = arm(); al.position.x = -0.33 * bauch; ar.position.x = 0.33 * bauch;
  const rumpf = kiste(0.5 * bauch, 0.68, 0.3 * bauch, look.hemd || '#888'); rumpf.position.y = 1.14;
  const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), mat(look.haut || '#f0c8a0')); kopf.position.y = 1.68;
  const haar = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(look.haar || '#5a3b22'));
  haar.position.set(0, 1.71, -0.02);
  g.add(bl, br, al, ar, rumpf, kopf, haar);
  // Zwei kleine Augen, damit man sieht, wohin die Figur schaut.
  for (const x of [-0.07, 0.07]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), mat('#222')); a.position.set(x, 1.7, 0.17); g.add(a); }
  if (look.bart) { const b = kiste(0.16, 0.04, 0.05, look.bart); b.position.set(0, 1.62, 0.18); g.add(b); }
  if (look.muetze) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.1, 14), mat(look.muetze)); m.position.y = 1.86; g.add(m);
    const s = kiste(0.24, 0.02, 0.14, '#1b2a4a'); s.position.set(0, 1.82, 0.2); g.add(s);
  }
  if (look.rucksack) { const r = kiste(0.36, 0.42, 0.16, look.rucksack); r.position.set(0, 1.2, -0.23 * bauch); g.add(r); }
  if (look.klein) g.scale.setScalar(look.klein);
  const kopfTeile = g.children.filter(k => k.position.y > 1.55); for (const k of kopfTeile) k.userData.y0 = k.position.y;
  g.userData = { bl, br, al, ar, schritt: 0, kopfTeile };
  // Sitzt jemand am Boden (der verletzte Wärter)? Dann die Beine nach vorn und alles ein Stück tiefer.
  if (look.sitzt) {
    bl.rotation.x = br.rotation.x = -Math.PI / 2 + 0.12; al.rotation.x = -0.5; ar.rotation.x = -2.6; ar.rotation.z = -0.5;       // eine Hand am Kopf
    const tief = new THREE.Group(); tief.position.y = -0.68; tief.add(...g.children); g.add(tief); g.userData.sitzt = true;
  }
  // Gibt es für diese Person ein fertiges Modell mit Knochen (assets/modelle/<modell>.glb)? Dann ersetzt es die Klötzchen, sobald es geladen ist.
  if (look.arbeit) polizistSitz(g, look.arbeit, look.sitzHoch);       // sitzt auf einem Stuhl und arbeitet: 'tippen', 'lesen' oder 'ruhe' (polizist.js)
  if (look.schellen) polizistSchellen(g, look.schellen);       // Handschellen: 'vorn' oder 'hinten'
  if (look.hinkt) g.userData.hinkt = true;       // zieht beim Gehen das rechte Bein nach (hinkPose in polizist.js)
  if (look.modell) ladePolizist(g, look.modell, look.art || 'polizei', look.sitzt ? 'sitzen' : null, look.weste ? 'weste' : look.rucksack || null, null, look.wollmuetze || null, look.toenen || null);
  return g;
}

// Kleine Bewegungen für alle, die herumstehen: atmen, sich zu dir drehen, beim Sprechen mit den Händen reden.
//   zeit = Sekunden seit Spielstart · spricht = sagt die Figur gerade etwas? · zu = Winkel, in den sie schauen soll (oder null)
export function figurLeben(g, dt, zeit, spricht, zu) {
  const u = g.userData;
  if (!u.al && !u.mixer) return;
  if (u.grund === undefined) { u.grund = g.rotation.y; u.atemTakt = Math.abs(Math.sin(g.position.x * 12.9 + g.position.z * 78.2)) * 6; u.rede = 0; }
  // Wer auf einem Stuhl sitzt, dreht nur den Kopf zu dir, nicht den ganzen Körper
  if (u.sitzSoll) { polizistBlick(g, zu); zu = null; } else if (u.blickZu != null) polizistBlick(g, null);
  // langsam drehen: zu dir, wenn du nah bist – sonst zurück in die Grundstellung
  let d = (zu ?? u.grund) - g.rotation.y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  if (u.sitzt) { if (u.mixer) polizistBewegen(g, dt, 0); return; }
  g.rotation.y += d * Math.min(1, dt * 4);
  // Ein fertiges Modell atmet mit seiner eigenen Bewegung "stehen" (läuft es gerade jemandem hinterher, bewegt es sich schon selbst)
  if (u.mixer) { if (!u.selbst) polizistBewegen(g, dt, 0); return; }
  if (!u.al) return;
  const t = zeit + u.atemTakt;       // nicht „takt“ nennen: So heißt in polizist.js schon der Schritt-Takt beim Gehen
  u.rede += ((spricht ? 1 : 0) - u.rede) * Math.min(1, dt * 6);
  // Atmen: Die Arme pendeln ganz leicht. Beim Sprechen hebt sich ein Arm und wippt im Takt der Worte.
  u.al.rotation.z = -0.04 - Math.sin(t * 1.3) * 0.02; u.ar.rotation.z = 0.04 + Math.sin(t * 1.3) * 0.02;
  u.al.rotation.x = Math.sin(t * 0.7) * 0.04 - u.rede * (0.25 + Math.sin(t * 5.1) * 0.12);
  u.ar.rotation.x = -Math.sin(t * 0.7) * 0.04 - u.rede * (0.9 + Math.sin(t * 6.3) * 0.28);
  if (u.kopfTeile) for (const k of u.kopfTeile) k.position.y = k.userData.y0 + Math.sin(t * 1.3) * 0.006 + u.rede * Math.abs(Math.sin(t * 6.3)) * 0.012;
}

// Beine und Arme schwingen lassen. tempo = wie schnell die Figur gerade läuft (0 = steht).
export function figurBewegen(g, dt, tempo) {
  const u = g.userData;
  if (u.mixer) return polizistBewegen(g, dt, tempo);        // das fertige Modell hat eigene Bewegungen (polizist.js)
  if (u.hund) return hundTempo(g, tempo);                    // Lotte bewegt sich selbst (hund.js), sie braucht nur das Tempo
  if (!u.bl) return;
  u.schritt += dt * tempo * 2.6;
  const w = tempo > 0.1 ? Math.sin(u.schritt) * 0.7 : 0;
  u.bl.rotation.x = w; u.br.rotation.x = -w; u.al.rotation.x = -w * 0.8; u.ar.rotation.x = w * 0.8;
}

// Lotte, der Diensthund. Zuerst ein Hund aus Kisten; sobald das Modell geladen ist, tauscht hund.js ihn gegen die Schäferhündin.
function hund() {
  const g = new THREE.Group();
  const fell = '#8a5a2a';
  const k = kiste(0.3, 0.3, 0.8, fell); k.position.y = 0.5;
  const kopf = kiste(0.24, 0.24, 0.3, fell); kopf.position.set(0, 0.72, 0.5);
  const nase = kiste(0.12, 0.1, 0.16, '#2a1a12'); nase.position.set(0, 0.68, 0.7);
  const schwanz = kiste(0.07, 0.07, 0.36, fell); schwanz.position.set(0, 0.66, -0.52); schwanz.rotation.x = -0.7;
  g.add(k, kopf, nase, schwanz);
  for (const [x, z] of [[-0.11, 0.3], [0.11, 0.3], [-0.11, -0.3], [0.11, -0.3]]) { const b = kiste(0.09, 0.38, 0.09, fell); b.position.set(x, 0.19, z); g.add(b); }
  for (const x of [-0.1, 0.1]) { const o = kiste(0.08, 0.14, 0.05, '#2a1a12'); o.position.set(x, 0.9, 0.42); g.add(o); }
  g.userData = { schwanz, hund: true, kisten: [...g.children] };
  hundEinsetzen(g);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Ein Auto aus Kisten. Vorn ist bei +z. Mit polizei = true bekommt es Streifen und Blaulicht.
// ---------------------------------------------------------------------------------------------
// Wo die Blaulicht-Leiste auf dem Streifenwagen sitzt (Anteil an Höhe und Länge des Autos).
// So stark ist der Lack ein Spiegel (0 = gar nicht, 1 = ganz).
const LACK_METALL = 0.35;
// Der Streifenwagen im Stil des Spiels (seit 28.11.2026): schlichte Formen, matte Farben, kein Spiegeln.
// Mit ?altesauto in der Adresse kommt zum Vergleich der alte, fotoechte Wagen.
export const STREIFE_STIL = typeof location === 'undefined' || !new URLSearchParams(location.search).has('altesauto');
const STREIFE_DATEI = STREIFE_STIL ? 'streifenwagen_modern' : 'streifenwagen';
const LEISTE_HOCH = 0.968, LEISTE_VOR = -0.05;
// Das Spiegelbild für den Lack: main.js baut es einmal und gibt es hierher (spiegelBild).
let spiegel = null; const lacke = [];
export function spiegelBild(bild) { spiegel = bild; for (const m of lacke) { m.envMap = bild; m.needsUpdate = true; } }

// Eine Haube mit runden Ecken (für das Blaulicht): ein Kasten, dessen Ecken abgerundet sind.
function haube(b, h, t) {
  const r = Math.min(h, t) * 0.42, f = new THREE.Shape();
  f.moveTo(-b / 2 + r, 0); f.lineTo(b / 2 - r, 0); f.quadraticCurveTo(b / 2, 0, b / 2, r); f.lineTo(b / 2, h - r); f.quadraticCurveTo(b / 2, h, b / 2 - r, h);
  f.lineTo(-b / 2 + r, h); f.quadraticCurveTo(-b / 2, h, -b / 2, h - r); f.lineTo(-b / 2, r); f.quadraticCurveTo(-b / 2, 0, -b / 2 + r, 0);
  const g = new THREE.ExtrudeGeometry(f, { depth: t - 2 * r * 0.5, bevelEnabled: true, bevelSize: r * 0.5, bevelThickness: r * 0.5, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(t - r) / 2); return g;
}

// Die Polizei-Folie: Ein gemaltes Bild (blaues Band, gelber Streifen, Schrift POLIZEI) wird von der Seite auf den Lack "geklebt".
// Das macht das Malprogramm der Grafikkarte: Nur helle Stellen (Lack) an den Seiten bekommen Folie, Fenster und Reifen bleiben frei.
// Zahlen: wo das Band sitzt, als Anteil an der Höhe des Autos (0 = Boden, 1 = Dach).
const FOLIE = STREIFE_STIL ? { unten: 0.40, oben: 0.60, vorn: 0.90, hinten: 0.04 } : { unten: 0.47, oben: 0.66, vorn: 0.88, hinten: 0.05 };
// Ab dieser Helligkeit gilt eine Stelle als Lack. Der neue Wagen hat graublaue Scheiben und graue Leisten, die frei bleiben sollen.
const LACK_AB = STREIFE_STIL ? '0.30' : '0.10';
let folienBild = null;
function folie() {
  if (folienBild) return folienBild;
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512;
  const x = c.getContext('2d'), B = c.width, H = c.height;
  const y1 = H * (1 - FOLIE.oben), y2 = H * (1 - FOLIE.unten), x1 = B * FOLIE.hinten, x2 = B * FOLIE.vorn;
  x.fillStyle = '#1549b5'; x.fillRect(x1, y1, x2 - x1, y2 - y1);
  x.fillStyle = '#d8ee2a'; x.fillRect(x1, y2 - (y2 - y1) * 0.16, x2 - x1, (y2 - y1) * 0.16);     // leuchtgelber Streifen unten am Band
  x.fillStyle = '#ffffff'; x.font = `800 ${Math.round((y2 - y1) * 0.7)}px "Arial Narrow", Arial, sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('POLIZEI', B * 0.5, y1 + (y2 - y1) * 0.44);
  folienBild = new THREE.CanvasTexture(c); folienBild.colorSpace = THREE.SRGBColorSpace; folienBild.anisotropy = 8;
  return folienBild;
}
function folieKleben(material, gr) {
  material.onBeforeCompile = sh => {
    sh.uniforms.folie = { value: folie() };
    sh.uniforms.autoMass = { value: new THREE.Vector3(gr.x, gr.y, gr.z) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOrt;\nvarying vec3 vRicht;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrt = position; vRicht = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOrt;\nvarying vec3 vRicht;\nuniform sampler2D folie;\nuniform vec3 autoMass;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float hell = dot(diffuseColor.rgb, vec3(0.3333));
          float lack = smoothstep(LACK_AB, LACK_AB + 0.12, hell) * (1.0 - smoothstep(0.08, 0.2, diffuseColor.r - diffuseColor.g));   // nicht auf Fenster, nicht auf rote Rücklichter
          float seite = smoothstep(0.45, 0.7, abs(normalize(vRicht).x));
          vec2 fo = vec2(vOrt.z / autoMass.z + 0.5, vOrt.y / autoMass.y);
          if (vOrt.x > 0.0) fo.x = 1.0 - fo.x;      // damit die Schrift auf beiden Seiten richtig herum steht
          vec4 f = texture2D(folie, fo);
          folieStark = f.a * lack * seite;
          // Hinten läuft das Band über die Heckklappe weiter (dasselbe Bild, ein Stück ohne Schrift).
          float heck = smoothstep(0.5, 0.75, -normalize(vRicht).z) * step(vOrt.z, -0.3 * autoMass.z);
          vec4 h = texture2D(folie, vec2(0.2, fo.y));
          folieStark = max(folieStark, h.a * lack * heck);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(f.rgb, h.rgb, step(0.5, heck)), folieStark);
        }`)
      .replace('void main() {', 'float folieStark = 0.0;\nvoid main() {')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.1, folieStark);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.45, folieStark);');
    sh.fragmentShader = `#define LACK_AB ${LACK_AB}\n` + sh.fragmentShader;
  };
}

// Nummernschilder vorn und hinten am Streifenwagen (ausgedachtes Kennzeichen). Zahlen: wo sie sitzen, als Anteil an Höhe und Länge.
const SCHILD = { vornHoch: 0.30, vornZ: 0.5, hintenHoch: 0.49, hintenZ: 0.485, breit: 0.52, hoch: 0.115 };
let schildBild = null;
function kennzeichen(g, gr) {
  if (!schildBild) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d');
    x.fillStyle = '#111'; x.fillRect(0, 0, 512, 112); x.fillStyle = '#f6f6f2'; x.beginPath(); x.roundRect(5, 5, 502, 102, 12); x.fill();
    x.fillStyle = '#1b3fa6'; x.beginPath(); x.roundRect(5, 5, 52, 102, [12, 0, 0, 12]); x.fill();
    x.fillStyle = '#111'; x.font = '700 78px "Arial Narrow", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MB·P 114', 284, 60, 430);
    schildBild = new THREE.CanvasTexture(c); schildBild.colorSpace = THREE.SRGBColorSpace; schildBild.anisotropy = 8;
  }
  const m = new THREE.MeshStandardMaterial({ map: schildBild, roughness: 0.6 });
  for (const vorn of [1, -1]) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(SCHILD.breit, SCHILD.hoch), m);
    s.position.set(0, gr.y * (vorn > 0 ? SCHILD.vornHoch : SCHILD.hintenHoch), vorn * (gr.z * (vorn > 0 ? SCHILD.vornZ : SCHILD.hintenZ) + 0.012));
    if (vorn < 0) s.rotation.y = Math.PI;
    g.add(s);
  }
}

// Die Räder eines Wagens drehen: weg = wie weit er schon gerollt ist (Meter), lenk = Einschlag der Vorderräder (−1 … 1)
export function autoRaeder(g, weg, lenk = 0) {
  for (const r of g.userData.raeder || []) { r.rad.rotation.x = weg / r.r; if (r.vorn) r.lenk.rotation.y += (lenk * 0.45 - r.lenk.rotation.y) * 0.2; }
}
// ---- Lichter am Auto (seit 11.12.2026, Kristian: „Kein Rücklicht“, „Auto muss auch eine Hupe haben und Blinker“)
// Die Lampen selbst sind schon auf das Modell gemalt. Davor sitzen kleine Lichtflecke, die nur leuchten, wenn das Licht an ist:
// zwei rote Rücklichter (nachts schwach, beim Bremsen kräftig – auch am Tag), ein weißes Rückfahrlicht, vier gelbe Blinker an den Ecken.
// Wo sie sitzen, wird aus den Maßen des Modells gerechnet. LICHT_ORT = Anteile: breit = wie weit außen (1 = ganz am Rand samt Spiegeln),
// hoch = Höhe der Rücklichter (1 = Dach), vornHoch = Höhe der Scheinwerfer. Für ein Modell mit anderen Lampen: eigene Zeile mit seinem Namen.
const LICHT_ORT = { sonst: { breit: 0.7, hoch: 0.62, vornHoch: 0.5 } };
function lichterBauen(g, bb, sorte) {
  const O = LICHT_ORT[sorte] || LICHT_ORT.sonst;
  const fleck = (farbe, x, y, z) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: BILD.schein(farbe, farbe.replace(/[\d.]+\)$/, '0)')), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(x, y, z); m.visible = false; m.renderOrder = 2; g.add(m); return m; };
  const hx = bb.max.x * O.breit, y = bb.max.y * O.hoch, hz = bb.min.z - 0.03, vz = bb.max.z + 0.03, L = { rueck: [], links: [], rechts: [] };
  for (const s of [-1, 1]) {
    L.rueck.push(fleck('rgba(255,40,25,1)', s * hx, y, hz));
    const seite = s > 0 ? L.links : L.rechts;       // im Auto ist links = +x
    seite.push(fleck('rgba(255,170,30,1)', s * hx * 1.12, y, hz + 0.08), fleck('rgba(255,170,30,1)', s * hx * 1.12, bb.max.y * O.vornHoch, vz - 0.1));
  }
  L.weiss = fleck('rgba(255,255,255,1)', -hx * 0.55, y - 0.06, hz);
  g.userData.lichter = L;
}
// Jedes Bild: Lichter des Wagens stellen. wie = { an (Licht eingeschaltet), brems, rueck, links, rechts } – links/rechts = dieser Blinker leuchtet gerade
export function autoLichter(g, wie = {}) {
  const L = g.userData.lichter; if (!L) return;
  const stell = (m, hell, breit, hoch) => { m.visible = hell > 0; if (hell > 0) { m.material.opacity = hell; m.scale.set(breit, hoch, 1); } };
  for (const r of L.rueck) wie.brems ? stell(r, 1, 0.95, 0.6) : stell(r, wie.an ? 0.6 : 0, 0.6, 0.36);
  for (const b of L.links) stell(b, wie.links ? 1 : 0, 0.5, 0.5);
  for (const b of L.rechts) stell(b, wie.rechts ? 1 : 0, 0.5, 0.5);
  stell(L.weiss, wie.rueck ? 0.9 : 0, 0.4, 0.4);
}
export function autoModell(farbe = '#f4f4f4', polizei = false, sorte = 'auto_kombi', ohneLampen = false) {
  const g = new THREE.Group(), kisten = new THREE.Group();
  g.add(kisten);
  const unten = kiste(1.9, 0.6, 4.4, farbe); unten.position.y = 0.62;
  const oben = kiste(1.7, 0.56, 2.3, '#263238'); oben.position.set(0, 1.2, -0.25);
  const dach = kiste(1.72, 0.08, 2.2, farbe); dach.position.set(0, 1.5, -0.25);
  kisten.add(unten, oben, dach);
  for (const [x, z] of [[-0.95, 1.4], [0.95, 1.4], [-0.95, -1.4], [0.95, -1.4]]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14), mat('#1a1a1a')); r.rotation.z = Math.PI / 2; r.position.set(x, 0.36, z); kisten.add(r);
  }
  for (const x of [-0.65, 0.65]) {
    const l = kiste(0.4, 0.18, 0.06, '#fff7c0', { emissive: '#fff2a0', emissiveIntensity: 0.6 }); l.position.set(x, 0.72, 2.21); kisten.add(l);
    const r = kiste(0.4, 0.16, 0.06, '#c0392b', { emissive: '#7a1a10', emissiveIntensity: 0.5 }); r.position.set(x, 0.72, -2.21); kisten.add(r);
  }
  const streifen = [];
  if (polizei) {
    for (const x of [-0.96, 0.96]) { const s = kiste(0.03, 0.28, 3.6, '#2b6fd6'); s.position.set(x, 0.66, 0); g.add(s); streifen.push(s); }
    const hb = kiste(1.5, 0.02, 0.5, '#2b6fd6'); hb.position.set(0, 0.93, 1.6); kisten.add(hb);
    // Die Blaulicht-Leiste auf dem Dach: schwarzer Fuß, zwei blaue Hauben, in der Mitte ein silbernes Stück.
    const leiste = new THREE.Group(); leiste.position.set(0, 1.56, -0.1); g.add(leiste);
    const fuss = kiste(1.24, 0.05, 0.34, '#16181b'); fuss.position.y = 0.025;
    const mitte = kiste(0.2, 0.1, 0.3, '#c9ced4'); mitte.position.y = 0.1;
    leiste.add(fuss, mitte);
    const blau = [-0.36, 0.36].map(x => {
      const b = new THREE.Mesh(haube(0.5, 0.13, 0.3), new THREE.MeshStandardMaterial({ color: '#1747c9', roughness: 0.18, metalness: 0.1, emissive: '#1e66ff', emissiveIntensity: 0 }));
      b.position.set(x, 0.05, 0); leiste.add(b); return b;
    });
    // Scheinwerfer für die Fahrt im Dunkeln und ein blaues Licht, das beim Blaulicht mitblitzt.
    if (ohneLampen) g.userData = { blau, leiste };       // Wagen der Kollegen: keine eigenen Lampen (jede Lampe kostet Rechenzeit)
    else {
      const sw = new THREE.SpotLight('#fff4d0', 0, 60, 0.6, 0.5, 1.2); sw.position.set(0, 1, 2.2);
      sw.target.position.set(0, 0, 14); g.add(sw, sw.target);
      const blitz = new THREE.PointLight('#2a6bff', 0, 30, 1.4); blitz.position.set(0, 2.2, 0); g.add(blitz);
      g.userData = { blau, sw, blitz, leiste };
    }
  }
  // Das fertige Modell ersetzt die Kisten, sobald es geladen ist.
  // Der Streifenwagen bekommt die Vorlage in voller Qualität (19.000 Dreiecke, scharfes Bild, Glanz), die anderen Autos die kleine Datei.
  MOD.lade(polizei ? STREIFE_DATEI : sorte).then(m => {
    if (!m) return;
    // Autos mit blau gemaltem Lack bekommen ihre Farbe über das Malprogramm (lackMaterial), die anderen werden einfach eingefärbt.
    const material = m.lack && !polizei ? MOD.lackMaterial(m.basis, farbe) : m.mat.clone(); if (!polizei && !m.lack) material.color.set(farbe);
    g.userData.hoch = m.geo.boundingBox ? m.geo.boundingBox.max.y : 1.6;
    const netz = new THREE.Mesh(m.geo, material); netz.castShadow = true;
    kisten.visible = false; g.add(netz);
    if (!ohneLampen && m.geo.boundingBox) lichterBauen(g, m.geo.boundingBox, sorte);
    // Vier eigene Räder vor den gemalten Rädern des Modells: Sie drehen sich beim Fahren, die vorderen lenken mit (autoRaeder).
    if (m.raeder) { const R = m.raeder, radMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), form = radForm();
      g.userData.raeder = [[1, R.vorn], [-1, R.vorn], [1, R.hinten], [-1, R.hinten]].map(([seite, z]) => {
        const lenk = new THREE.Group(), rad = new THREE.Mesh(form, radMat); rad.scale.set(RAD_BREIT, R.r * 1.03, R.r * 1.03); rad.castShadow = true;
        lenk.position.set(seite * (R.x - RAD_BREIT / 2 - 0.02), R.r * 1.03, z); lenk.add(rad); g.add(lenk); return { lenk, rad, vorn: z > 0, r: R.r };
      }); }
    if (polizei) {
      netz.receiveShadow = true;
      for (const s of streifen) s.visible = false;
      // Die Vorlage ist ganz aus spiegelndem Metall gemalt. Ohne echte Umgebung zum Spiegeln sähe das schwarz aus, deshalb spiegelt der Lack hier nur zum Teil.
      folieKleben(material, m.gr);
      if (STREIFE_STIL) { material.metalness = 0; material.roughness = 0.62; kennzeichen(g, m.gr); }       // matt wie die Häuser und Möbel, dazu Nummernschilder
      else { material.metalness = LACK_METALL; material.roughness = 1; lacke.push(material); if (spiegel) material.envMap = spiegel; g.userData.lack = material; }
      g.userData.leiste.position.set(0, m.gr.y * LEISTE_HOCH, m.gr.z * LEISTE_VOR);
    }
    if (g.userData.mitTuer && m.raeder) tuerSchneiden(g, netz, m);
    g.userData.netz = netz; g.userData.radStellen = m.raeder; fernAuto(netz);
  });
  return g;
}

// ---------- Die Fahrertür, die aufgeht ----------
// Aus dem fertigen Modell schneiden wir die Fahrertür heraus (links im Auto = +x, vorn = +z), siehe js/autoinnen.js. Die Tür hängt an einem
// Scharnier vorn und dreht nach außen auf. Dahinter sieht man den Innenraum: beim Streifenwagen den aus dem Modell, sonst bauen wir einen.
// g.userData.tuer = { gelenk, auf, soll }: soll = 0 (zu) bis 1 (offen), auf läuft weich hinterher (tuerSchritt in main.js).
export const TUER = { lang: 1.08, winkel: 1.15 };
function tuerSchneiden(g, netz, m) {
  const M = tuerTrennen(netz.geometry, m.raeder, TUER.lang); if (!M) return;          // da passt etwas nicht – dann bleibt die Tür eben fest
  netz.geometry = M.rest;
  // Scharnier: vorn an der Tür, ganz außen
  const xa = M.seite(M.gurt - 0.2) - 0.02, gelenk = new THREE.Group(), blatt = new THREE.Group(); gelenk.position.set(xa, 0, M.zf); blatt.position.set(-xa, 0, -M.zf); g.add(gelenk); gelenk.add(blatt);
  const aussen = new THREE.Mesh(M.tuer, netz.material); aussen.castShadow = true; blatt.add(aussen);
  // Innenseiten: dieselben Formen noch einmal, aber dunkel und nur von hinten sichtbar (BackSide). Von außen sieht man sie nie.
  const dunkel = new THREE.MeshStandardMaterial({ color: '#3a3e45', roughness: 0.9, side: THREE.BackSide });
  const tInnen = new THREE.Group(), drin = new THREE.Group(), hinten = new THREE.Mesh(M.rest, dunkel); blatt.add(tInnen); g.add(drin);
  tInnen.add(new THREE.Mesh(M.tuer, dunkel), tuerInnen(M)); drin.add(hinten, tuerRahmen(M)); if (M.sitze < 200) drin.add(innenraum(M));
  drin.visible = tInnen.visible = false;
  g.userData.tuer = { gelenk, drin, innen: tInnen, hinten, auf: 0, soll: 0, x: M.x, zf: M.zf, zr: M.zr, sitze: M.sitze };
  if (g.userData.tuerOffen) { g.userData.tuer.auf = g.userData.tuer.soll = 1; gelenk.rotation.y = -TUER.winkel; drin.visible = tInnen.visible = true; }       // steht einfach offen
}
// Nach einem Aufprall: die Schnauze ist eingedrückt (an = true) oder wieder heil. Die verbeulte Form wird nur einmal gerechnet.
export function autoSchaden(g, an) {
  const n = g.userData.netz; if (!n || !!g.userData.kaputt === an) return;
  g.userData.kaputt = an; g.userData.heil ||= nahForm(n); if (an) g.userData.beule ||= verbeulen(g.userData.heil, g.userData.radStellen);
  n.geometry = an ? g.userData.beule : g.userData.heil; if (g.userData.tuer) g.userData.tuer.hinten.geometry = n.geometry;
}
// Tür weich auf- und zumachen (dt in Sekunden). Zurück: true, wenn sie gerade ins Schloss gefallen ist.
export function tuerSchritt(g, dt) {
  const t = g.userData.tuer; if (!t) return false;
  const vorher = t.auf;
  t.auf += Math.sign(t.soll - t.auf) * Math.min(Math.abs(t.soll - t.auf), dt * (t.soll > t.auf ? 1.8 : 2.6));
  const k = t.auf * t.auf * (3 - 2 * t.auf);
  t.gelenk.rotation.y = -TUER.winkel * (t.weit ?? 1) * k;
  t.drin.visible = t.innen.visible = t.auf > 0;       // das dunkle Innere braucht man nur, solange die Tür offen ist (sonst würde das ganze Auto doppelt gezeichnet)
  return vorher > 0 && t.auf === 0;
}

// Ein Schild mit Schrift, das immer zur Kamera schaut.
export function schild(text, hoch = 3) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const k = c.getContext('2d');
  k.fillStyle = 'rgba(20,40,80,0.85)'; k.beginPath(); k.roundRect(4, 4, 504, 88, 20); k.fill();
  k.fillStyle = '#fff'; k.font = 'bold 46px system-ui, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle';
  k.fillText(text, 256, 50, 480);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  s.scale.set(hoch * 2.4, hoch * 0.45, 1); s.renderOrder = 10;
  return s;
}

// Böden: art = welches Bild auf dem Boden liegt und wie viele Meter es breit ist, bevor es sich wiederholt.
const BODEN_ART = { asphalt: ['boden_asphalt', 7], gehweg: ['boden_gehweg', 3], fliesen: ['boden_fliesen', 2.6], parkett: ['boden_parkett', 3.2], kopfstein: ['boden_kopfstein', 3], gras: ['boden_gras', 5], linoleum: [null, 2.5], teppich: [null, 1.2] };
const gemalt = {};
function bodenBild(art) {
  const [name] = BODEN_ART[art];
  if (name) return BILD.boden(name);
  if (gemalt[art]) return gemalt[art];
  // Linoleum und Teppich malen wir selbst: eine helle Fläche mit vielen kleinen Sprenkeln (die Farbe kommt später dazu)
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let n = art.length * 31; const w = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
  x.fillStyle = '#f0f0f0'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < (art === 'teppich' ? 9000 : 2600); i++) { const hell = w() < 0.5; x.fillStyle = `rgba(${hell ? '255,255,255' : '40,40,40'},${art === 'teppich' ? 0.1 + w() * 0.12 : 0.05 + w() * 0.14})`; const gr = art === 'teppich' ? 2 : 1 + w() * 3; x.fillRect(w() * 256, w() * 256, gr, gr); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; gemalt[art] = t; return t;
}
function flaeche(r, farbe, y = 0.01, art = null) {
  const geo = new THREE.PlaneGeometry(r[2] - r[0], r[3] - r[1]).rotateX(-Math.PI / 2).translate((r[0] + r[2]) / 2, y, (r[1] + r[3]) / 2);
  if (art && BODEN_ART[art]) { const k = BODEN_ART[art][1], p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / k, -p.getZ(i) / k); }
  const m = new THREE.Mesh(geo, mat(farbe, art && BODEN_ART[art] ? { map: bodenBild(art) } : {}));
  m.receiveShadow = true;
  return m;
}

// ---------------------------------------------------------------------------------------------
// Sachen, die aufgehen: Türen, der Spind, der Stahlschrank. Jede "Klappe" ist ein Brett an einem Scharnier.
// Das Spiel dreht es jedes Bild ein Stück weiter (main.js, klappenSchritt). auf = Winkel, wenn es ganz offen ist.
// ---------------------------------------------------------------------------------------------
function brett(breit, hoch, dick, farbe, griff = true) {
  const angel = new THREE.Group();                         // das Scharnier: Um diese Stelle dreht sich das Brett
  const b = kiste(breit, hoch, dick, farbe); b.position.set(breit / 2, hoch / 2, 0); angel.add(b);
  if (griff) for (const z of [-1, 1]) { const g = kiste(0.05, 0.14, 0.05, '#d9c27a'); g.position.set(breit - 0.14, hoch * 0.5, z * (dick / 2 + 0.03)); angel.add(g); }
  return angel;
}
// Dein Spind: ein Blechschrank mit Tür. Vorn ist bei +x. Drinnen hängt die Jacke.
function spindModell() {
  const g = new THREE.Group(), blau = '#3f6f96', dunkel = '#2c4f6c';
  for (const [b, h, t, x, y, z] of [[0.04, 2, 1.1, -0.43, 1, 0], [0.9, 2, 0.04, 0, 1, -0.53], [0.9, 2, 0.04, 0, 1, 0.53], [0.9, 0.04, 1.1, 0, 1.98, 0], [0.9, 0.06, 1.1, 0, 0.03, 0], [0.86, 0.03, 1.02, 0, 1.55, 0]]) {
    const k = kiste(b, h, t, x < -0.4 || y === 1.55 ? dunkel : blau); k.position.set(x, y, z); g.add(k);
  }
  const innen = kiste(0.02, 1.9, 1.0, '#1c2f40'); innen.position.set(-0.4, 1, 0); g.add(innen);
  const jacke = kiste(0.5, 0.75, 0.16, '#1b2a4a'); jacke.position.set(-0.05, 1.12, 0.1);
  const stange = kiste(0.03, 0.03, 1.0, '#c9ced4'); stange.position.set(0, 1.5, 0);
  const schuhe = kiste(0.3, 0.12, 0.5, '#1a1a1a'); schuhe.position.set(0.05, 0.12, 0);
  g.add(jacke, stange, schuhe);
  const tuer = brett(1.06, 1.94, 0.04, blau, false); tuer.rotation.y = -Math.PI / 2; tuer.position.set(0.45, 0.03, -0.53);
  const schloss = kiste(0.06, 0.14, 0.14, '#e8c84a'); schloss.position.set(0.9, 1.07, -0.04); tuer.add(schloss);
  for (const y of [1.7, 1.78]) { const l = kiste(0.5, 0.025, 0.045, dunkel); l.position.set(0.53, y, -0.01); tuer.add(l); }       // Lüftungs-Schlitze
  const halter = new THREE.Group(); halter.add(tuer); g.add(halter);
  g.userData = { klappe: { teile: [{ teil: tuer, zu: -Math.PI / 2, auf: -Math.PI / 2 + 1.9 }] } };
  return g;
}
// Der Stahlschrank der Waffenkammer: zwei Türen, drinnen Fächer. Vorn ist bei +x.
function schrankModell(d) {
  const g = new THREE.Group(), [tief, breit] = d.fest || [1, 2.6], stahl = '#3b4148';
  for (const [b, h, t, x, y, z] of [[0.05, 2, breit, -tief / 2 + 0.03, 1, 0], [tief, 2, 0.05, 0, 1, -breit / 2 + 0.03], [tief, 2, 0.05, 0, 1, breit / 2 - 0.03], [tief, 0.05, breit, 0, 1.98, 0], [tief, 0.08, breit, 0, 0.04, 0]]) {
    const k = kiste(b, h, t, stahl); k.position.set(x, y, z); g.add(k);
  }
  const innen = kiste(0.02, 1.9, breit - 0.1, '#15181c'); innen.position.set(-tief / 2 + 0.07, 1, 0); g.add(innen);
  for (const y of [0.55, 1.0, 1.45]) {
    const fach = kiste(tief - 0.12, 0.03, breit - 0.12, '#565d66'); fach.position.set(0, y, 0); g.add(fach);
    for (let i = 0; i < 5; i++) { const kasten = kiste(0.34, 0.2, 0.3, i % 2 ? '#20242a' : '#2b3038'); kasten.position.set(0, y + 0.12, -breit / 2 + 0.36 + i * (breit - 0.72) / 4); g.add(kasten); }
  }
  const teile = [];
  for (const s of [-1, 1]) {
    const t = brett(breit / 2 - 0.02, 1.9, 0.05, '#4a515a'); t.position.set(tief / 2, 0.05, s * (breit / 2 - 0.02));
    const zu = s < 0 ? -Math.PI / 2 : Math.PI / 2; t.rotation.y = zu;
    teile.push({ teil: t, zu, auf: zu + s * -1.75 }); g.add(t);
  }
  g.userData = { klappe: { teile } };
  return g;
}

// Eine Glastür: Rahmen aus Metall, in der Mitte eine Scheibe.
function glasBrett(breit, hoch, farbe = '#5d646b') {
  const angel = new THREE.Group(), r = 0.07;
  for (const [b, h, x, y] of [[breit, r, breit / 2, r / 2], [breit, r, breit / 2, hoch - r / 2], [r, hoch, r / 2, hoch / 2], [r, hoch, breit - r / 2, hoch / 2], [breit, 0.05, breit / 2, hoch * 0.45]]) { const k = kiste(b, h, 0.06, farbe); k.position.set(x, y, 0); angel.add(k); }
  const glas = kiste(breit - 2 * r, hoch - 2 * r, 0.02, '#bfe6ff', { transparent: true, opacity: 0.3, depthWrite: false }); glas.position.set(breit / 2, hoch / 2, 0); angel.add(glas);
  for (const z of [-1, 1]) { const g = kiste(0.04, 0.3, 0.04, '#c9ced4'); g.position.set(breit - 0.16, hoch * 0.6, z * 0.05); angel.add(g); }
  return angel;
}
// Eine Zellentür: schwerer Stahl, Klappe für das Essen, Guckloch, zwei Riegel. Sie geht nach vorn (+z) auf – nur die Geschichte öffnet sie.
function zellentuer(d) {
  const g = new THREE.Group(), b = d.b || 1.2, stahl = d.farbe || '#6f8a86';
  for (const sx of [-1, 1]) { const p = kiste(0.12, TUER_H + 0.08, 0.44, '#4a515a'); p.position.set(sx * (b / 2 + 0.06), (TUER_H + 0.08) / 2, 0); g.add(p); }
  { const p = kiste(b + 0.24, 0.12, 0.44, '#4a515a'); p.position.set(0, TUER_H + 0.1, 0); g.add(p); }       // der Sturz über der Tür
  const t = brett(b, TUER_H, 0.09, stahl, false); t.position.set(-b / 2, 0.02, 0.05);
  const teile = (bb, hh, tt, x, y, z, farbe) => { const k = kiste(bb, hh, tt, farbe); k.position.set(x, y, z); t.add(k); };
  teile(b - 0.12, 0.05, 0.02, b / 2, 0.12, 0.05, '#566a67'); teile(b - 0.12, 0.05, 0.02, b / 2, TUER_H - 0.1, 0.05, '#566a67');
  teile(0.44, 0.2, 0.03, b / 2, 1.0, 0.055, '#3b4148'); teile(0.36, 0.03, 0.05, b / 2, 0.89, 0.07, '#c9ced4');       // die Klappe mit Ablage
  teile(0.09, 0.09, 0.03, b / 2, 1.55, 0.055, '#15181c');                                                              // das Guckloch
  for (const y of [0.55, 1.35]) { teile(0.34, 0.07, 0.05, b - 0.14, y, 0.07, '#2b2f33'); teile(0.07, 0.14, 0.07, b - 0.3, y, 0.08, '#c9ced4'); }       // Riegel
  teile(0.14, 0.18, 0.04, b - 0.12, 0.95, 0.06, '#d9a521');                                                            // Schloss
  if (d.nr) { const nr = schildFlach(String(d.nr), 0.3, 0.3); nr.position.set(b / 2 + 0.35 + 0.3, 1.25, 0.24); g.add(nr); }
  g.add(t); g.rotation.y = d.h || 0;
  g.userData = { klappe: { teile: [{ teil: t, zu: 0, auf: -1.75 }] } };
  return g;
}
// Ein kleines flaches Schild mit Schrift (für Zellennummern)
function schildFlach(text, b, h) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#1d3f8a'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = 'bold 96px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshLambertMaterial({ map: t }));
}
// Die Waffenschließfächer vor dem Gewahrsam: sechs kleine Stahlfächer an der Wand, eins davon geht auf. Vorn ist bei +z.
function waffenfach(d) {
  const g = new THREE.Group(), teil = (b, h, t, x, y, z, farbe, an = g) => { const k = kiste(b, h, t, farbe); k.position.set(x, y, z); an.add(k); return k; };
  teil(1.0, 0.76, 0.3, 0, 1.12, 0.15, '#4a515a'); teil(1.06, 0.05, 0.34, 0, 1.52, 0.16, '#3b4148'); teil(0.94, 0.7, 0.02, 0, 1.12, 0.29, '#15181c');
  let offen = null;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const x = -0.31 + i * 0.31, y = 0.95 + j * 0.34;
    if (i === 1 && j === 1) { offen = brett(0.29, 0.31, 0.025, '#6f777f', false); offen.position.set(x - 0.145, y - 0.155, 0.31); teil(0.03, 0.05, 0.03, 0.24, 0.155, 0.02, '#d9a521', offen); g.add(offen); teil(0.2, 0.05, 0.14, x, y - 0.1, 0.2, '#22262b'); }
    else { teil(0.29, 0.31, 0.025, x, y, 0.31, '#6f777f'); teil(0.03, 0.05, 0.03, x + 0.095, y, 0.33, '#d9a521'); }
  }
  g.rotation.y = d.h || 0;
  g.userData = { klappe: { teile: [{ teil: offen, zu: 0, auf: -1.9 }] } };
  return g;
}
// Der Rettungswagen (seit 30.11.2026 im Stil des Spiels): weißer Kastenwagen mit Koffer, rot-orange Streifen sind ins Modell gemalt.
// Blaulicht baut das Spiel selbst: zwei Hauben vorn auf dem Koffer über dem Fahrerhaus, zwei hinten. Zahlen: Anteil an Breite, Höhe und Länge des Wagens.
const RTW_BLAU = { breit: 0.32, vorn: 0.155, hinten: -0.455 };
export function rettungswagenModell() {
  const g = autoModell('#ffffff', false, 'rettungswagen');
  // Zwei Lampen-Farben: Alle Hauben links blinken mit blau[0], alle rechts mit blau[1] (main.js schaltet sie um).
  const glas = () => new THREE.MeshStandardMaterial({ color: '#1747c9', roughness: 0.18, metalness: 0.1, emissive: '#1e66ff', emissiveIntensity: 0 });
  const links = glas(), rechts = glas(), fussMat = mat('#16181b'), hauben = [];
  const blau = [links, rechts].map(m => { const b = new THREE.Mesh(haube(0.3, 0.11, 0.22), m); return b; });
  for (const [seite, wo] of [[-1, 'vorn'], [1, 'vorn'], [-1, 'hinten'], [1, 'hinten']]) {
    const h = new THREE.Group(), fuss = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.26), fussMat);
    const b = new THREE.Mesh(blau[0].geometry, seite < 0 ? links : rechts); b.position.y = 0.03; fuss.position.y = 0.02;
    h.add(fuss, b); h.userData = { seite, wo }; hauben.push(h); g.add(h);
    h.position.set(seite * 0.7, 2.6, wo === 'vorn' ? 1.0 : -2.9);       // bis das Modell da ist (Kisten)
  }
  const blitz = new THREE.PointLight('#2a6bff', 0, 30, 1.4); blitz.position.set(0, 3.1, 0); g.add(blitz);
  g.userData.blau = blau; g.userData.blitz = blitz;
  MOD.lade('rettungswagen').then(m => {
    if (!m) return;
    for (const h of hauben) h.position.set(h.userData.seite * m.gr.x * RTW_BLAU.breit, m.gr.y - 0.015, m.gr.z * RTW_BLAU[h.userData.wo]);
    blitz.position.y = m.gr.y + 0.5;
  });
  return g;
}

// Der Mannschaftswagen: ein Kastenwagen in Silber mit blauem Band und Blaulicht.
function busModell(d) {
  // Der Mannschaftswagen im Stil des Spiels (30.11.2026): Kastenwagen mit Hochdach, blauer Streifen und gelber Linie sind schon im Bild des Modells.
  // Bis das Modell geladen ist, stehen Kisten da. Die Blaulicht-Leiste sitzt vorn auf dem Dach, sobald wir wissen, wie hoch das Dach ist.
  const g = autoModell('#ffffff', false, 'mannschaftswagen');
  const leiste = new THREE.Group(); leiste.position.set(0, 2.5, 0.9); g.add(leiste);
  const fuss = kiste(1.3, 0.05, 0.34, '#16181b'); fuss.position.y = 0.025; leiste.add(fuss);
  for (const x of [-0.4, 0.4]) {
    const b = new THREE.Mesh(haube(0.5, 0.13, 0.3), new THREE.MeshStandardMaterial({ color: '#1747c9', roughness: 0.18, metalness: 0.1 }));
    b.position.set(x, 0.05, 0); leiste.add(b);
  }
  MOD.lade('mannschaftswagen').then(m => { if (m) leiste.position.set(0, m.gr.y - 0.01, m.gr.z * MW_LEISTE); });
  g.rotation.y = d.h || 0;
  return g;
}
const MW_LEISTE = 0.1;      // wo die Blaulicht-Leiste sitzt: Anteil der Länge vor der Mitte (vorn endet das Hochdach etwa bei 0,15)

// Ein Stapel aus fertigen Modellen (assets/modelle). Sie erscheinen, sobald sie geladen sind.
function stapelModell(teile) {
  const g = new THREE.Group();
  for (const [name, x, y, z, dreh = 0] of teile) MOD.lade(name).then(mo => { if (!mo) return; const m = new THREE.Mesh(mo.geo, mo.mat); m.position.set(x, y, z); m.rotation.y = dreh; m.castShadow = m.receiveShadow = true; g.add(m); });
  return g;
}
// Wie ein Ding aussieht, hängt von seiner Art ab.
function dingModell(d) {
  if (d.art === 'auto') { const a = autoModell(d.farbe, d.polizei, d.sorte || 'auto_kombi', !!d.leicht); a.rotation.y = d.h || 0; if (d.tuerAuf) a.userData.mitTuer = a.userData.tuerOffen = true; return a; }       // tuerAuf = die Fahrertür steht offen (Unfallwagen)
  if (d.art === 'stapel') return stapelModell(d.teile);       // ein Stapel aus fertigen Modellen: teile = [[Name, x, y, z, Drehung], …]
  if (d.art === 'kutter') {       // ein Kutter, der fahren kann (die am Steg sind fest eingebaut). An Deck stehen Kisten, sobald der Merker d.ladung gesetzt ist.
    const g = stapelModell([['kutter', 0, 0, 0]]), l = stapelModell([['kiste_holz', -0.3, 0, 0.4, 0.2], ['kiste_holz', 0.35, 0, -0.4, 1.4], ['kiste_holz', 0, 0.55, 0, 0.5]]);
    l.position.set(0, 2.75, 1.9); l.visible = false; g.add(l); g.userData.ladung = l; g.rotation.order = 'YXZ'; g.rotation.y = d.h || 0;
    if (d.polizei) {       // das Polizeiboot „Seeschwalbe“ (Tag 8): dunkelblauer Streifen mit Schrift an beiden Seiten, Blaulicht und Suchscheinwerfer auf dem Dach
      const c = document.createElement('canvas'); c.width = 512; c.height = 96; const q = c.getContext('2d'); q.fillStyle = '#16306e'; q.fillRect(0, 0, 512, 96); q.fillStyle = '#fff'; q.font = 'bold 70px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('POLIZEI', 256, 52);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      // Das Schild steht längs auf dem Dach vom Steuerhaus, von beiden Seiten zu lesen
      const brett = kiste(0.08, 0.72, 2.9, '#16306e'); brett.position.set(0, 4.98, 2.75); g.add(brett);
      for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.62), new THREE.MeshLambertMaterial({ map: t })); m.position.set(s * 0.05, 4.98, 2.75); m.rotation.y = s * Math.PI / 2; g.add(m); }
      const blau = new THREE.Mesh(haube(0.5, 0.16, 0.3), new THREE.MeshStandardMaterial({ color: '#1747c9', roughness: 0.18, emissive: '#0a1a66', emissiveIntensity: 0.5 })); blau.position.set(0, 5.36, 2.75); g.add(blau);
      const lampe = kiste(0.45, 0.4, 0.3, '#d8dce0'); lampe.position.set(0, 4.85, 4.5); g.add(lampe);
    }
    return g;
  }
  if (d.art === 'schuppen') {       // Heins Netzschuppen (Tag 8): geteerte Bretter, Pultdach, die Tür zeigt zur Stadt (+z). verkohlt = nach dem Feuer
    const g = new THREE.Group(), b = d.fest[0], t = d.fest[1], holz = d.verkohlt ? '#17140f' : '#3b2d22', dunkel = d.verkohlt ? '#0c0b09' : '#2a2019';
    const haus = kiste(b, 2.5, t, holz); haus.position.y = 1.25; g.add(haus);
    for (let i = 0; i < 9; i++) { const l = kiste(0.05, 2.5, 0.03, dunkel); l.position.set(-b / 2 + 0.3 + i * (b - 0.6) / 8, 1.25, t / 2 + 0.016); g.add(l); }       // Fugen zwischen den Brettern
    const dach = kiste(b + 0.5, 0.14, t + 0.6, d.verkohlt ? '#0e0d0c' : '#26272b'); dach.position.set(0, 2.62, 0); dach.rotation.x = d.verkohlt ? -0.22 : -0.1; g.add(dach);
    const tuer = kiste(1.15, 2.05, 0.07, d.verkohlt ? '#050505' : '#5a4030'); tuer.position.set(0, 1.03, t / 2 + 0.04); g.add(tuer);
    const fenster = kiste(0.7, 0.55, 0.06, d.verkohlt ? '#050505' : '#6f8a96'); fenster.position.set(b / 2 - 1.1, 1.6, t / 2 + 0.04); g.add(fenster);
    if (!d.verkohlt) { const s = kiste(1.3, 0.3, 0.04, '#d8d2c0'); s.position.set(0, 2.28, t / 2 + 0.05); g.add(s); }
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    return g;
  }
  if (d.art === 'linienbus') { const g = stapelModell([['s_bus', 0, 0, 0]]); g.rotation.y = d.h || 0; return g; }       // ein Bus, der wegfahren kann (die anderen am Busbahnhof sind fest eingebaut)
  if (d.art === 'spind') return spindModell();
  if (d.art === 'zellentuer') return zellentuer(d);
  if (d.art === 'waffenfach') return waffenfach(d);
  if (d.art === 'bus') return busModell(d);
  if (d.art === 'schrank') return schrankModell(d);
  if (d.art === 'tor') {        // das Schiebetor am Hof: Es dreht sich nicht, es rollt zur Seite (schieb = so viele Meter)
    const g = moebelForm({ ...d, form: 'tor', nur: 'blatt' });
    g.userData = { klappe: { teile: [], schieb: d.schiebt, x0: d.x, tempo: 0.75, auto: { x: d.x, z: d.z, r: 11, wagen: true } } };
    return g;
  }
  if (d.art === 'tuer') {       // eine Tür im Rahmen, die aufschwingt. tb = Breite, th = Höhe, quer = in einer Wand von Norden nach Süden
    const g = new THREE.Group(), holz = d.farbe || '#6a4a2a', rahmen = d.rahmen || '#4a3320', tb = d.tb || 1.8, th = d.th || 2.4;
    for (const x of [-tb / 2 - 0.07, tb / 2 + 0.07]) { const p = kiste(0.14, th + 0.1, 0.3, rahmen); p.position.set(x, (th + 0.1) / 2, 0); g.add(p); }
    const sturz = kiste(tb + 0.28, 0.14, 0.3, rahmen); sturz.position.y = th + 0.1; g.add(sturz);
    const t = brett(tb, th, 0.12, holz); t.position.set(-tb / 2, 0, 0); g.add(t);
    if (d.quer ?? Math.abs(d.x) > 20) g.rotation.y = Math.PI / 2;
    // sperre = eine Tür, die von selbst aufgeht, wenn du davorstehst (wenn sie nicht gerade abgeschlossen ist): die Türen im Haus Fleetufer 7
    g.userData = { klappe: { teile: [{ teil: t, zu: 0, auf: -1.7 }], ...(d.sperre ? { tuer: { x: d.x, z: d.z, r: 2.4, sperre: d.sperre, stock: d.stock || 0 } } : {}) } };
    return g;
  }
  if (d.art === 'fenster') { const f = kiste(0.12, 1.3, 2, '#a8d0e8', { emissive: '#20405a', emissiveIntensity: 0.6 }); f.position.y = 1.5; return f; }
  if (d.art === 'graffito') {       // eine halb fertige Möwe aus der Sprühdose, flach an der Wand
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const q = c.getContext('2d'); q.lineCap = q.lineJoin = 'round';
    for (const [farbe, dick] of [['#1c2f6b', 34], ['#35c4e8', 18]]) { q.strokeStyle = farbe; q.lineWidth = dick; q.beginPath(); q.moveTo(40, 120); q.quadraticCurveTo(130, 10, 240, 140); q.quadraticCurveTo(340, 10, 470, 90); q.stroke(); }
    q.fillStyle = '#ff7a2a'; q.beginPath(); q.moveTo(225, 140); q.lineTo(262, 140); q.lineTo(243, 196); q.fill();
    q.fillStyle = '#35c4e8'; for (const [x, y, l] of [[120, 90, 60], [372, 84, 80], [440, 100, 44]]) q.fillRect(x, y, 6, l);       // Farbnasen
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshLambertMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.y = 1.5; g.add(m); g.rotation.y = d.h || 0; return g;
  }
  if (d.art === 'spur') {   // Spuren sind klein und dunkel – man findet sie erst im Licht der Lampe
    const g = new THREE.Group();
    if (d.zeig) { const [x, y, z, b, h, t, farbe] = d.zeig; const m = kiste(b, h, t, farbe); m.position.set(x, y, z); m.rotation.y = 0.5; g.add(m); }
    return g;
  }
  // Eine leuchtende Stelle am Boden: Hier kann man etwas tun.
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.5, 24), new THREE.MeshBasicMaterial({ color: d.farbe || '#ffd23a', side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; g.add(ring);
  g.userData = { ring };
  return g;
}

// ---------------------------------------------------------------------------------------------
// Die Hülle der Polizeiwache: alles über 1,5 m – die obere Hälfte der Mauern, Fenster, Dachrand, Dach und das Schild POLIZEI.
// Von der Straße und vom Hof aus sieht die Wache damit aus wie ein richtiges Haus. Gehst du hinein, blendet main.js die Hülle aus,
// und du schaust wie in ein Puppenhaus von oben in die Räume. Steht die Wache zwischen dir und der Kamera, wird sie
// aufgeschnitten wie jedes andere Haus der Stadt (schnitt = die Schnitt-Ebene aus stadtbau.js).
// ---------------------------------------------------------------------------------------------
export const TUER_H = 2.1;        // so hoch ist jede Tür in den Häusern (Kim ist 1,80 m groß). Die Wände drinnen sind bei 1,5 m abgeschnitten, die Türen ragen darüber hinaus.
const HUELLE_AB = 1.56, HUELLE_BIS = 4.3;        // von hier bis hier reicht die obere Mauer (Meter über dem Boden)
function wachHuelle(schnitt) {
  const g = new THREE.Group(), cp = { clippingPlanes: [schnitt], side: THREE.DoubleSide }, hoch = HUELLE_BIS - HUELLE_AB, D = 0.24;
  const teil = (x1, z1, x2, z2, y1, y2, material) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), material); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); m.castShadow = true; g.add(m); return m; };
  const glas = new THREE.MeshLambertMaterial({ color: '#34465a', ...cp }), hell = new THREE.MeshLambertMaterial({ color: '#e9e6df', ...cp }), dach = new THREE.MeshLambertMaterial({ color: '#6c7178', ...cp });
  const stein = mauerwerk('backstein', '#ffffff', 9001, cp.clippingPlanes);
  // Hier hängen die zwei Schilder POLIZEI: [x, z, Drehung] – über dem Eingang an der Speicherstraße und über der Hoftür.
  const SCHILDER = [[9.5, -10 - D, Math.PI], [0, 6 + D, 0]];
  // Eine Mauer von (x1, z1) nach (x2, z2). aus = [dx, dz]: nach dort ist draußen (dort sitzen die Fenster).
  const mauer = (x1, z1, x2, z2, aus, tueren = []) => {
    const lang = Math.hypot(x2 - x1, z2 - z1), quer = x1 === x2;
    const stueck = (a, b, y1 = HUELLE_AB) => {
      g.add(quer ? stein.kiste(x1 - D, Math.min(z1, z2) - D, x1 + D, Math.max(z1, z2) + D, y1, HUELLE_BIS) : stein.kiste(a, z1 - D, b, z1 + D, y1, HUELLE_BIS));
    };
    // Über jeder Tür fängt die Mauer erst bei 2,26 m an – sonst wäre die Tür niedriger als Kim. (Türen gibt es nur in Mauern von West nach Ost.)
    let ab = Math.min(x1, x2) - D;
    for (const [m, b] of tueren) { stueck(ab, m - b / 2 - 0.09); stueck(m - b / 2 - 0.09, m + b / 2 + 0.09, TUER_H + 0.16); ab = m + b / 2 + 0.09; }
    stueck(ab, Math.max(x1, x2) + D);
    const n = Math.floor((lang - 1.2) / 3.4);
    for (let i = 0; i < n; i++) {       // eine Reihe Fenster im oberen Stock
      const p = (i + 0.5 - n / 2) * 3.4, mx = (x1 + x2) / 2 + (quer ? 0 : p) + aus[0] * (D + 0.02), mz = (z1 + z2) / 2 + (quer ? p : 0) + aus[1] * (D + 0.02);
      if (SCHILDER.some(([sx, sz]) => !quer && Math.abs(mz - sz) < 0.5 && Math.abs(mx - sx) < 3.7)) continue;       // hinter dem Schild POLIZEI ist kein Fenster – sonst verdeckt das Glas die Schrift
      teil(mx - (quer ? 0.03 : 0.95), mz - (quer ? 0.95 : 0.03), mx + (quer ? 0.03 : 0.95), mz + (quer ? 0.95 : 0.03), 2.35, 3.65, glas).castShadow = false;
      teil(mx - (quer ? 0.05 : 1.05), mz - (quer ? 1.05 : 0.05), mx + (quer ? 0.05 : 1.05), mz + (quer ? 1.05 : 0.05), 2.25, 2.35, hell).castShadow = false;
      // weißer Rahmen, zwei Sprossen und ein heller Sturz über dem Fenster
      const leiste = (a, b, u, o, v) => { teil(mx - (quer ? v : -a), mz - (quer ? -a : v), mx + (quer ? v : b), mz + (quer ? b : v), u, o, hell).castShadow = false; };
      leiste(-0.95, 0.95, 3.58, 3.65, 0.06); leiste(-0.95, 0.95, 2.35, 2.42, 0.06); for (const q of [-0.95, -0.35, 0.28, 0.88]) leiste(q, q + 0.07, 2.35, 3.65, 0.06); leiste(-1.05, 1.05, 3.68, 3.86, 0.04);
    }
  };
  mauer(-21, -10, 31.5, -10, [0, -1], [[9.5, 2]]); mauer(-21, -10, -21, 6, [-1, 0]); mauer(-21, 6, 43, 6, [0, 1], [[-19.8, 1.2], [0, 3], [34, 1.6]]); mauer(43, -6, 43, 6, [1, 0]); mauer(31.5, -6, 43, -6, [0, -1]); mauer(31.5, -10, 31.5, -6, [1, 0]);
  for (const r of WACHE_UMRISS) {       // Dachrand (heller Streifen) und flaches Dach
    teil(r[0] - 0.4, r[1] - 0.4, r[2] + 0.4, r[3] + 0.4, HUELLE_BIS, HUELLE_BIS + 0.28, hell);
    teil(r[0] - 0.2, r[1] - 0.2, r[2] + 0.2, r[3] + 0.2, HUELLE_BIS + 0.28, HUELLE_BIS + 0.34, dach);
  }
  // das Schild POLIZEI über dem Eingang (Speicherstraße) und über der Hoftür
  const c = document.createElement('canvas'); c.width = 1024; c.height = 192; const x = c.getContext('2d');
  x.fillStyle = '#1549b5'; x.fillRect(0, 0, 1024, 192); x.fillStyle = '#fff'; x.font = '800 150px "Arial Narrow", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLIZEI', 512, 104);
  const bild = new THREE.CanvasTexture(c); bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 8;
  const blau = new THREE.MeshLambertMaterial({ color: '#0f3a94', ...cp });
  for (const [sx, sz, dreh] of SCHILDER) {       // ein blauer Kasten, der 14 cm aus der Mauer ragt, mit hellem Rahmen – vorn die Schrift
    const v = dreh ? -1 : 1, kasten = teil(sx - 2.9, sz + (v > 0 ? 0 : -0.14), sx + 2.9, sz + (v > 0 ? 0.14 : 0), 2.58, 3.74, blau); kasten.castShadow = false;
    teil(sx - 3.0, sz + (v > 0 ? 0 : -0.1), sx + 3.0, sz + (v > 0 ? 0.1 : 0), 2.5, 3.82, hell).castShadow = false;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 1.07), new THREE.MeshBasicMaterial({ map: bild, clippingPlanes: [schnitt] })); s.position.set(sx, 3.16, sz + v * 0.15); s.rotation.y = dreh; g.add(s);
  }
  g.position.set(WACHE_X, 0, WACHE_Z);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Die Hülle des Stadtmuseums (seit 30.11.2026): ein Haus aus hellem Sandstein mit zwei Stockwerken Fenstern über dem
// Erdgeschoss, Gesims, Walmdach und einem Säulen-Portal mit Giebel über dem Eingang an der Museumsstraße.
// Wie bei der Wache beginnt sie erst bei 1,56 m: Darunter sind die echten Wände mit Türen und Fenstern.
// Gehst du hinein, blendet main.js sie aus (dann schaust du von oben in die Säle).
// Gerechnet wird in Museum-Maßen (Mitte des Hauses = 0/0), am Ende wird die Gruppe an ihren Platz geschoben.
// ---------------------------------------------------------------------------------------------
const MUSEUM_WAND = 7.66;       // so hoch reicht die Mauer (zwei Stockwerke zu je 3,05 m über der Hüllen-Unterkante)
function museumHuelle(schnitt) {
  const g = new THREE.Group(), cp = { clippingPlanes: [schnitt], side: THREE.DoubleSide };
  const A = 10.5, B = 12, INNEN = 0.15, AUSSEN = 0.29;       // halbe Breite und Tiefe des Hauses; so weit reicht die Mauer nach innen und außen
  const teil = (x1, z1, x2, z2, y1, y2, material, schatten = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), material); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return m; };
  const stein = new THREE.MeshLambertMaterial({ color: '#efe4c8', ...cp }), gesims = new THREE.MeshLambertMaterial({ color: '#d8caa8', ...cp });
  const dach = new THREE.MeshLambertMaterial({ color: '#5a6a62', ...cp, side: THREE.DoubleSide });
  // Die Fassade: Sandstein-Quader und hohe Fenster wie bei den Stadthäusern (js/mauerwerk.js)
  const stw = mauerwerk('sandstein', '#ffffff', 9002, cp.clippingPlanes);
  // Vier Seiten mit je zwei Reihen Fenstern; in der Ostwand bleibt über der Eingangstür eine Lücke bis 2,7 m (dort sitzt der Türrahmen)
  const a1 = A + AUSSEN, b1 = B + AUSSEN;
  g.add(stw.seite((u, y, v) => [u, y, b1 + v], -a1, a1, HUELLE_AB, MUSEUM_WAND, 2), stw.seite((u, y, v) => [-u, y, -b1 - v], -a1, a1, HUELLE_AB, MUSEUM_WAND, 2), stw.seite((u, y, v) => [-a1 - v, y, u], -b1, b1, HUELLE_AB, MUSEUM_WAND, 2),
    stw.seite((u, y, v) => [a1 + v, y, -u], -b1, b1, HUELLE_AB, MUSEUM_WAND, 2, { tueren: [[0, 1.05, 2.7]], frei: [[0, 2.8, 2.7, 6.0]] }));
  // Gesims rundherum (ein heller Steinbalken) und darüber das Walmdach
  teil(-A - 0.55, -B - 0.55, A + 0.55, B + 0.55, MUSEUM_WAND, MUSEUM_WAND + 0.32, gesims);
  teil(-A - 0.4, -B - 0.4, A + 0.4, B + 0.4, MUSEUM_WAND + 0.32, MUSEUM_WAND + 0.42, gesims);
  {
    const a = A + 0.45, b = B + 0.45, h = 3.4, r = b - a, y = MUSEUM_WAND + 0.42;       // der First läuft von Norden nach Süden
    const P = [[-a, y, -b], [a, y, -b], [a, y, b], [-a, y, b], [0, y + h, -r], [0, y + h, r]];
    const flaechen = [[0, 4, 1], [3, 2, 5], [0, 3, 5, 0, 5, 4], [1, 4, 5, 1, 5, 2]];     // Norden, Süden (Dreiecke), Westen, Osten (Trapeze)
    const pos = []; for (const f of flaechen) for (const i of f) pos.push(...P[i]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    g.add(dachMitPfannen(geo, '#6f8078', cp.clippingPlanes));
    const first = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2 * r, 6), gesims); first.rotation.x = Math.PI / 2; first.position.set(0, y + h + 0.05, 0); g.add(first);       // Firstziegel
  }
  // Das Portal: Gebälk auf den beiden Säulen (die stehen in museum.js als Deko) und ein dreieckiger Giebel darüber
  teil(A + AUSSEN, -2.75, 12.65, 2.75, 4.24, 4.72, gesims);
  teil(A + AUSSEN, -2.85, 12.75, 2.85, 4.72, 4.82, stein);
  {
    const form = new THREE.Shape(); form.moveTo(-2.85, 0); form.lineTo(2.85, 0); form.lineTo(0, 1.25); form.lineTo(-2.85, 0);
    const geo = new THREE.ExtrudeGeometry(form, { depth: 12.75 - A - AUSSEN, bevelEnabled: false });
    const m = new THREE.Mesh(geo, stein); m.rotation.y = Math.PI / 2; m.position.set(A + AUSSEN, 4.82, 0); m.castShadow = true; g.add(m);
    const deck = new THREE.Mesh(geo, dach); deck.rotation.y = Math.PI / 2; deck.scale.set(1.04, 1.06, 1.02); deck.position.set(A + AUSSEN - 0.02, 4.8, 0); g.add(deck);
  }
  // Schriftzug STADTMUSEUM im Gebälk über dem Eingang
  const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const x = c.getContext('2d');
  x.fillStyle = '#d8caa8'; x.fillRect(0, 0, 1024, 96); x.fillStyle = '#5a4630'; x.font = '700 70px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('S T A D T M U S E U M', 512, 52);
  const bild = new THREE.CanvasTexture(c); bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 8;
  const schrift = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.42), new THREE.MeshBasicMaterial({ map: bild, clippingPlanes: [schnitt] }));
  schrift.position.set(12.66, 4.48, 0); schrift.rotation.y = Math.PI / 2; g.add(schrift);
  g.position.set(MUSEUM_X, 0, MUSEUM_Z);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Die Hülle des Supermarkts (seit 06.12.2026, L.flach): ein flacher, weißer Bau mit rotem Band unter dem Dach, einer
// Glasfront nach Süden zum Parkplatz, einem Vordach über dem Eingang und einem großen, leuchtenden Schriftzug.
// Auf dem flachen Dach stehen Lüftungskästen. Wie bei den anderen Häusern beginnt sie bei 1,56 m.
// ---------------------------------------------------------------------------------------------
function flachHuelle(L, schnitt) {
  const g = new THREE.Group(), cp = { clippingPlanes: [schnitt], side: THREE.DoubleSide };
  const A = L.a, B = L.b, W = L.wand, D = 0.29, tm = L.schriftBei, tb = L.tuerHalb || 1;
  const mat = (farbe, mehr) => new THREE.MeshLambertMaterial({ color: farbe, ...cp, ...mehr });
  const weiss = mat(L.farbe || '#f4f4f0'), rot = mat(L.brett || '#c0392b'), grau = mat('#8d9196'), dunkel = mat('#4c5258'), stahl = mat('#b9bec4');
  const glas = mat('#27506e', { transparent: true, opacity: 0.5 });
  const teil = (x1, z1, x2, z2, y1, y2, material, schatten = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), material); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return m; };
  const BAND = W - 1.0;       // ab hier ist die Wand rot
  // Nord-, West- und Ostwand: weiß, oben das rote Band
  teil(-A - D, -B - D, A + D, -B + 0.15, HUELLE_AB, BAND, weiss); teil(-A - D - 0.03, -B - D - 0.03, A + D + 0.03, -B + 0.15, BAND, W, rot);
  teil(-A - D, -B, -A + 0.15, B, HUELLE_AB, BAND, weiss); teil(-A - D - 0.03, -B, -A + 0.15, B, BAND, W, rot);
  teil(A - 0.15, -B, A + D, B, HUELLE_AB, BAND, weiss); teil(A - 0.15, -B, A + D + 0.03, B, BAND, W, rot);
  // Südseite: Glas bis 3,4 m mit Pfosten alle 3 m, über der Tür frei bis 2,7 m, darüber weiß und das rote Band
  const GLAS = 3.4;
  teil(-A - D, B - 0.15, tm - tb, B + D, HUELLE_AB, GLAS, glas, false); teil(tm + tb, B - 0.15, A + D, B + D, HUELLE_AB, GLAS, glas, false);
  teil(tm - tb, B - 0.15, tm + tb, B + D, 2.7, GLAS, glas, false);
  for (let x = -A; x <= A + 0.01; x += 3) if (Math.abs(x - tm) > tb + 0.2) teil(x - 0.07, B + D - 0.02, x + 0.07, B + D + 0.06, HUELLE_AB, GLAS, stahl, false);
  for (const s of [-1, 1]) teil(tm + s * tb - 0.08, B + D - 0.02, tm + s * tb + 0.08, B + D + 0.08, HUELLE_AB, GLAS, stahl, false);
  teil(-A - D, B - 0.15, A + D, B + D, GLAS, BAND, weiss); teil(-A - D - 0.03, B - 0.15, A + D + 0.03, B + D + 0.03, BAND, W, rot);
  // Flachdach mit Rand und Lüftungskästen
  teil(-A - D, -B - D, A + D, B + D, W, W + 0.12, dunkel);
  teil(-A - D - 0.06, -B - D - 0.06, A + D + 0.06, -B - D + 0.25, W, W + 0.45, stahl); teil(-A - D - 0.06, B + D - 0.25, A + D + 0.06, B + D + 0.06, W, W + 0.45, stahl);
  teil(-A - D - 0.06, -B, -A - D + 0.25, B, W, W + 0.45, stahl); teil(A + D - 0.25, -B, A + D + 0.06, B, W, W + 0.45, stahl);
  for (const [x, z, b, t, h] of [[-16, -5, 3.2, 2.2, 1.1], [-2, -7, 2.4, 2.4, 0.9], [9, 3, 4, 1.8, 1.0], [19, -8, 2.2, 3, 1.3]]) {
    teil(x - b / 2, z - t / 2, x + b / 2, z + t / 2, W + 0.12, W + 0.12 + h, grau); teil(x - b / 2 + 0.2, z - t / 2 - 0.02, x + b / 2 - 0.2, z + t / 2 + 0.02, W + 0.3, W + h - 0.1, dunkel, false);
  }
  // Vordach über dem Eingang auf zwei Stützen
  const vb = 5.2, vt = 3.0;
  teil(tm - vb, B + D, tm + vb, B + D + vt, 3.0, 3.22, weiss); teil(tm - vb - 0.03, B + D + vt - 0.1, tm + vb + 0.03, B + D + vt + 0.03, 2.92, 3.3, rot);
  for (const s of [-1, 1]) { teil(tm + s * (vb - 0.2) - 0.08, B + D + vt - 0.3, tm + s * (vb - 0.2) + 0.08, B + D + vt - 0.14, 0, 3.0, stahl); teil(tm + s * vb - 0.03, B + D, tm + s * vb + 0.03, B + D + vt, 2.92, 3.3, rot); }
  // Der große Schriftzug auf dem roten Band (leuchtet immer) und ein kleiner Einkaufswagen davor
  const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = L.brett || '#c0392b'; x.fillRect(0, 0, 1024, 160);
  x.fillStyle = '#ffffff'; x.font = '900 112px "Arial Black", Arial, Helvetica, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L.schrift, 560, 84, 820);
  x.strokeStyle = '#ffffff'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round';       // Einkaufswagen als Zeichen
  x.beginPath(); x.moveTo(40, 44); x.lineTo(62, 44); x.lineTo(80, 104); x.lineTo(134, 104); x.lineTo(146, 62); x.lineTo(68, 62); x.stroke();
  x.fillStyle = '#ffffff'; for (const rx of [88, 128]) { x.beginPath(); x.arc(rx, 124, 9, 0, 6.3); x.fill(); }
  const bild = new THREE.CanvasTexture(c); bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 8;
  const breit = L.schildBreit || 12, hoch = breit * 160 / 1024;
  const tafel = new THREE.Mesh(new THREE.PlaneGeometry(breit, hoch), new THREE.MeshBasicMaterial({ map: bild, clippingPlanes: [schnitt] }));
  teil(tm - breit / 2 - 0.15, B + D, tm + breit / 2 + 0.15, B + D + 0.2, W - 0.55 - hoch / 2 - 0.15, W - 0.55 + hoch / 2 + 0.15, rot);
  tafel.position.set(tm, W - 0.55, B + D + 0.22); g.add(tafel);
  // Abends und nachts leuchtet es warm hinter der Glasfront: Der Markt hat bis Mitternacht offen (schaltet main.js).
  const schein = new THREE.Mesh(new THREE.PlaneGeometry(2 * A, GLAS - HUELLE_AB), new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: 0.7, clippingPlanes: [schnitt], depthWrite: false, side: THREE.DoubleSide }));
  schein.position.set(0, (GLAS + HUELLE_AB) / 2, B - 0.2); schein.visible = false; g.add(schein); g.userData.nacht = schein;
  g.position.set(L.X, 0, L.Z);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Die Hülle von Antiquariat und Gildehaus (seit 30.11.2026, js/laeden.js): Backsteinmauern mit gemalten Fenstern oben,
// ein Satteldach mit zwei Giebeln (am Gildehaus als Treppengiebel wie an alten Hansehäusern) und ein Schild über der Tür.
// Wie bei Wache und Museum beginnt sie erst bei 1,56 m; gehst du hinein, blendet main.js sie aus.
// first = in welche Richtung der Dachfirst läuft ('z' = von Nord nach Süd, dann stehen die Giebel im Norden und Süden).
// ---------------------------------------------------------------------------------------------
function ladenHuelle(L, schnitt) {
  if (L.flach) return flachHuelle(L, schnitt);
  const g = new THREE.Group(), cp = { clippingPlanes: [schnitt], side: THREE.DoubleSide };
  const A = L.a, B = L.b, W = L.wand, INNEN = 0.15, AUSSEN = 0.29;
  const teil = (x1, z1, x2, z2, y1, y2, material) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, y2 - y1, z2 - z1), material); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const stw = mauerwerk(L.stil || 'backstein', L.farbe, 9010 + LAEDEN.indexOf(L), cp.clippingPlanes);
  const gesims = new THREE.MeshLambertMaterial({ color: '#e2d8c4', ...cp });
  // Die vier Mauern, Feld für Feld mit Fenstern. Auf der Seite mit der Tür bleibt über der Tür eine Lücke bis 2,7 m.
  const tuerAn = L.schriftSeite, tb = L.tuerHalb || 0.8, tm = L.schriftBei, a1 = A + AUSSEN, b1 = B + AUSSEN, stock = Math.max(1, Math.round((W - HUELLE_AB) / 3.05)), sb = (L.schildBreit || 3.6) / 2;
  const seite = (wer, lang, um, P) => {       // um = −1: Auf dieser Seite läuft "nach rechts" gegen die Haus-Maße
    // alle Türen dieser Seite: [Mitte, halbe Breite, ab hier geht die Mauer über der Tür weiter]. Die Ladentür ist bis 2,7 m offen, Neben- und Hintertüren (L.tuerMehr) bis über den Türrahmen.
    const tueren = [...(wer === tuerAn ? [[tm * um, tb, 2.7]] : []), ...(L.tuerMehr || []).filter(t => t[0] === wer).map(t => [t[1] * um, t[2], TUER_H + 0.16])];
    const frei = wer === tuerAn ? [[tm * um, sb, 2.9, 3.45]] : [];       // hinter dem Schild kein Fenster
    g.add(stw.seite(P, -lang, lang, HUELLE_AB, W, stock, { tueren, frei }));
  };
  seite('s', a1, 1, (u, y, v) => [u, y, b1 + v]); seite('n', a1, -1, (u, y, v) => [-u, y, -b1 - v]);
  seite('w', b1, 1, (u, y, v) => [-a1 - v, y, u]); seite('o', b1, -1, (u, y, v) => [a1 + v, y, -u]);
  teil(-A - 0.4, -B - 0.4, A + 0.4, B + 0.4, W, W + 0.22, gesims);       // Gesims rundherum
  // Das Satteldach. u = quer zum First, v = entlang des Firsts; P rechnet das in x/y/z um.
  const zFirst = L.first === 'z', su = (zFirst ? A : B) + 0.45, sv = (zFirst ? B : A) + 0.45, rh = su * 0.75, y = W + 0.22;
  const P = (u, h, v) => zFirst ? [u, h, v] : [v, h, u];
  {
    const pos = [];
    for (const s of [-1, 1]) pos.push(...P(s * su, y, -sv), ...P(0, y + rh, -sv), ...P(0, y + rh, sv), ...P(s * su, y, -sv), ...P(0, y + rh, sv), ...P(s * su, y, sv));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    g.add(dachMitPfannen(geo, L.dach, cp.clippingPlanes));
  }
  // Die beiden Giebel: ein Dreieck aus Backstein, oder beim Treppengiebel Stufen, die über das Dach hinausragen
  for (const s of [-1, 1]) {
    const v = s * (sv - 0.45);
    if (L.treppengiebel) {
      const n = 5;
      for (let k = 0; k < n; k++) {
        const breit = (su - 0.2) * (1 - k / n), h1 = y + k * rh / n, h2 = y + (k + 1) * rh / n + 0.45;
        const [x1, , z1] = P(-breit, 0, v - 0.25), [x2, , z2] = P(breit, 0, v + 0.25);
        g.add(stw.kiste(Math.min(x1, x2), Math.min(z1, z2), Math.max(x1, x2), Math.max(z1, z2), k ? h1 : y - 0.05, h2));
        const [a1, , c1] = P(-breit - 0.05, 0, v - 0.3), [a2, , c2] = P(breit + 0.05, 0, v + 0.3);
        teil(Math.min(a1, a2), Math.min(c1, c2), Math.max(a1, a2), Math.max(c1, c2), h2, h2 + 0.08, gesims);       // helle Abdeckung auf jeder Stufe
      }
      const [fx, , fz] = P(0, 0, v + s * 0.27);       // ein rundes Fenster im Giebel
      const auge = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshLambertMaterial({ color: '#2a3440', ...cp })); auge.position.set(fx, y + rh * 0.45, fz); auge.rotation.y = zFirst ? (s < 0 ? Math.PI : 0) : (s < 0 ? -Math.PI / 2 : Math.PI / 2); g.add(auge);
    } else {
      const form = new THREE.Shape(); form.moveTo(-su + 0.45, 0); form.lineTo(su - 0.45, 0); form.lineTo(0, rh - 0.3); form.lineTo(-su + 0.45, 0);
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.42, bevelEnabled: false }); geo.translate(0, 0, -0.21);
      const m = stw.form(geo); const [gx, , gz] = P(0, 0, v); m.position.set(gx, y, gz); if (!zFirst) m.rotation.y = Math.PI / 2; m.castShadow = true; g.add(m);
      const luke = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshLambertMaterial({ color: '#2a3440', ...cp }));       // Ladeluke im Giebel
      const [lx, , lz] = P(0, 0, v + s * 0.23); luke.position.set(lx, y + rh * 0.32, lz); luke.rotation.y = zFirst ? (s < 0 ? Math.PI : 0) : (s < 0 ? -Math.PI / 2 : Math.PI / 2); g.add(luke);
    }
  }
  // Das Schild über der Tür: dunkles Brett mit goldener Schrift
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = L.brett || '#1f2f28'; x.fillRect(0, 0, 1024, 128); x.strokeStyle = L.gold || '#c9a24a'; x.lineWidth = 6; x.strokeRect(8, 8, 1008, 112);
  x.fillStyle = L.gold || '#e0bf5a'; x.font = '700 64px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; { const t = L.schrift.split('').join(' ').replace(/   /g, '  '); x.fillText(t, 512, 68, 960); }       // 960 = lange Namen werden schmaler statt abgeschnitten
  const bild = new THREE.CanvasTexture(c); bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 8;
  const breit = L.schildBreit || 3.6, schrift = new THREE.Mesh(new THREE.PlaneGeometry(breit, breit / 8), new THREE.MeshBasicMaterial({ map: bild, clippingPlanes: [schnitt] }));
  if (tuerAn === 'n') { schrift.position.set(tm, 3.15, -B - AUSSEN - 0.02); schrift.rotation.y = Math.PI; }
  else if (tuerAn === 's') schrift.position.set(tm, 3.15, B + AUSSEN + 0.02);
  else { schrift.position.set(-A - AUSSEN - 0.02, 3.15, tm); schrift.rotation.y = -Math.PI / 2; }
  g.add(schrift);
  // Markisen über den Schaufenstern (nur an einer Südseite): schräges Tuch mit Streifen und ein kleiner Volant vorn
  for (const [mm, mb] of (tuerAn === 's' && L.markise) || []) {
    const n = Math.round(mb / 0.3), sb = mb / n, z0 = B + AUSSEN;
    for (let i = 0; i < n; i++) {
      const farbe = i % 2 ? '#f4efe2' : '#b8433a', tuch = new THREE.MeshLambertMaterial({ color: farbe, clippingPlanes: [schnitt], side: THREE.DoubleSide });
      const bahn = new THREE.Mesh(new THREE.BoxGeometry(sb, 0.04, 1.35), tuch); bahn.position.set(mm - mb / 2 + (i + 0.5) * sb, 2.52, z0 + 0.6); bahn.rotation.x = 0.36; bahn.castShadow = true; g.add(bahn);
      const volant = new THREE.Mesh(new THREE.BoxGeometry(sb, 0.2, 0.03), tuch); volant.position.set(mm - mb / 2 + (i + 0.5) * sb, 2.2, z0 + 1.23); g.add(volant);
    }
  }
  g.position.set(L.X, 0, L.Z);
  return g;
}

// ---------------------------------------------------------------------------------------------
// Kims Wohnhaus Fleetufer 7 (seit 01.12.2026, js/wohnung.js): ein helles Mietshaus mit vier Stockwerken.
// wohnhausHuelle = das Haus von außen (Putz mit Fenstern, Gesims, flaches Dach, Vordach über der Haustür, Hausnummer).
// wohnhausInnen  = Hausflur und Treppenhaus von innen: Mauern bis über den Boden der Wohnung, die Treppe in drei Läufen
//                  um den Kern herum, darunter ein fester Block (unter der Wohnung liegen andere Wohnungen, da kommt man nicht hin).
// Gehst du hinein, blendet main.js die Hülle aus und zeigt das Innere (wie bei Wache und Museum).
// ---------------------------------------------------------------------------------------------
const WOHN_INNEN_HOCH = STOCK + 1.5;       // so hoch reichen die Mauern drinnen: bis zur Oberkante der Wände in der Wohnung
const TUER_Z1 = HAUSTUER[1] - 0.8, TUER_Z2 = HAUSTUER[1] + 0.8, TUER_HOCH = 2.4;
function wohnhausHuelle(schnitt) {
  const g = new THREE.Group(), cp = { clippingPlanes: [schnitt], side: THREE.DoubleSide }, [x1, z1, x2, z2] = HAUS, D = 0.04;
  const teil = (a1, c1, a2, c2, y1, y2, material, schatten = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a2 - a1, y2 - y1, c2 - c1), material); m.position.set((a1 + a2) / 2, (y1 + y2) / 2, (c1 + c2) / 2); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return m; };
  const sockel = new THREE.MeshLambertMaterial({ color: '#8d8a84', ...cp }), hell = new THREE.MeshLambertMaterial({ color: '#f6f4ee', ...cp }), dach = new THREE.MeshLambertMaterial({ color: '#5e6266', ...cp });
  // Die vier Mauern mit vier Reihen Fenstern (außen ein kleines Stück größer als das Haus, damit sie nicht mit den Mauern drinnen flackern)
  const stw = mauerwerk('putz', '#e9eef2', 9003, cp.clippingPlanes), X1 = x1 - D, X2 = x2 + D, Z1 = z1 - D, Z2 = z2 + D, tm = (TUER_Z1 + TUER_Z2) / 2;
  g.add(stw.seite((u, y, v) => [u, y, Z2 + v], X1, X2, 0, DACH, 4, { unten: 'seite' }), stw.seite((u, y, v) => [-u, y, Z1 - v], -X2, -X1, 0, DACH, 4, { unten: 'seite' }), stw.seite((u, y, v) => [X2 + v, y, -u], -Z2, -Z1, 0, DACH, 4, { unten: 'seite' }),
    stw.seite((u, y, v) => [X1 - v, y, u], Z1, Z2, 0, DACH, 4, { unten: 'seite', dick: 0.34, tueren: [[tm, (TUER_Z2 - TUER_Z1) / 2, TUER_HOCH]] }));       // Westwand mit der Haustür (zum Parkplatz hin)
  // Sockel (unten ein dunkler Streifen), Gesims und flaches Dach mit niedriger Brüstung
  for (const [a1, c1, a2, c2] of [[x1 - 0.1, z1 - 0.1, x2 + 0.1, z1], [x1 - 0.1, z2, x2 + 0.1, z2 + 0.1], [x2, z1, x2 + 0.1, z2], [x1 - 0.1, z1, x1, TUER_Z1], [x1 - 0.1, TUER_Z2, x1, z2]]) teil(a1, c1, a2, c2, 0, 0.45, sockel, false);
  teil(x1 - 0.3, z1 - 0.3, x2 + 0.3, z2 + 0.3, DACH, DACH + 0.25, hell);
  teil(x1 + 0.2, z1 + 0.2, x2 - 0.2, z2 - 0.2, DACH + 0.25, DACH + 0.3, dach);
  // Vordach über der Haustür und die Hausnummer 7 daneben
  teil(x1 - 1.3, TUER_Z1 - 0.5, x1 - D, TUER_Z2 + 0.5, 2.62, 2.72, hell);
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const k = c.getContext('2d');
  k.fillStyle = '#1f3a5a'; k.fillRect(0, 0, 128, 128); k.fillStyle = '#ffffff'; k.font = '700 96px Arial, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('7', 64, 70);
  const bild = new THREE.CanvasTexture(c); bild.colorSpace = THREE.SRGBColorSpace;
  const nr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: bild, clippingPlanes: [schnitt] })); nr.position.set(x1 - D - 0.01, 2.3, TUER_Z2 + 0.55); nr.rotation.y = -Math.PI / 2; g.add(nr);
  return g;
}
function wohnhausInnen(schnitt) {
  const g = new THREE.Group(), cp = { clippingPlanes: [schnitt], side: THREE.DoubleSide }, [x1, z1, x2, z2] = HAUS, H = WOHN_INNEN_HOCH;
  const teil = (a1, c1, a2, c2, y1, y2, material) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a2 - a1, y2 - y1, c2 - c1), material); m.position.set((a1 + a2) / 2, (y1 + y2) / 2, (c1 + c2) / 2); m.receiveShadow = true; g.add(m); return m; };
  const wand = new THREE.MeshLambertMaterial({ color: '#ece6da', ...cp }), block = new THREE.MeshLambertMaterial({ color: '#d9d2c4', ...cp });
  const stufe = [new THREE.MeshLambertMaterial({ color: '#b9a88e', ...cp }), new THREE.MeshLambertMaterial({ color: '#a8977c', ...cp })];
  const boden = new THREE.MeshLambertMaterial({ color: '#cfc6b4', ...cp });
  // Außenmauern von innen (dünn, bis über den Boden der Wohnung)
  teil(x1, z1, x2, z1 + 0.25, 0, H, wand); teil(x1, z2 - 0.3, x2, z2, 0, H, wand); teil(x2 - 0.3, z1, x2, z2, 0, H, wand);
  teil(x1, z1, x1 + 0.25, TUER_Z1, 0, H, wand); teil(x1, TUER_Z2, x1 + 0.25, z2, 0, H, wand); teil(x1, TUER_Z1, x1 + 0.25, TUER_Z2, TUER_HOCH, H, wand);
  // Unter der Wohnung: fester Block (andere Wohnungen), oben 2 cm unter dem Boden der Wohnung
  teil(x1 + 0.25, z1 + 0.25, x2 - 0.3, 84.95, 0, STOCK - 0.02, block);
  // Wand zwischen Hausflur und dem oberen Treppenabsatz, und der Kern, um den die Treppe läuft
  teil(322.75, 84.95, 322.95, KERN[1], 0, H, wand);
  teil(KERN[0], KERN[1], KERN[2], KERN[3], 0, H, wand);
  // Die Treppe: jede Stufe ist ein Klotz vom Boden bis zu ihrer Oberkante (so sieht man von der Seite keine Lücken)
  const n = 9, s = STOCK / 3;
  const lauf = (von, bis, achse, a1, a2, y0) => {
    for (let i = 0; i < n; i++) {
      const p1 = von + (bis - von) * i / n, p2 = von + (bis - von) * (i + 1) / n, oben = y0 + s * (i + 1) / n, u1 = Math.min(p1, p2), u2 = Math.max(p1, p2);
      if (achse === 'x') teil(u1, a1, u2, a2, 0, oben, stufe[i % 2]); else teil(a1, u1, a2, u2, 0, oben, stufe[i % 2]);
    }
  };
  const O = x2 - 0.3, S = z2 - 0.3;                              // Innenkante der Ost- und der Südmauer
  lauf(324.9, KERN[2], 'x', KERN[3], S, 0);                      // erster Lauf nach Osten (0 → 2 m)
  teil(KERN[2], KERN[3], O, S, 0, s, boden);                     // Absatz unten rechts
  lauf(KERN[3], KERN[1], 'z', KERN[2], O, s);                    // zweiter Lauf nach Norden (2 → 4 m)
  teil(KERN[2], 84.95, O, KERN[1], 0, 2 * s, boden);             // Absatz oben rechts
  lauf(KERN[2], 324.9, 'x', 84.95, KERN[1], 2 * s);              // dritter Lauf nach Westen (4 → 6 m)
  teil(322.95, 84.95, 324.9, KERN[1], 0, STOCK, boden);          // Absatz vor der Wohnungstür
  // Die Türen der Nachbarn (seit 11.12.2026): Im Haus wohnen sechs Parteien, also gibt es im Hausflur und an der Treppe noch mehr Wohnungstüren.
  // Sie bleiben zu – jede hat ihr Namensschild, einen Klingelknopf, einen Spion und eine Fußmatte.
  // (x, z) = Mitte der Tür an der Wand, y = Boden dort, nx/nz = in diese Richtung schaut die Tür in den Flur.
  const nachbar = (x, y, z, nx, nz, name, holz, matte) => {
    const farbe = f => new THREE.MeshLambertMaterial({ color: f, ...cp }), qx = Math.abs(nz), qz = Math.abs(nx);       // qx/qz = die Tür läuft entlang x oder entlang z
    // ein Klotz: u = entlang der Wand (von der Türmitte), a1…a2 = so weit vor der Wand
    const k = (u1, u2, a1, a2, y1, y2, mat) => teil(Math.min(x + qx * u1 + nx * a1, x + qx * u2 + nx * a2), Math.min(z + qz * u1 + nz * a1, z + qz * u2 + nz * a2), Math.max(x + qx * u1 + nx * a1, x + qx * u2 + nx * a2), Math.max(z + qz * u1 + nz * a1, z + qz * u2 + nz * a2), y + y1, y + y2, mat, false);
    const rahmen = farbe('#f4f1ea');
    k(-0.6, -0.5, 0, 0.06, 0, TUER_H + 0.1, rahmen); k(0.5, 0.6, 0, 0.06, 0, TUER_H + 0.1, rahmen); k(-0.6, 0.6, 0, 0.06, TUER_H, TUER_H + 0.1, rahmen);       // Zarge
    k(-0.5, 0.5, 0, 0.04, 0, TUER_H, farbe(holz));                                                  // Türblatt
    k(-0.38, 0.38, 0.04, 0.05, 1.2, 1.85, farbe(holz)).material.color.multiplyScalar(0.86);       // Füllung oben (etwas dunkler)
    k(-0.38, 0.38, 0.04, 0.05, 0.2, 1.0, farbe(holz)).material.color.multiplyScalar(0.86);          // Füllung unten
    k(0.36, 0.42, 0.04, 0.1, 1.0, 1.06, farbe('#c9b27a'));                                          // Türknauf
    k(-0.02, 0.02, 0.04, 0.055, 1.5, 1.54, farbe('#2a2a2a'));                                       // Spion
    k(0.82, 0.88, 0, 0.03, 1.22, 1.3, farbe('#d8d2c4')); k(0.84, 0.86, 0.03, 0.04, 1.25, 1.27, farbe('#b0483a'));       // Klingel
    k(-0.42, 0.42, 0.25, 0.8, 0, 0.045, farbe(matte));                                               // Fußmatte
    // das Namensschild neben der Klingel
    const c = document.createElement('canvas'); c.width = 256; c.height = 80; const m = c.getContext('2d');
    m.fillStyle = '#d9c27a'; m.fillRect(0, 0, 256, 80); m.fillStyle = '#2a2418'; m.font = '700 44px Arial, sans-serif'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText(name, 128, 43);
    const bild = new THREE.CanvasTexture(c); bild.colorSpace = THREE.SRGBColorSpace;
    const sch = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.11), new THREE.MeshBasicMaterial({ map: bild, clippingPlanes: [schnitt] }));
    sch.position.set(x + qx * 0.85 + nx * 0.012, y + 1.43, z + qz * 0.85 + nz * 0.012); sch.rotation.y = Math.atan2(nx, nz); g.add(sch);
  };
  nachbar(319.4, 0, 84.95, 0, 1, 'Ohlsen', '#5c7a5a', '#7a6a4a');              // Erdgeschoss: Frau Ohlsen (ihr gehört der grüne Kombi)
  nachbar(328.7, 2 * s, 84.95, 0, 1, 'Brandt', '#7a5636', '#8a3a30');         // am Treppenabsatz im ersten Stock
  nachbar(322.95, STOCK, 85.85, 1, 0, 'Yilmaz', '#3f5a78', '#4a5a4a');         // oben, gegenüber von deiner Wohnungstür
  return g;
}
// Decke und Mauern bis oben für die nahe Kamera im Treppenhaus (seit 01.12.2026, Kristian: „ein Dach über dem Kopf auf dem Weg in die
// eigene Wohnung, nichts Offenes“). main.js zeigt sie nur, solange die Kamera nah hinter Kim im Hausflur oder Treppenhaus ist –
// dann ist das Haus rundherum zu: Decke über dem Hausflur, Decke über dem Treppenhaus, Mauern bis unter die Decke und oben
// eine Wand zur Wohnung mit der Lücke für die Wohnungstür. Kein Schnitt: Die Kamera bleibt selbst vor den Wänden (main.js).
export const WOHN_DECKE = STOCK + 2.8, FLUR_DECKE = 3.2;
function wohnhausDecke() {
  const g = new THREE.Group(), [x1, , x2, z2] = HAUS, H = WOHN_INNEN_HOCH, D = WOHN_DECKE;
  // Die Decke wirft Schatten: Unter ihr ist es drinnen nicht mehr sonnenhell, das Licht kommt von den Lampen.
  const teil = (a1, c1, a2, c2, y1, y2, material) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a2 - a1, y2 - y1, c2 - c1), material); m.position.set((a1 + a2) / 2, (y1 + y2) / 2, (c1 + c2) / 2); m.receiveShadow = true; m.castShadow = material.visible !== false; g.add(m); return m; };
  const wand = new THREE.MeshLambertMaterial({ color: '#ece6da' }), decke = new THREE.MeshLambertMaterial({ color: '#f4f1ea' }), leiste = new THREE.MeshLambertMaterial({ color: '#cfc6b4' });
  const N = 84.95, O = x2 - 0.3, S = z2 - 0.3, W = x1 + 0.25;
  // Mauern über der alten Oberkante bis zur Decke (Westen, Süden, Osten, der Kern in der Mitte)
  teil(x1, N, W, z2, H, D, wand); teil(x1, S, x2, z2, H, D, wand); teil(O, N, x2, z2, H, D, wand);
  teil(KERN[0], KERN[1], KERN[2], KERN[3], H, D, wand);
  teil(322.75, N, 322.95, KERN[1], H, D, wand);
  // Oben die Wand zur Wohnung, mit Lücke für die Wohnungstür (1,5 m breit, 2,2 m hoch – darüber der Türsturz)
  const T1 = WX - 0.78, T2 = WX + 0.78, TH = STOCK + 2.3;
  teil(322.95, N, T1, N + 0.08, STOCK, D, wand); teil(T2, N, O, N + 0.08, STOCK, D, wand); teil(T1, N, T2, N + 0.08, TH, D, wand);
  // Die Decken: über dem ganzen Treppenhaus, und niedriger über dem Hausflur (dort stößt die Wand des Flurs bis an die Decke)
  teil(W, N, O, S, D, D + 0.2, decke);
  teil(W, N + 0.05, 322.75, S, FLUR_DECKE, FLUR_DECKE + 0.2, decke);
  teil(322.6, 87, 322.75, S, FLUR_DECKE - 0.25, FLUR_DECKE, leiste);       // Unterzug, wo die Flurdecke ins Treppenhaus übergeht
  // Unsichtbare Scheiben in Haustür und Wohnungstür: Die Kamera soll nicht durch die Tür nach draußen oder in die Wohnung rutschen
  const sperre = new THREE.MeshBasicMaterial({ visible: false });
  teil(x1, HAUSTUER[1] - 0.8, W, HAUSTUER[1] + 0.8, 0, 2.4, sperre);
  teil(T1, N, T2, N + 0.08, STOCK, TH, sperre);
  g.visible = false;
  return g;
}
// Warmes Lampenlicht in der Wohnung und im Treppenhaus: main.js schaltet es an, wenn du im Haus bist und es draußen nicht hell ist.
function wohnhausLicht() {
  const g = new THREE.Group();
  const w = new THREE.PointLight('#ffcf94', 0, 14, 1.2); w.position.set(WX, STOCK + 2.4, WZ - 1); g.add(w);
  const t = new THREE.PointLight('#ffe2b8', 0, 12, 1.2); t.position.set(321, 2.8, 88.5); g.add(t);
  const o = new THREE.PointLight('#ffe2b8', 0, 12, 1.2); o.position.set(326, STOCK + 2.4, 86.2); g.add(o);       // Lampe oben im Treppenhaus
  g.userData = { lampen: [w, t, o] };
  g.visible = false;
  return g;
}

// ---------------------------------------------------------------------------------------------
// Baut einen ganzen Ort. Zurück kommen die Gruppe für die Szene, alle Dinge und Leute
// und die Liste der Rechtecke, durch die man nicht laufen oder fahren kann.
// ---------------------------------------------------------------------------------------------
export function baueOrt(def) {
  const gruppe = new THREE.Group();
  const fest = [];                 // Rechtecke, die im Weg stehen
  const G = def.gross;
  let stadt = null;
  const hausSchilder = [];         // Namen über den besonderen Häusern (man sieht sie nur aus der Nähe)

  if (def.plan) {
    // Die große Stadt: Straßen, Häuser, Hafen … kommen fertig aus stadtbau.js
    stadt = baueStadt(); gruppe.add(stadt.gruppe);
    for (const r of def.plan.fest) fest.push(r);
    for (const h of def.plan.haeuser) if (h.schild) { const s = schild(h.schild, 6); s.position.set(h.x, h.h + (h.dach.h || 0) + 3.5, h.z); gruppe.add(s); hausSchilder.push(s); }
  } else if (!def.innen) {
    gruppe.add(flaeche([G[0] - 200, G[1] - 200, G[2] + 200, G[3] + 200], def.aussen || '#5b6166', -0.02, def.aussenArt));       // rund ums Haus: Pflaster statt schwarzer Leere
  }
  // Jeder Boden liegt ein kleines Stück höher als der davor – lägen zwei genau gleich hoch, würden ihre Farben flackern.
  // Mit ueber sagt ein Boden selbst, in welcher Schicht er liegt (0 = ganz unten), mit y seine genaue Höhe.
  // In der Stadt sind das die Böden der Polizeiwache: Sie liegen knapp über dem Boden der Stadt.
  def.boden.forEach((b, i) => gruppe.add(flaeche(b.r, b.farbe, b.y ?? (def.plan ? 0.012 : 0.01) + (b.ueber ?? i) * 0.004, b.art)));
  const huelle = def.plan && def.klinker ? wachHuelle(stadt.schnitt) : null;
  if (huelle) gruppe.add(huelle);
  const museumsHuelle = def.plan && def.klinker ? museumHuelle(stadt.schnitt) : null;       // das Stadtmuseum (main.js blendet es aus, wenn du drin bist)
  if (museumsHuelle) gruppe.add(museumsHuelle);
  const ladenHuellen = def.plan && def.klinker ? LAEDEN.map(L => ({ L, g: ladenHuelle(L, stadt.schnitt) })) : [];       // Antiquariat und Gildehaus
  for (const h of ladenHuellen) gruppe.add(h.g);
  // Kims Wohnhaus Fleetufer 7: Hülle von außen, Hausflur und Treppe von innen, Lampen (main.js schaltet zwischen außen und innen um)
  const wohnhaus = def.plan && def.wohnung ? { huelle: wohnhausHuelle(stadt.schnitt), innen: wohnhausInnen(stadt.schnitt), decke: wohnhausDecke(), licht: wohnhausLicht() } : null;
  if (wohnhaus) { gruppe.add(wohnhaus.huelle, wohnhaus.innen, wohnhaus.decke, wohnhaus.licht); wohnhaus.innen.visible = false; }

  // Schnitt für die nahe Kamera im Haus (main.js): weg ist, was mehr als ein halber Meter vor Kim zur Kamera hin steht – Wände, Regale, Schränke.
  // Eine eigene Ebene, nicht stadt.schnitt: Die gehört dem Durchblick (js/durchblick.js) und dem Treppenhaus. 1e9 = nichts weg.
  const innenSchnitt = def.innenSchnitt || new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e9);
  const statisch = [];             // alles, was sich nie bewegt: wird am Ende zu einer einzigen Form verschmolzen (backen)
  const fester = (b, h, t, x, y, z, farbe) => { const m = kiste(b, h, t, farbe); m.position.set(x, y, z); gruppe.add(m); statisch.push(m); return m; };
  // Wände: drinnen niedrig, damit man von oben in die Räume schauen kann. Unten eine Fußleiste, oben ein dunkler Rand (dort ist die Wand "abgeschnitten").
  const WAND = def.wandFarbe || '#ece7dc', RAND = '#3d434a', LEISTE = '#8f8a80', HOCH = 1.5;
  for (const r of def.waende) {
    const b = r[2] - r[0], t = r[3] - r[1], x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2;
    fester(b, HOCH, t, x, HOCH / 2, z, WAND); fester(b + 0.03, 0.1, t + 0.03, x, 0.05, z, LEISTE); fester(b + 0.02, 0.05, t + 0.02, x, HOCH + 0.025, z, RAND);
    fest.push(r);
  }
  // Wände mit Fenster: unten eine Brüstung, darüber Glas im Rahmen
  for (const r of def.glaswaende || []) {
    const b = r[2] - r[0], t = r[3] - r[1], x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2, lang = Math.max(b, t), quer = t > b, BR = 0.85;
    fester(b, BR, t, x, BR / 2, z, WAND); fester(b + 0.03, 0.1, t + 0.03, x, 0.05, z, LEISTE); fester(b + 0.06, 0.05, t + 0.06, x, BR + 0.025, z, '#d9dcdf');
    const n = Math.max(1, Math.round(lang / 1.3));
    for (let i = 0; i <= n; i++) { const p = -lang / 2 + i * lang / n; fester(quer ? 0.09 : 0.07, HOCH - BR, quer ? 0.07 : 0.09, x + (quer ? 0 : p), (HOCH + BR) / 2 + 0.03, z + (quer ? p : 0), '#f4f4f0'); }
    fester(quer ? 0.1 : b, 0.06, quer ? t : 0.1, x, HOCH + 0.03, z, '#f4f4f0');
    const glas = kiste(quer ? 0.03 : b, HOCH - BR, quer ? t : 0.03, '#bfe6ff', { transparent: true, opacity: 0.32, depthWrite: false }); glas.position.set(x, (HOCH + BR) / 2 + 0.03, z); gruppe.add(glas);
    fest.push(r);
  }
  // Die Außenhaut aus rotem Klinker (nur zum Ansehen, die Wand dahinter hält dich schon auf)
  // (stein: 'sandstein' = die helle Haut des Museums)
  const steine = new Map(), steinVon = (stil, farbe) => { const k = stil + farbe; if (!steine.has(k)) steine.set(k, mauerwerk(stil, stil === 'putz' ? farbe || '#f0ece2' : '#ffffff', 9100, [innenSchnitt])); return steine.get(k); };
  for (const r of def.klinker || []) {
    const stw = steinVon(r.stein || 'backstein', r.farbe);       // putz = glatte, farbige Wand (die Kita)
    const b = r[2] - r[0], t = r[3] - r[1]; gruppe.add(stw.kiste(r[0], r[1], r[2], r[3], 0, r.h || HOCH));
    fester(b + 0.04, 0.06, t + 0.04, (r[0] + r[2]) / 2, (r.h || HOCH) + 0.03, (r[1] + r[3]) / 2, RAND);
  }
  const einzeln = {};
  for (const q of def.moebel) {
    const m = kiste(q.b, q.h, q.t, q.farbe); m.position.set(q.x, q.h / 2, q.z); gruppe.add(m);
    if (q.form) { const n = moebelForm(q); n.position.set(q.x, 0, q.z); n.rotation.y = q.dreh || 0; m.visible = false; gruppe.add(n); if (q.einzeln) einzeln[q.einzeln] = n; else if (!q.modell) statisch.push(n);
      // Form UND Modell: Die Form steht da, bis das fertige Modell geladen ist – dann nimmt das Modell ihren Platz ein (kommt es nie, bleibt die Form)
      if (q.modell) MOD.lade(q.modell).then(mo => { if (!mo) return; const ziel = (q.modellIn && n.getObjectByName(q.modellIn)) || n;       // modellIn = nur dieses Teil der Form wird ersetzt (bei der Gitarre bleibt der Ständer)
        for (const k of ziel.children) k.visible = false; const neu = new THREE.Mesh(mo.geo, mo.mat); if (q.mal) neu.scale.setScalar(q.mal); if (q.mz) neu.position.z = q.mz; neu.castShadow = neu.receiveShadow = true; ziel.add(neu); }); }       // selbst gebautes Möbel statt der Kiste (einzeln = nicht mit den anderen verschmelzen, weil das Spiel es verstecken will – die Gitarre, wenn Kim sie in der Hand hat)
    if (q.glas) { const gl = kiste(q.b - 0.1, 0.7, q.t - 0.1, '#bfe6ff', { transparent: true, opacity: 0.35 }); gl.position.y = q.h / 2 + 0.35; m.add(gl); }
    if (q.gold) { const go = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16), mat('#e8c030', { emissive: '#7a5a00' })); go.position.y = q.h / 2 + 0.06; m.add(go); }
    if (q.modell && !q.form) MOD.lade(q.modell).then(mo => {       // ein fertiges Modell ersetzt die Kiste
      if (!mo) return;
      const n = new THREE.Mesh(mo.geo, mo.mat); n.position.set(q.x, 0, q.z); n.rotation.y = q.dreh || 0; if (q.mal) n.scale.setScalar(q.mal); n.castShadow = n.receiveShadow = true; m.visible = false; gruppe.add(n);
    });
    if (!q.durch) fest.push([q.x - q.b / 2, q.z - q.t / 2, q.x + q.b / 2, q.z + q.t / 2]);
  }
  for (const r of def.marktFest || []) fest.push(r);       // Stände und Buden des Marktes (gebaut in marktbau.js) – hier nur als Hindernis
  // Fertige Modelle als Schmuck (ohne Hindernis): { modell, x, z, y (Höhe), dreh, mal (größer/kleiner) }
  // "rollt" = ein Stuhl, der sich bewegt: Er rollt zurück, wenn jemand aufsteht, und wieder an den Tisch, wenn sich jemand setzt (main.js)
  const rollt = [];
  for (const q of def.deko || []) if (q.form) { const n = moebelForm(q); n.position.set(q.x, q.y || 0, q.z); n.rotation.y = q.dreh || 0; gruppe.add(n);
    if (q.rollt) rollt.push({ mesh: n, x: q.x, z: q.z, dreh: q.dreh || 0, aus: 1, soll: 1 }); else statisch.push(n); }
  for (const q of (def.deko || []).filter(q => q.modell)) MOD.lade(q.modell).then(mo => {
    if (!mo) return;
    const n = new THREE.Mesh(mo.geo, mo.mat); n.position.set(q.x, q.y || 0, q.z); n.rotation.y = q.dreh || 0; if (q.mal) n.scale.setScalar(q.mal); n.castShadow = true; gruppe.add(n);
  });
  // Türen in den Wänden: Sie gehen von selbst auf, wenn jemand davorsteht. { x, z, b = Breite der Öffnung, quer = die Wand läuft von Norden nach Süden, art = 'glas' }
  const klappen = {};
  (def.tueren || []).forEach((t, i) => {
    const teile = [], fluegel = t.b > 2.2 ? 2 : 1, breit = t.b / fluegel, grund = t.quer ? -Math.PI / 2 : 0, dx = t.quer ? 0 : 1, dz = t.quer ? 1 : 0;
    for (let f = 0; f < fluegel; f++) {
      const s = f === 0 && !(fluegel === 1 && t.rechts) ? -1 : 1, blatt = t.art === 'glas' ? glasBrett(breit - 0.04, TUER_H) : brett(breit - 0.04, TUER_H, 0.07, t.farbe || '#8a6a4a');
      blatt.position.set(t.x + dx * s * t.b / 2, 0.02, t.z + dz * s * t.b / 2); const zu = grund + (s < 0 ? 0 : Math.PI); blatt.rotation.y = zu;
      teile.push({ teil: blatt, zu, auf: zu + s * (t.innen ? -1.75 : 1.75) }); gruppe.add(blatt);
      fester(t.quer ? 0.4 : 0.09, TUER_H + 0.06, t.quer ? 0.09 : 0.4, t.x + dx * s * (t.b / 2 + 0.045), (TUER_H + 0.06) / 2, t.z + dz * s * (t.b / 2 + 0.045), '#5d646b');       // der Türrahmen (Zarge): Er ragt über die abgeschnittene Wand hinaus, so hoch wie eine echte Tür
    }
    fester(t.quer ? 0.4 : t.b + 0.18, 0.1, t.quer ? t.b + 0.18 : 0.4, t.x, TUER_H + 0.11, t.z, '#5d646b');       // der Sturz: der Balken über der Tür
    klappen['tuer' + i] = { teile, ist: 0, soll: 0, auto: { x: t.x, z: t.z, r: 2.3 } };
  });
  const wachSchilder = [], museumSchilder = [], ladenSchilder = [];         // die Namen der Räume in Wache und Museum: Man sieht sie nur, wenn man auf dem Grundstück ist (main.js)
  for (const s of def.schilder || []) { const sp = schild(s.text, s.hoch ? 5 : 1.6); sp.position.set(s.x, s.hoch || 2.3, s.z); gruppe.add(sp); if (s.wache) wachSchilder.push(sp); if (s.museum) museumSchilder.push(sp); if (s.laden) ladenSchilder.push(sp); }
  einloesen(statisch, gruppe, innenSchnitt, backen); einloesen(rollt.map(r => r.mesh), gruppe, innenSchnitt, backen, false);       // fertige Modelle statt einfacher Formen (moebelmodelle.js)
  const innenNetz = backen(statisch, gruppe);
  if (innenNetz) { innenNetz.material.clippingPlanes = [innenSchnitt]; if (def.plan) kacheln(innenNetz, innenKachel); }       // je Haus und je Stück Stadt eine Form

  // Dinge und Leute. Ob man sie gerade sieht, entscheidet das Spiel (Merker "wenn" und "bis").
  const objekte = [];
  for (const d of def.dinge) {
    const m = dingModell(d); m.position.set(d.x, d.y || 0, d.z); gruppe.add(m);
    const o = { def: d, mesh: m, typ: 'ding' };
    if (m.userData.klappe) klappen[d.id] = { ...m.userData.klappe, ist: 0, soll: 0, obj: o };
    if (d.fest) o.fest = [d.x - d.fest[0] / 2, d.z - d.fest[1] / 2, d.x + d.fest[0] / 2, d.z + d.fest[1] / 2];
    objekte.push(o);
  }
  for (const l of def.leute) {
    const m = l.hund ? hund() : figur(l.look);
    m.position.set(l.x || 0, l.y || 0, l.z || 0); m.rotation.y = l.h || 0; gruppe.add(m);
    objekte.push({ def: l, mesh: m, typ: 'leut', x: l.x || 0, z: l.z || 0 });
  }
  // Die Wohnung im zweiten Stock: ein eigener kleiner Ort, als Gruppe um STOCK angehoben. Ihre Wände, Dinge und Türen gehören zur Stadt.
  if (wohnhaus) {
    const w = baueOrt({ ...def.wohnung, innenSchnitt }); w.gruppe.position.y = STOCK; gruppe.add(w.gruppe);
    fest.push(...w.fest); Object.assign(einzeln, w.einzeln || {}); objekte.push(...w.objekte); rollt.push(...w.rollt);
    for (const [k, v] of Object.entries(w.klappen)) { if (v.auto) v.auto.stock = STOCK; klappen[k.startsWith('tuer') ? 'wohnung_' + k : k] = v; }       // die Zimmertüren oben: gehen nur für jemanden im zweiten Stock auf
    wohnhaus.wohnung = w.gruppe; w.gruppe.visible = false;
  }
  return { gruppe, fest, objekte, stadt, hausSchilder, klappen, rollt, einzeln, huelle, wachSchilder, museumsHuelle, museumSchilder, ladenHuellen, ladenSchilder, wohnhaus, innenSchnitt };
}
