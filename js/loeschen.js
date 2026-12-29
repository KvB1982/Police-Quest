// Blaulicht über Möwenbrück – Löschen mit dem Feuerlöscher (seit 29.12.2026, Tag 8). Ohne Grafik, in node testbar (tools/loeschen.mjs).
//
// So geht das Spiel:
//   · Es brennt an mehreren Stellen ("Herde"). Jeder Herd hat eine Kraft von 1 (lodert) bis 0 (aus).
//   · Kim löscht von selbst, sobald sie mit einem gefüllten Feuerlöscher STEHT und der nächste Herd in Reichweite ist.
//   · Zu nah ist zu heiß. Und wer im Rauch steht (auf der Seite, zu der der Wind bläst), bekommt keine Luft. Beides füllt den Balken "Hitze".
//     Ist er voll, muss Kim zurückweichen. Das kostet Zeit. Also: Abstand halten, den Wind im Rücken.
//   · Ein Feuerlöscher reicht nur ein paar Sekunden. Ist er leer, holt man den nächsten (eine "Station": dort hingehen).
//   · Ein gelöschter Herd fängt wieder Feuer, wenn sein Nachbar noch lange lodert. Also an einer Seite anfangen (an der, von der der Wind kommt)
//     und sich der Reihe nach durcharbeiten, nicht in der Mitte anfangen.
//   · Die Zeit läuft. Ist sie um oder gibt es keinen Löscher mehr, ist der Versuch vorbei (die Geschichte lässt es noch einmal versuchen).
//
// Das Bild dazu (Flammen, Rauch, Löschstrahl, Balken) malt main.js im Abschnitt „Löschen“.

export const REICH = 3.6;        // so weit reicht der Löschstrahl (Meter)
export const ZU_NAH = 1.5;       // näher am Feuer wird es zu heiß
export const LOESCH = 2.4;       // so viele Sekunden braucht ein voller Herd
export const TANK = 6;           // so viele Sekunden sprüht ein Feuerlöscher
export const WAECHST = 0.08;     // ein angelöschter Herd wird pro Sekunde wieder so viel stärker
export const ZUENDET = 7;        // nach so vielen Sekunden neben einem lodernden Nachbarn brennt ein gelöschter Herd wieder
export const ZUEND_AB = 0.6;     // „lodert“ heißt: Kraft über diesem Wert
export const NEU_KRAFT = 0.4;    // mit dieser Kraft brennt er dann wieder
export const HEISS = 1.2, RAUCH = 2.2, KUEHL = 1.5;       // Sekunden, bis der Hitze-Balken voll ist (zu nah, im Rauch) und wie schnell er wieder sinkt
export const RAUCH_WEIT = 5.5, RAUCH_WINKEL = Math.cos(0.65);       // der Rauch zieht in einem Keil von etwa 37° nach jeder Seite mit dem Wind
export const STRAFE = 3;         // Sekunden, die das Zurückweichen kostet
export const HOL = 1.6;          // so nah muss man an einen neuen Feuerlöscher heran

// def = { herde: [{ id, x, z, nachbarn: [id, …], name }], wind: [x, z] (dorthin zieht der Rauch), stationen: [{ x, z, ab, name }], zeit, leicht }
export function neuesLoeschen(def) {
  const l = Math.hypot(def.wind[0], def.wind[1]) || 1;
  return {
    def, t: 0, zeit: def.zeit, tank: 0, hitze: 0, wind: [def.wind[0] / l, def.wind[1] / l], strafe: 0,
    herde: def.herde.map(h => ({ ...h, kraft: 1, zuend: 0, an: false, neu: 0 })),
    stationen: def.stationen.map(s => ({ ...s, leer: false })),
    ziel: null, spruehen: false, imRauch: false, zuNah: false, aus: 0, wieder: 0, heiss: 0, fertig: false, vorbei: null,
  };
}

// Steht diese Stelle im Rauch eines Herdes?
export function imRauch(G, x, z) {
  for (const h of G.herde) {
    if (h.kraft < 0.3) continue;
    const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz);
    if (d > 0.4 && d < RAUCH_WEIT && (dx * G.wind[0] + dz * G.wind[1]) / d > RAUCH_WINKEL) return true;
  }
  return false;
}

