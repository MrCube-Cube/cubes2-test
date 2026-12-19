window.addEventListener('DOMContentLoaded', () => {
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.' + 'net/npm/three@0.128.0/build/three.min.js';
  s.onload = () => initGame();
  document.head.appendChild(s);
});

const BESTIARY_CATALOG = [
  ['void_krill','Пустотный криль','void','common'],['ghost_bleak','Призрачная уклейка','void','common'],['shard_crucian','Осколочный карась','void','common'],['faceless_gudgeon','Безликий пескарь','void','uncommon'],['bone_roach','Костяная плотва','void','uncommon'],['star_ray','Звездный скат','void','rare'],['void_eel','Пустотный угорь','void','rare'],['gravity_puffer','Гравитационная фугу','void','rare'],['phantom_angler','Фантомный удильщик','void','legendary'],['astral_sturgeon','Астральный осетр','void','legendary'],['chrono_carp','Хроно-карп','void','legendary'],['spark_devourer','Пожиратель искр','void','mythic'],['void_skeleton_whale','Пустотный скелет синего кита','void','mythic'],['abyssal_leviathan','Бездонный левиафан','void','mythic'],['void_worm','Червь пустоты','void','secret'],['ghost_nessie','Призрачный Несси','void','exotic'],['bone_nessie','Костяной Несси','void','exotic'],['styx_angler','Стикс англер','void','exotic'],['ancient_void_worm','Древний червь пустоты','void','apex'],['phantom_ancient_void_worm','Фантом Древнего червя','void','apex'],
  ['cube_crucian','Карась-кубик','freshwater','common'],['river_perch','Речной окунь','freshwater','common'],['swamp_rotan','Болотный ротан','freshwater','common'],['roach','Плотва','freshwater','common'],['driller_gudgeon','Пескарь-бурильщик','freshwater','uncommon'],['mirror_carp','Зеркальный карп','freshwater','uncommon'],['tiger_ruffe','Тигровый ерш','freshwater','uncommon'],['brook_trout','Ручьевая форель','freshwater','rare'],['trap_pike','Щука-капкан','freshwater','rare'],['electric_eel','Электрический угорь','freshwater','rare'],['chameleon_tench','Линь-хамелеон','freshwater','rare'],['two_headed_catfish','Двухголовый сом','freshwater','legendary'],['crystal_grayling','Кристальный хариус','freshwater','legendary'],['tsar_sturgeon','Царь-осетр','freshwater','legendary'],['alligator_gar','Аллигаторова щука','freshwater','mythic'],['river_tiger_taimen','Речной тигр (Таймень)','freshwater','mythic'],['ancient_paddlefish','Древний веслонос','freshwater','secret'],['lake_behemoth','Озерный бегемот','freshwater','exotic'],['wish_goldfish','Золотая рыбка-желание','freshwater','exotic'],['waterfall_spirit','Дух Водопада','freshwater','apex'],
  ['pixel_cod','Пиксельная треска','saltwater','common'],['clownfish','Рыба-клоун','saltwater','common'],['sea_urchin','Морской еж-шар','saltwater','common'],['torpedo_mackerel','Скумбрия-торпеда','saltwater','uncommon'],['butterflyfish','Рыба-бабочка','saltwater','uncommon'],['carpet_flounder','Камбала-коврик','saltwater','uncommon'],['pipe_moray','Мурена-труба','saltwater','rare'],['pufferfish','Рыба-фугу','saltwater','rare'],['fan_lionfish','Крылатка-веер','saltwater','rare'],['swordfish','Рыба-меч','saltwater','legendary'],['hammerhead_shark','Акула-молот','saltwater','legendary'],['manta_ray','Скат-манта','saltwater','legendary'],['bluefin_tuna','Синеперый тунец','saltwater','mythic'],['tiger_shark','Тигровая акула','saltwater','mythic'],['mola_mola','Рыба-луна','saltwater','mythic'],['oarfish','Сельдяной король','saltwater','secret'],['coelacanth','Латимерия','saltwater','exotic'],['ghost_megalodon','Мегалодон-призрак','saltwater','exotic'],['kraken_squid','Кракен-кальмар','saltwater','exotic'],['abyss_leviathan_king','Левиафан Бездны','saltwater','apex'],
  ['coal_gudgeon','Угольный пескарь','lava','common'],['ash_roach','Пепельная плотва','lava','common'],['magma_crucian','Магмовый карась','lava','uncommon'],['obsidian_perch','Обсидиановый окунь','lava','uncommon'],['fire_lionfish','Огненная крылатка','lava','rare'],['sulfur_eel','Серный угорь','lava','rare'],['basalt_flounder','Базальтовая камбала','lava','rare'],['pyro_puffer','Пиро-фугу','lava','legendary'],['lava_ray','Лавовый скат','lava','legendary'],['flame_swordfish','Пламенная рыба-меч','lava','mythic'],['magma_angler','Магмовый удильщик','lava','mythic'],['salamander_dragon','Саламандра-дракон','lava','secret'],['phoenix_carp','Феникс-карп','lava','exotic'],['obsidian_leviathan','Обсидиановый Левиафан','lava','exotic'],['core_overlord','Повелитель Ядра','lava','apex']
];

