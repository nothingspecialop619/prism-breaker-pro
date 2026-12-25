import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Keyboard, Smartphone, Crosshair, Zap, Star, Wrench } from 'lucide-react';
import { POWERUPS } from '../lib/gameData';

const BRICKS = [
  { name: 'Crystal (1 HP)', color: 'from-cyan-400 to-cyan-600', desc: 'Standard single-hit crystal prism. Builds combo chains fast.' },
  { name: 'Reinforced (2 HP)', color: 'from-violet-400 to-violet-700', desc: 'Cracks on first impact—two hits to shatter cleanly.' },
  { name: 'Armored (3 HP)', color: 'from-pink-400 to-rose-700', desc: 'Heavy defensive block. Worth triple base points and best cleared with Nova chains or Lasers.' },
  { name: 'Nova Brick (★)', color: 'from-yellow-300 to-orange-500', desc: 'Explodes in a 3×3 blast radius, triggers chain reactions, and always drops a Power-Up!' },
  { name: 'Steel Pillar', color: 'from-slate-400 to-slate-700', desc: 'Indestructible blocker. Use smart angles to bank balls behind steel rows.' },
];

export function GuidePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12 space-y-10">
      <div className="pb-card p-6 sm:p-8 border-cyanfx/40 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="pb-title text-[11px] uppercase tracking-[0.22em] text-cyan-300">Vault Strategy Manual</div>
          <h1 className="pb-title text-3xl sm:text-4xl font-extrabold pb-grad">Player Guide</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Learn angle control, Nova chain setups, Boss Core counters, and the fastest upgrade path to earn all 75 campaign stars.
          </p>
        </div>
        <Link to="/play" className="pb-btn px-7 py-3 text-sm">
          <Play className="w-4 h-4 fill-current" /> Play Now
        </Link>
      </div>

      {/* Controls */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="pb-card p-6 space-y-3">
          <h2 className="pb-title text-base font-bold text-white flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-cyan-300" /> Desktop Controls
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
            <li>Move paddle smoothly with your <strong>Mouse</strong> or <kbd className="rounded bg-vault border border-edge px-2 py-0.5 text-cyan-200 font-mono">A</kbd> / <kbd className="rounded bg-vault border border-edge px-2 py-0.5 text-cyan-200 font-mono">D</kbd> / Arrow keys.</li>
            <li>Click or press <kbd className="rounded bg-vault border border-edge px-2 py-0.5 text-cyan-200 font-mono">Space</kbd> to launch the ball off your paddle.</li>
            <li>Press <kbd className="rounded bg-vault border border-edge px-2 py-0.5 text-cyan-200 font-mono">P</kbd> to pause or resume anytime.</li>
          </ul>
        </div>
        <div className="pb-card p-6 space-y-3">
          <h2 className="pb-title text-base font-bold text-white flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-prism" /> Mobile &amp; Tablet Controls
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
            <li>Slide your finger left or right anywhere inside the playfield arena to aim the paddle.</li>
            <li>Tap once to release the opening ball.</li>
            <li>Catching the paddle edges produces sharp diagonal shots—ideal for slipping behind Steel Pillars.</li>
          </ul>
        </div>
      </section>

      {/* Brick Types */}
      <section className="space-y-4">
        <h2 className="pb-title text-xl font-bold text-white">Crystal Brick Types</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BRICKS.map((b) => (
            <div key={b.name} className="pb-card p-5 space-y-3">
              <div className={`h-7 w-full rounded-lg bg-gradient-to-b ${b.color} border border-white/25`} />
              <h3 className="pb-title text-sm font-bold text-white">{b.name}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Boss Guide */}
      <section className="pb-card border-prism/40 p-6 sm:p-7 space-y-4">
        <h2 className="pb-title text-xl font-bold text-white flex items-center gap-2">
          <Crosshair className="w-5 h-5 text-prism" /> Defeating the 5 Prism Boss Cores
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Bosses guard <strong>Levels 5, 10, 15, 20, and 25</strong> (plus every 3rd wave in Endless Mode). They drift across the upper vault and drop crimson plasma orbs toward your paddle.
        </p>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border border-edge bg-vault/80 p-4 space-y-1">
            <div className="pb-title font-bold text-pink-200">1. Dodge or Block Orbs</div>
            <p className="text-slate-400">Touching a crimson orb costs 1 life—unless your Aegis Floor barrier is active, which blocks the hit!</p>
          </div>
          <div className="rounded-xl border border-edge bg-vault/80 p-4 space-y-1">
            <div className="pb-title font-bold text-cyan-200">2. Harvest Every 5th Hit</div>
            <p className="text-slate-400">Every 5 hits dealt to a Boss automatically drops a Power-Up capsule. Twin Laser melts boss HP fast!</p>
          </div>
          <div className="rounded-xl border border-edge bg-vault/80 p-4 space-y-1">
            <div className="pb-title font-bold text-amberfx">3. Combo Bonus Payout</div>
            <p className="text-slate-400">Multi-Ball lets you rack up 8× combo chains and shatter even the 36-HP Grand Sovereign for +360 bonus Gems.</p>
          </div>
        </div>
      </section>

      {/* Power-Ups Quick Table */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="pb-title text-xl font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amberfx" /> Power-Up Reference &amp; Best Upgrades
          </h2>
          <Link to="/lab" className="text-xs font-semibold text-cyan-300 hover:text-white inline-flex items-center gap-1">
            <Wrench className="w-3.5 h-3.5" /> Open Prism Lab
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {POWERUPS.map((pw) => (
            <div key={pw.type} className="rounded-xl border border-edge bg-slab/80 p-4 flex items-center gap-3">
              <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: pw.color }} />
              <div className="text-xs">
                <div className="font-bold text-white">{pw.label}</div>
                <div className="text-slate-400">{pw.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-amberfx/35 bg-amber-950/20 p-4 text-xs sm:text-sm text-amber-100 flex items-start gap-2.5">
          <Star className="w-4 h-4 text-amberfx fill-amberfx shrink-0 mt-0.5" />
          <span><strong>Best Upgrade Order:</strong> Gem Amplifier → LV 3 first for faster earnings, then Laser Battery (shreds bosses), Aegis Floor (saves multi-ball runs), and Solar Edge or Apex Sovereign paddle.</span>
        </div>
      </section>
    </div>
  );
}
