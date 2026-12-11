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
  wand: 6.6, first: 'z', dach: '#7a3a2c', schrift: 'ANTIQUARIAT', schriftSeite: 'n', schriftBei: 3.4, plan: 'Antiquariat' };
export const GILDEHAUS = { name: 'gildehaus', X: 105, Z: -42, a: 15, b: 8, HAUS: [90, -50, 120, -34], BLOCK: [88, -52, 122, -30], TUER: [90, -42],
  wand: 7.66, first: 'x', dach: '#7a3a2c', treppengiebel: true, schrift: 'GILDEHAUS DER FISCHER', schriftSeite: 'w', schriftBei: 0, plan: 'Gildehaus', tuerHalb: 0.95, schildBreit: 6.2 };
// Seit dem 05.12.2026 dazu: die Bäckerei Kruse und die Kita Sonnenhang an der Bäckergasse (beide mit der Tür nach Süden zur Straße).
// Neue Angaben, die ein Haus haben darf:
//   plan        – so fängt der Name des Hauses im Stadtplan an (BESONDERE in stadtplan.js); dieses Haus baut dann welt.js selbst
//   stil, farbe – Fassade der Hülle ('backstein' ist der Normalfall; 'putz' mit einer Farbe für helle Häuser)
//   tuerHalb    – halbe Breite der Lücke über der Eingangstür · schildBreit – Breite des Schilds über der Tür
//   brett, gold – Farben des Schilds (Brett und Schrift) · markise – gestreifte Markisen über den Schaufenstern: [[Mitte, Breite], …]
//   haut        – Außenhaut unten an den Mauern, wenn es kein Backstein sein soll: { stein: 'putz', farbe }
//   neu         – das Haus gab es im Stadtplan noch nicht als besonderes Haus: Höhe, Stil, Dach und Bildchen für die Karte.
//                 stadtplan.js trägt es dann erst ganz am Ende ein (und nimmt das Haus weg, das dort vorher stand)
export const BAECKEREI = { name: 'baeckerei', X: -21, Z: 46, a: 7, b: 6, HAUS: [-28, 40, -14, 52], BLOCK: [-29.5, 38.5, -12.5, 54.5], TUER: [-21, 52],
  wand: 5.4, first: 'x', dach: '#8a4a3a', schrift: 'BÄCKEREI KRUSE', schriftSeite: 's', schriftBei: 0, tuerMehr: [['o', 1, 0.84]], plan: 'Bäckerei Kruse', schildBreit: 4.4,
  brett: '#5a2a1a', gold: '#f2d27a', markise: [[-4, 3.6], [4, 3.6]] };
export const KITA = { name: 'kita', X: -47.5, Z: 45, a: 7.5, b: 7, HAUS: [-55, 38, -40, 52], BLOCK: [-56.5, 36.5, -31, 54.5], TUER: [-44.5, 52],
  wand: 4.4, first: 'x', dach: '#b8553a', schrift: 'KITA SONNENHANG', schriftSeite: 's', schriftBei: 3, plan: 'Kita Sonnenhang', schildBreit: 4.6,
  stil: 'putz', farbe: '#ffd98a', brett: '#fff6da', gold: '#d8582a', haut: { stein: 'putz', farbe: '#f2c66e' } };
// Der Kiosk am Busbahnhof (seit 05.12.2026): ein kleiner heller Pavillon am Nordrand des Busbahnhofs, die Tür schaut nach Süden zu den Bussteigen.
export const KIOSK = { name: 'kiosk', X: -387, Z: 134.5, a: 4.5, b: 3.5, HAUS: [-391.5, 131, -382.5, 138], BLOCK: [-393, 129.5, -381, 141], TUER: [-387, 138],
  wand: 3.6, first: 'x', dach: '#3d6a8a', schrift: 'KIOSK ALBERS', schriftSeite: 's', schriftBei: 0, plan: 'Kiosk Albers', schildBreit: 3.8,
  stil: 'putz', farbe: '#eef2f0', brett: '#2f5f86', gold: '#fff6da', markise: [[-2.9, 2.6], [2.9, 2.6]], haut: { stein: 'putz', farbe: '#dfe6ea' } };
// Die Redaktion des Möwenbrücker Kuriers (seit 06.12.2026): ein altes Kontorhaus in der Speicherzeile am Kai, die Tür schaut nach Norden zum Hafen.
export const KURIER = { name: 'kurier', X: 19.5, Z: -87.5, a: 9.5, b: 7.5, HAUS: [10, -95, 29, -80], BLOCK: [8.5, -98, 29.5, -78.5], TUER: [19.5, -95],
  wand: 9.6, first: 'z', dach: '#4c5258', schrift: 'MÖWENBRÜCKER KURIER', schriftSeite: 'n', schriftBei: 0, plan: 'Möwenbrücker Kurier', schildBreit: 7.6,
  brett: '#1f3f66', gold: '#f6f1e4', neu: { h: 13, stil: 'backstein', dach: '#4c5258', bild: '🗞️', first: 'z' } };
// Die Hafenkneipe „Zum Rostigen Anker“ (seit 06.12.2026): ein alter Speicher am Kai, westlich der Wache. Die Tür schaut nach Norden zum Hafen.
export const KNEIPE = { name: 'kneipe', X: -62, Z: -87.5, a: 9, b: 7.5, HAUS: [-71, -95, -53, -80], BLOCK: [-72.5, -98, -52.6, -78.5], TUER: [-63, -95],
  wand: 9.6, first: 'z', dach: '#6a3a2e', schrift: 'ZUM ROSTIGEN ANKER', schriftSeite: 'n', schriftBei: -1, plan: 'Zum Rostigen Anker', schildBreit: 7.0,
  brett: '#3a2418', gold: '#e0b050', neu: { h: 12, stil: 'backstein', dach: '#6a3a2e', bild: '⚓', first: 'z' } };
// Das Stadtarchiv (seit 06.12.2026, für Tag 3): das Sandsteinhaus nördlich vom Rosmaringang. Die Haupttür schaut nach Süden zum Vorplatz,
// hinten im Norden gibt es eine Hintertür zum Hof (dort wartet man in der Nacht auf den Einbrecher).
export const ARCHIV = { name: 'archiv', X: -210, Z: 14, a: 14, b: 7.5, HAUS: [-224, 6.5, -196, 21.5], BLOCK: [-225, 5.5, -195, 26], TUER: [-208.5, 21.5],
  wand: 7.6, first: 'x', dach: '#5a6a62', schrift: 'STADTARCHIV', schriftSeite: 's', schriftBei: 1.5, tuerMehr: [['n', -10, 0.89]], plan: 'Stadtarchiv', schildBreit: 5.4, tuerHalb: 1.0,
  stil: 'sandstein', brett: '#3a4a44', gold: '#efe2b8', haut: { stein: 'sandstein' } };
// Das Pfandhaus Bruns (seit 06.12.2026): ein altes Backsteinhaus in der Altstadt am Rosmaringang, die Tür schaut nach Süden in die Gasse.
export const PFANDHAUS = { name: 'pfandhaus', X: -118.8, Z: 29.4, a: 7.6, b: 5.8, HAUS: [-126.4, 23.6, -111.2, 35.2], BLOCK: [-127.9, 22.4, -110, 36.7], TUER: [-121.3, 35.2],
  wand: 6.4, first: 'x', dach: '#5a3a30', schrift: 'PFANDHAUS BRUNS', schriftSeite: 's', schriftBei: -2.5, plan: 'Pfandhaus Bruns', schildBreit: 5.6,
  brett: '#2a2420', gold: '#e0b050', neu: { h: 9, stil: 'backstein', dach: '#5a3a30', bild: '💍', first: 'x' } };
// Der Supermarkt Deichkauf am Stadtring (seit 06.12.2026): ein heller, flacher Markt mit Glasfront nach Süden zum Parkplatz.
// flach = flaches Dach und rote Blende statt Giebeldach · licht = drinnen brennt auch nachts die Deckenlampe
// zufahrt = die Einfahrt vom Stadtring zum Parkplatz: stadtplan.js räumt dort frei und legt Asphalt hin
export const SUPERMARKT = { name: 'supermarkt', X: 669, Z: 213, a: 27, b: 14, HAUS: [642, 199, 696, 227], BLOCK: [640, 197, 698, 232.5], TUER: [687, 227],
  wand: 5.4, first: 'x', dach: '#8d9196', schrift: 'DEICHKAUF', schriftSeite: 's', schriftBei: 18, plan: 'Supermarkt', schildBreit: 12, tuerHalb: 1.1,
  stil: 'putz', farbe: '#f4f4f0', brett: '#c0392b', gold: '#ffffff', haut: { stein: 'putz', farbe: '#eeeeea' }, flach: true, licht: true,
  zufahrt: [601.5, 236.6, 640, 244.4] };
export const LAEDEN = [ANTIQUARIAT, GILDEHAUS, BAECKEREI, KITA, KIOSK, KURIER, KNEIPE, PFANDHAUS, ARCHIV, SUPERMARKT];
const drin = (r, x, z, rand) => x > r[0] - rand && x < r[2] + rand && z > r[1] - rand && z < r[3] + rand;
// Auf dem Grundstück eines dieser Häuser? Im Haus selbst? (Zurück kommt das Haus oder null.)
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

