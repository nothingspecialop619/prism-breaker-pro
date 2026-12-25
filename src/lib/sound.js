let ctx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur = 0.08, type = 'triangle', gainVal = 0.06, slideTo = null) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
  g.gain.setValueAtTime(gainVal, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(now);
  osc.stop(now + dur + 0.01);
}

export function playSfx(name, enabled = true, combo = 1) {
  if (!enabled) return;
  const pitch = Math.min(2, 1 + (combo - 1) * 0.08);
  switch (name) {
    case 'bounce':
      tone(280, 0.06, 'sine', 0.05, 340);
      break;
    case 'hit':
      tone(420 * pitch, 0.07, 'triangle', 0.05, 320);
      break;
    case 'break':
      tone(520 * pitch, 0.09, 'triangle', 0.07, 780 * pitch);
      break;
    case 'nova':
      tone(190, 0.24, 'sawtooth', 0.08, 45);
      tone(640, 0.16, 'triangle', 0.05, 180);
      break;
    case 'laser':
      tone(980, 0.07, 'sawtooth', 0.03, 360);
      break;
    case 'powerup':
      tone(460, 0.09, 'sine', 0.06, 680);
      setTimeout(() => tone(680, 0.12, 'sine', 0.06, 980), 65);
      break;
    case 'bossHit':
      tone(260, 0.1, 'square', 0.05, 140);
      break;
    case 'bossKill':
      tone(320, 0.14, 'sawtooth', 0.07, 880);
      setTimeout(() => tone(520, 0.18, 'triangle', 0.07, 1040), 90);
      setTimeout(() => tone(780, 0.3, 'sine', 0.08, 1280), 180);
      break;
    case 'lose':
      tone(260, 0.22, 'sawtooth', 0.06, 95);
      break;
    case 'win':
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => tone(f, 0.18, 'triangle', 0.07, f * 1.03), i * 80);
      });
      break;
    default:
      break;
  }
}
