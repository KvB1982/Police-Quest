// Blaulicht über Möwenbrück – das Spiel selbst: Bild, Steuerung, Laufen, Fahren.
// Die Geschichte steht in story.js, die Orte in daten.js, die 3D-Formen in welt.js, die Kästen in oberflaeche.js.
//
// Richtungen: Ein Winkel h bedeutet "schaut nach (sin h, cos h)". h = 0 schaut zur Kamera (+z), links ist dann +x.

import * as THREE from 'three';
import { ORTE, UNFALL_REGELN } from './daten.js';
import * as STORY from './story.js';
import * as UI from './oberflaeche.js';
import * as RUCK from './rucksack.js';
import * as KLANG from './klang.js';
import { Neigung } from './neigung.js';
import { baueMarkt } from './marktbau.js';
import { hundSchritt } from './hund.js';
import { baueOrt, figur, figurBewegen, figurLeben, autoModell, autoRaeder, autoLichter, autoSchaden, spiegelBild, rettungswagenModell, tuerSchritt, TUER } from './welt.js';
import { ladePolizist, polizistSpiele, polizistBewegen, polizistSitz, polizistArme, polizistHand, polizistTu, polizistTutGerade, polizistSchellen, polizistEinsteigen } from './polizist.js';
import * as HATZ from './hatz.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as BILD from './bilder.js';
import * as KARTE from './karte.js';
import * as KAL from './kalender.js';
import { baueHimmel } from './himmel.js';
import { baueWetter } from './wetter.js';
import { baueUmland } from './umland.js';
import { neuerVerkehr } from './verkehr.js';
import { baueVerkehr } from './verkehrbau.js';
import { woBinIch, UFER, imHindernis } from './stadtplan.js';
import * as JAGD from './jagd.js';
import * as SCHLEICH from './schleichen.js';
import * as LOESCH from './loeschen.js';
import * as STAND from './staende.js';
import * as STANDFENSTER from './staendefenster.js';
import * as WETT from './wettlauf.js';
import * as BESCHATT from './beschatten.js';
import { ORDEN, orden, vomTag, fuerTag, dienstgrad } from './orden.js';
import * as KLEINE from './einsaetze.js';
import { WACHE_X, WACHE_Z, WACHE_KAMERA, WACHE_PLATZ8, inWache, imWachHaus } from './wache.js';
import { MUSEUM_X, MUSEUM_Z, inMuseum, imMuseumHaus } from './museum.js';
import { amLaden, imLadenHaus } from './laeden.js';
import { PRIVAT_ZUHAUSE, PRIVAT_WACHE, WX, WZ, STOCK, TREPPE, hoehe, imWohnhaus, amWohnhaus } from './wohnung.js';
import * as FAHR from './fahrphysik.js';
import { baueCockpit } from './cockpit.js';
import { baueFernseher } from './fernseher.js';
import { SEE, TEICH } from './parkplan.js';
import { Durchblick, huelleAlsKlotz, nutztEbene } from './durchblick.js';
import { Innenruhe } from './innenruhe.js';
import { fernBild } from './fern.js';

// ------------------------------------------------------------------ Zahlen zum Einstellen
const WOHN_TEMPO = 3.6;          // so schnell läuft Kim im eigenen Haus (Treppe und Wohnung). Bis 11.12.2026 waren es 2,4: Da lief die Renn-Bewegung in Zeitlupe und die Füße rutschten (Kristian: „rennt er nur langsam, sieht komisch aus“)
const JAGD_TEMPO = 5.2;          // bei einer Verfolgung zu Fuß sprintet Kim (Kristian: „Beim Verfolgen sollte er schneller rennen können“) – steht auch in js/hatz.js (KIM_TEMPO)
const LAUF_TEMPO = 4.6;          // Meter pro Sekunde zu Fuß (in der Wohnung geht man langsamer: "tempo" in js/wohnung.js)
const NAH = 2.1;                 // so nah muss man an etwas heran, um es zu benutzen
const LAMPE_WINKEL = 0.8;        // halbe Breite des Lichtkegels (Bogenmaß)
// Wie der Streifenwagen fährt (Gas, Bremse, Reifen, Lenkung), steht seit 27.11.2026 in js/fahrphysik.js (aus dem Rennspiel übernommen).
const V_MAX = 19, V_MAX_BLAU = 26;             // Höchsttempo ohne und mit Blaulicht (m/s)
// Das Blaulicht hat drei Stufen: 0 = aus, 1 = nur Blaulicht (leise, z. B. zum Absichern), 2 = Blaulicht mit Sirene.
// Schnell fahren darf man mit Stufe 1 und 2. Platz machen Autos und Fußgänger bei Stufe 1 und 2; für eine Verfolgung verlangt Otto die Sirene (Stufe 2).
const AUS = 0, BLAU = 1, SIRENE = 2;
const TREFF_MAUS = 46, TREFF_FINGER = 64;      // so nah (in Bildpunkten) muss ein Klick oder Fingertipp an einem Ding sein, damit es gemeint ist
const MARKEN_ZEIT = 4;                         // so lange zeigt die Lupe 🔍 die Namen aller Dinge (Sekunden)
const ZU_SCHNELL = 58;           // ab so vielen km/h ohne Blaulicht schimpft Otto

const LICHT = {                  // Himmel (drinnen), Licht von oben, Sonne, Taschenlampe, Scheinwerfer, Farbe der Sonne
  tag: { himmel: '#9fd3f2', oben: 2.0, sonne: 2.6, lampe: 0, auto: 0 },
  abend: { himmel: '#e39a6b', oben: 1.15, sonne: 1.5, lampe: 0, auto: 250, farbe: '#ffa868' },
  nacht: { himmel: '#0b1430', oben: 0.5, sonne: 0.3, lampe: 25, auto: 500, farbe: '#9db8ff' },
  dunkel: { himmel: '#040508', oben: 0.32, sonne: 0, lampe: 70, auto: 0 },
  // Nur für drinnen (die Wohnung): früher Morgen mit erstem Sonnenlicht · abends bei warmem Lampenlicht
  frueh: { himmel: '#f1c7a6', oben: 1.6, sonne: 2.0, lampe: 0, auto: 0, farbe: '#ffd6ac' },
  lampe: { himmel: '#0e1528', oben: 1.2, sonne: 1.25, lampe: 0, auto: 0, farbe: '#ffc98a' },
};
const SICHT = 4300;              // so weit sieht man in der Stadt, dahinter verschwindet alles im Dunst
const SCHATTEN = 95;             // die Sonne wirft Schatten in diesem Umkreis um dich (Meter)
const SCHNITT_VOR = 0.5;         // im Treppenhaus von Kims Wohnhaus wird weggeschnitten, was mehr als so viele Meter vor dir (zur Kamera hin) steht

// ------------------------------------------------------------------ Spielstand
let Z = neuerStand();
function neuerStand() {
  // Der Tag beginnt zu Hause: Du bist in Zivil, dein eigenes Auto steht vor der Haustür am Fleetufer.
  // Es gibt zwei Autos. "auto" ist immer das, das du gerade fährst (privat: true = dein eigenes, sonst der Streifenwagen),
  // "park" ist das andere – es steht, wo du es abgestellt hast. Der Streifenwagen parkt im Hof der Wache auf Platz 8, die Nase zum Tor.
  const [ort, sx, sz] = stelle([STORY.START.ort, STORY.START.x, STORY.START.z]);       // die Wohnung liegt im Haus Fleetufer 7 (Stadt)
  return { fassung: 3, flags: {}, punkte: 0, sachen: [], notizen: [], ziel: null, ort, licht: STORY.START.licht, uhr: STORY.START.uhr,
    imAuto: false, blaulicht: AUS, zivil: true, schlaf: true, privat: true, auto: { x: PRIVAT_ZUHAUSE[0], z: PRIVAT_ZUHAUSE[1], h: PRIVAT_ZUHAUSE[2], v: 0 },
    park: { x: WACHE_PLATZ8[0], z: WACHE_PLATZ8[1], h: 0 }, sp: { x: sx, z: sz } };
}
// Die Polizeiwache gehört zur Stadt (js/wache.js). Die Geschichte darf trotzdem weiter in "Wache-Maßen" rechnen:
// ['wache', x, z] ist eine Stelle in der Wache (0/6 = die Hoftür), ['wagen'] ist dort, wo der Streifenwagen gerade steht.
function stelle(w) {
  if (!w) return null;
  if (w[0] === 'wache') return ['stadt', w[1] + WACHE_X, w[2] + WACHE_Z];
  if (w[0] === 'wagen') return ['stadt', Z.auto.x, Z.auto.z];
  if (w[0] === 'wohnung') return ['stadt', w[1] + WX, w[2] + WZ];       // ['wohnung', x, z] = eine Stelle in der Wohnung (Mitte = 0/0), im zweiten Stock von Fleetufer 7
  return w;
}
// Ein Spielstand von früher (als die Wache noch ein eigener Ort war) wird beim Laden umgerechnet.
function altenStand(A) {
  // Seit dem 30.11.2026 ist auch das Museum kein eigener Ort mehr: Wer drin gespeichert hat, steht jetzt im Foyer des Museums in der Stadt.
  if (A.ort === 'museum') { A.ort = 'stadt'; A.sp = { x: MUSEUM_X + 7, z: MUSEUM_Z }; A.imAuto = false; if (A.licht === 'dunkel') A.licht = 'nacht'; }
  // Seit dem 01.12.2026 ist die Wohnung kein eigener Ort mehr: Sie liegt im zweiten Stock von Fleetufer 7 in der Stadt.
  // Das Licht „frueh“ und „lampe“ gab es nur in der Wohnung; das eigene Auto stand früher auf der Straße vor dem Haus und steht jetzt auf Platz 2.
  if (A.ort === 'wohnung') { A.ort = 'stadt'; A.sp = { x: A.sp.x + WX, z: A.sp.z + WZ }; A.imAuto = false; }
  if (A.licht === 'frueh') A.licht = 'abend'; else if (A.licht === 'lampe') A.licht = 'nacht';
  for (const a of [A.imAuto ? null : A.auto, A.park]) if (a && Math.hypot(a.x - 306, a.z - 85) < 9) Object.assign(a, { x: PRIVAT_ZUHAUSE[0], z: PRIVAT_ZUHAUSE[1], h: PRIVAT_ZUHAUSE[2] });
  // Fehler bis zum 05.12.2026: Die Stelle „oben durch die Wohnungstür“ zählte schon auf dem Absatz vor der Tür. Dann galt Kim als „daheim“,
  // die Wohnungstür schloss ab, und man kam nicht mehr hinein. Wer so gespeichert hat, darf jetzt hinauf.
  if (A.flags.daheim && !A.flags.k2 && !A.flags.tagEnde && A.sp && !(imWohnhaus(A.sp.x, A.sp.z) && A.sp.z < WZ + 3.6)) {
    delete A.flags.daheim; delete A.flags.zone_zw;
    A.ziel = { text: 'Geh durch die Haustür und die Treppe hinauf in deine Wohnung', wo: ['stadt', 316.2, 88.8] };
  }
  // Fehler bis zum 06.12.2026: Wer an Tag 1 nicht mit Dr. Thomsen gesprochen hatte, bekam in Kapitel 2 keine Karte „Gildenbuch gestohlen“
  // und konnte nicht fertig kombinieren. Wer so gespeichert hat, bekommt die fehlenden Karten jetzt nachgelegt.
  if (A.flags.k2) for (const id of STORY.GRUND_KARTEN) A.flags['h_' + id] = true;
  // Seit dem 28.12.2026 liest man Lottes Fährte selbst (Merker k2f1 bis k2ecke). Wer davor schon unterwegs war, findet sie gleich an der Ecke.
  if (A.flags.k2spur && !A.flags.k2f1) A.flags.k2ecke = true;
  // Seit dem 30.12.2026 wird an Tag 5 gelauscht und beschattet. Wer den Bierdeckel schon hatte, macht wie früher am Liegeplatz weiter.
  if (A.flags.k5deckel && !A.flags.k5schritte) for (const m of ['k5schritte', 'k5lausch', 'k5deckelweg', 'k5malte', 'k5mweg', 'k5beschattet']) A.flags[m] = true;
  if (A.fassung === 3) return A;
  if (A.fassung !== 2) altenStand2(A);
  // Stände von vor dem 27.11.2026 kennen weder Wohnung noch eigenes Auto: Der Morgen gilt als erledigt, dein Auto steht im Hof der Wache.
  for (const m of ['weckerAus', 'geduscht', 'zaehne', 'angezogen', 'fruehstueck', 'bereit', 'unterwegs', 'dienst', 'zone_zd']) A.flags[m] = true;
  if (A.flags.tagEnde) { delete A.flags.tagEnde; A.flags.museumFertig = true; }       // der Tag war schon zu Ende: Jetzt geht er mit dem Feierabend weiter
  A.zivil = false; A.privat = false; A.park = { x: PRIVAT_WACHE[0], z: PRIVAT_WACHE[1], h: PRIVAT_WACHE[2] };
  if (!A.sachen.includes('privatschluessel')) A.sachen.push('privatschluessel');
  A.fassung = 3;
  return A;
}
function altenStand2(A) {
  const liefert = [1, 2].find(n => A.flags['gefangen' + n] && !A.flags['abgabe' + n]);
  if (A.ort === 'wache') {
    A.ort = 'stadt'; A.sp = { x: A.sp.x + WACHE_X, z: A.sp.z + WACHE_Z }; A.imAuto = false;
    A.auto = { x: WACHE_PLATZ8[0], z: WACHE_PLATZ8[1], h: 0, v: 0 };
    if (liefert) { A.flags['hof' + liefert] = A.flags['zone_zh' + liefert] = true; }
    if (liefert || A.flags.angemeldet) A.flags.los = true;
  } else if (A.flags.wagen) A.flags.los = true;
}
const spieler = { x: 0, z: 0, h: Math.PI, tap: null, tempo: 0 };
let welt = null;
let beschaeftigt = false;        // true, solange die Geschichte gerade etwas erzählt
let sofa = null;                // Kim auf dem Sofa: null = nein, sonst { art: 'sitzen' | 'liegen', gitarre } (siehe „Das Sofa“ weiter unten)
const tv = baueFernseher();     // das laufende Bild auf dem Fernseher in der Wohnung (js/fernseher.js)
const tasten = {};

// ------------------------------------------------------------------ Bild
const canvas = document.getElementById('bild');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.localClippingEnabled = true;                 // damit Häuser vor der Kamera aufgeschnitten werden können
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const szene = new THREE.Scene();
const WINKEL = 50, WINKEL_DRINNEN = 34;      // Blickwinkel der Kamera in Grad: draußen weit, drinnen eng (sieht weniger verzerrt aus)
const kamera = new THREE.PerspectiveCamera(WINKEL, 1, 0.8, 12000);
const blick = new THREE.Vector3();
const oben = new THREE.HemisphereLight('#ffffff', '#8a8a7a', 2);
const sonne = new THREE.DirectionalLight('#fff4e0', 1.5); sonne.position.set(30, 60, 40);
sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.35;
Object.assign(sonne.shadow.camera, { left: -SCHATTEN, right: SCHATTEN, top: SCHATTEN, bottom: -SCHATTEN, near: 10, far: 700 });
const lampe = new THREE.SpotLight('#fff6d8', 0, 16, 0.55, 0.45, 1.3);
szene.add(oben, sonne, sonne.target, lampe, lampe.target);
// Spar-Modus: Ist das Gerät zu langsam für die große Stadt, schaltet das Spiel von selbst die Schatten ab und rechnet weniger Bildpunkte.
// Mit ?einfach in der Adresse ist er von Anfang an eingeschaltet, mit ?schoen bleibt immer alles an.
const WUNSCH = new URLSearchParams(location.search);
let sparsam = WUNSCH.has('einfach'), langsam = 0, gemessen = 0;
if (sparsam) renderer.setPixelRatio(1);
// Bildschärfe von selbst (seit 05.12.2026, abgeschaut vom Rennspiel): Dauert ein Bild im Schnitt länger als 1/48 Sekunde,
// rechnet das Spiel mit weniger Bildpunkten (in Schritten von 0,25). Läuft es ein paar Sekunden ruhig, probiert es die nächste
// Stufe wieder. Eine Stufe, die schon einmal zu langsam war, probiert es erst nach längerer Ruhe (SCHARF_GEDULD) noch einmal –
// und wartet doppelt so lange, wenn auch das wieder schiefging.
const PUNKTE_VOLL = Math.min(devicePixelRatio, 2), PUNKTE_MIN = Math.min(PUNKTE_VOLL, 1), SCHARF_BILDER = 90, SCHARF_RUHE = 6, SCHARF_GEDULD = 45;
let punkte = PUNKTE_VOLL, punkteZuViel = Infinity, scharfSumme = 0, scharfZahl = 0, scharfRuhig = 0, scharfPause = 3, scharfGeduld = SCHARF_GEDULD, scharfSeitHoch = 999;
function punkteSetzen(p) { punkte = p; scharfRuhig = 0; scharfPause = 1; renderer.setPixelRatio(p); groesse(); }
function schaerfeMessen(dt) {
  if (dt > 0.25) return;                             // das Fenster war verdeckt: zählt nicht
  if (scharfPause > 0) { scharfPause -= dt; return; }       // gleich nach dem Laden oder Umschalten ruckelt es immer kurz
  scharfSumme += dt; if (++scharfZahl < SCHARF_BILDER) return;
  const schnitt = scharfSumme / scharfZahl, dauer = scharfSumme; scharfSumme = scharfZahl = 0; scharfSeitHoch += dauer;
  if (schnitt > 1 / 48) { scharfRuhig = 0;
    if (punkte > PUNKTE_MIN) { if (scharfSeitHoch < 20 && punkte >= punkteZuViel) scharfGeduld = Math.min(600, scharfGeduld * 2);       // der neue Versuch ging schief: beim nächsten Mal länger warten
      punkteZuViel = punkte; punkteSetzen(Math.max(PUNKTE_MIN, punkte - 0.25)); } }
  else if (schnitt < 1 / 55) { scharfRuhig += dauer;
    if (punkte < PUNKTE_VOLL && scharfRuhig > (punkte + 0.25 < punkteZuViel ? SCHARF_RUHE : scharfGeduld)) { punkteSetzen(Math.min(PUNKTE_VOLL, punkte + 0.25)); scharfSeitHoch = 0; } }
  else scharfRuhig = 0;
}
function tempoMessen(dt) {
  if (sparsam || WUNSCH.has('schoen') || !welt.stadt || window.__polizei.angehalten) return;
  schaerfeMessen(dt);
  gemessen++; if (dt > 0.042) langsam++;            // langsamer als etwa 24 Bilder pro Sekunde
  if (gemessen < 150) return;
  if (langsam > 100) { sparsam = true; renderer.setPixelRatio(Math.min(1, punkte)); groesse(); sonne.castShadow = false; UI.toast('Spar-Modus: ohne Schatten, damit es flüssig läuft'); }
  gemessen = langsam = 0;
}
// Himmel, Umland und Verkehr gibt es nur draußen in der Stadt. Sie werden beim Start einmal gebaut.
let himmel = null, umland = null, verkehr = null, verkehrBild = null, markt = null;
let wetter = null;               // Regen, Wind, Nebel, Gewitter (wetter.js) – legt sich über das Licht von Tag, Abend und Nacht

const kim = figur({ hemd: '#2b4c9b', hose: '#1b2a4a', haut: '#f0c8a0', haar: '#7a4a22', muetze: '#f4f4f4' });
// Kamera im Auto: so viele Meter hinter dem Wagen und so hoch. Kleiner = der Wagen ist größer im Bild.
const KAMERA_AUTO = [8.2, 4.1];
// Im Wagen gibt es zwei Blicke: 'cockpit' (du sitzt am Lenkrad, seit 27.11.2026 der Standard) und 'hinten' (die Kamera fährt hinterher).
// Umschalten mit dem Knopf 🎥 oder Taste C; gemerkt wird es im Gerät.
const SICHT_MERKER = 'blaulicht.sicht.v1';
let sicht = 'cockpit';
try { if (localStorage.getItem(SICHT_MERKER) === 'hinten') sicht = 'hinten'; } catch (e) { /* dann eben Cockpit */ }
const cockpit = baueCockpit();
const imCockpit = () => Z.imAuto && sicht === 'cockpit' && !window.__polizei.frei;
function sichtWeiter() {
  sicht = sicht === 'cockpit' ? 'hinten' : 'cockpit'; cockpit.neu(); kamNormal(); sichtZeigen();
  try { localStorage.setItem(SICHT_MERKER, sicht); } catch (e) { /* dann eben nicht merken */ }
  if (Z.imAuto) kameraSetzen(1);
}
function sichtZeigen() { const k = document.getElementById('sichtKnopf'); if (k) k.textContent = sicht === 'cockpit' ? '🎥 Cockpit' : '🎥 von hinten'; }
// So stark spiegelt der Lack des Streifenwagens bei welchem Licht.
const SPIEGELN = { tag: 0.9, abend: 0.5, nacht: 0.22, dunkel: 0.12 };
const wagen = autoModell('#f4f4f4', true);
// Dein eigenes Auto: ein dunkelblauer Kleinwagen im Stil des Spiels (kims_auto.glb, die Farbe ist schon im Bild). Damit fährst du morgens zur Wache und abends nach Hause.
const privat = autoModell('#ffffff', false, 'kims_auto');
wagen.userData.mitTuer = privat.userData.mitTuer = true;       // bei diesen beiden geht die Fahrertür auf (tuerSchneiden in welt.js)
{ const sw = new THREE.SpotLight('#fff4d0', 0, 60, 0.6, 0.5, 1.2); sw.position.set(0, 1, 2.2); sw.target.position.set(0, 0, 14); privat.add(sw, sw.target); privat.userData.sw = sw; }
// Das Magnetblaulicht aus Ottos altem Zivilwagen: An Tag 6 klebt es auf dem Dach von Kims Auto (Merker k6magnet).
const magnet = new THREE.Group(); magnet.position.set(0.32, 1.5, -0.1); magnet.visible = false; privat.add(magnet);
{ const kuppel = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 8, 0, 6.3, 0, 1.6), new THREE.MeshStandardMaterial({ color: '#2a5cff', emissive: '#2a66ff', emissiveIntensity: 0.15, roughness: 0.3 })); kuppel.scale.y = 1.25;
  const fuss = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.05, 14), new THREE.MeshStandardMaterial({ color: '#16181c', roughness: 0.7 })); magnet.add(kuppel, fuss); }
const magnetDa = () => !!(Z.privat && Z.flags.k6magnet && !Z.flags.k7);
// Welches der beiden Autos fährst du gerade – und welches steht geparkt?
const meinWagen = () => Z.privat ? privat : wagen, parkWagen = () => Z.privat ? wagen : privat;
// Die Autos tauschen: Wer Zivil trägt, fährt sein eigenes Auto, wer Uniform trägt, den Streifenwagen. Das andere bleibt stehen, wo es ist.
function wagenTauschen(eigenes) {
  if (!!Z.privat === !!eigenes) return;
  const a = Z.auto; Z.auto = { x: Z.park.x, z: Z.park.z, h: Z.park.h, v: 0 }; Z.park = { x: a.x, z: a.z, h: a.h }; Z.privat = !!eigenes;
  FAHR.halt(Z.auto); blaulichtSetzen(AUS);
  for (const w of [wagen, privat]) { w.userData.drin = false; w.traverse(o => { if (o.isMesh) o.layers.set(0); }); }
  lichtSetzen(Z.licht);
}
// Uniform oder Zivil? Kim hat für beides eine eigene Figur (assets/modelle/polizist.glb und kim_zivil.glb).
// Morgens und abends trägt Kim einen Schlafanzug ('schlaf'), nach dem Duschen einen Bademantel ('bad'): dieselbe Figur wie in Zivil, nur anders bemalt (polizist.js → umbemalen).
let kimLaden = Promise.resolve();      // erfüllt, sobald die neue Kleidung zu sehen ist
let kimIst = null, kimVersuch = 0, kimBestellt = 0, kimWeg = false;     // kimWeg: Kim steht gerade unsichtbar hinter der beschlagenen Duschscheibe     // welche Kleidung man an Kim wirklich sieht – wann es zuletzt versucht und wann sie bestellt wurde
// Kim wird erst gezeigt, wenn die richtige Kleidung da ist (sonst sähe man kurz die Uniform im Schlafzimmer). Kommt sie gar nicht, nach 15 Sekunden trotzdem.
const kimBereit = () => kimIst === kim.userData.kleid || performance.now() - kimBestellt > 15000;
const JACKE_TAGE = [1, 2, 7, 8];       // Tage im Kalender (0 = Montag, 5.10.), an denen Kim in Zivil die Jacke trägt: Dienstag und Mittwoch der ersten Woche, Montag und Dienstag der zweiten
function kimAnziehen(soll) {
  kimVersuch = performance.now();
  const nr = ++kimAnziehen.nr;
  // Zivil, Schlafanzug und Bademantel: seit 05.12.2026 neue Figuren mit Kims Körperbau aus der Uniform (kim_zivil2, kim_schlaf, Gerüst der Polizei).
  // Mit ?alterkim in der Adresse kommt zum Vergleich die alte schmale Figur (kim_zivil, MakeHuman).
  const neu = !WUNSCH.has('alterkim');
  // 'sport' (Tag 4, joggen): seit 11.12.2026 eine eigene Figur im dunkelblauen Trainingsanzug mit Laufschuhen (kim_sport) – vorher war es der umgemalte Schlafanzug, barfuß.
  // Zivil: Kim trägt nicht jeden Tag dasselbe. An den Tagen in JACKE_TAGE ist es die olivgrüne Jacke mit Jeans (kim_jacke), sonst der rote Pulli (kim_zivil2).
  const zivil = JACKE_TAGE.includes(KAL.heute(Z.flags, Z.uhr).nr) ? 'kim_jacke' : 'kim_zivil2';
  kimLaden = (soll === 'dienst' ? ladePolizist(kim)
    : neu ? ladePolizist(kim, soll === 'zivil' ? zivil : soll === 'sport' ? 'kim_sport' : 'kim_schlaf', 'polizei', null, null, soll === 'bad' ? 'frottee' : null)
    : ladePolizist(kim, 'kim_zivil', 'mann', null, null, { schlaf: 'schlafanzug', bad: 'bademantel' }[soll] || null))
    .then(ok => { if (ok && nr === kimAnziehen.nr) kimIst = soll; return ok; });
}
kimAnziehen.nr = 0;
// extra: false = normale Kleidung, 'schlaf' (oder true) = Schlafanzug, 'bad' = Bademantel – beides nur in Zivil
// extra = 'sport': Trainingsanzug (Tag 4)
function kleidungSetzen(zivil, extra = false) {
  Z.zivil = !!zivil; Z.schlaf = !!(zivil && extra && extra !== 'bad' && extra !== 'sport'); Z.bad = !!(zivil && extra === 'bad'); Z.sport = !!(zivil && extra === 'sport');
  const soll = Z.schlaf ? 'schlaf' : Z.bad ? 'bad' : Z.sport ? 'sport' : Z.zivil ? 'zivil' : 'dienst';
  if (kim.userData.kleid !== soll) { kim.userData.kleid = soll; kimBestellt = performance.now(); kimAnziehen(soll); }
  wagenTauschen(Z.zivil);
}
// Sieht man an Kim noch nicht die Kleidung, die er tragen soll (die Datei kam nicht an), wird es alle paar Sekunden noch einmal versucht.
function kimPruefen() {
  const soll = kim.userData.kleid;
  if (soll && kimIst !== soll && performance.now() - kimVersuch > 6000) kimAnziehen(soll);
}
// Damit der Lack des Streifenwagens glänzt, braucht er etwas zum Spiegeln: ein unsichtbares helles Zimmer rund um das Auto.
{ const pm = new THREE.PMREMGenerator(renderer); spiegelBild(pm.fromScene(new RoomEnvironment(), 0.04).texture); pm.dispose(); }
// Das Ziel im Spiel: nur noch ein gelber Kreis am Boden (05.12.2026, Kristian: „den gelben Lichtkegel weglassen, evtl. nur am Boden einen gelben Kreis“).
// Früher stand dort eine 120 m hohe leuchtende Säule, die man durch die halbe Stadt sah.
const zielSaeule = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.4, 40),
  new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
zielSaeule.rotation.x = -Math.PI / 2; zielSaeule.renderOrder = 3;
const ZIEL_KREIS_WEIT = 45;      // so nah muss man sein, damit man den Kreis sieht (Meter)
// Navi (Knopf 🧭, Taste G): Ist es aus, zeigt nur die Stadtkarte das Ziel – finden muss man es selbst. Mit Navi gibt es den Pfeil mit Metern und den gelben Punkt am Radar-Rand.
let navi = false; try { navi = localStorage.getItem('blaulicht.navi.v1') === '1'; } catch (e) {}
kim.traverse(o => { if (o.isMesh) o.castShadow = true; }); kim.userData.kleid = 'dienst'; kimBestellt = performance.now(); kimAnziehen('dienst'); for (const w of [wagen, privat]) w.traverse(o => { if (o.isMesh) o.castShadow = true; });
// Für die Verfolgungsfahrt: der Fluchtwagen (man sieht ihn nur, wenn die Geschichte ihn braucht)
// Die Fluchtwagen: für jede Verfolgungsfahrt der Geschichte einer (STORY.JAGDEN). fluchtwagen ist der, um den es gerade geht.
const fluchtwagenAlle = STORY.JAGDEN.map(J => { const w = autoModell(J.farbe, false, J.sorte); w.visible = false; w.userData.mitTuer = !!J.tuer; w.traverse(o => { if (o.isMesh) o.castShadow = true; }); return w; });
let fluchtwagen = fluchtwagenAlle[0];
// Welche Verfolgungsfahrt ist gerade dran (oder eben zu Ende)? Und fährt der Fluchtwagen noch?
const jagdDran = () => STORY.JAGDEN.find(J => Z.flags[J.wenn] && !Z.flags[J.bis]);
const jagdOffen = () => { const J = jagdDran(); return !!J && !Z.flags[J.fertig]; };
let jagd = null;
const punkteListe = []; let punkteZeit = 0;       // die letzten Punkte-Hinweise (für S.punkte)
let rummsFahrt = 0;       // so oft hat ein Rempler auf dieser Fahrt schon einen Stern gekostet
const RUMMS_MAX = 1;      // höchstens so viele Sterne Abzug je Fahrt (Review vom 29.12.2026: Wer mit den Tasten lenkt, eckt oft an)
szene.add(kim, wagen, privat, zielSaeule, ...fluchtwagenAlle);

function groesse() {
  renderer.setSize(innerWidth, innerHeight, false);
  kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
}
addEventListener('resize', groesse); groesse();

// So groß ist das Feld, in dem die Sonne Schatten wirft (halbe Breite in Metern). Kleiner = schärfere Schatten.
// Im Museum ist beim Alarm der Strom aus: Drinnen wird es (weich) fast stockdunkel, nur die Taschenlampe leuchtet.
// Früher war das ein eigenes Licht ('dunkel') für einen eigenen Ort. Jetzt ist das Museum ein Stück der Stadt: Deshalb dämpfen wir hier
// nach dem Wetter das Licht von oben und die Sonne (den Mond) und machen die Lampe heller, solange du im Haus bist.
let dunkelMuseum = 0;
function museumDunkel(dt) {
  const soll = Z.ort === 'stadt' && Z.flags.alarm && !Z.flags.museumFertig && imMuseum(0.3) ? 1 : 0;
  dunkelMuseum += (soll - dunkelMuseum) * Math.min(1, dt * 1.8);
  if (dunkelMuseum < 0.005) { if (soll === 0) dunkelMuseum = 0; return; }
  oben.intensity *= 1 - 0.6 * dunkelMuseum; sonne.intensity *= 1 - 0.9 * dunkelMuseum;
}
// Die Taschenlampe (seit 05.12.2026, Kristian: „wir rennen nach dem Dienst oder in der Wache nicht ständig mit Taschenlampe rum,
// in der Wache ist ja wohl Licht an“). Kim hat sie nur im Dienst in der Hand, nur draußen im Dunkeln und im dunklen Museum.
// Auf der Wache brennt nachts Licht: Dafür wird dieselbe Lampe zur Deckenlampe – sie hängt dann hoch über Kim und scheint breit und warm
// nach unten (kein zweites Licht, das kostet nichts). Nach Feierabend und in Zivil bleibt die Taschenlampe aus.
const DECKE_WACHE = { hoch: 9, winkel: 1.15, weit: 34, hell: 95, hof: 0.6 };       // Deckenlicht: Höhe, Öffnung, Reichweite, Helligkeit · auf dem Hof so viel davon
let deckeK = 0;
function lampeSchritt(dt) {
  const nachts = LICHT[Z.licht].lampe > 0, stadt = !!(welt && welt.stadt);
  const laden = stadt && nachts && !Z.imAuto && imLadenHaus(spieler.x, spieler.z, 0.5), imMarkt = !!(laden && laden.licht);       // im Supermarkt brennt nachts auch Licht
  const aufWache = imMarkt || (stadt && nachts && inWache(spieler.x, spieler.z)), imHaus = imMarkt || (aufWache && !Z.imAuto && imWachHaus(spieler.x, spieler.z));
  deckeK += ((aufWache ? 1 : 0) - deckeK) * Math.min(1, dt * 3);
  const D = DECKE_WACHE, k = deckeK < 0.01 ? 0 : deckeK;
  // Wo brennt schon Licht? Auf der Wache und zu Hause. Und nach Feierabend bleibt die Taschenlampe im Spind.
  const dienst = !Z.zivil && (!Z.flags.feierabend || (Z.flags.k3 && !Z.flags.k3schicht)) && !Z.imAuto;       // an Tag 3 ist nachts noch Dienst
  const hand = dienst && !(stadt && imWohnhaus(spieler.x, spieler.z, 0.7)) ? Math.max(LICHT[Z.licht].lampe, LICHT.dunkel.lampe * dunkelMuseum) : 0;
  lampe.intensity = hand * (1 - k) + D.hell * (imHaus ? 1 : D.hof) * k;
  lampe.angle = 0.55 + (D.winkel - 0.55) * k; lampe.distance = 16 + (D.weit - 16) * k; lampe.penumbra = 0.45 + 0.4 * k;
  lampe.color.set(k > 0.5 ? '#ffe9c4' : '#fff6d8');
  lampe.position.set(spieler.x, 2.4 + kimY + (D.hoch - 2.4) * k, spieler.z);
  const vor = 3.2 * (1 - k);
  lampe.target.position.set(spieler.x + Math.sin(spieler.h) * vor, kimY, spieler.z + Math.cos(spieler.h) * vor + 0.01);
  if (k) oben.intensity += 0.5 * k;       // und es ist insgesamt etwas heller
}
function schattenFeld(r) {
  const k = sonne.shadow.camera; if (k.right === r) return;
  Object.assign(k, { left: -r, right: r, top: r, bottom: -r }); k.updateProjectionMatrix(); sonne.shadow.normalBias = r < 60 ? 0.06 : 0.35; sonne.shadow.bias = r < 60 ? -0.0004 : -0.0006;
}
function lichtSetzen(name) {
  Z.licht = name;
  const l = LICHT[name], draussen = !!(welt && welt.stadt);
  oben.intensity = l.oben; sonne.intensity = l.sonne; sonne.color.set(l.farbe || '#fff4e0');
  lampe.intensity = l.lampe; scheinwerfer();
  if (wagen.userData.lack) wagen.userData.lack.envMapIntensity = SPIEGELN[name] ?? 0.5;
  const innen = !draussen && ORTE[Z.ort].schatten;       // auch die Wache hat Schatten: Sie ist klein, das kostet fast nichts
  sonne.castShadow = (draussen || !!innen) && name !== 'dunkel' && !sparsam;
  schattenFeld(innen ? innen : SCHATTEN);
  if (draussen && himmel) {
    // In der Stadt: echter Himmel mit Wolken, Dunst in der Ferne, Fenster und Laternen an oder aus
    const lampen = wetter ? wetter.lampen(name) : name;         // bei Gewitter gehen auch am Tag die Lichter an
    himmel.setze(name); umland.licht(lampen); verkehrBild.licht(lampen); welt.stadt.licht(lampen); markt.licht(lampen);
    szene.background = new THREE.Color(himmel.dunst);
    szene.fog = new THREE.Fog(himmel.dunst, name === 'tag' ? 260 : 160, name === 'tag' ? SICHT : SICHT * 0.75);
    oben.color.set(name === 'nacht' ? '#8fa4d8' : name === 'abend' ? '#ffd9c0' : '#ffffff'); oben.groundColor.set(name === 'nacht' ? '#1a2238' : '#8a8a7a');
  } else {
    szene.background = new THREE.Color(l.himmel);
    szene.fog = new THREE.Fog(l.himmel, name === 'dunkel' ? 30 : 120, name === 'dunkel' ? 60 : 420);
    oben.color.set('#ffffff'); oben.groundColor.set('#8a8a7a');
    const [mx, mz] = ORTE[Z.ort].mitte || [0, 0]; sonne.position.set(mx + 38, 80, mz + 46); sonne.target.position.set(mx, 0, mz);
  }
  if (wetter) wetter.basis(name, draussen);       // das Wetter merkt sich diese Einstellung und legt sich darüber
}

// Die Scheinwerfer leuchten nur, solange du fährst. Ein geparktes Auto steht dunkel da (auch dein eigenes vor dem Haus).
function scheinwerfer() {
  const l = LICHT[Z.licht].auto;
  wagen.userData.sw.intensity = Z.imAuto && !Z.privat ? l : 0; privat.userData.sw.intensity = Z.imAuto && Z.privat ? l : 0;
}