// ------------------------------------------------------------------------------------------------
// Die Bäckerei Kruse: 14 × 12 m. Vorn (im Süden, zur Bäckergasse) der Verkaufsraum, dahinter Backstube und Lager.
//
//   ┌──────────────────┬──────────┐
//   │ Backstube        │  Lager   │
//   │ Ofen  Teigtisch  ─  Mehl    │
//   ├── ───────────────┴──────────┤
//   │      Brotregal              │
//   │   ═══ Verkaufstheke ═══  Stehtisch
//   └─Schaufenster──Tür──Schaufenster─┘
// ------------------------------------------------------------------------------------------------
function baeckerei() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', 6, -7, 7, { aussen: 1, tuer: [[0, 1.6]], glas: [[-4, 3.2], [4, 3.2]] });       // vorn: zwei Schaufenster und die Ladentür
  ziehe('x', -6, -7, 7, { aussen: -1, glas: [[-1.5, 1.2], [5, 1.0]] });
  ziehe('z', -7, -6, 6, { aussen: -1, glas: [[-3, 1.2], [3.4, 1.4]] });
  ziehe('z', 7, -6, 6, { aussen: 1, glas: [[3.4, 1.4]] });
  ziehe('x', 0.4, -7, 7, { tuer: [[-5.5, 1.5]] });                  // Verkaufsraum | Backstube und Lager
  ziehe('z', 2.5, -6, 0.4, { tuer: [[-4.2, 1.5]] });               // Backstube | Lager
  const WARM = '#b98a55', EDEL = '#7a4a2a';
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-7.6, 6, 7.6, 8.8], farbe: '#b5ada0', art: 'gehweg', ueber: 0 },               // vor dem Laden
      { r: [-7, 0.4, 7, 6], farbe: '#e2d2b0', art: 'fliesen', ueber: 1 },                   // Verkaufsraum: warme Fliesen
      { r: [-0.7, 4.9, 0.7, 5.8], farbe: '#5a3a2a', art: 'teppich', ueber: 2 },             // Fußmatte
      { r: [-7, -6, 2.5, 0.4], farbe: '#c8cdd0', art: 'fliesen', ueber: 1 },                // Backstube
      { r: [2.5, -6, 7, 0.4], farbe: '#9a9a94', art: 'linoleum', ueber: 1 },                // Lager
    ],
    moebel: [
      // ---------------- Verkaufsraum
      { form: 'backtheke', x: -0.4, z: 2.3, b: 7.6, t: 0.8, h: 1.3, farbe: EDEL },
      { form: 'brotregal', x: 0.5, z: 0.77, b: 7.2, t: 0.4, h: 1.9, farbe: WARM },
      { form: 'kuehlregal', x: -6.6, z: 4.4, b: 0.5, t: 1.5, h: 1.9, dreh: V },
      { form: 'auslage_brot', x: -4, z: 5.55, b: 2.8, t: 0.5, h: 0.5, dreh: N, farbe: WARM },
      { form: 'auslage_brot', x: 3.4, z: 5.55, b: 1.8, t: 0.5, h: 0.5, dreh: N, farbe: WARM, torte: true },
      { form: 'stehtisch', x: 5.3, z: 3.6, b: 0.7, t: 0.7, h: 1.08 },
      // ---------------- Backstube
      { form: 'backofen', x: -4.6, z: -5.35, b: 2.6, t: 1.0, h: 2.0 },
      { form: 'teigtisch', x: -2.8, z: -2.3, b: 2.4, t: 1.0, h: 0.9, farbe: '#c9a878' },
      { form: 'knetmaschine', x: -6.35, z: -1.4, b: 0.8, t: 0.9, h: 1.3, dreh: V },
      { form: 'blechwagen', x: 0.6, z: -5.3, b: 0.7, t: 0.9, h: 1.8 },
      { form: 'kueche', x: 2.05, z: -1.4, b: 0.6, t: 2.2, h: 0.94, dreh: -V, farbe: '#c9ced2' },
      // ---------------- Lager
      { form: 'mehlsaecke', x: 5.7, z: -5.2, b: 1.8, t: 1.1, h: 1.0 },
      { form: 'regal', inhalt: 'kisten', x: 6.6, z: -2.0, b: 0.45, t: 2.4, h: 1.9, dreh: -V, farbe: '#7d848b' },
      { form: 'kuehlschrank', x: 5.9, z: -0.15, b: 0.9, t: 0.7, h: 1.9, dreh: N, farbe: '#d9dcdf' },
      // ---------------- draußen
      { form: 'kundenstopper', x: 1.9, z: 7.5, b: 0.6, t: 0.5, h: 1.0, zeilen: ['Heute frisch:', 'Rosinen-', 'schnecken', '3 Stück 2 €'] },
      { form: 'parkbank', x: -4.4, z: 6.75, b: 1.8, t: 0.6, h: 0.8 },
    ],
    deko: [
      { form: 'mehlsaecke', x: 3.3, z: -5.4, b: 0.7, t: 0.6, dreh: 0.3 },
      { form: 'brotkorb', x: -5.6, z: -4.2 }, { form: 'brotkorb', x: 1.6, z: -3.4, dreh: 0.6 },
      { form: 'getraenkekiste', x: 3.2, z: -0.5 },
      { form: 'pflanzkuebel', x: -1.5, z: 6.6 }, { form: 'pflanzkuebel', x: 1.5, z: 6.6 },
      { form: 'fahrrad', x: 5.6, z: 6.8, dreh: V },
    ],
    tueren: [
      { x: 0, z: 6, b: 1.6, art: 'glas', farbe: '#5a2a1a' },
      { x: -5.5, z: 0.4, b: 1.5, farbe: '#c9ced2' }, { x: 2.5, z: -4.2, b: 1.5, quer: true, farbe: '#c9ced2' },
    ],
    schilder: [{ x: 0, z: 3.9, text: 'Verkauf' }, { x: -3, z: -3.6, text: 'Backstube' }, { x: 4.7, z: -3, text: 'Lager' }],
    dinge: [
      sieh('b_theke', -1.6, 3.2, 'Verkaufstheke', 'Hinter dem Glas liegen Franzbrötchen, Rosinenschnecken und Streuselkuchen. Auf einem Zettel steht: „Die Kinder der Kita bekommen freitags eine Brezel geschenkt“.'),
      sieh('b_regal', 2.4, 3.2, 'Brotregal', 'Im Regal hinter der Theke liegen Brote, groß wie Wagenräder. Jedes hat ein kleines Schild: Hafenkruste, Möwenlaib, Deichkorn.', { nah: 2.6 }),
      sieh('b_ofen', -4.6, -4.3, 'Backofen', 'Der Ofen ist noch warm. Hinter der Scheibe werden drei Bleche Brötchen langsam braun. Herr Kruse steht jeden Morgen um drei Uhr hier.'),
      sieh('b_teig', -2.8, -1.3, 'Teigtisch', 'Ein Tisch voller Mehl. Unter einem Tuch wartet ein Berg Teig darauf, dass er größer wird.'),
      sieh('b_mehl', 5.4, -4.2, 'Mehlsäcke', 'Säcke voller Mehl, jeder fünfundzwanzig Kilo schwer. Die schleppt Herr Kruse jeden Morgen aus seinem Wagen herein.'),
      sieh('b_stehtisch', 5.3, 4.4, 'Stehtisch', 'Ein Stehtisch mit zwei Kaffeetassen. Hier trinken die Leute vom Hafen morgens ihren ersten Kaffee.'),
      sieh('b_tafel', 1.9, 8.2, 'Tafel vor der Bäckerei', 'Mit Kreide geschrieben: „Heute frisch: Rosinenschnecken. Drei Stück für zwei Euro.“'),
    ],
  };
}

// ------------------------------------------------------------------------------------------------
// Die Kita Sonnenhang: 15 × 14 m, daneben im Osten der Hof mit Sandkasten, Rutsche und der Ausfahrt für den Kita-Bus.
//
//   ┌───────────────────┬──────────┐ ┌ ─ ─ Hof ─ ─ ┐
//   │ Gruppenraum       │ Waschraum│   Sandkasten
//   │ Spielteppich      ├──────────┤   Schaukel  Rutsche
//   │ Tische  Sitzkreis │ Küche    ═
//   ├───────┬──── ──────┴─── ──────┤   Platz für den Bus
//   │ Büro  ─  Flur mit Garderobe  │
//   └─Fenster┴──────Tür───Fenster──┘ └─ Ausfahrt ──┘
// ------------------------------------------------------------------------------------------------
function kita() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', 7, -7.5, 7.5, { aussen: 1, tuer: [[3, 1.6]], glas: [[-4.5, 2.0], [6, 1.4]] });       // vorn zur Bäckergasse
  ziehe('x', -7, -7.5, 7.5, { aussen: -1, glas: [[-4.5, 2.4], [0, 1.4], [5, 1.0]] });
  ziehe('z', -7.5, -7, 7, { aussen: -1, glas: [[-3, 2.4], [5.2, 1.2]] });
  ziehe('z', 7.5, -7, 7, { aussen: 1, tuer: [[1, 1.5]], glas: [[-4.5, 1.0], [5.2, 1.2]] });       // im Osten die Tür zum Hof
  ziehe('x', 3.5, -7.5, 7.5, { tuer: [[0.3, 1.6], [5, 1.5]] });       // hinten Gruppenraum und Küche | vorn Büro und Flur
  ziehe('z', -1, 3.5, 7, { tuer: [[5.25, 1.5]] });                    // Büro | Flur
  ziehe('z', 2, -7, 3.5, { tuer: [[-4.5, 1.5]] });                    // Gruppenraum | Waschraum und Küche
  ziehe('x', -2, 2, 7.5);                                             // Waschraum | Küche
  const BUNT = '#e8623a', HELL = '#d9b98a';
  const zaun = (x, z, lang, quer = false) => ({ form: 'holzzaun', x, z, b: quer ? 0.14 : lang, t: quer ? lang : 0.14, h: 1.0, dreh: quer ? V : 0 });
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-8, 7, 15.6, 9.6], farbe: '#b5ada0', art: 'gehweg', ueber: 0 },                // Gehweg vor der Kita
      { r: [7.5, 0.5, 15.5, 7.2], farbe: '#8d9196', art: 'asphalt', ueber: 0 },            // der Hof vorn: Platz für den Bus
      { r: [7.5, -7.2, 15.5, 0.5], farbe: '#6fa35a', art: 'gras', ueber: 0 },              // der Hof hinten: Wiese zum Spielen
      { r: [-1, 3.5, 7.5, 7], farbe: '#c9a878', art: 'linoleum', ueber: 1 },               // Flur
      { r: [2.3, 6.0, 3.7, 6.85], farbe: '#3d6a8a', art: 'teppich', ueber: 2 },            // Fußmatte
      { r: [-7.5, 3.5, -1, 7], farbe: '#8a6a4a', art: 'parkett', ueber: 1 },               // Büro
      { r: [-7.5, -7, 2, 3.5], farbe: '#d8c48a', art: 'parkett', ueber: 1 },               // Gruppenraum
      { r: [2, -2, 7.5, 3.5], farbe: '#e6e2d6', art: 'fliesen', ueber: 1 },                // Küche
      { r: [2, -7, 7.5, -2], farbe: '#bcd6e2', art: 'fliesen', ueber: 1 },                 // Waschraum
    ],
    moebel: [
      // ---------------- Flur
      { form: 'kindergarderobe', x: 2.7, z: 3.87, b: 2.8, t: 0.4, h: 1.4 },
      // ---------------- Büro
      { form: 'tisch', x: -5.2, z: 4.3, b: 1.5, t: 0.75, h: 0.74, farbe: HELL },
      { form: 'akten', x: -7.13, z: 5.9, b: 0.45, t: 1.4, h: 1.3, dreh: V, farbe: '#d8cfbd' },
      // ---------------- Gruppenraum
      { form: 'kindertisch', x: -0.6, z: -0.6, b: 1.4, t: 1.7, h: 0.52, farbe: HELL, malen: true },
      { form: 'kindertisch', x: -0.6, z: -4.4, b: 1.4, t: 1.7, h: 0.52, farbe: HELL },
      { form: 'spielregal', x: -1.3, z: -6.62, b: 2.6, t: 0.4, h: 0.95, farbe: HELL },
      { form: 'spielregal', x: -7.13, z: 1.4, b: 0.4, t: 2.2, h: 0.95, dreh: V, farbe: HELL, inhalt: 'buecher' },
      { form: 'kuschelecke', x: -6.4, z: -5.9, b: 2.0, t: 1.9, h: 0.35 },
      // ---------------- Küche und Waschraum
      { form: 'kueche', x: 4.6, z: -1.55, b: 3.4, t: 0.6, h: 0.94, farbe: '#f2e2b0' },
      { form: 'kuehlschrank', x: 2.5, z: 0.4, b: 0.7, t: 0.7, h: 1.8, dreh: V, farbe: '#e9ecee' },
      { form: 'kindertisch', x: 4.2, z: 1.7, b: 1.4, t: 1.7, h: 0.52, farbe: HELL, essen: true },
      { form: 'waschtisch', x: 4.4, z: -6.6, b: 2.4, t: 0.5, h: 0.9 },
      { form: 'wckabine', x: 6.9, z: -3.6, b: 0.9, t: 2.0, h: 1.9, dreh: -V },
      // ---------------- der Hof: bunter Zaun rundherum, vorn bleibt die Ausfahrt frei
      zaun(11.5, -7.15, 8), zaun(15.55, 0, 14.3, true), zaun(8.25, 7.25, 1.5), zaun(14.5, 7.25, 2),
      { form: 'sandkasten', x: 11.6, z: -4.6, b: 3.2, t: 2.8, h: 0.3 },
      { form: 'rutsche', x: 14.3, z: -1.6, b: 1.0, t: 3.2, h: 1.9 },
      { form: 'schaukel', x: 9.3, z: -2.6, b: 1.2, t: 2.6, h: 2.2, dreh: V },
    ],
    deko: [
      { form: 'drehstuhl', x: -5.2, z: 5.05, dreh: N }, { form: 'pflanze', x: -1.6, z: 3.95 },
      { form: 'kinderbilder', x: -4.2, z: 3.67, b: 3.2, dreh: N }, { form: 'kinderbilder', x: 6.2, z: 3.67, b: 1.6, zettel: true },
      { form: 'spielteppich', x: -4.6, z: -3.4, b: 3.6, t: 2.6 },
      { form: 'baukloetze', x: -3.2, z: -1.3 }, { form: 'baukloetze', x: -5.8, z: -2.9, dreh: 1.1 },
      { form: 'sitzkreis', x: -4.6, z: 1.4 },
      { form: 'bobbycar', x: 10.2, z: 2.6, dreh: 0.7 }, { form: 'bobbycar', x: 9.0, z: 5.6, dreh: -1.9, farbe: '#2f7fd0' },
      { form: 'schrift', x: 12.4, z: 3.9, b: 2.8, text: 'BUS', dreh: 0 },
      { form: 'schildmast', x: 8.3, z: 7.6, b: 0.9, text: 'Ausfahrt|freihalten', farbe: '#c0392b' },
      { form: 'pflanzkuebel', x: 1.6, z: 7.6 }, { form: 'pflanzkuebel', x: 4.4, z: 7.6 },
    ],
    tueren: [
      { x: 3, z: 7, b: 1.6, art: 'glas', farbe: BUNT },
      { x: 7.5, z: 1, b: 1.5, quer: true, art: 'glas', farbe: BUNT },
      { x: 0.3, z: 3.5, b: 1.6, farbe: '#f2c94c' }, { x: 5, z: 3.5, b: 1.5, farbe: '#7fc8a9' },
      { x: -1, z: 5.25, b: 1.5, quer: true, farbe: '#d9b98a' }, { x: 2, z: -4.5, b: 1.5, quer: true, farbe: '#8fc1e3' },
    ],
    schilder: [{ x: 3, z: 5.4, text: 'Flur' }, { x: -4.4, z: 5.6, text: 'Büro' }, { x: -3, z: -2, text: 'Gruppe Seesterne' }, { x: 4.8, z: 0.8, text: 'Küche' }, { x: 4.6, z: -4.5, text: 'Waschraum' }, { x: 11.5, z: -1, text: 'Hof' }],
    dinge: [
      sieh('k_garderobe', 2.7, 4.7, 'Garderobe', 'Über jedem Haken klebt ein Bild: ein Seestern, ein Anker, eine Möwe. Die Jacken sind fort, nur die Hausschuhe stehen noch da. Die Kinder sind mit dem Bus unterwegs.'),
      sieh('k_brett', 6.2, 4.4, 'Elternbrett', 'Am Brett hängt ein Zettel: „Unser Kita-Bus holt jeden Morgen die Kinder aus den Dörfern ab.“ Darunter steht in Rot: „Bitte die Ausfahrt immer freihalten!“'),
      sieh('k_buero', -5.2, 5.5, 'Schreibtisch im Büro', 'Ein Schreibtisch mit Flecken von Bastelkleber. Auf einem Ordner steht: „Beschwerden wegen der Ausfahrt“. Er ist ziemlich dick.'),
      sieh('k_teppich', -4.6, -1.8, 'Spielteppich', 'Ein Teppich mit aufgemalten Straßen. Ein kleines Polizeiauto parkt mitten auf der Kreuzung. Im Halteverbot.'),
      sieh('k_maltisch', 0.5, -0.6, 'Maltisch', 'Buntstifte, Scheren und ein halb fertiges Bild: ein Polizeiauto mit sechs Rädern und einem sehr großen Blaulicht.'),
      sieh('k_kuschel', -5.2, -4.8, 'Kuschelecke', 'Kissen, Decken und ein Seehund aus Stoff mit nur einem Auge. Er heißt Robbi. Das steht auf einem Zettel an seinem Hals.'),
      sieh('k_kueche', 4.6, -0.8, 'Küche', 'Auf der Arbeitsplatte steht ein Korb mit Brötchen. Auf der Tüte daneben steht: Bäckerei Kruse.'),
      sieh('k_sand', 11.6, -2.9, 'Sandkasten', 'Im Sandkasten steht eine halb fertige Burg. Jemand hat eine Möwenfeder als Fahne hineingesteckt.'),
    ],
  };
}

