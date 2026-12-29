// Blaulicht über Möwenbrück – Kapitel 8 „Feuer am alten Hafen“ (Donnerstag, 15. Oktober). Fall 2 „Der Geisterkutter“, dritter Tag.
// Im Drehbuch ist das Kapitel 6: „Kranz schenkt das Polizeiboot, Heins Schuppen brennt“.
//
// Wie die anderen Kapitel kennt diese Datei keine Grafik, sie spricht nur über das Werkzeug "S" mit dem Spiel.
// Alle Aktionen hier gelten nur, wenn der Merker 'k8' gesetzt ist (story.js hängt sie davor).
//
// Der Weg durch das Kapitel:
//   10 Uhr, großer Teich: Svea wartet am Bootssteg (so steht es seit Tag 4 im Kalender). Kein Wettlauf heute: eine ruhige halbe Runde
//     bis auf die kleine Insel, dort ein Gespräch auf der Bank. Der ruhige Moment vor dem Feuer. Sorgfalts-Punkte gibt es hier keine.
//   12 Uhr, Fischerkai: Dr. Viktor Kranz schenkt der Wache ein Polizeiboot. Kim steht Posten und schaut sich die Gäste an.
//   Mitten in der Rede: Rauch. Hein Albers’ Netzschuppen brennt, und Hein ist drin.
//   Löschen mit zwei Feuerlöschern (js/loeschen.js, LOESCH8): Abstand halten, Wind im Rücken, an der Windseite anfangen. Dann Hein herausholen.
//   Danach wird ermittelt: der Benzinkanister hinter dem Schuppen und der Angler an der Mole. Beides zusammen: Das Feuer war bestellt.
//   Abends zu Hause: Im Fernsehen lächelt Dr. Kranz. Diesmal wird niemand gefasst, und niemand läuft davon.
//
// Was im Hintergrund stimmt (Konzept), aber hier NICHT verraten wird: Kranz ist die Elster (die Narbe an der linken Hand steckt im Handschuh),
// der Mann mit dem schwarzen Heft ist Dassel, das Feuer hat Jette gelegt.

import { OTTO, KIM, WENDT, FENJA, SELIN, NEWS, HINWEISE, KOMBI, FAST, QUELLEN, karte, hatKarte, schluessel, haken } from './kapitel2.js';
import { AKT7, weiter7 } from './kapitel7.js';
import { LAUF, SEERUNDE, INSEL, BRUECKE } from './parkplan.js';
import { WX, WZ } from './wohnung.js';

const SVEA = 'Svea Carstens', KRANZ = 'Dr. Viktor Kranz', DASSEL = 'Mann mit Aktentasche', HEIN = 'Hein Albers', MOMME = 'Momme', OKKA = 'Okka', TJARK = 'Tjark Mommsen', GESCHE = 'Gesche',
  PIET = 'Piet (Angler)', BEN = 'Ben Okafor';

// Die Sorgfalts-Punkte, die man in diesem Kapitel höchstens bekommen kann (tools/story.mjs rechnet nach).
export const MAX_PUNKTE8 = 19;

// ------------------------------------------------------------------------------------------------
// Wo ist was?
// ------------------------------------------------------------------------------------------------
// Im Stadtpark: Svea wartet am Bootssteg, gelaufen wird am Westufer entlang über die Holzbrücke auf die Insel.
const KIM_PARK = [72, 419.5], SVEA_STEG = [LAUF.sued[0] - 1.6, LAUF.sued[1] + 1.4];
const RUNDE8 = [...SEERUNDE.slice(1, 20), [BRUECKE.x0 - 1.2, BRUECKE.z], [BRUECKE.x1, BRUECKE.z], [INSEL.x - 1.4, INSEL.z + 1.2]];
const SVEA_BANK = [INSEL.x + 0.4, INSEL.z + 1.5];
// Am Fischerkai (die Kaimauer ist bei z = -112, dahinter ist Wasser)
const WAGEN = [-134, -101, Math.PI / 2], KIM_KAI = [-130.5, -103.5];
const BOOT = [-124, -114.7, Math.PI / 2];          // das neue Polizeiboot „Seeschwalbe“
const POSTEN = [-117.5, -108.2];                   // Kims Posten am Tau
const HEIN_KUTTER = [-84, -114.7, Math.PI / 2];
const SCHUPPEN = [-73.5, -109];                    // Heins Netzschuppen: 5 m breit, 3,6 m tief, direkt an der Kaimauer. Die Tür zeigt zur Stadt (nach Süden, +z)
const TUER = [-73.5, -106.9];
const HEIN_SITZT = [-79.2, -102.4];                // hierhin bringt Kim ihn
const KANISTER = [-69.8, -109.8], PIET_PLATZ = [-141, -110.4];
const WENDT_PLATZ = [-82.5, -100.8];
const SOFA = [WX + 1.6, WZ - 0.4];                 // zu Hause vor dem Fernseher

// Das Feuer vor dem Schuppen: drei Herde nebeneinander. Der Wind kommt von Westen, der Rauch zieht nach Osten.
// Drei Feuerlöscher: einer hängt an Heins Kutter (im Westen, auf der Windseite), einer am Rostigen Anker (im Osten – von dort kommt man durch den Rauch),
// und nach 22 Sekunden bringt Otto den aus dem Streifenwagen. Wer sauber löscht, braucht zwei.
export const LOESCH8 = {
  herde: [
    { id: 'netze', x: -75.7, z: -106.5, nachbarn: ['tuer'], name: 'Netzstapel' },
    { id: 'tuer', x: -73.5, z: -106.5, nachbarn: ['netze', 'teer'], name: 'Tür' },
    { id: 'teer', x: -71.3, z: -106.5, nachbarn: ['tuer'], name: 'Teerfass' },
  ],
  wind: [1, 0.15],
  stationen: [{ x: -80.6, z: -110.2, ab: 0, name: 'Feuerlöscher an der „Tide“' }, { x: -62.4, z: -97, ab: 0, name: 'Feuerlöscher am Rostigen Anker' },
    { x: -80.5, z: -99.6, ab: 22, name: 'Feuerlöscher aus dem Streifenwagen (Otto bringt ihn)' }],
  zeit: 60, start: [-78.5, -102.5],
};

// ------------------------------------------------------------------------------------------------
// Neue Hinweis-Karten und was zusammenpasst
// ------------------------------------------------------------------------------------------------
Object.assign(HINWEISE, {
  handschuh8: { titel: 'Kranz’ grauer Handschuh', text: 'Dr. Kranz gibt jedem die rechte Hand. An der linken trägt er einen grauen Lederhandschuh, mitten am warmen Mittag.' },
  kanister8: { titel: 'Benzinkanister', text: 'Hinter Heins Schuppen: ein roter Kanister, fünf Liter, leer. Der Deckel lag zwei Meter weiter. So fängt kein Schuppen von selbst Feuer.' },
  angler8: { titel: 'Was der Angler sah', text: 'Piet, der Angler am Ende vom Kai: Eine junge Frau in gelber Regenjacke stellte ein Fahrrad am Schuppen ab, ging mit etwas Rotem dahinter und wartete. Als die Musik anfing, fuhr sie weg. Kurz darauf kam der Rauch.' },
  buch8: { titel: 'Heins Hafenbuch', text: 'Eine Blechkiste voller Hefte: Seit dreißig Jahren schreibt Hein auf, was nachts im Hafen fährt. Drei Kreuze im Oktober. Jedes Mal kam der Kutter aus dem alten Hafenbecken.' },
  brand8: { titel: '★ Das Feuer war bestellt', text: 'Jemand hat gewartet, bis die ganze Wache bei der Feier stand und die Musik spielte. Dann erst brannte der Schuppen. Wer das Feuer gelegt hat, kannte den Termin. Und es war nicht der Große.', schluss: true },
});
Object.assign(KOMBI, {
  'angler8+kanister8': { neu: 'brand8', punkte: 2, sag: [KIM, 'Der Kanister sagt: Das war Absicht. Und Piet sagt: Sie hat gewartet, bis die Musik anfing. Bis alle Polizisten der Stadt mit dem Rücken zum Schuppen standen.'] },
});
Object.assign(FAST, {
  'angler8+hacke7': 'Hacke ist zwei Meter groß und hinkt. Piet hat eine junge Frau mit Fahrrad gesehen. Das heißt nur: Es gibt noch jemanden. Wie ist das Feuer entstanden, und wann genau?',
  'handschuh8+kanister8': 'Langsam, Kim. Ein Handschuh ist kein Verbrechen. Merk ihn dir, aber leg neben den Kanister etwas, das jemand gesehen hat.',
  'buch8+kanister8': 'Vielleicht sollte genau dieses Buch verbrennen, ja. Aber das ist geraten. Wer hat am Schuppen etwas gesehen?',
  'angler8+handschuh8': 'Das eine war am Ende vom Kai, das andere am Mikrofon. Was passt zu dem, was Piet gesehen hat? Etwas, das am Schuppen lag.',
});
for (const [k, v] of Object.entries(KOMBI)) QUELLEN[v.neu] = k.split('+');

