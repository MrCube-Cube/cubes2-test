const ALL_ITEMS = [
  { id: 'grass', name: 'Трава', hex: '#4ade80' }, { id: 'dirt', name: 'Земля', hex: '#854d0e' },
  { id: 'sand', name: 'Песок', hex: '#fde047' }, { id: 'stone', name: 'Камень', hex: '#94a3b8' },
  { id: 'white', name: 'Белый', hex: '#f8fafc' }, { id: 'dark', name: 'Тёмный', hex: '#1e293b' },
  { id: 'wood', name: 'Доски', hex: '#d97706' }, { id: 'brick', name: 'Кирпич', hex: '#dc2626' },
  { id: 'glass', name: 'Стекло', hex: '#bae6fd' }, { id: 'slime', name: 'Слизь', hex: '#76ff03' },
  { id: 'bounce', name: 'Батут', hex: '#ec4899' }, { id: 'boost', name: 'Ускор.', hex: '#f97316' },
  { id: 'conveyor', name: 'Конвейер', hex: '#0284c7' }, { id: 'piston', name: 'Поршень', hex: '#eab308' },
  { id: 'wheel', name: 'Колёса', hex: '#0f172a' }, { id: 'seat', name: 'Руль 1', hex: '#ff9800' },
  { id: 'seat2', name: 'Руль 2.0', hex: '#1de9b6' }, { id: 'balloon', name: 'Шар (Вверх)', hex: '#e91e63' },
  { id: 'drill', name: 'Бур', hex: '#00bcd4' }, { id: 'lift', name: 'Лифт (E)', hex: '#3f51b5' },
  { id: 'bearing', name: 'Подшипник', hex: '#009688' }, { id: 'magnet', name: 'Магнит', hex: '#d500f9' },
  { id: 'ship_harpoon', name: '🔱 Кораб.Гарпун', hex: '#0284c7' }, { id: 'water', name: 'Вода', hex: '#2563eb' },
  { id: 'saltwater', name: 'Океан', hex: '#0369a1' }, { id: 'lava', name: 'Лава', hex: '#ea580c' },
  { id: 'diamond', name: 'Алмаз', hex: '#22d3ee' }, { id: 'lamp', name: 'Лампа', hex: '#fef08a' },
  { id: 'sword', name: 'Меч', hex: '#f43f5e' }, { id: 'swordfish', name: '🗡️ Рыба-меч', hex: '#38bdf8' },
  { id: 'manta_ray', name: '🪂 Скат-манта', hex: '#6366f1' }, { id: 'void_nuke', name: '☢️ Ядерка Пустоты', hex: '#a855f7' },
  { id: 'wooden_rod', name: '🎣 Удочка Дерев.', hex: '#b45309' }, { id: 'iron_rod', name: '🎣 Удочка Желез.', hex: '#94a3b8' },
  { id: 'steel_rod', name: '🎣 Удочка Сталь', hex: '#e2e8f0' }, { id: 'void_weaver_rod', name: '🌌 Удочка Пустоты', hex: '#9333ea' },
  { id: 'wooden_spear', name: '🗡️ Копьё Дерев.', hex: '#a16207' }, { id: 'stone_spear', name: '🗡️ Копьё Камень', hex: '#64748b' },
  { id: 'iron_spear', name: '🗡️ Копьё Железо', hex: '#cbd5e1' }, { id: 'steel_spear', name: '🗡️ Копьё Сталь', hex: '#f8fafc' },
  { id: 'steel_harpoon', name: '🔱 Сталь.Гарпун', hex: '#0ea5e9' }, { id: 'halibut_harpoon', name: '👻 Халибут Гарпун', hex: '#22d3ee' },
  { id: 'egg_blaze', name: '🔥 Блейз', hex: '#f59e0b' }, { id: 'egg_blaze2', name: '👑 Блейз 2.0', hex: '#dc2626' },
  { id: 'egg_wolf', name: '🐺 Волчак', hex: '#64748b' }
];

const GEAR_TYPES = new Set([
  'wooden_rod', 'iron_rod', 'steel_rod', 'void_weaver_rod',
  'wooden_spear', 'stone_spear', 'iron_spear', 'steel_spear',
  'steel_harpoon', 'halibut_harpoon'
]);
const ROD_TYPES = new Set([
  'wooden_rod', 'iron_rod', 'steel_rod', 'void_weaver_rod',
  'steel_harpoon', 'halibut_harpoon'
]);
const SPEAR_DAMAGE = {
  wooden_spear: 15, stone_spear: 30, iron_spear: 55, steel_spear: 90,
  steel_harpoon: 20, halibut_harpoon: 45, swordfish: 42
};
const DIR_ORDER = ['N', 'E', 'S', 'W', 'U', 'D'];
const DIR_NAMES = { N: 'Север (N)', E: 'Восток (E)', S: 'Юг (S)', W: 'Запад (W)', U: 'Вверх ⬆', D: 'Вниз ⬇' };
const DIR_VECS = {
  N: new Array(0, 0, -1), E: new Array(1, 0, 0), S: new Array(0, 0, 1),
  W: new Array(-1, 0, 0), U: new Array(0, 1, 0), D: new Array(0, -1, 0)
};

