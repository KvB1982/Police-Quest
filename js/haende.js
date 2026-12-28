// Blaulicht über Möwenbrück – Hände (seit 29.12.2026): Finger, die sich einzeln bewegen, und ein richtiger Griff um Tasse, Gitarre, Handy …
//
// Zwei Sorten Figuren:
//   • Menschen aus MakeHuman bringen für jeden Finger drei Knochen mit (LeftHandIndex1 … LeftHandPinky3).
//   • Kim, Otto und Wendt haben nur einen Fingerknochen für alle vier Finger zusammen. fingerTeilen() sucht beim Laden im Modell,
//     wo die Hand sich in vier Finger teilt, und baut dort neue Knochen mit denselben Namen ein.
// Svea hat gar keine Finger-Knochen, ihre Figur bleibt, wie sie ist.
//
// Jede Hand hat drei Richtungen: F = wohin die Finger zeigen, P = aus der Handfläche heraus, D = zum Daumen hin.
import * as THREE from 'three';

const SEITEN = ['Left', 'Right'], FINGER = ['Index', 'Middle', 'Ring', 'Pinky'], LESE = ['getX', 'getY', 'getZ', 'getW'];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const kurz = n => n.replace(/^mixamorig\d*:?_?/, '');

// ------------------------------------------------------------------ Beim Laden: aus einem Finger-Knochen werden vier
export function fingerTeilen(szene) {
  let haut; szene.traverse(o => { if (o.isSkinnedMesh && !haut) haut = o; });
  if (!haut || !haut.geometry.index || haut.userData.geteilt) return;
  const S = haut.skeleton, nr = n => S.bones.findIndex(b => b.name === n);
  if (nr('LeftFinger3') < 0 || nr('LeftHandIndex1') >= 0) return;
  haut.userData.geteilt = true;
  const G = haut.geometry, P = G.attributes.position, X = G.index, n = P.count;
  // Welche Ecke hängt wie stark an welchem Knochen? In eigene, einfache Listen umschreiben
  const kn = new Uint16Array(n * 4), st = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { kn[i * 4 + j] = G.attributes.skinIndex[LESE[j]](i); st[i * 4 + j] = G.attributes.skinWeight[LESE[j]](i); }
  const bones = S.bones.slice(), inv = S.boneInverses.slice(), ruhe = i => inv[i].clone().invert();
  const neu = (name, eltern, vorbild, ort) => {       // neuer Knochen: gedreht wie das Vorbild, an der Stelle ort (in den Maßen des Modells)
    const b = new THREE.Bone(), m = ruhe(vorbild).setPosition(ort); b.name = name;
    inv[eltern].clone().multiply(m).decompose(b.position, b.quaternion, b.scale); bones[eltern].add(b);
    bones.push(b); inv.push(m.invert()); return bones.length - 1; };
  for (const seite of SEITEN) {
    const s = seite === 'Left' ? 1 : -1, hand = nr(seite + 'Hand'), alt = [1, 2, 3].map(i => nr(seite + 'Finger' + i)), daum = nr(seite + 'Thumb'), alle = [hand, daum, ...alt];
    const drin = new Uint8Array(n), id = new Int32Array(n), stelle = new Map(); let spitze = -1e9, anfang = 1e9;
    for (let i = 0; i < n; i++) { let w = 0; for (let j = 0; j < 4; j++) if (alle.includes(kn[i * 4 + j])) w += st[i * 4 + j];
      if (w <= 0.5) continue; drin[i] = 1; const x = P.getX(i) * s; spitze = Math.max(spitze, x); anfang = Math.min(anfang, x);
      const k = P.getX(i).toFixed(3) + ',' + P.getY(i).toFixed(3) + ',' + P.getZ(i).toFixed(3); if (!stelle.has(k)) stelle.set(k, i); id[i] = stelle.get(k); }       // Ecken an derselben Stelle zählen als eine
    const lang = spitze - anfang;
    // Wo teilt sich die Hand in vier Finger? Von der Handfläche zu den Spitzen gehen, bis vier getrennte Stücke übrig sind
    let vier = null, ab = 0;
    for (ab = anfang + lang * 0.38; ab < spitze - lang * 0.1 && !vier; ab += lang * 0.02) {
      const chef = new Map(), oben = a => { while (chef.get(a) !== a) a = chef.get(a); return a; };
      for (let i = 0; i < n; i++) if (drin[i] && id[i] === i && P.getX(i) * s > ab) chef.set(i, i);
      for (let t = 0; t < X.count; t += 3) { const e = [0, 1, 2].map(j => X.getX(t + j)).filter(a => drin[a] && chef.has(id[a])).map(a => id[a]); for (let j = 1; j < e.length; j++) chef.set(oben(e[j]), oben(e[0])); }
      const teile = new Map(); for (const a of chef.keys()) { const r = oben(a); if (!teile.has(r)) teile.set(r, []); teile.get(r).push(a); }
      const L = [...teile.values()].filter(t => t.length > 5); if (L.length === 4) vier = L;
    }
    if (!vier) continue;
    const mitte = L => { const m = V(0, 0, 0); for (const i of L) m.add(V(P.getX(i), P.getY(i), P.getZ(i))); return m.divideScalar(L.length); };
    const F = vier.map(L => { const z = L.map(i => P.getZ(i)), sp = L.reduce((a, b) => P.getX(b) * s > P.getX(a) * s ? b : a); return { z: (Math.min(...z) + Math.max(...z)) / 2, m: mitte(L), tip: V(P.getX(sp), P.getY(sp), P.getZ(sp)) }; }).sort((a, b) => b.z - a.z);       // der Zeigefinger liegt am Daumen (vorn)
    // Das echte Handgelenk (der alte Knochen sitzt bei Kim 10 cm daneben)
    const vorn = []; for (let i = 0; i < n; i++) if (drin[i] && P.getX(i) * s < anfang + lang * 0.12) vorn.push(i);
    const gelenk = mitte(vorn); gelenk.x = ruhe(hand).elements[12]; const griff = neu(seite + 'Griff', hand, hand, gelenk);
    F.forEach((f, i) => { const wurzel = V(s * (anfang + lang * [0.46, 0.47, 0.45, 0.41][i]), f.m.y, f.z), weg = f.tip.clone().setY(f.m.y).setZ(f.z).sub(wurzel);
      f.von = wurzel.x * s; f.lang = weg.x * s; f.kn = []; let vater = griff;
      for (let j = 0; j < 3; j++) { vater = neu(seite + 'Hand' + FINGER[i] + (j + 1), vater, alt[j], wurzel.clone().addScaledVector(weg, [0, 0.45, 0.73][j])); f.kn.push(vater); } });
    // Daumen: von seiner Spitze zurück in Richtung Handgelenk, zwei Glieder
    const dl = []; for (let i = 0; i < n; i++) { if (!drin[i]) continue; let w = 0; for (let j = 0; j < 4; j++) if (kn[i * 4 + j] === daum) w += st[i * 4 + j]; if (w > 0.4) dl.push(i); }
    let d1 = -1, d2 = -1, dA, dW, dL; if (dl.length > 5) { const weit = i => (P.getX(i) - gelenk.x) ** 2 + (P.getZ(i) - gelenk.z) ** 2, sp = dl.reduce((a, b) => weit(b) > weit(a) ? b : a), tip = V(P.getX(sp), P.getY(sp), P.getZ(sp));
      dA = gelenk.clone().lerp(tip, 0.38); dW = tip.clone().sub(dA); dL = dW.length(); dW.divideScalar(dL); d1 = neu(seite + 'HandThumb1', griff, daum, dA); d2 = neu(seite + 'HandThumb2', d1, daum, dA.clone().addScaledVector(dW, dL * 0.55)); }
    // Gewichte neu verteilen: was an den alten Finger-Knochen hing, hängt jetzt am richtigen Finger
    const glatt = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b);
    for (let i = 0; i < n; i++) { const w = new Map(); let finger = 0, dau = 0, da = false;
      for (let j = 0; j < 4; j++) { const b = kn[i * 4 + j], g = st[i * 4 + j]; if (!g) continue;
        if (alt.includes(b)) { finger += g; da = true; } else if (b === daum) { dau += g; da = true; } else if (b === hand) { w.set(griff, g); da = true; } else w.set(b, (w.get(b) || 0) + g); }
      if (!da) continue; const dazu = (b, g) => { if (g > 0.001) w.set(b, (w.get(b) || 0) + g); };
      const x = P.getX(i) * s, z = P.getZ(i);
      if (dau) { if (d1 < 0) dazu(griff, dau); else { const t = V(P.getX(i), P.getY(i), z).sub(dA).dot(dW) / dL, a = glatt(t, -0.15, 0.2), b = glatt(t, 0.4, 0.7); dazu(griff, dau * (1 - a)); dazu(d1, dau * a * (1 - b)); dazu(d2, dau * a * b); } }
      if (finger || (w.has(griff) && x > anfang + lang * 0.36 && !dau)) { const g = finger + (w.get(griff) || 0); w.delete(griff);
        const f = F.reduce((a, b) => Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a), t = (x - f.von) / f.lang;
        const a = glatt(t, -0.14, 0.12), b = glatt(t, 0.36, 0.54), c = glatt(t, 0.65, 0.81);
        dazu(griff, g * (1 - a)); dazu(f.kn[0], g * a * (1 - b)); dazu(f.kn[1], g * a * b * (1 - c)); dazu(f.kn[2], g * a * b * c); }
      const L = [...w].sort((p, q) => q[1] - p[1]).slice(0, 4), sum = L.reduce((a, e) => a + e[1], 0) || 1;
      for (let j = 0; j < 4; j++) { kn[i * 4 + j] = L[j] ? L[j][0] : 0; st[i * 4 + j] = L[j] ? L[j][1] / sum : 0; } }
  }
  G.setAttribute('skinIndex', new THREE.BufferAttribute(kn, 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(st, 4));
  haut.bind(new THREE.Skeleton(bones, inv), haut.bindMatrix);
}

