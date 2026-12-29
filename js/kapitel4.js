// Blaulicht über Möwenbrück – Kapitel 4 „Ein freier Tag“ (Donnerstag).
//
// Nach der langen Nacht im Stadtarchiv hat Kim frei. Kein Einsatz, kein Funk, keine Uniform.
// Wie story.js und die anderen Kapitel kennt diese Datei keine Grafik, sie spricht nur über das Werkzeug "S" mit dem Spiel.
// Alle Aktionen hier gelten nur, wenn der Merker 'k4' gesetzt ist (story.js hängt sie davor).
//
// Der Weg durch den Tag (Wunsch von Kristian, 06.12.2026: freie Tage zum privaten Bewegen in der Stadt,
// und Kim lernt eine Kollegin kennen. Kristian hat am 07.12.2026 „eine ganz neue Kollegin“ gewählt: Svea Carstens, ab Montag in der Wache):
//   Zu Hause: ausschlafen, aufs Handy sehen. Meike Tammen schreibt: Jan Dirks wird dreißig, heute Abend im Rostigen Anker.
//   Stadtpark: im Trainingsanzug eine Runde um den Teich (drei Stellen). An der dritten holt dich eine Läuferin ein, die sich verlaufen hat.
//     Du zeigst ihr den Weg zum Deich. Erst als sie weg ist, merkst du: Du weißt nicht mal, wie sie heißt.
//   Zu Hause duschen, umziehen. Bäckerei Kruse: ein Geschenk für Jan aussuchen.
//   Abends im Rostigen Anker: Die Läuferin sitzt neben Meike. Sie heißt Svea Carstens und fängt am Montag in der Wache an.
//   Jan bekommt sein Geschenk, Ben will Dart spielen, der Wirt erinnert sich an einen großen Mann, der hinkt.
//     (Dart spielt man selbst: js/dart.js. Im Park läuft man mit der Läuferin um die Wette: js/wettlauf.js)
//   Draußen am Kai: Svea und Kim allein. Am Ende hast du ihre Nummer.
//   Wer danach auf dem Weg zum Auto genau hinsieht, entdeckt am Liegeplatz 9 einen großen Mann, der hinkt.
//   Nach Hause, ins Bett. Punkte gibt es an diesem Tag keine: Heute hast du frei.

import { LAUF, SEERUNDE } from './parkplan.js';
import { einraeumen } from './einkauf.js';
import { OTTO, KIM, NEWS, FENJA, HANNE, SELIN, HARMS, haken } from './kapitel2.js';
import { AKT3, weiter3 } from './kapitel3.js';

const SVEA = 'Svea Carstens', LAEUFERIN = 'Läuferin', MEIKE = 'Meike Tammen', DIRKS = 'Jan Dirks', OKAFOR = 'Ben Okafor', KRUSE = 'Bäcker Kruse', WIRT = 'Hinnerk (Wirt)';

// An einem freien Tag gibt es keine Sorgfalts-Punkte (tools/story.mjs rechnet trotzdem nach).
export const MAX_PUNKTE4 = 0;

const VOR_HAUSTUER = ['stadt', 315.2, 88.8], BETT = ['wohnung', -3.1, -2.1];
const PARK = ['stadt', 105.5, 419], BAECKEREI = ['stadt', -21.5, 45.4], ANKER = ['stadt', -63, -97];
// Die Runde um den großen Teich im Stadtpark: drei Stellen am Weg (tools/story.mjs prüft nur die Reihenfolge, gelaufen wird im Spiel)
// Seit 11.12.2026 ist der Teich ein großer See mit Laufweg: Die Stellen kommen aus js/parkplan.js (Nordufer, Westufer an der Brücke, Südufer am Bootssteg).
const RUNDE = [['stadt', ...LAUF.nord], ['stadt', ...LAUF.west], ['stadt', ...LAUF.sued]];
// So läuft Svea im Park davon, und so geht sie abends mit dir aus der Kneipe auf den Kai (und wieder hinein)
const SVEA_WEG_PARK = [[66, 401], [64, 410], [72, 419.5], [98, 419.5]];       // vom Bootssteg den Stichweg hinunter und auf dem Querweg nach Osten
const SVEA_RAUS = [[-63, -93.5], [-63, -96.4], [-61.5, -99.6], [-60.5, -101]];
const SVEA_PLATZ = [-67.9, -93.0];       // Sveas Stuhl am Stammtisch
const SVEA_REIN = [[-61.5, -99.6], [-63, -96.4], [-63, -93.5], SVEA_PLATZ];

// Ein neues Ding im Rucksack: das Geschenk für Jan (Bild: assets/sachen/geschenk.webp)
export const SACHEN4 = {
  geschenk: { name: 'Geschenk für Jan', text: 'Ein Karton mit Schleife von der Bäckerei Kruse. Für Jan Dirks, der heute dreißig wird.', mit: true },
};

// Was ist als Nächstes dran? (Das Ziel oben im Bild.) Vor Kapitel 4 gilt weiter das Ziel von Tag 3.
export function weiter4(S) {
  if (S.hat('k5') && haken.weiter && haken.weiter !== weiter4) return haken.weiter(S);
  if (!S.hat('k4')) return weiter3(S);
  if (S.hat('k4bett')) return S.ziel('Dein freier Tag ist vorbei. Fortsetzung folgt: Fall 2', null);
  if (S.hat('k4daheim')) return S.ziel('Geh ins Bett', BETT);
  if (S.hat('k4nummer')) return S.ziel('Fahr nach Hause: Fleetufer 7, Parkplatz 2 vor dem Haus', ['stadt', 310.8, 81.3]);
  if (S.hat('k4draussen')) return S.ziel('Geh mit Svea hinaus auf den Kai', ['stadt', -60.5, -100.5]);
  if (S.hat('k4gegeben')) return S.ziel('Svea möchte dir etwas sagen. Sprich mit ihr', null);
  if (S.hat('k4kneipe')) return S.ziel('Gib Jan sein Geschenk (🎒 → Geben …)', null);
  if (S.hat('k4abend')) return S.ziel('Es ist Abend. Um sieben beginnt Jans Geburtstag in der Hafenkneipe „Zum Rostigen Anker“ am Kai', ANKER);
  if (S.hat('k4geschenk')) return S.ziel('Bring das Geschenk nach Hause. Bis zum Abend ist noch Zeit', S.hat('k4heim2') ? ['wohnung', 0, 2.2] : VOR_HAUSTUER);
  if (S.hat('k4an')) return S.ziel('Kauf ein Geschenk für Jan. Meikes Tipp: die Bäckerei Kruse in der Bäckergasse', BAECKEREI);
  if (S.hat('k4dusche')) return S.ziel('Zieh dich am Kleiderschrank um', ['wohnung', -3.95, -0.3]);
  if (S.hat('k4park')) return S.ziel('Lauf nach Hause und geh duschen', S.hat('k4heim') ? ['wohnung', -3.55, 3.2] : VOR_HAUSTUER);
  if (S.hat('k4r3')) return S.ziel('Sprich mit der Läuferin', null);
  if (S.hat('k4r2')) return S.ziel('Lauf weiter um den Teich: das Südufer', RUNDE[2]);
  if (S.hat('k4r1')) return S.ziel('Lauf weiter um den Teich: das Westufer', RUNDE[1]);
  if (S.hat('k4lauf')) return S.ziel('Lauf eine Runde um den großen Teich', RUNDE[0]);
  if (S.hat('k4raus')) return S.ziel('Lauf in den Stadtpark. Der große Teich liegt im Süden der Stadt', PARK);
  if (S.hat('k4bereit')) return S.ziel('Geh die Treppe hinunter und durch die Haustür hinaus', VOR_HAUSTUER);
  if (S.hat('k4sport')) return S.ziel('Nimm deinen Schlüssel vom Schlüsselbrett', ['wohnung', 0.6, 3.2]);
  if (S.hat('k4handy')) return S.ziel('Zieh dein Laufzeug an (Kleiderschrank)', ['wohnung', -3.95, -0.3]);
  if (S.hat('k4wach')) return S.ziel('Dein Handy hat gesummt. Es liegt auf dem Couchtisch', ['wohnung', 3.05, -1.9]);
  return S.ziel('Steh auf. Heute hast du frei', BETT);
}
haken.weiter = weiter4;