// Die Fallakte an Tag 8
export function akte8(S) {
  const fragen = [
    ['Wer hat Heins Schuppen angezündet?', false],
    ['Wie ist das Feuer entstanden?', hatKarte(S, 'kanister8')],
    ['Wer hat am Schuppen etwas gesehen?', hatKarte(S, 'angler8')],
    ['Warum brannte es genau während der Feier?', hatKarte(S, 'brand8')],
    ['Wer ist der Mann im grauen Anzug?', false],
    ['Wer ist die Elster?', false],
    ['Woher kommt der Geisterkutter?', false],
  ].slice(S.hat('k8raus') ? 0 : 4).map(([text, fertig]) => ({ text, fertig }));
  const karten = Object.keys(HINWEISE).filter(id => hatKarte(S, id)).map(id => ({ id, ...HINWEISE[id] }));
  return { fall: 'Fall 2 „Der Geisterkutter“ – Tag 8: Feuer am alten Hafen', fragen, karten };
}

// Otto hilft in zwei Stufen: [Merker, Wink, genauer Weg, Wegweiser]. Nur im Dienst, am Teich ist Otto nicht dabei.
const TIPPS8 = [
  ['k8posten', 'Die Chefin verteilt die Posten. Melde dich bei ihr.', 'Selin Aydin steht vorn am Boot neben dem Herrn im dunklen Anzug.', ['stadt', BOOT[0] - 2.2, -108.8]],
  ['k8rede', 'Posten heißt: hinstellen und die Augen offen halten. Bis dahin darfst du dich ruhig umsehen.', 'Dein Posten ist am Tau östlich vom Boot. Stell dich dorthin, dann geht es los.', ['stadt', ...POSTEN]],
  ['k8da', 'Was stehst du noch hier? Lauf, Kim!', 'Heins Netzschuppen steht ganz im Osten am Kai, hinter seinem Kutter.', ['stadt', LOESCH8.start[0], LOESCH8.start[1]]],
  ['k8aus', 'Abstand halten, Wind im Rücken, und nicht in der Mitte anfangen.', 'Feuerlöscher hängen an Heins Kutter und am Rostigen Anker. Fang links beim Netzstapel an, da kommt der Wind her. Drei Schritte davor stehen bleiben, dann die Tür, dann das Fass.', null],
  ['k8raus', 'Die Tür ist frei. Er hat nicht mehr viel Luft.', 'Geh zur Tür vom Schuppen.', ['stadt', ...TUER]],
  ['k8hilfe', 'Der Mann hat Rauch geschluckt. Kümmere dich um ihn, bis der Rettungswagen da ist.', 'Hein ist ein paar Schritte vor seinem Kutter. Sprich mit ihm.', ['stadt', ...HEIN_SITZT]],
  ['h_kanister8', 'Ein Schuppen fängt nicht einfach so an zu brennen. Geh einmal ganz herum.', 'Hinter dem Schuppen, an der Ostseite, liegt etwas Rotes am Boden.', ['stadt', ...KANISTER]],
  ['h_angler8', 'Die halbe Stadt stand beim Boot und hat nach Westen geschaut. Wer schaut um diese Zeit immer aufs Wasser?', 'Ganz im Westen, wo der Kai aufhört, steht ein Angler. Der war die ganze Zeit da.', ['stadt', ...PIET_PLATZ]],
  ['h_brand8', 'Du hast zwei Karten. Leg sie nebeneinander.', 'Fallakte (📓), Kombinieren: den Benzinkanister mit dem, was der Angler gesehen hat.', null],
  ['k8bericht', 'Wendt ist da. Er will es von dir hören, nicht von mir.', 'Kommissar Wendt steht am Kai vor dem Schuppen.', ['stadt', ...WENDT_PLATZ]],
];
const VORHER = { k8rede: 'k8posten', k8da: 'k8brand', k8aus: 'k8da', k8raus: 'k8aus', k8hilfe: 'k8raus', h_kanister8: 'k8hilfe', h_angler8: 'k8hilfe', h_brand8: 'h_kanister8', k8bericht: 'h_brand8' };
function offenerTipp(S) {
  for (const t of TIPPS8) {
    if (S.hat(t[0])) continue;
    if (VORHER[t[0]] && !S.hat(VORHER[t[0]])) continue;
    if (t[0] === 'h_brand8' && !hatKarte(S, 'angler8')) continue;
    return t;
  }
  return null;
}
const ZIELE8 = {
  k8posten: 'Melde dich bei Selin Aydin am neuen Polizeiboot',
  k8rede: 'Sieh dich bei der Feier um. Bist du fertig, stell dich auf deinen Posten am Tau',
  k8da: 'Lauf zu Heins Netzschuppen!',
  k8aus: 'Lösch das Feuer vor der Tür',
  k8raus: 'Hol Hein Albers aus dem Schuppen',
  k8hilfe: 'Kümmere dich um Hein Albers',
  h_kanister8: 'Finde heraus, wie das Feuer entstanden ist und wer etwas gesehen hat',
  h_angler8: 'Finde heraus, wie das Feuer entstanden ist und wer etwas gesehen hat',
  h_brand8: 'Leg in der Fallakte zusammen, was du weißt (📓 → Kombinieren)',
  k8bericht: 'Berichte Kommissar Wendt',
};
export function weiter8(S) {
  if (!S.hat('k8')) return weiter7(S);
  if (S.hat('k8fertig')) return S.ziel('Tag 8 geschafft! Fortsetzung folgt', null);
  if (S.hat('k8heim')) return S.ziel('Schalte den Fernseher ein', ['wohnung', 4.0, -0.35]);
  if (!S.hat('k8runde')) return S.ziel('Svea wartet am Bootssteg am großen Teich', ['stadt', ...SVEA_STEG]);
  if (!S.hat('k8insel')) return S.ziel('Lauf mit Svea am Ufer entlang bis auf die kleine Insel', ['stadt', INSEL.x, INSEL.z]);
  if (!S.hat('k8dienst')) return S.ziel('Sprich mit Svea', ['stadt', ...SVEA_BANK]);
  const t = offenerTipp(S);
  if (!t) return S.ziel('Sprich mit Otto', null);
  S.ziel(ZIELE8[t[0]], S.hat('tipp2_' + t[0]) || t[0] === 'k8da' ? t[3] : null);
}
haken.weiter = weiter8;

// ------------------------------------------------------------------------------------------------
// Der Anfang: Donnerstag, kurz vor zehn im Stadtpark. (Kommt nach dem Schluss-Bildschirm von Tag 7 – oder beim Laden eines Stands von dort.)
// ------------------------------------------------------------------------------------------------
export async function beginn(S) {
  if (S.hat('k8')) return;
  S.flag('k8', true);
  S.kleidung('sport');
  S.blaulichtAn(0);
  S.stelleKim(KIM_PARK[0], KIM_PARK[1], -0.3);
  S.licht('tag'); S.uhr('09:55'); S.wetter();
  await S.sag('', 'Kapitel 8 – Feuer am alten Hafen');
  await S.sag('', 'Donnerstag, kurz vor zehn. Gestern hast du Brinkmann bei Wendt abgeliefert, dann ein Brötchen gegessen und vierzehn Stunden geschlafen. Dienst ist erst ab Mittag.');
  await S.sag('', 'Im Stadtpark riecht es nach nassem Laub. Zehn Uhr, großer Teich: Das steht seit einer Woche in deinem Kalender.');
  await S.kalender();
  weiter8(S);
  S.speichern();
}

// Ein gespeichertes Spiel wird geladen. Wer mitten im Feuer aufgehört hat, kommt noch einmal am Schuppen an.
export function lage8(S) {
  if (S.hat('k8da') && !S.hat('k8aus')) { S.vergiss('k8da'); S.vergiss('zone_zk8b'); S.stelleKim(-92, -103, Math.PI / 2); }
  weiter8(S);
}

// Mittags: Uniform an, Streifenwagen am Kai. (Den Weg über Wache und Spind spart sich die Geschichte.)
async function zumDienst(S) {
  S.flag('k8dienst', true);
  S.kleidung('dienst');
  for (const s of ['funk', 'notizbuch', 'lampe', 'weste', 'handschellen', 'spray', 'schluessel', 'pistole', 'ausweis', 'tuete']) S.gib(s);
  S.stelleAuto(...WAGEN); S.stelleKim(KIM_KAI[0], KIM_KAI[1], Math.PI / 2);
  S.uhr('11:50'); S.wetter();
  await S.sag('', 'Zehn vor zwölf am Fischerkai. Dort, wo gestern früh die Fischer gestritten haben, hängen heute Wimpel. Aus zwei Lautsprechern knackt es, und an der Kaimauer liegt ein Boot, das noch nach Farbe riecht.');
  await S.sag(OTTO, 'Ausgeschlafen? Gut. Ein Geschenk für die Wache, mit Marschmusik und Zeitung. Ich habe noch nie ein Geschenk bekommen, für das ich drei Stunden strammstehen musste.');
  S.notiz('Donnerstag, 12 Uhr, Fischerkai: Dr. Viktor Kranz schenkt der Wache ein Polizeiboot, die „Seeschwalbe“.');
  weiter8(S); S.speichern();
}

