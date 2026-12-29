// Blaulicht über Möwenbrück – die Geschichte. Fall 1 „Die Feder im Museum“, Tag 1.
//
// Diese Datei kennt keine Grafik. Sie spricht nur mit dem Spiel über das Werkzeug "S":
//   await S.sag(wer, text)            – jemand sagt etwas (wartet, bis der Spieler weiterklickt)
//   await S.wahl(wer, frage, [..])    – der Spieler wählt eine Antwort, zurück kommt die Nummer (0, 1, 2 …)
//   await S.schloss(titel)            – Zahlenschloss, zurück kommt die getippte Zahl oder null
//   S.flag(name) / S.hat(name)        – einen Merker setzen / fragen, ob er gesetzt ist
//   S.punkte(zahl, wofuer)            – Sorgfalts-Punkte geben
//   S.notiz(text)                     – etwas ins Notizbuch schreiben
//   S.gib(sache)                      – etwas in die Tasche oder an den Gürtel stecken
//   S.ziel(text, [ort, x, z])         – was als Nächstes zu tun ist (mit Wegweiser)
//   S.ort(name, x, z)                 – an einen anderen Ort wechseln
//   await S.fuehre(id, [[x, z], …])   – eine Person geht diesen Weg entlang (der Festgenommene in seine Zelle)
//   S.klang(name)                     – ein Geräusch abspielen (Namen stehen in klang.js)
//   await S.oeffne(ding, true/false)  – eine Tür, den Spind oder einen Schrank auf- oder zugehen lassen (Name = id in daten.js)
//   S.auto(true/false), S.licht(..), S.uhr(..), S.speichern(), await S.ende(..)
//   S.blaulicht()                     – 0 = aus, 1 = nur Blaulicht, 2 = Blaulicht mit Sirene · S.blaulichtAn(stufe) schaltet um
//   S.jagd()                          – wie lief die Verfolgungsfahrt? { rumms: wie oft angestoßen, sirene: lief die Sirene? }
// So kann dasselbe auch ohne Bildschirm durchgespielt werden (tools/story.mjs).

import * as K2 from './kapitel2.js';
import * as K3 from './kapitel3.js';
import * as K4 from './kapitel4.js';
import * as K5 from './kapitel5.js';
import { AKT_EINSATZ, ZONEN_EINSATZ, funkEinsatz } from './einsaetze.js';
import * as K6 from './kapitel6.js';
import * as K7 from './kapitel7.js';
import * as K8 from './kapitel8.js';
import { AKT_EINKAUF, einraeumen } from './einkauf.js';

const OTTO = 'Otto Brandl', SELIN = 'Selin Aydin', FUNK = 'Leitstelle (Frau Petersen)', KIM = 'Kim', HARMS = 'Harms', NEWS = 'Nachrichten';

// Der Tag beginnt zu Hause: Kim wacht in der Wohnung am Fleetufer 7 auf (zweiter Stock, das Haus steht in der Stadt: js/wohnung.js).
// ['wohnung', x, z] = eine Stelle in der Wohnung (Mitte = 0/0). Draußen dämmert es gerade (Licht 'abend').
export const START = { ort: 'wohnung', x: -2.9, z: -2.4, licht: 'abend', uhr: '05:10' };
// Fleetufer 7: vor der Haustür (draußen) und dein Parkplatz (Platz 2), in Stadt-Maßen
const VOR_HAUSTUER = ['stadt', 315.2, 88.8], DEIN_PLATZ = ['stadt', 310.8, 81.3];
export const MAX_PUNKTE = 72;
// Der Satz, wenn man sein eigenes Auto ansieht (👁)
export const PRIVATWAGEN_SIEH = 'Dein eigener Wagen: klein, dunkelblau und zwölf Jahre alt. Auf der Rückbank liegt die Sporttasche, am Spiegel baumelt ein kleiner Handball.';

// Die Verfolgungsfahrt am Vormittag: Wo der Fluchtwagen losfährt, zu welcher Kreuzung zuerst und wo er am Ende festsitzt
// (der Wendeplatz in der Sackgasse Finkenstieg). Den Weg dazwischen sucht sich jagd.js selbst.
// crash = wo der Kombi am Ende wirklich liegen bleibt: [x, z, Richtung]. Er rutscht vom Ziel über den Wendeplatz dorthin,
// mit der Nase gegen die Gartenmauer am Nordrand (die Mauer steht in daten.js: FLUCHT_MAUER).
export const JAGD = { start: [-87.2, 99.4], erst: [-88, 125], ziel: [-348, 589], crash: [-348.48, 597.11, 0.86] };
// Alle Verfolgungsfahrten der Geschichte. wenn/bis = Merker, zwischen denen der Fluchtwagen zu sehen ist · los = Kim fährt hinterher ·
// fertig = er ist gestellt · akt = welche Stelle dann kommt · mauer = was der Aufprall umwirft · tuer = ab diesem Merker steht die Fahrertür offen · warte = erst ab hier zeigt der Pfeil auf ihn
export const JAGDEN = [
  { def: JAGD, wenn: 'flucht', bis: 'marktFertig', los: 'jagdLos', fertig: 'jagdFertig', akt: 'jagd_ende', farbe: '#1c2333', sorte: 'auto_kombi', mauer: 'fluchtmauer', tuer: 'timoRaus' },
  { def: K6.JAGD6, wenn: 'k6flucht', bis: 'k7', los: 'k6los', fertig: 'k6jagdFertig', akt: 'k6jagd_ende', farbe: '#23272d', sorte: 'auto_van', warte: 'k6los', tuer: 'k6raus' },
];

// Der Fluchtweg des Taschendiebs über den Markt: im Zickzack zwischen den Ständen durch und in einem Bogen zurück.
export const DIEB_WEG = [[-24, -21], [-22.5, -31], [-32, -36], [-40, -35.5], [-47, -33.5], [-57, -35], [-63, -28], [-57, -21.5], [-47, -22.5], [-36, -21.5], [-30, -23.5]];
// Die Verfolgungen zu Fuß (was die Zahlen bedeuten, steht oben in js/hatz.js). Die Wege sind Runden: Nach dem letzten Punkt geht es wieder zum ersten.
// Der Taschendieb: am Anfang schneller als du, reißt an drei Stellen Kisten um. Otto läuft zur Marktmitte und schneidet ihm den Weg ab.
export const DIEB_HATZ = { weg: DIEB_WEG, tempo: 5.3, tempoMin: 3.8, muede: 0.04, griff: 'stoss', orden: 'beine1', wurf: [2, 5, 8], vorlauf: 13, zeit: 60,
  otto: [-47, -22.5], sperren: [[-63, -28], [-32, -36]], anfahrt: { ziel: [-58, -1.5], aus: [-1, 0], bis: 'abgabe2' } };
// Timo: Er humpelt (das Knie), deshalb ist er langsamer und wird schnell müde. Er rennt eine Runde durch die Gärten am Finkenstieg.
const M12_FINK = [-334.7, 557.7];       // hier hält Möwe 12 im Finkenstieg
export const TIMO_HATZ = { weg: [[-349, 592], [-356, 603], [-352, 617], [-342, 625], [-327, 611], [-321, 598], [-316.5, 587], [-320.5, 581.5], [-328.5, 577], [-336, 569], [-346, 566], [-352, 578]],
  tempo: 4.55, tempoMin: 3.3, muede: 0.04, griff: 'halt', wurf: [3, 9], wurfArt: 'tonne', spurt: false,
  sperren: [[-321, 598], [-346, 566]], anfahrt: { ziel: M12_FINK, aus: [0.45, -0.89], bis: 'abgabe1' } };

// Der Hinweis nach dem Umziehen am Abend (ohne Stimme)
export const EINKAUF_TIPP = 'Dein Kühlschrank ist fast leer. Der Supermarkt „Deichkauf“ am Stadtring im Osten hat bis Mitternacht auf.';

// Was in der Tasche sein kann.
export const SACHEN = {
  ausweis: { name: 'Dienstausweis', text: 'Kim Berger, Polizeianwärter, Polizei Möwenbrück. Dienstnummer: 4172' },
  funk: { name: 'Funkgerät', text: 'Damit sprichst du mit der Leitstelle. Dein Funkname: Möwe 14.' },
  notizbuch: { name: 'Notizbuch', text: 'Hier steht alles Wichtige, das du gesehen oder gehört hast.' },
  lampe: { name: 'Taschenlampe', text: 'Geht von allein an, wenn es dunkel ist. Spuren sieht man nur im Lichtkegel.' },
  weste: { name: 'Warnweste', text: 'Leuchtet gelb. Für Einsätze an der Straße.' },
  handschellen: { name: 'Handschellen', text: 'Für Festnahmen. Erst ansprechen, dann festhalten, dann Handschellen.' },
  spray: { name: 'Pfefferspray', text: 'Nur, wenn dich jemand angreift und Festhalten nicht reicht.' },
  einkauf: { name: 'Einkaufstüte', text: 'Milch, Brot, Äpfel, Nudeln und Schokolade vom Deichkauf. Obendrauf ein Schokoriegel aufs Haus. Gehört zu Hause in den Kühlschrank.' },
  pistole: { name: 'Dienstpistole', text: 'Nummer MB-0417, gesichert im Holster. Gezogen wird sie nur, wenn jemand bewaffnet ist oder ein Leben in Gefahr ist.' },
  schluessel: { name: 'Autoschlüssel', text: 'Für den Streifenwagen Möwe 14.' },
  privatschluessel: { name: 'Eigener Autoschlüssel', text: 'Für dein eigenes Auto. Am Schlüsselring hängt ein kleiner Handball.' },
};

// Was man im Rucksack in der großen Ansicht untersuchen kann (🔍): Stelle im Bild (Anteil von links und oben), Titel, Text.
// Die Bilder liegen in assets/sachen/<id>.webp. Diese Texte haben keine Aufnahme – sie stehen nur da.
const D = (x, y, titel, text) => ({ x, y, titel, text });
export const DETAILS = {
  ausweis: [D(0.17, 0.64, 'Foto', 'Das Foto ist vom ersten Tag an der Polizeischule. Die Haare waren damals kürzer.'),
    D(0.72, 0.47, 'Polizeistern', 'Der Stern in Silber. Wer ihn zeigt, muss auch den Ausweis zeigen – mit Namen und Dienstnummer 4172.')],
  funk: [D(0.3, 0.38, 'Anzeige', 'Kanal 3 – Leitstelle Möwenbrück. Der Akku ist fast voll.'),
    D(0.72, 0.68, 'Handmikrofon', 'Taste drücken, sprechen, loslassen. Und immer zuerst sagen, wer spricht: „Möwe 14 an Leitstelle …“')],
  notizbuch: [D(0.58, 0.12, 'Bunte Reiter', 'Gelb für Zeugen, grün für Spuren, blau für Kennzeichen. Otto hat dir das System gezeigt.'),
    D(0.82, 0.5, 'Bleistift', 'Ein Bleistift schreibt auch im Regen. Ein Kuli nicht.')],
  lampe: [D(0.15, 0.56, 'Lampenkopf', 'Heller LED-Strahl. Im Dunkeln leuchten Spuren nur im Lichtkegel auf.'),
    D(0.82, 0.62, 'Handschlaufe', 'Damit die Lampe nicht herunterfällt, wenn du beide Hände brauchst.')],
  weste: [D(0.5, 0.33, 'Feld für die Schrift', 'Hier kann ein Schild mit POLIZEI hinein. Heute steckt keins drin.'),
    D(0.5, 0.66, 'Silberne Streifen', 'Sie werfen das Licht der Scheinwerfer zurück. So sieht dich jeder Autofahrer schon von Weitem.')],
  handschellen: [D(0.64, 0.46, 'Die Schellen', 'Zwei Ringe mit einer kurzen Kette. Zuerst eine Hand, dann die zweite – immer auf dem Rücken.'),
    D(0.42, 0.66, 'Kleiner Schlüssel', 'Ohne ihn gehen sie nicht wieder auf. Er passt bei allen Handschellen der Wache.'),
    D(0.16, 0.46, 'Gürteltasche', 'Am Gürtel, gleich neben der Hand. Damit es schnell geht.')],
  spray: [D(0.57, 0.2, 'Orangefarbene Kappe', 'Gesichert. Zum Sprühen muss man sie erst zur Seite drehen – damit nichts aus Versehen losgeht.'),
    D(0.5, 0.7, 'Halter', 'Steckt fest am Gürtel. Nur, wenn dich jemand angreift.')],
  pistole: [D(0.3, 0.16, 'Griff', 'Nur der Griff schaut heraus. Die Waffe bleibt im Holster, solange niemand in Gefahr ist.'),
    D(0.7, 0.42, 'Sicherung am Holster', 'Ein Bügel hält die Waffe fest. Nur wer ihn mit dem Daumen löst, kann sie ziehen. Nummer MB-0417.')],
  schluessel: [D(0.28, 0.45, 'Funkschlüssel', 'Drei Knöpfe: auf, zu, Kofferraum.'),
    D(0.73, 0.5, 'Blauer Anhänger', 'Darauf hat Otto mit Filzstift geschrieben: „M 14 – nicht mit nach Hause nehmen!“')],
  privatschluessel: [D(0.82, 0.48, 'Kleiner Handball', 'Vom Handballverein, in dem du als Kind gespielt hast. Er ist schon ganz abgegriffen.'),
    D(0.38, 0.38, 'Autoschlüssel', 'Für deinen kleinen blauen Wagen. Der Knopf zum Aufschließen klemmt manchmal.')],
  gips: [D(0.22, 0.45, 'Gipspulver', 'Weißes Pulver aus dem Spurenkoffer. Mit Wasser verrühren, bis es wie dicker Pfannkuchenteig ist.'),
    D(0.72, 0.55, 'Schüssel und Spatel', 'Darin wird angerührt. Dann langsam in den Abdruck gießen – nie direkt hineinkippen, sonst zerläuft er.')],
  tuete: [D(0.36, 0.4, 'Handschuhe', 'Blaue Einmal-Handschuhe. Erst anziehen, dann die Spur anfassen.'),
    D(0.68, 0.3, 'Aufkleber', 'Hier kommen Ort, Uhrzeit und dein Name drauf. Sonst weiß später niemand, woher die Spur stammt.')],
  faden: [D(0.5, 0.62, 'Der Faden', 'Rot, grob, etwas fettig. Wie die Wolle von einem alten Fischerpullover.'),
    D(0.5, 0.22, 'Beschriftung', 'Gildehaus, Zaun hinten. Gesichert von K. Berger.')],
  fahrschein: [D(0.45, 0.47, 'Linie 3', 'Die Linie 3 fährt vom Hafen zum Busbahnhof – auch nachts, einmal in der Stunde.'),
    D(0.77, 0.5, 'Stempel', 'Entwertet um 23:52 Uhr. Kurz nach dem Einbruch im Gildehaus.')],
};
// Sachen mit einem eigenen Knopf im Rucksack
export const EIGEN = { funk: '📻 Funken', notizbuch: '📝 Notizen lesen' };

// Zwei Sachen im Rucksack kombinieren (🧩). Schlüssel = beide Kennungen, alphabetisch mit "+".
// Es gibt dabei nie Punkte – die Geschichte geht nur an Dingen und Leuten weiter. Kim denkt laut nach.
export const SACHE_KOMBI = {
  'faden+tuete': 'Der Faden steckt schon in einer Spurentüte. Gut verpackt, so bleibt der Geruch daran.',
  'gips+tuete': 'Gips gehört nicht in eine Spurentüte. Die Tüten sind für Spuren, nicht für Werkzeug.',
  'fahrschein+tuete': 'Der Fahrschein ist ein Beweisstück. In der Wache kommt er in eine Tüte. Jetzt brauche ich ihn noch.',
  'fahrschein+notizbuch': 'Linie 3, 23:52 Uhr. Das steht schon im Notizbuch.',
  'lampe+notizbuch': 'Mit der Lampe kann ich auch im Dunkeln mitschreiben. Gut zu wissen.',
  'ausweis+notizbuch': 'Meine Dienstnummer steht vorn im Notizbuch. 4172. Die vergesse ich nicht.',
  'handschellen+schluessel': 'Falscher Schlüssel. Die Handschellen haben ihren eigenen kleinen Schlüssel.',
  'handschellen+privatschluessel': 'Falscher Schlüssel. Die Handschellen haben ihren eigenen kleinen Schlüssel.',
  'privatschluessel+schluessel': 'Zwei Autoschlüssel an einem Ring? Dann nehme ich abends aus Versehen den Streifenwagen mit nach Hause.',
  'funk+notizbuch': 'Erst funken, dann aufschreiben. Oder umgekehrt. Hauptsache, es steht nachher im Bericht.',
  'faden+gips': 'Den Faden in Gips gießen? Dann riecht Lotte nur noch Gips.',
};
export const SACHE_PASST_NICHT = 'Hm. Das passt nicht zusammen.';
export const WAFFE_NICHT = 'Die Dienstwaffe bleibt im Holster. Damit bastelt man nichts.';

// Wen liefern wir gerade im Gewahrsam ein? 1 = Timo, 2 = der Taschendieb, 0 = niemanden.
const OTTO_HOF1 = 'Wir fahren durch das Tor auf den Hof. Den Gewahrsam kennst du noch nicht: Er hat seine eigene Tür, rechts am Gebäude. Dort drin gelten strenge Regeln. Lies die Schilder, bevor du etwas anfasst.';
const OTTO_HOF2 = 'Wieder auf den Hof. Den Weg kennst du ja jetzt – und die Regeln auch.';
function lieferung(S) { return S.hat('gefangen2') && !S.hat('abgabe2') ? 2 : S.hat('gefangen1') && !S.hat('abgabe1') ? 1 : 0; }
const GEFANGEN = { 1: { name: 'Timo', wen: 'Timo' }, 2: { name: 'Der Taschendieb', wen: 'den Taschendieb' } };
const ZELLE_X = { 1: 33.4, 2: 37.25, 3: 41.1 };       // hier sind die drei Zellentüren (wie in js/wache.js)

export async function beginn(S) {
  S.kleidung('schlaf'); S.liegen();       // Kim liegt im Schlafanzug im Bett
  await S.sag('', 'Montag, 5:10 Uhr. Fleetufer 7, zweiter Stock. Der Wecker klingelt. In fünfzig Minuten beginnt dein erster Tag im Streifendienst.');
  morgenZiel(S);
}

