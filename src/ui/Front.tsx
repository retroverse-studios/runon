import { useState } from 'react';
import { BAGS } from '../core/runes';
import { ASKED } from '../core/shelf';
import { Piece } from './Piece';

export type Way = { bag: number; few: boolean };
export const NOTES = ['The oldest row. Its names had to be worked out backwards.', 'The row the Vikings used. Its two poems are short and gloomy.', 'The row from England. Its poem has a verse for each, and one may be a beaver.'];
/** For the pictures of the bags: a few from each row, and none of the ones on the care list. */
export const SHOWN = [[4, 18, 11], [25, 27, 36], [50, 51, 67]];

export function Front({ question, ask, begin, shelf }: { question: string; ask: (q: string) => void; begin: (w: Way) => void; shelf: React.ReactNode }) {
  const [bag, setBag] = useState(0);
  return (
    <div className="front">
      <section className="hero">
        <img className="paint" src="./art/front.webp" width="1304" height="860" alt="A red squirrel sits in the top of a leather bag, at the foot of a great mossy tree. There is a lantern beside it, snow all round, and green northern lights." />
        <form onSubmit={(e) => { e.preventDefault(); begin({ bag, few: false }); }}>
          <h1>RUNON</h1>
          <p className="lead">Tip a bag of runes out on a blanket, and read the ones that land face up.</p>
          <label className="asked">What is on your mind? <input value={question} maxLength={ASKED} autoComplete="off" onChange={(e) => ask(e.target.value)} /></label>
          <fieldset><legend>Which bag?</legend>
            {BAGS.map((b, i) => (
              <label key={b.name} className="bag"><input type="radio" name="bag" checked={bag === i} onChange={() => setBag(i)} />
                <span className="heap">{SHOWN[i]!.map((n) => <Piece key={n} n={n} blank />)}</span><b>{b.name.replace(/^The /, '')}</b><small>{b.count} of {b.made}</small></label>
            ))}
          </fieldset>
          <p className="small note">{NOTES[bag]}</p>
          <p className="ways"><button className="go">Tip out the whole bag</button> <button type="button" className="plain" onClick={() => begin({ bag, few: true })}>Take only three</button> <a className="plain" href="#own">Use my own stones</a></p>
        </form>
      </section>
      <section className="how">
        <h2>How to read a blanket</h2>
        <ul>
          <li><b>The middle is you.</b> The nearest stone says how it is. The next one is the snag, and the third is something to try.</li>
          <li><b>Two that lie together are one thing.</b> A present beside a cold snap is a present that melts.</li>
          <li><b>The furthest is only passing.</b> Wave to it.</li>
          <li><b>Face down is not for today.</b> You can turn them over. Everybody does.</li>
        </ul>
      </section>
      {shelf}
      <section className="letters">
        <div><h2>They were letters</h2>
          <p>People wrote with runes for more than a thousand years, all over the north of Europe. They put their names on combs, and sent each other notes on sticks. One from Bergen in Norway tells somebody to go home.</p>
          <p><a href="#map">A map of 17 real ones</a>, from Greenland to the Black Sea, and where they are now.</p>
          <p>Throwing them on a blanket to see what comes up is mostly modern. The tree, and the squirrel that carries messages up and down it, are from Norse poems written down in the 1200s.</p></div>
        <div><h2>And what they are not</h2>
          <p>Hate groups have taken up some of them as badges. RUNON does not use them that way. Here a rune always has its name and its place in its row beside it, and there is only one of each in a bag.</p></div>
      </section>
      <section className="more">
        <a href="https://runon-2600.retroverse.studio/runon-book.pdf"><img src="./art/book.jpg" width="1000" height="709" alt="" loading="lazy" /><b>The book for beginners</b><span>How to make a bag of your own from pebbles, a stick or a cereal box, with all 69 runes and a story about some stairs. 84 pages, and free.</span></a>
        <a href="https://runon-2600.retroverse.studio/"><img src="./art/atari.png" width="640" height="424" alt="" loading="lazy" /><b>The Atari version</b><span>A cartridge that shakes the bag and draws three. The code it shows at the end opens here too.</span></a>
      </section>
    </div>
  );
}
