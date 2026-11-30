// Blaulicht über Möwenbrück – das Stadtmuseum als reine Daten (ohne three.js).
//
// Seit dem 30.11.2026 ist das Museum kein eigener Ort mehr, sondern steht – wie die Polizeiwache – mitten in der Stadt:
// Man läuft vom Streifenwagen über den Gehweg die Stufen hinauf, durch die Tür und ist drinnen. Ohne Bildwechsel.
//
// So ist das Museum aufgebaut (Norden ist oben, die Kamera schaut von Süden; der Eingang liegt im Osten an der Museumsstraße):
//
//   ┌────────────────────────────────────┬─────────────────┐
//   │  Hafenbild    Gildenbuch           │ Sonderausstellung│
//   │                                    │ 700 Jahre        │
//   │ Westfenster   Feder-Vitrine        │ (im Aufbau)      │
//   │                                    ├──── ─────────────┤
//   │   Großer Saal „Hafen und Hanse“    ═ Foyer: Kasse,    ═  Eingang (Museumsstraße)
//   │                                    │ Shop, Garderobe  │
//   ├──── ────┬─────────┬─────────────────┼──── ─────────────┤
//   │ Fischer- │ Depot /  │                 │ Wärterraum       │
//   │ kabinett │ Werkstatt│                 │ (Alarm, Kameras) │
//   └──────────┴──────────┴─────────────────┴──────────────────┘
//
// Alle Maße in dieser Datei sind "Museum-Maße": Die Mitte des Hauses ist 0/0. museumDaten() schiebt am Ende alles
// um MUSEUM_X / MUSEUM_Z an seinen Platz in der Stadt (wie js/wache.js). Die Möbel-Formen stehen in js/museummoebel.js.
// Wie ein echtes Stadtmuseum eingerichtet ist (Pultvitrinen, Sockel, Infostelen, Kordeln, Notausgang-Schilder, Wärterraum mit
// Alarmzentrale und Kameras, Depot mit Regalen), haben wir uns bei kleinen Museen an der Küste abgeschaut. Alles hier ist ausgedacht.

export const MUSEUM_X = 62.5, MUSEUM_Z = 30;
export const MUSEUM_HAUS = [52, 18, 73, 42];            // das Haus in Stadt-Maßen (so stand es schon immer im Stadtplan)
export const MUSEUM_BLOCK = [49, 15, 76, 45];           // Haus mit Vorplatz und Stufen
export const MUSEUM_TUER = [73, 30];                     // die Eingangstür (Stadt-Maße)
export const MUSEUM_UMRISS = [[-10.5, -12, 10.5, 12]];   // Umriss in Museum-Maßen
export const inMuseum = (x, z, rand = 0) => x > MUSEUM_BLOCK[0] - rand && x < MUSEUM_BLOCK[2] + rand && z > MUSEUM_BLOCK[1] - rand && z < MUSEUM_BLOCK[3] + rand;
export const imMuseumHaus = (x, z, rand = 0) => x > MUSEUM_HAUS[0] - rand && x < MUSEUM_HAUS[2] + rand && z > MUSEUM_HAUS[1] - rand && z < MUSEUM_HAUS[3] + rand;

const V = Math.PI / 2, N = Math.PI;       // Drehungen: 0 = schaut nach Süden (zur Kamera), N = nach Norden, V = nach Osten, -V = nach Westen
const D = 0.15;                            // halbe Dicke einer Wand