// ------------------------------------------------------------------ Orte wechseln
let stadtWelt = null;
function ortLaden(name, x, z) {
  liegenAus(); geheZu = null;       // wer den Ort wechselt, liegt nicht mehr im Bett
  [name, x, z] = stelle([name, x, z]);       // 'wache' ist kein eigener Ort mehr: Das ist die Stadt, nur in Wache-Maßen
  // Die Stadt ist groß. Steht sie schon, wird sie nicht noch einmal gebaut – dann wird nur die Figur umgesetzt.
  if (!(welt && welt.stadt && name === 'stadt')) {
    if (welt) szene.remove(welt.gruppe);
    // Die Stadt bleibt gemerkt, auch wenn du in ein Haus gehst (Museum, Wohnung): So muss sie beim Hinausgehen nicht noch einmal gebaut werden.
    welt = name === 'stadt' && stadtWelt ? stadtWelt : baueOrt(ORTE[name]);
    if (welt.stadt) stadtWelt = welt;
    szene.add(welt.gruppe);
    for (const g of [himmel, umland, verkehrBild, markt]) if (g) { if (welt.stadt) szene.add(g.gruppe); else szene.remove(g.gruppe); }
    rasterBauen();
  }
  Z.ort = name;
  lichtSetzen(Z.licht);
  KARTE.radarZeigen(!!welt.stadt);
  spieler.x = x; spieler.z = z; spieler.tap = null;
  wagen.visible = privat.visible = name === 'stadt';
  for (const o of welt.objekte) o.da = undefined;       // alle tauchen neu auf: Wer dir folgt, steht dann neben dir
  wachFern = null; kam.innen = wacheNah() || museumNah() || ladenNah() || wohnhausNah() ? 1 : 0; kimY = hoehe(x, z);
  sichtbarkeit();
  kameraSetzen(1);
}
// Bist du gerade (zu Fuß) auf dem Grundstück der Polizeiwache? Dann schaut die Kamera steiler, und es läuft die Musik der Wache.
const wacheNah = () => !!(welt && welt.stadt) && !Z.imAuto && inWache(spieler.x, spieler.z);
// Dasselbe für das Stadtmuseum (js/museum.js): auf dem Grundstück schaut die Kamera auch steiler.
const museumNah = () => !!(welt && welt.stadt) && !Z.imAuto && inMuseum(spieler.x, spieler.z);
const imMuseum = (rand = 0) => !!(welt && welt.stadt) && !Z.imAuto && imMuseumHaus(spieler.x, spieler.z, rand);
// Und für Antiquariat und Gildehaus (js/laeden.js): Kamera steiler erst, wenn du wirklich drin bist (draußen stehen Petri und Tamm).
const ladenNah = () => !!(welt && welt.stadt) && !Z.imAuto && !!imLadenHaus(spieler.x, spieler.z, 0.5);
// Kims Wohnhaus (js/wohnung.js): Kamera steiler, sobald du im Haus bist (Hausflur, Treppe, Wohnung).
const wohnhausNah = () => !!(welt && welt.stadt) && !Z.imAuto && imWohnhaus(spieler.x, spieler.z, 0.5);
// So hoch steht Kim gerade (auf der Treppe und in der Wohnung). Weich nachgeführt, damit die Kamera nicht springt.
let kimY = 0;
const WACHE_WEIT = 160;          // weiter weg als so (Meter) ruhen die Leute in der Wache: Man sieht sie nicht, und sie kosten keine Rechenzeit
let wachFern = null;

// Welche Dinge und Leute gibt es gerade? Das hängt von den Merkern der Geschichte ab.
function sichtbarkeit() {
  if (!welt) return;
  if (wachFern === null) wachFern = !!welt.stadt && !inWache(spieler.x, spieler.z, WACHE_WEIT);
  for (const o of welt.objekte) {
    const d = o.def, war = o.da;
    o.da = !!((!d.wenn || Z.flags[d.wenn]) && (!d.bis || !Z.flags[d.bis]));
    if (o.da && !war) {       // taucht gerade auf
      if (d.folgt) { o.x = spieler.x + 1.2; o.z = spieler.z + 1.2; }       // läuft dir nach: steht neben dir
      else if (d.amWagen) {       // wartet am Streifenwagen (auf der Beifahrerseite)
        const a = Z.auto; o.x = a.x - Math.cos(a.h) * 1.9; o.z = a.z + Math.sin(a.h) * 1.9;
        o.mesh.position.set(o.x, 0, o.z); o.mesh.rotation.y = Math.atan2(-Math.cos(a.h), Math.sin(a.h)); o.mesh.userData.grund = undefined;
      }
    }
    o.ruht = !!(d.wache && o.typ === 'leut' && !d.folgt && wachFern);
    o.mesh.visible = o.da && !(d.folgt && Z.imAuto) && !o.ruht;
  }
  loseNeu();
}
// Welche Dinge stehen gerade im Weg? Das ändert sich, wenn etwas auftaucht, verschwindet oder das Schiebetor aufgeht.
function loseNeu() {
  for (const o of welt.objekte) if (o.def.art === 'tor' && o.fest) o.fest.durchgang = true;      // das Schiebetor geht von selbst auf: Die Wegsuche darf hindurch
  welt.lose = welt.objekte.filter(o => o.da && o.fest && !o.offen).map(o => o.fest);      // Dinge, die kommen und gehen (der falsch geparkte Kombi …)
  if (!welt.raster) welt.lose = welt.fest.concat(welt.lose);
  gitter = null;      // die Kästchen für die Wegsuche werden beim nächsten Tippen neu gerechnet
}

// ------------------------------------------------------------------ Werkzeug für die Geschichte (siehe story.js)
let sprecher = '', aktiv = null, redeBis = 0;       // wer gerade spricht und mit wem oder was man gerade zu tun hat (für die kleinen Bewegungen der Figuren)
const S = {
  sag: (wer, text) => { sprecher = wer; redeBis = zeit + String(text).length * 0.06; gespraechAn(wer); KLANG.sprich(wer, text); funkHand(wer, text); return UI.dialog(wer, text).then(() => { sprecher = ''; KLANG.schweig(); gespraechAus(); }); },
  // Etwas aufgehen (oder zugehen) lassen: eine Tür, den Spind, den Stahlschrank. Wartet, bis es offen ist.
  // Kim macht eine Bewegung vor ('ziehen', 'wegstecken' …). Im Auto passiert nichts.
  zeig(name, halten = false) { if (Z.imAuto || !kim.userData.mixer) return;
    // Waffe ziehen und im Anschlag bleiben, bis 'wegstecken' kommt
    if (name === 'ziehen' && halten) polizistSpiele(kim, 'ziehen', { dann: 'zielen' });
    else polizistSpiele(kim, name, { halten, dann: name === 'wegstecken' ? null : undefined }); },
  // Ein Möbel mit Türflügeln (der Kleiderschrank zu Hause) auf- oder zumachen. Wartet, bis die Türen stehen.
  schrank(name, auf = true) {
    const m = welt.einzeln && welt.einzeln[name], fl = m && m.userData.fluegel; if (!fl) return Promise.resolve();
    KLANG.spiel('tuer', 0.3);
    return new Promise(fertig => { let k = 0; const von = fl.map(e => e.teil.rotation.y), nach = fl.map(e => auf ? e.auf : 0);
      effekte.push({ schritt(dt) { k = Math.min(1, k + dt / 0.5); const w = k * k * (3 - 2 * k); fl.forEach((e, i) => { e.teil.rotation.y = von[i] + (nach[i] - von[i]) * w; }); if (k >= 1) { fertig(); return false; } } }); });
  },
  oeffne(id, auf = true) {
    const k = welt.klappen[id]; if (!k) return Promise.resolve();
    k.soll = auf ? 1 : 0; KLANG.spiel('tuer', 0.6);
    return new Promise(fertig => { k.wartet = fertig; });
  },
  // Nach der Auswahl spricht Kim die gewählte Antwort; erst danach geht es weiter.
  wahl: async (wer, frage, antworten) => {
    gespraechAn(wer); KLANG.sprich(wer, frage);
    const i = await UI.wahl(wer, frage, antworten);
    sprecher = 'Kim'; redeBis = zeit + String(antworten[i]).length * 0.06; await KLANG.sprich('Kim', antworten[i]); sprecher = ''; gespraechAus();
    return i;
  },
  schloss: titel => UI.schloss(titel),
  dart: gegner => UI.dart(gegner, () => KLANG.spiel('rumms', 0.25)),       // Dart gegen jemanden: { ich, ben, bull }
  flag: (n, sofort) => { Z.flags[n] = true; if (sofort) sichtbarkeit(); },       // sofort = gleich zeigen oder verstecken, was an diesem Merker hängt (sonst erst am Ende der Stelle)
  // Kim steht wieder neben dem Streifenwagen (nach einer Verfolgung zu Fuß, während ein Bild über dem Spiel liegt).
  zumWagen() { const a = Z.auto; if (Z.imAuto) return; spieler.x = a.x + Math.cos(a.h) * 2; spieler.z = a.z - Math.sin(a.h) * 2; spieler.h = a.h; kameraSetzen(1); },
  hat: n => !!Z.flags[n],
  vergiss: n => { delete Z.flags[n]; },            // einen Merker wieder löschen (z. B. die vom Abend davor, damit der neue Feierabend von vorn beginnt)
  // Der Streifenwagen steht über Nacht auf Platz 8 im Hof der Wache (nur wenn Kim gerade nicht darin sitzt).
  parkeStreife() { if (Z.imAuto) return; const a = Z.privat ? Z.park : Z.auto; a.x = WACHE_PLATZ8[0]; a.z = WACHE_PLATZ8[1]; a.h = 0; if (!Z.privat) FAHR.halt(Z.auto); },
  // 'wache' = auf dem Grundstück der Polizeiwache, 'museum' = im Stadtmuseum (beide gehören zur Stadt)
  wo: () => Z.ort === 'stadt' && inWache(spieler.x, spieler.z) ? 'wache' : Z.ort === 'stadt' && imMuseumHaus(spieler.x, spieler.z, 0.3) ? 'museum'
    : Z.ort === 'stadt' && !Z.imAuto && imWohnhaus(spieler.x, spieler.z) && hoehe(spieler.x, spieler.z) > STOCK - 1 ? 'wohnung' : Z.ort,
  zivil: () => !!Z.zivil && !Z.schlaf && !Z.bad,       // trägt Kim gerade Jeans und Pulli? (Einkaufen geht nur so)
  hinweis: text => UI.toast(text),                 // ein kurzer Hinweis am Bildrand (ohne Stimme)
  punkte(n, wofuer) { Z.punkte = Math.max(0, Z.punkte + n); const jetzt = performance.now(); if (jetzt - punkteZeit > 2600) punkteListe.length = 0; punkteZeit = jetzt; punkteListe.push(`${n > 0 ? '+' : ''}${n} ⭐ ${wofuer}`);
    UI.toast(punkteListe.slice(-3).join('  ·  ')); if (n > 0) KLANG.spiel('pling'); anzeigen(); },       // mehrere Punkte kurz nacheinander: alle Hinweise zusammen zeigen (früher sah man nur den letzten)
  notiz(t) { if (!Z.notizen.includes(t)) Z.notizen.push(t); },
  gib(s) { if (!Z.sachen.includes(s)) Z.sachen.push(s); },
  nimm(s) { Z.sachen = Z.sachen.filter(x => x !== s); },       // etwas wieder abgeben (abends in den Spind, die Waffe zu Harms)
  // Umziehen: 'zivil', 'dienst', 'schlaf' (Schlafanzug) oder 'bad' (Bademantel). Mit der Kleidung wechselt auch das Auto: in Zivil dein eigenes, in Uniform der Streifenwagen.
  // Das geht sofort und ohne Bewegung – mit Bewegung und Abblenden: await S.umziehen(art)
  kleidung(art) {
    // Wer morgens zu Fuß zur Wache gegangen ist, hätte abends kein Auto da. Dann steht es trotzdem auf dem Parkplatz hinter der Wache.
    if (art === 'zivil' && !Z.privat && Math.hypot(Z.park.x - PRIVAT_WACHE[0], Z.park.z - PRIVAT_WACHE[1]) > 150) Z.park = { x: PRIVAT_WACHE[0], z: PRIVAT_WACHE[1], h: PRIVAT_WACHE[2] };
    kleidungSetzen(art !== 'dienst', art === 'schlaf' || art === 'bad' || art === 'sport' ? art : false); sichtbarkeit();
  },
  ziel(text, wo) { Z.ziel = { text, wo }; anzeigen(); },
  ort(name, x, z) { ortLaden(name, x, z); KLANG.spiel('tuer'); anzeigen(); },
  klang: name => KLANG.spiel(name),
  // Ein- oder aussteigen. Der Wagen bleibt, wo er steht. Nur wenn er weit weg ist (das sollte nicht vorkommen), steht er danach bei dir.
  auto(an) {
    if (an && !Z.imAuto && abstand(spieler.x, spieler.z, Z.auto.x, Z.auto.z) < 6 && meinWagen().userData.tuer) {
      // Kim steht beim Wagen: mit Tür und Bewegung einsteigen (die Geschichte erzählt dabei schon weiter)
      return (async () => { if (await zurTuer()) einsteigenJetzt(); kameraSetzen(1); tuerZu(); })();
    }
    if (an) { if (abstand(spieler.x, spieler.z, Z.auto.x, Z.auto.z) > 9) Z.auto = { x: spieler.x, z: spieler.z, h: -Math.PI / 2, v: 0 }; einsteigenJetzt(); }
    else if (Z.imAuto) aussteigen(); else sichtbarkeit();
    kameraSetzen(1);
  },
  imWagen: () => Z.imAuto,
  licht: lichtSetzen,
  wetter: (name, sofort) => wetter.setze(name, sofort),              // ein Wetter festlegen (Namen in wetterplan.js), ohne Namen wieder nach Plan
  blitz: weit => wetter.blitz(weit),               // ein Blitz in der Nähe
  // Die Uhr stellen. Seit dem 06.12.2026 läuft sie zwischen den Stellen der Geschichte von selbst weiter (uhrSchritt).
  // Ist sie dabei schon ein Stück über die neue Zeit hinausgelaufen, springt sie nicht zurück.
  uhr(t) { const vor = (minuten(Z.uhr) - minuten(t) + 1440) % 1440; Z.uhrFest = t; Z.uhrRest = 0; if (!(vor > 0 && vor <= UHR_VORAUS)) Z.uhr = t; anzeigen(); },
  blaulicht: () => Z.blaulicht,                    // 0 = aus, 1 = nur Blaulicht, 2 = Blaulicht mit Sirene
  blaulichtAn: stufe => blaulichtSetzen(stufe),
  // Streife fahren: Nach etwa so vielen Sekunden Fahrt meldet sich die Leitstelle, dann kommt die Stelle akt der Geschichte.
  streife(akt, sek = 30) { Z.streife = { akt, rest: sek, ruf: false }; Z.ziel = { text: 'Fahre Streife durch die Stadt, bis sich die Leitstelle meldet', wo: null }; anzeigen(); },
  // Ein Einsatzwagen kommt angefahren: art = 'rtw' (Rettungswagen mit Ärztin und Sanitäter) oder 'streife' (die Kollegen von Möwe 12).
  // ziel = [x, z] wo er hält. wie = { aus: aus welcher Richtung er kommt, zu: [[x, z], [x, z]] wohin die zwei Leute dann gehen, bis: Merker, ab dem er wieder weg ist }
  // Zurück kommt ein Versprechen, das erfüllt ist, sobald der Wagen steht (man muss nicht darauf warten).
  kommt: (art, ziel, wie) => gastRufen(art, ziel, wie),
  // Verfolgung zu Fuß: Die Person id rennt den Weg [[x, z], …] entlang, du läufst hinterher. Zurück kommt true (gefangen) oder false (entwischt).
  // Zurück kommt 'stoss' (zu Boden gestoßen), 'halt' (festgehalten), 'gestellt' (er hat aufgegeben) oder false (entwischt).
  // was = die Beschreibung der Verfolgung (siehe js/hatz.js): Runde, Tempo, Knopf, Kisten, wohin Otto und die Kollegen laufen.
  verfolge: (id, was) => laufStart(id, was),
  // Die Person rennt schon los, während noch erzählt wird (sie wartet nach ein paar Metern, bis du mit S.verfolge hinterherdarfst).
  renn: (id, was) => laufVor(id, was),
  // Ein Bild über das Spiel legen, solange erzählt wird, was man im Spiel nicht sehen kann (assets/szenen/<name>.jpg). Ohne Namen: Bild weg.
  bild: name => { szeneEigen = !!name; gBild = null; clearTimeout(gWeg); UI.bild(name || null); },
  // Ist Möwe 12 gerade in der Nähe (höchstens weit Meter weg)?
  streifeDa: (weit = 150) => gaeste.some(G => G.art === 'streife' && abstand(G.x, G.z, spieler.x, spieler.z) < weit),
  // Eine Person geht einen Weg entlang ([[x, z], …]) und bleibt am Ende stehen – zum Beispiel der Festgenommene in seine Zelle.
  // Bei Leuten aus der Wache ist der Weg in Wache-Maßen gemeint (wie in js/wache.js).
  // wie = { tempo: Meter pro Sekunde, los: true = am Ende wartet die Person, bis du da bist, und läuft dir dann wieder nach (Lotte auf der Fährte) }
  // wie.von = [x, z]: Dort geht die Person los (statt da, wo sie gerade steht)
  fuehre(id, weg, wie = {}) { const o = welt.objekte.find(q => q.def.id === id && q.da); if (!o) return Promise.resolve();
    if (wie.von) [o.x, o.z] = wie.von;
    if (o.def.wache) weg = weg.map(p => [p[0] + WACHE_X, p[1] + WACHE_Z]);
    if (o.x === undefined) { o.x = o.def.folgt ? spieler.x : o.def.x; o.z = o.def.folgt ? spieler.z : o.def.z; }       // wer dir nicht nachläuft (Rico im Archiv), startet an seinem Platz
    if (o.def.look && o.def.look.arbeit) polizistSitz(o.mesh, null);       // wer sitzt, steht erst auf
    return new Promise(fertig => { o.fuehrt = { weg, i: 0, fertig, tempo: wie.tempo || FUEHR_TEMPO, los: !!wie.los }; }); },
  jagd: () => JAGD.bilanz(jagd),                   // wie lief die Verfolgung? { rumms, sirene }
  speichern() { Z.sp = { x: spieler.x, z: spieler.z }; if (!neuGeladen) STAND.laufendSetzen(Z); },       // kein Platz im Speicher: dann eben nicht
  // max = so viele Punkte gab es in diesem Kapitel höchstens (ohne Angabe: Tag 1). Gezählt werden die Punkte seit dem Anfang des Kapitels.
  // letzter = true: Danach gibt es noch keinen neuen Tag (dann steht „Fortsetzung folgt“ da, und der Knopf führt zurück ins Spiel).
  ende: (titel, text, max, letzter = false) => {
    const p = Z.punkte - (Z.punkteVorher || 0), n = Z.notizen.slice(Z.notizenVorher || 0);
    Z.punkteVorher = Z.punkte; Z.notizenVorher = Z.notizen.length;
    for (const id of vomTag(Z.flags, p, max ?? STORY.MAX_PUNKTE)) ordenGeben(id);
    KLANG.spiel('tagesende');
    const grad = gradJetzt(); grad.neu = grad.nr > (Z.grad || 0); Z.grad = grad.nr;
    return UI.ende(titel, text, Math.max(0, p), max ?? STORY.MAX_PUNKTE, n, letzter ? 'Zurück ins Spiel' : 'Weiter: der nächste Tag', letzter ? 'Fortsetzung folgt.' : '', fuerTag(Z.flags, Z.orden || []), grad);
  },
  // Eine Fahrt gegen die Uhr (kleine Einsätze): Die Zeit läuft, solange man fährt. eilEnde sagt, wie viel übrig ist und wie oft es gerummst hat.
  eil(sek, text) { Z.eil = { rest: sek, von: sek, text, rumms: 0 }; },
  eilEnde() { const e = Z.eil || { rest: 0, rumms: 0 }; Z.eil = null; UI.hatz(null); return e; },
  // Eine Auszeichnung verleihen (js/orden.js). Jede gibt es nur einmal.
  orden(id) { if (ordenGeben(id)) UI.toast(`🏅 Auszeichnung: ${orden(id).name}`); },
  // Der Kalender geht auf (am Anfang eines Tages oder am Wandkalender in Kims Wohnung) und wartet, bis er wieder zu ist.
  kalender: () => kalenderZeigen(),
};

// ------------------------------------------------------------------ Kleine Handlungen: Was erzählt wird, tun die Figuren auch
// Kristian: „Wenn im Spiel etwas passiert und beschrieben wird, sollen die Personen nicht nur rumstehen.“
// Deshalb kann die Geschichte Kim (und andere) etwas tun lassen: await S.tu('greifen', { hoch: 1.1 }) streckt die Hand aus,
// S.tu('trinken'), S.tu('hocken'), S.tu('telefon', { wer: 'hanne' }) … – alle Arten stehen in HANDLUNGEN in js/polizist.js.
// Die Handlung hört von selbst auf, wenn die Stelle der Geschichte zu Ende ist (handlungenAus).
const warten = [];                       // was gerade eine Weile wartet (in Spielzeit, damit es auch beim Vorspulen stimmt)
function warte(sek) { return new Promise(fertig => warten.push({ rest: sek, fertig })); }
const tuLeute = new Set();               // andere Leute, die gerade etwas tun
let geheZu = null;                       // Kim geht ein paar Schritte an eine Stelle (zum Beispiel in die Dusche)
const GEH_SANFT = 1.3;                   // so schnell (m/s) geht Kim dabei
const effekte = [];                      // kleine Bilder, die eine Weile laufen (Dampf in der Dusche …): { schritt(dt) → false = fertig }
// Wer tut etwas? Ohne Namen: Kim (aber nicht im Auto). Sonst die Person mit dieser id, wenn sie ein fertiges Modell hat.
function figurVon(wer) {
  if (!wer) return Z.imAuto || !kim.userData.mixer ? null : kim;
  const o = welt.objekte.find(q => q.def.id === wer && q.da); return o && o.mesh.userData.mixer ? o.mesh : null;
}
// Kim dreht sich zu einer Stelle [x, z] oder zu einem Ding / einer Person (id)
function dreheZu(zu) {
  let x, z;
  if (Array.isArray(zu)) [x, z] = zu;
  else { const o = welt.objekte.find(q => q.def.id === zu && q.da); if (!o) return; x = o.x ?? o.def.x; z = o.z ?? o.def.z; }
  const d = abstand(spieler.x, spieler.z, x, z); if (d > 0.25 && d < 8) spieler.hZiel = Math.atan2(x - spieler.x, z - spieler.z);
}
// Am Anfang einer Stelle: Kim dreht sich zu dem, womit sie zu tun hat (wenn es nah genug ist).
function zuWem(def) {
  if (!def || Z.imAuto || spieler.liegt || def.x === undefined) return; const o = welt.objekte.find(q => q.def === def); if (!o) return;
  let x = o.x ?? def.x, z = o.z ?? def.z;
  // Ein Ding liegt oft vor seinem Möbel (der Kleiderschrank, die Kaffeemaschine): Dann schaut Kim auf das Möbel dahinter.
  if (o.typ === 'ding') { const m = ortMoebel().filter(q => abstand(q.x, q.z, x, z) < 1.2).sort((p, q) => abstand(p.x, p.z, x, z) - abstand(q.x, q.z, x, z))[0];
    if (m && abstand(spieler.x, spieler.z, m.x, m.z) > abstand(spieler.x, spieler.z, x, z) - 0.3) { x = m.x; z = m.z; } }
  dreheZu([x, z]);
}
// Am Ende einer Stelle hören alle Handlungen auf (nur das Liegen im Bett bleibt).
const versteckt = [];
function handlungenAus() {
  for (const v of versteckt.splice(0)) v.visible = true;
  if (polizistTutGerade(kim) && polizistTutGerade(kim) !== 'liegen') polizistTu(kim, null);
  for (const g of tuLeute) polizistTu(g, null); tuLeute.clear();
  if (!(sofa && sofa.gitarre)) KLANG.schleife('gitarre', 0);
  if (sofa) sofaHaende(); else if (tv.laeuft()) tv.an(null);       // der Fernseher läuft nur weiter, wenn Kim auf dem Sofa ist
}
function handlungSchritt(dt, frei) {
  for (let i = warten.length - 1; i >= 0; i--) if ((warten[i].rest -= dt) <= 0) warten.splice(i, 1)[0].fertig();
  for (let i = effekte.length - 1; i >= 0; i--) if (effekte[i].schritt(dt) === false) effekte.splice(i, 1);
  if (Z.imAuto) { if (geheZu) { const f = geheZu.fertig; geheZu = null; f(); } return; }
  if (geheZu) {
    const dx = geheZu.x - spieler.x, dz = geheZu.z - spieler.z, d = Math.hypot(dx, dz);
    if (d < 0.04) { spieler.x = geheZu.x; spieler.z = geheZu.z; spieler.tempo = 0; if (geheZu.h != null) spieler.hZiel = geheZu.h; const f = geheZu.fertig; geheZu = null; f(); }
    else { const v = geheZu.tempo || GEH_SANFT, s = Math.min(d, v * dt); spieler.x += dx / d * s; spieler.z += dz / d * s; spieler.h = Math.atan2(dx, dz); spieler.tempo = v; }
  } else if (spieler.hZiel != null && !frei) {
    let w = spieler.hZiel - spieler.h; while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI;
    spieler.h += Math.sign(w) * Math.min(Math.abs(w), dt * 6);
  }
  if (frei && !geheZu) spieler.hZiel = null;
}
// Kim geht ein paar Schritte (ohne Wegsuche, nur kurze Wege) und schaut am Ende in Richtung h
function geheHin(x, z, h, tempo) { if (Z.imAuto) return Promise.resolve(); return new Promise(fertig => { geheZu = { x, z, h, fertig, tempo }; }); }

// Schwarz abblenden (beim Umziehen: Das muss niemand sehen)
const blende = document.createElement('div');
blende.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s;z-index:3';
document.body.appendChild(blende);
const abblenden = an => { blende.style.opacity = an ? 1 : 0; return warte(0.4); };

// Die Möbel des Orts, an dem Kim gerade ist (die Wohnung hängt als eigener Teil an der Stadt)
function ortMoebel() {
  const o = ORTE[Z.ort] || {};
  return o.wohnung && imWohnhaus(spieler.x, spieler.z) ? o.wohnung.moebel || [] : o.moebel || [];
}
// Das Bett: Wo liegt man, wo sitzt man auf der Kante, wo steht der Wecker? (aus den Möbeln des Ortes gerechnet)
function bettLage() {
  const mb = ortMoebel(), b = mb.find(m => m.form === 'bett'); if (!b) return null;
  const y0 = hoehe(b.x, b.z);                                  // die Wohnung liegt im zweiten Stock: so hoch ist dort der Boden
  const d = b.dreh || 0, quer = Math.abs(Math.sin(d)) > 0.7, lang = (quer ? b.b : b.t) || 2, breit = (quer ? b.t : b.b) || 1.4;
  const kx = -Math.sin(d), kz = -Math.cos(d);                 // Richtung zum Kopfende
  let sx = -kz, sz = kx;                                       // zur Seite, an der man aussteigt (dort, wo das Ding "bett" steht)
  const dg = welt.objekte.find(o => o.def.id === 'bett'); if (dg && (dg.def.x - b.x) * sx + (dg.def.z - b.z) * sz < 0) { sx = -sx; sz = -sz; }
  const hx = b.x + kx * 0.1 + sx * 0.08, hz = b.z + kz * 0.1 + sz * 0.08;      // die Hüfte beim Liegen
  const nt = mb.filter(m => m.form === 'nachttisch').sort((p, q) => abstand(p.x, p.z, b.x, b.z) - abstand(q.x, q.z, b.x, b.z))[0];
  return {
    b, lang, breit, kx, kz, sx, sz, y0,
    liegen: { x: hx, y: y0 + 0.66, z: hz, kopf: [kx, kz] },
    sitz: { x: b.x + sx * (breit / 2 + 0.2) - kx * 0.1, z: b.z + sz * (breit / 2 + 0.2) - kz * 0.1, h: Math.atan2(sx, sz) },
    wecker: nt ? [nt.x - 0.11, y0 + 0.64, nt.z + 0.08] : null,
  };
}
// Die Bettdecke über Kim (das gebaute Bett hat seine Decke fest eingebacken, deshalb kommt beim Liegen eine eigene darüber)
let decke = null;
// Die Form der Decke: ein Tuch aus vielen kleinen Vierecken. Über Kim wölbt es sich, an den Seiten und am Fußende hängt es herunter,
// am Hals ist es weiß umgeschlagen. Länge 1 (wird passend gestreckt), +z = Kopfende. Farben wie die Decke am Bett (m_bett.glb).
function deckenForm(breit) {
  const N = 36, M = 30, g = new THREE.PlaneGeometry(1, 1, N, M), p = g.attributes.position, f = [], halb = breit / 2 + 0.1, blau = new THREE.Color('#33476b'), weiss = new THREE.Color('#eceef2');
  const weich = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 2 * halb, z = p.getY(i), kopf = z + 0.5;                                    // kopf: 0 = Fußende, 1 = am Hals
    const koerper = Math.exp(-((Math.abs(x) / (0.4 + 0.12 * weich(0.2, 0.5, kopf))) ** 5)) * (0.24 + 0.03 * weich(0.3, 0.75, kopf)) + 0.09 * Math.exp(-((x / 0.36) ** 4) - (((kopf - 0.06) / 0.11) ** 2));      // über den Beinen schmaler, über Armen und Brust breiter, die Zehen stehen hoch
    const falten = 0.012 * Math.sin(x * 9 + kopf * 7) + 0.008 * Math.sin(kopf * 23 - x * 5);
    let y = 0.62 + koerper + falten - 0.34 * weich(breit / 2 - 0.05, halb, Math.abs(x)) - 0.26 * weich(0.05, 0, kopf);
    if (kopf > 0.86) y += 0.02;                                                                        // der Umschlag liegt obenauf
    p.setXYZ(i, x, y, z); const c = kopf > 0.86 ? weiss : blau; f.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(f, 3)); g.computeVertexNormals(); return g;
}
function deckeZeigen(L) {
  if (!L) { if (decke) decke.visible = false; return; }
  if (!decke) { decke = new THREE.Mesh(deckenForm(L.breit), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); decke.castShadow = decke.receiveShadow = true; }
  if (decke.parent !== welt.gruppe) welt.gruppe.add(decke);
  const brust = 0.42, fuss = L.lang / 2 + 0.04, lx = L.liegen.x, lz = L.liegen.z;
  const ax = lx + L.kx * brust, az = lz + L.kz * brust, bx = L.b.x - L.kx * fuss, bz = L.b.z - L.kz * fuss;
  decke.position.set((ax + bx) / 2, L.y0, (az + bz) / 2); decke.rotation.set(0, Math.atan2(L.kx, L.kz), 0);
  decke.scale.set(1, 1, Math.hypot(ax - bx, az - bz)); decke.visible = true;
}
// Liegt Kim im Bett, geht nur der Wecker (und das Bett). Alles andere: ein freundlicher Hinweis.
let bettHinweis = 0;
function imBett() {
  spieler.tempo = 0;
  if (spieler.tap || tasten.hoch || tasten.runter || tasten.links || tasten.rechts) { spieler.tap = null; bettNein(); }
}
function bettNein() { if (zeit > bettHinweis) { bettHinweis = zeit + 3; UI.toast('Du liegst noch im Bett. Mach erst den Wecker aus!'); } }
function liegenAus() { sofaWeg(); spieler.liegt = false; deckeZeigen(null); if (polizistTutGerade(kim) === 'liegen') polizistTu(kim, null); polizistSitz(kim, null); }

// ------------------------------------------------------------------ Das Sofa: sitzen, liegen, fernsehen, zocken, Gitarre spielen
// Kristian (11.12.2026): „Wir wollen in der eigenen Wohnung auf dem Sofa sitzen und liegen können, zum Fernsehen oder Zocken oder
// Gitarre spielen, chillen. Fernseher soll dann auch laufen.“
// Das ist Freizeit ohne Geschichte: kein Satz, keine Punkte. Sofa antippen = hinsetzen, noch einmal = hinlegen, noch einmal = aufstehen.
// Wer auf dem Sofa ist und den Fernseher antippt, schaltet durch: Fernsehen → Spielkonsole → aus. Die Gitarre antippen = spielen.
// Loslaufen (Tipp auf den Boden oder Tasten) = aufstehen.
const SOFA_VOR = 0.07;          // so weit vor der Sofakante steht Kim, bevor sie sich setzt (Meter)
const SOFA_SITZ = 0.6;          // so hoch sitzt die Hüfte auf dem Polster
const SOFA_ZURUECK = 0.36;      // so weit rutscht Kim beim Hinsetzen nach hinten
const SOFA_LIEG = 0.7;          // so hoch liegt Kim auf dem Polster
function sofaLage() {
  const s = ortMoebel().find(m => m.form === 'sofa'); if (!s) return null;
  const d = s.dreh || 0, vx = Math.sin(d), vz = Math.cos(d), quer = Math.abs(vx) > 0.7, tief = (quer ? s.b : s.t) || 0.9, y0 = hoehe(s.x, s.z);
  return { s, vx, vz, y0, sitz: { x: s.x + vx * (tief / 2 + SOFA_VOR), z: s.z + vz * (tief / 2 + SOFA_VOR), h: d },
    liegen: { x: s.x + vx * 0.2 + vz * 0.08, y: y0 + SOFA_LIEG, z: s.z + vz * 0.2 - vx * 0.08, kopf: [-vz, vx] } };
}
// Der Fernseher: Das laufende Bild hängt vor dem Bildschirm des Möbels
function tvStellen() {
  const m = ortMoebel().find(q => q.form === 'tv'); if (!m) return false;
  if (tv.gruppe.parent !== welt.gruppe) welt.gruppe.add(tv.gruppe);
  const d = m.dreh || 0; tv.stelle(m.x + Math.sin(d) * 0.004, hoehe(m.x, m.z) + 0.84, m.z + Math.cos(d) * 0.004, d);
  return true;
}
function tvAn(art) { if (art && !tvStellen()) return; tv.an(art); }
function gitarreWeg(ja) { const g = welt.einzeln && welt.einzeln.gitarre; if (g) g.visible = !ja; }
// Die Hände auf dem Sofa: Gitarre, Controller oder nichts
function sofaHaende() {
  if (!sofa) return;
  if (sofa.art === 'liegen') return;                                   // im Liegen ruhen die Hände
  if (sofa.gitarre) polizistTu(kim, 'gitarre', { tempo: 3 });
  else if (tv.laeuft() === 'spiel') polizistTu(kim, 'zocken', { tempo: 3 });
  else if (polizistTutGerade(kim)) polizistTu(kim, null);
}
// Vom Sofa weg, ohne Bewegung (Ort wechselt, die Geschichte beginnt neu)
function sofaWeg() {
  if (!sofa) return;
  sofa = null; tv.an(null); gitarreWeg(false); KLANG.schleife('gitarre', 0);
  if (kim) { polizistSitz(kim, null); if (polizistTutGerade(kim)) polizistTu(kim, null); }
}
// Auf dem Sofa geht man nicht: Wer loslaufen will, steht auf
function aufSofa() {
  spieler.tempo = 0;
  if (beschaeftigt) return;
  if (spieler.tap || tasten.hoch || tasten.runter || tasten.links || tasten.rechts) sofaWeg();
}
// Fernseher oder Gitarre antippen, während Kim auf dem Sofa ist
function sofaTipp(id) {
  if (id === 'fernseher') {
    const jetzt = tv.laeuft(), dann = !jetzt ? 'tv' : jetzt === 'tv' ? 'spiel' : null;
    if (dann === 'spiel' && sofa.art === 'sitzen') { sofa.gitarre = false; gitarreWeg(false); KLANG.schleife('gitarre', 0); }       // zum Zocken braucht man beide Hände
    tvAn(dann);
    UI.toast(dann === 'tv' ? '📺 Fernsehen. Noch einmal tippen: Spielkonsole.' : dann === 'spiel' ? '🎮 Du zockst eine Runde. Noch einmal tippen: aus.' : '📺 Aus.');
  } else if (id === 'gitarre') {
    if (sofa.art === 'liegen') { sofa.art = 'sitzen'; polizistTu(kim, null); polizistSitz(kim, 'ruhe', SOFA_SITZ, SOFA_ZURUECK); }       // im Liegen spielt es sich schlecht
    sofa.gitarre = !sofa.gitarre; gitarreWeg(sofa.gitarre);
    if (sofa.gitarre && tv.laeuft() === 'spiel') tvAn('tv');
    KLANG.schleife('gitarre', sofa.gitarre ? 1 : 0);
    UI.toast(sofa.gitarre ? '🎸 Du spielst ein bisschen vor dich hin. Noch einmal tippen: weglegen.' : '🎸 Die Gitarre steht wieder auf dem Ständer.');
  }
  sofaHaende();
}

