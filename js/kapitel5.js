// Blaulicht über Möwenbrück – Kapitel 5 „Der fünfte Brief“ (Montag).
//
// Svea Carstens fängt an ihrem ersten Tag in der Wache an. Sie fährt mit Ben Okafor auf Möwe 9.
// Kristian (11.12.2026): „Das Polizei-Team bleibt zu zweit. Svea soll nicht Teil von Möwe 14 werden. Sie hat ihren eigenen Partner
// und Zweier-Team.“ Deshalb läuft Svea Kim nicht mehr nach: Möwe 9 hilft an diesem Tag bei den Gildenbriefen mit und steht
// an den Orten der Ermittlung schon da (Pfandhaus, Kai), wenn Möwe 14 ankommt. Wo die beiden wann stehen: k5Daten() unten.
// Wie die anderen Kapitel kennt diese Datei keine Grafik, sie spricht nur über das Werkzeug "S" mit dem Spiel.
// Alle Aktionen hier gelten nur, wenn der Merker 'k5' gesetzt ist (story.js hängt sie davor).
//
// Der Weg durch das Kapitel:
//   Zu Hause: Wecker, anziehen, Schlüssel – dann mit dem eigenen Auto zur Wache. Im Flur steht Svea in Uniform.
//   Wache: Spind, Waffenkammer. Kommissar Wendt: Vier der fünf Familien mit einem Gildenbrief sind gefunden.
//     Der fünfte Brief (Familie Ketelsen) liegt seit zwei Wochen im Pfandhaus Bruns.
//   Pfandhaus: Herr Bruns hat den Brief am Samstag einem Mann „vom Denkmalamt“ gegeben. Groß, Lederjacke, hinkt.
//     Auf dem Schalter liegt die Bescheinigung des Mannes (Spurentüte!), Svea findet einen Kassenbon vom Rostigen Anker.
//   Fallakte: Auf der Bescheinigung steht „Polizi“ – der falsche Beamte war der Große selbst.
//     Kassenbon und der Zettel „Suche Helfer für eine Nacht“: Der Rostige Anker ist sein Treffpunkt.
//   Rostiger Anker: Wirt Hinnerk erzählt vom Fischer im Ölzeug. Im Hinterzimmer liegt ein Bierdeckel: „Liegeplatz 9. Graureiher. Di 23 Uhr.“
//     Dann kommt jemand: Kim legt den Deckel zurück, versteckt sich (Stelle antippen) und hört mit. Ein junger Mann holt den Bierdeckel.
//   Beschatten (js/beschatten.js, SCHATTEN5): Kim folgt ihm unbemerkt bis zum Liegeplatz 9. Otto lässt ihn mit Absicht laufen. (An Tag 6 heißt er Malte Voss.)
//   Kai: Liegeplatz 9 ist leer. Zwischen den Planken liegt eine schwarz-weiße Feder (Spurentüte!).
//   Wache: Bericht bei Wendt. Morgen Nacht wird der Kutter beobachtet. Dann Feierabend und nach Hause.

import { WACHE_X, WACHE_Z } from './wache.js';
import { einraeumen } from './einkauf.js';
import { OTTO, KIM, WENDT, NEWS, FENJA, HANNE, SELIN, HARMS, HINWEISE, KOMBI, FAST, QUELLEN, karte, hatKarte, schluessel, haken } from './kapitel2.js';
import { AKT4, weiter4 } from './kapitel4.js';

const SVEA = 'Svea Carstens', BRUNS = 'Herr Bruns', WIRT = 'Hinnerk (Wirt)', KRUSE = 'Bäcker Kruse', FREMDER = 'Unbekannter';

// Die Sorgfalts-Punkte, die man in diesem Kapitel höchstens bekommen kann (tools/story.mjs rechnet nach).
export const MAX_PUNKTE5 = 27;

const W = (x, z) => ['wache', x, z];        // eine Stelle in der Wache (Wache-Maße, wie in wache.js)
const VOR_HAUSTUER = ['stadt', 315.2, 88.8], DEIN_PLATZ = ['stadt', 310.8, 81.3], BETT = ['wohnung', -3.1, -2.1];
const PFANDHAUS = ['stadt', -121.3, 37], ANKER = ['stadt', -63, -97];
const BEN = 'Ben Okafor';
// Wege von Svea und Ben in der Wache (Wache-Maße): vom Flur in den Besprechungsraum, später von dort durch die Hoftür zu Möwe 9
const SVEA_ZU_WENDT = [[0.5, 1.6], [0.5, -0.9], [2.2, -1.9]], BEN_ZU_WENDT = [[1.4, 2.4], [0.2, 1.4], [0.2, -0.6], [3.3, -1.3]];
const SVEA_ZUM_HOF = [[0.4, -0.6], [0.4, 6.8], [-3.2, 10.2], [-4.4, 13.2]], BEN_ZUM_HOF = [[-0.4, -0.4], [-0.4, 7.2], [-6, 10.4], [-7.6, 13.2]];
const QUITTUNG = [-115.8, 30.9], DECKEL = [-67.5, -82.5], LIEGEPLATZ = [-56, -109.5], FEDER = [-55, -110.8];


// ------------------------------------------------------------------------------------------------
// Das Hinterzimmer: drei Stellen zum Verstecken (nur die Kisten in der Ecke sind gut) und die Wege der anderen
// ------------------------------------------------------------------------------------------------
const KISTEN5 = [-65.3, -82.2], VERSTECK5 = [-64.6, -81.2], HINTER_TUER = [-65.6, -84.4], UNTER_TISCH = [-67.5, -81.4];
const KNEIPENTUER = [-63, -94.2], AM_TISCH = [-67.5, -83.75];
const HEREIN5 = [[-63, -88.4], [-66, -87.1], [-67.5, -86.1], AM_TISCH];
const OTTO_KUECHE = [[-67.5, -84.2], [-67.5, -86.2], [-66, -87.1], [-61, -87.1], [-59.4, -86.2], [-59.4, -84], [-60.6, -82.9]];
const WAGEN_WEG = [-60, -65.2, -Math.PI / 2];       // Ben fährt Möwe 14 in die Speicherstraße, damit ihn niemand vor der Kneipe sieht
// Kisten und Fässer am Weg: [x, z, Halbmesser]. Aus dieser Liste werden sie auch gebaut (k5Daten).
export const DECKUNG5 = [[-58.4, -96.7, 1.1], [-73.4, -94.9, 1.2], [-90, -95.4, 1.2], [-91.4, -87.6, 1.3], [-87.5, -110.9, 1.2], [-71.5, -110.9, 1.2]];
const VAN5 = [-84, -77, 0];                          // hier parkt der dunkle Transporter
// Der Umweg des Fremden: am Kai entlang, über die Marktstraße zum Transporter, hintenherum zurück ans Wasser und zum Liegeplatz 9
export const SCHATTEN5 = {
  wer: 'malte5', start: [-63, -96.6], deckung: DECKUNG5,
  mauern: [[-71, -95, -53, -80], [-76.2, -82.7, -74.3, -77.9], [VAN5[0] - 1.1, VAN5[1] - 2.5, VAN5[0] + 1.1, VAN5[1] + 2.5]],
  weg: [{ x: -70, z: -97.4 }, { x: -77, z: -97.6, um: 2.6 }, { x: -87.4, z: -96.6 },
    { x: -87.4, z: -88.5, id: 'geld5', sek: 7, blick: 0, tut: 'handy', text: 'Er zählt Geld: vier Fünfziger' }, { x: -87.4, z: -83.5, um: 2.8 },
    { x: -86.1, z: -79.9, id: 'van5', sek: 8, blick: 0.6, tut: 'greifen', text: 'Er klebt etwas auf das Nummernschild' }, { x: -92.5, z: -78.5 }, { x: -95, z: -82 },
    { x: -95, z: -97.4 }, { x: -92, z: -108.9 }, { x: -79, z: -108.9, um: 2.8 }, { x: -66, z: -108.9, um: 2.4 },
    { x: -59.5, z: -109.6, id: 'schritte5', sek: 7, blick: Math.PI, tut: 'zeigen', text: 'Er sieht sich den Liegeplatz genau an' }],
};

// Nichts Neues im Rucksack: Spurentüten gibt es wie immer bei der Besprechung.
export const SACHEN5 = {};

// ------------------------------------------------------------------------------------------------
// Neue Hinweis-Karten für die Fallakte. Sie kommen zu den Karten der Kapitel 2 und 3 dazu.
// ------------------------------------------------------------------------------------------------
Object.assign(HINWEISE, {
  helfer5: { titel: 'Zettel im Rostigen Anker', text: 'Am schwarzen Brett der Hafenkneipe hing: „Suche Helfer für eine Nacht. Gute Bezahlung. Keine Fragen.“ Der Wirt hat ihn der Polizei gemeldet.' },
  mann5: { titel: 'Der Mann vom Denkmalamt', text: 'Holte am Samstag den Gildenbrief der Familie Ketelsen im Pfandhaus ab. Groß, Lederjacke, zieht das rechte Bein nach. Einen Dienstausweis hat er nicht gezeigt.' },
  uhr5: { titel: 'Die Uhr der Hafenwacht', text: 'Der Mann wollte auch die silberne Taschenuhr „Für treue Dienste. Hafenwacht“ sehen. Bruns hat sie ihm nicht verkauft.' },
  bon5: { titel: 'Kassenbon', text: '„2 Grog, Freitag 22:51, Zum Rostigen Anker.“ Lag auf dem Schalter im Pfandhaus, dort, wo der Mann gestanden hat.' },
  quittung5: { titel: 'Falsche Bescheinigung', text: 'Der Mann ließ Bruns eine „Amtliche Prüfbescheinigung“ da. Kein Stempel, keine Unterschrift. Unten steht: „Bei Fragen wenden Sie sich an die Polizi.“' },
  kutter5: { titel: 'Bierdeckel aus dem Hinterzimmer', text: 'Mit Kugelschreiber auf einen Bierdeckel geschrieben: „Liegeplatz 9. Graureiher. Di 23 Uhr.“' },
  junge5: { titel: 'Der junge Mann aus dem Hinterzimmer', text: 'Höchstens zwanzig. Er hat den Bierdeckel geholt und telefoniert: „Morgen um elf, Licht aus.“ Danach ist er zum Liegeplatz 9 gegangen.' },
  geld5: { titel: 'Vier Fünfziger', text: 'Der junge Mann hat unterwegs Geld gezählt: zweihundert Euro. Viel Geld für eine einzige Nacht.' },
  van5: { titel: 'Der dunkle Transporter', text: 'Er parkt in der Marktstraße. Der junge Mann hat Buchstaben auf das Nummernschild geklebt. Von Weitem war nicht zu lesen, welche.' },
  schritte5: { titel: 'Neun große Schritte', text: 'Am Liegeplatz 9 hat er die Kaimauer abgemessen und genickt. Neun Schritte: So viel Platz braucht ein Transporter, der hier wenden will.' },
  feder5: { titel: 'Feder am Liegeplatz 9', text: 'Schwarz und weiß, die Spitze schimmert grünlich. Keine Möwenfeder. Sie lag zwischen den Planken am leeren Liegeplatz.' },
  falsch5: { titel: '★ Der falsche Beamte ist der Große', text: 'Auf der Bescheinigung steht „Polizi“, derselbe Fehler wie auf dem Zettel am Archiv. Der Mann vom Denkmalamt war der Große selbst.', schluss: true },
  treffpunkt5: { titel: '★ Treffpunkt Rostiger Anker', text: 'Freitagabend zwei Grog im Rostigen Anker, und dort hängt auch sein Zettel. In der Hafenkneipe trifft der Große seine Helfer.', schluss: true },
});
Object.assign(KOMBI, {
  'quittung5+zettel2': { neu: 'falsch5', punkte: 2, sag: [KIM, 'Polizi! Da steht es wieder. Derselbe Fehler wie auf dem Zettel am Archiv. Der Mann vom Denkmalamt war der Große selbst.'] },
  'bon5+helfer5': { neu: 'treffpunkt5', punkte: 2, sag: [SVEA, 'Freitagabend, zwei Grog im Rostigen Anker. Da, wo er auch seinen Zettel aufgehängt hat. Das ist sein Treffpunkt, Kim.'] },
});
Object.assign(FAST, {
  'bon5+mann5': 'Der Mann und sein Grog, ja. Aber wo im Rostigen Anker haben wir schon einmal etwas gefunden? Denk an den Zettel, den Wendt heute früh erwähnt hat.',
  'helfer5+mann5': 'Groß, hinkt, Lederjacke … das wussten wir schon. Die Frage ist: Wo trifft er seine Helfer?',
  'mann5+uhr5': 'Die Uhr ist ihm wichtig. Warum, wissen wir noch nicht. Heute bringt sie uns nicht weiter.',
});
for (const [k, v] of Object.entries(KOMBI)) QUELLEN[v.neu] = k.split('+');

