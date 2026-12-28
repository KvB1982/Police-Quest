// Blaulicht über Möwenbrück – Lotte, der Diensthund (seit 06.12.2026).
//
// Das Modell (assets/modelle/lotte.glb) ist ein Schäferhund aus 3D AI Studio: eine starre Form ohne Knochen, Nase nach +z, Pfoten auf y = 0.
// Damit Lotte laufen, sitzen, liegen und schnuppern kann, bekommt sie hier beim Laden ein Hundeskelett (seit 29.12.2026 neu, vorher nur zwei Glieder je Bein):
// Rumpf (Brust und Becken), Hals in zwei Teilen, Kopf, drei Glieder für den Schwanz und je vier für jedes Bein –
// vorn Oberarm, Unterarm, Mittelfuß und Zehen (Ellbogen und Handgelenk), hinten Oberschenkel, Unterschenkel, Mittelfuß und Zehen (Knie und Sprunggelenk).
// Welcher Knochen welchen Teil der Haut bewegt, rechnen wir aus der Lage der Ecken aus (gewichte): Ecken unten an den Beinen
// gehören ganz zum Bein, oben am Rumpf ganz zum Rumpf, dazwischen wird weich gemischt, damit nichts reißt.
// Bewegt wird von Hand (keine Aufnahmen). Der Trick: Zuerst steht fest, wo die Pfoten sind, dann wird das Bein passend dazu gebeugt (beinStellen).
// So bleibt jede Pfote am Boden stehen, solange sie das Gewicht trägt, und nichts rutscht oder steckt im Boden.
// Bis das Modell geladen ist (oder wenn es fehlt), bleibt der alte Hund aus Kisten.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const GROSS = 1.08;          // so viel größer als die Datei: Widerrist dann etwa 60 cm, wie bei einer Schäferhündin
const HELLER = 1.15;         // das Fell ist im Bild recht dunkel
// Die Knochen: Name, Eltern-Knochen, Ort in der Datei (Meter, vor dem Vergrößern). Am Modell abgemessen; die linke Vorderpfote steht etwas weiter vorn.
const KNOCHEN = [
  ['wurzel', null, 0, 0.45, 0],
  ['brust', 'wurzel', 0, 0.45, 0.12],
  ['hals1', 'brust', 0, 0.47, 0.17],
  ['hals2', 'hals1', 0, 0.54, 0.25],
  ['kopf', 'hals2', 0, 0.6, 0.31],
  ['becken', 'wurzel', 0, 0.46, -0.2],
  ['schwanz1', 'becken', 0, 0.45, -0.39],
  ['schwanz2', 'schwanz1', -0.005, 0.34, -0.435],
  ['schwanz3', 'schwanz2', -0.01, 0.22, -0.465],
  ['vl1', 'brust', 0.075, 0.41, 0.25], ['vl2', 'vl1', 0.075, 0.275, 0.185], ['vl3', 'vl2', 0.08, 0.09, 0.228], ['vl4', 'vl3', 0.085, 0.028, 0.265],
  ['vr1', 'brust', -0.075, 0.41, 0.24], ['vr2', 'vr1', -0.075, 0.275, 0.165], ['vr3', 'vr2', -0.078, 0.09, 0.195], ['vr4', 'vr3', -0.083, 0.028, 0.225],
  ['hl1', 'becken', 0.07, 0.42, -0.29], ['hl2', 'hl1', 0.085, 0.275, -0.25], ['hl3', 'hl2', 0.09, 0.15, -0.352], ['hl4', 'hl3', 0.11, 0.028, -0.315],
  ['hr1', 'becken', -0.07, 0.42, -0.29], ['hr2', 'hr1', -0.085, 0.275, -0.25], ['hr3', 'hr2', -0.09, 0.15, -0.352], ['hr4', 'hr3', -0.11, 0.028, -0.315],
];
const NR = Object.fromEntries(KNOCHEN.map((k, i) => [k[0], i]));
const ORT = Object.fromEntries(KNOCHEN.map(k => [k[0], new THREE.Vector3(k[2], k[3], k[4])]));
const NASE = new THREE.Vector3(0, 0.6, 0.5);        // Nasenspitze
const glatt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Für jede Ecke: welche Knochen (höchstens 4) und wie stark. Die Grenzen sind am Modell abgemessen (Seitenansicht in Scheiben).
function gewichte(x, y, z) {
  const w = {};
  const dazu = (n, g) => { if (g > 0.001) w[n] = (w[n] || 0) + g; };
  // 1. Schwanz: alles hinter dem Po. Weiter unten hängt er zwischen den Hinterbeinen, dort zählt nur die Mitte.
  const sw = glatt(-0.375, -0.405, z) * (y > 0.08 ? 1 : 0) * (y < 0.33 ? glatt(0.062, 0.05, Math.abs(x + 0.01)) : 1);
  // 2. Beine: unterhalb des Rumpfs, nicht in der Mitte (dort ist die Brust)
  const seite = x >= 0 ? 'l' : 'r', ax = Math.abs(x);
  const vorn = z > -0.05, breit = glatt(0.02, 0.05, ax);
  const bw = (1 - sw) * breit * (vorn ? glatt(0.45, 0.3, y) * glatt(0.02, 0.13, z) : glatt(0.47, 0.32, y) * glatt(-0.1, -0.19, z));
  const bein = (vorn ? 'v' : 'h') + seite, G = n => ORT[bein + n];
  const g2 = vorn ? glatt(0.315, 0.235, y) : glatt(0.315, 0.235, y), g3 = vorn ? glatt(0.112, 0.07, y) : glatt(0.175, 0.128, y);
  const g4 = glatt(0.062, 0.04, y) * glatt(G(4).z - 0.014, G(4).z + 0.016, z);
  dazu(bein + '1', bw * (1 - g2)); dazu(bein + '2', bw * g2 * (1 - g3)); dazu(bein + '3', bw * g3 * (1 - g4)); dazu(bein + '4', bw * g3 * g4);
  // 3. Hals und Kopf: vorn oben. Die Grenze zum Kopf läuft schräg, damit die Ohren zum Kopf gehören und die Kehle zum Hals.
  const rest = (1 - sw) * (1 - bw);
  const kw = rest * glatt(0.13, 0.25, z + (y - 0.5) * 0.3) * glatt(0.4, 0.5, y);
  const kopf = glatt(0.29, 0.35, z + (y - 0.6) * 0.5), h2 = glatt(0.2, 0.28, z + (y - 0.54) * 0.5);
  dazu('kopf', kw * kopf); dazu('hals2', kw * (1 - kopf) * h2); dazu('hals1', kw * (1 - kopf) * (1 - h2));
  // 4. Rumpf: vorn die Brust, hinten das Becken
  const rw = rest - kw, b = glatt(-0.16, 0.08, z);
  dazu('brust', rw * b); dazu('becken', rw * (1 - b));
  // Schwanz in drei Glieder
  const s2 = glatt(0.39, 0.29, y), s3 = glatt(0.26, 0.17, y);
  dazu('schwanz1', sw * (1 - s2)); dazu('schwanz2', sw * s2 * (1 - s3)); dazu('schwanz3', sw * s2 * s3);
  // die vier stärksten behalten
  const liste = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), summe = liste.reduce((s, e) => s + e[1], 0) || 1;
  const idx = [0, 0, 0, 0], gew = [0, 0, 0, 0];
  liste.forEach(([n, g], i) => { idx[i] = NR[n]; gew[i] = g / summe; });
  if (!liste.length) { idx[0] = NR.brust; gew[0] = 1; }
  return [idx, gew];
}