Object.assign(S, {
  // Das Sofa antippen: hinsetzen → hinlegen → aufstehen
  async sofa() {
    const L = sofaLage(); if (!L || Z.imAuto || spieler.liegt) return;
    if (!sofa) {
      await geheHin(L.sitz.x, L.sitz.z, L.sitz.h); await warte(0.3);
      polizistSitz(kim, 'ruhe', SOFA_SITZ, SOFA_ZURUECK); sofa = { art: 'sitzen', gitarre: false }; await warte(1.2);
      S.hinweis('Du sitzt auf dem Sofa. Tippe den Fernseher oder die Gitarre an. Sofa noch einmal: hinlegen.');
    } else if (sofa.art === 'sitzen') {
      sofa.art = 'liegen'; sofa.gitarre = false; gitarreWeg(false); KLANG.schleife('gitarre', 0);
      spieler.x = L.sitz.x; spieler.z = L.sitz.z; spieler.h = L.sitz.h;
      polizistSitz(kim, null); polizistTu(kim, 'liegen', L.liegen); await warte(1.6);
      S.hinweis('Du liegst auf dem Sofa. Sofa noch einmal: aufstehen.');
    } else {
      polizistTu(kim, null); polizistSitz(kim, 'ruhe', SOFA_SITZ, SOFA_ZURUECK); await warte(1.3);
      sofaWeg(); await warte(0.6);
    }
  },
  // In Spielzeit warten (Sekunden)
  warte: sek => warte(sek),
  // Eine Handlung: art aus HANDLUNGEN (js/polizist.js). wie = { wer: id einer anderen Person, zu: Stelle oder id zum Hinschauen, dauer: so lange warten (Sekunden),
  // dazu die Angaben der Handlung (hoch, weit, beide, punkt, ding …) }. Zurück kommt ein Versprechen, das nach "dauer" erfüllt ist.
  tu(art, wie = {}) {
    const g = figurVon(wie.wer);
    if (g) { if (g === kim) { if (spieler.liegt) return Promise.resolve(); if (wie.zu) dreheZu(wie.zu); } else tuLeute.add(g); polizistTu(g, art, wie); }
    const weg = g === kim && welt.einzeln && welt.einzeln[art]; if (weg) { weg.visible = false; versteckt.push(weg); }
    if (g === kim && art === 'gitarre') KLANG.schleife('gitarre', 0.6);       // man hört die Gitarre (leiser, weil der Erzähler spricht)       // die Gitarre ist jetzt in Kims Hand, nicht mehr auf dem Ständer
    return warte(g ? wie.dauer ?? 0.7 : 0);
  },
  lass: wer => { const g = figurVon(wer); if (!g) return; polizistTu(g, null);      // die Handlung beenden
    if (wer && !lauf) { const o = welt.objekte.find(q => q.mesh === g); if (o && o.rennt) { o.rennt = false; g.userData.selbst = false; } } },       // nach einer Verfolgung darf der Gefasste wieder aufstehen
  // Handschellen anlegen: art 'hinten' (auf dem Rücken), 'vorn' (vor dem Bauch), null = abnehmen. Liegt die Person, kniet Kim daneben.
  async fessle(wer, art = 'hinten') {
    const o = welt.objekte.find(q => q.def.id === wer && q.da); if (!o || !o.mesh.userData.mixer) return;
    if (art && polizistTutGerade(o.mesh) === 'bauch') { if (polizistTutGerade(kim) !== 'festnehmen') await hinKnien(o); }
    else if (art) { const h = o.mesh.rotation.y; await geheHin(o.mesh.position.x - Math.sin(h) * 0.62, o.mesh.position.z - Math.cos(h) * 0.62, h); polizistTu(kim, 'greifen', { hoch: 0.98, weit: 0.36, beide: true }); }
    polizistSchellen(o.mesh, art); await warte(art ? 1.1 : 0.4);
  },
  geh: (x, z, h) => geheHin(x, z, h),            // ein paar Schritte an eine Stelle gehen (ohne Wegsuche)
  // Umziehen mit Bewegung: Kim zieht sich etwas über den Kopf, das Bild wird kurz schwarz, danach trägt Kim die neue Kleidung.
  // Kristian (11.12.2026): „Beim Umziehen steht er doof mit ausgestreckten Armen da, mache dafür lieber ein Bild.“
  // Gibt es ein Bild für diese Kleidung (zu Hause um_…, in der Umkleide der Wache um_…_spind), sieht man das Bild, bis Kim fertig ist.
  async umziehen(art) {
    if (Z.imAuto) return S.kleidung(art);
    const b = 'um_' + art + (S.wo() === 'wache' ? '_spind' : '');
    if (UM_BILDER.includes(b)) {
      S.bild(b); polizistTu(kim, null); S.kleidung(art);
      await Promise.all([Promise.race([kimLaden, warte(10)]), warte(UM_ZEIT)]);
      S.bild();
      return;
    }
    polizistTu(kim, 'anziehen'); await warte(1.3);
    await abblenden(true); S.kleidung(art);
    await Promise.race([kimLaden, warte(10)]);       // solange das Bild schwarz ist, auf die neue Kleidung warten (höchstens 10 Sekunden) await warte(0.15);
    polizistTu(kim, 'anziehen'); await abblenden(false); await warte(1.1); polizistTu(kim, null);
  },
  // Im Bett liegen (gleich, ohne Bewegung – so beginnt der Morgen)
  liegen() {
    const L = bettLage(); if (!L || Z.imAuto) return;
    spieler.tap = null; spieler.x = L.sitz.x; spieler.z = L.sitz.z; spieler.h = L.sitz.h; spieler.liegt = true;
    polizistSitz(kim, null); polizistTu(kim, 'liegen', L.liegen); kim.userData.tuK = 1; deckeZeigen(L);
  },
  liegt: () => !!spieler.liegt,
  // Im Liegen nach dem Wecker greifen
  async weckerAus() {
    const L = bettLage(); if (!L || !spieler.liegt) return;
    const links = -L.kz * L.sx + L.kx * L.sz > 0;       // steht der Wecker auf Kims linker Seite? (links ist beim Liegen: Richtung zum Kopf × oben)
    polizistTu(kim, 'liegen', { ...L.liegen, seite: links ? -0.35 : 0.35, greif: L.wecker, hand: links ? 'Left' : 'Right' }); await warte(1.2);
    polizistTu(kim, 'liegen', L.liegen); await warte(0.5);
  },
  // Aufstehen: Decke weg, auf die Bettkante setzen, aufstehen
  async aufstehen() {
    const L = bettLage(); if (!L || !spieler.liegt) return liegenAus();
    deckeZeigen(null); polizistTu(kim, null); polizistSitz(kim, 'ruhe', 0.56, 0.42); await warte(1.9);
    polizistSitz(kim, null); await warte(0.9); spieler.liegt = false;
  },
  // Ins Bett gehen: zur Bettkante, hinsetzen, hinlegen, Decke drüber
  async insBett() {
    const L = bettLage(); if (!L || Z.imAuto) return;
    await geheHin(L.sitz.x, L.sitz.z, L.sitz.h); await warte(0.3);
    polizistSitz(kim, 'ruhe', 0.56, 0.42); await warte(1.5);
    spieler.liegt = true; polizistSitz(kim, null); polizistTu(kim, 'liegen', L.liegen); await warte(1.6); deckeZeigen(L); await warte(0.4);
  },
  // Duschen: vor die Dusche gehen, kurz schwarz – Kim steht jetzt ohne Kleidung hinter der beschlagenen Scheibe (man sieht nur einen hellen Umriss),
  // Wasser und Dampf. Danach wieder kurz schwarz, und Kim steht im Bademantel vor der Dusche.
  async duschen() {
    const d = ortMoebel().find(m => m.form === 'dusche'); if (!d || Z.imAuto) return;
    const r = d.dreh || 0, vx = Math.sin(r), vz = Math.cos(r), groesse = Math.min(d.b || 1, d.t || 1);      // vorn = da, wo die Tür ist
    const vor = groesse / 2 + 0.5;       // so weit vor der Mitte der Dusche steht Kim davor
    await geheHin(d.x + vx * vor, d.z + vz * vor, r + Math.PI); await warte(0.2);
    polizistTu(kim, 'greifen', { hoch: 1.1, weit: 0.55 }); await warte(0.6);       // die Duschtür aufmachen
    await abblenden(true); polizistTu(kim, null); kimWeg = true;
    const fx = duschBild(d.x + vx * (groesse / 2 + 0.03), d.z + vz * (groesse / 2 + 0.03), r, groesse, d.x, d.z, true);
    await warte(0.2); await abblenden(false);
    await warte(3.6);
    await abblenden(true); fx.weg();
    S.kleidung('bad'); await Promise.race([kimLaden, warte(10)]);       // solange es schwarz ist, auf den Bademantel warten
    spieler.x = d.x + vx * vor; spieler.z = d.z + vz * vor; spieler.h = r; kimWeg = false;     // Kim steht vor der Dusche und schaut ins Zimmer
    await warte(0.15); await abblenden(false);
  },
});
// Beschlagene Scheibe, fallendes Wasser und Dampf in der Dusche (nur so lange, wie geduscht wird)
// sofort = die Scheibe ist gleich beschlagen, und dahinter steht Kims heller Umriss (ohne Kleidung – mehr sieht man durch das matte Glas nicht).
function duschBild(x, z, h, b, mx, mz, sofort = false) {
  const g = new THREE.Group(); g.position.y = hoehe(mx, mz); welt.gruppe.add(g);       // im zweiten Stock: alles um die Höhe des Bodens nach oben
  const scheibe = new THREE.Mesh(new THREE.PlaneGeometry(b * 0.96, 1.78), new THREE.MeshStandardMaterial({ color: '#eef3f4', transparent: true, opacity: 0, roughness: 1, depthWrite: false }));
  scheibe.position.set(x, 0.98, z); scheibe.rotation.y = h; g.add(scheibe);
  const N = 70, pos = new Float32Array(N * 6), tropfen = [];
  for (let i = 0; i < N; i++) tropfen.push({ x: mx + (Math.random() - 0.5) * 0.35, z: mz + (Math.random() - 0.5) * 0.35, y: Math.random() * 2 });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const wasser = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.7 })); wasser.frustumCulled = false; g.add(wasser);
  const dampf = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    s.userData = { t: Math.random() * 3, x: mx + (Math.random() - 0.5) * 0.5, z: mz + (Math.random() - 0.5) * 0.5 }; g.add(s); dampf.push(s); }
  if (sofort) {
    const haut = new THREE.MeshBasicMaterial({ color: '#e2b59a', transparent: true, opacity: 0.55, depthWrite: false });
    const koerper = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.95, 4, 10), haut); koerper.position.set(mx, 0.85, mz);
    const kopf = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), haut); kopf.position.set(mx, 1.62, mz);
    g.add(koerper, kopf);
  }
  let an = 1, k = sofort ? 1 : 0;
  effekte.push({ schritt(dt) {
    k += ((an ? 1 : 0) - k) * Math.min(1, dt * (an ? 1.2 : 3));
    scheibe.material.opacity = 0.82 * k;
    for (let i = 0; i < N; i++) { const t = tropfen[i]; t.y -= dt * 4.2; if (t.y < 0.05) t.y = 1.95;
      pos.set([t.x, t.y, t.z, t.x, t.y - 0.12, t.z], i * 6); }
    lg.attributes.position.needsUpdate = true; wasser.visible = an > 0;
    for (const s of dampf) { const u = s.userData; u.t += dt; const p = (u.t % 3) / 3; s.position.set(u.x, 1.2 + p * 1.0, u.z); s.scale.setScalar(0.6 + p * 1.4); s.material.opacity = 0.32 * k * Math.sin(p * Math.PI); }
    if (!an && k < 0.02) { welt.gruppe.remove(g); return false; }
  } });
  return { aus() { an = 0; }, weg() { an = 0; k = 0; } };
}

// Spricht Kim in den Funk („Möwe 14 …“), hält Kim das Funkgerät an die Schulter (nicht im Auto, und nur, wenn sie gerade nichts anderes tut).
function funkHand(wer, text) {
  if (!wer.startsWith('Kim') || Z.imAuto || spieler.liegt || !/^„?Möwe 14/.test(text)) return;
  if (!polizistTutGerade(kim) || polizistTutGerade(kim) === 'funken') polizistTu(kim, 'funken');
}
// ------------------------------------------------------------------ Gesprächsbilder (seit 06.12.2026)
// Spricht jemand mit Kim, liegt ein Bild über dem Spiel: Kim im Gespräch mit dieser Person, an dem Ort, wo es passiert
// (assets/szenen/g_*.jpg). Hat die Geschichte selbst ein Szenen-Bild gelegt (S.bild), bleibt das. Sprechen Kim oder der
// Erzähler, bleibt das Gesprächsbild einfach liegen (Gesprächsverlauf). Zwischen zwei Sätzen bleibt es GESPRAECH_PAUSE
// Sekunden stehen; kommt kein Satz mehr, geht es weg, damit man sieht, was im Spiel passiert.
let szeneEigen = false, gBild = null, gWeg = 0;
const UM_BILDER = ['um_sport', 'um_zivil', 'um_schlaf', 'um_dienst_spind', 'um_zivil_spind'];       // Bilder vom Umziehen (assets/szenen)
const UM_ZEIT = 2.6;       // so lange sieht man das Bild vom Umziehen mindestens (Sekunden)
const GESPRAECH_PAUSE = 0.7;
const inWacheBei = (x0, x1) => S.wo() === 'wache' && spieler.x >= x0 && spieler.x <= x1;
// Welches Bild zu wem passt. undefined = Kim oder Erzähler (nichts ändern), null = kein Bild.
function gespraechBild(wer) {
  const id = aktiv && aktiv.id, f = Z.flags;
  if (f.k6 && wer && wer !== 'Kim') return wer.startsWith('Leitstelle') ? 'g_funk' : null;       // Tag 6: Alle sieht man im Spiel selbst (eigene Bilder für die Nacht am Kai gibt es noch nicht)
  switch (wer) {
    case 'Kim': case '': return undefined;
    case 'Otto Brandl': return Z.imAuto ? 'g_otto_auto' : S.wo() === 'wache' ? 'g_otto_wache' : Z.licht === 'nacht' || Z.licht === 'dunkel' ? 'g_otto_nacht' : 'g_otto_draussen';
    case 'Leitstelle (Frau Petersen)': return 'g_funk';
    case 'Harms': return id === 'harms_g' || inWacheBei(55, 80) ? 'g_harms_gewahrsam' : 'g_harms';
    case 'Selin Aydin': return 'g_selin';
    case 'Hanne': return 'g_hanne';
    case 'Jan Dirks': return f.k4 && !f.k5 ? 'g_kneipe' : 'g_dirks';
    case 'Meike Tammen': return f.k4 && !f.k5 ? 'g_kneipe' : 'g_tammen';
    case 'Läuferin': return 'g_svea_park';
    case 'Svea Carstens': return f.k5 ? 'g_svea_dienst' : f.k4abend ? 'g_svea_kneipe' : 'g_svea_park';
    case 'Ben Okafor': return f.k4 && !f.k5 ? 'g_kneipe' : 'g_okafor';
    case 'Hinnerk (Wirt)': return 'g_wirt';
    case 'Herr Bruns': return 'g_bruns';
    case 'Linh Lührs': return 'g_luehrs';
    case 'Herr Janßen': return 'g_janssen';
    case 'Frau Nguyen': return 'g_nguyen';
    case 'Bäcker Kruse': return f.k4 && !f.k5 ? (f.k4an ? 'g_baecker_frei' : 'g_baecker_sport') : 'g_baecker';       // am freien Tag ohne Uniform
    case 'Erzieherin': return 'g_erzieherin';
    case 'Frau Jansen': return 'g_fahrerin';
    case 'Radfahrerin': return 'g_radfahrerin';
    case 'Junger Mann': return 'g_unfallfahrer';
    case 'Timo': return S.wo() === 'wache' ? 'zelle_timo' : null;
    case 'Mann': return S.wo() === 'wache' ? 'festnahme_markt' : id === 'w2' && f.opfer ? 'g_dieb' : 'g_marktmann';
    case 'Mann am Stand': return 'g_marktmann';
    case 'Frau Wolters': return 'g_wolters';
    case 'Herr Brinkmann': return 'g_brinkmann';
    case 'Dr. Thomsen': return 'g_thomsen';
    case 'Nachrichten': return 'g_news';
    case 'Lotte': return null;  // Lotte bellt nur, ein eigenes Bild hat sie nicht
    case 'Kommissar Wendt': return f.k3gefasst && !f.k3schicht ? 'g_vernehmung' : 'g_wendt';
    case 'Rico': return 'g_vernehmung';
    case 'Junge mit roter Mütze': return 'k3_festnahme';
    case 'Herr Petri': return 'g_petri';
    case 'Kapitän Tamm': return 'g_tamm';
    case 'Fenja Rohde': return f.k3 ? 'g_fenja_redaktion' : 'g_fenja';
    case 'Frau Albers (Kiosk)': return 'g_albers';
    case 'Frau Lorenzen': return 'g_lorenzen';
    case 'Maren an der Kasse': return 'g_maren';
    case 'Herr Feddersen': return 'g_feddersen';
    case 'Frau Ohlsen': return 'g_ohlsen';
  }
  return null;
}
function gespraechAn(wer) {
  clearTimeout(gWeg);
  if (szeneEigen) return;
  const n = gespraechBild(wer);
  if (n === undefined || n === gBild) return;
  gBild = n; UI.bild(n);
}
function gespraechAus() {
  if (szeneEigen || !gBild) return;
  clearTimeout(gWeg);
  gWeg = setTimeout(() => { if (!szeneEigen && gBild) { gBild = null; UI.bild(null); } }, GESPRAECH_PAUSE * 1000);
}
// Eine Stelle der Geschichte abspielen. Solange sie läuft, bleibt die Figur stehen.
async function tu(akt, def) {
  if (beschaeftigt || !STORY.AKT[akt]) return;
  beschaeftigt = true; spieler.tap = null; aktiv = def || null;
  if (!(sofa && akt === 'sofa')) zuWem(def);       // Kim dreht sich zu dem, womit sie gerade zu tun hat
  if (akt === 'fernseher' && !sofa) tvAn('tv');       // die Nachrichten laufen wirklich
  try { return await STORY.AKT[akt](S, def); } finally { beschaeftigt = false; aktiv = null; sprecher = ''; szeneEigen = false; gBild = null; clearTimeout(gWeg); UI.bild(null); handlungenAus(); sichtbarkeit(); anzeigen(); }
}

// Die Uhr läuft von selbst: alle UHR_TAKT Sekunden eine Minute, solange die Geschichte nichts erzählt.
// Sie läuft höchstens UHR_VORAUS Minuten über die letzte Zeit hinaus, die die Geschichte genannt hat (sonst wäre es beim Trödeln plötzlich Nacht).
const UHR_TAKT = 10, UHR_VORAUS = 45;
const minuten = t => { const [h, m] = String(t || '00:00').split(':').map(Number); return (h * 60 + m) % 1440; };
function uhrSchritt(dt) {
  if (beschaeftigt || spieler.liegt || !Z.uhr || Z.flags.k6) return;       // Tag 6: Dort nennt die Geschichte jede Uhrzeit selbst (Punkt elf kommt der Kutter)
  if (!Z.uhrFest) Z.uhrFest = Z.uhr;
  if ((minuten(Z.uhr) - minuten(Z.uhrFest) + 1440) % 1440 >= UHR_VORAUS) return;
  Z.uhrRest = (Z.uhrRest || 0) + dt; if (Z.uhrRest < UHR_TAKT) return;
  Z.uhrRest -= UHR_TAKT;
  const m = (minuten(Z.uhr) + 1) % 1440; Z.uhr = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); anzeigen();
}

function anzeigen() {
  // In der Stadt steht oben links, in welcher Straße oder in welchem Viertel du gerade bist.
  const ort = welt && welt.stadt ? (!Z.imAuto && imWohnhaus(spieler.x, spieler.z) ? 'Fleetufer 7 · dein Zuhause' : `${woBinIch(spieler.x, spieler.z)} · Möwenbrück`) : ORTE[Z.ort].name;
  UI.anzeige({ ziel: Z.ziel && Z.ziel.text, punkte: Z.punkte, uhr: KAL.heute(Z.flags, Z.uhr).text + ' · ' + Z.uhr + (wetter ? ' · ' + wetter.bild : ''), ort });
}

// ------------------------------------------------------------------ Dauer-Geräusche (alles andere steht in klang.js)
// Wie viel Verkehr ist unterwegs? Mitten in der Nacht nur wenig (Kristian, 11.12.2026: „Mitten in der Nacht weniger Verkehr“).
// Zurück kommt [Anteil der Autos, Anteil der Fußgänger], je 0 … 1. Es zählt die Uhr des Spiels.
const DICHTE = [[5 * 60, 0.2, 0.08], [6 * 60, 0.5, 0.3], [20 * 60, 1, 1], [22 * 60, 0.7, 0.5], [24 * 60, 0.4, 0.2]];       // bis zu dieser Minute des Tages: Autos, Fußgänger
function verkehrDichte() {
  if (Z.flags.k8) { if (Z.flags.k8dienst && !Z.flags.k8heim) return [0, 0]; }       // Tag 8: Der Kai ist für die Feier gesperrt, danach für die Feuerwehr
  else if (Z.flags.k7) return [0, 0];          // Tag 7: Morgens um halb sechs steht der ganze Kai voller Fischer, dort fährt niemand durch
  if (Z.flags.k6 && !Z.flags.k7) return [0.12, 0];       // Tag 6: Dienstagnacht im Nebel ist fast niemand unterwegs
  const m = Z.uhr ? minuten(Z.uhr) : 720;
  for (const [bis, autos, leute] of DICHTE) if (m < bis) return [autos, leute];
  return [1, 1];
}
let schrittZeit = 0;
function geraeusche(dt) {
  const stadt = Z.ort === 'stadt', nah = (x, z, weit) => Math.max(0, 1 - abstand(spieler.x, spieler.z, x, z) / weit);
  const haus = stadt && !Z.imAuto && (imWachHaus(spieler.x, spieler.z) || imMuseumHaus(spieler.x, spieler.z) || imLadenHaus(spieler.x, spieler.z) || imWohnhaus(spieler.x, spieler.z)) ? 0.3 : 1;       // in Wache und Museum hört man die Möwen nur leise
  KLANG.schleife('sirene', Z.blaulicht === SIRENE ? 1 : 0);
  KLANG.schleife('hupe', Z.imAuto && tasten.hupe ? 1 : 0);
  KLANG.schleife('quietschen', Z.imAuto ? Math.min(1, (Z.auto.rutsch || 0) * 1.2) : 0);       // Reifen quietschen, wenn sie rutschen (Handbremse, zu schnell in der Kurve)
  // Der Motor klingt nach seiner Drehzahl: In jedem Gang dreht er hoch, beim Schalten fällt der Ton wieder (wie im Rennspiel).
  const dz = Z.imAuto ? ((Z.auto.drehzahl || 850) - 850) / 5650 : 0;
  KLANG.schleife('motor', Z.imAuto ? 0.55 + dz * 0.35 + (tasten.hoch ? 0.15 : 0) : 0, 0.75 + dz * 1.25);
  KLANG.schleife('markt', stadt && Z.licht === 'tag' ? nah(-40, -30, 60) : 0);
  KLANG.schleife('moewen', stadt && Z.licht !== 'nacht' ? (0.25 + Math.max(0, 1 - (spieler.z - UFER) / 160) * 0.75) * haus : 0);      // am Wasser lauter
  KLANG.schleife('alarm', stadt && Z.flags.alarm && !Z.flags.imMuseum && !Z.flags.museumFertig ? nah(74, 30, 70) : 0);       // sobald Kim drinnen ermittelt, ist die Anlage abgestellt
  if (!Z.imAuto && spieler.tempo > 0 && (schrittZeit -= dt) <= 0) { schrittZeit = 0.34; KLANG.spiel('schritt'); }
  KLANG.musik(musikWahl());
}

// Welche Hintergrundmusik passt gerade? (Die Stücke und der Schalter stehen in klang.js.)
const PARK_UM = 38;              // so viele Meter um See und Teich herum spielt die Park-Musik
const HAFEN_NAH = 90;            // so viele Meter vom Ufer weg hört man zu Fuß noch die Hafen-Musik
function musikWahl() {
  if (UI.menueOffen()) return 'titel';
  if (UI.schlossOffen()) return 'raetsel';
  const stadt = Z.ort === 'stadt';
  if (lauf && !lauf.H.vorlauf) return 'jagd';       // Verfolgung zu Fuß
  if (stadt && jagdOffen()) return 'jagd';
  if (stadt && Z.flags.k5schritte && !Z.flags.k5beschattet) return 'spannung';       // Tag 5: verstecken, lauschen, beschatten
  if (stadt && Z.flags.k8brand && !Z.flags.k8hilfe) return 'jagd';       // Tag 8: Es brennt
  if (stadt && Z.flags.k7 && !Z.flags.k8) return schleich ? 'spannung' : 'hafen';       // Tag 7: Morgen am Kai
  if (stadt && Z.flags.k6 && !Z.flags.k8) return Z.flags.k6gefasst ? 'museum' : 'spannung';       // Tag 6: die Nacht am Kai
  // Es liegt etwas in der Luft: der Fahrer ohne Papiere neben dem kurzgeschlossenen Wagen, der Dieb irgendwo zwischen den Ständen
  if (stadt && ((Z.flags.uPapiere && !Z.flags.flucht) || (Z.flags.opfer && !Z.flags.marktFertig))) return 'spannung';
  if (imMuseum()) return 'museum';
  if (stadt && !Z.imAuto && imWohnhaus(spieler.x, spieler.z)) return 'daheim';       // zu Hause: das gemütliche Stück
  if (wacheNah()) return 'wache';
  if (Z.flags.alarm && !Z.flags.museumFertig) return 'spannung';
  // Kristian (11.12.2026): „Nicht immer dieselbe spannende Musik, variieren. Gerade am freien Tag passt das ja nicht.“
  // Wer frei hat oder nach Feierabend ohne Uniform unterwegs ist, hört ruhige Stücke – auch im Dunkeln.
  const tag = KAL.heute(Z.flags, Z.uhr), privat = tag.dienst === 'frei' || !!Z.zivil, dunkel = Z.licht === 'nacht' || Z.licht === 'dunkel';
  if (dunkel) return privat ? 'abend' : 'spannung';
  if (stadt && !Z.imAuto && imPark(spieler.x, spieler.z)) return 'park';
  if (!Z.imAuto && spieler.z - UFER < HAFEN_NAH) return 'hafen';
  if (privat) return 'frei';
  return tag.nr % 2 ? 'streife2' : 'streife';       // im Dienst wechselt das Stück von Tag zu Tag
}
// Im Stadtpark (rund um den See und den kleinen Teich)?
const imPark = (x, z) => Math.hypot((x - SEE.x) / (SEE.rx + PARK_UM), (z - SEE.z) / (SEE.rz + PARK_UM)) < 1 || Math.hypot((x - TEICH.x) / (TEICH.rx + PARK_UM), (z - TEICH.z) / (TEICH.rz + PARK_UM)) < 1;
const MUSIK_KNOPF = [['🎵', 'Musik: laut'], ['🎵', 'Musik: leise'], ['🔇', 'Musik: aus']];
function musikKnopf(stufe) {
  const b = document.getElementById('kMusik'); if (!b) return;
  b.textContent = MUSIK_KNOPF[stufe][0]; b.title = MUSIK_KNOPF[stufe][1] + ' (Taste U)'; b.classList.toggle('leise', stufe === 1);
}
function musikWeiter() { KLANG.an(); const s = KLANG.musikSchalter(); musikKnopf(s); UI.toast(MUSIK_KNOPF[s][0] + ' ' + MUSIK_KNOPF[s][1]); }
musikKnopf(KLANG.musikStand().stufe);
document.getElementById('kMusik').onclick = musikWeiter;
// Schalter 🗣: Stimmen an oder aus (Taste V)
function stimmeKnopf(an) {
  const b = document.getElementById('kStimme'); if (!b) return;
  b.textContent = an ? '🗣' : '🤐'; b.title = (an ? 'Stimmen: an' : 'Stimmen: aus') + ' (Taste V)';
}
function stimmeWeiter() { KLANG.an(); const an = KLANG.stimmeSchalter(); stimmeKnopf(an); UI.toast(an ? '🗣 Stimmen: an' : '🤐 Stimmen: aus'); }
stimmeKnopf(KLANG.stimmeStand().an);
document.getElementById('kStimme').onclick = stimmeWeiter;
// Schalter 🧭: Navi an oder aus (Taste G)
function naviKnopf() { const b = document.getElementById('kNavi'); if (!b) return; b.classList.toggle('leise', !navi); b.title = (navi ? 'Navi: an' : 'Navi: aus') + ' (Taste G)'; }
function naviWeiter() { navi = !navi; try { localStorage.setItem('blaulicht.navi.v1', navi ? '1' : '0'); } catch (e) {} naviKnopf(); UI.toast(navi ? '🧭 Navi: an – der Pfeil zeigt zum Ziel' : '🧭 Navi: aus – das Ziel steht auf der Stadtkarte'); }
naviKnopf();
document.getElementById('kNavi').onclick = naviWeiter;
addEventListener('pointerdown', () => KLANG.an(), { capture: true });
// iPhone und iPad erlauben Ton erst beim LOSLASSEN des Fingers, nicht beim Aufsetzen – deshalb auch dort einschalten.
for (const ev of ['pointerup', 'touchend', 'click']) addEventListener(ev, () => KLANG.an(), { capture: true });
      // schon auf dem Startbild: Ton an, sobald man irgendwo tippt

// ------------------------------------------------------------------ Was kann man gerade tun?
function abstand(ax, az, bx, bz) { return Math.hypot(ax - bx, az - bz); }
function winkelDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); }

function erreichbar(o) {
  if (!o.da || !o.def.akt) return false;
  const d = o.def, x = o.x ?? d.x, z = o.z ?? d.z;
  const weit = abstand(spieler.x, spieler.z, x, z);
  if (d.wohnung && hoehe(spieler.x, spieler.z) < STOCK - 1.5) return false;       // die Dinge in der Wohnung erreicht man nur oben, nicht von der Treppe darunter
  if (d.licht) {   // nur, wenn der Lichtkegel der Taschenlampe darauf zeigt
    return weit < 3.6 && (weit < 0.9 || winkelDiff(Math.atan2(x - spieler.x, z - spieler.z), spieler.h) < LAMPE_WINKEL);
  }
  return weit < (d.nah || NAH);
}

function moeglich() {
  if (beschaeftigt || UI.offen()) return [];
  if (Z.imAuto) return Math.abs(Z.auto.v) < 1 ? [{ text: 'Aussteigen', tun: aussteigen }] : [];
  const l = welt.objekte.filter(erreichbar)
    .sort((a, b) => abstand(spieler.x, spieler.z, a.x ?? a.def.x, a.z ?? a.def.z) - abstand(spieler.x, spieler.z, b.x ?? b.def.x, b.z ?? b.def.z))
    .slice(0, 3).map(o => ({ text: (o.typ === 'leut' ? '💬 ' : '') + o.def.name, tun: () => tu(o.def.akt, o.def) }));
  if (Z.ort === 'stadt' && abstand(spieler.x, spieler.z, Z.auto.x, Z.auto.z) < 3.6) l.unshift({ text: Z.privat ? 'In dein Auto einsteigen' : 'In den Streifenwagen einsteigen', tun: einsteigen });
  return l;
}

function aussteigen() {
  const a = Z.auto;
  { const t = meinWagen().userData.tuer; if (t && Z.ort === 'stadt') { t.soll = 1; KLANG.spiel('tuer', 0.4); warte(1.3).then(() => { if (!Z.imAuto && !steigt) t.soll = 0; }); } }       // Tür auf, aussteigen, Tür wieder zu
  // Beim Aussteigen geht die Sirene aus. Das Blaulicht bleibt an, wenn es an war: So sichert der Wagen eine Unfallstelle.
  Z.imAuto = false; rummsFahrt = 0; tasten.hand = tasten.hupe = false; if (blinker.seite) blinkerSetzen(blinker.seite); kameraSetzen(0.6); FAHR.halt(a); if (Z.blaulicht === SIRENE) blaulichtSetzen(BLAU);
  spieler.x = a.x + Math.cos(a.h) * 2; spieler.z = a.z - Math.sin(a.h) * 2; spieler.h = a.h;
  [spieler.x, spieler.z] = schieben(spieler.x, spieler.z, 0.4);
  for (const o of welt.objekte) if (o.def.folgt) { const hinten = o.def.hinten !== undefined ? o.def.hinten : o.def.hund ? 1.3 : 0; o.fuehrt = null;       // Lotte springt hinten aus dem Wagen
    o.x = a.x - Math.cos(a.h) * 2 - Math.sin(a.h) * hinten; o.z = a.z + Math.sin(a.h) * 2 - Math.cos(a.h) * hinten; }
  sichtbarkeit();
}
function einsteigenJetzt() { rummsFahrt = 0; neigung.kalibrieren(); FAHR.halt(Z.auto); cockpit.neu(); Z.imAuto = true; spieler.tap = null; sichtbarkeit(); }
async function einsteigen() {
  if (steigt) return;
  if (Z.privat) { if (await zurTuer()) einsteigenJetzt(); tuerZu(); return Z.flags.k6 ? tu('eingestiegen') : undefined; }       // dein eigenes Auto: einsteigen und losfahren
  // Steht der Wagen im Hof der Wache, entscheidet die Geschichte, ob es schon losgehen darf (erst den Wagen prüfen, erst die Zellentür zu …).
  if (inWache(Z.auto.x, Z.auto.z)) return tu('einsteigen_hof');
  if (await zurTuer()) einsteigenJetzt();
  tuerZu(); tu('eingestiegen');
}

// ---------- Einsteigen mit Bewegung ----------
// Kim geht zur Fahrertür (wenn nötig außen um das Auto herum), greift an den Griff, die Tür schwingt auf,
// Kim tritt in die Öffnung, setzt sich und rutscht hinein. Danach fällt die Tür ins Schloss (das hört man auch im Cockpit).
// Klappt etwas nicht (kein Modell geladen, Kim ist woanders), geht es wie früher ohne Bewegung.
let steigt = false;
const SITZ_AUTO = 0.55;     // so hoch ist der Fahrersitz über der Straße (in Metern)
const RAND = 0.3;           // so viel Platz lässt Kim zur offenen Tür (sonst ginge Kim durch sie hindurch)
// Um wie viel muss man sich von Winkel a nach Winkel b drehen (mit Vorzeichen, der kürzere Weg)?
function drehung(a, b) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
// Eine Stelle am Auto (lx = nach links, lz = nach vorn, in Metern) in der Stadt
function amWagen(lx, lz) { const a = Z.auto, c = Math.cos(a.h), s = Math.sin(a.h); return [a.x + lx * c + lz * s, a.z - lx * s + lz * c]; }
// Seit 05.12.2026 (Kristian: „dauert viel zu lange, gerade im Einsatz, und ist zu umständlich dargestellt“) geht das zügig:
// Kim läuft im Laufschritt zur Tür, die Tür schwingt schon auf, während Kim ankommt, hinsetzen und hinein in einer halben Sekunde.
// Im Einsatz (eilig) wird nicht mehr um das Auto herumgelaufen: Steht Kim auf der falschen Seite, sitzt Kim sofort drin.
const TUER_TEMPO = 3.6, TUER_EILIG = 5.2;      // so schnell läuft Kim zur Fahrertür (m/s): normal und im Einsatz
const eilig = () => !!einsatz() || Z.blaulicht > AUS || laufAktiv();
async function zurTuer() {
  const g = meinWagen(), t = g.userData.tuer, a = Z.auto;
  if (!t || Z.ort !== 'stadt' || Z.imAuto || abstand(spieler.x, spieler.z, a.x, a.z) > 6) return true;
  steigt = true; spieler.tap = null;
  try {
    const eil = eilig(), tempo = eil ? TUER_EILIG : TUER_TEMPO;
    const c = Math.cos(a.h), s = Math.sin(a.h), dx = spieler.x - a.x, dz = spieler.z - a.z;
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    // Steht Kim nicht auf der Fahrerseite: im Einsatz sofort hinein, sonst im Laufschritt außen um das Auto herum
    if (lx < t.x + 0.3) {
      if (eil) { KLANG.spiel('tuer', 0.5); return true; }
      const ende = lz > 0 ? 3.1 : -3.1;
      if (lx < -t.x + 0.3) await geheHin(...amWagen(Math.min(lx, -t.x - 0.8), ende), undefined, tempo);
      await geheHin(...amWagen(t.x + 1.0, ende), undefined, tempo);
    }
    // Steht neben der Tür etwas im Weg (ein Auto, eine Wand), geht sie nur halb auf
    const [sx, sz] = amWagen(t.x + 0.95, t.zf - 0.5), [px, pz] = schieben(sx, sz, 0.1); t.weit = Math.hypot(px - sx, pz - sz) > 0.05 ? 0.5 : 1;
    // Hinter die offene Tür: zwischen Tür und Auto, die Tür ist dann vor Kim. Kim bleibt mindestens RAND von der Tür weg
    // (sonst ginge Kim durch sie hindurch). Kommt Kim von vorn, geht es erst an der Tür vorbei nach hinten.
    const ende = t.zf - TUER.lang * Math.cos(TUER.winkel * (t.weit ?? 1));      // so weit hinten liegt die Kante der offenen Tür
    const tz = Math.min(t.zf - 0.72, ende - RAND), tx = t.x + 0.42;
    const lz2 = (spieler.x - a.x) * s + (spieler.z - a.z) * c;
    if (lz2 > tz + 0.4) await geheHin(...amWagen(t.x + 1.25, tz - 0.1), undefined, tempo);
    t.soll = 1; KLANG.spiel('tuer', 0.5);       // die Tür schwingt schon auf, während Kim die letzten Schritte macht
    await geheHin(...amWagen(tx, tz), a.h, tempo);
    // Einsteigen wie im echten Leben (seit 29.12.2026, vorher glitt Kim sitzend hinein): rechter Fuß in den Fußraum, Kopf einziehen,
    // auf den Sitz, linkes Bein nachziehen, Hände ans Lenkrad. Die Bewegung selbst rechnet polizistEinsteigen (js/polizist.js).
    const dauer = eil ? 0.75 : 1.05, xs = t.x * 0.42, zs = (t.zf + t.zr) / 2 - 0.12, y0 = kimY, punkt = (lx, y, lz) => { const [x, z] = amWagen(lx, lz); return [x, y0 + y, z]; };
    spieler.h = a.h; polizistTu(kim, null);
    polizistEinsteigen(kim, { dauer, sitz: punkt(xs, SITZ_AUTO, zs), fuesse: [punkt(xs + 0.13, 0.3, zs + 0.72), punkt(xs - 0.13, 0.3, zs + 0.76)], lenkrad: punkt(xs, 0.95, zs + 0.45) });
    await warte(dauer);
    polizistEinsteigen(kim, null);
    return true;
  } finally { steigt = false; }
}
// Tür zu (nach kurzer Pause, damit man sie aus der Sicht von hinten zufallen sieht)
async function tuerZu() { const t = meinWagen().userData.tuer; if (!t || !t.soll) return; await warte(0.25); t.soll = 0; }

function blaulichtSetzen(stufe) {
  Z.blaulicht = stufe === true ? SIRENE : stufe || AUS;
  UI.blaulicht(Z.blaulicht);
}
// Der Knopf 🚨 und die Taste B schalten reihum: aus → nur Blaulicht → Blaulicht mit Sirene → aus
function blaulichtWeiter() {
  if (Z.privat && !magnetDa()) return UI.toast('Dein eigenes Auto hat kein Blaulicht.');
  blaulichtSetzen((Z.blaulicht + 1) % 3);
  UI.toast(['Blaulicht aus', 'Nur Blaulicht – ohne Sirene', 'Blaulicht mit Sirene'][Z.blaulicht]);
}

