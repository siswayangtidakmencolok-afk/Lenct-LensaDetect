/** Small, deterministic motion helpers. All inputs are seconds or 0..1 progress. */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Progress of `t` through the window [a, b], clamped to 0..1. */
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** Slight overshoot, used for chips and tags popping in. */
export const easeBack = (p: number) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};

/** Ease-out appearance between a and b. */
export const appear = (t: number, a: number, b = a + 0.8) => easeOut(prog(t, a, b));

/** Deterministic pseudo-random in [0,1) from an integer seed. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
