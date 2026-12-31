import { BAGS, bagOf, kin, low, placeOf, rune, RUNES, slug } from '../core/runes';
import { Piece } from './Piece';

type Head = { head: React.RefObject<HTMLHeadingElement | null> };
const PLACES = ['How it is', 'The snag', 'Something to try'], SHORT = ['Elder', 'Younger', 'Anglo-Saxon'], TONGUE: Record<string, string> = { 'Old English': 'ang', Norwegian: 'non', Icelandic: 'non' };

/** All of them, in their three rows. */
export const All = ({ head }: Head) => (
  <article className="page">
    <h1 ref={head} tabIndex={-1}>The 69 runes</h1>
    <p className="lead">Three rows, from three times and places. They were letters, and each had a name that was also a word.</p>
    {BAGS.map((b) => (
      <section key={b.name}><h2>{b.name}</h2><p>{b.about}</p>
        <ol className="row">{RUNES.slice(b.first, b.first + b.count).map((r, i) => <li key={r.name}><a href={'#rune-' + slug(b.first + i)}><Piece n={b.first + i} /><b>{r.name}</b><small>{i + 1}. {r.letter}<br />{low(r.means)}</small></a></li>)}</ol>
      </section>
    ))}
  </article>
);

/** One rune, with its verse if there is one. */
export function One({ n, head }: { n: number } & Head) {
  const r = rune(n), bag = BAGS[bagOf(n)]!, others = kin(n), by = (d: number) => bag.first + (n - bag.first + d + bag.count) % bag.count;
  return (
    <article className="page one">
      <div className="big"><Piece n={n} /><p className="small">{placeOf(n)} of {bag.count} in {bag.name.replace('The', 'the')}</p></div>
      <div>
        <h1 ref={head} tabIndex={-1}>{r.name}</h1>
        <p className="lead">{r.means}. It stood for {r.letter}.</p>
        <p>{r.old}</p>
        {r.verses.map((v) => <figure key={v.tongue}><blockquote lang={TONGUE[v.tongue]}>{v.lines.map((l) => <span key={l}>{l}</span>)}</blockquote><figcaption className="small">Its verse in the {v.tongue} poem{/\[/.test(v.lines.join()) && '. What is in [ ] was put in by an editor'}</figcaption></figure>)}
        {!r.verses.length && <p className="small">There is no verse for it. If the oldest row had a poem, it is lost, and the name was worked out from the later rows.</p>}
        <h2>What you might do with it</h2><p>{r.now}</p>
        <dl>{PLACES.map((p, i) => <div key={p}><dt className="name">{p}</dt><dd className="words">{r.says[i]}</dd></div>)}<div><dt className="name">Lying next to another</dt><dd className="words">{r.thing}, or something {r.sort}</dd></div></dl>
        {r.misused && <p>Hate groups have used this shape as a badge. Here it is a letter with a name. The <a href="https://runon-2600.retroverse.studio/runon-book.pdf">beginner’s book</a> has two pages on how that happened, and how to be careful.</p>}
        {others.length > 0 && <><h2>The same letter in {others.length > 1 ? 'the other rows' : 'another row'}</h2><ul className="row kin">{others.map((k) => <li key={k}><a href={'#rune-' + slug(k)}><Piece n={k} /><b>{rune(k).name}</b><small>{SHORT[bagOf(k)]}<br />{low(rune(k).means)}</small></a></li>)}</ul></>}
        <p className="after"><a href={'#rune-' + slug(by(-1))}>Before it: {rune(by(-1)).name}</a> <a href={'#rune-' + slug(by(1))}>After it: {rune(by(1)).name}</a> <a href="#runes">All 69</a></p>
      </div>
    </article>
  );
}
