import { useState } from 'react';
import { inside, own, TALL, WIDE } from '../core/cast';
import type { Reading } from '../core/link';
import { BAGS, rune, RUNES } from '../core/runes';
import { ASKED } from '../core/shelf';
import { Blanket, SPOTS } from './Blanket';
import { SHOWN } from './Front';
import { Piece } from './Piece';

type At = { n: number; x: number; y: number };
/** Where a stone goes before anybody moves it: the free place nearest to the middle. */
function free(up: At[]): { x: number; y: number } {
  for (let r = 0; r < 1; r += .06) for (let a = 0; a < 24; a++) { const p = inside(r * Math.cos(a / 24 * 2 * Math.PI), r * Math.sin(a / 24 * 2 * Math.PI)); if (up.every((s) => Math.hypot((s.x - p.x) / WIDE, (s.y - p.y) / TALL) > 1.05)) return p; }
  return { x: 0, y: 0 };
}

/** Somebody's own stones: they say which came out, and for a whole bag, where each one fell. */
export function Own({ head, question, ask, onRead }: { head: React.RefObject<HTMLHeadingElement | null>; question: string; ask: (q: string) => void; onRead: (r: Reading) => void }) {
  const [bag, setBag] = useState(0), [few, setFew] = useState(false), [up, setUp] = useState<At[]>([]), [said, say] = useState('');
  const { first, count } = BAGS[bag]!, full = few && up.length === 3, ready = few ? full : up.length > 0;
  const toggle = (n: number) => {
    const has = up.some((s) => s.n === n); if (!has && full) return;
    const next = has ? up.filter((s) => s.n !== n) : [...up, { n, ...free(up) }];
    setUp(next); say(`${rune(n).name} ${has ? 'taken off' : 'put on the blanket'}.`);
  };
  const stones = up.map((s, i) => ({ n: s.n, x: few ? SPOTS[i]! : s.x, y: few ? 0 : s.y, up: true }));
  return (
    <div className="reading own">
      <div className="where"><Blanket stones={stones} few={few} onMove={few ? undefined : (n, x, y) => setUp((all) => all.map((s) => (s.n === n ? { n, ...inside(x, y) } : s)))}>{!up.length && <p className="empty">Your blanket. The middle of it is you.</p>}</Blanket></div>
      <form className="told" onSubmit={(e) => { e.preventDefault(); if (ready) onRead(few ? { hand: up.map((s) => s.n) } : { cast: own(bag, up) }); }}>
        <h1 ref={head} tabIndex={-1}>Your own stones</h1>
        <p>If you have a bag of runes, or some pebbles and a pen, throw them on a real blanket and show us how they fell.</p>
        <label className="asked">What did you ask? <input value={question} maxLength={ASKED} autoComplete="off" onChange={(e) => ask(e.target.value)} /></label>
        <fieldset><legend>Which row is it?</legend>
          {BAGS.map((b, i) => <label key={b.name} className="bag"><input type="radio" name="own" checked={bag === i} onChange={() => { setBag(i); setUp([]); }} /><span className="heap">{SHOWN[i]!.map((n) => <Piece key={n} n={n} blank />)}</span><b>{b.name.replace(/^The /, '')}</b><small>{b.count} runes</small></label>)}
        </fieldset>
        <fieldset className="how-many"><legend>What did you do?</legend>
          <label><input type="radio" name="many" checked={!few} onChange={() => { setFew(false); setUp([]); }} /> Threw them all</label>
          <label><input type="radio" name="many" checked={few} onChange={() => { setFew(true); setUp([]); }} /> Took three</label>
        </fieldset>
        <p>{few ? 'Tap the three, in the order they came out.' : 'Tap each one that landed face up. Then drag it on the blanket to where it lies. Leave out the ones that fell on their faces.'}</p>
        <ul className="tray">{RUNES.slice(first, first + count).map((r, i) => { const n = first + i, on = up.some((s) => s.n === n); return <li key={n}><button type="button" aria-pressed={on} disabled={full && !on} onClick={() => toggle(n)}><Piece n={n} /><span>{r.name}</span></button></li>; })}</ul>
        <p className="ways"><button className="go" disabled={!ready}>Read them</button> <span role="status">{said}</span></p>
      </form>
    </div>
  );
}