async function funkAuf() {
  if (beschaeftigt || UI.offen()) return;
  if (!Z.sachen.includes('funk')) return UI.toast('Du hast noch kein Funkgerät. Es liegt in deinem Spind.');
  const o = STORY.funk(S);
  KLANG.spiel('funk');
  const i = await UI.auswahlFenster('📻 Funkgerät – Möwe 14', o.map(e => e.text), 'Im Moment gibt es nichts zu melden.');
  if (i >= 0) tu(o[i].akt);
}
// Rucksack (🎒) und Fallakte (📓): Bilder der Sachen und Hinweis-Karten, siehe js/rucksack.js.
// Von dort kommt zurück, was man tun will: benutzen mit …, geben …, zwei Sachen oder zwei Karten kombinieren.
let hand = null;       // diese Sache hast du gerade in der Hand (zum Benutzen mit … oder Geben …)
let handGib = false;   // true = jemandem geben, false = an etwas benutzen
function handWeg() { if (!hand) return; hand = null; handGib = false; verbSetzen(verb); }
// Welche Auszeichnungen Kim schon hat, steht in Z.orden (alte Spielstände haben die Liste noch nicht).
function ordenGeben(id) { if (!orden(id) || (Z.orden || []).includes(id)) return false; Z.orden = [...(Z.orden || []), id]; return true; }
const gradJetzt = () => dienstgrad((Z.orden || []).length + KLEINE.geschafft(Z.flags));       // Ottos Dienstgrad (js/orden.js)
function rucksackAuf(start) {
  if (UI.offen() || beschaeftigt) return;
  handWeg();
  const sachen = Z.sachen.map(id => ({ id, ...STORY.SACHEN[id], details: STORY.DETAILS[id], aktion: STORY.EIGEN[id] && { text: STORY.EIGEN[id] } }));
  let akte = null;
  if (Z.flags.k2) { const A = STORY.akte(S); akte = { ...A, quellen: STORY.QUELLEN }; }
  RUCK.oeffne({ sachen, akte, notizen: Z.notizen, grad: gradJetzt(), orden: ORDEN.filter(o => (Z.orden || []).includes(o.id)), hatNotizbuch: Z.sachen.includes('notizbuch') }, rucksackTun, start);
}
const tascheAuf = () => rucksackAuf('sachen');
const notizbuchAuf = () => rucksackAuf(Z.flags.k2 ? 'akte' : 'notizen');
// Der Kalender (js/kalender.js): Welcher Tag ist heute, was war, was kommt? Geht auf mit einem Tipp auf Datum und Uhr oben rechts oder mit Taste K.
function kalenderZeigen() {
  const t = KAL.heute(Z.flags, Z.uhr), n = KAL.naechstes(Z.flags, Z.uhr);
  return UI.kalender(`Kalender · heute ist ${t.wochentag}, der ${t.datum}`, KAL.blatt(Z.flags, Z.uhr), n.startsWith('Heute') ? n : n ? 'Als Nächstes: ' + n : '');
}
function kalenderAuf() { if (!beschaeftigt) kalenderZeigen(); }
// ---- Spielstände (js/staende.js, Fenster in js/staendefenster.js): Knopf 💾 oben rechts oder Taste P, auf dem Startbild „Spielstände“.
let neuGeladen = false;       // true = ein anderer Stand ist gewählt, gleich startet die Seite neu. Bis dahin darf nichts mehr dazwischen speichern.
const MERK_GELADEN = 'blaulicht.geladen';
// Warum kann man gerade nicht speichern? '' = man kann. Mitten in einer Verfolgungsfahrt ließe sich die Lage nach dem Laden nicht wieder aufbauen.
const speichernGesperrt = () => jagdOffen() ? 'Mitten in der Verfolgung kannst du nicht speichern. Gleich danach geht es wieder.' : Z.eil ? 'Mitten in der Eilfahrt kannst du nicht speichern. Gleich danach geht es wieder.' : '';
// Ein kleines Bild von dem, was gerade zu sehen ist (für die Liste)
function standBild() {
  try {
    bild(); const b = 240, h = 135, c = document.createElement('canvas'); c.width = b; c.height = h;
    const s = Math.max(b / canvas.width, h / canvas.height), w = canvas.width * s, t = canvas.height * s;
    c.getContext('2d').drawImage(canvas, (b - w) / 2, (h - t) / 2, w, t); return c.toDataURL('image/jpeg', 0.7);
  } catch (e) { return ''; }
}
const STAND_NAMEN = { sachen: id => STORY.SACHEN[id] && STORY.SACHEN[id].name, orden: id => orden(id) && orden(id).name };
function staendeAuf() {
  if (KARTE.kartOffen() || STANDFENSTER.offen()) return;
  if (beschaeftigt || UI.offen()) return UI.toast('Spielstände gehen gleich wieder, wenn diese Stelle vorbei ist.');
  handWeg();
  STANDFENSTER.oeffne({ ...STAND_NAMEN,
    // nurSchauen = true: nur wissen, ob es geht. Sonst wird auch der laufende Stand mitgeschrieben, damit „Weiterspielen“ genau hier weitergeht.
    jetzt(nurSchauen) { const warum = speichernGesperrt(); if (warum) return { warum }; if (nurSchauen) return { Z }; S.speichern(); return { Z, bild: standBild() }; },
    vorher() { if (!speichernGesperrt()) S.speichern(); },       // vor dem Laden: Das jetzige Spiel wird aufgehoben, und zwar so, wie es gerade ist
    // Am sichersten fängt das Spiel mit dem gewählten Stand ganz neu an: So bleibt nichts vom alten Spiel übrig.
    geladen(name) { neuGeladen = true; try { sessionStorage.setItem(MERK_GELADEN, name); } catch (e) { /* dann steht eben nur „Weiterspielen“ da */ } location.reload(); },
  });
}
document.getElementById('kStand').onclick = staendeAuf;
STANDFENSTER.verbinde();
async function rucksackTun(art, a, b) {
  if (art === 'eigen') { if (a === 'funk') return funkAuf(); if (a === 'notizbuch') return rucksackAuf('notizen'); return; }
  if (art === 'benutzen' || art === 'geben') {
    if (Z.imAuto) return UI.toast('Steig erst aus.');
    hand = a; handGib = art === 'geben'; verbSetzen('nimm');
    UI.satz(handGib ? `🤝 ${STORY.SACHEN[a].name} geben an …` : `✋ ${STORY.SACHEN[a].name} benutzen mit …`);
    return UI.toast(handGib ? 'Tippe jetzt an, wem du es geben willst. Auf den Boden tippen bricht ab.' : 'Tippe jetzt an, womit – oder bei wem. Auf den Boden tippen bricht ab.');
  }
  // Kombinieren: danach geht der Rucksack wieder auf, damit man weitermachen kann.
  if (art === 'kombiSachen') { await tu('kombiSachen', { a, b }); rucksackAuf('sachen'); }
  if (art === 'kombiKarten') { await tu('kombiniere', { a, b }); rucksackAuf('akte'); }
}

// ------------------------------------------------------------------ Nicht durch Wände laufen
// Schiebt einen Kreis (Mitte x/z, Halbmesser r) aus allen Rechtecken heraus, die im Weg stehen.
// Die Stadt hat tausende Hindernisse. Damit das Spiel nicht jedes Mal alle ansehen muss, liegen sie in einem Raster
// aus großen Kästchen (32 m): Gefragt wird immer nur in den Kästchen rund um eine Stelle.
const RASTER = 32;
function rasterBauen() {
  welt.raster = null;
  if (welt.fest.length < 300) return;
  const R = welt.raster = new Map();
  for (const q of welt.fest) for (let i = Math.floor(q[0] / RASTER); i <= Math.floor(q[2] / RASTER); i++) for (let j = Math.floor(q[1] / RASTER); j <= Math.floor(q[3] / RASTER); j++) {
    const k = i * 10000 + j; if (!R.has(k)) R.set(k, []); R.get(k).push(q);
  }
}
// Alle Hindernisse im Umkreis r um die Stelle x/z (ein Rechteck kann doppelt vorkommen – das macht nichts)
function nahe(x, z, r) {
  if (!welt.raster) return welt.lose;
  let l = welt.lose;
  for (let i = Math.floor((x - r) / RASTER); i <= Math.floor((x + r) / RASTER); i++) for (let j = Math.floor((z - r) / RASTER); j <= Math.floor((z + r) / RASTER); j++) {
    const b = welt.raster.get(i * 10000 + j); if (b) l = l.concat(b);
  }
  return l;
}
// wagen = true: Dein Streifenwagen fährt. Dann gibt ein anderes Auto nach und lässt sich wegschieben, statt dich festzuhalten.
const SCHUB = 0.78, SCHUB_WEIT = 6;      // so viel vom Stoß bekommt das andere Auto ab · so weit lässt es sich höchstens verschieben (Meter)
function parkSchub(q, dx, dz) {
  const p = q.park; p.x += dx; p.z += dz; p.weg = (p.weg || 0) + Math.hypot(dx, dz);
  q[0] += dx; q[2] += dx; q[1] += dz; q[3] += dz; if (q.o) { q.o.x += dx; q.o.z += dz; }
  welt.stadt.parkBewegt(p);
}
// Der Streifenwagen ist auch lang und schmal: zwei Kreise von je 1 m, einer vorn, einer hinten. So bleibt er seitlich nicht so leicht hängen.
function schiebWagen(x, z, h) {
  for (const k of [1.25, -1.25]) {
    const cx = x + Math.sin(h) * k, cz = z + Math.cos(h) * k, [nx, nz] = schieben(cx, cz, 1.0, true);
    x += nx - cx; z += nz - cz;
  }
  return [x, z];
}
function schieben(x, z, r, wagen = false) {
  const imWeg = nahe(x, z, r + 2);
  // Die fahrenden Autos sind auch im Weg (als Kreise).
  if (verkehr && welt.stadt) for (const c of verkehr.autos) {
    if (!c.da) continue;
    if (Math.abs(x - c.x) > 5 || Math.abs(z - c.z) > 5) continue;
    // Ein Auto ist lang und schmal: Wir rechnen es als zwei Kreise hintereinander (vorn und hinten).
    for (const k of [1.2, -1.2]) {
      const dx = x - (c.x + Math.sin(c.h) * k), dz = z - (c.z + Math.cos(c.h) * k), d = Math.hypot(dx, dz), min = r + 0.95;
      if (d >= min || d < 0.001) continue;
      const tief = min - d, nx = dx / d, nz = dz / d, s = wagen && Math.hypot(c.ox || 0, c.oz || 0) < SCHUB_WEIT ? SCHUB : 0;
      c.ox = (c.ox || 0) - nx * tief * s; c.oz = (c.oz || 0) - nz * tief * s; c.x -= nx * tief * s; c.z -= nz * tief * s;
      x += nx * tief * (1 - s); z += nz * tief * (1 - s);
    }
  }
  // Fußgänger: Durch Menschen fährt man nicht hindurch – der Wagen bleibt vor ihnen stehen.
  if (wagen && verkehr && welt.stadt) for (const m of verkehr.leute) {
    if (!m.da) continue;
    const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz), min = r + 0.35;
    if (d < min && d > 0.001) { x = m.x + dx / d * min; z = m.z + dz / d * min; }
  }
  for (const G of gaeste) {       // Rettungswagen und die zweite Streife stehen auch im Weg
    const dx = x - G.x, dz = z - G.z, d = Math.hypot(dx, dz), min = r + 1.4;
    if (d < min && d > 0.001) { x = G.x + dx / d * min; z = G.z + dz / d * min; }
  }
  if (welt.stadt && Z.park) for (const k of [1.2, -1.2]) {       // dein zweites Auto, das gerade geparkt steht (zwei Kreise: vorn und hinten)
    const cx = Z.park.x + Math.sin(Z.park.h) * k, cz = Z.park.z + Math.cos(Z.park.h) * k, dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), min = r + 0.95;
    if (d < min && d > 0.001) { x = cx + dx / d * min; z = cz + dz / d * min; }
  }
  if (fluchtwagen.visible && welt.stadt) {       // der Fluchtwagen auch
    const dx = x - fluchtwagen.position.x, dz = z - fluchtwagen.position.z, d = Math.hypot(dx, dz), min = r + 1.3;
    if (d < min && d > 0.001) { x = fluchtwagen.position.x + dx / d * min; z = fluchtwagen.position.z + dz / d * min; }
  }
  for (let runde = 0; runde < 2; runde++) for (const q of imWeg) {
    // Steht das Hindernis schräg (q.o), rechnen wir kurz so, als stünde es gerade: Die Stelle wird in "seine" Richtung gedreht und danach zurück.
    const o = q.o, R = o ? [-o.hb, -o.ht, o.hb, o.ht] : q;
    let px = x, pz = z;
    if (o) { px = (x - o.x) * o.c - (z - o.z) * o.s; pz = (x - o.x) * o.s + (z - o.z) * o.c; }
    const nx = Math.max(R[0], Math.min(px, R[2])), nz = Math.max(R[1], Math.min(pz, R[3]));
    let dx = px - nx, dz = pz - nz; const d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 0.0001) { px = nx + dx / d * r; pz = nz + dz / d * r; }
    else {   // mitten im Rechteck: zur nächsten Kante hinaus
      const l = px - R[0], re = R[2] - px, ob = pz - R[1], u = R[3] - pz, m = Math.min(l, re, ob, u);
      if (m === l) px = R[0] - r; else if (m === re) px = R[2] + r; else if (m === ob) pz = R[1] - r; else pz = R[3] + r;
    }
    let wx = px, wz = pz; if (o) { wx = o.x + px * o.c + pz * o.s; wz = o.z - px * o.s + pz * o.c; }
    if (wagen && q.park && (q.park.weg || 0) < SCHUB_WEIT) { parkSchub(q, (x - wx) * SCHUB, (z - wz) * SCHUB); x += (wx - x) * (1 - SCHUB); z += (wz - z) * (1 - SCHUB); }
    else { x = wx; z = wz; }
  }
  const G = ORTE[Z.ort].gross;
  return [Math.max(G[0] + r, Math.min(G[2] - r, x)), Math.max(G[1] + r, Math.min(G[3] - r, z))];
}

// ------------------------------------------------------------------ Wegsuche für das Tippen
// Der Ort wird in kleine Kästchen geteilt (frei oder zu). Gesucht wird der kürzeste Weg von Kästchen zu Kästchen
// um alle Hindernisse herum (das Verfahren heißt A*). Drinnen sind die Kästchen 0,5 m groß, in der Stadt 1 m.
let gitter = null;
function gitterBauen(zx, zz) {
  // In der großen Stadt wird nur ein Fenster von 180 m rund um die Figur in Kästchen geteilt (sonst wären es Millionen).
  // Rund um die Polizeiwache sind die Kästchen fein wie drinnen (sonst käme man durch keine Tür), dafür ist das Fenster kleiner.
  const fein = !!welt.stadt && (inWache(spieler.x, spieler.z, 6) || inMuseum(spieler.x, spieler.z, 6) || !!amLaden(spieler.x, spieler.z, 6) || amWohnhaus(spieler.x, spieler.z, 6)
    || (zx !== undefined && !!amLaden(zx, zz) && Math.hypot(zx - spieler.x, zz - spieler.z) < 45));       // auch wenn das Ziel in einem Laden liegt (z. B. vom Schließfach zum Kiosk)
  const O = ORTE[Z.ort].gross, k = ORTE[Z.ort].draussen && !fein ? 1 : 0.5, r = 0.48, F = fein ? 56 : 90;
  const G = welt.raster ? [Math.max(O[0], Math.floor(spieler.x) - F), Math.max(O[1], Math.floor(spieler.z) - F), Math.min(O[2], Math.floor(spieler.x) + F), Math.min(O[3], Math.floor(spieler.z) + F)] : O;
  const nx = Math.ceil((G[2] - G[0]) / k), nz = Math.ceil((G[3] - G[1]) / k), zu = new Uint8Array(nx * nz);
  for (const q of nahe(spieler.x, spieler.z, F + 4)) {
    if (q.durchgang) continue;
    const i1 = Math.max(0, Math.floor((q[0] - r - G[0]) / k)), i2 = Math.min(nx - 1, Math.floor((q[2] + r - G[0]) / k));
    const j1 = Math.max(0, Math.floor((q[1] - r - G[1]) / k)), j2 = Math.min(nz - 1, Math.floor((q[3] + r - G[1]) / k));
    for (let j = j1; j <= j2; j++) for (let i = i1; i <= i2; i++) {
      const x = G[0] + (i + 0.5) * k, z = G[1] + (j + 0.5) * k;
      if (q.o ? imHindernis(x, z, q, r) : Math.hypot(x - Math.max(q[0], Math.min(x, q[2])), z - Math.max(q[1], Math.min(z, q[3]))) < r) zu[j * nx + i] = 1;
    }
  }
  gitter = { G, k, nx, nz, zu };
}
// nahe = so viele Meter darf der Weg vor dem Ziel enden, wenn es selbst nicht zu erreichen ist (jemand steht hinter einem Tresen). Gesucht wird trotzdem nur einmal.
function wegSuchen(sx, sz, zx, zz, nahe = 0) {
  if (!gitter || welt.raster) gitterBauen(zx, zz);
  const { G, k, nx, nz, zu } = gitter;
  const zelle = (x, z) => [Math.max(0, Math.min(nx - 1, Math.floor((x - G[0]) / k))), Math.max(0, Math.min(nz - 1, Math.floor((z - G[1]) / k)))];
  // Ist das Kästchen zu (z. B. mitten im Spind), das nächste freie in der Nähe nehmen.
  const frei = (i0, j0, nahX, nahZ) => {
    if (!zu[j0 * nx + i0]) return [i0, j0];
    let best = null, bd = 1e9;
    for (let j = Math.max(0, j0 - 8); j <= Math.min(nz - 1, j0 + 8); j++) for (let i = Math.max(0, i0 - 8); i <= Math.min(nx - 1, i0 + 8); i++) {
      if (zu[j * nx + i]) continue;
      const d = Math.hypot(i - i0, j - j0) + 0.3 * Math.hypot(G[0] + (i + 0.5) * k - nahX, G[1] + (j + 0.5) * k - nahZ) / k;
      if (d < bd) { bd = d; best = [i, j]; }
    }
    return best;
  };
  const a = frei(...zelle(sx, sz), sx, sz), b = frei(...zelle(zx, zz), sx, sz);
  if (!a || !b) return null;
  const start = a[1] * nx + a[0], ziel = b[1] * nx + b[0];
  const kosten = new Float32Array(nx * nz).fill(1e9), von = new Int32Array(nx * nz).fill(-1), offen = [start], zuEnde = new Uint8Array(nx * nz);
  kosten[start] = 0;
  const rest = n => Math.hypot(n % nx - b[0], Math.floor(n / nx) - b[1]);
  for (let runden = 0; offen.length && runden < 60000; runden++) {
    let bi = 0; for (let i = 1; i < offen.length; i++) if (kosten[offen[i]] + rest(offen[i]) < kosten[offen[bi]] + rest(offen[bi])) bi = i;
    const n = offen.splice(bi, 1)[0];
    if (n === ziel) break;
    if (zuEnde[n]) continue; zuEnde[n] = 1;
    const i = n % nx, j = Math.floor(n / nx);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = i + di, jj = j + dj;
      if ((!di && !dj) || ii < 0 || jj < 0 || ii >= nx || jj >= nz || zu[jj * nx + ii]) continue;
      if (di && dj && (zu[j * nx + ii] || zu[jj * nx + i])) continue;       // nicht schräg um eine Ecke schneiden
      const m = jj * nx + ii, c = kosten[n] + (di && dj ? 1.414 : 1);
      if (c < kosten[m]) { kosten[m] = c; von[m] = n; offen.push(m); }
    }
  }
  let ende = ziel;
  if (ziel !== start && von[ziel] < 0) {
    if (!nahe) return null;
    // Das Ziel ist nicht zu erreichen: das erreichte Kästchen nehmen, das ihm am nächsten liegt
    let bd = nahe / k; ende = -1;
    for (let n = 0; n < kosten.length; n++) if (kosten[n] < 1e9 && rest(n) < bd) { bd = rest(n); ende = n; }
    if (ende < 0) return null;
  }
  const weg = [];
  for (let n = ende; n !== start && n >= 0; n = von[n]) weg.unshift([G[0] + (n % nx + 0.5) * k, G[1] + (Math.floor(n / nx) + 0.5) * k]);
  if (ende === ziel && !zu[zelle(zx, zz)[1] * nx + zelle(zx, zz)[0]]) weg.push([zx, zz]);       // das letzte Stück genau zur getippten Stelle
  return weg;
}

// ------------------------------------------------------------------ Ein Schritt des Spiels (dt = vergangene Sekunden)
let schimpfZeit = 0, zuSchnellZeit = 0, rummsZeit = 0, zeit = 0;

function zuFuss(dt) {
  if (spieler.liegt) return imBett();
  if (sofa) return aufSofa();
  let vx = (tasten.rechts ? 1 : 0) - (tasten.links ? 1 : 0), vz = (tasten.runter ? 1 : 0) - (tasten.hoch ? 1 : 0);
  if (vx || vz) {       // mit den Tasten läuft man in Bildschirm-Richtung: "hoch" ist von der Kamera weg, auch wenn sie gedreht ist
    spieler.tap = null;
    const c = Math.cos(kam.w), si = Math.sin(kam.w); [vx, vz] = [vx * c + vz * si, -vx * si + vz * c];
  } else if (laufAktiv() && lauf.finger && fingerZiel(lauf.finger)) {       // Verfolgung: Solange der Finger auf dem Boden liegt, rennt Kim dorthin
    spieler.tap = null; vx = treffer.x - spieler.x; vz = treffer.z - spieler.z; if (Math.hypot(vx, vz) < 0.7) vx = vz = 0;
  } else if (spieler.tap) {
    const t = spieler.tap;
    if (t.obj && nahGenug(t.obj)) { spieler.tap = null; benutze(t.obj); return; }
    while (t.weg.length && abstand(spieler.x, spieler.z, t.weg[0][0], t.weg[0][1]) < 0.3) t.weg.shift();
    if (!t.weg.length || (t.zeit += dt) > 60) spieler.tap = null;
    else { const dx = t.weg[0][0] - spieler.x, dz = t.weg[0][1] - spieler.z, d = Math.hypot(dx, dz); vx = dx / d; vz = dz / d; }
  }
  const imHaus = !!welt.stadt && imWohnhaus(spieler.x, spieler.z);       // im Treppenhaus und in der Wohnung geht Kim langsamer (WOHN_TEMPO)
  const n = Math.hypot(vx, vz), tempo = (imHaus ? WOHN_TEMPO : laufAktiv() ? JAGD_TEMPO : schleichAktiv() ? (schleich.folgt ? BESCHATT.SCHATTEN_TEMPO : SCHLEICH.SCHLEICH_TEMPO) : ORTE[Z.ort].tempo || LAUF_TEMPO) * (lauf ? lauf.H.kimMal : 1);       // drinnen langsamer; wer bei einer Verfolgung stolpert, ist kurz langsamer
  spieler.tempo = n ? tempo : 0;
  if (!n) return;
  spieler.h = Math.atan2(vx, vz);
  const ax = spieler.x, az = spieler.z;
  [spieler.x, spieler.z] = schieben(spieler.x + vx / n * tempo * dt, spieler.z + vz / n * tempo * dt, ORTE[Z.ort].tempo || imHaus ? 0.3 : 0.4);
  if (spieler.tap && abstand(ax, az, spieler.x, spieler.z) < tempo * dt * 0.2) spieler.tap.zeit += dt * 40;   // hängt fest: bald aufgeben
}

function fahren(dt) {
  const a = Z.auto;
  const max = Z.blaulicht ? V_MAX_BLAU : V_MAX;
  // Lenken: mit den Tasten ganz oder gar nicht – oder das iPad wie ein Lenkrad drehen (dann geht es auch fein)
  const fein = neigung.an && neigung.signal, lenk = fein ? neigung.lenk : (tasten.links ? 1 : 0) - (tasten.rechts ? 1 : 0);
  const vorher = a.v;
  // Die Fahrphysik rückt den Wagen weiter (Motor, Bremse, Reifen, Schleuderschutz – siehe js/fahrphysik.js) …
  FAHR.schritt(a, { gas: tasten.hoch ? 1 : 0, brems: tasten.runter ? 1 : 0, lenk, fein, hand: !!tasten.hand }, dt, max);       // hand = Handbremse (Leertaste): Die Hinterräder blockieren, in der Kurve kommt das Heck
  blinkerSchritt(dt, a);
  // … und hier wird geprüft, ob dort etwas im Weg steht. Dann rutscht der Wagen am Hindernis entlang und dreht sich ein Stück mit.
  const zx = a.x, zz = a.z, [nx, nz] = schiebWagen(zx, zz, a.h);
  if (abstand(zx, zz, nx, nz) > 0.02 && dt > 0) {
    const hart = FAHR.stoss(a, zx, zz, nx, nz, dt);
    if (Math.abs(vorher) > 5 && hart > 2.5 && zeit > rummsZeit) { rummsZeit = zeit + 4; KLANG.spiel('rumms');
      // Bei einer Verfolgung kostet ein Rumms keinen Punkt – aber den Bonus für sauberes Fahren gibt es dann nicht mehr.
      // (Das gilt, bis die Festnahme beginnt – auch auf den letzten Metern, wenn der Fluchtwagen schon steht.)
      if (jagd && Z.flags[jagd.J.los] && !Z.flags[jagd.J.fertig]) { jagd.rumms++; UI.toast('Rumms! Otto: „Ruhig bleiben, Kim!“'); } else if (Z.eil) { Z.eil.rumms++; UI.toast('Rumms! Otto: „Die Kühlbox, Kim!“'); }
      else if (rummsFahrt < RUMMS_MAX) { rummsFahrt++; S.punkte(-1, 'Rumms! Vorsichtig fahren'); } else UI.toast('Rumms! Vorsichtig fahren');
    }
  } else { a.x = nx; a.z = nz; }
  a.lenk = a.lenkWinkel / 0.45;       // für die Vorderräder im Bild (autoRaeder)
  const kmh = Math.abs(a.v) * 3.6;
  zuSchnellZeit = (!Z.blaulicht && kmh > ZU_SCHNELL) ? zuSchnellZeit + dt : 0;
  if (zuSchnellZeit > 1.5 && zeit > schimpfZeit) { schimpfZeit = zeit + 15; S.punkte(-1, Z.privat ? 'In der Stadt gilt 50 – auch nach Feierabend!' : 'Otto: „In der Stadt gilt 50!“'); }
  spieler.x = a.x; spieler.z = a.z;
  UI.tacho(kmh);
}

// ---- Blinker (seit 11.12.2026): Taste , = links, Taste . = rechts, noch einmal = aus. Nach dem Abbiegen geht er von selbst aus.
const BLINK_TAKT = 0.38;         // so lange ist der Blinker an und dann wieder aus (Sekunden)
const BLINK_KURVE = 0.9;         // so weit muss sich der Wagen gedreht haben (rad, gut 50 Grad), damit es als Abbiegen zählt
const blinker = { seite: 0, zeit: 0, h0: 0, durch: false, gerade: 0, an: false };       // seite: 1 = links, −1 = rechts, 0 = aus
function blinkerSetzen(seite) {
  blinker.seite = blinker.seite === seite ? 0 : seite; blinker.zeit = 0; blinker.h0 = Z.auto.h; blinker.durch = false; blinker.gerade = 0; blinker.an = false;
  UI.blinker(blinker.seite, !!blinker.seite);
}
function blinkerSchritt(dt, a) {
  if (!blinker.seite) return;
  blinker.zeit += dt;
  const an = Math.floor(blinker.zeit / BLINK_TAKT) % 2 === 0;
  if (an !== blinker.an) { blinker.an = an; KLANG.tick(an); UI.blinker(blinker.seite, an); }
  // Abgebogen und das Lenkrad steht wieder gerade? Dann geht der Blinker aus, wie im echten Auto.
  if (Math.abs(a.h - blinker.h0) > BLINK_KURVE) blinker.durch = true;
  blinker.gerade = blinker.durch && Math.abs(a.lenkWinkel || 0) < 0.06 ? blinker.gerade + dt : 0;
  if (blinker.gerade > 0.5 || blinker.zeit > 60) blinkerSetzen(blinker.seite);
}

// Wo auf dem Boden liegt der Finger? Das Ergebnis steht in "treffer".
function fingerZiel(f) { ebene.constant = -kimY; strahl.setFromCamera(new THREE.Vector2(f.x / innerWidth * 2 - 1, -(f.y / innerHeight) * 2 + 1), kamera); return !!strahl.ray.intersectPlane(ebene, treffer); }

// Deine Spur: alle 0,6 m ein Punkt, die letzten 60. Wer dir nachläuft, nimmt sie, wenn der gerade Weg versperrt ist.
const spur = [];
function spurLegen() { if (Z.imAuto) { spur.length = 0; return; } const l = spur[spur.length - 1]; if (!l || abstand(l[0], l[1], spieler.x, spieler.z) > 0.6) { spur.push([spieler.x, spieler.z]); if (spur.length > 60) spur.shift(); } }
// Ist der gerade Weg von a nach b frei? Alle 0,4 m wird geprüft, ob dort etwas im Weg steht.
function wegFrei(ax, az, bx, bz) { const d = abstand(ax, az, bx, bz), n = Math.max(1, Math.ceil(d / 0.4)); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, [nx, nz] = schieben(x, z, 0.22); if (abstand(nx, nz, x, z) > 0.03) return false; } return true; }
const FUEHR_TEMPO = 1.5;      // so schnell geht jemand, den die Geschichte führt (m/s)
function ottoFolgt(dt) {
  spurLegen();
  for (const o of welt.objekte) {
    if ((!o.def.folgt && !o.fuehrt) || Z.imAuto || !o.da) continue;       // auch wer dir nicht nachläuft, kann von der Geschichte geführt werden
    if (o.fuehrt) {       // die Geschichte führt diese Person gerade einen Weg entlang (S.fuehre)
      const F = o.fuehrt, p = F.weg[F.i], t = F.tempo || FUEHR_TEMPO;
      if (p) { const dx = p[0] - o.x, dz = p[1] - o.z, d = Math.hypot(dx, dz), weg = t * dt;
        if (d <= weg) { o.x = p[0]; o.z = p[1]; if (++F.i >= F.weg.length && F.fertig) { F.fertig(); F.fertig = null;
          const L = o.def.look; if (L && L.arbeit && abstand(o.x, o.z, o.def.x, o.def.z) < 0.1) { o.mesh.rotation.y = o.def.h; polizistSitz(o.mesh, L.arbeit, L.sitzHoch); } } }       // wieder am eigenen Stuhl: hinsetzen
        else { o.x += dx / d * weg; o.z += dz / d * weg; o.mesh.rotation.y = Math.atan2(dx, dz); } }
      else if (F.los && abstand(spieler.x, spieler.z, o.x, o.z) < 2.5) o.fuehrt = null;       // am Ziel gewartet, bis du da bist: jetzt läuft sie dir wieder nach
      o.mesh.position.set(o.x, hoehe(o.x, o.z), o.z); o.mesh.userData.selbst = true; figurBewegen(o.mesh, dt, p ? t : 0); o.geht = !!p; continue;
    }
    if (lauf && !lauf.H.vorlauf && lauf.ottoWeg) {       // Verfolgung zu Fuß: Otto läuft zu seiner Stelle und schneidet den Weg ab – oder bleibt beim Wagen
      const p = lauf.ottoWeg[0]; let t = 0;
      if (p) { const dx = p[0] - o.x, dz = p[1] - o.z, d = Math.hypot(dx, dz), weit = OTTO_RENNT * dt; t = OTTO_RENNT;
        if (d <= weit) { o.x = p[0]; o.z = p[1]; lauf.ottoWeg.shift(); } else { o.x += dx / d * weit; o.z += dz / d * weit; o.mesh.rotation.y = Math.atan2(dx, dz); } }
      else o.mesh.rotation.y = Math.atan2(lauf.o.x - o.x, lauf.o.z - o.z);
      o.mesh.position.set(o.x, hoehe(o.x, o.z), o.z); o.mesh.userData.selbst = true; figurBewegen(o.mesh, dt, t); o.geht = true; continue;
    }
    const seite = o.def.seite !== undefined ? o.def.seite : o.def.hund ? -0.9 : 0.9;       // Otto geht links hinter dir, Lotte rechts (eine Kollegin kann ihren Platz selbst nennen)
    const hinter = o.def.hinten !== undefined ? o.def.hinten : 1.4;
    let zx = spieler.x - Math.sin(spieler.h) * hinter + Math.cos(spieler.h) * seite, zz = spieler.z - Math.cos(spieler.h) * hinter - Math.sin(spieler.h) * seite;
    // Kristian (11.12.2026): „Otto soll auch nicht immer hinterherrennen bis zur Umkleide. Wartet draußen.“
    // Bist du in der Umkleide oder im Waschraum der Wache, bleibt dein Begleiter im Flur neben der Tür stehen.
    const wx = spieler.x - WACHE_X, wz = spieler.z - WACHE_Z;
    if (wx > -21 && wx < -5 && wz > -10 && wz < -0.1) { zx = WACHE_X - 6.2 + (seite < 0 ? 1.1 : 0); zz = WACHE_Z + 1.7; }
    const weit = abstand(zx, zz, o.x, o.z);
    // Geht der gerade Weg durch einen Stand, eine Wand oder ein Auto? Dann läuft er dir auf deiner eigenen Spur nach – da warst du ja schon.
    // (Nachgesehen wird nur fünfmal in der Sekunde, das reicht und kostet fast nichts.)
    if (weit <= 25 && weit > 1.2) {
      if (!(o.spurBis > zeit)) { o.spurBis = zeit + 0.2; o.spurZiel = null;
        if (!wegFrei(o.x, o.z, zx, zz)) for (let i = spur.length - 1; i >= 0; i--) {       // der jüngste Punkt deiner Spur, zu dem der Weg frei ist
          if (abstand(spur[i][0], spur[i][1], o.x, o.z) < 0.5) break;
          if (wegFrei(o.x, o.z, spur[i][0], spur[i][1])) { o.spurZiel = spur[i]; break; } } }
      if (o.spurZiel) { if (abstand(o.spurZiel[0], o.spurZiel[1], o.x, o.z) < 0.3) o.spurBis = 0; else { zx = o.spurZiel[0]; zz = o.spurZiel[1]; } }
    } else o.spurZiel = null;
    const dx = zx - o.x, dz = zz - o.z, d = Math.hypot(dx, dz);
    const tempo = weit > 70 ? 40 : weit > 1.2 && d > 0.05 ? LAUF_TEMPO * 1.05 : 0;      // viel zu weit weg: hinterherspringen (nach einer Verfolgung kommt Otto angelaufen)
    if (tempo) { o.x += dx / d * Math.min(d, tempo * dt); o.z += dz / d * Math.min(d, tempo * dt); o.mesh.rotation.y = Math.atan2(dx, dz);
      if (weit <= 70) { const [nx, nz] = schieben(o.x, o.z, 0.25); if (abstand(nx, nz, o.x, o.z) < 0.6) { o.x = nx; o.z = nz; } } }       // und zur Sicherheit: nie in etwas hinein
    o.mesh.position.set(o.x, hoehe(o.x, o.z), o.z);
    o.mesh.userData.selbst = true; figurBewegen(o.mesh, dt, tempo ? 4 : 0); o.geht = !!tempo;
  }
}

// Kollegen auf ihrer Runde: Sie gehen von Punkt zu Punkt (runde in daten.js), bleiben an manchen Punkten eine Weile stehen
// und halten an, wenn du dicht vor ihnen stehst oder mit ihnen redest.
const RUNDE_TEMPO = 1.25, RUNDE_HALT = 1.5, RUNDE_GEDULD = 3.5, RUNDE_AUFSTEHEN = 0.9;       // so schnell gehen sie (m/s) · so nah (Meter) bleiben sie für dich stehen
const STUHL_WEG = 0.55, STUHL_TEMPO = 1.6;       // so weit (Meter) rollt ein Stuhl vom Tisch zurück, wenn niemand darauf sitzt · so schnell rollt er
const stuhlBei = (x, z) => (welt.rollt || []).find(s => abstand(x, z, s.x, s.z) < 0.5);
function rundenSchritt(dt) {
  // Die Stühle der Kollegen: frei = ein Stück vom Tisch weggerollt und leicht verdreht, besetzt = am Tisch
  for (const s of welt.rollt || []) { s.aus += Math.max(-dt * STUHL_TEMPO, Math.min(dt * STUHL_TEMPO, s.soll - s.aus)); const t = s.aus * s.aus * (3 - 2 * s.aus);
    s.mesh.position.set(s.x - Math.sin(s.dreh) * STUHL_WEG * t, 0, s.z - Math.cos(s.dreh) * STUHL_WEG * t); s.mesh.rotation.y = s.dreh + t * 0.4; s.soll = 1; }
  for (const o of welt.objekte) {
    const R = o.def.runde; if (!R || !o.da || o.ruht || o.typ !== 'leut' || o.rennt) continue;       // wer gerade wegrennt (Verfolgung), geht keine Runde
    if (o.ri === undefined) { o.x = o.def.x; o.z = o.def.z; o.ri = 1 % R.length; o.warte = R[0][2] || 0; if (R[0][3] !== undefined) { o.mesh.rotation.y = R[0][3]; o.mesh.userData.grund = R[0][3]; }
      if (R[0][4]) { o.sitzt = R[0][4]; polizistSitz(o.mesh, R[0][4]); } o.tut = R[0][5] || null; }
    const beiDir = !Z.imAuto && abstand(spieler.x, spieler.z, o.x, o.z) < RUNDE_HALT, redet = beschaeftigt && o.def === aktiv;
    // Stehst du im Weg, wartet der Kollege höchstens RUNDE_GEDULD Sekunden und geht dann an dir vorbei.
    o.halt = beiDir ? (o.halt || 0) + dt : 0;
    if (o.warte > 0 || (beiDir && o.halt < RUNDE_GEDULD) || redet) { if (!beiDir && !redet) o.warte -= dt; o.geht = false; o.mesh.userData.selbst = false;
      // Sechste Angabe am Punkt der Runde = was die Person dort im Stehen tut ('fegen', 'schreiben' …). Redest du mit ihr, hört sie auf.
      if (o.tut && redet && o.tutAn) { polizistTu(o.mesh, null); o.tutAn = false; }
      else if (o.tut && !redet && !beschaeftigt && (!o.tutAn || polizistTutGerade(o.mesh) !== o.tut)) { polizistTu(o.mesh, o.tut, {}); o.tutAn = true; }
      if (o.sitzt) { const st = stuhlBei(o.x, o.z); if (st) st.soll = 0; const w = Math.atan2(Math.sin(o.mesh.userData.grund - o.mesh.rotation.y), Math.cos(o.mesh.userData.grund - o.mesh.rotation.y)); if (Math.abs(w) < 0.25) polizistSitz(o.mesh, o.sitzt); }       // erst zum Tisch drehen, dann hinsetzen
      continue; }
    if (o.sitzt) { o.sitzt = false; polizistSitz(o.mesh, null); o.warte = RUNDE_AUFSTEHEN; continue; }       // die Arbeit ist getan: erst aufstehen, dann losgehen
    const [zx, zz, pause, blick] = R[o.ri], dx = zx - o.x, dz = zz - o.z, d = Math.hypot(dx, dz), weg = RUNDE_TEMPO * dt;
    if (d <= weg) { o.x = zx; o.z = zz; o.ri = (o.ri + 1) % R.length; if (pause) { o.warte = pause * (0.8 + Math.random() * 0.5); if (blick !== undefined) o.mesh.userData.grund = blick; o.sitzt = R[(o.ri + R.length - 1) % R.length][4] || false; }
      const neu = pause ? R[(o.ri + R.length - 1) % R.length][5] || null : null; if (o.tutAn && neu !== o.tut) { polizistTu(o.mesh, null); o.tutAn = false; } o.tut = neu; }
    else { o.x += dx / d * weg; o.z += dz / d * weg; if (o.tutAn) { polizistTu(o.mesh, null); o.tutAn = false; }
      let w = Math.atan2(dx, dz) - o.mesh.rotation.y; while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; o.mesh.rotation.y += w * Math.min(1, dt * 7); }
    o.mesh.position.set(o.x, hoehe(o.x, o.z), o.z); o.mesh.userData.selbst = true; figurBewegen(o.mesh, dt, RUNDE_TEMPO); o.geht = true;
  }
}

