import map from '../src/core/map.json';
import { describe, expect, it } from 'vitest';
import { inside, lean, near, own, TALL, tip, WIDE, type Cast } from '../src/core/cast';
import { draw } from '../src/core/dice';
import { link, unlink } from '../src/core/link';
import { BAGS, bagOf, bySlug, kin, kinned, rune, RUNES, slug } from '../src/core/runes';
import { merge, pack, put, read, type Box } from '../src/core/shelf';
import { gap, tell, title, together, upward } from '../src/core/tell';
import { MEANINGS, parse, voiced, VOICES, type Voice } from '../src/core/voices';

/** Dice that fall the same way every time, for the tests. */
const loaded = (seed: number) => () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; };
const box = (): Box => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) }; };
const throws = (bag: number, many: number) => { const roll = loaded(bag * 1000 + 5); return Array.from({ length: many }, () => tip(bag, roll).cast); };

describe('the bags', () => {
  it('have 24, 16 and 29 runes, each once', () => { expect(BAGS.map((b) => b.count)).toEqual([24, 16, 29]); expect(RUNES).toHaveLength(69); expect(BAGS.every((b) => new Set(RUNES.slice(b.first, b.first + b.count).map((r) => r.name)).size === b.count)).toBe(true); });
  it('mark the twelve that hate groups use', () => expect(RUNES.filter((r) => r.misused).map((r) => r.name).sort()).toEqual(['Algiz', 'Eolhx', 'Ethel', 'Madr', 'Othala', 'Sigel', 'Sol', 'Sowilo', 'Tir', 'Tiwaz', 'Tyr', 'Yr']));
});

describe('the runes', () => {
  it('each have an address of their own', () => { expect(new Set(RUNES.map((_, n) => slug(n))).size).toBe(69); RUNES.forEach((_, n) => expect(bySlug(slug(n))).toBe(n)); expect(bySlug('elder-nope')).toBe(-1); });
  it('are matched with the same letter in the other rows', () => { expect(kinned).toHaveLength(24); kinned.forEach((k, i) => { expect(k[0]).toBe(i); expect(k).toHaveLength(3); }); const all = kinned.flat().filter((k) => k >= 0); expect(new Set(all).size).toBe(all.length); expect(kinned.filter((k) => k[1] === -1)).toHaveLength(9); expect(kin(0).map((n) => rune(n).name)).toEqual(['Fe', 'Feoh']); });
  it('have a verse in English, two in the north, and none in the oldest row', () => { expect(BAGS.map((b) => RUNES.slice(b.first, b.first + b.count).every((r, _, l) => r.verses.length === l[0]!.verses.length) && RUNES[b.first]!.verses.map((v) => v.tongue))).toEqual([[], ['Norwegian', 'Icelandic'], ['Old English']]); expect(RUNES.flatMap((r) => r.verses).every((v) => v.lines.length > 1 && v.lines.every((l) => /^[\p{L}\s[\].,;:-]+$/u.test(l)))).toBe(true); });
});

describe('the map', () => {
  it('has 17 things, each with a pin on the map and somewhere to read more', () => { expect(map.finds).toHaveLength(17); for (const f of map.finds) { for (const [x, y] of [f.at, f.pin]) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(1000); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(map.high); } expect(f.more.every((m) => m.name && /^https:\/\/\S+$/.test(m.href))).toBe(true); for (const t of [f.when, f.name, f.where, f.says, f.tell, f.now]) expect(t.length).toBeGreaterThan(2); } });
  it('spells with runes that have a page, and that match the word', () => { const word = (id: string) => map.finds.find((f) => f.id === id)!.spelt.map((s) => { expect(bySlug(s)).toBeGreaterThanOrEqual(0); return rune(bySlug(s)).letter; }).join(''); expect(word('vimose')).toBe('harja'); expect(word('hole')).toBe('idiberug'); expect(map.finds.filter((f) => f.spelt.length).flatMap((f) => f.spelt).some((s) => rune(bySlug(s)).misused)).toBe(false); });
});

describe('somebody’s own stones', () => {
  const up = [{ n: 41, x: .5, y: -.2 }, { n: 68, x: 0, y: 0 }, { n: 50, x: -.3, y: .7 }], cast = own(2, up);
  it('go in a link, with the ones that nobody saw left out', () => { const back = unlink(link({ cast })) as { cast: Cast }; expect(back.cast).toEqual(cast); expect(back.cast.stones.filter((s) => s.off)).toHaveLength(26); expect(tell(back)).toMatchObject({ up: 3, seen: 0 }); expect(tell(back).parts[0]!.at).toEqual([68]); });
  it('stay on the blanket when they are dragged off it', () => { for (const [x, y] of [[3, 0], [0, -9], [.5, .5], [-2, 2]]) { const p = inside(x!, y!); expect(Math.hypot(p.x, p.y)).toBeLessThan(.98); } expect(inside(.5, .5).x).toBeCloseTo(.5, 1); });
});