// Die Fallakte (📓) an Tag 5
export function akte5(S) {
  const fragen = [
    ['Besprechung bei Kommissar Wendt', S.hat('k5brief')],
    ['Pfandhaus Bruns: Wo ist der fünfte Gildenbrief?', S.hat('k5bruns')],
    ['Wer war der Mann vom Denkmalamt?', hatKarte(S, 'falsch5')],
    ['Wo trifft der Große seine Helfer?', hatKarte(S, 'treffpunkt5')],
    ['Was hat er als Nächstes vor?', S.hat('k5deckel')],
    ['Wer holt den Bierdeckel ab?', S.hat('k5beschattet')],
    ['Liegeplatz 9 ansehen', S.hat('k5feder')],
    ['Bericht bei Kommissar Wendt', S.hat('k5fertig')],
  ].map(([text, fertig]) => ({ text, fertig }));
  const karten = Object.keys(HINWEISE).filter(id => hatKarte(S, id)).map(id => ({ id, ...HINWEISE[id] }));
  return { fall: 'Fall „Die Feder“ – Tag 5: der fünfte Brief', fragen, karten };
}

// Otto hilft in zwei Stufen: [Merker, Wink, genauer Weg, Wegweiser]
const TIPPS5 = [
  ['k5brief', 'Wendt wartet. Und montags wartet er besonders ungern.', 'Besprechungsraum: die Tür in der Mitte vom Flur.', W(0, -6)],
  ['k5bruns', 'Ein Pfandhaus. Da landet, was jemand schnell zu Geld machen will. Oder sicher aufheben.', 'Das Pfandhaus Bruns steht in der Altstadt am Rosmaringang. Über der Tür hängen drei goldene Kugeln. Herr Bruns steht hinter dem Schalter.', PFANDHAUS],
  ['k5quittung', 'Das Blatt auf dem Schalter. Das nehmen wir mit.', 'Die Bescheinigung liegt auf dem Schalter im Pfandhaus. Tasche (🎒), Spurentüten, „Benutzen mit …“, dann auf das Blatt tippen.', ['stadt', QUITTUNG[0], QUITTUNG[1] + 1.4]],
  ['h_falsch5', 'Lies die Bescheinigung noch einmal. So schreibt bei uns kein Amt.', 'Fallakte (📓), Kombinieren: die Bescheinigung aus dem Pfandhaus mit dem Zettel von der Archivtür.', null],
  ['h_treffpunkt5', 'Zwei Grog am Freitagabend. Wo haben wir diesen Namen heute schon einmal gehört?', 'Fallakte (📓), Kombinieren: den Kassenbon mit dem Zettel aus dem Rostigen Anker.', null],
  ['k5wirt', 'Hinnerk weiß, wer bei ihm Grog trinkt.', 'Der Rostige Anker liegt unten am Kai. Hinnerk steht hinter dem Tresen.', ANKER],
  ['k5deckel', 'Im Hinterzimmer. Vielleicht hat der Große etwas liegen lassen.', 'Das Hinterzimmer liegt hinten links in der Kneipe. Auf dem Kartentisch liegt ein Bierdeckel.', ['stadt', DECKEL[0], DECKEL[1] - 1.5]],
  ['k5beschattet', 'Nicht herumstehen, Kim. Such dir etwas, das zwischen dir und dem Tisch steht.', 'Die Bierkisten in der Ecke vom Hinterzimmer. Tippe sie an und mach dich klein.', ['stadt', ...VERSTECK5]],
  ['k5liege', 'Liegeplatz 9. Sehen wir ihn uns an, solange es hell ist.', 'Liegeplatz 9 ist am Steg vor dem Rostigen Anker. Geh bis an die Kante vom Kai.', ['stadt', ...LIEGEPLATZ]],
  ['k5feder', 'Da liegt etwas zwischen den Planken.', 'Am Rand vom Liegeplatz liegt eine Feder. Tasche (🎒), Spurentüten, „Benutzen mit …“, dann auf die Feder tippen.', ['stadt', ...FEDER]],
  ['k5fertig', 'Jetzt haben wir etwas für Wendt.', 'Fahr zur Wache. Wendt sitzt im Besprechungsraum.', W(0, -6)],
];
function offenerTipp(S) {
  for (const t of TIPPS5) {
    if (S.hat(t[0])) continue;
    if (t[0] === 'k5quittung' && !S.hat('k5bruns')) continue;
    if (t[0] === 'h_falsch5' && !S.hat('k5quittung')) continue;
    if (t[0] === 'h_treffpunkt5' && !S.hat('k5bruns')) continue;
    if (t[0] === 'k5wirt' && !hatKarte(S, 'treffpunkt5')) continue;
    return t;
  }
  return null;
}
const ZIELE5 = {
  k5brief: ['Geh zu Kommissar Wendt in den Besprechungsraum', W(0, -6)],
  k5bruns: ['Fahr zum Pfandhaus Bruns in der Altstadt und sprich mit Herrn Bruns', null],
  k5quittung: ['Sichere die Bescheinigung auf dem Schalter', null],
  h_falsch5: ['Vergleiche die Bescheinigung in der Fallakte (📓 → Kombinieren)', null],
  h_treffpunkt5: ['Wo war der Mann am Freitagabend? Kombiniere in der Fallakte (📓)', null],
  k5wirt: ['Fahr zum Rostigen Anker am Kai und sprich mit dem Wirt', null],
  k5deckel: ['Sieh dich im Hinterzimmer der Kneipe um', null],
  k5beschattet: ['Da kommt jemand! Such dir im Hinterzimmer ein Versteck und tippe es an', null],
  k5liege: ['Sieh dir Liegeplatz 9 am Kai an', null],
  k5feder: ['Am Liegeplatz liegt etwas. Sieh es dir an – und sichere es', null],
  k5fertig: ['Berichte Kommissar Wendt in der Wache. Euer Wagen steht hinter der Kneipe in der Speicherstraße', W(0, -6)],
};

// Was ist als Nächstes dran? (Das Ziel oben im Bild.) Vor Kapitel 5 gilt weiter das Ziel von Tag 4.
export function weiter5(S) {
  if (!S.hat('k5')) return weiter4(S);
  if (S.hat('k5bett')) return S.ziel('Tag 5 geschafft!', null);
  if (S.hat('k5schicht')) {
    if (S.hat('k5daheim')) return S.ziel('Geh ins Bett', BETT);
    if (S.hat('k5um')) return S.ziel('Dein Auto steht auf dem Parkplatz hinter der Wache. Fahr nach Hause: Fleetufer 7, Parkplatz 2 vor dem Haus', DEIN_PLATZ);
    if (S.hat('k5waffeAb')) return S.ziel('Bring deine Ausrüstung in den Spind und zieh dich um', W(-12.2, -6));
    return S.ziel('Gib deine Dienstwaffe bei Harms in der Waffenkammer ab', W(-12.8, 3));
  }
  if (!S.hat('k5wach')) return S.ziel('Mach den Wecker aus', ['wohnung', -3.12, -2.85]);
  if (!S.hat('k5an')) return S.ziel('Zieh dich an (duschen und frühstücken darfst du auch)', ['wohnung', -3.95, -0.3]);
  if (!S.hat('k5bereit')) return S.ziel('Nimm Ausweis und Autoschlüssel vom Schlüsselbrett', ['wohnung', 0.6, 3.2]);
  if (!S.hat('k5raus')) return S.ziel('Geh die Treppe hinunter und durch die Haustür hinaus', VOR_HAUSTUER);
  if (!S.hat('k5dienst')) return S.ziel('Fahr mit deinem Auto zur Polizeiwache Am Deich. Der Parkplatz ist hinter dem Haus.', ['wache', 18, 26.6]);
  if (!S.hat('k5spind')) return S.ziel('Zieh dich am Spind um', W(-12.2, -6));
  if (!S.hat('k5waffe')) return S.ziel('Hol deine Dienstwaffe bei Harms', W(-12.8, 3));
  const t = offenerTipp(S);
  if (!t) return S.ziel('Sprich mit Otto', null);
  const [text, wo] = ZIELE5[t[0]] || ['Sprich mit Otto', null];
  S.ziel(text, S.hat('tipp2_' + t[0]) ? t[3] : wo);
}
haken.weiter = weiter5;

const abends = S => S.hat('k5daheim');
const SPAET = 'Es ist spät. Morgen Nacht wird es noch später. Ab ins Bett.';

// ------------------------------------------------------------------------------------------------
// Der Anfang: Montagmorgen, im Bett. (Kommt nach dem Schluss-Bildschirm von Tag 4 – oder beim Laden eines Stands von dort.)
// ------------------------------------------------------------------------------------------------
export async function beginn(S) {
  if (S.hat('k5')) return;
  S.flag('k5', true);
  S.licht('frueh'); S.uhr('05:10'); S.wetter();
  S.kleidung('schlaf'); S.liegen();
  await S.sag('', 'Kapitel 5 – Der fünfte Brief');
  await S.sag('', 'Montag, 5:10 Uhr. Das Wochenende war ruhig. Zu ruhig. Irgendwo in Möwenbrück fährt ein Transporter herum, und darin liegt eine Liste mit fünf Adressen.');
  await S.sag('', 'Und heute fängt jemand in der Wache an, den du schon kennst. Du stehst ein bisschen schneller auf als sonst.');
  await S.kalender();       // der Kalender zeigt: Montag, 12. Oktober. Freitag bis Sonntag sind vorbei
  weiter5(S);
  S.speichern();
}

