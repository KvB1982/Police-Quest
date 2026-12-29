// Blaulicht über Möwenbrück – Kapitel 3 „Die Falle im Stadtarchiv“ (Mittwoch, und die Nacht auf Donnerstag).
//
// Der dritte Tag beginnt wieder zu Hause im Bett und endet dort – dazwischen liegt eine lange Nacht.
// Wie story.js und kapitel2.js kennt diese Datei keine Grafik, sie spricht nur über das Werkzeug "S" mit dem Spiel.
// Alle Aktionen hier gelten nur, wenn der Merker 'k3' gesetzt ist (story.js hängt sie davor).
//
// Der Weg durch das Kapitel:
//   Zu Hause: Wecker, anziehen, Schlüssel – dann mit dem eigenen Auto zur Wache, Spind, Waffenkammer.
//   Wache: Kommissar Wendt zeigt ein Video vom Gildehaus: zwei Täter. Der Große hinkt, der Kleine trägt eine rote Wollmütze.
//   Stadtarchiv: Archivarin Frau Lorenzen erzählt von den fünf Gildenbriefen, von der Hafenkarte von 1702 und von einem Besucher.
//     An der Tür hängt plötzlich ein Zettel: „Polizi raus aus dem Archiv.“ (Spurentüte!)
//   Fallakte: Der Zettel und der Drohzettel von Petri haben denselben Schreibfehler. Der rote Faden passt zur roten Mütze.
//   Wache: Die Täter wissen, dass das Archiv bewacht wird. Also stellt ihr eine Falle – und Fenja Rohde von der Zeitung hilft.
//   Nacht: Mit Otto und Lotte im dunklen Kartenraum warten. Still bleiben! Dann der Zugriff, die Flucht übers Dach,
//     die Verfolgung durch den Hof. Der Große fährt ohne seinen Helfer davon.
//   Wache: Rico im Vernehmungsraum. Wer ihm die richtigen Dinge zeigt, erfährt, was die Bücher wirklich sind.
//   Am Ende: Otto erzählt von einer Akte, die fehlt. Dann endlich nach Hause.

import { WACHE_X, WACHE_Z } from './wache.js';
import { einraeumen } from './einkauf.js';
import { OTTO, KIM, WENDT, FUNK, FENJA, HANNE, SELIN, HARMS, NEWS, HINWEISE, KOMBI, FAST, QUELLEN, AKT2, ROT_LOOK, karte, hatKarte, schluessel, haken } from './kapitel2.js';

const LORENZEN = 'Frau Lorenzen', RICO = 'Rico', MUETZE = 'Junge mit roter Mütze';

// Die Sorgfalts-Punkte, die man in diesem Kapitel höchstens bekommen kann (tools/story.mjs rechnet nach).
export const MAX_PUNKTE3 = 27;

const W = (x, z) => ['wache', x, z];        // eine Stelle in der Wache (Wache-Maße, wie in wache.js)
const VOR_HAUSTUER = ['stadt', 315.2, 88.8], DEIN_PLATZ = ['stadt', 310.8, 81.3], BETT = ['wohnung', -3.1, -2.1];
const ARCHIV_VORN = ['stadt', -208.5, 24], ARCHIV_HOF = ['stadt', -220, 5], REDAKTION = ['stadt', 19.5, -96.5], VERNEHMUNG = W(29, -3);

// So schleicht der Einbrecher nachts durch die Hintertür bis an die Vitrine im Kartenraum.
const RICO_REIN = [[-220, 5.6], [-220, 7.8], [-207.7, 8.05], [-207.5, 10], [-204.4, 10], [-203, 8.4], [-200.7, 8.35]];
// Und so rennt er weg: einmal rund um das Stadtarchiv (tools/hatz.mjs prüft, dass der Weg frei ist).
export const RICO_HATZ = {
  weg: [[-200, 4.6], [-193, 7], [-192.5, 15], [-193.5, 23], [-203, 26.5], [-216, 27], [-228, 25], [-230, 15], [-229, 7], [-222, 4.6], [-214, 4.6]],
  tempo: 5.0, tempoMin: 3.6, muede: 0.04, griff: 'halt', orden: 'beine3', spurt: false, zeit: 70, otto: [-221, 4.6], ottoStart: [-219.6, 5.4],
  sperren: [[-193, 15], [-229.5, 15]], anfahrt: { ziel: [-207, 36], aus: [-1, 0], bis: 'k3schicht' },
};

// ------------------------------------------------------------------------------------------------
// Neue Hinweis-Karten für die Fallakte. Sie kommen zu den Karten aus Kapitel 2 dazu.
// ------------------------------------------------------------------------------------------------
Object.assign(HINWEISE, {
  video: { titel: 'Video vom Gildehaus', text: 'Die Kamera vom Juwelier zeigt zwei Täter. Der Große hinkt. Der Kleine trägt eine rote Wollmütze.' },
  briefe: { titel: 'Die fünf Gildenbriefe', text: '1702 gründeten fünf Familien die Fischergilde. Jede bekam eine Urkunde mit Siegel. Die Briefe hängen bis heute bei den Familien.' },
  besucher: { titel: 'Brinkmann im Archiv', text: 'Am Montagmittag fragte Wärter Brinkmann im Archiv nach der Akte „Hafenwacht 1996“. Sie ist seit dreißig Jahren an die Polizei entliehen.' },
  zettel2: { titel: 'Zettel an der Archivtür', text: 'Hing plötzlich an der Tür: „Polizi raus aus dem Archiv. Sonst brennt Papier.“' },
  zettel3: { titel: 'Auftragszettel aus dem Rucksack', text: 'Aus Ricos Rucksack: „Karte fotografieren. Feder hinlegen. Wenn Polizi kommt: Dach.“' },
  adressen: { titel: 'Adressliste des Großen', text: 'Rico: Der Große las die gestohlenen Bücher mit der Lupe und schrieb Adressen ab – „wo die Briefe hängen“.' },
  elster: { titel: 'Die Elster', text: 'Rico: Bezahlt werden sie von einem, der nur nachts anruft. Der Große nennt ihn „die Elster“.' },
  schreiber: { titel: '★ Derselbe Schreiber', text: 'Auf beiden Zetteln steht „Polizi“. Derselbe Fehler, dieselbe Hand: Wer Petri gedroht hat, hat auch den Zettel ans Archiv gehängt.', schluss: true },
  muetze: { titel: '★ Der Kleine mit der roten Mütze', text: 'Rote Wolle am Zaun, rote Wollmütze im Video: Der kleinere Täter ist am Gildehaus über den Zaun geklettert.', schluss: true },
  liste: { titel: '★ Die Bücher sind nur eine Liste', text: 'In den gestohlenen Büchern steht, bei welchen Familien heute die fünf Gildenbriefe hängen. Die Briefe sind das Ziel.', schluss: true },
});
Object.assign(KOMBI, {
  'zettel+zettel2': { neu: 'schreiber', punkte: 2, sag: [OTTO, 'Dieselbe Schrift, derselbe Fehler. Wer „Polizi“ schreibt, schreibt es immer so. Den Mann erkennen wir an seinem nächsten Zettel.'] },
  'faden+video': { neu: 'muetze', punkte: 1, sag: [KIM, 'Rote Wolle am Zaun, rote Wollmütze im Video. Der Kleine ist am Gildehaus über den Zaun geklettert!'] },
  'adressen+briefe': { neu: 'liste', punkte: 2, sag: [KIM, 'Die Bücher waren nie die Beute, Otto. Sie sind ein Adressbuch! Darin steht, bei welchen Familien heute die fünf Gildenbriefe hängen.'] },
});
Object.assign(FAST, {
  'briefe+namen': 'Namen und Briefe, das gehört zusammen, ja. Aber noch wissen wir nicht, was die Diebe mit den Büchern gemacht haben. Das muss uns einer von ihnen sagen.',
  'video+zettel2': 'Der Zettel und das Video? Nein. Aber sieh dir den Zettel genau an. So einen Fehler haben wir schon einmal gelesen.',
  'auftrag+elster': 'Stimmt, Kim: Der Auftraggeber hat jetzt einen Namen. Aber mehr als diesen Spitznamen haben wir nicht.',
});
for (const [k, v] of Object.entries(KOMBI)) QUELLEN[v.neu] = k.split('+');

// Die Fallakte (📓) an Tag 3
export function akte3(S) {
  const fragen = [
    ['Besprechung bei Kommissar Wendt', S.hat('k3brief')],
    ['Stadtarchiv: Was könnten die Diebe dort wollen?', S.hat('k3archiv')],
    ['Wer hat den Zettel an die Archivtür gehängt?', hatKarte(S, 'schreiber')],
    ['Die Falle vorbereiten', S.hat('k3fenja')],
    ['Den Einbrecher im Archiv fassen', S.hat('k3gefasst')],
    ['Wozu brauchen die Diebe die Bücher?', hatKarte(S, 'liste')],
  ].map(([text, fertig]) => ({ text, fertig }));
  const karten = Object.keys(HINWEISE).filter(id => hatKarte(S, id)).map(id => ({ id, ...HINWEISE[id] }));
  return { fall: 'Fall „Die Feder“ – Tag 3: die Falle im Stadtarchiv', fragen, karten };
}

