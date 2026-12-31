/**
 * A reading in a link. Three stones are the cartridge's own nine digits. A throw is a t and then 15 bits for each
 * stone: where it lies and which side is up. Both are scrambled so that nobody reads them at a glance. It is not a
 * lock: whoever has the link can open it. A browser does not send the part after the # to any server.
 */
import type { Cast, Stone } from './cast';
import { below, dice, type Roll } from './dice';
import { BAGS, bagOf } from './runes';

export type Reading = { hand: number[] } | { cast: Cast };
const ten = (v: number) => ((v % 10) + 10) % 10;
const drawn = (h: number[]) => h.length === 3 && new Set(h).size === 3 && h.every((n) => bagOf(n) >= 0 && bagOf(n) === bagOf(h[0]!));

/** No place on the blanket is 127 along: it is for a stone that nobody said the place of. */
const NOWHERE = 127 << 8;
function sum(bytes: number[]) { let n = 7; for (const b of bytes) n = (n * 31 + b) % 251; return n; }
/** Each byte has the one before it, as it went out, mixed in. */
const hide = (bytes: number[], key: number) => { let was = key; return [key, ...bytes.map((b) => (was = (b ^ (was * 5 + 113)) & 255))]; };
const show = (bytes: number[]) => bytes.slice(1).map((b, i) => (b ^ (bytes[i]! * 5 + 113)) & 255);

export function link(r: Reading, roll: Roll = dice): string {
  if ('hand' in r) {
    const out = [0, 0, 0].map(() => below(10, roll));
    for (const v of r.hand.flatMap((n) => [Math.floor(n / 10), n % 10])) out.push(ten(v + out[out.length - 1]! + out[out.length - 3]!));
    return out.join('');
  }
  const { bag, stones } = r.cast, bits = stones.flatMap((s) => [...(s.off ? NOWHERE : (Math.round((s.x + 1) * 63) << 8) | (Math.round((s.y + 1) * 63) << 1) | +s.up).toString(2).padStart(15, '0')]).join('');
  const bytes = [bag, ...(bits.match(/.{1,8}/g) ?? []).map((b) => parseInt(b.padEnd(8, '0'), 2))];
  return 't' + btoa(String.fromCharCode(...hide([...bytes, sum(bytes)], below(256, roll)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The reading in a link, or null if it does not hold one that could have come out of a bag. */
export function unlink(t: string): Reading | null {
  if (/^\d{9}$/.test(t)) {
    const c = [...t].map(Number), p = c.slice(3).map((v, i) => ten(v - c[i + 2]! - c[i]!)), hand = [0, 2, 4].map((i) => p[i]! * 10 + p[i + 1]!);
    return drawn(hand) ? { hand } : null;
  }
  if (!/^t[\w-]{20,100}$/.test(t)) return null;
  try {
    const all = show([...atob(t.slice(1).replace(/-/g, '+').replace(/_/g, '/'))].map((c) => c.charCodeAt(0))), check = all.pop(), bag = BAGS[all[0]!];
    if (sum(all) !== check || !bag || all.length !== 1 + Math.ceil(bag.count * 15 / 8)) return null;
    const bits = all.slice(1).map((b) => b.toString(2).padStart(8, '0')).join('');
    const stones: Stone[] = Array.from({ length: bag.count }, (_, i) => { const v = parseInt(bits.slice(i * 15, i * 15 + 15), 2); if (v === NOWHERE) return { n: bag.first + i, x: 0, y: 0, up: false, off: true }; return { n: bag.first + i, x: ((v >> 8) - 63) / 63, y: (((v >> 1) & 127) - 63) / 63, up: (v & 1) === 1 }; });
    return stones.every((s) => Math.hypot(s.x, s.y) < 1.05) ? { cast: { bag: all[0]!, stones } } : null;
  } catch { return null; }
}
