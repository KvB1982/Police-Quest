// Blaulicht über Möwenbrück – kleine Streifeneinsätze (ohne three.js, in node testbar).
//
// Neben dem großen Fall meldet sich während der Fahrt die Leitstelle mit einem kleinen Einsatz. Er ist freiwillig:
// Wer ihn haben will, nimmt ihn über das Funkgerät an. Die Geschichte läuft daneben weiter, und nichts davon ist nötig, um sie zu Ende zu spielen.
// Geht die Geschichte zu weit, übernimmt Möwe 12 (abgelaufen unten). Sorgfalts-Punkte gibt es keine, aber Auszeichnungen und einen Schritt zum nächsten Dienstgrad (js/orden.js).
//
//   eil    Tag 2  Eilfahrt: eine Kühlbox mit Blut vom Bahnhof ins Krankenhaus, gegen die Uhr (S.eil in main.js)
//   dame   Tag 3  Vermisst: Frau Behrens aus dem Seniorenheim steht irgendwo am großen See. Man muss sie an der Beschreibung erkennen
//   spray  Tag 5  Ein Sprayer an der Wand vom Stadtmuseum. Verfolgung zu Fuß rund um das Museum (js/hatz.js)
//
// Merker: e_<id> = angenommen, e_<id>_ok = geschafft
import { OTTO, KIM, FUNK, weiter } from './kapitel2.js';

const HEIM = 'Heimleiterin', DAME = 'Frau Behrens', SANI = 'Sanitäter', BAHN = 'Bahnmitarbeiter', SPRAY = 'Sprayer', FRAU = 'Spaziergängerin', HERR = 'Spaziergänger';
export const EIL_ZEIT = 50;                       // Sekunden vom Bahnhof bis zum Krankenhaus (rund 330 m, mit Blaulicht gut zu schaffen)
export const BAHNHOF = [-372, 77], KLINIK = [-246, 340], HEIMTOR = [368, 336], MUSEUM = [56, 43.6];
export const SPRAY_HATZ = {
  weg: [[56, 43.6], [50.4, 43.6], [50.4, 30], [50.4, 16.4], [62, 16.4], [74.6, 16.4], [74.6, 30], [74.6, 43.6], [65, 43.6]],
  tempo: 5.0, tempoMin: 3.7, muede: 0.045, griff: 'halt', orden: 'spray5', spurt: false, zeit: 70, vorlauf: 10, sperren: [[50.4, 30], [74.6, 30]],
};

export const EINSAETZE = [
  { id: 'eil', akt: 'f_e_eil', text: 'Kleiner Einsatz: Eilfahrt zum Krankenhaus', ruf: 'Eilfahrt zum Krankenhaus',
    frei: f => f.k2brief && !f.k2lotte && !f.k3 },
  { id: 'dame', akt: 'f_e_dame', text: 'Kleiner Einsatz: vermisste Dame im Stadtpark', ruf: 'vermisste Dame im Stadtpark',
    frei: f => f.k3brief && !f.k3nacht && !f.k4 },
  { id: 'spray', akt: 'f_e_spray', text: 'Kleiner Einsatz: Sprayer am Stadtmuseum', ruf: 'Sprayer am Stadtmuseum',
    frei: f => f.k5brief && !f.k5deckel && !f.k6 },
];
const laeuft = (f, e) => f['e_' + e.id] && !f[`e_${e.id}_ok`];
// Welcher Einsatz wird gerade angeboten (noch nicht angenommen)?
export const angebot = f => EINSAETZE.find(e => e.frei(f) && !f['e_' + e.id]) || null;
// Welcher angenommene Einsatz passt nicht mehr, weil die Geschichte weitergegangen ist? Möwe 12 übernimmt ihn dann.
export const abgelaufen = f => EINSAETZE.find(e => laeuft(f, e) && !e.frei(f)) || null;
export const merkerVon = id => [`e_${id}`, `e_${id}_mit`];
export const geschafft = f => EINSAETZE.filter(e => f[`e_${e.id}_ok`]).length;

