// Blaulicht über Möwenbrück – Kapitel 6 „Die Nacht am Kai“ (Dienstag, 13. Oktober, 22:40 Uhr). Hier beginnt Fall 2 „Der Geisterkutter“.
//
// Dieser Tag fängt mittendrin an: kein Wecker, kein Umziehen. Kim steht schon in Zivil im Nebel am Kai.
// Wie die anderen Kapitel kennt diese Datei keine Grafik, sie spricht nur über das Werkzeug "S" mit dem Spiel.
// Alle Aktionen hier gelten nur, wenn der Merker 'k6' gesetzt ist (story.js hängt sie davor).
//
// Der Weg durch das Kapitel:
//   Kai: Svea ist da, Otto sitzt in Kims Auto um die Ecke, Ben im zweiten Wagen an der Ostseite.
//   Versteck: Kim sucht sich selbst eines aus (antippen): Laterne = schlecht, Fässer = kein Blick aufs Wasser, Fischkisten = gut.
//   Ein Transporter ohne Licht kommt. Der Große und ein junger Fahrer laden Kisten aus.
//   Schleichen (js/schleichen.js): von Deckung zu Deckung bis nah heran. Unterwegs drei Dinge sehen und hören.
//   Ein Kutter gleitet ohne Licht aus dem Nebel. Der Große entkommt an Bord, der Fahrer mit dem Transporter.
//   Verfolgung mit Kims eigenem Auto und Magnetblaulicht (JAGD6), dann zu Fuß (MALTE_HATZ), Festnahme.
//   Malte Voss: „Da war keiner am Steuer!“ Und im Hafen fehlt in dieser Nacht nur ein einziger Kutter: der von Hein Albers.

import { OTTO, KIM, FUNK, HINWEISE, karte, hatKarte, haken } from './kapitel2.js';
import { AKT5, weiter5 } from './kapitel5.js';

const SVEA = 'Svea Carstens', BEN = 'Ben Okafor', MALTE = 'Malte Voss', GROSS = 'Der Große';

// Die Sorgfalts-Punkte, die man in diesem Kapitel höchstens bekommen kann (tools/story.mjs rechnet nach).
export const MAX_PUNKTE6 = 21;
export const SACHEN6 = {};

// ------------------------------------------------------------------------------------------------
// Wo ist was? (Stadt-Maße: x nach Osten, z nach Süden. Die Kaimauer ist bei z = -112, dahinter ist Wasser.)
// ------------------------------------------------------------------------------------------------
const KIM_START = [-130, -101.5], SVEA_START = [-128.2, -102.6];
export const KIMS_AUTO = [-90, -84, 0];                        // um die Ecke vom Lagerhaus, die Nase nach Süden
const TRANSPORTER = [-69, -106.4, -Math.PI / 2];               // so steht er am Liegeplatz, die Nase nach Westen
const KUTTER = [-74, -114.7, Math.PI / 2];                     // so liegt der Graureiher an der Kaimauer
// Die Anfahrt des Transporters und der Weg des Kutters aus dem Nebel (S.faehrt)
const VAN_WEG = [[30, -104], [-20, -104], [-52, -104.4], [-61, -106], [TRANSPORTER[0], TRANSPORTER[1]]];
const KUTTER_WEG = [[-176, -205], [-132, -156], [-101, -121], [-86, -115.2], [KUTTER[0], KUTTER[1]]];

// Die Verstecke: Diese drei Stellen kann man am Anfang antippen.
const LATERNE = [-125, -98.6], FAESSER = [-107, -97.4], KISTEN = [-108, -108.7];
// Die Deckung zum Schleichen: [x, z, Halbmesser]. Aus dieser Liste werden auch die Kisten und Fässer gebaut (k6Daten).
export const DECKUNG = [[KISTEN[0], KISTEN[1], 1.1], [-101, -102, 1.2], [-94.5, -108.6, 1.1], [-89, -101.4, 1.2], [-83.5, -108.8, 1.2]];

// Schleichen: der Große passt auf und geht zwischen drei Plätzen hin und her.
export const SCHLEICH6 = {
  waechter: 'gross6', start: [-109.7, -108.7], feld: [-116, -111.2, -80.5, -96],
  plaetze: [[-76, -105, -Math.PI / 2, 5], [-74.5, -109.6, Math.PI, 5], [-72.4, -103.2, -Math.PI / 2, 4]],
  deckung: DECKUNG,
  stellen: [
    { id: 'wagen6', x: -96.3, z: -108.6, r: 1.3, sek: 2, text: 'Das Kennzeichen vom Transporter' },
    { id: 'kiste6', x: -90.9, z: -101.4, r: 1.3, sek: 2, text: 'Das Zeichen auf den Kisten' },
    { id: 'telefon6', x: -85.4, z: -108.8, r: 1.3, sek: 3, text: 'Was der Große am Telefon sagt' },
  ],
};

