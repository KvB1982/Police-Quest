// Blaulicht über Möwenbrück – das Antiquariat Petri und das Gildehaus der Fischer als reine Daten (ohne three.js).
//
// Seit dem 30.11.2026 kann man beide Häuser betreten – wie die Wache und das Museum, mitten in der Stadt und ohne Bildwechsel.
// Draußen sieht man Backsteinmauern und ein Dach (die Hülle baut js/welt.js), gehst du hinein, ist das Dach weg und du schaust
// von oben in die Räume.
//
// Das Antiquariat (Norden ist oben, der Eingang liegt im Norden zum Hof an der Gildengasse):
//
//   ┌─────Schaufenster───Tür──┐
//   │ Leseecke    Bücher-  Laden-│
//   │ Regale      tisch    tisch │
//   │          Laden    Glasschrank
//   ├──── ──────────┬───── ──────┤
//   │ Werkstatt     │  Lager     │
//   └───────────────┴────────────┘
//
// Das Gildehaus (Norden ist oben, der Eingang liegt im Westen an der Museumsstraße, hinten im Süden der Garten mit dem Beet):
//
//   ┌──────┬──────────────────┬───────────┐
//   │Treppe│  Gildesaal       │ Karten-   │
//   ═ Diele│  lange Tafel     │ zimmer    │
//   │      ├─ ──────┬─── ─────┼──── ──────┤
//   │      │ Archiv │Teeküche │ Bootskammer│
//   └──────┴──Fenster┴─────────┴───────────┘
//
// Alle Maße in dieser Datei sind "Haus-Maße": Die Mitte des Hauses ist 0/0. inDieStadt() schiebt am Ende alles
// an seinen Platz in der Stadt (wie js/museum.js). Die Möbel-Formen stehen in js/ladenmoebel.js. Alles hier ist ausgedacht.

const V = Math.PI / 2, N = Math.PI;       // Drehungen: 0 = schaut nach Süden (zur Kamera), N = nach Norden, V = nach Osten, -V = nach Westen
const D = 0.15;                            // halbe Dicke einer Wand

// Die beiden Häuser: Mitte (X/Z), Haus und Grundstück in Stadt-Maßen, die Eingangstür, wie hoch die Mauern außen sind und wie das Dach läuft.
export const ANTIQUARIAT = { name: 'antiquariat', X: -128, Z: 96, a: 7, b: 6.5, HAUS: [-135, 89.5, -121, 102.5], BLOCK: [-137, 86.5, -119, 104.5], TUER: [-124.6, 89.5],
  wand: 6.6, first: 'z', dach: '#7a3a2c', schrift: 'ANTIQUARIAT', schriftSeite: 'n', schriftBei: 3.4 };
export const GILDEHAUS = { name: 'gildehaus', X: 105, Z: -42, a: 15, b: 8, HAUS: [90, -50, 120, -34], BLOCK: [88, -52, 122, -30], TUER: [90, -42],
  wand: 7.66, first: 'x', dach: '#7a3a2c', treppengiebel: true, schrift: 'GILDEHAUS DER FISCHER', schriftSeite: 'w', schriftBei: 0 };
export const LAEDEN = [ANTIQUARIAT, GILDEHAUS];
const drin = (r, x, z, rand) => x > r[0] - rand && x < r[2] + rand && z > r[1] - rand && z < r[3] + rand;
// Auf dem Grundstück eines der beiden Häuser? Im Haus selbst? (Zurück kommt das Haus oder null.)
export const amLaden = (x, z, rand = 0) => LAEDEN.find(L => drin(L.BLOCK, x, z, rand)) || null;
export const imLadenHaus = (x, z, rand = 0) => LAEDEN.find(L => drin(L.HAUS, x, z, rand)) || null;