function zielEinsatz(S, id) {
  if (id === 'eil') return S.hat('e_eil_mit') ? S.ziel('Eilfahrt! Bring die Kühlbox zum Krankenhaus', ['stadt', ...KLINIK]) : S.ziel('Hol die Kühlbox am Bahnhof ab', ['stadt', ...BAHNHOF]);
  if (id === 'dame') return S.hat('e_dame_mit') ? S.ziel('Bring Frau Behrens zum Seniorenheim Abendsonne', ['stadt', ...HEIMTOR]) : S.ziel('Such am großen See: alte Dame, graues Haar, braune Jacke, Rock', null);
  return S.ziel('Fahr zum Stadtmuseum. Der Sprayer ist an der Südwand', ['stadt', 56, 54]);
}
// Was das Funkgerät dazu anbietet
export function funkEinsatz(S) {
  const f = Object.fromEntries(EINSAETZE.flatMap(e => [e.id, e.id + '_ok', e.id + '_mit']).map(n => ['e_' + n, S.hat('e_' + n)]));
  for (const n of ['k2brief', 'k2lotte', 'k3', 'k3brief', 'k3nacht', 'k4', 'k5brief', 'k5deckel', 'k6']) f[n] = S.hat(n);
  const neu = angebot(f), an = EINSAETZE.find(e => laeuft(f, e)), o = [];
  if (neu) o.push({ text: neu.text, akt: neu.akt });
  if (an) o.push({ text: `Wohin noch mal? (${an.ruf})`, akt: 'f_e_wohin' });
  return o;
}
function fertig(S, id) { S.flag(`e_${id}_ok`, true); weiter(S); S.speichern(); }

