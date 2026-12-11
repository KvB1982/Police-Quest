// Blaulicht über Möwenbrück – Kims Wohnung: Fleetufer 7, zweiter Stock (ohne three.js, nur Daten).
//
// Hier beginnt und endet jeder Tag: morgens Wecker, Dusche, Anziehen, Frühstück – abends nach Hause kommen und ins Bett.
// Eine kleine Wohnung für einen jungen Polizisten, der allein wohnt: ein großes Zimmer zum Wohnen und Schlafen,
// eine offene Küche mit Tresen, ein Bad und ein schmaler Flur, in dem das Fahrrad steht.
//
// Maße in Metern wie überall: x = seitlich (rechts ist plus), z = längs (zur Kamera hin ist plus).
// Die Möbel-Formen stehen in js/wohnmoebel.js (Bett, Sofa, Gitarre …) und js/einrichtung.js (Küche, Dusche …).
//
//          Norden (Fenster zum Fleet)
//   +---------------------------------------+
//   | Bett   Schreibtisch  Regal   Fenster  |
//   | Schrank                 Sofa   TV     |      Wohn- und Schlafzimmer
//   | Wäsche  Hanteln               Tresen  |
//   +-----------+--  --+--   ---------------+
//   |  Bad      | Flur |   Küche            |
//   +-----------+-Tür--+--------------------+

import { WACHE_X, WACHE_Z } from './wache.js';

const V = Math.PI / 2, N = Math.PI;       // Drehungen: 0 = schaut nach Süden (zur Kamera), N = nach Norden, V = nach Osten, -V = nach Westen

// ---------------------------------------------------------------------------------------------
// Das Haus Fleetufer 7 steht seit 01.12.2026 richtig in der Stadt – wie die Wache und das Museum.
// Man geht durch die Haustür in den Hausflur, die Treppe hinauf in den zweiten Stock, durch die Wohnungstür in die Wohnung.
// Weil das Haus nur Kim gehört, gibt es nur ein Stockwerk oben: Die Treppe führt in drei Läufen um einen Kern herum nach oben.
//
//   Von oben (Norden ist oben, die Straße Fleetufer Ost liegt links):
//
//          +---------------------------------------+
//          |            die Wohnung (oben, 6 m)     |
//   Park-  |                                        |
//   plätze +--------------+--Wohnungstür---------- +
//   ...    |  Hausflur    |  Absatz  ←← Treppe ←← |
//   Haus-  |  (unten)     |  +-------------------+ ↑
//   tür >  |  Briefkästen |  |  Kern (Wand)      | ↑ Treppe
//          |              |  +-------------------+ ↑
//          |  Fahrräder   |  Fuß der Treppe →→→→ Absatz
//          +--------------+------------------------+
//
// Alle Maße hier sind Stadt-Maße. Die Wohnung selbst ist weiter unten in eigenen Maßen beschrieben (Mitte = 0/0)
// und wird mit WX/WZ an ihren Platz geschoben, mit STOCK nach oben.
// ---------------------------------------------------------------------------------------------
export const WX = 324, WZ = 81, STOCK = 6;            // die Mitte der Wohnung in der Stadt · so hoch liegt ihr Boden (Meter)
export const HAUS = [316.8, 76.7, 330.2, 92.3];       // das Haus (Außenkante der Mauern)
export const BLOCK = [305.5, 73, 337, 93];            // Haus mit Vorplatz und Parkplätzen: hier räumt der Stadtplan alles weg
export const FLUR = [317, 85, 322.9, 92];             // der Hausflur unten
export const TREPPE = [322.9, 85, 329.9, 92];         // das Treppenhaus (innen)
export const KERN = [322.75, 87, 327.9, 90];          // die Wand in der Mitte, um die die Treppe herumläuft
export const DACH = 13.2;                             // so hoch ist das Haus bis zur Dachkante (vier Stockwerke)

