const RACE_PRESETS = {
  human:  { name: 'Человек', skin: '#f59e0b', shirt: '#3b82f6', pants: '#1e293b', acc: 'none',     hp: 100, speed: 1.0,  jump: 1.0,  scale: 1.0 },
  elf:    { name: 'Эльф',    skin: '#fde68a', shirt: '#10b981', pants: '#064e3b', acc: 'elf_ears', hp: 85,  speed: 1.32, jump: 1.25, scale: 0.96 },
  cyborg: { name: 'Киборг',  skin: '#94a3b8', shirt: '#0f172a', pants: '#334155', acc: 'visor',    hp: 150, speed: 1.12, jump: 1.1,  scale: 1.04 },
  golem:  { name: 'Голем',   skin: '#78716c', shirt: '#57534e', pants: '#44403c', acc: 'horns',    hp: 220, speed: 0.85, jump: 0.9,  scale: 1.28 },
  custom: { name: 'Своя',    skin: '#c084fc', shirt: '#6366f1', pants: '#1e1b4b', acc: 'halo',     hp: 120, speed: 1.1,  jump: 1.1,  scale: 1.0 }
};

const BODY_PRESETS = {
  slim:   { tw: 0.78, th: 1.05, td: 0.75, aw: 0.72, ah: 1.05, ad: 0.72, lw: 0.75, lh: 1.08, ld: 0.75, hw: 0.85, hd: 0.85, chest: 0.0 },
  normal: { tw: 1.0,  th: 1.0,  td: 1.0,  aw: 1.0,  ah: 1.0,  ad: 1.0,  lw: 1.0,  lh: 1.0,  ld: 1.0,  hw: 1.0,  hd: 1.0,  chest: 0.0 },
  buff:   { tw: 1.45, th: 1.08, td: 1.3,  aw: 1.45, ah: 1.05, ad: 1.45, lw: 1.2,  lh: 1.02, ld: 1.2,  hw: 1.1,  hd: 1.1,  chest: 0.06 },
  curvy:  { tw: 0.85, th: 0.98, td: 0.85, aw: 0.8,  ah: 0.98, ad: 0.8,  lw: 1.18, lh: 1.04, ld: 1.18, hw: 1.48, hd: 1.38, chest: 0.28 },
  tank:   { tw: 1.75, th: 1.15, td: 1.6,  aw: 1.6,  ah: 1.1,  ad: 1.6,  lw: 1.5,  lh: 0.95, ld: 1.5,  hw: 1.55, hd: 1.5,  chest: 0.0 }
};

function makeNameTag(name, raceName, gender, heightUnits) {
  const c = document.createElement('canvas'); c.width = 420; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(15,23,42,0.78)'; ctx.fillRect(10, 10, 400, 76);
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.strokeRect(10, 10, 400, 76);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(name || 'Игрок', 210, 44);
  ctx.fillStyle = '#38bdf8'; ctx.font = '20px sans-serif';
  ctx.fillText(`${raceName || 'Человек'} (${gender || '♂'})`, 210, 72);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
  sp.scale.set(2.4, 0.55, 1); sp.position.set(0, heightUnits + 0.5, 0);
  return sp;
}