// Ein gespeichertes Spiel wird geladen: Liegt Kim noch im Bett? (Dann soll Kim auch wieder im Bett liegen.)
export function lage(S) {
  if (S.hat('k8')) return K8.lage8(S);       // Tag 8: Feuer am alten Hafen
  if (S.hat('k7')) return K7.lage7(S);       // Tag 7: Morgengrauen an der Mole
  if (S.hat('k6')) return K6.lage6(S);       // Tag 6: die Nacht am Kai
  // Morgens vor dem Anziehen trägt Kim den Schlafanzug – auch in Spielständen, die das noch nicht kannten
  if (S.hat('k5')) {       // Tag 5 (js/kapitel5.js): morgens im Bett oder im Schlafanzug, am Ende wieder im Bett
    if (S.wo() !== 'wohnung') return K5.lage5(S);
    if (!S.hat('k5wach')) { S.kleidung('schlaf'); S.liegen(); }
    else if (!S.hat('k5an')) S.kleidung(S.hat('k5dusche') ? 'bad' : 'schlaf');
    if (S.hat('k5bett')) S.liegen();
    return;
  }
  if (S.hat('k4')) {       // Tag 4 (js/kapitel4.js): morgens im Bett, am Ende wieder im Bett
    if (S.wo() !== 'wohnung') return;
    if (!S.hat('k4wach')) { S.kleidung('schlaf'); S.liegen(); }
    if (S.hat('k4bett')) S.liegen();
    return;
  }
  if (S.hat('k3')) {       // Tag 3 (js/kapitel3.js): morgens im Bett oder im Schlafanzug, am Ende wieder im Bett
    if (S.wo() !== 'wohnung') return;
    if (!S.hat('k3wach')) { S.kleidung('schlaf'); S.liegen(); }
    else if (!S.hat('k3an')) S.kleidung(S.hat('k3dusche') ? 'bad' : 'schlaf');
    if (S.hat('k3bett')) S.liegen();
    return;
  }
  if (S.wo() === 'wohnung' && !S.hat('angezogen') && !S.hat('daheim')) S.kleidung(S.hat('geduscht') ? 'bad' : 'schlaf');       // morgens: Schlafanzug, nach dem Duschen Bademantel
  if (S.wo() === 'wohnung' && !S.hat('weckerAus') && !S.hat('daheim')) S.liegen();
  if (S.wo() === 'wohnung' && S.hat('k2bett')) S.liegen();       // nach dem Ende von Tag 2 liegt Kim im Bett
}

// Die Morgenroutine: Was ist als Nächstes dran? (Das steht dann oben als Ziel.)
const MORGEN = [
  ['weckerAus', 'Mach den Wecker aus', [-3.12, -2.85]], ['geduscht', 'Geh duschen (im Bad)', [-3.55, 3.2]], ['zaehne', 'Putz dir am Waschbecken die Zähne', [-3.0, 2.25]],
  ['angezogen', 'Zieh dich am Kleiderschrank an', [-3.95, -0.3]], ['fruehstueck', 'Frühstücke: Sieh in den Kühlschrank', [2.35, 3.35]],
  ['bereit', 'Nimm Schlüssel und Ausweis vom Schlüsselbrett an der Tür', [0.6, 3.2]],
];
function morgenOffen(S) { return MORGEN.find(m => !S.hat(m[0])); }
function morgenZiel(S) {
  const m = morgenOffen(S);
  if (m) S.ziel(m[1], ['wohnung', ...m[2]]); else S.ziel('Geh die Treppe hinunter und aus dem Haus. Dann fahr zur Arbeit', VOR_HAUSTUER);
}
// Ist gerade Abend zu Hause? (Morgens und abends tut man an denselben Dingen etwas anderes.)
const abends = S => S.hat('daheim');

const CHECKS = {
  c_vorn: 'Du schaltest das Licht ein und gehst nach vorn: Beide Scheinwerfer leuchten, die Blinker blinken.',
  c_reifen1: 'Der Reifen ist prall, das Profil ist tief genug. Kein Nagel, kein Riss.',
  c_reifen2: 'Auch dieser Reifen ist in Ordnung. Otto tritt zur Sicherheit einmal dagegen.',
  c_heck: 'Rücklichter und Bremslicht gehen. Im Kofferraum liegen Warndreieck, Verbandskasten und Absperrband.',
};
const SPUREN = {
  spur_feder: ['In der Vitrine liegt eine schwarz-weiße Feder. Sie gehört nicht zur Ausstellung – jemand hat sie hingelegt.',
    'Museum: schwarz-weiße Feder in der Vitrine in der Mitte'],
  spur_fuss: ['Im Lichtkegel siehst du auf dem Boden einen Fußabdruck aus feuchter Erde. Grobes Profil, ziemlich groß.',
    'Museum: Fußabdruck unter dem Westfenster, großer Schuh mit grobem Profil'],
  spur_kratzer: ['Diese Vitrine ist leer. Am Schloss sind frische Kratzer: Sie wurde mit Werkzeug geöffnet. Auf dem Schild steht: „Gildenbuch der Fischer, 1702“.',
    'Museum: Vitrine vom Gildenbuch aufgebrochen, Kratzer am Schloss'],
};

function spurenZahl(S) { return Object.keys(SPUREN).filter(k => S.hat(k)).length; }