// Wände ziehen (wie in wache.js): achse 'x' = von West nach Ost, 'z' = von Nord nach Süd. tuer und glas = Lücken [Mitte, Breite],
// aussen = auf welcher Seite die Sandstein-Haut klebt (-1 oder 1).
const WAENDE = [], GLAS = [], HAUT = [];
function ziehe(achse, fest, von, bis, { tuer = [], glas = [], aussen = 0 } = {}) {
  const luecken = [...tuer.map(l => [...l, 't']), ...glas.map(l => [...l, 'g'])].sort((a, b) => a[0] - b[0]);
  const eck = (a, b, d1, d2) => achse === 'x' ? [a, fest + Math.min(d1, d2), b, fest + Math.max(d1, d2)] : [fest + Math.min(d1, d2), a, fest + Math.max(d1, d2), b];
  const haut = r => Object.assign(r, { stein: 'sandstein' });
  const stueck = (a, b) => { if (b - a < 0.02) return; const a2 = a - (a === von ? D : 0), b2 = b + (b === bis ? D : 0); WAENDE.push(eck(a2, b2, -D, D)); if (aussen) HAUT.push(haut(eck(a2 - 0.1, b2 + 0.1, aussen * D, aussen * (D + 0.12)))); };
  let p = von;
  for (const [m, b, art] of luecken) {
    stueck(p, m - b / 2);
    if (art === 'g') { GLAS.push(eck(m - b / 2, m + b / 2, -0.1, 0.1)); if (aussen) HAUT.push(Object.assign(haut(eck(m - b / 2, m + b / 2, aussen * 0.1, aussen * (D + 0.12))), { h: 0.85 })); }
    p = m + b / 2;
  }
  stueck(p, bis);
}
// Außenwände (mit Fenstern; im Osten die Eingangstür)
ziehe('x', -12, -10.5, 10.5, { aussen: -1, glas: [[-8.8, 1.4], [1.9, 1.4], [7, 1.6]] });
ziehe('z', -10.5, -12, 12, { aussen: -1, glas: [[-9, 1.4], [-3, 1.6], [8.5, 1.4]] });       // bei z = -3: das Westfenster
ziehe('x', 12, -10.5, 10.5, { aussen: 1, glas: [[-6.2, 1.6], [0.75, 1.2], [7, 1.6]] });
ziehe('z', 10.5, -12, 12, { aussen: 1, tuer: [[0, 2.1]], glas: [[-8.5, 1.4], [8.5, 1.4]] });
// Innenwände
ziehe('z', 3.5, -12, 5, { tuer: [[0, 3]] });                               // Saal | Foyer und Sonderausstellung: breiter Durchgang
ziehe('x', -5, 3.5, 10.5, { tuer: [[7, 2.2]] });                           // Foyer | Sonderausstellung
ziehe('x', 5, -10.5, 10.5, { tuer: [[-6, 2.2], [0.75, 1.2], [7, 1.2]] });  // Saal | Fischerkabinett, Depot · Foyer | Wärterraum
ziehe('z', -2, 5, 12); ziehe('z', 3.5, 5, 12);

const HOLZ = '#5a3b22', HOLZ_HELL = '#8a6a4a', MESSING = '#c9a24a', SAND = '#e6d9bc';
// Ein Ding zum Ansehen an einem Möbel: Kein gelber Ring, das Möbel selbst ist das Ding (wie in der Wohnung).
const sieh = (id, x, z, name, text, mehr = {}) => ({ id, x, z, name, sieh: text, art: 'spur', nah: 1.8, verb: 'sieh', ...mehr });
const stele = (x, z, dreh, text) => ({ form: 'stele', x, z, dreh, text });
const notaus = (x, z, dreh = 0, y = 1.45) => ({ form: 'notausgang', x, z, dreh, y });