// Hier parkt dein eigenes Auto: [x, z, Richtung] in Stadt-Maßen.
export const PRIVAT_ZUHAUSE = [310.8, 81.3, V];                      // Platz 2 vor dem Haus Fleetufer 7, mit der Nase zum Haus
export const PRIVAT_WACHE = [18 + WACHE_X, 26.6 + WACHE_Z, N];       // freier Platz auf dem Parkplatz der Dienstgruppe (hinter der Wache)
export const HAUSTUER = [316.9, 88.8];                               // die Haustür von Fleetufer 7 (in der Westwand, zum Parkplatz hin)
export const WOHNUNGSTUER = [WX, WZ + 3.8];                          // die Wohnungstür oben im zweiten Stock

// Ist (x, z) im Haus? rand = so viel größer als die Mauern.
export function imWohnhaus(x, z, rand = 0) { return x > HAUS[0] - rand && x < HAUS[2] + rand && z > HAUS[1] - rand && z < HAUS[3] + rand; }
// Auf dem Grundstück (mit Vorplatz und Parkplätzen)?
export function amWohnhaus(x, z, rand = 0) { return x > BLOCK[0] - rand && x < BLOCK[2] + rand && z > BLOCK[1] - rand && z < BLOCK[3] + rand; }

// Wie hoch steht man an der Stelle (x, z)? Draußen und im Hausflur 0, in der Wohnung STOCK (6 m), auf der Treppe dazwischen.
// Die Treppe: erster Lauf nach Osten (0 → 2 m), zweiter nach Norden (2 → 4 m), dritter nach Westen (4 → 6 m), oben der Absatz vor der Wohnungstür.
export function hoehe(x, z) {
  if (!imWohnhaus(x, z)) return 0;
  if (z < TREPPE[1]) return x > HAUS[0] + 2 && x < HAUS[2] - 1 ? STOCK : 0;       // nördlich vom Flur: die Wohnung oben
  const u = x - TREPPE[0], v = z - TREPPE[1], s = STOCK / 3;                        // u = von der Westwand des Treppenhauses, v = von der Nordwand
  if (u < 0) return 0;                                                               // Hausflur
  if (v >= 5) return u < 2 ? 0 : u <= 5 ? s * (u - 2) / 3 : s;                       // unten: Fuß der Treppe, erster Lauf, Absatz
  if (u >= 5) return v >= 2 ? s + s * (5 - v) / 3 : 2 * s;                           // rechts: zweiter Lauf, Absatz
  return u >= 2 ? 2 * s + s * (5 - u) / 3 : STOCK;                                   // oben: dritter Lauf, Absatz vor der Wohnungstür
}

// Die Wände von Hausflur und Treppenhaus, durch die man nicht laufen kann (die Wände der Wohnung stehen weiter unten).
export const HAUS_FEST = [
  [316.8, 76.7, 317.0, 88.0], [316.8, 89.6, 317.0, 92.3],       // Westwand, dazwischen die Haustür
  [316.8, 92.0, 330.2, 92.3], [329.9, 76.7, 330.2, 92.3], [316.8, 76.7, 330.2, 76.9],       // Süd-, Ost- und Nordwand
  [317.0, 76.9, 318.85, 85.0], [329.15, 76.9, 329.9, 85.0],     // schmale Streifen neben der Wohnung
  [322.75, 84.65, 322.95, 87.0], KERN,                         // zwischen Hausflur und Treppe · der Kern in der Mitte der Treppe
];
// Die Parkplätze vor dem Haus: je 5 m tief und 3 m breit (breit genug, dass die Fahrertür aufgeht), mit der Nase zum Haus (Platz 2 ist deiner).
export const PLAETZE = [[310.8, 78.3], [310.8, 81.3], [310.8, 84.3]];

// Eine dünne Wand von (x1, z1) nach (x2, z2) – entweder waagerecht oder senkrecht.
function wand(x1, z1, x2, z2) {
  const d = 0.15;
  return [Math.min(x1, x2) - d, Math.min(z1, z2) - d, Math.max(x1, x2) + d, Math.max(z1, z2) + d];
}