// ------------------------------------------------------------------------------------------------
// Der Kiosk Albers am Busbahnhof: 9 × 7 m. Vorn der Verkaufsraum, hinter der Theke Frau Albers, dahinter das kleine Lager
// mit dem Schlüsselbrett für die Schließfächer.
//
//   ┌──────────────────────────────┐
//   │ Lager   Schlüsselbrett       │
//   ├───────────────────────── ────┤
//   │ ▓▓▓▓ Regal ▓▓▓▓▓▓▓▓          │
//   │ ════ Theke ════════          │
//   │ Hefte   Karten      Getränke │
//   └─Fenster────Tür────Fenster────┘
// ------------------------------------------------------------------------------------------------
function kiosk() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', 3.5, -4.5, 4.5, { aussen: 1, tuer: [[0, 1.6]], glas: [[-2.9, 2.2], [2.9, 2.2]] });       // vorn: zwei Schaufenster und die Tür
  ziehe('x', -3.5, -4.5, 4.5, { aussen: -1, glas: [[-2, 1.0]] });
  ziehe('z', -4.5, -3.5, 3.5, { aussen: -1, glas: [[2.2, 1.2]] });
  ziehe('z', 4.5, -3.5, 3.5, { aussen: 1, glas: [[2.2, 1.2]] });
  ziehe('x', -0.8, -4.5, 4.5, { tuer: [[3.3, 1.5]] });             // Verkaufsraum | Lager
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-5.2, 3.5, 5.2, 6.4], farbe: '#b5ada0', art: 'gehweg', ueber: 0 },              // vor dem Kiosk
      { r: [-4.5, -0.8, 4.5, 3.5], farbe: '#d9dde0', art: 'fliesen', ueber: 1 },            // Verkaufsraum
      { r: [-0.7, 2.5, 0.7, 3.3], farbe: '#3d4a5a', art: 'teppich', ueber: 2 },             // Fußmatte
      { r: [-4.5, -3.5, 4.5, -0.8], farbe: '#9a9a94', art: 'linoleum', ueber: 1 },          // Lager
    ],
    moebel: [
      // ---------------- Verkaufsraum
      { form: 'kiosktheke', x: -1.4, z: 1.05, b: 5.8, t: 0.7, h: 1.25, farbe: '#3d6a8a' },
      { form: 'kioskregal', x: -1.15, z: -0.45, b: 6.3, t: 0.4, h: 1.95, farbe: '#e9ecee' },
      { form: 'zeitschriftenregal', x: -4.15, z: 2.45, b: 0.4, t: 1.7, h: 1.9, dreh: V },
      { form: 'kuehlregal', x: 4.1, z: 2.5, b: 0.5, t: 1.5, h: 1.9, dreh: -V },
      { form: 'kartenstaender', x: 2.05, z: 0.9, b: 0.5, t: 0.5, h: 1.7 },
      // ---------------- Lager
      { form: 'regal', inhalt: 'kisten', x: -2.6, z: -3.1, b: 3.4, t: 0.45, h: 1.9, farbe: '#7d848b' },
      { form: 'schluesselwand', x: 1.2, z: -3.25, b: 1.4, t: 0.12, h: 1.9 },
      { form: 'kuehlschrank', x: -4.05, z: -1.6, b: 0.7, t: 0.9, h: 1.9, dreh: V, farbe: '#d9dcdf' },
      // ---------------- draußen
      { form: 'zeitungsstaender', x: -1.9, z: 4.3, b: 1.2, t: 0.5, h: 1.3, dreh: N },
      { form: 'kundenstopper', x: 1.9, z: 4.9, b: 0.6, t: 0.5, h: 1.0, zeilen: ['Kaffee', 'zum Mit-', 'nehmen', '1,50 €'] },
      { form: 'stehtisch', x: 3.6, z: 5.0, b: 0.7, t: 0.7, h: 1.08 },
      { form: 'eistruhe', x: -3.7, z: 4.15, b: 1.2, t: 0.7, h: 0.9, dreh: N },
    ],
    deko: [
      { form: 'getraenkekiste', x: 0.2, z: -1.5 }, { form: 'getraenkekiste', x: 0.2, z: -1.9, dreh: 0.2 }, { form: 'getraenkekiste', x: 3.9, z: -3.0 },
      { form: 'papierkorb', x: 4.6, z: 4.2 },
      { form: 'pflanzkuebel', x: 1.3, z: 4.1 },
    ],
    tueren: [
      { x: 0, z: 3.5, b: 1.6, art: 'glas', farbe: '#2f5f86' },
      { x: 3.3, z: -0.8, b: 1.5, farbe: '#c9ced2' },
    ],
    schilder: [{ x: 0, z: 2.2, text: 'Kiosk' }, { x: -1, z: -2.2, text: 'Lager' }],
    dinge: [
      sieh('ki_theke', -1.4, 1.9, 'Theke im Kiosk', 'Auf der Theke stehen Gläser voller Lakritzschnecken, saurer Zungen und Brausebonbons. Daneben eine Kasse und ein Stapel Busfahrpläne.'),
      sieh('ki_hefte', -3.5, 2.45, 'Zeitschriften', 'Rätselhefte, Comics, Angelzeitungen, Pferdehefte. Ganz oben steckt der Möwenbrücker Kurier, die Zeitung der Stadt.'),
      sieh('ki_karten', 2.05, 1.5, 'Postkarten', 'Ein Ständer voller Postkarten: der Leuchtturm, der Hafen bei Sonnenuntergang, eine Möwe mit Fischbrötchen. „Grüße aus Möwenbrück“.'),
      sieh('ki_getraenke', 3.4, 2.5, 'Getränke', 'Ein Kühlregal mit Wasser, Apfelschorle und Kakao. Die Scheibe ist beschlagen, so kalt ist es dahinter.'),
      sieh('ki_schluessel', 1.2, -2.4, 'Schlüsselbrett', 'Ein Brett voller kleiner Schlüssel, jeder mit einer Nummer. Darüber klebt ein Zettel: „Schließfächer. Öffnen nur für die Polizei – und nur gegen Ausweis!“'),
      sieh('ki_lager', -2.6, -2.3, 'Vorräte', 'Kartons voller Chips, Kaugummis und Schokoriegel. Frau Albers hat mit dickem Stift auf jeden geschrieben, was drin ist.'),
      sieh('ki_zeitungen', -1.9, 5.2, 'Zeitungsständer', 'Die Zeitungen von heute, mit einer Wäscheklammer festgemacht, damit der Wind sie nicht holt.'),
      sieh('ki_eis', -3.7, 5.0, 'Eistruhe', 'Eine Eistruhe mit bunten Bildern auf dem Deckel: Wassereis, Waffeleis, Eis am Stiel. Im Sommer stehen die Kinder hier Schlange.'),
    ],
  };
}