// Wände ziehen (wie in museum.js): achse 'x' = von West nach Ost, 'z' = von Nord nach Süd. tuer und glas = Lücken [Mitte, Breite],
// aussen = auf welcher Seite die Backstein-Haut klebt (-1 oder 1).
function maurer() {
  const WAENDE = [], GLAS = [], HAUT = [];
  function ziehe(achse, fest, von, bis, { tuer = [], glas = [], aussen = 0 } = {}) {
    const luecken = [...tuer.map(l => [...l, 't']), ...glas.map(l => [...l, 'g'])].sort((a, b) => a[0] - b[0]);
    const eck = (a, b, d1, d2) => achse === 'x' ? [a, fest + Math.min(d1, d2), b, fest + Math.max(d1, d2)] : [fest + Math.min(d1, d2), a, fest + Math.max(d1, d2), b];
    const stueck = (a, b) => { if (b - a < 0.02) return; const a2 = a - (a === von ? D : 0), b2 = b + (b === bis ? D : 0); WAENDE.push(eck(a2, b2, -D, D)); if (aussen) HAUT.push(eck(a2 - 0.1, b2 + 0.1, aussen * D, aussen * (D + 0.12))); };
    let p = von;
    for (const [m, b, art] of luecken) {
      stueck(p, m - b / 2);
      if (art === 'g') { GLAS.push(eck(m - b / 2, m + b / 2, -0.1, 0.1)); if (aussen) HAUT.push(Object.assign(eck(m - b / 2, m + b / 2, aussen * 0.1, aussen * (D + 0.12)), { h: 0.85 })); }
      p = m + b / 2;
    }
    stueck(p, bis);
  }
  return { ziehe, WAENDE, GLAS, HAUT };
}

const HOLZ = '#5a3b22', HOLZ_DUNKEL = '#3e2a1a', EICHE = '#7a5232';
// Ein Ding zum Ansehen an einem Möbel: Kein gelber Ring, das Möbel selbst ist das Ding (wie im Museum).
const sieh = (id, x, z, name, text, mehr = {}) => ({ id, x, z, name, sieh: text, art: 'spur', nah: 1.8, verb: 'sieh', ...mehr });

