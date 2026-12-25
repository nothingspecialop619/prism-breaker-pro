export const SECTORS = [
  { id: 0, name: 'Crystal Gate', range: 'L1–L5', accent: '#22D3EE', top: '#071426', bot: '#0B2340', boss: 'Azure Monolith', desc: 'Crisp crystal arches, introductory Nova bricks, and your first boss core.' },
  { id: 1, name: 'Solar Vault', range: 'L6–L10', accent: '#FBBF24', top: '#1A0F0A', bot: '#3A1E0E', boss: 'Helios Core', desc: 'Reinforced golden citadels guarded by steel pillars and sweeping laser orbs.' },
  { id: 2, name: 'Void Lattice', range: 'L11–L15', accent: '#A78BFA', top: '#0F0A24', bot: '#24154F', boss: 'Obsidian Nexus', desc: 'Geometric diamond vaults rewarding chain-detonating Nova combos.' },
  { id: 3, name: 'Aurora Spire', range: 'L16–L20', accent: '#34D399', top: '#061A18', bot: '#0C3B34', boss: 'Valkyrie Prism', desc: 'Fast diagonal armor screens and high-value emerald crystal stacks.' },
  { id: 4, name: 'Apex Sanctum', range: 'L21–L25', accent: '#F472B6', top: '#1B0718', bot: '#400E36', boss: 'Grand Sovereign', desc: 'The ultimate prism gauntlet crowned by the 36-HP Grand Sovereign.' },
];

export const PADDLES = [
  { id: 'prism_mk1', name: 'Prism Mk.I', cost: 0, a: '#22D3EE', b: '#8B5CF6', width: 128, perk: 'Balanced Starter Core' },
  { id: 'solar_edge', name: 'Solar Edge', cost: 260, a: '#FBBF24', b: '#F97316', width: 142, perk: '+14px Wider Catch Surface' },
  { id: 'void_arc', name: 'Void Arc', cost: 520, a: '#C084FC', b: '#F472B6', width: 138, perk: 'Faster Laser Cannon Cadence' },
  { id: 'apex_sovereign', name: 'Apex Sovereign', cost: 920, a: '#67E8F9', b: '#F472B6', width: 154, perk: 'Widest Paddle + Bonus +15% Gems' },
];

export const BALL_TRAILS = [
  { id: 'ice_spark', name: 'Ice Spark', cost: 0, color: '#67E8F9', glow: '#22D3EE' },
  { id: 'solar_flare', name: 'Solar Flare', cost: 160, color: '#FDE047', glow: '#F59E0B' },
  { id: 'neon_rose', name: 'Neon Rose', cost: 280, color: '#F9A8D4', glow: '#EC4899' },
  { id: 'rainbow_prism', name: 'Rainbow Prism', cost: 480, color: '#A78BFA', glow: '#34D399' },
];

export const UPGRADES = [
  { id: 'laser', name: 'Laser Battery', desc: '+2.5s twin plasma cannon duration per rank', max: 5, baseCost: 85 },
  { id: 'shield', name: 'Aegis Floor', desc: '+3s bottom safety energy barrier per rank', max: 5, baseCost: 80 },
  { id: 'magnet', name: 'Power-Up Magnet', desc: 'Pulls falling power-up capsules toward paddle', max: 5, baseCost: 75 },
  { id: 'gems', name: 'Gem Amplifier', desc: '+20% bonus Prism Gems earned every level', max: 5, baseCost: 110 },
];

export const POWERUPS = [
  { type: 'MULTI', label: 'Multi-Ball', color: '#22D3EE', desc: 'Splits active balls into a 3-ball volley.' },
  { type: 'LASER', label: 'Twin Laser', color: '#F472B6', desc: 'Arms paddle with auto-firing plasma cannons.' },
  { type: 'WIDE', label: 'Wide Paddle', color: '#34D399', desc: 'Temporarily expands your catch zone by +45%.' },
  { type: 'SHIELD', label: 'Aegis Floor', color: '#A78BFA', desc: 'Projects a floor barrier that saves missed balls.' },
  { type: 'SLOW', label: 'Prism Slow', color: '#FBBF24', desc: 'Slows balls briefly for surgical boss shots.' },
  { type: 'LIFE', label: '+1 Life', color: '#FB7185', desc: 'Restores one extra life up to 6 max.' },
];

export const DAILY_MISSIONS = [
  { id: 'bricks_120', label: 'Shatter 120 crystal bricks today', metric: 'dailyBricks', target: 120, reward: 140 },
  { id: 'levels_3', label: 'Clear 3 campaign levels today', metric: 'dailyLevels', target: 3, reward: 180 },
  { id: 'boss_1', label: 'Defeat 1 Prism Boss today', metric: 'dailyBosses', target: 1, reward: 260 },
];