function makePixelTexture(baseHex, accentHex, pattern = 'noise', alpha = 1.0, edgeSide = 'top') {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 16, 16);
  if (pattern === 'grass_side') {
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, 0, 16, 4);
    ctx.fillStyle = '#22c55e';
    for (let x = 0; x < 16; x += 2) ctx.fillRect(x, 4, 1, (x % 4 === 0) ? 2 : 1);
  } else if (pattern === 'planks') {
    ctx.fillStyle = accentHex;
    for (let y = 3; y < 16; y += 4) ctx.fillRect(0, y, 16, 1);
    ctx.fillRect(7, 0, 1, 4);
    ctx.fillRect(13, 4, 1, 4);
    ctx.fillRect(4, 8, 1, 4);
    ctx.fillRect(11, 12, 1, 4);
  } else if (pattern === 'brick') {
    ctx.fillStyle = accentHex;
    for (let y = 0; y < 16; y += 4) {
      ctx.fillRect(0, y, 16, 1);
      for (let x = (y % 8 === 0 ? 0 : 4); x < 16; x += 8) ctx.fillRect(x, y, 1, 4);
    }
  } else if (pattern === 'glass') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 15, 15);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 3, 3, 1);
    ctx.fillRect(3, 4, 1, 2);
  } else if (pattern === 'arrow_fwd') {
    ctx.fillStyle = accentHex;
    ctx.fillRect(6, 3, 4, 11);
    ctx.fillRect(4, 5, 8, 2);
    ctx.fillRect(2, 7, 12, 2);
  } else if (pattern === 'mech_side') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = accentHex;
    if (edgeSide === 'top') ctx.fillRect(0, 0, 16, 4);
    else if (edgeSide === 'bottom') ctx.fillRect(0, 12, 16, 4);
    else if (edgeSide === 'left') ctx.fillRect(0, 0, 4, 16);
    else if (edgeSide === 'right') ctx.fillRect(12, 0, 4, 16);
  } else if (pattern === 'void_nuke') {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 16, 16);
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 15, 15);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(7, 7, 2, 2);
    ctx.fillRect(3, 3, 3, 3); ctx.fillRect(5, 5, 2, 2);
    ctx.fillRect(10, 3, 3, 3); ctx.fillRect(9, 5, 2, 2);
    ctx.fillRect(6, 11, 4, 3); ctx.fillRect(7, 10, 2, 2);
  } else if (pattern === 'mech_back') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(5, 5, 6, 6);
  } else {
    ctx.fillStyle = accentHex;
    for (let i = 0; i < 36; i++) ctx.fillRect((i * 7) % 16, (i * 13) % 16, 2, 2);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.strokeRect(0.5, 0.5, 15, 15);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  return new THREE.MeshLambertMaterial({ map: tex, transparent: alpha < 1.0, opacity: alpha, depthWrite: alpha === 1.0 });
}

