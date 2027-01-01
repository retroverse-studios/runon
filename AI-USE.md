# How generative AI was used

## What generative AI models did

- **The brief.** Wrote it, from the cartridge's brief and book.
- **The app.** Wrote the code, the tests, 138 phrases for stones that land together, and eleven more voices to tell the reading, with 110 lines each. The other words are the cartridge's, which a model wrote too.
- **The map.** Chose the 17 things, read the pages about them, and wrote what the map says. The coast is drawn by a program.
- **The art.** Painted three looks on trial, and then the tree, the two blankets, the bag, and the blank stones, wood and bone. The stones and the runes on them are drawn by a program that a model wrote, and never by an image model, because image models make up letters.

## What Michael Borck did

I asked for the web version, chose the look, and asked for its tree and squirrel to stay our own. I asked for the voices that NUMERON and ASTRON have. I am a long-time watcher of the 2600 scene who makes things with AI, and not an expert on runes.

## What AI did not make

- The runes, their names and the old poems about them. The people who study them worked out what we know. The verses are shown in Old English, Norwegian and Icelandic, copied by a program from [Wikisource](https://en.wikisource.org/wiki/Rune_poems).
- The finds on the map. Archaeologists, museums and runologists did that work, and each one links to them.
- The coast on the map, which is from [Natural Earth](https://www.naturalearthdata.com/), in the public domain.
- The typefaces, Limelight and Alegreya Sans, under the SIL Open Font License.
- React, Vite, TypeScript and Vitest, which the app is built with, and Python, Pillow, numpy and scipy, which prepare its words and pictures.

## How the work is checked

- I check the work by playing it. I do not review the code line by line; the automated checks below do that job.
- A program throws each bag 700 times. It checks that a stone is as likely to land one way up as the other, that each is nearest the middle about as often as the rest, and that none is upside down or off the blanket.
- It makes links and opens them again, and feeds the page broken ones.
- Another plays the page in a browser at four sizes. It shakes the bag, waits for the stones, checks that every rune has its name beside it and can be tapped, opens the pages of the runes, drags a stone of its own across the blanket, and looks for errors.
- It has all twelve voices tell the same throw, and checks that the stones and their places stay the same.
- It prints readings, the longest of them included, and checks that each is on one sheet.
- A model looked up every place, date and translation on the map, and links the pages it read. Nobody who studies runes has checked it. Three of the 17 rest on Wikipedia alone.
- The Old English verses were compared with a second copy, line by line. The Norwegian and Icelandic ones have been in one copy only, so they are not checked that way.

Mistakes may remain. If you find one, please [open an issue](https://github.com/retroverse-studios/runon/issues) or send a pull request.

## The project history

Commits that a model helped with carry a `Co-Authored-By` line. So far that is all of them.
