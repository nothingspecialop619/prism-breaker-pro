import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Play, Grid, Wrench, BookOpen, Star, Trophy, Sparkles, Crosshair, Zap, Infinity as InfinityIcon, ChevronRight, Flame } from 'lucide-react';
import { SECTORS, POWERUPS, DAILY_MISSIONS } from '../lib/gameData';
import { loadSave, totalStars } from '../lib/storage';

const FAQS = [
  { q: 'How many levels are in Prism Breaker Pro?', a: 'There are 25 handcrafted campaign levels split across 5 themed Sectors—with a unique Prism Boss Core every 5th stage—plus an infinite Endless Survival mode.' },
  { q: 'Is everything really free with no login?', a: 'Yes. Every paddle, ball trail, and Prism Lab upgrade is earned 100% free using Prism Gems from clearing levels and daily challenges. Progress auto-saves in your browser.' },
  { q: 'How do Nova Bricks work?', a: 'Golden Nova Bricks (★) trigger a 3×3 explosive chain reaction, shattering surrounding reinforced and armored crystals and guaranteeing a falling power-up capsule.' },
  { q: 'Can I play on phone or tablet?', a: 'Yes. Drag your finger left or right anywhere across the playfield to steer your paddle and tap to launch balls. Aegis Floor and Power-Up Magnet make mobile play super smooth.' },
];