// Was die Leute bei der Feier sagen (freiwillig)
const LEUTE = {
  k8_tjark: [TJARK, 'Ein Boot für die Polizei. Schön. Und wer bezahlt mir drei Netze? … Ach, lass. Gestern hast du es richtig gemacht, Wachtmeister.', 'Ich habe ihn am Kragen gehabt. Gestern. Und heute brennt ihm die Hütte ab. Ich fasse nie wieder jemanden an.'],
  k8_okka: [OKKA, 'Der Herr Doktor kauft der Stadt alles, was sie sich wünscht. Ein Boot, eine Orgel, ein Dach für die Schule. Mein Vater hat gesagt: Wer so viel schenkt, will irgendwann etwas dafür.', 'Momme hat den Rauch zuerst gesehen. Der Junge hat bessere Augen als wir alle zusammen.'],
  k8_gesche: [GESCHE, 'Heute gibt es Fischbrötchen umsonst, sagt der Herr Doktor. Er bezahlt alle. Nimm dir zwei, du siehst hungrig aus.', 'Ich habe nur auf das Boot geschaut. Wie alle. Darauf hat wohl einer gewartet.'],
};

// Das Feuer: Kim löscht mit zwei Feuerlöschern, bis die Tür frei ist. (Läuft in einem Zug, gespeichert wird davor und danach.)
async function feuer(S) {
  S.schau(SCHUPPEN[0], SCHUPPEN[1]);
  if (!S.hat('k8gemeldet')) {
    await S.sag('', 'Der Schuppen ist aus altem, geteertem Holz. Vor der Tür brennt ein Stapel Netze, daneben ein Fass. Die Flammen sind höher als du. Momme steht davor und schreit.');
    await S.sag(MOMME, 'Hein ist da drin! Er wollte die Gasflaschen rausholen, und dann ist das Netz vor die Tür gefallen!');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Aus dem Schuppen hört man Husten. Was tust du zuerst?', [
        'Sofort hineinrennen und ihn herausziehen',
        'Funk: Feuerwehr und Rettungswagen, Person im Gebäude. Und alle Leute zwanzig Schritte zurück!',
        'Mit den Fischern eine Eimerkette zum Hafenbecken bilden',
      ]);
      if (a === 1) break;
      S.flag('k8melden_f');
      if (a === 0) await S.sag(OTTO, 'Durch diese Flammen? Dann liegen zwei da drin, und keiner hat die Feuerwehr gerufen. Erst melden, Kim. Das dauert zehn Sekunden.');
      else await S.sag(OTTO, 'Eimer auf brennenden Teer? Und wer ruft inzwischen die Feuerwehr? Erst melden. Dann löschen wir richtig.');
    }
    if (!S.hat('k8melden_f')) S.punkte(2, 'Erst melden, dann helfen');
    await S.sag(KIM, 'Möwe 14 an Leitstelle: Feuer am Fischerkai, Netzschuppen Albers. Eine Person im Gebäude, Gasflaschen. Feuerwehr und Rettungswagen, schnell!');
    await S.sag('', 'Die Leitstelle bestätigt: Der Löschzug braucht sechs Minuten. So lange hat Hein nicht.');
    S.flag('k8gemeldet');
  }
  await S.sag(OTTO, 'Feuerlöscher! Einer hängt an Heins Kutter, einer am Rostigen Anker. Abstand halten, den Wind im Rücken. Fang an der Seite an, von der der Wind kommt, und arbeite dich durch. Nicht in der Mitte anfangen, sonst steckt der Nachbar alles wieder an. Ich halte dir die Leute vom Hals.');
  S.ziel('Lösch das Feuer vor der Tür', null);
  for (let versuch = S.hat('k8loesch_f2') ? 3 : S.hat('k8loesch_f') ? 2 : 1; ; versuch++) {       // die Fehlversuche stehen im Spielstand: Wer scheitert und neu lädt, ist nicht wieder beim ersten
    const erg = await S.loesche({ ...LOESCH8, leicht: versuch >= 3, zeit: versuch >= 3 ? 90 : LOESCH8.zeit });       // beim dritten Versuch wehrt sich das Feuer nicht mehr
    if (erg.geschafft) {
      if (versuch === 1) { S.punkte(3, 'Das Feuer beim ersten Versuch gelöscht'); S.orden('loesch8'); }
      break;
    }
    S.flag(S.hat('k8loesch_f') ? 'k8loesch_f2' : 'k8loesch_f'); S.speichern();
    await S.sag(OTTO, erg.grund === 'ohne' ? 'Beide Löscher leer, und es brennt noch. Was du gelöscht hast, hat sich am Nachbarn wieder angesteckt. Die Fischer bringen zwei neue. Noch einmal: links beim Netzstapel anfangen und der Reihe nach durch!'
      : 'Zu langsam, Kim! Nicht im Rauch stehen und nicht so dicht heran. Drei Schritte Abstand, Wind im Rücken, stehen bleiben und draufhalten. Noch einmal, hier sind zwei frische Löscher!');
  }
  S.flag('k8aus', true); S.uhr('12:25');
  await S.sag('', 'Der letzte Herd fällt in sich zusammen. Weißer Löschstaub liegt auf dem Pflaster wie Schnee. Aus dem Dach quillt noch dicker Rauch, aber die Tür ist frei.');
  weiter8(S); S.speichern();
}