// Die Verfolgung mit dem Auto: vom Kai durch die Altstadt, über den Wallring und die Südallee, bis der Transporter am Stadtpark gegen einen Baum rutscht.
export const JAGD6 = { start: [TRANSPORTER[0], TRANSPORTER[1]], erst: [-80, -104], ziel: [2, 452], crash: [7.0, 462.9, 0.43], fern: 62, wartet: 95 };
// Und zu Fuß: eine Runde über die dunkle Wiese am Rand vom Stadtpark (tools/hatz.mjs prüft, dass der Weg frei ist).
export const MALTE_HATZ = {
  weg: [[13, 458], [26, 456], [40, 456], [51, 459], [54, 467], [52, 479], [42, 481], [29, 480.5], [21, 474.5], [13, 470]],
  tempo: 5.0, tempoMin: 3.7, muede: 0.035, griff: 'stoss', zeit: 75, orden: 'beine6',
  sperren: [[54, 467], [21, 474.5]], anfahrt: { ziel: [18, 446.5], aus: [1, 0], bis: 'k6ganzfertig' },
};

// ------------------------------------------------------------------------------------------------
// Neue Hinweis-Karten für die Fallakte
// ------------------------------------------------------------------------------------------------
Object.assign(HINWEISE, {
  wagen6: { titel: 'Kennzeichen des Transporters', text: 'MÖ-LK 207. Die Buchstaben kleben schief auf dem Schild. Darunter steckt ein zweites Kennzeichen.' },
  kiste6: { titel: 'Zeichen auf den Kisten', text: 'In das Holz ist ein Vogel eingebrannt, mit weiten, schmalen Flügeln. Eine Elster ist das nicht.' },
  telefon6: { titel: 'Das Telefonat des Großen', text: 'Er sagte: „Punkt elf. Nein, von uns fährt keiner mit.“ Wer bringt dann den Kutter weg?' },
  steuer6: { titel: 'Niemand am Steuer', text: 'Malte Voss schwört: Auf dem Graureiher stand niemand am Steuer. Der Kutter kam allein aus dem Nebel und fuhr allein wieder weg.' },
  liege6: { titel: 'Der leere Liegeplatz', text: 'In dieser Nacht fehlt im Hafen von Möwenbrück nur ein einziger Kutter. Er gehört dem Fischer Hein Albers.' },
});

// Die Fallakte an Tag 6
export function akte6(S) {
  const fragen = [
    ['Ein Versteck am Kai finden', S.hat('k6versteck')],
    ['Was lädt der Große nachts am Kai aus?', S.hat('k6nah')],
    ['Den Fahrer des Transporters fassen', S.hat('k6gefasst')],
    ['Wer steuert den Graureiher?', false],
    ['Wo war Hein Albers in dieser Nacht?', false],
  ].slice(0, S.hat('k6fertig') ? 5 : S.hat('k6flucht') ? 4 : 3).map(([text, fertig]) => ({ text, fertig }));
  const karten = Object.keys(HINWEISE).filter(id => hatKarte(S, id)).map(id => ({ id, ...HINWEISE[id] }));
  return { fall: 'Fall 2 „Der Geisterkutter“ – Tag 6: die Nacht am Kai', fragen, karten };
}

// Was ist als Nächstes dran? (Das Ziel oben im Bild.) Vor Kapitel 6 gilt weiter das Ziel von Tag 5.
export function weiter6(S) {
  if (!S.hat('k6')) return weiter5(S);
  if (S.hat('k6ganzfertig')) return S.ziel('Tag 6 geschafft! Fortsetzung folgt: Morgengrauen an der Mole', null);
  if (S.hat('k6flucht')) return S.ziel(S.hat('k6los') ? 'Verfolge den Transporter – mit Blaulicht und Sirene!' : 'Lauf zu deinem Auto! Es steht um die Ecke vom Lagerhaus', S.hat('k6los') ? null : ['stadt', KIMS_AUTO[0], KIMS_AUTO[1]]);
  S.ziel('Such dir am Kai ein gutes Versteck', null);
}
haken.weiter = weiter6;