// ------------------------------------------------------------------ Die Hände einer Figur kennenlernen (einmal je Figur)
// Zurück kommt je Hand: g = der Knochen, der die Hand dreht, f0/p0/d0 = ihre Richtungen in Ruhe, innen = Mitte der Handfläche, finger = Knochen mit Beuge-Achse
export function haendeVon(gruppe, u) {
  if (u.haende) return u.haende; const H = u.haende = {};
  let haut; gruppe.traverse(o => { if (o.isSkinnedMesh && !haut && o.skeleton.bones.some(b => /HandIndex1$/.test(b.name))) haut = o; }); if (!haut) return H;
  const S = haut.skeleton, nr = n => S.bones.findIndex(b => kurz(b.name) === n), ruhe = i => S.boneInverses[i].clone().invert(), ort = i => V(0, 0, 0).setFromMatrixPosition(ruhe(i)), dreh = i => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(ruhe(i)));
  for (const seite of SEITEN) {
    const gi = nr(seite + 'Griff') >= 0 ? nr(seite + 'Griff') : nr(seite + 'Hand'), w = FINGER.map(f => nr(seite + 'Hand' + f + '1')); if (gi < 0 || w.some(i => i < 0)) continue;
    const g0 = ort(gi), knoechel = w.map(ort).reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(0.25), F = knoechel.clone().sub(g0), lang = F.length(); F.normalize();
    const D = ort(w[0]).sub(ort(w[3])); D.addScaledVector(F, -D.dot(F)).normalize(); const Pn = F.clone().cross(D).multiplyScalar(seite === 'Left' ? 1 : -1), qi = dreh(gi).invert();
    const h = H[seite] = { g: S.bones[gi], q0: dreh(gi), m0: new THREE.Matrix4().makeBasis(F, Pn, F.clone().cross(Pn)), lang, innen: g0.clone().addScaledVector(F, lang * 0.72).addScaledVector(Pn, lang * 0.2).applyMatrix4(S.boneInverses[gi]), finger: [], daumen: [], alt: [], F0: F, P0: Pn };
    const beug = F.clone().cross(Pn);
    FINGER.forEach(f => h.finger.push([1, 2, 3].map(j => { const i = nr(seite + 'Hand' + f + j), b = S.bones[i], q = dreh(i), v = S.bones.indexOf(b.parent);
      return { b, ruhe: dreh(v).invert().multiply(q), achse: beug.clone().applyQuaternion(q.clone().invert()), spreiz: Pn.clone().applyQuaternion(q.clone().invert()), alt: S.bones[nr(seite + 'Finger' + j)] || null }; })));
    const dk = [1, 2, 3].map(j => nr(seite + 'HandThumb' + j)).filter(i => i >= 0), dr = dk.length > 1 ? ort(dk[1]).sub(ort(dk[0])).normalize() : D.clone();
    dk.forEach((i, j) => { const b = S.bones[i], q = dreh(i), v = S.bones.indexOf(b.parent), z = q.clone().invert(), a = j ? dr.clone().cross(Pn.clone().addScaledVector(D, -0.8)).normalize() : D.clone().cross(Pn).normalize();
      h.daumen.push({ b, ruhe: dreh(v).invert().multiply(q), achse: a.applyQuaternion(z), alt: j === 0 ? S.bones[nr(seite + 'Thumb')] || null : null }); });
  }
  return H;
}