// ------------------------------------------------------------------------------------------------
// Die Redaktion des Möwenbrücker Kuriers: 19 × 15 m. Vorn am Kai der Empfang und das Zimmer des Chefredakteurs, in der Mitte
// der große Redaktionsraum (hier hat Fenja Rohde ihren Schreibtisch), hinten das Zeitungsarchiv und die alte Druckerei.
//
//   ┌──Fenster─────Tür────┬──Fenster──────┐   ← Norden: Am Kai
//   │ Empfang  Titelseiten│ Chefredaktion │
//   ├──────── ────────────┴──── ──────────┤
//   │ Themenwand  Schreibtische   Fenja   │
//   │ Kopierer    großer Tisch            │
//   ├───── ──────────┬──────── ───────────┤
//   │ Archiv         │ Druckerei          │
//   │ Zeitungsbände  │ alte Druckmaschine │
//   └────────────────┴────────────────────┘
// ------------------------------------------------------------------------------------------------
function kurier() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', -7.5, -9.5, 9.5, { aussen: -1, tuer: [[0, 1.6]], glas: [[-5.2, 2.6], [5.6, 2.6]] });       // vorn zum Kai: zwei große Fenster und die Tür
  ziehe('x', 7.5, -9.5, 9.5, { aussen: 1, glas: [[-5, 1.4], [4.5, 1.4]] });
  ziehe('z', -9.5, -7.5, 7.5, { aussen: -1, glas: [[-5, 1.6], [0.3, 2.0]] });                             // im Westen die Deichstraße
  ziehe('z', 9.5, -7.5, 7.5, { aussen: 1 });                                                              // im Osten steht gleich der nächste Speicher
  ziehe('x', -2.5, -9.5, 9.5, { tuer: [[-1.5, 1.6], [6.2, 1.5]] });       // Empfang und Chefredaktion | Redaktionsraum
  ziehe('z', 2.8, -7.5, -2.5);                                            // Empfang | Chefredaktion
  ziehe('x', 3, -9.5, 9.5, { tuer: [[-5, 1.5], [4.5, 1.5]] });            // Redaktionsraum | Archiv und Druckerei
  ziehe('z', -0.5, 3, 7.5);                                               // Archiv | Druckerei
  const BLAU = '#1f3f66', HELL = '#d8cfbd';
  const platz = (x, z, mehr = {}) => ({ form: 'arbeitsplatz', x, z, b: 1.6, t: 0.8, h: 0.74, ...mehr });
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-10.5, -10.5, 10.5, -7.5], farbe: '#a8a092', art: 'gehweg', ueber: 0 },           // der Gehweg am Kai
      { r: [-9.5, -7.5, 2.8, -2.5], farbe: '#d9dde0', art: 'fliesen', ueber: 1 },             // Empfang
      { r: [-0.7, -7.3, 0.7, -6.5], farbe: '#1f3f66', art: 'teppich', ueber: 2 },             // Fußmatte
      { r: [2.8, -7.5, 9.5, -2.5], farbe: '#7a5236', art: 'parkett', ueber: 1 },              // Chefredaktion
      { r: [4.4, -6.6, 8.0, -3.6], farbe: '#6a2a24', art: 'teppich', ueber: 2 },
      { r: [-9.5, -2.5, 9.5, 3], farbe: '#5d6f84', art: 'teppich', ueber: 1 },                // Redaktionsraum: blauer Teppichboden
      { r: [-9.5, 3, -0.5, 7.5], farbe: '#8a6a4a', art: 'dielen', ueber: 1 },                 // Archiv
      { r: [-0.5, 3, 9.5, 7.5], farbe: '#8d9196', art: 'linoleum', ueber: 1 },                // Druckerei
    ],
    moebel: [
      // ---------------- Empfang
      { form: 'empfangstheke', x: -5.2, z: -5.0, b: 0.9, t: 3.0, h: 1.1, dreh: V, farbe: BLAU },
      { form: 'stuhlreihe', x: 2.35, z: -4.6, b: 0.5, t: 2.2, h: 0.9, dreh: -V, farbe: '#3d6a8a' },
      { form: 'zeitungsstaender', x: 1.95, z: -7.05, b: 1.2, t: 0.5, h: 1.3 },
      // ---------------- Chefredaktion
      { form: 'schreibtisch_alt', x: 6.2, z: -5.6, b: 1.8, t: 0.9, h: 0.78, farbe: HOLZ_DUNKEL },
      { form: 'akten', x: 9.13, z: -5.0, b: 0.45, t: 1.6, h: 1.3, dreh: -V, farbe: HELL },
      { form: 'buecherregal', x: 3.17, z: -5.4, b: 0.4, t: 2.4, h: 2.0, dreh: V, farbe: EICHE },
      // ---------------- Redaktionsraum
      platz(-4.4, -1.9), platz(1.6, -1.9, { platte: '#c9b48a' }), platz(3.7, -1.9), platz(8.4, -1.9),
      { form: 'tisch', x: 0.8, z: 1.3, b: 3.2, t: 1.1, h: 0.74, farbe: HELL },
      { form: 'kopierer', x: -9.05, z: 2.2, b: 0.7, t: 0.7, h: 1.0, dreh: V },
      { form: 'akten', x: 9.13, z: 1.5, b: 0.45, t: 1.6, h: 1.0, dreh: -V, farbe: HELL },
      // ---------------- Archiv
      { form: 'archivschrank', x: -2.4, z: 3.42, b: 3.4, t: 0.5, h: 2.0, farbe: HOLZ_DUNKEL },
      { form: 'archivschrank', x: -7.75, z: 3.42, b: 3.0, t: 0.5, h: 2.0, farbe: HOLZ_DUNKEL },
      { form: 'buecherregal', x: -0.87, z: 5.8, b: 0.4, t: 2.6, h: 2.0, dreh: -V, farbe: EICHE },
      { form: 'buechertisch', x: -4.6, z: 6.0, b: 1.6, t: 0.9, h: 0.76, farbe: HOLZ },
      { form: 'karteischrank', x: -9.1, z: 5.6, b: 0.5, t: 1.4, h: 1.2, dreh: V, farbe: EICHE },
      // ---------------- Druckerei
      { form: 'druckmaschine', x: 6.0, z: 6.3, b: 4.0, t: 1.5, h: 1.7 },
      { form: 'papierrollen', x: 0.95, z: 6.3, b: 2.0, t: 1.2, h: 1.6 },
      { form: 'setzkasten', x: 7.6, z: 3.5, b: 1.6, t: 0.6, h: 0.95, farbe: '#7a5232' },
    ],
    deko: [
      { form: 'drehstuhl', x: -6.4, z: -5.0, dreh: V }, { form: 'pflanze', x: -8.9, z: -3.1 },
      { form: 'titelwand', x: -2.35, z: -7.32, b: 2.6 },
      { form: 'drehstuhl', x: 6.2, z: -6.5 }, { form: 'stuhl', x: 5.6, z: -4.4, dreh: N }, { form: 'stuhl', x: 6.8, z: -4.4, dreh: N },
      { form: 'bild', bild: 'urkunden', x: 8.2, z: -7.32, b: 1.2 },
      { form: 'themenwand', x: -7.6, z: -2.32, b: 2.6 },
      { form: 'drehstuhl', x: -4.4, z: -1.1, dreh: N }, { form: 'drehstuhl', x: 1.75, z: -1.0, dreh: N + 0.5 }, { form: 'drehstuhl', x: 3.7, z: -1.1, dreh: N }, { form: 'drehstuhl', x: 8.4, z: -1.1, dreh: N - 0.3 },
      { form: 'stuhl', x: -0.2, z: 0.5 }, { form: 'stuhl', x: 1.8, z: 0.5 }, { form: 'stuhl', x: -0.2, z: 2.1, dreh: N }, { form: 'stuhl', x: 1.8, z: 2.1, dreh: N },
      { form: 'kaffee', x: 9.1, z: 1.5, y: 1.0, dreh: -V }, { form: 'pflanze', x: 9.0, z: -0.2 }, { form: 'papierkorb', x: 2.7, z: -1.2 }, { form: 'schreibkram', x: 1.6, z: -1.9, y: 0.75 },
      { form: 'zeitungsbuendel', x: 2.4, z: 3.9 }, { form: 'zeitungsbuendel', x: 8.9, z: 4.9, dreh: 1.2 },
      { form: 'titelwand', x: 3.4, z: -7.8, b: 1.9, ab: 5, dreh: N },                           // der Schaukasten draußen an der Mauer
      { form: 'pflanzkuebel', x: -1.5, z: -8.1 }, { form: 'pflanzkuebel', x: 1.5, z: -8.1 },
      { form: 'fahrrad', x: -8.2, z: -8.2, dreh: V },
    ],
    tueren: [
      { x: 0, z: -7.5, b: 1.6, art: 'glas', farbe: BLAU },
      { x: -1.5, z: -2.5, b: 1.6, farbe: '#c9ced2' }, { x: 6.2, z: -2.5, b: 1.5, farbe: HOLZ_DUNKEL },
      { x: -5, z: 3, b: 1.5, farbe: HOLZ }, { x: 4.5, z: 3, b: 1.5, farbe: '#8d97a1' },
    ],
    schilder: [{ x: -2.6, z: -4.8, text: 'Empfang' }, { x: 6.2, z: -4.6, text: 'Chefredaktion' }, { x: 0.5, z: 0.2, text: 'Redaktion' }, { x: -5, z: 5.2, text: 'Archiv' }, { x: 4.5, z: 4.6, text: 'Druckerei' }],
    dinge: [
      sieh('ku_empfang', -4.1, -5.0, 'Empfang', 'Der Empfang des Möwenbrücker Kuriers. Auf der Theke steht eine Klingel aus Messing. Daneben liegt ein Stapel Zeitungen von heute, zum Mitnehmen.'),
      sieh('ku_titel', -2.35, -6.5, 'Alte Titelseiten', 'Gerahmte Titelseiten aus hundert Jahren. „Sturmflut reißt den Deich ein“. „Der neue Leuchtturm leuchtet“. „Fischer fangen Seehund im Netz und lassen ihn wieder frei“.'),
      sieh('ku_chef', 6.2, -4.5, 'Schreibtisch des Chefredakteurs', 'Ein schwerer Schreibtisch voller Papier. Auf einem Zettel steht in roter Schrift: „Fenja! Erst nachprüfen, dann schreiben!“ Das ist dreimal unterstrichen.'),
      sieh('ku_preise', 8.2, -6.4, 'Urkunden', 'Urkunden an der Wand. „Beste Lokalzeitung an der Küste“. Die neueste ist elf Jahre alt.'),
      sieh('ku_fenja', 1.6, -0.6, 'Fenjas Schreibtisch', 'Auf dem Namensschild steht: Fenja Rohde. Es ist der unordentlichste Tisch im Raum. Drei Notizblöcke, ein angebissenes Fischbrötchen und ein Fernglas.'),
      sieh('ku_themen', -7.6, -1.4, 'Themenwand', 'Eine Korkwand voller Zettel und Fotos. Rote Fäden laufen von einem zum anderen. Die Themen der Woche: das Hafenfest, der Wochenmarkt, die neue Fähre.'),
      sieh('ku_kopierer', -8.2, 2.2, 'Kopierer', 'Am Kopierer klebt ein Zettel: „Papierstau? Nicht treten. Hausmeister rufen.“ Jemand hat trotzdem getreten. Man sieht die Delle.'),
      sieh('ku_archiv', -2.4, 4.4, 'Zeitungsarchiv', 'Jede Zeitung seit über hundert Jahren, in dicke Bände gebunden. Auf den Rücken stehen die Jahreszahlen in Gold.'),
      sieh('ku_band', -4.6, 4.9, 'Aufgeschlagener Band', 'Ein Band liegt aufgeschlagen auf dem Tisch, dreißig Jahre alt. Die Schlagzeile: „Überfall am Hafen. Wachmann schwer verletzt“. Zwischen den Seiten steckt ein Lesezeichen mit einem F darauf.', { wenn: 'k2' }),
      sieh('ku_druck', 5.0, 4.9, 'Alte Druckmaschine', 'Eine Druckmaschine aus Gusseisen, schwer wie ein Lastwagen. Früher wurde hier jede Nacht die Zeitung gedruckt. Heute läuft sie nur noch zum Hafenfest.'),
      sieh('ku_setz', 7.9, 4.5, 'Setzkasten', 'Ein Kasten voller Buchstaben aus Blei, alle spiegelverkehrt. Früher wurde jede Zeile von Hand gesetzt, Buchstabe für Buchstabe.'),
      sieh('ku_papier', 0.95, 4.9, 'Papierrollen', 'Rollen aus Zeitungspapier, jede so schwer wie ein Pferd. Es riecht nach Druckerfarbe.'),
      sieh('ku_kasten', 3.4, -8.8, 'Schaukasten', 'Im Schaukasten hängt die Zeitung von heute, Seite für Seite. So kann jeder mitlesen, der gerade kein Geld für eine Zeitung hat.'),
    ],
  };
}