const HOLZ = '#a9825a', DUNKEL = '#5a4632', WEISS = '#f2f2ee';
// Ein Ding zum Antippen an einem Möbel: Man sieht keinen gelben Ring, das Möbel selbst ist das Ding (art: 'spur' ohne Bild).
const ding = (id, x, z, name, sieh, mehr = {}) => ({ id, x, z, name, sieh, art: 'spur', nah: 1.7, ...mehr });
const nurSehen = (id, x, z, name, sieh) => ding(id, x, z, name, sieh, { verb: 'sieh' });

// Wann gehen die Türen auf? sperre = Merker → true heißt: abgeschlossen. Sonst gehen sie von selbst auf, wenn du davorstehst.
// Haustür: morgens erst, wenn du Schlüssel und Ausweis hast; tagsüber im Dienst nicht (du sollst arbeiten); in Kapitel 2 nicht.
const HAUSTUER_ZU = f => f.k5 ? !((f.k5bereit && !f.k5dienst) || f.k5um) : f.k4 ? !f.k4bereit : f.k3 ? !((f.k3bereit && !f.k3dienst) || f.k3um) : (!!f.k2 && !f.k2schicht) || (!!f.dienst && !f.umgezogen) || !f.bereit;       // in Kapitel 2 ist sie zu, bis die Schicht vorbei ist (k2schicht)
// Wohnungstür: morgens auf, wenn alles erledigt ist, bis du draußen bist; abends auf, bis du drin bist.
// Abends bleibt sie offen, auch wenn du schon daheim bist: Bis zum 05.12.2026 schloss sie ab, sobald „daheim“ galt – und das galt
// schon auf dem Absatz vor der Tür. Dann stand man ausgesperrt im Treppenhaus.
const WOHNUNGSTUER_ZU = f => f.k5 ? !((f.k5bereit && !f.k5raus) || f.k5um) : f.k4 ? !f.k4bereit : f.k3 ? !((f.k3bereit && !f.k3raus) || f.k3um) : !((f.bereit && !f.unterwegs) || f.umgezogen);

