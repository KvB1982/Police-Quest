// Prüft die große Stadt ohne Bildschirm:  node tools/stadt.mjs
//   - der Stadtplan: wie viele Straßen, Häuser, Bäume; kein Haus steht auf einer Straße, alle Straßen hängen zusammen
//   - die Stellen der Geschichte (Tag 1) sind frei, man kommt zu Fuß hin
//   - der Verkehr: zwei Minuten vorspulen – niemand fährt ineinander, niemand bleibt für immer stehen, kein Fußgänger läuft im Haus
import { PLAN, GROSS, FLEET, BESONDERE, woBinIch, imHindernis, ortAuf } from '../js/stadtplan.js';
import { ORTE } from '../js/daten.js';
import { neuerVerkehr } from '../js/verkehr.js';

let fehler = 0;
const pruefe = (ok, text) => { console.log((ok ? '  ok      ' : '  FEHLER  ') + text); if (!ok) fehler++; };
const P = PLAN;

console.log(`Stadt: ${GROSS[2] - GROSS[0]} m breit, ${GROSS[3] - GROSS[1]} m tief · ${P.wege.length} Straßen · ${P.knoten.length} Kreuzungen · ${P.kanten.length} Straßenstücke`);
console.log(`       ${P.haeuser.length} Häuser · ${P.baeume.length} Bäume · ${P.laternen.length} Laternen · ${P.parker.length} parkende Autos · ${P.deko.length} Kleinteile`);
pruefe(P.haeuser.length > 1300, 'mehr als 1300 Häuser');
const arten = new Set(P.wege.map(W => W.art));
pruefe(['gasse', 'ring', 'autobahn', 'sack'].every(a => arten.has(a)), 'es gibt Gassen, Ringstraßen, Sackgassen und eine Autobahn');
const schraeg = P.haeuser.filter(h => Math.abs(Math.sin(2 * h.dreh)) > 0.2).length;
pruefe(schraeg > P.haeuser.length * 0.3, `viele Häuser stehen schräg (${schraeg}) – die Stadt ist kein Schachbrett mehr`);
// Jedes Haus an fünf Stellen prüfen (Mitte und vier Ecken, die Ecken ein Stück nach innen gerückt)
const proben = h => [[h.x, h.z], ...h.ecken.map(p => [h.x + (p[0] - h.x) * 0.9, h.z + (p[1] - h.z) * 0.9])];
const aufStrasse = P.haeuser.filter(h => !h.fest && proben(h).some(([x, z]) => { const n = P.strasseNah(x, z); return n[1] && n[3] < n[1].b / 2 - 0.3; }));
pruefe(aufStrasse.length === 0, `kein Haus steht auf einer Fahrbahn (${aufStrasse.length}${aufStrasse.length ? ': ' + aufStrasse.slice(0, 3).map(h => `${h.schild || h.typ} ${h.x | 0}/${h.z | 0}`).join(', ') : ''})`);
const imWasser = P.haeuser.filter(h => proben(h).some(([x, z]) => x > FLEET[0] && x < FLEET[2] && z > FLEET[1] && z < FLEET[3]));
pruefe(imWasser.length === 0, `kein Haus steht im Fleet (${imWasser.length})`);
pruefe(P.haeuser.filter(h => h.typ === 'besonders').length === BESONDERE.length, `alle ${BESONDERE.length} besonderen Häuser haben einen Platz gefunden`);
pruefe(P.bruecken.length >= 4 && P.uebergaenge.length >= 2, `${P.bruecken.length} Brücken über das Fleet, ${P.uebergaenge.length} Bahnübergänge`);
// Kommt man von jeder Kreuzung zu jeder anderen? (Sonst gäbe es Straßen, zu denen kein Weg führt.)
const gesehen = new Set([0]), offen = [0];
while (offen.length) { const k = offen.pop(); for (const e of P.knoten[k].kanten) { const n = e.a === k ? e.b : e.a; if (!gesehen.has(n)) { gesehen.add(n); offen.push(n); } } }
pruefe(gesehen.size === P.knoten.length, `alle Straßen hängen zusammen (${gesehen.size} von ${P.knoten.length} Kreuzungen erreichbar)`);
const kurz = P.kanten.filter(e => e.l < 14);
pruefe(kurz.length === 0, `keine Kreuzungen direkt hintereinander (${kurz.length})`);

