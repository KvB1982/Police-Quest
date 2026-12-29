// Blaulicht über Möwenbrück – Kapitel 7 „Morgengrauen an der Mole“ (Mittwoch, 14. Oktober, 5:20 Uhr). Fall 2 „Der Geisterkutter“, zweiter Tag.
//
// Nach dem zweiten Review (29.12.2026): Sechs Tage lang gab es nur neue Fragen. Dieser Tag beantwortet endlich welche.
//   · Wo war Hein Albers in der Nacht?            → bei den Seenotrettern, es steht im Wachbuch. Er ist entlastet.
//   · Wo ist Brinkmann, und warum stand das Fenster offen? → Er sitzt bei Hein auf dem Kutter und sagt aus.
//   · Wer ist der Große?                           → Bruno Hacke, früher Türsteher im Rostigen Anker (deshalb kennt der Wirt sein Gesicht).
// Offen bleibt: wer die Elster ist, wer der Mann im grauen Anzug ist und woher der Geisterkutter kommt. (So steht es im Konzept.)
//
// Wie die anderen Kapitel kennt diese Datei keine Grafik, sie spricht nur über das Werkzeug "S" mit dem Spiel.
// Alle Aktionen hier gelten nur, wenn der Merker 'k7' gesetzt ist (story.js hängt sie davor).
//
// Der Weg durch das Kapitel (auch dieser Tag fängt mittendrin an, ohne Wecker und Spind):
//   Kai: Die Fischer sind aufgebracht, einer hat Hein Albers am Kragen. Kim geht dazwischen.
//   Fünf Zeugen: Nur zwei haben den Geisterkutter selbst gesehen. Ihre Angaben passen zu dem, was Kim in der Nacht selbst sah.
//   Spuren: ein zerschnittenes Netz und ein Drohzettel am Poller (Spurentüten). Auf dem Zettel steht wieder „Polizi“.
//   Hein: sagt nur „Ich war bei den Rettern“. Über Funk fragt Kim das Wachbuch der Seenotretter ab: Es stimmt.
//   Dann zeigt Hein, wen er seit einer Woche versteckt: Wärter Brinkmann. Der erzählt alles – und nennt einen Namen.
//   Der Große kommt den Kai entlang und sucht ihn. Kim bringt Brinkmann von Deckung zu Deckung zum Streifenwagen (js/schleichen.js, SCHLEICH7).
//   Ende: Fahndung nach Bruno Hacke, Otto und Hein reden nach dreißig Jahren wieder miteinander.

import { OTTO, KIM, FUNK, WENDT, HINWEISE, KOMBI, FAST, QUELLEN, karte, hatKarte, schluessel, haken } from './kapitel2.js';
import { GROSS_LOOK } from './kapitel4.js';
import { AKT6, weiter6, DECKUNG, SCHLEICH6 } from './kapitel6.js';

const HEIN = 'Hein Albers', BRINK = 'Herr Brinkmann', TJARK = 'Tjark Mommsen', OKKA = 'Okka', FIETE = 'Fiete', MOMME = 'Momme', GESCHE = 'Gesche', HACKE = 'Der Große';

// Die Sorgfalts-Punkte, die man in diesem Kapitel höchstens bekommen kann (tools/story.mjs rechnet nach).
export const MAX_PUNKTE7 = 23;

// ------------------------------------------------------------------------------------------------
// Wo ist was? (Stadt-Maße wie in kapitel6.js: Die Kaimauer ist bei z = -112, dahinter ist Wasser.)
// ------------------------------------------------------------------------------------------------
const WAGEN = [-134, -101, Math.PI / 2], KIM_START = [-130.5, -103];
const STREIT = [-118, -106];                       // hier hat Tjark Hein am Kragen
const HEIN_KUTTER = [-84, -114.7, Math.PI / 2];    // die „Tide“ liegt an der Kaimauer
const HEIN_PLATZ = [-80.2, -106.6];                // dort steht Hein vor seinem Schiff
const VERSTECK = [-85.4, -108.8];                  // hinter den Fischkisten am Heck sitzt Brinkmann
const NETZ = [-112.5, -110.3], ZETTEL = [-121.5, -110.6];
const WAGEN_NEU = [-116.5, -101.2, Math.PI / 2];   // hierhin rollt Otto den Streifenwagen ohne Licht

// Brinkmann in Sicherheit bringen: dieselben Kisten und Fässer wie in der Nacht (DECKUNG aus kapitel6.js), nur andersherum.
// Der Große steht im Osten und sucht die Kutter ab, Kim geht mit Brinkmann nach Westen – von Deckung zu Deckung.
export const SCHLEICH7 = {
  waechter: 'gross7', start: VERSTECK, feld: [-116, -111.2, -80.5, -96],
  plaetze: SCHLEICH6.plaetze,
  deckung: DECKUNG,
  stellen: [
    { id: 'weg7a', x: -90.9, z: -101.4, r: 1.3, sek: 1.5, text: 'Hinter den Fässern. Brinkmann atmet wieder' },
    { id: 'weg7b', x: -96.3, z: -108.6, r: 1.3, sek: 1.5, text: 'Hinter den Holzkisten. Noch ein Versteck' },
    { id: 'weg7c', x: -102.9, z: -102, r: 1.3, sek: 1.5, text: 'Hinter den letzten Fässern. Der Streifenwagen ist ganz nah' },
  ],
  erwischt: ['Der Große: „Ist da wer?“', 'Otto über Funk: „Runter! … Er hält euch für eine Möwe. Noch einmal, Kim.“'],
};

