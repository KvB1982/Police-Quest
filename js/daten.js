// Blaulicht über Möwenbrück – die Orte des Spiels als reine Daten (ohne three.js).
//
// Maße in Metern. x = seitlich (rechts ist plus), z = längs (zur Kamera hin ist plus).
// Ein Rechteck schreiben wir immer als [x1, z1, x2, z2] (linke obere Ecke, rechte untere Ecke).
//
// Jeder Ort hat:
//   gross   – wie groß der Ort ist (weiter kann man nicht laufen)
//   boden   – farbige Flächen auf dem Boden
//   waende  – Wände als Rechtecke (man kann nicht hindurch)
//   moebel  – Kisten als Möbel: Mitte x/z, Breite b, Tiefe t, Höhe h, Farbe. Mit modell: '…' ersetzt ein fertiges Modell die Kiste (dreh = Drehung)
//   deko    – fertige Modelle nur zum Ansehen, ohne Hindernis: modell, x, z, y (Höhe), dreh
//   tueren  – Türen in den Wänden (x, z, b = Breite der Öffnung). Sie gehen von selbst auf, wenn man davorsteht.
//   dinge   – Sachen zum Anklicken (akt = welche Stelle in der Geschichte dann drankommt)
//   leute   – Personen zum Ansprechen
// "wenn" und "bis" sind Merker aus der Geschichte: Das Ding gibt es erst, wenn der Merker "wenn"
// gesetzt ist, und nur so lange, bis der Merker "bis" gesetzt ist.
//
// Für die Point-and-Click-Steuerung:
//   verb  – welche Tätigkeit passt: 'sieh' = Ansehen. Ohne Angabe: Leute = Reden, Dinge = Benutzen.
//   sieh  – der Satz, der kommt, wenn man etwas nur ansieht (👁), ohne es zu benutzen oder anzusprechen.
//   verkehr: true – steht auf der Straße: Die anderen Autos bremsen davor.

import { PLAN, GROSS, ortAuf } from './stadtplan.js';
import { wacheDaten } from './wache.js';
import { museumDaten } from './museum.js';
import { laedenDaten } from './laeden.js';
import { wohnungDaten, wohnhausUnten } from './wohnung.js';
import { hindernisse as marktHindernisse } from './markt.js';
import { k2Daten } from './kapitel2.js';
import { k3Daten } from './kapitel3.js';
import { k4Daten } from './kapitel4.js';
import { k5Daten } from './kapitel5.js';
import { k6Daten } from './kapitel6.js';
import { k7Daten } from './kapitel7.js';
import { k8Daten } from './kapitel8.js';
import { einsatzDaten } from './einsaetze.js';
import { einkaufLeute } from './einkauf.js';

const OTTO_SIEH = 'Otto Brandl, dein Ausbilder. Grauer Bart, breite Schultern, die Mütze gerade. Seine Stiefel sind die saubersten der ganzen Wache.';
const POLIZEI = { hemd: '#2b4c9b', hose: '#1b2a4a', haut: '#f0c8a0', haar: '#5a3b22', muetze: '#f4f4f4' };
// Otto hat ein fertiges Modell mit Knochen (assets/modelle/otto.glb). Bis es geladen ist, steht dort die Klötzchen-Figur.
// Die Kolleginnen und Kollegen tragen den dunkelblauen Einsatzanzug mit Schutzweste (weste: true).
const KOLLEGE = (modell, art) => ({ hemd: '#1b2a4a', hose: '#1b2a4a', haut: '#f0c8a0', haar: '#5a3b22', modell, art, weste: true });
const OTTO_LOOK = { ...POLIZEI, haar: '#b9b9b9', bart: '#b9b9b9', bauch: 1.15, modell: 'otto' };

