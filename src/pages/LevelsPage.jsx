import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, Lock, Crosshair, Infinity as InfinityIcon, Play } from 'lucide-react';
import { LEVELS, SECTORS } from '../lib/gameData';
import { loadSave, totalStars } from '../lib/storage';

export function LevelsPage() {
  const save = useMemo(() => loadSave(), []);
  const starsTotal = totalStars(save);
  const highest = save.highestLevel || 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <div className="pb-card p-6 border-cyanfx/40 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="pb-title text-[11px] uppercase tracking-[0.22em] text-cyan-300">Campaign Map</div>
          <h1 className="pb-title text-2xl sm:text-3xl font-extrabold pb-grad mt-1">25 Handcrafted Levels</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Earn up to 3 stars on every stage. Boss Cores guard Levels 5, 10, 15, 20, and 25.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-amberfx/40 bg-amber-950/40 px-4 py-2 text-center">
            <div className="text-[10px] uppercase tracking-wider text-amber-200">Stars Earned</div>
            <div className="pb-title text-lg font-extrabold text-amberfx flex items-center gap-1 justify-center">
              <Star className="w-4 h-4 fill-amberfx" /> {starsTotal} / 75
            </div>
          </div>
          <Link to="/play?mode=endless" className="pb-btn px-5 py-3 text-xs sm:text-sm">
            <InfinityIcon className="w-4 h-4" /> Endless Mode
          </Link>
        </div>
      </div>

      {SECTORS.map((sec) => {
        const secLevels = LEVELS.filter((l) => l.sectorIdx === sec.id);
        return (
          <section key={sec.id} id={`sector-${sec.id}`} className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-edge pb-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: sec.accent }} />
                  <h2 className="pb-title text-xl font-bold text-white">{sec.name}</h2>
                  <span className="rounded-md bg-slab border border-edge px-2 py-0.5 text-[10px] font-bold text-slate-300">{sec.range}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{sec.desc}</p>
              </div>
              <span className="text-[11px] font-semibold text-pink-200 inline-flex items-center gap-1">
                <Crosshair className="w-3.5 h-3.5" /> Boss: {sec.boss}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {secLevels.map((lvl) => {
                const unlocked = lvl.id <= highest;
                const stars = save.starsByLevel?.[lvl.id] || 0;
                const isBoss = Boolean(lvl.boss);

                const card = (
                  <div
                    className={`rounded-2xl border p-4 h-full flex flex-col justify-between gap-3 transition ${
                      !unlocked
                        ? 'border-edge/60 bg-vault/60 opacity-55'
                        : isBoss
                          ? 'border-prism/55 bg-pink-950/25 hover:border-prism hover:-translate-y-0.5'
                          : 'border-edge bg-slab/90 hover:border-cyanfx/60 hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="pb-title text-lg font-extrabold text-white">
                        {String(lvl.id).padStart(2, '0')}
                      </span>
                      {!unlocked ? (
                        <Lock className="w-4 h-4 text-slate-500" />
                      ) : isBoss ? (
                        <span className="rounded-full bg-prism/20 border border-prism/50 px-2 py-0.5 text-[9px] font-bold uppercase text-pink-200">
                          BOSS
                        </span>
                      ) : (
                        <Play className="w-3.5 h-3.5 text-cyan-300" />
                      )}
                    </div>

                    <div className="text-[11px] font-medium text-slate-300 leading-tight">{lvl.name}</div>

                    <div className="flex items-center justify-between pt-1 border-t border-edge/60">
                      <div className="flex gap-0.5">
                        {[1, 2, 3].map((n) => (
                          <Star key={n} className={`w-3.5 h-3.5 ${n <= stars ? 'text-amberfx fill-amberfx' : 'text-slate-700'}`} />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-cyan-300">◆{lvl.gemReward}</span>
                    </div>
                  </div>
                );

                return unlocked ? (
                  <Link key={lvl.id} to={`/play?level=${lvl.id}`}>{card}</Link>
                ) : (
                  <div key={lvl.id}>{card}</div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
