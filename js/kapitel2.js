// Blaulicht über Möwenbrück – Kapitel 2 „Die Spur der Feder“ (Dienstag, der Tag nach dem Einbruch im Museum).
//
// Das erste Kapitel, in dem man richtig ermittelt – wie in einem klassischen Abenteuer zum Zeigen und Klicken:
//   • Es gibt keine feste Reihenfolge. Antiquariat und Gildehaus kann man in beliebiger Folge besuchen.
//   • Gefundenes landet als Hinweis-Karte in der Fallakte (📓). Zwei Karten kann man KOMBINIEREN: Passen sie zusammen,
//     entsteht eine neue Erkenntnis (Tabelle KOMBI).
//   • Sachen aus der Tasche kann man an etwas BENUTZEN (🎒 → „Benutzen mit …“ → dann antippen): Gips auf einen Abdruck,
//     die Spurentüte an einen Faden, den Faden an Lottes Nase, den Dienstausweis an der Kioskfrau.
//   • Otto hilft in zwei Stufen: Erst gibt er einen Wink, fragt man noch einmal, sagt er genau, was zu tun ist (TIPPS).
//
// Wie story.js kennt diese Datei keine Grafik, sie spricht nur über das Werkzeug "S" mit dem Spiel.
// Hinweis-Karten sind Merker mit "h_" vorn: S.hat('h_gips') = die Karte „Gipsabdruck“ liegt in der Fallakte.
// Alle Aktionen hier gelten nur, wenn der Merker 'k2' gesetzt ist (story.js hängt sie davor).
//
// Der Weg durch das Kapitel (eine von vielen Reihenfolgen):
//   Wache: Kommissar Wendt erklärt die zwei neuen Einbrüche → Spurenkoffer (Gips, Spurentüten)
//   Antiquariat Petri: Familienregister gestohlen, Feder auf dem Ladentisch. Petri hat Angst – nur wer ihm Schutz anbietet, sieht den Drohzettel.
//   Gildehaus der Fischer: Mitgliederverzeichnis gestohlen. Fenster aufgehebelt, Abdruck im Beet (Gips), roter Wollfaden am Zaun (Spurentüte).
//     Reporterin Fenja Rohde will etwas wissen.
//   Wache: Lotte holen. Am Zaun riecht sie am Faden. An drei Stellen liest man selbst an ihr ab, wohin die Spur geht (FAEHRTE), bis zum Fahrschein: Linie 3 zum Busbahnhof.
//   Busbahnhof: An Schließfach 12 steht ein Junge mit roter Mütze (Rico von Tag 3) und rennt zum Bus (BUS_HATZ). Er entkommt immer.
//     Wer ihn erwischt, hat den Schlüssel. Sonst öffnet die Kioskfrau das Fach, aber nur gegen den Dienstausweis.
//     Drin: eine Geldbanderole der Sparkasse und ein Stadtplan mit vier Kreuzen.
//   Fallakte: Hinweise kombinieren. Dann Bericht an Wendt (vier Fragen – jede Antwort braucht ihre Erkenntnis).
//   Am Ende: zwei Wendungen.

import { WACHE_X, WACHE_Z } from './wache.js';

export const OTTO = 'Otto Brandl', KIM = 'Kim', WENDT = 'Kommissar Wendt', FUNK = 'Leitstelle (Frau Petersen)', PETRI = 'Herr Petri', TAMM = 'Kapitän Tamm',
  FENJA = 'Fenja Rohde', KIOSK = 'Frau Albers (Kiosk)', HANNE = 'Hanne', SELIN = 'Selin Aydin', HARMS = 'Harms', NEWS = 'Nachrichten';

// Die Sorgfalts-Punkte, die man in diesem Kapitel höchstens bekommen kann (tools/story.mjs rechnet nach).
export const MAX_PUNKTE2 = 43;

// Wichtige Stellen in der Stadt (Meter, wie in stadtplan.js)
const GILDE_ZAUN = [96, -32.3];             // hier hing der Wollfaden
const GILDE_ECKE = [68.5, -67.8];           // Ecke Museumsstraße / Speicherstraße, schräg gegenüber vom Gildehaus: Hier liegt der Fahrschein
const FACH = [-391.4, 151];                 // Schließfach 12 am Busbahnhof
// Lottes Fährte: An drei Stellen (da) schnuppert sie in jede Richtung (ziele). Bei der richtigen bleibt sie am längsten stehen,
// und man geht selbst dorthin. Alle Stellen liegen auf Gehwegen, über die Straße geht es nur auf Zebrastreifen. such = in dieser Reihenfolge probiert sie es aus. Merker: k2f1, k2f2, k2f3, am Ende k2ecke.
const FAEHRTE = [
  { merker: 'k2f1', da: [87, -34], richtig: 0, such: [1, 0, 2], ziele: [[86.7, -49.8], [86.7, -24], [94, -34]] },
  { merker: 'k2f2', da: [86.7, -49.8], richtig: 0, such: [2, 1, 0], ziele: [[71.5, -50.5], [89.5, -67.8], [98, -53.8]] },
  { merker: 'k2f3', da: [71.5, -50.5], richtig: 0, such: [0, 2, 1], ziele: [GILDE_ECKE, [60, -53.8], [71.5, -40]] },
];
// So rennt der Junge mit der roten Mütze vom Schließfach einmal um die Bussteige bis zum Bus (tools/hatz.mjs prüft den Weg).
export const BUS_HATZ = {
  weg: [[-389.4, 150], [-388.5, 143.6], [-357.2, 143.6], [-357, 182], [-378, 184], [-378, 157.5]],
  tempo: 5.3, tempoMin: 4.2, muede: 0.05, griff: 'los', ende: true, spurt: false, vorlauf: 9, otto: [-386.5, 144],
};
// So sieht er aus (es ist Rico von Tag 3, siehe kapitel3.js)
export const ROT_LOOK = { hemd: '#3a4a5a', hose: '#2a2a2a', haut: '#f0c8a0', haar: '#3a2a1a', rucksack: '#3a3f47', wollmuetze: '#c0262b', modell: 'unfallfahrer', art: 'mann' };
const BUS2 = [-380, 160, Math.PI], BUS2_WEG = [[-380, 160], [-380, 151], [-374, 143], [-359, 142.8], [-347, 146.3], [-338, 155], [-330, 168], [-316, 190]];
const W = (x, z) => ['wache', x, z];        // eine Stelle in der Wache (Wache-Maße, wie in wache.js)
// Feierabend: dieselben Stellen wie in story.js (von dort holen geht nicht, die Dateien würden sich im Kreis laden)
const VOR_HAUSTUER = ['stadt', 315.2, 88.8], DEIN_PLATZ = ['stadt', 310.8, 81.3], BETT = ['wohnung', -3.1, -2.1];
// Diese Merker gehören zum Abend. Vom Abend davor stehen sie noch im Spielstand – am Dienstende werden sie vergessen,
// damit der Feierabend von vorn beginnen kann (Waffe abgeben, umziehen, heimfahren, Fernseher, Bett).
const ABEND_MERKER = ['waffeAb', 'umgezogen', 'daheim', 'tagEnde', 'tv', 'handy', 'gitarre', 'schluesselAb', 'abendDusche', 'zone_zz', 'zone_zw'];
const abend2 = S => S.hat('k2schicht') && S.hat('daheim');       // der Abend von Tag 2, zu Hause

// Was neu in die Tasche kommt.
export const SACHEN2 = {
  gips: { name: 'Gips und Wasser', text: 'Aus dem Spurenkoffer. Damit gießt man Abdrücke aus, zum Beispiel von Schuhen.', mit: true },
  tuete: { name: 'Spurentüten', text: 'Kleine Tüten aus Papier. Spuren fasst man nie mit bloßen Fingern an – sonst klebt die eigene Spur daran.', mit: true },
  faden: { name: 'Roter Wollfaden', text: 'In einer Spurentüte, vom Zaun am Gildehaus. Er riecht nach Mensch – für eine Hundenase ist das eine Spur.', mit: true },
  fahrschein: { name: 'Fahrschein', text: 'Linie 3, Hafen → Busbahnhof. Entwertet gestern um 23:52 Uhr, zwölf Minuten nach dem Alarm im Museum.', mit: true },
};

// Was passiert, wenn man jemandem etwas aus dem Rucksack gibt (🤝), das er nicht braucht.
export const AUSRUESTUNG = ['pistole', 'handschellen', 'spray', 'weste', 'funk', 'lampe', 'schluessel', 'privatschluessel', 'notizbuch'];
export const GEBEN = {
  ausruestung: 'Deine Ausrüstung gibst du nicht aus der Hand. Die bleibt bei dir.',
  hund: 'Lotte schnuppert kurz daran und schaut dich an. Das ist nichts für eine Hundenase.',
  sonst: '„Danke, aber was soll ich denn damit?“ Das hilft hier nicht weiter.',
};
// Für den Rucksack: Aus welchen zwei Karten ist eine Erkenntnis entstanden? (Dann zeigt sie deren Bilder.)
export const QUELLEN = {};

// Die Hinweis-Karten der Fallakte. Die ersten fünf stammen vom Einbruch im Museum (Kapitel 1).
export const HINWEISE = {
  feder: { titel: 'Feder im Museum', text: 'Eine schwarz-weiße Feder lag in der Vitrine. Sie gehörte nicht zur Ausstellung.' },
  fuss: { titel: 'Fußabdruck im Museum', text: 'Unter dem Westfenster: großer Schuh, grobes Profil, feuchte Erde.' },
  gildenbuch: { titel: 'Gildenbuch gestohlen', text: 'Aus dem Museum fehlt nur das Gildenbuch der Fischer von 1702. Die Goldmünzen sind noch da.' },
  hinkt: { titel: 'Der Mann, der hinkt', text: 'Groß, dunkle Lederjacke, zieht das rechte Bein nach. Hat dich im Museum umgestoßen.' },
  riegel: { titel: 'Offener Riegel', text: 'Das Westfenster war nicht aufgebrochen. Wärter Brinkmann hat es „vergessen“ zu verriegeln.' },
  register: { titel: 'Familienregister gestohlen', text: 'Aus dem Antiquariat Petri fehlt nur ein Buch: das Familienregister der Hafenfamilien, 1880.' },
  feder2: { titel: 'Feder im Antiquariat', text: 'Auf Petris Ladentisch lag eine schwarz-weiße Feder.' },
  zettel: { titel: 'Drohzettel', text: 'Petri bekam einen Zettel: „Kein Wort zur Polizi.“ – mit Schreibfehler. Er hat Angst.' },
  verzeichnis: { titel: 'Mitgliederverzeichnis gestohlen', text: 'Aus dem Gildehaus fehlt nur das Mitgliederverzeichnis der Fischergilde – alle Namen seit 1702.' },
  fenster2: { titel: 'Fenster aufgehebelt', text: 'Am Gildehaus wurde ein Fenster mit einem breiten Werkzeug aufgehebelt – anders als im Museum.' },
  gips: { titel: 'Gipsabdruck', text: 'Aus dem Beet am Gildehaus: Schuhgröße 44, grobes Profil, rechts stärker abgelaufen.' },
  faden: { titel: 'Roter Wollfaden', text: 'Hing am Zaun hinter dem Gildehaus. Grobe Wolle, wie von einem Fischerpullover.' },
  austernfischer: { titel: 'Austernfischer', text: 'Kapitän Tamm: Schwarz-weiße Federn sind vom Austernfischer. Das war vor dreißig Jahren das Zeichen einer Bande am Hafen.' },
  transporter: { titel: 'Dunkler Transporter', text: 'Fenja Rohde: Gestern Nacht stand ein dunkler Transporter ohne Licht vor dem Gildehaus.' },
  junge2: { titel: 'Junge mit roter Mütze', text: 'Stand am Schließfach 12 und rannte vor uns weg. Schmal, schnell, höchstens zwanzig, rote Wollmütze.' },
  fahrschein: { titel: 'Fahrschein Linie 3', text: 'Lotte fand ihn im Rinnstein: Hafen → Busbahnhof, entwertet um 23:52 Uhr.' },
  geldband: { titel: 'Geldbanderole', text: 'Im Schließfach 12: eine leere Banderole der Sparkasse Möwenbrück. Darauf steht „5.000 €“.' },
  karte4: { titel: 'Stadtplan mit vier Kreuzen', text: 'Im Schließfach 12: ein Stadtplan. Kreuze am Museum, am Antiquariat, am Gildehaus – und ein viertes am Stadtarchiv.' },
  // Erkenntnisse: Sie entstehen nur durch Kombinieren.
  derselbe: { titel: '★ Derselbe Täter', text: 'Im Museum und am Gildehaus derselbe Schuh: Größe 44, grobes Profil. Es war derselbe Mann.', schluss: true },
  zeichen: { titel: '★ Die Feder ist ein Zeichen', text: 'An zwei Tatorten dieselbe Feder. Der Täter legt sie mit Absicht hin – wie eine Unterschrift.', schluss: true },
  listen: { titel: '★ Zwei Namenslisten', text: 'Familienregister und Mitgliederverzeichnis: Beides sind Listen mit den Namen der alten Fischerfamilien.', schluss: true },
  namen: { titel: '★ Sie suchen einen Namen', text: 'Auch das Gildenbuch ist eine Namensliste. Die Diebe wollen keine Wertsachen – sie suchen eine bestimmte Fischerfamilie.', schluss: true },
  auftrag: { titel: '★ Es gibt einen Auftraggeber', text: 'Geld im Schließfach, ein Drohzettel für Petri: Jemand bezahlt die Einbrecher und schüchtert Zeugen ein.', schluss: true },
  archiv: { titel: '★ Das nächste Ziel: das Stadtarchiv', text: 'Im Stadtarchiv liegen die Kirchenbücher – die vollständigste Namensliste der Stadt. Dort schlagen sie als Nächstes zu.', schluss: true },
};