// ------------------------------------------------------------------------------------------------
// Alle Stellen von Kapitel 5. Steht hier eine Stelle mit demselben Namen wie in einem älteren Kapitel,
// gilt ab Kapitel 5 diese hier.
// ------------------------------------------------------------------------------------------------
const FUNK_TIPP = 'Runter! Er hat etwas gemerkt. Jetzt ist er vorsichtig.';
// Kim sitzt hinter den Kisten: Der Fremde kommt herein, holt den Bierdeckel und geht. Danach folgt Kim ihm. (Läuft in einem Zug, gespeichert wird danach.)
async function lauschen(S) {
  S.flag('k5lausch', true);
  S.ziel('Bleib unten und hör zu', null);
  await S.geh(VERSTECK5[0], VERSTECK5[1], -2.3);
  S.tu('hocken', { hoch: 0.5 });
  S.flag('k5malte', true);
  const kommt = S.fuehre('malte5', HEREIN5, { tempo: 1.7 });
  await S.sag('', 'Schritte auf den Dielen. Schnell und leicht. Kein Hinken. Das ist nicht der Große.');
  await kommt;
  S.tu('greifen', { wer: 'malte5', hoch: 0.8, weit: 0.5 });
  await S.sag('', 'Durch den Spalt zwischen den Kisten siehst du einen jungen Mann, höchstens zwanzig. Er hebt das Glas hoch und zieht den Bierdeckel heraus.');
  S.flag('k5deckelweg', true);
  S.tu('handy', { wer: 'malte5' });
  await S.sag(FREMDER, 'Ich bin’s. Ja, ich habe ihn. Lag noch unter dem Glas. Nein, hier war keiner.');
  await S.sag(FREMDER, 'Morgen um elf, Licht aus. Habe ich verstanden. Ich sehe mir den Platz jetzt noch einmal an. Ja doch! Ich passe auf, dass mir keiner folgt.');
  S.lass('malte5');
  karte(S, 'junge5');
  const geht = S.fuehre('malte5', [...HEREIN5.slice(0, -1).reverse(), KNEIPENTUER, [SCHATTEN5.weg[0].x, SCHATTEN5.weg[0].z]], { tempo: 2.1 });
  await S.sag(OTTO, 'Ich habe alles gehört, Kim. Hinterher! Ich bleibe in der Küche. Zwei Uniformen auf der Straße sind eine zu viel.');
  await S.sag(OTTO, 'Halt Abstand. Bleibt er stehen, dreht er sich gleich um. Dann musst du hinter etwas sein.');
  S.lass();
  await geht;
  S.stelleKim(SCHATTEN5.start[0], SCHATTEN5.start[1], -Math.PI / 2);
  return beschatten(S);
}
export const gefolgt5 = beweise => beweise.some(id => id === 'geld5' || id === 'van5');
async function beschatten(S) {
  S.uhr('11:00');
  S.ziel('Folge dem Fremden. Er darf dich nicht bemerken!', null);
  const erg = await S.beschatte(SCHATTEN5, { bemerkt: 'Der Fremde: „Ist da wer?“', tipp: 'Otto über Funk: „' + FUNK_TIPP + '“' });
  for (const id of erg.beweise) karte(S, id);
  if (erg.beweise.length) S.punkte(erg.beweise.length, erg.beweise.length === 1 ? 'Einen Hinweis beobachtet' : erg.beweise.length + ' Hinweise beobachtet');
  // Wer nur vor der Kneipe stehen bleibt, sieht ihn am Ende auch am Liegeplatz. Gefolgt ist ihm nur, wer einen der ersten beiden Hinweise gesehen hat.
  if (!erg.entdeckt && gefolgt5(erg.beweise)) { S.punkte(2, 'Unbemerkt beschattet'); S.orden('schatten5'); }
  if (erg.beweise.length === 3) S.orden('nase5');
  S.schau(SCHATTEN5.weg.at(-1).x, SCHATTEN5.weg.at(-1).z);
  let a;
  for (;;) {
    a = await S.wahl(OTTO, 'Da steht er am Liegeplatz 9. Ganz allein. Was machen wir mit ihm, Kim?', [
      'Festnehmen! Jetzt haben wir ihn.',
      'Laufen lassen. Morgen Nacht führt er uns zum Großen.',
      'Hingehen und fragen, was er hier will.',
    ]);
    if (a === 1) break;
    S.flag('k5lauf_f');
    if (a === 0) await S.sag(OTTO, 'Wofür? Er hat einen Bierdeckel geholt. Und wenn er heute Abend nicht nach Hause kommt, bleibt der Große morgen weg.');
    else await S.sag(OTTO, 'Dann weiß er, dass wir es wissen. Und der Große weiß es fünf Minuten später.');
  }
  if (!S.hat('k5lauf_f')) S.punkte(2, 'Den kleinen Fisch schwimmen lassen');
  // Der Fremde geht nach Osten davon und verschwindet hinter den Speichern
  S.fuehre('malte5', [[-50, -108], [-30, -99], [-15.5, -96.6], [-14.5, -84]], { tempo: 2.2 }).then?.(() => S.flag('k5mweg', true));
  await S.sag(OTTO, 'Genau. Das ist das Schwerste an unserem Beruf: jemanden gehen lassen, den man schon hat.');
  S.flag('k5beschattet', true);
  S.fuehre('otto', [[-59.4, -84], [-59.4, -86.2], [-61.5, -88.4], [-63, -91], [-63, -97], [-55.2, -108]], { tempo: 3.4, los: true });
  // Möwe 9 kommt von Westen dazu
  S.fuehre('svea', [[-75, -101], [-57.8, -108.3]], { tempo: 3, von: [-112, -100] }); S.fuehre('okafor5', [[-76, -99.6], [-59.6, -106.6]], { tempo: 2.8, von: [-114, -98.6] });
  await S.sag(BEN, 'Möwe 9 kommt zu Fuß zu euch an den Kai. Svea hat unterwegs schon drei Falschparker gezählt.');
  S.notiz('Im Rostigen Anker hat ein junger Mann den Bierdeckel abgeholt. Wir haben ihn bis zum Liegeplatz 9 beschattet und dann mit Absicht laufen lassen.');
  weiter5(S); S.speichern();
}
// Ein gespeichertes Spiel wird geladen: Wer mitten im Lauschen oder Beschatten aufgehört hat, sucht sich noch einmal ein Versteck.
export function lage5(S) {
  if (S.hat('k5beschattet')) return S.flag('k5mweg');
  if (!S.hat('k5schritte')) return;
  for (const m of ['k5lausch', 'k5malte', 'k5deckelweg']) S.vergiss(m);
  S.stelleKim(DECKEL[0], DECKEL[1] - 1.6, 0); weiter5(S);
}