const FREI = 'Heute hast du frei. Die Wache kommt einen Tag ohne dich aus.';
const SPAET = 'Es ist spät. Ab ins Bett.';
const morgens = S => S.hat('k4wach') && !S.hat('k4raus');

// ------------------------------------------------------------------------------------------------
// Der Anfang: Donnerstag, später Vormittag. (Kommt nach dem Schluss-Bildschirm von Tag 3 – oder beim Laden eines Stands von dort.)
// ------------------------------------------------------------------------------------------------
export async function beginn(S) {
  if (S.hat('k4')) return;
  S.flag('k4', true);
  S.licht('tag'); S.uhr('09:40'); S.wetter();
  S.kleidung('schlaf'); S.liegen();
  await S.sag('', 'Kapitel 4 – Ein freier Tag');
  await S.sag('', 'Donnerstag, 9:40 Uhr. Kein Wecker. Die Sonne steht schon über den Dächern, und auf der Fensterbank streiten sich zwei Möwen um nichts.');
  await S.sag('', 'Du hast frei. Befehl von Kommissar Wendt. Auf dem Couchtisch summt dein Handy, einmal, zweimal.');
  await S.kalender();       // der Kalender zeigt: Donnerstag, 8. Oktober, frei
  weiter4(S);
  S.speichern();
}