let vorlage = null;
const NOCHMAL = [2000, 6000, 15000];
function ladeVorlage() {
  if (vorlage) return vorlage;
  vorlage = new Promise(ok => {
    let versuch = 0;
    const holen = () => new GLTFLoader().load(new URL('../assets/modelle/lotte.glb', import.meta.url).href, g => {
      let netz = null; g.scene.traverse(o => { if (o.isMesh && !netz) netz = o; });
      if (!netz) return ok(null);
      const geo = netz.geometry, p = geo.attributes.position, n = p.count;
      const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const [a, b] = gewichte(p.getX(i), p.getY(i), p.getZ(i)); si.set(a, i * 4); sw.set(b, i * 4); }
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
      geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
      const alt = netz.material;
      const mat = new THREE.MeshStandardMaterial({ map: alt.map, roughness: 0.92, metalness: 0, color: new THREE.Color(HELLER, HELLER, HELLER) });
      if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
      // Die Hinterpfoten sind im Modell gut einen Zentimeter zu hoch: für jede Pfote merken, wo ihre Sohle ist
      const sohle = { vl: 1, vr: 1, hl: 1, hr: 1 };
      for (let i = 0; i < n; i++) if (Math.abs(p.getX(i)) > 0.05 && p.getY(i) < 0.05) { const b = (p.getZ(i) > 0 ? 'v' : 'h') + (p.getX(i) >= 0 ? 'l' : 'r'); sohle[b] = Math.min(sohle[b], p.getY(i)); }
      ok({ geo, mat, sohle });
    }, undefined, () => { if (versuch < NOCHMAL.length) setTimeout(holen, NOCHMAL[versuch++]); else { vorlage = null; ok(null); } });
    holen();
  });
  return vorlage;
}