export const AKT5 = {
  // ---------------------------------------------------------------- Zu Hause am Morgen
  async wecker(S) {
    if (S.hat('k5wach')) return S.hinweis(abends(S) ? 'Der Wecker steht auf 5:10 Uhr. Morgen darfst du länger schlafen. Dafür wird die Nacht lang.' : 'Der Wecker ist aus.');
    const hand = S.weckerAus();
    await S.sag('', 'Der Wecker hat noch nicht richtig angefangen, da hast du ihn schon aus. Auf dem Handy leuchtet eine Nachricht.');
    await hand;
    S.flag('k5wach');
    await S.aufstehen();
    // Wer das Aufstehen schon kennt, darf es überspringen
    if (await S.wahl(KIM, 'Wie fängt dein Montag an?', ['Ganz in Ruhe, wie immer.', 'Schnell! Anziehen, Schlüssel, raus.']) === 1) {
      S.flag('k5an'); S.flag('k5bereit'); S.gib('ausweis'); S.gib('privatschluessel');
      await S.umziehen('zivil');
      S.stelleKim(VOR_HAUSTUER[1], VOR_HAUSTUER[2], -Math.PI / 2);
    }
    weiter5(S); S.speichern();
  },
  async dusche(S) {
    if (abends(S)) return S.hinweis(SPAET);
    if (!S.hat('k5wach') || S.hat('k5raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k5an')) return S.hinweis('Du bist schon angezogen.');
    if (S.hat('k5dusche')) return S.hinweis('Du bist schon sauber.');
    const d = S.duschen();
    await S.sag('', 'Heiß und lange. Der blaue Fleck an der Schulter ist weg. Vom Archiv ist nur noch die Erinnerung an ein Dach im Dunkeln übrig.');
    await d;
    S.flag('k5dusche');
  },
  async waschbecken(S) {
    if (abends(S)) { S.tu('zaehne', { dauer: 3 }); return S.hinweis('Zähne putzen. Dann ins Bett.'); }
    if (!S.hat('k5wach') || S.hat('k5raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k5zaehne')) return S.hinweis('Deine Zähne sind geputzt.');
    S.flag('k5zaehne');
    S.tu('zaehne');
    await S.sag('', 'Zähne putzen, Haare zurecht. Zweimal. Du sagst dir, dass das am Montag immer so ist.');
  },
  async kleiderschrank(S) {
    if (abends(S)) return S.hinweis(SPAET);
    if (!S.hat('k5wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k5an')) return S.hinweis('Du bist schon angezogen.');
    await S.schrank('kleiderschrank');
    S.tu('greifen', { hoch: 1.45, beide: true, weit: 0.6 });
    await S.sag('', 'Jeans, ein frisches T-Shirt, der rote Pulli. Die Uniform hängt in der Wache im Spind.');
    await S.umziehen('zivil');
    S.schrank('kleiderschrank', false);
    S.flag('k5an');
    weiter5(S); S.speichern();
  },
  async kuehlschrank(S) {
    if (await einraeumen(S)) return;
    if (abends(S)) return S.hinweis(SPAET);
    if (!S.hat('k5wach') || S.hat('k5raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k5essen')) return S.hinweis('Du bist satt.');
    S.flag('k5essen');
    S.tu('greifen', { hoch: 1.0, weit: 0.6 });
    await S.sag('', 'Im Kühlschrank liegt noch eine Zimtschnecke von Jans Geburtstag. Die hat Meike dir in einer Serviette mitgegeben.');
    S.tu('essen');
    await S.sag('', 'Sie ist ein bisschen trocken. Sie ist trotzdem die beste Zimtschnecke der Woche.');
  },
  async kaffee(S) {
    if (abends(S)) return S.hinweis('Kaffee? Um diese Zeit? Lieber nicht.');
    if (!S.hat('k5wach') || S.hat('k5raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k5kaffee')) return S.hinweis('Ein Kaffee reicht. Bei Hanne gibt es später noch einen.');
    S.flag('k5kaffee');
    await S.tu('greifen', { hoch: 1.0, weit: 0.6, dauer: 1.4 });
    S.tu('trinken');
    await S.sag('', 'Die Maschine gurgelt. Draußen wird der Himmel über dem Fleet langsam grau.');
  },
  async handy(S) {
    if (abends(S)) return S.hinweis('Keine neuen Nachrichten. Svea hat sich schon gemeldet.');
    if (!S.hat('k5wach') || S.hat('k5raus')) return S.hinweis('Keine neuen Nachrichten.');
    if (S.hat('k5handy')) return S.hinweis('Keine neuen Nachrichten.');
    S.flag('k5handy');
    S.tu('handy');
    await S.sag('', 'Eine Nachricht von Svea, abgeschickt um 4:50 Uhr: Erster Tag. Ich habe drei Wecker gestellt. Zwei davon hätte ich nicht gebraucht. S.');
  },
  async fernseher(S) {
    if (abends(S)) return S.hinweis(SPAET);
    if (!S.hat('k5wach') || S.hat('k5raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k5tv')) return S.hinweis('Jetzt läuft der Wetterbericht: Morgendunst, später Wolken. Am Dienstagabend Nebel an der Küste.');
    S.flag('k5tv');
    await S.tu('zeigen', { dauer: 0.6 });
    await S.sag(NEWS, 'Möwenbrück. Nach dem Einbruch im Stadtarchiv sitzt ein junger Mann in Untersuchungshaft. Sein Komplize ist weiter auf der Flucht. Die Polizei bittet um Hinweise auf einen großen Mann, der das rechte Bein nachzieht.');
    S.tu('zeigen');
  },
  async gitarre(S) {
    if (abends(S)) return S.hinweis('Nicht mehr heute. Frau Ohlsen schläft schon.');
    if (!S.hat('k5wach') || S.hat('k5raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k5gitarre')) return S.hinweis('Einmal reicht. Frau Ohlsen hat schon geklopft.');
    S.flag('k5gitarre');
    S.tu('gitarre');
    await S.sag('', 'Du spielst das Lied vom Kai, ganz leise. Von unten klopft es nicht. Frau Ohlsen hört vielleicht sogar zu.');
  },
  async schluesselbrett(S) {
    if (abends(S)) return S.hinweis('Der Schlüssel hängt am Brett. Morgen brauchst du ihn erst am Abend.');
    if (S.hat('k5bereit')) return S.hinweis('Ausweis und Schlüssel hast du schon.');
    if (!S.hat('k5an')) return S.hinweis('Erst anziehen. Im Schlafanzug fährt niemand zum Dienst.');
    S.gib('ausweis'); S.gib('privatschluessel');
    await S.tu('greifen', { hoch: 1.2, weit: 0.5, dauer: 1 });
    S.tu('ausweis');
    await S.sag('', 'Dienstausweis, Autoschlüssel. Eine neue Woche.');
    S.flag('k5bereit');
    weiter5(S); S.speichern();
  },
  async wohnungstuer(S) {
    if (abends(S)) return S.hinweis('Für heute bleibst du drinnen. Ab ins Bett!');
    if (!S.hat('k5bereit')) return S.hinweis('Noch nicht! Erst anziehen und Ausweis und Schlüssel vom Brett nehmen.');
    return S.hinweis('Die Tür ist offen. Geh die Treppe hinunter und durch die Haustür hinaus.');
  },
  async haustuer(S) {
    if (S.hat('k5daheim')) return S.hinweis('Für heute bleibst du drinnen.');
    if (S.hat('k5um')) return S.hinweis('Die Haustür ist offen. Geh hinein und die Treppe hinauf in den zweiten Stock.');
    if (S.hat('k5dienst')) return S.sag('', 'Fleetufer 7, deine Haustür. Aber du bist im Dienst.');
    return S.hinweis('Die Haustür ist offen.');
  },
  // Morgens vor die Haustür treten
  async z_raus5(S) {
    S.flag('k5raus'); S.uhr('05:40'); S.licht('abend');
    await S.sag('', 'Über dem Fleet hängt Dunst, und es riecht nach Diesel und Salz. Auf dem Parkplatz sitzt eine Möwe auf deinem Dach und denkt nicht daran, Platz zu machen.');
    weiter5(S); S.speichern();
  },

  // ---------------------------------------------------------------- Wache am Morgen: Svea fängt an
  async dienstbeginn5(S) {
    if (S.hat('k5dienst')) return;
    S.flag('k5dienst'); S.licht('tag'); S.uhr('06:00');
    S.bild('k5_dienstplan');
    await S.sag('', 'Im Flur steht jemand in einer nagelneuen Uniform und liest sehr gründlich den Dienstplan. Blonder Pferdeschwanz.');
    S.bild();
    await S.sag(SVEA, 'Kim. Na so was. Dem Wind nach, und schon bin ich hier.');
    await S.sag(OTTO, 'Polizeikommissarin Carstens fährt ab heute mit Okafor auf Möwe 9. Bei den Gildenbriefen helfen die beiden uns.');
    await S.sag(OTTO, 'Ihr kennt euch schon? Dann spare ich mir die Rede. Umziehen, Waffe holen. Wendt hat Neuigkeiten.');
    // Svea und Ben gehen schon einmal in den Besprechungsraum (dort stehen sie ab dem Merker k5spind, siehe k5Daten)
    S.fuehre('svea', SVEA_ZU_WENDT); S.fuehre('okafor5', BEN_ZU_WENDT);
    weiter5(S); S.speichern();
  },
  async otto(S) {
    if (S.hat('k5schicht')) return S.sag(OTTO, 'Geh nach Hause, Kim. Und schlaf morgen aus. Um elf in der Nacht will ich dich wach haben.');
    if (!S.hat('k5dienst')) return AKT5.dienstbeginn5(S);
    if (!S.hat('k5spind') || !S.hat('k5waffe')) return S.sag(OTTO, 'Erst Spind und Waffenkammer, Kim. Ich warte hier.');
    const t = offenerTipp(S);
    if (!t) return S.sag(OTTO, 'Gute Arbeit bis hierher, Kim.');
    if (!S.hat('tipp1_' + t[0])) { S.flag('tipp1_' + t[0]); return S.sag(OTTO, t[1]); }
    S.flag('tipp2_' + t[0]);
    await S.sag(OTTO, t[2]);
    weiter5(S);
  },
  async svea5(S) {
    if (!S.hat('k5dienst')) return AKT5.dienstbeginn5(S);
    if (S.hat('k5schicht')) return S.sag(SVEA, 'Mein erster Tag, und ich habe schon eine Feder in einer Spurentüte. Bis morgen, Kim. Um elf am Kai. Ich bringe Kaffee mit.');
    if (!S.hat('k5waffe')) return S.sag(SVEA, 'Ich habe meine Waffe schon. Harms hat mir zehn Minuten lang erklärt, dass er sie persönlich zurückhaben will.');
    if (!S.hat('k5brief')) return S.sag(SVEA, 'Wendt hat mich vorhin angesehen, als wäre ich ein Aktenzeichen. Ist der immer so?');
    if (!S.hat('k5bruns')) return S.sag(SVEA, 'Ein Pfandhaus. Meine Oma hat da einmal ihren Ring hingebracht, als das Geld knapp war. Und ihn nach einem Monat wieder abgeholt. Sie hat nie darüber geredet.');
    if (!hatKarte(S, 'treffpunkt5')) return S.sag(SVEA, 'Der Kassenbon. Zwei Grog, Freitagabend. Wer trinkt zwei Grog allein? Der hat auf jemanden gewartet.');
    if (!S.hat('k5feder')) return S.sag(SVEA, 'Hafenkneipen kenne ich aus Kiel. Wenn der Wirt redet, dann nur, wenn man ihn nicht drängt.');
    return S.sag(SVEA, 'Eine Feder zwischen den Planken. Das ist kein Zufall, Kim. Der will, dass wir sie finden.');
  },
  async spind(S) {
    if (!S.hat('k5dienst')) return S.hinweis('Otto wartet vorn im Flur. Sag ihm erst Guten Morgen.');
    if (!S.hat('k5spind')) {       // morgens: Uniform an, Ausrüstung an den Gürtel
      S.klang('schloss'); await S.oeffne('spind');
      S.tu('greifen', { hoch: 1.35, weit: 0.5, beide: true });
      await S.sag('', 'Vier, eins, sieben, zwei. Uniform, Weste, Funkgerät, Handschellen, Pfefferspray, Taschenlampe. Am Spind neben deinem klebt seit heute ein neues Namensschild: Carstens.');
      for (const s of ['funk', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel']) S.gib(s);
      S.lass(); await S.umziehen('dienst');
      S.flag('k5spind'); S.uhr('06:10');
      await S.oeffne('spind', false);
      weiter5(S); S.speichern();
      return;
    }
    if (!S.hat('k5schicht')) return S.sag('', 'Dein Spind. Den Zeitungsartikel innen an der Tür hat jemand abgenommen. Stattdessen klebt dort ein Zettel: Willkommen zurück im Dienst. H.');
    if (S.hat('k5um')) return S.hinweis('Dein Spind ist abgeschlossen. Ab nach Hause!');
    if (!S.hat('k5waffeAb')) return S.sag('', 'Erst die Pistole. Die kommt nicht in den Spind, die kommt zu Harms in die Waffenkammer.');
    S.klang('schloss'); await S.oeffne('spind');
    S.tu('greifen', { hoch: 1.35, weit: 0.5, beide: true });
    await S.sag('', 'Funkgerät, Handschellen, Pfefferspray, Taschenlampe: alles zurück an seinen Platz. Die Uniform kommt auf den Bügel. Morgen Nacht bleibt sie dort: Am Kai seid ihr in Zivil.');
    for (const s of ['funk', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel', 'tuete']) S.nimm(s);
    S.gib('privatschluessel');
    S.parkeStreife();
    S.lass(); await S.umziehen('zivil');
    S.flag('k5um'); S.uhr('17:50');
    await S.oeffne('spind', false);
    weiter5(S); S.speichern();
  },
  async harms(S) {
    if (!S.hat('k5spind')) return S.sag(HARMS, 'Erst die Uniform, Berger. In Jeans bekommt bei mir niemand eine Waffe.');
    if (!S.hat('k5waffe')) {
      await S.oeffne('waffenschrank');
      S.tu('greifen', { wer: 'harms', hoch: 1.05, dauer: 0 });
      await S.sag(HARMS, 'Morgen, Berger. MB-0417. Die Neue war schon da, um Viertel vor sechs. Sie hat mir zugehört, bis ich fertig war. Das hat seit Jahren keiner gemacht.');
      S.lass('harms');
      await S.tu('greifen', { hoch: 1.05, dauer: 1.1 });
      S.lass(); S.zeig('wegstecken');
      S.klang('schloss'); await S.oeffne('waffenschrank', false);
      S.gib('pistole'); S.flag('k5waffe'); S.uhr('06:20');
      weiter5(S); S.speichern();
      return;
    }
    if (!S.hat('k5schicht')) return S.sag(HARMS, 'Die Waffe bleibt im Holster, Berger. Am besten den ganzen Tag.');
    if (S.hat('k5waffeAb')) return S.sag(HARMS, 'Gute Nacht, Berger. Morgen liegt sie wieder für Sie bereit. Ich habe gehört, es wird spät.');
    await S.sag(HARMS, 'Pünktlich, Berger. So mag ich das. Zeigen Sie her.');
    S.tu('greifen', { hoch: 1.05, dauer: 0 });
    await S.sag('', 'Magazin heraus, Lauf prüfen, sichern, Griff voran. Kein Schuss fehlt.');
    S.lass(); await S.oeffne('waffenschrank');
    S.tu('schreiben');
    await S.sag(HARMS, 'Vollzählig. Unterschrift hier. Und sagen Sie der Neuen, dass sie ihre auch persönlich abgeben soll. Nicht über Brandl.');
    S.klang('schloss'); await S.oeffne('waffenschrank', false);
    S.nimm('pistole'); S.flag('k5waffeAb'); S.uhr('17:40');
    weiter5(S); S.speichern();
  },
  async hanne(S) {
    if (S.hat('k5hanne')) return S.sag(HANNE, 'Na, Kim? Kaffee? Bei mir erfährst du mehr als in jeder Akte.');
    S.flag('k5hanne');
    await S.sag(HANNE, 'Kim! Hast du die Neue gesehen? Die hat mir einen Kuchen mitgebracht. Am ersten Tag! Einen Butterkuchen aus Kiel, im Zug auf dem Schoß.');
    await S.sag(HANNE, 'Die bleibt. Das sage ich dir. Ich irre mich bei so etwas nie.');
  },
  async selin(S) { await S.sag(SELIN, 'Guten Morgen, Berger. Carstens kommt aus Kiel und hat das beste Zeugnis ihres Jahrgangs. Zeigen Sie ihr, wie Möwenbrück funktioniert. Und nicht, wie man in die Zeitung kommt.'); },
  async lotte(S) {
    S.klang('hund');
    if (S.hat('k5lotte')) return S.hinweis('Lotte döst. Ein Ohr zeigt in Sveas Richtung.');
    S.flag('k5lotte');
    S.bild('k5_lotte_svea');
    await S.sag('', 'Lotte steht auf, schnuppert lange an Sveas Stiefeln und legt sich dann zufrieden wieder hin. Svea ist aufgenommen.');
  },
  async einsteigen_hof(S) {
    if (S.hat('k5schicht')) return S.hinweis('Feierabend. Möwe 14 bleibt heute auf dem Hof.');
    if (!S.hat('k5waffe')) return S.hinweis('Erst umziehen und die Waffe holen.');
    S.auto(true);
    return AKT5.eingestiegen(S);
  },
  // Beim ersten Einsteigen: Svea sitzt hinten
  async eingestiegen(S) {
    if (S.hat('k5feder')) S.flag('k5zurueck');       // nach dem Kai: Möwe 9 fährt auch zurück zur Wache (dort stehen Svea und Ben dann bei Wendt)
    if (!S.hat('k5brief') || S.hat('k5fahrt1') || S.hat('k5schicht')) return;
    S.flag('k5fahrt1');
    S.bild('k5_brotdose');
    await S.sag('', 'Otto steigt ein. Auf seinem Schoß liegt die Brotdose. Der Zettel heute: „Sei nett zu der Neuen. G.“');
    await S.sag(OTTO, 'Möwe 9 ist schon vom Hof. Okafor fährt, als hätte er es eilig. Hat er nie. Wetten, die beiden stehen vor uns am Pfandhaus?');
  },
  async baecker(S) {
    if (!S.hat('k5dienst') || S.hat('k5schicht')) return S.sag(KRUSE, 'Moin! Zimtschnecken sind gleich fertig. Heute gibt es keine Ausnahme vor sechs.');
    return S.sag(KRUSE, 'Wieder in Uniform? Dann ist der freie Tag wohl vorbei. Grüß Jan von mir.');
  },
  async fenja(S) {
    if (S.hat('k5fenja')) return S.sag(FENJA, 'Ich frage nicht, was ihr heute vorhabt. Aber ich sehe es euch an.');
    S.flag('k5fenja');
    await S.sag(FENJA, 'Möwe 9 hat eine Neue, habe ich gehört! Wer ist sie?');
    await S.sag(OTTO, 'Die Neue hat einen Namen und keinen Kommentar, Frau Rohde. Schönen Tag noch.');
  },

  // Ben Okafor, Sveas Partner auf Möwe 9
  async okafor5(S) {
    if (S.hat('k5schicht')) return S.sag(BEN, 'Morgen Nacht also. Ich bringe die Thermoskanne mit, Svea den Kaffee. Möwe 9 ist vorbereitet.');
    if (S.hat('k5feder')) return S.sag(BEN, 'Die Neue ist gut, Kim. Sie hat am Kai jede Planke einzeln angesehen.');
    if (S.hat('k5brief')) return S.sag(BEN, 'Wir halten euch den Rücken frei. Svea sieht sich um, und ich passe auf, dass keiner durch die Hintertür verschwindet.');
    if (S.hat('k4dartpech') && !S.hat('k5stichel')) { S.flag('k5stichel'); return S.sag(BEN, 'Moin, Kim! Wer hat am Donnerstag beim Dart verloren? Ich sage keinen Namen. Er fängt mit K an und hört mit im auf.'); }
    if (S.hat('k4dartsieg') && !S.hat('k5stichel')) { S.flag('k5stichel'); return S.sag(BEN, 'Moin, Kim. Kein Wort über Dart. Svea weiß nichts davon, und das bleibt so.'); }
    return S.sag(BEN, 'Moin, Kim. Zwei Jahre bin ich Möwe 9 allein gefahren. Und jetzt bekomme ich eine, die den Dienstplan auswendig lernt.');
  },

  // ---------------------------------------------------------------- Kommissar Wendt
  async wendt(S) {
    if (!S.hat('k5waffe')) return S.sag(WENDT, 'Erst Uniform und Waffe, Berger. Dann reden wir.');
    if (!S.hat('k5brief')) return AKT5.briefing5(S);
    if (!S.hat('k5feder')) return S.sag(WENDT, 'Der fünfte Brief, Berger. Ich will wissen, wo er ist und wer ihn hat. Vorher brauche ich Sie hier nicht.');
    if (!S.hat('k5fertig')) return AKT5.bericht5(S);
    return S.sag(WENDT, 'Feierabend, Berger. Morgen Nacht brauche ich Sie ausgeschlafen.');
  },
  async briefing5(S) {
    S.uhr('06:30');
    await S.sag(WENDT, 'Morgen, Berger. Carstens, willkommen. Setzen Sie sich nicht, es geht schnell. Wir haben die Bücher aus dem Archiv durchgesehen und die fünf Familien gesucht. Vier haben wir gefunden. Die Briefe hängen dort, wo sie immer hingen. Ein Streifenwagen fährt jede Stunde vorbei.');
    await S.sag(WENDT, 'Die fünfte Familie heißt Ketelsen. Die Tochter sagt, ihr Vater hat den Brief vor zwei Wochen ins Pfandhaus Bruns gebracht. Zur Prüfung, weil ein Sammler danach gefragt hat. Der Vater ist seit Freitag zur Kur.');
    let a;
    for (;;) {
      a = await S.wahl(WENDT, 'Was machen Sie, Berger?', [
        'Wir fahren sofort ins Pfandhaus und sehen nach, ob der Brief noch da ist.',
        'Wir warten, bis Herr Ketelsen von der Kur zurück ist, und fragen ihn selbst.',
        'Wir rufen im Pfandhaus an und sagen, der Brief soll gut verwahrt werden.',
      ]);
      if (a === 0) break;
      S.flag('k5brief_f');
      if (a === 1) await S.sag(OTTO, 'Und wenn der Große schneller ist als Herr Ketelsen?');
      else await S.sag(WENDT, 'Am Telefon kann jeder Polizei sagen, Berger. Hin da.');
    }
    if (!S.hat('k5brief_f')) S.punkte(2, 'Gleich zum fünften Brief');
    await S.sag(WENDT, 'Richtig. Und noch etwas. Der Wirt vom Rostigen Anker hat gestern angerufen. Bei ihm am schwarzen Brett hing ein Zettel: „Suche Helfer für eine Nacht.“ Er hat ihn abgenommen. Aufgehängt hat ihn ein großer Mann in einer Lederjacke, der das rechte Bein nachzieht.');
    if (S.hat('k4gesehen')) await S.sag(WENDT, 'Übrigens, Berger: Ihr Anruf vom Donnerstagabend. Der Mann am Kai war weg, bevor Möwe 12 da war. Aber gut hingesehen. Er treibt sich also am Hafen herum.');
    karte(S, 'helfer5');
    await S.sag(WENDT, 'Spurentüten liegen im Koffer. Carstens, Sie halten die Augen offen. Am ersten Tag sieht man mehr als in zehn Jahren.');
    S.gib('tuete');
    S.flag('k5brief');
    // Möwe 9 geht schon hinaus auf den Hof zu ihrem Wagen
    S.fuehre('svea', SVEA_ZUM_HOF); S.fuehre('okafor5', BEN_ZUM_HOF);
    S.notiz('Montag: Vier von fünf Familien mit einem Gildenbrief sind gefunden. Der Brief der Familie Ketelsen liegt im Pfandhaus Bruns. Im Rostigen Anker hing ein Zettel: „Suche Helfer für eine Nacht.“');
    weiter5(S); S.speichern();
  },

  // ---------------------------------------------------------------- Pfandhaus Bruns
  async bruns5(S) {
    if (S.hat('k5brief')) S.flag('k5fahrt1');       // wer zu Fuß gekommen ist: Möwe 9 ist trotzdem schon da
    if (!S.hat('k5brief')) return S.sag(BRUNS, 'Guten Morgen. Was darf ich für die Polizei tun? Kaufen, verkaufen oder nur schauen?');
    if (S.hat('k5bruns')) return S.sag(BRUNS, 'Ich hätte ihm den Brief nicht geben dürfen. Ich weiß. Fünfzig Jahre im Geschäft, und dann so etwas.');
    S.uhr('08:15');
    await S.sag(BRUNS, 'Der Brief der Ketelsens? Ja. Der war hier. Bis Samstag.');
    await S.sag(BRUNS, 'Am Samstagmorgen kam ein Herr vom Denkmalamt. Er sagte, so ein Brief gehört unter Schutz und darf nicht im Pfandhaus liegen. Er hat ihn mitgenommen und mir eine Bescheinigung dagelassen.');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Wie fragst du weiter?', [
        '„Erzählen Sie in Ruhe. Wie sah der Mann aus?“',
        '„Sie haben einem Fremden ein Stück Stadtgeschichte gegeben!“',
        '„Zeigen Sie mir zuerst Ihr Pfandbuch.“',
      ]);
      if (a === 0) break;
      S.flag('k5bruns_f');
      if (a === 1) await S.sag(OTTO, 'Wer sich schämt, redet nicht, Kim. Lass ihn erzählen.');
      else await S.sag(SVEA, 'Das Pfandbuch läuft nicht weg. Der Mann schon.');
    }
    if (!S.hat('k5bruns_f')) S.punkte(2, 'Herrn Bruns erzählen lassen');
    S.bild('g_bruns');
    await S.sag(BRUNS, 'Groß war er. Breite Schultern, eine alte Lederjacke. Und er zog das rechte Bein nach. Einen Ausweis hat er nicht gezeigt. Er sagte, den habe er im Auto.');
    await S.sag(BRUNS, 'Und dann wollte er noch die Uhr sehen. Die silberne Taschenuhr dort unter der Glashaube. Für treue Dienste, Hafenwacht. Er hat sie lange angesehen. Ich habe gesagt, die ist nicht zu verkaufen.');
    karte(S, 'mann5'); karte(S, 'uhr5');
    await S.sag(SVEA, 'Kim, sieh mal. Hier am Rand vom Schalter klemmt ein Kassenbon. Zwei Grog, Freitag, 22 Uhr 51. Zum Rostigen Anker.');
    await S.sag(BRUNS, 'Der ist nicht von mir. Ich trinke keinen Grog. Der lag da, wo der Mann seine Bescheinigung geschrieben hat.');
    karte(S, 'bon5');
    S.bild();
    S.flag('k5bruns');
    S.notiz('Pfandhaus Bruns: Ein falscher Beamter vom „Denkmalamt“ holte am Samstag den fünften Gildenbrief. Groß, Lederjacke, hinkt. Er fragte nach der Taschenuhr der Hafenwacht.');
    weiter5(S); S.speichern();
  },
  async quittung5(S) {
    await S.sag('', 'Ein Blatt mit einem Kopf aus dem Drucker: „Amtliche Prüfbescheinigung“. Kein Stempel, keine Unterschrift. Ganz unten steht in großen, eckigen Buchstaben: „Bei Fragen wenden Sie sich an die Polizi.“');
    if (!S.hat('k5quittung')) S.hinweis('Sichere das Blatt: Tasche (🎒) → Spurentüten → „Benutzen mit …“ → Bescheinigung');
  },
  async tuete_quittung5(S) {
    if (S.hat('k5quittung')) return;
    S.tu('greifen', { hoch: 1.05, weit: 0.5 });
    S.bild('k5_quittung');
    await S.sag('', 'Handschuhe an. Du schiebst das Blatt an einer Ecke in die Spurentüte, ohne die Schrift zu berühren. Datum, Uhrzeit, Fundort: Pfandhaus Bruns, Schalter.');
    S.bild();
    S.lass();
    S.flag('k5quittung', true); S.punkte(2, 'Die Bescheinigung richtig gesichert');
    karte(S, 'quittung5');
    await S.sag(SVEA, 'Eckige Buchstaben. Wie in einem Rechenheft. Wer schreibt so?');
    weiter5(S); S.speichern();
  },

  // ---------------------------------------------------------------- Rostiger Anker
  async wirt5(S) {
    if (S.hat('k5wirt')) return S.sag(WIRT, 'Das Hinterzimmer ist offen. Ich habe da seit Freitag nicht aufgeräumt. Mit Absicht.');
    if (!hatKarte(S, 'treffpunkt5')) return S.sag(WIRT, 'Moin. Wir haben noch zu. Über den Zettel wisst ihr alles, was ich weiß. Wenn ihr mehr wollt, müsst ihr mir schon sagen, wonach ihr sucht.');
    S.uhr('10:40');
    await S.sag(WIRT, 'Ein großer Mann mit Lederjacke, der hinkt? Ja. Freitagabend. Der saß hinten im Hinterzimmer. Zwei Grog. Einen für sich und einen für den, der dazukam.');
    await S.sag(WIRT, 'Ein Fischer. Gelbes Ölzeug, obwohl es gar nicht geregnet hat. Ich kenne fast jeden Fischer am Kai. Den kannte ich nicht.');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Was fragst du?', [
        '„Haben die beiden etwas liegen lassen?“',
        '„Wie hieß der Fischer?“',
        '„Und warum haben Sie das nicht gleich der Polizei gesagt?“',
      ]);
      if (a === 0) break;
      S.flag('k5wirt_f');
      if (a === 1) await S.sag(WIRT, 'Hier fragt keiner nach Namen. Wer bei mir Grog trinkt, bezahlt. Das reicht mir.');
      else await S.sag(OTTO, 'Er hat uns angerufen, Kim. Gestern schon. Bleib freundlich.');
    }
    if (!S.hat('k5wirt_f')) S.punkte(1, 'Die richtige Frage an den Wirt');
    await S.sag(WIRT, 'Liegen lassen? Das Hinterzimmer habe ich seit Freitag nicht angerührt. Montag ist bei mir Ruhetag fürs Hinterzimmer. Sehen Sie selbst nach.');
    S.flag('k5wirt');
    weiter5(S); S.speichern();
  },
  async deckel5(S) {
    if (S.hat('k5deckel')) return S.hinweis('Der Bierdeckel liegt wieder genau so da wie vorher.');
    S.tu('greifen', { hoch: 0.8, weit: 0.5, dauer: 1 });
    S.bild('k5_deckel');
    await S.sag('', 'Auf dem Kartentisch liegen Spielkarten und zwei leere Grog-Gläser. Unter einem Glas klebt ein Bierdeckel. Auf der Rückseite, mit Kugelschreiber: „Liegeplatz 9. Graureiher. Di 23 Uhr.“');
    S.lass();
    karte(S, 'kutter5');
    await S.sag(OTTO, 'Graureiher ist ein Kutter. Und Di ist Dienstag. Morgen, Kim.');
    S.bild();
    S.klang('tuer');
    await S.sag(WIRT, 'Moin, Junge! Wir haben noch ZU! Was willst du? Ins HINTERZIMMER?');
    await S.sag(KIM, 'Da kommt jemand. Und Hinnerk redet extra laut. Er will uns warnen!');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Du hast den Bierdeckel noch in der Hand. Schnell!', [
        'Einstecken. Das ist ein Beweis.',
        'Genau so wieder unter das Glas legen, wie er lag.',
        'Auf den Tisch werfen und weg.',
      ]);
      if (a === 1) break;
      S.flag('k5leg_f');
      if (a === 0) await S.sag(OTTO, 'Wenn der Deckel fehlt, weiß er sofort, dass jemand hier war. Zurück damit! Wir wissen ja, was darauf steht.');
      else await S.sag(OTTO, 'Er lag unter dem Glas, Kim. So etwas merkt einer, der sich fürchtet.');
    }
    if (!S.hat('k5leg_f')) S.punkte(1, 'Keine Spuren hinterlassen');
    S.tu('greifen', { hoch: 0.8, weit: 0.5 });
    S.fuehre('otto', OTTO_KUECHE, { tempo: 3.4 });
    await S.sag(OTTO, 'Gut. Ich verschwinde in der Küche. Du bist kleiner als ich. Versteck dich, und zwar sofort!');
    await S.sag(BEN, 'Möwe 9 hier. Ich habe euren Wagen in die Speicherstraße gefahren. Vor der Kneipe sieht den ja jeder.');
    S.stelleAuto(...WAGEN_WEG);
    S.lass();
    S.flag('k5deckel'); S.flag('k5schritte', true);
    weiter5(S); S.speichern();
  },
  // Drei Stellen zum Verstecken
  async k5_tisch(S) {
    if (!S.hat('k5schritte') || S.hat('k5lausch')) return;
    S.flag('k5vers_f');
    await S.geh(UNTER_TISCH[0], UNTER_TISCH[1], Math.PI); S.tu('hocken', { hoch: 0.5 });
    await S.sag(OTTO, 'Unter dem Tisch? Kim, genau da will er doch hin! Er stolpert über deine Stiefel.');
    S.lass();
  },
  async k5_tuer(S) {
    if (!S.hat('k5schritte') || S.hat('k5lausch')) return;
    S.flag('k5vers_f');
    await S.geh(HINTER_TUER[0], HINTER_TUER[1], -Math.PI / 2);
    await S.sag(OTTO, 'Hinter der Tür sieht er dich, sobald er wieder hinauswill. Such dir etwas, hinter dem du bleiben kannst.');
  },
  async k5_kisten(S) {
    if (!S.hat('k5schritte')) return S.hinweis('Zwei Bierkisten aus Holz, dahinter ist noch Platz in der Ecke.');
    if (S.hat('k5lausch')) return;
    if (!S.hat('k5vers_f')) S.punkte(2, 'Gleich das beste Versteck gefunden');
    return lauschen(S);
  },

  // ---------------------------------------------------------------- Liegeplatz 9
  async z_liege5(S) {
    S.flag('k5liege', true); S.uhr('11:10');
    S.bild('k5_kutter');
    await S.sag('', 'Liegeplatz 9 ist leer. Nur zwei alte Reifen hängen an der Kaimauer. Weit draußen im Dunst liegt ein dunkler Kutter ohne Licht, viel zu weit weg, um den Namen zu lesen.');
    await S.sag(OTTO, 'Tagsüber ist er nicht hier. So einer kommt nur nachts.');
    S.bild();
    await S.sag(SVEA, 'Kim. Da. Zwischen den Planken, gleich an der Kante.');
    weiter5(S); S.speichern();
  },
  async feder5(S) {
    S.bild('k5_feder');
    await S.sag('', 'Eine Feder, so lang wie ein Finger. Schwarz und weiß, und die Spitze schimmert grünlich, wenn das Licht darauf fällt. Eine Möwe ist das nicht.');
    if (!S.hat('k5feder')) S.hinweis('Sichere die Feder: Tasche (🎒) → Spurentüten → „Benutzen mit …“ → Feder');
  },
  async tuete_feder5(S) {
    if (S.hat('k5feder')) return;
    S.tu('hocken');
    S.bild('k5_feder_tuete');
    await S.sag('', 'Du gehst in die Hocke und ziehst die Feder mit der Pinzette zwischen den Planken heraus. Ab in die Spurentüte. Fundort: Kai, Liegeplatz 9.');
    S.bild();
    S.lass();
    S.flag('k5feder', true); S.punkte(2, 'Die Feder am Liegeplatz gesichert');
    karte(S, 'feder5');
    await S.sag(SVEA, 'Eine Feder am Tatort. Das kenne ich aus euren Akten. Aber hier ist noch gar nichts passiert.');
    await S.sag(OTTO, 'Noch nicht. Zurück zur Wache. Das muss Wendt sehen.');
    weiter5(S); S.speichern();
  },

  // ---------------------------------------------------------------- Bericht bei Wendt
  async bericht5(S) {
    S.flag('k5zurueck');       // spätestens jetzt stehen Svea und Ben mit im Besprechungsraum
    S.uhr('12:30');
    await S.sag(WENDT, 'Und? Wo ist der fünfte Brief?');
    let a;
    for (;;) {
      a = await S.wahl(WENDT, 'Wer war der Mann vom Denkmalamt?', [
        'Ein echter Beamter. Er hat nur seinen Ausweis vergessen.',
        'Der Große selbst. Auf seiner Bescheinigung steht „Polizi“, genau wie auf dem Zettel am Archiv.',
        'Rico. Der Junge hat den Brief für ihn geholt.',
      ]);
      if (a === 1 && !hatKarte(S, 'falsch5')) {
        await S.sag(WENDT, 'Mag sein. Aber wo ist Ihr Beweis?');
        await S.sag(OTTO, 'Kim, das steht noch nicht in unserer Fallakte. Erst kombinieren (📓), dann berichten. Komm, wir sortieren das.');
        return;
      }
      if (a === 1) break;
      S.flag('k5b1_f');
      if (a === 0) await S.sag(WENDT, 'Ein Beamter, der ohne Ausweis kommt und Polizei falsch schreibt? Noch einmal, Berger.');
      else await S.sag(WENDT, 'Der Junge sitzt seit Donnerstag in Untersuchungshaft, Berger. Noch einmal.');
    }
    if (!S.hat('k5b1_f')) S.punkte(2, 'Den falschen Beamten erkannt');
    S.flag('k5b1');
    for (;;) {
      a = await S.wahl(WENDT, 'Und wo finden wir ihn?', [
        'Morgen um 23 Uhr am Liegeplatz 9. Er trifft sich dort mit dem Fischer vom Kutter Graureiher.',
        'Heute Abend im Rostigen Anker. Da trinkt er seinen Grog.',
        'Im Pfandhaus. Er will doch noch die Taschenuhr.',
      ]);
      if (a === 0 && !(hatKarte(S, 'kutter5') && hatKarte(S, 'treffpunkt5'))) {
        await S.sag(WENDT, 'Mag sein. Aber wo ist Ihr Beweis?');
        await S.sag(OTTO, 'Kim, das steht noch nicht in unserer Fallakte. Erst kombinieren (📓), dann berichten. Komm, wir sortieren das.');
        return;
      }
      if (a === 0) break;
      S.flag('k5b2_f');
      if (a === 1) await S.sag(WENDT, 'Hinnerk sagt, er kommt nicht jeden Abend. Und wenn wir dort sitzen, kommt er gar nicht. Was steht auf dem Bierdeckel, Berger?');
      else await S.sag(OTTO, 'Die Uhr ist ihm wichtig, ja. Aber er hat einen Termin, Kim. Und der steht auf dem Bierdeckel.');
    }
    if (!S.hat('k5b2_f')) S.punkte(2, 'Den Treffpunkt herausgefunden');
    return AKT5.schluss5(S);
  },
  async schluss5(S) {
    if (S.hat('h_junge5')) {
      await S.sag(WENDT, 'Und den jungen Mann haben Sie laufen lassen, Berger? Mit Absicht?');
      await S.sag(KIM, 'Mit Absicht. Er weiß nicht, dass wir ihn kennen.');
    }
    await S.sag(WENDT, 'Ein Kutter ohne Licht, nachts am Kai. Ich rufe die Wasserschutzpolizei an. Die beobachten den Graureiher vom Wasser aus. Am Kai will ich morgen Nacht keine Uniform sehen. Keine Blaulichter, keine Streifenwagen.');
    await S.sag(SVEA, 'Und die Familie Ketelsen? Wenn der Große den Brief hat, braucht er sie nicht mehr. Aber wenn er glaubt, dass es noch eine Abschrift gibt …');
    await S.sag(WENDT, 'Ein Streifenwagen steht seit heute früh vor ihrer Tür. Sie denken mit, Carstens. Das gefällt mir.');
    S.flag('k5fertig', true);
    S.bild('k5_otto_feder');
    await S.sag('', 'Otto hält die Spurentüte mit der Feder gegen das Fenster und dreht sie langsam. Die Spitze schimmert grün.');
    await S.sag(OTTO, 'Das ist keine Möwe. Das ist eine Elster.');
    return AKT5.schichtende5(S);
  },
  async schichtende5(S) {
    if (S.hat('k5schicht')) return;
    // (Hier stand das Bild „tag_vergeht“: Otto und Kim beim Essen. Das passt nicht zum Berichteschreiben – Kristian, 11.12.2026.)
    S.bild('k5_bericht');
    await S.sag('', 'Der Nachmittag vergeht mit Berichten. Svea schreibt schneller als du und fragt trotzdem, wie man bei uns ein Formular abheftet.');
    S.bild();
    S.uhr('17:30'); S.licht('abend'); S.blaulichtAn(0);
    await S.sag(OTTO, 'Morgen Nacht am Kai. Möwe 14 und Möwe 9, alle in Zivil. Schlaft vorher. Das ist kein Rat.');
    S.flag('k5schicht', true);
    S.notiz('Der falsche Beamte war der Große. Er trifft sich Dienstag um 23 Uhr mit dem Kutter Graureiher am Liegeplatz 9. Am Liegeplatz lag eine Elsternfeder.');
    weiter5(S); S.speichern();
  },

  // ---------------------------------------------------------------- Heim am Abend
  async z_heim5(S) {
    S.bild('k5_heim');
    await S.sag('', 'Fleetufer 7. Der Dunst ist weg, und über dem Hafen hängt ein dünner Mond. Morgen Nacht soll Nebel kommen.');
    S.bild();
    S.auto(false);
    S.ziel('Geh durch die Haustür und die Treppe hinauf in deine Wohnung', VOR_HAUSTUER);
  },
  async z_daheim5(S) {
    S.flag('k5daheim'); S.uhr('18:30'); S.licht('lampe');
    await S.sag('', 'Zweiter Stock, linke Tür. Du stellst die Schuhe in den Flur und merkst, dass du den ganzen Abend vor dir hast. Das fühlt sich fast fremd an.');
    weiter5(S); S.speichern();
  },
  async bett(S) {
    if (S.hat('k5bett')) return S.hinweis('Schlaf gut. Morgen Nacht wird es lang.');
    if (!abends(S)) return S.hinweis(S.hat('k5wach') ? 'Das Bett ist gemacht. Na ja, fast.' : 'Erst den Wecker ausmachen.');
    S.tu('handy');
    await S.sag('', 'Auf dem Handy wartet eine Nachricht von Svea: Morgen 23 Uhr. Ich bringe Kaffee mit. Und du bringst bitte den Grog mit. War ein Witz. S.');
    S.lass();
    S.licht('nacht'); S.uhr('22:30');
    await S.umziehen('schlaf');
    await S.insBett();
    await S.sag('', 'Im Dunkeln siehst du noch einmal den Kutter im Dunst. Ohne Licht, ohne Namen. Und eine Feder, die schwarz und weiß ist und grün schimmert, wenn man sie dreht.');
    S.flag('k5bett'); S.flag('tagEnde'); weiter5(S); S.speichern();
    await S.ende('Ende von Kapitel 5: Der fünfte Brief', 'Der fünfte Gildenbrief ist weg. Ein falscher Beamter hat ihn geholt, und ihr wisst jetzt, wer das war. Morgen Nacht wartet am Liegeplatz 9 ein Kutter ohne Licht. Und die Feder ist eine Elsternfeder.', MAX_PUNKTE5);
    S.speichern();
  },

  // ---------------------------------------------------------------- Fallakte und Tasche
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
    weiter5(S); S.speichern();
  },
  async mitSache(S, d) {
    const ziel = d && d.mit && d.mit[d.sache];
    if (ziel && AKT5[ziel]) return AKT5[ziel](S, d);
    return AKT4.mitSache(S, d);
  },
};

