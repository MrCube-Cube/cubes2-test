const RACE_PRESETS = {
  human:  { name: 'Человек',  hp: 100, speed: 1.0,  jump: 1.0,  scale: 1.0,  skin: '#f59e0b', shirt: '#3b82f6', pants: '#1e293b', acc: 'none' },
  elf:    { name: 'Эльф',     hp: 85,  speed: 1.32, jump: 1.25, scale: 0.96, skin: '#fde047', shirt: '#16a34a', pants: '#14532d', acc: 'elf_ears' },
  cyborg: { name: 'Киборг',   hp: 150, speed: 1.12, jump: 1.1,  scale: 1.02, skin: '#94a3b8', shirt: '#1e293b', pants: '#0f172a', acc: 'visor' },
  golem:  { name: 'Голем',    hp: 260, speed: 0.85, jump: 0.9,  scale: 1.3,  skin: '#78716c', shirt: '#44403c', pants: '#292524', acc: 'horns' },
  custom: { name: 'Своя раса',hp: 120, speed: 1.1,  jump: 1.1,  scale: 1.0,  skin: '#e2e8f0', shirt: '#6366f1', pants: '#1e1b4b', acc: 'wings' }
};

const BODY_PRESETS = {
  slim:   { tw: 0.75, th: 1.0, td: 0.75, aw: 0.65, ah: 1.0, ad: 0.65, lw: 0.7,  lh: 1.0, ld: 0.7,  hw: 0.75, hd: 0.75, chest: 0.0 },
  normal: { tw: 1.0,  th: 1.0, td: 1.0,  aw: 1.0,  ah: 1.0, ad: 1.0,  lw: 1.0,  lh: 1.0, ld: 1.0,  hw: 1.0,  hd: 1.0,  chest: 0.0 },
  buff:   { tw: 1.55, th: 1.1, td: 1.35, aw: 1.5,  ah: 1.05,ad: 1.45, lw: 1.35, lh: 1.0, ld: 1.3,  hw: 1.05, hd: 1.15, chest: 0.0 },
  curvy:  { tw: 0.9,  th: 0.95,td: 0.9,  aw: 0.8,  ah: 0.95,ad: 0.8,  lw: 1.15, lh: 1.05,ld: 1.15, hw: 1.45, hd: 1.35, chest: 0.24 },
  tank:   { tw: 1.75, th: 1.15,td: 1.6,  aw: 1.65, ah: 1.1, ad: 1.6,  lw: 1.6,  lh: 1.0, ld: 1.55, hw: 1.5,  hd: 1.5,  chest: 0.0 }
};