// ------------------------------------------------------------------------------------------------
// Alle Stellen von Kapitel 8
// ------------------------------------------------------------------------------------------------
const FREI = 'Heute nicht. Svea wartet am großen Teich.', DIENST = 'Nicht jetzt. Du bist im Dienst.';
export const AKT8 = {
  async otto(S) {
    if (S.hat('k8fertig')) return S.sag(OTTO, 'Geh schlafen, Kim. Heute Nacht wird es nass.');
    const t = offenerTipp(S);
    if (!t) return S.sag(OTTO, 'Gute Arbeit bis hierher, Kim.');
    if (t[0] === 'k8rede' && !S.hat('tipp1_k8rede')) { S.flag('tipp1_k8rede'); return S.sag(OTTO, t[1]); }
    if (!S.hat('tipp1_' + t[0])) { S.flag('tipp1_' + t[0]); return S.sag(OTTO, t[1]); }
    S.flag('tipp2_' + t[0]);
    await S.sag(OTTO, t[2]);
    weiter8(S);
  },

  // ---------------------------------------------------------------- Am großen Teich
  async svea8(S) {
    if (S.hat('k8dienst')) return AKT8.svea8dienst(S);
    if (S.hat('k8insel')) return AKT8.bank8(S);
    if (S.hat('k8runde')) return S.sag(SVEA, 'Bis zur Insel. Ganz gemütlich, ich laufe vor.');
    await S.sag(SVEA, 'Zehn Uhr null null. Und diesmal habe ich den Teich ganz allein gefunden. Nur zweimal falsch abgebogen.');
    await S.sag(SVEA, 'Ich habe gehört, was gestern früh am Kai los war. Du siehst aus wie jemand, der vierzehn Stunden geschlafen hat und noch zwei braucht.');
    const a = await S.wahl(KIM, 'Was sagst du?', ['„Dann heute lieber langsam. Kein Rennen.“', '„Mir geht es bestens. Wer zuerst an der Brücke ist!“']);
    if (a === 0) await S.sag(SVEA, 'Kein Rennen. Versprochen. Heute wird nur geschnauft und geredet.');
    else await S.sag(SVEA, 'Lügner. Du hast den Schuh falsch herum zugebunden. Heute wird nur geschnauft und geredet, Kim.');
    S.flag('k8runde', true); S.uhr('10:05');
    S.fuehre('svea8', RUNDE8, { tempo: 2.6, los: true });       // sie läuft vor und wartet, wenn du zurückbleibst
    weiter8(S); S.speichern();
  },
  async z_insel8(S) {
    S.flag('k8insel', true); S.uhr('10:20');
    await S.sag('', 'Die Holzbrücke federt unter euren Schritten. Auf der Insel steht eine einzige Bank. Zwei Enten gehen beleidigt ins Wasser.');
    await S.sag(SVEA, 'Hier bleibe ich. Hier findet mich kein Funkgerät.');
    return AKT8.bank8(S);
  },
  async bank8(S) {
    if (S.hat('k8bank')) return zumDienst(S);       // geladen, nachdem das Gespräch schon zu Ende war
    await S.sag('', 'Ihr sitzt nebeneinander und schaut aufs Wasser. Eine ganze Weile sagt keiner etwas. Es ist die erste Viertelstunde seit Montag, in der niemand etwas von dir will.');
    await S.sag(SVEA, 'Darf ich dich etwas fragen? Otto und dieser Fischer. Hein. Die haben sich dreißig Jahre nicht angesehen, sagt Meike. Und gestern nimmt Otto vor ihm die Mütze ab. Was war das?');
    const a = await S.wahl(KIM, 'Was antwortest du?', [
      '„Otto hat ihm damals geglaubt. Aber er hat den Richtigen nie gefunden. Ich glaube, er schämt sich seit dreißig Jahren.“',
      '„Das ist Ottos Sache. Wenn er will, erzählt er es dir selbst.“',
      '„Keine Ahnung. Alte Geschichten.“',
    ]);
    if (a === 0) { S.flag('k8offen'); await S.sag(SVEA, 'Dreißig Jahre. Und dann kommst du, fragst ein Wachbuch ab, und es ist vorbei. … Ich mag es, dass du mir so etwas erzählst.'); }
    else if (a === 1) { S.flag('k8treu'); await S.sag(SVEA, 'Gute Antwort. Ehrlich. Ich würde auch nicht wollen, dass du meine Geschichten weitererzählst.'); }
    else await S.sag(SVEA, 'Kim Berger. Du warst dabei, und du hast Augen im Kopf. Aber gut. Dann eben nicht heute.');
    await S.sag(SVEA, 'Ich bin übrigens nicht zufällig hier. In Kiel war ich in einer Einheit, in der alle nur ihre Zahlen gezählt haben. Wie viele Kontrollen, wie viele Anzeigen. Ich wollte irgendwohin, wo man die Leute kennt, auf die man aufpasst.');
    await S.sag(KIM, 'Und? Kennst du schon welche?');
    await S.sag(SVEA, 'Gesche vom Fischbrötchenstand nennt mich „die Lange“. Frau Petersen weiß, wie ich meinen Kaffee trinke. Und einer zeigt mir Wege, die es gar nicht gibt.');
    const b = await S.wahl(KIM, 'Sie sieht dich von der Seite an. „Meike sagt, am Samstag ist etwas. Sie sagt aber nicht, was.“', [
      '„Ich habe Geburtstag. Ich wollte kein großes Ding daraus machen.“',
      '„Am Samstag? Nichts. Da habe ich frei.“',
    ]);
    if (b === 0) { S.flag('k8ehrlich'); await S.sag(SVEA, 'Kein großes Ding. Verstanden. Dann wird es ein kleines. Ich bringe Kuchen mit, und du sagst mir, wo.'); }
    else await S.sag(SVEA, 'Aha. Nichts. Komisch, Meike hat nämlich schon eine Girlande gekauft. Aber von mir weißt du das nicht.');
    await S.sag('', 'In deiner Jackentasche summt es. In ihrer auch. Ihr zieht die Handys im selben Moment heraus.');
    await S.sag('', 'Nachricht von der Wache an alle: Zwölf Uhr, Fischerkai, Dienstkleidung. Die Kranz-Stiftung übergibt der Polizei ein Boot. Die Leiterin wünscht vollzähliges Erscheinen.');
    await S.sag(SVEA, 'Ein Boot. Zwei Tage, nachdem uns ein Kutter einfach davongefahren ist. Entweder hat da jemand ein sehr gutes Herz oder ein sehr gutes Gefühl für den richtigen Moment.');
    await S.sag(KIM, 'Wer ist die Kranz-Stiftung?');
    await S.sag(SVEA, 'Dr. Viktor Kranz. Dem gehört das halbe Gewerbegebiet, sagt Ben. Und er schenkt der Stadt die andere Hälfte. Komm, wer zuerst unter der Dusche ist. … Getrennt, Berger. Jeder bei sich zu Hause.');
    S.flag('k8bank', true);
    S.notiz('Donnerstag, 10 Uhr: mit Svea am großen Teich. Sie ist aus Kiel hergekommen, weil sie die Leute kennen will, auf die sie aufpasst.');
    return zumDienst(S);
  },

  // ---------------------------------------------------------------- Die Feier am Kai
  async selin8(S) {
    if (S.hat('k8brand')) return S.sag(SELIN, 'Ich räume hier den Kai. Sie haben Ihren Auftrag, Berger.');
    if (S.hat('k8posten')) return S.sag(SELIN, 'Ihr Posten ist am Tau, Berger. Östlich vom Boot.');
    await S.sag(SELIN, 'Berger. Brandl. Gute Arbeit gestern, das wollte ich Ihnen noch sagen. Heute ist es einfacher: Niemand betritt das Boot, bevor Dr. Kranz es übergeben hat. Sie stehen am Tau an der Ostseite.');
    await S.sag(SELIN, 'Und lächeln Sie ruhig. Wir bekommen nicht jeden Tag etwas geschenkt.');
    S.flag('k8posten', true);
    weiter8(S); S.speichern();
  },
  async kranz8(S) {
    if (S.hat('k8brand')) return S.sag(KRANZ, 'Schrecklich. Ganz schrecklich. Sagen Sie Herrn Albers, er soll sich um nichts sorgen.');
    if (S.hat('k8kranz')) return S.sag(KRANZ, 'Gleich geht es los, junger Mann. Ich rede nie länger als fünf Minuten. Versprochen.');
    S.flag('k8kranz');
    await S.sag('', 'Ein schlanker Herr um die sechzig, silbernes Haar, dunkler Anzug. Er spricht leise, und trotzdem hören alle zu. Als er dich sieht, kommt er zwei Schritte auf dich zu.');
    await S.sag(KRANZ, 'Sie müssen einer von den beiden sein, die in der Nacht am Kai waren. Viktor Kranz. Ich schlafe besser, seit ich weiß, dass hier jemand hinschaut.');
    await S.sag('', 'Sein Händedruck ist trocken und fest. Die rechte Hand. Die linke steckt in einem dünnen grauen Lederhandschuh.');
  },
  async dassel8(S) {
    if (S.hat('k8brand')) return S.sag(DASSEL, 'Ich habe nichts gesehen. Ich habe auf die Uhr gesehen. Entschuldigen Sie mich.');
    if (S.hat('k8dassel')) return S.sag('', 'Er klappt sein schwarzes Heft zu, sobald du näher kommst.');
    S.flag('k8dassel');
    await S.sag('', 'Ein schmaler Mann in einem grauen Anzug steht einen Schritt hinter Dr. Kranz. Unter dem Arm klemmt eine Aktentasche. Er schreibt etwas in ein kleines schwarzes Heft und sieht alle halbe Minute auf die Uhr.');
    await S.sag(KIM, 'Guten Tag. Gehören Sie zur Stiftung?');
    await S.sag(DASSEL, 'Ich? Ja. Nein. Ich mache nur die Termine. Zwölf Uhr Musik, zwölf Uhr zehn die Rede, zwölf Uhr zwanzig Fotos. Es muss alles pünktlich sein. Entschuldigen Sie.');
    await S.sag(OTTO, 'Grauer Anzug, Aktentasche, nervös. Ich weiß, was du denkst, Kim. Davon laufen in dieser Stadt zweihundert herum. Merk ihn dir. Mehr nicht.');
    S.notiz('Bei der Feier: ein schmaler Mann im grauen Anzug mit Aktentasche und schwarzem Heft. Er arbeitet für die Kranz-Stiftung. Brinkmanns Beschreibung passt auf ihn, und auf viele andere.');
  },
  async fenja8(S) {
    if (S.hat('k8brand')) return S.sag(FENJA, 'Ich habe ein Foto vom ersten Rauch. Zwölf Uhr vierzehn. Ich schicke es euch auf die Wache, und zwar bevor ich es drucke.');
    if (S.hat('k8fenja')) return S.sag(FENJA, 'Kein Kommentar, ich weiß. Ich frage ja gar nicht.');
    S.flag('k8fenja');
    await S.sag(FENJA, 'Kim Berger. Zweimal in einer Woche auf meiner Seite eins. Heute schreibe ich ausnahmsweise etwas Nettes: „Mäzen schenkt Polizei ein Boot“.');
    await S.sag(FENJA, 'Wusstest du, dass eine Firma namens Nordlicht Bau seit dem Frühjahr jeden leeren Speicher am alten Hafen kauft? Nur die Liegeplätze der Fischer bekommt sie nicht. Die gehören seit 1702 den Familien. Komisch, was man beim Nettsein so alles findet.');
    S.notiz('Fenja Rohde: Eine Firma „Nordlicht Bau“ kauft seit dem Frühjahr die Speicher am alten Hafen. Die Liegeplätze der Fischer gehören seit 1702 den Familien.');
  },
  async boot8(S) {
    await S.sag('', 'Ein umgebauter Kutter, frisch gestrichen. Auf dem Steuerhaus steht ein Schild mit der Aufschrift POLIZEI, darüber ein Blaulicht. Am Steuerhaus glänzt ein Messingschild: „Seeschwalbe. Gestiftet von der Kranz-Stiftung für ein sicheres Möwenbrück.“ Die Fangkörbe am Heck hat noch niemand abgeräumt.');
  },
  async leute8(S, d) {
    const [wer, vor, nach] = LEUTE[d.id];
    return S.sag(wer, S.hat('k8brand') ? nach : vor);
  },
  async svea8dienst(S) {
    if (S.hat('k8raus')) return S.sag(SVEA, 'Ich habe die Leute hinter dem Band. Mach du deins. … Du hast Ruß an der Nase, Kim.');
    if (S.hat('k8brand')) return S.sag(SVEA, 'Ben und ich sperren ab! Lauf!');
    return S.sag(SVEA, S.hat('k8ehrlich') ? 'Schokolade oder Apfel? Der Kuchen. Für Samstag. Nicht umdrehen, die Chefin guckt.' : 'Die Chefin guckt. Wir kennen uns nur dienstlich, Berger.');
  },
  async ben8(S) { return S.sag(BEN, S.hat('k8brand') ? 'Zurück, Leute, alle zurück! Macht Platz für die Feuerwehr!' : 'Ein Boot. Und wer darf es fahren? Der Neue natürlich. Ich habe den Bootsschein seit sechs Jahren, nur damit du es weißt.'); },

  // Kim stellt sich auf den Posten: Die Rede beginnt – und mittendrin steigt Rauch auf.
  async z_posten8(S) {
    S.schau(BOOT[0], -109);
    S.uhr('12:05');
    await S.sag('', 'Aus den Lautsprechern kommt ein Marsch. Dann tritt Selin Aydin ans Mikrofon, bedankt sich knapp und macht Platz für den Mann im dunklen Anzug.');
    await S.sag(KRANZ, 'Liebe Möwenbrücker. Mein Großvater hat an diesem Kai Fisch verkauft. Ich bin ein Kind dieses Hafens, und ich möchte, dass er sicher ist. Für die Fischer. Für unsere Kinder. Für alle, die nachts ruhig schlafen wollen.');
    await S.sag(KRANZ, 'In den letzten Tagen ist hier viel Unheimliches geschehen. Ich kann keine Diebe fangen. Aber ich kann denen, die es tun, ein gutes Boot geben. Und einer von ihnen steht dort drüben am Tau.');
    await S.sag('', 'Alle Köpfe drehen sich zu dir. Dr. Kranz kommt herüber und gibt dir vor allen die Hand. Die rechte. Die linke steckt in einem dünnen grauen Lederhandschuh, mitten am warmen Mittag.');
    karte(S, 'handschuh8');
    let a;
    for (;;) {
      a = await S.wahl(KRANZ, 'Der junge Mann aus der Zeitung. Sagen Sie, wie nah sind Sie dem Kerl mit der Lederjacke denn nun?', [
        '„Sehr nah! Wir haben seit gestern seinen Namen und einen Zeugen.“',
        '„Danke für das Boot, Herr Dr. Kranz. Über laufende Ermittlungen darf ich nichts sagen.“',
        '„Warum wollen Sie das wissen?“',
      ]);
      if (a === 1) break;
      S.flag('k8kranz_f');
      if (a === 0) await S.sag(OTTO, 'Kim! Das Mikrofon ist offen, und Frau Rohde schreibt mit. Was wir wissen, wissen wir. Sonst niemand.');
      else await S.sag(OTTO, 'Der Mann hat uns gerade ein Boot geschenkt, und der halbe Kai hört zu. Höflich bleiben, Kim. Und trotzdem nichts sagen.');
    }
    if (!S.hat('k8kranz_f')) S.punkte(2, 'Höflich geblieben und nichts verraten');
    await S.sag(KRANZ, 'Natürlich. Verzeihen Sie einem neugierigen alten Mann. Genau so soll es sein.');
    await S.sag('', 'Er lächelt und geht zurück zum Mikrofon. Der schmale Mann hinter ihm schaut auf die Uhr. Jemand dreht die Musik wieder auf.');
    S.flag('k8rede', true); S.uhr('12:14');
    S.flag('k8brand', true);
    S.schau(SCHUPPEN[0], SCHUPPEN[1]);
    await S.sag(MOMME, 'FEUER! Heins Schuppen brennt!');
    await S.sag('', 'Im Osten, hinter den Masten der Kutter, steigt schwarzer Rauch in den Himmel. Die Musik bricht ab. Einen Augenblick lang bewegt sich niemand.');
    await S.sag(OTTO, 'Lauf, Kim! Ich bin hinter dir!');
    S.notiz('12:14 Uhr: Mitten in der Feier brennt der Netzschuppen von Hein Albers.');
    weiter8(S); S.speichern();
  },

  // ---------------------------------------------------------------- Das Feuer
  async z_brand8(S) {
    S.flag('k8da', true);
    return feuer(S);
  },
  async schuppen8(S) {
    if (!S.hat('k8brand')) return S.sag('', 'Ein alter Schuppen aus geteerten Brettern, gleich neben Heins Kutter. An der Tür hängt ein Schild: „Albers. Netze und Tauwerk“. Durch das kleine Fenster sieht man Regale bis unter das Dach.');
    if (!S.hat('k8aus')) return S.hinweis('Zu heiß! Erst muss das Feuer vor der Tür aus sein.');
    if (S.hat('k8raus')) return S.sag('', 'Die Feuerwehr hat das Dach geöffnet. Drinnen ist alles schwarz und nass. Es riecht nach Teer und verbranntem Tau. Von dreißig Jahren Netzen ist nichts mehr übrig.');
    // Hein herausholen
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Die Tür ist frei, aber drinnen steht der Rauch bis zum Boden. Wie gehst du hinein?', [
        'Tief Luft holen und aufrecht hineinrennen',
        'Nasses Tuch vor den Mund, ganz tief am Boden bleiben. Otto bleibt an der Tür und hält Verbindung.',
        'Gar nicht. Wir warten auf die Feuerwehr mit Atemschutz.',
      ]);
      if (a === 1) break;
      S.flag('k8rein_f');
      if (a === 0) await S.sag(OTTO, 'Oben ist der Rauch am dicksten und am heißesten. Nach drei Schritten siehst du nichts mehr. Die Luft ist unten, Kim. Am Boden.');
      else await S.sag(OTTO, 'Sonst immer, Kim. Aber er liegt zwei Meter hinter der Tür, ich höre ihn husten, und der Löschzug braucht noch vier Minuten. Zwei Meter schaffen wir. Aber richtig.');
    }
    if (!S.hat('k8rein_f')) S.punkte(2, 'Unter dem Rauch geblieben');
    await S.geh(TUER[0], TUER[1] + 0.2, Math.PI);
    S.tu('hocken', { hoch: 0.2, beide: true });
    await S.sag('', 'Gesche drückt dir ein nasses Geschirrtuch in die Hand. Du gehst auf die Knie und kriechst hinein. Es ist heiß und stockdunkel. Deine Hand findet einen Stiefel, dann einen Arm. Er umklammert eine Blechkiste und lässt sie nicht los.');
    await S.sag(OTTO, 'Ich habe deinen Gürtel, Kim! Zieh!');
    S.lass();
    S.flag('k8raus', true); S.uhr('12:30');
    await S.geh(HEIN_SITZT[0] + 1.3, HEIN_SITZT[1] - 0.4, -Math.PI / 2);
    await S.sag('', 'Ihr schleift ihn zu zweit über das Pflaster, weg vom Rauch. Hinter euch gibt es einen dumpfen Schlag: Ein Stück vom Dach ist nach innen gefallen. Hein hustet, spuckt schwarz und atmet.');
    S.notiz('Hein Albers lebend aus dem brennenden Schuppen geholt. Er hat eine Blechkiste gerettet.');
    weiter8(S); S.speichern();
  },
  async hein8(S) {
    if (S.hat('k8fertig')) return;
    if (S.hat('k8hilfe')) return S.sag(HEIN, S.hat('k8bericht') ? 'Lies es. Und dann fahrt raus und holt ihn euch.' : 'Mir fehlt nichts. Ein bisschen Ruß. Kümmere dich um den, der das war.');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Hein ist grau im Gesicht und atmet pfeifend. Was tust du, bis der Rettungswagen da ist?', [
        'Flach auf den Rücken legen und die Beine hoch',
        'Aufrecht hinsetzen, den Kragen öffnen, frische Luft. Bei ihm bleiben und ruhig mit ihm reden.',
        'Ihm einen großen Schluck Wasser geben und ihn aufstehen lassen',
      ]);
      if (a === 1) break;
      S.flag('k8hilfe_f');
      if (a === 0) await S.sag(OTTO, 'Wer Rauch geschluckt hat, bekommt im Liegen noch schlechter Luft. Oberkörper hoch, Kim. Sitzen lassen.');
      else await S.sag(OTTO, 'Nichts trinken, nicht herumlaufen. Rauch merkt man manchmal erst nach einer Stunde richtig. Hinsetzen, frische Luft, und einer bleibt bei ihm.');
    }
    if (!S.hat('k8hilfe_f')) S.punkte(2, 'Erste Hilfe nach dem Rauch');
    S.tu('hocken', { hoch: 0.6 });
    await S.sag('', 'Du setzt ihn auf eine Holzkiste, stützt ihm den Rücken und machst ihm den obersten Knopf auf. Nach einer Minute geht das Pfeifen weg.');
    S.lass();
    S.kommt('rtw', [-86, -100.6], { aus: [-1, 0], bis: 'k8heim', arbeit: { wege: [[[-82, -101.6], [HEIN_SITZT[0] - 0.9, HEIN_SITZT[1] + 0.5]], [[-82, -102.4], [HEIN_SITZT[0] + 0.1, HEIN_SITZT[1] + 1.1]]], zu: HEIN_SITZT, tun: [['hocken', {}], ['buecken', { hoch: 0.5 }]], koffer: [HEIN_SITZT[0] - 0.4, HEIN_SITZT[1] + 1.4], ab: 'k8bericht' } });
    await S.sag('', 'Sirenen. Der Löschzug hält oben an der Speicherstraße, der Rettungswagen rollt bis auf den Kai. Feuerwehrleute mit Atemschutz tragen zwei Gasflaschen aus dem Schuppen. Sie sind heiß, aber heil.');
    await S.sag(HEIN, 'Die Kiste. Wo ist die Kiste?');
    await S.sag(KIM, 'Die halten Sie im Arm, Herr Albers.');
    await S.sag(HEIN, 'Dann ist es gut. Die Netze kann man kaufen. Das da nicht. Dreißig Jahre, Junge. Jede Nacht, die ich nicht schlafen konnte, habe ich aufgeschrieben, was im Hafen fährt. Damit mir beim nächsten Mal einer glauben muss.');
    await S.sag('', 'Er klappt den Deckel auf. Schulhefte, dicht an dicht, jedes mit einer Jahreszahl. Im obersten stehen drei Kreuze im Oktober. Neben jedem dasselbe: „Kutter ohne Licht. Kam aus dem alten Becken.“');
    karte(S, 'buch8');
    await S.sag(HEIN, 'Gestern habe ich laut am Kai gesagt, dass euer Geist aus dem Hafen kommt. Vor fünfzig Leuten. Heute brennt meine Hütte. Ich bin alt, aber rechnen kann ich noch.');
    S.flag('k8hilfe', true); S.uhr('12:45');
    S.notiz('Heins Hafenbuch: drei Nächte im Oktober, jedes Mal kam der Kutter ohne Licht aus dem alten Hafenbecken.');
    await S.sag(OTTO, 'Die Feuerwehr löscht, der Arzt kümmert sich. Und wir zwei machen jetzt unsere Arbeit, Kim. Wie fängt ein Schuppen am hellen Mittag an zu brennen? Und wer hat hingesehen, als alle zum Boot geschaut haben?');
    weiter8(S); S.speichern();
  },

  // ---------------------------------------------------------------- Die Ermittlung nach dem Feuer
  async kanister8(S) {
    S.tu('hocken', { hoch: 0.15 });
    await S.sag('', 'Hinter dem Schuppen, wo niemand hinschaut: ein roter Kanister, fünf Liter, leer. Er riecht scharf nach Benzin. Den Deckel hat jemand zwei Meter weiter ins Unkraut geworfen.');
    S.lass();
    if (!hatKarte(S, 'kanister8')) { karte(S, 'kanister8'); S.punkte(1, 'Die Brandursache gefunden'); S.notiz('Hinter dem Schuppen: ein leerer Benzinkanister. Das Feuer wurde gelegt.'); }
    if (!S.hat('k8deckel')) S.hinweis('Der Deckel passt in eine Spurentüte: Tasche (🎒) → Spurentüten → „Benutzen mit …“ → Kanister');
    weiter8(S); S.speichern();
  },
  async tuete_deckel8(S) {
    if (S.hat('k8deckel')) return;
    S.tu('hocken', { hoch: 0.1, beide: true });
    await S.sag('', 'Handschuhe an. Den Kanister rührst du nicht an, den holen die Brandermittler. Aber der Deckel liegt im nassen Unkraut, und es fängt an zu tröpfeln. Du hebst ihn mit zwei Fingern am Rand auf. Wer ihn abgeschraubt hat, hat ihn fest angefasst.');
    S.lass();
    S.flag('k8deckel', true); S.punkte(1, 'Den Deckel gesichert, bevor der Regen kommt');
    S.speichern();
  },
  async piet8(S) {
    if (!S.hat('k8brand')) return S.sag(PIET, 'Pst. Nicht so laut. Die Blasmusik reicht schon, da beißt heute kein Hering.');
    if (!S.hat('k8hilfe')) return S.sag(PIET, 'Da hinten brennt es, Junge! Was willst du bei mir?');
    if (hatKarte(S, 'angler8')) return S.sag(PIET, 'Gelbe Jacke, Fahrrad, etwas Rotes in der Hand. Mehr habe ich nicht. Und jetzt lass mich angeln.');
    await S.sag('', 'Ganz im Westen, wo der Kai aufhört, steht ein Mann an der Kaimauer, die Angel im Wasser, eine Thermoskanne neben sich. Er hat der ganzen Feier den Rücken zugedreht.');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Wie fragst du ihn?', [
        '„Haben Sie am Schuppen einen großen Mann gesehen, der hinkt?“',
        '„Sie stehen hier schon länger. Erzählen Sie mir einfach, was Sie heute Vormittag am Kai gesehen haben.“',
        '„Sie haben doch bestimmt gesehen, wer das Feuer gelegt hat!“',
      ]);
      if (a === 1) break;
      S.flag('k8piet_f');
      if (a === 0) await S.sag(OTTO, 'Jetzt hast du ihm die Antwort in den Mund gelegt. Wenn er Ja sagt, wissen wir nicht, ob er es gesehen hat oder ob er dir nur einen Gefallen tut. Frag offen.');
      else await S.sag(PIET, 'Ich? Ich habe gar nichts gesehen. Ich angle. Und Ärger will ich auch keinen.');
    }
    if (!S.hat('k8piet_f')) S.punkte(2, 'Offen gefragt, nichts vorgesagt');
    await S.sag(PIET, 'Seit acht stehe ich hier. Piet Janssen, vierzig Jahre Hafenschlepper. Viel war nicht. Um halb zwölf kam ein Mädchen mit dem Fahrrad, gelbe Regenjacke, die Kapuze auf. Bei dem Wetter! Das fand ich komisch.');
    await S.sag(PIET, 'Hat das Rad an den Schuppen gelehnt und ist dahinter gegangen, mit etwas Rotem in der Hand. Dann stand sie da. Bestimmt zwanzig Minuten. Hat immer wieder auf ihr Telefon geschaut.');
    await S.sag(PIET, 'Und wie drüben die Musik loslegt, steigt sie aufs Rad und fährt weg. Nicht schnell. Ganz gemütlich die Speicherstraße hoch. Ich habe noch gedacht: Die hat aber die Ruhe weg. Zwei Minuten später kam der Rauch.');
    karte(S, 'angler8');
    S.notiz('Angler Piet Janssen: Eine junge Frau in gelber Regenjacke wartete zwanzig Minuten hinter dem Schuppen. Als die Musik begann, fuhr sie mit dem Fahrrad weg. Dann kam der Rauch.');
    await S.sag(OTTO, 'Ein Mädchen mit Fahrrad. Nicht Hacke. Der Mann hat mehr Leute, als wir dachten, Kim.');
    weiter8(S); S.speichern();
  },
  async wendt8(S) {
    if (S.hat('k8bericht')) return S.sag(WENDT, 'Heute Nacht, Berger. Zweiundzwanzig Uhr am Boot. Und essen Sie vorher etwas.');
    await S.sag(WENDT, 'Berger. Ich höre, Sie haben einen Mann aus einem brennenden Schuppen gezogen. Das besprechen wir später, und zwar mit Kuchen. Jetzt will ich wissen, was das hier war.');
    let a;
    for (;;) {
      a = await S.wahl(WENDT, 'Ihre Einschätzung, Berger. Was ist hier passiert?', [
        'Ein Unglück. Geteertes Holz, Gasflaschen, ein Funke: So etwas brennt schnell.',
        'Brandstiftung, und zwar nach der Uhr: Der Kanister liegt hinter dem Schuppen, und die Täterin hat gewartet, bis die Musik spielte und die ganze Wache beim Boot stand.',
        'Rache. Einer der Fischer hat Hein gestern noch am Kragen gehabt.',
      ]);
      if (a === 1) break;
      S.flag('k8wendt_f');
      if (a === 0) await S.sag(WENDT, 'Und der Benzinkanister ist vom Himmel gefallen? Sie haben ihn doch selbst gefunden, Berger.');
      else await S.sag(WENDT, 'Mommsen stand die ganze Zeit drei Schritte neben Ihnen am Tau. Zwanzig Zeugen. Und Ihr Angler hat keinen Fischer gesehen, sondern ein Mädchen mit Fahrrad.');
    }
    if (!S.hat('k8wendt_f')) S.punkte(2, 'Dem Kommissar sauber berichtet');
    await S.sag(WENDT, 'So sehe ich es auch. Jemand kannte unseren Terminplan auf die Minute. Zwölf Uhr Musik. Das stand in keiner Zeitung, Berger. Das stand nur auf der Einladung.');
    await S.sag(OTTO, 'Und es brennt bei dem Mann, der gestern laut gesagt hat, woher der Kutter kommt. Das war keine Rache. Das war eine Warnung: Mund halten.');
    await S.sag(WENDT, 'Dann machen wir das Gegenteil. Albers’ Hefte gehen heute noch zu mir. Und Sie drei, Brandl, Berger und Carstens, schlafen jetzt. Um zweiundzwanzig Uhr gehört Ihnen das neue Boot. Wenn dieser Kutter aus dem alten Becken kommt, dann sitzen Sie heute Nacht davor.');
    S.flag('k8bericht', true); S.uhr('13:30');
    S.notiz('Wendt: Das Feuer war Brandstiftung nach der Uhr, als Warnung an Hein. Heute Nacht, 22 Uhr: Nachtwache auf dem Wasser mit dem neuen Boot.');
    S.speichern();
    return heim(S);
  },

  // ---------------------------------------------------------------- Abends zu Hause
  async fernseher(S) {
    if (!S.hat('k8heim')) return S.hinweis(S.hat('k8dienst') ? DIENST : FREI);
    if (S.hat('k8fertig')) return S.hinweis('Der Fernseher ist aus. Um zehn musst du am Boot sein.');
    await S.tu('zeigen', { dauer: 0.6 });
    await S.sag(NEWS, 'Möwenbrück. Bei der Übergabe eines Polizeibootes ist am Mittag am Fischerkai ein Netzschuppen abgebrannt. Ein junger Polizist rettete den Besitzer aus den Flammen. Die Polizei geht von Brandstiftung aus.');
    await S.sag('', 'Dann ist Dr. Kranz im Bild. Er steht vor dem verkohlten Schuppen, das silberne Haar ein wenig zerzaust, und sieht aufrichtig betroffen aus.');
    await S.sag(KRANZ, 'Herr Albers bekommt von meiner Stiftung einen neuen Schuppen, größer und schöner als der alte. Niemand in dieser Stadt soll Angst haben müssen. Dafür stehe ich.');
    await S.sag('', 'Er lächelt in die Kamera. Dein Handy summt. Eine Nachricht von Jule: Warst du das im Fernsehen??? Mama weint. Und wer ist der Mann mit den weißen Haaren? Der sieht nett aus.');
    S.tu('zeigen');
    await S.sag('', 'Du willst zurückschreiben: Ja, sehr nett. Dann siehst du noch einmal hin. Er hebt zum Abschied die Hand. Die linke. Den grauen Handschuh hat er auch vor der Kamera nicht ausgezogen.');
    await S.sag('', 'Du legst das Handy weg, ohne zu antworten, und weißt selbst nicht genau, warum.');
    S.flag('k8fertig', true);
    S.notiz('Abends im Fernsehen: Dr. Kranz verspricht Hein einen neuen Schuppen. Jule findet ihn nett.');
    S.flag('tagEnde'); weiter8(S); S.speichern();
    await S.ende('Ende von Kapitel 8: Feuer am alten Hafen', 'Heute ist niemand festgenommen worden, und niemand ist dir davongelaufen. Hein Albers lebt, und seine dreißig Jahre Hafenbuch liegen bei Wendt. Das Feuer hat eine junge Frau gelegt, pünktlich zur Musik. Wer hat ihr die Uhrzeit gesagt? Heute Nacht um zehn legt die „Seeschwalbe“ ab.', MAX_PUNKTE8, true);       // true = der letzte Tag, den es bisher gibt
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
    weiter8(S); S.speichern();
  },
  async mitSache(S, d) {
    const ziel = d && d.mit && d.mit[d.sache];
    if (ziel && AKT8[ziel]) return AKT8[ziel](S, d);
    return AKT7.mitSache(S, d);
  },

  // Alles andere hat an diesem Tag Pause
  async bett(S) { return S.hinweis(S.hat('k8fertig') ? 'Fortsetzung folgt.' : S.hat('k8heim') ? 'Noch nicht. Erst die Nachrichten.' : S.hat('k8dienst') ? DIENST : FREI); },
  async wecker(S) { return S.hinweis('Der Wecker ist aus.'); },
  async haustuer(S) { return S.hinweis(S.hat('k8heim') ? 'Bleib heute Abend zu Hause. Um zehn geht es wieder los.' : S.hat('k8dienst') ? DIENST : FREI); },
  async eingestiegen() {},
  async verstaerkung(S) { return S.hinweis('Die Leitstelle weiß Bescheid.'); },
};