// Baut aus der Vorlage einen Hund mit eigenem Gerüst und hängt ihn an die Gruppe g (der Kisten-Hund verschwindet).
export function hundEinsetzen(g) {
  ladeVorlage().then(v => {
    if (!v) return;
    const knochen = KNOCHEN.map(([name]) => { const b = new THREE.Bone(); b.name = name; return b; });
    KNOCHEN.forEach(([, eltern, x, y, z], i) => {
      const b = knochen[i];
      if (eltern === null) b.position.set(x, y, z);
      else { const e = KNOCHEN[NR[eltern]]; b.position.set(x - e[2], y - e[3], z - e[4]); knochen[NR[eltern]].add(b); }
    });
    const haut = new THREE.SkinnedMesh(v.geo, v.mat);
    haut.add(knochen[0]); haut.bind(new THREE.Skeleton(knochen));
    haut.castShadow = true; haut.frustumCulled = false;
    const huelle = new THREE.Group(); huelle.scale.setScalar(GROSS); huelle.add(haut);
    for (const k of g.userData.kisten || []) k.visible = false;
    g.add(huelle);
    const K = Object.fromEntries(knochen.map(b => [b.name, b]));
    g.userData.hundAnim = { K, sohle: v.sohle, phase: 0, tempo: 0, steht: 0, sitz: 0, lieg: 0, schnupper: 0, lauf: 0, galopp: 0, zeit: Math.random() * 10 };
    g.userData.schwanz = null;
  });
}

// Das Spiel meldet jedes Bild, wie schnell Lotte gerade läuft (m/s).
export function hundTempo(g, tempo) { const A = g.userData.hundAnim; if (A) A.tempo = tempo; }

