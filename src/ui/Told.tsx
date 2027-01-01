import { useState } from 'react';
import type { Film, Stone } from '../core/cast';
import type { Reading } from '../core/link';
import { BAGS, bagOf, low, placeOf, rune, slug } from '../core/runes';
import { tell } from '../core/tell';
import { VOICES, type Voice } from '../core/voices';
import { Blanket, SPOTS } from './Blanket';
import { Piece } from './Piece';

export const laid = (r: Reading): Stone[] => ('hand' in r ? r.hand.map((n, i) => ({ n, x: SPOTS[i]!, y: 0, up: true })) : r.cast.stones.filter((s) => !s.off));

/** One stone, with its name and its place in its row always beside it. */
export function About({ n }: { n: number }) {
  const r = rune(n);
  return (
    <div className="about"><Piece n={n} /><div>
      <h3>{r.name} <small>{r.letter}, {placeOf(n)} of {BAGS[bagOf(n)]!.count}: {low(r.means)}</small></h3>
      <p>{r.old}</p><p>{r.now}</p>
      <p><a href={'#rune-' + slug(n)}>More about {r.name}</a></p>
      {r.misused && <p className="small">Hate groups have used this shape as a badge. Here it is a letter with a name.</p>}
    </div></div>
  );
}

/** A reading: the stones where they lie, and what they come to. */
export function Told({ head, reading, film, question, again, voice, onVoice, children }: {
  head: React.RefObject<HTMLHeadingElement | null>; reading: Reading; film: Film | null; question: string; again: () => void; voice: Voice; onVoice: (v: Voice) => void; children: React.ReactNode;
}) {
  const told = tell(reading, voice), few = 'hand' in reading, made = BAGS[told.bag]!.made;
  const [rest, setRest] = useState(!film), [part, setPart] = useState<number | null>(null), [chosen, choose] = useState<number | null>(null), [peek, setPeek] = useState(false), [copied, setCopied] = useState('');
  const copy = () => navigator.clipboard.writeText(location.href).then(() => setCopied('Copied.'), () => setCopied('Copy the address at the top of the browser.'));
  const lit = chosen !== null ? [chosen] : part !== null && told.parts[part]!.at.length ? told.parts[part]!.at : undefined;
  return (
    <article className="reading">
      <div className="where">
        <Blanket stones={laid(reading)} few={few} film={film} lit={lit} chosen={chosen} peek={peek} onStone={(n) => { setPart(null); choose(chosen === n ? null : n); }} onRest={() => setRest(true)}>{film && !rest && <img className="tipped" src="./art/sack.webp" width="362" height="420" alt="" />}</Blanket>
        <div className="look" aria-live="polite">{rest && (chosen !== null ? <About n={chosen} /> : <p>Tap a stone to see what it means.</p>)}</div>
      </div>
      <div className="told" hidden={!rest}>
        {told.up > 0 && <p className="voice"><label>Who tells it <select value={voice} onChange={(e) => onVoice(e.target.value as Voice)}>{Object.entries(VOICES).map(([v, o]) => <option key={v} value={v}>{o.label}</option>)}</select></label><span>{VOICES[voice].by}</span></p>}
        {question && <p className="question">{question}</p>}
        <h1 ref={head} tabIndex={-1}>{told.up === 0 ? 'Nothing to say' : few ? 'Your three stones' : `${told.up} landed face up`}</h1>
        {told.up === 0 && <p className="words">Every one of them fell on its face. That has a chance of about one in {(2 ** BAGS[told.bag]!.count).toLocaleString()}. Go and tell somebody.</p>}
        <ol className="parts">
          {told.parts.map((p, i) => (
            <li key={p.name}><button aria-pressed={part === i} onClick={() => { choose(null); setPart(part === i ? null : i); }}>
              <span className="pics">{p.at.map((n) => <Piece key={n} n={n} />)}</span>
              <span><span className="name">{p.name}{p.at.length > 0 && <>: {p.at.map((n) => rune(n).name).join(' and ')}</>}</span><span className="words">{p.says}</span><span className="small">{p.why}</span></span>
            </button></li>
          ))}
        </ol>
        {told.down.length > 0 && <p>{told.down.length === 1 ? 'One' : told.down.length} landed face down. {told.down.length === 1 ? 'It is' : 'They are'} not for today. {told.seen > 0 && <button className="plain" aria-pressed={peek} onClick={() => setPeek(!peek)}>{peek ? 'Turn them back' : 'Turn them over anyway'}</button>}</p>}
        <p className="small">Say the lines one after another, as if they were about your question, and change any word that is wrong. The {made === 'stone' ? 'stones do' : made + ' does'} not mind.</p>
        {children}
        <p className="after"><button className="plain" onClick={copy}>Copy a link to this</button> <button className="plain" onClick={() => print()}>Print it</button> <button className="plain" onClick={again}>Ask something else</button> <span role="status">{copied}</span></p>
        <ul className="paper">{[...new Set(told.parts.flatMap((p) => p.at))].map((n) => { const r = rune(n); return <li key={n}><b>{r.name}.</b> {r.old} {r.now}</li>; })}</ul>
        <p className="small after">Private, unless you share it. The link holds your stones, in a part that a browser does not send to any server. Your question and your note are not in it.</p>
      </div>
    </article>
  );
}