// ------------------------------------------------------------------------------------------------
// Alle Stellen von Kapitel 4. Steht hier eine Stelle mit demselben Namen wie in den Kapiteln davor, gilt ab Kapitel 4 diese hier.
// ------------------------------------------------------------------------------------------------
export const AKT4 = {
  // ---------------------------------------------------------------- Zu Hause am Morgen
  async bett(S) {
    if (!S.hat('k4wach')) {
      S.flag('k4wach');
      await S.aufstehen();
      weiter4(S); S.speichern();
      return;
    }
    if (S.hat('k4bett')) return S.hinweis('Schlaf gut.');
    if (!S.hat('k4daheim')) return S.hinweis('Jetzt nicht. Der Tag fängt gerade erst an.');
    S.tu('handy');
    await S.sag('', 'Das Handy leuchtet noch einmal auf. Gut nach Hause gekommen? S.');
    await S.sag('', 'Du tippst „Danke für heute“. Du löschst es wieder. Du tippst es noch einmal und schickst es ab, bevor du es dir anders überlegst.');
    S.lass();
    S.licht('nacht'); S.uhr('23:10');
    await S.umziehen('schlaf');
    await S.insBett();
    await S.sag('', 'Draußen dreht sich das Licht vom Leuchtturm. Irgendwo in der Stadt fährt ein Transporter ohne Licht durch die Nacht, und fünf Familien ahnen nichts. Aber heute Nacht denkst du an etwas anderes.');
    S.flag('k4bett'); S.flag('tagEnde'); weiter4(S); S.speichern();
    await S.ende('Ende von Kapitel 4: Ein freier Tag', 'Kein Einsatz, kein Alarm, keine Feder. Dafür eine Runde um den Teich, ein Geburtstag im Rostigen Anker und eine neue Nummer in deinem Handy. Und ein Wirt, der sich an einen großen Mann erinnert, der hinkt.', MAX_PUNKTE4);
    S.hinweis('Fortsetzung folgt: Fall 2.');
    S.speichern();
  },
  async wecker(S) {
    if (!S.hat('k4wach')) return AKT4.bett(S);
    return S.hinweis('Der Wecker bleibt heute aus.');
  },
  async handy(S) {
    if (S.hat('k4daheim')) return S.hinweis('Noch keine Antwort. Du legst das Handy hin. Und nimmst es wieder in die Hand.');
    if (!S.hat('k4wach') || S.hat('k4raus')) return S.hinweis('Keine neuen Nachrichten.');
    if (S.hat('k4handy')) return S.hinweis('Jan, sieben Uhr, Rostiger Anker. Und vorher eine Runde um den Teich.');
    S.flag('k4handy');
    S.tu('handy');
    await S.sag('', 'Eine Nachricht in der Gruppe „Möwe 12 und 14“ von Meike Tammen: Jan wird heute dreißig! Ab sieben im Rostigen Anker. Bringt ein Geschenk mit, er tut immer so, als wollte er keins.');
    await S.sag('', 'Darunter eine zweite Nachricht von Meike, nur an dich: Tipp für Jans Geschenk: die Zimtschnecken von Bäcker Kruse. Hast du nicht von mir.');
    S.flag('k4zimt');
    await S.sag(KIM, 'Bis sieben ist noch lange hin. Zeit für eine Runde um den Teich.');
    S.lass();
    S.notiz('Donnerstag, freier Tag: Jan Dirks wird dreißig. Ab 19 Uhr im Rostigen Anker, ein Geschenk mitbringen. Meikes Tipp: Zimtschnecken von Bäcker Kruse.');
    weiter4(S); S.speichern();
  },
  async kleiderschrank(S) {
    if (!S.hat('k4wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k4daheim')) return S.hinweis(SPAET);
    if (!S.hat('k4handy')) return S.hinweis('Was ziehst du heute an? Erst einmal aufs Handy sehen. Es hat eben gesummt.');
    if (!S.hat('k4sport')) {
      await S.schrank('kleiderschrank');
      S.tu('greifen', { hoch: 1.45, beide: true, weit: 0.6 });
      S.bild('um_sport');       // Bild: Kim bindet die Laufschuhe (S.umziehen lässt es stehen und nimmt es am Ende weg)
      await S.sag('', 'Ganz hinten im Schrank: die dunkle Trainingsjacke vom Handball und die passende Hose. Die Laufschuhe stehen darunter, noch mit Sand vom Deich.');
      await S.umziehen('sport');
      S.schrank('kleiderschrank', false);
      S.flag('k4sport');
      weiter4(S); S.speichern();
      return;
    }
    if (!S.hat('k4park')) return S.hinweis('Du hast dein Laufzeug schon an.');
    if (!S.hat('k4dusche')) return S.hinweis('Erst duschen. Du warst eben laufen.');
    if (S.hat('k4an')) return S.hinweis('Du bist schon angezogen.');
    await S.schrank('kleiderschrank');
    S.tu('greifen', { hoch: 1.45, beide: true, weit: 0.6 });
    S.bild('um_zivil');
    await S.sag('', 'Jeans und der rote Pulli. Du hältst kurz das gute Hemd in der Hand. Dann hängst du es wieder hin. Es ist nur ein Geburtstag.');
    await S.umziehen('zivil');
    S.schrank('kleiderschrank', false);
    S.flag('k4an');
    weiter4(S); S.speichern();
  },
  async dusche(S) {
    if (!S.hat('k4wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k4daheim')) return S.hinweis(SPAET);
    if (!S.hat('k4park')) return S.hinweis(S.hat('k4raus') ? 'Jetzt nicht.' : 'Erst nach dem Laufen. Sonst duschst du zweimal.');
    if (S.hat('k4dusche')) return S.hinweis('Du bist schon sauber.');
    const d = S.duschen();
    await S.sag('', 'Heißes Wasser auf müden Beinen. Du merkst, dass du unter der Dusche summst. Das hast du seit Montag nicht mehr gemacht.');
    await d;
    S.flag('k4dusche');
    weiter4(S); S.speichern();
  },
  async waschbecken(S) {
    if (!S.hat('k4wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k4zaehne')) return S.hinweis('Deine Zähne sind geputzt.');
    S.flag('k4zaehne');
    S.tu('zaehne');
    await S.sag('', 'Im Spiegel sieht dich jemand an, der fast elf Stunden geschlafen hat. Man sieht es ihm trotzdem nicht an.');
  },
  async kuehlschrank(S) {
    if (await einraeumen(S)) return;
    if (!S.hat('k4wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k4essen')) return S.hinweis('Du bist satt.');
    S.flag('k4essen');
    S.tu('greifen', { hoch: 1.0, weit: 0.6 });
    await S.sag('', 'Eine Banane und ein Schluck Milch direkt aus der Packung. Vor dem Laufen nicht mehr. Sagt jedenfalls der Trainer vom Handball.');
    S.tu('essen');
  },
  async kaffee(S) {
    if (!S.hat('k4wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k4kaffee')) return S.hinweis('Ein Kaffee reicht.');
    S.flag('k4kaffee');
    await S.tu('greifen', { hoch: 1.0, weit: 0.6, dauer: 1.4 });
    S.tu('trinken');
    await S.sag('', 'Kaffee am Donnerstagvormittag, im Stehen, mit Blick auf den Fleet. So sieht also ein freier Tag aus.');
  },
  async fernseher(S) {
    if (!S.hat('k4wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k4tv')) return S.hinweis('Jetzt kommt der Wetterbericht: Sonne am Vormittag, am Abend ein paar Wolken, kein Regen.');
    S.flag('k4tv');
    await S.tu('zeigen', { dauer: 0.6 });
    await S.sag(NEWS, 'Möwenbrück. Nach einer Festnahme im Stadtarchiv bittet die Polizei alle Familien, die alte Urkunden der Fischergilde besitzen, sich bei der Wache Am Deich zu melden.');
    S.tu('zeigen');
  },
  async gitarre(S) {
    if (!S.hat('k4wach')) return S.hinweis('Erst aufstehen.');
    if (S.hat('k4gitarre')) return S.hinweis('Einmal Klopfen von Frau Ohlsen reicht für heute.');
    S.flag('k4gitarre');
    S.tu('gitarre');
    await S.sag('', 'Du spielst eins von deinen vier Liedern, diesmal bis zum Ende. Von unten klopft niemand. Frau Ohlsen ist wohl einkaufen.');
  },
  async schluesselbrett(S) {
    if (S.hat('k4daheim')) return S.hinweis('Der Schlüssel bleibt jetzt am Brett.');
    if (S.hat('k4bereit')) return S.hinweis('Deinen Schlüssel hast du schon.');
    if (!S.hat('k4sport')) return S.hinweis('Erst anziehen. Im Schlafanzug läuft niemand in den Park.');
    S.gib('privatschluessel'); S.gib('ausweis');
    await S.tu('greifen', { hoch: 1.2, weit: 0.5, dauer: 1 });
    await S.sag('', 'Schlüssel, Ausweis. Die Pistole liegt bei Harms im Schrank, und das ist heute ganz richtig so.');
    S.flag('k4bereit');
    weiter4(S); S.speichern();
  },
  async wohnungstuer(S) {
    if (S.hat('k4daheim')) return S.hinweis('Für heute bleibst du drinnen.');
    if (!S.hat('k4bereit')) return S.hinweis('Erst anziehen und den Schlüssel vom Brett nehmen.');
    return S.hinweis('Die Tür ist offen. Geh die Treppe hinunter und durch die Haustür hinaus.');
  },
  async haustuer(S) {
    if (S.hat('k4daheim')) return S.hinweis('Für heute bleibst du drinnen.');
    return S.hinweis('Die Haustür ist offen.');
  },
  // Vor die Haustür treten (morgens) – und zurückkommen (nach dem Laufen)
  async z_raus4(S) {
    S.flag('k4raus'); S.uhr('09:55');
    S.bild('k4_ohlsen');
    await S.sag('', 'Die Luft riecht nach Salz und frisch gemähtem Gras. Frau Ohlsen kommt mit vollen Taschen um die Ecke und sieht dich im Trainingsanzug. Sie sagt nichts. Sie hebt nur eine Augenbraue.');
    weiter4(S); S.speichern();
  },
  async z_heim4(S) {
    S.flag('k4heim');
    weiter4(S);
  },
  async z_heim4b(S) {       // mit dem Geschenk an der Haustür: Jetzt zeigt das Ziel in die Wohnung
    S.flag('k4heim2');
    weiter4(S);
  },

  // ---------------------------------------------------------------- Stadtpark: einmal um den Teich
  async z_park4(S) {
    S.flag('k4lauf'); S.uhr('10:05');
    S.bild('k4_park');
    await S.sag('', 'Der Stadtpark am Vormittag. Ein Mann wirft Brot für die Enten, zwei Kinder lassen ein Boot schwimmen. Vom Hafen hört man die Möwen. Hier ruft niemand Möwe 14.');
    weiter4(S); S.speichern();
  },
  async z_runde1(S) {
    S.flag('k4r1');
    S.bild('k4_lauf');
    await S.sag('', 'Am Nordufer findest du deinen Schritt. Die Beine sind schwer von der Nacht, aber die Lunge freut sich.');
    weiter4(S);
  },
  async z_runde2(S) {
    S.flag('k4r2');
    S.bild('k4_hund');
    await S.sag('', 'Am Westufer überholt dich ein Hund ohne Herrchen. Kurz darauf überholt dich das Herrchen, ziemlich außer Atem.');
    weiter4(S);
  },
  async z_runde3(S) {
    S.flag('k4r3'); S.uhr('10:20');
    S.bild('k4_svea_kommt');
    await S.sag('', 'Hinter dir knirscht der Kies. Jemand läuft auf, gleichmäßig, ohne zu schnaufen. Dann ist sie neben dir.');
    S.bild();       // jetzt kommt das Gesprächsbild mit der Läuferin
    await S.sag(LAEUFERIN, 'Entschuldigung! Geht es hier zum Deich? Ich laufe seit zwanzig Minuten im Kreis. Glaube ich.');
    weiter4(S); S.speichern();
  },
  async svea4(S) {
    if (S.hat('k4abend')) return AKT4.sveaAbend(S);
    if (!S.hat('k4r3')) return;
    if (S.hat('k4park')) return;
    S.bild('g_svea_park');       // auch bei der Frage an dich bleibt das Bild stehen
    const a = await S.wahl(KIM, 'Was sagst du?', [
      '„Zum Deich? Da sind Sie genau falsch herum gelaufen.“',
      '„Ich laufe mit Ihnen bis zum Ausgang. Ich muss sowieso noch eine Runde.“',
      '„Im Kreis ist hier ganz normal. Der Teich ist rund.“',
    ]);
    if (a === 0) await S.sag(LAEUFERIN, 'Natürlich. Ich laufe in jeder Stadt erst mal falsch herum. Dafür finde ich zurück.');
    else if (a === 1) await S.sag(LAEUFERIN, 'Sie müssen sowieso noch eine Runde? Das sagen Sie nur, damit ich mich nicht dumm fühle. Aber danke.');
    else await S.sag(LAEUFERIN, 'Stimmt. Das hätte mir auffallen können. Ich bin erst seit Sonntag hier. Bei uns zu Hause gibt es Berge, da weiß man immer, wo oben ist.');
    S.bild('k4_zusammen');
    await S.sag('', 'Ihr lauft ein Stück zusammen. Sie hat einen langen blonden Pferdeschwanz und läuft, als hätte sie das jeden Tag gemacht, seit sie gehen kann. Am Bootssteg zeigst du ihr den Weg: am Spielplatz vorbei, über die Brücke, dann immer dem Wind nach.');
    S.bild();
    await S.sag(LAEUFERIN, 'Jetzt weiß ich, wo es langgeht. Eine Runde um den See, um die Wette? Oder sind Sie schon müde?');
    if (await S.wahl(KIM, 'Was sagst du?', ['„Auf die Plätze!“', '„Ein andermal. Meine Beine schlafen noch.“']) === 0) {
      const [sx, sz] = SEERUNDE[0];
      S.fuehre('svea', [[sx + 0.4, sz + 0.7]], { tempo: 2.2 });
      await S.geh(sx + 0.2, sz - 0.7, -Math.PI / 2);
      const erg = await S.wettlauf('svea', { weg: SEERUNDE });
      if (erg.gewonnen) {
        S.flag('k4rennsieg'); S.orden('renn4');
        await S.sag(LAEUFERIN, 'Puh! Das gibt es doch nicht. Mich hat seit der Schule keiner mehr überholt.');
      } else if (erg.abstand > 15) await S.sag(LAEUFERIN, 'Da sind Sie ja! Ich hätte mir fast noch ein Eis geholt. Sind Sie auf Ihre müden Beine getreten?');
      else if (erg.abstand > 5) await S.sag(LAEUFERIN, 'Gewonnen! Aber Sie laufen nicht schlecht. Für jemanden mit müden Beinen.');
      else await S.sag(LAEUFERIN, 'Gewonnen! Aber knapp. Sie laufen nicht schlecht. Für jemanden mit müden Beinen.');
    } else await S.sag(LAEUFERIN, 'Schade. Dann haben Sie ab jetzt Schulden bei mir. Eine Runde.');
    await S.sag(LAEUFERIN, 'Dem Wind nach. Das merke ich mir. Danke! Vielleicht sieht man sich.');
    await S.fuehre('svea', SVEA_WEG_PARK, { tempo: 2.8 });       // sie joggt locker davon (die Jog-Bewegung passt zu etwa 2 bis 3 m/s)
    S.flag('k4park'); S.uhr('10:40');
    S.bild('k4_weg');
    await S.sag('', 'Erst als sie hinter den Bäumen verschwunden ist, merkst du: Du weißt nicht mal, wie sie heißt. Dann läufst du nach Hause. Du läufst zwei Ecken zu weit.');
    S.notiz('Im Stadtpark eine Läuferin getroffen, die sich verlaufen hatte. Blonder Pferdeschwanz, erst seit Sonntag in Möwenbrück. Ihren Namen weiß ich nicht.');
    weiter4(S); S.speichern();
  },

  // ---------------------------------------------------------------- Bäckerei Kruse: das Geschenk
  async baecker(S) {
    if (!S.hat('k4an')) return S.sag(KRUSE, 'Moin! Heute ohne Uniform? Dann erst mal ausschlafen, mien Jung. Aber bitte nicht im Trainingsanzug in meinen Laden.');
    if (S.hat('k4geschenk')) return S.sag(KRUSE, 'Grüß Jan von mir! Und sag ihm, er schuldet mir noch eine Geschichte von seinem Abschleppwagen.');
    await S.sag(KRUSE, 'Moin, Herr Wachtmeister! Heute ohne Uniform? Dann ist wohl frei. Was darf es sein?');
    const a = await S.wahl(KIM, 'Was nimmst du für Jan?', [
      'Einen Kranz Zimtschnecken mit Schleife',
      'Eine kleine Marzipantorte mit einer 30 aus Zuckerguss',
      'Eine Tafel Schokolade aus dem Regal',
    ]);
    S.flag(['k4kranz', 'k4torte', 'k4schoko'][a]);
    if (a === 0) await S.sag(KRUSE, 'Zimtschnecken! Für Jan Dirks, wette ich. Der kauft hier jeden Freitag zwei und isst die erste schon an der Kasse.');
    else if (a === 1) await S.sag(KRUSE, 'Eine Dreißig aus Zuckerguss? Mach ich dir. Zehn Minuten, dann ist sie fest.');
    else await S.sag(KRUSE, 'Schokolade geht immer. Ich mache dir eine Schleife drum, dann sieht sie nach mehr aus.');
    S.tu('greifen', { hoch: 1.1, weit: 0.6, dauer: 1.2 });
    S.gib('geschenk');
    S.flag('k4geschenk');
    S.lass();
    S.uhr('13:10');
    // Kristian (11.12.2026): „Wieso bleiben wir am freien Tag bis sieben beim Bäcker stehen? Sind dann doch wohl eher zuhause.“
    // Deshalb geht es mit dem Geschenk erst nach Hause. Der Nachmittag vergeht in der Wohnung (z_nachmittag4), nicht im Laden.
    S.hinweis('Bis sieben ist noch viel Zeit. Bring das Geschenk erst einmal nach Hause.');
    weiter4(S); S.speichern();
  },
  // Mit dem Geschenk zu Hause: Der Nachmittag vergeht in der Wohnung. Danach ist es Abend.
  async z_nachmittag4(S) {
    if (S.hat('k4abend')) return;
    S.bild('k4_nachmittag');
    await S.sag('', 'Der Nachmittag vergeht wie im Flug. Du räumst die Wohnung auf, schläfst eine Stunde auf dem Sofa und probierst zweimal, ob der Pulli wirklich der richtige ist. Er ist es.');
    S.uhr('18:40'); S.licht('abend');
    S.flag('k4abend');
    weiter4(S); S.speichern();
  },

  // ---------------------------------------------------------------- Abends im Rostigen Anker
  async z_kneipe(S) {
    S.flag('k4kneipe'); S.uhr('19:05');
    S.bild('k4_kneipe');
    await S.sag('', 'Im Rostigen Anker ist es warm und laut. Über dem Stammtisch hängt eine Girlande, auf die jemand mit Kuli eine 30 gemalt hat. Ben Okafor wirft Pfeile auf die Dartscheibe, am Tresen poliert der Wirt Gläser, die schon sauber sind.');
    S.bild();       // ab hier die Gesprächsbilder vom Stammtisch
    await S.sag(MEIKE, 'Da ist er ja! Jan sitzt am Ehrenplatz. Er tut so, als würde er sich nicht freuen.');
    S.bild('g_svea_kneipe');
    await S.sag('', 'Neben Meike sitzt eine junge Frau mit einem blonden Pferdeschwanz. Sie sieht dich an, und dann lacht sie.');
    S.bild();
    await S.sag(DIRKS, 'Kim! Komm her, setz dich. Und sag nichts über mein Alter. Das ist Svea Carstens. Unsere Neue, fängt am Montag an. Selin hat gesagt, sie soll gleich alle kennenlernen.');
    await S.sag(SVEA, 'Der Mann vom Teich! Du bist Polizist?');
    await S.sag(KIM, 'Möwe 14. Und du hast den Deich gefunden.');
    await S.sag(SVEA, 'Dem Wind nach. Hat funktioniert.');
    S.notiz('Die Läuferin aus dem Park heißt Svea Carstens. Sie fängt am Montag bei uns in der Wache an.');
    weiter4(S); S.speichern();
  },
  async sveaAbend(S) {
    if (S.hat('k4nummer')) return S.sag(SVEA, 'Bis nächsten Donnerstag. Zehn Uhr, großer Teich.');
    if (!S.hat('k4gegeben')) return S.sag(SVEA, 'Erst das Geschenk, Kim. Jan schaut schon die ganze Zeit auf deine Hände.');
    if (S.hat('k4draussen')) return S.hinweis('Svea wartet draußen am Kai auf dich.');
    await S.sag(SVEA, 'Kommst du kurz mit raus? Hier drin versteht man sein eigenes Wort nicht.');
    S.flag('k4draussen');
    weiter4(S); S.speichern();
    S.fuehre('svea', SVEA_RAUS, { tempo: 1.3, los: true });
  },
  async meike4(S) {
    if (S.hat('k4nummer')) return S.sag(MEIKE, 'Und? Habt ihr euch gut unterhalten, da draußen? Ich frag ja nur.');
    if (S.hat('k4gegeben')) return S.sag(MEIKE, 'Zimtschnecken. Ich habe nichts gesagt. Ich war das nicht.');
    return S.sag(MEIKE, 'Svea ist erst seit Sonntag in der Stadt. Sei nett zu ihr, Möwe 14. Ich kenne dich.');
  },
  async dirks4(S) {
    if (S.hat('k4gegeben')) return S.sag(DIRKS, 'Dreißig, Kim. Sag es niemandem. Vor allem nicht Okafor, der ist zwei Jahre jünger und hält es mir jeden Tag vor.');
    if (!S.hat('k4geschenk')) return S.sag(DIRKS, 'Schön, dass du da bist, Kim. Geschenke brauche ich keine. Wirklich nicht.');
    return S.hinweis('Gib Jan sein Geschenk: Rucksack (🎒), das Geschenk antippen, „Geben …“, dann auf Jan tippen.');
  },
  async geschenk_dirks(S) {
    if (S.hat('k4gegeben')) return;
    S.tu('greifen', { hoch: 1.0, weit: 0.6, zu: 'dirks4', dauer: 1.2 });
    S.bild('k4_geschenk');
    await S.sag(DIRKS, 'Für mich? Das wäre doch nicht nötig gewesen.');
    if (S.hat('k4kranz')) {
      await S.sag('', 'Jan zieht die Schleife auf, und sein Gesicht wird ganz still. Dann sieht er nicht dich an, sondern Meike.');
      await S.sag(DIRKS, 'Zimtschnecken von Kruse. Das weiß nur eine einzige Person auf dieser Welt. Meike Tammen, du Verräterin!');
      await S.sag(MEIKE, 'Ich habe gar nichts gesagt! Kim ist eben Polizist. Der ermittelt.');
      await S.sag(SVEA, 'Ihr seid alle ein bisschen verrückt hier. Das gefällt mir.');
    } else if (S.hat('k4torte')) {
      await S.sag(DIRKS, 'Mit einer Dreißig drauf. Danke, Kim. Wirklich. Das ist das erste Geschenk heute, das mich nicht an meinen Rücken erinnert.');
    } else {
      await S.sag(DIRKS, 'Schokolade! Mit Schleife! Weißt du was, Kim? Die Schleife ist das Beste daran. Die hat Kruse gemacht, das sehe ich.');
    }
    S.nimm('geschenk');
    S.flag('k4gegeben');
    S.lass();
    S.bild('k4_anstossen');       // Kristian: „Anstoßszene“
    await S.sag('', 'Der Wirt stellt dir ungefragt eine Apfelschorle hin. Jan hebt sein Glas, und der ganze Stammtisch stößt an. Auf Jan. Auf Möwe 12. Und, nach einer kleinen Pause, auf den Jungen, den Möwe 14 gestern Nacht vom Dach geholt hat.');
    S.tu('trinken', { dauer: 2 });
    weiter4(S); S.speichern();
  },
  async okafor4(S) {
    if (S.hat('k4darts')) return S.sag(OKAFOR, 'Revanche gibt es nächsten Donnerstag. Ich trainiere bis dahin.');
    await S.sag(OKAFOR, 'Kim! Eine Runde Dart? Ich warne dich: Ich bin der Beste in der ganzen Wache. Sagt jedenfalls Ben Okafor.');
    const a = await S.wahl(KIM, 'Was sagst du?', [
      '„Einverstanden. Drei Pfeile für jeden.“',
      'Lieber nicht. Du hast Ben schon Basketball spielen sehen.',
    ]);
    S.flag('k4darts');
    if (a === 1) return S.sag(OKAFOR, 'Feigling! Aber ein kluger Feigling. Nächsten Donnerstag, Kim. Dann gibt es keine Ausrede.');
    const erg = await S.dart(OKAFOR);
    S.bild('k4_dart');
    if (erg.bull) await S.sag('', 'Der Pfeil fliegt, trifft das Bullseye und bleibt zitternd stecken. Am Stammtisch wird es still.');
    if (erg.ich > erg.ben) {
      S.flag('k4dartsieg'); S.orden('dart4');
      await S.sag(OKAFOR, 'Das war Glück. Das war ganz eindeutig Glück. Noch mal!');
    } else {
      S.flag('k4dartpech');
      await S.sag(OKAFOR, erg.ich === erg.ben ? 'Unentschieden! Das zählt als Sieg für mich. Hausregel.' : 'Siehst du? Der Beste in der ganzen Wache. Aber für einen Anfänger war das nicht schlecht.');
    }
    S.lass();
  },
  async wirt4(S) {
    if (S.hat('k4wirt')) return S.sag(WIRT, 'Noch eine Apfelschorle? Die geht heute aufs Haus. Auf das Dach vom Stadtarchiv.');
    await S.sag(WIRT, 'Du bist also der junge Mann, der den Bengel vom Archivdach geholt hat. Sieh nicht so erschrocken. Hier am Kai weiß man so was, bevor es in der Zeitung steht.');
    const a = await S.wahl(KIM, 'Was sagst du?', [
      '„Eine Apfelschorle, bitte. Ich fahre noch.“',
      '„Woher wissen Sie das?“',
    ]);
    if (a === 0) await S.sag(WIRT, 'Kommt sofort. Ein Polizist, der nicht trinkt. Das merke ich mir.');
    else await S.sag(WIRT, 'Fenja Rohde trinkt jeden Morgen hier ihren Kaffee. Die erzählt mehr, als sie schreibt.');
    await S.sag(WIRT, 'Aber jetzt, wo du da bist. Siehst du den Zettel da am Brett? Suche Helfer für eine Nacht. Den hat vor einer Woche ein großer Mann aufgehängt. Lederjacke. Er zog das rechte Bein nach. Hat nur Wasser getrunken und keinen Ton gesagt.');
    await S.sag(WIRT, 'Und das Komische ist: Ich habe den schon mal gesehen. Lange her. Sehr lange. Ich habe ein gutes Gedächtnis für Gesichter, mien Jung. Nur kein gutes für Jahre.');
    await S.sag(KIM, 'Wenn er wiederkommt, rufen Sie dann in der Wache an? Nicht mich. Heute habe ich frei.');
    await S.sag(WIRT, 'Mach ich. Und jetzt: Heute wird nicht ermittelt. Prost.');
    S.flag('k4wirt');
    S.notiz('Der Wirt vom Rostigen Anker: Der große Mann, der hinkt, hat vor einer Woche den Zettel „Suche Helfer für eine Nacht“ aufgehängt. Der Wirt glaubt, ihn von früher zu kennen. Gleich Wendt sagen. Morgen.');
    S.speichern();
  },

  // Draußen am Kai: Svea und Kim
  async z_kai(S) {
    S.flag('k4kai'); S.uhr('21:30');
    S.bild('k4_kai');
    await S.sag('', 'Draußen ist es kühl. Über dem Hafen hängen die Lichter der Kräne, und weit draußen blinkt das Leuchtfeuer auf der Insel. Aus dem Rostigen Anker hört man Jan lachen.');
    await S.sag(SVEA, 'Weißt du, wo ich am Sonntagabend gesessen habe? Hier. Auf dieser Bank. Mit meinem Koffer. Ich habe überlegt, ob ich den nächsten Zug zurück nehme.');
    const a = await S.wahl(KIM, 'Was sagst du?', [
      '„Und warum bist du geblieben?“',
      '„Ich kenne das.“',
    ]);
    if (a === 0) await S.sag(SVEA, 'Weil der letzte Zug schon weg war. Und am Morgen hat mir ein Fischer am Kai einen Kaffee geschenkt, einfach so. Manchmal reicht das.');
    else await S.sag(SVEA, 'Das sieht man. Du schaust auf jede Tür, als käme gleich jemand heraus, den du festhalten musst.');
    await S.sag(SVEA, 'Meike hat erzählt, was gestern Nacht auf dem Archivdach los war. Die halbe Wache hat es über Funk gehört. Pass auf dich auf, Kim. Ich will meinen ersten Kollegen nicht gleich wieder verlieren.');
    const b = await S.wahl(KIM, 'Was sagst du?', [
      '„Versprochen.“',
      '„Du auch. Ab Montag.“',
    ]);
    if (b === 0) await S.sag(SVEA, 'Gut. Ich halte dich dran.');
    else await S.sag(SVEA, 'Ab Montag. Dann musst du mir aber auch zeigen, wo hier oben ist.');
    S.bild('k4_nummer');
    await S.sag('', 'Sie nimmt dein Handy, tippt etwas hinein und gibt es dir zurück. Neuer Kontakt: Svea (Teich).');
    await S.sag(SVEA, 'Nächsten Donnerstag, zehn Uhr, großer Teich? Diesmal kenne ich den Weg.');
    S.bild();
    S.flag('k4nummer'); S.uhr('22:30'); S.licht('nacht');
    S.notiz('Svea hat mir ihre Nummer gegeben. Nächsten Donnerstag, 10 Uhr, großer Teich.');
    weiter4(S); S.speichern();
    S.fuehre('svea', SVEA_REIN, { tempo: 1.3 });
  },

  // Auf dem Weg zum Auto: Am Liegeplatz 9 steht der Große. Nur wer genau hinsieht, bemerkt ihn. (Verpasst man ihn, fehlt nichts.)
  async mann4(S) {
    const geht = () => S.fuehre('gross4', [[-40, -107], [-18, -99], [-14.5, -96], [-14.5, -84]], { tempo: 1.6 }).then?.(() => S.flag('k4mannweg', true));
    if (S.hat('k4gesehen')) return void geht();       // geladen, während er noch ging
    S.flag('k4gesehen'); S.orden('auge4');
    await S.sag('', 'Ein großer Mann steht an der Kaimauer und sieht auf das Wasser. Als er dich bemerkt, schlägt er den Kragen hoch und geht. Er zieht das rechte Bein nach.');
    geht();
    S.tu('handy');
    await S.sag(KIM, 'Das ist der Mann vom Archiv! Ich habe frei, keinen Funk und niemanden dabei. Allein laufe ich ihm nicht hinterher.');
    await S.sag('', 'Du rufst die Wache an und beschreibst, wohin er geht. Möwe 12 ist in vier Minuten da. Aber da ist der Kai schon leer.');
    S.lass();
    S.notiz('Donnerstagabend am Kai: Der große Mann, der hinkt, stand an einem leeren Liegeplatz und sah auf das Wasser. Ich habe die Wache angerufen.');
    S.speichern();
  },

  // Nach Hause
  async z_daheim4(S) {
    S.flag('k4daheim'); S.flag('k4mannweg', true); S.licht('lampe'); S.uhr('23:00');
    await S.sag('', 'Zweiter Stock, linke Tür. In der Wohnung riecht es noch ein bisschen nach Zimt. Von dir, stellst du fest.');
    weiter4(S); S.speichern();
  },

  // ---------------------------------------------------------------- Heute hast du frei
  async spind(S) { return S.hinweis(FREI); },
  async harms(S) { return S.sag(HARMS, 'Berger? Sie haben frei. Ihre Waffe auch. Gehen Sie nach Hause.'); },
  async hanne(S) { return S.sag(HANNE, 'Kim! Du hast doch frei! Kaffee gibt es trotzdem. Aber nur, wenn du gleich wieder gehst.'); },
  async selin(S) { return S.sag(SELIN, 'Berger. Ich sehe Sie heute nicht. Das ist ein Befehl von Wendt, und ich finde ihn gut.'); },
  async lotte(S) { S.klang('hund'); return S.hinweis('Lotte hat heute auch frei. Sie döst in ihrem Korb und klopft einmal mit dem Schwanz auf den Boden.'); },
  async otto(S) { return S.hinweis(FREI); },
  async einsteigen_hof(S) { return S.hinweis(FREI); },
  async fenja(S) {
    if (S.hat('k4fenja')) return S.sag(FENJA, 'Ich schreibe kein Wort über deinen freien Tag. Versprochen. Fast.');
    S.flag('k4fenja');
    await S.sag(FENJA, 'Möwe 14 in Zivil! Sie schulden mir immer noch eine Geschichte. Aber ich sehe schon: heute nicht.');
  },
  async mitSache(S, d) {
    const ziel = d && d.mit && d.mit[d.sache];
    if (ziel && AKT4[ziel]) return AKT4[ziel](S, d);
    return AKT3.mitSache(S, d);
  },
};

