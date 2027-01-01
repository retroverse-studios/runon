# RUNON

Tip a bag of runes out on a blanket, and read the ones that land face up.

**[Tip out the bag](https://runon.retroverse.studio/)**

It is the big web version of [the Atari 2600 cartridge](https://github.com/retroverse-studios/runon-2600), one of [the Fortune Machines](https://fortune.retroverse.studio/).

**Status, 2027-01-01:** everything in the brief is built, and it can be played from start to finish. Choose one of three bags, shake it, and tip it out, or take only three. Twelve voices can tell the reading, from a pirate captain to one with no jokes. It can be kept in the browser with a note, or sent as a link. You can lay out stones of your own, and all 69 runes have a page each, with their old verses. There is a map of 17 real things with runes on them, and a reading prints on one sheet. [`BRIEF.md`](BRIEF.md) is the plan and [`JOURNAL.md`](JOURNAL.md) is the story so far.

It is for fun. There is no scientific evidence that stones in a bag can tell anybody anything, and nothing here predicts anything. Hate groups misuse some runes. This project does not, and the brief says what it does about it.

## Building it

    pnpm install
    pnpm dev
    pnpm test
    pnpm build

After a build, `node tests/look.mjs OUT` plays it in Chrome at four sizes and leaves pictures in the folder `OUT`. The voices are text files in [`src/core/voices/`](src/core/voices), and can be changed there. `python3 tools/words.py` makes `src/core/words.json` from the cartridge's words, in `../runon-2600`, `words/pairs.txt` and `words/verses.txt`. `python3 tools/art.py` makes the pictures from the paintings, which are not in the repo. `python3 tools/map.py COAST` draws the map from `words/finds.txt` and Natural Earth's `ne_50m_land.geojson`.

## Who made this, and how

RUNON is made with the help of generative AI models, under the direction of Michael Borck. [`AI-USE.md`](AI-USE.md) says which parts, and how the work is checked.

## Licence

The code is under the MIT licence ([`LICENSE`](LICENSE)). The words, pictures and documents are under CC BY-NC-SA 4.0 ([`LICENSE-DOCS`](LICENSE-DOCS)).