describe('a throw', () => {
  const all = BAGS.map((_, b) => throws(b, 700));
  it('has every stone in the bag once, on the blanket, leaning and never upside down', () => all.flat().forEach((c) => {
    expect(c.stones.map((s) => s.n)).toEqual(Array.from({ length: BAGS[c.bag]!.count }, (_, i) => BAGS[c.bag]!.first + i));
    expect(c.stones.every((s) => Math.hypot(s.x, s.y) < 1.02 && near(s.x) === s.x && near(s.y) === s.y && Math.abs(lean(s)) <= 28)).toBe(true);
  }));
  it('is as likely to land any stone one way up as the other', () => all.forEach((list) => list[0]!.stones.forEach((_, i) => { const n = list.filter((c) => c.stones[i]!.up).length; expect(Math.abs(n - 350)).toBeLessThan(4.2 * Math.sqrt(175)); })));
  it('puts every stone nearest the middle about as often as the others', () => all.forEach((list, b) => {
    const { count, first } = BAGS[b]!, n = Array(count).fill(0) as number[]; list.forEach((c) => { const s = upward(c)[0]; if (s) n[s.n - first]!++; });
    const want = n.reduce((a, v) => a + v, 0) / count, chi = n.reduce((a, v) => a + (v - want) ** 2 / want, 0), free = count - 1; expect(chi).toBeLessThan(free + 4 * Math.sqrt(2 * free));
  }));
  it('leaves room to read them: few lie over one another', () => all.forEach((list) => { let close = 0, pairs = 0; list.slice(0, 100).forEach((c) => c.stones.forEach((a, i) => c.stones.slice(0, i).forEach((b) => { pairs++; if (Math.hypot((a.x - b.x) / WIDE, (a.y - b.y) / TALL) < .8) close++; }))); expect(close / pairs).toBeLessThan(.002); }));
  it('ends its film where the stones lie', () => { const { cast, frames } = tip(2, loaded(3)), end = frames[frames.length - 1]!; cast.stones.forEach((s, i) => { expect(end[i * 3]).toBeCloseTo(s.x, 4); expect(end[i * 3 + 1]).toBeCloseTo(s.y, 4); expect(end[i * 3 + 2]).toBeLessThan(.02); }); });
});

describe('a link', () => {
  it('brings back the same throw, and two links to it look different', () => BAGS.forEach((_, b) => throws(b, 60).forEach((cast) => { const t = link({ cast }), back = unlink(t) as { cast: Cast }; expect(t.length).toBeLessThan(90); expect(back.cast.stones.map(({ n, up }) => [n, up])).toEqual(cast.stones.map(({ n, up }) => [n, up])); back.cast.stones.forEach((s, i) => { expect(s.x).toBeCloseTo(cast.stones[i]!.x, 9); expect(lean(s)).toBe(lean(cast.stones[i]!)); }); expect(tell(back)).toEqual(tell({ cast })); })));
  it('of three stones is the cartridge’s own', () => { for (let k = 0; k < 300; k++) { const bag = BAGS[k % 3]!, hand = draw(bag.count, 3).map((i) => bag.first + i), t = link({ hand }); expect(t).toMatch(/^\d{9}$/); expect(unlink(t)).toEqual({ hand }); } });
  it('that is broken is refused', () => { const t = link({ cast: throws(0, 1)[0]! }); for (const bad of ['', '1', '123456', 't', 't' + 'A'.repeat(64), t.slice(0, -4), t.slice(0, 20) + (t[20] === 'A' ? 'B' : 'A') + t.slice(21), t + 'AAAA', '#' + t, '<b>']) expect(unlink(bad)).toBeNull(); });
});