// Gangarten: wann setzt welche Pfote auf (Anteil eines ganzen Schritts)
const BEINE = ['vl', 'vr', 'hl', 'hr'];
const TRAB = { vl: 0, vr: 0.5, hl: 0.5, hr: 0 };               // diagonale Paare zusammen
const GALOPP = { vl: 0, vr: 0.14, hl: 0.5, hr: -0.36 };        // erst die Hinterbeine kurz nacheinander, dann die Vorderbeine
const AB_GALOPP = 3.4;                                         // Meter pro Sekunde
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), X_ACHSE = v3(1, 0, 0), Y_ACHSE = v3(0, 1, 0);
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = v3(), _n = v3();
const um = w => new THREE.Quaternion().setFromAxisAngle(X_ACHSE, w);      // nicken: plus = Nase nach unten
// Alle Knochen stehen in Ruhe gerade. "welt" merkt sich, wie jeder Knochen im Hund gedreht ist und wo er sitzt – so kann man die Drehung direkt angeben, egal was die Eltern tun.
function setze(A, name, dreh) {
  const eltern = KNOCHEN[NR[name]][1], E = A.welt[eltern], b = A.K[name];
  b.quaternion.copy(_q.copy(E.q).invert()).multiply(dreh);
  A.welt[name] = { q: dreh.clone(), p: ORT[name].clone().sub(ORT[eltern]).applyQuaternion(E.q).add(E.p) };
}
// Ein Bein so beugen, dass die Zehen bei "pfote" stehen. fuss = Neigung des Mittelfußes, zeh = Neigung der Zehen (0 = flach am Boden)
function beinStellen(A, n, pfote, fuss, zeh) {
  const [g1, g2, g3, g4] = [1, 2, 3, 4].map(i => ORT[n + i]), E = A.welt[KNOCHEN[NR[n + '1']][1]];
  const oben = g1.clone().sub(ORT[KNOCHEN[NR[n + '1']][1]]).applyQuaternion(E.q).add(E.p);       // Schulter oder Hüfte
  const qF = um(fuss), unten = pfote.clone().sub(g4.clone().sub(g3).applyQuaternion(qF));          // Handgelenk oder Sprunggelenk
  const la = g1.distanceTo(g2), lb = g2.distanceTo(g3), d = unten.clone().sub(oben), weit = Math.max(Math.abs(la - lb) + 0.005, Math.min((la + lb) * 0.998, d.length())); d.normalize();
  const c = Math.max(-1, Math.min(1, (la * la + weit * weit - lb * lb) / (2 * la * weit)));
  // Der Ellbogen zeigt nach hinten, das Knie nach vorn
  const knick = v3(0, 0, n[0] === 'v' ? -1 : 1); knick.addScaledVector(d, -knick.dot(d)).normalize();
  const gelenk = d.clone().multiplyScalar(la * c).addScaledVector(knick, la * Math.sqrt(1 - c * c)), ende = d.multiplyScalar(weit);
  setze(A, n + '1', new THREE.Quaternion().setFromUnitVectors(_m.copy(g2).sub(g1).normalize(), _n.copy(gelenk).normalize()));
  setze(A, n + '2', new THREE.Quaternion().setFromUnitVectors(_m.copy(g3).sub(g2).normalize(), _n.copy(ende).sub(gelenk).normalize()));
  setze(A, n + '3', qF); setze(A, n + '4', um(zeh));
}
const misch = (a, b, k) => a + (b - a) * k, weichK = k => k * k * (3 - 2 * k);

