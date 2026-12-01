# DevOps Runner

[![CI Pipeline](https://github.com/gaaarrrgiiiiiiiiiii/devops-webapp/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/gaaarrrgiiiiiiiiiii/devops-webapp/actions/workflows/ci.yml)

**[Play DevOps Runner](https://gaaarrrgiiiiiiiiiii.github.io/devops-webapp/)**

DevOps Runner is an HTML5 Canvas game about keeping a production cluster online. Jump over ground hazards, duck under flying attacks, and collect power-ups as the game speeds up. The score climbs while you play, and the simulated SLA drops from 99.999% to 0% if the cluster crashes.

![DevOps Runner gameplay showing the bot mid-jump, an incoming obstacle, and the block guide below the play area](assets/devops-runner.png)

## How to play

Select **Deploy to Prod** to start the game.

| Action | Control |
| --- | --- |
| Jump over 404 bugs and merge conflicts | Space, ↑, or **Jump** on touch screens |
| Duck under OOM kills and DDoS waves | Hold ↓ or **Duck** on touch screens |
| Pause or resume | P |
| Toggle sound effects | **Sound** button |

**Test Pass** adds 100 points. **Docker Shield** absorbs one hit. **K8s Pod** temporarily doubles your score gain. **Turbo Rocket** gives a short burst of invincibility. Your high score is saved in the current browser when storage is available.

## Run locally

Open [`index.html`](index.html) in a modern browser to play. To build the publishable site and run the Chromium tests, use Node.js 22.

```bash
npm ci
npx playwright install chromium
npm test
```

`npm test` rebuilds the site into `dist/` before running the tests. For the build alone, run `npm run build`.

## CI and production

[GitHub Actions](https://github.com/gaaarrrgiiiiiiiiiii/devops-webapp/actions/workflows/ci.yml) builds the site and runs the Chromium tests on pushes and pull requests targeting `main`. Successful pushes to `main` publish the tested `dist/` artifact to GitHub Pages. The build embeds the commit SHA so you can verify which version is live.

```bash
npm run check:deployment -- https://gaaarrrgiiiiiiiiiii.github.io/devops-webapp/ "$(git rev-parse HEAD)"
```

Set the repository secret `SLACK_WEBHOOK_URL` to enable Slack alerts for browser-test results on pushes to `main`. The notification links to the workflow run, where you can also check the deployment result.

## Project layout

| Path | Purpose |
| --- | --- |
| [`index.html`](index.html) | Game, styles, and controls |
| [`scripts/`](scripts/) | Static build and live deployment verification |
| [`tests/`](tests/) | Chromium regression tests |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | Tests, Slack alerts, and GitHub Pages deployment |
| [`netlify.toml`](netlify.toml) | Build settings for an optional Netlify deployment |