function buildCharacterMesh(app, scale = 1.0) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const headPivot = new THREE.Group();
  body.add(headPivot);
  root.add(body);

  const skinMat = new THREE.MeshLambertMaterial({ color: app.skin || '#f59e0b' });
  const shirtMat = new THREE.MeshLambertMaterial({ color: app.shirt || '#3b82f6' });
  const pantsMat = new THREE.MeshLambertMaterial({ color: app.pants || '#1e293b' });
  const hairMat = new THREE.MeshLambertMaterial({ color: app.hairCol || '#451a03' });

  const tw = app.tw || 1.0, th = app.th || 1.0, td = app.td || 1.0;
  const aw = app.aw || 1.0, ah = app.ah || 1.0, ad = app.ad || 1.0;
  const lw = app.lw || 1.0, lh = app.lh || 1.0, ld = app.ld || 1.0;
  const hw = app.hw || 1.0, hd = app.hd || 1.0, chestD = app.chest || 0.0;

  const legH = 0.72 * lh, legW = 0.23 * lw, legD = 0.23 * ld, legOff = Math.max(0.13, 0.15 * hw);
  const legGeo = new THREE.BoxGeometry(legW, legH, legD);
  const legL = new THREE.Mesh(legGeo, pantsMat); legL.position.set(-legOff, legH * 0.5, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat); legR.position.set(legOff, legH * 0.5, 0);
  body.add(legL, legR);

  const pelvH = 0.24;
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.54 * hw, pelvH, 0.3 * hd), pantsMat);
  pelvis.position.set(0, legH + pelvH * 0.5, 0); body.add(pelvis);

  const torsoH = 0.52 * th, torsoW = 0.56 * tw, torsoD = 0.3 * td;
  const torsoY = legH + pelvH + torsoH * 0.5;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoW, torsoH, torsoD), shirtMat);
  torso.position.set(0, torsoY, 0); body.add(torso);

  if (chestD > 0.01) {
    const sz = torsoH * 0.25 + chestD * 0.65;
    const bust = new THREE.Mesh(new THREE.BoxGeometry(torsoW * 0.96, sz, sz), shirtMat);
    bust.position.set(0, torsoY + torsoH * 0.04, -(torsoD * 0.5 - sz * 0.22));
    bust.rotation.x = Math.PI / 4;
    body.add(bust);
  }

  const armH = 0.68 * ah, armW = 0.19 * aw, armD = 0.19 * ad, armX = torsoW * 0.5 + armW * 0.52;
  const armY = legH + pelvH + torsoH - armH * 0.5;
  const armGeo = new THREE.BoxGeometry(armW, armH, armD);
  const armL = new THREE.Mesh(armGeo, skinMat); armL.position.set(-armX, armY, 0);
  const armR = new THREE.Mesh(armGeo, skinMat); armR.position.set(armX, armY, 0);
  body.add(armL, armR);
  const extSword = new THREE.Group();
  const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.12), new THREE.MeshLambertMaterial({ color: 0x22d3ee }));
  sBlade.position.set(0, -armH * 0.45, -0.35); sBlade.rotation.x = -Math.PI / 2;
  const sGuard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.07), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
  sGuard.position.set(0, -armH * 0.45, -0.05);
  extSword.add(sBlade, sGuard);
  extSword.visible = false;
  armR.add(extSword);

  const neckY = legH + pelvH + torsoH;
  headPivot.position.set(0, neckY, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), skinMat);
  head.position.set(0, 0.25, 0); headPivot.add(head);

  const eyeStyle = app.eyeStyle || 'normal';
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
  let eyeL = null, eyeR = null, eyeC = null;
  if (eyeStyle === 'cyclops') {
    eyeC = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.03), eyeWhite); eyeC.position.set(0, 0.28, -0.255); headPivot.add(eyeC);
  } else if (eyeStyle !== 'none') {
    eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.03), eyeWhite); eyeL.position.set(-0.11, 0.28, -0.255);
    eyeR = eyeL.clone(); eyeR.position.x = 0.11; headPivot.add(eyeL, eyeR);
  }

  const hair = app.hair || 'none';
  if (hair !== 'none') {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.54), hairMat); cap.position.set(0, 0.48, 0); headPivot.add(cap);
    if (hair === 'bob' || hair === 'long') {
      const len = hair === 'long' ? 0.75 : 0.42;
      const backH = new THREE.Mesh(new THREE.BoxGeometry(0.54, len, 0.12), hairMat); backH.position.set(0, 0.48 - len * 0.5, 0.24); headPivot.add(backH);
    } else if (hair === 'ponytail') {
      const tailH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.16), hairMat); tailH.position.set(0, 0.22, 0.34); tailH.rotation.x = 0.25; headPivot.add(tailH);
    } else if (hair === 'mohawk') {
      const mh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.56), hairMat); mh.position.set(0, 0.6, 0); headPivot.add(mh);
    }
  }

  let wingL = null, wingR = null;
  (app.accSlots || new Array()).forEach(slot => {
    if (!slot || slot.type === 'none') return;
    const aMat = new THREE.MeshLambertMaterial({ color: slot.col || '#facc15' });
    const mMat = new THREE.MeshBasicMaterial({ color: slot.modCol || '#38bdf8' });
    const t = slot.type, m = slot.mod || 'none';
    if (t === 'cat_ears') {
      const cGeo = new THREE.ConeGeometry(0.11, 0.24, 4);
      const cL = new THREE.Mesh(cGeo, aMat); cL.position.set(-0.17, 0.6, -0.04); cL.rotation.y = Math.PI / 4;
      const cR = new THREE.Mesh(cGeo, aMat); cR.position.set(0.17, 0.6, -0.04); cR.rotation.y = Math.PI / 4; headPivot.add(cL, cR);
      if (m !== 'none') { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), mMat); b.position.set(-0.22, 0.55, -0.08); headPivot.add(b); }
    } else if (t === 'elf_ears') {
      const eGeo = new THREE.BoxGeometry(0.18, 0.12, 0.08);
      const eL = new THREE.Mesh(eGeo, aMat); eL.position.set(-0.31, 0.28, 0); eL.rotation.z = 0.35;
      const eR = new THREE.Mesh(eGeo, aMat); eR.position.set(0.31, 0.28, 0); eR.rotation.z = -0.35; headPivot.add(eL, eR);
      if (m !== 'none') { const rL = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), mMat); rL.position.set(-0.36, 0.21, 0); headPivot.add(rL); }
    } else if (t === 'horns') {
      const hGeo = new THREE.BoxGeometry(0.1, 0.34, 0.1);
      const hL = new THREE.Mesh(hGeo, aMat); hL.position.set(-0.18, 0.64, -0.05); hL.rotation.z = 0.25;
      const hR = new THREE.Mesh(hGeo, aMat); hR.position.set(0.18, 0.64, -0.05); hR.rotation.z = -0.25; headPivot.add(hL, hR);
      if (m !== 'none') { const rL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.14), mMat); rL.position.set(-0.2, 0.68, -0.05); const rR = rL.clone(); rR.position.x = 0.2; headPivot.add(rL, rR); }
    } else if (t === 'visor') {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.15, 0.08), aMat); v.position.set(0, 0.28, -0.25); headPivot.add(v);
      if (m !== 'none') { const line = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.1), mMat); line.position.set(0, 0.28, -0.255); headPivot.add(line); }
    } else if (t === 'crown') {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.44), aMat); cr.position.set(0, 0.58, 0); headPivot.add(cr);
      if (m !== 'none') { const gm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.48), mMat); gm.position.set(0, 0.59, 0); headPivot.add(gm); }
    } else if (t === 'halo') {
      const hl = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 8, 20), aMat); hl.rotation.x = Math.PI / 2; hl.position.set(0, 0.68, 0); headPivot.add(hl);
      if (m !== 'none') { const h2 = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.02, 8, 20), mMat); h2.rotation.x = Math.PI / 2; h2.position.set(0, 0.74, 0); headPivot.add(h2); }
    } else if (t === 'wings') {
      const wGeo = new THREE.BoxGeometry(0.85, 0.9, 0.08);
      wingL = new THREE.Mesh(wGeo, aMat); wingL.position.set(-torsoW * 0.5 - 0.35, torsoY, torsoD * 0.5 + 0.08); wingL.rotation.y = 0.35;
      wingR = new THREE.Mesh(wGeo, aMat); wingR.position.set(torsoW * 0.5 + 0.35, torsoY, torsoD * 0.5 + 0.08); wingR.rotation.y = -0.35;
      if (m !== 'none') { const trim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.11), mMat); trim.position.y = 0.4; wingL.add(trim); wingR.add(trim.clone()); }
      body.add(wingL, wingR);
    } else if (t === 'tail') {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.8), aMat); tl.position.set(0, legH + 0.05, 0.45); tl.rotation.x = -0.35;
      if (m !== 'none') { const tip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), mMat); tip.position.set(0, 0, 0.42); tl.add(tip); }
      body.add(tl);
    } else if (t === 'eyes_glow') {
      if (eyeL) { eyeL.material = aMat; eyeR.material = aMat; }
      if (eyeC) eyeC.material = aMat;
    }
  });

  root.userData = { body, headPivot, neckY, wingL, wingR, armR, extSword };
  root.scale.setScalar(scale);
  return root;
}

function makeNameTag(name, race, gender, totalH) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const ctx = c.getContext('2d'); ctx.fillStyle = 'rgba(15,23,42,0.75)'; ctx.fillRect(10, 6, 236, 52);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(name || 'Игрок', 128, 28);
  ctx.fillStyle = '#38bdf8'; ctx.font = '14px sans-serif'; ctx.fillText(`${race || ''} ${gender ? '(' + gender + ')' : ''}`, 128, 49);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  spr.scale.set(2.3, 0.58, 1); spr.position.y = totalH + 0.55; return spr;
}