// Diese drei Karten vom Museum braucht man zum Kombinieren – ohne sie kommt man in Kapitel 2 nicht weiter.
// Deshalb liegen sie immer in der Fallakte, auch wenn man an Tag 1 nicht mit Dr. Thomsen gesprochen oder eine Spur nicht angesehen hat.
// (Bis zum 06.12.2026 fehlte dann die Karte „Gildenbuch gestohlen“, und das Kapitel ließ sich nicht beenden.)
export const GRUND_KARTEN = ['feder', 'fuss', 'gildenbuch'];

// Was passt zusammen? Schlüssel = die beiden Karten, alphabetisch und mit "+" verbunden.
export const KOMBI = {
  'fuss+gips': { neu: 'derselbe', punkte: 2, sag: [OTTO, 'Leg den Gips neben das Foto vom Museum, Kim … Dasselbe Profil. Dieselbe Größe. Das war derselbe Kerl.'] },
  'feder+feder2': { neu: 'zeichen', punkte: 1, sag: [OTTO, 'Zwei Tatorte, zweimal dieselbe Feder. Die verliert man nicht. Die legt man hin.'] },
  'register+verzeichnis': { neu: 'listen', punkte: 1, sag: [KIM, 'Das Register und das Verzeichnis … in beiden stehen die Namen der alten Fischerfamilien!'] },
  'gildenbuch+listen': { neu: 'namen', punkte: 2, sag: [KIM, 'Und das Gildenbuch auch! Drei Bücher, dreimal Namen. Die suchen jemanden, Otto. Eine Familie.'] },
  'geldband+zettel': { neu: 'auftrag', punkte: 2, sag: [OTTO, 'Fünftausend Euro in einem Schließfach und ein Drohbrief mit Schreibfehler. Da bezahlt einer – und der Dieb macht nur die Arbeit.'] },
  'karte4+namen': { neu: 'archiv', punkte: 2, sag: [KIM, 'Das vierte Kreuz ist das Stadtarchiv. Dort liegen die alten Kirchenbücher – mit jedem Namen der Stadt!'] },
};
// Paare, die nahe dran sind: Otto gibt einen Wink, statt nur „passt nicht“ zu sagen.
export const FAST = {
  'gildenbuch+register': 'Das Gildenbuch und das Register haben etwas gemeinsam … Aber da fehlt noch die Liste aus dem Gildehaus.',
  'gildenbuch+verzeichnis': 'Das Gildenbuch und das Verzeichnis haben etwas gemeinsam … Aber da fehlt noch das Buch aus dem Antiquariat.',
  'fuss+hinkt': 'Der Abdruck im Museum allein sagt noch nichts. Haben wir einen zweiten Abdruck, den wir daneben legen können?',
  'geldband+karte4': 'Beides lag im selben Schließfach, ja. Aber was sagt das Geld? Denk an Petri.',
  'faden+junge2': 'Rote Wolle am Zaun, rote Mütze am Schließfach. Das könnte passen. Aber war der Junge wirklich am Gildehaus? Dafür brauchen wir einen Beweis.',
  'junge2+video': 'Ja, das ist er. Und was hing am Zaun vom Gildehaus? Leg den Faden neben das Video.',
  'archiv+karte4': 'Das haben wir schon herausgefunden.',
  'karte4+listen': 'Fast, Kim. Was die Diebe wollen, wissen wir erst ganz, wenn auch das Gildenbuch dazugehört.',
};
export const schluessel = (a, b) => [a, b].sort().join('+');
for (const [k, v] of Object.entries(KOMBI)) QUELLEN[v.neu] = k.split('+');

// Hinweis-Karte in die Fallakte legen (nur einmal)
export function karte(S, id) {
  if (S.hat('h_' + id)) return;
  S.flag('h_' + id);
  S.hinweis('🗂 Neu in der Fallakte: ' + HINWEISE[id].titel);
}
export const hatKarte = (S, id) => S.hat('h_' + id);

// An welcher Stelle der Fährte sind wir gerade?
const faehrteStelle = S => S.hat('k2f3') ? 2 : S.hat('k2f2') ? 1 : 0;
// Lotte schnuppert ein Stück in jede Richtung. Nur bei der richtigen bleibt sie lange stehen.
async function faehrteZeigen(S) {
  const F = FAEHRTE[faehrteStelle(S)];
  await S.fuehre('lotte', [F.da], { tempo: 3.4 });
  S.schau(...F.da);
  for (const k of F.such) {
    const [x, z] = F.ziele[k], d = Math.hypot(x - F.da[0], z - F.da[1]);
    await S.fuehre('lotte', [[F.da[0] + (x - F.da[0]) / d * 2.4, F.da[1] + (z - F.da[1]) / d * 2.4]], { tempo: 2.8 });
    await S.warte(k === F.richtig ? 2.2 : 0.5);
    await S.fuehre('lotte', [F.da], { tempo: 3.4 });
  }
}
// Was in Fach 12 liegt (geöffnet mit dem abgerissenen Schlüssel oder von Frau Albers)
async function fachInhalt(S) {
  S.flag('k2offen', true); S.uhr('09:40');
  await S.sag('', 'Im Fach liegen nur zwei Dinge: eine leere Geldbanderole der Sparkasse Möwenbrück – „5.000 €“ steht darauf – und ein gefalteter Stadtplan.');
  S.bild('k2_plan');
  await S.sag('', 'Auf dem Stadtplan sind vier Kreuze. Eins am Museum, eins am Antiquariat, eins am Gildehaus. Das vierte Kreuz ist am Stadtarchiv. Daneben steht: „Do.“');
  S.punkte(2, 'Das Versteck gefunden'); karte(S, 'geldband'); karte(S, 'karte4');
  S.notiz('Schließfach 12: leere Geldbanderole (Sparkasse, 5.000 €) und ein Stadtplan mit vier Kreuzen – Museum, Antiquariat, Gildehaus, Stadtarchiv („Do.“).');
  S.bild();
  await S.sag(OTTO, 'Das hat er hier abgelegt – oder abgeholt. Fass nichts weiter an, die Kripo nimmt alles mit. Kim, schau in die Fallakte. Ich glaube, jetzt passt einiges zusammen.');
  weiter(S); S.speichern();
}

// Die Fallakte (📓): offene Fragen, Hinweis-Karten, Erkenntnisse. main.js zeigt sie an.
export function akte(S) {
  const fragen = [
    ['Antiquariat Petri: Was wurde gestohlen?', S.hat('k2petri')],
    ['Gildehaus der Fischer: Was wurde gestohlen?', S.hat('k2tamm')],
    ['Spuren am Gildehaus sichern (Abdruck, Faden)', S.hat('k2gips') && S.hat('k2faden')],
    ['Wohin ist der Täter in der Nacht verschwunden?', S.hat('k2offen')],
    ['Was verbindet die drei Einbrüche?', hatKarte(S, 'namen')],
    ['Bericht an Kommissar Wendt', S.hat('k2bericht')],
  ].map(([text, fertig]) => ({ text, fertig }));
  const karten = Object.keys(HINWEISE).filter(id => hatKarte(S, id)).map(id => ({ id, ...HINWEISE[id] }));
  return { fall: 'Fall „Die Feder“ – drei Einbrüche in zwei Nächten', fragen, karten };
}

// Die vier Fragen von Wendt beim Bericht (jede Antwort braucht ihre Erkenntnis in der Fallakte)
const FRAGEN = [
  { q: 'k2q1', karte: 'derselbe', frage: 'Hängen die drei Einbrüche zusammen?', ant: ['Nein, das ist Zufall.', 'Ja: Im Museum und am Gildehaus war es derselbe Schuh – Größe 44, grobes Profil.', 'Ja: Überall wurde Gold gestohlen.'], richtig: 1,
    falsch: 'Zufall? Mit derselben Feder an zwei Tatorten? Denken Sie noch einmal nach.' },
  { q: 'k2q2', karte: 'namen', frage: 'Was wollen die Täter?', ant: ['Geld – sie verkaufen die Bücher.', 'Sie wollen Angst machen.', 'Namen: Alle drei Bücher sind Listen der alten Fischerfamilien. Sie suchen eine bestimmte Familie.'], richtig: 2,
    falsch: 'Dafür hätten sie das Silber im Gildehaus mitgenommen. Was haben die drei Bücher gemeinsam?' },
  { q: 'k2q3', karte: 'auftrag', frage: 'Arbeitet der Mann auf eigene Rechnung?', ant: ['Nein: Jemand bezahlt ihn – das Geld im Schließfach – und droht Zeugen wie Petri.', 'Ja, er ist ein Einzeltäter.'], richtig: 0,
    falsch: 'Und die Banderole im Schließfach? Und der Zettel bei Petri? Wer schreibt denn den?' },
  { q: 'k2q4', karte: 'archiv', frage: 'Wo schlagen sie als Nächstes zu?', ant: ['Wieder im Museum.', 'Im Stadtarchiv – dort liegen die Kirchenbücher mit allen Namen der Stadt.', 'Das kann man nicht wissen.'], richtig: 1,
    falsch: 'Doch, das kann man wissen. Sie haben es uns sogar aufgeschrieben. Schauen Sie auf den Stadtplan.' },
];

