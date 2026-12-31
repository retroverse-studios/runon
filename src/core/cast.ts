/**
 * The whole bag, tipped out. A stone's place is in a circle one across each way, with the reader in the middle. How the
 * circle lies on the blanket is the picture's business, so a throw is the same on a phone and on a big screen.
 */
import { below, between, dice, type Roll } from './dice';
import { BAGS } from './runes';

/** `off`: when somebody lays out stones of their own, they only say where the face-up ones are. */
export interface Stone { n: number; x: number; y: number; up: boolean; off?: boolean }
export interface Cast { bag: number; stones: Stone[] }
/** The room a stone wants, across and down. They are taller than they are wide, and have a name under them. */
export const WIDE = .26, TALL = .28;
const FAR = .96, STEP = 1 / 120, SECONDS = 2.6;
/** 127 steps each way: what fits in a link. */
export const near = (v: number) => Math.round(Math.max(-1, Math.min(1, v)) * 63) / 63 || 0;
/** How far it leans, in degrees, worked out from its place. Never upside down: one of the misused shapes is another one turned over. */
export const lean = (s: { x: number; y: number }) => ((Math.round((s.x + 1) * 63) * 37 + Math.round((s.y + 1) * 63) * 61) % 57) - 28;

/** A film of a throw: x, y and height for each stone, 60 times a second. */
export interface Film { cast: Cast; frames: Float32Array[] }

/**
 * Every stone is let go in the same way, so each is as likely as any other to land anywhere. Which side is up is
 * a toss of its own, half and half. The tumbling is drawn to end on that side.
 */
export function tip(bag: number, roll: Roll = dice): Film {
  const { first, count } = BAGS[bag]!, x: number[] = [], y: number[] = [], z: number[] = [], vx: number[] = [], vy: number[] = [], vz: number[] = [], wait: number[] = [], frames: Float32Array[] = [];
  for (let i = 0; i < count; i++) {
    const a = between(0, 2 * Math.PI, roll), d = Math.sqrt(between(0, 1, roll)) * .9, t = between(.4, .62, roll);
    x[i] = between(-.12, .12, roll); y[i] = -1.02; z[i] = .55; wait[i] = between(0, .55, roll);
    vx[i] = (d * Math.cos(a) - x[i]!) / t * .8; vy[i] = (d * Math.sin(a) - y[i]!) / t * .71; vz[i] = 6 * t / 2 - .55 / t;
  }
  const steps = Math.round(SECONDS / STEP);
  for (let k = 0; k <= steps; k++) {
    for (let i = 0; i < count; i++) {
      if (k * STEP < wait[i]!) continue;
      x[i]! += vx[i]! * STEP; y[i]! += vy[i]! * STEP; vz[i]! -= 6 * STEP; z[i]! += vz[i]! * STEP;
      if (z[i]! <= 0) { z[i] = 0; if (vz[i]! < -.35) { vz[i]! *= -.38; vx[i]! *= .5; vy[i]! *= .5; } else { vz[i] = 0; vx[i]! *= .9; vy[i]! *= .9; } }
    }
    push(x, y, z, .35, -1);
    if (k % 2 === 0) frames.push(Float32Array.from({ length: count * 3 }, (_, j) => [x, y, z][j % 3]![Math.floor(j / 3)]!));
  }
  for (let k = 0; k < 60; k++) push(x, y, z.map(() => 0), .5, -9);
  const stones = x.map((v, i) => ({ n: first + i, x: near(v), y: near(y[i]!), up: below(2, roll) === 1 }));
  // The last little shuffle, and the rounding for the link, are spread over the end of the film.
  const last = frames[frames.length - 1]!, from = Math.round(frames.length * .45);
  const off = stones.map((s, i) => [s.x - last[i * 3]!, s.y - last[i * 3 + 1]!] as const);
  for (let f = from; f < frames.length; f++) { const p = (f - from) / (frames.length - 1 - from), e = p * p * (3 - 2 * p); off.forEach(([a, b], i) => { frames[f]![i * 3]! += a * e; frames[f]![i * 3 + 1]! += b * e; }); }
  return { cast: { bag, stones }, frames };
}

/** Stones on the blanket do not lie inside one another, or off the edge. Above `mouth` they are still coming out of the bag. */
function push(x: number[], y: number[], z: number[], much: number, mouth: number) {
  for (let i = 0; i < x.length; i++) {
    if (z[i]! > .12) continue;
    for (let j = 0; j < i; j++) {
      if (z[j]! > .12) continue;
      const dx = (x[i]! - x[j]!) / WIDE, dy = (y[i]! - y[j]!) / TALL, d = Math.hypot(dx, dy);
      if (d >= 1) continue;
      const k = (1 - d) * much / (d || 1), a = (d ? dx : 1) * k * WIDE, b = dy * k * TALL;
      x[i]! += a; y[i]! += b; x[j]! -= a; y[j]! -= b;
    }
    const r = Math.hypot(x[i]!, y[i]!) / FAR;
    if (r > 1 && y[i]! > mouth) { x[i]! /= r; y[i]! /= r; }
  }
}

/** A throw of somebody's own stones, from the ones that landed face up. The rest are down, and nobody said where. */
export function own(bag: number, up: { n: number; x: number; y: number }[]): Cast {
  const { first, count } = BAGS[bag]!;
  return { bag, stones: Array.from({ length: count }, (_, i) => { const s = up.find((u) => u.n === first + i); return s ? { n: s.n, x: near(s.x), y: near(s.y), up: true } : { n: first + i, x: 0, y: 0, up: false, off: true }; }) };
}
/** The nearest place to this one that is on the blanket. */
export const inside = (x: number, y: number) => { const r = Math.max(1, Math.hypot(x, y) / FAR); return { x: near(x / r), y: near(y / r) }; };
