window.addEventListener('DOMContentLoaded', () => {
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.' + 'net/npm/three@0.128.0/build/three.min.js';
  s.onload = () => initGame();
  document.head.appendChild(s);
});

function initGame() {
  const hotbar = new Array(
    ALL_ITEMS.at(0), ALL_ITEMS.at(2), ALL_ITEMS.at(8),
    ALL_ITEMS.at(12), ALL_ITEMS.at(14), ALL_ITEMS.at(18),
    ALL_ITEMS.at(21), ALL_ITEMS.at(25), ALL_ITEMS.at(27)
  );
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x60a5fa);
  scene.fog = new THREE.Fog(0x93c5fd, 12, 30);

  const camera = new THREE.PerspectiveCamera(74, window.innerWidth / window.innerHeight, 0.1, 1500);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  const sunLight = new THREE.DirectionalLight(0xfffbeb, 0.85);
  sunLight.position.set(80, 150, 60);
  scene.add(sunLight);
  const sunDisc = new THREE.Mesh(new THREE.BoxGeometry(22, 22, 22), new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false }));
  sunDisc.position.set(160, 260, -180);
  scene.add(sunDisc);

  const handSword = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.14), new THREE.MeshLambertMaterial({ color: 0x22d3ee }));
  blade.position.y = 0.42;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.34), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.08), new THREE.MeshLambertMaterial({ color: 0x78350f }));
  hilt.position.y = -0.12;
  handSword.add(blade, guard, hilt);
  handSword.position.set(0.55, -0.45, -0.8);
  handSword.rotation.set(0.25, -0.2, 0.15);
  handSword.visible = false;
  camera.add(handSword);
  scene.add(camera);
  let swordSwing = 0;

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const worldMods = new Map();
  const blockMeshes = new Map();
  const remotePlayers = new Map();
  const mobsMap = new Map();
  const fireballsArr = new Array();
  let renderDistance = 30;
  let selfId = null;

  function getBlockAt(x, y, z) {
    const k = `${x},${y},${z}`;
    if (worldMods.has(k)) return worldMods.get(k);
    return getBaseBlock(x, y, z);
  }
  function syncBlockMesh(x, y, z) {
    const k = `${x},${y},${z}`;
    const b = getBlockAt(x, y, z);
    let mesh = blockMeshes.get(k);
    if (!b) {
      if (mesh) {
        scene.remove(mesh);
        blockMeshes.delete(k);
      }
      return;
    }
    if (!mesh) {
      mesh = new THREE.Mesh(boxGeo, getBlockMaterials(b.type));
      mesh.position.set(x, y, z);
      mesh.userData.gridPos = { x, y, z };
      scene.add(mesh);
      blockMeshes.set(k, mesh);
    } else {
      mesh.material = getBlockMaterials(b.type);
      mesh.position.set(x, y, z);
      mesh.userData.gridPos = { x, y, z };
    }
    mesh.userData.isRotating = false;
    applyBlockOrientation(mesh, b.dir || 'N');
  }

  function revealNeighbors(x, y, z) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dy === 0 && dz === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          const nz = z + dz;
          syncBlockMesh(nx, ny, nz);
          const m = blockMeshes.get(`${nx},${ny},${nz}`);
          if (m) m.userData.keep = true;
        }
      }
    }
  }

  let lastChunkKey = '';
  function updateTerrainAroundPlayer() {
    const cx = Math.floor(playerPos.x / 8);
    const cz = Math.floor(playerPos.z / 8);
    const ck = `${cx},${cz},${renderDistance}`;
    if (ck === lastChunkKey) return;
    lastChunkKey = ck;
    const rad = Math.min(48, Math.max(14, Math.floor(renderDistance * 0.85)));
    const px = Math.round(playerPos.x);
    const pz = Math.round(playerPos.z);

    blockMeshes.forEach((m, k) => {
      if (worldMods.has(k) || m.userData.keep) return;
      const gp = m.userData.gridPos;
      if (!gp || Math.abs(gp.x - px) > rad + 5 || Math.abs(gp.z - pz) > rad + 5) {
        scene.remove(m);
        blockMeshes.delete(k);
      }
    });

    for (let x = px - rad; x <= px + rad; x++) {
      if (Math.abs(x) > 500) continue;
      for (let z = pz - rad; z <= pz + rad; z++) {
        if (Math.abs(z) > 500) continue;
        const h = calcTerrainH(x, z);
        const minN = Math.min(
          calcTerrainH(x + 1, z), calcTerrainH(x - 1, z), calcTerrainH(x, z + 1), calcTerrainH(x, z - 1),
          calcTerrainH(x + 1, z + 1), calcTerrainH(x - 1, z - 1), calcTerrainH(x + 1, z - 1), calcTerrainH(x - 1, z + 1)
        );
        const yFrom = Math.min(h, minN + 1);
        for (let y = yFrom; y <= h; y++) {
          const k = `${x},${y},${z}`;
          if (!blockMeshes.has(k) && !worldMods.has(k)) syncBlockMesh(x, y, z);
        }
      }
    }
  }
  function upsertRemotePlayer(p, respawned = false) {
    if (!p) return;
    if (p.id === selfId) {
      playerStats.hp = p.hp;
      playerStats.maxHp = p.maxHp;
      playerStats.speed = p.speed;
      playerStats.jump = p.jump;
      playerStats.scale = p.scale;
      const app = p.appearance || {};
      playerStats.hasWings = (app.accSlots || new Array()).some(s => s && s.type === 'wings');
      document.getElementById('hp-bar').style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
      document.getElementById('hp-text').textContent = `HP: ${p.hp} / ${p.maxHp}`;
      if (respawned) {
        seatedPos = null;
        lastDriveSend = '';
        isFlying = false;
        playerPos.set(p.x, p.y, p.z);
        playerVel.set(0, 0, 0);
        showToast('💀 Вы погибли! Возрождение на спавне');
      }
      return;
    }
    const entry = remotePlayers.get(p.id);
    if (entry) scene.remove(entry.mesh);
    const app = p.appearance || {};
    const scl = p.scale || 1.0;
    const mesh = buildCharacterMesh(app, scl);
    const totalH = (0.72 * (app.lh || 1.0) + 0.24 + 0.52 * (app.th || 1.0) + 0.5) * scl;
    mesh.add(makeNameTag(p.name, p.customRaceName, app.gender, totalH / scl));
    mesh.position.set(p.x, p.y, p.z);
    scene.add(mesh);
    remotePlayers.set(p.id, {
      mesh,
      targetPos: new THREE.Vector3(p.x, p.y, p.z),
      targetYaw: p.yaw || 0,
      targetPitch: p.pitch || 0,
      flying: false,
      holdingSword: false,
      swing: false,
      data: p
    });
  }

  const prevBox = document.getElementById('preview-box');
  const prevScene = new THREE.Scene();
  prevScene.background = new THREE.Color(0x1e3a8a);
  const prevCam = new THREE.PerspectiveCamera(45, (prevBox.clientWidth || 300) / 155, 0.1, 400);
  prevCam.position.set(0, 1.15, 3.4);
  prevScene.add(new THREE.AmbientLight(0xffffff, 0.85));
  const prevDir = new THREE.DirectionalLight(0xffffff, 0.7);
  prevDir.position.set(2, 4, 3);
  prevScene.add(prevDir);
  const prevRenderer = new THREE.WebGLRenderer({ antialias: true });
  prevRenderer.setSize(prevBox.clientWidth || 300, 155);
  prevBox.appendChild(prevRenderer.domElement);

  let previewModel = null;
  let prevYaw = 0.4;
  let prevPitch = 0.1;
  let prevDragging = false;
  let prevLastX = 0;
  let prevLastY = 0;

  prevBox.addEventListener('mousedown', e => {
    prevDragging = true;
    prevLastX = e.clientX;
    prevLastY = e.clientY;
    prevBox.style.cursor = 'grabbing';
  });
  window.addEventListener('mouseup', () => {
    prevDragging = false;
    prevBox.style.cursor = 'grab';
  });
  window.addEventListener('mousemove', e => {
    if (!prevDragging) return;
    prevYaw += (e.clientX - prevLastX) * 0.015;
    prevPitch = Math.max(-1.0, Math.min(1.0, prevPitch + (e.clientY - prevLastY) * 0.015));
    prevLastX = e.clientX;
    prevLastY = e.clientY;
  });
  let activeAccSlot = 0;
  const accSlotsData = new Array(
    { type: 'none', col: '#facc15', mod: 'none', modCol: '#38bdf8' },
    { type: 'none', col: '#38bdf8', mod: 'none', modCol: '#f43f5e' },
    { type: 'none', col: '#a855f7', mod: 'none', modCol: '#22c55e' }
  );

  function getCurrentAppearance() {
    return {
      gender: document.getElementById('ed-gender').value,
      skin: document.getElementById('ed-skin').value,
      hair: document.getElementById('ed-hair').value,
      hairCol: document.getElementById('ed-haircol').value,
      eyeStyle: document.getElementById('ed-eyes').value,
      shirt: document.getElementById('ed-shirt').value,
      pants: document.getElementById('ed-pants').value,
      accSlots: JSON.parse(JSON.stringify(accSlotsData)),
      tw: parseFloat(document.getElementById('ed-tw').value),
      th: parseFloat(document.getElementById('ed-th').value),
      td: parseFloat(document.getElementById('ed-td').value),
      aw: parseFloat(document.getElementById('ed-aw').value),
      ah: parseFloat(document.getElementById('ed-ah').value),
      ad: parseFloat(document.getElementById('ed-ad').value),
      lw: parseFloat(document.getElementById('ed-lw').value),
      lh: parseFloat(document.getElementById('ed-lh').value),
      ld: parseFloat(document.getElementById('ed-ld').value),
      hw: parseFloat(document.getElementById('ed-hw').value),
      hd: parseFloat(document.getElementById('ed-hd').value),
      chest: parseFloat(document.getElementById('ed-chest').value)
    };
  }

  function refreshPreviewModel() {
    if (previewModel) prevScene.remove(previewModel);
    const scl = Math.max(0.4, Math.min(100, parseFloat(document.getElementById('ed-scl').value) || 1.0));
    previewModel = buildCharacterMesh(getCurrentAppearance(), scl);
    prevCam.position.set(0, 1.15 * scl, 3.4 * scl);
    prevScene.add(previewModel);
  }
  refreshPreviewModel();

  let ws = null;
  let lastProfilePayload = null;
  let seatedPos = null;

  function connectWS() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${proto}//${location.host}/ws`);
    ws.onopen = () => {
      if (lastProfilePayload) ws.send(JSON.stringify(lastProfilePayload));
    };
    ws.onclose = () => {
      setTimeout(connectWS, 1500);
    };
    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'pong') return;
      if (msg.type === 'toast') {
        showToast(msg.text);
        return;
      }
      if (msg.type === 'init' || msg.type === 'world_full') {
        if (msg.selfId) selfId = msg.selfId;
        worldMods.clear();
        blockMeshes.forEach(m => scene.remove(m));
        blockMeshes.clear();
        lastChunkKey = '';
        Object.entries(msg.mods || {}).forEach(entry => {
          const k = entry.at(0);
          const v = entry.at(1);
          worldMods.set(k, v);
          const p = k.split(',').map(Number);
          syncBlockMesh(p.at(0), p.at(1), p.at(2));
          if (v === null) revealNeighbors(p.at(0), p.at(1), p.at(2));
        });
        if (msg.players) {
          remotePlayers.forEach(rp => scene.remove(rp.mesh));
          remotePlayers.clear();
          Object.values(msg.players).forEach(pl => upsertRemotePlayer(pl, false));
        }
        updateTerrainAroundPlayer();
      } else if (msg.type === 'block_set') {
        worldMods.set(`${msg.x},${msg.y},${msg.z}`, { type: msg.block, dir: msg.dir || 'N' });
        syncBlockMesh(msg.x, msg.y, msg.z);
      } else if (msg.type === 'block_remove') {
        worldMods.set(`${msg.x},${msg.y},${msg.z}`, null);
        syncBlockMesh(msg.x, msg.y, msg.z);
        revealNeighbors(msg.x, msg.y, msg.z);
        if (seatedPos && seatedPos.x === msg.x && seatedPos.y === msg.y && seatedPos.z === msg.z) {
          seatedPos = null;
          lastDriveSend = '';
          showToast('Руль разрушен!');
        }
      }
      if (msg.type === 'veh_sync') {
        let carried = false;
        (msg.keys || new Array()).forEach(k => {
          const m = blockMeshes.get(k);
          const p = k.split(',').map(Number);
          const bx = p.at(0);
          const by = p.at(1);
          const bz = p.at(2);
          if (m) m.position.set(bx + msg.ox, by + msg.oy, bz + msg.oz);
          if (!carried && !seatedPos && Math.abs(playerPos.x - bx) < 0.8 && Math.abs(playerPos.z - bz) < 0.8 && Math.abs(playerPos.y - (by + 0.5)) < 0.7) {
            carried = true;
            playerPos.y = by + 0.52 + msg.oy;
            playerVel.y = 0;
            onGround = true;
          }
        });
        if (seatedPos && msg.driver === selfId) {
          playerPos.set(seatedPos.x + msg.ox, seatedPos.y + 0.78 + msg.oy, seatedPos.z + msg.oz);
        }
      } else if (msg.type === 'veh_step') {
        let carried = false;
        (msg.old || new Array()).forEach(k => {
          const p = k.split(',').map(Number);
          const bx = p.at(0);
          const by = p.at(1);
          const bz = p.at(2);
          if (!carried && !seatedPos && Math.abs(playerPos.x - bx) < 0.8 && Math.abs(playerPos.z - bz) < 0.8 && Math.abs(playerPos.y - (by + 0.5)) < 0.75) {
            carried = true;
            playerPos.x += msg.dx;
            playerPos.y = by + 0.52 + msg.dy;
            playerPos.z += msg.dz;
            playerVel.y = 0;
            onGround = true;
          }
          worldMods.set(k, null);
          syncBlockMesh(bx, by, bz);
          revealNeighbors(bx, by, bz);
        });
        Object.entries(msg.new_blocks || {}).forEach(entry => {
          const k = entry.at(0);
          const v = entry.at(1);
          worldMods.set(k, v);
          const p = k.split(',').map(Number);
          syncBlockMesh(p.at(0), p.at(1), p.at(2));
        });
        if (seatedPos && msg.driver === selfId && msg.seat) {
          seatedPos = { x: msg.seat.at(0), y: msg.seat.at(1), z: msg.seat.at(2), type: seatedPos.type };
          playerPos.set(seatedPos.x, seatedPos.y + 0.78, seatedPos.z);
        }
      } else if (msg.type === 'bearings') {
        (msg.list || new Array()).forEach(b => {
          (b.keys || new Array()).forEach(k => {
            const m = blockMeshes.get(k);
            if (!m) return;
            const p = k.split(',').map(Number);
            const bx = p.at(0);
            const by = p.at(1);
            const bz = p.at(2);
            const rx = bx - b.cx;
            const rz = bz - b.cz;
            const nx = b.cx + rx * Math.cos(b.ang) - rz * Math.sin(b.ang);
            const nz = b.cz + rx * Math.sin(b.ang) + rz * Math.cos(b.ang);
            m.position.set(nx, by, nz);
            m.rotation.y = -b.ang;
            m.userData.isRotating = true;
            if (b.active && Math.hypot(playerPos.x - nx, playerPos.z - nz) < 0.75 && Math.abs(playerPos.y - (by + 0.5)) < 0.6) {
              const prx = playerPos.x - b.cx;
              const prz = playerPos.z - b.cz;
              const da = 1.6 * 0.05;
              playerPos.x = b.cx + prx * Math.cos(da) - prz * Math.sin(da);
              playerPos.z = b.cz + prx * Math.sin(da) + prz * Math.cos(da);
              yaw -= da;
            }
          });
        });
      }