// Die Wohnung in eigenen Maßen (Mitte = 0/0). wohnungDaten() schiebt sie an ihren Platz im Haus.
const WOHNUNG = {
  wandFarbe: '#efe9dc',
  boden: [
    { r: [-5, -3.8, 5, 1.2], farbe: '#c9a678', art: 'parkett' },          // Wohn- und Schlafzimmer
    { r: [-1.2, 1.2, 1.2, 3.8], farbe: '#c9a678', art: 'parkett' },       // Flur
    { r: [-5, 1.2, -1.2, 3.8], farbe: '#cfe0e6', art: 'fliesen' },        // Bad
    { r: [1.2, 1.2, 5, 3.8], farbe: '#e6dccb', art: 'fliesen' },          // Küche
  ],
  waende: [
    wand(-5, -3.8, 1.6, -3.8), wand(3.6, -3.8, 5, -3.8),                  // Norden (dazwischen das Fenster)
    wand(-5, -3.8, -5, 3.8), wand(5, -3.8, 5, 3.8),
    wand(-5, 3.8, -0.9, 3.8), wand(0.9, 3.8, 5, 3.8),                     // Süden: dazwischen die Wohnungstür zum Treppenhaus
    wand(-5, 1.2, -0.9, 1.2), wand(0.9, 1.2, 1.35, 1.2),                  // zwischen Zimmer und Bad / Flur
    wand(-1.2, 1.2, -1.2, 1.8), wand(-1.2, 3.6, -1.2, 3.8),               // zwischen Bad und Flur (mit Tür)
    wand(1.2, 1.2, 1.2, 3.8),                                             // zwischen Flur und Küche
  ],
  glaswaende: [wand(1.6, -3.8, 3.6, -3.8)],
  // Die Türen sind 1,5 m breit: Sonst findet die Wegsuche nicht hindurch (sie hält immer knapp einen halben Meter Abstand zu Wänden).
  tueren: [{ x: 0, z: 1.2, b: 1.5, farbe: '#e9e2cf', innen: true }, { x: -1.2, z: 2.7, b: 1.5, quer: true, rechts: true, farbe: '#e9e2cf' }],
  // (05.12.2026: Die Zimmertür schwingt jetzt ins Zimmer, die Badtür ins Bad an die Südwand. Vorher stand das offene Blatt der Zimmertür
  // im Flur genau vor der Badtür, und Kim lief hindurch. innen = andere Richtung, rechts = Scharnier an der anderen Kante.)
  moebel: [
    // ----- Schlafecke
    { x: -4.15, z: -2.62, b: 1.4, t: 2.05, h: 0.6, farbe: DUNKEL, form: 'bett' },
    { x: -3.12, z: -3.42, b: 0.5, t: 0.44, h: 0.52, farbe: DUNKEL, form: 'nachttisch' },
    { x: -4.62, z: -0.3, b: 0.6, t: 1.5, h: 1.9, farbe: '#e4dccb', form: 'kleiderschrank', dreh: V, einzeln: 'kleiderschrank' },       // einzeln = nicht verbacken: Die Türen gehen auf (S.schrank)
    // ----- Arbeitsecke
    { x: -1.3, z: -3.35, b: 1.5, t: 0.65, h: 0.75, farbe: HOLZ, form: 'schreibtisch', modell: 'w_schreibtisch' },
    { x: 0.45, z: -3.5, b: 1.0, t: 0.3, h: 1.8, farbe: HOLZ, form: 'buecherregal', modell: 'w_regal' },
    // ----- Wohnecke
    { x: 2.25, z: -1.25, b: 0.9, t: 1.9, h: 0.8, farbe: '#5c6b7a', form: 'sofa', dreh: V, modell: 'w_sofa' },
    { x: 3.58, z: -1.25, b: 0.75, t: 1.1, h: 0.42, farbe: HOLZ, form: 'couchtisch', dreh: V, modell: 'w_couchtisch' },
    { x: 4.62, z: -1.25, b: 0.45, t: 1.5, h: 0.5, farbe: '#3a2f25', form: 'tv', dreh: -V },
    { x: 3.3, z: -1.25, b: 3.0, t: 2.6, h: 0.02, farbe: '#8a3d35', form: 'teppich', durch: true },
    { x: 4.5, z: -3.3, b: 0.4, t: 0.4, h: 1.35, farbe: '#2f7a3a', form: 'pflanze', modell: 'w_pflanze' },
    { x: 4.55, z: 0.25, b: 0.4, t: 0.5, h: 1.3, farbe: '#c98a3a', form: 'gitarre', dreh: -V, einzeln: 'gitarre', modell: 'w_gitarre', modellIn: 'gi' },
    // ----- Sport und Wäsche
    { x: -2.85, z: 0.4, b: 1.3, t: 0.8, h: 0.03, farbe: '#2f6f7a', form: 'hanteln', durch: true },
    { x: -4.3, z: 0.52, b: 0.9, t: 0.8, h: 0.9, farbe: '#b8bcc0', form: 'waeschestaender' },
    // ----- Küche: Tresen zum Zimmer hin, Küchenzeile an der Wand, Kühlschrank
    { x: 4.0, z: 1.2, b: 2.0, t: 0.6, h: 1.0, farbe: '#e9e4d8', form: 'bar' },
    { x: 4.6, z: 2.75, b: 0.65, t: 2.1, h: 0.9, farbe: '#e9e4d8', form: 'kueche', dreh: -V },
    { x: 1.7, z: 3.35, b: 0.7, t: 0.7, h: 1.8, farbe: '#d9dcdf', form: 'kuehlschrank', dreh: V },
    // ----- Bad
    { x: -4.4, z: 3.2, b: 1.0, t: 1.0, h: 1.9, farbe: '#e6ebe6', form: 'dusche', dreh: V },
    { x: -4.3, z: 1.72, b: 0.7, t: 0.75, h: 0.8, farbe: WEISS, form: 'wc' },
    { x: -3.0, z: 1.62, b: 0.8, t: 0.5, h: 0.85, farbe: '#e9ecee', form: 'waschtisch' },
    { x: -1.75, z: 1.55, b: 0.6, t: 0.6, h: 0.85, farbe: WEISS, form: 'waschmaschine' },
    // ----- Flur
    { x: 0.92, z: 1.95, b: 0.4, t: 1.75, h: 1.0, farbe: '#c0392b', form: 'fahrrad' },
    { x: -1.0, z: 1.4, b: 0.3, t: 0.75, h: 0.5, farbe: HOLZ, form: 'schuhregal', dreh: V },
    { x: -0.9, z: 3.55, b: 0.3, t: 0.4, h: 1.8, farbe: '#222', form: 'garderobe' },
  ],
  deko: [
    { form: 'drehstuhl', x: -1.3, z: -2.6, dreh: N + 0.35, farbe: '#2b3440' },
    { form: 'stehlampe', x: 2.2, z: -2.55 },
    { form: 'konsole', x: 4.62, z: -2.35, dreh: -V },
    { form: 'heizung', x: 2.6, z: -3.58, b: 1.4 },
    { form: 'vorhang', x: 1.42, z: -3.6, b: 0.36, h: 1.5, farbe: '#3f6a9a' }, { form: 'vorhang', x: 3.78, z: -3.6, b: 0.36, h: 1.5, farbe: '#3f6a9a' },
    { form: 'sporttasche', x: -3.6, z: -0.75, dreh: 0.5 },
    { form: 'barhocker', x: 3.5, z: 0.6 }, { form: 'barhocker', x: 4.4, z: 0.62 },
    { form: 'getraenkekiste', x: 1.62, z: 2.5, dreh: V }, { form: 'papierkorb', x: 2.05, z: 3.5 },
    { form: 'badematte', x: -3.3, z: 3.05, b: 0.8, t: 0.5, farbe: '#3f6a9a' },
    { form: 'handtuch', x: -4.84, z: 2.3, dreh: V }, { form: 'waeschekorb', x: -3.0, z: 3.5 },
    { form: 'fussmatte', x: 0, z: 3.25, b: 0.8, t: 0.5 },
    { form: 'schluesselbrett', x: 0.92, z: 3.645, dreh: N },
    // Bilder an den Wänden
    { form: 'poster', bild: 'leuchtturm', x: -1.95, z: -3.645, b: 0.5 },
    { form: 'poster', bild: 'urkunde', x: -0.75, z: -3.645, b: 0.36, h: 0.27, hoch: 1.22, rahmen: '#3a2a20' },
    { form: 'poster', bild: 'familie', x: -3.1, z: -3.645, b: 0.32, h: 0.24, hoch: 1.2, rahmen: '#d8d2c4' },
    { form: 'poster', bild: 'handball', x: 1.12, z: -3.645, b: 0.4 },
    { form: 'poster', bild: 'band', x: -4.845, z: -2.5, b: 0.55, dreh: V },
    { form: 'poster', bild: 'kalender', x: -2.52, z: -3.645, b: 0.3, hoch: 1.5, rahmen: '#d8d2c4' },       // Wandkalender im Wohnzimmer (js/kalender.js)
    { form: 'wandregal', x: -4.2, z: -3.65, b: 0.9, hoch: 1.22, farbe: HOLZ },
  ],
  schilder: [],
  dinge: [
    // ----- Damit geht die Geschichte weiter
    ding('wecker', -3.12, -2.85, 'Wecker', 'Ein alter Wecker mit zwei Glocken. Er hat schon deinem Opa gehört und ist lauter als jede Sirene.', { akt: 'wecker' }),
    ding('bett', -3.1, -2.1, 'Dein Bett', 'Dein Bett. Die Decke liegt so, wie du heute Morgen herausgekrochen bist.', { akt: 'bett' }),
    ding('kleiderschrank', -3.95, -0.3, 'Kleiderschrank', 'Dein Kleiderschrank. Links hängen drei Pullover, rechts die Trainingsjacke vom Handball. Die Uniform bleibt immer in der Wache.', { akt: 'kleiderschrank' }),
    ding('dusche', -3.55, 3.2, 'Dusche', 'Die Dusche. Das Wasser braucht genau elf Sekunden, bis es warm ist. Du hast mitgezählt.', { akt: 'dusche' }),
    ding('waschbecken', -3.0, 2.25, 'Waschbecken', 'Waschbecken, Zahnbürste, Rasierer. Im Spiegel schaut dich ein junger Polizist an.', { akt: 'waschbecken' }),
    ding('kaffee', 3.95, 2.3, 'Kaffeemaschine', 'Die Kaffeemaschine war ein Geschenk von Mama zum Einzug. Daneben steht deine Tasse mit dem Aufdruck: Bester Torwart.', { akt: 'kaffee' }),
    ding('kuehlschrank', 2.35, 3.35, 'Kühlschrank', 'Am Kühlschrank kleben der Dienstplan, ein Foto vom Handball und ein Zettel: Milch kaufen!', { akt: 'kuehlschrank' }),
    ding('schluesselbrett', 0.6, 3.2, 'Schlüsselbrett', 'Das Schlüsselbrett neben der Tür: Wohnungsschlüssel und Autoschlüssel. Der dritte Haken ist für den Fahrradschlüssel, und der ist immer woanders.', { akt: 'schluesselbrett', nah: 1.4 }),
    ding('wohnungstuer', 0, 3.8, 'Wohnungstür', 'Deine Wohnungstür. Auf dem Klingelschild draußen steht: K. Berger.',
      { akt: 'wohnungstuer', nah: 1.6, art: 'tuer', quer: false, tb: 1.5, th: 2.2, rahmen: '#d9d2c0', farbe: '#7a5636', fest: [1.5, 0.3], sperre: WOHNUNGSTUER_ZU, stock: STOCK }),
    ding('fernseher', 4.0, -0.35, 'Fernseher', 'Dein Fernseher. Daneben liegt die Spielkonsole mit zwei Controllern. Den zweiten benutzt nur dein Kumpel Malte.', { akt: 'fernseher' }),
    ding('handy', 3.05, -1.9, 'Dein Handy', 'Dein Handy liegt auf dem Couchtisch. Das Display hat einen Sprung, seit es dir beim Training aus der Tasche gefallen ist.', { akt: 'handy' }),
    ding('gitarre', 4.05, 0.25, 'Gitarre', 'Deine Gitarre. Du kannst genau vier Lieder, und drei davon sind dasselbe.', { akt: 'gitarre' }),
    // ----- Nur zum Ansehen
    nurSehen('schreibtisch', -1.3, -2.2, 'Schreibtisch', 'Dein Schreibtisch. Neben dem Rechner liegen Lernkarten für die Prüfung im Verkehrsrecht und ein Stadtplan von Möwenbrück. Die Straßen im Hafen hast du gelb angemalt.'),
    nurSehen('regal', 0.45, -2.85, 'Bücherregal', 'Unten stehen die roten Gesetzbücher, darüber Krimis. Ganz oben der Pokal: Bezirksmeister im Handball, vor drei Jahren. Du standest im Tor.'),
    nurSehen('urkunde', -0.75, -2.75, 'Urkunde an der Wand', 'Eine Urkunde im Rahmen: Polizeischule bestanden. Dein Name ist richtig geschrieben. Das ist bei Berger nicht schwer.'),
    nurSehen('foto', -2.6, -3.1, 'Foto an der Wand', 'Ein Foto von zu Hause: Mama, Papa und deine kleine Schwester Jule am Deich. Jule zieht eine Grimasse. Wie immer.'),
    ding('sofa', 2.9, -0.6, 'Sofa', 'Dein Sofa. Die rote Wolldecke hat Oma gestrickt. Sie kratzt ein bisschen, aber das sagst du ihr nie.', { akt: 'sofa' }),       // ✋ = hinsetzen, noch einmal = hinlegen (main.js)
    nurSehen('pizza', 3.58, -2.05, 'Pizzakarton', 'Ein Pizzakarton von Da Enzo. Zwei Stücke Salami sind noch drin. Enzo kennt deine Bestellung schon auswendig.'),
    nurSehen('hanteln', -2.85, -0.25, 'Hanteln', 'Zwei Hanteln, eine Kugelhantel und ein Springseil. Wer bei der Polizei arbeitet, muss fit bleiben.'),
    nurSehen('waeschestaender', -3.6, 0.55, 'Wäscheständer', 'Der Wäscheständer. Die Socken hängen hier seit Donnerstag. Trocken sind sie längst.'),
    nurSehen('fenster', 2.6, -3.0, 'Fenster', 'Unten liegt der Fleet, dahinter die Dächer der Speicherstadt. Ganz hinten dreht sich das Licht vom Leuchtturm.'),
    nurSehen('pflanze', 4.1, -2.9, 'Gummibaum', 'Der Gummibaum heißt Horst. Er war schon da, als du eingezogen bist, und er überlebt alles.'),
    ding('wandkalender', -2.2, -2.6, 'Wandkalender', 'Dein Wandkalender. Im Oktober ist ein Tag rot eingekreist: der Siebzehnte. Dein Geburtstag.', { akt: 'kalender', nah: 1.4 }),
    nurSehen('fahrrad', 0.3, 2.25, 'Fahrrad', 'Dein Fahrrad steht im Flur, weil es im Keller keinen Platz gibt. Die Nachbarin findet das nicht gut.'),
    nurSehen('waschmaschine', -1.9, 2.35, 'Waschmaschine', 'Die Waschmaschine. Sie wandert beim Schleudern jedes Mal ein Stück durchs Bad.'),
    nurSehen('garderobe', -0.5, 3.0, 'Garderobe', 'An der Garderobe hängen deine Regenjacke und eine Mütze. In Möwenbrück braucht man beides das ganze Jahr.'),
  ],
  leute: [],
};

