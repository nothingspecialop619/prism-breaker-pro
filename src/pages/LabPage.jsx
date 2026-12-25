import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Wrench, Check, Lock, Zap, Shield, Magnet, TrendingUp, Target, Sparkles } from 'lucide-react';
import { PADDLES, BALL_TRAILS, UPGRADES, DAILY_MISSIONS } from '../lib/gameData';
import { loadSave, writeSave, upgradeCost } from '../lib/storage';
import { playSfx } from '../lib/sound';

const UP_ICON = { laser: Zap, shield: Shield, magnet: Magnet, gems: TrendingUp };

export function LabPage() {
  const [save, setSave] = useState(() => loadSave());
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2200);
  };

  const persist = (next) => {
    writeSave(next);
    setSave(next);
  };

  const buyUpgrade = (up) => {
    const level = save.upgrades?.[up.id] || 1;
    if (level >= up.max) return;
    const cost = upgradeCost(up.baseCost, level);
    if (save.gems < cost) {
      flash(`Need ${cost - save.gems} more Prism Gems`);
      return;
    }
    persist({ ...save, gems: save.gems - cost, upgrades: { ...save.upgrades, [up.id]: level + 1 } });
    playSfx('powerup', true);
    flash(`${up.name} upgraded to Rank ${level + 1}!`);
  };

  const handlePaddle = (pad) => {
    const owned = (save.unlockedPaddles || ['prism_mk1']).includes(pad.id);
    if (owned) {
      persist({ ...save, selectedPaddle: pad.id });
      playSfx('bounce', true);
      flash(`${pad.name} equipped!`);
      return;
    }
    if (save.gems < pad.cost) {
      flash(`Need ${pad.cost - save.gems} more Gems`);
      return;
    }
    persist({
      ...save,
      gems: save.gems - pad.cost,
      unlockedPaddles: [...(save.unlockedPaddles || ['prism_mk1']), pad.id],
      selectedPaddle: pad.id,
    });
    playSfx('bossKill', true);
    flash(`${pad.name} unlocked & equipped!`);
  };

  const handleTrail = (tr) => {
    const owned = (save.unlockedTrails || ['ice_spark']).includes(tr.id);
    if (owned) {
      persist({ ...save, selectedTrail: tr.id });
      playSfx('bounce', true);
      flash(`${tr.name} trail equipped!`);
      return;
    }
    if (save.gems < tr.cost) {
      flash(`Need ${tr.cost - save.gems} more Gems`);
      return;
    }
    persist({
      ...save,
      gems: save.gems - tr.cost,
      unlockedTrails: [...(save.unlockedTrails || ['ice_spark']), tr.id],
      selectedTrail: tr.id,
    });
    playSfx('powerup', true);
    flash(`${tr.name} trail unlocked!`);
  };

  const claimMission = (m) => {
    if ((save.claimedMissions || []).includes(m.id)) return;
    if ((save[m.metric] || 0) < m.target) return;
    persist({
      ...save,
      gems: save.gems + m.reward,
      claimedMissions: [...(save.claimedMissions || []), m.id],
    });
    playSfx('win', true);
    flash(`Claimed +${m.reward} Prism Gems!`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-10">
      <div className="pb-card p-6 border-cyanfx/40 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
            <Wrench className="w-3.5 h-3.5" /> Free Upgrade Lab
          </div>
          <h1 className="pb-title text-2xl sm:text-3xl font-extrabold pb-grad mt-1">Prism Lab</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Spend earned Prism Gems on permanent upgrades, custom paddles, and animated ball trails. Zero real money.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-cyanfx/45 bg-cyan-950/50 px-4 py-2.5 text-center">
            <div className="text-[10px] uppercase tracking-wider text-cyan-300">Available Gems</div>
            <div className="pb-title text-xl font-extrabold text-white">◆ {save.gems}</div>
          </div>
          <Link to="/play" className="pb-btn px-6 py-3 text-sm">
            <Play className="w-4 h-4 fill-current" /> Play Stage
          </Link>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full border border-cyanfx/60 bg-vault/95 px-5 py-2.5 text-xs font-bold text-cyan-100 shadow-2xl">
          {toast}
        </div>
      )}

      {/* Daily Missions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="pb-title text-xl font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-amberfx" /> Daily Challenges
          </h2>
          <span className="text-[11px] text-slate-400">Resets automatically each day (UTC)</span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {DAILY_MISSIONS.map((m) => {
            const prog = Math.min(m.target, save[m.metric] || 0);
            const pct = Math.round((prog / m.target) * 100);
            const claimed = (save.claimedMissions || []).includes(m.id);
            const ready = prog >= m.target && !claimed;

            return (
              <div key={m.id} className={`pb-card p-5 space-y-3 ${ready ? 'border-amberfx/60' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-semibold text-white">{m.label}</div>
                  <span className="shrink-0 rounded-lg bg-amber-950/70 border border-amberfx/40 px-2 py-0.5 text-[11px] font-bold text-amberfx">
                    +◆{m.reward}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-2 rounded-full bg-vault border border-edge overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyanfx to-prism transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>{prog} / {m.target}</span>
                    <span>{pct}%</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => claimMission(m)}
                  className={`w-full rounded-xl py-2 text-xs font-bold transition ${
                    claimed
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : ready
                        ? 'pb-btn'
                        : 'bg-vault border border-edge text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {claimed ? '✓ Claimed Today' : ready ? 'Claim Reward' : 'In Progress'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upgrades */}
      <section className="space-y-4">
        <h2 className="pb-title text-xl font-bold text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-cyan-300" /> Permanent Upgrades
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {UPGRADES.map((up) => {
            const Icon = UP_ICON[up.id] || Zap;
            const lvl = save.upgrades?.[up.id] || 1;
            const maxed = lvl >= up.max;
            const cost = upgradeCost(up.baseCost, lvl);
            const canBuy = !maxed && save.gems >= cost;

            return (
              <div key={up.id} className="pb-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-vault border border-edge flex items-center justify-center text-cyan-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="pb-title text-xs font-bold text-cyan-200">LV {lvl}/{up.max}</span>
                  </div>
                  <h3 className="pb-title text-sm font-bold text-white">{up.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{up.desc}</p>
                  <div className="flex gap-1 pt-1">
                    {Array.from({ length: up.max }).map((_, i) => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full ${i < lvl ? 'bg-cyanfx' : 'bg-vault border border-edge'}`} />
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={maxed || !canBuy}
                  onClick={() => buyUpgrade(up)}
                  className={`w-full rounded-xl py-2.5 text-xs font-bold transition ${
                    maxed
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : canBuy
                        ? 'pb-btn'
                        : 'bg-vault border border-edge text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {maxed ? 'MAX RANK' : `Upgrade • ◆ ${cost}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Paddles */}
      <section className="space-y-4">
        <h2 className="pb-title text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-prism" /> Prism Paddles
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PADDLES.map((pad) => {
            const owned = (save.unlockedPaddles || ['prism_mk1']).includes(pad.id);
            const active = save.selectedPaddle === pad.id;
            const canBuy = save.gems >= pad.cost;
            return (
              <div key={pad.id} className={`pb-card p-5 space-y-4 ${active ? 'border-cyanfx' : ''}`}>
                <div className="rounded-xl border border-edge bg-vault/90 h-24 flex items-center justify-center relative">
                  {active && (
                    <span className="absolute top-2 right-2 rounded-full bg-cyanfx/20 border border-cyanfx/50 px-2 py-0.5 text-[9px] font-bold text-cyan-200">
                      EQUIPPED
                    </span>
                  )}
                  <div
                    className="h-4 rounded-full shadow-lg border border-white/40"
                    style={{ width: `${Math.min(100, pad.width * 0.72)}%`, background: `linear-gradient(90deg, ${pad.a}, ${pad.b})` }}
                  />
                </div>
                <div>
                  <h3 className="pb-title text-sm font-bold text-white">{pad.name}</h3>
                  <p className="text-[11px] text-cyan-300 mt-1">{pad.perk}</p>
                </div>
                <button
                  type="button"
                  disabled={active || (!owned && !canBuy)}
                  onClick={() => handlePaddle(pad)}
                  className={`w-full rounded-xl py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                    active
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : owned
                        ? 'pb-ghost'
                        : canBuy
                          ? 'pb-btn'
                          : 'bg-vault border border-edge text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {active ? <><Check className="w-3.5 h-3.5" /> Equipped</> : owned ? 'Equip' : <><Lock className="w-3.5 h-3.5" /> ◆ {pad.cost}</>}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ball Trails */}
      <section className="space-y-4">
        <h2 className="pb-title text-xl font-bold text-white">Ball Trails</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BALL_TRAILS.map((tr) => {
            const owned = (save.unlockedTrails || ['ice_spark']).includes(tr.id);
            const active = save.selectedTrail === tr.id;
            const canBuy = save.gems >= tr.cost;
            return (
              <div key={tr.id} className={`pb-card p-4 flex items-center justify-between gap-3 ${active ? 'border-cyanfx' : ''}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="h-9 w-9 rounded-full shrink-0 border-2 border-white/60"
                    style={{
                      background: tr.id === 'rainbow_prism'
                        ? 'conic-gradient(#22D3EE, #A78BFA, #F472B6, #FBBF24, #34D399, #22D3EE)'
                        : tr.color,
                      boxShadow: `0 0 12px ${tr.glow}`,
                    }}
                  />
                  <div className="min-w-0">
                    <div className="pb-title text-xs font-bold text-white truncate">{tr.name}</div>
                    <div className="text-[11px] text-slate-400">{owned ? (active ? 'Active' : 'Unlocked') : `◆ ${tr.cost}`}</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={active || (!owned && !canBuy)}
                  onClick={() => handleTrail(tr)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                    active
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : owned
                        ? 'pb-ghost py-1.5 px-3 text-[11px]'
                        : canBuy
                          ? 'pb-btn py-1.5 px-3 text-[11px]'
                          : 'bg-vault border border-edge text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {active ? 'Active' : owned ? 'Equip' : 'Unlock'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