// ------------------------------------------------------------------------------------------------
// Das Antiquariat Petri: 14 × 13 m, ein Laden mit Werkstatt und Lager dahinter
// ------------------------------------------------------------------------------------------------
function antiquariat() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', -6.5, -7, 7, { aussen: -1, tuer: [[3.4, 1.5]], glas: [[-4.2, 2.6], [-0.6, 1.6], [6.0, 0.9]] });       // vorn: Schaufenster und Ladentür
  ziehe('z', -7, -6.5, 6.5, { aussen: -1, glas: [[-2, 1.4], [4.3, 1.2]] });
  ziehe('z', 7, -6.5, 6.5, { aussen: 1, glas: [[-3, 1.4], [4.3, 1.2]] });
  ziehe('x', 6.5, -7, 7, { aussen: 1, glas: [[-4.5, 1.2], [4, 1.2]] });
  ziehe('x', 2, -7, 7, { tuer: [[-3, 1.5], [4, 1.5]] });       // Laden | Werkstatt und Lager
  ziehe('z', 1, 2, 6.5);                                          // Werkstatt | Lager
  const regal = (x, z, b, t, dreh, h = 2.1) => ({ form: 'buecherregal', x, z, b, t, h, dreh, farbe: EICHE });
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-9, -10, 9, -6.5], farbe: '#a8a092', art: 'gehweg', ueber: 0 },               // der Hof vor dem Laden: alte Pflastersteine
      { r: [-7, -6.5, 7, 2], farbe: '#7a5236', art: 'dielen', ueber: 1 },                  // Laden: alte, dunkle Dielen
      { r: [-6.3, -3.0, -3.6, 0.2], farbe: '#6a2a24', art: 'teppich', ueber: 2 },         // Teppich in der Leseecke
      { r: [2.8, -6.4, 4.0, -5.6], farbe: '#3d3a36', art: 'teppich', ueber: 2 },           // Fußmatte an der Tür
      { r: [-7, 2, 1, 6.5], farbe: '#8a5a36', art: 'parkett', ueber: 1 },                  // Werkstatt
      { r: [1, 2, 7, 6.5], farbe: '#8d9196', art: 'linoleum', ueber: 1 },                  // Lager
    ],
    moebel: [
      // ---------------- Laden: Regale an allen Wänden
      regal(-6.63, -4.6, 0.4, 3.3, V), regal(-6.63, 0.25, 0.4, 2.9, V),
      regal(-5.05, 1.63, 2.6, 0.4, N), regal(0.5, 1.63, 5.4, 0.4, N), regal(5.65, 1.63, 1.8, 0.4, N),
      regal(6.63, 0.6, 0.4, 1.3, -V), regal(6.63, -5.3, 0.4, 2.0, -V),
      { form: 'raritaeten', x: 6.62, z: -0.9, b: 0.45, t: 1.4, h: 2.0, dreh: -V, farbe: HOLZ_DUNKEL },        // der Glasschrank für seltene Bücher
      { form: 'ladentisch', x: 5.4, z: -4.2, b: 0.75, t: 2.2, h: 0.95, dreh: -V, farbe: HOLZ_DUNKEL },         // Ladentisch mit Kasse
      { form: 'standuhr', x: 1.9, z: -6.05, b: 0.5, t: 0.32, h: 2.1, farbe: HOLZ },
      { form: 'auslage', x: -4.2, z: -6.0, b: 2.4, t: 0.55, h: 0.45, dreh: N },                               // im Schaufenster
      { form: 'buechertisch', x: -1.0, z: -3.2, b: 1.8, t: 1.0, h: 0.8, farbe: EICHE },
      { form: 'lesesessel', x: -5.1, z: -1.5, b: 0.8, t: 0.8, h: 1.1, dreh: V + 0.35 },
      // ---------------- Werkstatt
      { form: 'schreibtisch_alt', x: -3.0, z: 5.6, b: 1.6, t: 0.8, h: 0.78, dreh: N, farbe: HOLZ },
      { form: 'buchpresse', x: -6.2, z: 2.9, b: 0.7, t: 1.1, h: 1.5, dreh: V },
      { form: 'karteischrank', x: -6.63, z: 5.7, b: 0.4, t: 1.2, h: 1.3, dreh: V, farbe: EICHE },
      { form: 'tresor', x: 0.4, z: 5.9, b: 0.55, t: 0.5, h: 0.7, dreh: -V },
      { form: 'teetisch', x: 0.0, z: 3.0, b: 0.6, t: 0.6, h: 0.7, farbe: HOLZ },
      // ---------------- Lager
      { form: 'regal', inhalt: 'kisten', x: 6.6, z: 5.7, b: 0.45, t: 1.4, h: 1.9, dreh: -V, farbe: '#7d848b' },
      { form: 'kistenstapel', x: 2.2, z: 5.6, b: 1.4, t: 1.2, h: 1.3 },
      // ---------------- draußen im Hof: Bücherkarren
      { form: 'buecherkarren', x: -5.0, z: -7.9, b: 1.4, t: 0.7, h: 1.1, farbe: '#7a5a3a' },
    ],
    deko: [
      { form: 'stehlampe', x: -6.0, z: -2.5 }, { form: 'globus', x: -4.2, z: -2.6 },
      { form: 'buecherstapel', x: 2.2, z: -1.4, dreh: 0.4 }, { form: 'buecherstapel', x: -2.6, z: 0.8, dreh: -0.2 }, { form: 'buecherstapel', x: 4.6, z: 0.6, dreh: 1.2 },
      { form: 'scherben', x: 3.4, z: -5.9, b: 1.2, t: 0.8 }, { form: 'scherben', x: 3.6, z: -7.1, b: 1.0, t: 0.6 },       // drinnen und draußen vor der Tür
      { form: 'stuhl', x: -3.0, z: 4.85, farbe: '#6a1f22' },
      { form: 'buecherstapel', x: 4.3, z: 5.8, dreh: 0.3 }, { form: 'umzugskarton', x: 4.6, z: 3.0 }, { form: 'umzugskarton', x: 5.2, z: 3.5, dreh: 0.5 },
      { form: 'gemaelde', bild: 'seekarte', x: -0.6, z: 6.32, b: 1.2, hoch: 0.6, y: 1.0, dreh: N },
      { form: 'wandleuchte', x: 2.4, z: -6.83, dreh: N, y: 1.35 },
    ],
    tueren: [
      { x: 3.4, z: -6.5, b: 1.5, farbe: '#2f4a3a' },
      { x: -3, z: 2, b: 1.5, farbe: '#6a5a48' }, { x: 4, z: 2, b: 1.5, farbe: '#6a5a48' },
    ],
    schilder: [{ x: 0, z: -2.4, text: 'Laden' }, { x: -3, z: 4.2, text: 'Werkstatt' }, { x: 4, z: 4.2, text: 'Lager' }],
    dinge: [
      sieh('a_glasschrank', 6.0, -0.9, 'Glasschrank', 'Der Glasschrank für die seltenen Bücher. Das Schloss ist herausgebrochen. In der mittleren Reihe klafft eine Lücke, so breit wie ein dickes Buch. Ein Kärtchen steht noch da: „Familienregister der Hafenfamilien, 1880 – unverkäuflich“.', { wenn: 'k2' }),
      sieh('a_kasse', 4.7, -4.6, 'Alte Registrierkasse', 'Eine Registrierkasse aus Messing, mit Tasten wie an einer alten Schreibmaschine. Das Wechselgeld ist noch drin. Der Einbrecher hat sie nicht einmal angefasst.', { wenn: 'k2' }),
      sieh('a_auslage', -4.2, -5.3, 'Schaufenster', 'Im Schaufenster: alte Seekarten, ein Logbuch, Märchenbücher mit Goldschnitt. Alles liegt noch genau so da, wie Petri es hingelegt hat.'),
      sieh('a_sessel', -4.4, -1.1, 'Leseecke', 'Ein Ohrensessel aus grünem Leder, daneben ein Globus und eine Lampe. Hier sitzt Petri, wenn keine Kunden kommen. Also ziemlich oft.'),
      sieh('a_uhr', 1.9, -5.4, 'Standuhr', 'Eine Standuhr mit Messingpendel. Sie geht sieben Minuten nach. Ein Zettel klebt daran: „Bitte nicht stellen!“'),
      sieh('a_scherben', 3.4, -5.5, 'Glassplitter', 'Glassplitter auf dem Boden, fein wie Zucker. Draußen hat Petri schon gefegt, hier drinnen noch nicht.', { wenn: 'k2' }),
      sieh('a_tisch', -1.0, -2.5, 'Büchertisch', 'Ein Tisch voller Bücherstapel. Kochbücher, Reiseführer, ein Atlas von 1930. Ein Schild: „Jedes Buch zwei Euro“.'),
      sieh('a_schreibtisch', -3.0, 4.8, 'Petris Schreibtisch', 'Petris Schreibtisch. Eine grüne Lampe, eine Lupe, weiße Handschuhe und eine Tasse Tee, die längst kalt ist.'),
      sieh('a_presse', -5.4, 2.9, 'Buchpresse', 'Eine Buchpresse aus Gusseisen. Damit klebt Petri alte Bücher wieder zusammen, Seite für Seite.'),
      sieh('a_kartei', -6.0, 5.7, 'Karteischrank', 'Ein Schrank mit hundert kleinen Schubladen. Für jedes Buch im Laden gibt es eine Karteikarte, mit der Hand geschrieben.'),
      sieh('a_tresor', -0.1, 5.4, 'Tresor', 'Ein kleiner Tresor, fest verschlossen und ohne einen Kratzer. Der Einbrecher wusste genau, was er wollte. Und es lag nicht im Tresor.', { wenn: 'k2' }),
      sieh('a_lager', 2.6, 4.6, 'Bücherkisten', 'Kisten voller Bücher, bis unter die Decke. Auf jeder steht ein Name: Nachlässe aus der ganzen Stadt.'),
    ],
  };
}