// Otto hilft in zwei Stufen: [Merker, Wink, genauer Weg, Wegweiser]
const TIPPS3 = [
  ['k3brief', 'Wendt hat ein Video. Und er wartet nicht gern.', 'Besprechungsraum: die Tür in der Mitte vom Flur.', W(0, -6)],
  ['k3archiv', 'Das Stadtarchiv. Reden wir mit der Frau, die dort jeden Zettel kennt.', 'Das Stadtarchiv steht in der Altstadt am Rosmaringang. Auf der Karte das Zeichen mit der Schriftrolle 📜. Frau Lorenzen sitzt gleich hinter dem Eingang.', ARCHIV_VORN],
  ['k3zettel', 'An der Tür vom Archiv hing eben noch nichts. Sieh dir das an.', 'Der Zettel hängt rechts neben der Eingangstür vom Archiv. Tasche (🎒), Spurentüten, „Benutzen mit …“, dann auf den Zettel tippen.', ['stadt', -207.3, 22.6]],
  ['h_schreiber', 'Dieser Zettel … Den Fehler darin habe ich schon einmal gelesen. Du auch.', 'Fallakte (📓), Kombinieren: den Zettel von der Archivtür mit dem Drohzettel von Petri.', null],
  ['k3falle', 'Die wissen, dass wir vor dem Archiv stehen. Das muss Wendt hören.', 'Fahr zur Wache. Wendt sitzt im Besprechungsraum.', W(0, -6)],
  ['k3fenja', 'Hannes Nichte arbeitet beim Kurier. Die Redaktion liegt unten am Kai.', 'Die Redaktion des Möwenbrücker Kuriers: das Backsteinhaus am Kai. Auf der Karte die Zeitung 📰. Fenja Rohde sitzt im großen Raum hinten.', REDAKTION],
  ['k3nacht', 'Der Köder liegt aus. Jetzt brauchen wir einen Plan für heute Nacht.', 'Zurück zur Wache, zu Wendt in den Besprechungsraum.', W(0, -6)],
  ['k3gefasst', 'Hintertür, Kim. Durch den Hof. Und leise.', 'Hinter dem Stadtarchiv liegt ein kleiner Hof. Dort ist die Stahltür zum Magazin. Geh hinein und durch die Regale bis in den Kartenraum ganz rechts.', ARCHIV_HOF],
  ['k3verhoer', 'Der Junge sitzt im Vernehmungsraum. Wendt kommt bei ihm nicht weiter. Vielleicht kommst du weiter.', 'Der Vernehmungsraum liegt rechts im Flur der Wache, vor dem Gewahrsam. Sprich mit Rico.', VERNEHMUNG],
  ['h_liste', 'Briefe, Kim. Wo haben wir das heute schon einmal gehört?', 'Fallakte (📓), Kombinieren: die Adressliste des Großen mit den fünf Gildenbriefen.', null],
  ['k3fertig', 'Jetzt haben wir etwas für Wendt.', 'Wendt steht im Vernehmungsraum. Sag ihm, was die Diebe wirklich wollen.', VERNEHMUNG],
];
function offenerTipp(S) {
  for (const t of TIPPS3) {
    if (S.hat(t[0])) continue;
    if (t[0] === 'k3zettel' && !S.hat('k3zettelDa')) continue;
    if (t[0] === 'h_schreiber' && !S.hat('k3zettel')) continue;
    if (t[0] === 'k3falle' && !S.hat('k3zettel')) continue;
    if (t[0] === 'h_liste' && !S.hat('k3verhoer')) continue;
    return t;
  }
  return null;
}
const ZIELE3 = {
  k3brief: ['Geh zu Kommissar Wendt in den Besprechungsraum', W(0, -6)],
  k3archiv: ['Fahr zum Stadtarchiv in der Altstadt und sprich mit der Archivarin', null],
  k3zettel: ['An der Tür vom Archiv hängt etwas. Sieh es dir an – und sichere es', null],
  h_schreiber: ['Vergleiche die Zettel in der Fallakte (📓 → Kombinieren)', null],
  k3falle: ['Berichte Kommissar Wendt in der Wache von dem Zettel', W(0, -6)],
  k3fenja: ['Sprich mit Fenja Rohde in der Redaktion des Möwenbrücker Kuriers', null],
  k3nacht: ['Plane mit Kommissar Wendt die Nacht', W(0, -6)],
  k3gefasst: ['Nacht: Geh durch die Hintertür ins Stadtarchiv und warte im Kartenraum', null],
  k3verhoer: ['Sprich in der Wache mit dem Festgenommenen', null],
  h_liste: ['Kombiniere die Hinweise in der Fallakte (📓)', null],
  k3fertig: ['Berichte Kommissar Wendt', null],
};

// Was ist als Nächstes dran? (Das Ziel oben im Bild.)
export function weiter3(S) {
  if (S.hat('k4') && haken.weiter && haken.weiter !== weiter3) return haken.weiter(S);       // ab Tag 4 gilt das Ziel von kapitel4.js
  if (S.hat('k3bett')) return S.ziel('Tag 3 geschafft! Fortsetzung folgt: dein freier Tag', null);
  if (S.hat('k3schicht')) {
    if (S.hat('k3daheim')) return S.ziel('Geh ins Bett', BETT);
    if (S.hat('k3um')) return S.ziel('Dein Auto steht auf dem Parkplatz hinter der Wache. Fahr nach Hause: Fleetufer 7, Parkplatz 2 vor dem Haus', DEIN_PLATZ);
    if (S.hat('k3waffeAb')) return S.ziel('Bring deine Ausrüstung in den Spind und zieh dich um', W(-12.2, -6));
    return S.ziel('Gib deine Dienstwaffe bei Harms in der Waffenkammer ab', W(-12.8, 3));
  }
  if (!S.hat('k3wach')) return S.ziel('Mach den Wecker aus', ['wohnung', -3.12, -2.85]);
  if (!S.hat('k3an')) return S.ziel('Zieh dich an (duschen und frühstücken darfst du auch)', ['wohnung', -3.95, -0.3]);
  if (!S.hat('k3bereit')) return S.ziel('Nimm Ausweis und Autoschlüssel vom Schlüsselbrett', ['wohnung', 0.6, 3.2]);
  if (!S.hat('k3raus')) return S.ziel('Geh die Treppe hinunter und durch die Haustür hinaus', VOR_HAUSTUER);
  if (!S.hat('k3dienst')) return S.ziel('Fahr mit deinem Auto zur Polizeiwache Am Deich. Der Parkplatz ist hinter dem Haus.', ['wache', 18, 26.6]);
  if (!S.hat('k3spind')) return S.ziel('Zieh dich am Spind um', W(-12.2, -6));
  if (!S.hat('k3waffe')) return S.ziel('Hol deine Dienstwaffe bei Harms', W(-12.8, 3));
  const t = offenerTipp(S);
  if (!t) return S.ziel('Sprich mit Otto', null);
  const [text, wo] = ZIELE3[t[0]] || ['Sprich mit Otto', null];
  S.ziel(text, S.hat('tipp2_' + t[0]) ? t[3] : wo);
}
haken.weiter = weiter3;

// Die drei Fragen an Frau Lorenzen (in beliebiger Reihenfolge)
const LORENZEN_FRAGEN = [
  ['wert', '„Was ist das Wertvollste hier im Haus?“'],
  ['besuch', '„Ist Ihnen in den letzten Tagen jemand aufgefallen?“'],
  ['tuer', '„Gibt es außer dem Haupteingang noch eine Tür?“'],
];

const nachts = S => S.hat('k3schicht') && S.hat('k3daheim');       // tief in der Nacht, wieder zu Hause
const SPAET = 'Es ist fast drei Uhr nachts. Ab ins Bett.';

// ------------------------------------------------------------------------------------------------
// Der Anfang: Mittwochmorgen, im Bett. (Kommt nach dem Schluss-Bildschirm von Tag 2 – oder beim Laden eines Stands von dort.)
// ------------------------------------------------------------------------------------------------
export async function beginn(S) {
  if (S.hat('k3')) return;
  S.flag('k3', true);
  S.licht('frueh'); S.uhr('05:10'); S.wetter();
  S.kleidung('schlaf'); S.liegen();
  await S.sag('', 'Kapitel 3 – Die Falle im Stadtarchiv');
  await S.sag('', 'Mittwoch, 5:10 Uhr. Der Wecker klingelt, und zum ersten Mal in dieser Woche hast du wirklich geschlafen.');
  await S.sag('', 'Dein erster Gedanke ist ein Stadtplan mit vier Kreuzen. Der zweite ist ein halbes Wort: „Do.“ Donnerstag. Das ist morgen. Oder schon heute Nacht.');
  weiter3(S);
  S.speichern();
}

