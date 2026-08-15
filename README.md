# ⚡ DevOps WebApp & CI/CD Pipeline

![CI Pipeline Status](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-blue?style=for-the-badge&logo=githubactions)
![Slack ChatOps](https://img.shields.io/badge/ChatOps-Slack%20Alerts-4A154B?style=for-the-badge&logo=slack)
![Deployment](https://img.shields.io/badge/CD-Netlify%20Deploys-00C7B7?style=for-the-badge&logo=netlify)

A full-stack DevOps Automation demonstration project combining an interactive HTML5 Canvas game ("**DevOps Runner**") with a complete **CI/CD Pipeline** and **Slack ChatOps** notifications.

---

## 🚀 Live Demo & Game Overview

**DevOps Runner** is a Chrome Dino-inspired browser game where you control a DevOps Deploy Bot defending production cluster uptime!

### 🎮 Game Features & Controls
- **Goal**: Maintain 99.999% SLA Uptime score as game speed increases over time.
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

## 🔄 CI/CD Pipeline Architecture

```
Code Change (git push)
        │
        ▼
   GitHub Repo (main branch)
        │
        ▼
   GitHub Actions CI (.github/workflows/ci.yml)
        ├── Code Checkout (actions/checkout@v4)
        └── Build & HTML Validation
        │
        ▼
   Slack ChatOps Notification (#ci-cd-alerts)
        ├── ✅ Success Alert (if build succeeds)
        └── ❌ Failure Alert (if build fails)
        │
        ▼
   Netlify Continuous Deployment (CD)
        └── Automatic live site update
```

---

## 🛠️ Setup Instructions

### 1. GitHub Actions CI Configuration
The project includes `.github/workflows/ci.yml` configured to trigger on `push` and `pull_request` to `main`:

```yaml
name: CI Pipeline

on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Build
        run: |
          echo "Build started"
          test -f index.html
          echo "Build successful"

      - name: Success notification
        if: success()
        run: |
          curl -X POST \
          -H 'Content-type: application/json' \
          --data '{"text":"✅ CI Build Successful for devops-webapp"}' \
          "${{ secrets.SLACK_WEBHOOK_URL }}"
```

### 2. Slack Webhook Configuration (Secrets)
1. Create a Slack App with **Incoming Webhooks** enabled for channel `#ci-cd-alerts`.
2. Copy your Webhook URL.
3. In GitHub Repository -> **Settings** -> **Secrets and variables** -> **Actions**:
   - Add new secret: `SLACK_WEBHOOK_URL` = `https://hooks.slack.com/services/...`

### 3. Netlify Deployment (CD)
1. Import repository on [Netlify](https://app.netlify.com/).
2. Set Publish Directory to `.` and leave Build Command empty.
3. Every push to `main` will automatically trigger a Netlify deployment!

---

## 📁 Repository Structure

```
devops-webapp/
├── index.html                  # DevOps Runner single-file Canvas web app
├── README.md                   # Project documentation & pipeline guide
└── .github/
    └── workflows/
        └── ci.yml              # GitHub Actions CI workflow with Slack alerts
```

---

## 💻 Running Locally

Simply open `index.html` in any modern web browser, or launch using VS Code Live Server:

```bash
# Clone repository
git clone https://github.com/gaaarrrgiiiiiiiiiii/devops-webapp.git

# Open index.html directly
start index.html   # Windows
```