// Sätze, die nicht wörtlich in einem S.sag(…) stehen (tools/sprache.mjs holt sie hier ab).
// Die Sätze aus KOMBI und FAST holt schon kapitel2.js ab, weil es dieselben Tabellen sind.
export function tabellenSaetze5() {
  const liste = [];
  for (const t of TIPPS5) { liste.push([OTTO, t[1]]); liste.push([OTTO, t[2]]); }
  return liste;
}

// Über Funk gibt es an Tag 5 nichts Eigenes zu melden.
export const funk5 = () => [];

// Stellen, an denen von selbst etwas passiert (jede nur einmal)
export const ZONEN5 = [
  { id: 'zk5r', ort: 'stadt', x: 314.8, z: 88.8, r: 1.8, akt: 'z_raus5', wenn: 'k5bereit', bis: 'k5raus' },
  { id: 'zk5d', ort: 'wache', x: 1, z: 3.2, r: 3.4, akt: 'dienstbeginn5', wenn: 'k5raus', bis: 'k5dienst' },
  { id: 'zk5l', ort: 'stadt', x: LIEGEPLATZ[0], z: LIEGEPLATZ[1], r: 2.5, akt: 'z_liege5', wenn: 'k5beschattet', bis: 'k5liege' },
  { id: 'zk5h', ort: 'stadt', x: 310.8, z: 81.3, r: 3.5, akt: 'z_heim5', wenn: 'k5um', bis: 'k5daheim' },
  { id: 'zk5w', ort: 'wohnung', x: 0, z: 2.2, r: 1.3, akt: 'z_daheim5', wenn: 'k5um', bis: 'k5daheim' },
];

