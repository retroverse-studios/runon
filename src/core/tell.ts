/** What a reading says. The house voice has the cartridge's words, and words/pairs.txt has the ones for two stones together. The other voices are in voices/. */
import { TALL, WIDE, type Cast, type Stone } from './cast';
import type { Reading } from './link';
import { BAGS, bagOf, rune } from './runes';
import { voice, type Voice, type Words } from './voices';

export interface Part { name: string; at: number[]; says: string; why: string }
/** `seen` are the face-down ones that are on the blanket, and can be turned over. */
export interface Told { bag: number; parts: Part[]; up: number; down: number[]; seen: number }
const PLACES = ['How it is', 'The snag', 'Something to try'];

/** The face-up stones, nearest to the middle first. */
export const upward = (c: Cast): Stone[] => c.stones.filter((s) => s.up).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y) || a.n - b.n);

/** The two face-up stones that lie closest together. The one nearer to the middle comes first. */
export function together(up: Stone[]): [Stone, Stone] | null {
  let best: [Stone, Stone] | null = null, least = Infinity;
  up.forEach((a, i) => up.slice(i + 1).forEach((b) => { const d = Math.hypot((a.x - b.x) / WIDE, (a.y - b.y) / TALL); if (d < least) { least = d; best = [a, b]; } }));
  return best;
}

/** Where the biggest empty place is: the point furthest from any face-up stone, and in what part of the blanket. */
export function gap(up: Stone[]): { x: number; y: number; where: string } {
  let best = { x: 0, y: 0 }, most = -1;
  for (let y = -.8; y <= .81; y += .1) for (let x = -.8; x <= .81; x += .1) {
    if (Math.hypot(x, y) > .82) continue;
    const d = Math.min(...up.map((s) => Math.hypot(s.x - x, s.y - y)));
    if (d > most + 1e-9) { most = d; best = { x, y }; }
  }
  const v = best.y < -.3 ? 'top' : best.y > .3 ? 'bottom' : '', h = best.x < -.3 ? 'left' : best.x > .3 ? 'right' : '';
  return { ...best, where: v && h ? `at the ${v} ${h}` : v ? `at the ${v}` : h ? `on the ${h}` : 'right in the middle' };
}

const three = (w: Words, ns: number[], why: string[]): Part[] => ns.map((n, i) => ({ name: PLACES[i]!, at: [n], says: w.says(n, i), why: why[i]! }));

export function tell(r: Reading, who: Voice = 'house'): Told {
  const w = voice(who);
  if ('hand' in r) return { bag: bagOf(r.hand[0]!), parts: three(w, r.hand, ['The first stone out.', 'The second stone.', 'The third stone.']), up: 3, down: [], seen: 0 };
  const up = upward(r.cast), parts = three(w, up.slice(0, 3).map((s) => s.n), ['The nearest to the middle, and the middle is you.', 'The next nearest.', 'And the third.']);
  if (up.length > 3) {
    const [a, b] = together(up)!, last = up[up.length - 1]!;
    parts.push({ name: 'Two together', at: [a.n, b.n], says: w.pair(a.n, b.n), why: `${rune(a.n).name} and ${rune(b.n).name} lie closest to each other, so read them as one.` });
    parts.push({ name: 'Only passing', at: [last.n], says: w.says(last.n, 0), why: 'The furthest away. It has not much to do with you, so let it go by.' });
    parts.push({ name: 'The gap', at: [], says: w.gap(gap(up).where), why: 'The biggest empty place on the blanket.' });
  }
  return { bag: r.cast.bag, parts, up: up.length, down: r.cast.stones.filter((s) => !s.up).map((s) => s.n), seen: r.cast.stones.filter((s) => !s.up && !s.off).length };
}

/** A reading in a few words, for the shelf. */
export function title(r: Reading): string {
  const ns = 'hand' in r ? r.hand : upward(r.cast).slice(0, 3).map((s) => s.n);
  return ns.length ? ns.map((n) => rune(n).name).join(', ') : `All face down, from ${BAGS['hand' in r ? 0 : r.cast.bag]!.name.replace('The', 'the')}`;
}
