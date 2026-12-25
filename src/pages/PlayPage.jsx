import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Play, RotateCcw, Pause, Volume2, VolumeX, Trophy, Star, Sparkles, Grid, Wrench, ArrowRight, Heart, Maximize2, Minimize2 } from 'lucide-react';
import { LEVELS, SECTORS, PADDLES, BALL_TRAILS, buildEndlessGrid } from '../lib/gameData';
import { loadSave, writeSave } from '../lib/storage';
import { playSfx } from '../lib/sound';

const W = 960;
const H = 600;
const COLS = 12;
const BRICK_GAP = 6;
const BRICK_W = (W - 72 - BRICK_GAP * (COLS - 1)) / COLS;
const BRICK_H = 28;
const GRID_LEFT = 36;
const GRID_TOP = 76;
const PADDLE_Y = H - 46;
const BALL_R = 8.5;

const HP_COLORS = {
  1: ['#22D3EE', '#0891B2'],
  2: ['#A78BFA', '#6D28D9'],
  3: ['#F472B6', '#BE185D'],
};

const POW_META = {
  MULTI:  { bg: '#0891B2', fg: '#ECFEFF', tag: '×3' },
  LASER:  { bg: '#DB2777', fg: '#FDF2F8', tag: 'LZ' },
  WIDE:   { bg: '#059669', fg: '#ECFDF5', tag: '↔' },
  SHIELD: { bg: '#7C3AED', fg: '#F5F3FF', tag: 'SH' },
  SLOW:   { bg: '#D97706', fg: '#FFFBEB', tag: 'SL' },
  LIFE:   { bg: '#E11D48', fg: '#FFF1F2', tag: '+1' },
};
const POW_POOL = ['MULTI', 'LASER', 'WIDE', 'SHIELD', 'SLOW', 'LIFE'];

function parseGrid(rows, sectorAccent) {
  const bricks = [];
  rows.forEach((row, r) => {
    for (let c = 0; c < Math.min(COLS, row.length); c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const x = GRID_LEFT + c * (BRICK_W + BRICK_GAP);
      const y = GRID_TOP + r * (BRICK_H + BRICK_GAP);
      if (ch === 'S') {
        bricks.push({ r, c, x, y, w: BRICK_W, h: BRICK_H, kind: 'steel', hp: 999, maxHp: 999, alive: true });
      } else if (ch === 'N') {
        bricks.push({ r, c, x, y, w: BRICK_W, h: BRICK_H, kind: 'nova', hp: 1, maxHp: 1, alive: true });
      } else {
        const hp = parseInt(ch, 10) || 1;
        bricks.push({ r, c, x, y, w: BRICK_W, h: BRICK_H, kind: 'normal', hp, maxHp: hp, alive: true, accent: sectorAccent });
      }
    }
  });
  return bricks;
}

function makeBall(x, y, speed, angle = -Math.PI / 2 + 0.35, stuck = false) {
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    speed,
    stuck,
    trail: [],
  };
}

function makeSession(save, levelId, endless, wave = 1) {
  const paddleCfg = PADDLES.find((p) => p.id === save.selectedPaddle) || PADDLES[0];
  const trailCfg = BALL_TRAILS.find((t) => t.id === save.selectedTrail) || BALL_TRAILS[0];
  const up = save.upgrades || { laser: 1, shield: 1, magnet: 1, gems: 1 };

  const lvl = endless
    ? {
        id: wave,
        name: `Endless Wave ${wave}`,
        sectorIdx: (wave - 1) % SECTORS.length,
        accent: SECTORS[(wave - 1) % SECTORS.length].accent,
        grid: buildEndlessGrid(wave),
        boss: wave % 3 === 0 ? { name: `Wave ${wave} Sovereign`, hp: 12 + wave * 3, color: '#F472B6', fireRate: Math.max(1.2, 2.3 - wave * 0.08), speed: 100 + wave * 12, gemBonus: 80 + wave * 20 } : null,
        ballSpeed: Math.min(560, 360 + wave * 16),
        gemReward: 50 + wave * 12,
        star2Score: 999999,
        star3Score: 999999,
      }
    : LEVELS.find((l) => l.id === levelId) || LEVELS[0];

  const sector = SECTORS[lvl.sectorIdx] || SECTORS[0];
  const boss = lvl.boss
    ? {
        x: W / 2,
        y: 112,
        w: 124,
        h: 48,
        dir: 1,
        hp: lvl.boss.hp,
        maxHp: lvl.boss.hp,
        color: lvl.boss.color,
        name: lvl.boss.name,
        speed: lvl.boss.speed,
        fireRate: lvl.boss.fireRate,
        fireTimer: lvl.boss.fireRate,
        flash: 0,
        hitsSinceDrop: 0,
      }
    : null;

  const baseW = paddleCfg.width;
  return {
    phase: 'playing', // playing | paused | win | over
    endless,
    wave,
    lvl,
    sector,
    time: 0,
    score: 0,
    lives: 4,
    combo: 1,
    comboTimer: 0,
    bricksBrokenRun: 0,
    bossBeatenRun: false,
    shake: 0,
    hitstop: 0,
    paddle: { x: W / 2, y: PADDLE_Y, w: baseW, baseW, h: 16, hitFlash: 0 },
    paddleCfg,
    trailCfg,
    up,
    gemMult: (1 + (up.gems - 1) * 0.2) * (paddleCfg.id === 'apex_sovereign' ? 1.15 : 1),
    laserTimer: 0,
    laserCd: 0,
    wideTimer: 0,
    shieldTimer: 0,
    slowTimer: 0,
    charge: 25,
    novaBeam: 0,
    novaBeamX: W / 2,
    lasers: [],
    enemyOrbs: [],
    powerups: [],
    particles: [],
    floaters: [],
    bricks: parseGrid(lvl.grid, lvl.accent),
    boss,
    balls: [makeBall(W / 2, PADDLE_Y - 18, lvl.ballSpeed, -Math.PI / 2 + 0.38, true)],
    stars: Array.from({ length: 54 }, (_, i) => ({
      x: (i * 107) % W,
      y: (i * 67) % H,
      r: 0.7 + (i % 3) * 0.65,
      p: i * 0.8,
    })),
  };
}

