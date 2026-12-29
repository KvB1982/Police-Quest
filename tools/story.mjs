// Spielt Tag 1, Kapitel 2 und Kapitel 3 ohne Bildschirm einmal durch und prüft, ob alles zusammenpasst:
//   node tools/story.mjs          (mit "laut" dahinter zeigt es jeden Satz)
// Geprüft wird: Jede Aktion aus daten.js gibt es in story.js, der Durchlauf kommt bis zum Ende von Kapitel 2,
// und die Punkte bei bestem Vorgehen stimmen mit MAX_PUNKTE (Tag 1) plus MAX_PUNKTE2 (Kapitel 2) überein.
import { ORTE } from '../js/daten.js';
import * as STORY from '../js/story.js';
import * as JAGD from '../js/jagd.js';
import { orden, dienstgrad } from '../js/orden.js';
import { angebot, abgelaufen, geschafft } from '../js/einsaetze.js';

const laut = process.argv.includes('laut');
let fehler = 0;
const melde = t => { fehler++; console.log('FEHLER: ' + t); };

for (const [name, ort] of Object.entries(ORTE)) for (const d of [...ort.dinge, ...ort.leute, ...(ort.wohnung ? ort.wohnung.dinge : [])]) {
  if (d.akt && !STORY.AKT[d.akt]) melde(`${name}: „${d.id}“ will die Aktion „${d.akt}“, die gibt es nicht`);
  if (d.akt && !d.name) melde(`${name}: „${d.id}“ hat keinen Namen für den Knopf`);
  for (const [sache, akt] of Object.entries(d.mit || {})) {
    if (!STORY.AKT[akt]) melde(`${name}: „${d.id}“ will mit ${sache} die Aktion „${akt}“, die gibt es nicht`);
    if (!STORY.SACHEN[sache]) melde(`${name}: „${d.id}“ kennt die Sache „${sache}“ nicht`);
  }
}
// Kapitel 2: Jede Kombination und jeder Hinweis muss es geben
for (const id of Object.keys(STORY.HINWEISE)) if (!STORY.HINWEISE[id].titel || !STORY.HINWEISE[id].text) melde(`Hinweis „${id}“ ist unvollständig`);
for (const z of STORY.ZONEN) if (!STORY.AKT[z.akt]) melde(`Zone ${z.id}: Aktion „${z.akt}“ fehlt`);

// Die Verfolgungsfahrt: Gibt es eine Strecke, ist sie lang genug, und kommt der Fluchtwagen bis zum Ende, wenn man dranbleibt?
for (const { def } of STORY.JAGDEN) {
  const j = JAGD.neueJagd(def), sp = { x: def.start[0], z: def.start[1] - 30 };
  if (j.T.l < 300) melde(`Verfolgung: Die Strecke ist nur ${Math.round(j.T.l)} m lang`);
  let zeit = 0, v = 0;
  // Ein gedachter Streifenwagen fährt mit höchstens 26 m/s hinterher und hält 20 m Abstand.
  for (; zeit < 300 && !j.fertig; zeit += 1 / 30) {
    JAGD.jagdSchritt(j, 1 / 30, sp, true, true);
    v = Math.min(26, j.abstand > 20 ? v + 7 / 30 : Math.max(0, v - 14 / 30));
    const dx = j.x - sp.x, dz = j.z - sp.z, d = Math.hypot(dx, dz) || 1; sp.x += dx / d * v / 30; sp.z += dz / d * v / 30;
  }
  if (!j.fertig) melde('Verfolgung: Der Fluchtwagen kommt nicht am Ziel an');
  console.log(`Verfolgung: ${Math.round(j.T.l)} m, dauert etwa ${Math.round(zeit)} Sekunden.`);
}