function makeDirectionalBoxMaterials(frontMat, backMat) {
  const mRight = makePixelTexture('#475569', frontMat, 'mech_side', 1, 'right');
  const mLeft  = makePixelTexture('#475569', frontMat, 'mech_side', 1, 'left');
  const mTop   = makePixelTexture('#475569', frontMat, 'mech_side', 1, 'bottom');
  const mBot   = makePixelTexture('#475569', frontMat, 'mech_side', 1, 'top');
  const mBack  = makePixelTexture('#475569', '#1e293b', 'mech_back');
  const mFront = makePixelTexture(frontMat, backMat, 'planks');
  return new Array(mRight, mLeft, mTop, mBot, mBack, mFront);
}
const matCache = {};
function getBlockMaterials(type) {
  if (matCache[type]) return matCache[type];
  const map = {
    dirt: ['#854d0e','#713f12','noise',1], sand: ['#fde047','#eab308','noise',1],
    stone: ['#94a3b8','#64748b','noise',1], white: ['#f8fafc','#cbd5e1','noise',1],
    dark: ['#1e293b','#0f172a','noise',1], wood: ['#d97706','#92400e','planks',1], brick: ['#dc2626','#f1f5f9','brick',1],
    glass: ['#bae6fd','#ffffff','glass',0.5], slime: ['#76ff03','#64dd17','noise',0.82], bounce: ['#ec4899','#fbcfe8','glass',1],
    boost: ['#f97316','#fef08a','arrow_fwd',1], conveyor: ['#1e293b','#38bdf8','arrow_fwd',1], wheel: ['#0f172a','#475569','noise',1],
    seat: ['#ff9800','#fef08a','noise',1], seat2: ['#1de9b6','#0f172a','noise',1], balloon: ['#e91e63','#f48fb1','glass',0.95],
    lift: ['#3f51b5','#c5cae9','planks',1], bearing: ['#009688','#b2dfdb','noise',1],
    magnet: ['#d500f9','#f3e5f5','noise',1], water: ['#2563eb','#60a5fa','noise',0.58],
    saltwater: ['#0369a1','#38bdf8','noise',0.64], lava: ['#ea580c','#facc15','noise',0.95],
    diamond: ['#22d3ee','#0891b2','noise',1], lamp: ['#fef08a','#ffffff','glass',1],
    void_nuke: ['#09090b','#c084fc','void_nuke',1]
  };
  if (type === 'grass') {
    const top = makePixelTexture('#4ade80', '#22c55e');
    const bot = makePixelTexture('#854d0e', '#713f12');
    const side = makePixelTexture('#854d0e', '#713f12', 'grass_side');
    matCache[type] = new Array(side, side, top, bot, side, side);
  } else if (type === 'piston') {
    matCache[type] = makeDirectionalBoxMaterials('#facc15', '#b45309');
  } else if (type === 'drill') {
    matCache[type] = makeDirectionalBoxMaterials('#22d3ee', '#0891b2');
  } else if (type === 'ship_harpoon') {
    matCache[type] = makeDirectionalBoxMaterials('#0284c7', '#e0f2fe');
  } else if (map[type]) {
    const cfg = map[type];
    matCache[type] = makePixelTexture(cfg.at(0), cfg.at(1), cfg.at(2), cfg.at(3));
  } else {
    matCache[type] = makePixelTexture('#64748b', '#475569');
  }
  return matCache[type];
}

function applyBlockOrientation(mesh, dir) {
  mesh.rotation.set(0, 0, 0);
  if (dir === 'E') mesh.rotation.y = -Math.PI / 2;
  else if (dir === 'S') mesh.rotation.y = Math.PI;
  else if (dir === 'W') mesh.rotation.y = Math.PI / 2;
  else if (dir === 'U') mesh.rotation.x = Math.PI / 2;
  else if (dir === 'D') mesh.rotation.x = -Math.PI / 2;
}

function isLavaZone(x, z) {
  return Math.sin(x * 0.014 + z * 0.014) > 0.72;
}

function calcTerrainH(x, z) {
  const edgeDist = Math.max(Math.abs(x), Math.abs(z));
  if (edgeDist > 410) {
    const t = Math.min(1.0, (edgeDist - 410) / 55.0);
    const wave = Math.sin(x * 0.04) * 2 + Math.cos(z * 0.04) * 2;
    return Math.trunc(-10 * t + wave * (1.0 - t * 0.5));
  }
  const ridge = Math.abs(Math.sin(x * 0.018) * Math.cos(z * 0.018));
  const hills = Math.sin(x * 0.032) * 8 + Math.cos(z * 0.032) * 8;
  const mountains = (ridge * ridge) * 36;
  return Math.trunc(hills + mountains);
}

function getBaseBlock(x, y, z) {
  const edgeDist = Math.max(Math.abs(x), Math.abs(z));
  if (edgeDist > 500) return null;
  const h = calcTerrainH(x, z);
  if (y < -500) return null;

  if (edgeDist > 410) {
    if (y > -2) return null;
    if (y > h) return { type: 'saltwater', dir: 'N' };
    if (y >= h - 2) return { type: 'sand', dir: 'N' };
    return { type: 'stone', dir: 'N' };
  }
  if (h <= -4 && y <= -4 && y > h) {
    return { type: isLavaZone(x, z) ? 'lava' : 'water', dir: 'N' };
  }
  if (y > h) return null;
  if (y == h) {
    if (h <= -3) return { type: isLavaZone(x, z) ? 'stone' : 'sand', dir: 'N' };
    return { type: h > 22 ? 'stone' : 'grass', dir: 'N' };
  }
  if (y >= h - 3 && h <= 22) return { type: 'dirt', dir: 'N' };
  return { type: 'stone', dir: 'N' };
}