const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion(), M = new THREE.Matrix4(), A = V(0, 0, 0), B = V(0, 0, 0), C = V(0, 0, 0), D = V(0, 0, 0);
// Jedes Bild nach der Aufnahme: Die neuen Finger machen mit, was die alten Knochen tun. Im Stehen ist jeder Finger ein bisschen anders gebeugt und bewegt sich ganz leicht.
const LOCKER = [0.02, 0.09, 0.16, 0.24];
export function fingerFolgen(gruppe, u, dt) {
  const H = haendeVon(gruppe, u); u.fingerT = (u.fingerT || Math.random() * 20) + dt;
  for (const seite of SEITEN) { const h = H[seite]; if (!h || !h.finger[0][0].alt) continue; h.g.quaternion.identity();
    h.finger.forEach((L, i) => L.forEach((e, j) => { e.b.quaternion.copy(e.alt.quaternion).multiply(Q.setFromAxisAngle(e.achse, LOCKER[i] * (j ? 0.8 : 1) + Math.sin(u.fingerT * (0.5 + i * 0.13) + i * 1.7 + (seite === 'Left' ? 2 : 0)) * 0.03)); }));
    h.daumen.forEach(e => { if (e.alt) e.b.quaternion.copy(e.alt.quaternion); else e.b.quaternion.copy(e.ruhe); }); }
}

