# ModelMath

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-171717?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-Chromium-2EAD33)
[![Next.js CI](https://github.com/BasuGM/Model-Math/actions/workflows/nextjs.yml/badge.svg)](https://github.com/BasuGM/Model-Math/actions/workflows/nextjs.yml)
[![GitHub Pages](https://github.com/BasuGM/Model-Math/actions/workflows/pages.yml/badge.svg)](https://github.com/BasuGM/Model-Math/actions/workflows/pages.yml)

**See how AI learns.** ModelMath teaches the math behind AI through 12 interactive lessons and a next-word playground.

- **Start with the basics.** Measure a spam filter’s accuracy, move a vector, compare distances, and sample a weighted coin.
- **Work up to training.** Experiment with matrix multiplication, conditional probability, softmax, cross-entropy, and gradient descent.
- **Train on one example.** Change the next-word scores, reveal the target, then take a gradient step and compare the probability and loss.

[Open ModelMath](https://basugm.github.io/Model-Math/)

![ModelMath homepage with the See how AI learns headline and a live next-word experiment](docs/images/hero.png)

**Home.** Edit the four scores for “I drank the” and watch the probabilities adjust before revealing the target.

## Quick start

Use Node.js 22.18 or later. Python 3.11 or later serves the static preview and browser tests.

```sh
npm ci
npm run dev
```

Open [the development site](http://127.0.0.1:3000/). To preview the production export, build and serve it locally.

```sh
npm run build
npm run serve
```

Open [the static preview](http://127.0.0.1:8080/). The build writes all 15 pages and their assets to `out/`. The lessons, fonts, and small training corpus are bundled with the site. Set `MODELMATH_PORT` to change the preview port.

## Screens

![Lesson catalog showing the six Easy and six Intermediate lessons](docs/images/lessons.png)

**Lesson catalog.** Start with percentages, vectors, and probability, or jump directly to concepts such as softmax and gradient descent.

![Vectors lesson showing an arrow on the coordinate plot with editable x and y fields](docs/images/vectors.png)

**Vectors.** Drag the arrow or edit either coordinate. The embedding and its length update together. Each lesson also includes an AI example, a math disclosure, and a quick check.

![Next-word playground comparing target probability and cross-entropy before and after a training step](docs/images/playground.png)

**Playground.** A one-hot prefix selects a weight row. After one default step, the target probability rises from 45.45% to 54.88% and the cross-entropy loss falls from 0.788 to 0.600.

## Stack

| Area | Tools |
| --- | --- |
| Application | Next.js 16 App Router and React 19 |
| Language and runtime | TypeScript 5, Node.js 22, and npm |
| Styling and typography | CSS custom properties based on Ramp design tokens, Geist Sans, and IBM Plex Mono |
| Interaction and plots | Native HTML controls, Canvas 2D plots, and CSS probability bars |
| Testing and preview | Node.js test runner, Playwright Chromium, and Python’s HTTP server |
| Delivery | GitHub Actions and GitHub Pages |

## How one training step works

```mermaid
flowchart LR
    Corpus["Corpus counts + 1"] -->|Natural log| Weights["Starting weight rows"]
    Prefix["Selected prefix"] -->|One-hot input| Scores["Scores from the active row"]
    Weights --> Scores
    Scores -->|Softmax| Probability["Next-word probabilities"]
    Probability --> Loss["Cross-entropy loss"]
    Target["Fixed target word"] --> Loss
    Probability --> Update["Training gradient"]
    Target --> Update
    Update -->|Update the active row| Weights
```

The conditional-probability lesson shows raw corpus frequencies. The playground adds one to each count before taking its logarithm, so each word gets a finite starting score. Training subtracts `0.5 × (probabilities − oneHot(target))` from the selected row. It leaves the other prefix’s weights intact.

## Verification

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The Node.js tests check the lesson math and compare the training update with a numerical gradient. Playwright serves only the exported files and checks all 15 routes, navigation, lesson controls, mobile layout, and the training and reset flow.

## GitHub Actions and Pages

[Next.js CI](.github/workflows/nextjs.yml) runs type checks, math tests, the production build, and Chromium tests on pushes and pull requests to `main`. It checks both an origin-root build and a `/Model-Math/` build.

[Deploy ModelMath to Pages](.github/workflows/pages.yml) reads the configured Pages base path, builds `out/`, and deploys it on pushes to `main` or manual runs from that branch.

You can preview the GitHub Pages build locally with the same base path on both commands.

```sh
NEXT_PUBLIC_BASE_PATH=/Model-Math npm run build
NEXT_PUBLIC_BASE_PATH=/Model-Math npm run serve
```

Open [the project-path preview](http://127.0.0.1:8080/Model-Math/). For a root-level host, omit the base path from both commands.