// Türen, Spind und Schrank: jedes Bild ein Stück weiter auf oder zu. Türen in den Wänden gehen von selbst auf, wenn du oder Otto davorstehen.
function klappenSchritt(dt) {
  for (const k of Object.values(welt.klappen)) {
    // offen: 'alarm' = diese Tür steht ab dem Merker offen (die Museumstür nach dem Alarm), zu: 'k2' = ab diesem Merker ist sie wieder zu (Kapitel 2: Museum geschlossen)
    const wiederZu = k.obj && k.obj.def.zu && Z.flags[k.obj.def.zu];
    const offen = k.obj && k.obj.def.offen && Z.flags[k.obj.def.offen] && !wiederZu;
    if (wiederZu && !k.wartet) k.soll = 0;
    if (k.tuer) {       // die Türen im Haus Fleetufer 7: gehen von selbst auf, wenn du davorstehst – außer sie sind gerade abgeschlossen (sperre)
      const zu = k.tuer.sperre(Z.flags), o = k.obj;
      if (o.fest && !!o.fest.durchgang !== !zu) { o.fest.durchgang = !zu; gitter = null; }       // abgeschlossen: Die Wegsuche geht nicht hindurch
      const ich = !Z.imAuto && abstand(spieler.x, spieler.z, k.tuer.x, k.tuer.z) < k.tuer.r && Math.abs(hoehe(spieler.x, spieler.z) - k.tuer.stock) < 1.5;
      const soll = !zu && ich ? 1 : 0;
      if (!k.wartet) { if (soll && !k.soll) KLANG.spiel('tuer', 0.35); k.soll = soll; }
    }
    else if (wachFern && !k.wartet && !offen && !(k.auto && k.auto.stock !== undefined)) continue;       // (die Zimmertüren der Wohnung liegen weit weg von der Wache und müssen trotzdem aufgehen)       // weit weg von der Wache bewegt sich dort nichts – nur Türen, die die Geschichte gerade öffnet (Haustür) oder die offen stehen
    if (k.auto) {
      const oben = k.auto.stock;       // Tür im zweiten Stock: Wer unten im Hausflur steht, öffnet sie nicht
      const nah = (x, z) => abstand(x, z, k.auto.x, k.auto.z) < k.auto.r && (oben === undefined || Math.abs(hoehe(x, z) - oben) < 1.5);
      // Das Schiebetor (k.auto.wagen) geht nur für dich auf – zu Fuß oder im Wagen. Türen öffnen auch die Kollegen.
      const ich = nah(spieler.x, spieler.z), soll = ich || (!k.auto.wagen && (welt.objekte.some(o => (o.def.folgt || o.def.runde || o.fuehrt || (schleich && schleich.o === o)) && o.da && o.x !== undefined && nah(o.x, o.z)) || gaeste.some(G => G.arbeit && G.steht && G.leute.some(c => c.g.visible && nah(c.x, c.z))))) ? 1 : 0;
      if (soll && !k.soll) KLANG.spiel('tuer', ich ? 0.35 : 0.12);       // öffnet ein Kollege die Tür, hört man es nur leise
      k.soll = soll;
    }
    if (offen && !k.wartet) k.soll = 1;
    const tempo = k.tempo || 2.6;
    k.ist += Math.max(-dt * tempo, Math.min(dt * tempo, k.soll - k.ist));
    const t = k.ist * k.ist * (3 - 2 * k.ist);       // weich anfahren und abbremsen
    if (k.schieb) {       // das Schiebetor rollt zur Seite. Ist es mehr als halb offen, steht es nicht mehr im Weg.
      k.obj.mesh.position.x = k.x0 + k.schieb * t;
      if ((k.ist > 0.55) !== !!k.obj.offen) { k.obj.offen = k.ist > 0.55; loseNeu(); }
    }
    for (const e of k.teile) e.teil.rotation.y = e.zu + (e.auf - e.zu) * t;
    // Eine Tür mit Hindernis (fest) steht nur im Weg, solange sie zu ist (die Museumstür)
    if (!k.schieb && k.obj && k.obj.fest && (k.ist > 0.55) !== !!k.obj.offen) { k.obj.offen = k.ist > 0.55; loseNeu(); }
    if (k.wartet && Math.abs(k.ist - k.soll) < 0.02) { const f = k.wartet; k.wartet = null; f(); }
  }
}
// Die Leute stehen nicht steif herum: Sie atmen, drehen sich zu dir, wenn du nah bist, und reden mit den Händen.
function leuteLeben(dt) {
  // Der Mund bewegt sich, solange die Stimme zu hören ist (ohne Stimme so lange, wie man den Satz etwa lesen würde). Im Bett hat Kim die Augen zu, bis er nach dem Wecker greift.
  const laut = !!KLANG.stimmeStand().spricht || zeit < redeBis, ku = kim.userData;
  ku.redet = sprecher === 'Kim' && laut; ku.schlaeft = spieler.liegt && !sofa && !(ku.tuOpt && ku.tuOpt.greif);
  for (const o of welt.objekte) {
    if (o.typ !== 'leut' || o.def.hund || !o.da || o.ruht) continue;
    const x = o.x ?? o.def.x, z = o.z ?? o.def.z, weit = abstand(spieler.x, spieler.z, x, z);
    const spricht = !!sprecher && (o.def.name.startsWith(sprecher) || (o.def === aktiv && sprecher !== 'Kim' && !sprecher.startsWith('Otto') && !sprecher.startsWith('Leitstelle')));
    o.mesh.userData.redet = spricht && laut;
    // Rennt gerade weg: bewegt sich schon selbst. Ist er gefasst (die Verfolgung ist vorbei), lebt er hier weiter (sonst wäre er eingefroren und die Handschellen gingen nicht zu).
    if (o.rennt) { if (!lauf && !schleich && o.mesh.userData.mixer) polizistBewegen(o.mesh, dt, 0); continue; }
    if ((o.def.folgt || o.def.runde) && o.geht) continue;       // Otto oder ein Kollege läuft gerade: Dann schwingen Arme und Beine schon
    figurLeben(o.mesh, dt, zeit, spricht, weit < 5 && !Z.imAuto ? Math.atan2(spieler.x - x, spieler.z - z) : o.def.folgt ? o.mesh.rotation.y : null);
  }
}

// Stellen, an denen von selbst etwas passiert. Im Auto fährt das Spiel dort einfach weiter – erst wenn man anhält, geht der Einsatz los.
const STEHT = 0.8;       // langsamer als so (m/s) gilt als angehalten
let haltHinweis = '', funkPiep = 0;
function zonen(dt) {
  const steht = !Z.imAuto || Math.abs(Z.auto.v) < STEHT;
  for (const zo of STORY.ZONEN) {
    const [zOrt, zx, zz] = stelle([zo.ort, zo.x, zo.z]);       // ort: 'wache' = eine Stelle in Wache-Maßen
    if (zOrt !== Z.ort || Z.flags['zone_' + zo.id] || (zo.wenn && !Z.flags[zo.wenn]) || (zo.bis && Z.flags[zo.bis])) continue;
    if (abstand(spieler.x, spieler.z, zx, zz) >= zo.r) continue;
    if (zo.ort === 'wohnung' && hoehe(spieler.x, spieler.z) < STOCK - 1) continue;       // Stellen in der Wohnung zählen nur oben im zweiten Stock
    if (steht) { Z.flags['zone_' + zo.id] = true; haltHinweis = ''; tu(zo.akt); return; }
    if (haltHinweis !== zo.id) { haltHinweis = zo.id; UI.toast('Du bist da. Halt an – dann geht es los.'); }
    return;
  }
  // Streife: Die Zeit läuft nur, solange man wirklich fährt. Dann piept der Funk; angenommen wird der Spruch, sobald man anhält.
  const st = Z.streife;
  if (!st || Z.ort !== 'stadt') return;
  if (!st.ruf) {
    if (Z.imAuto && Math.abs(Z.auto.v) > 3) st.rest -= dt;
    if (st.rest <= 0) { st.ruf = true; funkPiep = 0; Z.ziel = { text: '📻 Die Leitstelle ruft! Halt an und hör zu', wo: null }; anzeigen(); }
  } else if (steht && Z.imAuto) { Z.streife = null; tu(st.akt); }
  else if (zeit > funkPiep) { funkPiep = zeit + 6; KLANG.spiel('funk'); UI.toast(Z.imAuto ? '📻 Funkspruch von der Leitstelle! Halt an und hör zu.' : '📻 Im Wagen piept der Funk. Steig ein!'); }
}

// ---- Die Kamera drehen, neigen und zoomen (übernommen vom Pferdehof im Reitturnier, dort js/hof.js)
// Finger: Mit zwei Fingern drehen (links/rechts), neigen (hoch/runter) und kneifen (näher/weiter weg) – die Kamera klebt dabei an den Fingern.
//         Ein Finger, der zieht statt tippt, dreht und neigt auch (im Reitturnier ist das der Steuerknüppel – hier wird mit Tippen gelaufen).
// Maus:   rechte Taste ziehen = drehen und neigen, Mausrad = zoomen.
// Knöpfe am rechten Rand (gedrückt halten): ⟲ ⟳ drehen, ＋ － näher und weiter weg, ▲ ▼ steiler und flacher, 🔭 Übersicht von oben, 🎯 wie am Anfang.
// Tasten: Q, R drehen · + − zoomen · Bild↑ Bild↓ neigen · O Übersicht · Pos1 wie am Anfang.
// w = Drehung um die Figur (0 = Blick nach Norden), neig = steiler (+) oder flacher (−) als normal, mal = Abstand (1 = normal).
// Die Werte mit z davor sind das Ziel, die anderen laufen weich hinterher. wAuto = Drehung um den Wagen (geht beim Fahren von selbst zurück).
const kam = { innen: 0, nah: 0, nahZiel: 0, w: 0, neig: 0, mal: 1, zw: 0, zneig: 0, zmal: 1, wAuto: 0, zwAuto: 0, taste: null, zeiger: new Map(), rechts: null, zog: 0, tipp: null };
// Die Grenzen sind die vom Reitturnier: 5 m nah bis 230 m weit, fast flach (0,06) bis fast senkrecht von oben (1,5 im Bogenmaß).
// Drinnen geht es nicht ganz so weit weg und nicht ganz so flach – sonst schaut man nur gegen Wände oder ins Leere.
const KAM_NAH = 5, KAM_FERN = 230, KAM_FERN_DRINNEN = 80, KAM_FLACH = 0.06, KAM_FLACH_DRINNEN = 0.12, KAM_STEIL = 1.5;
const KAM_WEIT = { e: 1.0, d: 150, dDrinnen: 60 };       // die Übersicht (Knopf 🔭): so steil und so weit weg
const KAM_WEIT_AB = 45;        // ab so vielen Metern Abstand werden die Häuser vor der Kamera nicht mehr aufgeschnitten
// Im Haus nah hinter Kim (seit 01.12.2026, Kristian: „wenn man im Haus ist, nah hinter der Figur steuern und durch Flur und Treppenhaus
// gehen, ohne dass man von außen reinschauen muss“). Gilt in Wache, Museum, Antiquariat, Gildehaus und Kims Wohnhaus.
// Die Kamera steht dann knapp über Kopfhöhe hinter Kim und dreht sich beim Gehen von selbst hinter sie. Was zwischen Kamera und Kim
// steht (Wände, Regale), schneidet die Ebene welt.innenSchnitt weg (siehe stadtSchritt). Knopf 🎥 (Taste C) schaltet auf den Blick von oben.
const NAH_KAMERA = [2.7, 3.6];       // Höhe über dem Boden und Abstand hinter Kim (Meter)
const NAH_MIN = 2.2, NAH_MAX = 18;   // so nah und so weit darf man im Haus zoomen (18 m = Übersicht über das Haus)
const NAH_FLACH = 0.15;              // so flach darf die Kamera im Haus höchstens werden
const NAH_WINKEL = 56;               // Blickwinkel im Haus (Grad): etwas weiter, damit man im Flur genug sieht
const NAH_FOLGT = 3.2;               // so schnell dreht die Kamera beim Gehen hinter Kim (Bogenmaß je Sekunde)
const NAH_VORSCHAU = 2.6;            // die Kamera dreht sich schon in die Richtung, in die Kims Weg in so vielen Metern führt (dann schaut sie um die Ecke, nicht gegen die Wand)
const NAH_VORAUS = 1.0;              // so viele Meter vor Kim schaut die Kamera hin (dann sieht man mehr von dem, wohin man geht)
const INNEN_MERKER = 'blaulicht.innen.v1';
let innenSicht = 'nah';
try { if (localStorage.getItem(INNEN_MERKER) === 'oben') innenSicht = 'oben'; } catch (e) { /* dann eben nah */ }
// Steht Kim (zu Fuß) gerade in einem der Häuser, in die man hineingehen kann?
// Die nahe Kamera gilt nur auf dem Weg zur eigenen Wohnung: Hausflur, Treppe und Flur oben vor der Wohnungstür (Kristian am 01.12.2026).
// In Wache, Museum, Läden und in der Wohnung selbst bleibt die Kamera wie früher.
const imHausDrin = () => !!(welt && welt.stadt) && !Z.imAuto && imWohnhaus(spieler.x, spieler.z) && spieler.z >= TREPPE[1];
// Ist das Treppenhaus gerade „zu“ (Decke an, Mauern bis oben, kein Schnitt)? Nur, solange die Kamera nah hinter Kim steht.
const hausZu = () => !!(welt && welt.wohnhaus) && kam.nah > 0.5 && imHausDrin();
// Die Kamera darf im geschlossenen Treppenhaus nicht hinter einer Wand oder über der Decke stehen: Ein Strahl von Kims Kopf zur
// Kamera sucht die erste Wand, Stufe oder Decke, und die Kamera rückt davor (KAM_WAND_ABSTAND Meter Luft).
const KAM_WAND_ABSTAND = 0.3, wandStrahl = new THREE.Raycaster(), wandVon = new THREE.Vector3(), wandNach = new THREE.Vector3();
// Woran die Kamera nicht vorbei darf: Mauern, Treppen, Decke – und die Blätter von Haustür und Wohnungstür (die schwingen in den Flur hinein).
let wandListe = null, wandWelt = null;
function wandZiele() {
  if (wandWelt !== welt) {
    const W = welt.wohnhaus; wandWelt = welt;
    wandListe = [W.innen, W.decke];
    for (const k of Object.values(welt.klappen || {})) if (k.tuer) for (const e of k.teile) wandListe.push(e.teil);
  }
  return wandListe;
}
// Wohin geht Kim gerade? Läuft Kim einen Weg ab (getippt), zählt die Stelle NAH_VORSCHAU Meter weiter auf dem Weg – so dreht sich die Kamera
// schon vor der Ecke und vor dem Treppenabsatz mit. Sonst einfach Kims Blickrichtung.
function wegRichtung() {
  const t = spieler.tap;
  if (!t || !t.weg || !t.weg.length) return spieler.h;
  let x = spieler.x, z = spieler.z, rest = NAH_VORSCHAU;
  for (const [px, pz] of t.weg) {
    const d = Math.hypot(px - x, pz - z);
    if (d >= rest) { x += (px - x) * rest / d; z += (pz - z) * rest / d; rest = 0; break; }
    rest -= d; x = px; z = pz;
  }
  return Math.hypot(x - spieler.x, z - spieler.z) > 0.4 ? Math.atan2(x - spieler.x, z - spieler.z) : spieler.h;
}
function vorDieWand(px, py, pz) {
  const W = welt.wohnhaus;
  wandVon.set(spieler.x, kimY + 1.55, spieler.z); wandNach.set(px - wandVon.x, py - wandVon.y, pz - wandVon.z);
  const d = wandNach.length(); if (d < 0.01) return [px, py, pz];
  wandNach.divideScalar(d); wandStrahl.set(wandVon, wandNach); wandStrahl.far = d;
  const t = wandStrahl.intersectObjects(wandZiele(), true)[0];
  if (!t) return [px, py, pz];
  const k = Math.max(0.15, t.distance - KAM_WAND_ABSTAND);
  return [wandVon.x + wandNach.x * k, wandVon.y + wandNach.y * k, wandVon.z + wandNach.z * k];
}
// Steht direkt hinter Kim eine Wand (z. B. oben vor der Wohnungstür), dreht sich die Kamera ein Stück zur Seite, bis sie Platz hat.
const KAM_PLATZ = 1.6;       // so viele Meter hinter Kim möchte die Kamera mindestens Platz haben
function kamPlatz(px, py, pz) {
  const dx = px - spieler.x, dz = pz - spieler.z, soll = Math.hypot(dx, dz);
  let best = vorDieWand(px, py, pz), weit = Math.hypot(best[0] - spieler.x, best[2] - spieler.z);
  if (weit >= Math.min(KAM_PLATZ, soll * 0.9)) return best;
  for (const d of [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) {
    const c = Math.cos(d), s = Math.sin(d), p = vorDieWand(spieler.x + dx * c - dz * s, py, spieler.z + dx * s + dz * c), w = Math.hypot(p[0] - spieler.x, p[2] - spieler.z);
    if (w > weit + 0.2) { best = p; weit = w; }
    if (weit >= KAM_PLATZ) break;
  }
  return best;
}
function innenSichtWeiter() {
  innenSicht = innenSicht === 'nah' ? 'oben' : 'nah';
  try { localStorage.setItem(INNEN_MERKER, innenSicht); } catch (e) { /* dann eben nicht merken */ }
  innenKnopfZeigen();
}
function innenKnopfZeigen() {
  const k = document.querySelector('#kamKnoepfe [data-k="innen"]'); if (!k) return;
  const da = imHausDrin(); if (k.hidden === da) k.hidden = !da;
  const t = innenSicht === 'nah' ? '🏠' : '🎥'; if (k.textContent !== t) k.textContent = t;
  k.title = innenSicht === 'nah' ? 'Von oben ins Haus schauen (Taste C)' : 'Nah hinter Kim (Taste C)';
}
const ZIEH_DREH = 0.008, ZIEH_NEIG = 0.006;       // ein Finger oder die rechte Maustaste: so viel dreht und neigt ein Bildpunkt
const ZWEI_DREH = 0.004, ZWEI_NEIG = 0.003;       // zwei Finger: jeder Finger zählt halb so viel
// Wie die Kamera steht, wenn man nichts verstellt hat: e0 = wie steil, d0 = wie weit weg (kommt vom Ort oder vom Auto).
function kamBasis() {
  // Auf dem Grundstück der Wache schaut die Kamera steiler und von näher als in der Stadt (kam.innen läuft weich von 0 nach 1).
  const ort = ORTE[Z.ort].kamera, wi = kam.innen;
  let [hoch, weg] = Z.imAuto ? [KAMERA_AUTO[1], KAMERA_AUTO[0]] : [ort[0] + (WACHE_KAMERA[0] - ort[0]) * wi, ort[1] + (WACHE_KAMERA[1] - ort[1]) * wi];
  const n = Z.imAuto ? 0 : kam.nah;       // im Haus: nah hinter Kim (läuft weich von 0 nach 1)
  hoch += (NAH_KAMERA[0] - hoch) * n; weg += (NAH_KAMERA[1] - weg) * n;
  return { e0: Math.atan2(hoch - 1, weg), d0: Math.hypot(hoch - 1, weg), drinnen: !Z.imAuto && !ORTE[Z.ort].draussen, n };
}
function kamGrenzen() {
  const B = kamBasis();
  const nah = KAM_NAH + (NAH_MIN - KAM_NAH) * B.n, fern = (B.drinnen ? KAM_FERN_DRINNEN : KAM_FERN) + (NAH_MAX - (B.drinnen ? KAM_FERN_DRINNEN : KAM_FERN)) * B.n;
  const flach = (B.drinnen ? KAM_FLACH_DRINNEN : KAM_FLACH) + (NAH_FLACH - (B.drinnen ? KAM_FLACH_DRINNEN : KAM_FLACH)) * B.n;
  kam.zmal = Math.max(nah / B.d0, Math.min(fern / B.d0, kam.zmal));
  kam.zneig = Math.max(flach - B.e0, Math.min(KAM_STEIL - B.e0, kam.zneig));
}
function kamNormal() { kam.zw = Math.round(kam.zw / (Math.PI * 2)) * Math.PI * 2; kam.zneig = 0; kam.zmal = 1; kam.zwAuto = 0; }
// Übersicht: weit weg und steil von oben. Noch einmal gedrückt: wieder wie vorher am Anfang.
function kamUebersicht() {
  if (imCockpit()) return UI.toast('Im Cockpit gibt es keine Übersicht. Mit 🎥 (Taste C) schaust du von außen.');
  const B = kamBasis(), ziel = kam.nahZiel ? NAH_MAX : B.drinnen ? KAM_WEIT.dDrinnen : KAM_WEIT.d;
  if (B.d0 * kam.zmal > ziel * 0.4) { kamNormal(); return; }
  kam.zmal = ziel / B.d0; kam.zneig = KAM_WEIT.e - B.e0; kamGrenzen();
}
function kamDrehen(dw, dn) { if (Z.imAuto) kam.zwAuto += dw; else kam.zw += dw; kam.zneig += dn; kamGrenzen(); }
// Beim Ziehen mit Finger oder Maus klebt die Kamera an der Hand: kein weiches Hinterherlaufen.
function kamSofort() { kam.w = kam.zw; kam.wAuto = kam.zwAuto; kam.neig = kam.zneig; kam.mal = kam.zmal; }
function kamSchritt(dt) {
  const t = kam.taste;
  if (t === 'links') kamDrehen(dt * 1.6, 0); else if (t === 'rechts') kamDrehen(-dt * 1.6, 0);
  else if (t === 'nah') kam.zmal *= Math.exp(-dt * 1.4); else if (t === 'fern') kam.zmal *= Math.exp(dt * 1.4);
  else if (t === 'hoch') kam.zneig += dt * 0.9; else if (t === 'flach') kam.zneig -= dt * 0.9;
  kamGrenzen();
  // Im Auto dreht sich die Kamera von selbst wieder hinter den Wagen, sobald man fährt und nicht gerade an ihr zieht.
  if (Z.imAuto && !kam.zeiger.size && !t && Math.abs(Z.auto.v) > 2) kam.zwAuto *= Math.exp(-dt * 1.5);
  // Auf dem Grundstück der Wache schaut die Kamera steiler und enger als in der Stadt (innen läuft weich von 0 nach 1).
  kam.innen += ((wacheNah() || museumNah() || ladenNah() || wohnhausNah() ? 1 : 0) - kam.innen) * Math.min(1, dt * 2.2);
  // Im Haus: nah hinter Kim. Beim Hineingehen und Hinausgehen fängt die Kamera wieder „wie am Anfang“ an (kein Zoom von draußen mit hinein),
  // beim Hineingehen gleich hinter Kim.
  const nz = innenSicht === 'nah' && imHausDrin() && !window.__polizei.frei ? 1 : 0;
  if (nz !== kam.nahZiel) {
    kam.nahZiel = nz; kam.zneig = 0; kam.zmal = 1;
    if (nz) { let d = wegRichtung() + Math.PI - kam.zw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; kam.zw += d; kam.w = kam.zw; kam.nah = 1; kam.sprung = true; }
  }
  kam.nah += (nz - kam.nah) * Math.min(1, dt * 2.5);
  // Beim Gehen dreht sich die Kamera von selbst hinter Kim – nicht, solange du selbst an ihr drehst oder mit den Tasten zur Seite läufst.
  if (nz && !kam.zeiger.size && !t && spieler.tempo > 0 && !tasten.links && !tasten.rechts && !tasten.runter) {
    let d = wegRichtung() + Math.PI - kam.zw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    kam.zw += Math.max(-NAH_FOLGT * dt, Math.min(NAH_FOLGT * dt, d * Math.min(1, dt * 3)));
  }
  if (imCockpit() && !kam.zeiger.size && Math.abs(Z.auto.v) > 2) kam.zneig *= Math.exp(-dt * 1.5);       // im Cockpit schaut man beim Fahren auch von selbst wieder geradeaus
  const k = Math.min(1, dt * 8);
  kam.w += (kam.zw - kam.w) * k; kam.neig += (kam.zneig - kam.neig) * k; kam.mal += (kam.zmal - kam.mal) * k; kam.wAuto += (kam.zwAuto - kam.wAuto) * k;
}
// Wie steil schaut die Kamera gerade (Winkel über dem Boden) und wie weit ist sie weg? weit = so weit, dass man die Übersicht hat.
function kamLage() {
  if (imCockpit()) return { e: 0.2, d: 1, weit: false };       // im Cockpit sitzt die Kamera fest an deinen Augen (siehe js/cockpit.js)
  const B = kamBasis();
  const e = Math.max(B.drinnen ? KAM_FLACH_DRINNEN : KAM_FLACH, Math.min(KAM_STEIL, B.e0 + kam.neig));
  // Drinnen schaut die Kamera mit einem engeren Blickwinkel von weiter weg: Dann kippen die Leute am Bildrand nicht so schief zur Seite.
  let winkel = B.drinnen ? WINKEL_DRINNEN : WINKEL + (WINKEL_DRINNEN - WINKEL) * (Z.imAuto ? 0 : kam.innen);
  winkel += (NAH_WINKEL - winkel) * B.n;
  if (Math.abs(kamera.fov - winkel) > 0.01) { kamera.fov = winkel; kamera.updateProjectionMatrix(); }
  return { e, d: B.d0 * kam.mal * Math.tan(WINKEL * Math.PI / 360) / Math.tan(winkel * Math.PI / 360), weit: B.d0 * kam.mal > KAM_WEIT_AB };
}

function kameraSetzen(staerke) {
  if (kam.sprung) { kam.sprung = false; staerke = 1; }       // gerade ins Haus gekommen: Die Kamera springt gleich hinter Kim (sie fliegt nicht durch die Hauswand)
  let px, py, pz, bx, bz, by = 1;
  const frei = window.__polizei.frei;       // zum Testen: Kamera an eine feste Stelle setzen, frei = { von: [x, y, z], nach: [x, y, z] }
  if (frei) { kamera.position.set(...frei.von); kamera.lookAt(...frei.nach); return; }
  if (imCockpit()) { cockpit.blick(kamera, Z.auto, kam.wAuto, -kam.neig, 1 / 60); blick.set(Z.auto.x, 1, Z.auto.z); return; }
  if (kamera.rotation.order !== 'XYZ') kamera.rotation.order = 'XYZ';
  if (Z.imAuto) {
    const a = Z.auto;
    // Die Kamera fährt hinter dem Wagen her. Gerät sie dabei in ein Haus, rückt sie näher heran und höher.
    const L = kamLage(), h = a.h + kam.wAuto, sh = Math.sin(h), ch = Math.cos(h);
    let weg = Math.cos(L.e) * L.d; py = 1 + Math.sin(L.e) * L.d;
    const imHaus = (x, z) => nahe(x, z, 1).some(q => q[2] - q[0] > 3 && q[3] - q[1] > 3 && imHindernis(x, z, q, 0.8));
    while (weg > 2.5 && py < 30 && imHaus(a.x - sh * weg, a.z - ch * weg)) { weg -= 1.5; py += 0.9; }
    px = a.x - sh * weg; pz = a.z - ch * weg;
    const vor = 4 * Math.max(0, 1 - Math.abs(kam.wAuto));       // von hinten schaut die Kamera ein Stück voraus, von der Seite auf den Wagen
    bx = a.x + Math.sin(a.h) * vor; bz = a.z + Math.cos(a.h) * vor;
  } else {
    // Zu Fuß kreist die Kamera um die Figur: w = von wo, e = wie steil, d = wie weit weg.
    const L = kamLage(), c = Math.cos(L.e);
    // Bei einer Verfolgung rückt die Kamera näher heran und schaut ein Stück zum Flüchtenden hinüber.
    kam.hatz = (kam.hatz || 0) + ((laufAktiv() ? 1 : 0) - (kam.hatz || 0)) * Math.min(1, staerke * 0.5);
    const nah = 1 - 0.24 * kam.hatz;
    px = spieler.x + Math.sin(kam.w) * c * L.d * nah; py = 1 + kimY + Math.sin(L.e) * L.d * nah; pz = spieler.z + Math.cos(kam.w) * c * L.d * nah;
    const voraus = 0.5 + NAH_VORAUS * kam.nah;       // im Haus schaut die Kamera ein Stück weiter voraus
    bx = spieler.x - Math.sin(kam.w) * voraus; bz = spieler.z - Math.cos(kam.w) * voraus;
    if (lauf && kam.hatz > 0.01) { const hx = lauf.o.x - spieler.x, hz = lauf.o.z - spieler.z, hd = Math.hypot(hx, hz) || 1, k = Math.min(4.5, hd * 0.3) / hd * kam.hatz; bx += hx * k; bz += hz * k; px += hx * k; pz += hz * k; }
    by = 1 + kimY + Math.max(0, 0.6 - L.e) * 2.2;       // eine flache Kamera schaut etwas höher, sonst sieht man nur Boden
    if (hausZu()) [px, py, pz] = kamPlatz(px, py, pz);       // im geschlossenen Treppenhaus vor der Wand bleiben
  }
  // Im geschlossenen Treppenhaus steht die Kamera dicht an Wänden: Dann muss sie auch ganz nahe Dinge noch malen.
  const nahVorn = hausZu() ? 0.12 : 0.8;
  if (kamera.near !== nahVorn) { kamera.near = nahVorn; kamera.updateProjectionMatrix(); }
  kamera.position.lerp(new THREE.Vector3(px, py, pz), staerke);
  if (!Z.imAuto && hausZu()) kamera.position.set(...vorDieWand(kamera.position.x, kamera.position.y, kamera.position.z));       // auch beim Nachziehen nie hinter einer Wand
  blick.lerp(new THREE.Vector3(bx, by, bz), staerke);
  kamera.lookAt(blick);
  if (ruck > 0) { kamera.position.x += Math.sin(zeit * 71) * 0.16 * ruck; kamera.position.y += Math.sin(zeit * 93) * 0.12 * ruck; }       // Stoß, Sturz: Das Bild wackelt kurz
}

// Alles, was nur in der Stadt läuft: Häuser vor der Figur wegnehmen, Schatten, Himmel, Verkehr, Radar.
let bildNr = 0;
// Durchblick (js/durchblick.js): Nur die Häuser, die wirklich zwischen Kamera und Kim stehen, werden bis auf einen Mauerrest
// weggenommen – immer ganz, nie halb. Die Kästen kommen aus stadtbau.js, dazu die Hüllen von Wache, Museum und Läden
// (und alles andere, was noch die alte Schnitt-Ebene der Stadt benutzt, z. B. ein neues begehbares Haus).
// Ausnahme: Das Treppenhaus in Kims Wohnhaus behält die Schnitt-Ebene – dort bist du mitten im Haus, und es soll nur
// der Teil vor dir weg sein (sonst wäre die ganze Treppe weg).
function durchblickVon(w) {
  if (w.durchblick) return w.durchblick;
  const db = new Durchblick(), S = w.stadt, bleibt = w.wohnhaus && w.wohnhaus.innen;
  db.dazu(S.kloetze || []);
  for (const o of w.gruppe.children) if (o !== S.gruppe && o !== bleibt && nutztEbene(o, S.schnitt)) db.dazu([huelleAlsKlotz(o, S.schnitt)]);
  return (w.durchblick = db);
}
function stadtSchritt(dt) {
  const S = welt.stadt;
  // Von steil oben, von weit weg (Übersicht) und im Auto braucht man keinen Durchblick: Dann sieht man die ganzen Häuser mit Dach.
  const L = kamLage(), an = !(Z.imAuto || window.__polizei.frei || L.e > 1.2 || L.weit);
  durchblickVon(welt).schritt(dt, an, kamera.position, { x: spieler.x, z: spieler.z, y: kimY });
  // Die alte Schnitt-Ebene gilt nur noch im Treppenhaus von Kims Wohnhaus: quer vor der Kamera, dreht sich mit ihr.
  const sw = Math.sin(kam.w), cw = Math.cos(kam.w);
  S.schnitt.normal.set(-sw, 0, -cw);
  const zu = hausZu();       // im geschlossenen Treppenhaus wird nichts weggeschnitten
  S.schnitt.constant = an && !zu && welt.wohnhaus && imWohnhaus(spieler.x, spieler.z, 0.7) ? spieler.x * sw + spieler.z * cw + SCHNITT_VOR : 1e9;
  // Nahe Kamera im Haus: Wände und Möbel zwischen Kamera und Kim schneidet eine zweite Ebene weg (welt.innenSchnitt, siehe welt.js).
  if (welt.innenSchnitt) { const I = welt.innenSchnitt; I.normal.set(-sw, 0, -cw); I.constant = an && !zu && kam.nah > 0.05 ? spieler.x * sw + spieler.z * cw + SCHNITT_VOR : 1e9; }
  innenKnopfZeigen();
  S.schritt(dt, spieler.x, spieler.z);
  // Was weit weg IN einem begehbaren Haus steht, wird nicht gezeichnet (js/innenruhe.js)
  if (!welt.ruhe) { welt.ruhe = new Innenruhe(welt.gruppe, S.gruppe); welt.leutSet = new Set(welt.objekte.filter(o => o.typ === 'leut').map(o => o.mesh)); }
  welt.ruhe.schritt(dt, spieler.x, spieler.z, kamera.position, welt.leutSet);
  // Die Polizeiwache: Von draußen hat sie Mauern bis oben und ein Dach (die Hülle). Bist du im Haus, ist die Hülle weg und du schaust von oben hinein.
  if (welt.huelle) welt.huelle.visible = Z.imAuto || !imWachHaus(spieler.x, spieler.z, 0.7);
  const aufWache = inWache(spieler.x, spieler.z, 4);
  // Nah hinter Kim im Haus hingen Raum-Schilder riesig vor der Kamera: dann nur die, die weiter weg sind.
  const schildFern = s => kam.nah < 0.5 || abstand(s.position.x, s.position.z, kamera.position.x, kamera.position.z) > 9;
  for (const s of welt.wachSchilder) s.visible = aufWache && !Z.imAuto && schildFern(s);
  // Das Stadtmuseum genauso: Hülle (Sandstein-Fassade, Dach, Portal) weg, sobald du drin bist; die Saal-Schilder nur auf dem Grundstück.
  if (welt.museumsHuelle) welt.museumsHuelle.visible = Z.imAuto || !imMuseumHaus(spieler.x, spieler.z, 0.7);
  const aufMuseum = inMuseum(spieler.x, spieler.z, 2) && !Z.imAuto;
  for (const s of welt.museumSchilder || []) s.visible = aufMuseum && schildFern(s);
  // Antiquariat und Gildehaus: Hülle weg, wenn du drin bist; die Raum-Schilder nur, wenn du drin bist.
  const imLaden = !Z.imAuto && imLadenHaus(spieler.x, spieler.z, 0.7);
  for (const h of welt.ladenHuellen || []) { h.g.visible = h.L !== imLaden; if (h.g.userData.nacht) h.g.userData.nacht.visible = Z.licht !== 'tag'; }
  for (const s of welt.ladenSchilder || []) s.visible = !!imLaden && schildFern(s);
  // Kims Wohnhaus: von außen die Hülle; drinnen Hausflur und Treppe, oben die Wohnung (die erst, wenn du die Treppe halb hinauf bist).
  if (welt.wohnhaus) {
    const W = welt.wohnhaus, drin = !Z.imAuto && imWohnhaus(spieler.x, spieler.z, 0.7);
    W.huelle.visible = !drin; W.innen.visible = drin; W.wohnung.visible = drin && kimY > STOCK / 2;
    if (W.decke.visible !== zu) W.decke.visible = zu;       // nah hinter Kim im Treppenhaus: Decke drauf, Mauern bis oben
    // Abends und nachts brennt drinnen warmes Licht, im geschlossenen Treppenhaus auch am Tag
    const an = drin && (Z.licht !== 'tag' || zu); if (W.licht.visible !== an) W.licht.visible = an;
    if (an) { const L = W.licht.userData.lampen; L[0].intensity = kimY > STOCK / 2 ? 40 : 0; const t = zu ? (Z.licht === 'tag' ? 9 : 18) : 30; L[1].intensity = t; L[2].intensity = zu ? t : 0; }       // unter der Decke etwas sanfter, sonst blendet es
  }
  schattenFeld(kam.innen > 0.5 ? 46 : SCHATTEN);       // auf Wache und Museum ein kleineres Feld: Dann sind die Schatten in den Räumen scharf
  if (bildNr % 20 === 0 && wachFern !== !inWache(spieler.x, spieler.z, WACHE_WEIT)) { wachFern = !wachFern; sichtbarkeit(); }
  // Die Sonne (nachts der Mond) steht immer gleich weit von dir weg, damit ihr Schatten dich begleitet.
  sonne.position.set(spieler.x + himmel.sonneRichtung.x * 300, Math.max(60, himmel.sonneRichtung.y * 300), spieler.z + himmel.sonneRichtung.z * 300);
  sonne.target.position.set(spieler.x, 0, spieler.z);
  himmel.schritt(dt, kamera); umland.schritt(dt);
  // Platz machen die anderen nur bei Blaulicht MIT Sirene. Vor einer Unfallstelle und hinter dem Fluchtwagen bremsen sie.
  const imWeg = welt.objekte.filter(o => o.da && o.def.verkehr).map(o => ({ x: o.def.x, z: o.def.z, r: 1.3 }));
  if (fluchtwagen.visible) imWeg.push({ x: fluchtwagen.position.x, z: fluchtwagen.position.z, r: 1.3 });
  for (const G of gaeste) imWeg.push({ x: G.x, z: G.z, r: 1.4 });
  if (!Z.imAuto) imWeg.push({ x: Z.auto.x, z: Z.auto.z, r: 1.3 });       // dein abgestellter Streifenwagen
  // Gesperrte Straßen: Stehen die Kollegen mit der Kelle an ihren Posten, leiten sie den Verkehr um (siehe "Verkehr regeln" unten).
  const sperren = gaeste.filter(G => G.sperre && G.leute.some(c => c.amPosten === true)).map(G => G.sperre);
  // Die Leute der Geschichte (Otto, Lotte, Zeugen, Kollegen): Um sie gehen Fußgänger und Marktbesucher herum.
  const meiden = []; for (const o of welt.objekte) if (o.typ === 'leut' && o.da && !o.ruht && Math.abs(o.x - spieler.x) < 90 && Math.abs(o.z - spieler.z) < 90 && !o.def.wohnung) meiden.push({ x: o.x, z: o.z, r: o.def.hund ? 0.3 : 0.35 });
  verkehr.schritt(dt, { x: spieler.x, z: spieler.z, r: Z.imAuto ? 1.2 : 0.4, h: Z.imAuto ? Z.auto.h : undefined, v: Z.imAuto ? Z.auto.v : 0, hupe: Z.imAuto && !!tasten.hupe, dichte: verkehrDichte() }, Z.imAuto && Z.blaulicht > AUS, imWeg, sperren, meiden);
  verkehrBild.schritt(dt, spieler.x, spieler.z);
  markt.leben.meiden = meiden;
  markt.leben.scheu = lauf ? [lauf.o] : null;       // vor dem Flüchtenden springen die Leute zur Seite
  markt.schritt(dt, spieler.x, spieler.z, Z.imAuto ? null : spieler, sparsam);       // Trubel auf dem Marktplatz
  const imHaus7 = imWohnhaus(spieler.x, spieler.z, 0.7);       // im eigenen Haus hängt das Schild „Fleetufer 7“ sonst mitten vor der Kamera
  for (const s of welt.hausSchilder) { const d = abstand(s.position.x, s.position.z, spieler.x, spieler.z); s.visible = d < 150 && !(imHaus7 && d < 16) && !(kam.nah > 0.5 && d < 25); }
  if (++bildNr % 2 === 0) KARTE.radar(kartenStand());
  if (bildNr % 30 === 0) anzeigen();
}
function kartenStand() {
  const w = stelle(Z.ziel && Z.ziel.wo);
  return { x: spieler.x, z: spieler.z, h: Z.imAuto ? Z.auto.h : spieler.h, imAuto: Z.imAuto, navi: naviAn(), ziel: w && w[0] === 'stadt' ? [w[1], w[2]] : null, zielText: Z.ziel && Z.ziel.text,
    wagen: [Z.auto.x, Z.auto.z], wagenName: Z.privat ? 'Dein Auto' : 'Streifenwagen', autos: verkehr.autos };
}
function karteAuf() { if (welt.stadt && !beschaeftigt && !UI.offen()) { if (KARTE.kartOffen()) KARTE.karteZu(); else KARTE.karteAuf(kartenStand()); } }

// Bei der Verfolgungsfahrt zeigt der Pfeil immer auf den Fluchtwagen (er fährt ja weg, auf der Karte fände man ihn nicht).
const naviAn = () => navi || jagdOffen();
function wegweiser() {
  const w = stelle(Z.ziel && Z.ziel.wo);
  const da = !!w && w[0] === Z.ort;
  zielSaeule.visible = false;
  if (!da) return UI.pfeil(null);
  const dx = w[1] - spieler.x, dz = w[2] - spieler.z, weit = Math.hypot(dx, dz);
  const hoch = hoehe(w[1], w[2]);
  zielSaeule.visible = Z.ort === 'stadt' && weit < ZIEL_KREIS_WEIT && Math.abs(hoch - kimY) < 1.5;
  zielSaeule.position.set(w[1], hoch + 0.06, w[2]);
  const puls = 1 + Math.sin(zeit * 3) * 0.08; zielSaeule.scale.set(puls, puls, 1);
  if (weit < 3 || !naviAn()) return UI.pfeil(null);
  // Im Auto zeigt "oben" im Bild nach vorn, zu Fuß nach Norden (−z).
  const h = Z.auto.h;
  const winkel = Z.imAuto ? Math.atan2(-(dx * Math.cos(h) - dz * Math.sin(h)), dx * Math.sin(h) + dz * Math.cos(h)) : Math.atan2(dx, -dz);
  UI.pfeil(winkel, weit);
}

function schritt(dt) {
  if (zeitlupe > 0) { zeitlupe -= dt; dt *= 0.3; }       // der Moment, in dem der Flüchtende fällt, läuft kurz langsam
  zeit += dt; uhrSchritt(dt);
  const frei = (!beschaeftigt || laufAktiv() || schleichAktiv() || loeschAktiv()) && !UI.offen() && !KARTE.kartOffen();       // bei einer Verfolgung zu Fuß läuft man weiter, obwohl die Geschichte gerade „dran“ ist
  if (frei) { if (Z.imAuto) fahren(dt); else { zuFuss(dt); UI.tacho(null); } }
  else spieler.tempo = 0;
  handlungSchritt(dt, frei); tv.schritt(dt);
  if (frei && !lauf && !schleich && !loesch) zonen(dt);
  laufSchritt(dt); schleichBild(dt, frei); loeschBild(dt, frei); brandBild(dt); wettBild(dt); kleineSchritt(dt, frei);
  ottoFolgt(dt);

  // Figuren und Wagen an ihre Plätze setzen
  kimY += (hoehe(spieler.x, spieler.z) - kimY) * Math.min(1, dt * 14);
  kim.visible = !Z.imAuto && !kimWeg && kimBereit(); kim.position.set(spieler.x, kimY, spieler.z); kim.rotation.y = spieler.h; figurBewegen(kim, dt, spieler.tempo);
  const blink = Z.blaulicht && Math.floor(zeit * 5) % 2;
  // mein = das Auto, das du gerade fährst (Streifenwagen oder dein eigenes), das andere steht geparkt.
  const mein = meinWagen(), steht = parkWagen();
  // Die Karosserie neigt sich in der Kurve und nickt beim Bremsen (nur fürs Bild, die Zahlen kommen aus der Fahrphysik)
  mein.rotation.order = 'YXZ'; mein.rotation.x = Z.imAuto ? Z.auto.nicken || 0 : 0; mein.rotation.z = Z.imAuto ? Z.auto.kippen || 0 : 0;
  // Im Cockpit malt die Stadt-Kamera den eigenen Wagen nicht (sonst säße man in seinem Blech) – seine Lampen leuchten weiter.
  const drin = imCockpit(); if (mein.userData.drin !== drin || bildNr % 60 === 0) { mein.userData.drin = drin; mein.traverse(o => { if (o.isMesh || o.isSprite) o.layers.set(drin ? 1 : 0); }); }
  if (drin) cockpit.schritt(dt, Z.auto, { blaulicht: Z.blaulicht, blink, uhr: Z.uhr, funk: !!(Z.streife && Z.streife.ruf), privat: !!Z.privat, oben, sonne, sonneRichtung: himmel && himmel.sonneRichtung, regen: wetter ? wetter.jetzt.regen : 0, max: V_MAX_BLAU });
  if (tuerSchritt(mein, dt)) KLANG.spiel('tuer', 0.7);       // die Tür fällt ins Schloss
  mein.position.set(Z.auto.x, 0, Z.auto.z); mein.rotation.y = Z.auto.h; autoRaeder(mein, Z.auto.weg || 0, Z.imAuto ? Z.auto.lenk || 0 : 0);
  // Lichter: Rücklicht bei Dunkelheit, Bremslicht (Bremse oder Handbremse), Rückfahrlicht, Blinker. Der geparkte Wagen ist dunkel.
  const dunkelDraussen = LICHT[Z.licht].auto > 0;
  autoLichter(mein, Z.imAuto ? { an: dunkelDraussen, brems: (tasten.runter && Z.auto.v > -0.3) || !!tasten.hand, rueck: Z.auto.v < -0.3, links: blinker.seite > 0 && blinker.an, rechts: blinker.seite < 0 && blinker.an } : {});
  autoLichter(steht, {});
  if (Z.park) { steht.rotation.x = steht.rotation.z = 0; steht.position.set(Z.park.x, 0, Z.park.z); steht.rotation.y = Z.park.h; }
  const u = wagen.userData;
  u.blau[0].material.emissiveIntensity = Z.blaulicht && blink ? 3 : 0; u.blau[1].material.emissiveIntensity = Z.blaulicht && !blink ? 3 : 0;
  u.blitz.intensity = Z.blaulicht ? (blink ? 70 : 28) : 0;
  magnet.visible = magnetDa(); magnet.children[0].material.emissiveIntensity = Z.blaulicht && Z.privat && blink ? 3.2 : 0.15;
  const traeger = Z.privat ? privat : wagen; if (u.blitz.parent !== traeger) traeger.add(u.blitz);       // das blaue Licht sitzt immer auf dem Auto, das du fährst (nur ein Licht für beide)
  geraeusche(dt);
  scheinwerfer();
  // Leuchtende Stellen pulsieren, Lotte wedelt
  for (const o of welt.objekte) {
    if (o.mesh.userData.ring) o.mesh.userData.ring.scale.setScalar(1 + Math.sin(zeit * 4) * 0.15);
    if (o.mesh.userData.schwanz) o.mesh.userData.schwanz.rotation.y = Math.sin(zeit * 9) * 0.6;
    // Lotte: liegt auf ihrem Platz, läuft mit dir (setzt sich, wenn sie wartet) oder hat die Nase auf der Fährte
    if (o.mesh.userData.hundAnim && o.mesh.visible) hundSchritt(o.mesh, dt, o.fuehrt ? 'spur' : o.def.folgt ? 'folgen' : 'liegen');
  }
  kamSchritt(dt);
  kameraSetzen(1 - Math.exp(-dt * (Z.imAuto ? 4 : 7)));
  if (welt.stadt) stadtSchritt(dt);
  // dach = Kim ist in einem Haus (Wache oder Museum): Dort regnet es nicht hinein, auch wenn man oben hineinschaut.
  const dach = !!welt.stadt && !Z.imAuto && (imWachHaus(spieler.x, spieler.z) || imMuseumHaus(spieler.x, spieler.z) || !!imLadenHaus(spieler.x, spieler.z) || imWohnhaus(spieler.x, spieler.z));
  if (wetter) { if (welt.stadt) wetter.fahnen(welt.stadt.schnitt); wetter.schritt(dt, { x: blick.x, z: blick.z, flags: Z.flags, imAuto: Z.imAuto, sparsam, stadt: welt.stadt, dach }); }
  museumDunkel(dt); lampeSchritt(dt); waechterLampe();
  jagdLauf(dt, frei); gastSchritt(dt);
  rundenSchritt(dt); fahrtenSchritt(dt); klappenSchritt(dt); leuteLeben(dt); kimPruefen();
  wegweiser();
  UI.knoepfe(lauf || schleich || wett || loesch ? [] : moeglich(), k => k.tun());
  const E = einsatz();
  if (E && !Z.flags.verstTipp && !beschaeftigt && !UI.offen() && !Z.imAuto) { Z.flags.verstTipp = true; UI.toast('Neu im Einsatz: Mit 📻 Verstärkung rufst du die Kollegen von Möwe 12'); }
  UI.verst(!!E && !KARTE.kartOffen() && !UI.offen() && !UI.bildOffen() && (!beschaeftigt || laufAktiv()), E && Z.flags['verst_' + E]);
  UI.fahrKnoepfe(Z.imAuto, !Z.privat || magnetDa());       // im eigenen Auto gibt es keinen Blaulicht-Knopf
  markenZeigen();
}

// ------------------------------------------------------------------ Steuerung
const KAM_TASTE = { q: 'links', r: 'rechts', '+': 'nah', '-': 'fern', PageUp: 'hoch', PageDown: 'flach' };
const TASTE = { ArrowUp: 'hoch', w: 'hoch', ArrowDown: 'runter', s: 'runter', ArrowLeft: 'links', a: 'links', ArrowRight: 'rechts', d: 'rechts' };
addEventListener('keydown', e => {
  KLANG.an();
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KARTE.kartOffen()) { if (k === 'm' || k === 'Escape' || k === 'Enter') KARTE.karteZu(); e.preventDefault(); return; }
  if (STANDFENSTER.taste(k)) { e.preventDefault(); return; }
  if (RUCK.taste(k)) { e.preventDefault(); return; }
  if (UI.taste(k)) { e.preventDefault(); return; }
  if (Z.imAuto && !laufAktiv() && !UI.offen()) {       // nur im Auto: Handbremse, Hupe, Blinker
    if (k === ' ') { tasten.hand = true; e.preventDefault(); return; }
    if (k === 'h') { tasten.hupe = true; return; }
    if (k === ',' || k === '.') { if (!e.repeat) blinkerSetzen(k === ',' ? 1 : -1); return; }
  }
  if (TASTE[k]) { tasten[TASTE[k]] = true; e.preventDefault(); return; }
  if (k === 'u') { musikWeiter(); return; }          // Musik geht immer, auch mitten im Gespräch
  if (k === 'v') { stimmeWeiter(); return; }
  if (k === 'g') { naviWeiter(); return; }           // Navi an oder aus         // Stimmen an oder aus, auch mitten im Gespräch
  if (KAM_TASTE[k]) { kam.taste = KAM_TASTE[k]; e.preventDefault(); return; }
  if (wett && (k === ' ' || k === 'e' || k === 'Enter')) { if (!e.repeat) wettDruck(); e.preventDefault(); return; }       // Wettlauf: im Takt drücken
  if (laufAktiv() && (k === ' ' || k === 'e' || k === 'Enter')) { laufGriff(); e.preventDefault(); return; }       // Verfolgung zu Fuß: zugreifen
  if (k === 'x') { verstDruck(); return; }
  if (k === 'p' && !UI.menueOffen()) { staendeAuf(); return; }
  if (beschaeftigt) return;
  if (k === 'e' || k === 'Enter') { const m = moeglich(); if (m.length) m[0].tun(); }
  else if (k === 'f') funkAuf(); else if (k === 'n') notizbuchAuf(); else if (k === 't') tascheAuf();
  else if (k === 'b' && Z.imAuto) blaulichtWeiter();
  else if (k === 'c' && Z.imAuto) sichtWeiter();
  else if (k === 'c' && imHausDrin()) innenSichtWeiter();
  else if (k === 'm') karteAuf();
  else if (k === 'k') kalenderAuf();
  else if (k === 'Home') kamNormal(); else if (k === 'o') kamUebersicht();
  else if (k === 'h') markenBis = zeit + MARKEN_ZEIT;
  else if (!Z.imAuto && VERB_TASTE[k]) verbSetzen(VERB_TASTE[k]);
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (TASTE[k]) tasten[TASTE[k]] = false; if (k === ' ') tasten.hand = false; if (k === 'h') tasten.hupe = false; if (KAM_TASTE[k]) kam.taste = null; });