function spiele(durchlauf, verfolgt = () => 'stoss') {
  const Z = { flags: {}, punkte: 0, sachen: [], notizen: [], ort: STORY.START.ort, blau: false, ende: false };
  let antworten = [];
  // Was der Prüfer nicht kennt (die kleinen Handlungen S.tu, S.umziehen, S.liegen …), tut einfach nichts.
  const S = new Proxy({
    sag: async (wer, t) => { if (laut) console.log(`  ${wer || '·'}: ${t}`); },
    wahl: async (wer, frage, liste) => {
      if (!antworten.length) throw new Error(`Keine Antwort mehr für: ${frage}`);
      const a = antworten.shift(); if (laut) console.log(`  ? ${frage} → ${liste[a]}`); return a;
    },
    schloss: async () => '4172', zivil: () => true,
    flag: n => { Z.flags[n] = true; }, vergiss: n => { delete Z.flags[n]; }, hat: n => !!Z.flags[n], wo: () => Z.drin || Z.ort,
    punkte: n => { Z.punkte += n; }, notiz: t => Z.notizen.push(t), gib: s => Z.sachen.push(s),
    ziel: () => {}, ort: n => { if (!ORTE[n] && n !== 'wache' && n !== 'wohnung' && n !== 'museum') melde(`Ort „${n}“ gibt es nicht`); Z.ort = n; }, auto: () => {}, licht: () => {}, uhr: () => {},
    klang: () => {}, blaulicht: () => 1, blaulichtAn: () => {}, oeffne: async () => {}, fuehre: async () => {}, zeig: () => {}, verfolge: async id => verfolgt(id), eil: () => {}, eilEnde: () => ({ rest: 9, rumms: 0 }), wettlauf: async () => ({ gewonnen: true, reihe: 9 }), dart: async () => ({ ich: 90, ben: 45, bull: true }), beschatte: async def => ({ entdeckt: 0, beweise: def.weg.filter(p => p.id).map(p => p.id) }), schleich: async def => ({ entdeckt: 0, beweise: def.stellen.map(s => s.id) }), loesche: async () => ({ geschafft: true, heiss: 0, wieder: 0 }), orden: id => { if (!orden(id)) melde(`Auszeichnung „${id}“ gibt es nicht`); }, renn: () => {}, bild: () => {}, zumWagen: () => {}, streifeDa: () => false, kommt: async () => {}, streife: (akt) => { if (!STORY.AKT[akt]) melde(`Streife: Stelle „${akt}“ gibt es nicht`); }, jagd: () => ({ rumms: 0, sirene: true }), imWagen: () => true, hinweis: t => { if (laut) console.log('  (Hinweis) ' + t); }, nimm: x => { Z.sachen = Z.sachen.filter(y => y !== x); }, kleidung: () => {}, speichern: () => {}, ende: async () => { Z.ende = true; },
  }, { get: (o, k) => k in o ? o[k] : async () => {} });
  return (async () => {
    await STORY.beginn(S);
    for (const [akt, id, antw, , extra] of durchlauf) {
      antworten = [...antw];
      if (akt.startsWith('f_') && !STORY.funk(S).some(o => o.akt === akt)) melde(`Funk „${akt}“ wird an dieser Stelle nicht angeboten`);
      // Gibt es mehrere mit diesem Namen (Otto, Lotte …), zählt der, der gerade da ist (wie im Spiel: wenn/bis)
      const alle = id ? Object.values(ORTE).flatMap(o => [...o.dinge, ...o.leute, ...(o.wohnung ? o.wohnung.dinge : [])]).filter(d => d.id === id) : [];
      const def = alle.find(d => (!d.wenn || Z.flags[d.wenn]) && (!d.bis || !Z.flags[d.bis])) || alle[0] || null;
      if (id && !def) melde(`Ding „${id}“ gibt es nicht`);
      if (extra && extra.zone) Z.flags['zone_' + extra.zone] = true;       // als wäre man in diese Zone gelaufen
      if (laut) console.log(`\n[${akt}${id ? ' ' + id : ''}]`);
      // Das Museum steht in der Stadt: Hinter der Tür (Zone z_museum_drin) bist du "im Museum", bis du hinausgehst.
      if (akt === 'z_museum_drin') Z.drin = 'museum';
      await STORY.AKT[akt](S, extra ? { ...(def || {}), ...extra } : def);
      if (akt === 'ausgang' && Z.flags.museumFertig) Z.drin = null;
      if (antworten.length) melde(`${akt}: ${antworten.length} Antwort(en) nicht gebraucht`);
    }
    return Z;
  })();
}