// ------------------------------------------------------------------ Eine Hand stellen
// Die Hand mit der Handfläche an die Stelle ziel bringen, die Finger zeigen nach F, die Handfläche nach P, krumm = wie weit ist jeder Finger gebeugt
// ([Zeige, Mittel, Ring, klein], 0 = gestreckt, 1 = Faust), daumen = [an die Finger heran, gebeugt], pol = dorthin zeigt der Ellbogen.
// knick(stelle, gelenk, ellbogen) stellt Ober- und Unterarm. k = wie stark (0 bis 1).
// Weich hin und zurück (k): Nicht die einzelnen Gelenke werden gemischt, sondern der ganze Arm dreht sich um die Schulter und die Hand um ihr Gelenk.
// Halb herum geht es links wie rechts gleich weit: Welchen Weg sie genommen haben, merken sie sich (h.weg, h.armWeg, h.dreh), sonst zuckt der Arm mitten in der Bewegung.
const teilweise = (von, nach, k, alt) => {      // Drehung von "von" nach "nach", nur der Anteil k davon; alt = der Weg vom letzten Bild
  const w = nach.clone().multiply(von.clone().invert()); if (alt ? w.dot(alt) < 0 : w.w < 0) w.set(-w.x, -w.y, -w.z, -w.w);
  const halb = Math.acos(Math.max(-1, Math.min(1, w.w))), sin = Math.sin(halb), f = sin > 1e-4 ? Math.sin(halb * k) / sin : k;
  return [new THREE.Quaternion(w.x * f, w.y * f, w.z * f, sin > 1e-4 ? Math.cos(halb * k) : 1).normalize().multiply(von), w]; };
// Der Arm als eine Drehung: x = von der Schulter zum Handgelenk, y = dorthin zeigt der Ellbogen
const armLage = (d, ell) => { const x = d.clone().normalize(), y = ell.clone().addScaledVector(x, -ell.dot(x)); if (y.lengthSq() < 1e-8) y.set(0, -1, 0.01).addScaledVector(x, x.y - 0.01 * x.z); y.normalize();
  return new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(x, y, C.copy(x).cross(y))); };