// Tipps von Otto: [fertig, wenn …, erster Wink, genaue Hilfe, Ziel mit Wegweiser (nur nach der genauen Hilfe)]
const TIPPS = [
  ['k2brief', 'Wendt wartet im Besprechungsraum. Den lassen wir nicht warten.', 'Besprechungsraum: die Tür in der Mitte vom Flur.', W(0, -6)],
  ['k2petri', 'Zwei Tatorte. Fang an, wo du willst – das Antiquariat oder das Gildehaus.', 'Das Antiquariat liegt in einem Hof an der Gildengasse, in der Altstadt. Auf der Karte das Bücher-Zeichen 📚.', ['stadt', -128, 86]],
  ['k2tamm', 'Das Gildehaus der Fischer wartet auch noch.', 'Das Gildehaus ist das große Backsteinhaus an der Museumsstraße, Ecke Speicherstraße. Auf der Karte der Anker ⚓.', ['stadt', 91.5, -42]],
  ['k2zettel', 'Petri verschweigt uns etwas. Mit Druck kommst du bei so einem nicht weiter.', 'Sprich noch einmal mit Petri. Sag ihm, dass wir ihn beschützen.', ['stadt', -128, 86]],
  ['k2gips', 'Hinter dem Gildehaus ist das Beet ganz zertrampelt. Abdrücke halten nicht ewig.', 'Öffne die Tasche (🎒), wähle beim Gips „Benutzen mit …“ und tippe dann auf den Abdruck im Beet.', ['stadt', 104.5, -31]],
  ['k2faden', 'Am Zaun hinter dem Gildehaus hängt etwas Rotes.', 'Tasche (🎒) → Spurentüten → „Benutzen mit …“ → auf den Faden am Zaun tippen. Nie mit bloßen Fingern.', ['stadt', ...GILDE_ZAUN]],
  ['h_derselbe', 'Der Gipsabdruck … erinnert der dich an etwas von gestern Nacht?', 'Öffne die Fallakte (📓), tippe auf „Kombinieren“ und leg den Gipsabdruck neben den Fußabdruck aus dem Museum.', null],
  ['k2lotte', 'Ein Faden, der nach Mensch riecht. Wer in der Wache hat die beste Nase?', 'Hol Lotte. Sie liegt vorn im Flur der Wache.', W(-3, 3.6)],
  ['k2spur', 'Lotte braucht den Ort, an dem der Faden hing.', 'Geh mit Lotte zum Zaun hinter dem Gildehaus. Dann: Tasche → Wollfaden → „Benutzen mit …“ → auf Lotte tippen.', ['stadt', ...GILDE_ZAUN]],
  ['k2ecke', 'Sieh dir Lotte genau an, Kim. Eine Hundenase lügt nicht.', 'Lotte schnuppert in jede Richtung. Wo sie am längsten stehen bleibt, ist die Spur. Tippe die leuchtende Stelle dort an. Zeigt sie es nicht mehr: Tasche (🎒) → Wollfaden → „Benutzen mit …“ → Lotte.', null],
  ['k2fahrschein', 'Lotte hat etwas gefunden. Schau nach, wo sie sitzt.', 'Lotte sitzt an der Ecke Museumsstraße und Speicherstraße. Da liegt etwas im Rinnstein.', ['stadt', ...GILDE_ECKE]],
  ['k2bus', 'Der Fahrschein verrät, wohin er gefahren ist.', 'Zum Busbahnhof: im Westen vor dem Wall, neben dem Bahnhof. Auf der Karte der Bus 🚌.', ['stadt', -386, 160]],
  ['k2fach', 'Hunderte Menschen am Tag. Nur eine Nase findet hier noch etwas.', 'Lass Lotte noch einmal am Faden riechen: Tasche → Wollfaden → „Benutzen mit …“ → Lotte.', null],
  ['k2offen', 'Du hast ihm doch etwas abgerissen. Was steht auf dem Anhänger?', 'Auf dem Schlüssel steht eine Zwölf. Geh zu den Schließfächern und schließ Fach 12 auf.', ['stadt', ...FACH], 'k2schluessel'],
  ['k2offen', 'Fach 12 ist zu. Wer hat hier die Schlüssel?', 'Frau Albers im Kiosk hat einen Generalschlüssel. Zeig ihr deinen Dienstausweis: Tasche → Dienstausweis → „Benutzen mit …“ → Frau Albers.', ['stadt', -387, 137]],
  ['h_namen', 'Drei gestohlene Bücher. Was steht in allen dreien?', 'Fallakte (📓) → Kombinieren: erst das Familienregister mit dem Mitgliederverzeichnis, dann das Ergebnis mit dem Gildenbuch.', null],
  ['h_auftrag', 'Geld im Schließfach, ein Drohzettel bei Petri … Wie passt das zusammen?', 'Fallakte (📓) → Kombinieren: den Drohzettel mit der Geldbanderole.', null],
  ['h_archiv', 'Vier Kreuze auf dem Stadtplan. Drei kennen wir. Was liegt beim vierten – und warum gerade dort?', 'Fallakte (📓) → Kombinieren: den Stadtplan mit der Erkenntnis „Sie suchen einen Namen“.', null],
  ['k2bericht', 'Ich glaube, wir haben genug für Wendt.', 'Fahr zur Wache. Wendt wartet im Besprechungsraum.', W(0, -6)],
];
function offenerTipp(S) {
  for (const t of TIPPS) {
    if (!t[1] || S.hat(t[0]) || (t[4] && !S.hat(t[4]))) continue;
    // Manche Schritte gehen erst, wenn etwas anderes erledigt ist
    if (t[0] === 'k2zettel' && !S.hat('k2petri')) continue;
    if ((t[0] === 'k2gips' || t[0] === 'k2faden') && !S.hat('k2tamm')) continue;
    if (t[0] === 'h_derselbe' && !S.hat('k2gips')) continue;
    if (t[0] === 'k2lotte' && !S.hat('k2faden')) continue;
    if (t[0] === 'h_namen' && !(S.hat('k2petri') && S.hat('k2tamm'))) continue;
    if ((t[0] === 'h_auftrag' || t[0] === 'h_archiv') && !S.hat('k2offen')) continue;
    if (t[0] === 'k2bericht' && !S.hat('k2offen')) continue;
    return t;
  }
  return null;
}
// Das Ziel oben im Bild: der nächste offene Schritt, ohne Wegweiser (den gibt es erst, wenn man Otto zweimal fragt).
const ZIELE = {
  k2brief: ['Geh zu Kommissar Wendt in den Besprechungsraum', W(0, -6)],
  k2petri: ['Ermittle an den Tatorten: Antiquariat Petri und Gildehaus der Fischer', null],
  k2tamm: ['Ermittle am zweiten Tatort: das Gildehaus der Fischer', null],
  k2zettel: ['Petri verschweigt etwas. Finde heraus, was', null],
  k2gips: ['Sichere die Spuren am Gildehaus', null],
  k2faden: ['Sichere die Spuren am Gildehaus', null],
  h_derselbe: ['Vergleiche die Spuren in der Fallakte (📓 → Kombinieren)', null],
  k2lotte: ['Der Faden riecht nach dem Täter. Wer könnte die Spur aufnehmen?', null],
  k2spur: ['Bring Lotte zum Zaun hinter dem Gildehaus', null],
  k2ecke: ['Beobachte Lotte: Wo schnuppert sie am längsten? Geh selbst dorthin', null],
  k2fahrschein: ['Folge Lotte!', null],
  k2bus: ['Der Fahrschein führt zum Busbahnhof. Fahr hin', null],
  k2fach: ['Finde am Busbahnhof die Spur des Täters', null],
  k2offen: ['Bring Fach 12 auf – aber nach Vorschrift', null],
  h_namen: ['Kombiniere die Hinweise in der Fallakte (📓)', null],
  h_auftrag: ['Kombiniere die Hinweise in der Fallakte (📓)', null],
  h_archiv: ['Kombiniere die Hinweise in der Fallakte (📓)', null],
  k2bericht: ['Berichte Kommissar Wendt in der Wache', W(0, -6)],
};
// Ab Kapitel 3 sagt js/kapitel3.js, was als Nächstes dran ist (dort wird haken.weiter gesetzt).
export const haken = { weiter: null };
export function weiter(S) {
  if (S.hat('k3') && haken.weiter) return haken.weiter(S);
  if (S.hat('k2bett')) return S.ziel('Tag 2 geschafft! Fortsetzung folgt: Tag 3', null);
  if (S.hat('k2schicht')) {       // Feierabend: Was ist als Nächstes dran?
    if (S.hat('daheim')) return S.ziel('Geh ins Bett – oder mach es dir vorher noch gemütlich', BETT);
    if (S.hat('umgezogen')) return S.ziel('Dein Auto steht auf dem Parkplatz hinter der Wache. Fahr nach Hause: Fleetufer 7, Parkplatz 2 vor dem Haus', DEIN_PLATZ);
    if (S.hat('waffeAb')) return S.ziel('Bring deine Ausrüstung in den Spind und zieh dich um', W(-12.2, -6));
    return S.ziel(S.wo() === 'wache' ? 'Gib deine Dienstwaffe bei Harms in der Waffenkammer ab' : 'Feierabend: Fahr zurück zur Wache und gib deine Dienstwaffe bei Harms ab', W(-12.8, 3));
  }
  if (S.hat('k2fertig')) return S.ziel('Kapitel 2 geschafft!', null);
  const t = offenerTipp(S);
  if (!t) return S.ziel('Sprich mit Otto', null);
  const [text, wo] = (t[0] === 'k2offen' && S.hat('k2schluessel') ? ['Probier den Schlüssel mit der Zwölf an den Schließfächern aus', null] : ZIELE[t[0]]) || ['Sprich mit Otto', null];
  S.ziel(text, S.hat('tipp2_' + t[0]) ? t[3] : wo);
}