// Feierabend: Die Geschichte springt nach Hause vor den Fernseher.
async function heim(S) {
  await S.sag('', 'Am Nachmittag liegst du zu Hause auf dem Sofa und kannst nicht schlafen. Deine Haare riechen nach Rauch, auch nach dem dritten Waschen. Um sechs gibst du es auf.');
  S.flag('k8heim', true);
  S.kleidung('zivil');
  S.stelleKim(SOFA[0], SOFA[1], Math.PI / 2);
  S.licht('abend'); S.uhr('18:00'); S.wetter();
  weiter8(S); S.speichern();
}

// Sätze, die nicht wörtlich in einem S.sag(…) stehen (tools/sprache.mjs holt sie hier ab).
export function tabellenSaetze8() {
  const liste = [];
  for (const t of TIPPS8) { liste.push([OTTO, t[1]]); liste.push([OTTO, t[2]]); }
  for (const [wer, vor, nach] of Object.values(LEUTE)) { liste.push([wer, vor]); liste.push([wer, nach]); }
  return liste;
}

export function funk8() { return []; }

export const ZONEN8 = [
  { id: 'zk8i', ort: 'stadt', x: INSEL.x, z: INSEL.z, r: 4.2, akt: 'z_insel8', wenn: 'k8runde', bis: 'k8insel' },
  { id: 'zk8p', ort: 'stadt', x: POSTEN[0], z: POSTEN[1], r: 2.2, akt: 'z_posten8', wenn: 'k8posten', bis: 'k8rede' },
  { id: 'zk8b', ort: 'stadt', x: LOESCH8.start[0], z: LOESCH8.start[1], r: 7, akt: 'z_brand8', wenn: 'k8brand', bis: 'k8da' },
];