const Z = await spiele([...STORY.DURCHLAUF, ...STORY.DURCHLAUF2, ...STORY.DURCHLAUF3, ...STORY.DURCHLAUF4, ...STORY.DURCHLAUF5, ...STORY.DURCHLAUF6, ...STORY.DURCHLAUF7, ...STORY.DURCHLAUF8]);
if (!Z.ende || !Z.flags.tagEnde) melde('Der Durchlauf kommt nicht bis zum Tagesende');
if (!Z.flags.k2fertig) melde('Der Durchlauf kommt nicht bis zum Ende von Kapitel 2');
if (!Z.flags.k2bett) melde('Der Durchlauf kommt nicht bis ins Bett am Abend von Tag 2');
if (!Z.flags.k3fertig) melde('Der Durchlauf kommt nicht bis zum Ende von Kapitel 3');
if (!Z.flags.k3bett) melde('Der Durchlauf kommt nicht bis ins Bett am Ende von Tag 3');
if (!Z.flags.k4bett) melde('Der Durchlauf kommt nicht bis ins Bett am Ende von Tag 4 (freier Tag)');
if (!Z.flags.k5fertig) melde('Der Durchlauf kommt nicht bis zum Ende von Kapitel 5');
if (!Z.flags.k5bett) melde('Der Durchlauf kommt nicht bis ins Bett am Ende von Tag 5');
if (!Z.flags.k6ganzfertig) melde('Der Durchlauf kommt nicht bis zum Ende von Tag 6');
if (!Z.flags.k7fertig) melde('Der Durchlauf kommt nicht bis zum Ende von Tag 7');
if (!Z.flags.k8fertig) melde('Der Durchlauf kommt nicht bis zum Ende von Tag 8');
// Bester Durchlauf: überall gleich die richtige Antwort (Fehlversuche fallen weg)
function besteVon(durchlauf, BESTE) {
  const dran = {};
  return durchlauf.filter(e => !e[3]).map(([a, i, w, , x]) => {
    const liste = BESTE[`${a}:${i}`] || BESTE[a];
    if (!liste) return [a, i, w, false, x];
    const k = `${a}:${i}`; dran[k] = (dran[k] || 0) + 1;
    return [a, i, liste[Math.min(dran[k], liste.length) - 1], false, x];
  });
}
const B = await spiele([...besteVon(STORY.DURCHLAUF, STORY.BESTE), ...besteVon(STORY.DURCHLAUF2, STORY.BESTE2), ...besteVon(STORY.DURCHLAUF3, STORY.BESTE3), ...besteVon(STORY.DURCHLAUF4, STORY.BESTE4), ...besteVon(STORY.DURCHLAUF5, STORY.BESTE5), ...besteVon(STORY.DURCHLAUF6, STORY.BESTE6), ...besteVon(STORY.DURCHLAUF7, STORY.BESTE7), ...besteVon(STORY.DURCHLAUF8, STORY.BESTE8)]);
// Durchlauf ohne Dr. Thomsen: an Tag 1 nicht mit Dr. Thomsen gesprochen. Kapitel 2 muss trotzdem zu schaffen sein
// (am 06.12.2026 fehlte so die Karte „Gildenbuch gestohlen“, und niemand kam weiter).
const faul = STORY.DURCHLAUF.filter(e => e[0] !== 'thomsen');
const F = await spiele([...faul, ...STORY.DURCHLAUF2, ...STORY.DURCHLAUF3, ...STORY.DURCHLAUF4, ...STORY.DURCHLAUF5, ...STORY.DURCHLAUF6, ...STORY.DURCHLAUF7, ...STORY.DURCHLAUF8]);
if (!F.flags.k2fertig) melde('Ohne das Gespräch mit Dr. Thomsen an Tag 1 lässt sich Kapitel 2 nicht beenden');
if (!F.flags.k3bett) melde('Ohne das Gespräch mit Dr. Thomsen an Tag 1 lässt sich Kapitel 3 nicht beenden');
if (!F.flags.k5bett) melde('Ohne das Gespräch mit Dr. Thomsen an Tag 1 lässt sich Tag 5 nicht beenden');
// Tag 2, die beiden Wege am Busbahnhof: ohne den Schlüssel (der Junge ist entwischt) hilft der Kiosk, mit Schlüssel geht das Fach sofort auf.
const bis2 = STORY.DURCHLAUF2.slice(0, STORY.DURCHLAUF2.findIndex(e => e[0] === 'f_bank')), kiosk = e => e[1] === 'kiosk';
const vor2 = STORY.DURCHLAUF.concat(bis2.filter(e => !kiosk(e)));
const mit = await spiele([...vor2, ['schliessfach', null, []]]);
if (!mit.flags.k2schluessel || !mit.flags.k2offen) melde('Tag 2: Mit dem Schlüssel geht Fach 12 nicht auf');
const entwischt = await spiele([...STORY.DURCHLAUF, ...STORY.DURCHLAUF2, ...STORY.DURCHLAUF3], id => id === 'rot2' ? false : 'stoss');
if (entwischt.flags.k2schluessel) melde('Tag 2: Auch wer den Jungen nicht erwischt, bekommt den Schlüssel');
if (!entwischt.flags.k2offen || !entwischt.flags.k2fertig || !entwischt.flags.k3bett) melde('Tag 2: Ohne den Schlüssel kommt man nicht bis ans Ende von Tag 3');
const MAX = STORY.MAX_PUNKTE + STORY.MAX_PUNKTE2 + STORY.MAX_PUNKTE3 + STORY.MAX_PUNKTE4 + STORY.MAX_PUNKTE5 + STORY.MAX_PUNKTE6 + STORY.MAX_PUNKTE7 + STORY.MAX_PUNKTE8;
if (B.punkte !== MAX) melde(`Beste Punktzahl ist ${B.punkte}, in story.js und kapitel2.js stehen zusammen ${MAX} (MAX_PUNKTE + MAX_PUNKTE2 + MAX_PUNKTE3)`);
console.log(`Durchlauf mit Fehlversuchen: ${Z.punkte} Punkte, bester Durchlauf: ${B.punkte} Punkte, ${B.notizen.length} Notizen.`);
// Kleine Streifeneinsätze: nur im richtigen Abschnitt angeboten, danach übernimmt Möwe 12; Dienstgrade steigen an den richtigen Stellen
if (geschafft(B.flags) !== 3) melde('Kleine Einsätze: Im Durchlauf sind nicht alle drei geschafft');
if (angebot({}) || angebot({ k2brief: true })?.id !== 'eil' || angebot({ k2brief: true, k2lotte: true }) || angebot({ k2brief: true, e_eil: true })) melde('Eilfahrt wird im falschen Moment angeboten');
if (abgelaufen({ k2brief: true, e_eil: true }) || abgelaufen({ k2brief: true, k2lotte: true, e_eil: true })?.id !== 'eil' || abgelaufen({ k2lotte: true, e_eil: true, e_eil_ok: true })) melde('Eilfahrt läuft nicht richtig ab');
if (dienstgrad(0).nr !== 0 || dienstgrad(3).fehlt !== 1 || dienstgrad(4).nr !== 1 || dienstgrad(99).naechster) melde('Dienstgrade stimmen nicht');
console.log(fehler ? `${fehler} Fehler.` : 'Alles in Ordnung.');
process.exit(fehler ? 1 : 0);