// Ein Bild weiter. art: 'liegen' (auf ihrem Platz), 'folgen' (läuft mit dir), 'spur' (Nase am Boden auf der Fährte)
export function hundSchritt(g, dt, art) {
  const A = g.userData.hundAnim; if (!A) return;
  const t = (A.zeit += dt), tempo = A.tempo / GROSS;
  A.steht = tempo > 0.2 ? 0 : A.steht + dt;
  // Wohin soll die Haltung gehen? Liegen auf dem Platz, sitzen, wenn sie eine Weile bei dir wartet, sonst stehen.
  const sollLieg = art === 'liegen' && tempo < 0.2 ? 1 : 0;
  const sollSitz = !sollLieg && art !== 'spur' && A.steht > 2.5 ? 1 : 0;
  const sollNase = art === 'spur' && (tempo > 0.2 || A.steht < 2.4) ? 1 : 0;       // auch im Stehen schnuppert sie noch eine Weile, dann schaut sie hoch
  const zu = (ist, soll, wie) => soll > ist ? Math.min(soll, ist + dt * wie) : Math.max(soll, ist - dt * wie);
  const auf = tempo > 0.2 ? 2.5 : 1;                                      // geht es los, steht sie schneller auf
  A.lieg = zu(A.lieg, sollLieg, 1.1 * auf); A.sitz = zu(A.sitz, sollSitz, 1.5 * auf); A.schnupper = zu(A.schnupper, sollNase, 2.2);
  A.lauf = zu(A.lauf, Math.min(1, tempo / 0.9), 5); A.galopp = zu(A.galopp, tempo > AB_GALOPP && !sollNase ? 1 : 0, 3);
  const L = weichK(A.lieg), S = weichK(A.sitz) * (1 - L), N = weichK(A.schnupper), R = A.lauf * (1 - S) * (1 - L), Ga = weichK(A.galopp), still = 1 - R;
  // Ein ganzer Schritt (jede Pfote einmal) ist bei hohem Tempo länger; boden = so lange trägt eine Pfote das Gewicht
  const schritt = misch(0.52 + 0.27 * tempo, 0.75 + 0.27 * tempo, Ga) * (1 - 0.3 * N), boden = misch(Math.max(0.36, 0.6 - 0.09 * tempo), 0.24, Ga);
  A.phase = (A.phase + dt * tempo / schritt) % 1; const P = A.phase, welle = (mal, ab) => Math.cos((P * mal - ab) * Math.PI * 2);
  const atmen = Math.sin(t * 2.1);

  // ---- Rumpf: Höhe, Neigung und wie rund der Rücken ist
  const W = A.welt = {}, K = A.K;
  const nick = misch(misch(R * Ga * 0.08 * welle(1, 0.2) + N * 0.17, -0.6, S), 0.02, L);
  const hoch = -R * (0.02 + 0.012 * (1 - Ga) * welle(2, 0.2 * boden) - Ga * 0.02 * welle(1, 0.95)) + atmen * 0.002 * still - N * 0.06;
  const wq = um(nick); if (R) wq.multiply(_q2.setFromAxisAngle(v3(0, 0, 1), R * (1 - Ga) * Math.sin(P * Math.PI * 2) * 0.025));
  // Beim Sitzen und Liegen steht fest, wo die Hüfte hinkommt
  const huefte = _m.set(0, 0.42, -0.29).sub(ORT.wurzel).applyQuaternion(wq).clone(), wp = v3(0, 0.45 + hoch, 0);
  wp.lerp(v3(0, 0.12, -0.18).sub(huefte), S); wp.lerp(v3(0, 0.2, 0), L);
  K.wurzel.position.copy(wp); K.wurzel.quaternion.copy(wq); W.wurzel = { q: wq.clone(), p: wp };
  const rund = R * Ga * 0.17 * welle(1, 0.4);
  setze(A, 'brust', um(nick + rund + 0.02 * S)); setze(A, 'becken', um(nick - rund * 1.2 - 0.12 * S));
  K.brust.scale.setScalar(1 + atmen * 0.008 * still);

  // ---- Beine
  for (const n of BEINE) { const vorn = n[0] === 'v', s = n[1] === 'l' ? 1 : -1, H = ORT[n + '4'];
    const p = H.clone(); p.y -= A.sohle[n]; let fuss = 0, zeh = 0;
    if (R > 0.001) {
      // Am Boden wandert die Pfote genau so schnell nach hinten, wie der Hund läuft (sie steht also still), danach schwingt sie im Bogen nach vorn
      const f = (((P - misch(TRAB[n], GALOPP[n], Ga)) % 1) + 1) % 1, weit = schritt * boden, mitte = vorn ? 0.25 - N * 0.09 : -0.3;
      let z, y = 0, fF, zF;
      if (f < boden) { const q = f / boden; z = weit * (0.5 - q); const spaet = glatt(0.55, 1, q); fF = (vorn ? 0.75 : 0.55) * spaet - (vorn ? 0.1 : 0.25) * (1 - glatt(0, 0.4, q)); zF = 0; y = spaet * 0.004; }
      else { const q = (f - boden) / (1 - boden), w = glatt(0, 1, q), bogen = Math.sin(Math.PI * Math.min(1, q * 1.08 > 1 ? 1 : q * 1.08)); z = weit * (w - 0.5); y = bogen * (vorn ? 0.085 : 0.07) * (1 + Ga * 0.35 - (vorn ? N * 0.15 : 0));
        fF = misch(vorn ? 0.75 : 0.55, vorn ? -0.1 : -0.25, q) + bogen * (vorn ? 0.95 : 0.35); zF = misch(0.35, -0.1, q) * Math.min(1, q * 8) * (1 - glatt(0.85, 1, q)) + bogen * (vorn ? 1.1 : 0.7); }
      p.z = misch(p.z, mitte, R) + z * R; p.y += y * R; p.x = misch(p.x, H.x * 0.8, R); fuss = fF * R; zeh = zF * R;
    }
    // Sitzen: vorn gerade stehen, hinten den ganzen Fuß neben den Bauch nach vorn setzen
    if (S > 0) { const heb = Math.sin(Math.PI * S) * (vorn ? 0.0 : 0.03); if (!vorn) { p.lerp(v3(s * 0.125, 0.008, -0.02), S); fuss = misch(fuss, -1.32, S); } else p.z = misch(p.z, 0.25, S); p.y += heb; }
    // Liegen: vorn auf den Unterarmen, die Pfoten nach vorn; hinten untergeschlagen
    if (L > 0) { p.lerp(vorn ? v3(s * 0.085, 0.024, 0.455 + (s > 0 ? 0.02 : 0)) : v3(s * 0.135, 0.008, -0.16), L); fuss = misch(fuss, vorn ? -1.0 : -1.35, L); p.y += Math.sin(Math.PI * L) * 0.02; }
    beinStellen(A, n, p, fuss, zeh);
  }

  // ---- Hals und Kopf
  const umsehen = still * (1 - N) * (Math.sin(t * 0.37) * 0.3 + Math.sin(t * 0.83) * 0.12), such = N * Math.sin(t * 2.3) * 0.28;
  const hals = (runter, dreh) => um(0).setFromAxisAngle(Y_ACHSE, dreh).multiply(um(runter));
  const normal = R * (0.12 + Ga * 0.3) + nick * misch(0.35, 0.62, S) - 0.12 * L, kopfN = R * (0.03 + Ga * 0.1) + R * (1 - Ga) * 0.03 * welle(2, 0) + 0.04 * L;
  const kopfStellen = tief => {      // tief = wie weit der Hals nach unten geht (nur beim Schnuppern)
    setze(A, 'hals1', hals(misch(normal, tief * 0.8, N), umsehen * 0.3 + such * 0.4)); setze(A, 'hals2', hals(misch(normal, tief, N), umsehen * 0.6 + such * 0.8));
    setze(A, 'kopf', hals(misch(kopfN, 0.95 + Math.sin(t * 11) * 0.05, N), umsehen + such)); };
  if (N > 0) {      // Schnuppern: so tief, dass die Nasenspitze knapp über dem Boden ist (sie tippt dabei auf und ab)
    const ziel = 0.02 + 0.012 * Math.sin(t * 7); let a = 0.6, b = 2.3;
    for (let i = 0; i < 7; i++) { const m = (a + b) / 2; kopfProbe(A, m); if (A.probe > ziel) a = m; else b = m; }
    kopfStellen((a + b) / 2);
  } else kopfStellen(0);

  // ---- Schwanz: wedeln, beim Laufen locker nach hinten, beim Sitzen und Liegen flach auf dem Boden
  const takt = L > 0.5 ? 3 : 8, breit = misch(misch(0.3, 0.1, R), 0.16, L), hoeher = R * (0.3 + Ga * 0.55) + N * 0.15;
  const lage = [misch(misch(hoeher, 0.75, S), 0.75, L), misch(misch(hoeher * 1.2, 1.12, S), 1.16, L), misch(misch(hoeher * 1.35, 1.2, S), 1.24, L)];
  lage.forEach((w, i) => setze(A, 'schwanz' + (i + 1), um(0).setFromAxisAngle(Y_ACHSE, Math.sin(t * takt - i * 0.7) * breit * (0.5 + i * 0.35)).multiply(um(w + (i ? Math.sin(P * Math.PI * 4 - i) * 0.06 * R : 0)))));
}
// Wie hoch wäre die Nase, wenn der Hals um "tief" nach unten geht?
function kopfProbe(A, tief) {
  const p = ORT.hals1.clone().sub(ORT.brust).applyQuaternion(A.welt.brust.q).add(A.welt.brust.p), dazu = (a, b, w) => p.add(_m.copy(b).sub(a).applyQuaternion(um(w)));
  dazu(ORT.hals1, ORT.hals2, tief * 0.8); dazu(ORT.hals2, ORT.kopf, tief); dazu(ORT.kopf, NASE, 0.95); A.probe = p.y;
}

// Zum Ansehen im Werkzeug tools/hund.html
export const HUND = { KNOCHEN, gewichte, ladeVorlage };