export function handStellen(gruppe, u, K, seite, { ziel, F, P, krumm = [0.3, 0.3, 0.3, 0.3], daumen = [0.3, 0.3], spreiz = 0, pol }, knick, k) {
  const h = haendeVon(gruppe, u)[seite], arm = K[seite + 'Arm'], unter = K[seite + 'ForeArm']; if (!h || !arm || !unter) return null;
  const finger = [...h.finger.flat().map(e => e.b), ...h.daumen.map(e => e.b)], vorher = finger.map(b => b.quaternion.clone());
  const f = A.copy(F).normalize().clone(), p = B.copy(P).addScaledVector(f, -P.dot(f)).normalize().clone();
  let soll = new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(f, p, C.copy(f).cross(p)).multiply(h.m0.clone().transpose())).multiply(h.q0);
  gruppe.updateMatrixWorld(true); if (h.wann == null || Math.abs(u.fingerT - h.wann) > 0.25) { h.weg = h.armWeg = null; h.dreh = 0; } h.wann = u.fingerT;
  // Wo muss das Handgelenk hin, damit die Handfläche am Ziel liegt?
  const jetzt = h.g.getWorldQuaternion(new THREE.Quaternion()), gelenk = h.g.getWorldPosition(V(0, 0, 0)), schulter = arm.getWorldPosition(V(0, 0, 0));
  const innen = h.innen.clone().applyMatrix4(h.g.matrixWorld).sub(gelenk).applyQuaternion(jetzt.clone().invert()), d1 = ziel.clone().sub(innen.clone().applyQuaternion(soll)).sub(schulter);
  let ort = d1.clone().add(schulter), ell = pol;
  if (k < 1) {
    const d0 = gelenk.clone().sub(schulter); let lage;
    [soll, h.weg] = teilweise(jetzt, soll, k, h.weg);
    [lage, h.armWeg] = teilweise(armLage(d0, unter.getWorldPosition(V(0, 0, 0)).sub(schulter)), armLage(d1, pol), k, h.armWeg);
    ort = V(1, 0, 0).applyQuaternion(lage).multiplyScalar(THREE.MathUtils.lerp(d0.length(), d1.length(), k)).add(schulter); ell = V(0, 1, 0).applyQuaternion(lage);
  }
  knick(ort, h.g, ell); h.g.updateMatrixWorld(true);
  // Dreht sich die Hand um den Unterarm, dreht der Unterarm zur Hälfte mit (wie bei Elle und Speiche)
  unter.getWorldPosition(A); h.g.getWorldPosition(B); B.sub(A).normalize(); h.g.getWorldQuaternion(Q); Q2.copy(soll).multiply(Q.invert());
  let dreh = 2 * Math.atan2(Q2.x * B.x + Q2.y * B.y + Q2.z * B.z, Q2.w); dreh += Math.PI * 2 * Math.round((h.dreh - dreh) / (Math.PI * 2)); Q3.setFromAxisAngle(B, Math.max(-1.2, Math.min(1.2, dreh * 0.5)));
  unter.getWorldQuaternion(Q).premultiply(Q3); unter.parent.getWorldQuaternion(Q2).invert(); unter.quaternion.copy(Q2.multiply(Q)); unter.updateMatrixWorld(true);
  h.g.parent.getWorldQuaternion(Q).invert(); h.g.quaternion.copy(Q.multiply(soll)); h.g.updateMatrixWorld(true);
  h.dreh = dreh;
  h.finger.forEach((L, i) => L.forEach((e, j) => { e.b.quaternion.copy(e.ruhe); if (!j && spreiz) e.b.quaternion.multiply(Q.setFromAxisAngle(e.spreiz, (1.5 - i) * spreiz * (seite === 'Left' ? 1 : -1))); e.b.quaternion.multiply(Q.setFromAxisAngle(e.achse, krumm[i] * [1.25, 1.55, 1.0][j])); }));
  h.daumen.forEach((e, j) => e.b.quaternion.copy(e.ruhe).multiply(Q.setFromAxisAngle(e.achse, j ? daumen[1] : daumen[0])));
  if (k < 1) finger.forEach((b, i) => { Q.copy(b.quaternion); b.quaternion.copy(vorher[i]).slerp(Q, k); });
  arm.updateMatrixWorld(true);
  // So steht die Hand jetzt wirklich (für die Sache, die darin liegt)
  h.g.getWorldQuaternion(Q).multiply(Q2.copy(h.q0).invert());
  const F1 = h.F0.clone().applyQuaternion(Q), P1 = h.P0.clone().applyQuaternion(Q);
  return { ort: h.innen.clone().applyMatrix4(h.g.matrixWorld), F: F1, P: P1, D: (seite === 'Left' ? P1.clone().cross(F1) : F1.clone().cross(P1)) };
}