// Die Polizeiwache Am Deich steht in einer eigenen Datei (js/wache.js), weil sie so viele Räume und Möbel hat.
// Sie ist kein eigener Ort mehr, sondern ein Stück der Stadt: Ihre Wände, Möbel, Dinge und Leute kommen unten zur Stadt dazu.
// So kann man ohne Unterbrechung aus der Wache in die Stadt laufen oder vom Hof durch das Tor auf die Straße fahren.
const wache = wacheDaten({ POLIZEI, KOLLEGE, OTTO_LOOK, OTTO_SIEH });
// Das Stadtmuseum steht genauso in der Stadt (seit 30.11.2026): js/museum.js. Seine Räume kommen unten mit zur Stadt.
const museum = museumDaten({ OTTO_SIEH });
// Antiquariat und Gildehaus kann man seit dem 30.11.2026 auch betreten (js/laeden.js).
const laeden = laedenDaten();
// Kapitel 2 „Die Spur der Feder“ bringt eigene Dinge und Leute mit (js/kapitel2.js): Antiquariat, Gildehaus, Busbahnhof, Kommissar Wendt.
const k2 = k2Daten({ OTTO_LOOK, OTTO_SIEH });
const k3 = k3Daten({ OTTO_LOOK, OTTO_SIEH });
const k4 = k4Daten();
const k5 = k5Daten({ OTTO_LOOK, OTTO_SIEH, KOLLEGE });
const k6 = k6Daten({ OTTO_LOOK, OTTO_SIEH });
const k7 = k7Daten({ OTTO_LOOK, OTTO_SIEH });
const k8 = k8Daten({ OTTO_LOOK, OTTO_SIEH });
const kleine = einsatzDaten();
// Das Haus Fleetufer 7 mit Kims Wohnung (seit 01.12.2026 begehbar in der Stadt, js/wohnung.js): unten Hausflur und Parkplätze, oben die Wohnung.
const haus = wohnhausUnten();

// ---------------------------------------------------------------------------------------------
// Die Stadt Möwenbrück: Was die Geschichte dort braucht.
// ---------------------------------------------------------------------------------------------
// Die ganze Stadt (Straßen, Häuser, Viertel, Kanal, Hafen …) wird in stadtplan.js ausgerechnet.
// Hier steht nur, was die Geschichte in der Stadt braucht: Marktstände, Dinge und Leute.
// Der Marktplatz selbst (Stände, Karussell, Bänke, Besucher …) steht in markt.js und wird in marktbau.js gebaut.
// Hier kommen nur seine Hindernisse an: Rechtecke [x von, z von, x bis, z bis], um die Kim herumgehen muss.
// Die Gartenmauer am Nordrand des Wendeplatzes im Finkenstieg: Dort endet die Flucht mit dem Kombi (JAGD.crash in story.js).
// Sie steht immer da; ist der Kombi hineingerutscht (Merker kommt aus main.js: kaputt), fehlen ein paar Steine.
export const FLUCHT_MAUER = { x: -346.9, z: 599.55, b: 5.2, t: 0.42, h: 0.95, form: 'gartenmauer', einzeln: 'fluchtmauer' };