export function museumDaten({ OTTO_SIEH }) {
  void OTTO_SIEH;       // Otto braucht hier keinen eigenen Eintrag: Er läuft dir einfach hinterher ins Museum.
  const roh = {
    wandFarbe: '#efe6d2',
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-12.5, -14.5, 14, 14.5], farbe: '#b9ad94', art: 'gehweg', ueber: 0 },        // Vorplatz rund ums Haus: heller Sandstein-Belag
      { r: [-10.5, -12, 3.5, 5], farbe: '#8a5a36', art: 'parkett', ueber: 1 },           // Großer Saal: dunkles Eichenparkett
      { r: [-8.8, -1.6, 3.2, 0.6], farbe: '#7a2f2f', art: 'teppich', ueber: 2 },         // roter Läufer vom Durchgang in den Saal
      { r: [3.5, -5, 10.5, 5], farbe: '#d9cdb4', art: 'fliesen', ueber: 1 },             // Foyer: Steinplatten
      { r: [6, -1.1, 10.4, 1.1], farbe: '#3d3a36', art: 'teppich', ueber: 2 },           // Fußmatte am Eingang
      { r: [3.5, -12, 10.5, -5], farbe: '#c9b28c', art: 'parkett', ueber: 1 },           // Sonderausstellung
      { r: [-10.5, 5, -2, 12], farbe: '#a9a291', art: 'dielen', ueber: 1 },              // Fischerkabinett: alte Schiffsdielen
      { r: [-2, 5, 3.5, 12], farbe: '#8d9196', art: 'linoleum', ueber: 1 },              // Depot
      { r: [3.5, 5, 10.5, 12], farbe: '#b8b2a2', art: 'linoleum', ueber: 1 },            // Wärterraum
      { r: [10.6, -2.4, 13.4, 2.4], farbe: '#d2c6a8', art: 'fliesen', ueber: 1 },        // Podest vor der Tür
    ],
    moebel: [
      // ---------------- Großer Saal „Hafen und Hanse“
      { form: 'vitrine', inhalt: 'leer', x: -3.5, z: -4.2, b: 1.5, t: 1.5, h: 1.0, farbe: HOLZ },                 // in der Mitte: hier lag die Feder (siehe Spur)
      { form: 'vitrine', inhalt: 'buchleer', x: 1.6, z: -9.9, b: 1.6, t: 1.1, h: 1.0, farbe: HOLZ },             // hinten rechts: das Gildenbuch fehlt
      { form: 'vitrine', inhalt: 'muenzen', x: -8.4, z: -8.6, b: 1.5, t: 1.1, h: 1.0, farbe: HOLZ },
      { form: 'vitrine', inhalt: 'schmuck', x: -1.2, z: -9.9, b: 1.3, t: 1.0, h: 1.0, farbe: HOLZ },
      { form: 'vitrine', inhalt: 'karten', x: -0.2, z: 2.6, b: 1.7, t: 1.0, h: 0.95, farbe: HOLZ },
      { form: 'vitrine', inhalt: 'kompass', x: 1.9, z: -4.2, b: 1.0, t: 1.0, h: 1.0, farbe: HOLZ },
      { form: 'hochvitrine', inhalt: 'kruege', x: -10.0, z: -6.3, b: 0.7, t: 1.6, h: 2.0, dreh: V, farbe: HOLZ },
      { form: 'hochvitrine', inhalt: 'urkunden', x: -10.0, z: 1.2, b: 0.7, t: 1.6, h: 2.0, dreh: V, farbe: HOLZ },
      { form: 'kogge', x: -6.9, z: 2.4, b: 1.6, t: 3.0, h: 1.0 },                                                // das große Schiffsmodell
      { form: 'kanone', x: -5.4, z: -8.9, b: 0.9, t: 1.7, h: 0.8, dreh: N },
      { form: 'anker', x: -10.0, z: -10.9, b: 0.9, t: 0.5, h: 1.6, dreh: V },
      { form: 'galionsfigur', x: 2.8, z: -11.3, b: 0.8, t: 0.8, h: 1.9, dreh: -0.6 },
      { form: 'sockel', drauf: 'bueste', x: -6.4, z: -11.5, b: 0.55, t: 0.55, h: 1.6 },
      { form: 'sockel', drauf: 'vase', x: -0.6, z: -11.5, b: 0.55, t: 0.55, h: 1.5 },
      { form: 'saeule', x: -7.2, z: -4.2, b: 0.6, t: 0.6, h: 1.5 }, { form: 'saeule', x: 0.2, z: -6.6, b: 0.6, t: 0.6, h: 1.5 },
      { form: 'museumsbank', x: -3.5, z: 2.2, b: 1.8, t: 0.6, h: 0.5, dreh: N },
      // ---------------- Foyer
      { form: 'kasse', x: 6.7, z: -3.9, b: 3.4, t: 0.9, h: 1.1 },
      { form: 'shopregal', x: 10.0, z: -3.4, b: 1.6, t: 0.5, h: 1.8, dreh: -V },
      { form: 'shopregal', x: 4.0, z: -3.6, b: 1.2, t: 0.5, h: 1.8, dreh: V, buecher: true },
      { form: 'schliessfaecher', x: 5.3, z: 4.6, b: 2.4, t: 0.55, h: 1.8, dreh: N },
      { form: 'garderobe', x: 9.3, z: 4.7, b: 1.6, t: 0.4, h: 1.7, dreh: N, durch: true },
      { form: 'aufsteller', bild: 'plakat700', x: 9.4, z: 2.4, b: 0.9, t: 0.5, h: 1.8, dreh: -2.2 },
      { form: 'spendenbox', x: 4.4, z: 1.9, b: 0.4, t: 0.4, h: 1.2 },
      // ---------------- Sonderausstellung „700 Jahre Möwenbrück“ (wird gerade aufgebaut)
      { form: 'stadtmodell', x: 6.9, z: -8.4, b: 3.2, t: 2.2, h: 1.0 },
      { form: 'ruestung', x: 4.2, z: -11.2, b: 0.8, t: 0.6, h: 2.0 },
      { form: 'glocke', x: 9.7, z: -5.9, b: 0.9, t: 0.9, h: 1.7 },
      { form: 'kistenstapel', x: 9.6, z: -11.1, b: 1.4, t: 1.2, h: 1.3 },
      { form: 'leiter', x: 5.6, z: -6.0, b: 0.7, t: 0.9, h: 2.1, dreh: 0.4 },
      // ---------------- Fischerkabinett
      { form: 'kahn', x: -6.3, z: 9.2, b: 4.4, t: 1.5, h: 0.9 },
      { form: 'linse', x: -9.5, z: 6.0, b: 0.9, t: 0.9, h: 2.0 },
      { form: 'sockel', drauf: 'taucherhelm', x: -3.0, z: 6.1, b: 0.55, t: 0.55, h: 1.6 },
      { form: 'fischkisten', x: -9.6, z: 11.2, b: 1.2, t: 0.9, h: 0.9 },
      { form: 'reuse', x: -3.0, z: 11.0, b: 0.8, t: 1.2, h: 0.7 },
      // ---------------- Depot und Werkstatt
      { form: 'regal', inhalt: 'kisten', x: -1.6, z: 8.6, b: 0.5, t: 4.6, h: 1.9, dreh: V, farbe: '#7d848b' },
      { form: 'regal', inhalt: 'kisten', x: 3.1, z: 9.6, b: 0.5, t: 3.6, h: 1.9, dreh: -V, farbe: '#7d848b' },
      { form: 'werkbank', x: 0.8, z: 11.5, b: 2.0, t: 0.7, h: 0.95, dreh: N },
      { form: 'staffelei', x: 0.6, z: 7.6, b: 0.8, t: 0.6, h: 1.7, dreh: 0.3 },
      // ---------------- Wärterraum
      { form: 'waerterpult', x: 7.2, z: 11.3, b: 2.6, t: 0.8, h: 0.8, dreh: N },
      { form: 'alarmzentrale', x: 10.2, z: 8.3, b: 1.2, t: 0.35, h: 1.6, dreh: -V },
      { form: 'spinde', x: 4.0, z: 9.6, b: 1.6, t: 0.5, h: 1.8, dreh: V, farbe: '#7d848b' },
      { form: 'sideboard', x: 9.0, z: 5.45, b: 1.2, t: 0.45, h: 0.86, farbe: '#8a7a68' },
    ],
    deko: [
      // Wände des Saals: Gemälde, Steuerrad, Netz, Stelen mit Erklärungen
      { form: 'gemaelde', bild: 'hafen', x: -3.5, z: -11.8, b: 4.4, hoch: 1.0, y: 0.95 },
      { form: 'gemaelde', bild: 'kaufmann', x: -10.32, z: -3.6 + 4.2, b: 0.8, hoch: 0.9, y: 1.0, dreh: V },
      { form: 'gemaelde', bild: 'seekarte', x: 3.32, z: -9.4, b: 1.6, hoch: 0.8, y: 1.0, dreh: -V },
      { form: 'gemaelde', bild: 'sturm', x: 3.32, z: 3.4, b: 1.5, hoch: 0.8, y: 1.0, dreh: -V },
      { form: 'steuerrad', x: -10.32, z: -1.2 + 5.8, y: 0.95, dreh: V },
      stele(-3.5, -2.55, 0, 'Seeadler-Feder'), stele(1.6, -8.95, 0, 'Gildenbuch'), stele(-8.4, -7.65, 0, 'Münzschatz'), stele(-6.9, 4.35, 0, 'Kogge'),
      stele(-0.2, 3.5, 0, 'Seekarten'), stele(2.95, -4.2, -V, 'Kompass'), stele(-5.4, -7.6, 0, 'Kanone'),
      { form: 'kordel', x: -3.5, z: -5.55, b: 2.3 }, { form: 'kordel', x: -4.85, z: -4.2, b: 2.3, dreh: V }, { form: 'kordel', x: -2.15, z: -4.2, b: 2.3, dreh: V },
      { form: 'kordel', x: -6.9, z: 0.6, b: 2.0 }, { form: 'kordel', x: 1.6, z: -8.7, b: 1.7 },
      { form: 'bodenstrahler', x: -3.5, z: -2.9 }, { form: 'bodenstrahler', x: -6.9, z: 4.0 }, { form: 'bodenstrahler', x: -3.5, z: -10.9 },
      notaus(-10.33, 8.5 - 2.0, V), notaus(3.33, -1.9, -V), notaus(7, -4.85), notaus(10.33, 1.6, -V, 1.4),
      { form: 'feuerloescher', x: 3.25, z: 4.0, dreh: -V }, { form: 'feuerloescher', x: -1.85, z: 5.2, dreh: V },
      { form: 'kamera_museum', x: 3.25, z: -11.7, dreh: -2.4 }, { form: 'kamera_museum', x: -10.25, z: 4.7, dreh: 2.3 }, { form: 'kamera_museum', x: 10.25, z: -4.8, dreh: -0.8 },
      // Foyer
      { form: 'bild', bild: 'fluchtplan', x: 3.68, z: 3.4, b: 0.9, h: 0.55, y: 0.5, dreh: V },
      { form: 'gemaelde', bild: 'stifter', x: 4.6 + 3.6, z: 4.82, b: 1.2, hoch: 0.7, y: 1.05, dreh: N },
      { form: 'pflanze', x: 10.0, z: -1.6 }, { form: 'pflanze', x: 10.0, z: 1.6 },
      { form: 'schirmstaender', x: 10.0, z: 3.4 },
      { form: 'kordel', x: 4.4, z: -1.6, b: 1.2, dreh: V }, { form: 'kordel', x: 4.4, z: 1.6, b: 1.2, dreh: V },
      // Sonderausstellung
      { form: 'stellwand', bild: 'zeitleiste', x: 6.9, z: -11.65, b: 4.4, t: 0.12 },
      { form: 'stellwand', bild: 'altstadt', x: 3.68, z: -8.2, b: 2.2, t: 0.12, dreh: V },
      { form: 'umzugskarton', x: 8.4, z: -6.0 }, { form: 'umzugskarton', x: 8.9, z: -6.4, dreh: 0.5 }, { form: 'werkzeugkiste', x: 5.2, z: -5.6 },
      // Fischerkabinett
      { form: 'netz', x: -6.0, z: 11.82, b: 4.2, dreh: N }, { form: 'gemaelde', bild: 'fischer', x: -2.18, z: 8.6, b: 1.4, hoch: 0.8, y: 1.0, dreh: -V },
      { modell: 'rettungsring', x: -10.3, z: 10.1, y: 0.75, dreh: V }, { form: 'ruder', x: -10.3, z: 7.6, dreh: V },
      // Depot
      { form: 'kiste_holz', x: -0.4, z: 6.4 }, { form: 'kiste_holz', x: -0.1, z: 6.9, dreh: 0.4, klein: true }, { form: 'hubwagen', x: 1.9, z: 6.0, dreh: 0.5 },
      { form: 'schild', text: 'NUR FÜR|PERSONAL', x: 1.7, z: 4.82, b: 0.6, h: 0.3, y: 0.65, dreh: N, farbe: '#f2f2ee', schrift: '#333' },
      // Wärterraum
      { form: 'monitorwand', x: 7.2, z: 11.82, b: 2.4, dreh: N },
      { form: 'drehstuhl', x: 7.2, z: 10.4, dreh: N },
      { form: 'schluesselkasten', x: 3.68, z: 6.4, dreh: V }, { form: 'kaffee', x: 9.0, z: 5.45, y: 0.95, dreh: 0 },
      { form: 'bild', bild: 'dienstplan', x: 10.33, z: 10.6, b: 1.0, h: 0.6, y: 0.5, dreh: -V },
      { form: 'erstehilfe', x: 4.6 + 0.2, z: 5.2, dreh: 0 },
      // draußen: Stufen, Säulen und Laternen am Eingang
      { form: 'museumstufen', x: 11.9, z: 0, dreh: V },
      { form: 'portalsaeule', x: 12.2, z: -2.05 }, { form: 'portalsaeule', x: 12.2, z: 2.05 },
      { form: 'kandelaber', x: 13.5, z: -3.1 }, { form: 'kandelaber', x: 13.5, z: 3.1 },
      { form: 'banner', x: 10.78, z: -4.6, dreh: V, bild: 'banner_feder' }, { form: 'banner', x: 10.78, z: 4.6, dreh: V, bild: 'banner_700' },
      { form: 'parkbank', x: 12.9, z: -7.5, b: 1.8, dreh: V }, { form: 'radbuegel', x: 12.9, z: 7.6, b: 2.4, dreh: V },
    ],
    tueren: [
      { x: 0.75, z: 5, b: 1.2, farbe: '#6a5a48' }, { x: 7, z: 5, b: 1.2, farbe: '#6a5a48' },
    ],
    schilder: [
      { x: -3.5, z: -3.5, text: 'Großer Saal' }, { x: 7, z: 0.5, text: 'Foyer' }, { x: 7, z: -8.5, text: '700 Jahre' },
      { x: -6.2, z: 8.5, text: 'Fischerei' }, { x: 0.75, z: 8.5, text: 'Depot' }, { x: 7, z: 8.5, text: 'Wärterraum' },
    ],
    dinge: [
      // Die Spuren (gibt es erst, wenn du beim Alarm im Museum bist, und nur im Lichtkegel der Taschenlampe). zeig = wo das kleine Teil liegt: [x, y, z, Breite, Höhe, Tiefe, Farbe] von der Stelle aus.
      { id: 'spur_feder', wenn: 'imMuseum', x: -3.5, z: -3.0, name: 'Vitrine in der Mitte ansehen', art: 'spur', akt: 'spur', licht: true, zeig: [0, 1.02, -1.2, 0.12, 0.02, 0.5, '#f2f2f2'], verb: 'sieh' },
      { id: 'spur_fuss', wenn: 'imMuseum', x: -9.6, z: -1.7, name: 'Boden unter dem Fenster ansehen', art: 'spur', akt: 'spur', licht: true, zeig: [-0.2, 0.02, 0, 0.14, 0.01, 0.34, '#3a2a1a'], verb: 'sieh' },
      { id: 'spur_kratzer', wenn: 'imMuseum', x: 1.6, z: -8.9, name: 'Leere Vitrine ansehen', art: 'spur', akt: 'spur', licht: true, verb: 'sieh' },
      { id: 'fenster', wenn: 'imMuseum', x: -9.9, z: -3, name: 'Fenster untersuchen', art: 'spur', akt: 'fenster', licht: true, nah: 2.6, verb: 'sieh', zeig: [-0.45, 1.18, 0, 0.05, 0.14, 0.05, MESSING] },
      { id: 'ausgang', wenn: 'imMuseum', x: 9.6, z: 0, name: 'Hinausgehen', art: 'spur', akt: 'ausgang', nah: 1.8, sieh: 'Die Tür nach draußen. Durch den Spalt fällt blaues Flackern herein: euer Streifenwagen.' },
      // Zum Ansehen (ohne Folgen für die Geschichte – aber wer genau hinsieht, erfährt mehr)
      sieh('m_hafenbild', -3.5, -10.9, 'Großes Hafenbild', 'Ein Ölbild, fast so breit wie die Wand: der Hafen von Möwenbrück vor dreihundert Jahren. Koggen am Kai, Fässer, Kräne aus Holz. Ganz rechts steht ein Mann mit einer Feder am Hut.', { nah: 2.4 }),
      sieh('m_muenzen', -8.4, -7.7, 'Vitrine mit Goldmünzen', 'Der Münzschatz vom Fleet: über hundert Goldmünzen, gefunden beim Bau der Fleetbrücke. Jede einzelne ist mehr wert als dein Auto. Keine fehlt.'),
      sieh('m_kogge', -6.9, 4.1, 'Modell der Kogge', 'Das Modell der „Möwe von Brück“, eines Handelsschiffs aus der Hansezeit. Zwei Meter lang, jedes Tau einzeln geknüpft. Dahinter ist es eng und dunkel – ein gutes Versteck.', { nah: 2.2 }),
      sieh('m_kanone', -5.4, -7.8, 'Alte Schiffskanone', 'Eine eiserne Kanone von einem Kaperschiff. Das Schild sagt: „Gefunden 1911 im Hafenschlick“. Sie wiegt so viel wie ein Kleinwagen.'),
      sieh('m_galion', 2.6, -10.5, 'Galionsfigur', 'Eine Frau aus Holz, die Arme nach vorn, das Gesicht vom Salzwasser glattgewaschen. Früher saß sie vorn an einem Schiff. Im Licht deiner Lampe sieht sie aus, als würde sie dich ansehen.'),
      sieh('m_kaufmann', -9.9, 0.6, 'Bild eines Kaufmanns', 'Ein ernster Mann mit Pelzkragen. Darunter: „Hinrich Brandes, Ältermann der Fischergilde, 1612“. Er hält ein dickes Buch im Arm.', { nah: 2.2 }),
      sieh('m_kasse', 6.7, -3.0, 'Museumskasse', 'Der Kassentresen. Eintrittskarten, ein Stapel Faltblätter, ein Kartenleser – das Display ist schwarz, der Strom ist aus. Die Kassenschublade ist verschlossen.'),
      sieh('m_plakat', 9.1, 2.0, 'Plakat am Eingang', 'Ein großes Plakat: „700 Jahre Möwenbrück – die Ausstellung. Eröffnung am 1. Dezember.“ Darunter klein: „Mit Leihgaben aus dem Archiv der Fischergilde.“'),
      sieh('m_stadtmodell', 6.9, -7.1, 'Modell der Altstadt', 'Die Altstadt im Kleinen, unter Glas: Marktplatz, Marienkirche, das Fleet, sogar eure Wache – nur viel älter. Jemand hat ein kleines rotes Fähnchen auf das alte Fischerhaus am Hafen gesteckt.', { nah: 2.2 }),
      sieh('m_ruestung', 4.4, -10.4, 'Rüstung der Stadtwache', 'Helm, Brustpanzer und eine Hellebarde. So sahen vor fünfhundert Jahren die Leute aus, die nachts durch Möwenbrück gingen. Kollegen, sozusagen.'),
      sieh('m_glocke', 9.2, -6.6, 'Alte Ratsglocke', 'Eine bronzene Glocke auf einem Holzgestell, mit einem Sprung am Rand. Sie hat früher bei Sturmflut geläutet. Jetzt wartet sie mit einem Zettel daran: „Noch nicht aufhängen!“'),
      sieh('m_linse', -9.1, 6.7, 'Linse vom Leuchtturm', 'Eine riesige gläserne Linse aus Ringen, so hoch wie du. Sie hat hundert Jahre lang auf der Insel geleuchtet. Im Licht deiner Lampe glitzert sie in allen Farben.'),
      sieh('m_kahn', -6.3, 8.0, 'Fischerkahn', 'Ein echter Fischerkahn aus Eichenholz, geteert und geflickt. Unter der Bank liegen ein Netz und eine Laterne.'),
      sieh('m_helm', -3.0, 6.9, 'Taucherhelm', 'Ein Taucherhelm aus Kupfer mit drei runden Fenstern. Damit haben Taucher früher den Hafen nach versunkenen Ladungen abgesucht.'),
      sieh('m_depot', 0.8, 10.6, 'Werkbank im Depot', 'Hier werden Stücke für die Ausstellung repariert. Pinsel, Leim, weiße Baumwollhandschuhe. Ein Paar Handschuhe fehlt in der Schachtel.'),
      sieh('m_wachbuch', 7.2, 10.4, 'Wachbuch auf dem Pult', 'Das Wachbuch des Wärters. Jeden Abend dieselben Zeilen: „18:00 Rundgang, alle Fenster verriegelt“, mit Haken. Auch heute. Der Haken ist dick nachgezogen.', { nah: 2.0 }),
      sieh('m_alarm', 9.6, 8.3, 'Alarmzentrale', 'Der Kasten der Alarmanlage. Ein rotes Licht blinkt: „Meldelinie 3 – Saal West“. Die Anlage läuft mit Akku weiter, auch ohne Strom.'),
      sieh('m_monitore', 7.2, 10.9, 'Bildschirme der Kameras', 'Vier Bildschirme für die Kameras im Haus. Alle schwarz. Der Rekorder darunter zeigt eine Uhrzeit: 21:12 – da ist der Strom ausgefallen.', { nah: 2.0 }),
      sieh('m_schluessel', 4.1, 6.4, 'Schlüsselkasten', 'Ein Kasten mit Haken und Nummern. Haken 7 ist leer. Auf dem Schildchen darunter steht: „Fenster Saal“.'),
    ],
    leute: [
      { id: 'thomsen', x: 7.6, z: 1.7, h: -2.2, name: 'Dr. Thomsen (Museumsleiterin)', akt: 'thomsen', wenn: 'alarm', look: { hemd: '#6a2f5a', hose: '#222', haut: '#f0c8a0', haar: '#8a3a1a', modell: 'thomsen', art: 'frau' }, sieh: 'Dr. Thomsen, die Leiterin des Museums. Mantel über dem Schlafanzug, Schlüsselbund in der Faust. Sie zählt mit den Augen die Vitrinen.' },
      { id: 'brinkmann', x: 3.0, z: -2.4, h: -V, name: 'Herr Brinkmann (Wärter)', akt: 'brinkmann', nah: 2.4, wenn: 'alarm', bis: 'museumFertig', look: { hemd: '#5a5a3a', hose: '#3a3a2a', haut: '#e8b890', haar: '#777', sitzt: true, modell: 'brinkmann', art: 'mann' }, sieh: 'Der Wärter. Er sitzt an der Wand und presst ein Taschentuch an den Hinterkopf. Seine Uniformjacke ist an der Schulter schmutzig.' },
    ],
  };
  return inDieStadt(roh);
}

// Alles aus Museum-Maßen an seinen Platz in der Stadt schieben. Dinge und Leute bekommen den Merker museum: true.
function inDieStadt(d) {
  const X = MUSEUM_X, Z = MUSEUM_Z;
  const eck = r => Object.assign([r[0] + X, r[1] + Z, r[2] + X, r[3] + Z], r.h ? { h: r.h } : {}, r.stein ? { stein: r.stein } : {});
  const ort = q => ({ ...q, x: q.x + X, z: q.z + Z });
  return { ...d,
    waende: d.waende.map(eck), glaswaende: d.glaswaende.map(eck), klinker: d.klinker.map(eck),
    boden: d.boden.map(b => ({ ...b, r: eck(b.r) })),
    moebel: d.moebel.map(ort), deko: d.deko.map(ort), tueren: d.tueren.map(ort), schilder: d.schilder.map(q => ({ ...ort(q), museum: true })),
    dinge: d.dinge.map(q => ({ ...ort(q), museum: true })),
    leute: d.leute.map(q => ({ ...ort(q), museum: true })),
  };
}