// ------------------------------------------------------------------------------------------------
// Neue Hinweis-Karten und was zusammenpasst
// ------------------------------------------------------------------------------------------------
Object.assign(HINWEISE, {
  zeugen7: { titel: 'Zwei echte Zeugen', text: 'Okka und Momme haben den Kutter selbst gesehen: kurz vor und kurz nach elf, ohne Licht, von Westen und wieder nach Westen. Die anderen drei erzählen nur weiter.' },
  netz7: { titel: 'Zerschnittenes Netz', text: 'Ein glatter, gerader Schnitt quer durch die Maschen. Das war ein Messer und kein Tier.' },
  zettel7: { titel: 'Zettel am Poller', text: 'Klebte am Liegeplatz von Tjark Mommsen: „Gebt eure Liegeplätze auf. Sonst hilft euch auch die Polizi nicht.“' },
  alibi7: { titel: 'Wachbuch der Seenotretter', text: 'Hein Albers war in der Nacht von 21:10 bis 4:30 Uhr als Freiwilliger auf der Rettungsstation. Sein Kutter „Tide“ lag dort am Steg.' },
  brink7: { titel: 'Brinkmanns Aussage', text: 'Er hat das Fenster im Museum für 2.000 Euro offen gelassen. Das Geld kam von einem Mann im grauen Anzug. Der Große schlug ihn nieder, „damit es echt aussieht“.' },
  anzug7: { titel: 'Der Mann im grauen Anzug', text: 'Schmal, nervös, Aktentasche. Er hat Brinkmann bezahlt und gibt dem Großen am Telefon Befehle. Seinen Namen kennt Brinkmann nicht.' },
  spuk7: { titel: '★ Der Spuk kommt vom Großen', text: 'Wieder „Polizi“: Der Drohzettel am Poller stammt vom Großen. Wer die Fischer vertreiben will, ist dieselbe Bande wie im Museum.', schluss: true },
  hacke7: { titel: '★ Der Große heißt Bruno Hacke', text: 'Brinkmann hat den Namen am Telefon gehört. Otto kennt ihn: früher Türsteher im Rostigen Anker. Deshalb kam dem Wirt das Gesicht bekannt vor.', schluss: true },
});
Object.assign(KOMBI, {
  'zettel2+zettel7': { neu: 'spuk7', punkte: 2, sag: [KIM, 'Polizi. Schon wieder. Der Zettel am Poller und der Zettel am Archiv sind von derselben Hand. Hinter dem Geisterkutter steckt der Große, nicht Hein.'] },
});
Object.assign(FAST, {
  'netz7+zettel7': 'Netz und Zettel gehören zusammen, ja. Aber wer hat den Zettel geschrieben? So einen Fehler haben wir schon einmal gelesen.',
  'zettel+zettel7': 'Derselbe Fehler, stimmt. Petris Zettel haben wir schon zugeordnet. Leg den neuen neben den vom Archiv.',
  'alibi7+zeugen7': 'Beides spricht für Hein. Aber wer es stattdessen war, sagt uns der Zettel.',
});
for (const [k, v] of Object.entries(KOMBI)) QUELLEN[v.neu] = k.split('+');

// Die Fallakte an Tag 7
export function akte7(S) {
  const fragen = [
    ['Den Streit am Kai schlichten', S.hat('k7streit')],
    ['Wer hat den Geisterkutter selbst gesehen?', hatKarte(S, 'zeugen7')],
    ['Spuren am Kai sichern (Netz, Zettel)', S.hat('k7netz') && S.hat('k7zettel')],
    ['Wer steckt hinter dem Spuk?', hatKarte(S, 'spuk7')],
    ['Wo war Hein Albers in dieser Nacht?', S.hat('k7alibi')],
    ['Wo ist Wärter Brinkmann?', S.hat('k7brink')],
    ['Wer ist der Große?', hatKarte(S, 'hacke7')],
    ['Wer ist die Elster?', false],
    ['Woher kommt der Geisterkutter?', false],
  ].slice(0, S.hat('k7fertig') ? 9 : S.hat('k7brink') ? 7 : S.hat('k7alibi') ? 6 : 5).map(([text, fertig]) => ({ text, fertig }));
  const karten = Object.keys(HINWEISE).filter(id => hatKarte(S, id)).map(id => ({ id, ...HINWEISE[id] }));
  return { fall: 'Fall 2 „Der Geisterkutter“ – Tag 7: Morgengrauen an der Mole', fragen, karten };
}

// Otto hilft in zwei Stufen: [Merker, Wink, genauer Weg, Wegweiser]
const TIPPS7 = [
  ['k7streit', 'Da vorn geht gleich einer dem anderen an den Kragen. Hin da, Kim.', 'Die Fischer stehen am Kai, ein Stück östlich vom Streifenwagen. Geh einfach hin.', ['stadt', ...STREIT]],
  ['h_zeugen7', 'Fünf Leute, fünf Geschichten. Du warst heute Nacht selbst da. Wessen Geschichte passt dazu?', 'Sprich mit allen fünf: Tjark, Okka, Fiete, Momme und Gesche. Danach frage ich dich, wer den Kutter wirklich gesehen hat.', null],
  ['k7netz', 'Das Netz da am Boden. Sieh dir den Schnitt an.', 'Das zerschnittene Netz liegt an der Kaimauer. Tasche (🎒), Spurentüten, „Benutzen mit …“, dann auf das Netz tippen.', ['stadt', ...NETZ]],
  ['k7zettel', 'Am Poller klebt etwas. Nicht anfassen.', 'Der Zettel klebt am Poller ganz im Westen. Tasche (🎒), Spurentüten, „Benutzen mit …“, dann auf den Zettel tippen.', ['stadt', ...ZETTEL]],
  ['h_spuk7', 'Lies den Zettel noch einmal. Das eine Wort kennst du.', 'Fallakte (📓), Kombinieren: den Zettel vom Poller mit dem Zettel von der Archivtür.', null],
  ['k7hein1', 'Hein redet nicht mit jedem. Mit mir seit dreißig Jahren nicht. Versuch du es.', 'Hein Albers steht im Osten vor seinem Kutter, der „Tide“.', ['stadt', ...HEIN_PLATZ]],
  ['k7alibi', 'Bei den Rettern, sagt er. So etwas steht in einem Buch.', 'Funkgerät (📻): Frag bei der Rettungsstation das Wachbuch ab.', null],
  ['k7brink', 'Hein will dir etwas zeigen. Geh noch einmal zu ihm.', 'Sprich noch einmal mit Hein. Dann mit dem Mann hinter den Fischkisten.', ['stadt', ...HEIN_PLATZ]],
  ['k7sicher', 'Von Deckung zu Deckung, Kim. Und er bleibt dicht bei dir.', 'Geh mit Brinkmann zum gelben Kreis. Schaut der Große her, bleibt ihr hinter den Kisten.', null],
];
function offenerTipp(S) {
  for (const t of TIPPS7) {
    if (S.hat(t[0])) continue;
    if ((t[0] === 'k7netz' || t[0] === 'k7zettel' || t[0] === 'h_zeugen7' || t[0] === 'k7hein1') && !S.hat('k7streit')) continue;
    if (t[0] === 'h_spuk7' && !S.hat('k7zettel')) continue;
    if (t[0] === 'k7alibi' && !S.hat('k7hein1')) continue;
    if (t[0] === 'k7brink' && !S.hat('k7alibi')) continue;
    if (t[0] === 'k7sicher' && !S.hat('k7flucht')) continue;
    return t;
  }
  return null;
}
const ZIELE7 = {
  k7streit: 'Geh zu den Fischern am Kai',
  h_zeugen7: 'Befrage die fünf Fischer: Wer hat den Geisterkutter selbst gesehen?',
  k7netz: 'Sichere die Spuren am Kai: das Netz und den Zettel',
  k7zettel: 'Sichere die Spuren am Kai: das Netz und den Zettel',
  h_spuk7: 'Vergleiche den Zettel in der Fallakte (📓 → Kombinieren)',
  k7hein1: 'Sprich mit Hein Albers. Er steht vor seinem Kutter',
  k7alibi: 'Prüfe, wo Hein in der Nacht war (📻)',
  k7brink: 'Hein will dir etwas zeigen',
  k7sicher: 'Bring Brinkmann ungesehen zum Streifenwagen',
};
export function weiter7(S) {
  if (!S.hat('k7')) return weiter6(S);
  if (S.hat('k7fertig')) return S.ziel('Tag 7 geschafft! Fortsetzung folgt', null);
  if (S.hat('k7brink') && !S.hat('k7flucht')) return S.ziel('Sprich mit Brinkmann. Ihr müsst hier weg', null);       // nach dem Laden mitten auf dem Weg zum Wagen
  const t = offenerTipp(S);
  if (!t) return S.ziel('Sprich mit Otto', null);
  S.ziel(ZIELE7[t[0]], S.hat('tipp2_' + t[0]) ? t[3] : null);
}
haken.weiter = weiter7;

