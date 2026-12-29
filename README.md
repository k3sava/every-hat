# every hat

4,173 short lessons from 373 episodes of [Lenny's Podcast](https://www.lennysnewsletter.com/podcast), sorted by the fifteen jobs one founder does alone. Each job has a hat.

**Open it: https://k3sava.github.io/every-hat/**

- Every hat, face and stroke is drawn live by code. `src/pen.js` is the pen, `src/hats.js` holds the hats, `src/stage.js` stacks them and lets them sway. No page loads a picture file.
- The lessons were read and written with AI, in plain words, each with its guest, date and time. "Do this" lines are suggestions, not the guest's words.
- Made by a listener. Free to read, and not connected with Lenny Rachitsky or the podcast. The transcripts belong to Lenny and are not in here.

## Build

Node 20 or newer, nothing to install.

    node tools/site.mjs /every-hat/ https://k3sava.github.io

The finished site lands in `dist/`, and its copy on the `gh-pages` branch is what's online.

## Fonts

Anek Latin and Literata, both under the SIL Open Font License (`src/fonts`).