// ------------------------------------------------------------------------------------------------
// Alle Stellen von Kapitel 3. Steht hier eine Stelle mit demselben Namen wie in story.js oder kapitel2.js,
// gilt ab Kapitel 3 diese hier.
// ------------------------------------------------------------------------------------------------
export const AKT3 = {
  // ---------------------------------------------------------------- Zu Hause am Morgen
  async wecker(S) {
    if (S.hat('k3wach')) return S.hinweis(nachts(S) ? 'Der Wecker bleibt aus. Morgen hast du frei.' : 'Der Wecker ist aus.');
    const hand = S.weckerAus();
    await S.sag('', 'Du triffst den Knopf beim ersten Versuch. Draußen schreit eine Möwe, als wollte sie den Wecker ersetzen.');
    await hand;
    S.flag('k3wach');
    await S.aufstehen();
    // Wer das Aufstehen schon kennt, darf es überspringen (wie an Tag 5)
    if (await S.wahl(KIM, 'Wie fängt dein Mittwoch an?', ['Ganz in Ruhe, wie immer.', 'Schnell! Anziehen, Schlüssel, raus.']) === 1) {
      S.flag('k3an'); S.flag('k3bereit'); S.gib('ausweis'); S.gib('privatschluessel');
      await S.umziehen('zivil');
      S.stelleKim(VOR_HAUSTUER[1], VOR_HAUSTUER[2], -Math.PI / 2);
    }
    weiter3(S); S.speichern();
  },
  async dusche(S) {
    if (nachts(S)) return S.hinweis(SPAET);
    if (!S.hat('k3wach') || S.hat('k3raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k3an')) return S.hinweis('Du bist schon angezogen.');
    if (S.hat('k3dusche')) return S.hinweis('Du bist schon sauber.');
    const d = S.duschen();
    await S.sag('', 'Heiß, dann zehn Sekunden kalt. Der Fleck an der Schulter ist nur noch gelb. Heute Nacht brauchst du beide Arme.');
    await d;
    S.flag('k3dusche');
  },
  async waschbecken(S) {
    if (nachts(S)) { S.tu('zaehne', { dauer: 3 }); return S.hinweis('Zähne putzen. So viel Zeit muss sein.'); }
    if (!S.hat('k3wach') || S.hat('k3raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k3zaehne')) return S.hinweis('Deine Zähne sind geputzt.');
    S.flag('k3zaehne');
    S.tu('zaehne');
    await S.sag('', 'Zähne putzen, Wasser ins Gesicht. Im Spiegel sieht dich jemand an, der seit drei Tagen bei der Polizei ist und schon in der Zeitung stand. Das weißt du nur noch nicht.');
  },
  async kleiderschrank(S) {
    if (nachts(S)) return S.hinweis(SPAET);
    if (!S.hat('k3wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k3an')) return S.hinweis('Du bist schon angezogen.');
    await S.schrank('kleiderschrank');
    S.tu('greifen', { hoch: 1.45, beide: true, weit: 0.6 });
    await S.sag('', 'Jeans, ein frisches T-Shirt, der rote Pulli. Die Uniform wartet in der Wache im Spind.');
    await S.umziehen('zivil');
    S.schrank('kleiderschrank', false);
    S.flag('k3an');
    weiter3(S); S.speichern();
  },
  async kuehlschrank(S) {
    if (await einraeumen(S)) return;
    if (nachts(S)) return S.hinweis(SPAET);
    if (!S.hat('k3wach') || S.hat('k3raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k3essen')) return S.hinweis('Du bist satt.');
    S.flag('k3essen');
    S.tu('greifen', { hoch: 1.0, weit: 0.6 });
    await S.sag('', 'Im Kühlschrank stehen die Nudeln von gestern. Kalt, mit Tomatensoße.');
    S.tu('essen');
    await S.sag('', 'Kalte Nudeln zum Frühstück. Deine Mutter dürfte das nie erfahren. Aber sie machen satt, und heute wird ein langer Tag.');
  },
  async kaffee(S) {
    if (nachts(S)) return S.hinweis('Kaffee? Um diese Zeit? Lieber nicht.');
    if (!S.hat('k3wach') || S.hat('k3raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k3kaffee')) return S.hinweis('Ein Kaffee reicht. Bei Hanne gibt es später noch einen.');
    S.flag('k3kaffee');
    await S.tu('greifen', { hoch: 1.0, weit: 0.6, dauer: 1.4 });
    S.tu('trinken');
    await S.sag('', 'Die Maschine gurgelt und zischt. Der erste Schluck ist zu heiß, der zweite ist genau richtig.');
  },
  async handy(S) {
    if (nachts(S)) return S.hinweis('Das Handy liegt am Ladekabel. Vor dem Einschlafen schaust du noch einmal drauf.');
    if (!S.hat('k3wach') || S.hat('k3raus')) return S.hinweis('Keine neuen Nachrichten.');
    if (S.hat('k3handy')) return S.hinweis('Keine neuen Nachrichten.');
    S.flag('k3handy');
    S.tu('handy');
    S.bild('k3_zeitung');
    await S.sag('', 'Eine Nachricht von Jule, abgeschickt um 4:58 Uhr: Du bist in der Zeitung!!! Darunter ein Foto vom Möwenbrücker Kurier.');
    await S.sag('', 'Die Überschrift: „Federdieb schlägt dreimal zu. Polizei tappt im Dunkeln“. Auf dem Bild stehen Otto und du vor dem Gildehaus. Otto sieht grimmig aus. Du siehst aus, als hättest du gerade geblinzelt. Darunter steht: von Fenja Rohde.');
  },
  async fernseher(S) {
    if (nachts(S)) return S.hinweis(SPAET);
    if (!S.hat('k3wach') || S.hat('k3raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k3tv')) return S.hinweis('Jetzt läuft der Wetterbericht: Morgendunst, später Wolken, die Nacht bleibt klar.');
    S.flag('k3tv');
    await S.tu('zeigen', { dauer: 0.6 });
    await S.sag(NEWS, 'Möwenbrück. Drei Einbrüche in zwei Nächten, und an jedem Tatort eine Feder. Von den Tätern fehlt jede Spur. Auch der verletzte Museumswärter bleibt verschwunden.');
    S.tu('zeigen');
  },
  async gitarre(S) {
    if (nachts(S)) return S.hinweis('Um diese Zeit? Frau Ohlsen würde die Polizei rufen. Und die bist du.');
    if (!S.hat('k3wach') || S.hat('k3raus')) return S.hinweis('Jetzt nicht.');
    if (S.hat('k3gitarre')) return S.hinweis('Einmal Klopfen von Frau Ohlsen reicht für heute.');
    S.flag('k3gitarre');
    S.tu('gitarre');
    await S.sag('', 'Drei Akkorde, ganz leise. Beim vierten klopft es von unten gegen die Decke. Frau Ohlsen ist also auch schon wach.');
  },
  async schluesselbrett(S) {
    if (nachts(S)) return S.hinweis('Der Schlüssel hängt am Brett. Da bleibt er bis übermorgen.');
    if (S.hat('k3bereit')) return S.hinweis('Ausweis und Schlüssel hast du schon.');
    if (!S.hat('k3an')) return S.hinweis('Erst anziehen. Im Schlafanzug fährt niemand zum Dienst.');
    S.gib('ausweis'); S.gib('privatschluessel');
    await S.tu('greifen', { hoch: 1.2, weit: 0.5, dauer: 1 });
    S.tu('ausweis');
    await S.sag('', 'Dienstausweis, Autoschlüssel. Am Mittwoch greifst du schon danach, ohne hinzusehen.');
    S.flag('k3bereit');
    weiter3(S); S.speichern();
  },
  async wohnungstuer(S) {
    if (nachts(S)) return S.hinweis('Für heute bleibst du drinnen. Ab ins Bett!');
    if (!S.hat('k3bereit')) return S.hinweis('Noch nicht! Erst anziehen und Ausweis und Schlüssel vom Brett nehmen.');
    return S.hinweis('Die Tür ist offen. Geh die Treppe hinunter und durch die Haustür hinaus.');
  },
  async haustuer(S) {
    if (S.hat('k3daheim')) return S.hinweis('Für heute bleibst du drinnen.');
    if (S.hat('k3um')) return S.hinweis('Die Haustür ist offen. Geh hinein und die Treppe hinauf in den zweiten Stock.');
    if (S.hat('k3dienst')) return S.sag('', 'Fleetufer 7, deine Haustür. Aber du bist im Dienst.');
    return S.hinweis('Die Haustür ist offen.');
  },
  // Morgens vor die Haustür treten
  async z_raus3(S) {
    S.flag('k3raus'); S.uhr('05:40'); S.licht('abend');
    await S.sag('', 'Über dem Fleet hängt wieder Dunst. An deiner Windschutzscheibe klemmt ein Zettel. Keine Drohung, nur der Pizzadienst von gegenüber: „Mittwoch ist Nudeltag“.');
    weiter3(S); S.speichern();
  },

  // ---------------------------------------------------------------- Wache am Morgen
  async dienstbeginn3(S) {
    if (S.hat('k3dienst')) return;
    S.flag('k3dienst'); S.licht('tag'); S.uhr('06:00');
    S.bild('k3_schnurrbart');
    await S.sag('', 'Am Schwarzen Brett hängt die Zeitung von heute. Jemand hat Otto auf dem Foto einen Schnurrbart gemalt. Die Schrift daneben sieht sehr nach Dirks aus.');
    S.bild();
    await S.sag(OTTO, 'Morgen, Kim. Ja, lach ruhig. „Polizei tappt im Dunkeln.“ Das hat Hannes Nichte geschrieben. Hanne hat sich schon dreimal entschuldigt.');
    await S.sag(OTTO, 'Zieh dich um und hol deine Waffe. Wendt hat über Nacht etwas bekommen: ein Video.');
    weiter3(S); S.speichern();
  },
  async otto(S) {
    if (S.hat('k3schicht')) return S.sag(OTTO, 'Geh schlafen, Kim. Das war gute Arbeit heute Nacht. Richtig gute.');
    if (!S.hat('k3dienst')) return AKT3.dienstbeginn3(S);
    if (!S.hat('k3spind') || !S.hat('k3waffe')) return S.sag(OTTO, 'Erst Spind und Waffenkammer, Kim. Ich warte hier.');
    const t = offenerTipp(S);
    if (!t) return S.sag(OTTO, 'Gute Arbeit bis hierher, Kim.');
    if (!S.hat('tipp1_' + t[0])) { S.flag('tipp1_' + t[0]); return S.sag(OTTO, t[1]); }
    S.flag('tipp2_' + t[0]);
    await S.sag(OTTO, t[2]);
    weiter3(S);
  },
  async spind(S) {
    if (!S.hat('k3dienst')) return S.hinweis('Otto wartet vorn im Flur. Sag ihm erst Guten Morgen.');
    if (!S.hat('k3spind')) {       // morgens: Uniform an, Ausrüstung an den Gürtel
      S.klang('schloss'); await S.oeffne('spind');
      S.tu('greifen', { hoch: 1.35, weit: 0.5, beide: true });
      await S.sag('', 'Vier, eins, sieben, zwei. Das Schloss springt auf. Uniform, Weste, Funkgerät, Handschellen, Pfefferspray, Taschenlampe. Die Taschenlampe prüfst du heute zweimal.');
      for (const s of ['funk', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel']) S.gib(s);
      S.lass(); await S.umziehen('dienst');
      S.flag('k3spind'); S.uhr('06:10');
      await S.oeffne('spind', false);
      weiter3(S); S.speichern();
      return;
    }
    if (!S.hat('k3schicht')) return S.sag('', 'Dein Spind. Innen an der Tür klebt jetzt der Zeitungsartikel von heute. Den hat dir jemand hineingeschoben.');
    if (S.hat('k3um')) return S.hinweis('Dein Spind ist abgeschlossen. Ab nach Hause!');
    if (!S.hat('k3waffeAb')) return S.sag('', 'Erst die Pistole. Die kommt nicht in den Spind, die kommt zu Harms in die Waffenkammer.');
    S.klang('schloss'); await S.oeffne('spind');
    S.tu('greifen', { hoch: 1.35, weit: 0.5, beide: true });
    await S.sag('', 'Funkgerät, Handschellen, Pfefferspray, Taschenlampe: alles zurück an seinen Platz. Die Uniform kommt auf den Bügel. In Jeans und Pulli siehst du wieder aus wie jeder andere in Möwenbrück.');
    for (const s of ['funk', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel', 'tuete']) S.nimm(s);
    S.gib('privatschluessel');
    S.parkeStreife();
    S.lass(); await S.umziehen('zivil');
    S.flag('k3um'); S.uhr('02:25');
    await S.oeffne('spind', false);
    weiter3(S); S.speichern();
  },
  async harms(S) {
    if (!S.hat('k3spind')) return S.sag(HARMS, 'Erst die Uniform, Berger. In Jeans bekommt bei mir niemand eine Waffe.');
    if (!S.hat('k3waffe')) {
      await S.oeffne('waffenschrank');
      S.tu('greifen', { wer: 'harms', hoch: 1.05, dauer: 0 });
      await S.sag(HARMS, 'Morgen, Berger. MB-0417, geladen und gesichert. Ich habe gehört, es wird heute spät bei Ihnen. Bringen Sie sie mir trotzdem persönlich zurück. Ich bin wach.');
      S.lass('harms');
      await S.tu('greifen', { hoch: 1.05, dauer: 1.1 });
      S.lass(); S.zeig('wegstecken');
      S.klang('schloss'); await S.oeffne('waffenschrank', false);
      S.gib('pistole'); S.flag('k3waffe'); S.uhr('06:20');
      weiter3(S); S.speichern();
      return;
    }
    if (!S.hat('k3schicht')) return S.sag(HARMS, 'Die Waffe bleibt im Holster, Berger. Am besten den ganzen Tag. Und die ganze Nacht.');
    if (S.hat('k3waffeAb')) return S.sag(HARMS, 'Gute Nacht, Berger. Morgen früh um sechs liegt sie wieder für Sie bereit.');
    await S.sag(HARMS, 'Zehn nach zwei, Berger. Ich habe doch gesagt, ich bin wach. Na, zeigen Sie her.');
    S.tu('greifen', { hoch: 1.05, dauer: 0 });
    await S.sag('', 'Magazin heraus, Lauf prüfen, sichern, Griff voran. Kein Schuss fehlt. Die Pistole war heute Nacht nicht einmal aus dem Holster.');
    S.lass(); await S.oeffne('waffenschrank');
    S.tu('schreiben');
    await S.sag(HARMS, 'Vollzählig. So mag ich das: Einer sitzt im Gewahrsam, und im Magazin fehlt nichts. Unterschrift. Und jetzt ab nach Hause.');
    S.klang('schloss'); await S.oeffne('waffenschrank', false);
    S.nimm('pistole'); S.flag('k3waffeAb'); S.uhr('02:15');
    weiter3(S); S.speichern();
  },
  async hanne(S) {
    if (S.hat('k3hanne')) return S.sag(HANNE, 'Na, Kim? Kaffee? Bei mir erfährst du mehr als in jeder Akte.');
    S.flag('k3hanne');
    await S.sag(HANNE, 'Kim! Sag nichts. Ich habe die Zeitung gesehen. „Tappt im Dunkeln“! Ich habe Fenja heute früh angerufen und ihr gesagt, was ich davon halte.');
    await S.sag(HANNE, 'Aber eins muss man dem Mädchen lassen: Was sie schreibt, liest die ganze Stadt. Sogar die Leute, die sonst gar nichts lesen.');
  },
  async selin(S) { await S.sag(SELIN, 'Guten Morgen, Berger. Ich habe die Zeitung gelesen. Sorgen Sie dafür, dass morgen etwas Besseres drinsteht.'); },
  async lotte(S) {
    S.klang('hund');
    if (S.hat('k3schicht')) return S.hinweis('Lotte schläft schon. Im Traum knurrt sie leise. Sie bewacht noch immer eine Vitrine.');
    if (S.hat('k3lotte')) return S.sag('Lotte', 'Lotte sieht zu dir hoch und wedelt. Sie wartet darauf, dass du ihr etwas zum Riechen gibst.');
    return S.hinweis('Lotte hebt ein Ohr. Heute Nacht wird sie gebraucht. Bis dahin spart sie Kraft.');
  },
  async einsteigen_hof(S) {
    if (S.hat('k3schicht')) return S.hinweis('Feierabend. Möwe 14 bleibt heute Nacht auf dem Hof.');
    if (!S.hat('k3waffe')) return S.hinweis('Erst umziehen und die Waffe holen.');
    S.auto(true);
    return AKT3.eingestiegen(S);
  },
  // Beim ersten Einsteigen: Otto und die Zeitung
  async eingestiegen(S) {
    if (!S.hat('k3brief') || S.hat('k3fahrt1') || S.hat('k3schicht')) return;
    S.flag('k3fahrt1');
    S.bild('k3_otto_zeitung');
    await S.sag('', 'Otto faltet die Zeitung so, dass man das Foto nicht mehr sieht, und schiebt sie unter den Sitz. Auf seinem Schoß liegt wieder die Brotdose. Der Zettel heute: „Du siehst auf dem Bild gut aus. G.“');
    await S.sag(OTTO, 'Gesa hat die Zeitung ausgeschnitten und an den Kühlschrank gehängt. Dreißig Jahre Dienst, und das ist das erste Foto. Mit so einer Überschrift.');
  },

  // ---------------------------------------------------------------- Kommissar Wendt
  async wendt(S) {
    if (!S.hat('k3waffe')) return S.sag(WENDT, 'Erst Uniform und Waffe, Berger. Dann reden wir.');
    if (!S.hat('k3brief')) return AKT3.briefing3(S);
    if (!S.hat('k3zettel')) return S.sag(WENDT, 'Das Archiv, Berger. Ich will wissen, was dort zu holen ist. Und ob jemand etwas gesehen hat.');
    if (!S.hat('k3falle')) return AKT3.falle(S);
    if (!S.hat('k3fenja')) return S.sag(WENDT, 'Die Zeitung, Berger. Ohne den Artikel kommt heute Nacht niemand.');
    if (!S.hat('k3nacht')) return AKT3.lauerplan(S);
    if (!S.hat('k3verhoer')) return S.sag(WENDT, 'Er redet nicht mit mir. Versuchen Sie es. Sie haben ihn gefangen, vielleicht zählt das für ihn.');
    if (!S.hat('k3fertig')) return AKT3.schlussfrage(S);
    return S.sag(WENDT, 'Gehen Sie schlafen, Berger. Das ist ein Befehl.');
  },
  async briefing3(S) {
    S.uhr('06:30');
    await S.sag(WENDT, 'Morgen. Setzen Sie sich nicht, es geht schnell. Gegenüber vom Gildehaus ist ein Juwelier. Der hat eine Kamera über der Tür. Das hier ist die Nacht zum Dienstag.');
    S.bild('k3_video');
    await S.sag('', 'Das Bild ist grau und körnig. Ein dunkler Transporter rollt ohne Licht vor das Gildehaus. Zwei Gestalten steigen aus. Die große zieht das rechte Bein nach. Die kleine klettert flink über den Zaun und trägt eine Wollmütze. Sogar auf diesem Bild leuchtet sie rot.');
    let a;
    for (;;) {
      a = await S.wahl(WENDT, 'Was sehen Sie, Berger?', [
        S.hat('k2rotweg') ? 'Es sind zwei Täter. Der Große hinkt, den kennen wir. Und der Kleine mit der roten Mütze ist mir gestern am Busbahnhof entwischt!'
          : 'Es sind zwei Täter. Der Große hinkt, den kennen wir. Der Kleine mit der roten Mütze ist neu. Und sie haben einen Transporter.',
        'Den Mann, der hinkt. Er hat alles allein gemacht.',
        'Das Bild ist zu schlecht. Darauf erkennt man nichts.',
      ]);
      if (a === 0) break;
      S.flag('k3brief_f');
      await S.sag(OTTO, a === 1 ? 'Zähl noch einmal nach, Kim. Wie viele steigen da aus?' : 'Schlecht ja. Aber nicht blind. Sieh dir an, wie die beiden sich bewegen.');
    }
    S.bild();
    if (!S.hat('k3brief_f')) S.punkte(2, 'Das Video genau beschrieben');
    karte(S, 'video');
    await S.sag(WENDT, 'Richtig. Zwei Mann und ein Wagen. Meine Leute stehen seit gestern Abend vor dem Stadtarchiv. Bis jetzt ist niemand gekommen.');
    await S.sag(WENDT, 'Sie beide fahren hin und reden mit der Archivarin, Frau Lorenzen. Ich will wissen, was dort außer den Kirchenbüchern zu holen ist. Spurentüten liegen wieder im Koffer.');
    S.gib('tuete');
    S.flag('k3brief');
    S.notiz('Mittwoch: Ein Video zeigt zwei Täter am Gildehaus – der Große hinkt, der Kleine trägt eine rote Wollmütze. Sie fahren einen dunklen Transporter.');
    weiter3(S); S.speichern();
  },

  // ---------------------------------------------------------------- Stadtarchiv am Tag
  async lorenzen(S) {
    if (S.hat('k3archiv')) return S.sag(LORENZEN, 'Passen Sie mir auf meine Karte auf. Die ist älter als alles, was in dieser Stadt noch steht.');
    S.uhr('07:40');
    S.bild('k3_kripo');
    await S.sag('', 'Vor dem Stadtarchiv parkt ein grauer Wagen. Darin sitzen zwei Männer mit Pappbechern und schauen sehr unauffällig geradeaus. Jedes Kind im Rosmaringang weiß, was die hier tun.');
    S.bild();
    await S.sag(LORENZEN, 'Polizei? Schon wieder? Ihre Kollegen da draußen trinken seit gestern Abend Kaffee vor meinem Haus. Lorenzen. Ich leite das Archiv. Was wollen Sie wissen?');
    await S.sag(LORENZEN, 'Die Kirchenbücher? Die haben wir vor zehn Jahren Seite für Seite fotografiert. Jeder kann sie zu Hause am Bildschirm lesen. Dafür muss niemand einbrechen.');
    await S.sag(LORENZEN, 'Wenn hier jemand nach den alten Fischerfamilien sucht, dann geht es um die Gilde. 1702 haben fünf Familien die Fischergilde gegründet. Jede bekam einen Gildenbrief, eine Urkunde mit Siegel. Die Briefe gehören den Familien und hängen bis heute bei ihnen zu Hause.');
    karte(S, 'briefe');
    const offen = LORENZEN_FRAGEN.map(f => f[0]);
    while (offen.length) {
      const a = await S.wahl(KIM, 'Was fragst du Frau Lorenzen?', offen.map(id => LORENZEN_FRAGEN.find(f => f[0] === id)[1]));
      const id = offen.splice(a, 1)[0];
      if (id === 'wert') {
        await S.sag(LORENZEN, 'Die Hafenkarte von 1702. Sie liegt im Kartenraum unter Glas. Darauf ist jedes Haus am Hafen eingezeichnet, und an jedem Haus steht der Name der Familie. Es gibt nur diese eine.');
      } else if (id === 'besuch') {
        await S.sag(LORENZEN, 'Am Montagmittag war ein Mann hier. Blass, nervös, Uniformjacke vom Museum. Brinkmann stand im Besucherbuch. Er wollte die Akte „Hafenwacht 1996“ sehen.');
        await S.sag(LORENZEN, 'Die konnte ich ihm nicht geben. Die ist seit dreißig Jahren an die Polizei entliehen und nie zurückgekommen. Das habe ich ihm gesagt. Da ist er ganz still geworden und gegangen.');
        await S.sag('', 'Otto sieht aus, als hätte ihm gerade jemand auf den Fuß getreten. Er sagt nichts.');
        karte(S, 'besucher');
      } else {
        await S.sag(LORENZEN, 'Hinten im Magazin. Eine Stahltür zum Hof, für die Lieferungen. Die ist immer abgeschlossen. Hier, nehmen Sie den zweiten Schlüssel. Ihre Kollegen haben nicht einmal danach gefragt.');
        await S.sag('', 'Otto steckt den Schlüssel ein und knöpft die Tasche zu.');
      }
    }
    S.flag('k3archiv'); S.uhr('08:10');
    S.notiz('Stadtarchiv: Die Kirchenbücher stehen längst im Netz. Wertvoll ist die Hafenkarte von 1702. Brinkmann fragte am Montag nach der Akte „Hafenwacht 1996“.');
    await S.sag(OTTO, 'Danke, Frau Lorenzen. Komm, Kim. Wir sehen uns das Haus einmal von außen an.');
    weiter3(S); S.speichern();
  },
  // Beim Hinausgehen: An der Tür hängt plötzlich ein Zettel
  async z_zettel3(S) {
    S.flag('k3zettelDa', true);
    await S.sag(OTTO, 'Halt, Kim. Dreh dich um. Der Zettel da neben der Tür. Der hing eben noch nicht da.');
    await S.sag('', 'Der graue Wagen der Kripo steht keine zwanzig Meter weiter. Die beiden Männer darin sehen gerade in ihre Becher.');
    weiter3(S); S.speichern();
  },
  async zettel3(S) {
    S.bild('k3_zettel');
    await S.sag('', 'Ein Blatt aus einem Rechenheft, mit einem Streifen Klebeband an die Mauer gepappt. Große, eckige Buchstaben: „Polizi raus aus dem Archiv. Sonst brennt Papier.“');
    await S.sag(OTTO, 'Nicht anfassen. Das Klebeband auch nicht. Auf so etwas bleiben Finger kleben.');
    S.bild();
    if (!S.hat('k3zettel')) S.hinweis('Sichere den Zettel: Tasche (🎒) → Spurentüten → „Benutzen mit …“ → Zettel');
  },
  async tuete_zettel3(S) {
    if (S.hat('k3zettel')) return;
    S.tu('greifen', { hoch: 1.5, weit: 0.45 });
    S.bild('k3_zettel_tuete');
    await S.sag('', 'Handschuhe an. Du löst das Klebeband an einer Ecke und lässt Blatt und Streifen zusammen in die Spurentüte gleiten. Datum, Uhrzeit, Fundort: Stadtarchiv, Eingang.');
    S.bild();
    S.lass();
    S.flag('k3zettel', true); S.punkte(1, 'Den Zettel richtig gesichert');
    karte(S, 'zettel2');
    await S.sag(OTTO, 'Die hängen einen Zettel auf, während die Kripo davor parkt. Die wissen genau, dass wir hier sind, Kim. Und sie haben keine Angst.');
    weiter3(S); S.speichern();
  },

  // ---------------------------------------------------------------- Die Falle
  async falle(S) {
    S.uhr('09:00');
    S.bild('k3_wendt_zettel');
    await S.sag('', 'Wendt hält die Spurentüte gegen das Licht und liest den Zettel zweimal.');
    S.bild();
    await S.sag(WENDT, 'Am helllichten Tag, zwanzig Meter neben meinen Leuten. Die lachen über uns. Solange der graue Wagen dort steht, kommt niemand. Und wenn ich ihn abziehe, kommen sie und ich habe niemanden dort.');
    let a;
    for (;;) {
      a = await S.wahl(WENDT, 'Haben Sie eine bessere Idee, Berger?', [
        'Wir stellen noch mehr Streifenwagen vor das Archiv.',
        'Die Zivilstreife fährt gut sichtbar ab. Und in der Zeitung steht, dass die Hafenkarte morgen früh weggebracht wird. Dann bleibt ihnen nur heute Nacht.',
        'Wir räumen das Archiv leer und schließen es ab.',
      ]);
      if (a === 1) break;
      S.flag('k3falle_f');
      await S.sag(OTTO, a === 0 ? 'Dann kommen sie erst recht nicht, Kim. Wir wollen sie nicht verjagen. Wir wollen sie haben.' : 'Dann suchen sie sich etwas anderes, und wir wissen nicht, was. Denk andersherum: Wie bringen wir sie dazu, zu kommen?');
    }
    if (!S.hat('k3falle_f')) S.punkte(2, 'Eine Falle statt einer Wache');
    await S.sag(WENDT, 'Eine Falle. Sie sollen glauben, heute Nacht ist die letzte Gelegenheit. Das gefällt mir. Nur: Die Zeitung druckt nicht, was die Polizei bestellt.');
    await S.sag(OTTO, 'Hanne hat eine Nichte.');
    await S.sag(WENDT, 'Die mit der Überschrift von heute? Na großartig. Fahren Sie hin, Berger. Aber kein Wort von einer Falle. Was eine Reporterin weiß, steht morgen in der Zeitung.');
    S.flag('k3falle');
    weiter3(S); S.speichern();
  },
  async fenja(S) {
    if (S.hat('k3fenja')) return S.sag(FENJA, 'Der Artikel ist online. Und wenn heute Nacht etwas passiert, will ich die Erste sein, die es erfährt. Das war die Abmachung.');
    if (!S.hat('k3falle')) return S.sag(FENJA, 'Die Polizei, in meiner Redaktion? Ich habe zu tun. Lesen Sie die Zeitung, da steht alles drin.');
    S.uhr('09:50');
    S.bild('k3_fenja_tippt');
    await S.sag('', 'Fenja Rohde tippt mit zwei Fingern, aber so schnell wie andere mit zehn. Neben der Tastatur liegt ein halbes Fischbrötchen.');
    S.bild();
    await S.sag(FENJA, 'Ach, sieh an. Die Polizei kommt zu mir. Hat Ihnen mein Artikel gefallen?');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Was sagst du?', [
        '„Schreiben Sie noch einmal so etwas, und Sie bekommen Ärger.“',
        '„Nein. Aber er war gut geschrieben. Wir haben eine Nachricht für Sie: Das Archiv bringt die Hafenkarte von 1702 morgen früh in Sicherheit.“',
        '„Wir stellen den Dieben heute Nacht eine Falle. Dafür brauchen wir Sie.“',
      ]);
      if (a === 1) break;
      S.flag('k3fenja_f');
      if (a === 0) await S.sag(FENJA, 'Ist das eine Drohung? Wunderbar. Das wird meine Überschrift für morgen.');
      else { await S.sag('', 'Otto tritt dir auf den Fuß. Fest.'); await S.sag(OTTO, 'Was mein junger Kollege meint, ist etwas ganz anderes. Noch einmal von vorn, Kim.'); }
    }
    if (!S.hat('k3fenja_f')) S.punkte(2, 'Die Reporterin gewonnen, ohne etwas zu verraten');
    await S.sag(FENJA, 'Morgen früh? Wohin? Warum so eilig? … Sie sagen mir nicht alles. Das merke ich. Meine Tante schaut genauso, wenn sie Kuchen versteckt.');
    await S.sag(FENJA, 'Gut. Ich schreibe es. Online in einer Stunde, heute Abend im Blatt. Aber wenn daraus eine Geschichte wird, dann gehört sie mir. Zuerst mir.');
    await S.sag(OTTO, 'Abgemacht. Und grüßen Sie Ihre Tante. Sie soll aufhören, sich zu entschuldigen.');
    S.flag('k3fenja'); S.uhr('10:15');
    S.notiz('Fenja Rohde meldet im Kurier: Die Hafenkarte von 1702 wird am Donnerstagmorgen weggebracht.');
    weiter3(S); S.speichern();
  },
  async lauerplan(S) {
    S.uhr('11:00');
    await S.sag(WENDT, 'Der Artikel ist online. „Wertvolle Hafenkarte verlässt das Stadtarchiv“. Meine Leute sind mit viel Lärm abgefahren. Heute Nacht sitzen Sie beide im Archiv. Brandl kennt jeden Hof in der Altstadt, und Sie sind schnell.');
    const fragen = [
      ['Erste Frage. Wie kommen Sie heute Nacht ins Haus?', ['Durch den Haupteingang, mit Licht.', 'Durch die Hintertür im Hof, ohne Licht. Den Schlüssel haben wir von Frau Lorenzen.', 'Durch ein Fenster.'],
        'Vorn sieht uns die halbe Gasse, Kim. Und ein Fenster aufhebeln können wir den Einbrechern überlassen.'],
      ['Zweite Frage. Wo steht Ihr Streifenwagen?', ['Direkt vor dem Archiv.', 'Zwei Straßen weiter, ohne Licht. Den Rest gehen wir zu Fuß.', 'Im Hof hinter dem Archiv.'],
        'Ein Streifenwagen am Archiv ist wie ein Schild: Heute geschlossen wegen Polizei. Weit weg damit.'],
      ['Dritte Frage. Jemand kommt durch die Tür. Wann greifen Sie zu?', ['Sofort, wenn die Tür aufgeht.', 'Erst, wenn er drinnen an der Vitrine steht.', 'Gar nicht. Wir folgen ihm nach Hause.'],
        'An der Tür dreht er sich um und ist weg. Und draußen verlieren wir ihn in der ersten Gasse. Lass ihn hereinkommen, Kim. Bis er die Hände voll hat.'],
    ];
    for (const [frage, ant, falsch] of fragen) {
      for (;;) {
        const a = await S.wahl(WENDT, frage, ant);
        if (a === 1) break;
        S.flag('k3plan_f');
        await S.sag(OTTO, falsch);
      }
    }
    if (!S.hat('k3plan_f')) S.punkte(2, 'Die Nacht gut geplant');
    await S.sag(WENDT, 'Gut. Möwe 12 wartet am Rosmaringang, außer Sicht. Ein Funkspruch, und sie sind da. Und jetzt schlafen Sie. Beide. Im Pausenraum steht ein Sofa. Das ist ein Befehl.');
    S.bild('k3_sofa');
    await S.sag('', 'Du glaubst nicht, dass du am Mittag schlafen kannst. Dann machst du die Augen nur kurz zu. Als du sie wieder öffnest, ist es vor dem Fenster dunkel, und jemand hat eine Wolldecke über dich gelegt.');
    S.bild();
    S.licht('nacht'); S.uhr('21:45');
    S.bild('k3_brote');
    await S.sag('', 'Auf dem Tisch stehen zwei Teller mit belegten Broten und eine Thermoskanne. Auf dem Zettel daneben steht in Hannes runder Schrift: „Für die Nachtwächter“.');
    await S.sag(OTTO, 'Iss was. Und dann: leise Schuhe, Taschenlampe, nichts, was klappert. Lotte kommt mit. Die hört einen Schlüssel im Schloss, bevor wir ihn sehen.');
    S.klang('hund');
    S.flag('k3lotte', true); S.flag('k3nacht', true);
    S.notiz('Die Falle steht: Heute Nacht warten Otto, Lotte und du im Kartenraum des Stadtarchivs. Möwe 12 steht am Rosmaringang bereit.');
    weiter3(S); S.speichern();
  },

  // ---------------------------------------------------------------- Die Nacht im Archiv
  async z_vorn3(S) {
    await S.sag(OTTO, 'Nicht vorn, Kim. Hintertür. Durch den Hof.');
  },
  // Im Kartenraum angekommen: warten, still bleiben, zugreifen, hinterher!
  // (Gespeichert wird erst nach der Festnahme. Wer vorher neu lädt, beginnt die Nacht im Kartenraum noch einmal.)
  async z_lauer(S) {
    S.vergiss('k3kommt'); S.vergiss('k3flieht');
    S.uhr('22:20');
    await S.sag('', 'Der Kartenraum. Durch das hohe Fenster fällt das Licht der Laterne genau auf die Vitrine. Unter dem Glas liegt die Hafenkarte, braun und fleckig, mit hundert winzigen Namen.');
    S.bild('k3_warten');
    await S.sag(OTTO, 'Hier, hinter den Kartenschrank. Von da sehen wir die Vitrine und die Tür. Und jetzt kommt der schwerste Teil der Polizeiarbeit, Kim: warten.');
    S.tu('hocken', { hoch: 0.08 }); S.tu('hocken', { wer: 'otto', hoch: 0.08 });
    S.uhr('23:10');
    await S.sag('', 'Irgendwo im Haus tickt eine Standuhr. Lotte liegt zwischen euch, den Kopf auf den Pfoten. Nur ihre Ohren schlafen nicht.');
    await S.sag(OTTO, 'Vor dreißig Jahren habe ich so manche Nacht gesessen. In Lagerhallen, auf Dachböden, einmal in einem Kühlhaus. Wir haben auf die Austernfischer gewartet. Erwischt haben wir nie einen.');
    const b = await S.wahl(KIM, 'Was flüsterst du?', ['„Heute erwischen wir einen.“', '„Warum nicht?“']);
    if (b === 0) await S.sag(OTTO, 'Dein Wort in Lottes Ohr.');
    else await S.sag(OTTO, 'Weil sie schneller waren als wir. Und weil einer von ihnen besser denken konnte als wir alle zusammen.');
    S.uhr('00:05');
    S.klang('hund');
    S.bild('k3_knurrt');
    await S.sag('', 'Fünf nach zwölf. Es ist Donnerstag. Lotte hebt den Kopf. Tief in ihrer Brust beginnt ein Knurren, so leise, dass du es mehr fühlst als hörst. Dann, weit hinten im Magazin: ein Klicken. Ein Schlüssel ist das nicht.');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Jemand ist an der Hintertür. Was tust du?', [
        'Aufspringen und zur Hintertür rennen',
        'Still bleiben und eine Hand auf Lottes Rücken legen',
        'Die Taschenlampe einschalten und in den Gang leuchten',
      ]);
      if (a === 1) break;
      S.flag('k3still_f');
      await S.sag(OTTO, a === 0 ? 'Runter, Kim! Wenn du jetzt rennst, sieht er dich zuerst und ist weg. Warten.' : 'Licht aus! Ein Licht im dunklen Haus sieht man durch drei Räume. Warten.');
    }
    if (!S.hat('k3still_f')) S.punkte(2, 'Im richtigen Moment still geblieben');
    S.bild('k3_hand');
    await S.sag('', 'Du legst Lotte die Hand auf den Rücken. Das Knurren hört auf. Im Magazin knarrt ein Brett. Schritte, leicht und schnell. Sie kommen näher.');
    S.bild();
    S.flag('k3kommt', true);
    await S.fuehre('rico', RICO_REIN, { tempo: 1.8 });
    S.bild('k3_rico_rein');
    await S.sag('', 'Eine schmale Gestalt schiebt sich in den Kartenraum. Rucksack, Handschuhe, und auf dem Kopf eine Wollmütze. Im Laternenlicht ist sie rot. Der Kleine aus dem Video.');
    S.tu('hocken', { wer: 'rico', hoch: 0.5 });
    S.bild('k3_vitrine');
    await S.sag('', 'Er kniet sich vor die Vitrine und holt etwas Dünnes aus dem Rucksack. Metall kratzt in einem Schloss. Dann knackt es, und der Glasdeckel hebt sich.');
    for (;;) {
      a = await S.wahl(KIM, 'Otto nickt dir zu: jetzt. Was tust du?', [
        'Waffe ziehen: „Keine Bewegung!“',
        'Taschenlampe an: „Polizei! Stehen bleiben! Hände weg von der Vitrine!“',
        'Dich von hinten anschleichen und ihn packen',
      ]);
      if (a === 1) break;
      S.flag('k3zugriff_f');
      if (a === 0) {
        S.zeig('ziehen', true);
        await S.sag(OTTO, 'Waffe weg, Kim! Der hat einen Schraubenzieher in der Hand und keine Pistole. Niemand ist in Gefahr. Lampe und Stimme, mehr brauchst du nicht.');
        S.zeig('wegstecken');
      } else await S.sag(OTTO, 'Zu weit, Kim. Drei Schritte über knarrendes Parkett, und er hört dich beim ersten. Sag ihm, wer wir sind. Laut.');
    }
    if (!S.hat('k3zugriff_f')) S.punkte(2, 'Zugriff nach Vorschrift');
    S.lass(); S.lass('otto'); S.lass('rico');
    S.bild('k3_leiter');
    await S.sag('', 'Der Lichtkegel trifft ihn mitten ins Gesicht. Ein Junge, kaum älter als deine Schwester. Eine Sekunde lang steht er wie eingefroren. Dann lässt er alles fallen und springt. Nicht zur Tür. Auf die Bibliotheksleiter an der Wand, hinauf zum Oberlicht!');
    await S.sag(KIM, 'Möwe 14 an alle: Zugriff im Stadtarchiv! Ein Täter flüchtet über das Dach! Möwe 12, in den Hof!');
    S.bild('k3_dach');
    await S.sag('', 'Über euch poltern Schritte auf den Dachziegeln. Ein Ziegel rutscht und zerspringt im Hof.');
    await S.sag(OTTO, 'Wenn die Polizei kommt: Dach. Der hatte einen Plan. Hof, Kim! Lauf! Ich bin zu alt für Leitern!');
    S.bild('k3_tonnen');
    await S.sag('', 'Du rennst durch das Magazin und stößt die Stahltür auf. Im selben Moment lässt er sich von der Regenrinne fallen, mitten auf die Mülltonnen. Es scheppert durch die ganze Altstadt. Er rappelt sich auf und rennt.');
    S.flag('k3flieht', true);
    S.ort('stadt', -218, 5.0);
    S.bild();
    let wie;
    for (;;) {
      S.ziel('Fang den Jungen mit der roten Mütze!', null);
      wie = await S.verfolge('rico', RICO_HATZ);
      if (wie) break;
      await S.sag(OTTO, 'Er ist um die Ecke, aber er rennt im Kreis ums Haus! Noch einmal, Kim! Schneid ihm den Weg ab!');
    }
    S.bild(wie === 'gestellt' ? 'k3_gestellt' : 'k3_gefasst');
    if (wie === 'gestellt') await S.sag('', 'Vor ihm stehen Dirks und Tammen, hinter ihm du. Er dreht sich einmal im Kreis. Dann bleibt er stehen und hebt langsam die Hände.');
    else await S.sag('', 'An der Hausecke rutscht er auf dem nassen Pflaster weg. Du bekommst den Rucksack zu fassen, dann die Jacke. Er zappelt wie ein Fisch im Netz. Aber du lässt nicht los.');
    for (;;) {
      a = await S.wahl(KIM, 'Du hast ihn. Und jetzt?', [
        'Ihn anschreien, wo sein Komplize ist',
        'Arme auf den Rücken, Handschellen, abtasten: „Sie sind vorläufig festgenommen.“',
        'Ihn loslassen, wenn er verspricht, nicht mehr wegzulaufen',
      ]);
      if (a === 1) break;
      S.flag('k3fest_f');
      await S.sag(OTTO, a === 0 ? 'Erst sichern, dann fragen, Kim. Solange er die Hände frei hat, ist gar nichts geklärt.' : 'Der ist eben über ein Dach geflohen. Was glaubst du, was sein Versprechen wert ist? Handschellen.');
    }
    S.klang('schloss'); S.klang('festnahme');
    if (!S.hat('k3fest_f')) S.punkte(3, 'Den Einbrecher nach Vorschrift festgenommen');
    S.bild('k3_festnahme');
    await S.sag('', 'Die Handschellen rasten ein. Aus der Nähe sieht er noch jünger aus. Die rote Mütze ist ihm über ein Auge gerutscht.');
    if (S.hat('k2rotweg')) await S.sag(KIM, 'Diesmal fährt kein Bus.');       // an Tag 2 ist er am Busbahnhof entkommen
    await S.sag(MUETZE, 'Ich habe nichts geklaut! Ich sollte nur ein Foto machen! Von der Karte! Mehr nicht!');
    S.bild('k3_rucksack');
    await S.sag('', 'Otto kommt schnaufend um die Ecke, Lotte an der Leine. Er zieht Handschuhe an und öffnet den Rucksack: ein Handy, ein Schraubenzieher, eine schwarz-weiße Feder in einer Butterbrottüte. Und ein gefalteter Zettel.');
    await S.sag(OTTO, 'Hör dir das an, Kim. „Karte fotografieren. Feder hinlegen. Wenn Polizi kommt: Dach.“ Polizi. Na, wen haben wir denn da.');
    karte(S, 'zettel3');
    S.bild('k3_schatten');
    await S.sag('', 'Am Ende der Gasse springt ein Motor an. Ein dunkler Transporter rollt ohne Licht aus einer Einfahrt. Hinter dem Steuer sitzt ein großer Mann in einer Lederjacke. Er sieht kurz herüber. Dann gibt er Gas.');
    await S.sag(MUETZE, 'Der fährt weg. Der fährt einfach weg! Er hat gesagt, er wartet!');
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Ein Täter festgenommen. Der zweite flüchtet in einem dunklen Transporter ohne Licht vom Rosmaringang in Richtung Wall!');
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Verstanden. Alle Wagen suchen den Transporter. Gute Arbeit, Möwe 14.');
    S.bild();
    if (!S.hat('verst_k3')) S.kommt('streife', RICO_HATZ.anfahrt.ziel, { aus: RICO_HATZ.anfahrt.aus, zu: [[-216, 5.2], [-212.5, 5.6]], bis: 'k3schicht' });
    S.bild('k3_rico_wagen');
    await S.sag('', 'Dirks und Tammen übernehmen den Jungen und setzen ihn in Möwe 12. Durch die Scheibe sieht er noch immer die leere Gasse entlang. Seinen Namen sagt er erst, als die Tür zufällt: Rico.');
    S.bild();
    S.flag('k3gefasst', true); S.uhr('00:40');
    S.notiz('Donnerstag, kurz nach Mitternacht: Rico (19) im Stadtarchiv festgenommen. Der Große ist mit dem Transporter entkommen.');
    await S.sag(OTTO, 'Dreißig Jahre, Kim. Dreißig Jahre, und heute Nacht sitzt zum ersten Mal einer von denen in einem Streifenwagen. Komm. Wendt wartet in der Wache.');
    weiter3(S); S.speichern();
  },

  // ---------------------------------------------------------------- Die Vernehmung
  async rico(S) {
    if (S.hat('k3verhoer')) return S.sag(RICO, 'Kann ich was zu trinken haben? Und sagen Sie meiner Oma nichts. Bitte.');
    S.uhr('01:10');
    let a;
    if (!S.hat('k3v1')) {
      await S.sag(WENDT, 'Neunzehn Jahre alt, heißt Rico, wohnt bei seiner Großmutter im Fischerviertel. Mehr habe ich nicht. Auf jede Frage sagt er: Weiß ich nicht.');
      S.bild('k3_muetze');
      await S.sag('', 'Rico sitzt am Tisch und dreht seine Mütze in den Händen. Er sieht nicht aus wie ein Verbrecher. Er sieht aus wie jemand, der auf einen Bus wartet, der nicht kommt.');
      for (;;) {
        a = await S.wahl(KIM, 'Wie fängst du an?', [
          '„Wenn Sie nicht reden, bleiben Sie für immer hier drin.“',
          '„Sie sind nicht der Chef, Rico. Der Chef saß im Transporter. Und er ist ohne Sie weggefahren.“',
          '„Wo ist die Beute? Raus damit!“',
        ]);
        if (a === 1) break;
        S.flag('k3v1_f');
        await S.sag(OTTO, a === 0 ? 'Das stimmt nicht, Kim, und das weiß er auch. Wer lügt, dem glaubt man danach gar nichts mehr. Bleib bei dem, was wahr ist.' : 'Er hat nichts gestohlen, Kim. Er hat es selbst gesagt, und der Rucksack sagt es auch. Fang bei dem an, was ihm heute Nacht passiert ist.');
      }
      if (!S.hat('k3v1_f')) S.punkte(2, 'Mit der Wahrheit begonnen');
      S.flag('k3v1');
      await S.sag(RICO, 'Er hat gesagt, er wartet. Egal was passiert, hat er gesagt. Wir sind doch …');
      await S.sag('', 'Er beendet den Satz nicht. Seine Hände halten die Mütze jetzt ganz still.');
    }
    if (!hatKarte(S, 'schreiber')) {
      await S.sag(OTTO, 'Warte, Kim. Bevor du weiterfragst: die Zettel. Leg sie in der Fallakte (📓) nebeneinander. Dann haben wir etwas, das wir ihm zeigen können.');
      return;
    }
    for (;;) {
      a = await S.wahl(KIM, 'Was zeigst du ihm?', [
        'Die drei Zettel: den aus dem Rucksack, den von der Archivtür und den von Herrn Petri',
        'Das Video vom Gildehaus',
        'Deine Handschellen',
      ]);
      if (a === 0) break;
      S.flag('k3v2_f');
      await S.sag(OTTO, a === 1 ? 'Dass er dabei war, weiß er selbst, Kim. Zeig ihm etwas, das nicht von ihm stammt.' : 'Die kennt er schon. Angst hat er genug. Der braucht einen Grund zum Reden, keinen zum Schweigen.');
    }
    if (!S.hat('k3v2_f')) S.punkte(2, 'Das richtige Beweisstück gezeigt');
    S.tu('zeigen', { zu: 'rico' });
    S.bild('k3_drei_zettel');
    await S.sag('', 'Du legst die drei Zettel in ihren Tüten nebeneinander auf den Tisch. Dreimal dieselben eckigen Buchstaben. Dreimal „Polizi“.');
    await S.sag(RICO, 'Die sind nicht von mir. Der Große schreibt die. Der kann das Wort nicht, ich habe es ihm zweimal gesagt. Da hat er gesagt, ich soll die Klappe halten.');
    S.bild();
    await S.sag(WENDT, 'Wie heißt der Große?');
    await S.sag(RICO, 'Das sage ich nicht. Sie kennen den nicht. Der weiß, wo meine Oma wohnt.');
    await S.sag(RICO, 'Die Bücher? Die liegen bei ihm im Transporter. Er hat nächtelang darin gelesen, mit einer Lupe. Und abgeschrieben, auf eine Liste. Namen und Adressen. „Wo die Briefe hängen“, hat er gesagt. Mehr weiß ich nicht. Ich schwöre.');
    karte(S, 'adressen');
    await S.sag(RICO, 'Und das Geld kommt nicht von ihm. Da ruft einer an, immer nachts. Dann geht der Große raus, damit ich nichts höre. Einmal hat er danach gesagt: Die Elster ist zufrieden.');
    karte(S, 'elster');
    S.lass();
    S.flag('k3verhoer'); S.uhr('01:40');
    S.notiz('Rico: Der Große schreibt die Zettel. Er hat aus den Büchern eine Adressliste gemacht – „wo die Briefe hängen“. Bezahlt werden sie von der „Elster“.');
    await S.sag(OTTO, 'Briefe, Kim. Wo haben wir das heute schon einmal gehört?');
    weiter3(S); S.speichern();
  },
  async schlussfrage(S) {
    let a;
    for (;;) {
      a = await S.wahl(WENDT, 'Drei gestohlene Bücher, eine Karte, die nur fotografiert werden sollte. Was wollen diese Leute wirklich, Berger?', [
        'Sie verkaufen die alten Bücher an Sammler.',
        'Die Bücher sind nur ein Adressbuch. Sie wollen die fünf Gildenbriefe – und sie wissen jetzt, bei welchen Familien sie hängen.',
        'Sie wollten die Hafenkarte stehlen und sind gestört worden.',
      ]);
      if (a === 1 && !hatKarte(S, 'liste')) {
        await S.sag(WENDT, 'Mag sein. Aber wo ist Ihr Beweis?');
        await S.sag(OTTO, 'Kim, das steht noch nicht in unserer Fallakte. Erst kombinieren (📓), dann berichten. Komm, wir sortieren das.');
        return;
      }
      if (a === 1) break;
      S.flag('k3schluss_f');
      await S.sag(WENDT, a === 0 ? 'Dann hätten sie die Bücher längst verkauft und nicht nächtelang mit der Lupe gelesen. Noch einmal.' : 'Er sollte sie fotografieren, Berger. Nicht stehlen. Wozu braucht man ein Foto von einer Karte mit Namen an jedem Haus?');
    }
    if (!S.hat('k3schluss_f')) S.punkte(2, 'Den Plan der Diebe durchschaut');
    return AKT3.schluss3(S);
  },
  async schluss3(S) {
    await S.sag(WENDT, 'Fünf Urkunden von 1702, in fünf Wohnzimmern. Kein Tresor, keine Alarmanlage, und die Leute wissen nicht einmal, dass jemand danach sucht. Und die Liste mit den Adressen fährt gerade in einem Transporter durch die Nacht.');
    await S.sag(WENDT, 'Ab morgen früh suchen wir die fünf Familien. Bevor der Große bei ihnen klingelt. Das macht die Kripo. Sie nicht, Berger. Sie haben morgen frei. Das ist auch ein Befehl.');
    S.flag('k3fertig', true);
    S.bild('k3_otto_brett');
    await S.sag('', 'Im Flur ist es still. Otto steht vor dem Schwarzen Brett und sieht sein Zeitungsfoto mit dem aufgemalten Schnurrbart an, ohne es zu sehen.');
    await S.sag(OTTO, 'Die Akte, nach der Brinkmann gefragt hat. Hafenwacht 1996. Auf dem Leihschein im Archiv steht meine Unterschrift, Kim. Ich habe sie damals geholt. Sie lag dreißig Jahre bei uns im Keller. Ich hätte sie längst zurückbringen müssen. Und seit Montagnacht ist sie weg.');
    const a = await S.wahl(KIM, 'Was sagst du?', ['„Wer hat sie zuletzt gesehen?“', '„Das ist dreißig Jahre her, Otto.“']);
    if (a === 0) await S.sag(OTTO, 'Ich. Vor Jahren. Und genau das ist das Problem.');
    else await S.sag(OTTO, 'Für mich nicht, Kim. Für mich ist das gestern.');
    await S.sag(OTTO, 'Aber nicht mehr heute Nacht. Heute Nacht haben wir einen von ihnen gefasst. Das hast du gemacht.');
    S.bild();
    return AKT3.schichtende3(S);
  },
  async schichtende3(S) {
    if (S.hat('k3schicht')) return;
    S.uhr('02:10');
    S.klang('hund');
    await S.sag('', 'Lotte trottet zu ihrem Platz im Flur, dreht sich zweimal im Kreis und lässt sich fallen. Zehn nach zwei. Aus der Waffenkammer fällt noch Licht.');
    S.flag('k3schicht', true); S.blaulichtAn(0);
    S.notiz('Die Diebe wollen die fünf Gildenbriefe. Der Große hat die Adressliste. Wer die „Elster“ ist, weiß niemand.');
    weiter3(S); S.speichern();
  },

  // ---------------------------------------------------------------- Heim, tief in der Nacht
  async z_heim3(S) {
    S.bild('k3_heim');
    await S.sag('', 'Fleetufer 7, kurz nach halb drei. Kein Fenster ist mehr hell. Über dem Hafen dreht sich das Licht vom Leuchtturm, und zum ersten Mal in dieser Woche regnet es nicht.');
    S.bild();
    S.auto(false);
    S.ziel('Geh durch die Haustür und die Treppe hinauf in deine Wohnung', VOR_HAUSTUER);
  },
  async z_daheim3(S) {
    S.flag('k3daheim'); S.uhr('02:40'); S.licht('lampe');
    await S.sag('', 'Zweiter Stock, linke Tür. Du ziehst die Schuhe im Flur aus, damit Frau Ohlsen nicht aufwacht. Deine Beine merken erst jetzt, dass sie um ein ganzes Haus gerannt sind.');
    weiter3(S); S.speichern();
  },
  async bett(S) {
    if (S.hat('k3bett')) return S.hinweis('Schlaf gut. Morgen hast du frei.');
    if (!nachts(S)) return S.hinweis(S.hat('k3wach') ? 'Das Bett ist gemacht. Na ja, fast.' : 'Erst den Wecker ausmachen.');
    S.tu('handy');
    await S.sag('', 'Auf dem Handy wartet eine Nachricht von einer Nummer, die du nicht kennst: Ich höre, es gab Lärm am Archiv. Sie schulden mir eine Geschichte. F. Rohde. PS: Die Nummer habe ich von meiner Tante.');
    S.lass();
    S.licht('nacht'); S.uhr('02:55');
    await S.umziehen('schlaf');
    await S.insBett();
    await S.sag('', 'Im Dunkeln siehst du noch einmal Ricos Gesicht hinter der Scheibe. Und einen Transporter, der ohne Licht davonrollt. Fünf Familien in Möwenbrück schlafen jetzt und ahnen nichts. Und irgendwo sitzt jemand, den sie die Elster nennen, und wartet auf einen Anruf.');
    S.flag('k3bett'); S.flag('tagEnde'); weiter3(S); S.speichern();
    await S.ende('Ende von Kapitel 3: Die Falle im Stadtarchiv', 'Ein Täter ist gefasst, und ihr wisst jetzt, worum es geht: um die fünf Gildenbriefe von 1702. Aber der Große ist entkommen – mit der Adressliste. Und wer ist die Elster?', MAX_PUNKTE3);
    S.hinweis('Fortsetzung folgt: dein freier Tag – und Fall 2.');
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
    weiter3(S); S.speichern();
  },
  async mitSache(S, d) {
    const ziel = d && d.mit && d.mit[d.sache];
    if (ziel && AKT3[ziel]) return AKT3[ziel](S, d);
    return AKT2.mitSache(S, d);
  },
};