function initGame() {
  const hotbar = [
    ALL_ITEMS[0], ALL_ITEMS[3], ALL_ITEMS[9],
    ALL_ITEMS[13], ALL_ITEMS[15], ALL_ITEMS[22],
    ALL_ITEMS[28], ALL_ITEMS[32], ALL_ITEMS[33]
  ].filter(Boolean);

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

  const handRod = new THREE.Group();
  const rodShaft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.18, 0.04), new THREE.MeshLambertMaterial({ color: 0x92400e }));
  rodShaft.position.y = 0.48;
  const rodReel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.11), new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
  rodReel.position.set(0, 0.08, -0.05);
  const rodTip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  rodTip.position.set(0, 1.08, 0);
  handRod.add(rodShaft, rodReel, rodTip);
  handRod.position.set(0.55, -0.42, -0.78);
  handRod.rotation.set(-0.55, -0.15, 0.1);
  handRod.visible = false;

  const handSpear = new THREE.Group();
  const spShaft = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.4, 0.045), new THREE.MeshLambertMaterial({ color: 0x78350f }));
  spShaft.position.y = 0.52;
  const spTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 4), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
  spTip.position.y = 1.32;
  handSpear.add(spShaft, spTip);
  handSpear.position.set(0.55, -0.42, -0.78);
  handSpear.rotation.set(-0.78, -0.15, 0.1);
  handSpear.visible = false;

  const handHarpoon = new THREE.Group();
  const hpBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.14), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
  hpBody.position.y = 0.25;
  const hpBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
  hpBarrel.position.y = 0.85;
  const hpHead = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 4), new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
  hpHead.position.y = 1.32;
  const hpBarbL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.04), new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
  hpBarbL.position.set(0, 1.16, 0);
  const hpSpool = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
  hpSpool.rotation.z = Math.PI / 2;
  hpSpool.position.set(0, 0.42, -0.09);
  handHarpoon.add(hpBody, hpBarrel, hpHead, hpBarbL, hpSpool);
  handHarpoon.position.set(0.55, -0.42, -0.78);
  handHarpoon.rotation.set(-0.75, -0.15, 0.1);
  handHarpoon.visible = false;
  const handFishSword = new THREE.Group();
  const fsBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.72), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
  const fsBelly = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.68), new THREE.MeshLambertMaterial({ color: 0xe0f2fe }));
  fsBelly.position.y = -0.12;
  const fsNose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.58, 4), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
  fsNose.rotation.x = -Math.PI / 2;
  fsNose.position.z = -0.62;
  const fsFin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.2), new THREE.MeshLambertMaterial({ color: 0x38bdf8 }));
  fsFin.position.set(0, 0.2, 0.05);
  handFishSword.add(fsBody, fsBelly, fsNose, fsFin);
  handFishSword.position.set(0.55, -0.42, -0.82);
  handFishSword.visible = false;

  const handManta = new THREE.Group();
  const mtWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.55), new THREE.MeshLambertMaterial({ color: 0x4f46e5 }));
  const mtBelly = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.03, 0.45), new THREE.MeshLambertMaterial({ color: 0xe0e7ff }));
  mtBelly.position.y = -0.03;
  const mtTail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.52), new THREE.MeshLambertMaterial({ color: 0x312e81 }));
  mtTail.position.z = 0.48;
  handManta.add(mtWing, mtBelly, mtTail);
  handManta.position.set(0.45, -0.35, -0.85);
  handManta.visible = false;

  const handHalibut = new THREE.Group();
  const halBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.65), new THREE.MeshLambertMaterial({ color: 0x0284c7 }));
  const halBelly = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.6), new THREE.MeshLambertMaterial({ color: 0xe0f2fe }));
  halBelly.position.y = -0.11;
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 12), new THREE.MeshLambertMaterial({ color: 0x09090b }));
  hatBrim.position.set(0, 0.12, -0.15);
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 12), new THREE.MeshLambertMaterial({ color: 0x09090b }));
  hatTop.position.set(0, 0.2, -0.15);
  const monocle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  monocle.position.set(-0.085, 0.04, -0.2);
  const halBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.55), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
  halBarrel.position.set(0, -0.02, -0.52);
  const halSpear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 4), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  halSpear.rotation.x = -Math.PI / 2;
  halSpear.position.set(0, -0.02, -0.9);
  handHalibut.add(halBody, halBelly, hatBrim, hatTop, monocle, halBarrel, halSpear);
  handHalibut.position.set(0.52, -0.4, -0.82);
  handHalibut.visible = false;

  camera.add(handSword, handRod, handSpear, handHarpoon, handFishSword, handManta, handHalibut);
  scene.add(camera);

  const activeProjectiles = new Array(0);
  function fire3DProjectile(startPos, dir, speed, colorHex, isHarpoon) {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.3), new THREE.MeshLambertMaterial({ color: isHarpoon ? 0x1e293b : 0x78350f }));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.35, 4), new THREE.MeshBasicMaterial({ color: colorHex }));
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.78;
    g.add(shaft, tip);
    g.position.copy(startPos);
    g.lookAt(startPos.clone().add(dir));
    scene.add(g);
    activeProjectiles.push({ mesh: g, vel: dir.clone().multiplyScalar(speed), life: 1.6 });
  }

  const fishingLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 1, 6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  fishingLine.visible = false;
  fishingLine.frustumCulled = false;
  scene.add(fishingLine);

  let localBobberMesh = null;
  const waterParticles = new Array(0);

  let swordSwing = 0;
  const NON_OCCLUDING_TYPES = new Set([
    'water', 'saltwater', 'lava', 'lamp', 'ship_harpoon',
    'glass', 'slime', 'balloon', 'bearing'
  ]);
  const rotatingBlockKeys = new Set();
  const faceGeoCache = {};
  function getCulledBoxGeometry(mask) {
    if (faceGeoCache[mask]) return faceGeoCache[mask];
    const g = new THREE.BoxGeometry(1, 1, 1);
    const origIdx = g.index.array;
    const keepIdx = new Array(0);
    g.clearGroups();
    for (let f = 0; f < 6; f++) {
      if (mask & (1 << f)) {
        const start = keepIdx.length;
        const base = f * 6;
        for (let i = 0; i < 6; i++) keepIdx.push(origIdx[base + i]);
        g.addGroup(start, 6, f);
      }
    }
    g.setIndex(keepIdx);
    faceGeoCache[mask] = g;
    return g;
  }

  const worldMods = new Map();
  const blockMeshes = new Map();
  const remotePlayers = new Map();
  const mobsMap = new Map();
  const bobberMeshes = new Map();
  const wildFishMeshes = new Map();
  const fireballsArr = new Array(0);
  let renderDistance = 30;
  let selfId = null;

  function isAuvPlayer() {
    const n = (document.getElementById('ed-name').value || '').trim().toLowerCase();
    return n === 'аув' || n === 'auv';
  }

  function getBlockAt(x, y, z) {
    const k = `${x},${y},${z}`;
    if (worldMods.has(k)) return worldMods.get(k);
    return getBaseBlock(x, y, z);
  }
  function computeFaceMask(x, y, z, bType) {
    const isLiquid = (bType === 'water' || bType === 'saltwater' || bType === 'lava');
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    let mask = 0;
    for (let i = 0; i < 6; i++) {
      const nx = x + dirs[i][0], ny = y + dirs[i][1], nz = z + dirs[i][2];
      const nk = `${nx},${ny},${nz}`;
      const nb = getBlockAt(nx, ny, nz);
      if (!nb || rotatingBlockKeys.has(nk)) {
        mask |= (1 << i);
      } else if (isLiquid && nb.type === bType) {
        continue;
      } else if (NON_OCCLUDING_TYPES.has(nb.type)) {
        mask |= (1 << i);
      }
    }
    return mask;
  }

  function makeHarpoonTurretMesh() {
    const g = new THREE.Group();
    const baseM = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
    const darkM = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    const tipM = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.76), baseM); base.position.y = -0.28;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.52), baseM); stand.position.y = 0.05;
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.85), darkM); barrel.position.set(0, 0.28, -0.1);
    const spear = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 4), tipM); spear.rotation.x = -Math.PI / 2; spear.position.set(0, 0.28, -0.72);
    g.add(base, stand, barrel, spear);
    return g;
  }

  function syncBlockMesh(x, y, z) {
    const k = `${x},${y},${z}`;
    const b = getBlockAt(x, y, z);
    let mesh = blockMeshes.get(k);
    if (!b) {
      if (mesh) { scene.remove(mesh); blockMeshes.delete(k); }
      return;
    }
    if (b.type === 'ship_harpoon') {
      if (!mesh || mesh.userData.bType !== 'ship_harpoon') {
        if (mesh) scene.remove(mesh);
        mesh = makeHarpoonTurretMesh();
        mesh.userData.bType = 'ship_harpoon';
        scene.add(mesh);
        blockMeshes.set(k, mesh);
      }
      mesh.position.set(x, y, z);
      mesh.userData.gridPos = { x, y, z };
      mesh.userData.isRotating = false;
      applyBlockOrientation(mesh, b.dir || 'N');
      return;
    }
    const mask = computeFaceMask(x, y, z, b.type);
    if (mask === 0) {
      if (mesh) { scene.remove(mesh); blockMeshes.delete(k); }
      return;
    }
    const geo = getCulledBoxGeometry(mask);
    if (!mesh || mesh.userData.bType !== b.type) {
      if (mesh) scene.remove(mesh);
      mesh = new THREE.Mesh(geo, getBlockMaterials(b.type));
      mesh.userData.bType = b.type;
      mesh.userData.mask = mask;
      scene.add(mesh);
      blockMeshes.set(k, mesh);
    } else if (mesh.userData.mask !== mask) {
      mesh.geometry = geo;
      mesh.userData.mask = mask;
    }
    mesh.position.set(x, y, z);
    mesh.userData.gridPos = { x, y, z };
    mesh.userData.isRotating = false;
    applyBlockOrientation(mesh, b.dir || 'N');
  }

  function updateNeighborsFaceCulling(x, y, z) {
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for (let i = 0; i < 6; i++) syncBlockMesh(x + dirs[i][0], y + dirs[i][1], z + dirs[i][2]);
  }

  let lastChunkKey = '';
  function updateTerrainAroundPlayer() {
    const cx = Math.floor(playerPos.x / 8), cz = Math.floor(playerPos.z / 8);
    const ck = `${cx},${cz},${renderDistance}`;
    if (ck === lastChunkKey) return;
    lastChunkKey = ck;
    const rad = Math.min(48, Math.max(14, Math.floor(renderDistance * 0.85)));
    const px = Math.round(playerPos.x), pz = Math.round(playerPos.z);

    blockMeshes.forEach((m, k) => {
      if (worldMods.has(k)) return;
      const gp = m.userData.gridPos;
      if (!gp || Math.abs(gp.x - px) > rad + 4 || Math.abs(gp.z - pz) > rad + 4) {
        scene.remove(m);
        blockMeshes.delete(k);
      }
    });

    for (let x = px - rad; x <= px + rad; x++) {
      if (Math.abs(x) > 500) continue;
      for (let z = pz - rad; z <= pz + rad; z++) {
        if (Math.abs(z) > 500) continue;
        const h = calcTerrainH(x, z);
        const topWater = h <= -4 ? -4 : -999;
        const topY = Math.max(h, topWater);
        const minN = Math.min(
          calcTerrainH(x + 1, z), calcTerrainH(x - 1, z),
          calcTerrainH(x, z + 1), calcTerrainH(x, z - 1),
          calcTerrainH(x + 2, z), calcTerrainH(x - 2, z),
          calcTerrainH(x, z + 2), calcTerrainH(x, z - 2)
        );
        const isWorldEdge = (Math.abs(x) >= 499 || Math.abs(z) >= 499);
        const yFrom = isWorldEdge ? -26 : Math.min(h - 3, minN);
        for (let y = yFrom; y <= topY; y++) {
          const k = `${x},${y},${z}`;
          if (!worldMods.has(k)) syncBlockMesh(x, y, z);
        }
      }
    }
  }

  function upsertRemotePlayer(p, respawned = false) {
    if (!p) return;
    if (p.id === selfId) {
      playerStats.hp = p.hp; playerStats.maxHp = p.maxHp; playerStats.speed = p.speed; playerStats.jump = p.jump; playerStats.scale = p.scale;
      const app = p.appearance || {};
      playerStats.hasWings = (app.accSlots || []).some(s => s && s.type === 'wings');
      document.getElementById('hp-bar').style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
      document.getElementById('hp-text').textContent = `HP: ${p.hp} / ${p.maxHp}`;
      if (respawned) {
        seatedPos = null; lastDriveSend = ''; isFlying = false;
        playerPos.set(p.x, p.y, p.z); playerVel.set(0, 0, 0);
        showToast('💀 Вы погибли! Возрождение на спавне');
      }
      return;
    }
    const entry = remotePlayers.get(p.id);
    if (entry) scene.remove(entry.mesh);
    const app = p.appearance || {}, scl = p.scale || 1.0;
    const mesh = buildCharacterMesh(app, scl);
    const totalH = (0.72 * (app.lh || 1.0) + 0.24 + 0.52 * (app.th || 1.0) + 0.5) * scl;
    mesh.add(makeNameTag(p.name, p.customRaceName, app.gender, totalH / scl));
    mesh.position.set(p.x, p.y, p.z);
    scene.add(mesh);
    remotePlayers.set(p.id, { mesh, targetPos: new THREE.Vector3(p.x, p.y, p.z), targetYaw: p.yaw || 0, targetPitch: p.pitch || 0, flying: false, heldItem: '', swing: false, data: p });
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

  let previewModel = null, prevYaw = 0.4, prevPitch = 0.1, prevDragging = false, prevLastX = 0, prevLastY = 0;
  prevBox.addEventListener('mousedown', e => { prevDragging = true; prevLastX = e.clientX; prevLastY = e.clientY; prevBox.style.cursor = 'grabbing'; });
  window.addEventListener('mouseup', () => { prevDragging = false; prevBox.style.cursor = 'grab'; });
  window.addEventListener('mousemove', e => {
    if (!prevDragging) return;
    prevYaw += (e.clientX - prevLastX) * 0.015;
    prevPitch = Math.max(-1.0, Math.min(1.0, prevPitch + (e.clientY - prevLastY) * 0.015));
    prevLastX = e.clientX; prevLastY = e.clientY;
  });

  let activeAccSlot = 0;
  const accSlotsData = [
    { type: 'none', col: '#facc15', mod: 'none', modCol: '#38bdf8' },
    { type: 'none', col: '#38bdf8', mod: 'none', modCol: '#f43f5e' },
    { type: 'none', col: '#a855f7', mod: 'none', modCol: '#22c55e' }
  ];

  function getCurrentAppearance() {
    return {
      gender: document.getElementById('ed-gender').value, skin: document.getElementById('ed-skin').value,
      hair: document.getElementById('ed-hair').value, hairCol: document.getElementById('ed-haircol').value,
      eyeStyle: document.getElementById('ed-eyes').value,
      shirt: document.getElementById('ed-shirt').value, pants: document.getElementById('ed-pants').value,
      accSlots: JSON.parse(JSON.stringify(accSlotsData)),
      tw: parseFloat(document.getElementById('ed-tw').value), th: parseFloat(document.getElementById('ed-th').value), td: parseFloat(document.getElementById('ed-td').value),
      aw: parseFloat(document.getElementById('ed-aw').value), ah: parseFloat(document.getElementById('ed-ah').value), ad: parseFloat(document.getElementById('ed-ad').value),
      lw: parseFloat(document.getElementById('ed-lw').value), lh: parseFloat(document.getElementById('ed-lh').value), ld: parseFloat(document.getElementById('ed-ld').value),
      hw: parseFloat(document.getElementById('ed-hw').value), hd: parseFloat(document.getElementById('ed-hd').value), chest: parseFloat(document.getElementById('ed-chest').value)
    };
  }

  function refreshPreviewModel() {
    if (previewModel) prevScene.remove(previewModel);
    const scl = Math.max(0.4, Math.min(100, parseFloat(document.getElementById('ed-scl').value) || 1.0));
    previewModel = buildCharacterMesh(getCurrentAppearance(), scl);
    prevCam.position.set(0, 1.15 * scl, 3.4 * scl);
    prevScene.add(previewModel);
  }

  const caughtBestiary = JSON.parse(localStorage.getItem('cubes2_bestiary') || '{}');
  function saveBestiary() {
    localStorage.setItem('cubes2_bestiary', JSON.stringify(caughtBestiary));
    document.getElementById('bestiary-count').textContent = Object.keys(caughtBestiary).length;
  }
  function renderBestiary(filter = 'all') {
    const grid = document.getElementById('bestiary-grid');
    grid.innerHTML = '';
    BESTIARY_CATALOG.forEach(item => {
      const id = item.at(0), name = item.at(1), biome = item.at(2), rar = item.at(3);
      if (filter !== 'all' && biome !== filter) return;
      const rec = caughtBestiary[id];
      const card = document.createElement('div');
      card.className = 'fish-card' + (rec ? ' caught' : '');
      card.innerHTML = rec
        ? `<div style="font-weight:700;color:#38bdf8;">✅ ${name}</div><div style="color:#facc15;">Редкость: ${rar}</div><div>Рекорд: ${rec.maxKg} кг (x${rec.count})</div>`
        : `<div style="color:#64748b;">❓ ??? (${rar})</div><div style="font-size:10px;color:#475569;">Стихия: ${biome}</div>`;
      grid.appendChild(card);
    });
    document.getElementById('bestiary-count').textContent = Object.keys(caughtBestiary).length;
  }
  document.querySelectorAll('[data-bfilter]').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('[data-bfilter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderBestiary(btn.dataset.bfilter);
    };
  });
  document.getElementById('open-bestiary-btn').onclick = () => { document.exitPointerLock(); renderBestiary('all'); document.getElementById('bestiary-modal').style.display = 'flex'; };
  document.getElementById('close-bestiary-btn').onclick = () => { document.getElementById('bestiary-modal').style.display = 'none'; if (!mobileMode) renderer.domElement.requestPointerLock(); };

  function applySavedCharacterData(saved) {
    if (!saved) return;
    if (saved.name) document.getElementById('ed-name').value = saved.name;
    if (saved.customRaceName) document.getElementById('ed-racename').value = saved.customRaceName;
    if (saved.maxHp) document.getElementById('ed-hp').value = saved.maxHp;
    if (saved.speed) document.getElementById('ed-spd').value = saved.speed;
    if (saved.jump) document.getElementById('ed-jmp').value = saved.jump;
    if (saved.scale) document.getElementById('ed-scl').value = saved.scale;
    const app = saved.appearance || {};
    if (app.gender) document.getElementById('ed-gender').value = app.gender;
    if (app.skin) document.getElementById('ed-skin').value = app.skin;
    if (app.hair) document.getElementById('ed-hair').value = app.hair;
    if (app.hairCol) document.getElementById('ed-haircol').value = app.hairCol;
    if (app.eyeStyle) document.getElementById('ed-eyes').value = app.eyeStyle;
    if (app.shirt) document.getElementById('ed-shirt').value = app.shirt;
    if (app.pants) document.getElementById('ed-pants').value = app.pants;
    if (Array.isArray(app.accSlots)) {
      for (let i = 0; i < 3; i++) if (app.accSlots.at(i)) accSlotsData.splice(i, 1, app.accSlots.at(i));
    }
    ['tw','th','td','aw','ah','ad','lw','lh','ld','hw','hd','chest'].forEach(k => {
      if (app[k] !== undefined) document.getElementById(`ed-${k}`).value = app[k];
    });
  }
  try { const rawChar = localStorage.getItem('cubes2_character'); if (rawChar) applySavedCharacterData(JSON.parse(rawChar)); } catch {}
  refreshPreviewModel();

  let ws = null;
  let lastProfilePayload = null;
  let seatedPos = null;
  let fishingState = null;

  function clearLocalBobber() {
    if (localBobberMesh) { scene.remove(localBobberMesh); localBobberMesh = null; }
    fishingLine.visible = false;
  }
  function startFishingMinigame(gear, catchData, depth = 8) {
    const f = catchData.fish;
    const m = catchData.mutation;
    const mechs = f.mech || [];
    const isHarpoonGame = (gear.type === 'harpoon');
    fishingState = {
      isHarpoonGame, catchData, gear, mechs,
      cursor: 0.35, vel: 0, zonePos: 0.25, zoneWidth: gear.control || 0.28, zoneTarget: 0.5,
      progress: 0.28, biteTimer: 2.2,
      hpX: 195, hpDepth: 0, maxDepth: depth, obstacles: new Array(0), spawnCd: 0.45
    };
    document.getElementById('fishing-ui').style.display = 'block';
    document.getElementById('rod-game-wrap').style.display = isHarpoonGame ? 'none' : 'block';
    document.getElementById('harpoon-game-wrap').style.display = isHarpoonGame ? 'block' : 'none';
    const pref = m.name ? `${m.name} ` : '';
    document.getElementById('fish-title').textContent = isHarpoonGame
      ? `🔱 Погружение гарпуна (${depth} м): ${pref}${f.name}!`
      : `🎣 Клюёт: ${pref}${f.name} (${catchData.weight} кг)!`;
    document.getElementById('fish-mods').textContent = isHarpoonGame
      ? 'Уворачивайся на A / D от скал и акул до самого дна!'
      : (mechs.length ? `Эффекты: ${mechs.join(', ')}` : 'Удерживай жёлтый бегунок в зелёной зоне!');
  }

  function stopFishingMinigame(success) {
    if (!fishingState) return;
    const st = fishingState;
    fishingState = null;
    clearLocalBobber();
    document.getElementById('fishing-ui').style.display = 'none';
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'fish_result', success: !!success }));
    if (!success) showToast('💨 Рыба сорвалась / гарпун ударился о скалу!');
    else {
      const f = st.catchData.fish;
      const fid = f.id, prev = caughtBestiary[fid] || { count: 0, maxKg: 0 };
      caughtBestiary[fid] = { count: prev.count + 1, maxKg: Math.max(prev.maxKg, st.catchData.weight) };
      saveBestiary();
      showToast(`🏆 Поймано: ${f.name} (${st.catchData.weight} кг)!`);
      if ((f.mech || []).includes('knockup_on_catch')) { playerVel.y = 18.0; onGround = false; showToast('🎈 Гравитационная фугу подбросила вас в небо!'); }
      if ((f.mech || []).includes('damage_on_catch')) {
        playerStats.hp = Math.max(1, playerStats.hp - 5);
        document.getElementById('hp-bar').style.width = `${(playerStats.hp / playerStats.maxHp) * 100}%`;
        document.getElementById('hp-text').textContent = `HP: ${playerStats.hp} / ${playerStats.maxHp}`;
        showToast('🌵 Тигровый ерш уколол (-5 HP)!');
      }
    }
  }

  function updateFishingMinigame(dt) {
    if (!fishingState) return;
    const st = fishingState;
    if (st.isHarpoonGame) {
      const cvs = document.getElementById('harpoon-canvas');
      const ctx = cvs.getContext('2d');
      const moveDir = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      st.hpX = Math.max(16, Math.min(374, st.hpX + moveDir * 230 * dt));
      st.hpDepth += 1.65 * dt;
      document.getElementById('hp-depth-lbl').textContent = `${st.hpDepth.toFixed(1)} / ${st.maxDepth}`;

      st.spawnCd -= dt;
      if (st.spawnCd <= 0) {
        st.spawnCd = Math.max(0.24, 0.55 - (st.hpDepth / 40));
        st.obstacles.push({ x: 20 + Math.random() * 350, y: 230, w: 34 + Math.random() * 32, h: 16, isShark: Math.random() < 0.45 });
      }

      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, 390, 220);
      const rem = st.maxDepth - st.hpDepth;
      if (rem < 4.5) {
        ctx.fillStyle = '#eab308';
        const sandTopY = 46 + (rem / 4.5) * 174;
        ctx.fillRect(0, sandTopY, 390, 220 - sandTopY);
      }
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath(); ctx.moveTo(st.hpX, 46); ctx.lineTo(st.hpX - 10, 22); ctx.lineTo(st.hpX + 10, 22); ctx.fill();
      ctx.strokeStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(st.hpX, 0); ctx.lineTo(st.hpX, 22); ctx.stroke();

      for (let i = st.obstacles.length - 1; i >= 0; i--) {
        const ob = st.obstacles.at(i);
        ob.y -= 145 * dt;
        ctx.fillStyle = ob.isShark ? '#ef4444' : '#64748b';
        ctx.fillRect(ob.x - ob.w / 2, ob.y - ob.h / 2, ob.w, ob.h);
        if (Math.abs(ob.x - st.hpX) < (ob.w / 2 + 8) && Math.abs(ob.y - 34) < (ob.h / 2 + 10)) {
          stopFishingMinigame(false);
          return;
        }
        if (ob.y < -20) st.obstacles.splice(i, 1);
      }
      if (st.hpDepth >= st.maxDepth) stopFishingMinigame(true);
      return;
    }

    st.vel += (keys.MouseLeft ? 1.85 : -1.75) * dt;
    st.vel *= 0.92;
    st.cursor = Math.max(0.02, Math.min(0.95, st.cursor + st.vel * dt));
    if (Math.abs(st.zonePos - st.zoneTarget) < 0.05) st.zoneTarget = Math.random() * (0.95 - st.zoneWidth);
    const moveSpd = st.mechs.includes('minus_true_progress') ? 0.55 : 0.34;
    st.zonePos += Math.sign(st.zoneTarget - st.zonePos) * moveSpd * dt;
    if (st.mechs.includes('bite_control_loss')) {
      st.biteTimer -= dt;
      if (st.biteTimer <= 0) {
        st.biteTimer = 2.6;
        st.zoneWidth = Math.max(0.12, (st.gear.control || 0.28) * 0.6);
        st.progress = Math.max(0, st.progress - 0.08);
        showToast('🦷 УКУС! Зона контроля сжата!');
      }
    }
    const inside = st.cursor >= st.zonePos && st.cursor <= (st.zonePos + st.zoneWidth);
    const gain = st.mechs.includes('locked_minus_progress') ? 0.16 : 0.24 * (st.gear.prog || 1.0);
    const loss = st.mechs.includes('minus_true_progress') ? 0.26 : (st.mechs.includes('minus_progress') ? 0.21 : 0.14);
    st.progress = inside ? Math.min(1.0, st.progress + gain * dt) : Math.max(0.0, st.progress - loss * dt);
    document.getElementById('fish-zone').style.left = `${st.zonePos * 100}%`;
    document.getElementById('fish-zone').style.width = `${st.zoneWidth * 100}%`;
    document.getElementById('fish-cursor').style.left = `${st.cursor * 100}%`;
    document.getElementById('fish-prog-bar').style.width = `${st.progress * 100}%`;
    if (st.progress >= 1.0) stopFishingMinigame(true);
    else if (st.progress <= 0.0) stopFishingMinigame(false);
  }
  function connectWS() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${proto}//${location.host}/ws`);
    ws.onopen = () => { if (lastProfilePayload) ws.send(JSON.stringify(lastProfilePayload)); };
    ws.onclose = () => { setTimeout(connectWS, 1500); };
    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'pong') return;
      if (msg.type === 'toast' || (msg.type === 'toast_to' && msg.to === selfId)) { showToast(msg.text); return; }
      if (msg.type === 'fish_bite' && msg.to === selfId) { startFishingMinigame(msg.gear, msg.catch, msg.depth || 8); return; }
      if (msg.type === 'fish_caught') {
        const c = msg.catch, fid = c.fish.id, prev = caughtBestiary[fid] || { count: 0, maxKg: 0 };
        caughtBestiary[fid] = { count: prev.count + 1, maxKg: Math.max(prev.maxKg, c.weight) };
        saveBestiary(); showToast(`🏆 Поймано: ${c.fish.name} (${c.weight} кг)!`); return;
      }
      if (msg.type === 'init' || msg.type === 'world_full') {
        if (msg.selfId) selfId = msg.selfId;
        worldMods.clear(); blockMeshes.forEach(m => scene.remove(m)); blockMeshes.clear(); lastChunkKey = '';
        Object.entries(msg.mods || {}).forEach(entry => {
          const k = entry.at(0), v = entry.at(1); worldMods.set(k, v);
          const p = k.split(',').map(Number);
          syncBlockMesh(p.at(0), p.at(1), p.at(2));
          updateNeighborsFaceCulling(p.at(0), p.at(1), p.at(2));
        });
        if (msg.players) { remotePlayers.forEach(rp => scene.remove(rp.mesh)); remotePlayers.clear(); Object.values(msg.players).forEach(pl => upsertRemotePlayer(pl, false)); }
        updateTerrainAroundPlayer();
        while (boxCollides(playerPos.x, playerPos.y, playerPos.z) && playerPos.y < 120) {
          playerPos.y += 1.0;
        }
      } else if (msg.type === 'block_set') {
        worldMods.set(`${msg.x},${msg.y},${msg.z}`, { type: msg.block, dir: msg.dir || 'N' });
        syncBlockMesh(msg.x, msg.y, msg.z);
        updateNeighborsFaceCulling(msg.x, msg.y, msg.z);
      } else if (msg.type === 'block_remove') {
        worldMods.set(`${msg.x},${msg.y},${msg.z}`, null);
        syncBlockMesh(msg.x, msg.y, msg.z);
        updateNeighborsFaceCulling(msg.x, msg.y, msg.z);
        if (seatedPos && seatedPos.x === msg.x && seatedPos.y === msg.y && seatedPos.z === msg.z) { seatedPos = null; lastDriveSend = ''; showToast('Руль разрушен!'); }
      } else if (msg.type === 'veh_sync') {
        let carried = false;
        (msg.keys || []).forEach(k => {
          const m = blockMeshes.get(k), p = k.split(',').map(Number), bx = p.at(0), by = p.at(1), bz = p.at(2);
          if (m) m.position.set(bx + msg.ox, by + msg.oy, bz + msg.oz);
          if (!carried && !seatedPos && Math.abs(playerPos.x - bx) < 0.8 && Math.abs(playerPos.z - bz) < 0.8 && Math.abs(playerPos.y - (by + 0.5)) < 0.7) {
            carried = true; playerPos.y = by + 0.52 + msg.oy; playerVel.y = 0; onGround = true;
          }
        });
        if (seatedPos && msg.driver === selfId) playerPos.set(seatedPos.x + msg.ox, seatedPos.y + 0.78 + msg.oy, seatedPos.z + msg.oz);
      } else if (msg.type === 'veh_step') {
        let carried = false;
        (msg.old || []).forEach(k => {
          const p = k.split(',').map(Number), bx = p.at(0), by = p.at(1), bz = p.at(2);
          if (!carried && !seatedPos && Math.abs(playerPos.x - bx) < 0.8 && Math.abs(playerPos.z - bz) < 0.8 && Math.abs(playerPos.y - (by + 0.5)) < 0.75) {
            carried = true; playerPos.x += msg.dx; playerPos.y = by + 0.52 + msg.dy; playerPos.z += msg.dz; playerVel.y = 0; onGround = true;
          }
          worldMods.set(k, null); syncBlockMesh(bx, by, bz); updateNeighborsFaceCulling(bx, by, bz);
        });
        Object.entries(msg.new_blocks || {}).forEach(entry => {
          const k = entry.at(0), v = entry.at(1); worldMods.set(k, v); const p = k.split(',').map(Number); syncBlockMesh(p.at(0), p.at(1), p.at(2)); updateNeighborsFaceCulling(p.at(0), p.at(1), p.at(2));
        });
        if (seatedPos && msg.driver === selfId && msg.seat) {
          seatedPos = { x: msg.seat.at(0), y: msg.seat.at(1), z: msg.seat.at(2), type: seatedPos.type };
          playerPos.set(seatedPos.x, seatedPos.y + 0.78, seatedPos.z);
        }
      } else if (msg.type === 'bearings') {
        (msg.list || []).forEach(b => {
          (b.keys || []).forEach(k => {
            const m = blockMeshes.get(k); if (!m) return;
            const p = k.split(',').map(Number), bx = p.at(0), by = p.at(1), bz = p.at(2);
            const rx = bx - b.cx, rz = bz - b.cz;
            const nx = b.cx + rx * Math.cos(b.ang) - rz * Math.sin(b.ang);
            const nz = b.cz + rx * Math.sin(b.ang) + rz * Math.cos(b.ang);
            m.position.set(nx, by, nz); m.rotation.y = -b.ang; m.userData.isRotating = true;
            if (b.active && Math.hypot(playerPos.x - nx, playerPos.z - nz) < 0.75 && Math.abs(playerPos.y - (by + 0.5)) < 0.6) {
              const prx = playerPos.x - b.cx, prz = playerPos.z - b.cz, da = 1.6 * 0.05;
              playerPos.x = b.cx + prx * Math.cos(da) - prz * Math.sin(da);
              playerPos.z = b.cz + prx * Math.sin(da) + prz * Math.cos(da);
              yaw -= da;
            }
          });
        });
      } else if (msg.type === 'mobs') {
        const seen = new Set();
        Object.entries(msg.mobs || {}).forEach(entry => {
          const id = entry.at(0), md = entry.at(1); seen.add(id);
          let mm = mobsMap.get(id);
          if (!mm) {
            mm = new THREE.Group();
            if (md.type === 'blaze2') {
              mm.add(new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.2, 0.65), new THREE.MeshBasicMaterial({ color: 0xffd600 })));
              const crown = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.25, 0.76), new THREE.MeshLambertMaterial({ color: 0x334155 }));
              crown.position.y = 0.68; mm.add(crown);
              for (let i = 0; i < 4; i++) {
                const shield = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 0.14), new THREE.MeshLambertMaterial({ color: 0xb45309 }));
                const a = (i / 4) * Math.PI * 2;
                shield.position.set(Math.cos(a) * 1.15, -0.05, Math.sin(a) * 1.15);
                shield.rotation.y = -a + Math.PI / 2; shield.rotation.x = 0.18; mm.add(shield);
              }
            } else if (md.type === 'blaze') {
              mm.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.0, 0.55), new THREE.MeshBasicMaterial({ color: 0xffeb3b })));
              for (let i = 0; i < 6; i++) {
                const rod = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), new THREE.MeshBasicMaterial({ color: 0xff5722 }));
                const a = (i / 6) * Math.PI * 2;
                rod.position.set(Math.cos(a) * 0.7, (i % 2) * 0.22 - 0.1, Math.sin(a) * 0.7);
                mm.add(rod);
              }
            } else {
              const fur = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
              const darkFur = new THREE.MeshLambertMaterial({ color: 0x475569 });
              const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.92), fur); body.position.y = 0.08;
              const mane = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.4), darkFur); mane.position.set(0, 0.12, -0.25);
              const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.4), fur); head.position.set(0, 0.34, -0.56);
              const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.24), darkFur); snout.position.set(0, 0.26, -0.82);
              const earL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.08), darkFur); earL.position.set(-0.13, 0.59, -0.5);
              const earR = earL.clone(); earR.position.x = 0.13;
              const tail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.52), darkFur); tail.position.set(0, 0.18, 0.62); tail.rotation.x = -0.35;
              const legGeo = new THREE.BoxGeometry(0.14, 0.36, 0.14);
              const lFL = new THREE.Mesh(legGeo, darkFur); lFL.position.set(-0.15, -0.32, -0.3);
              const lFR = new THREE.Mesh(legGeo, darkFur); lFR.position.set(0.15, -0.32, -0.3);
              const lBL = new THREE.Mesh(legGeo, darkFur); lBL.position.set(-0.15, -0.32, 0.3);
              const lBR = new THREE.Mesh(legGeo, darkFur); lBR.position.set(0.15, -0.32, 0.3);
              const eyeM = new THREE.MeshBasicMaterial({ color: 0xef4444 });
              const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.04), eyeM); eyeL.position.set(-0.11, 0.38, -0.77);
              const eyeR = eyeL.clone(); eyeR.position.x = 0.11;
              mm.add(body, mane, head, snout, earL, earR, tail, lFL, lFR, lBL, lBR, eyeL, eyeR);
            }
            scene.add(mm); mobsMap.set(id, mm);
          }
          mm.position.set(md.x, md.y, md.z);
          if (md.type === 'blaze' || md.type === 'blaze2') mm.rotation.y += 0.1;
          else if (typeof md.yaw === 'number') mm.rotation.y = md.yaw;
        });
        mobsMap.forEach((m, id) => { if (!seen.has(id)) { scene.remove(m); mobsMap.delete(id); } });

        const seenBob = new Set();
        Object.entries(msg.bobbers || {}).forEach(entry => {
          const id = entry.at(0), bd = entry.at(1);
          if (id === selfId) return;
          seenBob.add(id);
          let bm = bobberMeshes.get(id);
          if (!bm) {
            bm = new THREE.Group();
            const bBot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
            const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
            bTop.position.y = 0.35;
            bm.add(bBot, bTop);
            scene.add(bm); bobberMeshes.set(id, bm);
          }
          const bobJump = bd.hooked ? Math.sin(performance.now() * 0.03) * 0.25 : Math.sin(performance.now() * 0.005) * 0.07;
          bm.position.set(bd.x, bd.y + bobJump, bd.z);
        });
        bobberMeshes.forEach((m, id) => { if (!seenBob.has(id)) { scene.remove(m); bobberMeshes.delete(id); } });

        const seenFish = new Set();
        Object.entries(msg.wild_fish || {}).forEach(entry => {
          const id = entry.at(0), fd = entry.at(1); seenFish.add(id);
          let fm = wildFishMeshes.get(id);
          if (!fm) {
            fm = new THREE.Group();
            const isWhale = fd.kind === 'void_whale';
            if (isWhale) {
              const boneM = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
              const glowM = new THREE.MeshBasicMaterial({ color: 0xc084fc });
              const spine = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 6.2), boneM);
              const skull = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 1.8), boneM); skull.position.set(0, 0.1, -2.6);
              const core = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), glowM); core.position.set(0, 0.1, -0.8);
              fm.add(spine, skull, core);
              for (let r = -1.5; r <= 2.0; r += 0.7) {
                const rib = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 0.18), boneM); rib.position.set(0, -0.1, r); fm.add(rib);
              }
            } else if (fd.kind === 'ocean_fish') {
              const bodyM = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
              const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 1.35), bodyM);
              const finTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.35), bodyM); finTop.position.set(0, 0.38, -0.1);
              const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.35), bodyM); tail.position.set(0, 0, 0.8);
              fm.add(body, finTop, tail);
            } else {
              const fMat = new THREE.MeshLambertMaterial({ color: fd.kind === 'void_fish' ? 0xa855f7 : 0xfacc15 });
              const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.75), fMat);
              const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.28), fMat); tail.position.set(0, 0, 0.48);
              const finL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.2), fMat); finL.position.set(-0.22, -0.05, -0.05);
              const finR = finL.clone(); finR.position.x = 0.22;
              fm.add(body, tail, finL, finR);
            }
            fm.userData.isWhale = isWhale;
            scene.add(fm); wildFishMeshes.set(id, fm);
          }
          fm.position.set(fd.x, fd.y, fd.z);
          fm.rotation.y = fd.yaw || 0;
          if (fm.userData.isWhale && Math.hypot(playerPos.x - fd.x, playerPos.z - fd.z) < 3.2 && Math.abs(playerPos.y - (fd.y + 1.4)) < 1.2) {
            playerPos.x += -Math.sin(fd.yaw || 0) * 1.8 * 0.05;
            playerPos.z += -Math.cos(fd.yaw || 0) * 1.8 * 0.05;
            playerPos.y = fd.y + 1.3; onGround = true;
          }
        });
        wildFishMeshes.forEach((m, id) => { if (!seenFish.has(id)) { scene.remove(m); wildFishMeshes.delete(id); } });

        fireballsArr.forEach(f => scene.remove(f)); fireballsArr.length = 0;
        (msg.fireballs || []).forEach(fb => {
          const fm = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff9800 }));
          fm.position.set(fb.x, fb.y, fb.z); scene.add(fm); fireballsArr.push(fm);
        });
      } else if (msg.type === 'player_join' || msg.type === 'player_update') {
        upsertRemotePlayer(msg.player, !!msg.respawned);
      } else if (msg.type === 'player_move') {
        const rp = remotePlayers.get(msg.id);
        if (rp) { rp.targetPos.set(msg.x, msg.y, msg.z); rp.targetYaw = msg.yaw; rp.targetPitch = msg.pitch || 0; rp.flying = !!msg.flying; rp.heldItem = msg.heldItem || ''; rp.swing = !!msg.swing; }
      } else if (msg.type === 'player_leave') {
        const rp = remotePlayers.get(msg.id);
        if (rp) { scene.remove(rp.mesh); remotePlayers.delete(msg.id); }
      } else if (msg.type === 'chat') {
        const log = document.getElementById('chat-log'), line = document.createElement('div');
        line.className = 'chat-msg'; line.textContent = `[${msg.name}${msg.race ? ' • ' + msg.race : ''}]: ${msg.text}`;
        log.appendChild(line); log.scrollTop = log.scrollHeight;
      }
    };
  }
  connectWS();
  setInterval(() => { if (ws && ws.readyState === 1) ws.send('{"type":"ping"}'); }, 10000);

  const playerStats = { hp: 100, maxHp: 100, speed: 1.0, jump: 1.0, scale: 1.0, hasWings: false };
  const spawnGroundY = Math.max(-3, calcTerrainH(0, 0)) + 2;
  const playerPos = new THREE.Vector3(0, spawnGroundY, 0), playerVel = new THREE.Vector3(0, 0, 0);
  let yaw = 0, pitch = 0, onGround = false, isFlying = false, lastSpaceTap = 0, selectedSlot = 0, dirIdx = 0, lavaTimer = 0;
  const keys = {};

  function showToast(txt) {
    const t = document.getElementById('toast');
    t.textContent = txt; t.style.opacity = '1';
    clearTimeout(t._tm); t._tm = setTimeout(() => { t.style.opacity = '0'; }, 2200);
  }

  const hotbarEl = document.getElementById('hotbar');
  function renderHotbar() {
    hotbarEl.innerHTML = '';
    hotbar.forEach((it, i) => {
      if (!it) return;
      const d = document.createElement('div');
      d.className = 'slot' + (i === selectedSlot ? ' active' : '');
      d.innerHTML = `<span class="slot-num">${i + 1}</span><div class="slot-icon" style="background:${it.hex}"></div>${it.name}`;
      d.onclick = () => { selectedSlot = i; renderHotbar(); };
      hotbarEl.appendChild(d);
    });
    const cur = hotbar.at(selectedSlot);
    const id = cur ? cur.id : '';
    handSword.visible = (id === 'sword');
    handFishSword.visible = (id === 'swordfish' || id === 'flame_swordfish');
    handManta.visible = (id === 'manta_ray');
    handRod.visible = ['wooden_rod', 'iron_rod', 'steel_rod', 'void_weaver_rod'].includes(id);
    handSpear.visible = ['wooden_spear', 'stone_spear', 'iron_spear', 'steel_spear'].includes(id);
    handHarpoon.visible = (id === 'steel_harpoon');
    handHalibut.visible = (id === 'halibut_harpoon' && isAuvPlayer());

    if (handRod.visible) {
      const rodCols = { wooden_rod: [0x92400e, 0xd97706], iron_rod: [0x94a3b8, 0x38bdf8], steel_rod: [0xe2e8f0, 0xfacc15], void_weaver_rod: [0x4c1d95, 0xc084fc] };
      const c = rodCols[id] || [0x92400e, 0x38bdf8];
      rodShaft.material.color.setHex(c.at(0)); rodReel.material.color.setHex(c.at(1));
    }
    if (handSpear.visible) {
      const spCols = { wooden_spear: [0x78350f, 0xb45309], stone_spear: [0x78350f, 0x64748b], iron_spear: [0x475569, 0xe2e8f0], steel_spear: [0x1e293b, 0x38bdf8] };
      const c = spCols[id] || [0x78350f, 0x94a3b8];
      spShaft.material.color.setHex(c.at(0)); spTip.material.color.setHex(c.at(1));
    }
  }
  renderHotbar();

  const invGridEl = document.getElementById('inv-grid');
  function renderInventoryGrid() {
    invGridEl.innerHTML = '';
    ALL_ITEMS.forEach(item => {
      if (item.id === 'halibut_harpoon' && !isAuvPlayer()) return;
      const card = document.createElement('div');
      card.className = 'inv-item';
      card.innerHTML = `<div class="slot-icon" style="background:${item.hex};width:30px;height:30px;"></div><span>${item.name}</span>`;
      card.onclick = () => {
        hotbar.splice(selectedSlot, 1, item);
        renderHotbar();
        showToast(`Слот #${selectedSlot + 1}: ${item.name}`);
      };
      invGridEl.appendChild(card);
    });
  }
  renderInventoryGrid();

  function isSolid(x, y, z) {
    const b = getBlockAt(Math.round(x), Math.round(y), Math.round(z));
    return b && b.type !== 'water' && b.type !== 'saltwater' && b.type !== 'lava';
  }

   function getEffectiveScale(app, baseScale) {
    const a = app || getCurrentAppearance();
    const heightMult = ((a.lh || 1.0) * 0.72 + (a.th || 1.0) * 0.52 + 0.74) / 1.98;
    const widthMult = Math.max(a.tw || 1.0, a.lw || 1.0, a.hw || 1.0);
    return {
      hScale: baseScale * heightMult,
      rScale: baseScale * (0.7 + 0.3 * widthMult)
    };
  }

  function boxCollides(px, py, pz) {
    const eff = getEffectiveScale(null, playerStats.scale);
    const r = 0.32 * eff.rScale, h = 1.85 * eff.hScale;
    for (let bx = Math.floor(px - r + 0.5); bx <= Math.floor(px + r + 0.5); bx++)
      for (let by = Math.floor(py + 0.05 + 0.5); by <= Math.floor(py + h + 0.5); by++)
        for (let bz = Math.floor(pz - r + 0.5); bz <= Math.floor(pz + r + 0.5); bz++)
          if (isSolid(bx, by, bz)) return true;
    return false;
  }

  
  let joyX = 0, joyY = 0;
  let lastDriveSend = '';
  function updatePhysics(dt, now) {
    if (fishingState) return;
    document.getElementById('fly-badge').style.display = isFlying ? 'block' : 'none';
    document.getElementById('drive-badge').style.display = seatedPos ? 'block' : 'none';
    document.getElementById('coords-badge').textContent = `XYZ: ${Math.round(playerPos.x)}, ${Math.round(playerPos.y)}, ${Math.round(playerPos.z)}`;
    if (!playerStats.hasWings && isFlying) isFlying = false;

    if (seatedPos) {
      isFlying = false;
      const fwdIn = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
      const sideIn = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
      const upDown = (keys.Space ? 1 : 0) - ((keys.KeyC || keys.ShiftLeft || keys.ShiftRight) ? 1 : 0);
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      let dirX = 0, dirZ = 0;
      if (Math.abs(fx) > Math.abs(fz)) dirX = Math.sign(fx); else dirZ = Math.sign(fz);
      const isTurnSeat = (seatedPos.type === 'seat2');
      const dx = isTurnSeat ? dirX * fwdIn : Math.max(-1, Math.min(1, dirX * fwdIn + (-dirZ) * sideIn));
      const dz = isTurnSeat ? dirZ * fwdIn : Math.max(-1, Math.min(1, dirZ * fwdIn + dirX * sideIn));
      const turn = isTurnSeat ? sideIn : 0;
      const sig = `${dx},${upDown},${dz},${turn}`;
      if (sig !== lastDriveSend && ws && ws.readyState === 1) {
        lastDriveSend = sig; ws.send(JSON.stringify({ type: 'drive_input', dx, dy: upDown, dz, turn }));
      }
      return;
    }

    if (isFlying && playerStats.hasWings) {
      const boost = (keys.ShiftLeft || keys.ShiftRight) ? 1.7 : 1.0, flySpd = 13.0 * playerStats.speed * boost;
      const lookDir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
      const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), vel = new THREE.Vector3();
      if (keys.KeyW) vel.addScaledVector(lookDir, flySpd);
      if (keys.KeyS) vel.addScaledVector(lookDir, -flySpd * 0.6);
      if (keys.KeyD) vel.addScaledVector(right, flySpd * 0.8);
      if (keys.KeyA) vel.addScaledVector(right, -flySpd * 0.8);
      if (keys.Space) vel.y += 10.0 * playerStats.jump;
      if (keys.KeyC) vel.y -= 10.0;
      if (!keys.KeyW && !keys.KeyS && !keys.Space && !keys.KeyC) vel.y = Math.cos(now * 0.005) * 1.1;
      playerPos.x += vel.x * dt; if (boxCollides(playerPos.x, playerPos.y, playerPos.z)) playerPos.x -= vel.x * dt;
      playerPos.z += vel.z * dt; if (boxCollides(playerPos.x, playerPos.y, playerPos.z)) playerPos.z -= vel.z * dt;
      playerPos.y += vel.y * dt;
      if (boxCollides(playerPos.x, playerPos.y, playerPos.z)) { playerPos.y -= vel.y * dt; if (vel.y < 0) { isFlying = false; onGround = true; } }
      return;
    }

    const bodyBlock = getBlockAt(Math.round(playerPos.x), Math.round(playerPos.y + 0.5), Math.round(playerPos.z));
    const inWater = bodyBlock && (bodyBlock.type === 'water' || bodyBlock.type === 'saltwater');
    const inLava = bodyBlock && bodyBlock.type === 'lava';
    if (inLava && (lavaTimer += dt) >= 0.7) {
      lavaTimer = 0; playerStats.hp = Math.max(0, playerStats.hp - 15);
      if (playerStats.hp === 0) { playerStats.hp = playerStats.maxHp; playerPos.set(0, spawnGroundY, 0); playerVel.set(0, 0, 0); if (ws && ws.readyState === 1) ws.send('{"type":"respawn"}'); }
      document.getElementById('hp-bar').style.width = `${(playerStats.hp / playerStats.maxHp) * 100}%`;
      document.getElementById('hp-text').textContent = `HP: ${playerStats.hp} / ${playerStats.maxHp}`;
    }

    const curItem = hotbar.at(selectedSlot);
    const isGliding = !onGround && playerVel.y < -1.5 && curItem && curItem.id === 'manta_ray';
    const isSprinting = (keys.ShiftLeft || keys.ShiftRight) && (keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD);
    let spd = 6.5 * playerStats.speed * (isSprinting ? 1.55 : 1.0) * (inWater ? 0.55 : 1.0) * (isGliding ? 1.45 : 1.0);
    const under = getBlockAt(Math.round(playerPos.x), Math.round(playerPos.y - 0.55), Math.round(playerPos.z));
    if (under && under.type === 'boost') spd *= 2.2;
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), move = new THREE.Vector3();
    const fVal = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - joyY;
    const rVal = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + joyX;
    if (Math.abs(fVal) > 0.05) move.addScaledVector(forward, fVal);
    if (Math.abs(rVal) > 0.05) move.addScaledVector(right, rVal);
    if (Math.hypot(joyX, joyY) > 0.85) spd *= 1.55;
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(spd);
    if (under && under.type === 'conveyor') { const cv = DIR_VECS[under.dir || 'N'] || DIR_VECS.N; move.x += cv.at(0) * 4.5; move.z += cv.at(2) * 4.5; }

    playerVel.x = move.x; playerVel.z = move.z;
    if (inWater) playerVel.y = keys.Space ? 5.2 : -2.2;
    else if (isGliding) playerVel.y = -2.2;
    else { playerVel.y -= 22.0 * dt; if (keys.Space && onGround) { playerVel.y = 8.4 * playerStats.jump; onGround = false; } }

    playerPos.x += playerVel.x * dt; if (boxCollides(playerPos.x, playerPos.y, playerPos.z)) playerPos.x -= playerVel.x * dt;
    playerPos.z += playerVel.z * dt; if (boxCollides(playerPos.x, playerPos.y, playerPos.z)) playerPos.z -= playerVel.z * dt;
    playerPos.y += playerVel.y * dt;
    if (boxCollides(playerPos.x, playerPos.y, playerPos.z)) {
      playerPos.y -= playerVel.y * dt;
      if (playerVel.y < 0) { onGround = true; playerVel.y = (under && under.type === 'bounce') ? 17.5 * playerStats.jump : 0; if (playerVel.y > 0) onGround = false; }
      else playerVel.y = 0;
    } else onGround = false;
  }

  const raycaster = new THREE.Raycaster(); raycaster.far = 12;
  const highlightBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.015, 1.015, 1.015)), new THREE.LineBasicMaterial({ color: 0xffffff }));
  scene.add(highlightBox);
  function getAimHit() {
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hit = raycaster.intersectObjects(Array.from(blockMeshes.values()), true).at(0) || null;
    if (hit && !hit.object.userData.gridPos && hit.object.parent && hit.object.parent.userData.gridPos) {
      hit.object.userData.gridPos = hit.object.parent.userData.gridPos;
    }
    return hit;
  }

  let chosenRace = 'human';
  document.querySelectorAll('.race-card').forEach(card => {
    card.onclick = () => {
      document.querySelectorAll('.race-card').forEach(c => c.classList.remove('selected')); card.classList.add('selected');
      chosenRace = card.dataset.race; const p = RACE_PRESETS[chosenRace];
      document.getElementById('ed-racename').value = p.name; document.getElementById('ed-skin').value = p.skin;
      document.getElementById('ed-shirt').value = p.shirt; document.getElementById('ed-pants').value = p.pants;
      accSlotsData.at(0).type = p.acc; loadAccSlotUI(0);
      document.getElementById('ed-hp').value = p.hp; document.getElementById('ed-spd').value = p.speed;
      document.getElementById('ed-jmp').value = p.jump; document.getElementById('ed-scl').value = p.scale;
      updateEditorLabels(); refreshPreviewModel();
    };
  });

  function loadAccSlotUI(idx) {
    activeAccSlot = idx;
    document.querySelectorAll('[data-accslot]').forEach(b => b.classList.toggle('active', parseInt(b.dataset.accslot, 10) === idx));
    const s = accSlotsData.at(idx);
    document.querySelectorAll('.acc-card').forEach(c => c.classList.toggle('selected', c.dataset.acc === s.type));
    document.getElementById('ed-acccol').value = s.col; document.getElementById('ed-accmod').value = s.mod; document.getElementById('ed-modcol').value = s.modCol;
  }
  document.querySelectorAll('[data-accslot]').forEach(btn => { btn.onclick = () => loadAccSlotUI(parseInt(btn.dataset.accslot, 10)); });
  document.querySelectorAll('.acc-card').forEach(card => { card.onclick = () => { accSlotsData.at(activeAccSlot).type = card.dataset.acc; loadAccSlotUI(activeAccSlot); refreshPreviewModel(); }; });
  document.getElementById('ed-acccol').oninput = e => { accSlotsData.at(activeAccSlot).col = e.target.value; refreshPreviewModel(); };
  document.getElementById('ed-accmod').onchange = e => { accSlotsData.at(activeAccSlot).mod = e.target.value; refreshPreviewModel(); };
  document.getElementById('ed-modcol').oninput = e => { accSlotsData.at(activeAccSlot).modCol = e.target.value; refreshPreviewModel(); };

  document.querySelectorAll('[data-body]').forEach(btn => {
    btn.onclick = () => {
      const b = BODY_PRESETS[btn.dataset.body];
      ['tw','th','td','aw','ah','ad','lw','lh','ld','hw','hd','chest'].forEach(k => document.getElementById(`ed-${k}`).value = b[k]);
      updateEditorLabels(); refreshPreviewModel();
    };
  });
   function updateEditorLabels() {
    ['hp','spd','jmp','scl','tw','th','td','aw','ah','ad','lw','lh','ld','hw','hd','chest'].forEach(k => document.getElementById(`lbl-${k}`).textContent = document.getElementById(`ed-${k}`).value);
    const baseScl = parseFloat(document.getElementById('ed-scl').value) || 1.0;
    const eff = getEffectiveScale(null, baseScl);
    document.getElementById('lbl-scl').textContent = `${baseScl} (итог: ${eff.hScale.toFixed(2)}x)`;
  }
  ['ed-skin','ed-haircol','ed-shirt','ed-pants','ed-hp','ed-spd','ed-jmp','ed-scl','ed-tw','ed-th','ed-td','ed-aw','ed-ah','ed-ad','ed-lw','ed-lh','ed-ld','ed-hw','ed-hd','ed-chest'].forEach(id => {
    document.getElementById(id).oninput = () => { updateEditorLabels(); refreshPreviewModel(); };
  });
  ['ed-hair','ed-eyes'].forEach(id => { document.getElementById(id).onchange = refreshPreviewModel; });

  function isAnyModalOpen() {
    return document.getElementById('editor-modal').style.display !== 'none' ||
           document.getElementById('settings-modal').style.display !== 'none' ||
           document.getElementById('inv-modal').style.display !== 'none' ||
           document.getElementById('bestiary-modal').style.display !== 'none';
  }

  let mobileMode = localStorage.getItem('cubes2_mobile') === '1';
  let mobileEditMode = false;
  let activeMobBtn = null;

  document.getElementById('apply-profile-btn').onclick = () => {
    const scl = Math.max(0.4, Math.min(100, parseFloat(document.getElementById('ed-scl').value) || 1.0));
    playerStats.hasWings = accSlotsData.some(s => s.type === 'wings');
    lastProfilePayload = {
      type: 'set_profile', name: document.getElementById('ed-name').value, race: chosenRace, customRaceName: document.getElementById('ed-racename').value,
      maxHp: parseInt(document.getElementById('ed-hp').value, 10), speed: parseFloat(document.getElementById('ed-spd').value),
      jump: parseFloat(document.getElementById('ed-jmp').value), scale: scl, appearance: getCurrentAppearance()
    };
    localStorage.setItem('cubes2_character', JSON.stringify(lastProfilePayload));
    renderInventoryGrid(); renderHotbar();
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(lastProfilePayload));
    document.getElementById('editor-modal').style.display = 'none';
    if (!mobileMode) renderer.domElement.requestPointerLock();
  };

  document.getElementById('btn-save-char').onclick = () => {
    const data = { name: document.getElementById('ed-name').value, customRaceName: document.getElementById('ed-racename').value, maxHp: parseInt(document.getElementById('ed-hp').value, 10), speed: parseFloat(document.getElementById('ed-spd').value), jump: parseFloat(document.getElementById('ed-jmp').value), scale: parseFloat(document.getElementById('ed-scl').value), appearance: getCurrentAppearance() };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = `${data.name || 'character'}.json`; a.click();
  };
  document.getElementById('inp-load-char').onchange = e => {
    const f = e.target.files.item(0); if (!f) return; const r = new FileReader();
    r.onload = () => { try { applySavedCharacterData(JSON.parse(r.result)); updateEditorLabels(); refreshPreviewModel(); renderInventoryGrid(); showToast('✅ Персонаж загружен!'); } catch {} };
    r.readAsText(f);
  };

  function openInventory() { renderInventoryGrid(); document.exitPointerLock(); document.getElementById('inv-target-slot').textContent = selectedSlot + 1; document.getElementById('inv-modal').style.display = 'flex'; }
  document.getElementById('open-inv-btn').onclick = openInventory;
  document.getElementById('close-inv-btn').onclick = () => { document.getElementById('inv-modal').style.display = 'none'; if (!mobileMode) renderer.domElement.requestPointerLock(); };
  document.getElementById('open-editor-btn').onclick = () => { document.exitPointerLock(); document.getElementById('editor-modal').style.display = 'flex'; prevRenderer.setSize(prevBox.clientWidth || 300, 155); refreshPreviewModel(); };
  document.getElementById('open-settings-btn').onclick = () => { document.exitPointerLock(); document.getElementById('settings-modal').style.display = 'flex'; };
  document.getElementById('close-settings-btn').onclick = () => { document.getElementById('settings-modal').style.display = 'none'; if (!mobileMode) renderer.domElement.requestPointerLock(); };
  document.getElementById('set-dist').oninput = e => { renderDistance = parseInt(e.target.value, 10); document.getElementById('lbl-dist').textContent = renderDistance; scene.fog.near = renderDistance * 0.4; scene.fog.far = renderDistance; lastChunkKey = ''; };
  document.getElementById('btn-download-world').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ mods: Object.fromEntries(worldMods) })], { type: 'application/json' })); a.download = 'cubes2_world.json'; a.click(); };
  document.getElementById('inp-upload-world').onchange = e => { const f = e.target.files.item(0); if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (d.mods && ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'load_world_file', mods: d.mods })); } catch {} }; r.readAsText(f); };

  document.addEventListener('wheel', e => { if (isAnyModalOpen()) return; selectedSlot = (selectedSlot + (e.deltaY > 0 ? 1 : -1) + hotbar.length) % hotbar.length; renderHotbar(); }, { passive: true });
  function toggleChat() {
    const c = document.getElementById('chat-input');
    if (c.style.display === 'block') { if (c.value.trim() && ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'chat', text: c.value.trim() })); c.value = ''; c.style.display = 'none'; if (!isAnyModalOpen() && !mobileMode) renderer.domElement.requestPointerLock(); }
    else { document.exitPointerLock(); c.style.display = 'block'; c.focus(); }
  }
  document.getElementById('open-chat-btn').onclick = toggleChat;
  renderer.domElement.onclick = () => { if (!isAnyModalOpen() && !mobileMode) renderer.domElement.requestPointerLock(); };
  window.addEventListener('mousemove', e => { if (document.pointerLockElement === renderer.domElement) { yaw -= e.movementX * 0.0022; pitch = Math.max(-1.5, Math.min(1.5, pitch - e.movementY * 0.0022)); } });
  window.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('mousedown', e => {
    if (e.button === 0) keys.MouseLeft = true;
    if (!mobileMode && document.pointerLockElement !== renderer.domElement) return;
    if (fishingState) return;
    const item = hotbar.at(selectedSlot);
    const id = item ? item.id : '';
    const isHarpoon = (id === 'steel_harpoon' || id === 'halibut_harpoon');
    const isSpear = ['wooden_spear', 'stone_spear', 'iron_spear', 'steel_spear'].includes(id);

    if (e.button === 0 && (id === 'sword' || SPEAR_DAMAGE[id])) {
      swordSwing = 1.0;
      const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
      const dmg = SPEAR_DAMAGE[id] || 25;
      if (isHarpoon) {
        if (id === 'halibut_harpoon' && !isAuvPlayer()) { showToast('🔒 Халибут-пушка только для Аува!'); return; }
        const start = camera.position.clone().addScaledVector(dir, 1.0);
        const rays = (id === 'halibut_harpoon') ? [-0.14, -0.07, 0, 0.07, 0.14] : new Array(1).fill(0);
        rays.forEach(spread => {
          const dShot = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
          fire3DProjectile(start, dShot, 42, id === 'halibut_harpoon' ? 0xc084fc : 0x38bdf8, true);
          for (let step = 2; step <= 26; step += 3) {
            const pt = playerPos.clone().addScaledVector(dShot, step);
            if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'attack', x: pt.x, y: pt.y + 1.0, z: pt.z, damage: dmg }));
          }
        });
        if (id === 'halibut_harpoon') showToast('🎩🐟 Фантомный залп Халибут-пушки!');
      } else {
        const atk = playerPos.clone().addScaledVector(dir, 2.6 * playerStats.scale);
        if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'attack', x: atk.x, y: atk.y, z: atk.z, damage: dmg }));
      }
      return;
    }

    if (e.button === 2 && isSpear) {
      swordSwing = 1.0;
      const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
      const start = camera.position.clone().addScaledVector(dir, 1.0);
      fire3DProjectile(start, dir, 34, 0xe2e8f0, false);
      const dmg = SPEAR_DAMAGE[id] || 20;
      for (let step = 3; step <= 22; step += 3) {
        const pt = playerPos.clone().addScaledVector(dir, step);
        if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'attack', x: pt.x, y: pt.y + 1.0, z: pt.z, damage: dmg }));
      }
      showToast(`🗡️ Бросок: ${item.name}`);
      return;
    }

    if (e.button === 2 && ROD_TYPES.has(id)) {
      if (id === 'halibut_harpoon' && !isAuvPlayer()) { showToast('🔒 Халибут-пушка только для Аува!'); return; }
      const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
      if (localBobberMesh) {
        clearLocalBobber();
        if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'cast_bobber', gear: id, dx: dir.x, dy: dir.y, dz: dir.z }));
        showToast('🎣 Снасть смотана');
        return;
      }

      let bx = playerPos.x + dir.x * 6, by = playerPos.y + 1.0, bz = playerPos.z + dir.z * 6;
      let hitLiquid = null, hitY = -4;
      for (let s = 2; s < 55; s++) {
        const tx = playerPos.x + dir.x * (s * 0.4), ty = playerPos.y + 1.55 + dir.y * (s * 0.4), tz = playerPos.z + dir.z * (s * 0.4);
        const b = getBlockAt(Math.round(tx), Math.round(ty), Math.round(tz));
        if (b && (b.type === 'water' || b.type === 'saltwater' || b.type === 'lava')) {
          bx = tx; hitY = Math.round(ty); by = hitY + 0.55; bz = tz;
          hitLiquid = b.type === 'water' ? 'freshwater' : b.type;
          break;
        }
        if (Math.abs(tx) > 500 || Math.abs(tz) > 500) { bx = tx; by = ty; bz = tz; hitLiquid = 'void'; break; }
      }
      if (!hitLiquid) { showToast('⚠️ Наведите прицел на воду, океан, лаву или пустоту!'); return; }

      let realDepth = 1;
      for (let dy = 0; dy > -45; dy--) {
        const wb = getBlockAt(Math.round(bx), hitY + dy, Math.round(bz));
        if (wb && (wb.type === 'water' || wb.type === 'saltwater' || wb.type === 'lava')) realDepth++;
        else if (hitLiquid === 'void' && dy > -18) realDepth++;
        else break;
      }

      const pool = BESTIARY_CATALOG.filter(f => f.at(2) === hitLiquid);
      const picked = pool.at(Math.floor(Math.random() * pool.length)) || ['cube_crucian', 'Карась-кубик', 'freshwater', 'common'];
      const gearCfg = {
        wooden_rod: { name: 'Деревянная удочка', type: 'rod', control: 0.25, prog: 1.0 },
        iron_rod: { name: 'Железная удочка', type: 'rod', control: 0.35, prog: 1.25 },
        steel_rod: { name: 'Стальная удочка', type: 'rod', control: 0.45, prog: 1.5 },
        void_weaver_rod: { name: 'Удочка Пустоты', type: 'rod', control: 0.55, prog: 1.8 },
        steel_harpoon: { name: 'Стальной гарпун', type: 'harpoon', control: 0.4, prog: 1.4 },
        halibut_harpoon: { name: 'Халибут Гарпун', type: 'harpoon', control: 0.65, prog: 2.2 }
      }[id] || { name: item.name, type: 'rod', control: 0.3, prog: 1.0 };
      const catchObj = {
        fish: { id: picked.at(0), name: picked.at(1), biome: hitLiquid, rarity: picked.at(3), mech: picked.at(3) === 'apex' || picked.at(3) === 'exotic' ? ['bite_control_loss', 'minus_progress'] : [] },
        mutation: { name: '' },
        weight: +(0.5 + Math.random() * 14).toFixed(2)
      };

      if (gearCfg.type === 'harpoon') {
        startFishingMinigame(gearCfg, catchObj, Math.max(4, realDepth));
        return;
      }

      localBobberMesh = new THREE.Group();
      const bBot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
      const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      bTop.position.y = 0.35;
      localBobberMesh.add(bBot, bTop);
      localBobberMesh.position.set(bx, by, bz);
      localBobberMesh.userData = { baseY: by, wakeAngle: Math.random() * 6.28, wakeDist: 5.5, biteTimer: 2.4, gearCfg, catchObj, realDepth };
      scene.add(localBobberMesh);
      showToast(`🎣 Заброс: ${item.name} — ждём поклёвку...`);
      return;
    }

    const hit = getAimHit(); if (!hit) return;
    const gp = hit.object.userData.gridPos || { x: Math.round(hit.object.position.x), y: Math.round(hit.object.position.y), z: Math.round(hit.object.position.z) };
    if (e.button === 0 && ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'break_block', x: gp.x, y: gp.y, z: gp.z }));
    } else if (e.button === 2 && !GEAR_TYPES.has(id) && id !== 'sword' && id !== 'swordfish' && id !== 'manta_ray') {
      if (hit.object.userData.isRotating) { showToast('⏸️ Останови подшипник на [E], чтобы ставить блоки!'); return; }
      const n = hit.face.normal, tx = gp.x + Math.round(n.x), ty = gp.y + Math.round(n.y), tz = gp.z + Math.round(n.z);
      if (id === 'egg_blaze' || id === 'egg_blaze2' || id === 'egg_wolf') {
        const mType = id === 'egg_blaze2' ? 'blaze2' : (id === 'egg_blaze' ? 'blaze' : 'wolf');
        if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'spawn_mob', mob: mType, x: tx, y: ty, z: tz }));
        return;
      }
      if (getBlockAt(tx, ty, tz) !== null) return;
      const curDir = DIR_ORDER.at(dirIdx); worldMods.set(`${tx},${ty},${tz}`, { type: id, dir: curDir });
      const inside = boxCollides(playerPos.x, playerPos.y, playerPos.z); worldMods.delete(`${tx},${ty},${tz}`);
      if (inside) { showToast('⚠️ Нельзя ставить блок в себя!'); return; }
      if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'place_block', x: tx, y: ty, z: tz, block: id, dir: curDir }));
    }
  });
  window.addEventListener('mouseup', e => { if (e.button === 0) keys.MouseLeft = false; });

  window.addEventListener('keydown', e => {
    if (e.code === 'Enter') { toggleChat(); return; }
    if (document.getElementById('chat-input').style.display === 'block') return;
    if (e.code === 'KeyT') { e.preventDefault(); toggleChat(); return; }
    if (e.code === 'KeyB' || e.code === 'KeyI') {
      if (document.getElementById('inv-modal').style.display === 'flex') { document.getElementById('inv-modal').style.display = 'none'; if (!mobileMode) renderer.domElement.requestPointerLock(); }
      else if (!isAnyModalOpen()) openInventory();
      return;
    }
    if (e.code === 'Space' && !e.repeat && playerStats.hasWings && !seatedPos) {
      const now = performance.now();
      if ((!onGround || isFlying) && now - lastSpaceTap < 320) { isFlying = !isFlying; playerVel.y = 0; showToast(isFlying ? '🪽 Полёт включён!' : '🪽 Полёт выключен'); }
      lastSpaceTap = now;
    }
    keys[e.code] = true;
    if (e.code === 'KeyR') { dirIdx = (dirIdx + 1) % DIR_ORDER.length; const d = DIR_ORDER.at(dirIdx); document.getElementById('dir-badge').textContent = `Сторона [R]: ${DIR_NAMES[d]}`; }
    if (e.code === 'KeyE') {
      if (seatedPos) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'interact', x: seatedPos.x, y: seatedPos.y, z: seatedPos.z })); seatedPos = null; lastDriveSend = ''; return; }
      const hit = getAimHit(); if (!hit) return;
      const gp = hit.object.userData.gridPos || { x: Math.round(hit.object.position.x), y: Math.round(hit.object.position.y), z: Math.round(hit.object.position.z) };
      const b = getBlockAt(gp.x, gp.y, gp.z); if (!b) return;
      if (b.type === 'seat' || b.type === 'seat2') { seatedPos = { x: gp.x, y: gp.y, z: gp.z, type: b.type }; if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'interact', x: gp.x, y: gp.y, z: gp.z })); }
           else if (b.type === 'ship_harpoon') {
        const nowT = performance.now();
        if (b._cd && nowT < b._cd) {
          showToast(`⏳ Перезарядка гарпуна: ${((b._cd - nowT) / 1000).toFixed(1)} с`);
          return;
        }
        b._cd = nowT + 1500;
        const dVec = DIR_VECS[b.dir || 'N'] || DIR_VECS.N;
        const vDir = new THREE.Vector3(dVec.at(0), dVec.at(1), dVec.at(2));
        fire3DProjectile(new THREE.Vector3(gp.x, gp.y + 0.35, gp.z), vDir, 38, 0x38bdf8, true);
        if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'interact', x: gp.x, y: gp.y, z: gp.z }));
      }
      else if (ws && ws.readyState === 1) { ws.send(JSON.stringify({ type: 'interact', x: gp.x, y: gp.y, z: gp.z, down: e.shiftKey })); if (b.type === 'lift') showToast(e.shiftKey ? '⬇️ Лифт вниз' : '⬆️ Лифт вверх'); }
    }
    if (e.code.startsWith('Digit')) { const idx = parseInt(e.code.replace('Digit', ''), 10) - 1; if (idx >= 0 && idx < hotbar.length) { selectedSlot = idx; renderHotbar(); } }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  const settingsPanel = document.querySelector('#settings-modal .panel');
  if (settingsPanel) {
    const mobBox = document.createElement('div');
    mobBox.style.cssText = 'margin-bottom:14px;padding:10px;background:#0f172a;border-radius:8px;border:1px solid #334155;';
    mobBox.innerHTML = '<label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;color:#f8fafc;"><input type="checkbox" id="chk-mobile-mode" style="width:18px;height:18px;"><span>📱 <b>Режим для телефонов</b> (кнопки + тап как в Bedrock)</span></label><button id="btn-edit-mobile-hud" class="top-btn" style="width:100%;margin-top:8px;background:#0284c7;">🎛️ Настроить позиции и размер кнопок</button>';
    settingsPanel.insertBefore(mobBox, document.getElementById('close-settings-btn'));
  }

  const mobHud = document.createElement('div');
  mobHud.id = 'mobile-hud';
  mobHud.style.cssText = `display:${mobileMode ? 'block' : 'none'};position:fixed;inset:0;pointer-events:none;z-index:15;`;
  mobHud.innerHTML = '<div id="mob-edit-bar" style="display:none;position:fixed;top:54px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.95);border:1px solid #38bdf8;border-radius:10px;padding:8px 14px;pointer-events:auto;align-items:center;gap:10px;color:#fff;font-size:12px;"><span>Перетащи кнопки • Размер:</span><input type="range" id="mob-btn-scale" min="0.6" max="1.8" step="0.05" value="1.0" style="width:110px;"><button id="mob-edit-done" class="top-btn" style="background:#22c55e;">✅ Сохранить</button></div>' +
    '<div id="mob-joy-base" class="mob-btn" style="left:28px;bottom:34px;width:124px;height:124px;border-radius:50%;background:rgba(15,23,42,0.45);border:2px solid rgba(56,189,248,0.65);"><div id="mob-joy-knob" style="width:48px;height:48px;border-radius:50%;background:rgba(56,189,248,0.85);border:2px solid #fff;pointer-events:none;transition:transform 0.04s;"></div></div>' +
    '<div class="mob-btn" data-mkey="Space" style="right:24px;bottom:34px;background:rgba(34,197,94,0.7);">⏫</div>' +
    '<div class="mob-btn" data-mkey="KeyC" style="right:96px;bottom:34px;background:rgba(100,116,139,0.7);">⏬</div>' +
    '<div class="mob-btn" data-mact="lmb" style="right:96px;bottom:98px;background:rgba(239,68,68,0.78);">⛏️</div>' +
    '<div class="mob-btn" data-mact="rmb" style="right:24px;bottom:98px;background:rgba(59,130,246,0.78);">🧱</div>' +
    '<div class="mob-btn" data-mkey="KeyE" style="right:96px;bottom:162px;background:rgba(245,158,11,0.78);">E</div>' +
    '<div class="mob-btn" data-mkey="KeyR" style="right:24px;bottom:162px;background:rgba(168,85,247,0.78);">R</div>';
  document.body.appendChild(mobHud);
  const joyBase = document.getElementById('mob-joy-base');
  const joyKnob = document.getElementById('mob-joy-knob');
  let joyPointerId = null;
  if (joyBase && joyKnob) {
    const updateJoy = ev => {
      const r = joyBase.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const maxR = r.width * 0.38;
      let dx = ev.clientX - cx, dy = ev.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      joyX = dx / maxR; joyY = dy / maxR;
      keys.KeyA = joyX < -0.35; keys.KeyD = joyX > 0.35;
      keys.KeyW = joyY < -0.35; keys.KeyS = joyY > 0.35;
    };
    joyBase.addEventListener('pointerdown', ev => {
      if (mobileEditMode) return;
      ev.stopPropagation();
      joyPointerId = ev.pointerId;
      updateJoy(ev);
    });
    window.addEventListener('pointermove', ev => {
      if (joyPointerId !== null && ev.pointerId === joyPointerId && !mobileEditMode) updateJoy(ev);
    });
    const resetJoy = ev => {
      if (joyPointerId !== null && ev.pointerId === joyPointerId) {
        joyPointerId = null; joyX = 0; joyY = 0;
        joyKnob.style.transform = 'translate(0px, 0px)';
        keys.KeyA = keys.KeyD = keys.KeyW = keys.KeyS = false;
      }
    };
    window.addEventListener('pointerup', resetJoy);
    window.addEventListener('pointercancel', resetJoy);
  }

  const mobStyle = document.createElement('style');
  mobStyle.textContent = '.mob-btn{position:fixed;width:54px;height:54px;border-radius:14px;background:rgba(15,23,42,0.68);border:2px solid rgba(255,255,255,0.45);color:#fff;font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center;pointer-events:auto;user-select:none;touch-action:none;transform-origin:center;}';
  document.head.appendChild(mobStyle);

  const chkMobile = document.getElementById('chk-mobile-mode');
  if (chkMobile) {
    chkMobile.checked = mobileMode;
    chkMobile.onchange = () => { mobileMode = chkMobile.checked; localStorage.setItem('cubes2_mobile', mobileMode ? '1' : '0'); mobHud.style.display = mobileMode ? 'block' : 'none'; };
  }
  function saveMobileLayout() {
    const layout = {};
    document.querySelectorAll('.mob-btn').forEach((btn, idx) => { layout[idx] = { left: btn.style.left, top: btn.style.top, scale: btn.dataset.scale || '1' }; });
    localStorage.setItem('cubes2_mob_layout', JSON.stringify(layout));
  }
  try {
    const savedLay = JSON.parse(localStorage.getItem('cubes2_mob_layout') || '{}');
    document.querySelectorAll('.mob-btn').forEach((btn, idx) => {
      const it = savedLay[idx]; if (!it) return;
      if (it.left) { btn.style.left = it.left; btn.style.right = 'auto'; }
      if (it.top) { btn.style.top = it.top; btn.style.bottom = 'auto'; }
      if (it.scale) { btn.dataset.scale = it.scale; btn.style.transform = `scale(${it.scale})`; }
    });
  } catch {}

  const editBtn = document.getElementById('btn-edit-mobile-hud');
  if (editBtn) editBtn.onclick = () => { mobileMode = true; if (chkMobile) chkMobile.checked = true; mobHud.style.display = 'block'; mobileEditMode = true; document.getElementById('settings-modal').style.display = 'none'; document.getElementById('mob-edit-bar').style.display = 'flex'; };
  document.getElementById('mob-btn-scale').oninput = e => { if (!activeMobBtn) return; activeMobBtn.dataset.scale = e.target.value; activeMobBtn.style.transform = `scale(${e.target.value})`; saveMobileLayout(); };
  document.getElementById('mob-edit-done').onclick = () => { mobileEditMode = false; document.getElementById('mob-edit-bar').style.display = 'none'; saveMobileLayout(); showToast('✅ Раскладка кнопок сохранена!'); };

  document.querySelectorAll('.mob-btn').forEach(btn => {
    let dragOffX = 0, dragOffY = 0, dragging = false;
    btn.addEventListener('pointerdown', ev => {
      ev.stopPropagation();
      if (mobileEditMode) { activeMobBtn = btn; document.getElementById('mob-btn-scale').value = btn.dataset.scale || '1'; const r = btn.getBoundingClientRect(); dragOffX = ev.clientX - r.left; dragOffY = ev.clientY - r.top; dragging = true; return; }
      if (btn.dataset.mkey) { keys[btn.dataset.mkey] = true; if (btn.dataset.mkey === 'KeyR' || btn.dataset.mkey === 'KeyE') window.dispatchEvent(new KeyboardEvent('keydown', { code: btn.dataset.mkey })); }
      else if (btn.dataset.mact === 'lmb') { keys.MouseLeft = true; window.dispatchEvent(new MouseEvent('mousedown', { button: 0 })); }
      else if (btn.dataset.mact === 'rmb') { window.dispatchEvent(new MouseEvent('mousedown', { button: 2 })); }
    });
    window.addEventListener('pointermove', ev => {
      if (!dragging || !mobileEditMode) return;
      btn.style.left = `${Math.max(0, Math.min(window.innerWidth - 54, ev.clientX - dragOffX))}px`;
      btn.style.top = `${Math.max(0, Math.min(window.innerHeight - 54, ev.clientY - dragOffY))}px`;
      btn.style.right = 'auto'; btn.style.bottom = 'auto';
    });
    window.addEventListener('pointerup', () => {
      if (dragging) { dragging = false; saveMobileLayout(); return; }
      if (btn.dataset.mkey) keys[btn.dataset.mkey] = false;
      if (btn.dataset.mact === 'lmb') keys.MouseLeft = false;
    });
  });

  let lookTouchId = null, lastTouchX = 0, lastTouchY = 0, touchStartTime = 0, touchMoved = false;
  renderer.domElement.addEventListener('touchstart', e => {
    if (!mobileMode || mobileEditMode || isAnyModalOpen()) return;
    const t = e.changedTouches.item(0); lookTouchId = t.identifier; lastTouchX = t.clientX; lastTouchY = t.clientY; touchStartTime = performance.now(); touchMoved = false;
  }, { passive: true });
  renderer.domElement.addEventListener('touchmove', e => {
    if (!mobileMode || mobileEditMode || lookTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches.item(i);
      if (t.identifier === lookTouchId) {
        const dx = t.clientX - lastTouchX, dy = t.clientY - lastTouchY;
        if (Math.hypot(dx, dy) > 4) touchMoved = true;
        yaw -= dx * 0.005; pitch = Math.max(-1.5, Math.min(1.5, pitch - dy * 0.005)); lastTouchX = t.clientX; lastTouchY = t.clientY;
      }
    }
  }, { passive: true });
  renderer.domElement.addEventListener('touchend', e => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches.item(i);
      if (t.identifier === lookTouchId) { lookTouchId = null; if (!touchMoved && (performance.now() - touchStartTime) < 250 && !fishingState) window.dispatchEvent(new MouseEvent('mousedown', { button: 2 })); }
    }
  });

  let lastT = performance.now(), syncT = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if (previewModel && document.getElementById('editor-modal').style.display !== 'none') { previewModel.rotation.y = prevYaw; previewModel.rotation.x = prevPitch; prevRenderer.render(prevScene, prevCam); }
    if (swordSwing > 0) {
      swordSwing = Math.max(0, swordSwing - dt * 5);
      handSword.rotation.x = 0.25 + Math.sin(swordSwing * Math.PI) * 1.1;
      handFishSword.rotation.x = Math.sin(swordSwing * Math.PI) * 0.9;
      handHarpoon.position.z = -0.78 - Math.sin(swordSwing * Math.PI) * 0.45;
      handHalibut.position.z = -0.82 - Math.sin(swordSwing * Math.PI) * 0.35;
    }
    for (let i = activeProjectiles.length - 1; i >= 0; i--) {
      const pr = activeProjectiles.at(i);
      pr.mesh.position.addScaledVector(pr.vel, dt);
      pr.life -= dt;
      if (pr.life <= 0) { scene.remove(pr.mesh); activeProjectiles.splice(i, 1); }
    }
    if (localBobberMesh) {
      const ud = localBobberMesh.userData;
      localBobberMesh.position.y = ud.baseY + Math.sin(now * 0.006) * 0.08;
      if (ud.biteTimer > 0) {
        ud.biteTimer -= dt;
        if (ud.biteTimer <= 0 && !fishingState) startFishingMinigame(ud.gearCfg, ud.catchObj, ud.realDepth);
      }
      const tipPos = new THREE.Vector3();
      (handHarpoon.visible ? hpHead : (handHalibut.visible ? halSpear : rodTip)).getWorldPosition(tipPos);
      const dist = tipPos.distanceTo(localBobberMesh.position);
      fishingLine.position.copy(tipPos).lerp(localBobberMesh.position, 0.5);
      fishingLine.scale.set(1, Math.max(0.1, dist), 1);
      fishingLine.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), localBobberMesh.position.clone().sub(tipPos).normalize());
      fishingLine.visible = true;

      if (Math.random() < 0.35) {
        ud.wakeDist = Math.max(0.1, ud.wakeDist - dt * 2.4);
        const px = localBobberMesh.position.x + Math.cos(ud.wakeAngle) * ud.wakeDist;
        const pz = localBobberMesh.position.z + Math.sin(ud.wakeAngle) * ud.wakeDist;
        const pm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
        pm.position.set(px, ud.baseY + 0.05, pz);
        scene.add(pm);
        waterParticles.push({ mesh: pm, life: 0.45 });
        if (ud.wakeDist <= 0.2) { ud.wakeAngle = Math.random() * 6.28; ud.wakeDist = 5.5; }
      }
    }
    for (let i = waterParticles.length - 1; i >= 0; i--) {
      const wp = waterParticles.at(i);
      wp.life -= dt;
      wp.mesh.position.y += dt * 0.4;
      if (wp.life <= 0) { scene.remove(wp.mesh); waterParticles.splice(i, 1); }
    }
    updateFishingMinigame(dt);
    updatePhysics(dt, now);
    updateTerrainAroundPlayer();
    camera.position.set(playerPos.x, playerPos.y + 1.65 * playerStats.scale, playerPos.z);    const effCam = getEffectiveScale(null, playerStats.scale);
    camera.position.set(playerPos.x, playerPos.y + 1.65 * effCam.hScale, playerPos.z);
    camera.rotation.order = 'YXZ'; camera.rotation.y = yaw; camera.rotation.x = pitch;
    remotePlayers.forEach(rp => {
      rp.mesh.position.lerp(rp.targetPos, Math.min(1, dt * 12)); rp.mesh.rotation.y = rp.targetYaw;
      const ud = rp.mesh.userData;
      if (ud && ud.body && ud.headPivot) {
        ud.body.rotation.x += ((rp.flying ? -Math.PI / 2 : 0) - ud.body.rotation.x) * Math.min(1, dt * 10);
        ud.headPivot.rotation.x = -ud.body.rotation.x + (rp.targetPitch || 0) * 0.5;
        const hi = rp.heldItem || '';
        if (ud.extSword) ud.extSword.visible = (hi === 'sword');
        if (ud.extFishSword) ud.extFishSword.visible = (hi === 'swordfish' || hi === 'flame_swordfish');
        if (ud.extRod) ud.extRod.visible = ['wooden_rod', 'iron_rod', 'steel_rod', 'void_weaver_rod'].includes(hi);
        if (ud.extHarpoon) ud.extHarpoon.visible = ['wooden_spear', 'stone_spear', 'iron_spear', 'steel_spear', 'steel_harpoon', 'halibut_harpoon'].includes(hi);
        if (ud.extManta) ud.extManta.visible = (hi === 'manta_ray');
        if (ud.armR) ud.armR.rotation.x = rp.swing ? -1.4 : 0;
        if (ud.legL && ud.legR) { const kick = rp.flying ? Math.sin(now * 0.01) * 0.35 : 0; ud.legL.rotation.x = kick; ud.legR.rotation.x = -kick; }
        if (ud.wingL && ud.wingR) { const flap = rp.flying ? Math.sin(now * 0.012) * 0.45 + 0.55 : 0.35; ud.wingL.rotation.y = flap; ud.wingR.rotation.y = -flap; }
      }
    });
    const hit = getAimHit();
    if (hit) {
      highlightBox.visible = true;
      highlightBox.position.copy(hit.object.position);
    } else {
      highlightBox.visible = false;
    }
    if ((syncT += dt) > 0.08 && ws && ws.readyState === 1) {
      syncT = 0;
      const heldItem = (hotbar.at(selectedSlot) && hotbar.at(selectedSlot).id) || '';
      ws.send(JSON.stringify({ type: 'move', x: playerPos.x, y: playerPos.y, z: playerPos.z, yaw, pitch, flying: isFlying, heldItem, swing: swordSwing > 0.1 }));
    }
    renderer.render(scene, camera);
  }
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  requestAnimationFrame(loop);
}
