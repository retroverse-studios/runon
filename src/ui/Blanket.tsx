import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { lean, type Film, type Stone } from '../core/cast';
import { placeOf, rune } from '../core/runes';
import { Piece } from './Piece';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const SPOTS = [-.52, 0, .52];

/** The blanket under the tree, and the stones on it. With a film they tumble out first. */
export function Blanket({ stones, few, film, lit, chosen, peek, onStone, onRest, onMove, children }: {
  stones: Stone[]; few?: boolean; film?: Film | null; lit?: number[]; chosen?: number | null; peek?: boolean; onStone?: (n: number) => void; onRest?: () => void; onMove?: (n: number, x: number, y: number) => void; children?: React.ReactNode;
}) {
  const box = useRef<HTMLUListElement>(null), rest = useRef(onRest); rest.current = onRest;
  const [moving, setMoving] = useState(!!film && !still());
  useLayoutEffect(() => {
    if (!film) return;
    if (still()) { rest.current?.(); return; }
    setMoving(true);
    const all = [...box.current!.children] as HTMLElement[], { frames } = film, first = frames[0]!, began = performance.now() + 380; let id = 0;
    const show = (f: number) => all.forEach((el, i) => {
      const now = frames[f]!, x = now[i * 3]!, y = now[i * 3 + 1]!, z = now[i * 3 + 2]!, s = stones[i]!, out = z !== first[i * 3 + 2] || f === frames.length - 1;
      const p = Math.min(1, f / (frames.length * .62)), left = (1 - p) ** 2, turns = left * Math.PI * (4 + (i * 5) % 4), c = Math.cos(turns), set = (k: string, v: number) => el.style.setProperty(k, String(v));
      set('--x', x); set('--y', y); set('--z', z); set('--flip', Math.max(.06, Math.abs(c))); set('--turn', lean(s) + left * (i % 2 ? 420 : -420));
      el.style.visibility = out ? 'visible' : 'hidden'; el.toggleAttribute('data-up', c > 0 ? s.up : !s.up);
    });
    const run = (t: number) => {
      const f = Math.max(0, Math.floor((t - began) * .06));
      if (f >= frames.length - 1) { show(frames.length - 1); setMoving(false); rest.current?.(); return; }
      show(f); id = requestAnimationFrame(run);
    };
    show(0); id = requestAnimationFrame(run);
    return () => cancelAnimationFrame(id);
  }, [film]);
  // Somebody's own stones can be moved, by dragging or with the arrow keys.
  const held = useRef(0);
  const drag = (n: number) => onMove && {
    onPointerDown: (e: React.PointerEvent) => { held.current = n + 1; try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* the arrow keys still work */ } },
    onPointerMove: (e: React.PointerEvent) => {
      if (held.current !== n + 1) return;
      const s = box.current!.parentElement!, r = s.getBoundingClientRect(), css = getComputedStyle(s), v = (k: string) => parseFloat(css.getPropertyValue(k)), at = (d: number) => d / r.width * 100;
      onMove(n, (at(e.clientX - r.left) - v('--cx')) / v('--rx'), (at(e.clientY - r.top) - v('--cy')) / v('--ry'));
    },
    onPointerUp: () => { held.current = 0; }, onPointerCancel: () => { held.current = 0; },
    onKeyDown: (e: React.KeyboardEvent) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key], s = stones.find((s) => s.n === n); if (d && s) { e.preventDefault(); onMove(n, s.x + d[0]! * .06, s.y + d[1]! * .06); } },
  };
  return (
    <div className="scene" data-own={!!onMove || undefined} data-few={few || undefined} data-moving={moving || undefined}>
      <picture><source media="(max-width: 760px)" srcSet="./art/tall.webp" width="756" height="1200" /><img src="./art/wide.webp" width="1308" height="872" alt="A grey wool blanket on the snow, under a great tree, with northern lights in the sky. There is a lantern beside it, and a red squirrel looks on." /></picture>
      <ul ref={box}>
        {stones.map((s) => {
          const r = rune(s.n), seen = s.up || !!peek, style = { '--x': s.x, '--y': s.y, '--turn': few ? lean(s) / 4 : lean(s), zIndex: 10 + Math.round((s.y + 1) * 40) } as React.CSSProperties;
          return (
            <li key={s.n} style={style} data-up={seen || undefined} data-peek={(!s.up && peek) || undefined} data-lit={lit?.includes(s.n) || undefined} data-dim={(lit && !lit.includes(s.n)) || undefined}>
              <button disabled={!seen || moving} tabIndex={seen ? undefined : -1} aria-pressed={seen ? chosen === s.n : undefined} aria-label={seen ? `${r.name}, ${r.means}` : 'A stone, face down'} onClick={() => onStone?.(s.n)} {...drag(s.n)}>
                <span className="body"><Piece n={s.n} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      {/* The names lie over all the stones, so that none is hidden behind its neighbour. */}
      <ul className="tags" aria-hidden="true">{stones.filter((s) => s.up || peek).map((s) => <li key={s.n} style={{ '--x': s.x, '--y': s.y } as React.CSSProperties} data-up data-dim={(lit && !lit.includes(s.n)) || undefined}><span className="tag">{rune(s.n).name} <i>{placeOf(s.n)}</i></span></li>)}</ul>
      {children}
    </div>
  );
}

/** Three stones put down one after another, as a film. */
export function drop(hand: number[], bag: number): Film {
  const stones = hand.map((n, i) => ({ n, x: SPOTS[i]!, y: 0, up: true })), many = 132;
  const frames = Array.from({ length: many }, (_, f) => Float32Array.from(stones.flatMap((s, i) => {
    const t = (f - i * 34) / 60, z = t < 0 ? .8 : t < .3 ? .8 * (1 - (t / .3) ** 2) : t < .5 ? .16 * (1 - ((t - .4) / .1) ** 2) : 0;
    return [s.x, s.y, z];
  })));
  return { cast: { bag, stones }, frames };
}

/** The bag. Hold to shake, let go to tip it out. A tap will do, and so will shaking the phone. */
export function Sack({ few, onTip }: { few: boolean; onTip: () => void }) {
  const [state, setState] = useState<'still' | 'shaking' | 'tipped'>('still'), [phone, setPhone] = useState(''), done = useRef(false), from = useRef(0), later = useRef(0);
  const shake = () => { if (done.current) return; clearTimeout(later.current); from.current = performance.now(); setState('shaking'); };
  const tip = () => { if (done.current) return; done.current = true; setState('tipped'); onTip(); };
  const go = () => { if (!from.current) return; later.current = window.setTimeout(tip, Math.max(0, 450 - (performance.now() - from.current))); };
  useEffect(() => () => clearTimeout(later.current), []);
  const can = typeof DeviceMotionEvent !== 'undefined' && typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  useEffect(() => {
    if (phone !== 'on') return;
    let hard = 0, quiet = 0;
    const feel = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity; if (!a || done.current) return;
      const g = Math.abs(Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) - 9.8);
      if (g > 7) { hard++; clearTimeout(quiet); if (hard === 3) { from.current = performance.now(); setState('shaking'); } quiet = window.setTimeout(() => { if (hard >= 3) tip(); hard = 0; }, 420); }
    };
    addEventListener('devicemotion', feel);
    return () => { removeEventListener('devicemotion', feel); clearTimeout(quiet); };
  }, [phone]);
  const listen = async () => {
    const ask = (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
    try { setPhone(!ask || (await ask()) === 'granted' ? 'on' : 'no'); } catch { setPhone('no'); }
  };
  return (
    <>
      <button className="sack" data-state={state} aria-label={few ? 'Shake the bag, and take three stones' : 'Shake the bag, and tip it out'} disabled={state === 'tipped'}
        onPointerDown={(e) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* it can still be let go */ } shake(); }} onPointerUp={go} onPointerCancel={go} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); shake(); } }} onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(); } }}
        onClick={(e) => { if (e.detail === 0 && !from.current) { shake(); go(); } }}><img src="./art/sack.webp" width="362" height="420" alt="" draggable={false} /></button>
      {state !== 'tipped' && <div className="hint"><p>{state === 'shaking' ? 'Let go when you have had enough.' : 'Hold the bag to shake it. Let go to ' + (few ? 'take three.' : 'tip it out.')}</p>
        {can && (phone === 'on' ? <p className="small">Now shake the phone, and then hold it still.</p> : phone === 'no' ? <p className="small">The phone would not say when it moves. Hold the bag instead.</p> : <button className="plain" onClick={() => void listen()}>Or shake the phone</button>)}</div>}
    </>
  );
}