// ------------------------------------------------------------------------------------------------
// Der Anfang: gleich mitten in der Nacht am Kai. (Kommt nach dem Schluss-Bildschirm von Tag 5 – oder beim Laden eines Stands von dort.)
// ------------------------------------------------------------------------------------------------
export async function beginn(S) {
  if (S.hat('k6')) return;
  S.flag('k6', true);
  S.kleidung('zivil');       // mit den Sachen wechselt auch das Auto: Kim fährt in Zivil ihr eigenes
  S.gib('funk'); S.gib('handschellen'); S.gib('notizbuch'); S.gib('privatschluessel');
  S.stelleKim(KIM_START[0], KIM_START[1], Math.PI / 2); S.stelleAuto(...KIMS_AUTO);
  S.licht('nacht'); S.uhr('22:40'); S.wetter(undefined, true);
  await S.sag('', 'Kapitel 6 – Die Nacht am Kai');
  await S.sag('', 'Dienstag, 22:40 Uhr. Der Nebel ist so dicht, dass der Hafen nur noch aus Geräuschen besteht: Wasser, das gegen Holz schlägt. Eine Kette. Irgendwo ein Nebelhorn.');
  S.tu('trinken', { wer: 'svea6' });
  await S.sag(SVEA, 'Kaffee? Er ist schwarz wie die Nacht und ungefähr genauso kalt.');
  await S.sag(OTTO, 'Leise, alle miteinander. Ich sitze in Kims Auto, um die Ecke vom Lagerhaus. In meine Zivilhose passe ich seit 1994 nicht mehr, also bleibe ich lieber drin.');
  await S.sag(BEN, 'Möwe 9 steht im Osten am Kai. Wenn einer dort hinauswill, kommt er an mir nicht vorbei.');
  await S.sag(SVEA, 'Ich gehe hinüber zum Rostigen Anker, der hat dienstags zu. Dann haben wir den Liegeplatz von zwei Seiten. Such dir ein Versteck, Kim. Und bleib unten.');
  S.fuehre('svea6', [[-120, -101.5], [-104, -99.8], [-90, -98.5], [-76, -98.8], [-61.5, -98.4]], { tempo: 3.2 });
  weiter6(S);
  S.speichern();
}

// Ein gespeichertes Spiel wird geladen. Gespeichert wird am Anfang, wenn der Transporter flieht, und am Ende.
export function lage6(S) {
  if (S.hat('k6gefasst')) return;
  for (const m of ['k6raus', 'k6jagdFertig', 'k6los']) S.vergiss(m);
  if (!S.hat('k6flucht')) return;
  S.flag('k6weg'); S.stelleAuto(...KIMS_AUTO); S.stelleKim(-86, -98, 0); weiter6(S);       // die Verfolgung beginnt noch einmal am Kai
}

// Das ganze Stück vom Versteck bis zur Flucht läuft in einem Zug. (Wer mittendrin aufhört, sucht sich beim nächsten Mal wieder ein Versteck.)
async function lauern(S) {
  S.flag('k6versteck', true);
  S.ziel('Bleib unten und beobachte den Liegeplatz', null);
  await S.geh(SCHLEICH6.start[0], SCHLEICH6.start[1], Math.PI / 2);
  S.tu('hocken', { hoch: 0.5 });
  S.uhr('22:55');
  await S.sag('', 'Du kauerst dich hinter die Fischkisten. Der Nebel kriecht über die Kaimauer. Es riecht nach Salz und altem Fisch.');
  await S.sag(OTTO, 'Weißt du, was ich an Nebel mag, Kim? Nichts.');
  // Der Transporter kommt wirklich angerollt
  S.flag('k6wagen', true);
  const kommt = S.faehrt('van6', VAN_WEG, { tempo: 8 });
  await S.sag(BEN, 'Achtung, da rollt etwas an mir vorbei. Ein Transporter, dunkel. Er hat das Licht aus!');
  await kommt;
  S.klang('tuer');
  S.flag('k6da', true);
  await S.sag('', 'Zwei Männer steigen aus. Der eine ist jung und schaut sich dauernd um. Der andere ist groß wie eine Tür, trägt eine Lederjacke und zieht das rechte Bein nach.');
  await S.sag(KIM, 'Das ist er. Der Große.');
  let a;
  for (;;) {
    a = await S.wahl(OTTO, 'Von hier hinten beweist das gar nichts, Kim. Was hast du vor?', [
      'Ich renne hin und nehme beide fest.',
      'Ich schleiche mich näher heran, von Deckung zu Deckung, und sammle Beweise.',
      'Ich leuchte mit dem Handy hinüber, damit wir mehr sehen.',
    ]);
    if (a === 1) break;
    S.flag('k6plan_f');
    if (a === 0) await S.sag(OTTO, 'Wofür? Fürs Kistentragen? Das ist nicht verboten. Wir müssen wissen, was sie tun. Und für wen.');
    else await S.sag(SVEA, 'Bitte nicht. Ein Licht im Nebel sieht man bis Dänemark.');
  }
  if (!S.hat('k6plan_f')) S.punkte(2, 'Erst Beweise, dann zugreifen');
  await S.sag(OTTO, 'Gut. Der Große hat eine Lampe. Schaut er zu dir, duckst du dich hinter etwas. Schaut er weg, gehst du weiter. Und keine Heldentaten.');
  S.lass();
  S.ziel('Schleich dich an! Bleib hinter Kisten und Fässern', null);
  const erg = await S.schleich(SCHLEICH6);
  for (const id of erg.beweise) karte(S, id);
  if (erg.beweise.length) S.punkte(erg.beweise.length, erg.beweise.length === 1 ? 'Einen Beweis gesammelt' : erg.beweise.length + ' Beweise gesammelt');
  if (!erg.entdeckt) { S.punkte(2, 'Unbemerkt angeschlichen'); S.orden('schatten6'); }
  if (erg.beweise.length === SCHLEICH6.stellen.length) S.orden('nase6');
  S.flag('k6nah');
  return kutter(S);
}

