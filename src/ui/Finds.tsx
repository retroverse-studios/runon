import { useEffect, useRef, useState } from 'react';
import map from '../core/map.json';
import { bySlug, rune } from '../core/runes';
import { Piece } from './Piece';

const { high, land, names, finds } = map, pc = (v: number, of: number) => `${v / of * 100}%`;

/** Real things with runes on them: a map that stays in sight, and a list that it follows. */
export default function Finds({ head }: { head: React.RefObject<HTMLHeadingElement | null> }) {
  const [here, setHere] = useState(-1), list = useRef<HTMLOListElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, [head]);
  useEffect(() => {
    const items = [...list.current!.children];
    const watch = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) setHere(items.indexOf(e.target)); }, { rootMargin: matchMedia('(max-width: 760px)').matches ? '-55% 0px -44% 0px' : '-35% 0px -64% 0px' });
    items.forEach((i) => watch.observe(i));
    return () => watch.disconnect();
  }, []);
  const go = (i: number) => { const item = list.current!.children[i]!; item.querySelector('h2')!.focus({ preventScroll: true }); item.scrollIntoView({ block: 'start' }); };
  return (
    <article className="finds">
      <header><h1 ref={head} tabIndex={-1}>Where they were found</h1>
        <p className="lead">People really wrote with these. Here are {finds.length} of the things they wrote on, oldest first.</p></header>
      <div className="chart">
        <div className="sheet" style={{ aspectRatio: `1000 / ${high}` }}>
          <svg viewBox={`0 0 1000 ${high}`} aria-hidden="true">
            <defs><linearGradient id="snow" x2="0.4" y2="1"><stop stopColor="#f4f8f3" /><stop offset="1" stopColor="#b3cbd0" /></linearGradient></defs>
            <path className="shore" d={land} /><path className="land" d={land} />
            {names.map((n) => <text key={n.name} x={n.at[0]} y={n.at[1]} data-sea={n.sea || undefined}>{n.name}</text>)}
            {finds.map((f) => <g key={f.id}><path className="thread" d={`M${f.at}L${f.pin}`} /><circle cx={f.at[0]} cy={f.at[1]} r="4.5" /></g>)}
          </svg>
          <ul>{finds.map((f, i) => <li key={f.id} style={{ left: pc(f.pin[0]!, 1000), top: pc(f.pin[1]!, high) }}><button aria-label={`${i + 1}: ${f.name}, ${f.where}`} aria-current={here === i || undefined} onClick={() => go(i)}>{i + 1}</button></li>)}</ul>
        </div>
      </div>
      <ol className="things" ref={list}>
        {finds.map((f, i) => (
          <li key={f.id} data-here={here === i || undefined}>
            <h2 tabIndex={-1}><span>{i + 1}</span> {f.name}</h2>
            <p className="name">{f.when}. {f.where}.</p>
            <p className="words">{f.says}</p>
            {f.spelt.length > 0 && <ul className="spelt">{f.spelt.map((s, k) => { const n = bySlug(s); return <li key={k}><a href={'#rune-' + s}><Piece n={n} /><small>{rune(n).name}</small></a></li>; })}</ul>}
            <p>{f.tell}</p>
            <p><b>Now:</b> {f.now}</p>
            <p className="small">Read more: {f.more.map((m, k) => <span key={m.href}>{k > 0 && ', '}<a href={m.href}>{m.name}</a></span>)}</p>
          </li>
        ))}
      </ol>
      <footer className="small"><p>The letters are drawn as they are on our stones. The real ones are each a bit different.</p><p>We read all of this on the pages linked here, on 31 December 2026. Things move, and museums close rooms, so ask before you travel. If something is wrong, <a href="https://github.com/retroverse-studios/runon/issues">please tell us</a>.</p><p>The coast is from <a href="https://www.naturalearthdata.com/">Natural Earth</a>.</p></footer>
    </article>
  );
}