// ------------------------------------------------------------------------------------------------
// Das Gildehaus der Fischer: 30 × 16 m, mit Diele, Gildesaal, Kartenzimmer, Archiv, Teeküche und Bootskammer
// ------------------------------------------------------------------------------------------------
function gildehaus() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('z', -15, -8, 8, { aussen: -1, tuer: [[0, 1.8]], glas: [[-5, 1.4], [5, 1.4]] });                  // vorn an der Museumsstraße: die Tür
  ziehe('x', -8, -15, 15, { aussen: -1, glas: [[-12, 1.4], [-5, 1.6], [1, 1.6], [11, 1.6]] });
  ziehe('x', 8, -15, 15, { aussen: 1, glas: [[-12, 1.4], [-6, 1.4], [-1, 1.4], [4, 1.4], [11, 1.4]] });     // hinten zum Garten: bei -1 das aufgehebelte Fenster
  ziehe('z', 15, -8, 8, { aussen: 1, glas: [[-4, 1.4], [4, 1.4]] });
  ziehe('z', -9, -8, 8, { tuer: [[0, 2.0]] });                                    // Diele | Saal und Archiv
  ziehe('x', 2, -9, 15, { tuer: [[-5, 1.5], [4, 1.5], [11, 1.5]] });             // vorn die Säle, hinten die kleinen Räume
  ziehe('z', 7, -8, 8, { tuer: [[-3, 1.5]] });                                    // Saal | Kartenzimmer
  ziehe('z', 1, 2, 8);                                                            // Archiv | Teeküche
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-17, -9.5, 16.5, 9.5], farbe: '#a8a092', art: 'gehweg', ueber: 0 },           // rundherum Pflaster
      { r: [-15, -8, -9, 8], farbe: '#c9b8a0', art: 'fliesen', ueber: 1 },                // Diele: Steinfliesen
      { r: [-14.6, -0.6, -9, 0.6], farbe: '#1f3a5a', art: 'teppich', ueber: 2 },           // blauer Läufer
      { r: [-9, -8, 7, 2], farbe: '#6a4a30', art: 'dielen', ueber: 1 },                   // Gildesaal: breite Dielen
      { r: [-6.5, -5.2, 3.5, -1.2], farbe: '#5a2a24', art: 'teppich', ueber: 2 },          // Teppich unter der Tafel
      { r: [7, -8, 15, 2], farbe: '#8a6a4a', art: 'dielen', ueber: 1 },                   // Kartenzimmer
      { r: [-9, 2, 1, 8], farbe: '#8a5a36', art: 'parkett', ueber: 1 },                    // Archiv
      { r: [-7.5, 3.6, -2.8, 6.4], farbe: '#4a2a3a', art: 'teppich', ueber: 2 },
      { r: [1, 2, 7, 8], farbe: '#b8b2a2', art: 'linoleum', ueber: 1 },                    // Teeküche
      { r: [7, 2, 15, 8], farbe: '#7a7066', art: 'dielen', ueber: 1 },                     // Bootskammer
    ],
    moebel: [
      // ---------------- Diele
      { form: 'treppe', x: -9.75, z: -5.6, b: 1.0, t: 4.0, h: 2.6, farbe: EICHE },
      { form: 'museumsbank', x: -14.6, z: 2.6, b: 0.6, t: 1.8, h: 0.5, dreh: V },
      { form: 'glocke', x: -13.6, z: 6.9, b: 0.9, t: 0.9, h: 1.7 },
      // ---------------- Gildesaal
      { form: 'gildetafel', x: -1.5, z: -3.2, b: 7.0, t: 1.3, h: 0.8, farbe: HOLZ_DUNKEL },
      { form: 'kamin', x: -2.0, z: -7.55, b: 1.8, t: 0.6, h: 1.3 },
      { form: 'kogge', x: 5.6, z: -5.2, b: 1.1, t: 2.6, h: 1.0 },
      { form: 'gildetruhe', x: -1.5, z: 1.45, b: 1.2, t: 0.6, h: 0.7, dreh: N, farbe: HOLZ_DUNKEL },
      { form: 'sideboard', x: -8.62, z: -6.0, b: 0.45, t: 1.6, h: 0.86, dreh: V, farbe: HOLZ },
      // ---------------- Archiv
      { form: 'archivschrank', x: -2.3, z: 2.42, b: 3.2, t: 0.5, h: 2.1, luecke: 0.2, farbe: HOLZ_DUNKEL },
      { form: 'silberschrank', x: 0.57, z: 3.9, b: 0.5, t: 1.5, h: 1.9, dreh: -V, farbe: HOLZ_DUNKEL },
      { form: 'schreibtisch_alt', x: -6.5, z: 7.3, b: 1.5, t: 0.7, h: 0.78, dreh: N, farbe: HOLZ },
      { form: 'buecherregal', x: -8.63, z: 5.0, b: 0.4, t: 3.0, h: 2.1, dreh: V, farbe: HOLZ_DUNKEL },
      // ---------------- Teeküche
      { form: 'kueche', x: 6.55, z: 5.6, b: 0.6, t: 2.4, h: 0.95, dreh: -V, farbe: '#e8e2d0' },
      { form: 'teetisch', x: 3.2, z: 5.2, b: 1.0, t: 0.7, h: 0.72, farbe: '#a07a4a' },
      // ---------------- Kartenzimmer
      { form: 'kartentisch', x: 11, z: -3.2, b: 1.8, t: 1.2, h: 0.9, farbe: HOLZ },
      { form: 'buecherregal', x: 14.63, z: -6.3, b: 0.4, t: 2.6, h: 2.1, dreh: -V, farbe: HOLZ },
      // ---------------- Bootskammer
      { form: 'kahn', x: 11.5, z: 5.4, b: 4.4, t: 1.5, h: 0.9 },
      { form: 'fischkisten', x: 8.0, z: 7.3, b: 1.2, t: 0.9, h: 0.9 },
      { form: 'reuse', x: 13.8, z: 2.9, b: 0.8, t: 1.2, h: 0.7 },
    ],
    deko: [
      // Diele
      { form: 'garderobe', x: -14.6, z: -2.4, b: 1.6, t: 0.4, h: 1.7, dreh: V, durch: true },
      { form: 'schirmstaender', x: -14.5, z: 1.3 }, { form: 'fahne', x: -10.0, z: 7.3, dreh: -0.4 },
      { form: 'gemaelde', bild: 'stifter', x: -9.18, z: 4.5, b: 1.0, hoch: 0.7, y: 1.0, dreh: -V },
      // Gildesaal
      { form: 'kronleuchter', x: -3.2, z: -3.2, y: 2.3 }, { form: 'kronleuchter', x: 0.2, z: -3.2, y: 2.3 },
      { form: 'gemaelde', bild: 'kaufmann', x: -7.3, z: -7.82, b: 0.9, hoch: 1.0, y: 0.95 },
      { form: 'gemaelde', bild: 'fischer', x: 4.2, z: -7.82, b: 1.6, hoch: 0.8, y: 1.0 },
      { form: 'gemaelde', bild: 'sturm', x: -8.82, z: -1.6, b: 1.3, hoch: 0.8, y: 1.0, dreh: V },
      // Archiv
      { form: 'stuhl', x: -6.5, z: 6.55, farbe: '#3e2a1a' }, { form: 'erdkruemel', x: -1.0, z: 7.3, b: 0.9 },
      // Teeküche
      { form: 'stuhl', x: 2.4, z: 5.2, dreh: V, farbe: '#a07a4a' }, { form: 'stuhl', x: 4.0, z: 5.2, dreh: -V, farbe: '#a07a4a' },
      // Kartenzimmer
      { form: 'knotentafel', x: 8.6, z: -7.82, b: 1.6, y: 1.0, hoch: 0.8 },
      { form: 'steuerrad', x: 14.82, z: 0.2, y: 0.95, dreh: -V },
      { form: 'gemaelde', bild: 'seekarte', x: 7.18, z: -6.2, b: 1.4, hoch: 0.7, y: 1.0, dreh: V },
      { form: 'fernrohr', x: 13.6, z: -6.8, dreh: 0.6 }, { form: 'globus', x: 8.2, z: 1.0 },
      // Bootskammer
      { form: 'netz', x: 14.82, z: 6.4, b: 2.0, dreh: -V }, { form: 'ruder', x: 7.2, z: 4.5, dreh: V }, { modell: 'rettungsring', x: 7.25, z: 6.6, y: 0.75, dreh: V },
      // draußen: zwei Laternen am Eingang, hinten das Beet unter dem Fenster
      { form: 'kandelaber', x: -15.9, z: -2.4 }, { form: 'kandelaber', x: -15.9, z: 2.4 },
      { form: 'beet_weich', x: -0.6, z: 9.6, b: 4.0, t: 2.6 },
    ],
    tueren: [
      { x: -15, z: 0, b: 1.8, quer: true, farbe: '#3a2a1a' },
      { x: -9, z: 0, b: 2.0, quer: true, farbe: '#6a5a48' }, { x: 7, z: -3, b: 1.5, quer: true, farbe: '#6a5a48' },
      { x: -5, z: 2, b: 1.5, farbe: '#6a5a48' }, { x: 4, z: 2, b: 1.5, farbe: '#6a5a48' }, { x: 11, z: 2, b: 1.5, farbe: '#6a5a48' },
    ],
    schilder: [
      { x: -12, z: 1.2, text: 'Diele' }, { x: -1, z: -6.0, text: 'Gildesaal' }, { x: 11, z: -1.2, text: 'Kartenzimmer' },
      { x: -4.5, z: 5.0, text: 'Archiv' }, { x: 4, z: 3.4, text: 'Teeküche' }, { x: 11, z: 3.4, text: 'Bootskammer' },
    ],
    dinge: [
      sieh('g_silber', 0.0, 3.9, 'Silber vom Stiftungsfest', 'Die Vitrine mit dem Silber vom Stiftungsfest: Pokale, Schalen, Becher. Alles blitzt, alles ist da. Wer hier einbricht und das Silber stehen lässt, will etwas ganz anderes.'),
      sieh('g_archiv', -2.3, 3.2, 'Archivschrank der Gilde', 'Der Archivschrank der Gilde. Dicke Lederbände, jeder mit einer Jahreszahl in Gold. In der mittleren Reihe fehlt einer. Auf dem Brett liegt nur noch ein Zettel: „Mitglieder seit 1702“.', { wenn: 'k2' }),
      sieh('g_kruemel', -1.0, 6.8, 'Krümel auf dem Boden', 'Ein paar Krümel Erde auf dem Boden, gleich unter dem Fenster. Von draußen hereingetragen. Hier ist er eingestiegen.', { wenn: 'k2' }),
      sieh('g_schreibtisch', -6.5, 6.5, 'Schreibtisch im Archiv', 'Ein Tintenfass, ein Stempel mit Anker, ein Stapel Briefe an die Mitglieder. Alles ordentlich. Hier hat niemand gesucht.'),
      sieh('g_tafel', -1.5, -2.1, 'Lange Tafel', 'Die lange Tafel der Gilde. Zwölf Stühle, an den Enden zwei mit blauem Polster: für den Gildemeister und seinen Stellvertreter. Beim Stiftungsfest ist hier jeder Platz besetzt.', { nah: 2.2 }),
      sieh('g_kamin', -2.0, -6.6, 'Kamin', 'Ein Kamin aus Backstein. Die Glut ist noch warm, Tamm hat heute früh schon Feuer gemacht. Auf dem Sims tickt eine Schiffsuhr.'),
      sieh('g_kutter', 4.4, -5.2, 'Schiffsmodell', 'Das Modell einer Kogge, mit Tauen so dünn wie Zwirn. Auf einem Messingschild steht: „Gestiftet von den Hafenfamilien, 1952“.'),
      sieh('g_treppe', -10.7, -4.4, 'Treppe nach oben', 'Eine knarrende Holztreppe nach oben. Dort ist Tamms Büro. Auf dem Geländer liegt Staub, und niemand hat ihn angefasst.'),
      sieh('g_glocke', -13.6, 6.0, 'Schiffsglocke', 'Eine Schiffsglocke aus Messing. Eingraviert: „Möwe zwei, 1931“. Wer zur Versammlung kommt, läutet sie.'),
      sieh('g_fahne', -10.6, 6.5, 'Fahne der Gilde', 'Die Fahne der Fischergilde: ein weißer Anker auf blauem Grund. Darunter in Gold: „Einer für alle auf See“.'),
      sieh('g_karte', 11, -2.4, 'Kartentisch', 'Eine alte Seekarte der Küste unter Glas. Jemand hat mit Bleistift ein paar Fischgründe eingekreist.'),
      sieh('g_knoten', 8.6, -7.0, 'Tafel mit Knoten', 'Eine Tafel mit Seemannsknoten: Palstek, Webeleinstek, Achtknoten. Daneben ein Zettel: „Knotenkurs für Kinder, jeden Dienstag“.'),
      sieh('g_kahn', 11.5, 4.4, 'Ruderkahn', 'Ein Ruderkahn der Gilde, frisch lackiert. Beim Stiftungsfest rudern die Mitglieder damit um die Wette durchs Fleet.'),
      sieh('g_tee', 3.2, 4.4, 'Teeküche', 'Die kleine Teeküche der Gilde. Eine Kanne Tee, zwei Tassen und eine rote Keksdose. Die Dose ist leer.'),
    ],
  };
}