const stadt = {
  name: 'Möwenbrück',
  gross: GROSS,
  kamera: [8.5, 14],
  draussen: true,
  plan: PLAN,                 // der große Stadtplan aus stadtplan.js
  wandFarbe: wache.wandFarbe,
  boden: [...wache.boden, ...museum.boden, ...laeden.boden, ...haus.boden],
  waende: [...wache.waende, ...museum.waende, ...laeden.waende], glaswaende: [...wache.glaswaende, ...museum.glaswaende, ...laeden.glaswaende],
  klinker: [...wache.klinker, ...museum.klinker, ...laeden.klinker], tueren: [...wache.tueren, ...museum.tueren, ...laeden.tueren],
  moebel: [FLUCHT_MAUER, ...wache.moebel, ...museum.moebel, ...laeden.moebel, ...haus.moebel],
  marktFest: [...marktHindernisse(), ...haus.fest],
  deko: [...wache.deko, ...museum.deko, ...laeden.deko, ...k2.deko, ...k3.deko, ...k4.deko, ...k5.deko, ...k6.deko, ...k7.deko, ...k8.deko, ...haus.deko],
  wohnung: wohnungDaten(),       // die Wohnung im zweiten Stock: welt.js baut sie als eigene Gruppe, 6 m über dem Boden
  schilder: [{ x: -40, z: -30, text: 'Marktplatz', hoch: 17 }, ...wache.schilder.map(s => ({ ...s, wache: true })), ...museum.schilder, ...laeden.schilder],
  dinge: [
    ...wache.dinge,
    ...museum.dinge,
    ...laeden.dinge,
    { id: 'falschparker', x: -36.25, z: 56.4, name: 'Grauer Kombi vor der Ausfahrt', art: 'auto', farbe: '#8d9196', h: Math.PI / 2, akt: 'falschparker', wenn: 'angemeldet', bis: 'kitaFertig', fest: [4.4, 2], nah: 3.4, verb: 'sieh' },
    // Der Verkehrsunfall in der Marktstraße (gibt es erst, wenn die Leitstelle ihn meldet)
    { id: 'unfallwagen', x: -87.2, z: 99.4, name: 'Dunkelblauer Kombi', art: 'auto', farbe: '#1c2333', h: -0.12, akt: 'unfallwagen', verb: 'sieh', wenn: 'unfall', bis: 'flucht', fest: [2.2, 4.6], nah: 3.6, verkehr: true },
    { id: 'roterwagen', x: -92, z: 107.2, name: 'Roter Wagen', art: 'auto', farbe: '#b8322a', h: -0.5, tuerAuf: true, akt: 'roterwagen', verb: 'sieh', wenn: 'unfall', bis: 'jagdFertig', fest: [3, 4.4], nah: 3.8, verkehr: true },
    ...haus.dinge,
    // Die Eingangstür des Museums sitzt in der Lücke der Ostwand. Nach dem Alarm steht sie offen (offen: 'alarm', main.js), vorher ist sie verschlossen.
    { id: 'museumstuer', x: 73, z: 30, name: 'Tür zum Stadtmuseum', art: 'tuer', akt: 'museumstuer', nah: 2.4, fest: [0.6, 2.2], offen: 'alarm', zu: 'k2', sieh: 'Eine schwere Holztür mit Messinggriff. Daneben ein Schild: Stadtmuseum Möwenbrück, geöffnet 10 bis 17 Uhr.' },
    ...k2.dinge,
    ...k3.dinge,
    ...k4.dinge,
    ...k5.dinge,
    ...k6.dinge,
    ...k7.dinge,
    ...k8.dinge,
    ...kleine.dinge,
  ],
  leute: [
    ...museum.leute,
    ...wache.leute,       // auch Otto: Er wartet erst in der Wache und ist ab der ersten Abfahrt dein Beifahrer (siehe wache.js)
    // Erzieherin und Bäcker stehen nicht mehr vor der Tür, sondern drinnen: sie im Flur der Kita am Fenster, er hinter seiner Theke (js/laeden.js)
    { id: 'erzieherin', x: -41.6, z: 51.1, h: 0, name: 'Erzieherin der Kita', akt: 'erzieherin', wenn: 'angemeldet', look: { hemd: '#e86a8a', hose: '#3b5a7a', haut: '#e8b890', haar: '#2a1a12', modell: 'erzieherin', art: 'frau' }, sieh: 'Eine Erzieherin der Kita Sonnenhang. Sie sieht alle paar Sekunden auf die Uhr und dann die Straße hinunter.' },
    { id: 'baecker', x: -21.5, z: 47.42, h: 0, nah: 2.7, name: 'Bäcker hinter der Theke', akt: 'baecker', look: { hemd: '#ffffff', hose: '#f0f0f0', haut: '#f0c8a0', haar: '#7a5a3a', muetze: '#ffffff', bauch: 1.2, modell: 'baecker', art: 'mann' }, sieh: 'Ein Bäcker ganz in Weiß, Mehl bis zu den Ellbogen. Auf seiner Schürze steht: Bäckerei Kruse.' },
    { id: 'verletzte', x: -91.70, z: 107.81, h: 1.07, name: 'Fahrerin im roten Wagen', akt: 'verletzte', wenn: 'unfall', bis: 'flucht', nah: 2.6, sieh: 'Eine Frau um die fünfzig hinter dem Steuer. Blass, eine Hand im Nacken. Der Sicherheitsgurt ist noch angelegt.', look: { hemd: '#3f7f8a', hose: '#444', haut: '#f0c8a0', haar: '#6a4a3a', modell: 'verletzte', art: 'frau', arbeit: 'ruhe', sitzHoch: 0.55 } },
    { id: 'unfallfahrer', x: -85.4, z: 100.2, name: 'Fahrer des dunklen Kombi', akt: 'unfallfahrer', wenn: 'unfall', bis: 'flucht', sieh: 'Ein junger Mann, höchstens zwanzig. Kapuzenjacke, an der rechten Hand ein frischer Kratzer. Er wippt auf den Fußballen wie einer, der gleich losrennt.', look: { hemd: '#4a4f57', hose: '#2a2a2a', haut: '#f0c8a0', haar: '#3a2a1a', modell: 'unfallfahrer', art: 'mann' } },
    { id: 'zeugin', x: -78.6, z: 104.5, name: 'Radfahrerin', akt: 'zeugin', wenn: 'unfall', bis: 'flucht', sieh: 'Eine Frau in Sportsachen. Sie hält ihr Rad am Lenker fest, die Knöchel sind weiß.', look: { hemd: '#e0b030', hose: '#2a3a5a', haut: '#e8b890', haar: '#2a1a12', muetze: '#d23a2a', modell: 'zeugin', art: 'frau' } },
    // Timo springt am Ende der Verfolgungsfahrt aus dem Kombi und rennt zu Fuß weiter (story.js: jagd_ende, TIMO_HATZ)
    { id: 'timo', x: -347.4, z: 595.0, h: 2.4, name: 'Der flüchtige Fahrer', wenn: 'timoRaus', bis: 'jagdFertig', look: { hemd: '#4a4f57', hose: '#2a2a2a', haut: '#f0c8a0', haar: '#3a2a1a', modell: 'unfallfahrer', art: 'mann' } },
    { id: 'opfer', x: -40, z: -22, name: 'Bestohlene Frau', akt: 'opfer', wenn: 'markt', look: { hemd: '#8a6fa8', hose: '#444', haut: '#f0c8a0', haar: '#d8d2c4', modell: 'opfer', art: 'frau' }, sieh: 'Eine ältere Frau mit einer offenen Handtasche. Sie hält sie mit beiden Händen fest und sieht sich immer wieder um.' },
    // Die drei Männer am Markt stehen nicht nur da: Jeder schlendert seine kleine Runde von Stand zu Stand (runde, wie die Kollegen in der Wache).
    // Der Taschendieb (w2) geht am weitesten herum. Wege geprüft: kein Stück führt durch einen Stand.
    { id: 'w1', x: -59.2, z: -37.6, name: 'Mann am Gemüsestand', akt: 'verdacht', runde: [[-59.2, -37.6, 14, Math.PI], [-55.3, -37.5, 8, Math.PI], [-50.2, -37.5, 7, Math.PI], [-55.3, -37.5, 5, Math.PI]], look: { hemd: '#3f9a4a', hose: '#444', haut: '#f0c8a0', haar: '#3a2a1a', rucksack: '#d23a2a', modell: 'w1', art: 'mann' }, sieh: 'Ein Mann am Gemüsestand. Grüne Jacke, roter Rucksack. Er wiegt in Ruhe Tomaten ab.' },
    { id: 'w2', x: -24.6, z: -19.4, name: 'Mann am Käsestand', akt: 'verdacht', runde: [[-24.6, -19.4, 9, 0], [-29.4, -18.6, 7, 0], [-32.2, -22], [-32.2, -29.5], [-30.4, -30.6], [-30.3, -34], [-30.2, -37.4, 7, Math.PI], [-24.8, -37.4, 6, Math.PI], [-22.6, -33], [-22.6, -21.5], [-18.6, -18.6, 6, 0]], bis: 'marktFertig', look: { hemd: '#3f9a4a', hose: '#333', haut: '#e8b890', haar: '#8a5a2a', rucksack: '#2a5ad2', modell: 'w2', art: 'mann' }, sieh: 'Ein junger Mann am Käsestand. Grüne Jacke, blauer Rucksack. Er kauft nichts – er schaut den Leuten auf die Taschen.' },
    { id: 'w3', x: -17.6, z: -37.6, name: 'Mann am Obststand', akt: 'verdacht', runde: [[-17.6, -37.6, 13, Math.PI], [-23.6, -37.6, 8, Math.PI], [-16.2, -37.2, 6, Math.PI]], look: { hemd: '#c9772e', hose: '#2a3a5a', haut: '#f0c8a0', haar: '#c9a24a', rucksack: '#2a5ad2', modell: 'w3', art: 'mann' }, sieh: 'Ein Mann am Obststand. Orange Jacke, blauer Rucksack. Er probiert eine Weintraube.' },
    { id: 'm1', x: -46, z: -30, name: 'Mann mit Einkaufskorb', akt: 'marktmann', look: { hemd: '#7a8a5a', hose: '#5a4a3a', haut: '#d8a878', haar: '#222', modell: 'm1', art: 'mann' }, sieh: 'Ein Mann mit Einkaufskorb. Obenauf liegt eine Tüte Krabben.' },
    ...k2.leute,
    ...k3.leute,
    ...k4.leute,
    ...k5.leute,
    ...k6.leute,
    ...k7.leute,
    ...k8.leute,
    ...kleine.leute,
    ...einkaufLeute(),       // Supermarkt: Maren an der Kasse, Herr Feddersen, Frau Ohlsen
  ],
};