// Über Funk gibt es an einem freien Tag nichts zu melden.
export const funk4 = () => [];

// Stellen, an denen von selbst etwas passiert (jede nur einmal)
export const ZONEN4 = [
  { id: 'zk4r', ort: 'stadt', x: 314.8, z: 88.8, r: 1.8, akt: 'z_raus4', wenn: 'k4bereit', bis: 'k4raus' },
  { id: 'zk4p', ort: 'stadt', x: 105.5, z: 419, r: 6, akt: 'z_park4', wenn: 'k4raus', bis: 'k4lauf' },
  { id: 'zk4a', ort: 'stadt', x: LAUF.nord[0], z: LAUF.nord[1], r: 4, akt: 'z_runde1', wenn: 'k4lauf', bis: 'k4r1' },
  { id: 'zk4b', ort: 'stadt', x: LAUF.west[0], z: LAUF.west[1], r: 4, akt: 'z_runde2', wenn: 'k4r1', bis: 'k4r2' },
  { id: 'zk4c', ort: 'stadt', x: LAUF.sued[0], z: LAUF.sued[1], r: 4, akt: 'z_runde3', wenn: 'k4r2', bis: 'k4r3' },
  { id: 'zk4h', ort: 'stadt', x: 314.8, z: 88.8, r: 1.8, akt: 'z_heim4', wenn: 'k4park', bis: 'k4heim' },
  { id: 'zk4g', ort: 'stadt', x: 314.8, z: 88.8, r: 1.8, akt: 'z_heim4b', wenn: 'k4geschenk', bis: 'k4heim2' },
  { id: 'zk4n', ort: 'wohnung', x: 0, z: 2.2, r: 1.3, akt: 'z_nachmittag4', wenn: 'k4geschenk', bis: 'k4abend' },
  { id: 'zk4k', ort: 'stadt', x: -63, z: -93.3, r: 1.6, akt: 'z_kneipe', wenn: 'k4abend', bis: 'k4kneipe' },
  { id: 'zk4q', ort: 'stadt', x: -60.5, z: -100.5, r: 2.2, akt: 'z_kai', wenn: 'k4draussen', bis: 'k4nummer' },
  { id: 'zk4w', ort: 'wohnung', x: 0, z: 2.2, r: 1.3, akt: 'z_daheim4', wenn: 'k4nummer', bis: 'k4daheim' },
];