export const MALTE_LOOK = { hemd: '#4a5a4a', hose: '#2a3040', haut: '#f0c8a0', haar: '#8a4a2a', modell: 'w3', art: 'mann', toenen: { casualsuit: '#6f98b0', short01: '=#8a4a2a' } };
// Dinge und Leute von Kapitel 5. (Otto steht vor Svea in der Liste: Bei einer Verfolgung läuft der Erste mit, der dir folgt.)
export function k5Daten({ OTTO_LOOK, OTTO_SIEH, KOLLEGE }) {
  const inWache = q => ({ ...q, x: q.x + WACHE_X, z: q.z + WACHE_Z, wache: true });
  const WENDT_LOOK = { hemd: '#5a5f66', hose: '#2a2a2e', haut: '#f0c8a0', haar: '#3a3a3a', modell: 'wendt2', art: 'polizei' };
  // Svea in Uniform: dieselbe dunkelblaue Uniform wie Kim und Otto, weiße Mütze, blonder Pferdeschwanz (svea4_dienst: Kopf und Arme wie im Park, dazu die lockere Uniform mit Gürtel und Stiefeln)
  const SVEA_LOOK = { hemd: '#2a3550', hose: '#2a3040', haut: '#f0c8a0', haar: '#d8b878', modell: 'svea4_dienst', art: 'polizei' };
  const SVEA_SIEH = 'Svea Carstens, seit heute bei Möwe 9. Die Uniform ist so neu, dass sie noch nach Laden riecht. Blonder Pferdeschwanz unter der Mütze, und sie sieht sich alles zweimal an.';
  const BEN_SIEH = 'Ben Okafor von Möwe 9. Seit heute fährt Svea Carstens bei ihm mit. Er hat ihr schon gezeigt, wie man die Reifen prüft. Zweimal.';
  // Svea und Ben an einem Platz: wann = { wenn, bis }, s und b = wo die beiden stehen
  const paar = (wann, s, b) => [
    { id: 'svea', name: 'Svea Carstens', akt: 'svea5', nah: 2.4, look: SVEA_LOOK, sieh: SVEA_SIEH, ...wann, ...s },
    { id: 'okafor5', name: 'Ben Okafor (Möwe 9)', akt: 'okafor5', nah: 2.4, look: KOLLEGE('pol3', 'mann'), sieh: BEN_SIEH, ...wann, ...b },
  ];
  const HOLZ5 = [['kiste_holz', 0, 0, 0.36], ['kiste_holz', 0.05, 0, -0.36, 0.06], ['kiste_holz', -0.03, 0.55, 0.05, 0.12]];
  const FASS5 = [['holzfass', -0.45, 0, 0.3], ['holzfass', 0.42, 0, 0.35], ['holzfass', 0, 0, -0.42], ['kiste_holz', 0, 0.9, 0, 0.3]];
  const dinge = [
    { id: 'k5_quittung', x: QUITTUNG[0], z: QUITTUNG[1], name: 'Bescheinigung auf dem Schalter', art: 'spur', akt: 'quittung5', verb: 'sieh', wenn: 'k5bruns', bis: 'k5quittung', nah: 2.4,
      zeig: [0, 1.06, 0, 0.21, 0.004, 0.3, '#efe8d0'], mit: { tuete: 'tuete_quittung5' } },
    { id: 'k5_deckel', x: DECKEL[0], z: DECKEL[1], name: 'Bierdeckel auf dem Kartentisch', art: 'spur', akt: 'deckel5', verb: 'sieh', wenn: 'k5wirt', bis: 'k5deckelweg', nah: 2.2,
      zeig: [0, 0.8, 0, 0.11, 0.006, 0.11, '#d8c8a0'] },
    // Das Hinterzimmer: Verstecke. Die Bierkisten stehen den ganzen Tag da.
    { id: 'k5_kisten', x: KISTEN5[0], z: KISTEN5[1], art: 'stapel', teile: [['fischkiste', 0, 0, 0], ['fischkiste', 0.03, 0.4, 0, 0.12], ['fischkiste', -0.02, 0.8, 0.02, -0.08]], fest: [0.8, 0.6], name: 'Hinter den Bierkisten', akt: 'k5_kisten', nah: 3, wenn: 'k5', bis: 'k6',
      sieh: 'Ein Stapel Bierkisten. Dahinter ist in der Ecke noch Platz.' },
    { id: 'k5_tisch', x: UNTER_TISCH[0], z: UNTER_TISCH[1], art: 'stelle', name: 'Unter dem Kartentisch', akt: 'k5_tisch', verb: 'nimm', nah: 3, wenn: 'k5schritte', bis: 'k5lausch', sieh: 'Unter dem Tisch ist Platz. Aber wohin will der Mann wohl?' },
    { id: 'k5_tuer', x: HINTER_TUER[0], z: HINTER_TUER[1], art: 'stelle', name: 'Hinter der Tür', akt: 'k5_tuer', verb: 'nimm', nah: 3, wenn: 'k5schritte', bis: 'k5lausch', sieh: 'Hinter der Tür sieht man dich nicht, wenn jemand hereinkommt.' },
    { id: 'k5_eck', x: VERSTECK5[0], z: VERSTECK5[1], art: 'stelle', name: 'Hinter den Bierkisten', akt: 'k5_kisten', verb: 'nimm', nah: 3, wenn: 'k5schritte', bis: 'k5lausch', sieh: 'Die Ecke hinter den Bierkisten. Eng, aber dunkel.' },
    // Kisten und Fässer am Weg des Fremden, dazu sein Transporter
    ...DECKUNG5.map(([x, z], i) => ({ id: 'k5_d' + i, x, z, art: 'stapel', teile: i % 2 ? FASS5 : HOLZ5, fest: [1.9, 1.5], wenn: 'k5lausch', bis: 'k5zurueck' })),
    { id: 'k5_van', x: VAN5[0], z: VAN5[1], h: VAN5[2], art: 'auto', sorte: 'auto_van', farbe: '#23272d', fest: [2.2, 4.8], wenn: 'k5lausch', bis: 'k5zurueck' },
    { id: 'k5_feder', x: FEDER[0], z: FEDER[1], name: 'Feder zwischen den Planken', art: 'spur', akt: 'feder5', verb: 'sieh', wenn: 'k5liege', bis: 'k5feder', nah: 2.4,
      zeig: [0, 0.02, 0, 0.03, 0.01, 0.16, '#1e2a24'], mit: { tuete: 'tuete_feder5' } },
  ];
  const leute = [
    inWache({ id: 'otto', x: 2, z: 3.5, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k5', bis: 'k5dienst', look: OTTO_LOOK }),
    { id: 'otto', folgt: true, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k5dienst', bis: 'k5schicht', look: OTTO_LOOK },
    inWache({ id: 'otto', amWagen: true, x: 2.5, z: 15, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k5schicht', bis: 'k6', look: OTTO_LOOK }),
    // Svea Carstens und Ben Okafor sind Möwe 9, ein eigenes Team. Sie laufen dir nicht nach, sie stehen an festen Plätzen:
    //   morgens im Flur am Dienstplan → (k5spind) im Besprechungsraum bei Wendt → (k5fahrt1, du steigst in den Wagen) im Pfandhaus,
    //   Ben vor der Tür → (k5beschattet) am Kai bei Liegeplatz 9 → (k5zurueck, du steigst nach dem Kai in den Wagen) wieder bei Wendt
    //   → (k5schicht) Feierabend im Flur. Den Platz wechseln sie immer dann, wenn du es nicht siehst.
    ...paar({ wenn: 'k5', bis: 'k5spind' }, inWache({ x: 3.4, z: 2.6, h: Math.PI }), inWache({ x: 4.9, z: 3.3, h: -2.2 })),
    ...paar({ wenn: 'k5spind', bis: 'k5fahrt1' }, inWache({ x: 2.2, z: -1.9, h: Math.PI }), inWache({ x: 3.3, z: -1.3, h: -2.6 })),
    ...paar({ wenn: 'k5fahrt1', bis: 'k5beschattet' }, { x: -116.4, z: 32.4, h: Math.PI }, { x: -119.7, z: 36.3, h: 0 }),
    ...paar({ wenn: 'k5beschattet', bis: 'k5zurueck' }, { x: -57.8, z: -108.3, h: 2.2 }, { x: -59.6, z: -106.6, h: 1.2 }),
    ...paar({ wenn: 'k5zurueck', bis: 'k5schicht' }, inWache({ x: 2.2, z: -1.9, h: Math.PI }), inWache({ x: 3.3, z: -1.3, h: -2.6 })),
    ...paar({ wenn: 'k5schicht', bis: 'k6' }, inWache({ x: 3.4, z: 2.6, h: Math.PI }), inWache({ x: 4.9, z: 3.3, h: -2.2 })),
    inWache({ id: 'wendt', x: 0, z: -7.5, name: 'Kommissar Wendt (Kripo)', akt: 'wendt', wenn: 'k5', bis: 'k5schicht', nah: 2.4, look: WENDT_LOOK,
      sieh: 'Kommissar Wendt von der Kripo. Er hat am Wochenende vier Familien besucht und sieht aus, als hätte er bei keiner einen Kaffee bekommen.' }),
    // Der junge Mann, der den Bierdeckel holt. (An Tag 6 erfährt man: Malte Voss. Er sieht dort genauso aus.)
    { id: 'malte5', x: KNEIPENTUER[0], z: KNEIPENTUER[1], h: 0, name: 'Unbekannter', wenn: 'k5malte', bis: 'k5mweg', look: MALTE_LOOK },
    // Pfandhaus Bruns: Herr Bruns hinter dem Schalter
    { id: 'bruns', x: -114.3, z: 29.9, h: 0, nah: 2.7, name: 'Herr Bruns (Pfandleiher)', akt: 'bruns5', wenn: 'k5', bis: 'k5schicht',
      look: { hemd: '#6a5a48', hose: '#2a2a2e', haut: '#f0c8a0', haar: '#d8d8d8', modell: 'bruns', art: 'mann' },
      sieh: 'Herr Bruns, der Pfandleiher. Strickweste, Lupe an einer Schnur um den Hals. Er sieht dich an, als würde er schätzen, was du wert bist.' },
    // Rostiger Anker: Hinnerk am Morgen hinter dem Tresen
    { id: 'wirt', x: -54.2, z: -89.7, h: -Math.PI / 2, name: 'Hinnerk (Wirt)', akt: 'wirt5', nah: 2.8, wenn: 'k5', bis: 'k6',
      look: { hemd: '#e8e2d4', hose: '#2a2a2e', haut: '#f0c8a0', haar: '#d8d8d8', modell: 'p6', art: 'mann' },
      sieh: 'Hinnerk, der Wirt vom Rostigen Anker. Am Montagmorgen poliert er Gläser, die schon glänzen.' },
  ];
  return { dinge, leute, deko: [] };
}

// ------------------------------------------------------------------------------------------------
// Ein Durchlauf zum Prüfen (tools/story.mjs), wie in den anderen Kapiteln.
// ------------------------------------------------------------------------------------------------
export const DURCHLAUF5 = [
  ['bett', null, [], true], ['kleiderschrank', null, [], true], ['wecker', null, [0]], ['handy', null, []], ['dusche', null, []], ['waschbecken', null, []],
  ['schluesselbrett', null, [], true], ['kleiderschrank', null, []], ['kuehlschrank', null, []], ['kaffee', null, []],
  ['fernseher', null, []], ['gitarre', null, []], ['schluesselbrett', null, []], ['wohnungstuer', null, []],
  ['z_raus5', null, [], false, { zone: 'zk5r' }], ['dienstbeginn5', null, [], false, { zone: 'zk5d' }],
  ['otto', null, []], ['svea5', 'svea', []], ['okafor5', 'okafor5', []], ['harms', null, [], true], ['spind', null, []], ['wendt', null, [], true], ['harms', null, []],
  ['hanne', null, []], ['selin', null, []], ['lotte', null, []],
  ['wendt', null, [1, 2, 0]], ['einsteigen_hof', null, []], ['otto', null, []], ['otto', null, []],
  ['f_e_spray', null, []], ['e_spray', 'e_spray', [0]],
  ['bruns5', 'bruns', [1, 2, 0]], ['quittung5', 'k5_quittung', []], ['mitSache', 'k5_quittung', [], false, { sache: 'tuete' }],
  ['wirt5', 'wirt', [], true], ['wendt', null, [], true],
  ['kombiniere', null, [], true, { a: 'mann5', b: 'bon5' }], ['kombiniere', null, [], true, { a: 'mann5', b: 'uhr5' }],
  ['kombiniere', null, [], false, { a: 'zettel2', b: 'quittung5' }], ['kombiniere', null, [], false, { a: 'helfer5', b: 'bon5' }],
  ['svea5', 'svea', []], ['wirt5', 'wirt', [1, 2, 0]], ['deckel5', 'k5_deckel', [0, 2, 1]], ['otto', null, []],
  ['k5_tisch', 'k5_tisch', [], true], ['k5_tuer', 'k5_tuer', [], true], ['k5_kisten', 'k5_kisten', [0, 2, 1]],
  ['z_liege5', null, [], false, { zone: 'zk5l' }], ['feder5', 'k5_feder', []], ['mitSache', 'k5_feder', [], false, { sache: 'tuete' }],
  ['baecker', 'baecker', []], ['fenja', 'fenja', []],
  ['wendt', null, [0, 1, 1, 2, 0]], ['otto', null, []], ['svea5', 'svea', []],
  ['spind', null, [], true], ['harms', null, []], ['spind', null, []], ['einsteigen_hof', null, [], true],
  ['z_heim5', null, [], false, { zone: 'zk5h' }], ['haustuer', null, []], ['z_daheim5', null, [], false, { zone: 'zk5w' }],
  ['kuehlschrank', null, [], true], ['bett', null, []],
];
// Die richtigen Antworten (für den Durchlauf ohne Fehler). Je Stelle der Reihe nach, wie sie im Durchlauf vorkommt.
export const BESTE5 = {
  'wendt:null': [[0], [1, 0]],
  'bruns5:bruns': [[0]],
  'wirt5:wirt': [[0]],
  'deckel5:k5_deckel': [[1]],
  'k5_kisten:k5_kisten': [[1]],
};