// ------------------------------------------------------------------ Point and Click (wie in einem klassischen Adventure)
// Unten links stehen vier Tätigkeiten: Gehen, Ansehen, Reden, Benutzen. Man wählt eine aus und tippt dann auf ein Ding,
// eine Person oder auf den Boden. Die Figur läuft von selbst hin und tut es. Das geht mit der Maus genauso wie mit dem Finger
// auf dem iPad – deshalb hängt nichts davon ab, dass man mit dem Zeiger über etwas "schwebt".
const VERBEN = { geh: ['🚶', 'Gehen'], sieh: ['👁', 'Ansehen'], rede: ['💬', 'Reden'], nimm: ['✋', 'Benutzen'] };
const VERB_TASTE = { 1: 'geh', 2: 'sieh', 3: 'rede', 4: 'nimm' };
let verb = 'geh', markenBis = 0, markenAn = false;
const wagenDing = { wagen: true }, parkDing = { wagen: true, park: true };       // deine beiden Autos sind auch etwas zum Anklicken: das, das du gerade fährst, und das geparkte
const eigenes = o => o.park ? !Z.privat : !!Z.privat;       // ist dieses Auto dein eigenes (und nicht der Streifenwagen)?
const autoOrt = o => o.park ? Z.park : Z.auto;

function verbSetzen(v) { verb = v; UI.verb(v); UI.satz(`${VERBEN[v][0]} ${VERBEN[v][1]}`); }
// Welche Tätigkeit passt zu einem Ding? Leute spricht man an, Dinge benutzt man – außer in daten.js steht verb: 'sieh'.
const verbVon = o => o.wagen ? 'nimm' : o.def.verb || (o.typ === 'leut' ? 'rede' : 'nimm');
const nameVon = o => o.wagen ? (eigenes(o) ? 'Dein Auto' : 'Streifenwagen Möwe 14') : o.def.name;
const ortVon = o => o.wagen ? [autoOrt(o).x, autoOrt(o).z] : [o.x ?? o.def.x, o.z ?? o.def.z];
const nahGenug = o => o.wagen ? abstand(spieler.x, spieler.z, autoOrt(o).x, autoOrt(o).z) < 3.6 : erreichbar(o) || nurSehen(o);
// Ein Ding nur zum Ansehen (ohne Stelle in der Geschichte), vor dem Kim schon steht
const nurSehen = o => o.da && !o.def.akt && !!o.def.sieh && (!o.def.wohnung || hoehe(spieler.x, spieler.z) > STOCK - 1.5) && abstand(spieler.x, spieler.z, o.x ?? o.def.x, o.z ?? o.def.z) < (o.def.nah || NAH);
function benutze(o) {
  if (hand) {       // eine Sache aus der Tasche benutzen
    const s = hand, gib = handGib; handWeg();
    if (gib && o.typ !== 'leut') return UI.toast('Geben kann man nur jemandem. Tippe eine Person an.');
    if (o.wagen) return UI.toast('Das gehört nicht ans Auto.');
    return tu('mitSache', { ...o.def, sache: s, leut: o.typ === 'leut', geben: gib });
  }
  if (o.park) return UI.toast(eigenes(o) ? 'Dein eigenes Auto bleibt stehen, bis du Feierabend hast.' : 'Den Streifenwagen fährst du nur im Dienst – in Uniform.');
  if (o.wagen) return einsteigen();
  if (sofa && !beschaeftigt && (o.def.id === 'fernseher' || o.def.id === 'gitarre')) return sofaTipp(o.def.id);       // auf dem Sofa: einfach Freizeit, ohne Geschichte
  if (!o.def.akt && o.def.sieh) return ansehen(o);       // Dinge nur zum Ansehen: Kim geht hin und schaut sie sich an
  tu(o.def.akt, o.def);
}

// Alles, was man gerade antippen kann. Spuren im Dunkeln zählen erst, wenn die Taschenlampe darauf zeigt – sonst wäre das Suchen zu leicht.
function antippbar() {
  if (!welt || Z.imAuto) return [];
  const oben = !!welt.wohnhaus && welt.wohnhaus.wohnung.visible;       // die Dinge in der Wohnung kann man nur antippen, wenn man sie sieht
  const l = welt.objekte.filter(o => o.da && o.def.name && (o.def.akt || o.def.sieh) && (!o.def.licht || erreichbar(o)) && (!o.def.wohnung || oben));
  if (Z.ort === 'stadt') l.push(wagenDing, parkDing);
  return l;
}
// Wo ist ein Ding auf dem Bildschirm? Zurück kommt [x, y] in Bildpunkten oder null, wenn es hinter der Kamera liegt.
const bildOrt = new THREE.Vector3();
function aufSchirm(o) {
  const [x, z] = ortVon(o);
  bildOrt.set(x, (o.typ === 'leut' ? 1.2 : 0.9) + (o.def && o.def.wohnung ? STOCK : hoehe(x, z)), z).project(kamera);
  return bildOrt.z > 1 ? null : [(bildOrt.x + 1) / 2 * innerWidth, (1 - bildOrt.y) / 2 * innerHeight];
}
// Welches Ding liegt unter dem Zeiger oder Finger? Gemessen wird auf dem Bildschirm – so trifft man auch mit einem dicken Finger.
function unterZeiger(px, py, weit) {
  let best = null, bd = weit;
  for (const o of antippbar()) {
    const p = aufSchirm(o); if (!p) continue;
    const d = Math.hypot(p[0] - px, p[1] - py) / (o.wagen || o.def.art === 'auto' ? 1.7 : 1);       // Autos sind groß
    if (d < bd) { bd = d; best = o; }
  }
  return best;
}
// Zu einem Ding hinlaufen. tun = true: dort gleich benutzen.
function hinlaufen(o, tun) {
  if (spieler.liegt) { if (tun && (o.def.id === 'wecker' || o.def.id === 'bett')) return benutze(o); return bettNein(); }      // aus dem Bett heraus geht nur der Wecker
  if (sofa) { if (tun && ['sofa', 'fernseher', 'gitarre'].includes(o.def && o.def.id)) return benutze(o); if (beschaeftigt) return; sofaWeg(); }       // vom Sofa aus: Fernseher und Gitarre gehen im Sitzen, für alles andere steht Kim auf
  if (tun && nahGenug(o)) return benutze(o);
  const [x, z] = ortVon(o), weg = wegSuchen(spieler.x, spieler.z, x, z, o.typ === 'leut' ? 2.5 : 0);       // bei Leuten reichen 2,5 m davor (Hanne hinter der Küchenzeile). Bei Dingen nicht: Sonst liefe Kim außen an die Mauer und läse durch die Wand
  if (!weg && abstand(spieler.x, spieler.z, x, z) > 60) UI.toast('Das ist zu weit weg zum Antippen. Lauf erst näher heran.');
  spieler.tap = weg ? { weg, obj: tun ? o : null, zeit: 0 } : null;
}
// Etwas nur ansehen: ein kurzer Satz, ohne hinzulaufen.
async function ansehen(o) {
  if (beschaeftigt) return;
  const text = o.wagen ? (eigenes(o) ? STORY.PRIVATWAGEN_SIEH : 'Dein Streifenwagen, Funkname Möwe 14. Blau-silber, mit Blaulicht auf dem Dach. Otto hat ihn heute Morgen noch gewaschen.')
    : o.def.sieh || (o.typ === 'leut' ? `Das ist ${o.def.name}.` : `${o.def.name}. Nichts Auffälliges.`);
  beschaeftigt = true; spieler.tap = null;
  KLANG.sprich('', text);
  try { await UI.dialog('', text); } finally { beschaeftigt = false; KLANG.schweig(); }
}
function klickAuf(o) {
  if (hand) { UI.satz(handGib ? `🤝 ${STORY.SACHEN[hand].name} geben an: ${nameVon(o)}` : `✋ ${STORY.SACHEN[hand].name} benutzen mit: ${nameVon(o)}`); return hinlaufen(o, true); }
  const passt = verbVon(o);
  UI.satz(`${VERBEN[verb][0]} ${VERBEN[verb][1]}: ${nameVon(o)}`);
  if (verb === 'geh') return hinlaufen(o, false);
  if (verb === passt) return hinlaufen(o, true);
  if (verb === 'sieh') return ansehen(o);
  if (verb === 'nimm' && o.typ === 'leut') return UI.toast('Menschen benutzt man nicht. Sprich mit ihnen (💬 Reden).');
  if (verb === 'nimm') return UI.toast('Sieh es dir erst genau an (👁 Ansehen).');
  UI.toast(passt === 'sieh' ? 'Das antwortet nicht. Sieh es dir an (👁 Ansehen).' : 'Das antwortet nicht. Versuch ✋ Benutzen.');
}

const strahl = new THREE.Raycaster(), ebene = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), treffer = new THREE.Vector3();
// Ein Klick oder Fingertipp auf die Welt: ein Ding antippen oder zu einer Stelle am Boden laufen.
function weltTipp(x, y, maus) {
  if (Z.imAuto || (beschaeftigt && !lauf && !schleich && !loesch) || UI.offen() || KARTE.kartOffen()) return;
  const o = lauf || schleich || loesch ? null : unterZeiger(x, y, maus ? TREFF_MAUS : TREFF_FINGER);       // bei einer Verfolgung wird nur gelaufen
  if (o) return klickAuf(o);
  handWeg();       // wer mit einer Sache in der Hand auf den Boden tippt, steckt sie wieder ein
  // Auf den Boden getippt: Die Figur läuft dorthin – egal, welche Tätigkeit gerade gewählt ist.
  strahl.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), kamera);
  ebene.constant = -kimY;       // der Boden liegt dort, wo Kim gerade steht (in der Wohnung 6 m hoch)
  if (!strahl.ray.intersectPlane(ebene, treffer)) return;
  const weg = wegSuchen(spieler.x, spieler.z, treffer.x, treffer.z);
  spieler.tap = weg ? { weg, obj: null, zeit: 0 } : null;
}
// Die Maus tippt sofort beim Drücken. Ein Finger tippt erst beim Loslassen – so stört es nicht, wenn ein zweiter Finger dazukommt
// (zwei Finger drehen und zoomen die Kamera) oder wenn der Finger zieht (dann dreht er die Kamera).
// Die rechte Maustaste: kurz drücken = nächste Tätigkeit, ziehen = Kamera drehen.
const ZUG_AB = 10;       // ab so vielen Bildpunkten ist es kein Tipp mehr, sondern ein Ziehen
const FINGER_AB = 16;    // ein Finger wackelt beim Tippen mehr als die Maus: erst ab hier zieht er
canvas.addEventListener('pointerdown', e => {
  KLANG.an();
  if (KARTE.kartOffen()) return;
  kam.zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, zieht: false });
  if (laufAktiv() && e.button !== 2 && !lauf.finger) lauf.finger = { id: e.pointerId, x: e.clientX, y: e.clientY };       // Verfolgung: Finger (oder Maustaste) halten = dorthin rennen
  try { canvas.setPointerCapture(e.pointerId); } catch (f) { /* geht nicht überall */ }
  if (e.pointerType === 'mouse') {
    if (e.button === 2) { kam.rechts = e.pointerId; kam.zog = 0; }
    else if (e.button === 0) weltTipp(e.clientX, e.clientY, true);
    return;
  }
  kam.tipp = kam.zeiger.size === 1 ? e.pointerId : null;       // ein zweiter Finger: kein Tipp mehr, sondern Kamera
  if (kam.zeiger.size >= 2) spieler.tap = spieler.tap && spieler.tap.obj ? spieler.tap : null;
});
canvas.addEventListener('pointermove', e => {
  const p = kam.zeiger.get(e.pointerId); if (!p) return;
  if (lauf && lauf.finger && lauf.finger.id === e.pointerId) { lauf.finger.x = p.x = e.clientX; lauf.finger.y = p.y = e.clientY; return; }       // bei einer Verfolgung lenkt der Finger die Figur, nicht die Kamera
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (kam.rechts === e.pointerId) { kam.zog += Math.abs(dx) + Math.abs(dy); if (kam.zog > ZUG_AB) { kamDrehen(-dx * ZIEH_DREH, dy * ZIEH_NEIG); kamSofort(); } }
  else if (kam.zeiger.size >= 2) {
    let o = null; for (const [id, q] of kam.zeiger) if (id !== e.pointerId) { o = q; break; }
    const alt = Math.hypot(p.x - o.x, p.y - o.y), neu = Math.hypot(e.clientX - o.x, e.clientY - o.y);
    if (alt > 8 && neu > 8) kam.zmal *= alt / neu;
    kamDrehen(-dx * ZWEI_DREH, dy * ZWEI_NEIG); kamSofort();
  } else if (e.pointerType !== 'mouse' && kam.tipp === e.pointerId) {
    // Ein Finger allein: Zieht er (statt zu tippen), dreht und neigt er die Kamera.
    if (!p.zieht && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > FINGER_AB) p.zieht = true;
    else if (p.zieht) { kamDrehen(-dx * ZIEH_DREH, dy * ZIEH_NEIG); kamSofort(); }
  }
  p.x = e.clientX; p.y = e.clientY;
});
function zeigerEnde(e, abbruch) {
  const p = kam.zeiger.get(e.pointerId); if (!p) return;
  kam.zeiger.delete(e.pointerId);
  if (lauf && lauf.finger && lauf.finger.id === e.pointerId) lauf.finger = null;
  if (kam.rechts === e.pointerId) {
    kam.rechts = null;
    if (kam.zog <= ZUG_AB && !abbruch && !Z.imAuto && !beschaeftigt && !UI.offen()) { const v = Object.keys(VERBEN); verbSetzen(v[(v.indexOf(verb) + 1) % v.length]); }
  } else if (kam.tipp === e.pointerId && !abbruch && !p.zieht) weltTipp(e.clientX, e.clientY, false);
  if (kam.tipp === e.pointerId) kam.tipp = null;
}
canvas.addEventListener('pointerup', e => zeigerEnde(e, false));
canvas.addEventListener('pointercancel', e => zeigerEnde(e, true));
canvas.addEventListener('wheel', e => { e.preventDefault(); if (UI.offen() || KARTE.kartOffen()) return; kam.zmal *= Math.exp(Math.sign(e.deltaY) * Math.min(0.3, Math.abs(e.deltaY) * 0.0015)); kamGrenzen(); }, { passive: false });
canvas.addEventListener('contextmenu', e => e.preventDefault());
// Mit der Maus: Schwebt der Zeiger über etwas, steht unten der Satz dazu ("Ansehen: Dein Spind").
canvas.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || Z.imAuto || beschaeftigt || UI.offen()) return;
  const o = unterZeiger(e.clientX, e.clientY, TREFF_MAUS);
  canvas.style.cursor = o ? 'pointer' : '';
  UI.satz(`${VERBEN[verb][0]} ${VERBEN[verb][1]}${o ? ': ' + nameVon(o) : ''}`);
});
// Die Lupe 🔍 (Taste H): zeigt ein paar Sekunden lang die Namen von allem, was man antippen kann.
function markenZeigen() {
  const an = zeit < markenBis && !Z.imAuto && !beschaeftigt && !UI.offen();
  if (!an) { if (markenAn) UI.marken(null); markenAn = false; return; }
  markenAn = true;
  UI.marken(antippbar().map(o => { const p = aufSchirm(o); return p && p[0] > 40 && p[0] < innerWidth - 40 && p[1] > 90 && p[1] < innerHeight - 110 && { x: p[0], y: p[1], text: nameVon(o), bild: VERBEN[verbVon(o)][0] }; }).filter(Boolean));
}

// ------------------------------------------------------------------ Verfolgungsfahrt
// Die Geschichte setzt den Merker "flucht": Dann fährt der Fluchtwagen los (Strecke und Tempo stehen in jagd.js).
// Hat man ihn am Ende der Strecke gestellt, kommt die Stelle "jagd_ende" der Geschichte dran.
// Der Aufprall am Ende: crash.k läuft von 0 (am Ziel angekommen) bis 1 (liegt an der Mauer). Dampf und Bremsspuren gehören dazu.
const CRASH_ZEIT = 0.85, crash = { k: 1, von: null, dampf: null, spur: null };
function crashBild(dt, an, x0, z0, J) {
  if (an && crash.J !== J) { for (const g of [crash.dampf, crash.spur]) if (g) szene.remove(g); crash.dampf = crash.spur = null; crash.J = J; }       // eine andere Verfolgung: Spuren und Dampf neu
  if (!an) { if (crash.dampf) crash.dampf.visible = false; if (crash.spur) crash.spur.visible = false; return; }
  if (!crash.dampf) {       // Dampf aus der Motorhaube: ein paar helle Wölkchen, die aufsteigen und verwehen
    const g = crash.dampf = new THREE.Group(); szene.add(g);
    for (let i = 0; i < 9; i++) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: '#e9ecef', transparent: true, opacity: 0.4, depthWrite: false })); w.userData.t = i / 9; g.add(w); }
    const C = J.def.crash, s = crash.spur = new THREE.Group(); szene.add(s);       // zwei schwarze Bremsspuren vom Ziel bis unter den Wagen
    const l = Math.hypot(C[0] - x0, C[1] - z0), h = Math.atan2(C[0] - x0, C[1] - z0), mat = new THREE.MeshBasicMaterial({ color: '#111111', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    for (const q of [-0.72, 0.72]) for (const [bogen, lang] of [[0, 1], [0.16, 0.6]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, l * lang), mat); m.rotation.x = -Math.PI / 2; const t = new THREE.Group(); t.add(m); m.position.set(q, 0.03, 0); t.rotation.y = h + bogen; t.position.set(C[0] - Math.sin(h + bogen) * l * lang / 2, 0, C[1] - Math.cos(h + bogen) * l * lang / 2); s.add(t); }
  }
  crash.dampf.visible = crash.spur.visible = true;
  const vx = fluchtwagen.position.x + Math.sin(fluchtwagen.rotation.y) * 1.7, vz = fluchtwagen.position.z + Math.cos(fluchtwagen.rotation.y) * 1.7;
  for (const w of crash.dampf.children) { const t = w.userData.t = (w.userData.t + dt * 0.33) % 1; w.position.set(vx + Math.sin(t * 9 + w.id) * 0.25 * t + t * 0.5, 0.95 + t * 2.6, vz + Math.cos(t * 7 + w.id) * 0.25 * t); w.scale.setScalar(0.6 + t * 2.4); w.material.opacity = 0.42 * (1 - t) * Math.min(1, t * 8); }
}
function jagdLauf(dt, frei) {
  const J = Z.ort === 'stadt' ? jagdDran() : null, an = !!J;
  if (jagd && jagd.J !== J) { jagd = null; crash.k = 1; crash.von = null; }
  if (J) fluchtwagen = fluchtwagenAlle[STORY.JAGDEN.indexOf(J)];
  for (const w of fluchtwagenAlle) w.visible = an && w === fluchtwagen;
  if (!an) { jagd = null; crash.k = 1; crash.von = null; crashBild(0, false); return; }
  if (!jagd) { jagd = JAGD.neueJagd(J.def, !!Z.flags[J.fertig]); jagd.J = J; crash.k = 1; crash.von = null; }
  const stand = jagd.fertig;
  if (frei) JAGD.jagdSchritt(jagd, dt, spieler, Z.imAuto, Z.blaulicht === SIRENE);
  if (frei && !stand) {
    if (jagd.fertig) crash.k = 0;       // eben am Wendeplatz angekommen: Jetzt rutscht er gegen die Mauer
    const str = woBinIch(jagd.x, jagd.z);
    if (Z.imAuto && str !== jagd.strasse) { if (jagd.strasse) UI.toast(`📻 Otto funkt: „Flüchtiger jetzt: ${str}!“`); jagd.strasse = str; }
    if (Z.imAuto && jagd.abstand > (J.def.fern ? J.def.fern + 15 : 150) && zeit > schimpfZeit) { schimpfZeit = zeit + 10; UI.toast('Otto: „Wir verlieren ihn! Gib Gas!“'); }
  }
  if (Z.ziel && !Z.flags[J.fertig] && (!J.warte || Z.flags[J.warte])) Z.ziel.wo = lauf ? null : ['stadt', jagd.x, jagd.z];       // der Wegweiser zeigt immer auf den Fluchtwagen (nicht, wenn der Fahrer zu Fuß flieht)
  // Am Ende steht der Wagen quer am Bordstein. Kommt man nah heran, geht die Geschichte weiter.
  // Am Ende rutscht der Wagen quer über den Wendeplatz und schlägt mit der Nase in die Gartenmauer (STORY.JAGD.crash).
  const C = J.def.crash, mauer = J.mauer && welt.einzeln && welt.einzeln[J.mauer];
  if (jagd.fertig && C) {
    if (!crash.von) crash.von = [jagd.x, jagd.z, jagd.h];
    if (crash.k < 1) { crash.k = Math.min(1, crash.k + dt / CRASH_ZEIT); if (crash.k >= 1) { KLANG.spiel('rumms'); if (Math.hypot(spieler.x - C[0], spieler.z - C[1]) < 60) ruck = Math.max(ruck, 0.5); } }
    const k = 1 - (1 - crash.k) * (1 - crash.k), [x0, z0, h0] = crash.von;       // erst schnell, dann langsamer
    jagd.x = x0 + (C[0] - x0) * k; jagd.z = z0 + (C[1] - z0) * k; jagd.h = h0 + (C[2] - h0) * k * k;
    fluchtwagen.position.set(jagd.x, 0, jagd.z); fluchtwagen.rotation.set(0, jagd.h, 0); fluchtwagen.rotateZ(crash.k >= 1 ? -0.035 : 0); autoRaeder(fluchtwagen, jagd.s + k * 4);
    crashBild(dt, crash.k >= 1, x0, z0, J);
  } else { fluchtwagen.position.set(jagd.x, 0, jagd.z); fluchtwagen.rotation.set(0, jagd.h, 0); autoRaeder(fluchtwagen, jagd.s); crashBild(dt, false); }
  // Nach dem Aufprall ist die Schnauze eingedrückt. Springt der Fahrer heraus, bleibt seine Tür offen stehen.
  const hin = !!(jagd.fertig && C && crash.k >= 1), ft = fluchtwagen.userData.tuer; autoSchaden(fluchtwagen, hin);
  if (hin) { fluchtwagen.position.x += Math.sin(jagd.h) * 0.3; fluchtwagen.position.z += Math.cos(jagd.h) * 0.3; }       // die Schnauze ist jetzt kürzer: So bleibt sie an der Mauer
  if (ft) { ft.soll = hin && J.tuer && Z.flags[J.tuer] ? 1 : 0; if (ft.auf !== ft.soll) tuerSchritt(fluchtwagen, dt * 1.8); }
  if (mauer && mauer.userData.lose) mauer.userData.lose.visible = !!(jagd.fertig && crash.k >= 1);
  // Am Ziel geht es erst weiter, wenn man in der Nähe angehalten hat.
  if (frei && jagd.fertig && crash.k >= 1 && !Z.flags[J.fertig] && jagd.abstand < 26) {
    if (!Z.imAuto || Math.abs(Z.auto.v) < STEHT) tu(J.akt);
    else if (haltHinweis !== 'jagd') { haltHinweis = 'jagd'; UI.toast('Da steht er! Halt mit Abstand an.'); }
  }
}

// ------------------------------------------------------------------ Verfolgung zu Fuß
// Jemand rennt weg – und zwar wirklich: Die Figur läuft ihre Runde entlang, schlägt Haken und reißt Kisten um (das rechnet js/hatz.js),
// du rennst hinterher (Tasten, Tippen oder den Finger auf dem Boden halten). Bist du nah genug, erscheint der große Knopf:
// zu Boden stoßen oder festhalten. Otto und die Kollegen von Möwe 12 schneiden ihm den Weg ab, wenn du sie rufst.
const OTTO_RENNT = 3.3, HELFER_TEMPO = 4.3;       // so schnell laufen Otto und die Kollegen bei einer Verfolgung (m/s)
const GRIFF_TEXT = { stoss: '💥 Zu Boden stoßen', halt: '✋ Festhalten', gestellt: '✋ Festnehmen' };
const KAM_SCHWENK = 1.6;       // so schnell dreht sich die Kamera bei einer Verfolgung zu Fuß höchstens hinter Kim (Bogenmaß je Sekunde)
let lauf = null, zeitlupe = 0, ruck = 0;       // zeitlupe = so viele Sekunden läuft alles noch langsam · ruck = so stark wackelt die Kamera gerade
const entwischt = new Set();                    // bei diesen Verfolgungen ist er schon einmal entwischt (dann gibt es die Auszeichnung nicht mehr)
const hatzDinge = [];                          // umgerissene Kisten und Tonnen (bleiben liegen, bis die nächste Verfolgung anfängt)
const laufFigur = id => welt.objekte.find(o => o.def.id === id && o.da);
const laufAktiv = () => !!lauf && !lauf.H.vorlauf && !lauf.ende;       // wird gerade wirklich gerannt?

