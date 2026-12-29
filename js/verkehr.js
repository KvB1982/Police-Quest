// Blaulicht über Möwenbrück – Verkehr und Fußgänger (ohne three.js, läuft auch in node).
//
// Autos fahren auf dem Straßennetz aus stadtplan.js: immer rechts, von Kreuzung zu Kreuzung. An jeder Kreuzung würfeln sie,
// wohin es weitergeht. Sie halten Abstand, lassen an der Kreuzung immer nur ein Auto gleichzeitig fahren und bremsen,
// wenn jemand vor ihnen fährt oder geht (auch du). Steht etwas auf ihrer Spur (ein Unfallwagen, dein abgestellter Streifenwagen),
// lenken sie daran vorbei – wenn nötig über die Gegenspur, sobald dort frei ist. Mit Blaulicht lenken alle in der Nähe
// an den rechten Rand und halten dort: die Rettungsgasse.
// Fußgänger laufen auf dem Gehweg um ihren Häuserblock. Sie gehen umeinander, um Laternen und um dich herum. Autos und Fußgänger gibt es nur in deiner Nähe –
// wer zu weit weg ist, wird woanders in der Nähe neu hingestellt. Alle Zahlen sind geschätzt.

import { PLAN, ortAuf, wuerfel, imHindernis, AUTO_ARTEN } from './stadtplan.js';

export const AUTOS = 46, LEUTE = 44;
const TEMPO = 10.5;            // Meter pro Sekunde (etwa 38 km/h) – auf dem Ring etwas mehr, auf der Autobahn gut doppelt so viel
const WEG_AUTO = 340, NEU_AUTO = [110, 290];     // so weit weg wird ein Auto versetzt · in diesem Abstand taucht es neu auf
const WEG_MENSCH = 175, NEU_MENSCH = [28, 150];
const GASSE_TEMPO = 3.2;        // so schnell rollen sie noch, während sie mit Blaulicht hinter sich an den Rand lenken (Meter pro Sekunde)
const VORBEI_TEMPO = 5.5;       // so schnell fährt ein Auto an einem Hindernis vorbei
const VORBEI_SIEHT = 30;        // so weit voraus sieht ein Auto ein Hindernis auf seiner Spur und fängt an auszuweichen (Meter)
const VORBEI_LUFT = 1.2;        // so viel Abstand hält die Mitte des Autos zum Rand des Hindernisses (halbe Autobreite und etwas Luft)
const QUER = 0.55;              // so schnell kann ein Auto zur Seite: dieser Anteil von seinem Tempo (ein stehendes Auto kann nicht zur Seite)
const GEGEN_FREI = 26;          // so weit hinter dem Hindernis muss die Gegenspur frei sein, bevor ein Auto hinüberlenkt
const STEHT_NACH = 1.5;         // so lange musst du stehen, bis die Autos um dich herumfahren, statt hinter dir zu warten (Sekunden)
const MENSCH_PLATZ = 0.62, LATERNE_PLATZ = 0.42, KIM_PLATZ = 0.8;      // so viel Abstand halten Fußgänger voneinander · von einer Laterne · von dir
const ZURUECK = 1.2;           // so schnell rollt ein weggeschobenes Auto zurück an seinen Platz (Meter pro Sekunde)
// Nachts ist weniger los (sp.dichte = [Anteil Autos, Anteil Fußgänger]): Wer zu viel ist, verschwindet erst, wenn er so weit weg ist, dass man es nicht sieht.
const NACHT_WEG_AUTO = 120, NACHT_WEG_MENSCH = 60;
const HUPE_VOR = 14, HUPE_BREIT = 2.6;      // Hupe: Fußgänger so weit vor dir und so breit gehen zur Seite, auch wenn du stehst
const WAGEN_PLATZ = 1.5, UM_WAGEN = 3.0;      // so viel Abstand halten Fußgänger von deinem Wagen (er zählt als zwei Kreise: vorn und hinten) · in diesem Abstand von der Wagenmitte gehen sie im Bogen um ihn herum
const WEICHT_VOR = 16, WEICHT_BREIT = 3.2, WEICHT_TEMPO = 3.4;      // Fußgänger weichen aus: so weit vor dir, so breit, so schnell
export const STREIFE_JEDES = 11;   // jedes wievielte Auto im Verkehr ein Streifenwagen auf Streife ist (bei 46 Autos sind das 4)
const GASSE = 55;              // mit Blaulicht halten Autos in diesem Umkreis an
// Gesperrte Straße (Unfall, Einsatz): Regeln Kollegen dort den Verkehr, biegen die Autos an der Kreuzung gar nicht erst ein (umleiten).
// Wer schon drin ist, hält vor dem Posten mit der Kelle oder im Stau vor der Sperre und wendet.
const POSTEN_SIEHT = 26, POSTEN_HALT = 8;      // so weit vor dem Posten bremst ein Auto · so weit vor ihm hält es
const SPERRE_SIEHT = 75;                        // so weit vor der Sperre wendet ein Auto, das im Stau steht
const GEDULD_POSTEN = [0.7, 1.8], GEDULD_STAU = [2.2, 4.5];     // so lange wartet ein Auto, bis es wendet (Sekunden): vor dem Posten · im Stau
const WENDE_TEMPO = 2.6;                        // so schnell fährt ein Auto beim Wenden (Meter pro Sekunde)
const spur = W => W.art === 'autobahn' ? 3.9 : W.b / 4 - 0.5;                 // so weit rechts von der Straßenmitte fährt ein Auto
const schnell = W => W.art === 'autobahn' ? 2.3 : W.art === 'ring' || W.b >= 14 ? 1.25 : W.art === 'rampe' ? 1.2 : 1;

const KLEIDER = ['#c0392b', '#2f6fb0', '#3d8a55', '#e0a030', '#7a4fa0', '#e8e4da', '#34495e', '#d2691e', '#5aa7c9', '#e86a8a'];
const HOSEN = ['#2a3a5a', '#333333', '#5a4a3a', '#3b5a7a', '#6a6a6a', '#1f2a33'];
const HAUT = ['#f0c8a0', '#e8b890', '#d8a878', '#b98560', '#8a5a3c'], HAAR = ['#5a3b22', '#222222', '#c9a24a', '#8a3a1a', '#b9b9b9', '#7a5a3a'];