// ------------------------------------------------------------------------------------------------------------
// Die Hafenkneipe „Zum Rostigen Anker“ am Kai. Vorn der Schankraum mit dem langen Tresen, hinten Hinterzimmer, Küche und Lager.
//
//        Norden: der Kai (Tür bei x = -1)
//   +-------------------[Tür]----------------------+
//   | Stamm-                              | Regal  |
//   | tisch      Tische            Tresen | hinter |
//   |                                     | dem    |
//   | Klavier       Musikbox  Dart        | Tresen |
//   +------[Tür]------------+----[Tür]----+--------+
//   | Hinterzimmer          | Küche    [Tür]  Lager |
//   +-----------------------+----------+-----------+
function kneipe() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', -7.5, -9, 9, { aussen: -1, tuer: [[-1, 1.6]], glas: [[-5.6, 2.6], [4.6, 2.6]] });       // vorn zum Kai
  ziehe('x', 7.5, -9, 9, { aussen: 1, glas: [[-5.5, 1.4], [1.2, 1.2]] });
  ziehe('z', -9, -7.5, 7.5, { aussen: -1, glas: [[-3.2, 1.8]] });
  ziehe('z', 9, -7.5, 7.5, { aussen: 1 });
  ziehe('x', 2.5, -9, 9, { tuer: [[-5.5, 1.5], [2.6, 1.5]] });        // Schankraum | Hinterzimmer, Küche, Lager
  ziehe('z', -2, 2.5, 7.5);                                           // Hinterzimmer | Küche
  ziehe('z', 4.5, 2.5, 7.5, { tuer: [[5.2, 1.5]] });                  // Küche | Lager
  const DUNKEL = '#4a2e1c', ROT = '#7a2a22';
  const tisch = (x, z, mehr = {}) => ({ form: 'kneipentisch', x, z, b: 1.2, t: 0.8, h: 0.76, farbe: DUNKEL, ...mehr });
  const stuehle = (x, z, quer) => quer ? [{ form: 'stuhl', farbe: '#4a2f1c', x: x - 0.95, z, dreh: V }, { form: 'stuhl', farbe: '#4a2f1c', x: x + 0.95, z, dreh: -V }] : [{ form: 'stuhl', farbe: '#4a2f1c', x, z: z - 0.75 }, { form: 'stuhl', farbe: '#4a2f1c', x, z: z + 0.75, dreh: N }];
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-10, -10.5, 10, -7.5], farbe: '#a8a092', art: 'gehweg', ueber: 0 },             // der Gehweg am Kai
      { r: [-9, -7.5, 9, 2.5], farbe: '#6a4a30', art: 'dielen', ueber: 1 },                 // Schankraum: dunkle Dielen
      { r: [-1.7, -7.3, -0.3, -6.5], farbe: '#3a2418', art: 'teppich', ueber: 2 },          // Fußmatte
      { r: [-9, 2.5, -2, 7.5], farbe: '#7a5236', art: 'parkett', ueber: 1 },                // Hinterzimmer
      { r: [-7.2, 3.8, -3.8, 6.6], farbe: ROT, art: 'teppich', ueber: 2 },
      { r: [-2, 2.5, 4.5, 7.5], farbe: '#cfd3d6', art: 'fliesen', ueber: 1 },               // Küche
      { r: [4.5, 2.5, 9, 7.5], farbe: '#8d8a84', art: 'linoleum', ueber: 1 },               // Lager
    ],
    moebel: [
      // ---------------- Schankraum
      { form: 'kneipentresen', x: 6.5, z: -2.2, b: 0.75, t: 5.0, h: 1.1, dreh: -V, farbe: DUNKEL },
      { form: 'flaschenregal', x: 8.72, z: -2.4, b: 0.45, t: 4.6, h: 2.0, dreh: -V, farbe: DUNKEL },
      { form: 'kneipentisch', x: -7.1, z: -5.5, b: 1.5, t: 1.5, h: 0.76, rund: true, farbe: DUNKEL },
      tisch(-6.6, -1.3), tisch(-3.0, -3.4, { b: 0.8, t: 1.2 }), tisch(2.4, -4.9), tisch(1.6, -1.0, { b: 0.8, t: 1.2 }),
      { form: 'klavier', x: -8.0, z: 2.12, b: 1.5, t: 0.6, h: 1.25, dreh: N, farbe: '#2a1c14' },
      { form: 'musikbox', x: -2.4, z: 2.1, b: 0.9, t: 0.6, h: 1.45, dreh: N },
      // ---------------- Hinterzimmer
      tisch(-5.5, 5.2, { b: 1.5, t: 1.0, karten: true }),
      { form: 'sideboard', x: -8.7, z: 5.0, b: 0.5, t: 1.8, h: 0.9, dreh: V, farbe: DUNKEL },
      { form: 'fischkisten', x: -2.6, z: 6.9, b: 0.8, t: 0.6, h: 0.8 },
      // ---------------- Küche
      { form: 'kueche', x: 1.0, z: 7.15, b: 4.2, t: 0.6, h: 0.94, dreh: N, farbe: '#e8e2d6' },
      { form: 'kuehlschrank', x: -1.6, z: 4.6, b: 0.7, t: 0.7, h: 1.9, dreh: V, farbe: '#d8dde0' },
      // ---------------- Lager
      { form: 'bierfaesser', x: 6.75, z: 6.95, b: 3.6, t: 0.9, h: 1.6, dreh: N },
      { form: 'regal', x: 7.3, z: 2.83, b: 2.6, t: 0.45, h: 1.8 },
    ],
    deko: [
      ...[-3.9, -2.75, -1.6, -0.45].map(z => ({ form: 'barhocker', x: 5.55, z, farbe: ROT })),
      { form: 'stuhl', farbe: '#4a2f1c', x: -7.1, z: -4.3, dreh: N }, { form: 'stuhl', farbe: '#4a2f1c', x: -5.9, z: -5.5, dreh: -V }, { form: 'stuhl', farbe: '#4a2f1c', x: -6.3, z: -6.5, dreh: -0.8 }, { form: 'stuhl', farbe: '#4a2f1c', x: -8.1, z: -6.3, dreh: 0.8 }, { form: 'stuhl', farbe: '#4a2f1c', x: -8.2, z: -4.8, dreh: 2.2 },
      ...stuehle(-6.6, -1.3, true), ...stuehle(-3.0, -3.4, false), ...stuehle(2.4, -4.9, true), ...stuehle(1.6, -1.0, false),
      { form: 'hocker', x: -8.0, z: 1.35, farbe: ROT },
      { form: 'dartscheibe', x: 0.3, z: 2.32, dreh: N },
      { form: 'fotowand', x: -8.82, z: -0.2, b: 2.6, dreh: V },
      { form: 'bild', bild: 'pinn', x: 0.9, z: -7.32, b: 1.0 },
      { form: 'rettungsring', x: 2.5, z: -7.32 },
      { form: 'steuerrad', x: -3.3, z: -7.32, y: 1.0 },
      { form: 'garderobe', x: -2.6, z: -6.9 },
      { form: 'netz', x: -8.82, z: 3.6, b: 1.8, dreh: V },
      ...stuehle(-5.5, 5.2, true), { form: 'stuhl', farbe: '#4a2f1c', x: -5.5, z: 4.3 }, { form: 'stuhl', farbe: '#4a2f1c', x: -5.5, z: 6.1, dreh: N },
      { form: 'gemaelde', bild: 'seekarte', x: -5.5, z: 7.32, b: 1.6, hoch: 0.7, y: 0.95, dreh: N },
      { form: 'kochtopf', x: 1.9, z: 7.1, y: 0.96 },
      { form: 'getraenkekiste', x: 8.5, z: 4.2 }, { form: 'getraenkekiste', x: 8.5, z: 4.2, y: 0.3 }, { form: 'getraenkekiste', x: 8.5, z: 4.75 }, { form: 'getraenkekiste', x: 8.05, z: 4.3, dreh: 0.3 },
      { form: 'fasstisch', x: -3.6, z: -8.5 }, { form: 'fasstisch', x: 2.2, z: -8.6 },
      { form: 'kundenstopper', x: 0.4, z: -8.7, b: 0.6, h: 1.0, zeilen: ['Heute:', 'Labskaus', 'Morgen:', 'auch'] },
      { form: 'anker', x: 6.6, z: -8.5, dreh: N },
    ],
    tueren: [
      { x: -1, z: -7.5, b: 1.6, farbe: '#3a2418' },
      { x: -5.5, z: 2.5, b: 1.5, farbe: DUNKEL }, { x: 2.6, z: 2.5, b: 1.5, farbe: '#c9ced2' },
      { x: 4.5, z: 5.2, b: 1.5, quer: true, farbe: '#8d97a1' },
    ],
    schilder: [{ x: -1, z: -3, text: 'Schankraum' }, { x: -5.5, z: 5.2, text: 'Hinterzimmer' }, { x: 1.2, z: 5, text: 'Küche' }, { x: 6.8, z: 5, text: 'Lager' }],
    dinge: [
      sieh('kn_tresen', 5.0, -2.2, 'Tresen', 'Ein langer Tresen aus dunklem Holz, blank poliert von hundert Jahren Ellenbogen. Am Zapfhahn hängt ein Schild: „Fassbrause, selbst gemacht“.'),
      sieh('kn_flaschen', 7.6, -2.4, 'Regal hinter dem Tresen', 'Flaschen in allen Farben vor einem alten Spiegel. Ganz oben liegt ein Buddelschiff. Niemand weiß mehr, wer es dort hingelegt hat.'),
      sieh('kn_stamm', -5.6, -4.4, 'Stammtisch', 'Der runde Tisch in der Ecke. Auf dem Messingschild steht: „Stammtisch. Nur für Hafenarbeiter und solche, die es waren“. Vier Stühle sind abgewetzt. Der fünfte sieht aus wie neu.'),
      sieh('kn_dart', 0.3, 1.5, 'Dartscheibe', 'Eine Dartscheibe. Das Brett drumherum hat mehr Löcher als die Scheibe.'),
      sieh('kn_musik', -2.4, 1.2, 'Musikbox', 'Eine alte Musikbox voller Seemannslieder. Die Taste B 7 ist ganz abgegriffen. Daneben klebt ein Zettel: „Bitte nicht schon wieder B 7!“'),
      sieh('kn_klavier', -6.6, 1.3, 'Klavier', 'Ein Klavier mit vergilbten Tasten. Auf dem Deckel liegt ein Schifferklavier. Freitags wird hier gesungen, und zwar laut.'),
      sieh('kn_fotos', -8.0, -0.2, 'Fotowand', 'Fotos von Schiffen und Mannschaften, manche hundert Jahre alt. Auf einem stehen sechs Männer vor Speicher vier. Darunter steht mit Bleistift: „Die Nachtschicht“. Das Foto ist dreißig Jahre alt.'),
      sieh('kn_ring', 2.5, -6.5, 'Rettungsring', 'Ein Rettungsring vom Kutter Seeschwalbe. Auf dem Zettel darunter steht: „Hat drei Fischer gerettet und einen Hund“.'),
      sieh('kn_brett', 0.9, -6.5, 'Schwarzes Brett', 'Ein schwarzes Brett voller Zettel. „Kutter zu verkaufen“. „Skatrunde sucht vierten Mann“. „Wer hat meinen linken Gummistiefel gesehen?“'),
      sieh('kn_zettel', 0.4, -6.5, 'Zettel ohne Namen', 'Ganz unten am schwarzen Brett hängt ein Zettel ohne Namen: „Suche Helfer für eine Nacht. Gute Bezahlung. Keine Fragen“. Die Telefonnummer ist abgerissen.', { wenn: 'k2' }),
      sieh('kn_karten', -5.5, 4.0, 'Kartentisch', 'Auf dem Tisch im Hinterzimmer liegt ein Kartenspiel, mitten im Spiel verlassen. Daneben ein Block mit Strichen. Wer „K“ ist, hat ziemlich oft verloren.'),
      sieh('kn_seekarte', -4.0, 6.5, 'Seekarte', 'Eine Seekarte der Bucht von Möwenbrück. Jemand hat mit Rotstift die Sandbänke nachgezogen. Am Rand steht: „Bei Ebbe nie ohne Lotsen!“'),
      sieh('kn_kueche', 1.9, 6.1, 'Küche', 'Eine kleine Küche. Auf dem Herd steht ein Topf, so groß wie ein Eimer. Es riecht nach Labskaus und Bratkartoffeln.'),
      sieh('kn_faesser', 6.75, 5.7, 'Fässer', 'Fässer und Getränkekisten bis unter die Decke. Auf einem Fass steht mit Kreide: „Für das Hafenfest. Finger weg!“'),
      sieh('kn_tafel', 0.4, -9.5, 'Tafel', 'Auf der Tafel steht mit Kreide: „Heute Labskaus. Morgen auch.“'),
    ],
  };
}