// Legend for 12-col brick grids:
// '.' = empty, '1' = crystal(1hp), '2' = reinforced(2hp), '3' = armored(3hp),
// 'N' = Nova explosive(1hp, clears 3x3), 'S' = Steel indestructible
const PATTERNS = [
  // Sector 1: Crystal Gate (L1-5)
  ['............', '..11111111..', '.11N1111N11.', '.1111111111.', '..11111111..'],
  ['.11..11..11.', '1211.11.1121', '.11N1111N11.', '..11222211..', '...111111...'],
  ['122221122221', '1.11N11N11.1', '121112211121', '.1111..1111.', '..222..222..'],
  ['S.11111111.S', '121N2222N121', '122222222221', '1.11222211.1', '.11N1111N11.'],
  // L5 Boss: Azure Monolith
  ['............', '............', '.S.1N11N1.S.', '.1222222221.'],

  // Sector 2: Solar Vault (L6-10)
  ['22222..22222', '2N11222211N2', '21122NN22112', '.2222222222.', '..11111111..'],
  ['S2222222222S', '.2N222222N2.', '..22333322..', '.211N22N112.', '111122221111'],
  ['22S222222S22', '2N22333322N2', '2223N22N3222', '.2222222222.', '121212121212'],
  ['33222NN22233', '2S22333322S2', '222N2222N222', '122223322221', '.111N22N111.'],
  // L10 Boss: Helios Core
  ['............', '............', 'S22N2222N22S', '.2322112232.'],

  // Sector 3: Void Lattice (L11-15)
  ['..333NN333..', '.3222332223.', '32N222222N23', '.3222332223.', '..22222222..'],
  ['3.3.3NN3.3.3', '.2S222222S2.', '22233NN33222', '.2222222222.', '122N2222N221'],
  ['S3333333333S', '3N22333322N3', '322S2NN2S223', '222233332222', '.2N222222N2.'],
  ['33332NN23333', '3S2N3333N2S3', '233322223332', '222N3333N222', '.2222222222.'],
  // L15 Boss: Obsidian Nexus
  ['............', '............', 'S3N23..32N3S', '.2322NN2232.'],

  // Sector 4: Aurora Spire (L16-20)
  ['.333N33N333.', '33S223322S33', '3222N33N2223', '223322223322', '.222N22N222.'],
  ['33333NN33333', '3S33222233S3', '32N233332N23', '222S3333S222', '2222N22N2222'],
  ['S3N332233N3S', '333333333333', '2S22N33N22S2', '332233332233', '.22N2222N22.'],
  ['333333333333', '3N3S3NN3S3N3', '332233332233', '2S2N2222N2S2', '223322223322'],
  // L20 Boss: Valkyrie Prism
  ['............', '............', 'S33N3333N33S', '23S2N22N2S32'],

  // Sector 5: Apex Sanctum (L21-25)
  ['333N3SS3N333', '33332NN23333', '3S33333333S3', '223N3333N322', '222233332222'],
  ['S333N33N333S', '33S33NN33S33', '333333333333', '23N33SS33N32', '2223N22N3222'],
  ['333333333333', '3N3S3333S3N3', '3333N33N3333', '3S333NN333S3', '2233N33N3322'],
  ['S33N3333N33S', '33S3N33N3S33', '33333SS33333', '3N333NN333N3', '233333333332'],
  // L25 Boss: Grand Sovereign
  ['............', '............', 'S33N3333N33S', '33N333333N33'],
];

const BOSS_CONFIGS = {
  5:  { name: 'Azure Monolith',  hp: 14, color: '#22D3EE', fireRate: 2.35, speed: 95,  gemBonus: 120 },
  10: { name: 'Helios Core',     hp: 20, color: '#FBBF24', fireRate: 2.05, speed: 120, gemBonus: 160 },
  15: { name: 'Obsidian Nexus',  hp: 25, color: '#A78BFA', fireRate: 1.80, speed: 140, gemBonus: 200 },
  20: { name: 'Valkyrie Prism',  hp: 30, color: '#34D399', fireRate: 1.60, speed: 165, gemBonus: 250 },
  25: { name: 'Grand Sovereign', hp: 36, color: '#F472B6', fireRate: 1.40, speed: 185, gemBonus: 360 },
};

export const LEVELS = PATTERNS.map((grid, i) => {
  const num = i + 1;
  const sectorIdx = Math.floor(i / 5);
  const sector = SECTORS[sectorIdx];
  const boss = BOSS_CONFIGS[num] || null;
  return {
    id: num,
    name: boss ? `Boss: ${boss.name}` : `${sector.name} ${((i % 5) + 1)}`,
    sectorIdx,
    accent: sector.accent,
    grid,
    boss,
    ballSpeed: Math.min(540, 345 + i * 7.5),
    gemReward: 40 + num * 8 + (boss ? boss.gemBonus : 0),
    star2Score: 1800 + num * 350,
    star3Score: 2900 + num * 520,
  };
});

export function buildEndlessGrid(wave) {
  const rows = [];
  for (let r = 0; r < 5; r++) {
    let row = '';
    for (let c = 0; c < 12; c++) {
      const seed = (wave * 31 + r * 17 + c * 13) % 19;
      if (seed < 2) row += 'N';
      else if (seed === 2 && r === 2 && (c === 2 || c === 9)) row += 'S';
      else if (wave >= 3 && seed < 6) row += '3';
      else if (wave >= 2 && seed < 11) row += '2';
      else if (seed < 16) row += '1';
      else row += '.';
    }
    rows.push(row);
  }
  return rows;
}
