# ⚡ DevOps WebApp & CI/CD Pipeline

[![CI Pipeline](https://github.com/gaaarrrgiiiiiiiiiii/devops-webapp/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/gaaarrrgiiiiiiiiiii/devops-webapp/actions/workflows/ci.yml)

A static HTML5 Canvas game with GitHub Actions browser tests, optional Slack notifications, and Netlify build configuration.

---

## 🚀 Game Overview

**DevOps Runner** is a Chrome Dino-inspired browser game where you control a DevOps Deploy Bot defending production cluster uptime!

### 🎮 Game Features & Controls
- **Goal**: Keep the cluster running as game speed increases. The simulated SLA reads 99.999% while the cluster is up and drops to 0% during an outage.
- **Controls**:
  - `SPACE` / `▲ UP Arrow`: Jump over low obstacles.
  - `▼ DOWN Arrow`: Duck under high OOM & DDoS attacks.
  - `P`: Pause / Resume game.
  - **Touch Controls**: Built-in jump & duck buttons for mobile devices.
- **Obstacles (DevOps Disasters)**:
  - `404 BUG` & `GIT MERGE CONFLICT`: Ground obstacles.
  - `OOM KILL` & `DDoS WAVE`: Aerial obstacles (Must Duck!).
- **Power-Ups & Buffs**:
  - `✔ TEST PASS`: +100 Score bonus.
  - `🐳 DOCKER SHIELD`: Absorbs 1 crash.
  - `☸ K8S POD`: 2x Uptime score multiplier.
  - `🚀 TURBO ROCKET`: Invincible speed deploy boost.
- **Audio & Local Storage**: Synthesized Web Audio API sound FX and persistent High Score tracking.

---

## 🔄 CI and deployment

GitHub Actions builds the site and runs the Chromium tests on pushes and pull requests targeting `main`. If you want these tests to gate production changes, require the `test` status check on pull requests before merging into `main`.

### Slack notifications

Create a Slack incoming webhook for your alerts channel. In the repository’s **Settings → Secrets and variables → Actions**, save the webhook as `SLACK_WEBHOOK_URL`. On pushes to `main`, the separate notification job reports whether the tests passed and checks Slack’s response. An unset secret records a notice and lets CI run without Slack.

### Netlify

1. In [Netlify](https://app.netlify.com/), link this GitHub repository to the intended site and set the production branch to `main`.
2. Confirm Git builds are active. The checked-in `netlify.toml` runs `npm run build` and publishes `dist`. Netlify runs this build independently of GitHub Actions.
3. After a deploy, copy the production URL from Netlify and verify that it serves the expected full commit SHA.

```bash
npm run check:deployment -- <live-URL> <full-commit-SHA>
```

The command checks for the game canvas and matches the commit embedded by the build.

---

## 📁 Repository Structure

```
devops-webapp/
├── index.html                  # DevOps Runner single-file Canvas web app
├── README.md                   # Project documentation & pipeline guide
├── netlify.toml                # Netlify build settings
├── scripts/                    # Build and deployment verification
├── tests/                      # Chromium regression tests
└── .github/workflows/ci.yml     # GitHub Actions tests and Slack alerts
```

---

## 💻 Running Locally

Open `index.html` in a modern browser to play. With Node.js 22, run the same tests as CI:

```bash
npm ci
npx playwright install chromium
npm test
```