// ------------------------------------------------------------------------------------------------
// Das Pfandhaus Bruns: 15 × 11,6 m. Vorn der Laden mit dem Schalter hinter Gitter, dahinter Büro und Lager
// ------------------------------------------------------------------------------------------------
//   Norden
//   ┌──────────────────────────┬────────────────┐
//   │ Lager (Nummernfächer,    │ Büro (Pfand-   │
//   │ Koffer, Hecht)          ═╪═ buch, Tresor) │
//   ├──────────────────────────┴──────╪═════════┤
//   │ Uhrenwand   Instrumente    ┌─ Schalter ───┤
//   │ Vitrinen          Taschenuhr     Regal    │
//   └───────────╪═══════════════════════════════┘
//               Tür zum Rosmaringang (Süden)
function pfandhaus() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', 5.8, -7.6, 7.6, { aussen: 1, tuer: [[-2.5, 1.6]], glas: [[-5.6, 2.6], [0.6, 2.8], [5.2, 2.0]] });       // vorn zur Gasse
  ziehe('x', -5.8, -7.6, 7.6, { aussen: -1, glas: [[-4, 1.2], [4.6, 1.2]] });
  ziehe('z', -7.6, -5.8, 5.8, { aussen: -1 });
  ziehe('z', 7.6, -5.8, 5.8, { aussen: 1 });
  ziehe('x', -0.6, -7.6, 7.6, { tuer: [[4.0, 1.5]] });                // Laden | Lager und Büro (die Tür liegt hinter dem Schalter)
  ziehe('z', 1.5, -5.8, -0.6, { tuer: [[-3.2, 1.5]] });               // Lager | Büro
  const DUNKEL = '#4a3020', GRUEN = '#2e5a3a';
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-8, 5.8, 8, 6.6], farbe: '#a8a092', art: 'gehweg', ueber: 0 },                  // der schmale Gehweg an der Gasse
      { r: [-7.6, -0.6, 7.6, 5.8], farbe: '#7a5a3c', art: 'parkett', ueber: 1 },            // Laden
      { r: [-3.2, 4.9, -1.8, 5.6], farbe: '#3a2418', art: 'teppich', ueber: 2 },            // Fußmatte
      { r: [-6.4, 1.7, -2.6, 4.4], farbe: '#6a2a2a', art: 'teppich', ueber: 2 },            // alter Teppich unter der Vitrine
      { r: [1.5, -5.8, 7.6, -0.6], farbe: '#8a6a48', art: 'dielen', ueber: 1 },             // Büro
      { r: [3.2, -4.9, 6.2, -2.6], farbe: GRUEN, art: 'teppich', ueber: 2 },
      { r: [-7.6, -5.8, 1.5, -0.6], farbe: '#8d8a84', art: 'linoleum', ueber: 1 },          // Lager
    ],
    moebel: [
      // ---------------- Laden
      { form: 'pfandschalter', x: 4.55, z: 1.5, b: 5.9, t: 0.7, h: 1.05, durch: -0.8, farbe: DUNKEL },
      { form: 'pfandregal', x: 6.4, z: -0.3, b: 2.2, t: 0.42, h: 1.9, farbe: DUNKEL },
      { form: 'schmuckvitrine', x: -4.5, z: 3.0, b: 2.4, t: 0.7, h: 0.98, farbe: DUNKEL },
      { form: 'schmuckvitrine', inhalt: 'uhren', x: -7.2, z: 1.6, b: 0.6, t: 2.4, h: 0.98, dreh: V, farbe: DUNKEL },
      { form: 'pfandregal', x: 7.3, z: 4.0, b: 0.42, t: 2.8, h: 1.9, dreh: -V, farbe: DUNKEL },
      { form: 'uhrensockel', x: 0.4, z: 4.9, b: 0.42, t: 0.42, h: 0.95, farbe: DUNKEL },
      { form: 'standuhr', x: -7.25, z: 4.0, b: 0.32, t: 0.5, h: 2.1, dreh: V, farbe: HOLZ },
      // ---------------- Büro
      { form: 'schreibtisch_alt', x: 4.7, z: -3.6, b: 1.9, t: 0.9, h: 0.78, farbe: HOLZ_DUNKEL },
      { form: 'tresor', x: 7.1, z: -5.3, b: 0.7, t: 0.65, h: 1.0, dreh: -V },
      { form: 'karteischrank', x: 3.2, z: -5.5, b: 1.6, t: 0.42, h: 1.3, farbe: EICHE },
      { form: 'regal', x: 7.33, z: -2.5, b: 0.42, t: 2.2, h: 1.8, dreh: -V, farbe: DUNKEL },
      // ---------------- Lager
      { form: 'nummernfaecher', x: -3.4, z: -5.52, b: 6.0, t: 0.45, h: 1.9, farbe: '#8a7a62' },
      { form: 'pfandregal', x: -4.4, z: -0.92, b: 4.6, t: 0.45, h: 1.9, dreh: N, farbe: '#7d848b' },
      { form: 'kofferstapel', x: -6.9, z: -3.3, b: 0.9, t: 0.6, h: 0.85 },
    ],
    deko: [
      { form: 'uhrenwand', x: -4.9, z: -0.42, b: 3.4 },
      { form: 'instrumentenwand', x: -1.3, z: -0.42, b: 2.8 },
      { form: 'bild', bild: 'pinn', x: 0.85, z: -0.42, b: 0.8 },
      { form: 'stuhl', farbe: '#4a2f1c', x: 2.6, z: 5.3, dreh: N }, { form: 'stuhl', farbe: '#4a2f1c', x: 3.4, z: 5.3, dreh: N },
      { form: 'pflanze', x: 6.9, z: 5.3 },
      { form: 'pfandzeichen', x: 1.3, z: 5.95 },
      { form: 'drehstuhl', x: 4.7, z: -4.5 }, { form: 'stuhl', farbe: '#4a2f1c', x: 4.7, z: -2.7, dreh: N },
      { form: 'pfandbuch', x: 4.25, z: -3.6, y: 0.79, dreh: 0.1 }, { form: 'goldwaage', x: 5.4, z: -3.75, y: 0.79 },
      { form: 'hecht', x: -7.42, z: -1.9, dreh: V },
      { form: 'umzugskarton', x: 0.7, z: -5.2 }, { form: 'umzugskarton', x: 0.8, z: -4.5, dreh: 0.4 }, { form: 'kiste_holz', x: -7.0, z: -4.9 },
      { form: 'hocker', x: 5.6, z: 0.4, farbe: GRUEN },
    ],
    tueren: [
      { x: -2.5, z: 5.8, b: 1.6, farbe: '#2a2420' },
      { x: 4.0, z: -0.6, b: 1.5, farbe: DUNKEL },
      { x: 1.5, z: -3.2, b: 1.5, quer: true, farbe: '#8d97a1' },
    ],
    schilder: [{ x: -2, z: 3.2, text: 'Laden' }, { x: 4.6, z: -3.4, text: 'Büro' }, { x: -3.4, z: -3.2, text: 'Lager' }],
    dinge: [
      sieh('pf_zeichen', 1.3, 6.5, 'Drei goldene Kugeln', 'Neben dem Schild hängen drei goldene Kugeln. Das ist seit Hunderten von Jahren das Zeichen der Pfandleiher. Die unterste ist ein bisschen verbeult.'),
      sieh('pf_schalter', 3.75, 2.6, 'Schalter', 'Ein Schalter mit einem Gitter aus Messing. Auf dem Schild steht: „Pfand nur mit Ausweis. Vier Monate Zeit zum Auslösen. Feilschen zwecklos“. Darunter hat jemand geschrieben: „Stimmt nicht“.'),
      sieh('pf_schmuck', -4.5, 3.9, 'Schmuckvitrine', 'Ringe, Ketten und Broschen auf blauem Samt. An jedem Stück hängt ein winziger Zettel mit einer Nummer. Einen Namen sieht man nie.'),
      sieh('pf_armband', -6.3, 1.6, 'Uhren unter Glas', 'Armbanduhren in einer langen Reihe. Eine davon tickt so laut, dass man sie durch das Glas hört.'),
      sieh('pf_uhren', -4.9, 0.5, 'Uhrenwand', 'Eine Wand voller Uhren, und jede zeigt eine andere Zeit. Nur die Kuckucksuhr geht richtig. Dafür fehlt ihr der Kuckuck.'),
      sieh('pf_instr', -1.3, 0.6, 'Instrumente', 'Zwei Gitarren, eine Geige, ein Schifferklavier und eine Trompete mit einer Delle. An der roten Gitarre hängt ein Zettel: „Hole ich nach dem ersten Auftritt wieder ab!“'),
      sieh('pf_taschenuhr', 0.4, 4.0, 'Silberne Taschenuhr', 'Unter einer Glashaube liegt eine silberne Taschenuhr. Auf dem Deckel ist eingraviert: „Für treue Dienste. Hafenwacht“. Auf dem Zettel steht: „Nicht zu verkaufen. Abgegeben vor dreißig Jahren. Nie abgeholt“.'),
      sieh('pf_regal', 6.3, 4.0, 'Regal mit Pfändern', 'Ein Fernseher, ein Radio, ein Fotoapparat, ein Toaster. An allem hängt ein gelber Zettel mit einer Nummer und einem Datum.'),
      sieh('pf_liste', 0.85, 0.5, 'Rundschreiben der Polizei', 'Ein Rundschreiben der Polizei von heute früh: „An alle Händler. Bitte sofort melden, wenn jemand alte Bücher oder Handschriften anbietet“. Darunter steht mit Kugelschreiber: „Bei mir war keiner. Wer versetzt denn Bücher?“', { wenn: 'k2' }),
      sieh('pf_buch', 4.1, -2.6, 'Pfandbuch', 'Ein dickes Buch mit Spalten: Nummer, Datum, Gegenstand, Betrag. Hier steht alles, was je über den Schalter ging. Die ältesten Seiten sind ganz vergilbt.'),
      sieh('pf_waage', 5.5, -2.6, 'Goldwaage', 'Eine kleine Waage mit zwei Schalen, daneben eine Lupe und ein Prüfstein. Damit findet man heraus, ob Gold wirklich Gold ist.'),
      sieh('pf_tresor', 6.2, -5.0, 'Tresor', 'Ein schwerer Tresor mit Zahlenrad. Hier liegen die wertvollsten Pfänder. Auf der Tür klebt ein Zettel: „Nein, ich verrate die Zahl nicht“.'),
      sieh('pf_kartei', 3.2, -4.7, 'Karteischrank', 'Hunderte kleine Schubladen voller Pfandscheine, nach Nummern sortiert. Wer seinen Schein verliert, hat ein Problem.'),
      sieh('pf_faecher', -3.4, -4.7, 'Nummernfächer', 'Fächer bis unter die Decke, jedes mit einer Nummer. In den Umschlägen und Schachteln warten Pfänder darauf, wieder abgeholt zu werden.'),
      sieh('pf_lagerregal', -4.4, -1.8, 'Regal im Lager', 'Bohrmaschinen, Lampen, ein Fernglas, ein Helm. Im Lager liegt alles, was vorn im Laden keinen Platz mehr hat.'),
      sieh('pf_koffer', -6.0, -3.3, 'Koffer', 'Ein Stapel alter Koffer. Der oberste ist voller Aufkleber: Lissabon, Kapstadt, Singapur. Der ist weiter gereist als die meisten Leute in Möwenbrück.'),
      sieh('pf_hecht', -6.6, -1.9, 'Ausgestopfter Hecht', 'Ein ausgestopfter Hecht auf einem Brett. Auf dem Zettel steht: „Pfand Nummer 312. Wird garantiert nie abgeholt“.'),
    ],
  };
}