export const AKT = {
  // ------------------------------------------------------------------ Wache
  async otto(S) {
    if (!S.hat('dienst')) return AKT.dienstbeginn(S);
    if (S.hat('feierabend')) return S.sag(OTTO, 'Feierabend, Kim. Bis morgen.');
    if (S.hat('museumFertig')) return S.sag(OTTO, 'Zurück zur Wache, Kim. Für heute reicht es.');
    if (S.wo() === 'museum') return AKT.otto_museum(S);
    if (!S.hat('spind')) return S.sag(OTTO, 'Dein Spind ist in der Umkleide, hinten links. Die Zahl ist deine Dienstnummer vom Ausweis.');
    if (!S.hat('waffe')) return S.sag(OTTO, 'Jetzt zur Waffenkammer, im Flur ganz links. Harms gibt dir deine Dienstwaffe. Lies genau, was du unterschreibst.');
    if (!S.hat('briefing')) return S.sag(OTTO, 'Ab zum Briefing in den Besprechungsraum, die Tür in der Mitte. Die Chefin wartet nicht.');
    if (!S.hat('wagen')) return S.sag(OTTO, 'Vor jeder Fahrt gehen wir einmal um den Wagen: Licht, Reifen links, Reifen rechts, Heck. Das sind die vier gelben Stellen.');
    if (!S.hat('angemeldet')) return S.sag(OTTO, 'Steig ein. Und dann meldest du uns über Funk an.');
    if (!S.hat('kitaFertig')) return S.sag(OTTO, S.hat('halter') ? 'Der Halter ist der Bäcker von nebenan. Sprich ihn an – sachlich, aber deutlich.'
      : S.hat('kennz') ? 'Wem gehört der Wagen? Frag die Leitstelle über Funk (📻).' : 'Sieh dir den grauen Wagen an und schreib das Kennzeichen auf.');
    if (!S.hat('unfall')) return S.sag(OTTO, 'Melde der Leitstelle, dass wir hier fertig sind.');
    if (!S.hat('flucht')) return S.sag(OTTO, !S.hat('ersteHilfe') ? 'Die Frau im roten Wagen, Kim. Verletzte zuerst.'
      : !S.hat('uKennz') ? 'Sprich mit der Zeugin und mit dem Fahrer. Und sieh dir seinen Wagen genau an.' : 'Frag das Kennzeichen über Funk ab (📻). Und bleib zwischen ihm und seiner Fahrertür.');
    if (!S.hat('jagdFertig')) return S.sag(OTTO, 'In den Wagen, Kim! Blaulicht und Sirene!');
    if (lieferung(S)) return AKT.otto_gewahrsam(S);
    if (!S.hat('marktFertig')) return S.sag(OTTO, S.hat('opfer') ? 'Grüne Jacke, blauer Rucksack. Schau genau hin, bevor du jemanden ansprichst. Und die Waffe bleibt, wo sie ist.'
      : 'Sprich zuerst mit der Bestohlenen. Wir brauchen eine Beschreibung.');
    if (!S.hat('alarm')) return S.sag(OTTO, 'Komm, zurück zum Wagen.');
    return S.sag(OTTO, 'Zum Museum, Kim. Die Tür ist an der Straßenseite.');
  },

  async lotte(S) { S.klang('hund'); await S.sag('Lotte', 'Wuff! (Lotte beschnuppert deine Schuhe, sieht dich lange an und legt sich wieder hin. Du bist wohl in Ordnung.)'); },
  async hanne(S) {
    await S.sag('Hanne', 'Du bist also neu an Ottos Seite? Hanne. Ich schmeiße hier den Pausenraum. Bei mir gibt es mittags Frikadellen – und alles, was in dieser Stadt geredet wird.');
    await S.sag('Hanne', 'Pass auf den Otto auf. Der geht bald in Rente und tut so, als wäre ihm das egal. Dabei gibt es einen alten Fall, der ihm keine Ruhe lässt.');
  },
  // Die Kollegen in der Wache: Jeder hat einen Satz für den Morgen und einen für später, wenn schon etwas passiert ist.
  async kollege(S, d) {
    const spaet = S.hat('jagdFertig');
    if (d.id === 'dirks') {
      if (spaet) return S.sag('Jan Dirks', 'Saubere Fahrt vorhin, Berger. Wir kamen kaum hinterher – und ich fahre Möwe 12 seit acht Jahren.');
      await S.sag('Jan Dirks', 'Moin! Du bist neu bei Otto? Jan Dirks, Möwe 12. Wenn es draußen eng wird und du Verstärkung rufst, sind das meistens wir.');
      return S.sag('Jan Dirks', 'Ein Tipp: Ruf lieber einmal zu früh als einmal zu spät. Dafür lacht dich hier keiner aus.');
    }
    if (d.id === 'tammen') {
      if (spaet) return S.sag('Meike Tammen', 'Der Kombi steht auf dem Hof der Spurensicherung. Den Bericht dazu schreibst aber du – Otto drückt sich seit dreißig Jahren davor.');
      return S.sag('Meike Tammen', 'Meike Tammen, ich fahre mit Jan. Selin will die Streifenpläne vor der Besprechung haben. Bis später auf der Straße!');
    }
    if (d.id === 'okafor') {
      await S.sag('Ben Okafor', 'Reifen, Lichter, Kofferraum – jeden Morgen. Vor zwei Jahren stand ich nachts mit einem Platten am Hafen. Seitdem prüfe ich alles zweimal.');
      return S.sag('Ben Okafor', 'Möwe 9 fährt heute den Stadtring. Wenn du uns siehst: einmal kurz die Hand heben, das gehört sich so.');
    }
    return S.sag('Linh Lührs', spaet ? 'Die Anzeige zum Unfall am Wall liegt schon bei mir. Kennzeichen, Uhrzeit, Zeugen – deine Notizen will ich nachher sehen.' : 'Lührs, Wachdienst. Alles, was ihr draußen aufnehmt, landet am Ende bei mir auf dem Tisch. Schreib leserlich, dann verstehen wir uns.');
  },
  async petersen(S) {
    await S.sag(FUNK, 'Ich bin Frau Petersen. Wenn du draußen „Möwe 14 an Leitstelle“ sagst, bin ich das am anderen Ende.');
    await S.sag(FUNK, 'Merk dir: Erst sagen, wer du bist. Dann, wo du bist. Dann, was du brauchst.');
  },

  // Dienstbeginn um sechs: Otto wartet schon im Flur der Wache.
  async dienstbeginn(S) {
    if (S.hat('dienst')) return;
    S.flag('dienst'); S.licht('tag'); S.uhr('06:00');
    await S.sag('', 'Montag, 6:00 Uhr. Polizeiwache Am Deich, Möwenbrück. Dein erster Tag im Streifendienst.');
    await S.sag(OTTO, 'Berger? Brandl. Ich bin dein Ausbilder. Dreißig Jahre Streife in dieser Stadt, und dieses Jahr ist mein letztes.');
    await S.sag(OTTO, 'Hier draußen verzeiht dir keiner, wenn du schlampst. Also machen wir alles der Reihe nach. Erst die Ausrüstung: dein Spind steht in der Umkleide, hinten links.');
    await S.sag(OTTO, 'Die Zahl für das Schloss ist deine Dienstnummer. Die steht auf deinem Ausweis – schau in deine Tasche (🎒).');
    S.ziel('Hol deine Ausrüstung aus dem Spind in der Umkleide', ['wache', -12.2, -6]);
    S.speichern();
  },
  async spind(S) {
    if (!S.hat('dienst')) return S.hinweis('Melde dich erst bei Otto Brandl. Er wartet vorn im Flur.');
    if (S.hat('umgezogen')) return S.hinweis('Dein Spind ist abgeschlossen. Ab nach Hause!');
    if (S.hat('feierabend')) {       // abends: alles zurück in den Spind und umziehen
      if (!S.hat('waffeAb')) return S.sag('', 'Erst die Pistole. Die kommt nicht in den Spind, die kommt zu Harms in die Waffenkammer.');
      S.klang('schloss'); await S.oeffne('spind');
      S.tu('greifen', { hoch: 1.35, weit: 0.5, beide: true });       // Sachen in den Spind räumen
      await S.sag('', 'Funkgerät, Handschellen, Pfefferspray, Taschenlampe: alles zurück an seinen Platz. Die Uniform kommt auf den Bügel. In Jeans und Pulli siehst du wieder aus wie jeder andere in Möwenbrück.');
      for (const s of ['funk', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel']) S.nimm(s);
      S.lass(); await S.umziehen('zivil');      // Uniform aus, Jeans und Pulli an
      S.flag('umgezogen'); S.punkte(1, 'Ausrüstung ordentlich verstaut'); S.uhr('23:25');
      await S.oeffne('spind', false);
      S.hinweis(EINKAUF_TIPP);
      S.ziel('Dein Auto steht auf dem Parkplatz hinter der Wache. Fahr nach Hause: Fleetufer 7, Parkplatz 2 vor dem Haus', DEIN_PLATZ);
      return S.speichern();
    }
    if (S.hat('spind')) return S.sag('', 'Dein Spind. Deine Jacke hängt drin, sonst ist er leer.');
    const zahl = await S.schloss('Zahlenschloss an deinem Spind');
    if (zahl === null) return;
    if (zahl !== '4172') return S.sag('', 'Das Schloss bleibt zu. (Tipp: Die Dienstnummer steht auf deinem Ausweis in der Tasche 🎒.)');
    S.klang('schloss'); await S.oeffne('spind');
    S.tu('greifen', { hoch: 1.35, weit: 0.5, beide: true });       // in den Spind greifen
    await S.sag('', 'Der Spind geht auf. Du ziehst Uniform und Schutzweste an und legst den Einsatzgürtel um: Funkgerät, Handschellen, Pfefferspray, Taschenlampe. Das Holster ist noch leer.');
    for (const s of ['funk', 'notizbuch', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel']) S.gib(s);
    S.lass(); await S.umziehen('dienst');       // ab jetzt in Uniform – und dein Auto ist der Streifenwagen
    S.flag('spind'); S.punkte(2, 'Ausrüstung vollständig');
    await S.oeffne('spind', false);
    S.ziel('Hol deine Dienstwaffe in der Waffenkammer (im Flur ganz links)', ['wache', -12.8, 3]);
  },

  // Die Waffenkammer: Hier bekommt man die Dienstpistole – aber nur, wer genau hinschaut.
  async harms(S) {
    if (!S.hat('spind')) return S.sag(HARMS, 'Erst umziehen. Ohne Einsatzgürtel kein Holster, ohne Holster keine Waffe.');
    if (S.hat('waffeAb')) return S.sag(HARMS, 'Gute Nacht, Berger. Morgen früh um sechs liegt sie wieder für Sie bereit.');
    if (S.hat('feierabend')) return AKT.waffe_ab(S);
    if (S.hat('waffe')) return S.sag(HARMS, 'Am Dienstende liegt sie wieder hier. Gesichert und vollzählig.');
    await S.sag(HARMS, 'Berger? Harms, Waffenkammer. Auf meiner Liste steht für Sie die Dienstpistole mit der Nummer MB-0417. Hier unterschreiben.');
    await S.oeffne('waffenschrank');
    S.tu('greifen', { wer: 'harms', hoch: 1.05, dauer: 0 });       // Harms legt die Pistole hin
    await S.sag('', 'Er legt eine Pistole auf den Tresen. Auf dem Verschluss ist eingeschlagen: MB-0471.');
    S.lass('harms');
    for (;;) {
      const a = await S.wahl(KIM, 'Was machst du?', [
        'Unterschreiben und die Pistole einstecken',
        '„Die Nummer stimmt nicht. Auf der Liste steht 0417, auf der Waffe 0471.“',
      ]);
      if (a === 1) break;
      await S.sag(HARMS, 'Halt. Sie haben gerade für eine Waffe unterschrieben, die nicht Ihre ist. Wenn damit etwas passiert, steht Ihr Name drunter. Lesen Sie. Nochmal.');
    }
    await S.sag(HARMS, 'Gut. Das mache ich mit allen Neuen, und die Hälfte fällt darauf herein. Hier ist die richtige: MB-0417.');
    for (;;) {
      const a = await S.wahl(HARMS, 'Die Waffe liegt vor Ihnen. Was tun Sie als Erstes?', [
        'Ins Holster stecken, wird schon stimmen',
        'Mündung in die sichere Ecke, Finger weg vom Abzug, Magazin und Lauf prüfen, sichern, dann ins Holster',
        'Probeweise auf die Tür zielen',
      ]);
      if (a === 1) break;
      if (a === 0) await S.sag(HARMS, 'Und woher wissen Sie, ob sie geladen ist? Ob sie gesichert ist? Man prüft jede Waffe selbst. Jedes Mal. Nochmal.');
      else await S.sag(HARMS, 'Hinter der Tür ist der Flur. Eine Waffe zeigt nie auf etwas, das man nicht treffen will. Nochmal.');
    }
    await S.tu('greifen', { hoch: 1.05, dauer: 1.1 }); S.lass(); S.zeig('wegstecken');       // Pistole nehmen, prüfen, ins Holster
    S.klang('schloss'); await S.oeffne('waffenschrank', false);
    S.gib('pistole'); S.flag('waffe'); S.punkte(3, 'Dienstwaffe nach Vorschrift übernommen');
    S.notiz('Dienstwaffe MB-0417 übernommen. Regel: ziehen nur, wenn jemand bewaffnet ist oder ein Leben in Gefahr ist.');
    await S.sag(HARMS, 'Eins noch, Berger. Die meisten hier ziehen sie in dreißig Jahren kein einziges Mal im Ernst. Das ist kein Zufall, das ist gute Arbeit.');
    S.ziel('Geh zum Briefing in den Besprechungsraum', ['wache', 0, -6]);
  },

  // Feierabend: Die Dienstpistole geht zurück in die Waffenkammer – genauso sorgfältig, wie man sie bekommen hat.
  async waffe_ab(S) {
    await S.sag(HARMS, 'Dienstende, Berger. Die Pistole kommt zurück in meinen Schrank.');
    let gleich = true;
    for (;;) {
      const a = await S.wahl(HARMS, 'Wie geben Sie die Waffe ab?', [
        'Aus dem Holster nehmen und über den Tresen reichen',
        'An der Entladeecke: Magazin heraus, Lauf prüfen, sichern – dann mit dem Griff voran übergeben',
        'Mit Holster und Gürtel auf den Tresen legen',
      ]);
      if (a === 1) break;
      gleich = false;
      if (a === 0) await S.sag(HARMS, 'Und wenn sie noch geladen ist? Entladen wird an der Entladeecke und nirgends sonst. Nochmal.');
      else await S.sag(HARMS, 'Ich nehme nur an, was ich leer und gesichert gesehen habe. Nochmal.');
    }
    await S.tu('greifen', { hoch: 1.05, dauer: 1.1 });       // die Pistole über den Tresen reichen
    await S.oeffne('waffenschrank');
    S.tu('schreiben');       // unterschreiben
    await S.sag(HARMS, 'MB-0417, gesichert und vollzählig. Hier unterschreiben. Für den ersten Tag war das ordentlich, Berger.');
    S.klang('schloss'); await S.oeffne('waffenschrank', false);
    S.nimm('pistole'); S.flag('waffeAb');
    if (gleich) S.punkte(1, 'Waffe nach Vorschrift abgegeben');
    S.ziel('Bring deine Ausrüstung in den Spind und zieh dich um', ['wache', -12.2, -6]);
  },

  async selin(S) {
    if (!S.hat('spind')) return S.sag(SELIN, 'Morgen. Erst umziehen und Ausrüstung holen, dann sehen wir uns beim Briefing.');
    if (S.hat('briefing')) return S.sag(SELIN, 'Guten Dienst, Berger. Und hören Sie auf Brandl – der kennt hier jeden Stein.');
    if (!S.hat('waffe')) return S.sag(SELIN, 'Ihr Holster ist leer, Berger. Ohne Dienstwaffe fährt bei mir niemand Streife. Waffenkammer, im Flur links.');
    S.uhr('06:30');
    await S.sag(SELIN, 'Morgen zusammen. Das ist Kim Berger, ab heute bei uns, auf dem Wagen von Brandl.');
    await S.sag(SELIN, 'Meldung eins: Vor der Kita Sonnenhang wird die Ausfahrt zugeparkt. Das ist dort auch der Rettungsweg. Bitte hinfahren.');
    await S.sag(SELIN, 'Meldung zwei: Wochenmarkt. Seit drei Wochen arbeitet dort ein Taschendieb, wir haben vier Anzeigen. Er rempelt die Leute im Gedränge an.');
    await S.sag(SELIN, 'Meldung drei: Das Stadtmuseum hat eine neue Alarmanlage. Letzte Woche hat sie zweimal falsch ausgelöst. Wir fahren trotzdem jeden Alarm an.');
    const a = await S.wahl('', 'Was machst du während des Briefings?', ['Alles ins Notizbuch schreiben', 'Nur gut zuhören', 'Aus dem Fenster schauen']);
    if (a === 0) {
      await S.tu('schreiben', { dauer: 2.5 }); S.lass();
      S.punkte(2, 'Im Briefing mitgeschrieben');
      S.notiz('Briefing: Kita Sonnenhang – Ausfahrt und Rettungsweg werden zugeparkt');
      S.notiz('Briefing: Wochenmarkt – Taschendieb, rempelt Leute im Gedränge an');
      S.notiz('Briefing: Museum – neue Alarmanlage, zweimal Fehlalarm');
    } else if (a === 1) S.punkte(1, 'Im Briefing zugehört');
    else await S.sag(SELIN, 'Berger! Was ich hier sage, brauchen Sie in zwei Stunden auf der Straße.');
    await S.sag(SELIN, 'Brandl und Berger fahren Möwe 14. Passt aufeinander auf.');
    S.flag('briefing');
    await S.sag(OTTO, 'Ich warte im Hof am Wagen. Durch den Flur und dann die große Tür.');
    S.ziel('Geh in den Hof und prüfe den Streifenwagen (4 gelbe Stellen)', ['wache', 6, 14]);
  },

  async check(S, d) {
    // Hingehen und hinschauen: an den Scheinwerfer, in die Hocke an den Reifen, in den Kofferraum (der Wagen steht in der Mitte der vier Stellen)
    const WIE = { c_vorn: ['greifen', { hoch: 0.85 }, 0, -3.2], c_reifen1: ['hocken', { hoch: 0.35 }, 1.8, -1.3], c_reifen2: ['hocken', { hoch: 0.35 }, -1.8, 1.3], c_heck: ['greifen', { hoch: 1.0, beide: true }, 0, 3.2] }[d.id];
    if (WIE && d.x !== undefined) S.tu(WIE[0], { ...WIE[1], zu: [d.x + WIE[2], d.z + WIE[3]] });
    await S.sag('', CHECKS[d.id]);
    S.lass();
    S.flag(d.id);
    const fertig = Object.keys(CHECKS).filter(k => S.hat(k)).length;
    if (fertig < 4) return S.ziel(`Prüfe den Streifenwagen (${fertig} von 4)`, ['wache', 6, 14]);
    S.flag('wagen'); S.punkte(3, 'Wagen vor der Fahrt geprüft');
    await S.sag(OTTO, 'Alles in Ordnung. Das machen wir jeden Tag so. Wenn bei einem Einsatz das Licht nicht geht, ist es zu spät.');
    S.ziel('Steig in den Streifenwagen und fahr durch das Tor auf die Straße', ['wagen']);
  },

  async einsteigen_hof(S) {
    if (S.hat('feierabend')) return S.hinweis('Feierabend. Möwe 14 bleibt heute Nacht auf dem Hof.');
    const n = lieferung(S);
    if (n && !S.hat('hof' + n)) { S.auto(true); return AKT.eingestiegen(S); }      // noch gar nicht auf Platz 8 geparkt: einfach weiterfahren
    if (n) {       // Wir liefern gerade jemanden ein: Losgefahren wird erst, wenn die Zellentür zu ist und die Waffe wieder im Holster steckt.
      if (!S.hat('zelle' + n)) return S.sag(OTTO, `Wir fahren erst, wenn ${n === 1 ? 'Timo' : 'der Taschendieb'} in der Zelle sitzt. Der Gewahrsam hat seine eigene Tür: rechts am Gebäude, wo die gelben Streifen auf dem Boden sind.`);
      if (!S.hat('zurueck' + n)) return S.sag(OTTO, 'Moment. Schau mal an deinen Gürtel, Kim. Fällt dir etwas auf? … Genau. Deine Pistole liegt noch im Schließfach. Ohne die fährst du mir nicht vom Hof.');
      return AKT['abfahrt' + n](S);
    }
    if (!S.hat('wagen')) {
      return S.sag(OTTO, 'Halt, nicht so schnell! Erst gehen wir einmal um den Wagen. Stell dir vor, uns platzt mitten im Einsatz ein Reifen.');
    }
    // Später am Tag steht der Wagen vielleicht wieder auf dem Hof: Dann steigt man einfach ein.
    if (S.hat('los')) { S.auto(true); return AKT.eingestiegen(S); }
    S.flag('los'); S.uhr('07:00');
    S.auto(true);          // Der Wagen bleibt, wo er steht: Vom Hof fährt man selbst durch das Tor auf die Wachstraße.
    await S.sag(OTTO, 'Bevor wir losfahren, melden wir uns bei der Leitstelle an. Drück auf das Funkgerät (📻).');
    S.ziel('Melde dich über Funk bei der Leitstelle an (📻)', null);
  },

  // ------------------------------------------------------------------ Funk
  async f_anmelden(S) {
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Brandl und Berger, wir sind einsatzbereit.');
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Morgen, Otto. Willkommen an Bord, Kim.');
    await S.sag(FUNK, 'Erster Auftrag: Kita Sonnenhang im Süden der Stadt. Ein Auto blockiert die Ausfahrt.');
    S.flag('angemeldet'); S.punkte(1, 'Über Funk angemeldet');
    await S.sag(OTTO, 'Du fährst. Pfeiltasten oder die Knöpfe unten. In der Stadt höchstens 50. Wo wir hinmüssen, steht auf der Stadtkarte. Wenn du dich verfährst: Oben rechts ist das Navi.');
    await S.sag(OTTO, 'Der Knopf 🚨 hat drei Stufen: aus, nur Blaulicht, Blaulicht mit Sirene. Beides nur, wenn es wirklich eilt. Ein Falschparker eilt nicht.');
    S.ziel('Fahre zur Kita Sonnenhang', ['stadt', -44, 60]);
    S.speichern();
  },
  async f_kennz(S) {
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Bitte Halter abfragen. Kennzeichen MÖ-KB 512, grauer Kombi.');
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Halter ist Jens Kruse, Bäckerei Kruse. Das ist gleich neben der Kita.');
    S.flag('halter'); S.punkte(2, 'Halter über Funk abgefragt');
    S.notiz('Halter des Kombi: Jens Kruse, Bäckerei Kruse (neben der Kita)');
    S.ziel('Sprich mit dem Bäcker', ['stadt', -21.5, 49.4]);
  },
  async f_kita_fertig(S) {
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Einsatz Kita erledigt, die Ausfahrt ist frei.');
    await S.sag(FUNK, 'Verstanden, Möwe 14. Im Moment liegt nichts an. Bleibt auf Streife.');
    S.flag('kitaGemeldet'); S.punkte(1, 'Einsatz-Ende gemeldet'); S.uhr('08:15');
    await S.sag(OTTO, 'Streife heißt: fahren, schauen, da sein. Dreh eine Runde durch die Stadt. Wenn die Leitstelle uns braucht, meldet sie sich.');
    S.streife('ruf_unfall', 30);
    S.speichern();
  },
  // Funkspruch während der Streife: der Verkehrsunfall
  async ruf_unfall(S) {
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Verkehrsunfall in der Marktstraße, südlich der Bäckergasse. Zwei Fahrzeuge, eine Person verletzt. Der Rettungswagen ist alarmiert, ihr seid am nächsten.');
    S.flag('unfall'); S.uhr('08:40');
    await S.sag(OTTO, 'Das eilt. Drück zweimal auf 🚨: einmal ist nur Blaulicht, zweimal ist Blaulicht mit Sirene. Mit Blaulicht machen die anderen Platz – mit Sirene hören sie uns schon, bevor sie uns sehen.');
    S.ziel('Fahre mit Blaulicht und Sirene zur Unfallstelle in der Marktstraße', ['stadt', -85, 96]);
    S.speichern();
  },
  // Der Halter des dunklen Kombi: Der Wagen ist gestohlen. Der Fahrer hört mit – und flieht.
  async f_unfall(S) {
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Halterabfrage. MÖ-TR 388, dunkelblauer Kombi, beteiligt am Unfall Marktstraße.');
    await S.sag(FUNK, 'Möwe 14, Vorsicht: Das Fahrzeug ist seit heute Nacht als gestohlen gemeldet. Es stand am Güterbahnhof.');
    S.punkte(2, 'Kennzeichen über Funk abgefragt');
    S.klang('rumms'); S.bild('stoss_otto');
    await S.sag('', 'Der junge Mann hat mitgehört. Er rammt Otto die Schulter in die Seite, Otto prallt gegen den Kotflügel. Der Mann reißt die Fahrertür auf und greift unter das Lenkrad. Zwei Kabel, ein Funke – der Motor heult auf.');
    S.bild('kombi_zurueck');       // Bildergeschichte: Das Bild bleibt, bis der Kombi wirklich weg ist
    for (;;) {
      const a = await S.wahl(KIM, 'Der Kombi setzt mit durchdrehenden Reifen zurück. Was tust du?', [
        'Dich vor den Wagen stellen: „Halt! Polizei!“',
        'Waffe ziehen und auf die Reifen schießen',
        'Zur Seite springen, Kennzeichen und Richtung durchgeben, zum Streifenwagen laufen',
      ]);
      if (a === 2) break;
      if (a === 0) await S.sag(OTTO, 'Weg da! Niemand stellt sich vor ein Auto, das flieht. Blech hält man nicht mit dem Körper auf. Was macht man stattdessen?');
      else { S.flag('waffeFalsch3'); S.zeig('ziehen', true); await S.sag(OTTO, 'Nein! Mitten in der Stadt, mit Leuten auf dem Gehweg? Hier wird nicht geschossen. Was macht man stattdessen?'); S.zeig('wegstecken'); }
    }
    S.bild('kombi_flieht');
    await S.sag('', 'Der Kombi schrammt am roten Wagen entlang und jagt die Marktstraße hinunter nach Süden. Glassplitter rieseln auf den Asphalt.');
    S.bild('funk_flucht');         // bleibt bis zum Ende der Stelle – dann ist der Kombi im Spiel schon unterwegs
    await S.sag(KIM, 'Möwe 14 an alle: Fahrerflucht nach Unfall! Gestohlener dunkelblauer Kombi, MÖ-TR 388, Marktstraße Richtung Süden. Wir nehmen die Verfolgung auf.');
    if (!S.hat('verst_unfall')) S.kommt('streife', [-87.5, 68], { aus: [0, -1], regeln: 'unfall', bis: 'jagdFertig' });       // die Kollegen von Möwe 12 kommen von Norden (wenn du sie nicht schon gerufen hast)
    await S.sag(OTTO, 'Mir fehlt nichts, nur die Rippen. Die Sanitäter kümmern sich um Frau Jansen, und da hinten kommt Möwe 12 und übernimmt die Unfallstelle. In den Wagen, Kim! Blaulicht UND Sirene – jetzt brauchen wir beides.');
    S.flag('flucht'); S.uhr('09:05');
    S.notiz('Unfall Marktstraße: Der dunkle Kombi MÖ-TR 388 ist gestohlen (Güterbahnhof). Fahrer hat Otto gestoßen und ist geflohen.');
    S.ziel('Steig ein und verfolge den dunkelblauen Kombi – mit Blaulicht und Sirene!', null);
    S.speichern();
  },
  // Der Knopf "📻 Verstärkung" (im Einsatz immer zu sehen): Die Kollegen von Möwe 12 kommen. Bei einer Verfolgung zu Fuß schneiden sie
  // dem Flüchtenden den Weg ab (das macht main.js selbst, ohne Gespräch – hier steht, was man vorher und nachher über Funk hört).
  async verstaerkung(S) {
    const schon = n => S.hat('verst_' + n) ? S.sag(FUNK, 'Möwe 12 ist schon unterwegs, Möwe 14.') : null;
    if (S.hat('unfall') && !S.hat('flucht')) {
      if (schon('unfall')) return schon('unfall');
      await S.sag(KIM, 'Möwe 14 an Leitstelle: Wir brauchen einen zweiten Wagen an der Unfallstelle Marktstraße.');
      await S.sag(FUNK, 'Verstanden, Möwe 14. Möwe 12 kommt zu euch.');
      S.flag('verst_unfall'); S.kommt('streife', [-87.5, 68], { aus: [0, -1], regeln: 'unfall', bis: 'jagdFertig' });
    } else if (S.hat('flucht') && !S.hat('jagdFertig')) {
      if (schon('jagd')) return schon('jagd');
      await S.sag(KIM, 'Möwe 14 an alle: Wir brauchen Verstärkung bei der Verfolgung! Dunkelblauer Kombi, MÖ-TR 388.');
      await S.sag(FUNK, 'Möwe 12 fährt euch hinterher, Möwe 14. Bleibt dran und passt auf euch auf.');
      S.flag('verst_jagd'); S.punkte(1, 'Verstärkung gerufen');
    } else if (S.hat('markt') && !S.hat('marktFertig')) {
      if (schon('markt')) return schon('markt');
      await S.sag(KIM, 'Möwe 14 an Leitstelle: Wir brauchen einen zweiten Wagen am Wochenmarkt. Ohne Blaulicht.');
      await S.sag(FUNK, 'Verstanden. Möwe 12 kommt leise von der Südseite.');
      S.flag('verst_markt'); S.punkte(1, 'Verstärkung gerufen');
      S.kommt('streife', DIEB_HATZ.anfahrt.ziel, { aus: DIEB_HATZ.anfahrt.aus, zu: [[-52, -7], [-48, -7.5]], bis: 'abgabe2' });
    } else if (S.hat('alarm') && !S.hat('museumFertig')) {
      if (schon('museum')) return schon('museum');
      await S.sag(KIM, 'Möwe 14 an Leitstelle: Wir brauchen Verstärkung am Stadtmuseum.');
      await S.sag(FUNK, 'Möwe 12 sichert die Rückseite zum Wall, Möwe 14.');
      S.flag('verst_museum');
    }
  },
  async f_beschreibung(S) {
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Taschendieb auf dem Markt. Männlich, Mitte zwanzig, grüne Jacke, blauer Rucksack.');
    await S.sag(FUNK, 'Verstanden. Möwe 12 stellt sich an die Ausfahrt zum Wall, falls er euch durchgeht.');
    S.flag('beschr'); S.punkte(2, 'Beschreibung durchgegeben');
  },

  // ------------------------------------------------------------------ Einsatz 1: Kita
  async z_kita(S) {
    await S.sag(OTTO, 'Da vorn steht er, direkt vor der Ausfahrt. Halt an und steig aus (Knopf „Aussteigen“).');
    S.ziel('Sieh dir den grauen Wagen an', ['stadt', -36.25, 56.4]);
  },
  async erzieherin(S) {
    if (S.hat('kitaFertig')) return S.sag('Erzieherin', 'Vielen Dank! Der Bus ist gut durchgekommen.');
    await S.sag('Erzieherin', 'Gut, dass Sie da sind. Der graue Wagen steht schon wieder vor unserer Ausfahrt. Das ist auch unser Rettungsweg – und gleich kommt der Bus mit den Kindern zurück.');
    if (!S.hat('erz')) { S.flag('erz'); S.punkte(1, 'Zeugin befragt'); S.notiz('Erzieherin: Der graue Wagen steht öfter vor der Ausfahrt (Rettungsweg), der Bus kommt gleich'); }
  },
  async falschparker(S) {
    S.tu('greifen', { hoch: 1.25, weit: 0.42 });       // die Hand an die Scheibe und hineinschauen
    await S.sag('', 'Ein grauer Kombi. Er steht genau vor der Ausfahrt der Kita. Niemand sitzt drin. Kennzeichen: MÖ-KB 512.');
    S.lass();
    if (S.hat('kennz')) return;
    S.flag('kennz'); S.notiz('Falschparker an der Kita: grauer Kombi, Kennzeichen MÖ-KB 512');
    await S.tu('schreiben', { dauer: 1.6 }); S.lass();       // Kennzeichen ins Notizbuch
    await S.sag(OTTO, 'Wem gehört der Wagen? Das weiß die Leitstelle. Dafür haben wir den Funk (📻).');
    S.ziel('Frage über Funk das Kennzeichen ab (📻)', null);
  },
  async baecker(S) {
    if (S.hat('kitaFertig')) return S.sag('Bäcker Kruse', 'Kommt nicht wieder vor! Möchten Sie ein Franzbrötchen für den Weg?');
    if (!S.hat('halter')) return S.sag('Bäcker Kruse', 'Moin! Frische Brötchen? Heute sind die Rosinenschnecken besonders gut.');
    for (;;) {
      const a = await S.wahl(KIM, 'Was sagst du zu Herrn Kruse?', [
        'Guten Morgen, Herr Kruse. Ihr Wagen steht vor der Ausfahrt der Kita. Bitte fahren Sie ihn sofort weg.',
        'He! Können Sie nicht lesen? Weg mit der Karre!',
        'Ich schreibe Ihnen jetzt einen Strafzettel.',
      ]);
      if (a === 0) break;
      if (a === 1) await S.sag(OTTO, 'Stopp, Kim. Wer brüllt, hat schon verloren. Sachlich bleiben – gerade, wenn der andere im Unrecht ist. Nochmal.');
      else await S.sag(OTTO, 'Erst grüßen und erklären, worum es geht. Dann kann man immer noch über einen Zettel reden. Nochmal.');
    }
    await S.sag('Bäcker Kruse', 'Verdammt, die Ausfahrt. Ich wollte nur schnell das Mehl ausladen. Ich fahre sofort weg.');
    const b = await S.wahl(KIM, 'Und was machst du jetzt?', [
      'Mündliche Verwarnung: „Dieses Mal bleibt es dabei. Beim nächsten Mal kostet es 35 Euro.“',
      'Trotzdem gleich einen Strafzettel über 35 Euro schreiben',
      'Nichts weiter sagen',
    ]);
    if (b === 0) { S.punkte(3, 'Sachlich und deutlich'); await S.sag(OTTO, 'Genau richtig: ruhig, aber deutlich. Er weiß jetzt Bescheid.'); }
    else if (b === 1) { S.punkte(2, 'Falschparker verwarnt'); await S.sag(OTTO, 'Das darfst du. Beim ersten Mal reicht aber oft eine Verwarnung – er hat es ja sofort eingesehen.'); }
    else { S.punkte(1, 'Ausfahrt frei'); await S.sag(OTTO, 'Du hättest ihm sagen sollen, dass es beim nächsten Mal Geld kostet. Sonst steht er morgen wieder da.'); }
    S.flag('kitaFertig');
    S.bild('baecker_faehrt');
    await S.sag('', 'Herr Kruse fährt seinen Wagen weg. Zwei Minuten später biegt der Bus in die Ausfahrt.');
    S.bild();
    await S.sag(OTTO, 'Jetzt sagen wir der Leitstelle, dass wir hier fertig sind.');
    S.ziel('Melde über Funk: Einsatz erledigt (📻)', null);
  },

  // ------------------------------------------------------------------ Einsatz 2: Verkehrsunfall mit Fahrerflucht
  async z_unfall(S) {
    await S.sag(OTTO, 'Da vorn. Zwei Wagen, einer halb auf dem Gehweg. Halt mit Abstand dahinter an.');
    await S.sag(OTTO, 'Die Sirene brauchen wir jetzt nicht mehr. Aber das Blaulicht bleibt an, wenn wir aussteigen: Das ist unsere Absperrung, damit uns keiner hinten reinfährt.');
    // Die Leitstelle schickt gleich Möwe 12 hinterher: Jan Dirks und Meike Tammen sperren die Marktstraße und regeln den Verkehr
    // (Kelle, Leitkegel; die Autos wenden vor ihnen). Dann ist auch der Knopf "Verstärkung" hier schon erledigt.
    if (!S.hat('verst_unfall')) { S.flag('verst_unfall'); S.kommt('streife', [-87.5, 68], { aus: [0, -1], regeln: 'unfall', bis: 'jagdFertig' });
      S.hinweis('📻 Leitstelle: Möwe 12 ist unterwegs – sperrt die Marktstraße und regelt den Verkehr.'); }
    S.ziel('Sichere die Unfallstelle und sieh nach der verletzten Fahrerin', ['stadt', -90.2, 107.3]);
  },
  async verletzte(S) {
    const F = 'Frau Jansen';
    if (S.hat('ersteHilfe')) return S.sag(F, 'Es geht schon. Mir ist nur schwindelig. Wann kommt denn der Rettungswagen?');
    if (!S.hat('gesichert')) {
      S.flag('gesichert');
      if (S.blaulicht() >= 1) S.punkte(1, 'Unfallstelle mit Blaulicht gesichert');
      else { await S.sag(OTTO, 'Moment, Kim. Unser Blaulicht ist aus, und wir stehen mitten auf der Fahrbahn. Ich schalte es ein. Beim nächsten Mal denkst du selbst daran.'); S.blaulichtAn(1); }
    }
    await S.sag('', 'Die Frau sitzt hinter dem Steuer des roten Wagens, die Tür steht offen. Sie hält sich den Nacken. Der Motor läuft noch, es riecht nach Benzin.');
    for (;;) {
      const a = await S.wahl(KIM, 'Was tust du zuerst?', [
        'Sie am Arm aus dem Wagen ziehen, weg von der Straße',
        'Erst den anderen Fahrer zur Rede stellen',
        'Ansprechen, Motor aus, Zündschlüssel ziehen. Sie bleibt sitzen und hält den Kopf still, bis der Rettungswagen da ist',
      ]);
      if (a === 2) { await S.tu('buecken', { hoch: 0.95, dauer: 1.4 }); S.lass(); break; }       // in den Wagen greifen: Motor aus, Schlüssel ziehen
      if (a === 0) await S.sag(OTTO, 'Halt! Sie hat Schmerzen im Nacken. So jemanden bewegt man nur, wenn der Wagen brennt. Nochmal.');
      else await S.sag(OTTO, 'Der läuft uns nicht weg. Menschen zuerst, Kim. Nochmal.');
    }
    S.punkte(2, 'Erste Hilfe an der Unfallstelle');
    await S.sag(F, 'Ich habe für die Radfahrerin gebremst, ganz normal. Und dann hat es von hinten gekracht. Der muss gerast sein.');
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Unfallstelle Marktstraße gesichert. Eine Verletzte, ansprechbar, Schmerzen im Nacken. Kraftstoff läuft aus.');
    await S.sag(FUNK, 'Verstanden. Der Rettungswagen ist gleich bei euch, die Feuerwehr kommt wegen des Benzins.');
    // Der Rettungswagen kommt wirklich angefahren: von Süden die Marktstraße herauf. Ärztin und Sanitäter gehen zu Frau Jansen.
    S.kommt('rtw', [-82.6, 112], { aus: [0, 1], zu: [[-89.3, 109.6], [-89.0, 105.6]], bis: 'jagdFertig',
      // Sie arbeiten wirklich: Die Ärztin beugt sich zu Frau Jansen in den Wagen, der Sanitäter kniet mit dem Notfallkoffer daneben.
      // Fährt der Kombi davon (Merker flucht), bringen sie die Verletzte in den Rettungswagen und fahren los.
      arbeit: { wege: [[[-81.5, 108.0], [-84, 107.6], [-90.5, 108.1]], [[-89.7, 107.2]]], zu: [-91.7, 107.8], tun: [['buecken', { hoch: 0.95 }], ['hocken', {}]], koffer: [-90.23, 107.36, 0.4], ab: 'flucht' } });
    await S.sag('', 'Von Süden hörst du ein Martinshorn näher kommen.');
    S.flag('ersteHilfe');
    S.notiz('Unfall Marktstraße: Frau Jansen (roter Wagen) hat für eine Radfahrerin gebremst, der dunkle Kombi ist hinten aufgefahren. Sie hat Schmerzen im Nacken.');
    S.ziel('Befrage die Zeugin und den Fahrer des dunklen Kombi', null);
  },
  async zeugin(S) {
    await S.sag('Radfahrerin', 'Ich wollte hier über die Straße. Die Frau im roten Wagen hat für mich gehalten. Der Dunkle dahinter kam viel zu schnell – der hat nicht einmal versucht zu bremsen.');
    await S.sag('Radfahrerin', 'Und danach wollte er sofort weiter! Aber sein Motor ist nicht mehr angesprungen. Seitdem steht er da und schaut dauernd die Straße hinunter.');
    if (!S.hat('zeugin')) { S.flag('zeugin'); S.punkte(1, 'Zeugin befragt'); S.notiz('Zeugin (Radfahrerin): Der dunkle Kombi war viel zu schnell und hat nicht gebremst. Der Fahrer wollte gleich weiterfahren.'); }
  },
  async unfallfahrer(S) {
    if (!S.hat('ersteHilfe')) return S.sag(OTTO, 'Erst die Verletzte, Kim. Der hier kann stehen.');
    if (S.hat('uPapiere')) return S.sag('Junger Mann', 'Kann ich jetzt endlich los? Ich hab doch gesagt, die Papiere liegen zu Hause.');
    for (;;) {
      const a = await S.wahl(KIM, 'Wie sprichst du den Fahrer an?', [
        '„Guten Morgen. Sind Sie verletzt? … Dann bitte Führerschein und Fahrzeugschein.“',
        '„Sind Sie eigentlich wahnsinnig? Sie hätten die Frau umbringen können!“',
        '„Sie können gehen. Wir haben ja Ihr Kennzeichen.“',
      ]);
      if (a === 0) break;
      if (a === 1) await S.sag(OTTO, 'Sachlich, Kim. Was er falsch gemacht hat, klärt der Bericht, nicht dein Ärger. Nochmal.');
      else await S.sag(OTTO, 'Bei einem Unfall mit einer Verletzten geht keiner, bevor wir wissen, wer er ist. Nochmal.');
    }
    await S.sag('Junger Mann', 'Mir fehlt nichts. Papiere … hab ich nicht dabei. Liegen zu Hause. Ist doch nur Blech, oder? Kann ich los?');
    await S.sag('', 'Er ist höchstens zwanzig. Er sieht dich nicht an. Sein Blick geht immer wieder zu seinem Wagen und die Straße hinunter.');
    S.flag('uPapiere'); S.punkte(1, 'Fahrer richtig angesprochen');
    await S.sag(OTTO, 'Keine Papiere, und er hat es eilig. Sieh dir seinen Wagen an, Kim. Genau.');
    S.ziel('Sieh dir den dunklen Kombi genau an (👁)', null);
  },
  async unfallwagen(S) {
    if (!S.hat('ersteHilfe')) return S.sag(OTTO, 'Erst die Verletzte, Kim. Der hier kann stehen.');       // sonst ließe sich die Erste Hilfe überspringen (Review vom 29.12.2026)
    await S.sag('', 'Ein dunkelblauer Kombi. Die Front ist eingedrückt, darunter tropft Kühlwasser. Kennzeichen: MÖ-TR 388.');
    S.tu('greifen', { hoch: 1.25, weit: 0.42 });
    S.bild('kabel');
    await S.sag('', 'Du schaust durch die Seitenscheibe: Die Verkleidung unter dem Lenkrad ist abgerissen, zwei Kabel hängen heraus. Im Zündschloss steckt kein Schlüssel.');
    S.bild();
    S.lass();
    if (S.hat('uKennz')) return;
    S.flag('uKennz'); S.punkte(1, 'Genau hingesehen');
    S.notiz('Dunkelblauer Kombi MÖ-TR 388: kein Schlüssel im Zündschloss, Kabel hängen unter dem Lenkrad heraus.');
    await S.sag(OTTO, '(leise) Kurzgeschlossen. Sag ihm nichts. Erst die Abfrage über Funk (📻). Und ich stelle mich neben ihn.');
    S.ziel('Frage über Funk das Kennzeichen MÖ-TR 388 ab (📻)', null);
  },
  async roterwagen(S) {
    await S.sag('', S.hat('flucht') ? 'Der rote Wagen wartet auf den Abschleppdienst. Heck eingedrückt, an der Seite eine lange frische Schramme in Dunkelblau.'
      : 'Ein roter Wagen, halb auf dem Gehweg. Das Heck ist eingedrückt, der Kofferraum steht einen Spalt offen. Darunter breitet sich eine schillernde Pfütze aus.');
  },
  // Die Verfolgung ist zu Ende: Der Fluchtwagen sitzt in der Sackgasse fest. (Das Spiel ruft diese Stelle von selbst auf.)
  async jagd_ende(S) {
    if (S.hat('jagdFertig')) return;
    const m12 = () => S.kommt('streife', M12_FINK, { aus: [0.45, -0.89], zu: [[-343.5, 580], [-340.5, 577.5]], bis: 'abgabe1' });
    if (S.hat('verst_jagd')) m12();       // Verstärkung gerufen: Möwe 12 ist hinter uns hergefahren
    S.bild('finkenstieg');
    await S.sag('', 'Finkenstieg – eine Sackgasse. Der Kombi rutscht über den Wendeplatz, kracht mit der Nase in eine Gartenmauer und bleibt quer stehen. Aus der Motorhaube steigt Dampf.');
    for (;;) {
      const a = await S.wahl(KIM, 'Er sitzt noch im Wagen. Wie gehst du vor?', [
        'Bis an seine Fahrertür heranfahren und sie aufreißen',
        'Aussteigen und mit gezogener Waffe auf den Wagen zugehen',
        'Den Streifenwagen quer stellen, hinter der offenen Tür bleiben: „Polizei! Motor aus! Hände aus dem Fenster!“',
      ]);
      if (a === 2) break;
      if (a === 0) await S.sag(OTTO, 'Zu nah. Du weißt nicht, was er vorhat. Abstand halten, Deckung nehmen, ansprechen. Nochmal.');
      else { S.flag('waffeFalsch3'); await S.sag(OTTO, 'Siehst du bei ihm eine Waffe? Ich auch nicht. Ein Autodieb, der festsitzt. Die Pistole bleibt im Holster. Nochmal.'); }
    }
    // Er rennt – und zwar wirklich: Timo läuft durch die Gärten, du hinterher. Entwischt er, geht es von vorn los.
    S.flag('timoRaus', true); S.bild('tuer_auf');
    await S.sag('', 'Sekundenlang passiert nichts. Dann fliegt die Fahrertür auf. Der Junge springt heraus und rennt los, zwischen den Häusern hindurch in die Gärten. Er humpelt – beim Aufprall hat er sich das Knie angeschlagen.');
    S.bild(); S.auto(false);
    let wie;
    for (;;) {
      S.ziel('Fang den Fahrer! Lauf ihm nach und halt ihn fest', null);
      wie = await S.verfolge('timo', TIMO_HATZ);
      if (wie) break;
      await S.sag(OTTO, 'Du hast ihn aus den Augen verloren! Aber weit kommt er mit dem Knie nicht. Da – er ist wieder am Kombi. Nochmal, und schneid ihm den Weg ab!');
    }
    S.bild(wie === 'gestellt' ? 'timo_gestellt' : 'timo_gefasst');
    if (wie === 'gestellt') await S.sag('', 'Vor ihm stehen die Kollegen von Möwe 12, hinter ihm du. Der Junge bleibt stehen, hebt die Hände und lässt sich auf den Rasen sinken.');
    else await S.sag('', 'Du bekommst seine Kapuze zu fassen. Er strauchelt, das Knie gibt nach, und er geht auf dem Rasen zu Boden.');
    for (;;) {
      const a = await S.wahl(KIM, 'Er liegt halb auf dem Rasen und versucht hochzukommen. Was tust du?', [
        'Dich auf ihn werfen und ihm das Knie in den Rücken drücken',
        'Arme auf den Rücken, Handschellen, nach Waffen abtasten: „Sie sind vorläufig festgenommen.“ Dann nach dem Knie sehen',
        'Pfefferspray, sicher ist sicher',
      ]);
      if (a === 1) break;
      if (a === 0) await S.sag(OTTO, 'Er liegt doch schon. So viel Zwang wie nötig und kein bisschen mehr. Nochmal.');
      else await S.sag(OTTO, 'Er greift dich nicht an, er will nur weg und kann nicht. Das Spray ist für Angriffe. Nochmal.');
    }
    S.klang('schloss'); S.klang('festnahme');
    S.punkte(3, 'Flüchtigen nach Vorschrift gestellt');
    if (!S.hat('waffeFalsch3')) S.punkte(1, 'Die Waffe im Holster gelassen');
    const fahrt = S.jagd();
    if (fahrt.rumms === 0) { S.punkte(2, 'Verfolgt, ohne etwas zu rammen'); S.orden('ruhig1'); }
    if (fahrt.sirene) S.punkte(1, 'Mit Blaulicht und Sirene verfolgt');
    else await S.sag(OTTO, 'Eins noch: Bei einer Verfolgung läuft die Sirene. Die Leute müssen hören, dass da etwas angerast kommt. Blaulicht allein sieht keiner, der um die Ecke biegt.');
    S.bild('festnahme_timo');
    await S.sag('', 'Die Handschellen rasten ein. Der Junge heißt Timo Reents, neunzehn Jahre, kein Führerschein. Er zittert am ganzen Körper.');
    S.bild('timo_gestaendnis');
    await S.sag('Timo', 'Ich hab den nicht geklaut! Also … nicht für mich. Einer hat mir fünfzig Euro gegeben. Ich sollte den Wagen heute Abend am Ostring abstellen, Schlüssel auf den Hinterreifen, fertig.');
    await S.sag(KIM, 'Wer?');
    await S.sag('Timo', 'Kenn ich nicht. So ein Großer mit Lederjacke. Der hat beim Gehen ein Bein nachgezogen. Mit dem legt man sich nicht an.');
    S.notiz('Timo Reents (19) sollte den gestohlenen Kombi heute Abend am Ostring abstellen, für 50 Euro. Auftraggeber: großer Mann, Lederjacke, zieht ein Bein nach.');
    await S.sag(OTTO, 'Ein gestohlener Wagen, der abends am Ostring bereitstehen soll. Das ist kein Jugendstreich, Kim. Schreib es genau so in den Bericht.');
    if (S.hat('verst_jagd')) await S.sag('', 'Die Kollegen von Möwe 12 sichern den Kombi, bis der Abschleppwagen kommt. Du merkst erst jetzt, wie schnell dein Herz schlägt.');
    else { m12(); await S.sag('', 'Hinter euch hält Möwe 12. Die beiden Kollegen sichern den Kombi, bis der Abschleppwagen kommt. Du merkst erst jetzt, wie fest du das Lenkrad gehalten hast.'); }
    S.bild('timo_wagen');
    await S.sag('', 'Ihr bringt Timo zurück zum Streifenwagen. Er humpelt, Otto stützt ihn.');
    S.zumWagen(); S.bild();
    S.blaulichtAn(0);
    await S.sag(OTTO, 'Wer festnimmt, liefert auch ab. Timo kommt hinten in unseren Wagen, und wir bringen ihn zur Wache. Blaulicht bleibt aus – er läuft uns nicht mehr weg.');
    S.flag('jagdFertig'); S.flag('gefangen1'); S.uhr('09:40');
    S.ziel('Bring Timo zur Wache (das Tor zum Hof ist in der Wachstraße)', ['stadt', 35, -2.5]);
    S.speichern();
  },
  // ------------------------------------------------------------------ Gewahrsam: Wer festnimmt, liefert auch ein
  // Der Ablauf wie in einer echten Wache: auf den Hof fahren → Waffe ins Schließfach → durchsuchen und alles aufschreiben →
  // in die Zelle bringen → Waffe wieder holen → zurück zum Wagen. Merker je Einlieferung n (1 = Timo, 2 = der Taschendieb):
  // fach n (Waffe eingeschlossen), sucht n (durchsucht), zelle n (Tür zu), zurueck n (Waffe wieder im Holster), abgabe n (wieder losgefahren).
  async z_abgabe1(S) {
    await S.sag(OTTO, OTTO_HOF1);
    S.ziel('Fahr durch das Tor auf den Hof und park auf Platz 8', ['wache', 6, 14]);
  },
  // Auf Platz 8 angekommen: aussteigen und den Festgenommenen von der Rückbank holen.
  async z_hof1(S) {
    if (!S.hat('zone_za1')) await S.sag(OTTO, OTTO_HOF1);      // wer von hinten auf den Hof kommt, hört es erst hier
    S.blaulichtAn(0); S.auto(false); S.flag('hof1');
    S.bild('timo_hof');
    await S.sag('', 'Das Schiebetor rollt hinter euch zu. Du parkst Möwe 14 auf Platz 8 und hilfst Timo von der Rückbank. Er tritt vorsichtig auf, das Knie ist dick.');
    S.bild();
    S.ziel('Bring Timo in den Gewahrsam (graue Tür am Hof, rechts bei den gelben Streifen)', ['wache', 34, 7.6]);
    S.speichern();
  },
  async z_abgabe2(S) {
    await S.sag(OTTO, OTTO_HOF2);
    S.ziel('Fahr durch das Tor auf den Hof und park auf Platz 8', ['wache', 6, 14]);
  },
  async z_hof2(S) {
    if (!S.hat('zone_za2')) await S.sag(OTTO, OTTO_HOF2);
    S.blaulichtAn(0); S.auto(false); S.flag('hof2');
    S.bild('dieb_hof');
    await S.sag('', 'Der Mann steigt aus, ohne dass du ihm helfen musst. Sein Blick springt über den Zaun, das Tor, die Kameras.');
    S.bild();
    S.ziel('Bring den Taschendieb in den Gewahrsam (graue Tür am Hof, rechts)', ['wache', 34, 7.6]);
    S.speichern();
  },
  async otto_gewahrsam(S) {
    const n = lieferung(S), g = GEFANGEN[n];
    if (S.wo() !== 'wache') return S.sag(OTTO, `Zur Wache, Kim. Halt in der Wachstraße an, dann fahren wir auf den Hof. ${n === 1 ? 'Timo' : 'Der Herr hinten'} hat genug von der Stadt gesehen.`);
    if (!S.hat('fach' + n)) return S.sag(OTTO, 'Ich bleibe beim Wagen und fange das Protokoll an. Der Gewahrsam ist die graue Tür rechts. Und Kim: Erst lesen, dann handeln.');
    if (!S.hat('sucht' + n)) return S.sag(OTTO, 'Harms wartet im Gewahrsam auf euch. Er nimmt jeden auf, der hier in eine Zelle kommt.');
    if (!S.hat('zelle' + n)) return S.sag(OTTO, `${g.name} gehört in Zelle ${n}. Tür auf, er geht rein, Tür zu – in der Reihenfolge.`);
    if (!S.hat('zurueck' + n)) return S.sag(OTTO, 'Fehlt dir nicht etwas? Dein Holster sieht so leicht aus.');
    return S.sag(OTTO, 'Gut gemacht. Steig ein, die Straße wartet.');
  },
  async waffenfach(S) {
    const n = lieferung(S);
    if (!n) return S.sag('', 'Die Waffenschließfächer vor dem Zellentrakt. Wer jemanden in eine Zelle bringt, schließt hier vorher seine Pistole ein. Gerade brauchst du kein Fach.');
    if (!S.hat('fach' + n)) {
      await S.oeffne('waffenfach');
      S.tu('greifen', { hoch: 1.2, weit: 0.5 });
      await S.sag('', 'Du nimmst die Pistole aus dem Holster, legst sie in Fach 5 und drückst die kleine Stahltür zu. Der Schlüssel kommt an deinen Gürtel.');
      S.lass();
      S.klang('schloss'); await S.oeffne('waffenfach', false);
      S.flag('fach' + n);
      if (!S.hat('fachErinnert' + n)) S.punkte(1, 'Waffe vor dem Zellentrakt eingeschlossen');
      if (n === 1) await S.sag(KIM, '(Leuchtet ein: Wo keine Waffe ist, kann einem auch keiner eine wegnehmen.)');
      return S.ziel(`Melde ${GEFANGEN[n].wen} bei Harms im Gewahrsam an`, ['wache', 39.6, 3.6]);
    }
    if (!S.hat('zelle' + n)) return S.sag('', 'Deine Pistole liegt sicher in Fach 5. Du holst sie erst wieder, wenn die Zellentür zu ist.');
    if (!S.hat('zurueck' + n)) {
      await S.oeffne('waffenfach');
      S.tu('greifen', { hoch: 1.2, weit: 0.5 });
      await S.sag('', 'Du schließt Fach 5 auf, prüfst die Sicherung und steckst die Pistole zurück ins Holster. Der Schlüssel bleibt im Schloss.');
      S.lass(); S.zeig('wegstecken');
      S.klang('schloss'); await S.oeffne('waffenfach', false);
      S.flag('zurueck' + n);
      return S.ziel('Geh zurück zum Streifenwagen im Hof', ['wagen']);
    }
    return S.sag('', 'Fach 5 ist wieder leer, der Schlüssel steckt.');
  },
  // Harms am Aufnahme-Tisch im Gewahrsam
  async gewahrsam(S) {
    const n = lieferung(S), g = GEFANGEN[n];
    if (!n) return S.sag(HARMS, 'Alles ruhig im Gewahrsam.');
    if (!S.hat('fach' + n)) {
      S.flag('fachErinnert' + n);
      await S.sag(HARMS, 'Stopp, Berger. Keinen Schritt weiter. Was steht da vorne an der Wand, in Rot?');
      return S.sag(HARMS, 'Waffen einschließen. Hier drin bist du ganz nah an Leuten, die nichts zu verlieren haben. Ein Griff an dein Holster, und wir haben ein Problem. Erst das Fach, dann reden wir.');
    }
    if (S.hat('zelle' + n)) return S.sag(HARMS, S.hat('zurueck' + n) ? `Ich habe ein Auge auf ${g.wen}. Alle fünfzehn Minuten ein Blick durchs Guckloch, das steht so im Gewahrsamsbuch.` : 'Vergiss dein Schließfach nicht, Berger. Fach 5.');
    if (S.hat('sucht' + n)) return S.sag(HARMS, `Zelle ${n}, Berger. Steht auf dem Laufzettel.`);
    let gleich = true;
    if (n === 1) {
      await S.sag(HARMS, 'Reents, Timo, neunzehn Jahre. Vorwurf: Unfallflucht, Fahren ohne Führerschein, ein gestohlener Wagen. Uhrzeit: neun Uhr achtundvierzig.');
      for (;;) {
        const a = await S.wahl(HARMS, 'Ich trage ihn ins Gewahrsamsbuch ein. Und was machst du, bevor er in die Zelle geht?', [
          'Nichts mehr – er hat ja schon Handschellen an',
          'Durchsuchen: Alles aus den Taschen kommt in einen Beutel und auf eine Liste',
          'Die Handschellen abnehmen, damit er sich erst einmal beruhigt',
        ]);
        if (a === 1) break;
        gleich = false;
        await S.sag(HARMS, a === 0 ? 'Und das Feuerzeug in seiner Jacke? Das Taschenmesser? In eine Zelle kommt nichts, womit sich einer wehtun kann. Nochmal.' : 'Hier im Vorraum, mit der offenen Tür im Rücken? Die Handschellen kommen ab, wenn er in der Zelle steht. Nochmal.');
      }
      if (gleich) S.punkte(1, 'Vor der Zelle durchsucht');
      S.tu('abtasten', { zu: 'gef1' });
      S.bild('timo_sachen');
      await S.sag('', 'Du tastest Timo ab: ein Handy mit gesprungenem Glas, ein Schlüsselbund, ein Feuerzeug – und ein zerknitterter Fünfzig-Euro-Schein. Harms schreibt jede Sache auf. Timo unterschreibt mit zitternder Hand.');
      S.bild();
      S.lass();
      S.notiz('Bei Timo Reents sichergestellt: ein 50-Euro-Schein (der Lohn für die Fahrt?), Handy, Schlüssel.');
      await S.sag(HARMS, 'Gürtel und Schnürsenkel bleiben auch bei mir. Den Schein tüte ich extra ein, den will die Kripo sehen. Zelle 1 ist frei. Und keine Sorge, Junge: Nach dem Knie schaut gleich ein Arzt.');
    } else {
      await S.sag(HARMS, 'Name? … Er sagt keinen. Macht nichts. Hand auf die Glasplatte, bitte.');
      S.bild('erkennung');
      await S.sag('', 'Harms drückt die Finger des Mannes einen nach dem anderen auf das Gerät für Fingerabdrücke. Auf dem Bildschirm baut sich ein Muster aus Linien auf. Dann stellt er ihn vor die Messlatte: ein Meter achtundsiebzig. Die Kamera blitzt.');
      S.bild();
      for (;;) {
        const a = await S.wahl(HARMS, 'In seiner Jacke waren zwei Portemonnaies, die ihm nicht gehören. Wohin damit, Berger?', [
          'In den Beutel zu seinen eigenen Sachen',
          'Einzeln eintüten und beschriften – das sind Beweismittel',
          'Gleich auf dem Markt zurückgeben, die Leute vermissen ihr Geld',
        ]);
        if (a === 1) break;
        gleich = false;
        await S.sag(HARMS, a === 0 ? 'Dann bekommt er sie mit seinen Sachen zurück, wenn er entlassen wird. Schön für ihn. Nochmal.' : 'Und vor Gericht zeigen wir dann – was? Erst sichern, aufschreiben, fotografieren. Zurück gibt es sie danach. Nochmal.');
      }
      if (gleich) S.punkte(1, 'Beweismittel getrennt gesichert');
      S.notiz('Taschendieb: Name unbekannt, Fingerabdrücke und Foto genommen. Zwei fremde Portemonnaies als Beweismittel gesichert.');
      await S.sag(HARMS, 'So ist es. Zelle 2. Und halt ihn gut fest – der schaut mir zu oft zur Tür.');
    }
    S.flag('sucht' + n);
    S.ziel(`Bring ${g.wen} in Zelle ${n}`, ['wache', ZELLE_X[n], 1.6]);
  },
  // Eine Zellentür: aufschließen, hineinführen, zuschließen
  async zelle(S, d) {
    const n = lieferung(S), nr = d ? d.nr : n;
    if (!n || S.hat('zelle' + n)) {
      if (S.hat('zelle' + nr)) { S.tu('greifen', { hoch: 1.55, weit: 0.42 }); return S.sag('', nr === 1 ? 'Du schiebst das Guckloch auf. Timo sitzt auf der Liege und starrt auf seine Schuhe ohne Schnürsenkel.' : 'Du schiebst das Guckloch auf. Der Mann steht mitten in der Zelle und sieht genau zurück. Du schiebst es wieder zu.'); }
      return S.sag('', `Zelle ${nr} ist leer. Eine Liege mit blauer Matratze, eine graue Decke, ein WC aus Edelstahl. Sonst nichts. Es riecht nach Putzmittel.`);
    }
    if (!S.hat('fach' + n)) {
      S.flag('fachErinnert' + n);
      return S.sag(HARMS, 'Halt, Berger! Hände weg von der Tür. Mit Pistole am Gürtel macht hier niemand eine Zelle auf. Das Schließfach ist gleich neben dem Eingang.');
    }
    if (!S.hat('sucht' + n)) return S.sag(HARMS, 'Langsam. Erst wird er bei mir aufgenommen und durchsucht. Was nicht im Buch steht, sitzt hier nicht.');
    if (nr !== n) return S.sag(HARMS, `Zelle ${n}, Berger. Steht auf dem Laufzettel.`);
    S.klang('schloss'); await S.oeffne('zelle' + n);
    await S.fuehre('gef' + n, [[ZELLE_X[n], 1.3], [ZELLE_X[n], -1.6], [ZELLE_X[n] + 0.3, -3.4]]);
    if (n === 1) S.bild('zelle_timo');
    await S.sag('', n === 1 ? 'Timo humpelt hinein. Drinnen nimmst du ihm die Handschellen ab. Er reibt sich die Handgelenke und setzt sich auf die Liege, ohne dich anzusehen.'
      : 'Der Mann geht hinein, als würde er die Zelle besichtigen. Drinnen nimmst du ihm die Handschellen ab – und gehst rückwärts wieder hinaus, den Blick auf ihm.');
    S.bild();
    await S.oeffne('zelle' + n, false); S.klang('schloss');
    S.flag('zelle' + n);
    S.tu('greifen', { hoch: 1.3, weit: 0.45 });
    S.bild('zelle_riegel');
    await S.sag('', 'Die schwere Tür fällt ins Schloss. Du schiebst beide Riegel vor und siehst noch einmal durch das Guckloch.');
    S.bild();
    S.lass();
    if (n === 1) await S.sag('Timo', '(leise, durch die Tür) Rufen Sie bitte meine Mutter an? Die denkt, ich bin in der Berufsschule.');
    else await S.sag(HARMS, 'Eingetragen: zehn Uhr achtundfünfzig, Zelle 2. Gute Arbeit, Berger.');
    S.ziel('Hol deine Pistole aus dem Waffenschließfach', ['wache', 32.8, 1.3]);
    S.speichern();
  },
  // Der Festgenommene, solange er neben dir hergeht
  async gefangener(S, d) {
    if (d && d.id === 'gef2') return S.sag('Mann', 'Ich sage nichts. (Er lächelt dünn und schaut an dir vorbei zum Tor.)');
    return S.sag('Timo', S.hat('sucht1') ? 'Muss ich da wirklich rein? … Wie lange denn?' : 'Ich lauf nicht weg. Mit dem Knie komm ich eh nicht weit.');
  },
  // … und später durch die Zellentür
  async zellenmann(S, d) {
    if (d && d.id === 'dieb_zelle') { S.tu('klopfen'); return S.sag('', 'Du klopfst an die Tür. Der Mann drinnen antwortet nicht. Aber du hörst, dass er ganz dicht dahinter steht.'); }
    await S.sag('Timo', '(durch die Klappe) Der mit der Lederjacke … wenn der hört, dass ich hier bin, glaubt er, ich hab geredet.');
    return S.sag(KIM, 'Hier drin kommt keiner an dich ran, Timo. Und wer redet, dem können wir helfen.');
  },
  // Wieder losfahren, wenn alles erledigt ist
  async abfahrt1(S) {
    await S.sag(OTTO, 'Sauber eingeliefert. Den Bericht schreiben wir heute Mittag. Jetzt wieder raus auf die Straße.');
    S.flag('abgabe1'); S.punkte(1, 'Festgenommenen in den Gewahrsam gebracht'); S.uhr('09:55');
    S.auto(true);
    S.streife('ruf_markt', 25);
    S.speichern();
  },
  async abfahrt2(S) {
    S.flag('abgabe2'); S.punkte(1, 'Festgenommenen in den Gewahrsam gebracht');
    await S.sag(OTTO, 'Zwei Einlieferungen an einem Vormittag. Harms wird dich nicht vergessen – das ist bei ihm ein Lob.');
    S.bild('tag_vergeht');
    await S.sag('', 'Der Tag vergeht. Ihr schreibt die Berichte, esst bei Hanne und fahrt Streife. Langsam wird es Abend.');
    S.bild();
    S.auto(true);
    S.licht('abend'); S.uhr('21:30'); S.flag('abend');
    await S.sag(OTTO, 'Eine letzte Runde, dann ist Feierabend.');
    S.streife('ruf_museum', 25);
    S.speichern();
  },
  // Bürger im Wartebereich der Wache
  async buerger(S, d) {
    if (d && d.id === 'buerger2') {
      await S.sag('Frau Nguyen', 'Ich möchte etwas abgeben. Dieser Umschlag lag heute früh am Deich, mitten auf dem Weg. Da ist Geld drin, ziemlich viel.');
      return S.sag(KIM, 'Das ist ehrlich von Ihnen. Die Kollegin am Tresen nimmt eine Fundanzeige auf – dann bekommen Sie auch eine Quittung.');
    }
    await S.sag('Herr Janßen', 'Mein Fahrrad ist weg! Vor dem Bäcker, keine fünf Minuten. Nur die Klingel haben sie mir dagelassen. Vierzig Jahre fahre ich das Rad!');
    return S.sag(KIM, 'Das tut mir leid, Herr Janßen. Frau Lührs am Tresen nimmt die Anzeige auf. Wissen Sie die Rahmennummer? Die hilft uns am meisten.');
  },
  async ruf_markt(S) {
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Diebstahl auf dem Wochenmarkt. Einer Frau wurde das Portemonnaie aus der Tasche gezogen, der Täter soll noch auf dem Platz sein.');
    await S.sag(OTTO, 'Kein Blaulicht. Zum Markt fahren wir ganz normal – sonst ist er weg, bevor wir da sind.');
    S.flag('markt'); S.uhr('10:15');
    S.ziel('Fahre zum Marktplatz', ['stadt', -40, -1.5]);
    S.speichern();
  },

  // ------------------------------------------------------------------ Einsatz 3: Taschendieb auf dem Markt
  async z_markt(S) {
    await S.sag(OTTO, 'Der Markt ist gleich hier rechts. Steig aus, den Rest gehen wir zu Fuß. Die Bestohlene wartet in der Mitte.');
    await S.sag(OTTO, 'Und merk dir für gleich: Ein voller Markt ist der schlechteste Ort der Welt für eine gezogene Waffe.');
    S.ziel('Sprich mit der bestohlenen Frau auf dem Marktplatz', ['stadt', -40, -22]);
  },
  async opfer(S) {
    if (S.hat('marktFertig')) return S.sag('Frau Wolters', 'Danke. Ich hätte nicht gedacht, dass ich das Portemonnaie wiedersehe.');
    if (S.hat('opfer')) return S.sag('Frau Wolters', 'Grüne Jacke, blauer Rucksack. Er muss noch hier sein!');
    for (;;) {
      const a = await S.wahl(KIM, 'Wie befragst du die Frau?', [
        '„Der Reihe nach, bitte: Was fehlt, wann haben Sie es gemerkt, und wer war in Ihrer Nähe?“',
        '„Wer die Tasche offen trägt, muss sich nicht wundern.“',
        '„Auf so einem Markt finden wir den nie.“',
      ]);
      if (a === 0) break;
      await S.sag('', 'Die Frau sieht dich fassungslos an und sagt nichts mehr.');
      await S.sag(OTTO, 'So bekommst du keine Aussage, Kim. Sie ist das Opfer. Frag sie, was passiert ist. Nochmal.');
    }
    S.punkte(2, 'Geschädigte richtig befragt');
    S.tu('schreiben');       // Kim schreibt mit
    S.bild('markt_rempler');
    await S.sag('Frau Wolters', 'Mein Portemonnaie, mit der ganzen Rente für diese Woche. Am Käsestand hat mich einer angerempelt, so ein junger Kerl. Zwei Minuten später war die Tasche offen.');
    await S.sag('Frau Wolters', 'Mitte zwanzig vielleicht. Grüne Jacke. Und einen blauen Rucksack hatte er.');
    S.bild();
    S.lass(); S.flag('opfer'); S.notiz('Taschendieb auf dem Markt: Mann, Mitte zwanzig, grüne Jacke, blauer Rucksack. Hat Frau Wolters am Käsestand angerempelt.');
    await S.sag(OTTO, 'Gib die Beschreibung durch (📻). Und dann Augen auf. Jacke und Rucksack müssen beide passen.');
    S.ziel('Finde den Mann: grüne Jacke, blauer Rucksack', null);
  },
  async verdacht(S, d) {
    const er = d.id === 'w2';
    if (S.hat('marktFertig')) return S.sag('Mann', 'Den habt ihr ja schnell gehabt.');
    if (!S.hat('opfer')) return S.sag('Mann', 'Moin.');
    if (!er) {
      S.flag('falschGefragt');
      return S.sag('Mann', 'Was wollen Sie von mir? Ich kaufe hier ein. (Schau genau hin: Jacke UND Rucksack müssen passen.)');
    }
    for (;;) {
      const a = await S.wahl(KIM, 'Grüne Jacke, blauer Rucksack. Das ist er. Was tust du?', [
        'Ihn von hinten packen',
        'Waffe ziehen: „Hände hoch!“',
        '„Polizei. Bleiben Sie bitte stehen. Ihren Ausweis, bitte.“',
      ]);
      if (a === 2) break;
      if (a === 0) await S.sag(OTTO, 'Nein. Erst ansprechen. Noch ist er für uns nur ein Mann mit grüner Jacke. Nochmal.');
      else { S.flag('waffeFalsch'); S.zeig('ziehen', true); await S.sag(OTTO, 'Lass die stecken, Berger! Ein Taschendieb, mitten zwischen hundert Leuten? Die ziehst du, wenn ein Leben in Gefahr ist. Sonst nie. Nochmal.'); S.zeig('wegstecken'); }
    }
    await S.sag('Mann', 'Ich? Wieso ich? Ich hab nichts gemacht.');
    S.klang('rumms'); S.bild('stoss_markt');
    await S.sag('', 'Im nächsten Moment stößt er dich mit beiden Händen gegen den Käsestand und rennt los. Kisten fallen, jemand schreit.');
    S.bild('dieb_rennt'); S.renn('w2', DIEB_HATZ);       // er rennt schon, während du überlegst – das Bild bleibt, bis du losläufst
    for (;;) {
      const a = await S.wahl(KIM, 'Er rennt zwischen den Ständen davon. Was jetzt?', [
        'Waffe ziehen: „Stehen bleiben!“',
        'Hinterher – und Otto zurufen, dass er ihm den Weg abschneidet',
        'Laufen lassen, es ist ja nur ein Portemonnaie',
      ]);
      if (a === 1) break;
      if (a === 0) { S.flag('waffeFalsch'); S.zeig('ziehen', true); await S.sag(OTTO, 'Waffe runter! Er läuft weg, er bedroht keinen. Auf so einen richtet man keine Pistole. Lauf!'); S.zeig('wegstecken'); }
      else await S.sag(OTTO, 'Der hat dich gerade gestoßen und die Rente einer alten Frau in der Tasche. Lauf!');
    }
    // Jetzt wird wirklich gerannt: Der Dieb läuft zwischen den Ständen davon, du hinterher. Entwischt er, geht es von vorn los.
    // Er reißt Kisten um und schlägt Haken. Otto schneidet ihm den Weg ab; wer Verstärkung ruft, bekommt Hilfe von Möwe 12.
    S.bild();
    let wie;
    for (;;) {
      S.ziel('Fang den Taschendieb! Lauf ihm nach und stoß ihn zu Boden', null);
      wie = await S.verfolge('w2', DIEB_HATZ);
      if (wie) break;
      await S.sag(OTTO, 'Er ist uns zwischen den Ständen durch! Da – am Käsestand taucht er wieder auf. Nochmal, und lauf nicht nur hinterher: Schneid ihm den Weg ab!');
    }
    if (wie === 'gestellt') S.bild('dieb_gestellt');
    if (wie === 'gestellt') await S.sag('', 'Vor ihm die Kollegen von Möwe 12, hinter ihm du. Der Mann bleibt schwer atmend stehen und hebt die Hände. Als du nach seinem Arm greifst, reißt er sich noch einmal los.');
    else { S.bild('dieb_boden'); await S.sag('', 'Der Mann schlägt der Länge nach auf das Pflaster. Du bist sofort bei ihm und packst seinen Arm. Er schlägt nach dir, du drehst dich weg. Otto kommt keuchend dazu.'); }
    for (;;) {
      const a = await S.wahl(KIM, 'Du hast seinen Arm. Er zerrt und tritt. Was tust du?', [
        'Ihm eine verpassen, damit er Ruhe gibt',
        'Arm auf den Rücken drehen, Handschellen anlegen: „Sie sind vorläufig festgenommen.“',
        'Loslassen und es noch einmal im Guten versuchen',
      ]);
      if (a === 1) break;
      if (a === 0) await S.sag(OTTO, 'Nein! Wir halten fest, wir schlagen nicht. So viel Zwang wie nötig und kein bisschen mehr. Nochmal.');
      else await S.sag(OTTO, 'Dann ist er weg. Jetzt wird nicht mehr verhandelt, jetzt wird festgehalten. Nochmal.');
    }
    S.klang('schloss'); S.klang('festnahme');
    S.punkte(3, 'Festnahme nach Vorschrift');
    if (!S.hat('falschGefragt')) S.punkte(1, 'Genau hingeschaut');
    if (!S.hat('waffeFalsch')) S.punkte(1, 'Die Waffe im Holster gelassen');
    S.bild('festnahme_markt');
    await S.sag('', 'Die Handschellen rasten ein. In seiner Jacke stecken drei Portemonnaies. Dein Ellbogen ist aufgeschürft, deine Hände zittern ein bisschen.');
    S.bild('dieb_wagen');
    await S.sag('', 'Frau Wolters bekommt ihr Portemonnaie zurück. Otto führt den Mann zum Streifenwagen und setzt ihn auf die Rückbank.');
    await S.sag(OTTO, 'Erste Festnahme am ersten Tag. Und das Zittern geht vorbei – bei mir hat es damals bis zum Abend gedauert. Jetzt bringen wir ihn zur Wache.');
    S.notiz('Taschendieb festgenommen, drei Portemonnaies sichergestellt.');
    S.flag('marktFertig'); S.flag('gefangen2'); S.uhr('11:00');
    S.ziel('Bring den Taschendieb zur Wache (das Tor zum Hof ist in der Wachstraße)', ['stadt', 35, -2.5]);
    S.speichern();
  },
  async marktmann(S) { await S.sag('Mann am Stand', 'Die Krabben vom Hein sind die besten. Aber mit dem redet ja keiner mehr, seit der Sache mit der Glocke damals.'); },

  // ------------------------------------------------------------------ Abend: Alarm im Museum
  async eingestiegen(S) {
    // Vormittags: Der Fluchtwagen ist unterwegs – die Verfolgung beginnt.
    if (S.hat('flucht') && !S.hat('jagdFertig')) {
      if (S.hat('jagdLos')) return;
      S.flag('jagdLos');
      S.ziel('Verfolge den dunkelblauen Kombi – mit Blaulicht und Sirene!', null);
      return S.sag(OTTO, 'Dranbleiben, aber nicht rammen! Wir wollen ihn stellen, nicht von der Straße schieben. Der gelbe Pfeil zeigt auf ihn. Ich gebe über Funk durch, wo er langfährt.');
    }
    // Alter Spielstand von vor der Streife mit Pausen: Der Alarm kommt dann nach einer kurzen Runde.
    if (S.hat('abend') && !S.hat('alarm') && !S.hat('abgabe2')) S.streife('ruf_museum', 15);
  },
  async ruf_museum(S) {
    if (S.hat('alarm')) return;
    S.flag('alarm'); S.uhr('21:40');
    await S.sag(FUNK, 'Leitstelle an alle Wagen: Alarm im Stadtmuseum am Ostring! Möwe 14, können Sie übernehmen?');
    await S.sag(OTTO, 'Wahrscheinlich wieder die Anlage. Aber wir fahren jeden Alarm an, als wäre er echt. Blaulicht an, Kim – aber ohne Sirene (🚨 einmal drücken). Wer da einbricht, soll uns nicht kommen hören.');
    S.ziel('Fahre mit Blaulicht, aber ohne Sirene zum Stadtmuseum', ['stadt', 80, 30]);
  },
  async z_museum(S) {
    S.licht('nacht');
    const blau = S.blaulicht();
    if (blau) S.punkte(1, 'Mit Blaulicht zum Alarm');
    if (blau === 1) S.punkte(1, 'Leise angefahren, ohne Sirene');
    else if (blau === 2) { await S.sag(OTTO, 'Sirene aus, Kim! Jetzt weiß das ganze Viertel, dass wir kommen – und der da drin auch.'); S.blaulichtAn(1); }
    await S.sag(OTTO, 'Wir sind da. Siehst du das? Die Tür steht offen, drinnen ist alles dunkel. Das ist kein Fehlalarm. Taschenlampe raus, und bleib hinter mir.');
    S.ziel('Geh ins Museum (Tür an der Straßenseite)', ['stadt', 74, 30]);
  },
  // Seit dem 30.11.2026 steht das Museum mitten in der Stadt (js/museum.js): Nach dem Alarm steht die Tür offen,
  // und man läuft einfach hinein. Drinnen wird es dunkel (main.js: museumDunkel), und gleich hinter der Tür beginnt der Einsatz.
  async museumstuer(S) {
    if (!S.hat('alarm')) return S.sag('', 'Das Stadtmuseum. Geöffnet von 10 bis 17 Uhr. Im Schaufenster hängt ein Plakat: „Im Dezember: 700 Jahre Möwenbrück!“');
    S.hinweis('Die Tür steht offen. Geh einfach hinein.');
  },
  // Zone gleich hinter der Eingangstür (im Foyer)
  async z_museum_drin(S) {
    S.speichern();
    if (S.hat('imMuseum')) return;
    S.flag('imMuseum');       // ab hier schweigt die Alarmanlage (main.js)
    S.hinweis('Otto stellt die Alarmanlage ab. Endlich Ruhe.');
    S.bild('waerter');
    await S.sag('', 'Der Strom ist aus. Im Lichtkegel deiner Lampe sitzt rechts ein Mann in Wärter-Uniform an der Wand und hält sich den Kopf. Zwischen seinen Fingern ist Blut.');
    S.bild();
    await S.sag(OTTO, 'Verletzter. Der kommt zuerst, Kim – vor jeder Spur.');
    S.ziel('Kümmere dich um den verletzten Wärter', null);
  },
  async ausgang(S) {
    if (!S.hat('museumFertig')) return S.sag(OTTO, 'Wir sind hier noch nicht fertig, Kim.');
    S.hinweis('Geh durch die Tür hinaus zum Streifenwagen.');
  },
  async thomsen(S) {
    await S.sag('Dr. Thomsen', 'Imke Thomsen, ich leite das Museum. Der Alarm ging um 21:40 Uhr los, ich war in fünf Minuten hier und habe aufgeschlossen. Da saß Herr Brinkmann schon so da.');
    await S.sag('Dr. Thomsen', 'Und ich verstehe es nicht: Die Goldmünzen sind alle noch da. Es fehlt nur ein altes Buch aus der Vitrine hinten rechts, das Gildenbuch der Fischer. Dafür schlägt man doch keinen Menschen nieder.');
    if (!S.hat('thomsen')) { S.flag('thomsen'); S.punkte(1, 'Leiterin befragt'); S.notiz('Dr. Thomsen: Alarm 21:40 Uhr. Es fehlt nur das Gildenbuch der Fischer – kaum etwas wert. Gold ist noch da. Wärter lag verletzt im Saal.'); }
  },
  async spur(S, d) {
    if (!S.hat('hilfe')) return S.sag(OTTO, 'Erst der Verletzte, Kim. Spuren laufen nicht weg.');
    const [text, notiz] = SPUREN[d.id];
    const WIE = { spur_feder: ['buecken', { hoch: 1.0 }], spur_fuss: ['hocken', { hoch: 0.12 }], spur_kratzer: ['greifen', { hoch: 1.0 }] }[d.id];
    if (WIE) S.tu(WIE[0], WIE[1]);       // hinbeugen und mit der Lampe genau hinsehen
    await S.sag('', text);
    S.lass();
    if (S.hat(d.id)) return;      // schon gefunden: nur noch einmal ansehen
    S.flag(d.id); S.punkte(2, 'Spur gefunden'); S.notiz(notiz);
    if (d.id === 'spur_feder') {
      S.bild('otto_feder');
      await S.sag('', 'Otto starrt auf die Feder. Er sagt kein Wort, aber seine Hand am Lampengriff wird weiß.');
      S.bild();
    }
    const n = spurenZahl(S);
    if (n < 3) return S.ziel(`Suche mit der Taschenlampe Spuren (${n} von 3)`, null);
    await AKT.eindringling(S);
    S.ziel('Sprich mit Otto', null);
  },
  // Einer der Einbrecher ist noch im Haus. Er kommt, wenn die dritte Spur gefunden ist.
  async eindringling(S) {
    if (S.hat('eindringling')) return;
    await S.sag('', 'Hinter dem Schiffsmodell knarrt eine Diele. Dr. Thomsen steht vorn bei der Tür. Otto auch.');
    S.klang('rumms');
    S.bild('museum_stoss');
    await S.sag('', 'Ein Schatten bricht aus dem Dunkel, breit wie ein Schrank. Eine Schulter trifft dich, du krachst gegen die Vitrine. Als du hochkommst, hat er schon ein Bein auf dem Fensterbrett.');
    for (;;) {
      const a = await S.wahl(KIM, 'Er ist halb aus dem Fenster. Was tust du?', [
        'Waffe ziehen und auf den Schatten zielen',
        'Hinterher, aus dem Fenster springen',
        '„Polizei! Stehen bleiben!“ – Lampe auf ihn, alles merken, sofort funken',
      ]);
      if (a === 2) break;
      if (a === 0) { S.flag('waffeFalsch2'); S.zeig('ziehen', true); await S.sag(OTTO, 'Nicht, Kim! Du siehst nicht, was hinter ihm ist, und er läuft weg. Holster. Was macht man stattdessen?'); S.zeig('wegstecken'); }
      else await S.sag('', 'Otto packt dich am Gürtel. „Allein im Dunkeln hinter einem her, der doppelt so breit ist wie du? Nein. Was macht man stattdessen?“');
    }
    S.punkte(2, 'Im Dunkeln richtig reagiert');
    S.bild('schatten_fenster');
    await S.sag('', 'Für eine Sekunde steht er im Lichtkegel: groß, dunkle Lederjacke, das Gesicht weggedreht. Dann ist er draußen. Er läuft seltsam – er zieht das rechte Bein nach.');
    S.bild();
    await S.sag('', 'Lederjacke. Zieht ein Bein nach. Genau so hat Timo heute Morgen den Mann beschrieben, der den Wagen am Ostring bestellt hat.');
    await S.sag(KIM, 'Möwe 14 an alle: Täter flüchtig vom Stadtmuseum Richtung Wallanlagen! Männlich, groß, dunkle Lederjacke, hinkt rechts.');
    await S.sag(FUNK, 'Verstanden, Möwe 14. Alle Wagen: Fahndung im Bereich Ostring und Wall. Bist du verletzt, Kim?');
    await S.sag(KIM, 'Nur die Schulter.');
    S.flag('eindringling');
    S.notiz('Museum: Einer war noch im Haus und hat mich umgestoßen. Groß, dunkle Lederjacke, hinkt rechts. Durchs Westfenster geflohen.');
    await S.sag(OTTO, 'Der hat sich versteckt, als Dr. Thomsen aufschloss. Das Buch war da schon weg. Was hat der hier noch gesucht?');
  },
  async fenster(S) {
    S.tu('greifen', { hoch: 1.3, weit: 0.45 });       // den Riegel ansehen
    await S.sag('', 'Das Fenster ist nicht zerbrochen und nicht aufgehebelt. Aber der Riegel innen steht offen.');
    S.lass();
    if (!S.hat('fenster')) { S.flag('fenster'); S.punkte(1, 'Fenster untersucht'); S.notiz('Museum: Westfenster nicht aufgebrochen – der Riegel war innen offen!'); }
  },
  async otto_museum(S) {
    if (!S.hat('hilfe')) return S.sag(OTTO, 'Der Wärter, Kim. Rechts an der Wand. Der kommt zuerst.');
    const n = spurenZahl(S);
    if (n === 3 && !S.hat('eindringling')) await AKT.eindringling(S);
    if (n < 3) return S.sag(OTTO, `Leuchte in jede Ecke, Kim. Es fehlen noch ${3 - n} Spuren. Schau an den Vitrinen und am Fenster.`);
    if (S.hat('raetsel')) return S.sag(OTTO, S.hat('brink') ? '…' : 'Frag den Wärter, wer hier abends die Fenster verriegelt.');
    for (;;) {
      const a = await S.wahl(OTTO, 'Die Kollegen suchen ihn draußen. Wir bleiben am Tatort. Die wichtigste Frage: Wie sind die hier hereingekommen?', [
        'Durch die Eingangstür – sie stand offen',
        'Durch das Fenster – der Riegel war innen offen',
        'Sie haben das Fenster eingeschlagen',
      ]);
      if (a === 0) await S.sag(OTTO, 'Die Tür hat Dr. Thomsen aufgeschlossen, als sie kam. Der Alarm ging aber vorher los. Denk nochmal nach.');
      else if (a === 2) await S.sag(OTTO, 'Dann müsste Glas am Boden liegen. Siehst du welches? Nochmal.');
      else if (!S.hat('fenster')) { await S.sag(OTTO, 'Raus ist er dort, das haben wir gesehen. Aber rein? Sieh dir das Fenster genau an. Erst nachsehen, dann behaupten.'); return; }
      else break;
    }
    S.flag('raetsel'); S.punkte(3, 'Rätsel gelöst: der Weg der Diebe');
    await S.sag(OTTO, 'Richtig. Das Fenster war nicht aufgebrochen. Jemand hat den Riegel von innen offen gelassen. Frag den Wärter – aber frag, beschuldige nicht.');
    S.ziel('Befrage den Wärter, Herrn Brinkmann', null);
  },
  async brinkmann(S) {
    const B = 'Herr Brinkmann';
    if (!S.hat('hilfe')) {
      for (;;) {
        const a = await S.wahl(KIM, 'Der Wärter ist bei Bewusstsein, aber benommen. Am Hinterkopf hat er eine Platzwunde. Was tust du zuerst?', [
          'Erst die Vitrinen ableuchten – vielleicht ist der Täter noch da',
          'Ihn hochziehen und fragen, was er gesehen hat',
          'Ansprechen, Wunde ansehen, sitzen lassen – und über Funk einen Rettungswagen rufen',
        ]);
        if (a === 2) break;
        if (a === 0) await S.sag(OTTO, 'Ich sichere den Raum. Du kümmerst dich um den Mann. Menschen vor Spuren, immer. Nochmal.');
        else await S.sag(OTTO, 'Mit einer Kopfwunde zieht man keinen hoch. Sitzen lassen, ansprechen, Hilfe rufen. Nochmal.');
      }
      await S.sag(KIM, 'Möwe 14 an Leitstelle: Einbruch im Stadtmuseum bestätigt. Eine verletzte Person, Platzwunde am Kopf, ansprechbar. Wir brauchen einen Rettungswagen.');
      await S.sag(FUNK, 'Rettungswagen ist unterwegs, Möwe 14. Sechs Minuten.');
      // Der Rettungswagen kommt wirklich: Er hält an der Museumsstraße, Ärztin und Sanitäter warten an den Stufen vor der Tür.
      S.kommt('rtw', [77.6, 37], { aus: [0, 1], zu: [[75.6, 31.3], [75.6, 28.7]], bis: 'museumFertig',
        // Sie kommen herein und versorgen Herrn Brinkmann. Ist er befragt (Merker brink), nehmen sie ihn mit.
        arbeit: { wege: [[[76.3, 30.3], [73.3, 30.3], [70.3, 30.3], [67.3, 29.3], [64.3, 28.3]], [[76.3, 30.3], [73.3, 30.3], [70.3, 30.3], [67.3, 29.3], [65.6, 29.2]]],
          zu: [65.5, 27.6], tun: [['hocken', {}], ['buecken', { hoch: 0.95 }]], koffer: [64.7, 29.1, 0.6], ab: 'brink' } });
      S.tu('hocken', { hoch: 0.8, zu: 'brinkmann' });       // neben ihm in die Hocke
      await S.sag(B, 'Brinkmann … ich bin hier der Wärter. Ich habe etwas gehört, bin in den Saal, und dann … dann weiß ich nichts mehr.');
      S.lass(); S.flag('hilfe'); S.punkte(2, 'Erst den Verletzten versorgt');
      S.notiz('Museum: Wärter Brinkmann mit Platzwunde am Hinterkopf gefunden. Sagt, er wurde von hinten niedergeschlagen.');
      return S.ziel('Sprich mit Dr. Thomsen und suche mit der Taschenlampe Spuren (0 von 3)', null);
    }
    if (!S.hat('raetsel')) return S.sag(B, 'Zwanzig Jahre bin ich hier. Nie ist etwas passiert. Nie.');
    if (S.hat('brink')) return S.sag(B, 'Ich habe Ihnen alles gesagt.');
    for (;;) {
      const a = await S.wahl(KIM, 'Was fragst du Herrn Brinkmann?', [
        'Herr Brinkmann, wer verriegelt abends die Fenster?',
        'Sie haben das Fenster mit Absicht offen gelassen!',
      ]);
      if (a === 0) break;
      await S.sag(OTTO, 'Langsam, Kim. Der Mann blutet am Kopf. Wir beschuldigen niemanden ohne Beweis. Fragen, nicht behaupten. Nochmal.');
    }
    await S.sag(B, 'Das mache ich. Jeden Abend um sechs. Der Riegel am Westfenster … den muss ich heute vergessen haben.');
    await S.sag('', 'Er sieht dich dabei nicht an. Seine Hände zittern stärker als vorhin.');
    S.flag('brink'); S.punkte(2, 'Wärter fair befragt');
    S.notiz('Wärter Brinkmann: verriegelt jeden Abend die Fenster – heute das Westfenster „vergessen“. Sieht mich dabei nicht an. (Merken!)');
    S.bild('rtw_brinkmann');
    await S.sag('', 'Der Rettungswagen nimmt Brinkmann mit. Die Fahndung bleibt ohne Ergebnis: Der Hinkende ist verschwunden.');
    S.bild();
    await S.sag(OTTO, 'Morgen übernimmt Kommissar Wendt von der Kripo. Wir zwei arbeiten ihm zu.');
    // Der Einsatz ist vorbei – aber der Tag noch nicht: zurück zur Wache, Feierabend machen, nach Hause.
    S.flag('museumFertig'); S.uhr('23:00');
    S.ziel('Fahr mit Otto zurück zur Wache und park auf Platz 8', ['wache', 6, 14]);
    S.speichern();
  },

  // ------------------------------------------------------------------ Feierabend
  // Zurück auf dem Hof der Wache (Platz 8): Otto schickt dich in den Feierabend.
  async z_feierabend(S) {
    S.bild('heimfahrt');
    await S.sag('', 'Auf der Fahrt zurück zur Wache sagt Otto lange nichts. Draußen kreist das Licht vom Leuchtturm über den Hafen. Deine Schulter pocht.');
    S.bild('feder_damals');
    await S.sag(OTTO, 'Diese Feder, Kim. So eine lag vor dreißig Jahren schon einmal an einem Tatort. Damals lag daneben ein Wachmann, der drei Wochen nicht aufgewacht ist. Den Täter habe ich nie gefunden.');
    S.bild();
    await S.sag(OTTO, 'Feierabend für heute. Die Pistole gibst du bei Harms ab, die Ausrüstung kommt in den Spind. Dann ziehst du dich um und fährst nach Hause.');
    await S.sag(OTTO, 'Geh schlafen. Ab morgen wird das hier ernst.');
    S.flag('feierabend'); S.blaulichtAn(0); S.auto(false); S.uhr('23:10');
    S.ziel('Gib deine Dienstwaffe bei Harms in der Waffenkammer ab', ['wache', -12.8, 3]);
    S.speichern();
  },
  // Vor dem Haus Fleetufer 7 geparkt
  async z_zuhause(S) {
    S.bild('heim_regen');
    await S.sag('', 'Fleetufer 7. Oben im zweiten Stock ist alles dunkel. Du stellst den Motor ab. Der Regen trommelt auf das Dach.');
    S.bild();
    S.auto(false);
    S.ziel('Geh durch die Haustür und die Treppe hinauf in deine Wohnung', VOR_HAUSTUER);
  },
  async haustuer(S) {
    if (!S.hat('umgezogen')) {
      if (!S.hat('dienst')) return S.hinweis('Du musst zur Arbeit! Um sechs beginnt dein Dienst.');
      return S.sag('', 'Fleetufer 7. Hier wohnst du, im zweiten Stock links. Aber jetzt ist Dienst.');
    }
    // Seit dem 01.12.2026 geht die Haustür von selbst auf, wenn du davorstehst (js/wohnung.js). Drinnen geht es die Treppe hinauf.
    if (S.hat('daheim')) return S.hinweis('Für heute bleibst du drinnen. Ab ins Bett!');
    return S.hinweis('Die Haustür ist offen. Geh hinein und die Treppe hinauf in den zweiten Stock.');
  },
  // Morgens: Du trittst aus der Haustür hinaus.
  async z_haus_raus(S) {
    S.flag('unterwegs'); S.uhr('05:40');
    await S.sag('', 'Draußen ist es kühl, über dem Fleet hängt Dunst. Dein Wagen steht vor dem Haus: klein, dunkelblau und zwölf Jahre alt.');
    S.ziel('Fahr mit deinem Auto zur Polizeiwache Am Deich. Der Parkplatz ist hinter dem Haus.', ['wache', 18, 26.6]);
    S.speichern();
  },
  // Abends: Du kommst oben durch die Wohnungstür herein.
  async z_daheim(S) {
    S.flag('daheim'); S.uhr('23:50');
    await S.sag('', 'Zweiter Stock, linke Tür. Du machst Licht. Es riecht nach kalter Pizza und nach zu Hause.');
    S.ziel('Geh ins Bett – oder mach es dir vorher noch gemütlich', ['wohnung', -3.1, -2.1]);
    S.speichern();
  },

  // ------------------------------------------------------------------ Zu Hause (morgens und abends)
  async wecker(S) {
    if (S.hat('weckerAus')) return S.hinweis(abends(S) ? 'Der Wecker steht auf 5:10 Uhr. Leider.' : 'Der Wecker ist aus.');
    const hand = S.weckerAus();       // im Liegen nach dem Wecker greifen …
    await S.sag('', 'Du haust auf den Wecker. Stille. Draußen wird es gerade erst hell, und irgendwo über dem Fleet schreit eine Möwe.');
    await hand; S.flag('weckerAus');
    await S.aufstehen();              // … und aufstehen
    morgenZiel(S);
  },
  async dusche(S) {
    if (abends(S)) {
      if (S.hat('abendDusche')) return S.hinweis('Du hast schon geduscht.');
      S.flag('abendDusche');
      const d = S.duschen(); await S.sag('', 'Das heiße Wasser tut gut. Deine Schulter wird blau, aber es ist nichts gebrochen.'); return d;
    }
    if (!S.hat('weckerAus')) return S.hinweis('Erst den Wecker ausmachen! Der weckt sonst das ganze Haus.');
    if (S.hat('geduscht')) return S.hinweis('Du bist schon sauber.');
    const d = S.duschen();
    await S.sag('', 'Elf Sekunden kalt, dann warm. Langsam wirst du wach. Heute ist es so weit: zum ersten Mal richtig auf Streife.');
    await d; S.flag('geduscht'); S.uhr('05:17'); morgenZiel(S);
  },
  async waschbecken(S) {
    if (abends(S)) { S.hinweis('Du putzt dir die Zähne. Dreimal gähnen inklusive.'); return S.tu('zaehne', { dauer: 3 }); }
    if (!S.hat('weckerAus')) return S.hinweis('Erst den Wecker ausmachen!');
    if (S.hat('zaehne')) return S.hinweis('Die Zähne sind geputzt.');
    S.tu('zaehne');
    await S.sag('', 'Zähne putzen, rasieren, einmal mit dem Kamm durch die Haare. Der im Spiegel sieht fast schon aus wie ein Polizist.');
    S.flag('zaehne'); S.uhr('05:22'); morgenZiel(S);
  },
  async kleiderschrank(S) {
    if (abends(S)) return S.hinweis('Dein Schlafanzug liegt schon auf dem Bett.');
    if (!S.hat('geduscht')) return S.hinweis('Erst duschen, dann anziehen.');
    if (S.hat('angezogen')) return S.hinweis('Du bist schon angezogen.');
    await S.schrank('kleiderschrank');                              // beide Türen schwingen auf
    S.tu('greifen', { hoch: 1.45, beide: true, weit: 0.6 });       // in den Schrank greifen
    await S.sag('', 'Jeans, ein frisches T-Shirt, der rote Pulli. Die Uniform wartet in der Wache im Spind.');
    await S.umziehen('zivil');
    S.schrank('kleiderschrank', false);
    S.flag('angezogen'); S.uhr('05:27'); morgenZiel(S);
  },
  async kuehlschrank(S) {
    if (await einraeumen(S)) return;
    if (abends(S) && S.hat('kuehlVoll')) { S.hinweis('Der Kühlschrank ist voll. Ein gutes Gefühl.'); return S.tu('greifen', { hoch: 1.0, weit: 0.6, dauer: 2 }); }
    if (abends(S)) { S.hinweis('Im Kühlschrank: Senf, Milch und ein halber Joghurt. Morgen musst du einkaufen.'); return S.tu('greifen', { hoch: 1.0, weit: 0.6, dauer: 2 }); }
    if (!S.hat('weckerAus')) return S.hinweis('Erst den Wecker ausmachen!');
    if (S.hat('fruehstueck')) return S.hinweis('Du hast schon gefrühstückt.');
    S.tu('greifen', { hoch: 1.0, weit: 0.6 });       // Kühlschrank auf
    const a = await S.wahl(KIM, 'Was frühstückst du?', ['Müsli mit Banane und ein großes Glas Wasser', 'Die kalte Pizza von gestern', 'Nichts. Keine Zeit!']);
    S.tu(a === 2 ? 'trinken' : 'essen', { ding: a === 1 ? 'keins' : undefined });
    if (a === 0) { await S.sag('', 'Müsli, Banane, Wasser. Das hält bis zum Mittag.'); S.punkte(1, 'Gut gefrühstückt'); }
    else if (a === 1) await S.sag('', 'Kalte Salamipizza um kurz nach fünf. Dein Magen meldet Bedenken an, aber er wird überstimmt.');
    else await S.sag('', 'Du trinkst im Stehen einen Schluck Wasser. Spätestens um neun knurrt dein Magen lauter als jeder Wachhund.');
    S.flag('fruehstueck'); S.uhr('05:35'); morgenZiel(S);
  },
  async kaffee(S) {
    if (abends(S)) return S.hinweis('Kaffee am Abend? Lieber nicht, sonst liegst du die halbe Nacht wach.');
    if (!S.hat('weckerAus')) return S.hinweis('Erst den Wecker ausmachen!');
    if (S.hat('kaffee')) return S.hinweis('Eine Tasse reicht. Sonst zittern dir gleich die Hände.');
    S.flag('kaffee');
    await S.tu('greifen', { hoch: 1.0, weit: 0.6, dauer: 1.4 });       // auf den Knopf drücken …
    S.tu('trinken');                                                 // … und trinken
    await S.sag('', 'Die Maschine gurgelt und zischt. Der erste Schluck ist zu heiß, der zweite ist genau richtig.');
  },
  async schluesselbrett(S) {
    if (abends(S)) { if (!S.hat('schluesselAb')) { S.flag('schluesselAb'); S.nimm('privatschluessel'); S.hinweis('Du hängst den Autoschlüssel an seinen Haken.'); return S.tu('greifen', { hoch: 1.2, weit: 0.5, dauer: 1.5 }); } return S.hinweis('Alle Schlüssel hängen, wo sie hingehören.'); }
    if (S.hat('bereit')) return S.hinweis('Schlüssel und Ausweis hast du schon.');
    if (!S.hat('angezogen')) return S.hinweis('Im Schlafanzug gehst du nirgendwohin.');
    S.gib('ausweis'); S.gib('privatschluessel');
    await S.tu('greifen', { hoch: 1.2, weit: 0.5, dauer: 1 });       // die Schlüssel vom Haken …
    S.tu('ausweis');                                                 // … und den Ausweis ansehen
    await S.sag('', 'Autoschlüssel, Geldbeutel, Dienstausweis. Den Ausweis hast du gestern Abend dreimal angesehen: Kim Berger, Polizeianwärter.');
    S.flag('bereit'); S.uhr('05:38'); morgenZiel(S);
  },
  async wohnungstuer(S) {
    if (abends(S)) return S.hinweis('Für heute bleibst du drinnen. Ab ins Bett!');
    const m = morgenOffen(S);
    if (m) return S.hinweis('Noch nicht! ' + m[1] + '.');
    // Die Tür geht von selbst auf, wenn du davorstehst (js/wohnung.js). Unten geht es durch die Haustür hinaus (Stelle z_haus_raus).
    return S.hinweis('Die Tür ist offen. Geh die Treppe hinunter und durch die Haustür hinaus.');
  },
  // Das Sofa: hinsetzen, hinlegen, aufstehen. Was man dort tun kann (fernsehen, zocken, Gitarre), regelt main.js – ohne Sätze, es ist einfach Freizeit.
  async sofa(S) { await S.sofa(); },
  async fernseher(S) {
    if (!abends(S)) return S.hinweis('Morgens läuft nur Werbung. Und du hast keine Zeit.');
    if (S.hat('tv')) return S.hinweis('Es läuft nur noch der Wetterbericht: Regen.');
    S.flag('tv');
    await S.tu('zeigen', { dauer: 0.6 });       // mit der Fernbedienung einschalten
    await S.sag(NEWS, 'Und nun nach Möwenbrück. Im Stadtmuseum ist am späten Abend eingebrochen worden. Ein Wärter wurde verletzt. Die Polizei bittet um Hinweise.');
    S.tu('zeigen');
    await S.sag('', 'Du schaltest aus. Du warst dabei, und trotzdem weißt du kaum mehr als die im Fernsehen.');
  },
  async handy(S) {
    if (!abends(S)) { S.hinweis('Keine neuen Nachrichten. Um diese Zeit schläft jeder vernünftige Mensch.'); return S.tu('handy', { dauer: 2 }); }
    if (S.hat('handy')) return S.hinweis('Keine neuen Nachrichten.');
    S.flag('handy');
    S.tu('handy');
    await S.sag('', 'Zwei Nachrichten. Mama schreibt: Na, wie war der erste Tag? Ruf mal an! Und Jule: Hast du schon jemanden verhaftet?');
    await S.sag('', 'Du tippst: Zwei sogar. Erzähle ich am Sonntag. Jule wird dir kein Wort glauben.');
  },
  // Der Wandkalender im Flur: zeigt, welcher Tag heute ist und was ansteht (js/kalender.js)
  async kalender(S) { await S.kalender(); },
  async gitarre(S) {
    if (!abends(S)) return S.hinweis('Um fünf Uhr morgens? Die Nachbarin ruft die Polizei. Und die bist du.');
    if (S.hat('gitarre')) return S.hinweis('Genug für heute. Deine Finger sind müde.');
    S.flag('gitarre');
    S.tu('gitarre');
    await S.sag('', 'Du spielst leise die vier Akkorde, die du kannst. Von nebenan klopft niemand an die Wand. Das ist ein gutes Zeichen.');
  },
  async bett(S) {
    if (!abends(S)) return S.hinweis(S.hat('weckerAus') ? 'Zurück ins Bett? Am ersten Tag? Keine Chance.' : 'Der Wecker klingelt! Mach ihn aus.');
    if (S.hat('tagEnde')) return S.hinweis('Schlaf gut. Morgen geht es weiter.');
    await S.umziehen('schlaf');       // Schlafanzug an …
    await S.insBett();                // … und ins Bett
    await S.sag('', 'Du liegst im Dunkeln und hörst dem Regen zu. Eine schwarz-weiße Feder. Ein Mann, der hinkt. Und Otto, der auf der ganzen Rückfahrt kein Wort gesagt hat. Dann fallen dir die Augen zu.');
    S.flag('tagEnde'); S.uhr('00:05'); S.ziel('Tag 1 geschafft!', null); S.speichern();
    await S.ende('Ende von Tag 1', 'Wer schlägt für ein altes Buch einen Wärter nieder? Wer ist der Mann, der hinkt? Und was ist vor dreißig Jahren passiert?');
    await K2.beginn(S);       // am nächsten Morgen geht es weiter: Kapitel 2 (js/kapitel2.js)
  },
};

// Was man gerade über Funk sagen kann. Das hängt davon ab, was schon passiert ist.
export const funk = S => [...funkEinsatz(S), ...funkFall(S)];       // erst der kleine Einsatz, dann was zum Fall gehört
function funkFall(S) {
  if (S.hat('k8')) return K8.funk8(S);
  if (S.hat('k7')) return K7.funk7(S);
  if (S.hat('k6')) return K6.funk6(S);
  if (S.hat('k5')) return K5.funk5(S);
  if (S.hat('k4')) return K4.funk4(S);
  if (S.hat('k3')) return K3.funk3(S);
  if (S.hat('k2')) return K2.funk2(S);
  const o = [];
  if (S.imWagen() || S.wo() === 'stadt') {
    if (!S.hat('angemeldet')) o.push({ text: 'Möwe 14 einsatzbereit melden', akt: 'f_anmelden' });
    if (S.hat('kennz') && !S.hat('halter')) o.push({ text: 'Kennzeichen MÖ-KB 512 abfragen', akt: 'f_kennz' });
    if (S.hat('kitaFertig') && !S.hat('kitaGemeldet') && !S.hat('unfall')) o.push({ text: 'Einsatz Kita erledigt melden', akt: 'f_kita_fertig' });
    if (S.hat('uKennz') && !S.hat('flucht')) o.push({ text: 'Kennzeichen MÖ-TR 388 abfragen', akt: 'f_unfall' });
    if (S.hat('opfer') && !S.hat('beschr') && !S.hat('marktFertig')) o.push({ text: 'Beschreibung des Taschendiebs durchgeben', akt: 'f_beschreibung' });
  }
  return o;
}

// Stellen in der Stadt, an denen von selbst etwas passiert, wenn man hinkommt (jede nur einmal).
export const ZONEN = [
  { id: 'zk', ort: 'stadt', x: -44, z: 60, r: 14, akt: 'z_kita', wenn: 'angemeldet', bis: 'kitaFertig' },
  { id: 'zu', ort: 'stadt', x: -85, z: 96, r: 20, akt: 'z_unfall', wenn: 'unfall', bis: 'flucht' },
  { id: 'zm', ort: 'stadt', x: -40, z: -1.5, r: 12, akt: 'z_markt', wenn: 'markt', bis: 'marktFertig' },
  { id: 'za1', ort: 'stadt', x: 35, z: -2.5, r: 13, akt: 'z_abgabe1', wenn: 'gefangen1', bis: 'hof1' },
  { id: 'za2', ort: 'stadt', x: 35, z: -2.5, r: 13, akt: 'z_abgabe2', wenn: 'gefangen2', bis: 'hof2' },
  // Platz 8 auf dem Hof der Wache: Hier wird geparkt und ausgestiegen.
  { id: 'zh1', ort: 'wache', x: 6, z: 14, r: 4.5, akt: 'z_hof1', wenn: 'gefangen1', bis: 'hof1' },
  { id: 'zh2', ort: 'wache', x: 6, z: 14, r: 4.5, akt: 'z_hof2', wenn: 'gefangen2', bis: 'hof2' },
  { id: 'zmu', ort: 'stadt', x: 80, z: 30, r: 12, akt: 'z_museum', wenn: 'alarm' },
  { id: 'zmd', ort: 'stadt', x: 71, z: 30, r: 2.2, akt: 'z_museum_drin', wenn: 'alarm', bis: 'imMuseum' },       // gleich hinter der offenen Museumstür
  // Morgens: Wer in die Wache kommt, wird von Otto begrüßt. Abends: zurück auf Platz 8, dann nach Hause vor das Haus Fleetufer 7.
  { id: 'zd', ort: 'wache', x: 1, z: 3.2, r: 3.4, akt: 'dienstbeginn', wenn: 'unterwegs', bis: 'dienst' },
  { id: 'zf', ort: 'wache', x: 6, z: 14, r: 5, akt: 'z_feierabend', wenn: 'museumFertig', bis: 'feierabend' },
  { id: 'zz', ort: 'stadt', x: 310.8, z: 81.3, r: 3.5, akt: 'z_zuhause', wenn: 'umgezogen', bis: 'daheim' },       // auf deinem Parkplatz (Platz 2) vor Fleetufer 7
  // Fleetufer 7: morgens vor die Haustür treten · abends oben durch die Wohnungstür herein (js/wohnung.js)
  { id: 'zr', ort: 'stadt', x: 314.8, z: 88.8, r: 1.8, akt: 'z_haus_raus', wenn: 'bereit', bis: 'unterwegs' },
  { id: 'zw', ort: 'wohnung', x: 0, z: 2.2, r: 1.3, akt: 'z_daheim', wenn: 'umgezogen', bis: 'daheim' },       // ganz hinter der Wohnungstür (sie liegt bei z 3,8) – nicht schon auf dem Absatz davor
  ...K2.ZONEN2,
  ...K3.ZONEN3,
  ...K4.ZONEN4,
  ...K5.ZONEN5,
  ...K6.ZONEN6,
  ...K7.ZONEN7,
  ...K8.ZONEN8,
  ...ZONEN_EINSATZ,
];

// Ein kompletter Durchlauf zum Prüfen (tools/story.mjs und der Test im Browser):
// [Aktion, Ding-Nummer oder null, Antworten auf die Auswahl-Fragen, true = nur ein Fehlversuch (fehlt im besten Durchlauf)]
export const DURCHLAUF = [
  ['bett', null, [], true], ['wecker', null, []], ['dusche', null, []], ['waschbecken', null, []], ['kleiderschrank', null, []], ['kaffee', null, []], ['kuehlschrank', null, [1]],
  ['wohnungstuer', null, [], true], ['schluesselbrett', null, []], ['wohnungstuer', null, []], ['z_haus_raus', null, []], ['haustuer', null, [], true], ['dienstbeginn', null, []],
  ['spind', null, []], ['harms', null, [0, 1, 0, 2, 1]], ['selin', null, [0]],
  ['check', 'c_vorn', []], ['check', 'c_reifen1', []], ['check', 'c_reifen2', []], ['check', 'c_heck', []],
  ['einsteigen_hof', null, []], ['f_anmelden', null, []], ['z_kita', null, []],
  ['erzieherin', null, []], ['falschparker', null, []], ['f_kennz', null, []], ['baecker', null, [1, 0, 0]], ['f_kita_fertig', null, []], ['ruf_unfall', null, []],
  ['z_unfall', null, []], ['verletzte', null, [0, 2]], ['zeugin', null, []], ['unfallfahrer', null, [1, 0]], ['unfallwagen', null, []], ['roterwagen', null, []],
  ['f_unfall', null, [1, 2]], ['eingestiegen', null, []], ['verstaerkung', null, []], ['verstaerkung', null, [], true], ['jagd_ende', null, [1, 2, 0, 1]], ['z_abgabe1', null, []], ['z_hof1', null, []],
  ['zelle', 'zelle1', [], true], ['waffenfach', null, []], ['gewahrsam', 'harms_g', [0, 2, 1]], ['zelle', 'zelle2', [], true], ['zelle', 'zelle1', []], ['einsteigen_hof', null, [], true], ['waffenfach', null, []], ['einsteigen_hof', null, []], ['ruf_markt', null, []],
  ['z_markt', null, []], ['opfer', null, [1, 0]], ['f_beschreibung', null, []], ['verstaerkung', null, []],
  ['verdacht', 'w1', [], true], ['verdacht', 'w2', [1, 2, 0, 1, 0, 1]],
  ['z_abgabe2', null, []], ['z_hof2', null, []], ['waffenfach', null, []], ['gewahrsam', 'harms_g', [2, 1]], ['zelle', 'zelle2', []], ['waffenfach', null, []], ['einsteigen_hof', null, []],
  ['ruf_museum', null, []], ['z_museum', null, []], ['museumstuer', null, []], ['z_museum_drin', null, []], ['brinkmann', null, [0, 2]], ['thomsen', null, []],
  ['spur', 'spur_feder', []], ['spur', 'spur_fuss', []], ['fenster', null, []], ['spur', 'spur_kratzer', [0, 2]],
  ['otto', null, [0, 1]], ['brinkmann', null, [1, 0]],
  ['ausgang', null, []], ['z_feierabend', null, []], ['einsteigen_hof', null, [], true], ['spind', null, [], true], ['harms', null, [0, 2, 1]], ['spind', null, []],
  // Einkaufen nach Feierabend (freiwillig): Korb, fünf Sachen, Kasse mit zwei falschen Antworten, zu Hause in den Kühlschrank
  ['sm_ware', 'sm_milch', [], true], ['sm_kasse', 'sm_maren', [], true], ['sm_korb', 'sm_korb', []], ['sm_kasse', 'sm_maren', [], true],
  ['sm_ware', 'sm_milch', []], ['sm_ware', 'sm_brot', []], ['sm_ware', 'sm_aepfel', []], ['sm_ware', 'sm_nudeln', []], ['sm_ware', 'sm_schoko', []],
  ['sm_leiter', 'sm_leiter', []], ['sm_leiter', 'sm_leiter', []], ['sm_ohlsen', 'sm_ohlsen', []], ['sm_ohlsen', 'sm_ohlsen', []],
  ['sm_kasse', 'sm_maren', [1, 2, 0]], ['sm_kasse', 'sm_maren', [], true],
  ['z_zuhause', null, []], ['haustuer', null, []], ['z_daheim', null, []], ['kuehlschrank', null, []], ['kuehlschrank', null, [], true], ['fernseher', null, []], ['handy', null, []], ['gitarre', null, []], ['dusche', null, []], ['bett', null, []],
];
// Die Antworten, mit denen es beim ersten Versuch klappt (für die Rechnung der besten Punktzahl).
// Steht eine Aktion zweimal im Durchlauf, sind es zwei Listen hintereinander.
export const BESTE = {
  kuehlschrank: [[0], []], 'sm_kasse:sm_maren': [[0]], harms: [[1, 1], [1]], baecker: [[0, 0]], verletzte: [[2]], unfallfahrer: [[0]], f_unfall: [[2]], jagd_ende: [[2, 1]], gewahrsam: [[1], [1]], opfer: [[0]], 'verdacht:w2': [[2, 1, 1]],
  brinkmann: [[2], [0]], 'spur:spur_kratzer': [[2]], otto: [[1]],
};

// ------------------------------------------------------------------ Kapitel 2 (js/kapitel2.js)
// Die Stellen von Kapitel 2 kommen dazu. Gibt es eine Stelle schon (otto, lotte, harms …), gilt ab Kapitel 2 (Merker 'k2') die neue.
for (const [name, neu] of Object.entries(K2.AKT2)) {
  const alt = AKT[name];
  AKT[name] = alt ? (S, d) => (S.hat('k2') ? neu(S, d) : alt(S, d)) : neu;
}
Object.assign(SACHEN, K2.SACHEN2);
SACHEN.ausweis.mit = true;       // den Dienstausweis kann man jemandem zeigen (🎒 → Benutzen mit …)
export const { DURCHLAUF2, BESTE2, MAX_PUNKTE2, HINWEISE, QUELLEN, GRUND_KARTEN } = K2;

// ------------------------------------------------------------------ Kapitel 3 (js/kapitel3.js)
// Nach dem Bett von Tag 2 beginnt am nächsten Morgen Tag 3 (wie Tag 2 nach dem Bett von Tag 1).
const bettTag2 = AKT.bett;
AKT.bett = async (S, d) => {
  const vorher = S.hat('k2bett');
  await bettTag2(S, d);
  if (!vorher && S.hat('k2bett') && !S.hat('k3')) await K3.beginn(S);
};
AKT.k3start = K3.beginn;       // für Spielstände, die schon am Ende von Tag 2 stehen (main.js ruft das nach dem Laden)
// Die Stellen von Kapitel 3: Gibt es eine Stelle schon, gilt ab Kapitel 3 (Merker 'k3') die neue.
for (const [name, neu] of Object.entries(K3.AKT3)) {
  const alt = AKT[name];
  AKT[name] = alt ? (S, d) => (S.hat('k3') ? neu(S, d) : alt(S, d)) : neu;
}
// ------------------------------------------------------------------ Tag 4 „Ein freier Tag“ (js/kapitel4.js)
// Nach dem Bett von Tag 3 beginnt am nächsten Morgen der freie Tag.
const bettTag3 = AKT.bett;
AKT.bett = async (S, d) => {
  const vorher = S.hat('k3bett');
  await bettTag3(S, d);
  if (!vorher && S.hat('k3bett') && !S.hat('k4')) await K4.beginn(S);
};
AKT.k4start = K4.beginn;       // für Spielstände, die schon am Ende von Tag 3 stehen (main.js ruft das nach dem Laden)
for (const [name, neu] of Object.entries(K4.AKT4)) {
  const alt = AKT[name];
  AKT[name] = alt ? (S, d) => (S.hat('k4') ? neu(S, d) : alt(S, d)) : neu;
}
Object.assign(SACHEN, K4.SACHEN4);
export const { DURCHLAUF4, BESTE4, MAX_PUNKTE4 } = K4;
// ------------------------------------------------------------------ Tag 5 „Der fünfte Brief“ (js/kapitel5.js)
// Nach dem Bett von Tag 4 beginnt am Montag Sveas erster Tag in der Wache.
const bettTag4 = AKT.bett;
AKT.bett = async (S, d) => {
  const vorher = S.hat('k4bett');
  await bettTag4(S, d);
  if (!vorher && S.hat('k4bett') && !S.hat('k5')) await K5.beginn(S);
};
AKT.k5start = K5.beginn;       // für Spielstände, die schon am Ende von Tag 4 stehen (main.js ruft das nach dem Laden)
for (const [name, neu] of Object.entries(K5.AKT5)) {
  const alt = AKT[name];
  AKT[name] = alt ? (S, d) => (S.hat('k5') ? neu(S, d) : alt(S, d)) : neu;
}
Object.assign(SACHEN, K5.SACHEN5);
export const { DURCHLAUF5, BESTE5, MAX_PUNKTE5 } = K5;
// ------------------------------------------------------------------ Tag 6 „Die Nacht am Kai“ (js/kapitel6.js)
// Nach dem Bett von Tag 5 geht es gleich am Kai weiter, mitten in der nächsten Nacht.
const bettTag5 = AKT.bett;
AKT.bett = async (S, d) => {
  const vorher = S.hat('k5bett');
  await bettTag5(S, d);
  if (!vorher && S.hat('k5bett') && !S.hat('k6')) await K6.beginn(S);
};
AKT.k6start = K6.beginn;       // für Spielstände, die schon am Ende von Tag 5 stehen (main.js ruft das nach dem Laden)
for (const [name, neu] of Object.entries(K6.AKT6)) {
  const alt = AKT[name];
  AKT[name] = alt ? (S, d) => (S.hat('k6') ? neu(S, d) : alt(S, d)) : neu;
}
export const { DURCHLAUF6, BESTE6, MAX_PUNKTE6, MALTE_HATZ, SCHLEICH6, JAGD6 } = K6;
// ------------------------------------------------------------------ Tag 7 „Morgengrauen an der Mole“ (js/kapitel7.js)
// Tag 6 endet nicht im Bett, sondern am Stadtpark: Nach seinem Schluss-Bildschirm geht es am nächsten Morgen am Kai weiter.
for (const name of ['k6jagd_ende', 'malte6']) {
  const alt = AKT[name];
  AKT[name] = async (S, d) => { const vorher = S.hat('k6ganzfertig'); await alt(S, d); if (!vorher && S.hat('k6ganzfertig') && !S.hat('k7')) await K7.beginn(S); };
}
AKT.k7start = K7.beginn;       // für Spielstände, die schon am Ende von Tag 6 stehen (main.js ruft das nach dem Laden)
for (const [name, neu] of Object.entries(K7.AKT7)) {
  const alt = AKT[name];
  AKT[name] = alt ? (S, d) => (S.hat('k7') ? neu(S, d) : alt(S, d)) : neu;
}
export const { DURCHLAUF7, BESTE7, MAX_PUNKTE7, SCHLEICH7 } = K7;
// Tag 8 „Feuer am alten Hafen“ (js/kapitel8.js): beginnt nach dem Schluss-Bildschirm von Tag 7 (das ist das Ende der Stelle brinkmann7).
{ const alt = AKT.brinkmann7; AKT.brinkmann7 = async (S, d) => { const vorher = S.hat('k7fertig'); await alt(S, d); if (!vorher && S.hat('k7fertig') && !S.hat('k8')) await K8.beginn(S); }; }
AKT.k8start = K8.beginn;       // für Spielstände, die schon am Ende von Tag 7 stehen (main.js ruft das nach dem Laden)
for (const [name, neu] of Object.entries(K8.AKT8)) {
  const alt = AKT[name];
  AKT[name] = alt ? (S, d) => (S.hat('k8') ? neu(S, d) : alt(S, d)) : neu;
}
export const { DURCHLAUF8, BESTE8, MAX_PUNKTE8, LOESCH8, BRAND8 } = K8;
// Einkaufen im Supermarkt (js/einkauf.js): gilt an jedem Tag gleich
Object.assign(AKT, AKT_EINKAUF);
// Kleine Streifeneinsätze (js/einsaetze.js): eigene Namen, die in keinem Kapitel vorkommen
Object.assign(AKT, AKT_EINSATZ);
export const akte = S => (S.hat('k8') ? K8.akte8(S) : S.hat('k7') ? K7.akte7(S) : S.hat('k6') ? K6.akte6(S) : S.hat('k5') ? K5.akte5(S) : S.hat('k3') ? K3.akte3(S) : K2.akte(S));       // die Fallakte: ab Tag 3 mit den neuen Fragen
export const { DURCHLAUF3, BESTE3, MAX_PUNKTE3, RICO_HATZ } = K3;

// 🧩 Zwei Sachen im Rucksack kombinieren. Kim denkt laut nach – Punkte gibt es dafür nie.
AKT.kombiSachen = async (S, d) => {
  const k = [d.a, d.b].sort().join('+');
  const text = SACHE_KOMBI[k] || (k.includes('pistole') ? WAFFE_NICHT : SACHE_PASST_NICHT);
  await S.sag(KIM, text);
};
// Für tools/sprache.mjs: diese Sätze stehen in Tabellen, nicht in S.sag(…)
export const sacheSaetze = () => [...Object.values(SACHE_KOMBI), SACHE_PASST_NICHT, WAFFE_NICHT].map(t => [KIM, t]);