export const AKT_EINSATZ = {
  async f_e_wohin(S) { const e = EINSAETZE.find(q => S.hat('e_' + q.id) && !S.hat(`e_${q.id}_ok`)); if (e) zielEinsatz(S, e.id); },

  // ---------------------------------------------------------------- Tag 2: Eilfahrt
  async f_e_eil(S) {
    await S.sag(FUNK, 'Leitstelle an alle: Im Krankenhaus fehlt eine seltene Blutkonserve. Sie kommt mit dem Zug und muss sofort in den Operationssaal. Wer ist in der Nähe?');
    await S.sag(KIM, 'Möwe 14 übernimmt!');
    S.flag('e_eil', true); zielEinsatz(S, 'eil'); S.speichern();
  },
  async z_e_bahn(S) {
    await S.sag(BAHN, 'Da sind Sie ja! Hier, die Kühlbox. Bitte nicht werfen, da drin steckt ein halbes Leben.');
    await S.sag(OTTO, 'Blaulicht, Sirene, und trotzdem mit Verstand, Kim. Der Osten ist links. Nein. Rechts. Fahr einfach dem Pfeil nach!');
    S.flag('e_eil_mit', true); zielEinsatz(S, 'eil'); S.blaulichtAn(2);
    S.eil(EIL_ZEIT, '🩸 Kühlbox');
  },
  async z_e_klinik(S) {
    const e = S.eilEnde(); S.blaulichtAn(0);
    if (e.rest > 0) {
      await S.sag(SANI, 'Auf die Sekunde! Der Operationssaal wartet schon. Danke, Möwe 14!');
      S.orden('eil2');
    } else await S.sag(SANI, 'Endlich! Die Ärztin hat schon zweimal gefragt. Es reicht noch. Danke!');
    if (e.rumms) await S.sag(OTTO, 'Und beim nächsten Mal ohne Beule, Kim. Blut mag es nicht, wenn man es schüttelt.');
    S.notiz('Eilfahrt mit einer Blutkonserve vom Bahnhof ins Krankenhaus.');
    fertig(S, 'eil');
  },

  // ---------------------------------------------------------------- Tag 3: Die Dame am See
  async f_e_dame(S) {
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Das Seniorenheim Abendsonne vermisst eine Bewohnerin. Frau Behrens, 86 Jahre. Graues Haar, braune Jacke, Rock. Sie geht gern am großen See spazieren.');
    await S.sag(OTTO, 'Dann Augen auf. Und Kim: Ruf nicht quer durch den Park. Wer sich verlaufen hat, erschrickt leicht.');
    S.flag('e_dame', true); zielEinsatz(S, 'dame'); S.speichern();
  },
  async e_falsch(S, d) {
    if (d.id === 'e_p1') return S.sag(FRAU, 'Behrens? Nein, ich heiße Jule und bin 34. Sehe ich heute wirklich so müde aus?');
    if (d.id === 'e_p2') return S.sag(HERR, 'Eine Dame mit grauem Haar? Die stand vorhin am Wasser und hat mit den Enten geredet. Auf der Nordseite.');
    return S.sag(FRAU, 'Ich warte hier nur auf meinen Mann. Der ist seit einer Stunde Brötchen holen.');
  },
  async e_dame(S) {
    if (S.hat('e_dame_mit')) return S.sag(DAME, 'Fahren wir mit Blaulicht? Nur ein kleines bisschen?');
    await S.sag(DAME, 'Psst. Sonst fliegt er weg. Der Erpel da vorn heißt Heinrich, wie mein Mann. Heinrich hat mir genau hier einen Antrag gemacht. 1961.');
    let falsch = false;
    for (;;) {
      const a = await S.wahl(KIM, 'Wie bekommst du sie nach Hause?', [
        '„Sie kommen jetzt sofort mit!“',
        '„Und was haben Sie geantwortet?“',
        '„Heinrich ist nur eine Ente.“',
      ]);
      if (a === 1) break;
      falsch = true;
      await S.sag(DAME, a === 0 ? 'In dem Ton? Junger Mann, ich habe drei Söhne großgezogen. Noch einmal, und zwar freundlich.' : 'Ein Erpel, bitte. Und er hört Sie.');
    }
    await S.sag(DAME, 'Ich habe gesagt: Frag mich morgen noch mal, es regnet. Er hat gefragt. Jeden Tag, eine Woche lang. Ach, ist es schon so spät? Bringen Sie mich heim?');
    if (!falsch) S.orden('dame3');
    S.flag('e_dame_mit', true); zielEinsatz(S, 'dame'); S.speichern();
  },
  async z_e_heim(S) {
    if (!S.hat('e_dame_mit')) return;
    await S.sag(HEIM, 'Frau Behrens! Wir haben überall gesucht!');
    await S.sag(DAME, 'Ich war verabredet. Und dieser Polizist kann zuhören. Das findet man selten.');
    S.notiz('Frau Behrens (86) am großen See gefunden und ins Seniorenheim gebracht. Sie war mit einem Erpel verabredet.');
    fertig(S, 'dame');
  },

  // ---------------------------------------------------------------- Tag 5: Der Sprayer
  async f_e_spray(S) {
    await S.sag(FUNK, 'Leitstelle an Möwe 14: Am Stadtmuseum besprüht jemand die Südwand. Am helllichten Tag.');
    await S.sag(OTTO, 'Ohne Sirene, Kim. Halt an der Ecke und geh zu Fuß. Der rennt sonst, bevor du die Tür aufhast.');
    S.flag('e_spray', true); zielEinsatz(S, 'spray'); S.speichern();
  },
  async e_spray(S) {
    if (S.hat('e_spray_ok')) return;
    await S.sag(KIM, 'Polizei! Dose runter!');
    S.renn('e_spray', SPRAY_HATZ);
    await S.sag(SPRAY, 'Mist!');
    for (;;) {
      S.ziel('Fang den Sprayer!', null);
      if (await S.verfolge('e_spray', SPRAY_HATZ)) break;
      await S.sag(OTTO, 'Er läuft immer nur ums Museum herum! Noch einmal. Schneid ihm den Weg ab!');
    }
    S.lass('e_spray');
    await S.sag(SPRAY, 'Ist ja gut! Ich wollte nur eine Möwe malen. Die Wand war so leer.');
    const a = await S.wahl(KIM, 'Was sagst du?', [
      '„Die Möwe ist sogar gut. Aber die Wand gehört dir nicht.“',
      '„Das wird eine Anzeige. Und putzen darfst du auch.“',
    ]);
    if (a === 0) await S.sag(SPRAY, 'Echt? Gut? Das hat noch keiner gesagt. Ich mache sie wieder weg. Versprochen.');
    else await S.sag(SPRAY, 'Mit der Zahnbürste? Oh Mann. Sagen Sie es bitte nicht meiner Mutter.');
    await S.sag(OTTO, 'Möwe 12 holt ihn ab, mit Eimer und Bürste. Und die Dose behalten wir.');
    S.notiz('Einen Sprayer am Stadtmuseum gestellt. Er putzt die Wand selbst wieder sauber.');
    fertig(S, 'spray');
  },
};