export function PlayPage() {
  const [params, setParams] = useSearchParams();
  const endless = params.get('mode') === 'endless';
  const reqLevel = Math.max(1, Math.min(LEVELS.length, parseInt(params.get('level') || '', 10) || 1));

  const canvasRef = useRef(null);
  const shellRef = useRef(null);
  const saveRef = useRef(loadSave());
  const initialLevel = params.get('level') ? reqLevel : Math.min(LEVELS.length, saveRef.current.highestLevel || 1);
  const stateRef = useRef(makeSession(saveRef.current, initialLevel, endless, 1));
  const keysRef = useRef({ left: false, right: false });
  const soundRef = useRef(true);
  const rafRef = useRef(null);
  const lastRef = useRef(0);

  const [soundOn, setSoundOn] = useState(true);
  const [isFs, setIsFs] = useState(false);
  const [uiPhase, setUiPhase] = useState('idle'); // idle | playing | paused | win | over
  const [hud, setHud] = useState({
    name: stateRef.current.lvl.name,
    score: 0,
    lives: 4,
    combo: 1,
    bossHp: stateRef.current.boss?.hp || 0,
    bossMax: stateRef.current.boss?.maxHp || 0,
    bossName: stateRef.current.boss?.name || '',
    laser: 0,
    shield: 0,
    wide: 0,
    slow: 0,
    stuck: true,
    remaining: 0,
    charge: 25,
  });
  const [result, setResult] = useState(null);

  soundRef.current = soundOn;

  const launchStuckBalls = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;
    let launched = false;
    for (const b of s.balls) {
      if (b.stuck) {
        b.stuck = false;
        const offset = ((b.x - s.paddle.x) / (s.paddle.w / 2)) * 0.55;
        const ang = -Math.PI / 2 + (offset || 0.25);
        b.vx = Math.cos(ang) * b.speed;
        b.vy = Math.sin(ang) * b.speed;
        launched = true;
      }
    }
    if (launched) playSfx('bounce', soundRef.current);
  }, []);

  const loadLevel = useCallback((lvlId, isEndless = false, waveNum = 1, autoStart = true) => {
    saveRef.current = loadSave();
    const s = makeSession(saveRef.current, lvlId, isEndless, waveNum);
    stateRef.current = s;
    setResult(null);
    setHud({
      name: s.lvl.name,
      score: 0,
      lives: 4,
      combo: 1,
      bossHp: s.boss?.hp || 0,
      bossMax: s.boss?.maxHp || 0,
      bossName: s.boss?.name || '',
      laser: 0,
      shield: 0,
      wide: 0,
      slow: 0,
      stuck: true,
      remaining: s.bricks.filter((b) => b.alive && b.kind !== 'steel').length,
      charge: 25,
    });
    setUiPhase(autoStart ? 'playing' : 'idle');
  }, []);

  // Sync if user navigates via /levels link
  useEffect(() => {
    const isEnd = params.get('mode') === 'endless';
    const lvlNum = params.get('level') ? Math.max(1, Math.min(LEVELS.length, parseInt(params.get('level'), 10) || 1)) : Math.min(LEVELS.length, loadSave().highestLevel || 1);
    loadLevel(lvlNum, isEnd, 1, false);
  }, [params, loadLevel]);

  const commitOutcome = useCallback((won) => {
    const s = stateRef.current;
    s.phase = won ? 'win' : 'over';
    const prev = loadSave();
    const stars = won
      ? s.score >= s.lvl.star3Score || s.lives >= 3
        ? 3
        : s.score >= s.lvl.star2Score || s.lives >= 2
          ? 2
          : 1
      : 0;

    const baseGems = won
      ? s.lvl.gemReward + stars * 15
      : Math.floor(s.bricksBrokenRun * 1.4);
    const earnedGems = Math.round(baseGems * s.gemMult);

    const nextStars = { ...(prev.starsByLevel || {}) };
    if (!s.endless && won) {
      nextStars[s.lvl.id] = Math.max(nextStars[s.lvl.id] || 0, stars);
    }

    const next = writeSave({
      ...prev,
      gems: prev.gems + earnedGems,
      highestLevel: !s.endless && won ? Math.min(LEVELS.length, Math.max(prev.highestLevel || 1, s.lvl.id + 1)) : prev.highestLevel || 1,
      starsByLevel: nextStars,
      bestScore: Math.max(prev.bestScore || 0, s.score),
      endlessBest: s.endless ? Math.max(prev.endlessBest || 0, s.score) : prev.endlessBest || 0,
      bricksBroken: (prev.bricksBroken || 0) + s.bricksBrokenRun,
      bossesBeaten: (prev.bossesBeaten || 0) + (s.bossBeatenRun ? 1 : 0),
      dailyBricks: (prev.dailyBricks || 0) + s.bricksBrokenRun,
      dailyLevels: (prev.dailyLevels || 0) + (!s.endless && won ? 1 : 0),
      dailyBosses: (prev.dailyBosses || 0) + (s.bossBeatenRun ? 1 : 0),
    });
    saveRef.current = next;

    playSfx(won ? (s.bossBeatenRun ? 'bossKill' : 'win') : 'lose', soundRef.current);
    setResult({
      won,
      stars,
      score: s.score,
      earnedGems,
      totalGems: next.gems,
      levelId: s.lvl.id,
      endless: s.endless,
      wave: s.wave,
      hasNext: !s.endless && s.lvl.id < LEVELS.length,
    });
    setUiPhase(won ? 'win' : 'over');
  }, []);

  const enterFs = useCallback(() => {
    setIsFs(true);
    try {
      const el = shellRef.current;
      if (el && !document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      }
    } catch {}
  }, []);

  const toggleFs = useCallback(() => {
    setIsFs((prev) => {
      const next = !prev;
      try {
        if (next && shellRef.current && !document.fullscreenElement && shellRef.current.requestFullscreen) {
          shellRef.current.requestFullscreen().catch(() => {});
        } else if (!next && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    document.body.style.overflow = isFs ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isFs]);

  useEffect(() => {
    const onEsc = (e) => { if (e.code === 'Escape') setIsFs(false); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (uiPhase === 'playing') {
      s.phase = 'paused';
      setUiPhase('paused');
    } else if (uiPhase === 'paused') {
      s.phase = 'playing';
      setUiPhase('playing');
    }
  }, [uiPhase]);

  const castNovaBeam = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== 'playing' || s.charge < 100) return;
    s.charge = 0;
    s.novaBeam = 0.45;
    s.novaBeamX = s.paddle.x;
    s.shake = 14;
    for (const b of s.bricks) {
      if (b.alive && b.kind !== 'steel' && Math.abs(b.x + b.w / 2 - s.novaBeamX) < 62) {
        b.hp = 0; b.alive = false; s.bricksBrokenRun += 1; s.score += 180;
      }
    }
    if (s.boss && s.boss.hp > 0 && Math.abs(s.boss.x - s.novaBeamX) < 95) {
      s.boss.hp = Math.max(0, s.boss.hp - 5); s.boss.flash = 0.25;
      s.floaters.push({ x: s.boss.x, y: s.boss.y - 30, text: 'NOVA BEAM -5!', color: '#FDE047', life: 1.0 });
    }
    s.floaters.push({ x: s.novaBeamX, y: H / 2, text: 'PRISM NOVA BEAM!', color: '#67E8F9', life: 0.9 });
    playSfx('nova', soundRef.current);
  }, []);

  const castEmergencyShield = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== 'playing' || s.charge < 50) return;
    s.charge -= 50;
    s.shieldTimer = Math.max(s.shieldTimer, 6.5);
    s.floaters.push({ x: s.paddle.x, y: PADDLE_Y - 28, text: 'AEGIS BARRIER!', color: '#A78BFA', life: 0.85 });
    playSfx('powerup', soundRef.current);
  }, []);

  useEffect(() => {
    const kd = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowLeft') keysRef.current.left = true;
      else if (e.code === 'ArrowRight') keysRef.current.right = true;
      else if (e.code === 'KeyW') castNovaBeam();
      else if (e.code === 'KeyD') castEmergencyShield();
      else if (['Space', 'KeyA', 'KeyS'].includes(e.code)) {
        if (uiPhase === 'idle') { enterFs(); setUiPhase('playing'); }
        else if (uiPhase === 'playing') launchStuckBalls();
      } else if (e.code === 'KeyF') {
        toggleFs();
      } else if (e.code === 'KeyP') {
        togglePause();
      }
    };
    const ku = (e) => {
      if (e.code === 'ArrowLeft') keysRef.current.left = false;
      else if (e.code === 'ArrowRight') keysRef.current.right = false;
    };
    window.addEventListener('keydown', kd, { passive: false });
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, [uiPhase, launchStuckBalls, togglePause, toggleFs, enterFs, castNovaBeam, castEmergencyShield]);

  // Main 60fps canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let hudTimer = 0;

    const burst = (s, x, y, c1, c2, cnt = 12, spd = 190) => {
      for (let i = 0; i < cnt; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * spd;
        s.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.3 + Math.random() * 0.28,
          max: 0.58,
          r: 2.2 + Math.random() * 3.8,
          color: i % 2 === 0 ? c1 : c2,
        });
      }
    };

    const spawnPowerup = (s, x, y, force = false) => {
      if (!force && Math.random() > 0.24) return;
      const type = POW_POOL[Math.floor(Math.random() * POW_POOL.length)];
      s.powerups.push({ x, y, vy: 155, type });
    };

    const damageBrick = (s, b, isExplosion = false) => {
      if (!b.alive || b.kind === 'steel') return;
      b.hp -= isExplosion ? 3 : 1;
      if (b.hp <= 0) {
        b.alive = false;
        s.bricksBrokenRun += 1;
        s.combo = Math.min(8, s.combo + 1);
        s.comboTimer = 2.6;
        s.charge = Math.min(100, s.charge + 10);
        const pts = (b.kind === 'nova' ? 180 : 100 * b.maxHp) * s.combo;
        s.score += pts;

        const col = b.kind === 'nova' ? '#FBBF24' : HP_COLORS[b.maxHp]?.[0] || '#22D3EE';
        burst(s, b.x + b.w / 2, b.y + b.h / 2, col, '#FFFFFF', b.kind === 'nova' ? 24 : 11, b.kind === 'nova' ? 260 : 175);

        if (b.kind === 'nova') {
          s.shake = 11;
          s.hitstop = 0.04;
          s.floaters.push({ x: b.x + b.w / 2, y: b.y, text: 'NOVA CHAIN!', color: '#FDE047', life: 0.9 });
          playSfx('nova', soundRef.current);
          spawnPowerup(s, b.x + b.w / 2, b.y + b.h / 2, true);
          for (const nb of s.bricks) {
            if (nb.alive && nb !== b && Math.abs(nb.r - b.r) <= 1 && Math.abs(nb.c - b.c) <= 1) {
              damageBrick(s, nb, true);
            }
          }
        } else {
          if (s.combo >= 4) {
            s.floaters.push({ x: b.x + b.w / 2, y: b.y, text: `×${s.combo} +${pts}`, color: '#67E8F9', life: 0.65 });
          }
          playSfx('break', soundRef.current, s.combo);
          spawnPowerup(s, b.x + b.w / 2, b.y + b.h / 2, false);
        }
      } else {
        s.score += 35;
        burst(s, b.x + b.w / 2, b.y + b.h / 2, '#E0F2FE', HP_COLORS[b.hp]?.[0] || '#22D3EE', 6, 120);
        playSfx('hit', soundRef.current, s.combo);
      }
    };

    const damageBoss = (s, dmg = 1, hitX, hitY) => {
      const bs = s.boss;
      if (!bs || bs.hp <= 0) return;
      bs.hp = Math.max(0, bs.hp - dmg);
      bs.flash = 0.14;
      bs.hitsSinceDrop += 1;
      s.score += 220 * s.combo;
      s.shake = Math.max(s.shake, 7);
      burst(s, hitX || bs.x, hitY || bs.y, bs.color, '#FFFFFF', 14, 210);
      playSfx('bossHit', soundRef.current);

      if (bs.hitsSinceDrop >= 5) {
        bs.hitsSinceDrop = 0;
        spawnPowerup(s, bs.x, bs.y + bs.h / 2, true);
      }
      if (bs.hp <= 0) {
        s.bossBeatenRun = true;
        s.score += 1800;
        s.shake = 18;
        s.hitstop = 0.08;
        burst(s, bs.x, bs.y, bs.color, '#FBBF24', 44, 340);
        s.floaters.push({ x: bs.x, y: bs.y, text: `${bs.name} SHATTERED!`, color: '#FDE047', life: 1.4 });
        s.enemyOrbs = [];
        playSfx('bossKill', soundRef.current);
      }
    };

    const applyPowerup = (s, type) => {
      playSfx('powerup', soundRef.current);
      const px = s.paddle.x;
      if (type === 'MULTI') {
        const extra = [];
        for (const b of s.balls) {
          if (s.balls.length + extra.length >= 9) break;
          const spd = b.speed;
          const ang = Math.atan2(b.vy, b.vx);
          extra.push(makeBall(b.x, b.y, spd, ang - 0.34, false));
          extra.push(makeBall(b.x, b.y, spd, ang + 0.34, false));
        }
        s.balls.push(...extra);
        s.floaters.push({ x: px, y: PADDLE_Y - 26, text: 'MULTI-BALL ×3!', color: '#22D3EE', life: 0.9 });
      } else if (type === 'LASER') {
        s.laserTimer = 7 + (s.up.laser - 1) * 2.5;
        s.floaters.push({ x: px, y: PADDLE_Y - 26, text: 'TWIN LASERS!', color: '#F472B6', life: 0.9 });
      } else if (type === 'WIDE') {
        s.wideTimer = 11;
        s.floaters.push({ x: px, y: PADDLE_Y - 26, text: 'WIDE PADDLE!', color: '#34D399', life: 0.9 });
      } else if (type === 'SHIELD') {
        s.shieldTimer = 10 + (s.up.shield - 1) * 3;
        s.floaters.push({ x: px, y: PADDLE_Y - 26, text: 'AEGIS FLOOR!', color: '#A78BFA', life: 0.9 });
      } else if (type === 'SLOW') {
        s.slowTimer = 9;
        s.floaters.push({ x: px, y: PADDLE_Y - 26, text: 'PRISM SLOW!', color: '#FBBF24', life: 0.9 });
      } else if (type === 'LIFE') {
        s.lives = Math.min(6, s.lives + 1);
        s.floaters.push({ x: px, y: PADDLE_Y - 26, text: '+1 LIFE!', color: '#FB7185', life: 0.9 });
      }
    };

    const loseLife = (s) => {
      s.lives -= 1;
      s.combo = 1;
      s.shake = 12;
      if (s.lives <= 0) {
        commitOutcome(false);
      } else {
        playSfx('lose', soundRef.current);
        s.balls = [makeBall(s.paddle.x, PADDLE_Y - 18, s.lvl.ballSpeed, -Math.PI / 2 + 0.32, true)];
      }
    };

    const update = (dt) => {
      const s = stateRef.current;
      s.time += dt;
      if (uiPhase !== 'playing' || s.phase !== 'playing') return;
      if (s.hitstop > 0) { s.hitstop -= dt; return; }
      if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 36);

      // Timers
      if (s.laserTimer > 0) s.laserTimer = Math.max(0, s.laserTimer - dt);
      if (s.wideTimer > 0) s.wideTimer = Math.max(0, s.wideTimer - dt);
      if (s.shieldTimer > 0) s.shieldTimer = Math.max(0, s.shieldTimer - dt);
      if (s.slowTimer > 0) s.slowTimer = Math.max(0, s.slowTimer - dt);
      if (s.novaBeam > 0) s.novaBeam = Math.max(0, s.novaBeam - dt);
      if (s.comboTimer > 0) {
        s.comboTimer -= dt;
        if (s.comboTimer <= 0) s.combo = 1;
      }

      // Paddle movement
      s.paddle.w = s.wideTimer > 0 ? s.paddle.baseW * 1.45 : s.paddle.baseW;
      const moveSpd = 660;
      if (keysRef.current.left) s.paddle.x -= moveSpd * dt;
      if (keysRef.current.right) s.paddle.x += moveSpd * dt;
      s.paddle.x = Math.max(s.paddle.w / 2 + 8, Math.min(W - s.paddle.w / 2 - 8, s.paddle.x));
      if (s.paddle.hitFlash > 0) s.paddle.hitFlash = Math.max(0, s.paddle.hitFlash - dt);

      // Auto Twin Lasers
      if (s.laserTimer > 0) {
        s.laserCd -= dt;
        const rate = s.paddleCfg.id === 'void_arc' ? 0.24 : 0.34;
        if (s.laserCd <= 0) {
          s.laserCd = rate;
          s.lasers.push({ x: s.paddle.x - s.paddle.w * 0.36, y: PADDLE_Y - 10, vy: -760 });
          s.lasers.push({ x: s.paddle.x + s.paddle.w * 0.36, y: PADDLE_Y - 10, vy: -760 });
          playSfx('laser', soundRef.current);
        }
      }

      // Lasers vs Bricks & Boss
      for (const lz of s.lasers) {
        lz.y += lz.vy * dt;
        if (s.boss && s.boss.hp > 0) {
          const bs = s.boss;
          if (Math.abs(lz.x - bs.x) < bs.w / 2 && Math.abs(lz.y - bs.y) < bs.h / 2) {
            damageBoss(s, 1, lz.x, lz.y);
            lz.y = -50;
            continue;
          }
        }
        for (const b of s.bricks) {
          if (!b.alive) continue;
          if (lz.x >= b.x && lz.x <= b.x + b.w && lz.y >= b.y && lz.y <= b.y + b.h) {
            if (b.kind !== 'steel') damageBrick(s, b);
            else burst(s, lz.x, lz.y, '#CBD5E1', '#64748B', 4, 90);
            lz.y = -50;
            break;
          }
        }
      }
      s.lasers = s.lasers.filter((lz) => lz.y > -20);

      // Boss update
      if (s.boss && s.boss.hp > 0) {
        const bs = s.boss;
        bs.x += bs.dir * bs.speed * dt;
        if (bs.x < 120) { bs.x = 120; bs.dir = 1; }
        if (bs.x > W - 120) { bs.x = W - 120; bs.dir = -1; }
        bs.y = 104 + Math.sin(s.time * 2.2) * 14;
        if (bs.flash > 0) bs.flash = Math.max(0, bs.flash - dt);

        bs.fireTimer -= dt;
        if (bs.fireTimer <= 0) {
          bs.fireTimer = bs.fireRate;
          s.enemyOrbs.push({ x: bs.x, y: bs.y + bs.h / 2, vy: 220 + s.lvl.sectorIdx * 24 });
        }
      }

      // Enemy Orbs
      for (const orb of s.enemyOrbs) {
        orb.y += orb.vy * dt;
        if (
          Math.abs(orb.x - s.paddle.x) < s.paddle.w / 2 + 8 &&
          Math.abs(orb.y - s.paddle.y) < 16
        ) {
          orb.y = H + 100;
          if (s.shieldTimer > 0) {
            s.shieldTimer = Math.max(0, s.shieldTimer - 3);
            s.floaters.push({ x: s.paddle.x, y: PADDLE_Y - 26, text: 'ORB BLOCKED!', color: '#A78BFA', life: 0.7 });
            burst(s, orb.x, PADDLE_Y - 8, '#A78BFA', '#FFFFFF', 14, 180);
            playSfx('hit', soundRef.current);
          } else {
            s.floaters.push({ x: s.paddle.x, y: PADDLE_Y - 26, text: 'HIT -1 LIFE!', color: '#FB7185', life: 0.85 });
            burst(s, orb.x, PADDLE_Y, '#F43F5E', '#FFFFFF', 18, 220);
            loseLife(s);
            if (s.phase !== 'playing') return;
          }
        }
      }
      s.enemyOrbs = s.enemyOrbs.filter((o) => o.y < H + 30);

      // Power-ups fall & magnet
      const magRange = 45 + (s.up.magnet - 1) * 55;
      for (const pw of s.powerups) {
        pw.y += pw.vy * dt;
        const dx = s.paddle.x - pw.x;
        const dy = s.paddle.y - pw.y;
        const d = Math.hypot(dx, dy);
        if (d < magRange && pw.y > 160) {
          pw.x += (dx / (d || 1)) * 280 * dt;
        }
        if (
          Math.abs(pw.x - s.paddle.x) < s.paddle.w / 2 + 16 &&
          Math.abs(pw.y - s.paddle.y) < 22
        ) {
          applyPowerup(s, pw.type);
          pw.y = H + 100;
        }
      }
      s.powerups = s.powerups.filter((pw) => pw.y < H + 30);

      // Balls physics
      const speedMult = s.slowTimer > 0 ? 0.68 : 1;
      for (const ball of s.balls) {
        if (ball.stuck) {
          ball.x = s.paddle.x;
          ball.y = PADDLE_Y - 18;
          continue;
        }

        ball.trail.push({ x: ball.x, y: ball.y });
        if (ball.trail.length > 10) ball.trail.shift();

        ball.x += ball.vx * speedMult * dt;
        ball.y += ball.vy * speedMult * dt;

        // Walls
        if (ball.x - BALL_R < 10) { ball.x = 10 + BALL_R; ball.vx = Math.abs(ball.vx); playSfx('bounce', soundRef.current); }
        if (ball.x + BALL_R > W - 10) { ball.x = W - 10 - BALL_R; ball.vx = -Math.abs(ball.vx); playSfx('bounce', soundRef.current); }
        if (ball.y - BALL_R < 10) { ball.y = 10 + BALL_R; ball.vy = Math.abs(ball.vy); playSfx('bounce', soundRef.current); }

        // Aegis Floor Shield
        if (s.shieldTimer > 0 && ball.y + BALL_R >= H - 14 && ball.vy > 0) {
          ball.y = H - 14 - BALL_R;
          ball.vy = -Math.abs(ball.vy);
          burst(s, ball.x, H - 14, '#A78BFA', '#22D3EE', 10, 140);
          playSfx('bounce', soundRef.current);
        }

        // Paddle collision
        if (
          ball.vy > 0 &&
          ball.y + BALL_R >= PADDLE_Y - s.paddle.h / 2 &&
          ball.y - BALL_R <= PADDLE_Y + s.paddle.h / 2 &&
          ball.x >= s.paddle.x - s.paddle.w / 2 - BALL_R &&
          ball.x <= s.paddle.x + s.paddle.w / 2 + BALL_R
        ) {
          const hit = Math.max(-1, Math.min(1, (ball.x - s.paddle.x) / (s.paddle.w / 2)));
          const angle = -Math.PI / 2 + hit * 1.12;
          ball.vx = Math.cos(angle) * ball.speed;
          ball.vy = Math.sin(angle) * ball.speed;
          ball.y = PADDLE_Y - s.paddle.h / 2 - BALL_R - 1;
          s.paddle.hitFlash = 0.14;
          s.combo = 1;
          burst(s, ball.x, PADDLE_Y - 8, s.paddleCfg.a, '#FFFFFF', 5, 95);
          playSfx('bounce', soundRef.current);
        }

        // Boss collision
        if (s.boss && s.boss.hp > 0) {
          const bs = s.boss;
          if (
            ball.x + BALL_R > bs.x - bs.w / 2 &&
            ball.x - BALL_R < bs.x + bs.w / 2 &&
            ball.y + BALL_R > bs.y - bs.h / 2 &&
            ball.y - BALL_R < bs.y + bs.h / 2
          ) {
            const ox = Math.min(ball.x + BALL_R - (bs.x - bs.w / 2), bs.x + bs.w / 2 - (ball.x - BALL_R));
            const oy = Math.min(ball.y + BALL_R - (bs.y - bs.h / 2), bs.y + bs.h / 2 - (ball.y - BALL_R));
            if (ox < oy) ball.vx = -ball.vx;
            else ball.vy = -ball.vy;
            damageBoss(s, 1, ball.x, ball.y);
          }
        }

        // Bricks collision
        for (const b of s.bricks) {
          if (!b.alive) continue;
          if (
            ball.x + BALL_R > b.x &&
            ball.x - BALL_R < b.x + b.w &&
            ball.y + BALL_R > b.y &&
            ball.y - BALL_R < b.y + b.h
          ) {
            const ox = Math.min(ball.x + BALL_R - b.x, b.x + b.w - (ball.x - BALL_R));
            const oy = Math.min(ball.y + BALL_R - b.y, b.y + b.h - (ball.y - BALL_R));
            if (ox < oy) ball.vx = -ball.vx;
            else ball.vy = -ball.vy;

            if (b.kind === 'steel') {
              burst(s, ball.x, ball.y, '#CBD5E1', '#94A3B8', 5, 100);
              playSfx('hit', soundRef.current, 1);
            } else {
              damageBrick(s, b);
            }
            break;
          }
        }
      }

      // Drop lost balls
      s.balls = s.balls.filter((b) => b.y - BALL_R < H + 20);
      if (s.balls.length === 0) {
        loseLife(s);
        if (s.phase !== 'playing') return;
      }

      // Particles & floaters
      for (const pt of s.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; }
      s.particles = s.particles.filter((pt) => pt.life > 0);
      for (const fl of s.floaters) { fl.y -= 34 * dt; fl.life -= dt; }
      s.floaters = s.floaters.filter((fl) => fl.life > 0);

      // Check victory / endless next wave
      const rem = s.bricks.filter((b) => b.alive && b.kind !== 'steel').length;
      const bossAlive = s.boss && s.boss.hp > 0;
      if (rem === 0 && !bossAlive) {
        if (s.endless) {
          const nextWave = s.wave + 1;
          s.wave = nextWave;
          const prevSave = loadSave();
          const bonus = Math.round((45 + nextWave * 10) * s.gemMult);
          writeSave({ ...prevSave, gems: prevSave.gems + bonus, endlessBest: Math.max(prevSave.endlessBest || 0, s.score) });
          s.lvl = {
            ...s.lvl,
            name: `Endless Wave ${nextWave}`,
            sectorIdx: (nextWave - 1) % SECTORS.length,
            accent: SECTORS[(nextWave - 1) % SECTORS.length].accent,
            ballSpeed: Math.min(560, 360 + nextWave * 16),
          };
          s.sector = SECTORS[s.lvl.sectorIdx];
          s.bricks = parseGrid(buildEndlessGrid(nextWave), s.lvl.accent);
          s.boss = nextWave % 3 === 0 ? { x: W / 2, y: 112, w: 124, h: 48, dir: 1, hp: 12 + nextWave * 3, maxHp: 12 + nextWave * 3, color: '#F472B6', name: `Wave ${nextWave} Sovereign`, speed: 100 + nextWave * 12, fireRate: Math.max(1.2, 2.3 - nextWave * 0.08), fireTimer: 2, flash: 0, hitsSinceDrop: 0 } : null;
          s.balls = [makeBall(s.paddle.x, PADDLE_Y - 18, s.lvl.ballSpeed, -Math.PI / 2 + 0.35, true)];
          s.floaters.push({ x: W / 2, y: H / 2, text: `WAVE ${nextWave}! +${bonus} GEMS`, color: '#FDE047', life: 1.4 });
          playSfx('win', soundRef.current);
        } else {
          commitOutcome(true);
        }
      }

      hudTimer += dt;
      if (hudTimer > 0.08) {
        hudTimer = 0;
        setHud({
          name: s.lvl.name,
          score: s.score,
          lives: s.lives,
          combo: s.combo,
          bossHp: s.boss?.hp || 0,
          bossMax: s.boss?.maxHp || 0,
          bossName: s.boss?.name || '',
          laser: Math.ceil(s.laserTimer),
          shield: Math.ceil(s.shieldTimer),
          wide: Math.ceil(s.wideTimer),
          slow: Math.ceil(s.slowTimer),
          stuck: s.balls.some((b) => b.stuck),
          remaining: rem,
          charge: Math.floor(s.charge),
        });
      }
    };

    const draw = () => {
      const s = stateRef.current;
      ctx.save();
      if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);

      // Vault gradient background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, s.sector.top);
      bg.addColorStop(1, s.sector.bot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle prism grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Ambient twinkling stars
      for (const st of s.stars) {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + Math.sin(s.time * 2.5 + st.p) * 0.28})`;
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
      }

      // Arena border rails
      ctx.strokeStyle = s.sector.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, W - 16, H - 12);
      ctx.globalAlpha = 1;

      // Aegis Floor Shield
      if (s.shieldTimer > 0) {
        ctx.save();
        ctx.shadowColor = '#A78BFA';
        ctx.shadowBlur = 16;
        ctx.strokeStyle = '#C4B5FD';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(10, H - 14);
        ctx.lineTo(W - 10, H - 14);
        ctx.stroke();
        ctx.restore();
      }

      // Bricks with crystal bevels
      for (const b of s.bricks) {
        if (!b.alive) continue;
        ctx.save();
        if (b.kind === 'steel') {
          const sg = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
          sg.addColorStop(0, '#64748B');
          sg.addColorStop(1, '#334155');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 6); ctx.fill();
          ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = '#94A3B8';
          ctx.beginPath(); ctx.arc(b.x + 8, b.y + b.h / 2, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(b.x + b.w - 8, b.y + b.h / 2, 2.2, 0, Math.PI * 2); ctx.fill();
        } else if (b.kind === 'nova') {
          const pulse = 0.75 + Math.sin(s.time * 7 + b.c) * 0.25;
          ctx.shadowColor = '#FBBF24'; ctx.shadowBlur = 14 * pulse;
          const ng = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
          ng.addColorStop(0, '#FDE047'); ng.addColorStop(1, '#F97316');
          ctx.fillStyle = ng;
          ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 6); ctx.fill();
          ctx.fillStyle = '#FFFBEB';
          ctx.font = 'bold 11px Orbitron, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('★', b.x + b.w / 2, b.y + b.h / 2 + 1);
        } else {
          const [c1, c2] = HP_COLORS[b.hp] || ['#22D3EE', '#0891B2'];
          const bg2 = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
          bg2.addColorStop(0, c1);
          bg2.addColorStop(1, c2);
          ctx.fillStyle = bg2;
          ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 6); ctx.fill();
          // Top specular bevel
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.beginPath(); ctx.roundRect(b.x + 3, b.y + 3, b.w - 6, 7, 3); ctx.fill();
          // Damage crack
          if (b.hp < b.maxHp) {
            ctx.strokeStyle = 'rgba(5,7,18,0.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(b.x + b.w * 0.3, b.y + 3);
            ctx.lineTo(b.x + b.w * 0.52, b.y + b.h * 0.55);
            ctx.lineTo(b.x + b.w * 0.72, b.y + b.h - 4);
            ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 6); ctx.stroke();
        }
        ctx.restore();
      }

      // Prism Boss Core
      if (s.boss && s.boss.hp > 0) {
        const bs = s.boss;
        ctx.save();
        ctx.translate(bs.x, bs.y);
        ctx.shadowColor = bs.flash > 0 ? '#FFFFFF' : bs.color;
        ctx.shadowBlur = 24;
        // Orbiting shield ring
        ctx.save();
        ctx.rotate(s.time * 1.8);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.ellipse(0, 0, bs.w * 0.62, bs.h * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Hex prism hull
        ctx.fillStyle = bs.flash > 0 ? '#FFFFFF' : '#0D1326';
        ctx.strokeStyle = bs.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-bs.w / 2 + 16, -bs.h / 2);
        ctx.lineTo(bs.w / 2 - 16, -bs.h / 2);
        ctx.lineTo(bs.w / 2, 0);
        ctx.lineTo(bs.w / 2 - 16, bs.h / 2);
        ctx.lineTo(-bs.w / 2 + 16, bs.h / 2);
        ctx.lineTo(-bs.w / 2, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Glowing eye crystal
        ctx.fillStyle = bs.color;
        ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(18, 0); ctx.lineTo(0, 14); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Enemy plasma orbs
      for (const orb of s.enemyOrbs) {
        ctx.save();
        ctx.shadowColor = '#F43F5E'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#FB7185';
        ctx.beginPath(); ctx.arc(orb.x, orb.y, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath(); ctx.arc(orb.x, orb.y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Lasers
      for (const lz of s.lasers) {
        ctx.save();
        ctx.shadowColor = '#F472B6'; ctx.shadowBlur = 12;
        ctx.fillStyle = '#F9A8D4';
        ctx.fillRect(lz.x - 2.5, lz.y - 12, 5, 22);
        ctx.restore();
      }

      // Falling power-up capsules
      for (const pw of s.powerups) {
        const meta = POW_META[pw.type];
        ctx.save();
        ctx.shadowColor = meta.bg; ctx.shadowBlur = 10;
        ctx.fillStyle = meta.bg;
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(pw.x - 20, pw.y - 11, 40, 22, 11); ctx.fill(); ctx.stroke();
        ctx.fillStyle = meta.fg;
        ctx.font = 'bold 11px Orbitron, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(meta.tag, pw.x, pw.y + 1);
        ctx.restore();
      }

      // Particles
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Balls + Trails
      for (const ball of s.balls) {
        ball.trail.forEach((tr, i) => {
          const alpha = (i / ball.trail.length) * 0.45;
          const col = s.trailCfg.id === 'rainbow_prism'
            ? `hsla(${(s.time * 240 + i * 28) % 360}, 95%, 70%, ${alpha})`
            : s.trailCfg.color;
          ctx.globalAlpha = s.trailCfg.id === 'rainbow_prism' ? 1 : alpha;
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(tr.x, tr.y, BALL_R * (i / ball.trail.length) * 0.85, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;

        ctx.save();
        ctx.shadowColor = s.trailCfg.glow; ctx.shadowBlur = 14;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = s.trailCfg.color;
        ctx.beginPath(); ctx.arc(ball.x, ball.y, BALL_R * 0.52, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Paddle
      const p = s.paddle;
      ctx.save();
      ctx.shadowColor = p.hitFlash > 0 ? '#FFFFFF' : s.paddleCfg.a;
      ctx.shadowBlur = 16;
      const pg = ctx.createLinearGradient(p.x - p.w / 2, p.y, p.x + p.w / 2, p.y);
      pg.addColorStop(0, s.paddleCfg.a);
      pg.addColorStop(1, s.paddleCfg.b);
      ctx.fillStyle = p.hitFlash > 0 ? '#FFFFFF' : pg;
      ctx.beginPath(); ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.roundRect(p.x - p.w / 2 + 8, p.y - p.h / 2 + 2.5, p.w - 16, 4.5, 2); ctx.fill();
      // Laser cannon tips
      if (s.laserTimer > 0) {
        ctx.fillStyle = '#F472B6';
        ctx.fillRect(p.x - p.w * 0.36 - 4, p.y - p.h / 2 - 7, 8, 9);
        ctx.fillRect(p.x + p.w * 0.36 - 4, p.y - p.h / 2 - 7, 8, 9);
      }
      ctx.restore();

      // Floating Prism Nova Beam visual
      if (s.novaBeam > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, s.novaBeam * 2.6);
        ctx.shadowColor = '#22D3EE'; ctx.shadowBlur = 24;
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(s.novaBeamX - 36, 10, 72, PADDLE_Y - 16);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(s.novaBeamX - 14, 10, 28, PADDLE_Y - 16);
        ctx.restore();
      }

      // Floating callouts
      for (const fl of s.floaters) {
        ctx.globalAlpha = Math.max(0, fl.life);
        ctx.font = 'bold 14px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, fl.x, fl.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    const tick = (now) => {
      if (!lastRef.current) lastRef.current = now;
      const dt = Math.min(0.033, (now - lastRef.current) / 1000);
      lastRef.current = now;
      update(dt);
      draw();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [uiPhase, commitOutcome]);

  const movePaddleToClientX = (clientX) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    const s = stateRef.current;
    s.paddle.x = Math.max(s.paddle.w / 2 + 8, Math.min(W - s.paddle.w / 2 - 8, x));
  };

  return (
    <div
      ref={shellRef}
      className={
        isFs
          ? 'fixed inset-0 z-50 bg-vault flex flex-col p-2 sm:p-3 gap-2 overflow-hidden'
          : 'mx-auto max-w-[1320px] px-3 sm:px-4 py-4 space-y-3'
      }
    >
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-card px-4 py-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="pb-title text-sm font-bold pb-grad">{hud.name}</div>
          {hud.combo > 1 && (
            <span className="rounded-lg bg-amber-950/70 border border-amberfx/40 px-2 py-0.5 text-xs font-bold text-amberfx">
              {hud.combo}×
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-lg bg-vault border border-edge px-2.5 py-1 text-white">{hud.score.toLocaleString()}</span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-rose-950/70 border border-rose-500/40 px-2.5 py-1 text-rose-200">
            <Heart className="w-3 h-3 fill-current" /> {hud.lives}
          </span>
          <Link to="/levels" className="rounded-lg border border-edge bg-vault p-1.5 text-cyan-200 hover:border-cyanfx/60" title="All Levels">
            <Grid className="w-4 h-4" />
          </Link>
          <button type="button" onClick={toggleFs} className="rounded-lg border border-edge bg-vault p-1.5 text-cyan-200" aria-label="Fullscreen">
            {isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button type="button" onClick={togglePause} className="rounded-lg border border-edge bg-vault p-1.5 text-cyan-200" aria-label="Pause">
            <Pause className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setSoundOn((v) => !v)} className="rounded-lg border border-edge bg-vault p-1.5 text-cyan-200" aria-label="Sound">
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
        </div>
      </div>

      {/* Main Arena + Side Panel */}
      <div className={isFs ? 'flex-1 min-h-0 flex flex-col lg:flex-row gap-2' : 'flex flex-col lg:flex-row gap-3 items-stretch'}>
        {/* Canvas Arena */}
        <div
          className={`relative rounded-2xl border-2 border-cyanfx/40 overflow-hidden shadow-2xl bg-vault select-none touch-none flex-1 min-w-0 flex items-center justify-center ${isFs ? 'min-h-0' : ''}`}
          onMouseMove={(e) => movePaddleToClientX(e.clientX)}
          onMouseDown={(e) => {
            movePaddleToClientX(e.clientX);
            if (uiPhase === 'playing') launchStuckBalls();
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) { e.preventDefault(); movePaddleToClientX(e.touches[0].clientX); }
          }}
          onTouchStart={(e) => {
            if (e.touches[0]) movePaddleToClientX(e.touches[0].clientX);
            if (uiPhase === 'playing') launchStuckBalls();
          }}
        >
          <canvas ref={canvasRef} width={W} height={H} className={isFs ? 'max-w-full max-h-full w-auto h-auto object-contain block cursor-crosshair' : 'w-full h-auto block cursor-crosshair'} />

          {/* Boss HP bar */}
          {uiPhase === 'playing' && hud.bossMax > 0 && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-72 max-w-[76%] space-y-1 text-center">
              <div className="pb-title text-[10px] font-bold text-pink-200 tracking-widest uppercase">
                {hud.bossName} ({hud.bossHp}/{hud.bossMax})
              </div>
              <div className="h-2.5 rounded-full bg-vault/90 border border-prism/60 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-prism to-amberfx transition-all" style={{ width: `${(hud.bossHp / hud.bossMax) * 100}%` }} />
              </div>
            </div>
          )}

          {/* Idle Overlay */}
          {uiPhase === 'idle' && (
            <div className="absolute inset-0 bg-vault/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center space-y-4">
              <span className="rounded-full border border-cyanfx/45 bg-cyanfx/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-cyan-200">
                {endless ? 'Fullscreen Endless Mode' : `Fullscreen • Level ${stateRef.current.lvl.id} of 25`}
              </span>
              <h1 className="pb-title text-3xl sm:text-5xl font-extrabold pb-grad">{hud.name}</h1>
              <p className="max-w-md text-xs sm:text-sm text-slate-200">
                Move with <strong>← → Arrows / Mouse / Touch</strong>. Launch ball with <strong>WASD / Space / Click</strong>!
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => { enterFs(); setUiPhase('playing'); }} className="pb-btn px-9 py-3.5 text-base">
                  <Play className="w-5 h-5 fill-current" /> Play Fullscreen
                </button>
                <Link to="/levels" className="pb-ghost px-5 py-3.5 text-sm">
                  <Grid className="w-4 h-4" /> Select Level
                </Link>
              </div>
            </div>
          )}

          {/* Pause Overlay */}
          {uiPhase === 'paused' && (
            <div className="absolute inset-0 bg-vault/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <div className="pb-title text-3xl font-bold pb-grad">Paused</div>
              <div className="flex gap-3">
                <button type="button" onClick={togglePause} className="pb-btn px-7 py-3 text-sm">Resume</button>
                <button type="button" onClick={() => loadLevel(stateRef.current.lvl.id, endless, 1, true)} className="pb-ghost px-5 py-3 text-sm">
                  <RotateCcw className="w-4 h-4" /> Restart
                </button>
              </div>
            </div>
          )}

          {/* Win / Game Over Overlay */}
          {(uiPhase === 'win' || uiPhase === 'over') && result && (
            <div className="absolute inset-0 bg-vault/85 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="pb-card max-w-md w-full p-6 text-center space-y-4 border-cyanfx/50">
                {result.won ? (
                  <div className="flex justify-center gap-1.5">
                    {[1, 2, 3].map((n) => (
                      <Star key={n} className={`w-9 h-9 ${n <= result.stars ? 'text-amberfx fill-amberfx' : 'text-slate-600'}`} />
                    ))}
                  </div>
                ) : (
                  <Trophy className="w-11 h-11 mx-auto text-slate-400" />
                )}

                <div>
                  <h2 className="pb-title text-2xl font-bold pb-grad">
                    {result.won ? 'Stage Cleared!' : 'Vault Breach'}
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Score: <strong>{result.score.toLocaleString()}</strong> • {result.endless ? `Reached Wave ${result.wave}` : `Level ${result.levelId}`}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-cyanfx/40 bg-cyanfx/10 px-4 py-1.5 text-xs font-bold text-cyan-200">
                  <Sparkles className="w-4 h-4 text-amberfx" /> +{result.earnedGems} Prism Gems ({result.totalGems} total)
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {result.won && result.hasNext ? (
                    <button
                      type="button"
                      onClick={() => {
                        const nextId = result.levelId + 1;
                        setParams({ level: String(nextId) });
                        loadLevel(nextId, false, 1, true);
                      }}
                      className="pb-btn px-6 py-2.5 text-xs"
                    >
                      Level {result.levelId + 1} <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => loadLevel(result.levelId, result.endless, 1, true)}
                      className="pb-btn px-6 py-2.5 text-xs"
                    >
                      <RotateCcw className="w-4 h-4" /> Play Again
                    </button>
                  )}
                  <Link to="/lab" className="pb-ghost px-4 py-2.5 text-xs">
                    <Wrench className="w-4 h-4" /> Prism Lab
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Side Status & Control Rail (outside canvas!) */}
        <aside className="pb-card p-3 lg:w-52 shrink-0 flex flex-row lg:flex-col justify-between gap-2.5">
          <div className="flex flex-col gap-2 w-full">
            <div className="hidden lg:block text-[10px] font-bold uppercase tracking-widest text-cyan-300 px-1">Prism Skills</div>

            <div>
              <div className="flex justify-between text-[10px] font-bold text-cyan-200 mb-1">
                <span>Charge</span><span>{hud.charge}%</span>
              </div>
              <div className="h-2 rounded-full bg-vault border border-edge overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyanfx via-violetfx to-prism transition-all" style={{ width: `${hud.charge}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-1 gap-1.5">
              <button type="button" onClick={launchStuckBalls} disabled={uiPhase !== 'playing' || !hud.stuck} className={`rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${uiPhase === 'playing' && hud.stuck ? 'border-cyanfx bg-cyanfx/20 text-white' : 'border-edge bg-vault text-slate-500'}`}>
                <div className="font-mono text-[10px] text-cyan-300">[A / Space]</div>
                <div className="text-[11px]">{hud.stuck ? 'Launch' : 'In Play'}</div>
              </button>
              <button type="button" onClick={castEmergencyShield} disabled={uiPhase !== 'playing' || hud.charge < 50} className={`rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${uiPhase === 'playing' && hud.charge >= 50 ? 'border-violetfx bg-violetfx/20 text-white' : 'border-edge bg-vault text-slate-500'}`}>
                <div className="font-mono text-[10px] text-violet-300">[D] 50%</div>
                <div className="text-[11px]">Aegis Floor</div>
              </button>
              <button type="button" onClick={castNovaBeam} disabled={uiPhase !== 'playing' || hud.charge < 100} className={`rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${uiPhase === 'playing' && hud.charge >= 100 ? 'border-prism bg-prism/25 text-white animate-pulse' : 'border-edge bg-vault text-slate-500'}`}>
                <div className="font-mono text-[10px] text-pink-300">[W] 100%</div>
                <div className="text-[11px]">Nova Beam</div>
              </button>
            </div>

            <div className="flex flex-wrap gap-1 text-[10px] font-bold">
              {hud.laser > 0 && <span className="rounded-lg bg-pink-950/80 border border-prism/50 px-2 py-0.5 text-pink-200">Laser {hud.laser}s</span>}
              {hud.shield > 0 && <span className="rounded-lg bg-violet-950/80 border border-violetfx/50 px-2 py-0.5 text-violet-200">Shield {hud.shield}s</span>}
              {hud.wide > 0 && <span className="rounded-lg bg-emerald-950/80 border border-emeraldfx/50 px-2 py-0.5 text-emerald-200">Wide {hud.wide}s</span>}
              {hud.slow > 0 && <span className="rounded-lg bg-amber-950/80 border border-amberfx/50 px-2 py-0.5 text-amber-200">Slow {hud.slow}s</span>}
            </div>
          </div>

          <div className="hidden lg:block border-t border-edge/70 pt-2.5 space-y-1 text-[10px] text-slate-400">
            <div className="font-bold uppercase tracking-widest text-slate-300">Controls</div>
            <div><strong className="text-white">← →</strong> Move Paddle</div>
            <div><strong className="text-white">W</strong> Nova Beam • <strong className="text-white">D</strong> Shield</div>
            <div><strong className="text-white">F</strong> Fullscreen • <strong className="text-white">P</strong> Pause</div>
            <div className="pt-1 text-cyan-300">Bricks left: {hud.remaining}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
