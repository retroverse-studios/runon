import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { tip, type Film } from '../core/cast';
import { draw } from '../core/dice';
import { link, unlink, type Reading } from '../core/link';
import { BAGS, bySlug, rune } from '../core/runes';
import { put, read as shelf, type Saved } from '../core/shelf';
import { title } from '../core/tell';
import { voiced, type Voice } from '../core/voices';
import { Blanket, drop, Sack } from './Blanket';
import { Front, type Way } from './Front';
import { Keep } from './Keep';
import { Own } from './Own';
import { All, One } from './Runes';
import { Shelf } from './Shelf';
import { Told } from './Told';

/** The coast is a lot to send to somebody who may never look at the map. */
const Finds = lazy(() => import('./Finds'));
const CODE = 'https://github.com/retroverse-studios/runon', TITLE = document.title, VOICE = 'runon-voice';
/** What is written and not saved. The browser keeps it with this page of its history. */
type Draft = { id: string | null; asked: string; note: string };
/** A reading on the blanket. Its code is made once, because a link is scrambled afresh each time. */
type Open = { reading: Reading; code: string; film: Film | null };
/** A page that is not a reading: a rune's number, or one of the others. */
type Place = 'runes' | 'own' | 'map' | number | null;
const placeFor = (t: string): Place => { if (t === 'runes' || t === 'own' || t === 'map') return t; const n = t.startsWith('rune-') ? bySlug(t.slice(5)) : -1; return n < 0 ? null : n; };
/** A browser may refuse to say what it has stored. */
const stored = (): Saved[] => { try { return shelf(localStorage); } catch { return []; } };

/** Who told the last one. */
const teller = (): Voice => { try { const v = localStorage.getItem(VOICE); return voiced(v) ? v : 'house'; } catch { return 'house'; } };

