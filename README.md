# wear any hat

55 questions founders ask, answered, and 4,173 short lessons, all from 373 episodes of [Lenny's Podcast](https://www.lennysnewsletter.com/podcast), sorted by the fifteen jobs one founder does alone. Each job has a hat.

**Open it: https://wearanyhat.iamkesava.com**

- The hats, faces and strokes are drawn live by code. `src/pen.js` is the pen, `src/hats.js` holds the hats, `src/stage.js` stacks them and lets them sway. No page loads a picture file. The drawing code was written with AI; Gemini did the current hats and layout.
- The lessons were read and written with AI, in plain words, each with its guest, date and time. "Do this" lines are suggestions, not the guest's words. Codex edited the copy, and every edit was read against the original before it went in.
- `src/data/answers.json` holds the answers. Each names the lessons it rests on, and the build stops if one is missing.
- Every page is plain HTML that reads with scripts off. Short lesson pages that repeat an episode page say `noindex`; the strongest, and those an answer cites, are listed for search.
- Made by a listener. Free to read, and not connected with Lenny Rachitsky or the podcast. The transcripts belong to Lenny and are not in here.

## Build

Node 20 or newer, nothing to install.

    node tools/site.mjs

The site's address is in one place, the `ADDRESS` file. Links, the page list, share links and `CNAME` all follow it.

`tools/dates.json` remembers when each page's words last changed, for the sitemap. The finished site lands in `dist/`, and its copy on the `gh-pages` branch is what's online.

## Fonts

Anek Latin and Literata, both under the SIL Open Font License (`src/fonts`).