// Der Große: So sieht er an Tag 4 und an Tag 6 aus
export const GROSS_LOOK = { hemd: '#2a2320', hose: '#1f1f22', haut: '#e8c0a0', haar: '#1a1a1a', modell: 'w2', art: 'mann', klein: 1.1, hinkt: true, toenen: { casualsuit: '#5a4a42' } };
// Dinge und Leute von Kapitel 4. Die drei Kollegen kommen in Zivil (Kleidung umgefärbt, '=' = neue Farbe statt dunkler machen).
export function k4Daten() {
  const ZIVIL = (modell, art, farbe, mehr = {}) => ({ hemd: farbe, hose: '#2a3040', haut: '#f0c8a0', haar: '#3a2a1a', modell, art, toenen: { worksuit: '=' + farbe }, ...mehr });
  const MEIKE_ABEND = ZIVIL('pol2', 'frau', '#2c6e8a');
  // Svea Carstens: seit 11.12.2026 eine Figur aus Meshy auf dem Gerüst der Polizei (groß, schlank, blond, Pferdeschwanz). Überall dieselbe Figur mit demselben Gesicht, nur die Kleidung ist anders: svea3 (Abend), svea3_sport (Laufzeug), svea3_dienst (Uniform, Kapitel 5)
  const SVEA_LOOK = (modell) => ({ hemd: '#8c2938', hose: '#3a5a8a', haut: '#f0c8a0', haar: '#d8b878', modell, art: 'polizei' });
  const leute = [
    // Im Stadtpark: an der dritten Stelle holt dich eine Läuferin ein
    { id: 'svea', x: LAUF.sued[0] + 3.2, z: LAUF.sued[1] + 0.3, h: -1.6, name: 'Läuferin', akt: 'svea4', nah: 3, wenn: 'k4r3', bis: 'k4park', look: SVEA_LOOK('svea3_sport'),
      sieh: 'Eine junge Frau im Laufzeug, blonder Pferdeschwanz. Sie sieht sich um, als suche sie ein Straßenschild. Im Park gibt es keine.' },
    // Abends im Rostigen Anker: Svea und Meike sitzen am Stammtisch neben Jan (Svea geht mit dir auf den Kai und wieder hinein).
    // Kristian (11.12.2026): „In der Kneipe stehen alle irgendwo rum, obwohl die Szene am Tisch spielt.“ Die Plätze sind die Stühle
    // am runden Tisch aus js/laeden.js (Kneipe steht bei −62 / −87,5). Wer sitzt, steht für S.fuehre von selbst auf.
    { id: 'svea', x: SVEA_PLATZ[0], z: SVEA_PLATZ[1], h: -Math.PI / 2, name: 'Svea Carstens', akt: 'svea4', nah: 2.6, wenn: 'k4abend', bis: 'k5', look: { ...SVEA_LOOK('svea3'), arbeit: 'ruhe' },
      sieh: 'Svea Carstens, die Läuferin aus dem Park. Ab Montag Kollegin. Blonder Pferdeschwanz, ein weinrotes Shirt und ein Lachen, das man bis zum Tresen hört.' },
    { id: 'meike', x: -68.3, z: -94.0, h: -0.8, name: 'Meike Tammen', akt: 'meike4', nah: 2.6, wenn: 'k4abend', bis: 'k5', look: { ...MEIKE_ABEND, arbeit: 'ruhe' },
      sieh: 'Meike Tammen, sonst Beifahrerin von Möwe 12. Pferdeschwanz, Sommersprossen. Sie hat die Feier organisiert und lässt Jan keine Sekunde aus den Augen.' },
    { id: 'dirks4', x: -69.1, z: -91.8, h: Math.PI, name: 'Jan Dirks (Geburtstagskind)', akt: 'dirks4', nah: 2.6, wenn: 'k4abend', bis: 'k5', mit: { geschenk: 'geschenk_dirks' },
      look: ZIVIL('pol1', 'mann', '#3d6b3a', { arbeit: 'ruhe' }),
      sieh: 'Jan Dirks, heute dreißig. Er sitzt am Ehrenplatz unter der Girlande und tut so, als wäre ihm das alles peinlich. Ist es auch. Ein bisschen.' },
    // Der Große am Liegeplatz 9 (dieselbe Figur wie an Tag 6)
    { id: 'gross4', x: -53, z: -110, h: Math.PI, name: 'Mann an der Kaimauer', akt: 'mann4', nah: 10, wenn: 'k4nummer', bis: 'k4mannweg', look: GROSS_LOOK,
      sieh: 'Ein großer Mann in einer Lederjacke. Er sieht auf das Wasser, als würde er auf etwas warten.' },
    { id: 'okafor4', x: -61.7, z: -87.6, h: 0, name: 'Ben Okafor', akt: 'okafor4', nah: 2.6, wenn: 'k4abend', bis: 'k5',
      look: ZIVIL('pol3', 'mann', '#5a6472'),
      sieh: 'Ben Okafor vor der Dartscheibe. Drei Pfeile in der Hand und das Gesicht eines Mannes, der gleich verlieren wird.' },
    { id: 'wirt', x: -54.2, z: -89.7, h: -Math.PI / 2, name: 'Hinnerk (Wirt)', akt: 'wirt4', nah: 2.8, wenn: 'k4abend', bis: 'k5',
      look: { hemd: '#e8e2d4', hose: '#2a2a2e', haut: '#f0c8a0', haar: '#d8d8d8', modell: 'p6', art: 'mann' },
      sieh: 'Der Wirt vom Rostigen Anker. Weißer Bart, Schürze, Arme wie ein Matrose. Er kennt jeden am Kai, und jeder kennt ihn.' },
  ];
  return { dinge: [], leute, deko: [] };
}