// Sätze, die nicht wörtlich in einem S.sag(…) stehen (tools/sprache.mjs holt sie hier ab).
// Die Sätze aus KOMBI und FAST holt schon kapitel2.js ab, weil es dieselben Tabellen sind.
export function tabellenSaetze3() {
  const liste = [];
  for (const t of TIPPS3) { liste.push([OTTO, t[1]]); liste.push([OTTO, t[2]]); }
  for (const f of LORENZEN_FRAGEN) liste.push([KIM, f[1]]);
  return liste;
}

// Über Funk gibt es an Tag 3 nichts Eigenes zu melden (Kim funkt in der Nacht von selbst).
export const funk3 = () => [];

// Stellen, an denen von selbst etwas passiert (jede nur einmal)
export const ZONEN3 = [
  { id: 'zk3r', ort: 'stadt', x: 314.8, z: 88.8, r: 1.8, akt: 'z_raus3', wenn: 'k3bereit', bis: 'k3raus' },
  { id: 'zk3d', ort: 'wache', x: 1, z: 3.2, r: 3.4, akt: 'dienstbeginn3', wenn: 'k3raus', bis: 'k3dienst' },
  { id: 'zk3z', ort: 'stadt', x: -208.5, z: 24.5, r: 3, akt: 'z_zettel3', wenn: 'k3archiv', bis: 'k3zettelDa' },
  { id: 'zk3v', ort: 'stadt', x: -208.5, z: 25, r: 6, akt: 'z_vorn3', wenn: 'k3nacht', bis: 'k3gefasst' },
  { id: 'zk3l', ort: 'stadt', x: -198.8, z: 12.4, r: 1.8, akt: 'z_lauer', wenn: 'k3nacht', bis: 'k3gefasst' },
  { id: 'zk3h', ort: 'stadt', x: 310.8, z: 81.3, r: 3.5, akt: 'z_heim3', wenn: 'k3um', bis: 'k3daheim' },
  { id: 'zk3w', ort: 'wohnung', x: 0, z: 2.2, r: 1.3, akt: 'z_daheim3', wenn: 'k3um', bis: 'k3daheim' },
];

