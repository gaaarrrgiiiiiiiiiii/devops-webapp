const { test, expect } = require('@playwright/test');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const html = readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
const site = 'http://devops-runner.test/';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => {
    if (route.request().url() === site) {
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    }
    return route.abort();
  });
  // Drive individual animation frames to reproduce input races without timing assumptions.
  await page.addInitScript(() => {
    const frames = [];
    window.requestAnimationFrame = callback => frames.push(callback);
    window.stepGame = () => frames.splice(0).forEach(callback => callback(performance.now()));
  });
});

test('plays, pauses, scores, crashes, and restarts', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site);
  await page.getByRole('button', { name: 'Deploy to prod' }).click();
  await page.evaluate(() => {
    for (let i = 0; i < 12; i++) window.stepGame();
  });
  await expect(page.locator('#scoreVal')).toHaveText('3');
  expect(await page.evaluate(() => ctx.getImageData(0, 0, 1, 1).data[3])).toBe(255);

  await page.keyboard.press('Space');
  expect(await page.evaluate(() => {
    window.stepGame();
    return player.isJumping && player.y < groundY - player.height;
  })).toBe(true);
  await page.evaluate(() => {
    for (let i = 0; i < 45; i++) window.stepGame();
  });

  await page.keyboard.down('ArrowDown');
  expect(await page.evaluate(() => {
    window.stepGame();
    return player.height;
  })).toBe(26);
  await page.keyboard.up('ArrowDown');
  expect(await page.evaluate(() => {
    window.stepGame();
    return { height: player.height, feet: player.y + player.height };
  })).toEqual({ height: 48, feet: 240 });

  const framesAdvanced = await page.evaluate(() => {
    const before = frameCount;
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', bubbles: true }));
    window.stepGame();
    return frameCount - before;
  });
  expect(framesAdvanced).toBe(1);
  await page.keyboard.down('p');
  await page.keyboard.down('p');
  expect(await page.evaluate(() => {
    window.stepGame();
    return gameState;
  })).toBe('PAUSED');
  await page.keyboard.up('p');
  await page.keyboard.press('p');

  await page.evaluate(() => {
    obstacles.push({
      x: player.x + gameSpeed, y: groundY - 32, width: 32, height: 32,
      color: '#fff', label: '404',
    });
    window.stepGame();
  });
  await expect(page.getByText('Outage caused by: 404 error!')).toBeVisible();
  await expect(page.locator('#slaVal')).toHaveText('0.000%');
  const saved = await page.locator('#highScoreVal').textContent();
  expect(Number(saved)).toBeGreaterThan(0);
  await page.getByRole('button', { name: /restart/i }).click();
  await expect(page.locator('#scoreVal')).toHaveText('0');
  await expect(page.locator('#slaVal')).toHaveText('99.999%');
  await page.reload();
  await expect(page.locator('#highScoreVal')).toHaveText(saved);
  expect(errors).toEqual([]);
});

test('both flying obstacles hit a standing player and clear a ducking player', async ({ page }) => {
  await page.goto(site);
  await page.getByRole('button', { name: 'Deploy to prod' }).click();
  for (const chance of [0.6, 0.9]) {
    await page.keyboard.down('ArrowDown');
    expect(await page.evaluate(chance => {
      const random = Math.random;
      Math.random = () => chance;
      spawnObstacle();
      Math.random = random;
      const obstacle = obstacles[0];
      obstacle.x = player.x + gameSpeed;
      window.stepGame();
      return gameState;
    }, chance)).toBe('PLAYING');
    await page.keyboard.up('ArrowDown');
    expect(await page.evaluate(() => {
      window.stepGame();
      return gameState;
    })).toBe('GAMEOVER');
    await page.getByRole('button', { name: /restart/i }).click();
  }
});

test.describe('touch controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('jumps and releases duck on touch cancellation', async ({ page }) => {
    await page.goto(site);
    const jump = page.locator('#touchJump');
    const duck = page.locator('#touchDuck');
    await expect(jump).toBeVisible();
    await jump.tap();
    await jump.tap();
    expect(await page.evaluate(() => player.isJumping)).toBe(true);
    await duck.dispatchEvent('touchstart');
    expect(await page.evaluate(() => player.isDucking)).toBe(true);
    await duck.dispatchEvent('touchcancel');
    expect(await page.evaluate(() => player.isDucking)).toBe(false);
  });
});

test('plays and shows game over with storage and audio unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage unavailable', 'SecurityError'); },
    });
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;
  });
  await page.goto(site);
  await page.getByRole('button', { name: 'Deploy to prod' }).click();
  await page.evaluate(() => {
    for (let i = 0; i < 20; i++) window.stepGame();
    triggerGameOver('Test outage');
  });
  await expect(page.getByText('Test outage')).toBeVisible();
  expect(Number(await page.locator('#highScoreVal').textContent())).toBeGreaterThan(0);
});
