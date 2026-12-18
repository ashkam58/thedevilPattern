# Growing Patterns — Five Dream Nights (Pattern Quest · App 2)

An interactive, musical maths app for Grade 5–6 learners (and Math Kangaroo practice), made by [LearnFun](https://learnfun.in).
It follows the number ideas children meet in *The Number Devil* by Hans Magnus Enzensberger. The characters and wording are LearnFun's own. Read the book alongside for the story.

## What children do

Five "dream nights", each a hands-on lesson:

| Night | Pattern | Built by the child |
|---|---|---|
| 1 · Matchstick Towers | Linear growth: 1 + 3 × n | A row of matchstick squares |
| 2 · Staircase Numbers | Triangle numbers 1, 3, 6, 10… | Block staircases, then a two-staircase proof |
| 3 · Square Numbers | n × n = 1 + 3 + 5 + … | Odd-numbered L-layers |
| 4 · Rabbit Numbers | Fibonacci | A spiral of squares |
| 5 · The Number Pyramid | Pascal's triangle, doubling rows | Each circle = the two above it |

Each night runs: guess → build → predict → spot the step → predict stage 10 → name the rule (with an animated visual proof) → use the rule → checks.
After the nights come Easy, Medium and Hard practice rounds (31 question types, new numbers every time), a Boss round (14 contest-style puzzles), Mastery Mix and Fix-it Review.

## For parents and teachers

- **Teacher view:** open the ☰ menu → *Teacher / parent view*, or add `#teacher` to the URL. It shows every attempt, hints used, time spent, concept mastery, common mistakes, the child's opening guesses, and full worked solutions.
- Progress is saved in the browser (localStorage). No account, no data leaves the device.
- Voice coach, music and sound effects can each be switched off. The app works fully without sound.
- Works on desktop, tablet and phone, and with a keyboard (1–5 / A–E to answer, Enter to continue).

## Run it

It is a static site with no build step. Open `index.html` through any web server, for example:

```
python -m http.server 8000
```

then visit http://localhost:8000. It also works on GitHub Pages from the repository root.

Uses [Tone.js](https://tonejs.github.io/) and [GSAP](https://gsap.com/) from a CDN, plus the Web Speech API.

## Contact LearnFun

- Website: https://learnfun.in
- WhatsApp: [+91 80024 16363](https://wa.me/918002416363)
- Phone: +91 88396 94312