// Die Stellen der Geschichte: Dinge und Leute in der Stadt dürfen nicht in einem Haus oder Baum stecken
const S = ORTE.stadt;
for (const d of [...S.dinge, ...S.leute]) {
  if (d.x === undefined) continue;
  const zu = P.fest.find(q => imHindernis(d.x, d.z, q, d.art === 'tuer' ? -0.5 : 0.2));
  pruefe(!zu, `${d.name} (${d.x}, ${d.z}) ist frei – ${woBinIch(d.x, d.z)}`);
}
pruefe(woBinIch(40, 0) === 'Wachstraße', 'vor der Wache heißt die Straße Wachstraße');

// Verkehr: an fünf Stellen der Stadt je zwei Minuten laufen lassen
const t0 = Date.now(); let v, sp, eng = 0, imHaus = 0, fest = 0, wenig = 0;
for (const [sx, sz] of [[-300, 300], [0, 700], [450, 200], [-640, 140], [40, 0]]) {
  v = neuerVerkehr(); sp = { x: sx, z: sz, r: 0.4 }; const standZeit = new Map();
  for (let i = 0; i < 60 * 120; i++) {
    v.schritt(1 / 60, sp, false);
    if (i % 30) continue;
    for (const a of v.autos) { if (!a.da) continue;
      standZeit.set(a, a.v < 0.05 ? (standZeit.get(a) || 0) + 0.5 : 0);
      for (const b of v.autos) if (a !== b && b.da && Math.hypot(a.x - b.x, a.z - b.z) < 2.2) eng++; }
    for (const m of v.leute) if (m.da && P.fest.some(q => imHindernis(m.x, m.z, q, -0.2))) imHaus++;
  }
  if (v.autos.filter(a => a.da).length < 30) wenig++;
  // Wer vor dir steht, darf warten (du stehst ja vielleicht auf der Straße). Alle anderen dürfen nicht ewig stehen.
  fest += [...standZeit].filter(([a, t]) => t > 40 && Math.hypot(a.x - sp.x, a.z - sp.z) > 60).length;
}
console.log(`Verkehr: ${v.autos.filter(a => a.da).length} Autos, ${v.leute.filter(m => m.da).length} Fußgänger, 5-mal 2 Minuten in ${Date.now() - t0} ms`);
pruefe(wenig === 0, 'überall genug Autos unterwegs');
pruefe(eng === 0, `kein Auto fährt in ein anderes (${eng / 2} Mal zu nah)`);
pruefe(fest === 0, `kein Auto steht länger als 40 Sekunden (${fest})`);
pruefe(imHaus === 0, `kein Fußgänger läuft durch ein Haus oder einen Baum (${imHaus})`);
// Rettungsgasse: Du rollst mit Blaulicht langsam die Straße entlang. Alle in der Nähe lenken an den rechten Rand und halten dort –
// und zwar lenkend: Solange ein Auto zur Seite kommt, rollt es und seine Nase ist gedreht (kein Schieben quer zur Fahrtrichtung).
{ sp.h = 0; let quer = 0, schief = 0;
  for (let i = 0; i < 60 * 9; i++) { sp.z += 0.01; const vor = v.autos.map(a => [a, a.rand, a.kurve]); v.schritt(1 / 60, sp, true);
    for (const [a, r, k] of vor) if (a.da && !k && !a.kurve && Math.abs(a.rand - r) > 0.004) { quer++; if (Math.abs(a.v) < 0.3 || Math.abs(a.schraeg) < 0.02) schief++; } }
  const nah = v.autos.filter(a => a.da && !a.kurve && Math.hypot(a.x - sp.x, a.z - sp.z) < 50);
  pruefe(nah.every(a => a.v < 0.5), `mit Blaulicht halten die ${nah.length} Autos in der Nähe an`);
  pruefe(nah.some(a => a.rand > 0.3) || !nah.length, `sie stehen dabei am rechten Rand (${nah.filter(a => a.rand > 0.3).length} von ${nah.length} sind zur Seite gefahren)`);
  pruefe(schief <= quer * 0.1, `wer zur Seite fährt, rollt und lenkt dabei (${quer} Schritte zur Seite, ${schief} davon ohne gedrehte Nase)`);
}
// Hindernis auf der Spur (ein abgestellter Wagen): Die Autos fahren daran vorbei, es gibt keinen Stau.
{ const e = P.kanten.filter(e => e.weg.art === 'strasse' && e.weg.b >= 10 && e.l > 90).sort((a, b) => Math.hypot(P.knoten[a.a].x, P.knoten[a.a].z) - Math.hypot(P.knoten[b.a].x, P.knoten[b.a].z))[3];
  const o = ortAuf(e.weg, e.s0 + e.l / 2), ab = e.weg.b / 4 - 0.5, hx = o[0] - o[3] * ab, hz = o[1] + o[2] * ab;
  const v2 = neuerVerkehr(), ich = { x: hx + o[3] * 25, z: hz - o[2] * 25, r: 0.4 }, wagen = [{ x: hx, z: hz, r: 1.3 }], steht = new Map(), vorher = new Map();
  let durch = 0, lang = 0, rammt = 0, eng2 = 0;
  for (let i = 0; i < 60 * 240; i++) { v2.schritt(1 / 60, ich, false, wagen);
    for (const a of v2.autos) { if (!a.da) continue;
      const vor = (a.x - hx) * o[2] + (a.z - hz) * o[3], ab2 = Math.hypot(a.x - hx, a.z - hz), war = vorher.get(a);
      if (a.e === e && a.richtung > 0 && !a.kurve) { if (war !== undefined && war < 0 && vor >= 0) durch++; vorher.set(a, vor); } else vorher.delete(a);
      if (ab2 < 1.9) rammt++;
      if (i % 30 === 0 && ab2 < 60) { const t = a.v < 0.05 ? (steht.get(a) || 0) + 0.5 : 0; steht.set(a, t); lang = Math.max(lang, t);
        for (const b of v2.autos) if (a !== b && b.da && Math.hypot(a.x - b.x, a.z - b.z) < 2.0) eng2++; } } }
  console.log(`Hindernis auf der ${e.weg.name}: ${durch} Autos sind in 4 Minuten daran vorbeigefahren, längstes Stehen ${lang} s`);
  pruefe(durch >= 6, `Autos fahren um ein Hindernis auf ihrer Spur herum (${durch})`);
  pruefe(lang <= 30, `dabei steht keiner länger als 30 Sekunden (${lang})`);
  pruefe(rammt === 0, `keiner fährt in das Hindernis (${rammt})`);
  pruefe(eng2 === 0, `keiner fährt dabei in ein anderes Auto (${eng2 / 2})`);
}
// Fußgänger: gehen nicht durcheinander hindurch, nicht durch Laternen und nicht durch Leute der Geschichte
{ const v3 = neuerVerkehr(), ich = { x: -40, z: -1.5, r: 0.4 }, zeuge = [{ x: -30, z: 6, r: 0.35 }]; let paare = 0, lat = 0, zeug = 0, mal = 0;
  for (let i = 0; i < 60 * 120; i++) { ich.x += Math.sin(i / 200) * 0.01; v3.schritt(1 / 60, ich, false, [], [], zeuge); if (i % 20) continue;
    const da = v3.leute.filter(m => m.da);
    for (let a = 0; a < da.length; a++) { mal++; for (let b = a + 1; b < da.length; b++) if (Math.hypot(da[a].x - da[b].x, da[a].z - da[b].z) < 0.4) paare++;
      if (P.laternen.some(l => Math.hypot(l.x - da[a].x, l.z - da[a].z) < 0.25)) lat++;
      if (Math.hypot(da[a].x - zeuge[0].x, da[a].z - zeuge[0].z) < 0.5) zeug++; } }
  pruefe(paare <= mal * 0.002, `Fußgänger gehen nicht durcheinander hindurch (${paare} Mal zu nah bei ${mal} Proben)`);
  pruefe(lat <= mal * 0.002, `Fußgänger gehen nicht durch Laternen (${lat})`);
  pruefe(zeug === 0, `Fußgänger gehen um Leute der Geschichte herum (${zeug})`);
}

