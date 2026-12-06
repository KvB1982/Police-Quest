// Einkaufen im Supermarkt „Deichkauf“ am Stadtring (seit 06.12.2026, Wunsch: „Wir wollen dort einkaufen können, wenn Feierabend ist“).
// Ohne three.js und ohne andere Dateien. Das Haus selbst steht in js/laeden.js (SUPERMARKT), hier steht nur, was beim Einkaufen passiert.
// Ablauf: Korb am Eingang nehmen → fünf Sachen aus den Regalen holen → an Kasse 2 bei Maren bezahlen → zu Hause in den Kühlschrank räumen.
// Eingekauft wird nur in Zivil (S.zivil()), also vor oder nach dem Dienst. Punkte gibt es dafür keine.
// Merker: smKorb, sm_milch, sm_brot, sm_aepfel, sm_nudeln, sm_schoko, smBezahlt (die Tüte ist in der Tasche), kuehlVoll.
const KIM = 'Kim', MAREN = 'Maren an der Kasse', LEITER = 'Herr Feddersen', OHLSEN = 'Frau Ohlsen';

// Was auf dem Zettel steht: Name und der Satz, wenn Kim es in den Korb legt
export const WAREN = {
  milch: ['Milch', 'Ein Liter Milch aus der Kühlwand. Haltbar bis nächste Woche, das sollte sogar bei dir reichen.'],
  brot: ['Brot', 'Ein halbes Roggenbrot, noch ein bisschen warm. Du widerstehst knapp, gleich hier ein Stück abzureißen.'],
  aepfel: ['Äpfel', 'Vier rote Äpfel aus der Kiste. Du drehst jeden einmal um, so wie es deine Mutter immer macht.'],
  nudeln: ['Nudeln', 'Zwei Packungen Spiralnudeln. Die gehen immer, sogar kalt zum Frühstück.'],
  schoko: ['Schokolade', 'Eine Tafel Nussschokolade. Die stand nicht auf dem Zettel. Sie steht jetzt drauf.'],
};
const fehlt = S => Object.keys(WAREN).filter(w => !S.hat('sm_' + w)).map(w => WAREN[w][0]);
const zettel = S => { const f = fehlt(S); S.hinweis(f.length ? 'Es fehlt noch: ' + f.join(', ') : 'Alles im Korb. Ab zur Kasse 2, da leuchtet die grüne Lampe.'); };
const IM_DIENST = 'Im Dienst wird nicht eingekauft. Komm nach Feierabend in Zivil wieder.';

export const AKT_EINKAUF = {
  async sm_korb(S) {
    if (!S.zivil()) return S.hinweis(IM_DIENST);
    if (S.hat('smBezahlt')) return S.hinweis('Du hast schon eingekauft. Die Tüte gehört zu Hause in den Kühlschrank.');
    if (S.hat('smKorb')) return zettel(S);
    S.flag('smKorb'); S.tu('greifen', { hoch: 0.8, weit: 0.5 });
    await S.sag('', 'Du nimmst dir einen roten Korb. Auf dem Zettel in deinem Kopf stehen Milch, Brot, Äpfel und Nudeln. Und irgendetwas Süßes.');
    zettel(S);
  },
  async sm_ware(S, def) {
    const w = def && def.ware, ware = WAREN[w];
    if (!ware) return;
    if (!S.zivil()) return S.hinweis(IM_DIENST);
    if (S.hat('smBezahlt')) return S.hinweis('Du hast alles. Ab nach Hause damit.');
    if (!S.hat('smKorb')) return S.hinweis('Erst einen Korb holen. Die stehen gleich am Eingang.');
    if (S.hat('sm_' + w)) return S.hinweis(ware[0] + ' hast du schon im Korb.');
    S.flag('sm_' + w); S.tu('greifen', { hoch: w === 'aepfel' ? 0.9 : 1.2, weit: 0.55 });
    await S.sag('', ware[1]);
    zettel(S);
  },
  async sm_kasse(S) {
    if (!S.zivil()) return S.sag(MAREN, 'Guten Abend, Herr Wachtmeister. Bei uns ist alles ruhig. Na ja, bis auf Kasse 1, die klemmt seit Dienstag.');
    if (S.hat('smBezahlt')) return S.sag(MAREN, 'Schönen Feierabend noch! Und die Milch gleich kalt stellen.');
    if (!S.hat('smKorb')) return S.sag(MAREN, 'Na, nur gucken? Die Körbe stehen vorn am Eingang.');
    if (fehlt(S).length) { await S.sag(MAREN, 'Das ist aber ein leerer Korb für einen leeren Kühlschrank. Kommen Sie wieder, wenn alles drin ist.'); return zettel(S); }
    await S.sag(MAREN, 'So, einmal alles aufs Band. Milch, Brot, Äpfel, Nudeln, Schokolade. Macht elf Euro vierzig.');
    S.tu('greifen', { hoch: 1.0, weit: 0.5 });
    await S.sag('', 'Du gibst ihr einen Zwanziger. Maren zählt dir das Wechselgeld in die Hand und schaut schon zum Nächsten in der Schlange. Du zählst nach: achtzehn Euro sechzig. Das sind zehn Euro zu viel.');
    for (;;) {
      const a = await S.wahl(KIM, 'Was machst du?', ['„Entschuldigung, Sie haben mir zehn Euro zu viel gegeben.“', 'Einstecken. Ihr Fehler, nicht meiner.', 'Einstecken und morgen Kuchen für die ganze Wache kaufen.']);
      if (a === 0) break;
      if (a === 1) await S.sag('', 'Du kommst genau zwei Schritte weit. Heute Abend fehlt das Geld in Marens Kasse, und sie muss es aus der eigenen Tasche ersetzen. Du drehst um.');
      else await S.sag('', 'Nette Idee, falsches Geld. Die zehn Euro gehören nicht dir, also auch nicht der Wache. Du drehst um.');
    }
    S.tu('greifen', { hoch: 1.0, weit: 0.5 });
    await S.sag(MAREN, 'Oh! Tatsächlich. Das hätte heute Abend in meiner Kasse gefehlt. Danke, ehrlich. Das macht nicht jeder.');
    await S.sag('', 'Sie drückt dir einen Schokoriegel in die Hand, der geht aufs Haus. Eine volle Tüte, ein Schokoriegel und ein gutes Gefühl. So darf ein Feierabend aussehen.');
    S.gib('einkauf'); S.flag('smBezahlt'); S.klang('pling');
    S.hinweis('Die Einkaufstüte ist in deinem Rucksack. Zu Hause kommt alles in den Kühlschrank.');
  },
  async sm_leiter(S) {
    if (!S.hat('smLeiter')) { S.flag('smLeiter'); return S.sag(LEITER, 'Feddersen, ich leite den Markt. Wenn Sie etwas suchen: Milch ganz hinten, Brot hinten rechts, Obst gleich links. Und das Süße steht leider genau auf Augenhöhe.'); }
    await S.sag(LEITER, 'Seit letzter Woche fehlen mir nachts leere Pfandkisten vom Hof. Wahrscheinlich ist es nichts. Aber wenn Sie mal einen freien Tag haben, schauen Sie ruhig vorbei.');
  },
  async sm_ohlsen(S) {
    if (!S.hat('smOhlsen')) { S.flag('smOhlsen'); return S.sag(OHLSEN, 'Ach, der junge Herr Berger aus dem zweiten Stock! Ich bin Frau Ohlsen, ich wohne unter Ihnen. Sie spielen schön Gitarre. Nur bitte nicht vor sechs.'); }
    await S.sag(OHLSEN, 'Nehmen Sie die Äpfel aus der Kiste ganz links. Die anderen schmecken nach Wasser.');
  },
};