// ------------------------------------------------------------------------------------------------
// Das Stadtarchiv: 28 × 15 m. Vorn Lesesaal, Empfang und Werkstatt, hinten das Magazin und der Kartenraum
// ------------------------------------------------------------------------------------------------
//   Norden (Hof)
//   ┌─────╪═════════════════════════════┬──────────────────┐
//   │ Magazin (Regale bis zur Decke,    │ Kartenraum       │
//   │ Leiter zur Dachluke)             ═╪═ (Hafenkarte)    │
//   ├───────────────────────┬────╪══════┼──────────────────┤
//   │ Lesesaal              │ Empfang   │ Werkstatt        │
//   │ (Tische, Lampen)     ═╪═ (Theke) ═╪═ (Buchpresse)    │
//   └───────────────────────┴────╪══════┴──────────────────┘
//                            Haupttür (Süden, Vorplatz zum Rosmaringang)
function archiv() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', 7.5, -14, 14, { aussen: 1, tuer: [[1.5, 1.8]], glas: [[-10.5, 2.4], [-5.5, 2.4], [8, 2.2], [11.5, 2.2]] });       // vorn zum Vorplatz
  ziehe('x', -7.5, -14, 14, { aussen: -1, tuer: [[-10, 1.6]], glas: [[9, 1.6]] });                                           // hinten zum Hof, mit der Hintertür
  ziehe('z', -14, -7.5, 7.5, { aussen: -1, glas: [[4, 2.2]] });
  ziehe('z', 14, -7.5, 7.5, { aussen: 1, glas: [[3.5, 2.0]] });
  ziehe('x', -0.5, -14, 14, { tuer: [[1.5, 1.6]] });                 // vorn | hinten (Tür vom Empfang ins Magazin)
  ziehe('z', -2, -0.5, 7.5, { tuer: [[3.6, 1.6]] });                 // Lesesaal | Empfang
  ziehe('z', 5, -0.5, 7.5, { tuer: [[3.6, 1.5]] });                  // Empfang | Werkstatt
  ziehe('z', 4.5, -7.5, -0.5, { tuer: [[-4, 1.6]] });                // Magazin | Kartenraum
  const DUNKEL = '#3e2a1a', GRUEN = '#2e4a3a', STAHL = '#7d848b';
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-14.6, 7.5, 14.6, 12], farbe: '#b0a898', art: 'gehweg', ueber: 0 },             // Vorplatz
      { r: [-14.6, -9.2, 14.6, -7.5], farbe: '#8f8a80', art: 'gehweg', ueber: 0 },          // schmaler Weg im Hof
      { r: [-14, -0.5, -2, 7.5], farbe: '#7a5a3c', art: 'parkett', ueber: 1 },              // Lesesaal
      { r: [-12, 1.4, -4, 5.8], farbe: GRUEN, art: 'teppich', ueber: 2 },
      { r: [-2, -0.5, 5, 7.5], farbe: '#b8b0a0', art: 'fliesen', ueber: 1 },                // Empfang
      { r: [0.5, 6.3, 2.5, 7.2], farbe: '#3a2418', art: 'teppich', ueber: 2 },              // Fußmatte
      { r: [5, -0.5, 14, 7.5], farbe: '#8a6a48', art: 'dielen', ueber: 1 },                 // Werkstatt
      { r: [-14, -7.5, 4.5, -0.5], farbe: '#8d8a84', art: 'linoleum', ueber: 1 },           // Magazin
      { r: [4.5, -7.5, 14, -0.5], farbe: '#6f5238', art: 'parkett', ueber: 1 },             // Kartenraum
      { r: [7, -5.6, 11.6, -2.4], farbe: '#6a2a2a', art: 'teppich', ueber: 2 },
    ],
    moebel: [
      // ---------------- Lesesaal
      { form: 'gildetafel', x: -8, z: 2.6, b: 5.4, t: 1.1, h: 0.78, farbe: EICHE },
      { form: 'gildetafel', x: -8, z: 5.0, b: 5.4, t: 1.1, h: 0.78, farbe: EICHE },
      { form: 'buecherregal', x: -13.6, z: 0.9, b: 0.45, t: 2.2, h: 2.3, dreh: V, farbe: DUNKEL },
      { form: 'buecherregal', x: -9.5, z: -0.1, b: 3.6, t: 0.45, h: 2.3, farbe: DUNKEL },
      { form: 'buecherregal', x: -5.2, z: -0.1, b: 3.6, t: 0.45, h: 2.3, farbe: DUNKEL },
      { form: 'karteischrank', x: -13.5, z: 6.4, b: 0.5, t: 1.6, h: 1.3, dreh: V, farbe: EICHE },
      // ---------------- Empfang
      { form: 'empfangstheke', x: 3.6, z: 1.2, b: 2.4, t: 0.7, h: 1.05, farbe: DUNKEL },
      { form: 'standuhr', x: -1.6, z: 0.2, b: 0.5, t: 0.32, h: 2.1, farbe: HOLZ },
      // ---------------- Werkstatt
      { form: 'schreibtisch_alt', x: 11.4, z: 1.2, b: 1.9, t: 0.9, h: 0.78, farbe: HOLZ_DUNKEL },
      { form: 'buchpresse', x: 13.2, z: 5.6, b: 0.7, t: 0.6, h: 1.1, dreh: -V },
      { form: 'werkbank', x: 9.5, z: 6.8, b: 3.0, t: 0.75, h: 0.9, dreh: N },
      { form: 'karteischrank', x: 6.4, z: 0.0, b: 1.6, t: 0.42, h: 1.3, farbe: EICHE },
      { form: 'tresor', x: 13.3, z: 0.2, b: 0.7, t: 0.65, h: 1.0, dreh: -V },
      // ---------------- Magazin: vier lange Regalreihen mit Gängen dazwischen
      { form: 'archivschrank', x: -5.6, z: -7.0, b: 4.0, t: 0.5, h: 2.2, farbe: DUNKEL },
      { form: 'nummernfaecher', x: 0.5, z: -7.02, b: 6.0, t: 0.45, h: 2.0, farbe: '#8a7a62' },
      { form: 'pfandregal', x: -9.0, z: -3.9, b: 0.5, t: 2.6, h: 2.0, dreh: V, farbe: STAHL },
      { form: 'pfandregal', x: -6.0, z: -3.2, b: 0.5, t: 3.6, h: 2.0, dreh: V, farbe: STAHL },
      { form: 'pfandregal', x: -3.0, z: -3.2, b: 0.5, t: 3.6, h: 2.0, dreh: V, farbe: STAHL },
      { form: 'pfandregal', x: -13.55, z: -2.6, b: 0.5, t: 3.4, h: 2.0, dreh: V, farbe: STAHL },
      { form: 'leiter', x: 3.4, z: -5.4, b: 0.6, t: 1.0, h: 2.2 },
      // ---------------- Kartenraum
      { form: 'kartentisch', x: 9.3, z: -4.0, b: 2.6, t: 1.5, h: 0.85, farbe: EICHE },
      { form: 'vitrine', inhalt: 'karten', x: 9.3, z: -6.9, b: 2.4, t: 0.7, h: 0.98, farbe: DUNKEL },
      { form: 'archivschrank', x: 13.5, z: -4.0, b: 0.5, t: 4.6, h: 1.3, dreh: -V, farbe: EICHE },
      { form: 'globus', x: 5.4, z: -1.2, b: 0.6, t: 0.6, h: 1.1 },
    ],
    deko: [
      { form: 'stuhl', farbe: '#4a2f1c', x: -10, z: 1.8 }, { form: 'stuhl', farbe: '#4a2f1c', x: -8, z: 1.8 }, { form: 'stuhl', farbe: '#4a2f1c', x: -6, z: 1.8 },
      { form: 'stuhl', farbe: '#4a2f1c', x: -10, z: 5.9, dreh: N }, { form: 'stuhl', farbe: '#4a2f1c', x: -8, z: 5.9, dreh: N }, { form: 'stuhl', farbe: '#4a2f1c', x: -6, z: 5.9, dreh: N },
      { form: 'bild', bild: 'plan', x: -13.82, z: 3.6, b: 1.4, dreh: V },
      { form: 'pflanze', x: -2.6, z: 6.9 }, { form: 'pflanze', x: 4.5, z: 6.9 },
      { form: 'bild', bild: 'pinn', x: -0.4, z: -0.32, b: 1.0 },
      { form: 'stuhl', farbe: '#4a2f1c', x: -1.2, z: 5.2, dreh: V }, { form: 'stuhl', farbe: '#4a2f1c', x: -1.2, z: 6.0, dreh: V },
      { form: 'drehstuhl', x: 11.4, z: 0.3 },
      { form: 'buecherstapel', x: 9.0, z: 6.6, y: 0.9 }, { form: 'buecherstapel', x: 10.2, z: 6.7, y: 0.9, dreh: 0.5 },
      { form: 'umzugskarton', x: 6.0, z: 6.6 }, { form: 'kiste_holz', x: 6.9, z: 6.7 },
      { form: 'umzugskarton', x: -12.6, z: -6.6 }, { form: 'umzugskarton', x: -12.5, z: -5.8, dreh: 0.3 },
      { form: 'kiste_holz', x: -0.9, z: -1.2 }, { form: 'umzugskarton', x: 3.7, z: -1.3, dreh: 0.2 },
      { form: 'bild', bild: 'plan', x: 9.3, z: -0.68, b: 2.2, dreh: N },
      { form: 'fernrohr', x: 13.0, z: -6.8 },
      { form: 'lesesessel', x: 6.0, z: -6.3, dreh: 0.6 },
    ],
    tueren: [
      { x: 1.5, z: 7.5, b: 1.8, farbe: '#3a4a44' },
      { x: -10, z: -7.5, b: 1.6, farbe: '#5a6066' },
      { x: 1.5, z: -0.5, b: 1.6, farbe: DUNKEL },
      { x: -2, z: 3.6, b: 1.6, quer: true, farbe: DUNKEL },
      { x: 5, z: 3.6, b: 1.5, quer: true, farbe: DUNKEL },
      { x: 4.5, z: -4, b: 1.6, quer: true, farbe: DUNKEL },
    ],
    schilder: [{ x: -8, z: 3.8, text: 'Lesesaal' }, { x: 1.5, z: 3.6, text: 'Empfang' }, { x: 9.5, z: 3.6, text: 'Werkstatt' }, { x: -5, z: -4.2, text: 'Magazin' }, { x: 9.3, z: -2.2, text: 'Kartenraum' }],
    dinge: [
      sieh('ar_tafel', 3.4, 8.3, 'Messingtafel', 'Auf der Messingtafel steht: „Stadtarchiv Möwenbrück. Das Gedächtnis der Stadt. Geöffnet Montag bis Freitag“. Darunter klebt ein Zettel: „Bitte keine Fischbrötchen im Lesesaal“.'),
      sieh('ar_lesetisch', -8, 3.8, 'Lesetische', 'Lange Tische mit grünen Lampen. Hier darf man alte Papiere lesen, aber nur mit weißen Handschuhen und nur mit Bleistift.'),
      sieh('ar_regal', -7.3, 0.7, 'Nachschlagewerke', 'Adressbücher, Schiffsregister und Chroniken aus dreihundert Jahren. Im ältesten Adressbuch hat Möwenbrück genau vierzehn Straßen.'),
      sieh('ar_kartei', -12.6, 6.4, 'Zettelkatalog', 'Tausende kleine Karten, mit der Hand beschrieben. Jede Karte führt zu einer Akte im Magazin. Einen Computer braucht hier niemand.'),
      sieh('ar_plan', -12.9, 3.6, 'Alter Stadtplan', 'Ein Stadtplan von 1850. Der Wallring ist noch eine echte Mauer, und wo heute die Wache steht, ist ein Fischmarkt eingezeichnet.'),
      sieh('ar_uhr', -1.0, 1.0, 'Standuhr', 'Die Standuhr tickt so laut, dass man sie im ganzen Haus hört. In einem Archiv ist das wohl das lauteste Geräusch des Tages.'),
      sieh('ar_brett', -0.4, 0.5, 'Aushang', 'Am Brett hängt die Hausordnung. Punkt eins: „Leise sein“. Punkt zwei: „Nichts mitnehmen“. Punkt drei: „Wirklich nichts mitnehmen“.'),
      sieh('ar_presse', 12.3, 5.6, 'Buchpresse', 'In der Presse steckt ein altes Rechnungsbuch mit neuem Rücken. Hier werden kranke Bücher wieder gesund gemacht.'),
      sieh('ar_werkbank', 9.5, 5.8, 'Werkbank', 'Pinsel, Leim, hauchdünnes Papier und eine Lupe. Daneben liegt ein Brief, der in vierzig Stücke zerfallen war. Jetzt sind es nur noch drei.'),
      sieh('ar_tresor', 12.4, 0.6, 'Tresor', 'Ein grauer Tresor. Auf dem Schild steht: „Urkunden der Stadt. Nur mit zwei Schlüsseln“.'),
      sieh('ar_magazin', -4.5, -4.6, 'Regale im Magazin', 'Graue Kartons bis unter die Decke, Reihe um Reihe. Auf jedem steht eine Nummer und ein Jahr. Hier riecht es nach Staub und altem Papier.'),
      sieh('ar_faecher', 0.5, -6.1, 'Fächer mit Akten', 'Gerichtsakten, Bauakten, Hafenakten. Bei 1996 ist eine Lücke, so breit wie eine Hand. Ein Zettel steckt darin: „Entliehen an die Polizei. Seit dreißig Jahren“.'),
      sieh('ar_luke', 3.4, -4.4, 'Leiter zur Dachluke', 'Eine Leiter führt zu einer Luke in der Decke. Dahinter liegt der Dachboden, und von dort kommt man durch ein Fenster aufs Dach.'),
      sieh('ar_hintertuer', -10, -6.6, 'Hintertür', 'Eine graue Stahltür zum Hof. Das Schloss ist alt, der Riegel neu. Von außen sieht man die Tür von der Gasse aus nicht.'),
      sieh('ar_globus', 6.2, -1.6, 'Globus', 'Ein Globus aus der Zeit der Segelschiffe. Australien ist nur zur Hälfte drauf. Der Rest war noch nicht entdeckt.'),
      sieh('ar_kartenschrank', 12.6, -4.0, 'Kartenschrank', 'Flache Schubladen, so breit wie ein Bett. In jeder liegt eine Karte: Deiche, Fahrrinnen, Grundstücke. Die unterste klemmt.'),
    ],
  };
}