export function neuerVerkehr(saat = 5) {
  const w = wuerfel(saat), zw = (a, b) => a + w() * (b - a);
  const K = PLAN.knoten, autos = [], leute = [], belegt = new Array(K.length).fill(null), vorrang = new Array(K.length).fill(null);       // vorrang: Wer an dieser Kreuzung am längsten wartet, fährt als Nächster
  // Das Netz für Autos: alle Kanten außer den Gassen. fahr[k] = die Kanten, die von Kreuzung k abgehen.
  const kanten = PLAN.kanten.filter(e => e.weg.art !== 'gasse'), fahr = K.map(() => []);
  for (const e of kanten) { fahr[e.a].push(e); fahr[e.b].push(e); }
  const gehwege = PLAN.wege.filter(W => W.art !== 'autobahn' && W.art !== 'rampe');
  // Kleine Such-Gitter, damit nicht jedes Bild die ganze Stadt durchsucht wird: parkende Autos, Laternen, Häuser und Bäume
  const gitter = (liste, zelle, ecken) => { const G = new Map();
    for (const q of liste) { const [x1, z1, x2, z2] = ecken(q); for (let i = Math.floor(x1 / zelle); i <= Math.floor(x2 / zelle); i++) for (let j = Math.floor(z1 / zelle); j <= Math.floor(z2 / zelle); j++) { const k = i * 4096 + j; if (!G.has(k)) G.set(k, []); G.get(k).push(q); } }
    return (x, z) => G.get(Math.floor(x / zelle) * 4096 + Math.floor(z / zelle)) || LEER; };
  const LEER = [];
  const parkerBei = gitter(PLAN.parker, 12, p => [p.x - 6.5, p.z - 6.5, p.x + 6.5, p.z + 6.5]);       // liefert alle Parker, die näher als etwa 6,5 m sein können
  const parktHier = (x, z) => parkerBei(x, z).some(p => Math.abs(p.x - x) < 5.5 && Math.abs(p.z - z) < 5.5 && Math.hypot(p.x - x, p.z - z) < 5.5);
  const laterneBei = gitter(PLAN.laternen, 6, p => [p.x - 0.6, p.z - 0.6, p.x + 0.6, p.z + 0.6]);
  const festBei = gitter(PLAN.fest.filter(q => !q.park), 16, q => [q[0] - 0.6, q[1] - 0.6, q[2] + 0.6, q[3] + 0.6]);
  // Steht die Stelle in einem Haus oder Baum? Dann hinaus zur nächsten Kante (r = so dick ist ein Mensch).
  function ausDemHaus(m, r) {
    for (const q of festBei(m.x, m.z)) {
      const o = q.o, R = o ? [-o.hb, -o.ht, o.hb, o.ht] : q;
      let px = m.x, pz = m.z; if (o) { px = (m.x - o.x) * o.c - (m.z - o.z) * o.s; pz = (m.x - o.x) * o.s + (m.z - o.z) * o.c; }
      const nx = Math.max(R[0], Math.min(px, R[2])), nz = Math.max(R[1], Math.min(pz, R[3])), dx = px - nx, dz = pz - nz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 0.0001) { px = nx + dx / d * r; pz = nz + dz / d * r; }
      else { const l = px - R[0], re = R[2] - px, ob = pz - R[1], u = R[3] - pz, k = Math.min(l, re, ob, u); if (k === l) px = R[0] - r; else if (k === re) px = R[2] + r; else if (k === ob) pz = R[1] - r; else pz = R[3] + r; }
      if (o) { m.x = o.x + px * o.c + pz * o.s; m.z = o.z - px * o.s + pz * o.c; } else { m.x = px; m.z = pz; }
    }
  }

  // Ein Stück Straße befahren: Kante e, richtung +1 = von Kreuzung a nach b, −1 = von b nach a
  function strecke(c, e, richtung) {
    const von = richtung > 0 ? e.a : e.b, nach = richtung > 0 ? e.b : e.a;
    c.e = e; c.richtung = richtung; c.von = von; c.nach = nach; c.ab = spur(e.weg); c.max = TEMPO * schnell(e.weg);
    c.s0 = fahr[von].length > 1 ? K[von].rf : 0;                                        // hier beginnt das Stück hinter der Kreuzung
    c.s1 = e.l - K[nach].rf - (fahr[nach].length >= 3 ? 5 : fahr[nach].length === 1 ? 6 : 0.5);      // hier ist die Haltelinie vor der nächsten Kreuzung
    if (c.s1 < c.s0 + 2) { c.s0 = e.l * 0.35; c.s1 = e.l * 0.65; }                        // sehr kurzes Stück
    c.kurve = null;
  }
  // Ort auf der Spur: s Meter hinter der Start-Kreuzung, "rand" Meter weiter rechts. Zurück: [x, z, Richtung x, Richtung z]
  function ortAufSpur(c, s, rand = 0) {
    const o = ortAuf(c.e.weg, c.richtung > 0 ? c.e.s0 + s : c.e.s1 - s), dx = o[2] * c.richtung, dz = o[3] * c.richtung, ab = c.ab + rand;
    return [o[0] - dz * ab, o[1] + dx * ab, dx, dz];       // rechts von der Fahrtrichtung (dx, dz) ist (−dz, dx)
  }
  function setzeAuto(c, mx, mz, anfang) {
    for (let versuch = 0; versuch < 14; versuch++) {
      const e = kanten[Math.floor(w() * kanten.length)], d = Math.hypot(K[e.a].x - mx, K[e.a].z - mz);
      if (d > NEU_AUTO[1] + 60 || (!anfang && d < NEU_AUTO[0] - 60)) continue;
      strecke(c, e, w() < 0.5 ? 1 : -1);
      c.s = zw(c.s0, c.s1); const o = ortAufSpur(c, c.s); c.x = o[0]; c.z = o[1];
      const ab = Math.hypot(c.x - mx, c.z - mz);
      if (ab > NEU_AUTO[1] || ab < (anfang ? 30 : NEU_AUTO[0]) || autos.some(o2 => o2 !== c && o2.da && Math.hypot(o2.x - c.x, o2.z - c.z) < 16)) continue;
      c.h = Math.atan2(o[2], o[3]); c.v = c.max; c.rand = 0; c.quer = 0; c.schraeg = 0; c.rueck = false; c.haelt = false; c.da = true;
      return;
    }
    c.da = false;
  }
  // Liegt eine Sperre auf diesem Straßenstück? (wird je Sperre einmal ausgerechnet und gemerkt)
  function gesperrt(e, sperren) {
    for (const sp of sperren) {
      if (!sp.kanten) { sp.kanten = new Set();
        for (const k of kanten) { const breit = k.weg.b / 2 + 2;
          for (let p = k.s0; p <= k.s1 && !sp.kanten.has(k); p += 3) { const o = ortAuf(k.weg, p); if (sp.punkte.some(q => Math.hypot(q[0] - o[0], q[1] - o[1]) < breit)) sp.kanten.add(k); } } }
      if (sp.kanten.has(e)) return true;
    }
    return false;
  }
  // Wenden: Das Auto fährt einen engen Bogen auf die Gegenspur und dann zurück, woher es kam.
  // Der Bogen ist eine Kurve mit vier Punkten: geradeaus los, hinüber, in der neuen Richtung ankommen.
  function wendeStart(c) {
    const alt = ortAufSpur(c, c.s, c.rand), e = c.e, sNeu = e.l - c.s;
    strecke(c, e, -c.richtung); c.rand = 0; c.quer = 0; c.schraeg = 0;
    c.s = Math.max(Math.min(c.s0, sNeu), Math.min(c.s1, sNeu));
    const neu = ortAufSpur(c, c.s), quer = Math.hypot(neu[0] - alt[0], neu[1] - alt[1]), L = Math.max(3.5, quer * 1.25);
    c.wende = { p0: [alt[0], alt[1]], p1: [alt[0] + alt[2] * L, alt[1] + alt[3] * L], p2: [neu[0] + alt[2] * L, neu[1] + alt[3] * L], p3: [neu[0], neu[1]], u: 0, lang: quer * 1.6 + L };
    c.warte = 0; c.wendet = (c.wendet || 0) + 1;
    c.raus = e;       // dieses Auto fährt jetzt aus der Sperre hinaus: am Posten vorbei, ohne noch einmal zu halten oder zu wenden (sonst dreht es zwischen Unfall und Posten Runde um Runde)
  }
  // Fußgänger gehen auf dem Gehweg an einer Straße entlang (rechts oder links davon).
  const gehAb = W => W.art === 'gasse' ? W.b / 2 + 0.9 : W.b / 2 + 2.1;
  function menschZiel(m) {
    const o = ortAuf(m.W, m.s), ab = gehAb(m.W) * m.seite;
    m.zx = o[0] - o[3] * ab; m.zz = o[1] + o[2] * ab;
  }
  function setzeMensch(m, mx, mz, anfang) {
    for (let versuch = 0; versuch < 12; versuch++) {
      const W = gehwege[Math.floor(w() * gehwege.length)];
      m.W = W; m.s = zw(2, W.l - 2); m.seite = W.art === 'kai' || w() < 0.5 ? 1 : -1; m.richtung = w() < 0.5 ? 1 : -1;
      menschZiel(m);
      const d = Math.hypot(m.zx - mx, m.zz - mz);
      if (d > NEU_MENSCH[1] || (!anfang && d < NEU_MENSCH[0]) || (anfang && d < 6) || m.zz < -108) continue;
      m.x = m.zx; m.z = m.zz; m.h = 0; m.da = true; m.pause = 0; m.ecke = null; return;
    }
    m.da = false;
  }

  for (let i = 0; i < AUTOS; i++) autos.push({ nr: i, art: Math.floor(w() * AUTO_ARTEN.length), farbe: Math.floor(w() * 8), da: false, polizei: i % STREIFE_JEDES === 4 });      // jedes elfte Auto ist ein Streifenwagen der Kollegen
  for (let i = 0; i < LEUTE; i++) leute.push({ hemd: KLEIDER[Math.floor(w() * KLEIDER.length)], hose: HOSEN[Math.floor(w() * HOSEN.length)], haut: HAUT[Math.floor(w() * HAUT.length)], haar: HAAR[Math.floor(w() * HAAR.length)],
    gross: zw(0.94, 1.06), tempo: zw(1.1, 1.6), schritt: w() * 6, geht: 0, da: false, nr: leute.length });

  let erstes = true, ruhe = 0, duWarst = null;
  return {
    autos, leute,
    // dt = vergangene Zeit · sp = { x, z, r } wo du gerade bist (r = wie breit) · blaulicht = fährst du mit Blaulicht und Sirene?
    // imWeg = Liste von { x, z, r }: Dinge, die auf der Straße stehen (Unfallwagen, dein abgestellter Streifenwagen …)
    // sperren = Liste von { punkte: [[x, z], …], posten: [[x, z], …] }: gesperrte Straßen, an denen Kollegen den Verkehr regeln.
    //   punkte = was auf der Straße steht, posten = wo die Kollegen mit der Kelle stehen. Das Objekt muss von Bild zu Bild dasselbe bleiben.
    // meiden = Liste von { x, z, r }: Leute der Geschichte, um die Fußgänger herumgehen (Otto, Zeugen, Kollegen …)
    schritt(dt, sp, blaulicht, imWeg = [], sperren = [], meiden = []) {
      // Stehst du schon eine Weile? Dann bist du für die Autos ein Hindernis wie ein abgestelltes Auto: Sie fahren um dich herum.
      ruhe = duWarst && Math.hypot(sp.x - duWarst[0], sp.z - duWarst[1]) < 0.4 * Math.max(dt, 0.001) + 0.002 ? ruhe + dt : 0; duWarst = [sp.x, sp.z];
      const duStehst = ruhe > STEHT_NACH, imAuto = sp.h !== undefined;
      const hind = duStehst ? imWeg.concat([{ x: sp.x, z: sp.z, r: imAuto ? 1.3 : 0.6 }]) : imWeg;
      const dichte = sp.dichte || [1, 1], autosDa = Math.round(AUTOS * dichte[0]), leuteDa = Math.round(LEUTE * dichte[1]);
      for (const c of autos) {
        // Gar kein Verkehr (dichte 0, der Kai ist gesperrt): Dann ist auch das Auto nebenan sofort weg.
        // Nachts fahren weniger Autos: Die überzähligen bleiben weg (und wer noch fährt, verschwindet erst weit weg von dir).
        if (c.nr >= autosDa && (!c.da || !autosDa || Math.hypot(c.x - sp.x, c.z - sp.z) > NACHT_WEG_AUTO)) { if (c.da) { if (c.kurve) belegt[c.kurve.k] = null; c.kurve = null; c.wende = null; c.da = false; } continue; }
        // Hat dein Wagen dieses Auto zur Seite geschoben? Dann rollt es langsam an seinen Platz zurück, sobald du weg bist.
        if (c.ox || c.oz) { const weit = Math.hypot(c.ox, c.oz), fern = Math.hypot(c.x - sp.x, c.z - sp.z) > 5.5; if (fern) { const f = Math.max(0, 1 - ZURUECK * dt / Math.max(weit, 0.001)); c.ox *= f; c.oz *= f; if (weit < 0.02) c.ox = c.oz = 0; } }
        if (!c.da || Math.hypot(c.x - sp.x, c.z - sp.z) > WEG_AUTO) { if (c.kurve) belegt[c.kurve.k] = null; setzeAuto(c, sp.x, sp.z, erstes); if (!c.da) continue; }
        const fx = Math.sin(c.h), fz = Math.cos(c.h);
        // Steht jemand vor mir? (ein anderes Auto oder du)
        let frei = 99;
        const bremsweg = c.v * c.v / 14;       // wer schnell ist (Autobahn), muss weiter vorausschauen und früher bremsen
        const pruefe = (x, z, breit) => { const ex = x - c.x, ez = z - c.z, vor = ex * fx + ez * fz, seite = Math.abs(ex * fz - ez * fx); if (vor > 0.5 && vor < 22 + bremsweg && seite < breit) frei = Math.min(frei, vor); };
        // Mitten in der Kreuzung zählen nur die Autos, die schon auf der neuen Straße vor mir fahren – sonst blockieren sich alle gegenseitig.
        // Wer selbst gerade über die Gegenspur an einem Hindernis vorbeifährt, hält nicht für die Entgegenkommenden: Die warten auf ihn.
        const drueben = !c.kurve && c.rand < -(c.ab - 1.2) - 0.3;
        for (const o of autos) if (o !== c && o.da && (!c.kurve || (o.e === c.e && o.richtung === c.richtung && !o.kurve)) && !(drueben && o.e === c.e && o.richtung !== c.richtung && (o.x - c.x) * fx + (o.z - c.z) * fz > 4)) pruefe(o.x, o.z, 1.7);
        if (!duStehst) pruefe(sp.x, sp.z, 1.2 + sp.r);
        // Steht etwas auf meiner Spur? Dann suche ich mir eine Linie daran vorbei ("wahl" = so weit rechts (+) oder links (−) von meiner Spur).
        // Auf einer Straße, die Kollegen gerade sperren, wird nicht ausgewichen: Dort hält man und wendet (weiter unten).
        const gasse = blaulicht && !duStehst && !c.kurve && Math.hypot(c.x - sp.x, c.z - sp.z) < GASSE;
        const vorbei = !c.kurve && !c.wende && !(sperren.length && !c.raus && gesperrt(c.e, sperren));
        let wahl = 0, langsam = 99, zurueck = false; c.haelt = false;
        if (c.kurve) {       // im Bogen durch die Kreuzung: Nur was wirklich auf dem Bogen steht, hält mich auf (nicht, was daneben am Rand parkt)
          const k = c.kurve; for (const h of hind) { if (Math.abs(h.x - c.x) > 30 || Math.abs(h.z - c.z) > 30) continue;
            for (let n = 1; n <= 8; n++) { const u = k.u + (1 - k.u) * n / 8, q = 1 - u, x = q * q * k.p0[0] + 2 * q * u * k.p1[0] + u * u * k.p2[0], z = q * q * k.p0[1] + 2 * q * u * k.p1[1] + u * u * k.p2[1];
              if (Math.hypot(h.x - x, h.z - z) < h.r + 1.0) { frei = Math.min(frei, Math.max(0.6, Math.hypot(x - c.x, z - c.z))); break; } } }
        } else if (!vorbei) for (const h of hind) pruefe(h.x, h.z, 1.2 + h.r);
        else {
          const L = ortAufSpur(c, c.s), halb = c.e.weg.b / 2, innen = c.ab - 1.2;       // innen: Weiter links als −innen ragt das Auto auf die Gegenspur
          // So weit darf es nach links und rechts: bis an den Rand der Fahrbahn – wo dort Autos parken, entsprechend weniger
          let lo = -(c.ab + halb - 1.1), hi = Math.max(0.3, halb - c.ab - 0.9);
          if (c.e.weg.art !== 'autobahn') { if (parktHier(L[0] + L[3] * (c.ab + halb), L[1] - L[2] * (c.ab + halb))) lo += 1.5; if (parktHier(L[0] - L[3] * (halb - c.ab), L[1] + L[2] * (halb - c.ab))) hi = Math.max(0.3, hi - 1.5); }
          const zu = [];       // gesperrte Streifen quer zur Spur: [von, bis, wie weit voraus]
          for (const h of hind) {
            const ex = h.x - L[0], ez = h.z - L[1]; if (Math.abs(ex) > 36 || Math.abs(ez) > 36) continue;
            const vor = ex * L[2] + ez * L[3]; if (vor < -6 || vor > VORBEI_SIEHT) continue;
            if (c.s + vor > c.s1 + 3) { pruefe(h.x, h.z, 1.2 + h.r); continue; }       // liegt schon hinter der nächsten Kreuzung
            let seite = -ex * L[3] + ez * L[2];
            if (vor > 4) { const L2 = ortAufSpur(c, c.s + vor); seite = -(h.x - L2[0]) * L2[3] + (h.z - L2[1]) * L2[2]; }       // die Straße kann eine Kurve machen: dort messen, wo das Hindernis steht
            const m = h.r + VORBEI_LUFT; if (seite + m < lo - 1 || seite - m > hi + 1) continue;       // steht ganz woanders (auf dem Gehweg, am anderen Rand)
            zu.push([seite - m, seite + m, vor]);
          }
          // Kommt mir einer entgegen, der gerade um ein Hindernis herumfährt und dabei auf meine Spur ragt? Dann rücke ich nach rechts an den Rand.
          const kommt = [];
          for (const o of autos) if (o !== c && o.da && !o.kurve && o.e === c.e && o.richtung !== c.richtung && o.rand < -(o.ab - 1.2) - 0.3) {
            const ex = o.x - L[0], ez = o.z - L[1], vor = ex * L[2] + ez * L[3]; if (vor < -4 || vor > 45) continue;
            const seite = -ex * L[3] + ez * L[2]; if (seite - 2 > hi) continue;
            const q = [seite - 2, seite + 2, vor, o]; zu.push(q); kommt.push(q);
          }
          const basis = gasse ? hi : 0;
          if (zu.length || gasse) {
            const frei2 = r => r >= lo && r <= hi && !zu.some(q => r > q[0] + 0.001 && r < q[1] - 0.001);
            let beste = null; for (const r of [basis, ...zu.flatMap(q => [q[0] - 0.05, q[1] + 0.05])]) if (frei2(r) && (beste === null || Math.abs(r - basis) < Math.abs(beste - basis))) beste = r;
            let nah = 99, weit = 0; for (const q of zu) { weit = Math.max(weit, q[2]); if (c.rand > q[0] + 0.15 && c.rand < q[1] - 0.15 && q[2] > -2.6) nah = Math.min(nah, q[3] ? q[2] - 6.5 : q[2]); }       // nah = das nächste Hindernis, an dem ich so noch nicht vorbeikomme
            if (beste === null) { beste = c.rand; if (nah < 99) frei = Math.min(frei, nah - 1.5); }       // kein Durchkommen: davor warten
            else if (beste < -innen && (c.rand > -innen - 0.4 || nah > 2 && nah < 99 || zu.some(q => !q[3] && q[2] > 3 && beste > q[0] - 0.2 && beste < q[0] + 0.2))) {       // es geht nur über die Gegenspur – und ich bin noch nicht am Hindernis vorbei: Kommt jemand entgegen?
              for (const o of autos) { if (o === c || !o.da || o.e !== c.e || o.richtung === c.richtung) continue;
                const vor = (o.x - c.x) * fx + (o.z - c.z) * fz; if (vor < -2 || vor > weit + GEGEN_FREI + o.v * 2) continue;
                if (o.haelt && o.nr > c.nr) continue;       // der wartet selbst auf mich: Einer muss fahren (der mit der kleineren Nummer)
                c.haelt = true; break; }
              if (c.haelt) { const drin = c.rand < -innen - 0.2;       // schon halb drüben? Dann zurück auf die eigene Spur – notfalls ein Stück zurücksetzen
                beste = drin ? 0 : Math.max(beste, Math.min(c.rand, 0)); let vorn = 99; for (const q of zu) if (!q[3] && q[2] > -2.6) vorn = Math.min(vorn, q[2]); if (vorn < 99) frei = Math.min(frei, vorn - 1.5); zurueck = drin && vorn < 7; nah = 99; }
            }
            wahl = beste;
            // Rechtzeitig langsam werden: Bis zum Hindernis muss das Auto zur Seite gekommen sein.
            if (nah < 99) langsam = nah < 3.6 ? 0 : nah < 10 ? 2.2 : VORBEI_TEMPO; else if (zu.length) langsam = VORBEI_TEMPO;
            // Zu dicht dran, um noch herumzulenken (das Hindernis stand plötzlich da)? Dann ein Stück zurücksetzen.
            if (nah < 3.6 && !c.haelt && c.s > c.s0 + 2 && !autos.some(o => o !== c && o.da && Math.abs(o.x - c.x) < 9 && Math.abs(o.z - c.z) < 9 && (o.x - c.x) * fx + (o.z - c.z) * fz < 0)) c.rueck = true;
            else if (nah > 6.5 || c.haelt || c.s <= c.s0 + 2) c.rueck = false;
            if (zurueck && c.s > c.s0 + 2) c.rueck = true;
          } else c.rueck = false;
          // Kommt mir auf meiner Spur einer entgegen, der gerade um ein Hindernis herumfährt? Dann früh anhalten und ihn durchlassen.
          for (const q of kommt) if (wahl > q[0] && wahl < q[1] && q[2] > 0.5) frei = Math.min(frei, q[2] - 9);
        }
        if (!vorbei) c.rueck = false;
        // Auch für Fußgänger wird gebremst – aber nur, wenn sie wirklich vor dem Auto auf der Fahrbahn sind (nicht in der Kreuzung, sonst stockt alles).
        if (!c.kurve) for (const m of leute) if (m.da && Math.abs(m.x - c.x) < 12 && Math.abs(m.z - c.z) < 12) { const ex = m.x - c.x, ez = m.z - c.z, vor = ex * fx + ez * fz; if (vor > 0.5 && vor < 10 && Math.abs(ex * fz - ez * fx) < 1.0) frei = Math.min(frei, vor); }
        let ziel = frei < 7.5 + bremsweg ? 0 : frei < 14 + bremsweg ? TEMPO * 0.45 : frei < 22 + bremsweg ? Math.min(c.max, TEMPO) : c.max;
        // Blaulicht hinter mir: langsam an den rechten Rand lenken und dort halten. Erst wenn das Auto am Rand ist, steht es.
        if (gasse) ziel = Math.abs(wahl - c.rand) > 0.2 ? Math.min(ziel, GASSE_TEMPO) : 0;
        ziel = Math.min(ziel, langsam);
        if (c.wende) {       // mitten im Wenden
          const W2 = c.wende; c.v += Math.max(-6 * dt, Math.min(2.5 * dt, Math.min(ziel, WENDE_TEMPO) - c.v)); if (c.v < 0.8) c.v = 0.8;
          W2.u = Math.min(1, W2.u + c.v * dt / W2.lang);
          const u = W2.u, q = 1 - u, a = q * q * q, b = 3 * q * q * u, d = 3 * q * u * u, g = u * u * u;
          c.x = a * W2.p0[0] + b * W2.p1[0] + d * W2.p2[0] + g * W2.p3[0] + (c.ox || 0); c.z = a * W2.p0[1] + b * W2.p1[1] + d * W2.p2[1] + g * W2.p3[1] + (c.oz || 0);
          const tx = 3 * q * q * (W2.p1[0] - W2.p0[0]) + 6 * q * u * (W2.p2[0] - W2.p1[0]) + 3 * u * u * (W2.p3[0] - W2.p2[0]), tz = 3 * q * q * (W2.p1[1] - W2.p0[1]) + 6 * q * u * (W2.p2[1] - W2.p1[1]) + 3 * u * u * (W2.p3[1] - W2.p2[1]);
          if (Math.hypot(tx, tz) > 0.01) c.h = Math.atan2(tx, tz);
          if (u >= 1) c.wende = null;
          continue;
        }
        // Gesperrte Straße vor mir? Vor dem Posten halten, dann wenden. Wer im Stau vor der Sperre steht, wendet nach einer Weile auch.
        if (c.raus && c.raus !== c.e) c.raus = null;
        if (sperren.length && !c.kurve && !c.raus) {
          let posten = 99, sperre = 99;
          for (const S of sperren) {
            let weit = -1, nah = 99, vorn = 0, hinten = 0;       // die hinterste und die nächste Stelle der Sperre vor mir
            for (const q of S.punkte) { const ex = q[0] - c.x, ez = q[1] - c.z, vor = ex * fx + ez * fz; if (Math.abs(ex * fz - ez * fx) >= 10) continue; if (vor > 0 && vor < 160) { weit = Math.max(weit, vor); nah = Math.min(nah, vor); vorn++; } else if (vor > -70 && vor <= 0) hinten++; }
            if (weit < 0 || hinten > vorn) continue;       // die Sperre liegt hinter mir (oder das meiste davon: Ich bin schon mittendrin und fahre hinaus)
            if (nah < SPERRE_SIEHT && gesperrt(c.e, [S])) sperre = Math.min(sperre, nah);       // im Stau wendet nur, wer schon auf der gesperrten Straße ist
            for (const q of S.posten) { const ex = q[0] - c.x, ez = q[1] - c.z, vor = ex * fx + ez * fz; if (vor > 0 && vor < POSTEN_SIEHT && vor < weit && Math.abs(ex * fz - ez * fx) < 4.5) posten = Math.min(posten, vor); }
          }
          if (posten < 99) ziel = Math.min(ziel, posten < POSTEN_HALT + 0.5 ? 0 : TEMPO * 0.3);
          if ((posten < 99 || sperre < 99) && c.v < 0.4) {
            if (c.warte === undefined || c.warte <= 0) c.geduld = posten < 99 ? zw(...GEDULD_POSTEN) : zw(...GEDULD_STAU);
            c.warte = (c.warte > 0 ? c.warte : 0) + dt;
            if (c.warte > c.geduld) { wendeStart(c); continue; }
          } else if (c.v > 1) c.warte = 0;
        }
        if (c.kurve) {
          c.v += Math.max(-9 * dt, Math.min(3 * dt, Math.min(ziel, Math.max(TEMPO * 0.6, c.max * k0(c.kurve))) - c.v)); c.v = Math.max(0, c.v);
          const k = c.kurve; k.u = Math.min(1, k.u + c.v * dt / k.lang);
          const u = k.u, q = 1 - u;
          c.x = q * q * k.p0[0] + 2 * q * u * k.p1[0] + u * u * k.p2[0] + (c.ox || 0); c.z = q * q * k.p0[1] + 2 * q * u * k.p1[1] + u * u * k.p2[1] + (c.oz || 0);
          const tx = 2 * q * (k.p1[0] - k.p0[0]) + 2 * u * (k.p2[0] - k.p1[0]), tz = 2 * q * (k.p1[1] - k.p0[1]) + 2 * u * (k.p2[1] - k.p1[1]);
          if (Math.hypot(tx, tz) > 0.01) c.h = Math.atan2(tx, tz);
          if (u >= 1) { belegt[k.k] = null; c.s = c.s0; c.kurve = null; }
          c.quer = 0; c.schraeg = 0;
          continue;
        }
        // Vor der Haltelinie abbremsen, wenn die Kreuzung besetzt ist (oder wenn es dort um die Ecke geht)
        const k = c.nach, bisLinie = c.s1 - c.s, echte = fahr[k].length >= 3 || fahr[k].length === 1;
        let kreuzungFrei = !belegt[k] || belegt[k] === c;
        // Wer an der Linie wartet, zählt seine Wartezeit. Wird die Kreuzung frei, fährt der, der am längsten wartet – sonst kommt mancher nie dran.
        if (bisLinie < 1.5 && !gasse) { c.wartK = (c.wartK || 0) + dt; const o = vorrang[k]; if (!o || o === c || !o.da || o.kurve || o.nach !== k || o.s1 - o.s >= 1.5 || o.wartK < c.wartK) vorrang[k] = c; if (vorrang[k] !== c) kreuzungFrei = false; }
        else c.wartK = 0;
        if (!kreuzungFrei && bisLinie < 14) ziel = Math.min(ziel, bisLinie < 1 ? 0 : TEMPO * 0.4);
        if (echte && bisLinie < 12 + c.v) ziel = Math.min(ziel, TEMPO * 0.6);
        c.v += Math.max(-9 * dt, Math.min(3 * dt, ziel - c.v)); c.v = Math.max(0, c.v);
        if (c.rueck && c.v < 0.3) c.v = -1.3;       // zurücksetzen
        c.s += c.v * dt;
        // Zur Seite lenken: Das geht nur, solange das Auto rollt – und die Nase dreht sich mit (c.schraeg). So sieht man, dass es lenkt.
        { const tempo = Math.abs(c.v), grenze = QUER * tempo, soll = Math.max(-grenze, Math.min(grenze, (wahl - c.rand) * 1.6));
          c.quer += (soll - c.quer) * Math.min(1, dt * 4); c.quer = Math.max(-grenze, Math.min(grenze, c.quer));
          c.rand += c.quer * dt;
          if (tempo > 0.3) c.schraeg += (Math.atan2(c.quer * Math.sign(c.v), Math.max(tempo, 2)) - c.schraeg) * Math.min(1, dt * 6); }
        if (c.s >= c.s1) {
          if (kreuzungFrei && !gasse) {       // in die Kreuzung einfahren: nächste Straße würfeln (nicht zurück und nicht in eine Sackgasse, wenn es anders geht)
            let n = fahr[k].filter(e => e !== c.e), gut = n.filter(e => fahr[e.a === k ? e.b : e.a].length > 1);
            if (gut.length) n = gut;
            if (sperren.length) { const offen = n.filter(e => !gesperrt(e, sperren)); if (offen.length) n = offen; }       // umleiten: nicht in die gesperrte Straße
            if (!n.length) n = [c.e];
            // Steht gleich hinter der Kreuzung etwas auf der Straße (dein abgestellter Wagen, ein Unfall)? Dort passt man im Bogen nicht vorbei
            // und bliebe mitten in der Kreuzung stecken. Also lieber eine andere Straße nehmen – oder an der Linie warten.
            if (hind.length && fahr[k].length >= 3) { const zuN = e => { const o = ortAuf(e.weg, e.a === k ? e.s0 + Math.min(8, e.l / 2) : e.s1 - Math.min(8, e.l / 2)), ex = o[0] - K[k].x, ez = o[1] - K[k].z, d = Math.hypot(ex, ez) || 1;
                return hind.some(h => { const hx = h.x - K[k].x, hz = h.z - K[k].z, vor = (hx * ex + hz * ez) / d, rechts = (hz * ex - hx * ez) / d; return vor > 2 && vor < 17 && Math.abs(rechts - spur(e.weg)) < h.r + 0.9; }); };       // nur was wirklich auf der Spur steht
              const frei = n.filter(e => !zuN(e)); if (!frei.length) { c.s = c.s1; c.v = 0; c.wartK = 0; if (vorrang[k] === c) vorrang[k] = null; const o = ortAufSpur(c, c.s, c.rand); c.x = o[0] + (c.ox || 0); c.z = o[1] + (c.oz || 0); continue; } n = frei; }
            const alt = ortAufSpur(c, c.s1, c.rand);
            // am liebsten geradeaus weiter
            const gerade = n.map(e => { const o = ortAuf(e.weg, e.a === k ? e.s0 + Math.min(8, e.l / 2) : e.s1 - Math.min(8, e.l / 2)), d = Math.hypot(o[0] - K[k].x, o[1] - K[k].z) || 1; return [(o[0] - K[k].x) / d * alt[2] + (o[1] - K[k].z) / d * alt[3], e]; }).sort((a, b) => b[0] - a[0])[0];
            const nach = gerade[0] > 0.8 && w() < 0.6 ? gerade[1] : n[Math.floor(w() * n.length)];
            strecke(c, nach, nach.a === k ? 1 : -1); c.rand = 0; c.quer = 0; c.schraeg = 0; c.rueck = false;
            const neu = ortAufSpur(c, c.s0), p0 = [alt[0], alt[1]], p2 = [neu[0], neu[1]];
            // Der Bogen durch die Kreuzung: Er beginnt in der alten Richtung und endet in der neuen.
            const n2 = alt[2] * neu[3] - alt[3] * neu[2];
            let p1 = [(p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2];
            if (Math.abs(n2) > 0.2) { const t = ((p2[0] - p0[0]) * neu[3] - (p2[1] - p0[1]) * neu[2]) / n2; if (t > 0 && t < 60) p1 = [p0[0] + alt[2] * t, p0[1] + alt[3] * t]; }
            c.kurve = { p0, p1, p2, u: 0, k, gerade: Math.abs(n2) < 0.35 && alt[2] * neu[2] + alt[3] * neu[3] > 0, lang: Math.max(1, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1])) };
            belegt[k] = c; c.wartK = 0; if (vorrang[k] === c) vorrang[k] = null;
          } else { c.s = c.s1; c.v = 0; }
        }
        if (!c.kurve) { const o = ortAufSpur(c, c.s, c.rand), t = Math.tan(c.schraeg); c.x = o[0] + (c.ox || 0); c.z = o[1] + (c.oz || 0); c.h = Math.atan2(o[2] - t * o[3], o[3] + t * o[2]); }
      }
      for (const m of leute) {
        if (m.nr >= leuteDa && (!m.da || Math.hypot(m.x - sp.x, m.z - sp.z) > NACHT_WEG_MENSCH)) { m.da = false; continue; }       // nachts sind weniger Leute unterwegs
        if (!m.da || Math.hypot(m.x - sp.x, m.z - sp.z) > WEG_MENSCH) { setzeMensch(m, sp.x, sp.z, erstes); if (!m.da) continue; }
        // Steht ein Wagen im Weg (Unfallwagen, Rettungswagen, dein Streifenwagen)? Dann außen herum, nicht mitten hindurch.
        for (const h of imWeg) { const ex = m.x - h.x, ez = m.z - h.z, d = Math.hypot(ex, ez), min = h.r + 0.55; if (d < min && d > 0.01) { m.x = h.x + ex / d * min; m.z = h.z + ez / d * min; } }
        // Wer vor deinem fahrenden Wagen steht oder geht, springt zur Seite – weg von der Linie, auf der du fährst. Mit Blaulicht schon von Weitem.
        // Wer hupt, macht sich auch im Stehen den Weg frei.
        if (sp.h !== undefined && (blaulicht || sp.hupe || Math.abs(sp.v || 0) > 1)) { const ex = m.x - sp.x, ez = m.z - sp.z, fx = Math.sin(sp.h), fz = Math.cos(sp.h), vor = ex * fx + ez * fz, seite = ex * fz - ez * fx;
          if (vor > -3 && vor < (blaulicht ? WEICHT_VOR : sp.hupe ? HUPE_VOR : 9) && Math.abs(seite) < (blaulicht ? WEICHT_BREIT : sp.hupe ? HUPE_BREIT : 1.9)) { const r = seite >= 0 ? 1 : -1, weg = WEICHT_TEMPO * dt; m.x += fz * r * weg; m.z -= fx * r * weg; m.h = Math.atan2(fz * r, -fx * r); m.geht = WEICHT_TEMPO; m.schritt += dt * WEICHT_TEMPO * 4.2; continue; } }
        if (m.pause > 0) { m.pause -= dt; m.geht = 0; continue; }
        m.geht = m.tempo; m.schritt += dt * m.tempo * 4.2;
        // Erst zur Ziel-Stelle auf dem Gehweg laufen; ist man dort, rückt die Ziel-Stelle ein Stück weiter.
        const weg = m.tempo * dt;
        // Steht dein Wagen quer auf dem Gehweg? Dann geht man im Bogen außen um ihn herum (auf der Seite zur Straße) und drüben weiter.
        if (imAuto && Math.abs(sp.v || 0) < 1.5 && !m.ecke) { const cx = m.x - sp.x, cz = m.z - sp.z, cd = Math.hypot(cx, cz);
          if (cd >= UM_WAGEN + 1.5) m.um = 0;
          else if (cd > 0.01) {
            if (Math.hypot(m.zx - sp.x, m.zz - sp.z) < UM_WAGEN + 0.3) { m.s = Math.max(0.5, Math.min(m.W.l - 0.5, m.s + m.richtung * weg * 2)); menschZiel(m); }       // die Ziel-Stelle liegt unter dem Wagen: Sie wandert schon einmal hindurch
            const zx = m.zx - m.x, zz = m.zz - m.z, zd = Math.hypot(zx, zz) || 1;
            if (cd < UM_WAGEN && (zx * cx + zz * cz) / zd / cd < -0.15) {       // der gerade Weg führt durch den Wagen
              if (!m.um) { const o = ortAuf(m.W, m.s); m.um = (-cz * (o[0] - m.x) + cx * (o[1] - m.z)) >= 0 ? 1 : -1; }       // einmal entscheiden, auf welcher Seite – und dabei bleiben
              const r = m.um, tx = -cz / cd * r, tz = cx / cd * r;
              m.x += tx * weg; m.z += tz * weg; m.h = Math.atan2(tx, tz); continue; } } }
        if (m.ecke) { const ex = m.ecke[0] - m.x, ez = m.ecke[1] - m.z, ed = Math.hypot(ex, ez); if (ed < 0.3) m.ecke = null; else { const f = Math.min(1, weg / ed); m.x += ex * f; m.z += ez * f; m.h = Math.atan2(ex, ez); continue; } }
        const dx = m.zx - m.x, dz = m.zz - m.z, d = Math.hypot(dx, dz);
        if (d > 0.02) { const f = Math.min(1, weg / d); m.x += dx * f; m.z += dz * f; m.h = Math.atan2(dx, dz); }
        if (d > 1.2) continue;
        const alt = m.s; m.s += m.richtung * weg;
        const q = m.W.kreuz.find(q => (q.s - alt) * (q.s - m.s) <= 0 && q.grad > 1), ende = m.s < 1.5 || m.s > m.W.l - 1.5;
        if (ende || (q && w() < 0.35)) {       // an einer Kreuzung oder am Ende der Straße: abbiegen, umdrehen oder kurz stehen bleiben
          const hier = q || m.W.kreuz.find(q => Math.abs(q.s - m.s) < 3);
          const andere = hier ? PLAN.knoten[hier.k].kanten.filter(e => e.weg !== m.W && e.weg.art !== 'autobahn' && e.weg.art !== 'rampe') : [];
          if (andere.length && w() < 0.8) {
            const e = andere[Math.floor(w() * andere.length)], k = hier.k;
            const vorher = { W: m.W, richtung: m.richtung, s: m.s, seite: m.seite };
            const o1 = ortAuf(m.W, hier.s), ab1 = gehAb(m.W) * m.seite, alteSeite = [-o1[3] * ab1, o1[2] * ab1];
            m.W = e.weg; m.richtung = e.a === k ? 1 : -1; m.s = (e.a === k ? e.s0 : e.s1) + m.richtung * (PLAN.knoten[k].r + 2);
            m.seite = m.W.art === 'kai' || w() < 0.5 ? 1 : -1;
            // Erst um die Hausecke herum: die Ecke, an der sich der alte und der neue Gehweg treffen
            const o2 = ortAuf(m.W, e.a === k ? e.s0 : e.s1), ab2 = gehAb(m.W) * m.seite;
            m.ecke = [PLAN.knoten[k].x + alteSeite[0] - o2[3] * ab2, PLAN.knoten[k].z + alteSeite[1] + o2[2] * ab2];
            // Führt der Weg um die Ecke durch ein Haus oder einen Baum? Dann lieber umdrehen und auf der alten Straße bleiben.
            let zu = false; for (let t = 0.2; t <= 1 && !zu; t += 0.2) { const px = m.x + (m.ecke[0] - m.x) * t, pz = m.z + (m.ecke[1] - m.z) * t; zu = PLAN.fest.some(q => Math.abs(q[0] - px) < 40 && imHindernis(px, pz, q, 0.1)); }
            if (zu) { Object.assign(m, vorher); m.ecke = null; m.richtung = -m.richtung; m.s = Math.max(1.6, Math.min(m.W.l - 1.6, m.s)); }
          } else if (ende) { m.richtung = -m.richtung; m.s = Math.max(1.6, Math.min(m.W.l - 1.6, m.s)); if (w() < 0.5) m.seite = m.W.art === 'kai' ? 1 : -m.seite; }
          if (w() < 0.3) m.pause = zw(1.5, 5);
        }
        m.s = Math.max(0.5, Math.min(m.W.l - 0.5, m.s));
        menschZiel(m);
      }
      // Niemand geht durch den anderen, durch eine Laterne, durch dich oder durch Leute der Geschichte: Wer zu nah kommt, tritt zur Seite.
      // (Der Schubs dreht ein wenig nach rechts – so gehen zwei, die sich genau entgegenkommen, aneinander vorbei, statt voreinander zu stehen.)
      const weg = (m, x, z, platz, anteil) => { const dx = m.x - x, dz = m.z - z, d = Math.hypot(dx, dz); if (d >= platz) return; const k = (platz - d) * anteil, nx = d > 0.01 ? dx / d : 1, nz = d > 0.01 ? dz / d : 0; m.x += (nx - nz * 0.5) * k; m.z += (nz + nx * 0.5) * k; };
      for (let i = 0; i < leute.length; i++) { const m = leute[i]; if (!m.da) continue;
        for (let j = i + 1; j < leute.length; j++) { const o = leute[j]; if (!o.da || Math.abs(o.x - m.x) > 1 || Math.abs(o.z - m.z) > 1) continue; const mx = m.x, mz = m.z; weg(m, o.x, o.z, MENSCH_PLATZ, 0.5); weg(o, mx, mz, MENSCH_PLATZ, 0.5); }
        for (const l of laterneBei(m.x, m.z)) weg(m, l.x, l.z, LATERNE_PLATZ, 1);
        if (!imAuto) weg(m, sp.x, sp.z, KIM_PLATZ, 1);
        // Um deinen Wagen gehen die Leute außen herum. Sie schieben ihn nicht weg – sie selbst treten zur Seite.
        else if (Math.abs(m.x - sp.x) < 4 && Math.abs(m.z - sp.z) < 4) for (const k of [1.2, -1.2]) weg(m, sp.x + Math.sin(sp.h) * k, sp.z + Math.cos(sp.h) * k, WAGEN_PLATZ, 1);
        for (const q of meiden) weg(m, q.x, q.z, q.r + 0.3, 1);
        ausDemHaus(m, 0.3);
      }
      erstes = false;
    },
  };
}
// In einer Kurve fährt ein Auto langsamer als geradeaus.
const k0 = kurve => kurve.gerade ? 1 : 0;