// Ein Schritt. sp = { x, z, tempo }. Zurück kommt eine Liste von Ereignissen:
// 'geholt' (neuer Feuerlöscher), 'aus' (Herd gelöscht), 'neu' (Herd brennt wieder), 'heiss' (zurückweichen), 'leer' (Löscher leer), 'fertig', 'zeit', 'ohne' (kein Löscher mehr)
export function loeschSchritt(G, dt, sp) {
  const E = [];
  if (G.fertig || G.vorbei) return E;
  G.t += dt; G.zeit -= dt;
  if (G.strafe > 0) G.strafe -= dt;
  // Einen neuen Feuerlöscher holen (nur mit leeren Händen)
  if (G.tank <= 0) for (const s of G.stationen) {
    if (s.leer || G.t < (s.ab || 0) || Math.hypot(sp.x - s.x, sp.z - s.z) > HOL) continue;
    s.leer = true; G.tank = 1; E.push({ art: 'geholt', station: s }); break;
  }
  // Welcher Herd ist der nächste?
  let ziel = null, weit = REICH;
  for (const h of G.herde) { if (h.kraft <= 0) continue; const d = Math.hypot(sp.x - h.x, sp.z - h.z); if (d < weit) { weit = d; ziel = h; } }
  G.ziel = ziel;
  G.zuNah = G.herde.some(h => h.kraft > 0.3 && Math.hypot(sp.x - h.x, sp.z - h.z) < ZU_NAH);
  G.imRauch = imRauch(G, sp.x, sp.z);
  // Hitze und Rauch
  if (G.zuNah) G.hitze += dt / HEISS; else if (G.imRauch) G.hitze += dt / RAUCH; else G.hitze = Math.max(0, G.hitze - dt / KUEHL);
  if (G.hitze >= 1) { G.hitze = 0.3; G.zeit -= STRAFE; G.strafe = 1.2; G.heiss++; E.push({ art: 'heiss', rauch: !G.zuNah }); }
  // Löschen: nur im Stehen, mit Löscher, nicht mitten im Rauch und nicht, während man zurückweicht
  G.spruehen = !!ziel && G.tank > 0 && !sp.tempo && !G.imRauch && !G.zuNah && G.strafe <= 0;
  for (const h of G.herde) h.an = false;
  if (G.spruehen) {
    ziel.an = true; ziel.kraft -= dt / LOESCH; G.tank -= dt / TANK;
    if (ziel.kraft <= 0) { ziel.kraft = 0; ziel.zuend = 0; G.aus++; E.push({ art: 'aus', herd: ziel }); }
    if (G.tank <= 0) { G.tank = 0; E.push({ art: 'leer' }); }
  }
  // Das Feuer wehrt sich: Angelöschte Herde wachsen wieder, gelöschte zünden am Nachbarn neu
  if (!G.def.leicht) for (const h of G.herde) {
    if (h.kraft > 0) { if (!h.an && h.kraft < 1) h.kraft = Math.min(1, h.kraft + WAECHST * dt); continue; }
    const lodert = (h.nachbarn || []).some(id => G.herde.find(q => q.id === id).kraft > ZUEND_AB);
    h.zuend = lodert ? h.zuend + dt : Math.max(0, h.zuend - dt);
    if (h.zuend >= ZUENDET) { h.kraft = NEU_KRAFT; h.zuend = 0; h.neu++; G.wieder++; E.push({ art: 'neu', herd: h }); }
  }
  // Fertig oder vorbei?
  if (G.herde.every(h => h.kraft <= 0)) { G.fertig = true; E.push({ art: 'fertig' }); }
  else if (G.zeit <= 0) { G.vorbei = 'zeit'; E.push({ art: 'zeit' }); }
  else if (G.tank <= 0 && G.stationen.every(s => s.leer)) { G.vorbei = 'ohne'; E.push({ art: 'ohne' }); }
  return E;
}

// Die nächste Station, an der es (schon) einen Feuerlöscher gibt
export function naechsteStation(G, sp) {
  let beste = null, weit = 1e9;
  for (const s of G.stationen) { if (s.leer) continue; const d = Math.hypot(sp.x - s.x, sp.z - s.z) + Math.max(0, (s.ab || 0) - G.t) * 4; if (d < weit) { weit = d; beste = s; } }
  return beste;
}