// Dinge und Leute von Kapitel 8
export function k8Daten({ OTTO_LOOK, OTTO_SIEH }) {
  const SVEA_SPORT = { hemd: '#8c2938', hose: '#3a5a8a', haut: '#f0c8a0', haar: '#d8b878', modell: 'svea3_sport', art: 'polizei' };
  const SVEA_DIENST = { hemd: '#2a3550', hose: '#2a3040', haut: '#f0c8a0', haar: '#d8b878', modell: 'svea4_dienst', art: 'polizei' };
  const SVEA_SIEH = 'Svea Carstens. Blonder Pferdeschwanz, Laufschuhe, und ein Blick, als hätte sie schon drei Kilometer hinter sich.';
  const POLIZEI = { hemd: '#1f2f4a', hose: '#1f2a3a', haut: '#f0c8a0', haar: '#1e1a17' };
  const HEIN_LOOK = { hemd: '#27384f', hose: '#2a2a2a', haut: '#d8a880', haar: '#cfcfcf', muetze: '#1f2f4a', modell: 'p6', art: 'mann' };
  const WENDT_LOOK = { hemd: '#5a5f66', hose: '#2a2a2e', haut: '#f0c8a0', haar: '#3a3a3a', modell: 'wendt2', art: 'polizei' };
  const M = (id, x, z, h, name, akt, look, sieh, mehr = {}) => ({ id, x, z, h, name, akt, nah: 2.6, wenn: 'k8dienst', bis: 'k8heim', look, sieh, ...mehr });
  const gast = (modell, art, hemd, mehr = {}) => ({ hemd, hose: '#2a3040', haut: '#f0c8a0', haar: '#8a7a6a', modell, art, ...mehr });
  const GITTER = [['absperrgitter', -1.3, 0, 0], ['absperrgitter', 1.3, 0, 0]];
  const dinge = [
    { id: 'k8_boot', x: BOOT[0], z: BOOT[1], h: BOOT[2], y: -1.45, art: 'kutter', polizei: true, schwimmt: true, name: 'Polizeiboot „Seeschwalbe“', akt: 'boot8', verb: 'sieh', nah: 7, wenn: 'k8dienst', bis: 'k8heim' },
    { id: 'tide', x: HEIN_KUTTER[0], z: HEIN_KUTTER[1], h: HEIN_KUTTER[2], y: -1.45, art: 'kutter', wenn: 'k8', schwimmt: true },
    { id: 'k8_schuppen', x: SCHUPPEN[0], z: SCHUPPEN[1], art: 'schuppen', fest: [5, 3.6], name: 'Heins Netzschuppen', akt: 'schuppen8', nah: 4.6, wenn: 'k8dienst', bis: 'k8raus', vor: [TUER[0], TUER[1] + 1.6] },
    { id: 'k8_schuppen', x: SCHUPPEN[0], z: SCHUPPEN[1], art: 'schuppen', verkohlt: true, fest: [5, 3.6], name: 'Heins Netzschuppen', akt: 'schuppen8', verb: 'sieh', nah: 4.6, wenn: 'k8raus', vor: [TUER[0], TUER[1] + 1.6] },
    { id: 'k8_kanister', x: KANISTER[0], z: KANISTER[1], name: 'Etwas Rotes hinter dem Schuppen', art: 'spur', akt: 'kanister8', verb: 'sieh', wenn: 'k8hilfe', bis: 'k8heim', nah: 2.4,
      zeig: [0, 0.2, 0, 0.3, 0.4, 0.2, '#c22a22'], mit: { tuete: 'tuete_deckel8' } },
    { id: 'k8_sitz', x: HEIN_SITZT[0], z: HEIN_SITZT[1], art: 'stapel', teile: [['kiste_holz', 0, 0, 0, 0.6]], wenn: 'k8dienst', bis: 'k8heim' },
    { id: 'k8_g1', x: BOOT[0] - 6, z: -110.6, art: 'stapel', teile: GITTER, wenn: 'k8dienst', bis: 'k8heim' },
    { id: 'k8_g2', x: BOOT[0] + 6.5, z: -110.6, art: 'stapel', teile: GITTER, wenn: 'k8dienst', bis: 'k8heim' },
  ];
  const leute = [
    // Am großen Teich
    { id: 'svea8', x: SVEA_STEG[0], z: SVEA_STEG[1], h: 2.2, name: 'Svea Carstens', akt: 'svea8', nah: 3, wenn: 'k8', bis: 'k8insel', look: SVEA_SPORT, sieh: SVEA_SIEH },
    { id: 'svea8', x: SVEA_BANK[0], z: SVEA_BANK[1], h: 0.8, name: 'Svea Carstens', akt: 'svea8', nah: 3, wenn: 'k8insel', bis: 'k8dienst', look: SVEA_SPORT, sieh: SVEA_SIEH },
    // Im Dienst am Kai
    { id: 'otto', folgt: true, name: 'Otto Brandl', akt: 'otto', sieh: OTTO_SIEH, wenn: 'k8dienst', bis: 'k8heim', look: OTTO_LOOK },
    M('selin8', BOOT[0] - 2.2, -108.8, 0, 'Selin Aydin (Leiterin der Wache)', 'selin8', { ...POLIZEI, muetze: null, modell: 'selin', art: 'frau' }, 'Selin Aydin, kerzengerade wie immer. Heute trägt sie die Jacke mit den goldenen Knöpfen.'),
    M('kranz8', BOOT[0], -109, 0, 'Herr im dunklen Anzug', 'kranz8', { hemd: '#1c2740', hose: '#1c2740', haut: '#f0c8a0', haar: '#d8d8dc', modell: 'bruns', art: 'mann', toenen: { suit: '=#1c2740' } },
      'Ein schlanker Herr um die sechzig mit silbernem Haar. Dunkler Anzug, blank geputzte Schuhe. An der linken Hand trägt er einen dünnen grauen Lederhandschuh.'),
    M('dassel8', BOOT[0] + 1.6, -110.2, 0.3, 'Mann mit Aktentasche', 'dassel8', { hemd: '#8a8d92', hose: '#8a8d92', haut: '#f0c8a0', haar: '#4a4038', modell: 'p4', art: 'mann', toenen: { suit: '=#8a8d92' } },
      'Ein schmaler Mann im grauen Anzug. Aktentasche unter dem Arm, ein kleines schwarzes Heft in der Hand. Er sieht ständig auf die Uhr.'),
    M('fenja8', BOOT[0] + 4.6, -105.4, -2.4, 'Fenja Rohde (Reporterin)', 'fenja8', { hemd: '#c9772e', hose: '#2a3a5a', haut: '#f0c8a0', haar: '#a03a2a', modell: 'p7', art: 'frau', toenen: { ponytail: '#e0602c', eyebrow: '#c0603a', casualsuit: '#ffc890' } },
      'Fenja Rohde vom Möwenbrücker Kurier. Rote Haare, Kamera um den Hals, Block in der Hand.'),
    M('svea8d', -113.2, -104.2, -2.2, 'Svea Carstens', 'svea8dienst', SVEA_DIENST, 'Svea in Uniform, die Mütze gerade. Vor zwei Stunden saß sie noch neben dir auf einer Bank und hat Enten geärgert.'),
    M('ben8', -111.4, -105.6, -2.4, 'Ben Okafor', 'ben8', { ...POLIZEI, haut: '#8a5a3a', modell: 'pol3', art: 'mann', weste: true }, 'Ben Okafor von Möwe 9. Er betrachtet das neue Boot wie ein Kind das Schaufenster vom Spielzeugladen.'),
    M('k8_tjark', -127.6, -104.4, 0.3, 'Tjark Mommsen', 'leute8', gast('p2', 'mann', '#c9a227'), 'Tjark Mommsen im Sonntagshemd. Es spannt über den Schultern.'),
    M('k8_okka', -122.4, -103.6, 0.1, 'Okka Heeren', 'leute8', gast('p3', 'frau', '#3f6f8a'), 'Okka Heeren, die Arme verschränkt. Sie klatscht nicht mit.'),
    M('k8_gesche', -119.8, -102.6, -0.2, 'Gesche (Fischbrötchen)', 'leute8', gast('p5', 'frau', '#d8d2c0'), 'Gesche mit einem Tablett voller Fischbrötchen. Heute zahlt die Stiftung.'),
    { id: 'momme8', x: -80.5, z: -103.8, h: 1.4, name: 'Momme (Lehrling)', nah: 2.6, wenn: 'k8brand', bis: 'k8heim', look: gast('w3', 'mann', '#b0522a', { haar: '#8a4a2a' }), sieh: 'Momme, der Lehrling von Okka. Er hat Ruß im Gesicht und zittert.' },
    M('piet8', PIET_PLATZ[0], PIET_PLATZ[1], Math.PI, 'Angler', 'piet8', gast('w1', 'mann', '#4a5a3a', { haar: '#9a9a9a', muetze: '#3a4a2a' }), 'Ein Angler an der Kaimauer, ganz am westlichen Ende. Eine Rute, eine Thermoskanne, und der Feier dreht er den Rücken zu.'),
    { id: 'hein8', x: HEIN_SITZT[0], z: HEIN_SITZT[1], h: 0.6, name: 'Hein Albers', akt: 'hein8', nah: 2.8, wenn: 'k8raus', bis: 'k8heim', look: { ...HEIN_LOOK, muetze: null, arbeit: 'ruhe', sitzHoch: 0.55 },       // er sitzt auf der Holzkiste k8_sitz
      sieh: 'Hein Albers. Das Gesicht schwarz vom Ruß, die Mütze weg, die Augenbrauen angesengt. Er hält eine verbeulte Blechkiste im Arm wie ein kleines Kind.' },
    { id: 'wendt8', x: WENDT_PLATZ[0], z: WENDT_PLATZ[1], h: -0.4, name: 'Kommissar Wendt', akt: 'wendt8', nah: 2.8, wenn: 'h_brand8', bis: 'k8heim', look: WENDT_LOOK, sieh: 'Kommissar Wendt im grauen Mantel. Er sieht den Schuppen an, dann den Kai, dann dich.' },
  ];
  return { dinge, leute, deko: [] };
}