async function kutter(S) {
  S.ziel('Bleib in Deckung', null);
  S.tu('hocken', { hoch: 0.5, zu: 'gross6' });
  S.uhr('23:00');
  await S.sag(GROSS, 'Punkt elf. Nein, Chef. Von uns fährt keiner mit. Genau wie Sie gesagt haben.');
  S.flag('k6kutter', true);
  S.klang('nebelhorn');
  const kommt = S.faehrt('graureiher', KUTTER_WEG, { tempo: 6.5, sanft: true, zeig: true });
  await S.sag('', 'Draußen im Nebel wächst ein Schatten. Kein Licht. Kein Ruf. Nur ein leises Tuckern, immer im gleichen Takt, wie von einer Uhr.');
  await kommt;
  await S.sag('', 'Der Kutter legt sich an die Kaimauer, sanft wie eine Katze. Am Bug steht: Graureiher. An Deck ist niemand zu sehen.');
  await S.sag(SVEA, 'Kim? Siehst du jemanden im Steuerhaus? Ich sehe keinen.');
  S.flag('k6geladen', true); S.klang('rumms');
  await S.sag('', 'Kiste um Kiste verschwindet über die Bordwand. Gleich sind sie fertig.');
  let a;
  for (;;) {
    a = await S.wahl(KIM, 'Jetzt oder nie. Was tust du?', [
      'Allein auf den Kutter springen und mich an Deck verstecken',
      'Über Funk das Zeichen geben, dann aufstehen: „Polizei! Hände hoch!“',
      'Warten, bis der Kutter wieder weg ist',
    ]);
    if (a === 1) break;
    S.flag('k6zugriff_f');
    if (a === 0) await S.sag(OTTO, 'Allein auf ein fremdes Schiff, im Nebel, und keiner weiß, wohin es fährt? Kommt nicht infrage, Kim.');
    else await S.sag(SVEA, 'Dann fahren die Beweise mit weg! Kim, wir müssen jetzt etwas tun!');
  }
  if (!S.hat('k6zugriff_f')) S.punkte(2, 'Gemeinsam zugegriffen');
  S.lass(); S.zeig('rufen');
  // Der Große flieht an Bord – man sieht es
  const flieht = (async () => {
    await S.fuehre('gross6', [[-77.6, -111.3]], { tempo: 3.1 });
    await S.springt('gross6', 'graureiher', [1.2, 2.6, -3.9]);
  })();
  S.fuehre('malte6', [[-66.2, -108.6], [-65.6, -104.4], [-69.8, -104.4]], { tempo: 4.4 });
  S.fuehre('svea6', [[-62, -103], [-58, -109], [-56, -113.5], [-56, -146]], { tempo: 4.6 });
  await S.sag(GROSS, 'Polizei! Weg hier, Junge! Jeder für sich!');
  await flieht;
  S.faehrt('graureiher', [...KUTTER_WEG].reverse(), { tempo: 7, rueck: true }).then(() => S.flag('k6weg', true));       // im Nebel verschwunden
  await S.sag('', 'Der Kutter fährt rückwärts los, bevor jemand am Steuer steht. Der Große klammert sich an die Reling und lacht. Dann schluckt ihn der Nebel.');
  await S.sag(SVEA, 'Ich laufe den Steg hinaus! Kim, der andere! Er haut mit dem Transporter ab!');
  S.flag('k6flucht', true);
  S.klang('quietschen');
  weiter6(S);
  S.speichern();
}

