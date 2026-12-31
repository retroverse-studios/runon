# How generative AI was used

## What generative AI models did

- **The brief.** Wrote it, from the cartridge's brief and book.
- **The app.** Wrote the code, the tests, and 138 phrases for stones that land together. The other words are the cartridge's, which a model wrote too.
- **The art.** Painted three looks on trial, and then the tree, the two blankets, the bag, and the blank stones, wood and bone. The stones and the runes on them are drawn by a program that a model wrote, and never by an image model, because image models make up letters.

## What Michael Borck did

I asked for the web version, chose the look, and asked for its tree and squirrel to stay our own. I am a long-time watcher of the 2600 scene who makes things with AI, and not an expert on runes.

## What AI did not make

- The runes, their names and the old poems about them. The people who study them worked out what we know.
- The typefaces, Limelight and Alegreya Sans, under the SIL Open Font License.
- React, Vite, TypeScript and Vitest, which the app is built with, and Python, Pillow, numpy and scipy, which prepare its words and pictures.

## How the work is checked

- I check the work by playing it. I do not review the code line by line; the automated checks below do that job.
- A program throws each bag 700 times. It checks that a stone is as likely to land one way up as the other, that each is nearest the middle about as often as the rest, and that none is upside down or off the blanket.
- It makes links and opens them again, and feeds the page broken ones.
- Another plays the page in a browser at four sizes. It shakes the bag, waits for the stones, checks that every rune has its name beside it and can be tapped, and looks for errors.

Mistakes may remain. If you find one, please [open an issue](https://github.com/retroverse-studios/runon/issues) or send a pull request.

## The project history

Commits that a model helped with carry a `Co-Authored-By` line. So far that is all of them.