// ------------------------------------------------------------------------------------------------
// Der Supermarkt Deichkauf: 54 × 28 m. Vorn im Süden die Glasfront mit der Tür (ganz rechts), dahinter der große Verkaufsraum:
// links Obst und Gemüse, hinten an der Wand die Kühlwand, das Brot und die Getränke, in der Mitte die Regalgänge, vorn die
// Tiefkühltruhen und rechts die drei Kassen. Hinten liegen das Lager und das Büro des Marktleiters.
// Draußen: die Wagenbox, Blumen, der Werbemast und die Linien des Parkplatzes. Die Einfahrt kommt vom Stadtring (im Westen).
// ------------------------------------------------------------------------------------------------
function supermarkt() {
  const { ziehe, WAENDE, GLAS, HAUT } = maurer();
  ziehe('x', 14, -27, 27, { aussen: 1, tuer: [[18, 2.0]], glas: [[-21.5, 8], [-11.5, 8], [-1.5, 8], [8.5, 8], [23.5, 5]] });       // die Glasfront
  ziehe('x', -14, -27, 27, { aussen: -1 });
  ziehe('z', -27, -14, 14, { aussen: -1 });
  ziehe('z', 27, -14, 14, { aussen: 1, glas: [[9, 4]] });
  ziehe('x', -8.5, -27, 27, { tuer: [[-16, 1.6], [17, 1.5]] });       // Verkaufsraum | Lager und Büro
  ziehe('z', 8, -14, -8.5);                                            // Lager | Büro
  const gondel = (x, z, t, sorte) => ({ form: 'marktregal', doppelt: true, sorte, x, z, b: 1.0, t, h: 1.9, dreh: V });
  const linie = (x, z, b, t, farbe = '#eceff1') => ({ form: 'linie', x, z, b, t, farbe });
  // Die Linien der Parkplätze: zwei Reihen (bei z = 22 und z = 33), alle 2,9 m ein Strich
  const plaetze = []; for (const z of [22, 33]) for (let x = -25.45; x < 25.5; x += 2.9) plaetze.push(linie(x, z, 0.12, 5.0));
  return {
    waende: WAENDE, glaswaende: GLAS, klinker: HAUT,
    boden: [
      { r: [-28.5, 14, 28.5, 19.3], farbe: '#b9b4a8', art: 'gehweg', ueber: 1 },            // der Gehweg vor der Glasfront
      { r: [-27, -8.5, 27, 14], farbe: '#e4e2da', art: 'fliesen', ueber: 1 },                // Verkaufsraum: helle Fliesen
      { r: [16.9, 12.6, 19.1, 13.8], farbe: '#3a3f45', art: 'teppich', ueber: 2 },           // Fußmatte an der Tür
      { r: [-27, 4.5, -19, 5.5], farbe: '#5fae4a', art: 'teppich', ueber: 2 },
      { r: [-27, -14, 8, -8.5], farbe: '#8d9196', art: 'linoleum', ueber: 1 },               // Lager
      { r: [8, -14, 27, -8.5], farbe: '#7a8894', art: 'teppich', ueber: 1 },                 // Büro
    ],
    moebel: [
      // ---------------- hinten an der Wand: Kühlwand, Brot, Getränke
      { form: 'kuehlwand', x: -21.9, z: -7.95, b: 9.2, t: 0.8, h: 2.0 },
      { form: 'kuehlwand', x: -3.85, z: -7.95, b: 21.7, t: 0.8, h: 2.0 },
      { form: 'brotregal', x: 11.75, z: -8.1, b: 7.0, t: 0.5, h: 1.9, farbe: '#b98a55' },
      { form: 'marktregal', sorte: 'getraenke', x: 22.4, z: -8.1, b: 7.6, t: 0.5, h: 1.9 },
      // ---------------- links: Obst und Gemüse
      { form: 'obststand', x: -26.3, z: -1.5, b: 1.1, t: 9.6, h: 1.25, dreh: V },
      { form: 'obststand', insel: true, x: -21, z: -3.6, b: 1.7, t: 3.2, h: 1.0, dreh: V },
      { form: 'obststand', insel: true, x: -21, z: 1.2, b: 1.7, t: 3.2, h: 1.0, dreh: V },
      // ---------------- die Regalgänge
      gondel(-15, -1, 9, 'muesli'), gondel(-10, -1, 9, 'nudeln'), gondel(-5, -1, 9, 'dosen'), gondel(0, -1, 9, 'suess'), gondel(5, -1, 9, 'drogerie'),
      gondel(12, -2.4, 6.2, 'getraenke'), gondel(20, -1.6, 6.2, 'dosen'),
      // ---------------- vorn: Tiefkühltruhen
      { form: 'tiefkuehltruhe', x: -19, z: 8.6, b: 5.0, t: 1.4, h: 0.92 }, { form: 'tiefkuehltruhe', x: -10, z: 8.6, b: 5.0, t: 1.4, h: 0.92 }, { form: 'tiefkuehltruhe', x: -1, z: 8.6, b: 5.0, t: 1.4, h: 0.92 },
      // ---------------- die Kassen (Kasse 2 ist offen)
      { form: 'kassenband', x: 7.5, z: 9, b: 1.0, t: 3.4, h: 0.9, dreh: V }, { form: 'kassenband', offen: true, x: 11, z: 9, b: 1.0, t: 3.4, h: 0.9, dreh: V }, { form: 'kassenband', x: 14.5, z: 9, b: 1.0, t: 3.4, h: 0.9, dreh: V },
      // ---------------- am Eingang
      { form: 'einkaufskoerbe', x: 20.6, z: 12.3, b: 0.5, t: 0.4, h: 0.9 },
      { form: 'wagenreihe', n: 6, x: 24.6, z: 11.6, b: 0.6, t: 2.4, h: 1.0 },
      { form: 'leergutautomat', x: 26.45, z: 3.4, b: 0.8, t: 2.2, h: 1.9, dreh: -V },
      { form: 'blumenstand', x: 26.0, z: -3.4, b: 1.4, t: 3.0, h: 1.2, dreh: -V },
      // ---------------- Lager
      { form: 'regal', inhalt: 'kisten', x: -20, z: -13.6, b: 12, t: 0.45, h: 1.9, farbe: '#7d848b' },
      { form: 'regal', inhalt: 'kisten', x: -1, z: -13.6, b: 12, t: 0.45, h: 1.9, farbe: '#7d848b' },
      { form: 'regal', inhalt: 'kisten', x: -26.6, z: -11.2, b: 0.45, t: 4.0, h: 1.9, dreh: V, farbe: '#7d848b' },
      // ---------------- Büro
      { form: 'arbeitsplatz', x: 21.5, z: -12.6, b: 1.6, t: 0.8, h: 0.74 },
      { form: 'tresor', x: 26.3, z: -12.8, b: 0.7, t: 0.65, h: 1.0, dreh: -V },
      { form: 'akten', x: 11.5, z: -13.6, b: 2.6, t: 0.45, h: 1.3, farbe: '#d8cfbd' },
      // ---------------- draußen
      { form: 'wagenbox', n: 7, x: 9, z: 17.3, b: 2.6, t: 3.2, h: 2.3 },
      { form: 'blumenstand', x: 23.5, z: 15.0, b: 3.0, t: 1.3, h: 1.2 },
      { form: 'kundenstopper', x: 14.6, z: 16.2, b: 0.6, t: 0.5, h: 1.0, zeilen: ['Heute:', 'Äpfel', 'vom Deich', '1,99 €'] },
      { form: 'werbepylon', text: 'DEICHKAUF', zeile: '7 bis 24 Uhr', unten: 'Einfahrt  ➜', x: -32.5, z: 21.7, b: 0.4, t: 2.6, h: 8.5, dreh: V },
      { form: 'eistruhe', x: -3, z: 14.9, b: 1.4, t: 0.7, h: 0.9 },
    ],
    deko: [
      ...plaetze,
      { form: 'schrift', text: 'EINFAHRT', x: -48, z: 27.5, b: 7, farbe: '#e8eaec', dreh: -V },
      linie(-48.5, 23.9, 37, 0.14), linie(-48.5, 31.1, 37, 0.14),
      { form: 'getraenkekiste', x: 16.6, z: -6.6 }, { form: 'getraenkekiste', x: 17.0, z: -6.6 }, { form: 'getraenkekiste', x: 16.8, z: -6.2, dreh: 0.3 }, { form: 'getraenkekiste', x: 24, z: -6.4 }, { form: 'getraenkekiste', x: 24.4, z: -6.4 },
      { form: 'getraenkekiste', x: -8, z: -10.4 }, { form: 'getraenkekiste', x: -7.6, z: -10.4 }, { form: 'getraenkekiste', x: -7.8, z: -10 }, { form: 'getraenkekiste', x: 4, z: -9.6 }, { form: 'getraenkekiste', x: 4.4, z: -9.6 },
      { form: 'drehstuhl', x: 21.5, z: -11.7, dreh: N },
      { form: 'pinn', x: 26.85, z: 12.2, b: 1.6, dreh: -V },
      { form: 'bild', bild: 'dienstplan', x: 8.2, z: -11.2, b: 1.6, h: 0.8, dreh: V },
      { form: 'papierkorb', x: 20.2, z: 14.6 }, { form: 'pflanzkuebel', x: 16.0, z: 14.7 }, { form: 'pflanzkuebel', x: 20.2, z: 15.6 },
      { form: 'einkaufswagen', x: -6.5, z: 3.2, dreh: 0.3 }, { form: 'einkaufswagen', x: 17.2, z: 26.8, dreh: 1.2 },
    ],
    tueren: [
      { x: 18, z: 14, b: 2.0, art: 'glas', farbe: '#c0392b' },
      { x: -16, z: -8.5, b: 1.6, farbe: '#c9ced2' }, { x: 17, z: -8.5, b: 1.5, farbe: '#c9ced2' },
    ],
    schilder: [{ x: -4, z: 4.5, text: 'Deichkauf' }, { x: -10, z: -11.2, text: 'Lager' }, { x: 18, z: -11.2, text: 'Büro' }],
    dinge: [
      // ---- Das kann man einkaufen (nach Feierabend, js/einkauf.js). Wie in der Wohnung ohne gelben Ring: Das Regal selbst ist das Ding.
      sieh('sm_korb', 20.6, 11.6, 'Einkaufskörbe', 'Ein Stapel roter Einkaufskörbe. Für den kleinen Einkauf nach Feierabend reicht einer davon.', { akt: 'sm_korb', verb: 'nimm' }),
      sieh('sm_milch', -8, -6.9, 'Milch', 'Milch, Joghurt, Quark und Butter. Es zieht kalt aus dem Regal. Die Milch kommt vom Hof Petersen hinter dem Deich.', { akt: 'sm_ware', ware: 'milch', verb: 'nimm' }),
      sieh('sm_brot', 11.75, -7.2, 'Brot', 'Brot und Brötchen, heute Morgen gebacken. Auf den Tüten steht „Bäckerei Kruse“.', { akt: 'sm_ware', ware: 'brot', verb: 'nimm' }),
      sieh('sm_aepfel', -25.2, -1.5, 'Äpfel', 'Äpfel, Birnen, Möhren und Salat in Holzkisten. Die Äpfel sind von den Deichwiesen, steht auf dem Schild.', { akt: 'sm_ware', ware: 'aepfel', verb: 'nimm' }),
      sieh('sm_nudeln', -8.7, -1, 'Nudeln', 'Spaghetti, Spirelli, Muscheln, Buchstaben. Daneben Tomatensoße im Glas. Mehr braucht ein Abendessen nicht.', { akt: 'sm_ware', ware: 'nudeln', verb: 'nimm' }),
      sieh('sm_schoko', 1.3, 0.5, 'Süßes', 'Schokolade, Gummibärchen, Lakritz. Ein ganzer Gang voller Dinge, die der Zahnarzt nicht mag.', { akt: 'sm_ware', ware: 'schoko', verb: 'nimm' }),
      // ---- nur zum Ansehen
      sieh('sm_truhe', -10, 10.0, 'Tiefkühltruhen', 'Pizza, Fischstäbchen, Erbsen und Eis. Über den Truhen liegt ein feiner, kalter Nebel.'),
      sieh('sm_gemuese', -21, -1.2, 'Gemüse', 'Tomaten, Paprika, Gurken und ein Berg Kartoffeln. An der Waage klebt ein Zettel: „Bitte selbst wiegen“.'),
      sieh('sm_dosen', -3.7, -1, 'Konserven', 'Dosen mit Suppe, Mais und Fisch. Ganz unten stehen die großen Gläser mit Gewürzgurken.'),
      sieh('sm_drogerie', 6.3, -1, 'Drogerie', 'Zahnpasta, Seife, Pflaster und Shampoo. Auf einer Flasche steht: „Für Haare wie nach dem Sturm – nur besser“.'),
      sieh('sm_getraenke', 22.4, -7.2, 'Getränke', 'Wasser, Apfelschorle und Saft in Kisten. Die Kisten mit Leergut stapeln sich daneben bis unter die Decke.'),
      sieh('sm_leergut', 25.4, 3.4, 'Pfandautomat', 'Der Pfandautomat schluckt leere Flaschen und spuckt einen Zettel aus. Auf dem Bildschirm steht: „Bitte Flasche mit dem Boden zuerst“.'),
      sieh('sm_blumen', 24.9, -3.4, 'Blumen', 'Tulpen, Rosen und Sonnenblumen in schwarzen Eimern. Ein Strauß kostet so viel wie drei Fischbrötchen.'),
      sieh('sm_brett', 26.0, 12.2, 'Schwarzes Brett', 'Am Brett hängen Zettel: „Katze entlaufen“, „Verkaufe Kinderfahrrad“, „Suche Mitspieler für Skat“. Ganz unten: „Aushilfe für das Lager gesucht“.'),
      sieh('sm_kasse1', 7.5, 11.3, 'Kasse 1', 'Kasse 1 ist geschlossen. Auf dem Band steht ein Schild: „Bitte nebenan anstellen“.'),
      sieh('sm_lager', -20, -12.6, 'Lager', 'Kartons bis unter die Decke: Nudeln, Mehl, Klopapier. An jedem Regal hängt eine Liste, was nachgefüllt werden muss.'),
      sieh('sm_buero', 21.5, -11.2, 'Schreibtisch des Marktleiters', 'Bestellzettel, ein Taschenrechner und ein Becher mit der Aufschrift „Chef“. Auf dem Bildschirm läuft das Bild der Kamera über dem Eingang.'),
      sieh('sm_tresor', 25.4, -12.8, 'Tresor', 'Ein grauer Tresor. Hier kommt abends das Geld aus den Kassen hinein.'),
      sieh('sm_wagen', 11.2, 17.3, 'Einkaufswagen', 'Einkaufswagen, ineinander geschoben. Einer hat ein Rad, das immer nach links will. Den erwischt man jedes Mal.'),
      sieh('sm_pylon', -31, 22.5, 'Werbeschild', 'Auf dem hohen Schild steht: „Deichkauf. Geöffnet von 7 bis 24 Uhr“. Ein Pfeil zeigt zur Einfahrt.'),
    ],
  };
}

// Alle Häuser zusammen, an ihren Platz in der Stadt geschoben. Dinge und Schilder bekommen den Merker laden: '…'.
export function laedenDaten() {
  const teile = [inDieStadt(antiquariat(), ANTIQUARIAT), inDieStadt(gildehaus(), GILDEHAUS), inDieStadt(baeckerei(), BAECKEREI), inDieStadt(kita(), KITA), inDieStadt(kiosk(), KIOSK), inDieStadt(kurier(), KURIER), inDieStadt(kneipe(), KNEIPE), inDieStadt(pfandhaus(), PFANDHAUS), inDieStadt(archiv(), ARCHIV), inDieStadt(supermarkt(), SUPERMARKT)];
  const alle = k => teile.flatMap(t => t[k] || []);
  return { waende: alle('waende'), glaswaende: alle('glaswaende'), klinker: alle('klinker'), boden: alle('boden'), moebel: alle('moebel'),
    deko: alle('deko'), tueren: alle('tueren'), schilder: alle('schilder'), dinge: alle('dinge') };
}

function inDieStadt(d, L) {
  const X = L.X, Z = L.Z;
  const eck = r => Object.assign([r[0] + X, r[1] + Z, r[2] + X, r[3] + Z], r.h ? { h: r.h } : {});
  const haut = r => Object.assign(eck(r), L.haut || {});
  const ort = q => ({ ...q, x: q.x + X, z: q.z + Z });
  return { ...d,
    waende: d.waende.map(eck), glaswaende: d.glaswaende.map(eck), klinker: d.klinker.map(haut),
    boden: d.boden.map(b => ({ ...b, r: eck(b.r) })),
    moebel: d.moebel.map(ort), deko: d.deko.map(ort), tueren: d.tueren.map(ort),
    schilder: d.schilder.map(q => ({ ...ort(q), laden: L.name })), dinge: d.dinge.map(q => ({ ...ort(q), laden: L.name })),
  };
}