// ------------------------------------------------------------------------------------------------
// Alle Stellen von Kapitel 6
// ------------------------------------------------------------------------------------------------
// Möwe 12 fährt zum Rand vom Stadtpark, dort endet die Verfolgung
const m12kommt = S => S.kommt('streife', MALTE_HATZ.anfahrt.ziel, { ...MALTE_HATZ.anfahrt, zu: [[17, 452], [21, 451]] });
const NACHT = 'Nicht jetzt. Heute Nacht zählt nur der Kai.';
export const AKT6 = {
  async k6_laterne(S) {
    S.flag('k6vers_f');
    await S.geh(LATERNE[0], LATERNE[1] - 0.8, Math.PI / 2);
    await S.sag(OTTO, 'Kim, ich sehe dich von hier aus. Du stehst im Licht wie ein Sänger auf der Bühne. Such dir etwas Dunkles.');
  },
  async k6_faesser(S) {
    S.flag('k6vers_f');
    await S.geh(FAESSER[0] - 1.6, FAESSER[1] + 0.2, Math.PI / 2);
    S.tu('hocken', { hoch: 0.5 });
    await S.sag('', 'Dunkel ist es hier. Aber zwischen dir und dem Wasser steht der ganze Stapel. Den Liegeplatz siehst du nicht.');
    await S.sag(SVEA, 'Näher ans Wasser, Kim. Wenn ein Kutter kommt, willst du ihn doch sehen.');
  },
  async k6_kisten(S) {
    if (S.hat('k6wagen')) return;
    if (!S.hat('k6vers_f')) S.punkte(2, 'Gleich das beste Versteck gefunden');
    return lauern(S);
  },
  async svea6(S) { return S.sag(SVEA, 'Such dir ein Versteck, Kim. Dunkel muss es sein, und du musst das Wasser sehen.'); },
  async otto6(S) { return S.sag(OTTO, 'Hein Albers. Den Namen habe ich lange nicht mehr laut gesagt.'); },
  async van6(S) { return S.hinweis('Der Transporter vom Großen.'); },

  // ---------------------------------------------------------------- Verfolgung mit dem eigenen Auto
  async eingestiegen(S) {
    if (!S.hat('k6flucht') || S.hat('k6los') || S.hat('k6jagdFertig')) return;
    S.flag('k6los'); S.flag('k6magnet', true);
    S.klang('schloss'); S.blaulichtAn(2);
    await S.sag(OTTO, 'Fenster runter! So. Das Magnetblaulicht aus meinem alten Zivilwagen, seit 1994 nicht benutzt. Und jetzt fahr, Kim! Dranbleiben, nicht rammen!');
    weiter6(S);
  },
  async verstaerkung(S) {
    if (S.hat('verst_k6')) return S.sag(FUNK, 'Möwe 12 ist schon unterwegs, Möwe 14.');
    await S.sag(KIM, 'Möwe 14 an alle: Wir verfolgen einen dunklen Transporter vom Kai nach Süden. Wir brauchen Verstärkung!');
    await S.sag(FUNK, 'Möwe 12 kommt euch entgegen, Möwe 14. Passt auf euch auf, bei dem Nebel.');
    S.flag('verst_k6'); S.punkte(1, 'Verstärkung gerufen');
    m12kommt(S);       // sie fahren gleich los, dann sind sie da, wenn der Junge zu Fuß wegrennt
  },
  async k6jagd_ende(S) {
    if (S.hat('k6jagdFertig')) return;
    S.flag('k6jagdFertig');
    if (S.hat('verst_k6') && !S.streifeDa(600)) m12kommt(S);
    await S.sag('', 'Am Ende der Südallee ist die Straße zu Ende, der Transporter aber noch nicht. Er schießt über den Bordstein und bleibt an einem Baum hängen. Unter der Haube zischt es.');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Im Transporter bewegt sich etwas. Wie gehst du vor?', [
        'Sofort hinlaufen und die Tür aufreißen',
        'Scheinwerfer auf den Wagen, hinter der offenen Tür bleiben: „Polizei! Langsam aussteigen!“',
        'Im Auto sitzen bleiben und abwarten, bis er aufgibt',
      ]);
      if (a === 1) break;
      S.flag('k6stopp_f');
      if (a === 0) await S.sag(OTTO, 'Und wenn da noch einer drinsitzt? Erst Deckung, dann Licht, dann reden. In der Reihenfolge.');
      else await S.sag(OTTO, 'Der gibt nicht auf, der sucht den Türgriff. Raus mit uns, aber mit Köpfchen.');
    }
    if (!S.hat('k6stopp_f')) S.punkte(2, 'Mit Deckung angehalten');
    S.auto(false); S.klang('tuer'); S.schau(JAGD6.crash[0], JAGD6.crash[1]);
    S.flag('k6raus', true);       // Malte springt heraus, Otto steigt neben dir aus
    S.renn('malte6b', MALTE_HATZ);
    await S.sag(OTTO, 'Er türmt über die Wiese! Lauf, Kim! Meine Knie und ich nehmen den Transporter!');
    let wie;
    for (;;) {
      S.ziel('Fang den Fahrer! Lauf ihm nach', null);
      wie = await S.verfolge('malte6b', MALTE_HATZ);
      if (wie) break;
      await S.sag(OTTO, 'Er ist im Nebel verschwunden. Nein, warte. Da ist er wieder, am Transporter! Der hat sich verlaufen. Noch einmal, Kim!');
    }
    for (;;) {
      a = await S.wahl(KIM, wie === 'gestellt' ? 'Er steht zwischen dir und Möwe 12 und hebt die Hände. Und jetzt?' : 'Er liegt im nassen Gras und japst nach Luft. Und jetzt?', [
        'Handschellen, abtasten, Rechte erklären: „Sie sind vorläufig festgenommen.“',
        'Ihn anbrüllen, wohin der Kutter fährt',
        'Ihn laufen lassen, wenn er den Namen vom Großen verrät',
      ]);
      if (a === 0) break;
      S.flag('k6fest_f');
      if (a === 1) await S.sag(OTTO, 'Schreien hilft nicht. Erst sichern, dann reden. In Ruhe.');
      else await S.sag(OTTO, 'So einen Handel darfst du gar nicht machen. Das entscheidet ein Gericht. Handschellen, Kim.');
    }
    await S.fessle('malte6b'); S.klang('schloss'); S.klang('festnahme'); await S.warte(0.5);
    if (!S.hat('k6fest_f')) S.punkte(3, 'Nach Vorschrift festgenommen');
    const fahrt = S.jagd();
    if (fahrt.rumms === 0) { S.punkte(1, 'Verfolgt, ohne etwas zu rammen'); S.orden('ruhig6'); }
    if (fahrt.sirene) S.punkte(1, 'Mit Blaulicht und Sirene verfolgt');
    S.flag('k6gefasst', true); S.lass(); S.lass('malte6b'); S.blaulichtAn(1);       // Malte darf aufstehen
    if (!S.streifeDa(600)) m12kommt(S);
    return AKT6.malte6(S);
  },

  // ---------------------------------------------------------------- Malte Voss redet
  async malte6(S) {
    if (S.hat('k6ganzfertig')) return S.sag(MALTE, 'Da war keiner am Steuer. Ich schwöre es.');
    S.uhr('23:35');
    S.ziel('Hör dir an, was der Fahrer zu sagen hat', null);
    await S.sag(MALTE, 'Malte. Malte Voss. Ich bin bloß gefahren! Zweihundert Euro für eine Nacht. Der Zettel hing im Rostigen Anker.');
    let a;
    for (;;) {
      a = await S.wahl(KIM, 'Er zittert am ganzen Körper. Was fragst du?', [
        '„Sie lügen doch! Wo sind die Gildenbriefe?“',
        '„Sie haben Angst. Aber nicht vor uns, oder? Was haben Sie am Kai gesehen?“',
        '„Wie viel verdienen Sie denn sonst so?“',
      ]);
      if (a === 1) break;
      S.flag('k6frag_f');
      await S.sag(MALTE, a === 0 ? 'Was für Briefe? Ich weiß von keinen Briefen!' : 'Was? Ich … Wieso wollen Sie das wissen?');
    }
    if (!S.hat('k6frag_f')) S.punkte(2, 'Richtig gefragt');
    await S.sag(MALTE, 'Der Kutter. Ich stand direkt davor. Ich habe ins Steuerhaus geschaut.');
    await S.sag(MALTE, 'Da war keiner! Das Rad hat sich gedreht, ganz langsam, von allein. Und da war keiner!');
    karte(S, 'steuer6');
    await S.sag(OTTO, 'Ein Schiff ohne Mannschaft. Junge, du hast dir den Kopf gestoßen.');
    await S.sag(MALTE, 'Hab ich nicht!');
    S.klang('funk');
    await S.sag(FUNK, 'Leitstelle an Möwe 14. Die Wasserschutzpolizei hat den ganzen Hafen abgesucht. Kein Graureiher. Auf dem Radar war die ganze Nacht kein einziges Schiff.');
    await S.sag(SVEA, 'Kim, hier ist Svea. Ich bin alle Liegeplätze abgelaufen. Jeder Kutter ist da, wo er hingehört. Nur einer fehlt.');
    await S.sag(KIM, 'Welcher?');
    S.klang('nebelhorn');
    await S.sag(SVEA, 'Der von Hein Albers. Dem alten Fischer, mit dem keiner redet.');
    karte(S, 'liege6');
    S.flag('k6fertig'); S.uhr('23:50');
    await S.sag('', 'Otto sagt nichts. Er schaut in den Nebel, dorthin, wo der Hafen liegt. Zum ersten Mal, seit du ihn kennst, sieht er aus, als hätte er Angst vor einer Antwort.');
    S.notiz('Dienstagnacht am Kai: Der Große ist mit dem Kutter Graureiher entkommen. Sein Fahrer Malte Voss (20) ist festgenommen.');
    S.notiz('Malte sagt, am Steuer vom Graureiher stand niemand. Auf dem Radar war kein Schiff. Nur der Kutter von Hein Albers fehlte an seinem Platz.');
    S.flag('k6ganzfertig', true); S.flag('tagEnde'); weiter6(S); S.speichern();
    await S.ende('Ende von Kapitel 6: Die Nacht am Kai', 'Ein Kutter ohne Licht, ohne Mannschaft und ohne Echo auf dem Radar. Der Große ist entkommen, sein Fahrer sitzt in Möwe 12. Und Otto kennt Hein Albers besser, als er zugibt.', MAX_PUNKTE6, true);       // true = der letzte Tag, den es bisher gibt
    S.hinweis('Fortsetzung folgt: Morgengrauen an der Mole.');
    S.speichern();
  },

  // Alles andere hat in dieser Nacht Pause
  async bett(S) { return S.hinweis(S.hat('k6ganzfertig') ? 'Fortsetzung folgt: Morgengrauen an der Mole.' : NACHT); },
  async wecker(S) { return S.hinweis('Der Wecker ist aus.'); },
  async haustuer(S) { return S.hinweis(S.hat('k6ganzfertig') ? 'Fleetufer 7. Für heute ist die Geschichte hier zu Ende.' : NACHT); },
  async mitSache(S, d) {
    const ziel = d && d.mit && d.mit[d.sache];
    if (ziel && AKT6[ziel]) return AKT6[ziel](S, d);
    return AKT5.mitSache(S, d);
  },
};

