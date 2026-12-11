// Baut eine weitere Figur mit Knochen – ohne die Bewegungs-Aufnahmen. Gerüst und Bewegungen kommen aus der fertigen Spielfigur (polizist.glb),
// nur die Haut ist neu: Die neue Figur (klein.glb, T-Pose) wird auf das Gerüst gelegt, dann wird ausgerechnet, welcher Knochen welche Stelle bewegt.
// Die Rechnung der Gewichte ist dieselbe wie in bake.js.
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), glatt = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const KETTE = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'];

window.backeNach = async (opt = {}) => {
  // ---- Vorbild: Gerüst, Ruhe-Haltung (T-Pose, in Zentimetern) und Bewegungen der Spielfigur
  const vor = await ladeGlb(opt.vorbild || 'polizist.glb'); let alt; vor.scene.traverse(n => { if (n.isSkinnedMesh) alt = n; });
  const sk = alt.skeleton, NAMEN = sk.bones.map(b => b.name), ruhe = {};
  sk.bones.forEach((b, i) => { const m = sk.boneInverses[i].clone().invert(); ruhe[b.name] = { p: V().setFromMatrixPosition(m), m }; });
  const Pv = alt.geometry.attributes.position; let vorMaxX = 0; for (let i = 0; i < Pv.count; i++) vorMaxX = Math.max(vorMaxX, Math.abs(Pv.getX(i)));
  // ---- die neue Figur: drehen (sie schaut nach +x, soll nach +z), auf die Größe des Gerüsts bringen (Zentimeter)
  const glb = await ladeGlb(opt.figur || 'klein.glb'); let netz; glb.scene.traverse(n => { if (n.isMesh) netz = n; });
  const geo = netz.geometry.clone(); geo.rotateY(opt.dreh ?? -Math.PI / 2); geo.computeBoundingBox();
  let P = geo.attributes.position; const y0 = geo.boundingBox.min.y;
  let sy = 0, sn = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) > 0.3) { sy += P.getY(i) - y0; sn++; }
  const mass = ruhe.LeftArm.p.y / (sy / sn);
  geo.translate(0, -y0, 0); geo.scale(mass, mass, mass); geo.computeBoundingBox();
  const mitteX = (geo.boundingBox.min.x + geo.boundingBox.max.x) / 2; geo.translate(-mitteX, 0, 0);
  P = geo.attributes.position;
  let schritt = 0; for (let y = 60; y < 110; y += 1) { let n = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - y) < 1 && Math.abs(P.getX(i)) < 1.2) n++; if (n > 2) { schritt = y; break; } }
  let fx = 0, fn = 0, fz = 0; for (let i = 0; i < P.count; i++) if (P.getY(i) < 12) { fx += Math.abs(P.getX(i)); fz += P.getZ(i); fn++; } fx /= fn; fz /= fn;
  // vorn/hinten: Der Rücken auf Höhe der Brust liegt so weit hinter der Wirbelsäule wie beim Vorbild (der Bauch darf weiter nach vorn stehen)
  const ruecken = (Q, y) => { let z = 1e9; for (let i = 0; i < Q.count; i++) if (Math.abs(Q.getY(i) - y) < 4 && Math.abs(Q.getX(i)) < 8) z = Math.min(z, Q.getZ(i)); return z; };
  const brust = ruhe.Spine2.p.y;
  geo.translate(0, 0, ruecken(Pv, brust) - ruecken(P, brust));
  // Haltung gerade rücken: Die Beine der neuen Figur sollen auf den Bein-Knochen liegen (sonst knickt das Knie neben dem Bein)
  if (opt.eng === 1) {
    const cz = []; for (let y = 15; y < schritt; y += 10) { let z = 0, n = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - y) < 3) { z += P.getZ(i); n++; } cz.push([y, z / n]); }
    const bz = y => { const a = ruhe.LeftFoot.p, b = ruhe.LeftLeg.p, c = ruhe.LeftUpLeg.p; return y < b.y ? a.z + (b.z - a.z) * Math.max(0, (y - a.y) / (b.y - a.y)) : b.z + (c.z - b.z) * Math.min(1, (y - b.y) / (c.y - b.y)); };
    const ist = y => { if (y <= cz[0][0]) return cz[0][1]; for (let k = 1; k < cz.length; k++) if (y <= cz[k][0]) { const t = (y - cz[k - 1][0]) / 10; return cz[k - 1][1] * (1 - t) + cz[k][1] * t; } return cz[cz.length - 1][1]; };
    const oben = bz(schritt) - ist(schritt);
    for (let i = 0; i < P.count; i++) { const y = P.getY(i); const off = y < schritt ? bz(y) - ist(y) : oben * (1 - glatt(y, schritt, brust)); P.setZ(i, P.getZ(i) + off); }
  }
  // ---- eigen: Nicht die Figur wird auf Kims Gerüst gezogen, sondern das Gerüst auf die Figur gesetzt (Schultern, Arme, Beine, Becken dort, wo sie bei IHR sind).
  // Die Bewegungen drehen nur Gelenke, deshalb passen sie auch auf andere Knochen-Längen. Die Figur selbst bleibt, wie sie aus 3D AI Studio kam.
  if (opt.eigen) {
    vor.scene.updateMatrixWorld(true);
    const B = Object.fromEntries(sk.bones.map((b, i) => [b.name, { b, i }]));
    const M = B.Hips.b.matrixWorld.clone().multiply(sk.boneInverses[B.Hips.i]);       // von Zentimetern der Ruhe-Haltung in die Welt der Szene
    const setze = (name, ziel) => { const b = B[name].b; b.parent.updateWorldMatrix(true, false); b.position.copy(b.parent.worldToLocal(ziel.clone().applyMatrix4(M))); b.updateWorldMatrix(false, true); };
    const schnitt = (y, dy, xab = 0, xbis = 1e9) => { let x = 0, z = 0, n = 0; for (let i = 0; i < P.count; i++) { const px = P.getX(i); if (Math.abs(P.getY(i) - y) < dy && px > xab && px < xbis) { x += px; z += P.getZ(i); n++; } } return n ? { x: x / n, z: z / n } : null; };
    { const b0 = schnitt(schritt + 8, 4, -12, 12); geo.translate(0, 0, ruhe.Hips.p.z - b0.z); }       // die ganze Figur so schieben, dass ihr Becken auf dem Hüft-Knochen liegt (nur schieben, nichts verformen)
    // Arm: Wo wird die Figur von der Schulter zum Arm (die Scheibe ist dort nur noch so dick wie ein Arm)?
    const aY = ruhe.LeftArm.p.y; let maxX = 0; for (let i = 0; i < P.count; i++) maxX = Math.max(maxX, P.getX(i));
    const dicke = x => { let a = 1e9, b = -1e9; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - x) < 1 && P.getY(i) > aY - 30) { a = Math.min(a, P.getY(i)); b = Math.max(b, P.getY(i)); } return b - a; };
    const armDick = dicke(maxX * 0.55); let xs = 8; while (xs < maxX * 0.5 && dicke(xs) > armDick * 1.35) xs += 0.5; xs -= 1.5;
    let cy = 0, cz = 0, cn = 0; for (let i = 0; i < P.count; i++) if (P.getX(i) > xs + 8 && P.getX(i) < maxX - 20) { cy += P.getY(i); cz += P.getZ(i); cn++; } cy /= cn; cz /= cn;
    const f = (maxX - xs) / (vorMaxX - ruhe.LeftArm.p.x);
    // Becken und Beine
    const becken = schnitt(schritt + 8, 4, -12, 12), ob = schnitt(schritt - 6, 4), knie = schnitt(ruhe.LeftLeg.p.y, 3), fuss = schnitt(ruhe.LeftFoot.p.y + 3, 2.5);
    const dz = becken.z - ruhe.Hips.p.z, alt0 = n => ruhe[n].p.clone();
    setze('Hips', alt0('Hips').setZ(becken.z)); setze('Spine', alt0('Spine').add(V(0, 0, dz * 0.66))); setze('Spine1', alt0('Spine1').add(V(0, 0, dz * 0.33))); setze('Spine2', alt0('Spine2'));
    for (const [S, v] of [['Left', 1], ['Right', -1]]) {
      setze(S + 'UpLeg', V(v * (ob.x + 0.6), ruhe.LeftUpLeg.p.y, ob.z)); setze(S + 'Leg', V(v * knie.x, ruhe.LeftLeg.p.y, knie.z + 1)); setze(S + 'Foot', V(v * fuss.x, ruhe.LeftFoot.p.y, fuss.z));
      setze(S + 'Shoulder', V(v * Math.min(ruhe.LeftShoulder.p.x, xs * 0.4), ruhe.LeftShoulder.p.y, ruhe.LeftShoulder.p.z)); setze(S + 'Arm', V(v * xs, cy, cz));
      B[S + 'Arm'].b.traverse(k => { if (k !== B[S + 'Arm'].b && k.isBone) k.position.multiplyScalar(f); });
    }
    vor.scene.updateMatrixWorld(true);
    const Mi = M.clone().invert();
    sk.bones.forEach((b, i) => { const m = Mi.clone().multiply(b.matrixWorld); sk.boneInverses[i].copy(m).invert(); ruhe[b.name] = { p: V().setFromMatrixPosition(m), m }; });
    window.EIGEN = { xs, cy, cz, f, maxX, armDick, becken, ob, knie, fuss };
  }
  // Arme auf die Länge des Vorbilds bringen (ab der Schulter gestreckt oder gestaucht), damit Ellbogen und Hand auf den Knochen liegen
  const armAb = ruhe.LeftArm.p.x; let maxX = 0; for (let i = 0; i < P.count; i++) maxX = Math.max(maxX, Math.abs(P.getX(i)));
  let armMal = (vorMaxX - armAb) / (maxX - armAb); if (opt.eng === 1) armMal = 1 + (armMal - 1) * 0.8; if (opt.eigen) armMal = 1; const armY = ruhe.LeftArm.p.y;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), ax = Math.abs(x); if (ax > armAb && P.getY(i) > armY - 22) P.setX(i, Math.sign(x) * (armAb + (ax - armAb) * armMal)); }
  // Arme im Ganzen größer statt nur länger: sonst werden sie dünn wie Stöcke
  if (opt.eng === 1 && armMal > 1.05) { let cy = 0, cz = 0, n = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) > armAb + 15) { cy += P.getY(i); cz += P.getZ(i); n++; } cy /= n; cz /= n; const dick = 1 + (armMal - 1) * 0.45;
    for (let i = 0; i < P.count; i++) { const ax = Math.abs(P.getX(i)); if (ax > armAb + 2 && P.getY(i) > armY - 22) { const f = 1 + (dick - 1) * glatt(ax, armAb + 2, armAb + 14); P.setY(i, cy + (P.getY(i) - cy) * f); P.setZ(i, cz + (P.getZ(i) - cz) * f); } } }
  // Beine gerade stellen: Die Figur steht breitbeinig, das Gerüst hat die Beine senkrecht unter der Hüfte.
  const beinX = ruhe.LeftUpLeg.p.x + 0.8, weg = fx - beinX;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < schritt) { const x = P.getX(i), t = (schritt - y) / schritt; P.setX(i, x - Math.sign(x) * Math.min(Math.abs(x), weg * t)); } }
  geo.computeVertexNormals(); geo.computeBoundingBox();
  const prof = []; for (let y = 5; y < schritt; y += 10) { let z = 0, x = 0, n = 0, z0 = 1e9, z1 = -1e9; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - y) < 3 && P.getX(i) > 0) { z += P.getZ(i); x += P.getX(i); z0 = Math.min(z0, P.getZ(i)); z1 = Math.max(z1, P.getZ(i)); n++; } prof.push([y, +(x / n).toFixed(1), +(z / n).toFixed(1), +z0.toFixed(1), +z1.toFixed(1)]); }
  window.PROF = { prof, gel: ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'Hips'].map(n => n + ' ' + ruhe[n].p.toArray().map(v => v.toFixed(1))) };
  const mess = { mass, armMal, hoch: geo.boundingBox.max.y, breit: geo.boundingBox.max.x, schritt, fussX: fx, vorSchritt: null };
  // ---- Hände ausmessen (wie in bake.js)
  const hand = {};
  for (const [S, v] of [['Left', 1], ['Right', -1]]) {
    let mx = 0; for (let i = 0; i < P.count; i++) if (P.getX(i) * v > mx) mx = P.getX(i) * v;
    const mitte = (x0, x1) => { const m = V(0, 0, 0); let n = 0; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * v; if (x > x0 && x < x1) { m.add(V(P.getX(i), P.getY(i), P.getZ(i))); n++; } } return m.multiplyScalar(1 / n); };
    const o = mitte(mx - 21.5, mx - 19.5), spitze = mitte(mx - 1.2, mx + 1), d = spitze.clone().sub(o); d.y = 0; const lang = d.length(); d.normalize();
    hand[S] = { o, d, quer: V(-d.z, 0, d.x).multiplyScalar(v), k: [0.47 * lang, 0.68 * lang, 0.84 * lang] };
  }
  // ---- Gewichte: Welcher Knochen bewegt welche Stelle?
  const J = n => ruhe[n].p, nr = Object.fromEntries(NAMEN.map((n, i) => [n, i]));
  const si = new Uint16Array(P.count * 4), sw = new Float32Array(P.count * 4), G = [];
  const achsel = J('LeftArm').y - (opt.achsel ?? 13);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ax = Math.abs(x), S = x >= 0 ? 'Left' : 'Right', g = {};
    const gib = (n, w) => { if (w > 0.001) g[n] = (g[n] || 0) + w; };
    const rumpf = w0 => { let rest = w0; for (let k = KETTE.length - 1; k >= 1; k--) { const t = glatt(y, J(KETTE[k]).y - 5, J(KETTE[k]).y + 5); gib(KETTE[k], rest * t); rest *= 1 - t; } gib('Hips', rest); };
    const rumpfS = w0 => { const sh = glatt(ax, 4, 12) * glatt(y, J('Spine2').y - 5, J('Spine2').y + 5) * (1 - glatt(y, J('Neck').y + 2, J('Neck').y + 7)); gib(S + 'Shoulder', w0 * sh); rumpf(w0 * (1 - sh)); };
    // Arm: nur auf Höhe der Arme – ein breiter Bauch oder das Holster gehören nicht dazu
    if (y > armY - 22 && (ax > armAb + 9 || (ax > armAb - 5 && y > achsel))) {
      const a = opt.eigen ? glatt(ax, armAb - 3.5, armAb + 5.5) : glatt(ax, armAb - 9, armAb + 8), e = glatt(ax, J('LeftForeArm').x - 5, J('LeftForeArm').x + 5), H = hand[S], hx = Math.abs(H.o.x), h = glatt(ax, hx - 2, hx + 2.5);
      const px = x - H.o.x, pz = z - H.o.z, u = px * H.d.x + pz * H.d.z, q = px * H.quer.x + pz * H.quer.z;
      const dau = glatt(q, 4.5, 7.5) * glatt(u, 1, 4), f1 = glatt(u, H.k[0] - 1.2, H.k[0] + 1.2) * (1 - dau), f2 = glatt(u, H.k[1] - 1, H.k[1] + 1), f3 = glatt(u, H.k[2] - 0.9, H.k[2] + 0.9);
      rumpfS(1 - a); gib(S + 'Arm', a * (1 - e)); gib(S + 'ForeArm', a * e * (1 - h)); const hw = a * e * h;
      gib(S + 'Hand', hw * (1 - dau) * (1 - f1)); gib(S + 'Thumb', hw * dau); gib(S + 'Finger1', hw * f1 * (1 - f2)); gib(S + 'Finger2', hw * f1 * f2 * (1 - f3)); gib(S + 'Finger3', hw * f1 * f2 * f3);
    } else if (y < schritt + 9 && !(y > schritt - 2 && ax > J('LeftUpLeg').x + 13)) {
      const b = glatt(y, schritt + 9, schritt - 6), k = glatt(y, J('LeftLeg').y + 5, J('LeftLeg').y - 5), f = glatt(y, J('LeftFoot').y + 5, J('LeftFoot').y - 2), zeh = glatt(z, J('LeftToeBase').z - 2, J('LeftToeBase').z + 3) * (y < 9 ? 1 : 0);
      const mitte = opt.eng ? Math.max(glatt(ax, 0, 3), glatt(y, schritt - 3, schritt - 10)) : glatt(ax, 0, 3);
      gib('Hips', (1 - b) + b * (1 - mitte) * (1 - k)); const bb = b * (mitte + (1 - mitte) * k);
      gib(S + 'UpLeg', bb * (1 - k)); gib(S + 'Leg', bb * k * (1 - f)); gib(S + 'Foot', bb * k * f * (1 - zeh)); gib(S + 'ToeBase', bb * k * f * zeh);
    } else rumpfS(1);
    G.push(g);
  }
  // Gewichte an Schulter und Oberarm glätten
  const gruppe = new Map(), gNr = new Int32Array(P.count), stellen = [];
  for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 50) + '_' + Math.round(P.getY(i) * 50) + '_' + Math.round(P.getZ(i) * 50); if (!gruppe.has(k)) { gruppe.set(k, stellen.length); stellen.push({ i: [], nach: new Set() }); } gNr[i] = gruppe.get(k); stellen[gNr[i]].i.push(i); }
  const idx = geo.index.array; for (let t = 0; t < idx.length; t += 3) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) stellen[gNr[idx[t + a]]].nach.add(gNr[idx[t + b]]);
  const weich = stellen.map(s => { const i = s.i[0], ax = Math.abs(P.getX(i)), y = P.getY(i); return y > J('Spine1').y && ax > 3 && ax < J('LeftForeArm').x - 6; });
  for (let runde = 0; runde < (opt.glatt ?? 8); runde++) { const neu = stellen.map((s, k) => { if (!weich[k]) return null; const m = {}; let n = 0; for (const o of s.nach) { for (const [b, w] of Object.entries(G[stellen[o].i[0]])) m[b] = (m[b] || 0) + w; n++; } const g = G[s.i[0]], aus = {}; for (const b of new Set([...Object.keys(m), ...Object.keys(g)])) aus[b] = 0.5 * (g[b] || 0) + 0.5 * (m[b] || 0) / n; return aus; });
    neu.forEach((g, k) => { if (g) for (const i of stellen[k].i) G[i] = g; }); }
  for (let i = 0; i < P.count; i++) {
    const top = Object.entries(G[i]).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((s, e) => s + e[1], 0);
    top.forEach(([n, w], k) => { si[i * 4 + k] = nr[n]; sw[i * 4 + k] = w / sum; });
  }
  geo.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
  // ---- neue Haut auf das Gerüst des Vorbilds setzen: die alte Haut fliegt raus, Knochen und Bewegungen bleiben
  const wurzel = vor.scene.getObjectByName('Figur') || alt.parent;
  const mat = netz.material.clone(); mat.roughness = 0.85; mat.metalness = 0;
  const haut = new T.SkinnedMesh(geo, mat); haut.name = opt.name || 'Figur2';
  alt.parent.add(haut); alt.parent.remove(alt);
  haut.bind(new T.Skeleton(sk.bones, sk.boneInverses), alt.bindMatrix);
  return { wurzel, haut, clips: vor.animations, mess, NAMEN };
};
window.alsGlb = (wurzel, clips) => new Promise((ok, f) => new GLTFExporter().parse(wurzel, r => { const b = new Uint8Array(r); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); ok(btoa(s)); }, f, { binary: true, animations: clips }));
