# Algo Atlas

[![CI](https://github.com/tonbiattack/algo-patterns/actions/workflows/ci.yml/badge.svg)](https://github.com/tonbiattack/algo-patterns/actions/workflows/ci.yml)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-181717?logo=github)](https://tonbiattack.github.io/algo-patterns/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Learn algorithm patterns by watching them, one step at a time.**

Algo Atlas is a learning site for applied algorithm patterns, available in Japanese and English. Each plate plays a deterministic execution trace — input, comparison, update, output — synchronized with the highlighted line of code. Everything runs in the browser; there is no login and no server.

**[Open the live site →](https://tonbiattack.github.io/algo-patterns/)** (Japanese UI) ／ [日本語 README](README.md)

![Home screen with the execution trace player and the plate index](docs/images/home-light.webp)

## Features

- **198 animated plates** across arrays, two pointers, sliding windows, stacks, maps, trees, graphs, DP tables, and bits.
- **Trace playback** — step forward/back, play/pause, speed, seek, reset. Timers are always disposed on stop.
- **Code in three languages** — TypeScript, Python, and Go, with copy and line highlighting (TypeScript).
- **Editable inputs** — change the input, try presets and boundary cases. No arbitrary code execution.
- **Pattern-selection quiz** — 15 questions about choosing a pattern from problem features.
- **Quiz game "Algorithm Rush"** — a timed run mixing 15 pattern-selection questions and 26 complexity questions, with three lives and a shrinking clock. A streak multiplier and speed bonus grow the score; ranks and high scores are saved in the browser. Escape or a button ends the run at any time to show the result, and Enter starts another attempt immediately.
- **Learning roadmap and progress** — progress is stored only in `localStorage`.
- **Slideshow mode** — play lessons continuously from all lessons, a category, difficulty, selection, unseen/weak areas, or due reviews. Reading time and diagram speed are set independently; supports loops (once/count/infinite), shuffle, repeating with different inputs, fullscreen, and screen wake lock. Auto-display does not count as completing a lesson.
- **Accessible** — responsive, dark mode, keyboard controls, `prefers-reduced-motion`, and no color-only state.

## Screenshots

English pages are generated at build time under /en/lessons/<id>/ and linked with hreflang. The Japanese pages remain at /lessons/<id>/.

| Trace and code | Pattern quiz |
| --- | --- |
| ![Two Sum plate in English with the trace player](docs/images/lesson-two-sum-en.jpg) | ![Verification dashboard in English](docs/images/verification-en.jpg) |
| ![Dijkstra plate with graph, distance table, and highlighted TypeScript line](docs/images/lesson-dijkstra.webp) | ![Quiz with four options and 01 / 15 progress](docs/images/quiz-selection.webp) |

## Quick start

Node.js **22 or newer** is required.

```bash
npm install
npm run dev      # http://localhost:5173/
npm run check    # ESLint + type check + tests
npm run build    # type check + production build (dist/)
```

`npm run preview` does not apply the production `base`; to inspect the sub-path build locally, run:

```bash
npx vite preview --base /algo-patterns/
```

## What is verified

- 1,041 tests execute every plate's default input, presets, and boundary cases, and compare the exact output.
- Traces are deterministic, step lines stay inside the TypeScript source, and frames do not mutate earlier steps.
- CI runs lint, type check, tests, and the GitHub Pages build on every push and pull request.
- All 594 code snippets (198 plates × TypeScript/Python/Go) are checked for syntax during development.
- Every one of the 198 lessons also has a fast-check property test (see [docs/property-inventory.md](docs/property-inventory.md)). Randomly generated inputs are compared against independently written reference implementations, brute force, or standard-library results; failures report the seed and shrinking path so they can be replayed with `PROPERTY_ONLY=<id> PROPERTY_REPRO="<seed>:<path>" npm test`. The short run (15 samples per lesson) is part of CI; `npm run property:soak -- --runs 1000` runs the longer search (about 5–6 s for 198,000 inputs here, while the 202 property tests take about 8 s). So far 0 lesson implementation bugs have been found. These tests are empirical checks over generated inputs, not a formal proof, and are separate from the 3-language execution checks above. Details and the current count are tracked in the [Japanese QA section](README.md#プロパティベーステストとランダム差分検証).

## Architecture

A lesson is data: `run(rawInput) => Trace`, where a trace is an array of complete frames. The UI renders frames and never knows the algorithm. The player moves an index, so seeking backward is exact.

```text
input string → parse → Lesson.run → Trace → Player → Stage + CodePane
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the lesson format and review checklist.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## Analytics

The public site uses [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) to count visits only. It is cookie-less, does not collect personal information, and never receives lesson inputs or learning progress. Replace the token in `index.html` when hosting your own fork.

## License

[MIT](LICENSE) © 2026 tonbiattack

All lesson text, diagrams, and code are original to this repository.


