import { BAGS, bagOf, rune } from '../core/runes';

const at = (l: number[][]) => l.map(([x, y]) => `${27 + x! * 7.8},${22 + y! * 6.6}`).join(' ');
/** A painted stone, or a piece of wood or bone, with the rune on it unless it is left blank. The strokes are the cartridge's own. */
export function Piece({ n, blank }: { n: number; blank?: boolean }) {
  return (
    <svg className={`piece ${BAGS[bagOf(n)]!.made}`} viewBox="0 0 100 126" aria-hidden="true" style={{ backgroundPosition: `${(n % 4) * 100 / 3}% 0` }}>
      {!blank && <g fill="none" strokeLinecap="round" strokeLinejoin="round">{(['deep', 'red'] as const).map((c) => <g key={c} className={c}>{rune(n).lines.map((l, i) => <polyline key={i} points={at(l)} />)}</g>)}</g>}
    </svg>
  );
}