function laufNeu(o, def, vor) {
  for (const d of hatzDinge) szene.remove(d.g); hatzDinge.length = 0;
  for (const G of gaeste) for (const c of G.leute) c.hilft = false;
  o.x = o.def.x; o.z = o.def.z; spieler.tap = null; o.rennt = true;
  polizistArme(o.mesh, null); polizistSchellen(o.mesh, null); o.mesh.userData.einmal = null;
  const H = HATZ.neueHatz(def, [o.x, o.z]); H.vorlauf = vor; H.h = o.mesh.rotation.y;
  lauf = { o, H, def, fertig: null, h0: o.mesh.userData.grund ?? o.mesh.rotation.y, ende: 0, helfer: [], finger: null, ottoWeg: null, nachher: null };
  if (!vor) laufLos();
}
// Jetzt zählt es: Otto und die Kollegen, die schon da sind, laufen los.
function laufLos() {
  const L = lauf, otto = welt.objekte.find(q => q.def.folgt && q.da && !q.fuehrt);
  UI.toast(document.body.classList.contains('finger') ? 'Hinterher! Finger auf den Boden halten = dorthin rennen' : 'Hinterher! Pfeiltasten = rennen · Leertaste = zugreifen');
  if (otto) {
    if (L.def.ottoStart) { otto.x = L.def.ottoStart[0]; otto.z = L.def.ottoStart[1]; }       // er kommt hinter dir aus derselben Tür (Tag 3: Hintertür vom Stadtarchiv)
    else if (abstand(otto.x, otto.z, spieler.x, spieler.z) > 14) { otto.x = Z.auto.x - Math.cos(Z.auto.h) * 2; otto.z = Z.auto.z + Math.sin(Z.auto.h) * 2; }       // er saß noch im Wagen: Er steigt auf seiner Seite aus
    L.ottoWeg = L.def.otto ? (wegSuchen(otto.x, otto.z, L.def.otto[0], L.def.otto[1]) || [L.def.otto]) : [];
    if (L.def.otto) L.helfer.push({ wer: otto, halb: true });
  }
  helferSchicken();
}
// Die Kollegen von Möwe 12 (wenn ihr Wagen schon steht) rennen zu ihren Stellen und schneiden dem Flüchtenden den Weg ab.
function helferSchicken() {
  const L = lauf; if (!L || L.H.vorlauf || !L.def.sperren) return;
  let k = 0;
  for (const G of gaeste) if (G.art === 'streife' && G.steht && abstand(G.x, G.z, L.o.x, L.o.z) < 220) for (const c of G.leute) {
    const p = L.def.sperren[k++ % L.def.sperren.length]; if (c.hilft) continue;
    c.hilft = true; c.ziel = null; c.eile = HELFER_TEMPO; c.pfad = wegSuchen(c.x, c.z, p[0], p[1]) || [p]; L.helfer.push({ wer: c });
  }
}
function laufVor(id, def) { const o = laufFigur(id); if (o) laufNeu(o, def, true); }
function laufStart(id, def) {
  if (Array.isArray(def)) def = { weg: def };
  const o = laufFigur(id); if (!o) return Promise.resolve('halt');
  if (lauf && lauf.o === o && lauf.H.vorlauf) { HATZ.hatzLos(lauf.H); laufLos(); } else laufNeu(o, def, false);
  return new Promise(fertig => { lauf.fertig = fertig; });
}
// Etwas Umgerissenes hinstellen: ein paar Kisten mit Obst (Markt) oder eine Mülltonne (Garten). Die Teile purzeln kurz und bleiben liegen.
function hatzDing(x, z, art) {
  const g = new THREE.Group(), teile = [];
  const holz = new THREE.MeshStandardMaterial({ color: art === 'tonne' ? '#2f6b3a' : '#b98a4e', roughness: 0.85 });
  if (art === 'tonne') { const t = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.05, 0.7), holz); const d = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.76), new THREE.MeshStandardMaterial({ color: '#23502b', roughness: 0.8 })); teile.push([t, 0.3], [d, 0.05]); }
  else { for (let i = 0; i < 4; i++) teile.push([new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.32, 0.42), holz), 0.17]);
    const bunt = ['#e8892a', '#d8261c', '#e9c53a', '#7fb23a'];
    for (let i = 0; i < 14; i++) teile.push([new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: bunt[i % 4], roughness: 0.6 })), 0.075]); }
  const liste = teile.map(([m, y], i) => { m.castShadow = true; g.add(m); const w = Math.random() * 6.28, r = (i < 4 ? 0.25 : 0.5) + Math.random() * (i < 4 ? 0.6 : 1.5);
    return { m, y, zx: Math.sin(w) * r, zz: Math.cos(w) * r, dreh: [(Math.random() - 0.5) * 3, Math.random() * 6, art === 'tonne' && i === 0 ? 1.571 : (Math.random() - 0.5) * 1.2] }; });
  g.position.set(x, 0, z); szene.add(g); hatzDinge.push({ g, liste, t: 0 });
}
function hatzDingeSchritt(dt) {
  for (const D of hatzDinge) { if (D.t >= 1) continue; D.t = Math.min(1, D.t + dt * 2.2); const k = 1 - (1 - D.t) * (1 - D.t);
    for (const q of D.liste) { q.m.position.set(q.zx * k, q.y + Math.sin(D.t * Math.PI) * 0.55 + (q.dreh[2] > 1.5 ? 0.0 : 0), q.zz * k); q.m.rotation.set(q.dreh[0] * k, q.dreh[1] * k, q.dreh[2] * k); }
    for (const q of D.liste) if (D.t >= 1 && q.dreh[2] > 1.5) q.m.position.y = 0.3; }
}
function laufSchritt(dt) {
  hatzDingeSchritt(dt);
  const L = lauf; if (!L) { if (ruck > 0) ruck = Math.max(0, ruck - dt * 2.5); return; }
  const H = L.H, o = L.o;
  const was = HATZ.hatzSchritt(H, dt, spieler, L.helfer.map(h => ({ x: h.wer.x, z: h.wer.z, halb: h.halb })));
  for (const e of was) {
    if (e.art === 'wurf') { hatzDing(e.x, e.z, L.def.wurfArt); KLANG.spiel('rumms', 0.8); UI.toast(L.def.wurfArt === 'tonne' ? 'Er reißt eine Tonne um – lauf außen herum!' : 'Er reißt Kisten um – lauf außen herum!'); }
    else if (e.art === 'stolper') { KLANG.spiel('rumms', 0.6); ruck = 0.7; UI.toast('Gestolpert! Weiter!'); }
    else if (e.art === 'haken') UI.toast('Er schlägt einen Haken!');
    else if (e.art === 'gestellt') { polizistArme(o.mesh, 'hoch'); UI.toast('Er sitzt in der Falle! Lauf hin und nimm ihn fest'); }
  }
  // Die Figur an ihren Platz. Beim Wenden dreht sie sich schnell, aber nicht in einem Bild.
  let w = H.h - o.mesh.rotation.y; while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; o.mesh.rotation.y += w * Math.min(1, dt * 12);
  o.x = H.x; o.z = H.z; o.mesh.position.set(o.x, hoehe(o.x, o.z), o.z); o.mesh.userData.selbst = true; o.rennt = true;
  if (L.schub > 0.05) { const [nx, nz] = schieben(H.x + Math.sin(H.h) * L.schub * dt, H.z + Math.cos(H.h) * L.schub * dt, 0.4); H.x = nx; H.z = nz; L.schub *= Math.max(0, 1 - dt * 3.2); }
  figurBewegen(o.mesh, dt, H.phase === 'lauf' ? H.v : 0);
  ruck = Math.max(0, ruck - dt * 2.5);
  if (L.nachher && (L.nachher.zeit -= dt) <= 0) { const n = L.nachher; L.nachher = null; n.tun(); }
  // Die Kamera schwenkt hinter Kim, sodass der Flüchtende immer vor dir im Bild ist (nicht ruckartig, und nicht, wenn er direkt neben dir läuft).
  if (!H.vorlauf && !L.ende && H.abstand > 3.5) {
    let kw = Math.atan2(spieler.x - o.x, spieler.z - o.z) - kam.zw; while (kw > Math.PI) kw -= 2 * Math.PI; while (kw < -Math.PI) kw += 2 * Math.PI;
    const mehr = Math.max(-KAM_SCHWENK * dt, Math.min(KAM_SCHWENK * dt, kw * 2.5 * dt)); kam.zw += mehr; kam.w += mehr;
  }
  // Anzeige: Abstand, roter Rand und Herzschlag (je näher, desto schneller), großer Knopf
  if (H.vorlauf) { UI.hatz(null); UI.griff(null); return; }
  const nahK = Math.max(0, 1 - H.abstand / 22);
  if (!L.ende) {
    UI.hatz({ text: H.phase === 'gestellt' ? 'Er gibt auf – hin zu ihm!' : H.nah ? 'JETZT zugreifen!' : `🏃 Noch ${Math.round(H.abstand)} m`, nah: H.nah, anteil: 1 - H.abstand / (HATZ.WEG_WEIT * 1.3), rand: nahK * (0.3 + 0.25 * Math.sin(zeit * (5 + nahK * 9))) });
    const art = H.phase === 'gestellt' ? 'gestellt' : L.def.griff === 'halt' || L.def.griff === 'los' ? 'halt' : 'stoss';
    UI.griff(H.nah ? GRIFF_TEXT[art] + (document.body.classList.contains('finger') ? '' : '  (Leertaste)') : null, laufGriff);
    KLANG.herz(dt, 0.25 + nahK * 0.75);
  }
  // Zugegriffen: kurz zusehen, dann geht die Geschichte weiter.
  if (L.ende && (L.ende -= dt) <= 0) { laufAus(); L.fertig && L.fertig(H.wie); return; }
  if (H.phase === 'weg' && L.def.ende) { laufAus(); o.rennt = false; o.mesh.userData.selbst = false; L.fertig && L.fertig(H.los ? 'los' : false); return; }       // er ist am Ziel (im Bus): Die Geschichte erzählt weiter
  if (H.phase === 'weg') {
    if (L.def.orden) entwischt.add(L.def.orden);       // entwischt: Er steht wieder am Anfang, für den nächsten Versuch
    laufAus(); o.rennt = false; o.mesh.userData.selbst = false; o.x = o.def.x; o.z = o.def.z; o.ri = undefined; o.mesh.position.set(o.x, 0, o.z); o.mesh.rotation.y = L.h0;
    L.fertig && L.fertig(false);
  }
}
function laufAus() { for (const h of lauf.helfer) if (h.wer.pfad) h.wer.pfad = null; lauf = null; spieler.tap = null; UI.hatz(null); UI.griff(null); polizistArme(kim, null); }
// Kim läuft zu dem, der am Boden liegt, und kniet sich neben ihn (seit 29.12.2026). Die Hände gehen zu seinen Handgelenken auf dem Rücken.
const GUERTEL = 0.62;       // so weit vor der Stelle der Figur liegt die Hüfte, wenn sie auf dem Bauch liegt (Anteil der Hüfthöhe, siehe 'bauch' in polizist.js)
async function hinKnien(o) {
  if (Z.imAuto) return; const h = o.mesh.rotation.y, hoch = o.mesh.userData.hueftY || 1, s = Math.sin(h), c = Math.cos(h);
  const mitte = () => [o.mesh.position.x + s * hoch * (GUERTEL + 0.1), o.mesh.position.z + c * hoch * (GUERTEL + 0.1)], [mx, mz] = mitte();
  const seite = (spieler.x - mx) * c - (spieler.z - mz) * s >= 0 ? 1 : -1;       // auf welcher Seite steht Kim schon?
  await geheHin(mx + c * 0.72 * seite, mz - s * 0.72 * seite, undefined, 3.2);
  if (Z.imAuto || polizistTutGerade(o.mesh) !== 'bauch') return;
  const [x, z] = mitte(), blick = Math.atan2(x - spieler.x, z - spieler.z);
  // Zu ihm drehen (die Verfolgung läuft noch, deshalb hier von Hand statt über spieler.hZiel)
  effekte.push({ schritt(dt) { const w = drehung(spieler.h, blick); spieler.h += Math.sign(w) * Math.min(Math.abs(w), dt * 7); return Math.abs(w) > 0.01 && polizistTutGerade(kim) === 'festnehmen'; } });
  polizistTu(kim, 'festnehmen', { punkt: [x, o.mesh.position.y + 0.42, z] });
}
// Der große Knopf (oder die Leertaste): zugreifen.
function laufGriff() {
  const L = lauf; if (!laufAktiv()) return;
  const H = L.H, o = L.o, v0 = H.v, wie = HATZ.hatzGriff(H); H.v0 = v0;
  if (wie && L.def.orden && !entwischt.has(L.def.orden)) S.orden(L.def.orden);       // beim ersten Versuch gefangen
  if (!wie) { if (H.phase === 'lauf') { UI.toast('Daneben! Noch näher ran.'); polizistArme(kim, 'griff'); L.nachher = { zeit: 0.35, tun: () => polizistArme(kim, null) }; } return; }
  UI.hatz(null); UI.griff(null); spieler.tap = null; spieler.h = Math.atan2(o.x - spieler.x, o.z - spieler.z);
  if (wie === 'los') { polizistArme(kim, 'griff'); ruck = 0.5; KLANG.spiel('schloss'); UI.toast('Er reißt sich los! Aber du hast etwas in der Hand.'); L.nachher = { zeit: 0.6, tun: () => polizistArme(kim, null) }; return; }
  if (wie === 'stoss') {       // mit beiden Händen in den Rücken: Er schlägt lang hin
    const d = Math.max(0.1, H.abstand - 0.9); spieler.x += Math.sin(spieler.h) * d * 0.6; spieler.z += Math.cos(spieler.h) * d * 0.6;
    polizistArme(kim, 'stoss'); polizistTu(o.mesh, 'bauch', { tempo: 6 });       // er fällt nach vorn und liegt flach auf dem Bauch (kein Liegestütz mehr)
    KLANG.spiel('rumms'); zeitlupe = 0.6; ruck = 1; L.ende = 2.9; L.schub = Math.max(2.5, H.v0 || 0);       // er rutscht im Fallen noch ein Stück weiter
    L.nachher = { zeit: 0.5, tun: () => { polizistArme(kim, null); hinKnien(o); } };
  } else if (wie === 'halt') {       // an der Jacke gepackt: Beide bleiben stehen, er sinkt auf den Boden
    polizistArme(kim, 'griff'); ruck = 0.4; L.ende = 2.8;
    L.nachher = { zeit: 0.55, tun: () => { polizistTu(o.mesh, 'bauch', { tempo: 2.4 }); L.nachher = { zeit: 0.6, tun: () => { polizistArme(kim, null); hinKnien(o); } }; } };
  } else { polizistArme(kim, 'griff'); L.ende = 1.3; }
}

// ------------------------------------------------------------------ Schleichen
// Die Regeln (wer sieht wen, wie schnell wird der Wächter misstrauisch) rechnet js/schleichen.js. Hier ist nur das Bild dazu:
// der Wächter mit seiner Taschenlampe, der Balken oben, Kim in der Hocke, der gelbe Kreis am nächsten Lauschplatz.
let schleich = null;
const schleichAktiv = () => !!schleich && !schleich.pause;
const KEGEL_LANG = 11, KEGEL_WEIT = 0.3;       // so lang (Meter) und so breit (Bogenmaß nach jeder Seite) sieht man den Lichtstrahl im Nebel
// Der Strahl der Lampe: ein Kegel, der an der Hand hell ist und zum Ende hin im Nebel verschwindet
const kegel = (() => {
  const r = Math.tan(KEGEL_WEIT) * KEGEL_LANG, g = new THREE.CylinderGeometry(0.05, r, KEGEL_LANG, 28, 6, true); g.rotateX(-Math.PI / 2); g.translate(0, 0, KEGEL_LANG / 2);
  const p = g.attributes.position, f = []; for (let i = 0; i < p.count; i++) { const k = Math.max(0, 1 - p.getZ(i) / KEGEL_LANG); f.push(k * k, k * k, k * k * 0.92); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(f, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.visible = false; szene.add(m); return m;
})();
S.schleich = def => {
  const o = welt.objekte.find(q => q.def.id === def.waechter && q.da); if (!o) return Promise.resolve({ entdeckt: 0, beweise: [] });
  const G = SCHLEICH.neuesSchleichen(def); spieler.tap = null; o.rennt = true;
  kam.zw = kam.w = Math.atan2(spieler.x - G.w.x, spieler.z - G.w.z); kam.zneig = kam.neig = 0; kam.zmal = 1;       // die Kamera schaut an Kim vorbei zum Wächter
  UI.toast(document.body.classList.contains('finger') ? 'Tippe hinter die nächste Deckung. Bleib aus dem Lichtstrahl!' : 'Schleichen: Pfeiltasten oder klicken. Bleib aus dem Lichtstrahl!');
  return new Promise(fertig => { schleich = { G, o, fertig, pause: false, still: 0 }; });
};
function schleichBild(dt, frei) {
  const L = schleich; if (!L) return;
  if (L.folgt) return schattenBild(L, dt, frei);
  const { G, o } = L, F = G.def.feld;
  spieler.x = Math.max(F[0], Math.min(F[2], spieler.x)); spieler.z = Math.max(F[1], Math.min(F[3], spieler.z));
  if (frei && !L.pause) for (const e of SCHLEICH.schleichSchritt(G, dt, spieler)) {
    if (e.art === 'beweis') { KLANG.spiel('pling'); UI.toast('🔎 ' + e.stelle.text); }
    else if (e.art === 'verpasst') UI.toast('Einen Lauschplatz hast du ausgelassen.');
    else if (e.art === 'entdeckt') schleichErwischt(L);
    else if (e.art === 'fertig') { schleichAus(); L.fertig({ entdeckt: G.entdeckt, beweise: G.beweise }); return; }
  }
  // Der Wächter an seinen Platz
  const w = G.w; o.x = w.x; o.z = w.z; o.mesh.position.set(w.x, hoehe(w.x, w.z), w.z); o.mesh.rotation.y = w.h; o.mesh.userData.selbst = true; o.mesh.userData.grund = w.h;
  figurBewegen(o.mesh, dt, w.geht && !L.pause ? 1.05 : 0);
  // Kim duckt sich, sobald sie steht
  L.still = spieler.tempo ? 0 : L.still + dt;
  if (L.still > 0.15 && polizistTutGerade(kim) !== 'hocken') polizistTu(kim, 'hocken', { hoch: 0.5 }); else if (!L.still && polizistTutGerade(kim)) polizistTu(kim, null);
  // Der Balken und das Ziel
  const s = G.def.stellen[G.i], da = s && abstand(spieler.x, spieler.z, s.x, s.z) < s.r;
  if (Z.ziel && s) Z.ziel.wo = ['stadt', s.x, s.z];
  if (L.pause) return UI.hatz(null);
  UI.hatz({ text: G.sieht ? '👁 Er schaut zu dir! Duck dich!' : da ? 'Still bleiben und beobachten …' : G.sorge > 0.05 ? 'Er horcht …' : '🤫 Schleich zum gelben Kreis', nah: G.sorge > 0.6, anteil: da && !G.sieht && G.sorge < 0.05 ? G.halt / s.sek : G.sorge, rand: G.sorge * 0.6 });
  KLANG.herz(dt, 0.1 + G.sorge * 0.9);
}
async function schleichErwischt(L) {
  L.pause = true; spieler.tap = null; ruck = 0.5; KLANG.spiel('rumms', 0.4);
  const sagt = L.G.def.erwischt || ['Der Große: „Wer ist da?“', 'Otto flüstert: „Runter! … Er hält dich für eine Katze. Noch einmal, Kim.“'];
  UI.toast(sagt[0]); await warte(0.9);
  await abblenden(true);
  [spieler.x, spieler.z] = L.G.sicher; spieler.h = Math.atan2(L.G.w.x - spieler.x, L.G.w.z - spieler.z);
  const p = L.G.def.plaetze[0]; Object.assign(L.G.w, { x: p[0], z: p[1], h: p[2], i: 0, warte: p[3] });
  await warte(0.3); await abblenden(false);
  UI.toast(sagt[1]); L.pause = false;
}
// ------------------------------------------------------------------ Löschen (Tag 8)
// Die Regeln (Reichweite, Hitze, Rauch, Wiederanzünden) rechnet js/loeschen.js. Hier ist nur das Bild dazu:
// Flammen und Rauch am Schuppen, der Löschstrahl, der Balken oben. Die Flammen sieht man auch vor und nach dem Spiel (STORY.BRAND8 sagt, wie stark).
let loesch = null, brand = null;
const loeschAktiv = () => !!loesch && !loesch.ende;
const FLAMMEN = 6, RAUCH_ZAHL = 44;
function brandBauen() {
  const B = STORY.BRAND8, g = new THREE.Group(); szene.add(g);
  const farben = ['#ff5a10', '#ff8a1e', '#ffb428', '#ffd95a'];
  const herde = B.herde.map(h => {
    const hg = new THREE.Group(); hg.position.set(h.x, hoehe(h.x, h.z), h.z); g.add(hg);
    const zungen = [];
    for (let i = 0; i < FLAMMEN; i++) {
      const hoch = 1.1 + (i % 3) * 0.55, m = new THREE.Mesh(new THREE.ConeGeometry(0.34 - (i % 3) * 0.06, hoch, 7, 1, true),
        new THREE.MeshBasicMaterial({ color: farben[i % 4], transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.geometry.translate(0, hoch / 2, 0); m.position.set(Math.cos(i * 2.2) * 0.42, 0, Math.sin(i * 2.2) * 0.34); m.userData.p = i * 1.7; hg.add(m); zungen.push(m);
    }
    const glut = new THREE.Mesh(new THREE.CircleGeometry(0.9, 14), new THREE.MeshBasicMaterial({ color: '#1a1512', transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    glut.rotation.x = -Math.PI / 2; glut.position.y = 0.03; hg.add(glut);
    return { hg, zungen, kraft: 0 };
  });
  const lampe = new THREE.PointLight('#ff7a2a', 0, 16, 1.6); lampe.position.set(B.herde[1].x, 1.6, B.herde[1].z + 1); g.add(lampe);
  const rauch = [];
  for (let i = 0; i < RAUCH_ZAHL; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: '#2a2826', transparent: true, opacity: 0, depthWrite: false }));
    m.userData = { t: Math.random() * 4, lebt: 0 }; m.visible = false; g.add(m); rauch.push(m);
  }
  // Der Löschstrahl: ein heller Kegel von Kims Händen zum Feuer
  const strahl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.42, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#f4f6f8', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  strahl.geometry.rotateX(Math.PI / 2); strahl.geometry.translate(0, 0, 0.5); strahl.visible = false; g.add(strahl);
  // Wo ein Feuerlöscher hängt (nur während des Löschens zu sehen)
  const flaschen = [0, 1, 2].map(() => { const f = new THREE.Group(), k = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 10), new THREE.MeshStandardMaterial({ color: '#d0201a', roughness: 0.4 })); k.position.y = 0.95;
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.12, 8), new THREE.MeshStandardMaterial({ color: '#222' })); d.position.y = 1.26;
    const r = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 24), new THREE.MeshBasicMaterial({ color: '#ff4a3a', side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.y = 0.05; f.add(k, d, r); f.visible = false; g.add(f); return f; });
  return { g, herde, lampe, rauch, strahl, flaschen, t: 0, neu: 0 };
}
function brandBild(dt) {
  const B = STORY.BRAND8, stand = Z.ort === 'stadt' && welt.stadt ? B.stand(Z.flags) : 0;
  if (!stand && !loesch) { if (brand) brand.g.visible = false; return; }
  if (abstand(spieler.x, spieler.z, B.dach[0], B.dach[1]) > 260) { if (brand) brand.g.visible = false; return; }
  if (!brand) brand = brandBauen();
  const R = brand; R.g.visible = true; R.t += dt;
  let summe = 0;
  R.herde.forEach((h, i) => {
    const soll = loesch ? loesch.G.herde[i].kraft : stand >= 1 ? 1 : 0;
    h.kraft += (soll - h.kraft) * Math.min(1, dt * 6); summe += h.kraft;
    for (const z of h.zungen) { const k = h.kraft * (0.75 + 0.3 * Math.sin(R.t * 9 + z.userData.p) + 0.12 * Math.sin(R.t * 23 + z.userData.p * 2)); z.visible = h.kraft > 0.03; z.scale.set(0.5 + h.kraft * 0.6, Math.max(0.05, k), 0.5 + h.kraft * 0.6); z.rotation.z = Math.sin(R.t * 5 + z.userData.p) * 0.12 + 0.1; }
  });
  R.lampe.intensity = summe * (2.2 + Math.sin(R.t * 17) * 0.5);
  // Rauch: aus jedem Herd und aus dem Dach, zieht mit dem Wind
  const quellen = []; R.herde.forEach((h, i) => { if (h.kraft > 0.08) quellen.push([B.herde[i].x, 1.6, B.herde[i].z, h.kraft]); });
  if (stand) quellen.push([B.dach[0], 2.9, B.dach[1], stand >= 1 ? 1.3 : stand * 3]);
  R.neu -= dt;
  for (const m of R.rauch) {
    const u = m.userData;
    if (u.lebt <= 0) { if (R.neu <= 0 && quellen.length) { const q = quellen[Math.floor(Math.random() * quellen.length)]; R.neu = 0.09 / Math.max(0.25, q[3]); u.lebt = u.dauer = 4.5 + Math.random() * 2; u.k = Math.min(1.2, q[3]); m.position.set(q[0] + (Math.random() - 0.5) * 0.9, q[1], q[2] + (Math.random() - 0.5) * 0.9); m.visible = true; } else { m.visible = false; } continue; }
    u.lebt -= dt; const a = 1 - u.lebt / u.dauer;
    m.position.x += (B.wind[0] * (1 + a * 2.2)) * dt; m.position.z += (B.wind[1] * (1 + a * 2.2)) * dt; m.position.y += (2.2 - a * 0.9) * dt;
    m.scale.setScalar(0.8 + a * 3.4); m.material.opacity = Math.sin(Math.min(1, a * 1.15) * Math.PI) * 0.5 * u.k;
  }
  if (!loesch) { R.strahl.visible = false; for (const f of R.flaschen) f.visible = false; }
}
// S.loesche(def): Zurück kommt { geschafft, grund ('zeit' | 'ohne'), heiss, wieder }.
S.loesche = def => {
  if (Z.imAuto) return Promise.resolve({ geschafft: true, heiss: 0, wieder: 0 });
  const G = LOESCH.neuesLoeschen(def); spieler.tap = null;
  S.schau(def.herde[1].x, def.herde[1].z); kam.zneig = 0; kam.zmal = 1.15; kamGrenzen();
  UI.toast('🧯 Hol einen Feuerlöscher (roter Kreis). Dann drei Schritte vor das Feuer stellen und stehen bleiben!');
  return new Promise(fertig => { loesch = { G, fertig, ende: 0 }; });
};
function loeschBild(dt, frei) {
  const L = loesch; if (!L) return; const { G } = L, R = brand;
  if (frei) for (const e of LOESCH.loeschSchritt(G, dt, spieler)) {
    if (e.art === 'geholt') { KLANG.spiel('pling'); UI.toast('🧯 ' + e.station.name); }
    else if (e.art === 'aus') { KLANG.spiel('pling'); UI.toast('✔ ' + e.herd.name + ': aus!'); }
    else if (e.art === 'neu') { KLANG.spiel('rumms', 0.4); ruck = Math.max(ruck, 0.3); UI.toast('🔥 ' + e.herd.name + ' brennt wieder! Der Nachbar hat ihn angesteckt.'); }
    else if (e.art === 'leer') UI.toast('Der Feuerlöscher ist leer!');
    else if (e.art === 'heiss') {       // zurückweichen: weg vom nächsten Herd und gegen den Wind
      let nx = 0, nz = 0, weit = 1e9; for (const h of G.herde) { const d = abstand(spieler.x, spieler.z, h.x, h.z); if (h.kraft > 0 && d < weit) { weit = d; nx = spieler.x - h.x; nz = spieler.z - h.z; } }
      const l = Math.hypot(nx, nz) || 1, rx = nx / l - G.wind[0] * 0.8, rz = nz / l - G.wind[1] * 0.8 - 0.4, rl = Math.hypot(rx, rz) || 1;
      spieler.tap = null; spieler.x += rx / rl * 2.6; spieler.z += rz / rl * 2.6; ruck = 0.5; KLANG.spiel('rumms', 0.3);
      UI.toast(e.rauch ? '💨 Du bekommst keine Luft! Raus aus dem Rauch, auf die Seite, von der der Wind kommt.' : '🔥 Zu heiß! Halte drei Schritte Abstand.');
    }
    else if (e.art === 'fertig' || e.art === 'zeit' || e.art === 'ohne') { L.ende = 0.8; L.erg = { geschafft: e.art === 'fertig', grund: e.art, heiss: G.heiss, wieder: G.wieder }; }
  }
  // Kim hält den Löscher auf das Feuer
  if (G.spruehen && G.ziel) { spieler.h = Math.atan2(G.ziel.x - spieler.x, G.ziel.z - spieler.z); if (polizistTutGerade(kim) !== 'greifen') polizistTu(kim, 'greifen', { hoch: 1.0, weit: 0.5, beide: true }); }
  else if (polizistTutGerade(kim) === 'greifen') polizistTu(kim, null);
  if (R) {
    R.strahl.visible = G.spruehen && !!G.ziel;
    if (R.strahl.visible) { const y = kimY + 1.05, vx = spieler.x + Math.sin(spieler.h) * 0.45, vz = spieler.z + Math.cos(spieler.h) * 0.45; R.strahl.position.set(vx, y, vz); R.strahl.lookAt(G.ziel.x, kimY + 0.35, G.ziel.z); R.strahl.scale.set(1, 1, Math.max(0.5, Math.hypot(G.ziel.x - vx, G.ziel.z - vz, 0.7))); }
    G.stationen.forEach((s, i) => { const f = R.flaschen[i]; if (!f) return; f.visible = !s.leer && G.t >= (s.ab || 0); f.position.set(s.x, hoehe(s.x, s.z), s.z); f.children[2].scale.setScalar(1 + 0.12 * Math.sin(R.t * 5)); });
  }
  if (L.ende) {
    if ((L.ende -= dt) <= 0) { loesch = null; UI.hatz(null); polizistTu(kim, null); if (Z.ziel) Z.ziel.wo = null; if (R) { R.strahl.visible = false; for (const f of R.flaschen) f.visible = false; } L.fertig(L.erg); }
    return;
  }
  // Der Balken oben und der Wegweiser
  const st = G.tank <= 0 ? LOESCH.naechsteStation(G, spieler) : null, voll = '▮'.repeat(Math.ceil(G.tank * 5)) + '▯'.repeat(5 - Math.ceil(G.tank * 5)), s = Math.max(0, Math.ceil(G.zeit));
  if (Z.ziel) Z.ziel.wo = st ? ['stadt', st.x, st.z] : null;
  const text = st ? '🧯 Hol den ' + st.name + '!' : G.strafe > 0 ? '🥵 Zurück!' : G.zuNah ? '🔥 Zu nah! Zwei Schritte zurück!' : G.imRauch ? '💨 Du stehst im Rauch! Geh auf die andere Seite!'
    : G.spruehen ? '🧯 ' + G.ziel.name + ' ' + voll : G.ziel ? 'Stehen bleiben und draufhalten! ' + voll : 'Stell dich drei Schritte vor das Feuer ' + voll;
  UI.hatz({ text: text + ' · ' + s + ' s', nah: G.zeit < 15 || G.hitze > 0.6, anteil: G.zeit / G.def.zeit, rand: G.hitze * 0.7 });
  KLANG.herz(dt, 0.25 + G.hitze * 0.75);
}

// ------------------------------------------------------------------ Kleine Streifeneinsätze (js/einsaetze.js)
// Beim Fahren meldet sich die Leitstelle mit einem Angebot. Annehmen kann man es über das Funkgerät, muss man aber nicht.
let kleinT = 0;
function kleineSchritt(dt, frei) {
  if (Z.eil && frei) {
    const E = Z.eil, vor = E.rest; E.rest -= dt;
    const s = Math.max(0, Math.ceil(E.rest)), knapp = E.rest < 12;
    if (vor > 0 && E.rest <= 0) UI.toast('Die Zeit ist um. Fahr weiter, sie brauchen die Kühlbox trotzdem!');
    if (knapp && E.rest > 0 && Math.ceil(vor) !== s) KLANG.spiel('pling', 0.3);
    UI.hatz({ text: E.rest > 0 ? `${E.text} · noch ${s} s` : `${E.text} · beeil dich!`, nah: knapp, anteil: E.rest / E.von, rand: knapp && E.rest > 0 ? 0.25 : 0 });
  }
  if (!frei || lauf || schleich) return;
  const weg = KLEINE.abgelaufen(Z.flags);
  if (weg) { for (const m of KLEINE.merkerVon(weg.id)) delete Z.flags[m]; for (const zo of STORY.ZONEN) if (KLEINE.merkerVon(weg.id).includes(zo.wenn)) delete Z.flags['zone_' + zo.id];
    if (Z.eil) S.eilEnde(); UI.toast('📻 Möwe 12 übernimmt den kleinen Einsatz'); sichtbarkeit(); return; }
  const a = Z.ort === 'stadt' && Z.imAuto && !Z.privat && !Z.streife && !jagdOffen() && KLEINE.angebot(Z.flags);
  if (!a || Z.klein === a.id || !Z.sachen.includes('funk')) return;
  if (Math.abs(Z.auto.v) > 3 && (kleinT += dt) > 8) { kleinT = 0; Z.klein = a.id; KLANG.spiel('funk'); UI.toast(`📻 Leitstelle: ${a.ruf}. Annehmen? Funkgerät öffnen (freiwillig)`); }
}

// ------------------------------------------------------------------ Wettlauf
// S.wettlauf(id, { weg: [[x, z], …], tempo }): Kim und die Person laufen den Weg um die Wette (Regeln: js/wettlauf.js). Zurück kommt { gewonnen, reihe, abstand } (Abstand am Ziel in Metern).
let wett = null;
S.wettlauf = (id, def) => {
  const o = welt.objekte.find(q => q.def.id === id && q.da); if (!o || Z.imAuto) return Promise.resolve({ gewonnen: false, reihe: 0 });
  o.fuehrt = null; o.rennt = true; spieler.tap = null; kam.zneig = 0; kam.zmal = 1; const G = WETT.neuerWettlauf(def.weg, def.tempo); kam.zw = kam.w = WETT.stelle(G, 1).h + Math.PI;
  document.getElementById('kGriff').classList.add('takt');
  UI.toast(document.body.classList.contains('finger') ? 'Tippe auf den Knopf, immer wenn er groß und grün ist!' : 'Leertaste drücken, immer wenn der Knopf groß und grün ist!');
  return new Promise(fertig => { wett = { G, o, fertig, falsch: 0, ende: 0 }; });
};
function wettDruck() {
  const L = wett; if (!L || L.ende) return; const wie = WETT.druck(L.G); if (!wie) return;
  if (wie === 'daneben') { L.falsch = 0.3; ruck = Math.max(ruck, 0.12); } else if (wie === 'gut' && L.G.reihe % 8 === 0) { KLANG.spiel('pling', 0.5); UI.toast(`${L.G.reihe} Schritte genau im Takt!`); }
}
function wettBild(dt) {
  const L = wett; if (!L) return; const { G, o } = L, b = document.getElementById('kGriff');
  for (const e of WETT.wettSchritt(G, dt)) { if (e === 'schlag') KLANG.spiel(G.zeit <= 0 ? 'pling' : 'schritt', G.zeit <= 0 ? 0.35 : 0.9); else if (e === 'fertig') { L.ende = 0.9; KLANG.spiel('pling'); } }
  // Beide auf den Weg stellen, nebeneinander. Nach dem Ziel laufen sie noch kurz aus.
  if (L.ende) { L.aus = (L.aus || 0) + dt; }
  const stell = (s, quer) => { const p = WETT.stelle(G, s); return [p.x + Math.cos(p.h) * quer, p.z - Math.sin(p.h) * quer, p.h]; }, sanft = (a, z, k) => a + Math.atan2(Math.sin(z - a), Math.cos(z - a)) * Math.min(1, dt * k);
  const [x, z, h] = stell(G.kim, 0.7), [ex, ez, eh] = stell(G.er, -0.7), los = G.zeit >= 0 && !L.ende, k = Math.min(1, dt * 14);
  spieler.x += (x - spieler.x) * k; spieler.z += (z - spieler.z) * k; spieler.h = sanft(spieler.h, h, 9); spieler.tempo = los ? G.vKim : 0;
  o.x += (ex - o.x) * k; o.z += (ez - o.z) * k; o.mesh.position.set(o.x, hoehe(o.x, o.z), o.z); o.mesh.rotation.y = sanft(o.mesh.rotation.y, eh, 9); o.mesh.userData.selbst = true; o.mesh.userData.grund = eh; figurBewegen(o.mesh, dt, los ? G.vEr : 0);
  kam.zw = sanft(kam.zw, spieler.h + Math.PI, 1.6);
  L.falsch = Math.max(0, L.falsch - dt);
  const nah = Math.max(0, 1 - WETT.daneben(G) / (WETT.TAKT / 2)), rest = Math.round(G.lang - G.kim), vor = G.kim - G.er;
  b.classList.toggle('jetzt', WETT.daneben(G) < WETT.GUT && !L.falsch); b.classList.toggle('falsch', L.falsch > 0); b.style.transform = `translateX(-50%) scale(${(0.72 + 0.36 * nah * nah).toFixed(3)})`;
  UI.griff(G.zeit < -0.3 ? 'Gleich …' : '👟 Jetzt!', wettDruck);
  UI.hatz({ text: G.zeit < 0 ? `Auf die Plätze … ${Math.ceil(-G.zeit / WETT.TAKT)}` : L.ende ? (G.gewonnen ? '🏁 Erster!' : '🏁 Zweiter!') : `🏃 Noch ${rest} m · ${vor > 0.5 ? `${Math.round(vor) || 1} m vorn` : vor < -0.5 ? `${Math.round(-vor) || 1} m zurück` : 'gleichauf'}`, nah: false, anteil: G.schwung, rand: 0 });
  if (L.ende && (L.ende -= dt) <= 0) { wett = null; o.rennt = false; o.mesh.userData.selbst = false; b.classList.remove('takt', 'jetzt', 'falsch'); b.style.transform = ''; UI.griff(null); UI.hatz(null); spieler.tempo = 0; L.fertig({ gewonnen: G.gewonnen, reihe: G.beste, abstand: Math.abs(G.kim - G.er) }); }
}

// ------------------------------------------------------------------ Beschatten
// Die Regeln rechnet js/beschatten.js. Zurück kommt { entdeckt, beweise }. sagt = { bemerkt, tipp }: was eingeblendet wird, wenn die Person Kim bemerkt.
S.beschatte = (def, sagt = {}) => {
  const o = welt.objekte.find(q => q.def.id === def.wer && q.da); if (!o) return Promise.resolve({ entdeckt: 0, beweise: [] });
  const G = BESCHATT.neuesBeschatten(def); spieler.tap = null; o.fuehrt = null; o.rennt = true; S.schau(G.w.x, G.w.z); kam.zneig = 0; kam.zmal = 1.3; kamGrenzen();       // ein Stück weiter weg, damit man ihn sieht
  UI.toast(document.body.classList.contains('finger') ? 'Tippe, wohin du schleichen willst. Bleibt er stehen: in Deckung!' : 'Beschatten: Pfeiltasten oder klicken. Bleibt er stehen: in Deckung!');
  return new Promise(fertig => { schleich = { G, o, fertig, pause: false, still: 0, folgt: true, sagt }; });
};
function schattenBild(L, dt, frei) {
  const { G, o } = L, w = G.w;
  if (frei) for (const e of BESCHATT.beschattSchritt(G, dt, spieler)) {
    if (e.art === 'tut') { if (e.stelle.tut) polizistTu(o.mesh, e.stelle.tut, { hoch: 0.9, weit: 0.5 }); }
    else if (e.art === 'beweis') { KLANG.spiel('pling'); UI.toast('🔎 ' + e.stelle.text); }
    else if (e.art === 'verpasst') UI.toast('Hier hast du etwas verpasst.');
    else if (e.art === 'entdeckt') { ruck = 0.4; KLANG.spiel('rumms', 0.35); UI.toast(L.sagt.bemerkt || '„Ist da wer?“'); warte(2.6).then(() => { if (schleich === L && L.sagt.tipp) UI.toast(L.sagt.tipp); }); }
    else if (e.art === 'fertig') { polizistTu(o.mesh, null); schleichAus(); L.fertig({ entdeckt: G.entdeckt, beweise: G.beweise }); return; }
  }
  if (G.art !== 'tut' && L.tat) polizistTu(o.mesh, null); L.tat = G.art === 'tut';
  o.x = w.x; o.z = w.z; o.mesh.position.set(w.x, hoehe(w.x, w.z), w.z); o.mesh.rotation.y = G.art === 'schaut' ? w.blick : w.h; o.mesh.userData.selbst = true; o.mesh.userData.grund = w.h;
  figurBewegen(o.mesh, dt, w.geht && frei ? (G.fern ? 0.9 : 1.7) : 0);
  // Hinter einer Deckung duckt sich Kim, sobald sie steht
  L.still = spieler.tempo ? 0 : L.still + dt;
  if (L.still > 0.15 && G.gedeckt && polizistTutGerade(kim) !== 'hocken') polizistTu(kim, 'hocken', { hoch: 0.5 }); else if (!L.still && polizistTutGerade(kim)) polizistTu(kim, null);
  // Die Kamera schaut an Kim vorbei zu ihm: Läuft er aus dem Bild, dreht sie langsam nach
  const soll = Math.atan2(spieler.x - w.x, spieler.z - w.z), d = Math.atan2(Math.sin(soll - kam.zw), Math.cos(soll - kam.zw));
  if (Math.abs(d) > 0.6) kam.zw += Math.sign(d) * Math.min(Math.abs(d) - 0.6, dt * 0.9);
  if (Z.ziel) Z.ziel.wo = ['stadt', w.x, w.z];
  const achtung = G.art === 'horcht' || G.art === 'schaut';
  UI.hatz({ text: G.sieht ? '👁 Er schaut zu dir! In Deckung!' : achtung ? (G.gedeckt ? '🤫 Er sieht sich um … bleib so!' : '⚠️ Er bleibt stehen! In Deckung!') : G.fern ? 'Er ist weit weg. Näher heran!' : G.art === 'tut' ? (G.halt ? '🔎 Was tut er da?' : 'Er tut etwas. Näher heran!') : '👣 Bleib an ihm dran', nah: achtung || G.sorge > 0.6, anteil: G.sorge, rand: Math.max(achtung ? 0.2 : 0, G.sorge * 0.6) });
  KLANG.herz(dt, achtung ? 0.5 + G.sorge * 0.5 : 0.1 + G.sorge * 0.8);
}
function schleichAus() { schleich.o.rennt = false; schleich.o.mesh.userData.selbst = false; schleich = null; UI.hatz(null); spieler.tap = null; if (Z.ziel) Z.ziel.wo = null; }
// Die Taschenlampe des Großen: Er hat sie an Tag 6 am Kai in der Hand. Dafür leuchtet dieselbe Lampe, die sonst Kim trägt (Kim ist in Zivil, seine bleibt aus).
function waechterLampe() {
  // Auch an Tag 7 leuchtet er: solange er am Kai sucht (k7hacke bis k7hackeweg)
  const f = Z.flags, an6 = f.k6da && !f.k6flucht && !f.k6weg, an7 = f.k7hacke && !f.k7hackeweg, an = (an6 || an7) && welt.stadt;
  const o = an && (schleich && !schleich.folgt ? schleich.o : welt.objekte.find(q => q.def.id === (an7 ? 'gross7' : 'gross6') && q.da && (an7 || !q.fuehrt) && !q.auf));       // an Tag 7 leuchtet er schon, während er herankommt
  kegel.visible = !!o; if (!o) return;
  const h = schleich && !schleich.folgt ? schleich.G.w.blick : o.mesh.rotation.y, x = (o.x ?? o.def.x) + Math.sin(h) * 0.45, z = (o.z ?? o.def.z) + Math.cos(h) * 0.45;
  kegel.position.set(x, 1.25, z); kegel.rotation.set(0.07, h, 0, 'YXZ');
  lampe.intensity = 70; lampe.angle = 0.42; lampe.distance = 26; lampe.penumbra = 0.6; lampe.color.set('#fff1cf');
  lampe.position.set(x, 1.35, z); lampe.target.position.set(x + Math.sin(h) * 9, 0.35, z + Math.cos(h) * 9);
}

// ------------------------------------------------------------------ Dinge, die von selbst fahren (der Transporter, der Kutter)
// S.faehrt(id, [[x, z], …], { tempo, sanft: langsam auslaufen, rueck: rückwärts, mit: wer an Bord ist }) – das Versprechen ist erfüllt, wenn es steht.
const fahrten = [];
S.faehrt = (id, weg, wie = {}) => {
  const o = welt.objekte.find(q => q.def.id === id && q.da); if (!o || weg.length < 2) return Promise.resolve();
  for (let i = fahrten.length - 1; i >= 0; i--) if (fahrten[i].o === o) fahrten.splice(i, 1)[0].fertig();
  const kurve = new THREE.CatmullRomCurve3(weg.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'); kurve.arcLengthDivisions = 400;
  return new Promise(fertig => { const F = { o, kurve, lang: kurve.getLength(), s: 0, v: wie.sanft || !wie.rueck ? wie.tempo || 6 : 0, wie, fertig }; fahrten.push(F); fahrtStellen(F); });
};
function fahrtStellen(F) {
  const k = Math.min(1, F.s / F.lang), p = F.kurve.getPointAt(k), t = F.kurve.getTangentAt(Math.min(k, 0.999)), m = F.o.mesh;
  m.position.x = p.x; m.position.z = p.z; m.rotation.y = Math.atan2(t.x, t.z) + (F.wie.rueck ? Math.PI : 0);
  if (m.userData.raeder) autoRaeder(m, F.s);
}
function fahrtenSchritt(dt) {
  for (let i = fahrten.length - 1; i >= 0; i--) {
    const F = fahrten[i], max = F.wie.tempo || 6, rest = F.lang - F.s, brems = F.wie.sanft ? 0.55 : 2.6;       // brems: so stark wird am Ende gebremst (m/s²)
    F.v = Math.max(0.25, Math.min(max, F.v + 1.6 * dt, Math.sqrt(2 * brems * Math.max(0, rest)))); F.s += F.v * dt;
    fahrtStellen(F);
    if (F.s >= F.lang) { fahrten.splice(i, 1); F.fertig(); }
  }
  for (const o of welt.objekte) {
    if (!o.da) continue;
    if (o.def.schwimmt) { o.mesh.position.y = (o.def.y || 0) + Math.sin(zeit * 0.9 + o.def.x) * 0.06; o.mesh.rotation.z = Math.sin(zeit * 0.7) * 0.012; }       // im Wasser schaukelt es ein wenig
    if (o.mesh.userData.ladung) o.mesh.userData.ladung.visible = !!Z.flags[o.def.ladung];
    if (o.auf) {       // wer an Bord ist, fährt mit
      const A = o.auf, m = A.ding.mesh; if (A.k < 1) A.k = Math.min(1, A.k + dt / 0.75);
      bildOrt.set(...A.platz).applyEuler(m.rotation).add(m.position);
      const k = A.k; o.x = A.von[0] + (bildOrt.x - A.von[0]) * k; o.z = A.von[2] + (bildOrt.z - A.von[2]) * k;
      o.mesh.position.set(o.x, A.von[1] + (bildOrt.y - A.von[1]) * k + Math.sin(k * Math.PI) * 0.7, o.z); o.mesh.userData.selbst = false;
    }
  }
}
// Jemand springt auf ein Ding (vom Kai auf den Kutter) und bleibt dort. platz = [quer, hoch, längs] vom Ding aus
S.springt = (id, ding, platz) => {
  const o = welt.objekte.find(q => q.def.id === id && q.da), d = welt.objekte.find(q => q.def.id === ding && q.da); if (!o || !d) return Promise.resolve();
  o.fuehrt = null; o.auf = { ding: d, platz, k: 0, von: [o.x ?? o.def.x, o.mesh.position.y, o.z ?? o.def.z] }; o.mesh.userData.grund = o.mesh.rotation.y;
  return warte(0.8);
};
// Die Kamera schaut an Kim vorbei zu einer Stelle (damit man sieht, wer dort gerade wegrennt)
S.schau = (x, z) => { kam.zw = kam.w = Math.atan2(spieler.x - x, spieler.z - z); };
// Kim und das Auto gleich an eine Stelle setzen (am Anfang von Tag 6 steht Kim schon am Kai)
S.stelleKim = (x, z, h) => { if (Z.imAuto) Z.imAuto = false; liegenAus(); if (Z.ort !== 'stadt') ortLaden('stadt', x, z); spieler.x = x; spieler.z = z; spieler.h = h; spieler.tap = null; kimY = hoehe(x, z); spur.length = 0; sichtbarkeit();
  for (const o of welt.objekte) if (o.def.folgt && o.da) { o.fuehrt = null; o.x = x - Math.cos(h) * 1.2 - Math.sin(h) * 0.8; o.z = z + Math.sin(h) * 1.2 - Math.cos(h) * 0.8; }       // wer Kim nachläuft (Otto an Tag 7), steht gleich daneben
  kam.zw = kam.w = h + Math.PI; kameraSetzen(1); };
S.stelleAuto = (x, z, h) => { Z.auto.x = x; Z.auto.z = z; Z.auto.h = h; FAHR.halt(Z.auto); };

// ------------------------------------------------------------------ Verstärkung anfordern
// In welchem Einsatz steckst du gerade? Nur dann gibt es den Knopf "📻 Verstärkung".
function einsatz() {
  const f = Z.flags;
  if (!Z.sachen.includes('funk') || Z.ort === 'wache' || (Z.ort === 'stadt' && wacheNah())) return null;
  if (f.k7) return null;       // Tag 7 und 8: Verstärkung ruft Otto selbst
  if (f.k6) return f.k6flucht && !f.k6gefasst ? 'k6' : null;       // Tag 6: die Verfolgung vom Kai bis zum Stadtpark
  if (f.k3) return f.k3flieht && !f.k3gefasst ? 'k3' : null;       // Tag 3: nur in der Nacht am Stadtarchiv, wenn der Junge wegrennt
  if (f.k2) return null;       // Kapitel 2 ist eine Ermittlung, kein Einsatz mit Verstärkung
  if (f.unfall && !f.flucht) return 'unfall';
  if (f.flucht && !f.jagdFertig) return 'jagd';
  if (f.markt && !f.marktFertig) return 'markt';
  if (f.alarm && !f.museumFertig) return 'museum';
  return null;
}
function verstDruck() {
  KLANG.an();
  const E = einsatz(); if (!E) return;
  if (laufAktiv()) {       // mitten in der Verfolgung zu Fuß: kein langes Gespräch, ein Ruf ins Funkgerät
    KLANG.spiel('funk');
    if (Z.flags['verst_' + E]) { UI.toast('📻 Möwe 12: „Sind gleich bei euch!“'); helferSchicken(); return; }
    Z.flags['verst_' + E] = true; if (E !== 'k3') S.punkte(1, 'Verstärkung gerufen');
    UI.toast('📻 Kim: „Möwe 12, er läuft uns weg! Schneidet ihm den Weg ab!“');
    const A = lauf.def.anfahrt;
    if (A && !gaeste.some(G => G.art === 'streife' && abstand(G.x, G.z, lauf.o.x, lauf.o.z) < 220)) gastRufen('streife', A.ziel, { ...A, tempo: 22 });
    helferSchicken();
    return;
  }
  if (beschaeftigt || UI.offen() || KARTE.kartOffen()) return;
  tu('verstaerkung');
}

// ------------------------------------------------------------------ Einsatzwagen, die zu Hilfe kommen
// Der Rettungswagen ist der weiße Kastenwagen mit Koffer, rot-orangen Streifen und Blaulicht (rettungswagenModell in welt.js), die zweite Streife ein Wagen wie deiner.
// Sie fahren über das Straßennetz an (Strecke: anfahrt in jagd.js), halten, und zwei Leute steigen aus und gehen zu ihrer Stelle.
const GAST_LEUTE = { rtw: [['aerztin', 'frau'], ['sani', 'mann']], streife: [['pol1', 'mann', 'weste'], ['pol2', 'frau', 'weste']] };      // Möwe 12: Jan Dirks und Meike Tammen
const GAST_TEMPO = 15, GAST_GEHT = 2.0;       // so schnell fährt der Wagen (m/s) und so schnell gehen die Leute
const gaeste = [];
function gastBauen(art) {
  if (art === 'streife') return autoModell('#f4f4f4', true);
  return rettungswagenModell();
}
function gastRufen(art, ziel, { aus = [0, 1], zu = null, bis = null, tempo = GAST_TEMPO, regeln = null, arbeit = null } = {}) {
  if (!welt || !welt.stadt || !GAST_LEUTE[art]) return Promise.resolve();
  const T = JAGD.anfahrt(ziel, aus); if (!T) return Promise.resolve();
  // Möwe 12 gibt es nur einmal: Steht der Wagen noch an einem anderen Einsatzort, ist er dort jetzt weg.
  for (let i = gaeste.length - 1; i >= 0; i--) { const G = gaeste[i]; if (G.art === art && abstand(G.x, G.z, ziel[0], ziel[1]) > 60) { gastWeg(G); if (G.da) G.da(); gaeste.splice(i, 1); } }
  const mesh = gastBauen(art); mesh.traverse(o => { if (o.isMesh) o.castShadow = true; }); szene.add(mesh);
  const leute = GAST_LEUTE[art].map(([datei, gerüst, weste], i) => { const g = new THREE.Group(); g.visible = false; szene.add(g); ladePolizist(g, datei, gerüst, null, weste || null); return { g, x: 0, z: 0, h: 0, ziel: zu && zu[i] || null, tempo: 0 }; });
  if (regeln === 'unfall') regeln = UNFALL_REGELN;
  // Verkehr regeln: Die beiden gehen nach dem Aussteigen zu ihren Posten (regeln.posten) und halten dort die Kelle.
  if (regeln) leute.forEach((c, i) => { const P = regeln.posten[i]; if (!P) return; c.ziel = null; c.posten = P; c.kelle = kelleBauen(); c.kelle.visible = false; szene.add(c.kelle); });
  const sperre = regeln ? { punkte: regeln.punkte, posten: regeln.posten.map(P => [P.x, P.z]) } : null;
  const kegel = regeln ? kegelBauen(regeln.kegel) : null;
  // Rettungsdienst bei der Arbeit (arbeit): Die beiden gehen ihren Weg zum Verletzten, stellen den Notfallkoffer ab und versorgen ihn.
  const koffer = arbeit && arbeit.koffer ? kofferBauen() : null;
  return new Promise(da => { gaeste.push({ art, T, s: 0, v: 0, weg: 0, x: T.pts[0][0], z: T.pts[0][1], h: 0, mesh, leute, bis, da, steht: false, tempo, sperre, kegel, arbeit, koffer }); });
}
// Der Notfallkoffer: rot mit weißem Kreuz und hellem Streifen. Er steht neben dem Verletzten, solange die beiden arbeiten.
function kofferBauen() {
  const g = new THREE.Group(), M = (farbe, extra) => new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.6, ...extra });
  const K = (b, h, t, farbe, x, y, z, extra) => { const k = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), M(farbe, extra)); k.position.set(x, y, z); k.castShadow = true; g.add(k); };
  K(0.52, 0.3, 0.26, '#c9281f', 0, 0.15, 0);
  K(0.53, 0.05, 0.27, '#e9e23a', 0, 0.07, 0, { emissive: '#e9e23a', emissiveIntensity: 0.25 });       // Leuchtstreifen
  K(0.16, 0.05, 0.005, '#ffffff', 0, 0.2, 0.133); K(0.05, 0.16, 0.005, '#ffffff', 0, 0.2, 0.133);     // Kreuz vorn
  K(0.16, 0.05, 0.005, '#ffffff', 0, 0.2, -0.133); K(0.05, 0.16, 0.005, '#ffffff', 0, 0.2, -0.133);   // Kreuz hinten
  K(0.2, 0.03, 0.04, '#222222', 0, 0.315, 0);                                                         // Griff
  g.visible = false; szene.add(g); return g;
}
function gastWeg(G) { szene.remove(G.mesh); for (const c of G.leute) { szene.remove(c.g); if (c.kelle) szene.remove(c.kelle); } if (G.kegel) szene.remove(G.kegel); if (G.koffer) szene.remove(G.koffer); }
function gaesteWeg() { for (const G of gaeste) { gastWeg(G); if (G.da) G.da(); } gaeste.length = 0; }