function buildCharacterMesh(app, scale = 1.0) {
  const root = new THREE.Group();
  const skinM = new THREE.MeshLambertMaterial({ color: app.skin || '#f59e0b' });
  const shirtM = new THREE.MeshLambertMaterial({ color: app.shirt || '#3b82f6' });
  const pantsM = new THREE.MeshLambertMaterial({ color: app.pants || '#1e293b' });
  const hairM = new THREE.MeshLambertMaterial({ color: app.hairCol || '#451a03' });

  const tw = app.tw || 1.0, th = app.th || 1.0, td = app.td || 1.0;
  const aw = app.aw || 1.0, ah = app.ah || 1.0, ad = app.ad || 1.0;
  const lw = app.lw || 1.0, lh = app.lh || 1.0, ld = app.ld || 1.0;
  const hw = app.hw || 1.0, hd = app.hd || 1.0;
  const chestVal = parseFloat(app.chest || 0);

  const legH = 0.72 * lh, legW = 0.22 * lw, legD = 0.24 * ld;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(legW, legH, legD), pantsM); legL.position.set(-0.14 * hw, legH / 2, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(legW, legH, legD), pantsM); legR.position.set(0.14 * hw, legH / 2, 0);
  const pelvisH = 0.24;
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.54 * hw, pelvisH, 0.30 * hd), pantsM);
  pelvis.position.set(0, legH + pelvisH / 2, 0);
  root.add(legL, legR, pelvis);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, legH + pelvisH, 0);
  root.add(bodyPivot);

  const torsoH = 0.52 * th, torsoW = 0.52 * tw, torsoD = 0.28 * td;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(torsoW, torsoH, torsoD), shirtM);
  torso.position.set(0, torsoH / 2, 0);
  bodyPivot.add(torso);

   if (chestVal > 0.01) {
    const cH = Math.min(torsoH * 0.72, torsoH * (0.34 + chestVal * 0.36));
    const cD = chestVal * 0.88;
    const bGeo = new THREE.BoxGeometry(torsoW * 0.99, cH, cD);
    const pos = bGeo.attributes.position;
    const drop = Math.min(cH * 0.55, Math.tan(0.52) * cD);
    for (let i = 0; i < pos.count; i++) {
      if (pos.getZ(i) < 0) {
        if (pos.getY(i) > 0) pos.setY(i, pos.getY(i) - drop);
        else pos.setY(i, pos.getY(i) - drop * 0.35);
      }
    }
    bGeo.computeVertexNormals();
    const bust = new THREE.Mesh(bGeo, shirtM);
    bust.position.set(0, torsoH * 0.68 - chestVal * 0.04, -torsoD / 2 - cD / 2 + 0.015);
    bodyPivot.add(bust);
  }




  const armH = 0.72 * ah, armW = 0.20 * aw, armD = 0.22 * ad;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(armW, armH, armD), skinM);
  armL.position.set(-(torsoW / 2 + armW / 2 + 0.02), torsoH - armH / 2, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(armW, armH, armD), skinM);
  armR.position.set(torsoW / 2 + armW / 2 + 0.02, torsoH - armH / 2, 0);
  bodyPivot.add(armL, armR);

  // Предметы в правой руке от 3-го лица (видно другим игрокам!)
  const extSword = new THREE.Group();
  const eb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.14), new THREE.MeshLambertMaterial({ color: 0x22d3ee }));
  eb.position.set(0, -armH / 2 - 0.1, -0.45); eb.rotation.x = Math.PI / 2;
  extSword.add(eb); extSword.visible = false; armR.add(extSword);

  const extFishSword = new THREE.Group();
  const efsBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.75), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
  const efsNose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 4), new THREE.MeshLambertMaterial({ color: 0xe0f2fe }));
  efsNose.rotation.x = -Math.PI / 2; efsNose.position.z = -0.62;
  extFishSword.add(efsBody, efsNose); extFishSword.position.set(0, -armH / 2, -0.35); extFishSword.visible = false; armR.add(extFishSword);

  const extRod = new THREE.Group();
  const erShaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.3), new THREE.MeshLambertMaterial({ color: 0xb45309 }));
  erShaft.position.z = -0.65;
  extRod.add(erShaft); extRod.position.set(0, -armH / 2, 0); extRod.visible = false; armR.add(extRod);

  const extHarpoon = new THREE.Group();
  const ehShaft = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.45), new THREE.MeshLambertMaterial({ color: 0x475569 }));
  ehShaft.position.z = -0.7;
  const ehTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), new THREE.MeshLambertMaterial({ color: 0x22d3ee }));
  ehTip.rotation.x = -Math.PI / 2; ehTip.position.z = -1.5;
  extHarpoon.add(ehShaft, ehTip); extHarpoon.position.set(0, -armH / 2, 0); extHarpoon.visible = false; armR.add(extHarpoon);

  const extManta = new THREE.Group();
  const emWing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.1), new THREE.MeshLambertMaterial({ color: 0x4f46e5 }));
  const emTail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.9), new THREE.MeshLambertMaterial({ color: 0x312e81 }));
  emTail.position.z = 0.9;
  extManta.add(emWing, emTail); extManta.position.set(0, torsoH + 0.65, 0); extManta.visible = false; bodyPivot.add(extManta);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, torsoH, 0);
  bodyPivot.add(headPivot);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), skinM);
  head.position.set(0, 0.25, 0);
  headPivot.add(head);

  const eyeStyle = app.eyeStyle || 'normal';
  const slots = Array.isArray(app.accSlots) ? app.accSlots : new Array();
  const eyeGlowSlot = slots.find(s => s && s.type === 'eyes_glow');
  if (eyeStyle !== 'none') {
    const eMat = new THREE.MeshBasicMaterial({ color: eyeGlowSlot ? eyeGlowSlot.col : '#ffffff' });
    if (eyeStyle === 'cyclops') {
      const cyc = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.04), eMat); cyc.position.set(0, 0.27, -0.26); headPivot.add(cyc);
    } else {
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), eMat); eL.position.set(-0.12, 0.27, -0.26);
      const eR = eL.clone(); eR.position.x = 0.12; headPivot.add(eL, eR);
    }
  }

  const hair = app.hair || 'none';
  if (hair !== 'none') {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.14, 0.53), hairM); cap.position.set(0, 0.47, 0); headPivot.add(cap);
    if (hair === 'bob' || hair === 'long') {
      const len = hair === 'long' ? 0.68 : 0.34;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.53, len, 0.12), hairM); back.position.set(0, 0.45 - len / 2, 0.24);
      const sL = new THREE.Mesh(new THREE.BoxGeometry(0.1, len * 0.85, 0.44), hairM); sL.position.set(-0.24, 0.45 - (len * 0.85) / 2, 0.02);
      const sR = sL.clone(); sR.position.x = 0.24; headPivot.add(back, sL, sR);
    } else if (hair === 'ponytail') {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.16), hairM); tail.position.set(0, 0.24, 0.31); tail.rotation.x = 0.25; headPivot.add(tail);
    } else if (hair === 'mohawk') {
      const moh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.52), hairM); moh.position.set(0, 0.61, 0); headPivot.add(moh);
    }
  }

  let wingL = null, wingR = null;
  slots.forEach(s => {
    if (!s || s.type === 'none' || s.type === 'eyes_glow') return;
    const aMat = new THREE.MeshLambertMaterial({ color: s.col || '#facc15' });
    const mMat = new THREE.MeshBasicMaterial({ color: s.modCol || '#38bdf8' });
    if (s.type === 'cat_ears' || s.type === 'elf_ears') {
      const g = s.type === 'cat_ears' ? new THREE.BoxGeometry(0.14, 0.18, 0.08) : new THREE.BoxGeometry(0.24, 0.1, 0.06);
      const p1 = new THREE.Mesh(g, aMat); p1.position.set(s.type === 'cat_ears' ? -0.16 : -0.32, s.type === 'cat_ears' ? 0.58 : 0.28, 0);
      const p2 = p1.clone(); p2.position.x = -p1.position.x; headPivot.add(p1, p2);
    } else if (s.type === 'horns') {
      const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), aMat); h1.position.set(-0.18, 0.62, -0.05); h1.rotation.z = 0.25;
      const h2 = h1.clone(); h2.position.x = 0.18; h2.rotation.z = -0.25; headPivot.add(h1, h2);
    } else if (s.type === 'visor') {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), new THREE.MeshBasicMaterial({ color: s.col || '#38bdf8' })); v.position.set(0, 0.28, -0.02); headPivot.add(v);
    } else if (s.type === 'crown') {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), aMat);
      cr.position.set(0, 0.56, 0);
      headPivot.add(cr);
    } else if (s.type === 'halo') {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.46), new THREE.MeshBasicMaterial({ color: s.col || '#fef08a' }));
      hl.position.set(0, 0.68, 0);
      headPivot.add(hl);
    } else if (s.type === 'wings') {
      const wGeo = new THREE.BoxGeometry(0.85, 0.55, 0.06);
      wingL = new THREE.Mesh(wGeo, aMat);
      wingL.position.set(-0.46 * tw, torsoH * 0.72, torsoD / 2 + 0.06);
      wingL.rotation.y = 0.35;
      wingR = new THREE.Mesh(wGeo, aMat);
      wingR.position.set(0.46 * tw, torsoH * 0.72, torsoD / 2 + 0.06);
      wingR.rotation.y = -0.35;
      bodyPivot.add(wingL, wingR);
    } else if (s.type === 'tail') {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.65), aMat);
      tl.position.set(0, 0.06, torsoD / 2 + 0.3);
      tl.rotation.x = -0.35;
      bodyPivot.add(tl);
    }
  });

  root.userData = { body: bodyPivot, headPivot, armR, legL, legR, extSword, extFishSword, extRod, extHarpoon, extManta, wingL, wingR };
  root.scale.set(scale, scale, scale);
  return root;
}