// ------------------------------------------------------------------------------------------------
// Der Anfang: Nach dem Ende von Tag 1 geht es direkt am nächsten Morgen weiter.
// ------------------------------------------------------------------------------------------------
export async function beginn(S) {
  S.flag('k2', true);
  // Was wir aus dem Museum wissen, kommt als Karten in die Fallakte
  // Feder, Fußabdruck und Gildenbuch stehen im Bericht der Spurensicherung – die Karten gibt es IMMER (siehe GRUND_KARTEN).
  for (const id of GRUND_KARTEN) S.flag('h_' + id);
  for (const [merker, id] of [['eindringling', 'hinkt'], ['brink', 'riegel']]) if (S.hat(merker)) S.flag('h_' + id);
  for (const s of ['funk', 'notizbuch', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel', 'pistole', 'ausweis']) S.gib(s);
  S.kleidung('dienst'); S.blaulichtAn(0);
  S.ort('wache', 1, 2.2); S.licht('tag'); S.uhr('06:40');
  await S.sag('', 'Kapitel 2 – Die Spur der Feder');
  await S.sag('', 'Dienstag, 6:40 Uhr. Du hast vier Stunden geschlafen. Deine Schulter ist blau, aber die Uniform sitzt. Spind, Waffenkammer, Gürtel – heute ging das schon fast von allein.');
  await S.sag('', 'Im Flur riecht es nach Kaffee. Otto lehnt am Schwarzen Brett. Er sieht aus, als hätte er gar nicht geschlafen.');
  await S.sag(OTTO, 'Morgen, Kim. Die Kripo ist da. Kommissar Wendt. Und er hat schlechte Nachrichten: Heute Nacht wurde noch zweimal eingebrochen.');
  weiter(S);
  S.speichern();
}

// ------------------------------------------------------------------------------------------------
// Alle Stellen von Kapitel 2. Steht hier eine Stelle mit demselben Namen wie in story.js (otto, lotte, harms …),
// gilt ab Kapitel 2 diese hier.
// ------------------------------------------------------------------------------------------------
export const AKT2 = {
  // ---------------------------------------------------------------- Otto hilft (zwei Stufen)
  async otto(S) {
    if (S.hat('k2fertig')) return S.sag(OTTO, 'Geh nach Hause, Kim. Morgen wird ein langer Tag.');
    const t = offenerTipp(S);
    if (!t) return S.sag(OTTO, 'Gute Arbeit bis hierher, Kim.');
    if (!S.hat('tipp1_' + t[0])) { S.flag('tipp1_' + t[0]); return S.sag(OTTO, t[1]); }
    S.flag('tipp2_' + t[0]);
    await S.sag(OTTO, t[2]);
    weiter(S);
  },

  // ---------------------------------------------------------------- Wache
  async wendt(S) {
    if (!S.hat('k2brief')) return AKT2.briefing(S);
    if (S.hat('k2bericht')) return S.sag(WENDT, 'Gute Arbeit, Berger. Ich melde mich.');
    if (!S.hat('k2offen')) return S.sag(WENDT, 'Erst Fakten, dann Bericht. Kommen Sie wieder, wenn Sie wissen, wohin der Mann verschwunden ist.');
    return AKT2.bericht(S);
  },
  async briefing(S) {
    S.uhr('06:50');
    await S.sag(WENDT, 'Wendt, Kripo. Sie sind Berger? Sie waren gestern im Museum. Gut. Dann kennen Sie die Feder.');
    await S.sag(WENDT, 'Heute Nacht, nur eine Stunde nach dem Museum, wurde noch zweimal eingebrochen: im Antiquariat Petri in der Altstadt und im Gildehaus der Fischer.');
    await S.sag(WENDT, 'Gestohlen wurde fast nichts. Und genau das gefällt mir nicht.');
    for (;;) {
      const a = await S.wahl(WENDT, 'Was wissen wir schon vom Museum? Kurz, bitte.', [
        'Gold ist weg, ein Wärter wurde verletzt',
        'Gestohlen wurde nur das Gildenbuch. Der Täter hinkt rechts und hat eine Feder hinterlassen. Das Fenster war von innen offen.',
        'Es war vermutlich ein Fehlalarm',
      ]);
      if (a === 1) break;
      S.flag('k2brief_f');
      await S.sag(OTTO, a === 0 ? 'Das Gold war noch da, Kim. Schau in deine Fallakte (📓), bevor du etwas behauptest.' : 'Fehlalarm? Mit einem Verletzten? Denk an gestern Nacht.');
    }
    if (!S.hat('k2brief_f')) S.punkte(2, 'Den Fall knapp und richtig zusammengefasst');
    await S.sag(WENDT, 'Richtig. Sie zwei fahren zu den beiden Tatorten. Sammeln Sie jede Spur. Ich will wissen, was die drei Einbrüche verbindet – und wohin der Mann verschwunden ist.');
    await S.sag(WENDT, 'Im Kofferraum von Möwe 14 liegt jetzt ein Spurenkoffer: Gips für Abdrücke, Tüten für Fasern. Benutzen Sie ihn.');
    S.gib('gips'); S.gib('tuete');
    await S.sag('', 'Neu in deiner Tasche: Gips und Spurentüten. Eine Sache aus der Tasche benutzt du so: 🎒 öffnen, „Benutzen mit …“ wählen und dann antippen, wofür.');
    await S.sag('', 'Dein Notizbuch ist jetzt eine Fallakte (📓): Dort liegen alle Hinweise als Karten. Passen zwei zusammen, kannst du sie kombinieren.');
    S.flag('k2brief');
    S.notiz('Kapitel 2: Zwei neue Einbrüche heute Nacht – Antiquariat Petri und Gildehaus der Fischer. Kommissar Wendt (Kripo) leitet den Fall.');
    await S.sag(OTTO, 'Wohin zuerst, Kim? Du fährst. Wenn du nicht weiterweißt, frag mich.');
    weiter(S); S.speichern();
  },
  async selin(S) { await S.sag(SELIN, 'Guten Morgen, Berger. Die Feder-Sache hat jetzt die Kripo – und Sie arbeiten Wendt zu. Machen Sie uns keine Schande.'); },
  async harms(S) {
    if (!S.hat('k2schicht')) return S.sag(HARMS, 'Ihre Waffe haben Sie ja schon, Berger. Und heute Abend sehe ich sie wieder. Gesichert.');
    if (S.hat('waffeAb')) return S.sag(HARMS, 'Gute Nacht, Berger. Morgen früh um sechs liegt sie wieder für Sie bereit.');
    // Dienstende an Tag 2: Die Pistole geht zurück in den Schrank. Heute sitzt jeder Handgriff.
    await S.sag(HARMS, 'Na, Berger? Zweiter Tag, und Sie wissen schon, wo die Entladeecke ist. Dann mal los.');
    S.tu('greifen', { hoch: 1.05, dauer: 0 });
    await S.sag('', 'Magazin heraus, Lauf prüfen, sichern, Griff voran. Heute musst du nicht mehr überlegen. Deine Hände wissen es schon.');
    S.lass(); await S.oeffne('waffenschrank');
    S.tu('schreiben');       // unterschreiben
    await S.sag(HARMS, 'MB-0417, gesichert und vollzählig. Unterschrift. Und Berger: Wenn Sie diesen Brinkmann vor der Kripo finden, dann seien Sie vorsichtig. Der Mann hat Angst. Und wer Angst hat, macht Dummheiten.');
    S.klang('schloss'); await S.oeffne('waffenschrank', false);
    S.nimm('pistole'); S.flag('waffeAb'); S.uhr('18:10');
    weiter(S); S.speichern();
  },
  async spind(S) {
    if (!S.hat('k2schicht')) return S.sag('', 'Dein Spind. Die Jacke von gestern hängt noch drin. Sie riecht nach Regen und Museum.');
    if (S.hat('umgezogen')) return S.hinweis('Dein Spind ist abgeschlossen. Ab nach Hause!');
    if (!S.hat('waffeAb')) return S.sag('', 'Erst die Pistole. Die kommt nicht in den Spind, die kommt zu Harms in die Waffenkammer.');
    S.klang('schloss'); await S.oeffne('spind');
    S.tu('greifen', { hoch: 1.35, weit: 0.5, beide: true });       // Sachen in den Spind räumen
    await S.sag('', 'Funkgerät, Handschellen, Pfefferspray, Taschenlampe: alles zurück an seinen Platz. Die Uniform kommt auf den Bügel. In Jeans und Pulli siehst du wieder aus wie jeder andere in Möwenbrück.');
    for (const s of ['funk', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel', 'gips', 'tuete']) S.nimm(s);
    S.gib('privatschluessel');
    S.parkeStreife();                         // Möwe 14 steht über Nacht auf Platz 8 im Hof
    S.lass(); await S.umziehen('zivil');      // Uniform aus, Jeans und Pulli an
    S.flag('umgezogen'); S.uhr('18:20');
    await S.oeffne('spind', false);
    S.hinweis('Dein Kühlschrank ist fast leer. Der Supermarkt „Deichkauf“ am Stadtring im Osten hat bis Mitternacht auf.');
    weiter(S); S.speichern();
  },
  async hanne(S) {
    if (S.hat('k2hanne')) return S.sag(HANNE, 'Na, Kim? Kaffee? Bei mir erfährst du mehr als in jeder Akte.');
    S.flag('k2hanne');
    await S.sag(HANNE, 'Kim! Du warst gestern im Museum, ich habe es im Radio gehört. Hier, ein Kaffee. Du siehst aus, als bräuchtest du zwei.');
    await S.sag(HANNE, 'Und pass auf meine Nichte auf. Fenja. Die schreibt für den Möwenbrücker Kurier und steckt ihre Nase in alles. Wenn sie dich ausfragt: Nichts sagen. Gar nichts.');
    await S.sag(HANNE, 'Ach, und Ottos Frau, die Gesa, hat heute Morgen angerufen. Er ist nicht nach Hause gekommen. Er saß die ganze Nacht im Keller bei den alten Akten.');
    S.notiz('Hanne: Ihre Nichte Fenja Rohde ist Reporterin beim Möwenbrücker Kurier. Otto war die ganze Nacht im Aktenkeller.');
  },
  async lotte(S) {
    S.klang('hund');
    if (S.hat('k2schicht')) return S.hinweis('Lotte hebt nicht einmal den Kopf. Feierabend gilt auch für Hunde.');
    if (S.hat('k2lotte')) return S.sag('Lotte', 'Lotte sieht zu dir hoch und wedelt. Sie wartet darauf, dass du ihr etwas zum Riechen gibst.');
    if (!S.hat('k2faden')) return S.sag('Lotte', 'Lotte hebt den Kopf, schnuppert an deiner Hand und legt sich wieder hin. Ohne Fährte kann sie nichts für dich tun.');
    await S.sag(KIM, 'Lotte! Arbeit für dich.');
    await S.sag('', 'Lotte springt auf, als hätte sie nur darauf gewartet. Hundeführerin Brandt ist im Urlaub – aber Otto hat die Leine schon in der Hand.');
    await S.sag(OTTO, 'Ich hab Lotte ausgebildet, damals. Bevor sie zu alt wurde für die Streife. Für eine Fährte reicht ihre Nase noch allemal.');
    S.flag('k2lotte', true);
    S.notiz('Lotte, der Diensthund, ist mit uns unterwegs.');
    weiter(S);
  },
  async einsteigen_hof(S) {
    if (S.hat('k2schicht')) return S.hinweis('Feierabend. Möwe 14 bleibt heute Nacht auf dem Hof.');
    S.auto(true);
    return AKT2.eingestiegen(S);
  },
  // Beim ersten Einsteigen erzählt Otto ein wenig von sich.
  async eingestiegen(S) {
    if (!S.hat('k2brief') || S.hat('k2fahrt1')) return;
    S.flag('k2fahrt1');
    S.bild('k2_brotdose');
    await S.sag('', 'Otto schnallt sich an. Auf seinem Schoß liegt eine Brotdose mit einem kleinen Zettel darauf: „Iss was, du Sturkopf. G.“');
    await S.sag(OTTO, 'Gesa. Meine Frau. Dreißig Jahre schreibt sie mir Zettel. Und dreißig Jahre esse ich die Brote nicht, weil keine Zeit ist.');
    const a = await S.wahl(KIM, 'Was sagst du?', ['„Hanne sagt, du warst die ganze Nacht im Aktenkeller.“', '„Dann iss doch heute mal eins.“']);
    S.bild();
    if (a === 0) await S.sag(OTTO, 'Hanne redet zu viel. … Ja. Ich habe die alte Akte gesucht. Von damals, mit der Feder. Sie ist nicht mehr da, Kim. Jemand hat sie mitgenommen.');
    else { await S.sag('', 'Otto sieht dich an, dann die Brotdose. Er beißt hinein. Zum ersten Mal heute sieht er ein bisschen zufrieden aus.'); await S.sag(OTTO, 'Sag ihr das nicht. Sonst schmiert sie mir morgen drei.'); }
  },
  async museumstuer(S) { await S.sag('', 'Rot-weißes Absperrband vor der Tür. Ein Zettel hängt dran: „Wegen Einbruch heute geschlossen. Dr. I. Thomsen“.'); },
  async haustuer(S) {
    if (!S.hat('k2schicht')) return S.sag('', 'Fleetufer 7, deine Haustür. Aber du bist im Dienst.');
    if (!S.hat('umgezogen')) return S.hinweis('Erst in der Wache die Waffe abgeben und umziehen.');
    if (S.hat('daheim')) return S.hinweis('Für heute bleibst du drinnen.');
    return S.hinweis('Die Haustür ist offen. Geh hinein und die Treppe hinauf in den zweiten Stock.');
  },

  // ---------------------------------------------------------------- Feierabend an Tag 2
  // Dienstende: Otto schickt dich heim. Ab hier läuft der Abend wie an Tag 1 – Waffe zu Harms, Spind, eigenes Auto, Wohnung, Bett.
  async schichtende(S) {
    if (S.hat('k2schicht')) return;
    S.bild('k2_suche');
    await S.sag('', 'Den Rest des Tages sucht halb Möwenbrück nach Brinkmann: im Krankenhaus, am Hafen, in seiner Wohnung im Fischerviertel. Ihr klingelt an zwanzig Türen. Niemand hat ihn gesehen.');
    S.bild();
    S.uhr('18:00'); S.licht('abend');
    await S.sag(OTTO, 'Achtzehn Uhr, Kim. Schluss für heute. Die Nachtschicht sucht weiter, und Wendts Leute sitzen schon vor dem Stadtarchiv.');
    await S.sag(OTTO, 'Die Pistole zu Harms, die Sachen in den Spind. Dann fährst du heim und schläfst dich aus. Morgen brauche ich dich hellwach.');
    if (S.hat('k2lotte')) await S.sag('', 'Lotte trottet von allein zu ihrem Platz im Flur, dreht sich zweimal im Kreis und lässt sich fallen. Auch für sie war es ein langer Tag.');
    for (const m of ABEND_MERKER) S.vergiss(m);
    S.flag('k2schicht', true); S.blaulichtAn(0);
    S.notiz('Dienstag, 18 Uhr: Brinkmann bleibt verschwunden. Die Nachtschicht sucht weiter, die Kripo bewacht das Stadtarchiv.');
    weiter(S); S.speichern();
  },
  // Vor dem Haus Fleetufer 7 geparkt
  async z_zuhause(S) {
    await S.sag('', 'Fleetufer 7. Die Abendsonne liegt auf dem Fleet, und bei Frau Ohlsen im ersten Stock steht das Fenster offen. Es riecht nach Bratkartoffeln. Du merkst erst jetzt, wie hungrig du bist.');
    S.auto(false);
    S.ziel('Geh durch die Haustür und die Treppe hinauf in deine Wohnung', VOR_HAUSTUER);
  },
  // Oben durch die Wohnungstür
  async z_daheim(S) {
    S.flag('daheim'); S.uhr('18:50');
    await S.sag('', 'Zweiter Stock, linke Tür. Schuhe aus, Fenster auf. Von draußen hört man die Möwen und irgendwo ein Schiffshorn. Zum ersten Mal seit gestern früh hast du nichts zu tun.');
    weiter(S); S.speichern();
  },
  async fernseher(S) {
    if (!abend2(S)) return S.hinweis('Jetzt nicht.');
    if (S.hat('tv')) return S.hinweis('Jetzt läuft nur noch eine Quizsendung.');
    S.flag('tv');
    await S.tu('zeigen', { dauer: 0.6 });       // mit der Fernbedienung einschalten
    await S.sag(NEWS, 'Möwenbrück. Nach dem Einbruch im Stadtmuseum sucht die Polizei jetzt den Wärter, der dabei verletzt wurde. Er hat das Krankenhaus in der Nacht verlassen. Wer ihn gesehen hat, meldet sich bitte bei der Wache Am Deich.');
    S.tu('zeigen');
    await S.sag('', 'Sie zeigen das Foto von seinem Museumsausweis. Darauf lächelt er. Du schaltest aus.');
  },
  async handy(S) {
    if (!abend2(S)) return S.hinweis('Keine neuen Nachrichten.');
    if (S.hat('handy')) return S.hinweis('Keine neuen Nachrichten.');
    S.flag('handy');
    S.tu('handy');
    await S.sag('', 'Eine Nachricht von Jule: Mama fragt, ob du am Sonntag zum Essen kommst. Und ich frage, ob du jetzt berühmt bist. Ihr wart im Radio!');
    await S.sag('', 'Du tippst: Ich komme. Und berühmt ist hier nur der Hund. Dann legst du das Handy weg.');
  },
  async dusche(S) {
    if (!abend2(S)) return S.hinweis('Jetzt nicht.');
    if (S.hat('abendDusche')) return S.hinweis('Du hast schon geduscht.');
    S.flag('abendDusche');
    const d = S.duschen(); await S.sag('', 'Lange und heiß. Der Fleck an deiner Schulter ist heute grün und gelb. Das heißt, er heilt.'); return d;
  },
  async bett(S) {
    if (!abend2(S)) return S.hinweis('Jetzt nicht.');
    if (S.hat('k2bett')) return S.hinweis('Schlaf gut. Fortsetzung folgt: Tag 3.');
    await S.sag('', 'Nudeln mit Tomatensoße, zwei Teller. Draußen wird es dunkel, und über dem Hafen kreist wieder das Licht vom Leuchtturm. Kurz nach zehn fallen dir fast die Augen zu.');
    S.licht('nacht'); S.uhr('22:10');
    await S.umziehen('schlaf');       // Schlafanzug an …
    await S.insBett();                // … und ins Bett
    await S.sag('', 'Im Dunkeln denkst du an Brinkmann. Ein Junge, zwölf Jahre alt, dessen Vater drei Wochen lang nicht aufwacht. Dreißig Jahre später steht derselbe Junge nachts im Museum und lässt ein Fenster offen. Für wen?');
    S.flag('k2bett'); S.flag('tagEnde'); weiter(S); S.speichern();
    await S.ende('Ende von Kapitel 2: Die Spur der Feder', 'Wer bezahlt den Mann, der hinkt? Welchen Namen suchen sie in den alten Büchern? Und warum hat Brinkmann das Fenster offen gelassen – für den Mann, der vor dreißig Jahren vielleicht seinen Vater niedergeschlagen hat?', MAX_PUNKTE2);
    S.speichern();
  },

  // ---------------------------------------------------------------- Antiquariat Petri
  async petri(S) {
    if (!S.hat('k2zettel')) S.tu('fegen', { wer: 'petri' });       // Petri fegt Glas zusammen – und hört damit nicht auf
    if (!S.hat('k2brief')) return S.sag(PETRI, 'Bitte … gehen Sie. Ich habe keine Zeit.');
    if (!S.hat('k2petri')) {
      S.uhr('07:30');
      await S.sag('', 'Ein alter Mann in Strickjacke steht vor dem Laden und fegt Glas zusammen. Hinter ihm ist die Scheibe der Ladentür eingeschlagen.');
      await S.sag(PETRI, 'Petri. Das ist mein Laden, seit einundvierzig Jahren. Und nie, nie ist etwas passiert.');
      await S.sag(PETRI, 'Es fehlt nur ein einziges Buch: das Familienregister der Hafenfamilien, von 1880. Wer will so etwas? Das ist höchstens zweihundert Euro wert.');
      await S.sag(PETRI, 'Und das hier lag auf meinem Ladentisch. Ich habe es nicht angefasst, ich habe es mit der Kehrschaufel …');
      S.bild('k2_feder');
      await S.sag('', 'Auf der Kehrschaufel liegt eine schwarz-weiße Feder. Genau wie die im Museum.');
      S.bild();
      S.flag('k2petri'); S.punkte(1, 'Geschädigten befragt'); karte(S, 'register'); karte(S, 'feder2');
      S.notiz('Antiquariat Petri: Familienregister der Hafenfamilien (1880) gestohlen. Wieder eine schwarz-weiße Feder.');
      await S.sag('', 'Petri fegt weiter, obwohl kein Glas mehr da ist. Seine Hände zittern. Immer wieder schaut er zur Kasse.');
    }
    if (S.hat('k2zettel')) return S.sag(PETRI, 'Bitte … passen Sie auf mich auf. Und sagen Sie niemandem, dass ich mit Ihnen geredet habe.');
    if (S.hat('k2petriZu')) await S.sag(PETRI, 'Sie schon wieder. Ich habe Ihnen doch alles gesagt.');
    const a = await S.wahl(KIM, 'Petri hat Angst. Was sagst du?', [
      '„Herr Petri, Sie verschweigen etwas. Wenn Sie jetzt nicht reden, kommen Sie mit auf die Wache!“',
      '„Sie haben Angst. Das verstehe ich. Heute Nacht fährt alle zwei Stunden eine Streife hier vorbei. Wir passen auf Sie auf.“',
      '„Dann gehen wir jetzt. Danke, Herr Petri.“',
    ]);
    if (a === 2) return S.sag(OTTO, 'Gehen? Hast du gesehen, wie er zur Kasse schaut? Da liegt noch etwas.');
    if (a === 0) {
      S.flag('k2petriZu');
      await S.sag(PETRI, 'Ich … ich sage gar nichts mehr. Gehen Sie. Bitte gehen Sie.');
      return S.sag(OTTO, 'So nicht, Kim. Wer Angst hat, macht bei Druck dicht wie eine Auster. Versuch es später noch einmal – freundlich.');
    }
    S.tu('greifen', { wer: 'petri', hoch: 1.25, weit: 0.5 });       // er hält dir den Zettel hin
    await S.sag('', 'Petri hört auf zu fegen. Er geht zur Kasse, zieht einen zerknitterten Zettel unter der Geldschublade hervor und hält ihn dir hin, ohne dich anzusehen.');
    S.bild('k2_zettel');
    await S.sag('', 'In krakeliger Schrift steht darauf: „Kein Wort zur Polizi.“ – Polizei mit nur einem e.');
    S.bild();
    await S.sag(PETRI, 'Der lag heute früh im Briefkasten. Als der Einbruch schon passiert war. Woher wissen die, dass ich Sie rufe?');
    S.flag('k2zettel'); if (!S.hat('k2petriZu')) S.punkte(3, 'Ängstlichen Zeugen beruhigt statt bedrängt'); karte(S, 'zettel');
    S.notiz('Petri bekam einen Drohzettel: „Kein Wort zur Polizi.“ (Schreibfehler!) Lag nach dem Einbruch im Briefkasten.');
    await S.sag(OTTO, 'Gut gemacht, Kim. Wer droht, der hat einen Grund.');
    weiter(S);
  },
  async ladentuer(S) {
    await S.sag('', 'Die Scheibe der Ladentür ist eingeschlagen, der Täter hat hindurchgegriffen und von innen aufgeschlossen. Grob – ganz anders als das saubere Fenster im Museum.');
  },

  // ---------------------------------------------------------------- Gildehaus der Fischer
  async tamm(S) {
    if (!S.hat('k2brief')) return S.sag(TAMM, 'Moin. Hier ist geschlossen.');
    if (!S.hat('k2tamm')) {
      S.uhr('08:10');
      await S.sag(TAMM, 'Hark Tamm. Kapitän a. D. und Gildemeister der Fischergilde, seit neunzehn Jahren. Schön, dass die Polizei auch mal vorbeischaut.');
      S.bild('k2_einbruch');
      await S.sag(TAMM, 'Sie sind durch das Fenster hinten rein. Mitgenommen haben sie ein einziges Buch: unser Mitgliederverzeichnis. Jeder Fischer, der seit 1702 in der Gilde war, steht da drin.');
      await S.sag(TAMM, 'Das Silber vom Stiftungsfest stand daneben. Liegt noch alles da.');
      S.bild();
      S.flag('k2tamm'); S.punkte(1, 'Geschädigten befragt'); karte(S, 'verzeichnis');
      S.notiz('Gildehaus: Mitgliederverzeichnis der Fischergilde (seit 1702) gestohlen. Silber nicht angerührt. Täter kam durch ein Fenster hinten.');
      weiter(S);
    }
    if (S.hat('k2austern')) return S.sag(TAMM, 'Fragen Sie im Hafen nach dem Austernfischer. Aber fragen Sie leise.');
    const a = await S.wahl(KIM, 'Was fragst du noch?', ['„Sagt Ihnen eine schwarz-weiße Feder etwas?“', '„Wer hat einen Schlüssel zum Gildehaus?“', 'Nichts mehr']);
    if (a === 1) return S.sag(TAMM, 'Ich. Und der Hausmeister, und der ist seit drei Wochen auf Mallorca. Nein, die kamen durchs Fenster, Sie sehen es ja.');
    if (a === 2) return;
    S.tu('trinken', { wer: 'tamm', ding: 'pfeife' });       // die Pfeife zum Mund
    await S.sag('', 'Tamm wird still. Er zieht an seiner kalten Pfeife.');
    S.bild('k2_bande');
    await S.sag(TAMM, 'Schwarz-weiß, mit rotem Kiel? Vom Austernfischer. So einen Vogel hatte vor dreißig Jahren eine Bande am Hafen als Zeichen. Die „Austernfischer“. Danach war Ruhe.');
    S.bild();
    await S.sag(TAMM, 'Und mehr sage ich dazu nicht. Manche Geschichten weckt man nicht.');
    S.flag('k2austern'); karte(S, 'austernfischer');
  },
  async fenster_gilde(S) {
    S.tu('greifen', { hoch: 1.3, weit: 0.45 });       // mit dem Finger an den Kerben entlang
    await S.sag('', 'Ein Fenster an der Rückseite. Am Rahmen sind tiefe Kerben, die Farbe ist abgesplittert: Jemand hat es mit einem breiten Werkzeug aufgehebelt.');
    if (S.hat('k2fenster')) return;
    S.flag('k2fenster'); S.punkte(1, 'Einstieg untersucht'); karte(S, 'fenster2');
    await S.sag(OTTO, 'Aufgehebelt. Im Museum war das Fenster einfach offen. Hier hatte er keinen Helfer drinnen.');
  },
  async abdruck(S) {
    if (S.hat('k2gips')) return S.sag('', 'Der Abdruck im Beet. Dein Gips hat ihn sauber abgenommen.');
    S.tu('hocken', { hoch: 0.1 });
    await S.sag('', 'Im weichen Beet unter dem Fenster: ein tiefer Schuhabdruck. Grobes Profil. Wenn es regnet, ist er weg.');
    if (!S.hat('k2abdruck')) { S.flag('k2abdruck'); await S.sag(OTTO, 'Den sollten wir sichern. Im Spurenkoffer ist Gips.'); }
  },
  async gips_abdruck(S) {
    if (S.hat('k2gips')) return S.sag('', 'Den Abdruck hast du schon ausgegossen.');
    S.tu('hocken', { hoch: 0.1, beide: true });
    S.bild('k2_gips');
    await S.sag('', 'Du rührst den Gips mit Wasser an und gießt ihn vorsichtig in den Abdruck. Zehn Minuten warten. Dann hebst du ihn heraus: eine Sohle, Größe 44, grobes Profil. Rechts ist sie stärker abgelaufen.');
    S.flag('k2gips'); S.punkte(2, 'Abdruck mit Gips gesichert'); karte(S, 'gips');
    S.notiz('Gildehaus: Schuhabdruck mit Gips gesichert – Größe 44, grobes Profil, rechts stärker abgelaufen.');
    await S.sag(OTTO, 'Rechts abgelaufen … Wer ein Bein nachzieht, läuft seine Sohle schief ab.');
    S.bild();
    weiter(S);
  },
  async faden(S) {
    if (S.hat('k2faden')) return S.sag('', 'Hier hing der Wollfaden. Du hast ihn in einer Spurentüte.');
    S.tu('buecken', { hoch: 0.9 });
    await S.sag('', 'Am Gartenzaun hinter dem Gildehaus hängt ein roter Wollfaden. Grobe Wolle, wie von einem dicken Fischerpullover.');
    if (!S.hat('k2fadenSieh')) { S.flag('k2fadenSieh'); await S.sag(OTTO, 'Nicht mit den Fingern, Kim! Sonst ist deine Spur dran statt seiner.'); }
  },
  async tuete_faden(S) {
    if (S.hat('k2faden')) return S.sag('', 'Den Faden hast du schon.');
    S.tu('greifen', { hoch: 0.95, weit: 0.5, beide: true });
    await S.sag('', 'Du stülpst die Tüte über den Faden und zupfst ihn durch das Papier vom Zaun. Tüte zu, Datum drauf, Ort drauf.');
    S.flag('k2faden'); S.gib('faden'); S.punkte(2, 'Faser sauber gesichert'); karte(S, 'faden');
    S.notiz('Gildehaus: Roter Wollfaden am Zaun gesichert (Spurentüte).');
    weiter(S);
  },
  async fenja(S) {
    if (S.hat('k2fenja')) return S.sag(FENJA, 'Wenn Sie doch noch etwas sagen wollen – ich bin im Kurier. Fragen Sie nach Fenja.');
    await S.sag(FENJA, 'Fenja Rohde, Möwenbrücker Kurier! Sie sind die Neue, oder? Stimmt es, dass im Museum ein Wärter niedergeschlagen wurde? Was wurde gestohlen? Hängt das hier damit zusammen?');
    let woher = false;
    for (;;) {
      const a = await S.wahl(KIM, 'Was antwortest du?', [
        '„Im Museum fehlt das Gildenbuch, und hier haben wir dieselbe Feder gefunden.“',
        '„Kein Kommentar. Fragen Sie bitte die Pressestelle.“',
        ...(woher ? [] : ['„Woher wissen Sie überhaupt davon?“']),
      ]);
      if (a === 2) { woher = true; await S.sag(FENJA, 'Meine Tante Hanne kocht den Kaffee in eurer Wache. Und Möwenbrück ist ein Dorf mit Hafen. Also?'); continue; }
      if (a === 0) {
        S.punkte(-1, 'Ermittlungen ausgeplaudert');
        await S.sag(OTTO, 'Kim! Das steht morgen in der Zeitung – und der Täter liest mit. Was wir wissen, sagen wir keinem, der nicht ermittelt.');
      } else {
        S.punkte(2, 'Nichts ausgeplaudert');
        await S.sag(FENJA, 'Pressestelle. Natürlich. Na gut – dann bekommen Sie trotzdem etwas von mir. Damit Sie merken, dass ich nett bin.');
      }
      break;
    }
    await S.sag(FENJA, 'Ich wohne gegenüber. Gestern Nacht, kurz nach elf, stand hier ein dunkler Transporter. Ohne Licht. Das Kennzeichen habe ich nicht gesehen.');
    S.flag('k2fenja'); karte(S, 'transporter');
    S.notiz('Fenja Rohde (Reporterin, Hannes Nichte): Gestern kurz nach 23 Uhr dunkler Transporter ohne Licht vor dem Gildehaus.');
  },
  async z_zaun(S) {
    await S.sag(OTTO, 'Hier hing der Faden. Lass Lotte daran riechen – dann zeigt sie uns, wohin er gelaufen ist.');
  },
  // Lotte nimmt die Fährte auf
  async schnuppern(S) {
    if (S.hat('zone_zk2b') && S.hat('k2fahrschein') && !S.hat('k2fach')) return AKT2.spur_bus(S);
    if (S.hat('k2spur') && !S.hat('k2ecke')) return faehrteZeigen(S);
    if (S.hat('k2spur')) return S.sag('', 'Lotte schnuppert an der Tüte und sieht dich an. Diese Fährte hat sie schon verfolgt.');
    if (!S.hat('zone_zk2z')) return S.sag('', 'Lotte schnuppert lange an der Tüte. Dann schaut sie sich um und wedelt unsicher. Hier gibt es keine Fährte. Wo hing der Faden?');
    S.klang('hund');
    S.bild('k2_lotte');
    await S.sag('', 'Lotte drückt die Nase tief in die Tüte. Dann senkt sie den Kopf zum Boden, dreht eine Runde – und zieht los. Am Haus entlang, zur Straße.');
    S.bild();
    S.flag('k2f1', true); S.flag('k2spur', true); S.punkte(2, 'Mit Lotte die Fährte aufgenommen');
    weiter(S);
    S.hinweis('Achte auf Lotte: Wo sie am längsten schnuppert, ist die Spur.');
    await faehrteZeigen(S);
  },
  // An einer Kreuzung der Fährte hat man eine Richtung angetippt
  async faehrte_falsch(S) {
    S.flag('k2nase_f');
    S.hinweis('Lotte bleibt sitzen und sieht dich an. Hier riecht es nach nichts. Schau noch einmal genau hin.');
    await faehrteZeigen(S);
  },
  async faehrte_richtig(S) {
    const i = faehrteStelle(S), F = FAEHRTE[i], naechste = FAEHRTE[i + 1], ziel = F.ziele[F.richtig];
    S.flag(naechste ? naechste.merker : 'k2ecke', true); S.klang('hund');
    if (naechste) { S.hinweis('Richtig! Lotte wedelt und zieht weiter.'); await S.fuehre('lotte', [ziel], { tempo: 4 }); S.speichern(); return faehrteZeigen(S); }
    if (!S.hat('k2nase_f')) S.orden('nase2');
    S.fuehre('lotte', [ziel], { tempo: 3.4, los: true });
    S.ziel('Folge Lotte!', ['stadt', ...GILDE_ECKE]); S.speichern();
  },
  async fahrschein(S) {
    if (S.hat('k2fahrschein')) return;
    S.bild('k2_fahrschein');
    await S.sag('', 'An der Straßenecke sitzt Lotte und bellt einmal kurz. Vor ihren Pfoten im Rinnstein liegt ein zerknüllter Fahrschein.');
    S.bild();
    S.tu('hocken', { hoch: 0.08 });
    await S.sag('', 'Du hebst ihn mit einer Spurentüte auf: Linie 3, Hafen → Busbahnhof. Entwertet gestern um 23:52 Uhr.');
    S.flag('k2fahrschein'); S.gib('fahrschein'); S.punkte(1, 'Fahrschein gefunden'); karte(S, 'fahrschein');
    S.notiz('Lotte fand an der Ecke Museumsstraße/Speicherstraße einen Fahrschein: Linie 3 zum Busbahnhof, gestern 23:52 Uhr.');
    await S.sag(OTTO, 'Zwölf Minuten nach dem Alarm im Museum. Nach dem Gildehaus ist er in den letzten Bus gestiegen. Nimm Lotte mit in den Wagen.');
    weiter(S); S.speichern();
  },

  // ---------------------------------------------------------------- Busbahnhof
  async z_bus(S) {
    S.flag('k2bus', true); S.uhr('09:20');
    await S.sag('', 'Der Busbahnhof. Drei Bussteige, ein Kiosk, eine Wand voller Schließfächer. Leute mit Koffern, Leute mit Kaffee, Leute, die es eilig haben.');
    await S.sag(OTTO, 'Hier ist er gestern Nacht ausgestiegen. Und dann? Zug, Taxi, zu Fuß … Für unsere Augen ist hier keine Spur mehr. Für Lottes Nase vielleicht schon.');
    weiter(S);
  },
  async spur_bus(S) {
    S.klang('hund');
    await S.sag('', 'Lotte riecht an der Tüte, hebt die Nase in die Luft – und läuft schnurstracks an den Bussteigen vorbei zur Wand mit den Schließfächern.');
    S.flag('k2rot', true);
    S.fuehre('lotte', [[FACH[0] + 2.4, FACH[1] + 4], [FACH[0] + 1.6, FACH[1] + 2]], { tempo: 3.4, los: true });
    S.schau(...FACH);
    await S.sag('', 'Dort steht schon jemand. Ein schmaler Junge mit roter Wollmütze. Er hält einen kleinen Schlüssel in der Hand und sieht sich um.');
    await S.sag(KIM, 'Polizei! Bleiben Sie stehen!');
    S.renn('rot2', BUS_HATZ);
    await S.sag(OTTO, 'Hinterher, Kim! Er will zum Bus!');
    S.ziel('Erwisch den Jungen mit der roten Mütze, bevor er im Bus ist!', null);
    const erwischt = await S.verfolge('rot2', BUS_HATZ);
    await S.springt('rot2', 'bus2', [0.3, 0.45, 3]);
    const bus = S.faehrt('bus2', BUS2_WEG, { tempo: 8 });
    // Alles zusammen merken: Wer mittendrin neu lädt, fängt mit Lottes Nase wieder an.
    S.flag('k2rotweg'); if (erwischt) { S.flag('k2schluessel'); S.orden('griff2'); S.punkte(2, 'Dem Jungen den Schlüssel abgenommen'); }
    S.flag('k2fach'); S.punkte(2, 'Lotte am Busbahnhof eingesetzt');
    await S.sag('', erwischt ? 'Die Türen schließen sich, und der Bus fährt los. Der Junge ist weg. Aber in deiner Hand liegt ein kleiner Schlüssel. Auf dem Anhänger steht eine Zwölf.'
      : 'Die Türen schließen sich vor deiner Nase, und der Bus fährt los. Hinter der Scheibe leuchtet die rote Mütze. Dann ist er weg.');
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Verdächtiger im Stadtbus ab Busbahnhof. Jung, schmal, rote Wollmütze!');
    await bus; S.flag('k2busweg', true);
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Der Bus steht. Aber der Junge ist schon hinausgesprungen. Wir suchen ihn.');
    await S.sag(OTTO, 'Den sehen wir wieder, Kim. Aber jetzt will ich wissen, was er hier wollte.');
    karte(S, 'junge2');
    S.notiz('Busbahnhof: Ein Junge mit roter Wollmütze stand an den Schließfächern. Er ist mit dem Bus entkommen.' + (erwischt ? ' Den Schlüssel von Fach 12 habe ich.' : ''));
    S.fuehre('lotte', [[FACH[0] + 0.9, FACH[1]]], { tempo: 3.4, los: true });
    S.bild('k2_lotte_fach');
    await S.sag('', 'Vor Fach Nummer 12 setzt sie sich hin und kratzt einmal an der Tür.');
    S.bild();
    S.notiz('Busbahnhof: Lotte zeigt Schließfach Nr. 12 an.');
    weiter(S);
  },
  async schliessfach(S) {
    if (!S.hat('k2fach')) return S.sag('', 'Hundert graue Schließfächer mit Nummern. Die meisten sind abgeschlossen. Welches davon? Ohne Spur ist das wie eine Nadel im Heuhaufen.');
    if (!S.hat('k2offen') && S.hat('k2schluessel')) {
      S.tu('greifen', { hoch: 1.1, weit: 0.5 }); S.klang('schloss');
      S.bild('k2_fach');
      await S.sag('', 'Der Schlüssel passt. Es klickt, und Fach 12 springt auf.');
      S.punkte(1, 'Fach 12 selbst geöffnet');
      return fachInhalt(S);
    }
    if (!S.hat('k2offen')) return S.sag('', 'Fach 12 ist abgeschlossen. Auf einem Schild steht: „Bei Problemen bitte am Kiosk melden.“');
    await S.sag('', 'Fach 12 ist leer. Die Kripo hat alles mitgenommen.');
  },
  async kiosk(S) {
    if (S.hat('k2offen')) return S.sag(KIOSK, 'Na, haben Sie Ihren Ganoven? Hier, ein Kaugummi für den Hund. Ach nee, für Hunde ist das ja nix.');
    if (!S.hat('k2fach')) return S.sag(KIOSK, 'Zeitung? Kaffee? Fahrkarten gibt es am Automaten.');
    const a = await S.wahl(KIM, 'Was sagst du zu Frau Albers?', [
      '„Polizei. Machen Sie bitte Fach 12 auf.“',
      '„Wer hat Fach 12 gemietet?“',
    ]);
    if (a === 1) return S.sag(KIOSK, 'Gemietet? Da wirft man zwei Euro rein und nimmt den Schlüssel mit. Wer das war, weiß kein Mensch. Aber aufmachen kann ich jedes Fach.');
    S.flag('k2kioskFrage');
    await S.sag(KIOSK, 'Polizei sagen kann jeder, mein Junge. Letzte Woche war einer „vom Gaswerk“ hier. Zeigen Sie mir was Offizielles.');
  },
  async ausweis_kiosk(S) {
    if (S.hat('k2offen')) return S.sag(KIOSK, 'Ja, ja, ich hab ihn ja schon gesehen.');
    if (!S.hat('k2fach')) return S.sag(KIOSK, 'Ein Dienstausweis. Schön für Sie. Und was wollen Sie?');
    S.tu('ausweis');       // den Ausweis hinhalten
    await S.sag(KIOSK, 'Kim Berger, Polizeianwärter. Na, das sieht echt aus. Moment.');
    S.lass();
    S.bild('k2_fach');
    await S.sag('', 'Frau Albers kommt mit einem großen Schlüsselbund aus dem Kiosk und schließt Fach 12 auf.');
    S.punkte(1, 'Dienstausweis vorgezeigt');
    await fachInhalt(S);
  },

  // ---------------------------------------------------------------- Kombinieren in der Fallakte
  async kombiniere(S, d) {
    const a = d && d.a, b = d && d.b;
    if (!a || !b || a === b || !hatKarte(S, a) || !hatKarte(S, b)) return;
    const k = KOMBI[schluessel(a, b)];
    if (!k) {
      if (FAST[schluessel(a, b)]) return S.sag(OTTO, FAST[schluessel(a, b)]);
      S.hinweis(HINWEISE[a].titel + ' + ' + HINWEISE[b].titel);
      return S.sag(KIM, 'Hm … Nein. Das passt nicht zusammen.');
    }
    if (hatKarte(S, k.neu)) return S.sag(KIM, 'Das haben wir schon herausgefunden: ' + HINWEISE[k.neu].titel.replace('★ ', '') + '.');
    await S.sag(k.sag[0], k.sag[1]);
    S.punkte(k.punkte, 'Hinweise kombiniert');
    S.flag('h_' + k.neu);
    await S.sag('', '🗂 Neue Erkenntnis: ' + HINWEISE[k.neu].titel.replace('★ ', '') + '. ' + HINWEISE[k.neu].text);
    S.notiz('Erkenntnis: ' + HINWEISE[k.neu].text);
    weiter(S); S.speichern();
  },

  // ---------------------------------------------------------------- Etwas aus der Tasche an etwas benutzen
  // d = das Ding oder die Person, die man angetippt hat, d.sache = was man aus der Tasche genommen hat.
  async mitSache(S, d) {
    const ziel = d && d.mit && d.mit[d.sache];
    if (ziel && AKT2[ziel]) return AKT2[ziel](S, d);
    const s = d && d.sache, leut = d && d.leut;
    // 🤝 Geben (aus dem Rucksack): Ausrüstung bleibt bei dir, Lotte frisst nichts Falsches, sonst ein freundliches Nein.
    if (d && d.geben) {
      if (d.hund) { S.klang('hund'); return S.sag('', GEBEN.hund); }
      if (AUSRUESTUNG.includes(s)) return S.sag('', GEBEN.ausruestung);
      if (s !== 'ausweis') return S.sag('', GEBEN.sonst);
    }
    if (s === 'ausweis') S.tu('ausweis');
    if (s === 'ausweis') return S.sag('', leut ? 'Ein kurzer Blick auf deinen Ausweis, ein Nicken. Das hilft hier nicht weiter.' : 'Dein Dienstausweis beeindruckt das hier nicht.');
    if (s === 'gips') return S.sag('', leut ? 'Gips? An einem Menschen? Lieber nicht.' : 'Hier gibt es keinen Abdruck, den man ausgießen könnte.');
    if (s === 'tuete') return S.sag('', 'Hier liegt nichts, was in eine Spurentüte gehört.');
    if (s === 'faden') return S.sag('', 'Der Faden ist für eine Nase gedacht, nicht für das hier.');
    if (s === 'fahrschein') return S.sag('', leut ? '„Ein Fahrschein? Damit kann ich nichts anfangen.“' : 'Der Fahrschein passt hier nicht.');
    return S.sag('', 'Das bringt hier nichts.');
  },

  // ---------------------------------------------------------------- Funk
  async f_bank(S) {
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Bitte an die Kripo – Banderole der Sparkasse Möwenbrück, 5.000 Euro, aus Schließfach 12 am Busbahnhof. Kann die Bank sagen, an wen sie ging?');
    await S.sag(FUNK, 'Verstanden, Kim. Ich gebe es an Wendt weiter. Banken sind langsam, aber gründlich. Gut gedacht.');
    S.flag('k2bank'); S.punkte(1, 'Die Geldspur weitergegeben');
  },

  // ---------------------------------------------------------------- Bericht an Wendt
  async bericht(S) {
    S.uhr('11:30');
    if (!S.hat('k2berichtLos')) { S.flag('k2berichtLos'); await S.sag(WENDT, 'Berger. Brandl. Was haben Sie? Ich stelle Fragen, Sie antworten. Mit Beweisen, bitte – Vermutungen habe ich selbst genug.'); }
    else await S.sag(WENDT, 'Weiter im Bericht, Berger.');
    for (const F of FRAGEN) {
      if (S.hat(F.q)) continue;
      for (;;) {
        const a = await S.wahl(WENDT, F.frage, F.ant);
        if (a === F.richtig) break;
        S.flag(F.q + 'f');
        await S.sag(WENDT, F.falsch);
      }
      if (!hatKarte(S, F.karte)) {
        await S.sag(WENDT, 'Mag sein. Aber wo ist Ihr Beweis?');
        await S.sag(OTTO, 'Kim, das steht noch nicht in unserer Fallakte. Erst kombinieren (📓), dann berichten. Komm, wir sortieren das.');
        return weiter(S);
      }
      S.flag(F.q);
      if (!S.hat(F.q + 'f')) S.punkte(2, 'Mit Beweis berichtet');
    }
    S.flag('k2bericht');
    await AKT2.schluss(S);
  },

  // Das Ende des Kapitels – mit zwei Wendungen
  async schluss(S) {
    await S.sag(WENDT, 'Gut. Sehr gut sogar. Ab heute Nacht steht eine Zivilstreife vor dem Stadtarchiv. Und „Do.“ – das ist Donnerstag. Übermorgen.');
    await S.sag(WENDT, 'Berger, Sie haben heute mehr herausgefunden als manche Kollegen in einer Woche. Brandl – Sie haben eine gute Schülerin. Oder einen guten Schüler. Na, Sie wissen schon.');
    S.bild('k2_brinkmann_weg');
    await S.sag('', 'Da geht die Tür auf. Hanne steht da, das Telefon noch in der Hand. Sie ist blass.');
    await S.sag(HANNE, 'Das Krankenhaus hat angerufen. Herr Brinkmann, der Wärter aus dem Museum … Er ist weg. Heute Nacht einfach aufgestanden und gegangen. Mit dem Verband am Kopf.');
    await S.sag(WENDT, 'Fahndung. Sofort.');
    S.uhr('12:05');
    S.bild('k2_otto_hof');
    await S.sag('', 'Draußen im Hof steht Otto lange neben dem Wagen, ohne einzusteigen. Lotte sitzt neben ihm und schaut zu ihm hoch.');
    await S.sag(OTTO, 'Kim. Ich hab dir von dem Wachmann erzählt. Vor dreißig Jahren. Der mit der Feder daneben, der drei Wochen nicht aufgewacht ist.');
    S.bild('k2_sohn');
    await S.sag(OTTO, 'Er hieß Hinnerk Brinkmann. Er hatte einen Sohn. Der war damals zwölf.');
    S.bild();
    S.flag('k2fertig'); S.uhr('12:10');
    S.notiz('Wendung: Brinkmann ist aus dem Krankenhaus verschwunden. Der Wachmann von vor dreißig Jahren hieß Hinnerk Brinkmann – sein Vater?');
    S.speichern();
    await AKT2.schichtende(S);       // der Tag endet nicht hier: Es folgt der Feierabend (seit 06.12.2026)
  },
};

// Alle Sätze, die nicht wörtlich in einem S.sag(…) stehen, sondern aus einer Tabelle kommen.
// tools/sprache.mjs holt sie hier ab, damit auch sie eine Stimme bekommen.
export function tabellenSaetze() {
  const liste = [];
  for (const t of TIPPS) { if (t[1]) liste.push([OTTO, t[1]]); if (t[2]) liste.push([OTTO, t[2]]); }
  for (const k of Object.values(KOMBI)) {
    liste.push([k.sag[0], k.sag[1]]);
    liste.push(['', '🗂 Neue Erkenntnis: ' + HINWEISE[k.neu].titel.replace('★ ', '') + '. ' + HINWEISE[k.neu].text]);
    liste.push([KIM, 'Das haben wir schon herausgefunden: ' + HINWEISE[k.neu].titel.replace('★ ', '') + '.']);
  }
  for (const t of Object.values(FAST)) liste.push([OTTO, t]);
  for (const t of Object.values(GEBEN)) liste.push(['', t]);
  for (const F of FRAGEN) { liste.push([WENDT, F.frage], [WENDT, F.falsch]); for (const a of F.ant) liste.push([KIM, a]); }
  return liste;
}

// Was man in Kapitel 2 über Funk sagen kann.
export function funk2(S) {
  const o = [];
  if (S.hat('k2offen') && !S.hat('k2bank')) o.push({ text: 'Die Geldbanderole an die Kripo melden', akt: 'f_bank' });
  return o;
}

// Stellen, an denen von selbst etwas passiert (jede nur einmal)
export const ZONEN2 = [
  { id: 'zk2z', ort: 'stadt', x: GILDE_ZAUN[0], z: GILDE_ZAUN[1], r: 5, akt: 'z_zaun', wenn: 'k2lotte', bis: 'k2spur' },
  { id: 'zk2b', ort: 'stadt', x: -386, z: 160, r: 24, akt: 'z_bus', wenn: 'k2fahrschein' },
];

// Dinge und Leute von Kapitel 2. Sie gibt es nur, wenn der Merker 'k2' gesetzt ist.
// Wer in der Wache ist, steht hier in Wache-Maßen und wird mit WACHE_X/WACHE_Z in die Stadt geschoben.
export function k2Daten({ OTTO_LOOK, OTTO_SIEH }) {
  const inWache = q => ({ ...q, x: q.x + WACHE_X, z: q.z + WACHE_Z, wache: true });
  const dinge = [
    // Antiquariat Petri (Hof an der Gildengasse)
    { id: 'k2_ladentuer', x: -124.6, z: 88.4, name: 'Eingeschlagene Ladentür', akt: 'ladentuer', verb: 'sieh', wenn: 'k2', nah: 2.4 },
    // Gildehaus der Fischer (Museumsstraße, Ecke Speicherstraße)
    { id: 'k2_fenster', x: 104, z: -32.8, name: 'Fenster an der Rückseite', akt: 'fenster_gilde', verb: 'sieh', wenn: 'k2', nah: 2.6 },
    { id: 'k2_abdruck', x: 104.6, z: -31.4, name: 'Abdruck im Blumenbeet', art: 'spur', akt: 'abdruck', verb: 'sieh', wenn: 'k2', nah: 2.2,
      zeig: [0, 0.02, 0, 0.14, 0.01, 0.34, '#3a2a1a'], mit: { gips: 'gips_abdruck' } },
    { id: 'k2_faden', x: GILDE_ZAUN[0], z: GILDE_ZAUN[1], name: 'Roter Faden am Zaun', art: 'spur', akt: 'faden', verb: 'sieh', wenn: 'k2', nah: 2.2,
      zeig: [0, 0.95, 0.45, 0.32, 0.03, 0.03, '#c0262b'], mit: { tuete: 'tuete_faden' } },
    { id: 'k2_fahrschein', x: GILDE_ECKE[0] + 0.5, z: GILDE_ECKE[1] - 0.4, name: 'Etwas im Rinnstein', art: 'spur', akt: 'fahrschein', wenn: 'k2ecke', bis: 'k2fahrschein', nah: 2.2,
      zeig: [0, 0.02, 0, 0.12, 0.01, 0.07, '#e8e0c8'], sieh: 'Ein kleiner, zerknüllter Zettel aus Papier. Sieht aus wie ein Fahrschein.' },
    // Lottes Fährte: an jeder Kreuzung drei leuchtende Stellen, eine davon ist richtig
    ...FAEHRTE.flatMap((F, i) => F.ziele.map(([x, z], k) => ({ id: `k2_f${i + 1}${'abc'[k]}`, x, z, art: 'stelle', name: 'Hier entlang?', akt: k === F.richtig ? 'faehrte_richtig' : 'faehrte_falsch',
      verb: 'nimm', nah: 2.6, wenn: F.merker, bis: FAEHRTE[i + 1] ? FAEHRTE[i + 1].merker : 'k2ecke', sieh: 'Führt die Spur hier entlang? Schau, was Lotte macht.' }))),
    // Busbahnhof
    { id: 'bus2', x: BUS2[0], z: BUS2[1], h: BUS2[2], art: 'linienbus', fest: [2.8, 12], wenn: 'zone_zk2b', bis: 'k2busweg' },
    { id: 'k2_fach', x: FACH[0], z: FACH[1], name: 'Schließfächer', akt: 'schliessfach', verb: 'sieh', wenn: 'k2', nah: 2.6 },
  ];
  const leute = [
    // In der Wache: Kommissar Wendt im Besprechungsraum
    inWache({ id: 'wendt', x: 0, z: -7.5, name: 'Kommissar Wendt (Kripo)', akt: 'wendt', wenn: 'k2', bis: 'k2fertig', nah: 2.4,
      look: { hemd: '#5a5f66', hose: '#2a2a2e', haut: '#f0c8a0', haar: '#3a3a3a', modell: 'wendt2', art: 'polizei' },
      sieh: 'Kommissar Wendt von der Kripo. Grauer Mantel, müde Augen, ein Becher Kaffee, der längst kalt ist. Er liest drei Akten gleichzeitig.' }),
    // Otto ist heute von Anfang an an deiner Seite, Lotte kommt dazu, wenn du sie holst.
    { id: 'otto', folgt: true, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k2', bis: 'k2schicht', look: OTTO_LOOK },
    // Nach Dienstende bleibt Otto am Wagen im Hof, Lotte liegt wieder auf ihrem Platz im Flur.
    inWache({ id: 'otto', amWagen: true, x: 2.5, z: 15, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k2schicht', bis: 'k3', look: OTTO_LOOK }),
    inWache({ id: 'lotte', x: -2.6, z: 5.0, y: 0.18, h: Math.PI / 2, name: 'Lotte (Diensthund)', akt: 'lotte', hund: true, wenn: 'k2schicht', bis: 'k3lotte',
      sieh: 'Lotte liegt auf ihrem Platz und schläft. Ihre Pfoten zucken. Sie verfolgt noch immer eine Fährte.' }),
    { id: 'lotte', folgt: true, hund: true, name: 'Lotte (Diensthund)', akt: 'lotte', wenn: 'k2lotte', bis: 'k2schicht', mit: { faden: 'schnuppern', tuete: 'schnuppern' },
      sieh: 'Lotte, der Diensthund. Graue Schnauze, wache Augen. Sie läuft dicht neben dir und wartet auf Arbeit.' },
    // Antiquariat
    // Petri steht nicht nur da: Er fegt die ganze Zeit vor seinem Laden (eine Runde mit nur einem Punkt, sechste Angabe = was er dort tut).
    { id: 'petri', x: -128, z: 87.8, h: Math.PI, name: 'Herr Petri (Antiquar)', akt: 'petri', wenn: 'k2', runde: [[-128, 87.8, 40, Math.PI, null, 'fegen']],
      look: { hemd: '#6a5a3a', hose: '#3a3a3a', haut: '#f0c8a0', haar: '#d8d8d8', modell: 'p8', art: 'mann' },
      sieh: 'Herr Petri, der Antiquar. Strickjacke mit Flicken an den Ellbogen, eine Brille an einer Kette. Er sieht aus, als hätte er die ganze Nacht nicht geschlafen.' },
    // Gildehaus
    // Tamm steht nicht mehr vor der Tür: Er geht drinnen zwischen Diele und Archiv hin und her und sieht immer wieder nach dem leeren Platz im Schrank.
    { id: 'tamm', x: 93, z: -42, h: -Math.PI / 2, name: 'Kapitän Tamm (Gildemeister)', akt: 'tamm', wenn: 'k2', nah: 2.6,
      runde: [[93, -42, 16, -Math.PI / 2], [97.5, -42], [100, -40.8], [100, -38.8], [102, -38.4, 12, Math.PI], [100, -38.8], [100, -40.8], [97.5, -42]],
      look: { hemd: '#1f2f4a', hose: '#2a2a2a', haut: '#e8b890', haar: '#e0e0e0', muetze: '#1f2f4a', modell: 'p2', art: 'mann' },
      sieh: 'Kapitän a. D. Hark Tamm. Blaue Jacke mit Goldknöpfen, weißer Bart, eine kalte Pfeife im Mundwinkel. Er geht durch sein Gildehaus wie über das Deck eines Schiffs.' },
    // Fenja wartet nicht still: Sie läuft vor dem Gildehaus auf und ab und schreibt in ihren Block.
    { id: 'fenja', x: 88.4, z: -53.4, h: -2.4, name: 'Reporterin', akt: 'fenja', wenn: 'k2brief', bis: 'k3',
      runde: [[88.4, -53.4, 9, -2.4, null, 'schreiben'], [88.3, -47.6, 7, Math.PI / 2, null, 'schreiben'], [88.5, -51, 4, 0.9]],
      look: { hemd: '#c9772e', hose: '#2a3a5a', haut: '#f0c8a0', haar: '#a03a2a', modell: 'p7', art: 'frau', toenen: { ponytail: '#e0602c', eyebrow: '#c0603a', casualsuit: '#ffc890' } },
      sieh: 'Eine junge Frau mit Notizblock und Kamera um den Hals. Rote Haare wie Hanne aus der Wache. Sie schreibt schon, bevor jemand etwas gesagt hat.' },
    // Busbahnhof
    // Das ist Rico (Tag 3). Hier kennt noch niemand seinen Namen.
    { id: 'rot2', x: BUS_HATZ.weg[0][0], z: BUS_HATZ.weg[0][1], h: -Math.PI / 2, name: 'Junge mit roter Mütze', akt: 'spur_bus', wenn: 'k2rot', bis: 'k2busweg', look: ROT_LOOK,
      sieh: 'Ein schmaler Junge mit roter Wollmütze. Er sieht sich dauernd um.' },
    { id: 'kiosk', x: -388, z: 134.7, h: 0, nah: 2.7, name: 'Frau Albers (Kiosk)', akt: 'kiosk', wenn: 'k2', mit: { ausweis: 'ausweis_kiosk' },
      look: { hemd: '#7a4f8a', hose: '#333', haut: '#f0c8a0', haar: '#c9a24a', modell: 'p7', art: 'frau' },
      sieh: 'Frau Albers vom Kiosk. Lesebrille auf der Nase, Kittelschürze, ein riesiger Schlüsselbund am Gürtel. Sie kennt jeden, der hier täglich vorbeikommt.' },
  ];
  // Schmuck ohne Hindernis: der Gartenzaun hinter dem Gildehaus, an dem der Wollfaden hängt
  const deko = [{ form: 'zaun', x: 94.6, z: -31.75, b: 9, h: 1.4, farbe: '#5a4a3a' },
    // die Schließfächer an der Wand des Busbahnhofs (Fach 12 ist in der Mitte)
    { form: 'schliessfaecher', x: FACH[0] + 0.62, z: FACH[1], b: 0.55, t: 3.2, h: 1.86, dreh: Math.PI / 2, farbe: '#8d97a1' }];
  return { dinge, leute, deko };
}

// ------------------------------------------------------------------------------------------------
// Ein Durchlauf zum Prüfen (tools/story.mjs). Wie in story.js:
// [Aktion, Ding-Nummer oder null, Antworten, true = nur ein Fehlversuch, Zusatz (z. B. { sache: 'gips' } oder { a, b } beim Kombinieren)]
// ------------------------------------------------------------------------------------------------
export const DURCHLAUF2 = [
  ['otto', null, []], ['otto', null, []], ['hanne', null, []],
  ['wendt', null, [0, 1]], ['einsteigen_hof', null, [0]],
  ['f_e_eil', null, []], ['f_e_wohin', null, []], ['z_e_bahn', null, [], false, { zone: 'ze1' }], ['z_e_klinik', null, [], false, { zone: 'ze2' }],
  ['petri', 'petri', [0], true], ['petri', 'petri', [1]], ['ladentuer', null, []],
  ['kombiniere', null, [], true, { a: 'feder', b: 'gildenbuch' }],
  ['tamm', 'tamm', [0]], ['fenja', 'fenja', [2, 1]], ['fenster_gilde', null, []], ['abdruck', null, []],
  ['mitSache', 'k2_abdruck', [], true, { sache: 'tuete' }], ['mitSache', 'k2_abdruck', [], false, { sache: 'gips' }],
  ['faden', null, []], ['mitSache', 'k2_faden', [], false, { sache: 'tuete' }],
  ['kombiniere', null, [], false, { a: 'gips', b: 'fuss' }], ['kombiniere', null, [], false, { a: 'feder2', b: 'feder' }],
  ['kombiniere', null, [], true, { a: 'register', b: 'gildenbuch' }], ['kombiniere', null, [], false, { a: 'register', b: 'verzeichnis' }],
  ['kombiniere', null, [], false, { a: 'listen', b: 'gildenbuch' }],
  ['lotte', null, []], ['mitSache', 'lotte', [], true, { sache: 'faden' }], ['z_zaun', null, [], false, { zone: 'zk2z' }], ['mitSache', 'lotte', [], false, { sache: 'faden' }],
  ['faehrte_falsch', 'k2_f1b', [], true], ['faehrte_richtig', 'k2_f1a', []], ['faehrte_richtig', 'k2_f2a', []], ['faehrte_richtig', 'k2_f3a', []],
  ['fahrschein', null, []],
  ['z_bus', null, [], false, { zone: 'zk2b' }], ['schliessfach', null, [], true], ['mitSache', 'lotte', [], false, { sache: 'faden' }],
  ['kiosk', 'kiosk', [0]], ['mitSache', 'kiosk', [], false, { sache: 'ausweis' }],
  ['f_bank', null, []],
  ['wendt', null, [1, 0, 2, 0], true],
  ['kombiniere', null, [], false, { a: 'zettel', b: 'geldband' }], ['kombiniere', null, [], false, { a: 'karte4', b: 'namen' }],
  ['wendt', null, [0, 1]],
  // Feierabend an Tag 2
  ['einsteigen_hof', null, [], true], ['spind', null, [], true], ['otto', null, []], ['harms', null, []], ['harms', null, [], true], ['spind', null, []],
  ['z_zuhause', null, [], false, { zone: 'zz' }], ['haustuer', null, []], ['z_daheim', null, [], false, { zone: 'zw' }],
  ['fernseher', null, []], ['handy', null, []], ['gitarre', null, []], ['dusche', null, []], ['bett', null, []],
];
// Die Antworten, mit denen es beim ersten Versuch klappt (für die beste Punktzahl)
export const BESTE2 = {
  'wendt:null': [[1], [1, 2, 0, 1]], 'petri:petri': [[1]], 'fenja:fenja': [[1]],
};
