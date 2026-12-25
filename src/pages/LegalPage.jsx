import React from 'react';
import { Link } from 'react-router-dom';

export function LegalPage({ type }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="pb-card p-6 sm:p-8 space-y-4">
        <h1 className="pb-title text-2xl sm:text-3xl font-bold pb-grad">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
        </h1>
        <p className="text-xs text-slate-400">Last updated: {new Date().toISOString().slice(0, 10)}</p>

        {isPrivacy ? (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              <strong>Prism Breaker Pro</strong> is a free browser game. We do not ask for accounts, passwords, email addresses, or payment details.
            </p>
            <p>
              <strong>Local Storage:</strong> Level unlocks, stars, Prism Gems, upgrades, custom paddles, trails, and daily challenges are stored strictly in your own browser&apos;s local storage.
            </p>
            <p>
              <strong>Google AdSense &amp; Cookies:</strong> This site serves advertisements via Google AdSense. Google and its partners may use cookies to serve ads based on prior visits to this or other websites. Manage ad personalization anytime at{' '}
              <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline">
                Google Ad Settings
              </a>.
            </p>
            <p>
              <strong>External Links:</strong> Footer links point to sister free-to-play games, each with its own privacy policy.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              By playing <strong>Prism Breaker Pro</strong>, you agree to use the website for personal, non-commercial entertainment.
            </p>
            <p>
              All Prism Gems, stars, paddles, ball trails, and upgrades are virtual progress items with zero cash value. There are no real-money stores, deposits, or payouts on this site.
            </p>
            <p>
              The game is provided &quot;as is&quot;. Clearing browser storage will reset locally saved progress.
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-edge">
          <Link to="/" className="pb-ghost text-xs">← Back to Prism Breaker Pro</Link>
        </div>
      </div>
    </div>
  );
}