// ------------------------------------------------------------------------------------------------
// Der Anfang: Mittwoch, im ersten Licht am Kai. (Kommt nach dem Schluss-Bildschirm von Tag 6 – oder beim Laden eines Stands von dort.)
// ------------------------------------------------------------------------------------------------
export async function beginn(S) {
  if (S.hat('k7')) return;
  S.flag('k7', true);
  S.kleidung('dienst');
  for (const s of ['funk', 'notizbuch', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel', 'pistole', 'ausweis', 'tuete']) S.gib(s);
  S.blaulichtAn(0);
  S.stelleKim(KIM_START[0], KIM_START[1], Math.PI / 2); S.stelleAuto(...WAGEN);
  S.licht('frueh'); S.uhr('05:20'); S.wetter();
  await S.sag('', 'Kapitel 7 – Morgengrauen an der Mole');
  await S.sag('', 'Mittwoch, 5:20 Uhr. Drei Stunden Schlaf auf dem Sofa im Pausenraum, dann hat Frau Petersen dich geweckt: Am Fischerkai gibt es Ärger. Über dem Wasser wird es gerade hell.');
  await S.sag(OTTO, 'Hörst du das? So klingen Fischer, wenn ihnen jemand an die Netze geht. Und ich weiß schon, auf wen sie zeigen.');
  weiter7(S);
  S.speichern();
}

// Ein gespeichertes Spiel wird geladen. Wer mitten auf dem Weg zum Wagen aufgehört hat, fängt bei Brinkmann wieder an.
export function lage7(S) {
  if (S.hat('k7flucht') && !S.hat('k7sicher')) { for (const m of ['k7flucht', 'k7hacke']) S.vergiss(m); S.stelleKim(VERSTECK[0] - 1.2, VERSTECK[1], Math.PI / 2); }
  weiter7(S);
}

// Was die fünf am Kai erzählen. echt = hat den Kutter selbst gesehen
const ZEUGEN = {
  z7_tjark: [TJARK, ['Gesehen? Ich brauche nichts zu sehen. Mein Schwager hat es mir erzählt, und der hat es von seinem Nachbarn. Ein Kutter ohne Mann am Steuer. Und wessen Liegeplatz war leer? Der von Albers.']],
  z7_okka: [OKKA, ['Okka Heeren, Liegeplatz 6. Ich habe ihn gesehen, mit diesen Augen. Zehn vor elf, ich habe gerade abgeschlossen. Er kam von Westen, von der Mole her. Kein Licht. Nicht einmal eine Positionslampe.',
    'Und noch etwas: Der lief viel zu leise. Unsere Diesel hört man bis zum Marktplatz.']],
  z7_fiete: [FIETE, ['Geleuchtet soll er haben, grün wie Meerleuchten, und geheult wie ein Hund. Sagt man. Ich lag im Bett, mien Jung, aber gehört habe ich viel.']],
  z7_momme: [MOMME, ['Ich bin Momme, ich lerne bei Okka. Ich war noch da, Netze flicken. Kurz nach elf ist er wieder raus. Rückwärts! Nach Westen, zur Mole. Ohne Licht. Und im Steuerhaus stand keiner, ich schwöre es.',
    'Der Platz von Hein war da schon lange leer. Der ist gegen neun rausgefahren, mit Licht und allem. Wie immer, wenn er zu den Rettern fährt.']],
  z7_gesche: [GESCHE, ['Eine Kundin hat gesagt, er sei um Mitternacht von Osten gekommen, mitten durch die Kaimauer. Die Frau lügt nie. Na ja. Selten. Fischbrötchen?']],
};

// Der Weg mit Brinkmann zum Wagen. (Läuft in einem Zug, gespeichert wird davor und danach.)
async function flucht(S) {
  S.flag('k7hacke', true);
  S.schau(SCHLEICH7.plaetze[0][0], SCHLEICH7.plaetze[0][1]);
  // Er kommt wirklich den Kai entlang, vom Rostigen Anker bis zu den ersten Kuttern
  const kommt = S.fuehre('gross7', [[SCHLEICH7.plaetze[0][0], SCHLEICH7.plaetze[0][1]]], { tempo: 1.8 });       // 14 m: Wer schnell durchklickt, wartet nur kurz
  await S.sag(OTTO, 'Kim. Nicht umdrehen. Am Rostigen Anker.');
  await S.sag('', 'Ein großer Mann kommt den Kai entlang. Lederjacke. Er zieht das rechte Bein nach. In der Hand hat er eine Lampe, und er leuchtet in jeden Kutter, an dem er vorbeigeht.');
  await S.sag(BRINK, 'Das ist er. Der sucht mich. Der sucht mich seit einer Woche.');
  let a;
  for (;;) {
    a = await S.wahl(KIM, 'Er ist noch zwanzig Schritte weg. Was tust du?', [
      'Jetzt haben wir ihn! Otto und ich nehmen ihn fest.',
      'Erst der Zeuge: Ich bringe Brinkmann von Deckung zu Deckung zum Streifenwagen. Otto ruft Verstärkung.',
      'Brinkmann bleibt unter der Decke. Vielleicht geht der Mann vorbei.',
    ]);
    if (a === 1) break;
    S.flag('k7plan_f');
    if (a === 0) await S.sag(OTTO, 'Zu zweit, im Halbdunkel, und zwei Meter neben uns sitzt der einzige Mensch, der gegen ihn aussagt? Wenn das schiefgeht, verlieren wir beide. Erst der Zeuge.');
    else await S.sag(HEIN, 'Der leuchtet unter jede Plane. Ich habe ihn gestern Abend schon gesehen. Hier findet er ihn.');
  }
  if (!S.hat('k7plan_f')) S.punkte(2, 'Erst der Zeuge, dann der Täter');
  await S.sag(OTTO, 'Ich hole den Wagen ohne Licht ein Stück näher und rufe Möwe 12. Du bringst ihn. Schaut er her, bleibt ihr unten.');
  await S.sag(HEIN, 'Ich bleibe bei meinem Schiff. Vor dem da laufe ich nicht noch einmal weg.');
  S.stelleAuto(...WAGEN_NEU);       // erst der Wagen, dann der Merker: Otto steht ab k7flucht am Wagen
  S.flag('k7flucht', true);
  S.ziel('Bring Brinkmann ungesehen zum Streifenwagen', null);
  // Kim duckt sich zu Brinkmann hinter die Fischkisten. Von dort geht es los, sonst stünde Kim im Freien und wäre sofort entdeckt.
  await S.geh(SCHLEICH7.start[0], SCHLEICH7.start[1], Math.PI / 2);
  S.tu('hocken', { hoch: 0.5 });
  await kommt;
  S.lass();
  const erg = await S.schleich(SCHLEICH7);
  if (!erg.entdeckt) { S.punkte(2, 'Brinkmann ungesehen in Sicherheit gebracht'); S.orden('engel7'); }
  await S.geh(WAGEN_NEU[0] + 2.2, WAGEN_NEU[1] - 1.6, Math.PI / 2);       // die letzten Meter zum Streifenwagen
  S.flag('k7sicher', true);
  S.kommt('streife', [-124, -100.5], { aus: [-1, 0], zu: [[-112, -104], [-108, -106]], bis: 'k8' });
  await S.sag('', 'Die letzten Meter rennt ihr. Otto hält die hintere Tür auf, Brinkmann fällt auf die Rückbank und zieht den Kopf ein. Im selben Moment biegt Möwe 12 auf den Kai, mit Blaulicht.');
  await S.sag('', erg.entdeckt ? 'Der Große bleibt stehen. Er hat etwas gemerkt, aber er weiß nicht, was. Er sieht das Blaulicht, macht die Lampe aus und geht rückwärts in den Nebel zwischen den Speichern.'
    : 'Der Große hat nichts gemerkt. Er steht am Heck der „Tide“ und leuchtet auf eine leere Wolldecke. Dann sieht er das Blaulicht, macht die Lampe aus und verschwindet zwischen den Speichern.');
  S.flag('k7hackeweg', true);
  await S.sag(KIM, 'Er haut ab! Otto, wir …');
  await S.sag(OTTO, 'Lass ihn. Heute ist es andersherum, Kim: Heute haben wir, was er wollte. Und er hat nichts. Nicht einmal mehr seinen Namen für sich.');
  return schluss(S);
}

async function schluss(S) {
  S.uhr('06:40');
  await S.sag(KIM, 'Möwe 14 an Leitstelle: Zeuge Brinkmann ist bei uns und in Sicherheit. Fahndung nach Bruno Hacke: groß, dunkle Lederjacke, hinkt rechts. Zuletzt am Fischerkai, zu Fuß in Richtung Speicher.');
  await S.sag(FUNK, 'Leitstelle an Möwe 14: Verstanden. Fahndung läuft. Und Kim: Wendt steht neben mir. Er will dir etwas sagen.');
  await S.sag(WENDT, 'Berger. Eine Woche lang hatten wir einen Schatten mit Lederjacke. Jetzt haben wir einen Namen, einen Zeugen und eine Aussage. Bringen Sie mir den Mann her. Vorsichtig. Und dann frühstücken Sie.');
  await S.sag('', 'Hein Albers ist vom Kutter gekommen. Er bleibt zwei Schritte vor Otto stehen. Keiner sagt etwas. Die Fischer schauen herüber.');
  await S.sag(HEIN, 'Du hast mir damals geglaubt, Otto. Als Einziger.');
  await S.sag(OTTO, 'Geglaubt, ja. Aber den Richtigen habe ich nie gefunden. Und du warst dreißig Jahre lang der mit der Glocke.');
  const a = await S.wahl(KIM, 'Was sagst du?', ['„Herr Albers, das Wachbuch kennen jetzt alle am Kai.“', '„Was war das eigentlich mit der Glocke?“']);
  if (a === 0) await S.sag(HEIN, 'Habe ich gehört. Tjark hat mir eben die Hand gegeben. Hat ausgesehen, als hätte er Zahnweh. Aber er hat sie mir gegeben.');
  else await S.sag(HEIN, 'In der Nacht, als Brinkmanns Vater niedergeschlagen wurde, wollte jemand die alte Hafenglocke stehlen. Ich war an der Mole. Das reichte den Leuten. Frag Otto, der hat die Akte geschrieben.');
  await S.sag(HEIN, 'Und noch etwas, weil ihr die ganze Nacht aufs Meer gestarrt habt: Euer Geisterkutter kommt nicht von draußen. Ich war draußen. Da war nichts. Der kommt von hier. Aus dem Hafen.');
  S.flag('k7fertig', true); S.uhr('06:50');
  S.notiz('Mittwoch früh am Kai: Hein Albers war in der Nacht bei den Seenotrettern, es steht im Wachbuch. Er hat Brinkmann eine Woche lang versteckt.');
  S.notiz('Brinkmann sagt aus: Fenster für 2.000 Euro offen gelassen, bezahlt von einem Mann im grauen Anzug. Der Große heißt Bruno Hacke, früher Türsteher im Rostigen Anker. Fahndung läuft.');
  S.notiz('Hein sagt: Der Geisterkutter kommt nicht vom Meer. Er kommt aus dem Hafen.');
  S.flag('tagEnde'); weiter7(S); S.speichern();
  await S.ende('Ende von Kapitel 7: Morgengrauen an der Mole', 'Brinkmann ist gefunden und hat ausgesagt. Hein Albers ist entlastet. Und der Mann, der hinkt, hat endlich einen Namen: Bruno Hacke. Aber wer ist der Mann im grauen Anzug? Wer ist die Elster? Und aus welchem Schuppen kommt nachts ein Kutter ohne Mannschaft?', MAX_PUNKTE7);
  S.speichern();
}

// ------------------------------------------------------------------------------------------------
// Alle Stellen von Kapitel 7
// ------------------------------------------------------------------------------------------------
const FRUEH = 'Nicht jetzt. Am Kai wartet Arbeit.';
export const AKT7 = {
  async otto(S) {
    if (S.hat('k7fertig')) return S.sag(OTTO, 'Dreißig Jahre, Kim. Und dann reicht ein Morgen am Kai.');
    const t = offenerTipp(S);
    if (!t) return S.sag(OTTO, 'Gute Arbeit bis hierher, Kim.');
    if (!S.hat('tipp1_' + t[0])) { S.flag('tipp1_' + t[0]); return S.sag(OTTO, t[1]); }
    S.flag('tipp2_' + t[0]);
    await S.sag(OTTO, t[2]);
    weiter7(S);
  },

  // ---------------------------------------------------------------- Der Streit
  async z_streit7(S) {
    S.schau(...STREIT);
    await S.sag('', 'Eine Handvoll Fischer steht am Kai, und alle reden gleichzeitig. In der Mitte hat ein breiter Mann einen alten Fischer am Kragen gepackt und drückt ihn gegen einen Poller. Der Alte wehrt sich nicht. Er sieht ihn nur an.');
    await S.sag(TJARK, 'Heute Nacht war wieder alles zerschnitten! Und wer war nicht da? Du, Albers! Du und dein Kahn!');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Gleich fliegt die erste Faust. Was tust du?', [
        'Den Breiten von hinten wegreißen',
        'Dazwischengehen, laut und ruhig: „Polizei! Auseinander, alle beide! Sie hierhin, Sie dorthin.“',
        'Handschellen heraus: „Sie sind festgenommen!“',
      ]);
      if (a === 1) break;
      S.flag('k7streit_f');
      if (a === 0) await S.sag(OTTO, 'Dann hast du drei, die sich prügeln, und einer davon bist du. Stimme zuerst, Kim. Hände nur, wenn es nicht anders geht.');
      else await S.sag(OTTO, 'Wofür? Noch hat keiner zugeschlagen. Erst trennen, dann zuhören. Die Handschellen bleiben, wo sie sind.');
    }
    if (!S.hat('k7streit_f')) S.punkte(2, 'Den Streit ohne Gewalt getrennt');
    await S.sag('', 'Der Breite lässt los. Er ist zwei Köpfe größer als du und schnauft wie ein Seehund. Aber er tritt zurück.');
    await S.sag(TJARK, 'Tjark Mommsen, Liegeplatz 4. Drei Netze, Herr Wachtmeister. Dreitausend Euro. Und an meinem Poller klebt ein Zettel. Fragen Sie den da, wo er heute Nacht war!');
    await S.sag(HEIN, 'Ich sage dazu nichts. Hat vor dreißig Jahren auch keiner hören wollen.');
    S.fuehre('hein7', [[-104, -108.5], HEIN_PLATZ], { tempo: 1.4 });
    await S.sag('', 'Der Alte rückt seine Mütze gerade und geht den Kai hinunter zu seinem Kutter. An Otto geht er vorbei, ohne den Kopf zu drehen. Otto sieht ihm lange nach.');
    await S.sag(OTTO, 'Das ist Hein Albers. Wir kennen uns. Lange her. Frag du die Leute, Kim. Und frag genau: Wer hat etwas gesehen, und wer hat nur etwas gehört?');
    S.flag('k7streit', true); S.uhr('05:35');
    S.notiz('Mittwoch, 5:30 Uhr, Fischerkai: Netze zerschnitten, ein Drohzettel am Poller. Die Fischer geben Hein Albers die Schuld, weil nur sein Kutter in der Nacht fehlte.');
    weiter7(S); S.speichern();
  },

  // ---------------------------------------------------------------- Die fünf Zeugen
  async zeuge7(S, d) {
    const [wer, saetze] = ZEUGEN[d.id];
    if (!S.hat('k7streit')) return S.hinweis('Erst der Streit da vorn. Danach hören sie dir zu.');
    for (const t of saetze) await S.sag(wer, t);
    S.flag('k7_' + d.id);
    if (hatKarte(S, 'zeugen7') || Object.keys(ZEUGEN).some(id => !S.hat('k7_' + id))) return;
    // Alle fünf gehört: Otto fragt nach
    let a;
    for (;;) {
      a = await S.wahl(OTTO, 'Fünf Leute, fünf Geschichten. Wer hat den Kutter wirklich selbst gesehen, Kim?', [
        'Tjark und Fiete. Die wissen am meisten.',
        'Okka und Momme. Kurz vor und kurz nach elf, ohne Licht, von Westen: Genau das habe ich heute Nacht selbst gesehen.',
        'Alle fünf. So viele Leute irren sich nicht.',
      ]);
      if (a === 1) break;
      S.flag('k7zeugen_f');
      if (a === 0) await S.sag(OTTO, 'Die reden am meisten, das ist nicht dasselbe. Tjarks Schwager hat es vom Nachbarn, und Fiete lag im Bett. Wer war wirklich am Kai?');
      else await S.sag(OTTO, 'Grünes Leuchten? Um Mitternacht durch die Kaimauer? Du warst selbst hier, Kim. Wann kam der Kutter, und hatte er Licht?');
    }
    if (!S.hat('k7zeugen_f')) { S.punkte(2, 'Die echten Zeugen erkannt'); S.orden('ohr7'); }
    karte(S, 'zeugen7');
    S.notiz('Zeugen am Kai: Nur Okka Heeren und ihr Lehrling Momme haben den Geisterkutter selbst gesehen. Heins Kutter ist schon gegen neun ausgelaufen, mit Licht.');
    await S.sag(OTTO, 'So ist es. Und hast du Momme zugehört? Heins Platz war schon um neun leer. Der Geisterkutter kam um elf. Das sind zwei verschiedene Schiffe.');
    weiter7(S); S.speichern();
  },

  // ---------------------------------------------------------------- Spuren am Kai
  async netz7(S) {
    S.tu('hocken', { hoch: 0.15 });
    await S.sag('', 'Ein Haufen grünes Netz, noch nass. Quer hindurch läuft ein Schnitt, einen Meter lang und schnurgerade. Kein Seehund beißt so. Das war ein Messer.');
    S.lass();
    if (!S.hat('k7netz')) S.hinweis('Sichere ein Stück vom Netz: Tasche (🎒) → Spurentüten → „Benutzen mit …“ → Netz');
  },
  async tuete_netz7(S) {
    if (S.hat('k7netz')) return;
    S.tu('hocken', { hoch: 0.15, beide: true });
    await S.sag('', 'Handschuhe an. Du schneidest eine Handbreit Netz mit der Schnittkante heraus und steckst sie in die Tüte. Fundort: Fischerkai, Liegeplatz 4.');
    S.lass();
    S.flag('k7netz', true); S.punkte(1, 'Das Netz gesichert'); karte(S, 'netz7');
    weiter7(S); S.speichern();
  },
  async zettel7(S) {
    await S.sag('', 'Ein Blatt aus einem Rechenheft, mit Klebeband an den Poller gepappt. Große, eckige Buchstaben: „Gebt eure Liegeplätze auf. Sonst hilft euch auch die Polizi nicht.“');
    if (!S.hat('k7zettel')) S.hinweis('Sichere den Zettel: Tasche (🎒) → Spurentüten → „Benutzen mit …“ → Zettel');
  },
  async tuete_zettel7(S) {
    if (S.hat('k7zettel')) return;
    S.tu('greifen', { hoch: 0.9, weit: 0.45 });
    await S.sag('', 'Du löst das Klebeband an einer Ecke und lässt Blatt und Streifen zusammen in die Tüte gleiten. Die eckigen Buchstaben kennst du inzwischen im Schlaf.');
    S.lass();
    S.flag('k7zettel', true); S.punkte(1, 'Den Zettel gesichert'); karte(S, 'zettel7');
    weiter7(S); S.speichern();
  },

  // ---------------------------------------------------------------- Hein Albers
  async hein7(S) {
    if (!S.hat('k7streit')) return;
    if (S.hat('k7fertig')) return S.sag(HEIN, 'Aus dem Hafen, Junge. Nicht vom Meer. Merk dir das.');
    if (S.hat('k7brink')) return S.sag(HEIN, 'Pass mir auf den Mann auf. Der hat eine Woche lang von meinem Tee gelebt.');
    if (S.hat('k7versteck')) return S.sag(HEIN, 'Hinter den Fischkisten. Sei freundlich zu ihm. Der hat genug Angst für drei.');
    if (!S.hat('k7hein1')) {
      await S.sag('', 'Hein Albers spleißt ein Tau, ohne aufzusehen. Auf dem Bug seines Kutters steht in abgeblätterter Farbe: Tide.');
      await S.sag(HEIN, 'Noch ein Polizist. Ich war draußen bei den Rettern. Mehr gibt es nicht zu sagen.');
      let a;
      for (;;) {
        a = await S.wahl(KIM, 'Was sagst du?', [
          '„Dann kommen Sie jetzt mit auf die Wache, Herr Albers.“',
          '„Das lässt sich nachprüfen. Und wenn es stimmt, sage ich es denen da drüben laut ins Gesicht.“',
          '„Die Leute sagen, Sie sind der mit der Glocke. Was heißt das?“',
        ]);
        if (a === 1) break;
        S.flag('k7hein_f');
        if (a === 0) await S.sag(HEIN, 'Kenne ich. Da war ich schon mal. Vor dreißig Jahren, zwei Tage lang. Viel Spaß beim Tragen.');
        else await S.sag(HEIN, 'Das heißt, dass in dieser Stadt keiner etwas vergisst. Außer der Wahrheit. Frag deinen Kollegen mit dem grauen Bart.');
      }
      if (!S.hat('k7hein_f')) S.punkte(2, 'Hein Albers ernst genommen');
      await S.sag('', 'Zum ersten Mal sieht er auf. Seine Augen sind hell und sehr wach.');
      await S.sag(HEIN, 'Rettungsstation an der Mole. Die führen ein Wachbuch, mit Uhrzeit und Unterschrift. Frag nach. Ich warte hier. Ich warte seit dreißig Jahren.');
      S.flag('k7hein1', true);
      weiter7(S); S.speichern();
      return;
    }
    if (!S.hat('k7alibi')) return S.sag(HEIN, 'Das Wachbuch, Junge. Du hast ein Funkgerät am Gürtel.');
    // Hein zeigt, wen er versteckt
    await S.sag(HEIN, 'Ich habe es gehört. Du hast es laut gesagt, vor allen. Das hat für mich noch keiner getan. Fast keiner.');
    await S.sag('', 'Er sieht an dir vorbei zu Otto. Otto nimmt die Mütze ab. Mehr passiert nicht. Aber es dauert lange.');
    await S.sag(HEIN, 'Dann komm. Ich habe etwas an Bord, das euch gehört. Seit einer Woche. Ich wusste nur nicht, wem von euch ich trauen kann.');
    S.flag('k7versteck', true);
    await S.sag('', 'Er hebt hinter den Fischkisten am Heck eine Plane an. Darunter sitzt ein Mann in einer Wolldecke, einen Becher Tee in beiden Händen. Um den Kopf trägt er einen Verband.');
    await S.sag(KIM, 'Herr Brinkmann.');
    S.notiz('Hein Albers hat Wärter Brinkmann seit einer Woche bei sich versteckt.');
    weiter7(S); S.speichern();
  },

  // ---------------------------------------------------------------- Brinkmann
  async brinkmann7(S) {
    if (S.hat('k7fertig')) return S.sag(BRINK, 'Ich sage alles noch einmal. Auch vor Gericht. Das bin ich meinem Vater schuldig.');
    if (S.hat('k7brink')) return flucht(S);       // geladen, nachdem er ausgesagt hat
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Er zuckt zusammen, als er die Uniform sieht. Wie fängst du an?', [
        '„Herr Brinkmann, Sie sind festgenommen.“',
        '„Halb Möwenbrück sucht Sie, Herr Brinkmann. Sind Sie verletzt? … Sie müssen nichts sagen. Aber ich glaube, Sie wollen.“',
        '„Warum haben Sie das Fenster offen gelassen? Raus mit der Sprache!“',
      ]);
      if (a === 1) break;
      S.flag('k7brink_f');
      if (a === 0) await S.sag(OTTO, 'Langsam, Kim. Der Mann ist erst einmal ein Zeuge, der um sein Leben fürchtet. Was er getan hat, klärt später ein Gericht. Jetzt soll er reden.');
      else await S.sag(HEIN, 'So habt ihr mich damals auch gefragt. Ich habe zwei Tage lang kein Wort gesagt.');
    }
    if (!S.hat('k7brink_f')) S.punkte(2, 'Einen verängstigten Zeugen zum Reden gebracht');
    await S.sag(BRINK, 'Ich will. Seit einer Woche will ich. Ich habe das Fenster offen gelassen. Mit Absicht. Zweitausend Euro in einem Umschlag.');
    await S.sag(BRINK, 'Ein Mann im grauen Anzug hat sie mir gebracht, schmal, nervös, mit Aktentasche. Es gehe nur um ein altes Buch, hat er gesagt. Das merke vor Montag keiner.');
    karte(S, 'anzug7');
    await S.sag(BRINK, 'Ich sollte in der Wärterstube bleiben. Aber dann stand der Große im Saal. „Damit es echt aussieht“, hat er gesagt. Und zugeschlagen. Fester als abgemacht.');
    await S.sag(BRINK, 'Als ich wach wurde, lag in der Vitrine die Feder. So eine lag 1996 neben meinem Vater. Da wusste ich, wem ich das Fenster aufgemacht hatte.');
    karte(S, 'brink7');
    for (;;) {
      a = await S.wahl(KIM, 'Was fragst du zuerst?', [
        '„Wo ist das Geld?“',
        '„Warum sind Sie aus dem Krankenhaus weggelaufen?“',
        '„Wissen Sie, dass Sie sich strafbar gemacht haben?“',
      ]);
      if (a === 1) break;
      S.flag('k7frage_f');
      await S.sag(OTTO, a === 0 ? 'Das Geld läuft nicht weg, Kim. Frag nach dem, was ihn eine Woche lang unter eine Plane getrieben hat.' : 'Das weiß er besser als wir. Deshalb sitzt er hier. Frag ihn, wovor er Angst hat.');
    }
    if (!S.hat('k7frage_f')) S.punkte(2, 'Nach der Angst gefragt, nicht nach der Schuld');
    await S.sag(BRINK, 'In der Nacht stand er an meinem Bett. Der Große. Er hat nichts gesagt. Er hat nur den Finger auf die Lippen gelegt. Da bin ich gegangen, im Krankenhaushemd.');
    await S.sag(BRINK, 'Zu dem Einzigen, der damals an der Mole war und dem keiner geglaubt hat.');
    await S.sag(HEIN, 'Er stand um drei Uhr früh auf meinem Steg und hat gefragt, wer seinen Vater niedergeschlagen hat. Ich habe ihm Tee gemacht.');
    await S.sag(KIM, 'Herr Brinkmann. Der Große. Kennen Sie seinen Namen?');
    await S.sag(BRINK, 'Der im Anzug hat ihn einmal am Telefon angeschrien. „Hacke, Sie Hornochse!“ Hacke. Bruno Hacke.');
    S.punkte(3, 'Der Große hat einen Namen');
    karte(S, 'hacke7');
    await S.sag('', 'Otto steht ganz still.');
    await S.sag(OTTO, 'Bruno Hacke. Der stand vor fünfundzwanzig Jahren jeden Samstag an der Tür vom Rostigen Anker. Deshalb kennt Hinnerk das Gesicht. Lange her, hat er gesagt.');
    S.flag('k7brink', true); S.uhr('06:20');
    S.notiz('Brinkmann: Der Große heißt Bruno Hacke. Befehle bekommt er am Telefon von einem Mann im grauen Anzug.');
    S.speichern();
    return flucht(S);
  },
  async gross7(S) { return S.hinweis('Nicht ansprechen. Erst muss Brinkmann in Sicherheit sein.'); },

  // ---------------------------------------------------------------- Funk
  async f_k7_retter(S) {
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Bitte bei der Rettungsstation an der Mole nachfragen. Wer hatte in der Nacht Dienst, und wann?');
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Ich habe den Vormann am Telefon. Er liest aus dem Wachbuch: Albers, Hein, Freiwilliger, gekommen 21:10 Uhr, gegangen 4:30 Uhr. Sein Kutter Tide lag die ganze Nacht am Steg der Station. Unterschrieben und gestempelt.');
    S.flag('k7alibi', true); S.punkte(2, 'Das Alibi geprüft statt geglaubt'); karte(S, 'alibi7'); S.uhr('06:00');
    await S.sag('', 'Du gehst zurück zu den Fischern und sagst es so laut, dass es bis zum letzten Poller reicht: Hein Albers war die ganze Nacht bei den Seenotrettern. Es steht im Wachbuch.');
    await S.sag(TJARK, 'Bei den Rettern. … Mein Bruder ist mal von denen aus dem Wasser geholt worden. Dann war es eben ein anderer. Aber wer?');
    S.notiz('Wachbuch der Seenotretter: Hein Albers hatte von 21:10 bis 4:30 Uhr Dienst. Er ist entlastet.');
    weiter7(S); S.speichern();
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
    weiter7(S); S.speichern();
  },
  async mitSache(S, d) {
    const ziel = d && d.mit && d.mit[d.sache];
    if (ziel && AKT7[ziel]) return AKT7[ziel](S, d);
    return AKT6.mitSache(S, d);
  },

  // Alles andere hat an diesem Morgen Pause
  async bett(S) { return S.hinweis(S.hat('k7fertig') ? 'Fortsetzung folgt.' : FRUEH); },
  async wecker(S) { return S.hinweis('Der Wecker ist aus.'); },
  async haustuer(S) { return S.hinweis(S.hat('k7fertig') ? 'Fleetufer 7. Für heute ist die Geschichte hier zu Ende.' : FRUEH); },
  async eingestiegen() {},
  async verstaerkung(S) { return S.sag(FUNK, 'Möwe 12 ist schon unterwegs, Möwe 14.'); },
};