// ---------------------------------------------------------------------------------------------
// Die Wohnung an ihrem Platz in der Stadt: alle Maße um WX/WZ verschoben. Sie wird in welt.js als eigene Gruppe gebaut
// und um STOCK (6 m) angehoben – so liegt alles darin (Wände, Möbel, Dinge) im zweiten Stock.
// ---------------------------------------------------------------------------------------------
export function wohnungDaten() {
  const r = q => [q[0] + WX, q[1] + WZ, q[2] + WX, q[3] + WZ];
  const p = q => ({ ...q, x: q.x + WX, z: q.z + WZ });
  return {
    ...WOHNUNG, innen: true, gross: [WX - 5.3, WZ - 4.1, WX + 5.3, WZ + 4.1],
    boden: WOHNUNG.boden.map(b => ({ ...b, r: r(b.r) })),
    waende: WOHNUNG.waende.map(r), glaswaende: WOHNUNG.glaswaende.map(r),
    tueren: WOHNUNG.tueren.map(p), moebel: WOHNUNG.moebel.map(p), deko: WOHNUNG.deko.map(p),
    dinge: WOHNUNG.dinge.map(d => ({ ...p(d), wohnung: true })),
  };
}

// ---------------------------------------------------------------------------------------------
// Unten im Haus und davor: Hausflur, Haustür, Parkplätze. Diese Dinge gehören zur Stadt (Boden = 0).
// Mauern, Treppe und Fassade baut welt.js (wohnhausInnen, wohnhausHuelle).
// ---------------------------------------------------------------------------------------------
export function wohnhausUnten() {
  const [p1, p2, p3] = PLAETZE;
  return {
    boden: [
      { r: [FLUR[0], FLUR[1], TREPPE[2], TREPPE[3]], farbe: '#d8d0c0', art: 'fliesen', y: 0.02 },        // Hausflur und Treppenhaus unten (Fliesen)
      { r: [305.9, 75.6, 316.8, 92.6], farbe: '#9a9a96', art: 'gehweg', y: 0.014 },                       // Vorplatz mit Parkplätzen (Pflaster)
    ],
    moebel: [
      { x: 317.35, z: 86.4, b: 0.36, t: 1.5, h: 0.9, farbe: '#b8bec4', form: 'postfach', dreh: V },       // Briefkästen an der Wand neben der Haustür
      { x: 319.8, z: 91.45, b: 2.6, t: 0.7, h: 1.0, farbe: '#7a7f86', form: 'fahrradstaender', n: 3 },     // Fahrräder der Nachbarn
    ],
    deko: [
      { form: 'matte', x: 317.8, z: 88.8, b: 0.9, t: 1.3, farbe: '#5a4a3a' },                             // Fußmatte drinnen
      { form: 'wandleuchte', x: 317.05, z: 90.3, dreh: V, y: 2.2 }, { form: 'wandleuchte', x: 322.7, z: 86.0, dreh: -V, y: 2.2 },
      { form: 'klingel', x: 316.62, z: 87.6, dreh: -V },                                                   // Klingeln draußen neben der Haustür
      { form: 'pflanze', x: 322.3, z: 91.5, b: 0.4, t: 0.4, h: 1.2, farbe: '#2f7a3a' },
      // Parkplätze: weiße Linien, „BESUCHER“ auf Platz 3, Bordstein zum Gehweg
      ...[76.8, 79.8, 82.8, 85.8].map(z => ({ form: 'linie', x: 310.8, z, b: 5, t: 0.12, farbe: '#eeeeea' })),
      { form: 'schrift', text: 'BESUCHER', x: 309.4, z: p3[1], b: 2.2, dreh: -V },
      { form: 'bordstein', x: 308.1, z: 81.3, b: 0.2, t: 9.2 },
      { form: 'beet', x: 314.9, z: 76.9, b: 3.2, t: 1.0 }, { form: 'beet', x: 314.9, z: 91.2, b: 3.2, t: 1.6 },
      { form: 'fahrradstaender', x: 313.8, z: 86.9, b: 1.8, n: 0, dreh: V },
    ],
    dinge: [
      { id: 'haustuer', x: HAUSTUER[0], z: HAUSTUER[1], name: 'Haustür Fleetufer 7', art: 'tuer', akt: 'haustuer', nah: 2.4, quer: true, tb: 1.6, th: 2.3,
        farbe: '#2f4a5c', rahmen: '#dcdcd6', fest: [0.3, 1.6], sperre: HAUSTUER_ZU,
        sieh: 'Die Haustür von Fleetufer 7. Sechs Klingelschilder, auf dem dritten steht: K. Berger. Der Briefkasten darunter quillt über vor Werbung.' },
      { id: 'nachbarauto', x: p1[0], z: p1[1], name: 'Auto der Nachbarin', art: 'auto', farbe: '#4a6a4a', h: V, leicht: true, verb: 'sieh', fest: [4.4, 1.9], nah: 3,
        sieh: 'Der grüne Kombi von Frau Ohlsen aus dem Erdgeschoss. Er steht immer auf Platz 1. Wehe, jemand anders parkt dort.' },
      nurSehen('briefkaesten', 317.9, 86.4, 'Briefkästen', 'Sechs Briefkästen aus Blech. In deinem liegt nur Werbung. Bei Frau Ohlsen steckt die Zeitung von gestern noch im Schlitz.'),
      nurSehen('treppe', 324, 91, 'Treppe', 'Das Treppenhaus. Es riecht nach Bohnerwachs, und die dritte Stufe von unten knarrt. Das weiß hier jeder im Haus.'),
    ],
    fest: HAUS_FEST,
  };
}