// Sätze, die nicht wörtlich in einem S.sag(…) stehen (tools/sprache.mjs holt sie hier ab)
export const tabellenSaetze6 = () => [];
// Über Funk gibt es an Tag 6 nichts Eigenes zu melden (Verstärkung hat ihren eigenen Knopf).
export const funk6 = () => [];
export const ZONEN6 = [];

// Dinge und Leute von Kapitel 6
export function k6Daten({ OTTO_LOOK, OTTO_SIEH }) {
  const stapel = (id, [x, z], teile, mehr = {}) => ({ id, x, z, art: 'stapel', teile, fest: [2, 1.7], wenn: 'k6', ...mehr });
  const FISCH = [['fischkiste', -0.45, 0, 0.35], ['fischkiste', 0.42, 0, 0.3], ['fischkiste', 0, 0, -0.42, 0.3], ['fischkiste', -0.35, 0.4, 0.2, 0.15], ['fischkiste', 0.42, 0.4, 0.1, -0.1], ['fischkiste', 0.05, 0.8, 0.12, 0.2]];
  const HOLZ = [['kiste_holz', 0, 0, 0.36], ['kiste_holz', 0.05, 0, -0.36, 0.06], ['kiste_holz', -0.03, 0.55, 0.05, 0.12]];
  const FASS = [['holzfass', -0.45, 0, 0.3], ['holzfass', 0.42, 0, 0.35], ['holzfass', 0, 0, -0.42], ['fass', 0.85, 0, -0.45]];
  const [, d1, d2, d3, d4] = DECKUNG;
  const dinge = [
    stapel('k6_kisten', KISTEN, FISCH, { name: 'Hinter den Fischkisten', akt: 'k6_kisten', nah: 3, bis: 'k6gefasst', sieh: 'Ein Stapel Fischkisten dicht an der Kaimauer. Dahinter ist es stockdunkel.' }),
    stapel('k6_faesser', FAESSER, FASS, { name: 'Hinter den Fässern', akt: 'k6_faesser', nah: 3, bis: 'k6gefasst', sieh: 'Alte Fässer an der Wand vom Lagerhaus. Dunkel ist es dahinter.' }),
    stapel('k6_d1', d1, HOLZ, { bis: 'k6gefasst' }), stapel('k6_d2', d2, FASS, { bis: 'k6gefasst' }), stapel('k6_d3', d3, HOLZ, { bis: 'k6gefasst' }), stapel('k6_d4', d4, FISCH, { bis: 'k6gefasst' }),
    { id: 'k6_laterne', x: LATERNE[0], z: LATERNE[1], art: 'spur', name: 'Unter der Laterne', akt: 'k6_laterne', verb: 'nimm', nah: 3, wenn: 'k6', bis: 'k6versteck', sieh: 'Eine Straßenlaterne. Darunter ist es hell.' },
    { id: 'van6', x: TRANSPORTER[0], z: TRANSPORTER[1], h: TRANSPORTER[2], art: 'auto', sorte: 'auto_van', farbe: '#23272d', fest: [4.8, 2.4], wenn: 'k6wagen', bis: 'k6flucht' },
    { id: 'graureiher', x: KUTTER[0], z: KUTTER[1], h: KUTTER[2], y: -1.45, art: 'kutter', ladung: 'k6geladen', wenn: 'k6kutter', schwimmt: true, bis: 'k6weg' },
    { id: 'k6_fracht', x: -70.6, z: -110.4, art: 'stapel', teile: HOLZ, fest: [1.6, 1.4], wenn: 'k6da', bis: 'k6geladen' },
  ];
  const SVEA_LOOK = { hemd: '#7a2a35', hose: '#3a4a6a', haut: '#f0c8a0', haar: '#d8b878', modell: 'svea3', art: 'svea' };
  const MALTE_LOOK = { hemd: '#4a5a4a', hose: '#2a3040', haut: '#f0c8a0', haar: '#8a4a2a', modell: 'w3', art: 'mann', toenen: { casualsuit: '#6f98b0', short01: '=#8a4a2a' } };       // jung, rotbraune Haare, olivbraune Jacke (bis 29.12.2026 die Figur p6, ein älterer Mann)
  const MALTE_SIEH = 'Malte Voss, höchstens zwanzig. Gras in den Haaren, ein Schuh fehlt. Er schaut immer wieder in den Nebel.';
  const leute = [
    { id: 'svea6', x: SVEA_START[0], z: SVEA_START[1], h: -Math.PI / 2, name: 'Svea Carstens', akt: 'svea6', look: SVEA_LOOK, wenn: 'k6', bis: 'k6gefasst', nah: 2.4,
      sieh: 'Svea in Jeans und Pulli, den Kaffeebecher in beiden Händen. Sie lässt den Liegeplatz nicht aus den Augen.' },
    { id: 'gross6', x: SCHLEICH6.plaetze[0][0], z: SCHLEICH6.plaetze[0][1], h: -Math.PI / 2, name: 'Der Große', wenn: 'k6da', bis: 'k6weg',
      look: { hemd: '#2a2320', hose: '#1f1f22', haut: '#e8c0a0', haar: '#1a1a1a', modell: 'w2', art: 'mann', klein: 1.1, toenen: { casualsuit: '#5a4a42' } } },
    { id: 'malte6', x: -66.4, z: -108.8, h: 0, name: 'Der junge Fahrer', wenn: 'k6da', bis: 'k6flucht', runde: [[-66.4, -108.8, 2.5, 0], [-69.9, -109.3, 2, Math.PI]], look: MALTE_LOOK },
    { id: 'otto6', amWagen: true, x: 0, z: 0, name: 'Otto Brandl', akt: 'otto6', sieh: OTTO_SIEH, wenn: 'k6raus', look: OTTO_LOOK },
    { id: 'malte6b', x: 9.8, z: 461.8, h: 0.8, name: 'Malte Voss', wenn: 'k6raus', akt: 'malte6', look: MALTE_LOOK, sieh: MALTE_SIEH },
  ];
  return { dinge, leute, deko: [] };
}

// ------------------------------------------------------------------------------------------------
// Ein Durchlauf zum Prüfen (tools/story.mjs), wie in den anderen Kapiteln.
// ------------------------------------------------------------------------------------------------
export const DURCHLAUF6 = [
  ['svea6', 'svea6', []], ['bett', null, [], true], ['k6_laterne', 'k6_laterne', [], true], ['k6_faesser', 'k6_faesser', [], true],
  ['k6_kisten', 'k6_kisten', [0, 2, 1, 0, 2, 1]], ['eingestiegen', null, []], ['verstaerkung', null, []], ['verstaerkung', null, [], true],
  ['k6jagd_ende', null, [0, 2, 1, 1, 2, 0, 0, 2, 1]], ['malte6', 'malte6b', []], ['otto6', 'otto6', []],
];
// Die richtigen Antworten (für den Durchlauf ohne Fehler)
export const BESTE6 = { k6_kisten: [[1, 1]], k6jagd_ende: [[1, 0, 1]] };
