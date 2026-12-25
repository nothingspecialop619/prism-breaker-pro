import { createClient } from '@supabase/supabase-js';

// Shared free-tier Supabase project (publishable anon key protected by Row-Level Security)
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://fxbqimtxpoldvaafslht.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_Y3Uok6mO9tcUp1_zcwlHDA_OqLVP72z';

export const GAME_ID = 'prism_breaker_pro';
export const SAVE_KEYS = ["prism_breaker_save_v1"];

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

let currentUser = null;
let syncStatus = 'idle';
let pushTimer = null;
let initialized = false;
let suppressPush = false;
const listeners = new Set();

function notify() {
  for (const fn of listeners) fn({ user: currentUser, status: syncStatus });
}

export function subscribeAuth(fn) {
  listeners.add(fn);
  fn({ user: currentUser, status: syncStatus });
  return () => listeners.delete(fn);
}

function readLocalPayload() {
  const out = {};
  for (const k of SAVE_KEYS) {
    try {
      const v = localStorage.getItem(k);
      if (v !== null) out[k] = v;
    } catch {}
  }
  return out;
}

export async function pushCloudSave() {
  if (!currentUser || suppressPush) return;
  syncStatus = 'syncing';
  notify();
  try {
    const save_data = readLocalPayload();
    await supabase.from('game_cloud_saves').upsert(
      { user_id: currentUser.id, game_id: GAME_ID, save_data, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,game_id' }
    );
    syncStatus = 'saved';
  } catch {
    syncStatus = 'idle';
  }
  notify();
}

function schedulePush() {
  if (!currentUser || suppressPush) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { pushCloudSave(); }, 1200);
}

async function pullCloudSave(user) {
  if (!user) return;
  syncStatus = 'syncing';
  notify();
  try {
    const { data, error } = await supabase
      .from('game_cloud_saves')
      .select('save_data')
      .eq('user_id', user.id)
      .eq('game_id', GAME_ID)
      .maybeSingle();
    if (!error && data?.save_data && typeof data.save_data === 'object') {
      let changed = false;
      suppressPush = true;
      for (const k of SAVE_KEYS) {
        const remote = data.save_data[k];
        if (remote !== undefined && remote !== null) {
          const local = localStorage.getItem(k);
          if (local !== remote) {
            // Keep higher numeric high scores if simple number key
            if (/^\d+$/.test(String(remote)) && /^\d+$/.test(String(local || '0'))) {
              if (Number(remote) > Number(local || '0')) {
                localStorage.setItem(k, String(remote));
                changed = true;
              }
            } else {
              localStorage.setItem(k, String(remote));
              changed = true;
            }
          }
        }
      }
      suppressPush = false;
      const syncFlag = 'cloud_reloaded_' + GAME_ID;
      if (changed && !sessionStorage.getItem(syncFlag)) {
        sessionStorage.setItem(syncFlag, '1');
        window.location.reload();
        return;
      }
    } else if (!error) {
      // No cloud save yet -> upload local progress immediately
      await pushCloudSave();
    }
    syncStatus = 'saved';
  } catch {
    suppressPush = false;
    syncStatus = 'idle';
  }
  notify();
}

export function initCloudSave() {
  if (initialized) return;
  initialized = true;

  // Automatically push whenever game writes to one of its SAVE_KEYS
  try {
    const origSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (k, v) => {
      origSet(k, v);
      if (SAVE_KEYS.includes(k)) schedulePush();
    };
  } catch {}

  supabase.auth.onAuthStateChange(async (event, session) => {
    const u = session?.user || null;
    const prevId = currentUser?.id;
    currentUser = u;
    notify();
    if (u && (event === 'SIGNED_IN' || u.id !== prevId)) {
      await pullCloudSave(u);
    }
    if (!u) {
      syncStatus = 'idle';
      try { sessionStorage.removeItem('cloud_reloaded_' + GAME_ID); } catch {}
      notify();
    }
  });

  supabase.auth.getSession().then(({ data }) => {
    if (data?.session?.user) {
      currentUser = data.session.user;
      notify();
      pullCloudSave(data.session.user);
    }
  });
}

export async function signInWithGoogle() {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + window.location.pathname,
    },
  });
}

export async function signOutGoogle() {
  await supabase.auth.signOut();
  currentUser = null;
  syncStatus = 'idle';
  notify();
}