// Sätze, die nicht wörtlich in einem S.sag(…) stehen (tools/sprache.mjs holt sie hier ab).
export function tabellenSaetze7() {
  const liste = [];
  for (const t of TIPPS7) { liste.push([OTTO, t[1]]); liste.push([OTTO, t[2]]); }
  for (const [wer, saetze] of Object.values(ZEUGEN)) for (const t of saetze) liste.push([wer, t]);
  return liste;
}

// Was man an Tag 7 über Funk sagen kann
export function funk7(S) {
  const o = [];
  if (S.hat('k7hein1') && !S.hat('k7alibi')) o.push({ text: 'Rettungsstation: Wachbuch abfragen', akt: 'f_k7_retter' });
  return o;
}

export const ZONEN7 = [
  { id: 'zk7s', ort: 'stadt', x: STREIT[0], z: STREIT[1], r: 6.5, akt: 'z_streit7', wenn: 'k7', bis: 'k7streit' },
];

// Dinge und Leute von Kapitel 7
export function k7Daten({ OTTO_LOOK, OTTO_SIEH }) {
  const stapel = (id, [x, z], teile, mehr = {}) => ({ id, x, z, art: 'stapel', teile, fest: [2, 1.7], wenn: 'k7', ...mehr });
  const FISCH = [['fischkiste', -0.45, 0, 0.35], ['fischkiste', 0.42, 0, 0.3], ['fischkiste', 0, 0, -0.42, 0.3], ['fischkiste', -0.35, 0.4, 0.2, 0.15], ['fischkiste', 0.42, 0.4, 0.1, -0.1], ['fischkiste', 0.05, 0.8, 0.12, 0.2]];
  const HOLZ = [['kiste_holz', 0, 0, 0.36], ['kiste_holz', 0.05, 0, -0.36, 0.06], ['kiste_holz', -0.03, 0.55, 0.05, 0.12]];
  const FASS = [['holzfass', -0.45, 0, 0.3], ['holzfass', 0.42, 0, 0.35], ['holzfass', 0, 0, -0.42], ['fass', 0.85, 0, -0.45]];
  const [d0, d1, d2, d3, d4] = DECKUNG;
  const F = (id, x, z, h, name, modell, art, farbe, sieh, mehr = {}) => ({ id, x, z, h, name, akt: 'zeuge7', nah: 2.6, wenn: 'k7', sieh,
    look: { hemd: farbe, hose: '#2a3040', haut: '#f0c8a0', haar: '#8a7a6a', modell, art, ...mehr } });
  const dinge = [
    stapel('k7_d0', d0, FISCH), stapel('k7_d1', d1, FASS), stapel('k7_d2', d2, HOLZ), stapel('k7_d3', d3, FASS), stapel('k7_d4', d4, FISCH),
    { id: 'tide', x: HEIN_KUTTER[0], z: HEIN_KUTTER[1], h: HEIN_KUTTER[2], y: -1.45, art: 'kutter', wenn: 'k7', schwimmt: true },
    { id: 'k7_netz', x: NETZ[0], z: NETZ[1], name: 'Zerschnittenes Netz', art: 'spur', akt: 'netz7', verb: 'sieh', wenn: 'k7streit', bis: 'k7netz', nah: 2.4,
      zeig: [0, 0.08, 0, 0.9, 0.12, 0.7, '#2f6a4a'], mit: { tuete: 'tuete_netz7' } },
    { id: 'k7_zettel', x: ZETTEL[0], z: ZETTEL[1], name: 'Zettel am Poller', art: 'spur', akt: 'zettel7', verb: 'sieh', wenn: 'k7streit', bis: 'k7zettel', nah: 2.4,
      zeig: [0, 0.75, 0, 0.2, 0.28, 0.03, '#efe8d0'], mit: { tuete: 'tuete_zettel7' } },
  ];
  const HEIN_LOOK = { hemd: '#27384f', hose: '#2a2a2a', haut: '#d8a880', haar: '#cfcfcf', muetze: '#1f2f4a', modell: 'p6', art: 'mann' };
  const HEIN_SIEH = 'Hein Albers. Wollmütze, Hände wie Tauwerk, ein Gesicht wie eine Hafenmauer. Er sieht aus wie einer, der seit dreißig Jahren niemandem mehr etwas erklärt.';
  const BRINK_LOOK = { hemd: '#6a6a5a', hose: '#3a3a2a', haut: '#e8b890', haar: '#777', modell: 'brinkmann', art: 'mann' };
  const BRINK_SIEH = 'Wärter Brinkmann. Unrasiert, eine Wolldecke um die Schultern, um den Kopf ein Verband, der schon grau geworden ist.';
  const leute = [
    { id: 'otto', folgt: true, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k7', bis: 'k7flucht', look: OTTO_LOOK },
    { id: 'otto7', amWagen: true, x: 0, z: 0, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k7flucht', look: OTTO_LOOK },
    // Der Streit: Tjark und Hein stehen sich gegenüber. Danach geht Hein zu seinem Kutter.
    { id: 'hein7', x: STREIT[0] + 0.5, z: STREIT[1] - 2.2, h: 0, name: 'Alter Fischer', wenn: 'k7', bis: 'k7streit', look: HEIN_LOOK, sieh: HEIN_SIEH },
    { id: 'hein7', x: HEIN_PLATZ[0], z: HEIN_PLATZ[1], h: -Math.PI / 2, name: 'Hein Albers', akt: 'hein7', nah: 2.6, wenn: 'k7streit', look: HEIN_LOOK, sieh: HEIN_SIEH },
    F('z7_tjark', STREIT[0] + 0.5, STREIT[1] - 0.9, Math.PI, 'Tjark Mommsen', 'p2', 'mann', '#c9a227', 'Tjark Mommsen, Liegeplatz 4. Gelbes Ölzeug, ein Nacken wie ein Poller. Er ballt immer noch die Fäuste.'),
    F('z7_okka', -113.5, -103.2, 2.4, 'Okka Heeren', 'p3', 'frau', '#3f6f8a', 'Eine Fischerin um die fünfzig, die Arme verschränkt. Sie hat noch kein Wort gesagt. Sie hört zu.'),
    F('z7_fiete', -121.5, -103.4, 1.9, 'Fiete', 'p8', 'mann', '#5a5a4a', 'Ein sehr alter Fischer auf einer umgedrehten Kiste. Er erzählt gerade jemandem etwas mit beiden Händen.', { haar: '#e0e0e0' }),
    F('z7_momme', -110.6, -108.2, -0.6, 'Momme (Lehrling)', 'w3', 'mann', '#b0522a', 'Ein Junge von vielleicht sechzehn mit einer Netznadel in der Hand. Er sieht aus, als hätte er die ganze Nacht nicht geschlafen.', { haar: '#8a4a2a' }),
    F('z7_gesche', -123.5, -107.6, 1.2, 'Gesche (Fischbrötchen)', 'p7', 'frau', '#d8d2c0', 'Gesche vom Fischbrötchenstand. Weiße Schürze, rote Wangen. Bei ihr kauft der ganze Kai sein Frühstück und lässt dafür seine Neuigkeiten da.'),
    // Brinkmann: erst hinter den Fischkisten, dann läuft er dir nach
    { id: 'brinkmann7', x: VERSTECK[0] + 0.3, z: VERSTECK[1] + 0.9, h: Math.PI / 2, name: 'Herr Brinkmann', akt: 'brinkmann7', nah: 2.8, wenn: 'k7versteck', bis: 'k7flucht', look: { ...BRINK_LOOK, sitzt: true }, sieh: BRINK_SIEH },
    { id: 'brinkmann7', folgt: true, hinten: 0.9, name: 'Herr Brinkmann', akt: 'brinkmann7', wenn: 'k7flucht', bis: 'k7sicher', look: BRINK_LOOK, sieh: BRINK_SIEH },
    { id: 'gross7', x: -62, z: -103.6, h: -Math.PI / 2, name: 'Der Große', akt: 'gross7', wenn: 'k7hacke', bis: 'k7hackeweg', look: GROSS_LOOK },
  ];
  for (const o of [...dinge, ...leute]) if (!o.bis) o.bis = 'k8';       // am nächsten Tag (js/kapitel8.js) stehen andere Leute am Kai
  return { dinge, leute, deko: [] };
}

// ------------------------------------------------------------------------------------------------
// Ein Durchlauf zum Prüfen (tools/story.mjs), wie in den anderen Kapiteln.
// ------------------------------------------------------------------------------------------------
export const DURCHLAUF7 = [
  ['otto', null, []], ['hein7', 'hein7', [], true], ['zeuge7', 'z7_okka', [], true], ['bett', null, [], true],
  ['z_streit7', null, [0, 2, 1], false, { zone: 'zk7s' }],
  ['zeuge7', 'z7_tjark', []], ['zeuge7', 'z7_okka', []], ['zeuge7', 'z7_fiete', []], ['zeuge7', 'z7_momme', []], ['zeuge7', 'z7_gesche', [0, 2, 1]],
  ['netz7', 'k7_netz', []], ['mitSache', 'k7_netz', [], false, { sache: 'tuete' }], ['zettel7', 'k7_zettel', []], ['mitSache', 'k7_zettel', [], false, { sache: 'tuete' }],
  ['kombiniere', null, [], true, { a: 'netz7', b: 'zettel7' }], ['kombiniere', null, [], false, { a: 'zettel7', b: 'zettel2' }],
  ['hein7', 'hein7', [0, 2, 1]], ['hein7', 'hein7', [], true], ['otto', null, []], ['otto', null, []], ['f_k7_retter', null, []],
  ['hein7', 'hein7', []], ['brinkmann7', 'brinkmann7', [0, 2, 1, 0, 2, 1, 0, 2, 1, 0]], ['hein7', 'hein7', []], ['otto', null, []],
];
export const BESTE7 = { z_streit7: [[1]], 'zeuge7:z7_gesche': [[1]], 'hein7:hein7': [[1], [], [], []], 'brinkmann7:brinkmann7': [[1, 1, 1, 0]] };
