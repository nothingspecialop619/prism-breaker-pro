import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Play } from 'lucide-react';
import { GoogleSaveButton } from './GoogleSaveButton';

const NAV = [
  ['/', 'Home'],
  ['/levels', '25 Levels'],
  ['/lab', 'Prism Lab'],
  ['/guide', 'Guide'],
];

export function Layout({ children }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-edge bg-vault/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo.svg" alt="Prism Breaker Pro" className="h-9 w-9" />
            <div className="leading-none">
              <div className="pb-title text-sm sm:text-base font-extrabold tracking-widest pb-grad">
                PRISM BREAKER
              </div>
              <div className="text-[10px] tracking-[0.22em] text-slate-400 uppercase mt-0.5">
                Pro Edition • 25 Levels
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV.map(([to, lbl]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-cyanfx/15 text-cyan-200 border border-cyanfx/40'
                      : 'text-slate-300 hover:text-white'
                  }`
                }
              >
                {lbl}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <GoogleSaveButton />
            <Link to="/play" className="pb-btn py-2 px-4 text-xs sm:text-sm shrink-0">
              <Play className="w-3.5 h-3.5 fill-current" /> Play Now
            </Link>
          </div>
        </div>

        <nav className="flex md:hidden items-center justify-center gap-1 border-t border-edge/60 px-2 py-1.5 bg-vault/95">
          {NAV.map(([to, lbl]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex-1 text-center px-2 py-1.5 rounded-lg text-[11px] font-medium ${
                  isActive
                    ? 'bg-cyanfx/15 text-cyan-200 border border-cyanfx/40'
                    : 'text-slate-300 hover:text-white'
                }`
              }
            >
              {lbl}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-edge bg-slab/70">
        <div className="mx-auto max-w-7xl px-4 py-10 grid sm:grid-cols-3 gap-8 text-xs text-slate-400">
          <div className="space-y-2">
            <div className="pb-title text-sm font-bold pb-grad">PRISM BREAKER PRO</div>
            <p className="leading-relaxed">
              25 handcrafted brick breaker stages, 5 Prism Boss battles, chain-reacting Nova bricks,
              multi-ball, twin laser cannons, and free paddle upgrades. Zero login, zero cash shop.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="font-semibold text-slate-200 uppercase text-[11px] mb-1">Explore</div>
            <Link to="/play" className="hover:text-cyan-300">Play Campaign & Endless</Link>
            <Link to="/levels" className="hover:text-cyan-300">25-Level Selector</Link>
            <Link to="/lab" className="hover:text-cyan-300">Prism Lab & Upgrades</Link>
            <Link to="/guide" className="hover:text-cyan-300">Boss & Combo Guide</Link>
            <Link to="/privacy" className="hover:text-cyan-300">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-cyan-300">Terms of Service</Link>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="font-semibold text-slate-200 uppercase text-[11px] mb-1">More Free Games</div>
            <a href="https://asterion-zone.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">Asterion Zone (Battle Royale) ↗</a>
            <a href="https://ember-realm.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">Ember Realm (Fantasy RPG) ↗</a>
            <a href="https://crown-merge-lab.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">Crown Merge Lab (2048 Suite) ↗</a>
            <a href="https://skyforge-dash.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">Skyforge Dash (Boss Sky Runner) ↗</a>
            <a href="https://dhan-kuber-rummy-live.vercel.app/games" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">Dhan Kuber 9-Game Hub ↗</a>
          </div>
        </div>

        <div className="border-t border-edge/60 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} Prism Breaker Pro • 100% Free Browser Arcade • Supported by Google AdSense
        </div>
      </footer>
    </div>
  );
}