// ------------------------------------------------------------------------------------------------
// Ein Durchlauf zum Prüfen (tools/story.mjs), wie in den anderen Kapiteln.
// ------------------------------------------------------------------------------------------------
export const DURCHLAUF4 = [
  ['kleiderschrank', null, [], true], ['bett', null, []], ['kleiderschrank', null, [], true], ['handy', null, []], ['dusche', null, [], true],
  ['kuehlschrank', null, []], ['kaffee', null, []], ['fernseher', null, []], ['waschbecken', null, []], ['gitarre', null, []],
  ['kleiderschrank', null, []], ['schluesselbrett', null, []], ['wohnungstuer', null, []],
  ['z_raus4', null, [], false, { zone: 'zk4r' }], ['z_park4', null, [], false, { zone: 'zk4p' }],
  ['z_runde1', null, [], false, { zone: 'zk4a' }], ['z_runde2', null, [], false, { zone: 'zk4b' }], ['z_runde3', null, [], false, { zone: 'zk4c' }],
  ['svea4', 'svea', [2, 0]], ['baecker', 'baecker', [], true], ['z_heim4', null, [], false, { zone: 'zk4h' }],
  ['dusche', null, []], ['kleiderschrank', null, []], ['baecker', 'baecker', [0]], ['z_heim4b', null, [], false, { zone: 'zk4g' }], ['z_nachmittag4', null, [], false, { zone: 'zk4n' }],
  ['z_kneipe', null, [], false, { zone: 'zk4k' }], ['svea4', 'svea', [], true], ['meike4', 'meike', []], ['dirks4', 'dirks4', []], ['wirt4', 'wirt', [1]], ['okafor4', 'okafor4', [0]],
  ['mitSache', 'dirks4', [], false, { sache: 'geschenk' }], ['dirks4', 'dirks4', []], ['svea4', 'svea', []],
  ['z_kai', null, [0, 1], false, { zone: 'zk4q' }], ['mann4', 'gross4', []], ['z_daheim4', null, [], false, { zone: 'zk4w' }], ['bett', null, []],
];
export const BESTE4 = {};

// Sätze, die nicht wörtlich in einem S.sag(…) stehen: die Ziele sind stumm, die Antworten stehen in S.wahl. Hier gibt es keine.
export const tabellenSaetze4 = () => [];