// Für main.js: Wo brennt es, und was sagt der Merker-Stand dazu? 1 = lodert, 0.25 = nur noch Rauch aus dem Dach, 0 = aus.
export const BRAND8 = { herde: LOESCH8.herde, dach: [SCHUPPEN[0], SCHUPPEN[1]], wind: LOESCH8.wind,
  stand: f => (!f.k8brand || f.k8heim ? 0 : f.k8hilfe ? 0.12 : f.k8aus ? 0.25 : 1) };

// ------------------------------------------------------------------------------------------------
// Ein Durchlauf zum Prüfen (tools/story.mjs), wie in den anderen Kapiteln.
// ------------------------------------------------------------------------------------------------
export const DURCHLAUF8 = [
  ['bett', null, [], true], ['fernseher', null, [], true],
  ['svea8', 'svea8', [1]], ['svea8', 'svea8', [], true], ['z_insel8', null, [2, 1], false, { zone: 'zk8i' }],
  ['otto', null, []], ['kranz8', 'kranz8', []], ['dassel8', 'dassel8', []], ['fenja8', 'fenja8', []], ['boot8', 'k8_boot', []], ['leute8', 'k8_okka', []], ['svea8dienst', 'svea8d', []], ['ben8', 'ben8', []], ['piet8', 'piet8', [], true],
  ['schuppen8', 'k8_schuppen', []], ['selin8', 'selin8', []], ['otto', null, []], ['otto', null, []],
  ['z_posten8', null, [0, 2, 1], false, { zone: 'zk8p' }], ['leute8', 'k8_tjark', []], ['piet8', 'piet8', [], true], ['schuppen8', 'k8_schuppen', [], true],
  ['z_brand8', null, [0, 2, 1], false, { zone: 'zk8b' }],
  ['schuppen8', 'k8_schuppen', [0, 2, 1]], ['hein8', 'hein8', [0, 2, 1]], ['hein8', 'hein8', []], ['otto', null, []], ['otto', null, []],
  ['kanister8', 'k8_kanister', []], ['mitSache', 'k8_kanister', [], false, { sache: 'tuete' }],
  ['kombiniere', null, [], true, { a: 'kanister8', b: 'handschuh8' }], ['piet8', 'piet8', [0, 2, 1]], ['piet8', 'piet8', []],
  ['kombiniere', null, [], true, { a: 'angler8', b: 'hacke7' }], ['kombiniere', null, [], false, { a: 'kanister8', b: 'angler8' }],
  ['schuppen8', 'k8_schuppen', []], ['wendt8', 'wendt8', [0, 2, 1]], ['bett', null, [], true], ['fernseher', null, []],
];
export const BESTE8 = { z_posten8: [[1]], z_brand8: [[1]], 'schuppen8:k8_schuppen': [[], [1], []], 'hein8:hein8': [[1], []], 'piet8:piet8': [[1], []], 'wendt8:wendt8': [[1]] };