// Review vom 11.12.2026, Paket 4: nachts weniger Verkehr, Fußgänger schieben deinen Wagen nicht weg, die Hupe macht den Weg frei
{ const v4 = neuerVerkehr(), ich = { x: -40, z: -1.5, r: 0.4, dichte: [1, 1] };
  for (let i = 0; i < 60 * 20; i++) v4.schritt(1 / 60, ich, false);
  const tag = [v4.autos.filter(c => c.da).length, v4.leute.filter(m => m.da).length];
  ich.dichte = [0.2, 0.08]; let nahWeg = 0;
  for (let i = 0; i < 60 * 180; i++) { const vor = v4.autos.filter(c => c.da && Math.hypot(c.x - ich.x, c.z - ich.z) < 100); v4.schritt(1 / 60, ich, false); nahWeg += vor.filter(c => !c.da).length; }
  const nacht = [v4.autos.filter(c => c.da).length, v4.leute.filter(m => m.da).length];
  pruefe(nacht[0] <= tag[0] * 0.35 && nacht[1] <= tag[1] * 0.35 && nacht[0] > 0, `mitten in der Nacht ist wenig los (Autos ${tag[0]} → ${nacht[0]}, Fußgänger ${tag[1]} → ${nacht[1]})`);
  pruefe(nahWeg === 0, `dabei verschwindet kein Auto vor deinen Augen (${nahWeg} näher als 100 m)`);
  ich.dichte = [1, 1]; for (let i = 0; i < 60 * 60; i++) v4.schritt(1 / 60, ich, false);
  pruefe(v4.autos.filter(c => c.da).length >= tag[0] - 4, `am Morgen sind alle wieder da (${v4.autos.filter(c => c.da).length} Autos)`);
}
{ // Dein Wagen steht quer auf einem Gehweg, auf dem Leute gehen. Im Spiel wird der Wagen von jedem weggedrückt, der näher als 1,35 m an einen seiner zwei Kreise kommt.
  const v5 = neuerVerkehr(), ich = { x: -40, z: -1.5, r: 1.2, h: 0, v: 0 };
  for (let i = 0; i < 60 * 30; i++) v5.schritt(1 / 60, ich, false);
  // eine Stelle suchen, an der gerade jemand entlanggeht: 4 m vor ihm parken
  const m = v5.leute.filter(m => m.da && !m.pause && !m.ecke).sort((a, b) => Math.hypot(a.x - ich.x, a.z - ich.z) - Math.hypot(b.x - ich.x, b.z - ich.z))[0];
  ich.x = m.x + Math.sin(m.h) * 4; ich.z = m.z + Math.cos(m.h) * 4; ich.h = m.h + Math.PI / 2;
  let eng = 9, vorbei = false; const start = [m.x, m.z];
  for (let i = 0; i < 60 * 40; i++) { v5.schritt(1 / 60, ich, false);
    for (const q of v5.leute) if (q.da) for (const k of [1.25, -1.25]) eng = Math.min(eng, Math.hypot(q.x - ich.x - Math.sin(ich.h) * k, q.z - ich.z - Math.cos(ich.h) * k));
    if (Math.hypot(m.x - start[0], m.z - start[1]) > 7) vorbei = true; }
  pruefe(eng >= 1.36, `Fußgänger schieben deinen stehenden Wagen nicht weg (kommen bis auf ${eng.toFixed(2)} m an seine Kreise, weggedrückt würde er unter 1,35 m)`);
  pruefe(vorbei, 'der Fußgänger bleibt nicht vor dem Wagen hängen, er geht außen herum weiter');
  // Hupe: Jemand steht 6 m vor dem stehenden Wagen. Ohne Hupe bleibt er, mit Hupe geht er zur Seite.
  const q = v5.leute.find(q => q.da); const stell = () => { q.x = ich.x + Math.sin(ich.h) * 6; q.z = ich.z + Math.cos(ich.h) * 6; q.pause = 3; q.ecke = null; };
  const quer = () => Math.abs((q.x - ich.x) * Math.cos(ich.h) - (q.z - ich.z) * Math.sin(ich.h));
  stell(); for (let i = 0; i < 90; i++) v5.schritt(1 / 60, ich, false); const ohne = quer();
  stell(); ich.hupe = true; for (let i = 0; i < 90; i++) v5.schritt(1 / 60, ich, false); const mit = quer(); ich.hupe = false;
  pruefe(ohne < 1 && mit > 2.5, `Hupe: Wer vor dem stehenden Wagen steht, geht zur Seite (ohne Hupe ${ohne.toFixed(1)} m neben der Spur, mit Hupe ${mit.toFixed(1)} m)`);
}

console.log(fehler ? `\n${fehler} Fehler` : '\nAlles in Ordnung.');
process.exit(fehler ? 1 : 0);