export function HomePage() {
  const save = useMemo(() => loadSave(), []);
  const stars = totalStars(save);
  const readyMissions = DAILY_MISSIONS.filter(
    (m) => (save[m.metric] || 0) >= m.target && !(save.claimedMissions || []).includes(m.id)
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-cyanfx/35 bg-slab/85 p-6 sm:p-10 lg:p-14 shadow-2xl">
        <div className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-prism/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-cyanfx/20 blur-3xl" />

        <div className="relative grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyanfx/40 bg-cyanfx/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-cyan-200">
              <Flame className="w-3.5 h-3.5 text-amberfx" /> 25 Levels • 5 Prism Bosses • Endless Mode
            </div>
            <h1 className="pb-title text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight">
              <span className="pb-grad">PRISM BREAKER</span>
              <span className="block text-xl sm:text-2xl text-slate-200 mt-2 tracking-[0.26em]">PRO EDITION</span>
            </h1>
            <p className="max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Shatter beveled crystal vaults across <strong>5 themed Sectors</strong>, detonate chain-reacting <strong>Nova Bricks</strong>, duel rotating <strong>Prism Boss Cores</strong>, and upgrade your paddle with twin plasma lasers and Aegis shields.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/play" className="pb-btn px-8 py-3.5 text-sm sm:text-base">
                <Play className="w-4 h-4 fill-current" /> Play Stage {save.highestLevel || 1}
              </Link>
              <Link to="/levels" className="pb-ghost px-6 py-3.5 text-sm">
                <Grid className="w-4 h-4" /> 25 Levels
              </Link>
              <Link to="/play?mode=endless" className="inline-flex items-center gap-1.5 rounded-xl border border-prism/45 bg-pink-950/35 px-5 py-3.5 text-sm font-semibold text-pink-200 hover:bg-pink-900/45 transition">
                <InfinityIcon className="w-4 h-4" /> Endless
              </Link>
            </div>
          </div>

          {/* Live Vault Progress Card */}
          <div className="lg:col-span-5">
            <div className="pb-card border-cyanfx/40 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="pb-title text-xs uppercase tracking-widest text-cyan-300">Vault Telemetry</span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                  Auto-Saved Locally
                </span>
              </div>

              <div className="rounded-2xl border border-edge bg-vault/85 p-4 flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400">Campaign Stars</div>
                  <div className="pb-title text-2xl font-extrabold text-amberfx mt-1 flex items-center gap-1.5">
                    <Star className="w-6 h-6 fill-amberfx" /> {stars} / 75
                  </div>
                  <div className="text-xs text-slate-400 mt-1">Highest unlocked: Level {save.highestLevel || 1}</div>
                </div>
                <img src="/logo.svg" alt="Prism emblem" className="w-16 h-16 shrink-0" />
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-cyanfx/35 bg-cyan-950/30 p-3">
                  <div className="text-[10px] uppercase text-cyan-300">Gems</div>
                  <div className="pb-title text-base sm:text-lg font-bold text-white mt-0.5">◆ {save.gems}</div>
                </div>
                <div className="rounded-xl border border-edge bg-vault/70 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Best Score</div>
                  <div className="pb-title text-sm sm:text-base font-bold text-white mt-1">{(save.bestScore || 0).toLocaleString()}</div>
                </div>
                <div className="rounded-xl border border-prism/35 bg-pink-950/25 p-3">
                  <div className="text-[10px] uppercase text-pink-300">Bosses</div>
                  <div className="pb-title text-base sm:text-lg font-bold text-pink-200 mt-0.5">{save.bossesBeaten || 0}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-edge/70">
                <Link to="/lab" className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 hover:text-white">
                  <Wrench className="w-3.5 h-3.5" /> Open Prism Lab
                  {readyMissions > 0 && (
                    <span className="rounded-full bg-amberfx px-1.5 py-0.5 text-[10px] font-extrabold text-vault">
                      {readyMissions}
                    </span>
                  )}
                </Link>
                <Link to="/guide" className="inline-flex items-center gap-0.5 text-slate-300 hover:text-white">
                  Guide <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Sectors */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="pb-title text-xs uppercase tracking-[0.22em] text-cyan-300">Handcrafted Progression</div>
            <h2 className="pb-title text-2xl sm:text-3xl font-bold text-white mt-1">5 Prism Sectors &amp; Boss Cores</h2>
          </div>
          <Link to="/levels" className="text-xs font-semibold text-cyan-300 hover:text-white inline-flex items-center gap-1">
            View All 25 Levels <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SECTORS.map((sec) => (
            <Link
              key={sec.id}
              to={`/levels#sector-${sec.id}`}
              className="rounded-2xl border border-edge overflow-hidden shadow-lg hover:-translate-y-0.5 transition flex flex-col"
              style={{ background: `linear-gradient(165deg, ${sec.top} 0%, ${sec.bot} 100%)` }}
            >
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-vault/70 border border-white/15 px-2.5 py-0.5 text-[10px] font-bold text-slate-200">
                    {sec.range}
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: sec.accent, boxShadow: `0 0 10px ${sec.accent}` }} />
                </div>
                <div>
                  <h3 className="pb-title text-sm font-bold text-white">{sec.name}</h3>
                  <p className="text-[11px] text-slate-300/85 mt-1 leading-relaxed">{sec.desc}</p>
                </div>
                <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-pink-200">
                  <Crosshair className="w-3 h-3" /> {sec.boss}
                </div>
              </div>
              <div className="h-1.5 w-full" style={{ backgroundColor: sec.accent }} />
            </Link>
          ))}
        </div>
      </section>

      {/* Power-Ups */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="pb-title text-xs uppercase tracking-[0.22em] text-prism">Tactical Arsenal</div>
            <h2 className="pb-title text-2xl sm:text-3xl font-bold text-white mt-1">6 Power-Up Capsules</h2>
          </div>
          <Link to="/guide" className="text-xs font-semibold text-cyan-300 hover:text-white inline-flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> Full Strategy Guide
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {POWERUPS.map((pw) => (
            <div key={pw.type} className="pb-card p-5 flex items-start gap-4">
              <div
                className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center font-bold text-xs text-vault shadow-lg"
                style={{ backgroundColor: pw.color }}
              >
                {pw.type === 'MULTI' ? '×3' : pw.type === 'LASER' ? 'LZ' : pw.type === 'WIDE' ? '↔' : pw.type === 'SHIELD' ? 'SH' : pw.type === 'SLOW' ? 'SL' : '+1'}
              </div>
              <div>
                <h3 className="pb-title text-sm font-bold text-white">{pw.label}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{pw.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lab + Endless split */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="pb-card border-cyanfx/35 p-6 sm:p-7 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
            <Zap className="w-3.5 h-3.5" /> Free Progression
          </div>
          <h2 className="pb-title text-2xl font-bold text-white">Prism Lab &amp; Custom Paddles</h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Upgrade Laser Battery, Aegis Floor duration, Power-Up Magnet, and Gem Amplifier up to Rank 5—plus unlock 4 unique paddles including <strong>Apex Sovereign</strong> and the animated <strong>Rainbow Prism</strong> ball trail.
          </p>
          <div className="pt-2">
            <Link to="/lab" className="pb-btn px-6 py-2.5 text-xs sm:text-sm">
              <Sparkles className="w-4 h-4" /> Visit Prism Lab
            </Link>
          </div>
        </div>

        <div className="pb-card border-prism/35 p-6 sm:p-7 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-pink-300">
            <InfinityIcon className="w-3.5 h-3.5" /> Infinite High Scores
          </div>
          <h2 className="pb-title text-2xl font-bold text-white">Endless Survival Mode</h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Battle procedurally generated prism vaults with scaling armor bricks and a mini-boss Sovereign every 3rd wave. Your personal Endless Best: <strong>{(save.endlessBest || 0).toLocaleString()}</strong>.
          </p>
          <div className="pt-2">
            <Link to="/play?mode=endless" className="pb-ghost px-6 py-2.5 text-xs sm:text-sm border-prism/50 text-pink-200 hover:border-prism hover:bg-prism/10">
              <Play className="w-4 h-4 fill-current" /> Launch Endless Mode
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-5">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amberfx" />
          <h2 className="pb-title text-2xl font-bold text-white">Frequently Asked Questions</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {FAQS.map((item) => (
            <div key={item.q} className="pb-card p-5 space-y-2">
              <h3 className="text-sm font-semibold text-white">{item.q}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