// Zu Hause am Kühlschrank: Hat Kim eingekauft, wird eingeräumt (zurück kommt dann true). Danach kann man wieder einkaufen gehen.
export async function einraeumen(S) {
  if (!S.hat('smBezahlt')) return false;
  S.tu('greifen', { hoch: 1.0, weit: 0.6 });
  await S.sag('', 'Milch, Äpfel und Schokolade wandern in den Kühlschrank, Brot und Nudeln ins Regal daneben. Zum ersten Mal seit Tagen sieht es da drin nach jemandem aus, der sein Leben im Griff hat.');
  S.nimm('einkauf');
  for (const m of ['smBezahlt', 'smKorb', ...Object.keys(WAREN).map(w => 'sm_' + w)]) S.vergiss(m);
  S.flag('kuehlVoll'); S.speichern();
  return true;
}

// Die Leute im Markt (Stellen in der Stadt, das Haus steht bei 669/213): Maren sitzt an Kasse 2, Herr Feddersen räumt Regale ein,
// Frau Ohlsen aus Fleetufer 7 sucht am Obst (erst nach dem ersten Feierabend).
const V = Math.PI / 2;
export const einkaufLeute = () => [
  { id: 'sm_maren', x: 679.0, z: 222.2, h: V, nah: 2.9, name: 'Maren an der Kasse', akt: 'sm_kasse',
    look: { hemd: '#c0392b', hose: '#2a2f3a', haut: '#f0c8a0', haar: '#7a4a2a', modell: 'p7', art: 'frau', toenen: { casualsuit: '#ff8a80' } },
    sieh: 'Eine junge Frau mit Pferdeschwanz in der roten Jacke vom Deichkauf. Auf dem Namensschild steht: Maren. Sie zieht die Sachen schneller über den Scanner, als du gucken kannst.' },
  { id: 'sm_leiter', name: 'Herr Feddersen', akt: 'sm_leiter', x: 656.5, z: 209, h: V,
    runde: [[656.5, 209, 9, V, null, 'greifen'], [656.5, 215, 6, -V, null, 'greifen'], [656.5, 218.5, 0, 0], [666.5, 218.5, 7, Math.PI, null, 'schreiben'], [656.5, 218.5, 0, 0]],
    look: { hemd: '#f4f2ea', hose: '#2a2f3a', haut: '#f0c8a0', haar: '#7a5a3a', modell: 'p8', art: 'mann' },
    sieh: 'Ein Mann in weißem Hemd mit einem Klemmbrett. Er rückt jede Packung gerade, an der er vorbeikommt. Das muss der Marktleiter sein.' },
  { id: 'sm_ohlsen', x: 645.6, z: 214.6, h: -V, name: 'Frau Ohlsen', akt: 'sm_ohlsen', wenn: 'feierabend',
    look: { hemd: '#c9b28a', hose: '#5a4a3a', haut: '#f0d0b0', haar: '#d8d8dc', modell: 'p5', art: 'frau', arbeit: undefined },
    sieh: 'Eine alte Dame im hellen Kostüm. Sie drückt prüfend auf jede einzelne Apfelsine. Das ist doch deine Nachbarin von Fleetufer 7.' },
];