// Beide Häuser zusammen, an ihren Platz in der Stadt geschoben. Dinge und Schilder bekommen den Merker laden: '…'.
export function laedenDaten() {
  const teile = [inDieStadt(antiquariat(), ANTIQUARIAT), inDieStadt(gildehaus(), GILDEHAUS)];
  const alle = k => teile.flatMap(t => t[k] || []);
  return { waende: alle('waende'), glaswaende: alle('glaswaende'), klinker: alle('klinker'), boden: alle('boden'), moebel: alle('moebel'),
    deko: alle('deko'), tueren: alle('tueren'), schilder: alle('schilder'), dinge: alle('dinge') };
}

function inDieStadt(d, L) {
  const X = L.X, Z = L.Z;
  const eck = r => Object.assign([r[0] + X, r[1] + Z, r[2] + X, r[3] + Z], r.h ? { h: r.h } : {});
  const ort = q => ({ ...q, x: q.x + X, z: q.z + Z });
  return { ...d,
    waende: d.waende.map(eck), glaswaende: d.glaswaende.map(eck), klinker: d.klinker.map(eck),
    boden: d.boden.map(b => ({ ...b, r: eck(b.r) })),
    moebel: d.moebel.map(ort), deko: d.deko.map(ort), tueren: d.tueren.map(ort),
    schilder: d.schilder.map(q => ({ ...ort(q), laden: L.name })), dinge: d.dinge.map(q => ({ ...ort(q), laden: L.name })),
  };
}