describe('a reading', () => {
  it('takes the nearest three, two together, the furthest, and the gap', () => throws(1, 300).forEach((cast) => {
    const t = tell({ cast }), up = upward(cast); expect(t.up + t.down.length).toBe(16);
    expect(t.parts.map((p) => p.name)).toEqual(['How it is', 'The snag', 'Something to try', 'Two together', 'Only passing', 'The gap'].slice(0, up.length > 3 ? 6 : up.length));
    if (up.length > 3) { const [a, b] = together(up)!; expect(t.parts[3]!.says).toBe(`${rune(a.n).thing} ${rune(b.n).sort}.`); const g = gap(up); expect(up.every((s) => Math.hypot(s.x - g.x, s.y - g.y) > .2)).toBe(true); }
  }));
  it('copes when they all fall face down', () => { const cast = throws(0, 1)[0]!; cast.stones.forEach((s) => { s.up = false; }); expect(tell({ cast })).toMatchObject({ parts: [], up: 0 }); expect(title({ cast })).toBe('All face down, from the Elder Futhark'); });
  it('says a plain sentence for any two stones', () => BAGS.forEach((b) => { for (let i = b.first; i < b.first + b.count; i++) for (let j = b.first; j < b.first + b.count; j++) if (i !== j) expect(`${rune(i).thing} ${rune(j).sort}.`).toMatch(/^[A-Z][a-z' -]+ (that|with) [a-z' -]+\.$/); expect(bagOf(b.first)).toBe(BAGS.indexOf(b)); }));
});

describe('the voices', () => {
  const who = (Object.keys(VOICES) as Voice[]).filter((v) => v !== 'house'), files = import.meta.glob<string>('../src/core/voices/*.txt', { query: '?raw', import: 'default', eager: true });
  it('know what every rune stands for, and no two in a bag stand for the same', () => { const all = Object.values(MEANINGS).flat(); expect([...all].sort((a, b) => a - b)).toEqual(RUNES.map((_, n) => n)); for (const k of Object.values(MEANINGS)) expect(new Set(k.map(bagOf)).size).toBe(k.length); });
  it('have three lines for every meaning, and no two lines the same', () => {
    expect(Object.keys(files)).toHaveLength(who.length);
    for (const v of who) {
      const p = parse(files[`../src/core/voices/${v}.txt`]!), all = Object.values(p).flat(); expect(Object.keys(p), v).toEqual([...Object.keys(MEANINGS), 'pair', 'gap']);
      for (const k of Object.keys(MEANINGS)) expect(p[k], `${v}, ${k}`).toHaveLength(3);
      expect(new Set(all).size, v).toBe(110); for (const l of all) { expect(l.length, l).toBeLessThan(90); expect(l).toMatch(/^['A-Z"].*[.!?"]$/); expect(l).not.toMatch(/[\u2013\u2014|]/); } expect(p['gap']![0]).toContain('{where}');
    }
  });
  it('tell the same stones in the same places', () => BAGS.forEach((_, b) => throws(b, 40).forEach((cast) => { const a = tell({ cast }); for (const v of who) { const t = tell({ cast }, v); expect(t.parts.map(({ name, at, why }) => ({ name, at, why }))).toEqual(a.parts.map(({ name, at, why }) => ({ name, at, why }))); for (const p of t.parts) { expect(p.says).toBeTruthy(); expect(p.says).not.toMatch(/[{}]|undefined/); } } })));
  it('have a straight one that names the two together', () => { const t = throws(0, 20).map((cast) => tell({ cast }, 'straight')).find((t) => t.parts.length === 6)!; expect(t.parts[3]!.says).toBe(`Read these two together: ${t.parts[3]!.at.map((n) => `${rune(n).name} (${/^(Ing|Tyr)/.test(rune(n).means) ? rune(n).means : rune(n).means[0]!.toLowerCase() + rune(n).means.slice(1)})`).join(' and ')}.`); });
  it('are only these', () => { expect(voiced('pirate')).toBe(true); for (const v of ['', 'toString', null, 3]) expect(voiced(v)).toBe(false); });
});

describe('the shelf', () => {
  it('keeps, packs and loads, and takes the cartridge page’s files', () => {
    const a = box(), b = box(), code = link({ cast: throws(2, 1)[0]! }); put(a, { id: null, code, asked: ' The garage? ', note: '' }); put(a, { id: null, code: link({ hand: [1, 2, 3] }), asked: '', note: 'x' });
    expect(read(a)[1]!.asked).toBe('The garage?'); expect(merge(b, pack(read(a)))).toEqual({ added: 2, had: 0, bad: 0 }); expect(merge(b, pack(read(a)))).toEqual({ added: 0, had: 2, bad: 0 });
    expect(merge(b, JSON.stringify({ kind: 'runon-2600-readings', reports: [{ id: 'q', code: link({ hand: [30, 31, 25] }), asked: 'Van?', saved: '2026-12-31T00:00:00Z' }, { id: 'z', code: 'nope' }] }))).toEqual({ added: 1, had: 0, bad: 1 });
  });
});