// Die Wache ist kein eigener Ort mehr (sie gehört zur Stadt). Wo sie steht, sagt WACHE_X / WACHE_Z in js/wache.js.
// Kims Wohnung am Fleetufer 7 ist seit dem 01.12.2026 auch kein eigener Ort mehr (js/wohnung.js, im Haus Fleetufer 7 im zweiten Stock).
// Auch das Museum ist kein eigener Ort mehr (js/museum.js, MUSEUM_X / MUSEUM_Z).
export const ORTE = { stadt };

// ------------------------------------------------------------------ Verkehr regeln an der Unfallstelle Marktstraße
// Möwe 12 sperrt die Marktstraße zwischen der Kreuzung am Wall (Norden) und der Einmündung der Gassen (Süden).
// Jan Dirks steht im Norden, Meike Tammen im Süden, beide mit der Kelle mitten auf der Fahrspur zur Unfallstelle hin.
// Die Autos halten vor ihnen und wenden; an der Kreuzung biegt erst gar keiner mehr ein (js/verkehr.js: sperren).
// Hinter jedem Posten stehen Leitkegel schräg über der Spur.
const MARKT = PLAN.wege.find(W => W.name === 'Marktstraße');
// Ein Punkt auf der Marktstraße: s Meter vom Anfang, quer Meter rechts der Mitte (rechts = in Richtung Süden gesehen, also Westen)
const aufMarkt = (s, quer = 0) => { const o = ortAuf(MARKT, s); return [o[0] - o[3] * quer, o[1] + o[2] * quer, Math.atan2(o[2], o[3])]; };
const [nx, nz, nh] = aufMarkt(174, 1.0), [sx, sz, sh] = aufMarkt(236, -1.0);
export const UNFALL_REGELN = {
  wagen: [-87.5, 68],                // hier hält Möwe 12 (auf dem Gehweg im Norden)
  punkte: [[-87.2, 99.4], [-92, 107.2], [-82.6, 112], [-87.5, 68]],       // was auf der Straße steht: Kombi, roter Wagen, Rettungswagen, Möwe 12
  posten: [
    { x: nx, z: nz, h: nh + Math.PI },                                     // Jan Dirks schaut nach Norden zur Kreuzung
    { x: sx, z: sz, h: sh, weg: [aufMarkt(180, -3), aufMarkt(188, -6.4), aufMarkt(222, -6.4), aufMarkt(231, -3.5)].map(p => [p[0], p[1]]) },       // Meike Tammen geht auf dem Gehweg an der Unfallstelle vorbei nach Süden
  ],
  kegel: [[177, 4.3], [179.5, 3.0], [182, 1.7], [184.5, 0.4], [233.5, -0.4], [231, -1.7], [228.5, -3.0], [226, -4.3]].map(([s, q]) => aufMarkt(s, q)),
};