export const ZONEN_EINSATZ = [
  { id: 'ze1', ort: 'stadt', x: BAHNHOF[0], z: BAHNHOF[1], r: 16, akt: 'z_e_bahn', wenn: 'e_eil', bis: 'e_eil_mit' },
  { id: 'ze2', ort: 'stadt', x: KLINIK[0], z: KLINIK[1], r: 16, akt: 'z_e_klinik', wenn: 'e_eil_mit', bis: 'e_eil_ok' },
  { id: 'ze3', ort: 'stadt', x: HEIMTOR[0], z: HEIMTOR[1], r: 16, akt: 'z_e_heim', wenn: 'e_dame_mit', bis: 'e_dame_ok' },
];

export function einsatzDaten() {
  const L = (modell, art, mehr = {}) => ({ hemd: '#8a8a8a', hose: '#2a2f3a', haut: '#f0c8a0', haar: '#7a5a3a', modell, art, ...mehr });
  const BEHRENS = L('p5', 'frau', { hemd: '#c9b28a', hose: '#5a4a3a', haar: '#d8d8dc' });
  return { deko: [], dinge: [
    { id: 'e_bild', art: 'graffito', x: 57.6, z: 42.32, h: 0, wenn: 'e_spray', bis: 'k6' },
  ], leute: [
    { id: 'e_bahn', x: -362, z: 78, h: -1.6, name: BAHN, wenn: 'e_eil', bis: 'e_eil_mit', look: L('p2', 'mann', { hemd: '#1f2f4a', muetze: '#1f2f4a' }) },
    { id: 'e_sani', x: -238, z: 343, h: -1.6, name: SANI, wenn: 'e_eil', bis: 'e_eil_ok', look: L('sani', 'mann') },
    { id: 'e_p1', x: 97, z: 387, h: -2.2, name: FRAU, akt: 'e_falsch', nah: 3, wenn: 'e_dame', bis: 'e_dame_mit', look: L('p7', 'frau') },
    { id: 'e_p2', x: 88.5, z: 349.5, h: -0.8, name: HERR, akt: 'e_falsch', nah: 3, wenn: 'e_dame', bis: 'e_dame_mit', look: L('p6', 'mann') },
    { id: 'e_p3', x: 31, z: 383, h: 2.2, name: FRAU, akt: 'e_falsch', nah: 3, wenn: 'e_dame', bis: 'e_dame_mit', look: L('p3', 'frau') },
    { id: 'e_dame', x: 60.5, z: 342.5, h: 0, name: FRAU, akt: 'e_dame', nah: 3, wenn: 'e_dame', bis: 'e_dame_mit', look: BEHRENS },
    { id: 'e_dame', folgt: true, name: DAME, akt: 'e_dame', wenn: 'e_dame_mit', bis: 'e_dame_ok', look: BEHRENS },
    { id: 'e_heim', x: 376, z: 346, h: -2.4, name: HEIM, wenn: 'e_dame_mit', bis: 'e_dame_ok', look: L('p1', 'frau') },
    { id: 'e_spray', x: MUSEUM[0], z: MUSEUM[1], h: Math.PI, name: SPRAY, akt: 'e_spray', nah: 9, wenn: 'e_spray', bis: 'e_spray_ok', look: L('p8', 'mann', { hemd: '#f4f2ea' }),
      sieh: 'Er hat eine Spraydose in der Hand und Farbe an den Fingern.' },
  ] };
}

export const tabellenSaetzeEinsatz = () => [];