export function App() {
  const [voice, setVoice] = useState(teller);
  const [way, setWay] = useState<Way | null>(null), [open, setOpen] = useState<Open | null>(null), [question, ask] = useState(''), [list, setList] = useState(stored);
  const [kept, setKept] = useState<Saved | null>(null), [note, setNote] = useState(''), [said, say] = useState(''), [leaving, setLeaving] = useState(false), [trouble, setTrouble] = useState(''), [place, setPlace] = useState<Place>(() => placeFor(location.hash.slice(1)));
  const top = useRef<HTMLHeadingElement>(null);

  const clear = () => { setOpen(null); setWay(null); ask(''); setKept(null); setNote(''); say(''); setLeaving(false); setTrouble(''); };
  const lay = (reading: Reading, code: string, mine: Saved | null) => { clear(); setOpen({ reading, code, film: null }); setKept(mine); ask(mine?.asked ?? ''); setNote(mine?.note ?? ''); };
  // A link with a reading in it, from the cartridge or from a friend, or one that was saved here.
  useEffect(() => {
    const go = () => {
      const code = location.hash.slice(1), to = placeFor(code), reading = unlink(code); setPlace(to); if (to !== null) { clear(); return; }
      if (!reading) { clear(); if (code) setTrouble('That link does not hold a reading this page knows. Part of it may be missing.'); return; }
      const had = history.state as Draft | null;
      lay(reading, code, stored().find((r) => (had ? r.id === had.id : r.code === code)) ?? null);
      if (had) { ask(had.asked); setNote(had.note); }
    };
    go(); addEventListener('popstate', go);
    return () => removeEventListener('popstate', go);
  }, []);
  // Not at every key: some browsers count.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => history.replaceState({ id: kept?.id ?? null, asked: question, note } satisfies Draft, ''), 300);
    return () => clearTimeout(t);
  }, [open, kept, question, note]);
  const film = open?.film;
  useEffect(() => { if (!film) { if (way || open || place !== null) top.current?.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); } }, [way, open?.code, place]);
  useEffect(() => { document.title = typeof place === 'number' ? `${rune(place).name}: RUNON` : place ? `${{ own: 'Your own stones', runes: 'The 69 runes', map: 'Where they were found' }[place]}: RUNON` : open ? `${title(open.reading)}: RUNON` : TITLE; }, [open, place]);

  const show = (reading: Reading, film: Film | null) => {
    const code = link(reading);
    history.pushState({ id: null, asked: question, note: '' } satisfies Draft, '', '#' + code);
    setPlace(null); setOpen({ reading, code, film });
  };
  const pour = () => {
    const { bag, few } = way!, b = BAGS[bag]!, film = few ? drop(draw(b.count, 3).map((i) => b.first + i), bag) : tip(bag);
    show(few ? { hand: film.cast.stones.map((s) => s.n) } : { cast: film.cast }, film);
  };
  const leave = () => { if (location.hash) history.pushState(null, '', location.pathname + location.search); setPlace(null); clear(); };
  // Going on to another question does not drop a note without asking.
  const loose = note.trim() !== (kept?.note ?? '') || (kept !== null && question.trim() !== kept.asked);
  const again = () => { if (open && loose) setLeaving(true); else leave(); };
  const save = () => {
    try {
      const one = put(localStorage, { id: kept?.id ?? null, code: open!.code, asked: question, note });
      setKept(one); ask(one.asked); setNote(one.note); setList(stored()); setLeaving(false); say('Saved in this browser.');
    } catch { setLeaving(false); say('This browser will not store anything for this page, so it cannot be saved. You can still copy the link.'); }
  };
  const typed = () => { say(''); setLeaving(false); };

  return (
    <>
      <header className="bar">
        <button className="brand" onClick={again}>RUNON</button>
        {!way && !open && place === null && list.length > 0 && <button className="plain" onClick={() => document.getElementById('readings')?.scrollIntoView()}>Your readings ({list.length})</button>}
        <a href="#runes" aria-current={place === 'runes' ? 'page' : undefined}>Runes</a>
        <a href="#map" aria-current={place === 'map' ? 'page' : undefined}>Map</a>
        <a href="https://runon-2600.retroverse.studio/">Atari version</a>
      </header>
      <main>
        {trouble && <p className="trouble" role="alert">{trouble}</p>}
        {place === 'runes' ? <All head={top} /> : typeof place === 'number' ? <One key={place} n={place} head={top} /> : place === 'map' ? <Suspense fallback={<p className="page">Unrolling the map.</p>}><Finds head={top} /></Suspense> : place === 'own' ? <Own head={top} question={question} ask={ask} onRead={(r) => show(r, null)} /> : open ? (
            <Told key={open.code} head={top} {...open} question={question} again={again} voice={voice} onVoice={(v) => { setVoice(v); try { localStorage.setItem(VOICE, v); } catch { /* then it is for this visit only */ } }}>
              <Keep question={question} ask={(q) => { ask(q); typed(); }} note={note} write={(n) => { setNote(n); typed(); }} saved={kept !== null} changed={loose} said={said} leaving={leaving} save={save} leave={leave} />
            </Told>
        ) : way ? (
          <div className="reading ready">
            <div className="where"><Blanket stones={[]}><Sack few={way.few} onTip={pour} /></Blanket></div>
            <div className="told"><h1 ref={top} tabIndex={-1}>{question || 'Think of a question'}</h1><p>{way.few ? 'Three stones, one at a time.' : `All ${BAGS[way.bag]!.count} will fall, and about half will land on their faces.`} {BAGS[way.bag]!.name}.</p><p><button className="plain" onClick={leave}>Go back</button></p></div>
          </div>
        ) : <Front question={question} ask={ask} begin={setWay} shelf={<Shelf list={list} onList={setList} onOpen={(r) => { history.pushState({ id: r.id, asked: r.asked, note: r.note } satisfies Draft, '', '#' + r.code); lay(unlink(r.code)!, r.code, r); }} />} />}
      </main>
      <footer>
        <p>It is for fun. The throw is fair, and there is no scientific evidence that stones in a bag tell anybody anything. Nothing here predicts anything. Mistakes may remain. If you find one, please <a href="https://github.com/retroverse-studios/runon/issues">tell us</a>.</p>
        <p>RUNON is made by <a href="https://retroverse.studio/">RetroVerse Studios</a> with the help of generative AI models, the paintings included. <a href={CODE + '/blob/main/AI-USE.md'}>How AI was used</a>. It is free, and <a href={CODE}>the code is open</a>. It is one of <a href="https://fortune.retroverse.studio/">the Fortune Machines</a>.</p>
      </footer>
    </>
  );
}