// ------------------------------------------------------------------ Verkehr regeln
// Die Kelle (rund, weiß mit rotem Rand, am schwarzen Stiel) hält ein Kollege in der rechten Hand. Sie ist keine Form am Knochen,
// sondern wird in jedem Bild an die Hand gesetzt: Stiel in Richtung Unterarm → Hand, die runde Seite schaut nach vorn zu den Autos.
let kellenBild = null;
function kelleBauen() {
  if (!kellenBild) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#d21c1c'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 44, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d21c1c'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('HALT', 64, 60); g.font = 'bold 15px sans-serif'; g.fillText('POLIZEI', 64, 80);
    kellenBild = new THREE.CanvasTexture(c); kellenBild.colorSpace = THREE.SRGBColorSpace; }
  const k = new THREE.Group();
  const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.3, 8), new THREE.MeshStandardMaterial({ color: '#15161a', roughness: 0.6 }));
  stiel.position.y = 0.1; k.add(stiel);
  const rand = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 24), new THREE.MeshStandardMaterial({ color: '#d21c1c', roughness: 0.5 }));
  rand.rotation.x = Math.PI / 2; rand.position.y = 0.32; k.add(rand);
  for (const seite of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.084, 24), new THREE.MeshStandardMaterial({ map: kellenBild, roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.08, emissiveMap: kellenBild }));
    f.position.set(0, 0.32, 0.007 * seite); if (seite < 0) f.rotation.y = Math.PI; k.add(f); }
  k.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return k;
}
const _arm = new THREE.Vector3(), _hand = new THREE.Vector3(), _ky = new THREE.Vector3(), _kz = new THREE.Vector3(), _kx = new THREE.Vector3(), _km = new THREE.Matrix4();
function kelleSetzen(c) {
  const k = c.kelle; if (!k) return;
  k.visible = c.g.visible && !!c.amPosten && !c.pfad?.length && polizistHand(c.g, 'Right', _arm, _hand);
  if (!k.visible) return;
  _ky.subVectors(_hand, _arm).normalize();                                   // Stiel: wie der Unterarm, über die Hand hinaus
  _kz.set(Math.sin(c.h), 0, Math.cos(c.h)); _kz.addScaledVector(_ky, -_kz.dot(_ky)).normalize();       // die runde Seite zeigt nach vorn
  _kx.crossVectors(_ky, _kz); _km.makeBasis(_kx, _ky, _kz);
  k.quaternion.setFromRotationMatrix(_km); k.position.copy(_hand).addScaledVector(_ky, 0.02);
}
// Leitkegel: rot-weiß gestreift, schräg über der Fahrspur hinter jedem Posten. Alle zusammen sind eine Instanzen-Form.
function kegelBauen(stellen) {
  const g = new THREE.Group();
  const formen = [[new THREE.ConeGeometry(0.17, 0.62, 14), '#e84a1a', 0.31], [new THREE.CylinderGeometry(0.105, 0.125, 0.1, 14), '#f4f4f4', 0.36], [new THREE.CylinderGeometry(0.06, 0.08, 0.08, 14), '#f4f4f4', 0.52], [new THREE.BoxGeometry(0.42, 0.04, 0.42), '#1d1d1d', 0.02]];
  for (const [geo, farbe, y] of formen) {
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.55, emissive: farbe === '#f4f4f4' ? '#ffffff' : '#000000', emissiveIntensity: 0.12 }), stellen.length);
    const d = new THREE.Object3D();
    stellen.forEach(([x, z, h], i) => { d.position.set(x, y, z); d.rotation.set(0, h, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.castShadow = true; g.add(m);
  }
  szene.add(g); return g;
}
// Wer regelt, schaut den Autos entgegen. Kommt eines (näher als REGEL_SIEHT und vor ihm), hebt er die Kelle und winkt es weg;
// sonst lässt er die Arme sinken. Steht ein Auto genau vor ihm, dreht er sich ihm ein Stück zu.
const REGEL_SIEHT = 38;
function postenSchritt(c, dt) {
  const P = c.posten, fx = Math.sin(P.h), fz = Math.cos(P.h);
  let naechstes = null, best = REGEL_SIEHT;
  if (verkehr) for (const a of verkehr.autos) { if (!a.da) continue; const ex = a.x - c.x, ez = a.z - c.z, vor = ex * fx + ez * fz, d = Math.hypot(ex, ez);
    if (vor > 1 && d < best && Math.abs(ex * fz - ez * fx) < 9) { best = d; naechstes = a; } }
  let soll = P.h;
  if (naechstes) { const zu = Math.atan2(naechstes.x - c.x, naechstes.z - c.z); let w = zu - P.h; while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; soll = P.h + Math.max(-0.6, Math.min(0.6, w)); }
  let w = soll - c.h; while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; c.h += w * Math.min(1, dt * 3);
  polizistArme(c.g, naechstes ? 'regeln' : null);
}
// Rettungsdienst bei der Arbeit: hin zum Verletzten (jeder seinen Weg), Koffer abstellen, versorgen.
// Ist der Merker arbeit.ab gesetzt (der Verletzte wird mitgenommen), gehen beide zurück, steigen ein, und der Wagen fährt weg.
const ARBEIT_GEHT = 2.7;
function arbeitSchritt(G) {
  const A = G.arbeit, fertig = !!Z.flags[A.ab];
  G.leute.forEach((c, i) => {
    if (!c.phase) { c.phase = 'hin'; c.pfad = (A.wege[i] || []).map(p => [...p]); c.eile = ARBEIT_GEHT; c.ziel = null; }
    else if (c.phase === 'hin' && !c.pfad.length) {
      c.phase = 'arbeit'; c.h = Math.atan2(A.zu[0] - c.x, A.zu[1] - c.z);
      const T = A.tun[i]; polizistTu(c.g, T[0], T[1] || {});
      if (i === 0 && G.koffer) { G.koffer.position.set(A.koffer[0], hoehe(A.koffer[0], A.koffer[1]), A.koffer[1]); G.koffer.rotation.y = A.koffer[2] || 0; G.koffer.visible = true; }
    }
    if (fertig && (c.phase === 'hin' || c.phase === 'arbeit')) {
      polizistTu(c.g, null); if (G.koffer) G.koffer.visible = false;
      const seite = i ? 1.7 : -1.7, tuer = [G.x + Math.cos(G.h) * seite + Math.sin(G.h) * 0.6, G.z - Math.sin(G.h) * seite + Math.cos(G.h) * 0.6];
      const gegangen = (A.wege[i] || []).slice(0, (A.wege[i] || []).length - c.pfad.length - (c.phase === 'hin' ? 0 : 1));
      c.pfad = [...gegangen.reverse().map(p => [...p]), tuer]; c.eile = ARBEIT_GEHT; c.phase = 'rueck';
    } else if (c.phase === 'rueck' && !c.pfad.length) { c.phase = 'drin'; c.g.visible = false; }
  });
  if (G.leute.every(c => c.phase === 'drin')) {       // beide sitzen: Türen zu und los
    const T = JAGD.abfahrt([G.x, G.z], G.h);
    KLANG.spiel('tuer', 0.5);
    if (T) { G.T = T; G.s = 0; G.v = 0; G.steht = false; G.fort = true; G.arbeit = null; } else G.arbeit = null;
  }
}
function gastSchritt(dt) {
  if (gaeste.length && (!welt || !welt.stadt)) gaesteWeg();
  for (let i = gaeste.length - 1; i >= 0; i--) {
    const G = gaeste[i];
    // Ist der Einsatz vorbei und du bist weit weg, verschwindet der Wagen wieder.
    if (G.bis && Z.flags[G.bis] && abstand(spieler.x, spieler.z, G.x, G.z) > 90) { gastWeg(G); gaeste.splice(i, 1); continue; }
    if (!G.steht) {
      const rest = G.T.l - G.s, soll = Math.min(G.tempo, Math.max(1.5, rest * 0.45));
      G.v += Math.max(-9 * dt, Math.min(5 * dt, soll - G.v)); G.s = Math.min(G.T.l, G.s + G.v * dt); G.weg += G.v * dt;
      [G.x, G.z, G.h] = JAGD.ortAufStrecke(G.T, G.s);
      if (rest < 0.1 && G.fort) { gastWeg(G); gaeste.splice(i, 1); continue; }       // weggefahren (mit dem Verletzten ins Krankenhaus)
      if (rest < 0.1) {       // angekommen: Die beiden steigen links und rechts aus
        G.steht = true; G.v = 0; KLANG.spiel('tuer', 0.5);
        G.leute.forEach((c, k) => { const seite = k ? 1.7 : -1.7; c.x = G.x + Math.cos(G.h) * seite + Math.sin(G.h) * 0.6; c.z = G.z - Math.sin(G.h) * seite + Math.cos(G.h) * 0.6; c.h = G.h; c.g.visible = true; });
        if (G.da) { G.da(); G.da = null; }
        helferSchicken();       // läuft gerade eine Verfolgung zu Fuß, rennen die beiden gleich los
      }
    } else { if (G.arbeit) arbeitSchritt(G); for (const c of G.leute) {
      if (c.phase === 'drin') continue;
      c.tempo = 0;
      if (c.pfad && c.pfad.length) {       // bei einer Verfolgung: im Laufschritt den Weg entlang zu der Stelle, an der sie den Flüchtenden abfangen
        const p = c.pfad[0], dx = p[0] - c.x, dz = p[1] - c.z, d = Math.hypot(dx, dz), weit = c.eile * dt;
        if (d <= weit) { c.x = p[0]; c.z = p[1]; c.pfad.shift(); } else { c.x += dx / d * weit; c.z += dz / d * weit; c.h = Math.atan2(dx, dz); }
        c.tempo = c.eile;
      } else if (c.hilft && lauf) c.h = Math.atan2(lauf.o.x - c.x, lauf.o.z - c.z);       // angekommen: dem Flüchtenden entgegenschauen
      else if (c.posten && !c.amPosten) {       // zum Posten gehen (auf dem Gehweg an der Unfallstelle vorbei), dann regeln
        c.pfad = [...(c.posten.weg || []), [c.posten.x, c.posten.z]]; c.eile = GAST_GEHT; c.amPosten = 'unterwegs';
      } else if (c.amPosten === 'unterwegs') { c.amPosten = true; c.h = c.posten.h; }
      else if (c.amPosten) postenSchritt(c, dt)
      else if (c.ziel) { const dx = c.ziel[0] - c.x, dz = c.ziel[1] - c.z, d = Math.hypot(dx, dz);
        if (d > 0.3) { const f = Math.min(1, GAST_GEHT * dt / d); c.x += dx * f; c.z += dz * f; c.h = Math.atan2(dx, dz); c.tempo = GAST_GEHT; } else c.ziel = null; }
      c.g.position.set(c.x, hoehe(c.x, c.z), c.z); c.g.rotation.y = c.h; polizistBewegen(c.g, dt, c.tempo); kelleSetzen(c);
    } }
    G.mesh.position.set(G.x, 0, G.z); G.mesh.rotation.y = G.h; autoRaeder(G.mesh, G.weg);
    const u = G.mesh.userData, blink = Math.floor(zeit * 5) % 2;
    if (u.blau) { u.blau[0].material.emissiveIntensity = blink ? 3 : 0; u.blau[1].material.emissiveIntensity = blink ? 0 : 3; }
    if (u.blitz) u.blitz.intensity = blink ? 60 : 24;
  }
}

// Knöpfe zum Fahren auf dem Bildschirm (für das iPad)
for (const b of document.querySelectorAll('#fahren button')) {
  const t = b.dataset.t;
  b.addEventListener('pointerdown', e => { tasten[t] = true; e.preventDefault(); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { tasten[t] = false; });
}
for (const [id, seite] of [['blinkL', 1], ['blinkR', -1]]) document.getElementById(id).addEventListener('click', () => { if (Z.imAuto) blinkerSetzen(seite); });
// ---- Lenken durch Neigen (iPad): Knopf "📱 Neigen" im Auto. Auf einem Gerät mit Finger-Bildschirm geht es beim Start von selbst an.
const neigung = new Neigung();
const NEIG_MERKER = 'blaulicht.neigen.v1';
const mitFingern = () => navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches;
// ---------------------------------------------------------------- iPad und iPhone
// "finger" am body: Das Gerät hat einen Finger-Bildschirm und keine Maus. Dann zeigt das Spiel keine Tasten-Hinweise,
// und auf kleinen Bildschirmen (iPhone) rücken die Knöpfe zusammen (siehe unten in css/style.css).
document.body.classList.toggle('finger', mitFingern());
// Safari vergrößert die Seite sonst, wenn man mit zwei Fingern kneift oder doppelt tippt. Im Spiel dreht das die Kamera.
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
// Der Bildschirm soll nicht dunkel werden, während man durch Neigen lenkt und nichts antippt.
let wach = null;
async function wachBleiben() {
  if (wach || !navigator.wakeLock || document.hidden) return;
  try { wach = await navigator.wakeLock.request('screen'); wach.addEventListener('release', () => { wach = null; }); } catch (e) { wach = null; }
}
addEventListener('pointerup', wachBleiben, { capture: true });
// Home-Knopf, anderes Programm, Anruf: Ton aus und alle gedrückten Knöpfe loslassen (sonst fährt der Wagen beim Zurückkommen allein los).
function wegOderDa() {
  const weg = document.hidden;
  KLANG.schlafen(weg);
  if (weg) { for (const t of Object.keys(tasten)) tasten[t] = false; kam.taste = null; }
  else wachBleiben();
}
document.addEventListener('visibilitychange', wegOderDa);
addEventListener('pagehide', () => KLANG.schlafen(true));
addEventListener('pageshow', () => { if (!document.hidden) KLANG.schlafen(false); });
// Dreht man das Gerät, meldet Safari die neue Größe manchmal erst einen Moment später.
addEventListener('orientationchange', () => setTimeout(groesse, 300));
if (window.visualViewport) visualViewport.addEventListener('resize', groesse);

function neigZeigen() {
  const k = document.getElementById('neigKnopf'), an = neigung.an;
  k.textContent = `📱 Neigen: ${an ? 'an' : 'aus'}`; k.classList.toggle('an', an);
  document.getElementById('neigMitte').hidden = !an; document.body.classList.toggle('neigen', an);
}
async function neigSchalten(an, laut = true) {
  if (an) { const ok = await neigung.start(); if (!ok && laut) UI.toast('Der Bewegungs-Sensor ist hier nicht erlaubt oder nicht da.'); if (ok && laut) UI.toast('Dreh das Gerät wie ein Lenkrad. „↕ Mitte“ stellt geradeaus neu ein.'); }
  else neigung.stop();
  try { localStorage.setItem(NEIG_MERKER, neigung.an ? 'an' : 'aus'); } catch (e) { /* dann eben nicht merken */ }
  neigZeigen();
}
document.getElementById('neigKnopf').addEventListener('click', () => neigSchalten(!neigung.an));
document.getElementById('sichtKnopf').addEventListener('click', sichtWeiter); sichtZeigen();
document.getElementById('neigMitte').addEventListener('click', () => { neigung.kalibrieren(); UI.toast('Geradeaus ist jetzt so, wie du das Gerät gerade hältst.'); });
// Das iPad fragt nur nach einem Fingertipp um Erlaubnis – deshalb gleich beim Tipp auf "Neues Spiel" oder "Weiter spielen".
for (const id of ['neuesSpiel', 'weiterSpielen']) document.getElementById(id).addEventListener('click', () => {
  let wunsch = null; try { wunsch = localStorage.getItem(NEIG_MERKER); } catch (e) { wunsch = null; }
  if (mitFingern() && wunsch !== 'aus' && !neigung.an) neigSchalten(true, false);
});

// Die Kamera-Knöpfe am rechten Rand (drehen, zoomen, neigen: gedrückt halten)
for (const b of document.querySelectorAll('#kamKnoepfe button')) {
  if (b.dataset.k === 'normal') { b.addEventListener('click', kamNormal); continue; }
  if (b.dataset.k === 'weit') { b.addEventListener('click', kamUebersicht); continue; }
  if (b.dataset.k === 'innen') { b.addEventListener('click', innenSichtWeiter); continue; }
  b.addEventListener('pointerdown', e => { e.preventDefault(); kam.taste = b.dataset.k; });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { kam.taste = null; });
  b.addEventListener('contextmenu', e => e.preventDefault());
}
document.getElementById('radar').addEventListener('click', karteAuf);
document.getElementById('uhr').addEventListener('click', kalenderAuf);
RUCK.verbinde();
UI.verbinde({ notizbuch: notizbuchAuf, tasche: tascheAuf, funk: funkAuf, blaulicht: blaulichtWeiter, verb: verbSetzen, lupe: () => { markenBis = zeit + MARKEN_ZEIT; }, verstaerkung: verstDruck });

// ------------------------------------------------------------------ Start und Schleife
function bild() {
  fernBild(kamera);       // Wer weit weg ist, bekommt weniger Dreiecke (fern.js)
  renderer.render(szene, kamera);
  // Im Cockpit kommt ein zweites Bild obendrauf: Armaturenbrett, Lenkrad, Hände, Motorhaube. Durch die Scheiben schaut die Stadt.
  if (imCockpit()) { renderer.autoClear = false; renderer.clearDepth(); renderer.render(cockpit.szene, cockpit.kamera); renderer.autoClear = true; }
}
let letzte = performance.now();
function schleife(jetzt) {
  const vorher = letzte, dt = Math.min(0.05, (jetzt - letzte) / 1000); letzte = jetzt;
  if (welt && !window.__polizei.angehalten) { schritt(dt); tempoMessen((jetzt - vorher) / 1000); }
  if (welt && !window.__polizei.angehalten) bild();       // angehalten: Dann zeichnet nur noch step()
  requestAnimationFrame(schleife);
}

// Zum Testen: __polizei.step(n) spult n Bilder vor, __polizei.tu('spind') spielt eine Stelle der Geschichte.
window.__polizei = { get Z() { return Z; }, get schleich() { return schleich; }, get loesch() { return loesch; }, get brand() { return brand; }, get wett() { return wett; }, wettDruck, musikWahl, benutze, get sofa() { return sofa; }, tv, get gitter() { return gitter; }, wegSuchen, einsteigen, aussteigen, stelle, get kim() { return kim; }, S, get beschaeftigt() { return beschaeftigt; }, get jagd() { return jagd; }, get verb() { return verb; }, verbSetzen, antippbar, aufSchirm, spieler, tasten, STORY, ORTE, tu, bild, KARTE, kamera, renderer, get verkehr() { return verkehr; }, get himmel() { return himmel; }, get umland() { return umland; }, get markt() { return markt; }, ortLaden, lichtSetzen, kam: () => ({ k: kamera, v: new THREE.Vector3() }), get welt() { return welt; }, angehalten: false, get punkte() { return punkte; }, schaerfeMessen, get wetter() { return wetter; }, frei: null, get lauf() { return lauf; }, gaeste, neigung, kamStand: kam, kamNormal, kamUebersicht, kamLage, cockpit, FAHR, sichtWeiter, get sicht() { return sicht; }, get kimIst() { return kimIst; }, lampe,
  step(n = 1, ohneBild = false) { for (let i = 0; i < n; i++) schritt(1 / 60); if (!ohneBild) bild(); } };       // ohneBild = nur rechnen, nicht zeichnen (schneller)

async function start() {
  await BILD.ladeBilder();           // Bodenbilder (Asphalt, Pflaster, Gras …) zuerst laden
  himmel = baueHimmel(); umland = baueUmland(); verkehr = neuerVerkehr(); verkehrBild = baueVerkehr(verkehr); markt = baueMarkt();
  wetter = baueWetter({ szene, kamera, oben, sonne, himmel, melde: UI.toast, neuesLicht: () => lichtSetzen(Z.licht) });
  if (WUNSCH.get('wetter')) wetter.setze(WUNSCH.get('wetter'), true);       // zum Ausprobieren: ?wetter=gewitter
  lichtSetzen('tag'); ortLaden('wache', 0, 3.5); anzeigen();
  requestAnimationFrame(schleife);
  let geladen = ''; try { geladen = sessionStorage.getItem(MERK_GELADEN) || ''; sessionStorage.removeItem(MERK_GELADEN); } catch (e) { geladen = ''; }
  const was = await UI.menue(() => !!STAND.laufend(), geladen, STAND.liste().length ? los => STANDFENSTER.oeffne({ ...STAND_NAMEN, geladen: los }) : null);
  const alt = STAND.laufend();
  KLANG.an();
  if (was === 'weiter') {
    Z = altenStand(alt); blaulichtSetzen(AUS); FAHR.halt(Z.auto); kleidungSetzen(Z.zivil, Z.bad ? 'bad' : Z.sport ? 'sport' : Z.schlaf);
    lichtSetzen(Z.licht); ortLaden(Z.ort, Z.sp.x, Z.sp.z); anzeigen();
    if (STORY.lage) STORY.lage(S);       // liegt Kim noch im Bett?
    // Wer Kapitel 2 vor dem 06.12.2026 beendet hat, stand danach ohne Feierabend da. Jetzt schickt Otto dich heim.
    if (Z.flags.k2fertig && !Z.flags.k2schicht) { Z.flags.k2gesehen = true; tu('schichtende'); }
    else if (Z.flags.k2bett && !Z.flags.k3) tu('k3start');       // Tag 2 war schon zu Ende: Jetzt beginnt Tag 3
    else if (Z.flags.k3bett && !Z.flags.k4) tu('k4start');       // Tag 3 war schon zu Ende: Jetzt kommt der freie Tag
    else if (Z.flags.k4bett && !Z.flags.k5) tu('k5start');       // Tag 4 war schon zu Ende: Jetzt kommt der Montag mit Svea
    else if (Z.flags.k5bett && !Z.flags.k6) tu('k6start');
    else if (Z.flags.k7fertig && !Z.flags.k8) tu('k8start');       // Tag 7 war schon zu Ende: Jetzt kommt der Donnerstag
    else if (Z.flags.k6ganzfertig && !Z.flags.k7) tu('k7start');       // Tag 6 war schon zu Ende: Jetzt kommt der Morgen am Kai       // Tag 5 war schon zu Ende: Jetzt kommt die Nacht am Kai
  } else {
    STAND.aufheben();       // das bisherige Spiel nicht einfach überschreiben: Es liegt danach unter „Spielstände“
    Z = neuerStand(); blaulichtSetzen(AUS); kleidungSetzen(Z.zivil, Z.bad ? 'bad' : Z.sport ? 'sport' : Z.schlaf); lichtSetzen(Z.licht); ortLaden(Z.ort, Z.sp.x, Z.sp.z); anzeigen();
    beschaeftigt = true;
    // Erst anfangen, wenn Kim im Schlafanzug zu sehen ist (auf einem langsamen Gerät kann das ein paar Sekunden dauern)
    if (kimIst !== 'schlaf') { UI.toast('Einen Moment …'); await Promise.race([kimLaden, new Promise(ok => setTimeout(ok, 15000))]); }
    await STORY.beginn(S);
    beschaeftigt = false; anzeigen();
  }
}
start();
