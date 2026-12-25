import React, { useEffect, useState } from 'react';
import { Cloud, LogOut } from 'lucide-react';
import { initCloudSave, subscribeAuth, signInWithGoogle, signOutGoogle } from '../lib/cloudSave';

export function GoogleSaveButton() {
  const [state, setState] = useState({ user: null, status: 'idle' });

  useEffect(() => {
    initCloudSave();
    return subscribeAuth(setState);
  }, []);

  if (state.user) {
    const meta = state.user.user_metadata || {};
    const name = (meta.full_name || meta.name || state.user.email || 'Player').split(' ')[0].slice(0, 12);
    const avatar = meta.avatar_url || meta.picture;
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-950/50 pl-1.5 pr-2 py-1 text-[11px] font-semibold text-emerald-100 shrink-0">
        {avatar ? (
          <img src={avatar} alt={name} className="w-5 h-5 rounded-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center text-[10px] font-bold">
            {name[0]?.toUpperCase() || 'P'}
          </span>
        )}
        <span className="hidden sm:inline">{name}</span>
        <Cloud className={`w-3.5 h-3.5 ${state.status === 'syncing' ? 'animate-pulse text-amber-300' : 'text-emerald-300'}`} title="Cloud Save Active" />
        <button type="button" onClick={signOutGoogle} className="ml-0.5 text-slate-400 hover:text-white" title="Sign out" aria-label="Sign out">
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={signInWithGoogle}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/95 hover:bg-white text-slate-900 px-3 py-1.5 text-[11px] font-bold shadow-sm transition active:scale-[0.98] shrink-0"
      title="Sign in with Google to save your progress across all devices"
    >
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.49 12.27c0-.85-.07-1.68-.21-2.47H12v4.67h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.82z"/>
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.11A12 12 0 0 0 12 24z"/>
        <path fill="#FBBC05" d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.6H1.28a12 12 0 0 0 0 10.8l4-3.11z"/>
        <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.6l4 3.11c.95-2.84 3.6-4.95 6.72-4.95z"/>
      </svg>
      <span className="hidden sm:inline">Save with Google</span>
      <span className="sm:hidden">Save</span>
    </button>
  );
}