// Dinge und Leute von Kapitel 3. (Otto steht vor Lotte in der Liste: Bei einer Verfolgung läuft der Erste mit, der dir folgt.)
export function k3Daten({ OTTO_LOOK, OTTO_SIEH }) {
  const inWache = q => ({ ...q, x: q.x + WACHE_X, z: q.z + WACHE_Z, wache: true });
  const WENDT_LOOK = { hemd: '#5a5f66', hose: '#2a2a2e', haut: '#f0c8a0', haar: '#3a3a3a', modell: 'wendt2', art: 'polizei' };
  const RICO_LOOK = ROT_LOOK;
  const RICO_SIEH = 'Ein schmaler Junge mit roter Wollmütze. Er sieht dauernd zur Tür, als käme gleich jemand, der ihn abholt.';
  const dinge = [
    { id: 'k3_zettel', x: -207.3, z: 21.75, name: 'Zettel an der Mauer', art: 'spur', akt: 'zettel3', verb: 'sieh', wenn: 'k3zettelDa', bis: 'k3zettel', nah: 2.4,
      zeig: [0, 1.5, 0.06, 0.22, 0.3, 0.02, '#efe8d0'], mit: { tuete: 'tuete_zettel3' } },
  ];
  const leute = [
    inWache({ id: 'otto', x: 2, z: 3.5, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k3', bis: 'k3dienst', look: OTTO_LOOK }),
    { id: 'otto', folgt: true, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k3dienst', bis: 'k3schicht', look: OTTO_LOOK },
    inWache({ id: 'otto', amWagen: true, x: 2.5, z: 15, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k3schicht', bis: 'k4', look: OTTO_LOOK }),
    { id: 'lotte', folgt: true, hund: true, name: 'Lotte (Diensthund)', akt: 'lotte', wenn: 'k3lotte', bis: 'k3schicht',
      sieh: 'Lotte, der Diensthund. Graue Schnauze, wache Augen. Sie läuft dicht neben dir und wartet auf Arbeit.' },
    inWache({ id: 'lotte', x: -2.6, z: 5.0, y: 0.18, h: Math.PI / 2, name: 'Lotte (Diensthund)', akt: 'lotte', hund: true, wenn: 'k3schicht',
      sieh: 'Lotte liegt auf ihrem Platz und schläft. Ihre Pfoten zucken. Sie verfolgt noch immer eine Fährte.' }),
    inWache({ id: 'wendt', x: 0, z: -7.5, name: 'Kommissar Wendt (Kripo)', akt: 'wendt', wenn: 'k3', bis: 'k3nacht', nah: 2.4, look: WENDT_LOOK,
      sieh: 'Kommissar Wendt von der Kripo. Grauer Mantel, müde Augen, ein Becher Kaffee, der längst kalt ist. Er liest drei Akten gleichzeitig.' }),
    inWache({ id: 'wendt', x: 30.6, z: -4.2, h: -2.2, name: 'Kommissar Wendt (Kripo)', akt: 'wendt', wenn: 'k3gefasst', bis: 'k3schicht', nah: 2.4, look: WENDT_LOOK,
      sieh: 'Kommissar Wendt lehnt an der Wand vom Vernehmungsraum. Er hat die Krawatte gelockert. Das ist bei ihm vermutlich schon Feierabend.' }),
    // Stadtarchiv: die Archivarin am Empfang
    { id: 'lorenzen', x: -206.4, z: 14.3, h: 0, nah: 2.7, name: 'Frau Lorenzen (Archivarin)', akt: 'lorenzen', wenn: 'k3', bis: 'k3nacht',
      look: { hemd: '#7a8f6a', hose: '#3a3a40', haut: '#8a5a3a', haar: '#1e1a17', modell: 'p1', art: 'frau', toenen: { casualsuit: '#c8e8a8' } },
      sieh: 'Frau Lorenzen, die Archivarin. Kurze Locken, wache Augen, und sie spricht so leise, als könnten die Akten aufwachen. Hier drin wird nicht mit Kugelschreiber geschrieben.' },
    // Redaktion des Möwenbrücker Kuriers
    { id: 'fenja', x: 20.7, z: -87.1, h: -2.3, nah: 2.7, name: 'Fenja Rohde (Reporterin)', akt: 'fenja', wenn: 'k3',
      look: { hemd: '#c9772e', hose: '#2a3a5a', haut: '#f0c8a0', haar: '#a03a2a', modell: 'p7', art: 'frau', toenen: { ponytail: '#e0602c', eyebrow: '#c0603a', casualsuit: '#ffc890' } },
      sieh: 'Fenja Rohde an ihrem Schreibtisch. Rote Haare, drei Notizblöcke, ein Fernglas. Auf dem Bildschirm steht eine Überschrift, die sie schnell wegklickt.' },
    // Rico: erst draußen vor der Hintertür, dann auf der Flucht im Hof, dann im Vernehmungsraum
    { id: 'rico', x: -220, z: 4.4, h: 0, name: 'Gestalt mit roter Mütze', wenn: 'k3kommt', bis: 'k3flieht', look: RICO_LOOK },
    { id: 'rico', x: -204, z: 4.6, h: 1.57, name: 'Junge mit roter Mütze', wenn: 'k3flieht', bis: 'k3gefasst', look: RICO_LOOK },
    inWache({ id: 'rico', x: 29.2, z: -6.5, h: 0, nah: 2.8, name: 'Rico', akt: 'rico', wenn: 'k3gefasst', bis: 'k3schicht', look: { ...RICO_LOOK, rucksack: null, arbeit: 'ruhe' }, sieh: RICO_SIEH }),
  ];
  return { dinge, leute, deko: [] };
}

// ------------------------------------------------------------------------------------------------
// Ein Durchlauf zum Prüfen (tools/story.mjs), wie in story.js und kapitel2.js.
// ------------------------------------------------------------------------------------------------
export const DURCHLAUF3 = [
  ['bett', null, [], true], ['wecker', null, [0]], ['wecker', null, [], true], ['dusche', null, []], ['waschbecken', null, []],
  ['schluesselbrett', null, [], true], ['kleiderschrank', null, []], ['kuehlschrank', null, []], ['kaffee', null, []], ['handy', null, []],
  ['fernseher', null, []], ['gitarre', null, []], ['schluesselbrett', null, []], ['wohnungstuer', null, []],
  ['z_raus3', null, [], false, { zone: 'zk3r' }], ['dienstbeginn3', null, [], false, { zone: 'zk3d' }],
  ['otto', null, []], ['harms', null, [], true], ['spind', null, []], ['spind', null, [], true], ['harms', null, []], ['harms', null, [], true],
  ['hanne', null, []], ['selin', null, []], ['lotte', null, []],
  ['wendt', null, [1, 2, 0]], ['einsteigen_hof', null, []], ['otto', null, []], ['otto', null, []],
  ['f_e_dame', null, []], ['e_falsch', 'e_p2', []], ['e_dame', 'e_dame', [0, 2, 1]], ['e_dame', 'e_dame', []], ['z_e_heim', null, [], false, { zone: 'ze3' }],
  ['lorenzen', 'lorenzen', [1, 0, 0]], ['z_zettel3', null, [], false, { zone: 'zk3z' }], ['zettel3', 'k3_zettel', []],
  ['mitSache', 'k3_zettel', [], false, { sache: 'tuete' }],
  ['kombiniere', null, [], true, { a: 'zettel2', b: 'video' }], ['kombiniere', null, [], false, { a: 'zettel', b: 'zettel2' }],
  ['kombiniere', null, [], false, { a: 'faden', b: 'video' }],
  ['fenja', 'fenja', [], true], ['wendt', null, [0, 2, 1]], ['fenja', 'fenja', [0, 2, 1]], ['wendt', null, [0, 1, 2, 1, 0, 1]],
  ['z_vorn3', null, [], false, { zone: 'zk3v' }], ['z_lauer', null, [1, 0, 2, 1, 0, 2, 1, 0, 2, 1], false, { zone: 'zk3l' }],
  ['wendt', null, [], true], ['rico', 'rico', [0, 2, 1, 1, 2, 0]], ['wendt', null, [1], true],
  ['kombiniere', null, [], true, { a: 'briefe', b: 'namen' }], ['kombiniere', null, [], false, { a: 'adressen', b: 'briefe' }],
  ['wendt', null, [0, 2, 1, 0]], ['otto', null, []], ['lotte', null, []],
  ['spind', null, [], true], ['harms', null, []], ['spind', null, []], ['einsteigen_hof', null, [], true],
  ['z_heim3', null, [], false, { zone: 'zk3h' }], ['haustuer', null, []], ['z_daheim3', null, [], false, { zone: 'zk3w' }],
  ['kuehlschrank', null, [], true], ['bett', null, []],
];
// Die richtigen Antworten (für den Durchlauf ohne Fehler). Je Stelle der Reihe nach, wie sie im Durchlauf vorkommt.
export const BESTE3 = {
  'wendt:null': [[0], [1], [1, 1, 1], [1, 0]],
  'fenja:fenja': [[1]],
  'z_lauer:null': [[0, 1, 1, 1]],
  'rico:rico': [[1, 0]],
};
