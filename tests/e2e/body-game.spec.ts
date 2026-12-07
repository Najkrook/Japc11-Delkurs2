import { expect, test } from '@playwright/test';
import { BODY_PARTS } from '../../src/course/body-game/body-game.ts';

test('plays all pictured words, switches script, and repeats missed words', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.route(/https?:\/\/(?!127\.0\.0\.1:5176\/)/, (route) => route.abort());
  await page.goto('/#/extra');
  await page.getByRole('button', { name: /Spela Kroppskollen/ }).click();
  const game = page.locator('japc-body-game');
  await expect(game.getByRole('heading', { name: 'Kroppskollen' })).toBeVisible();

  const seen = new Set<string>();
  for (let i = 0; i < BODY_PARTS.length; i++) {
    const prompt = await game.locator('#word').textContent();
    const part = BODY_PARTS.find((p) => p.kana === prompt);
    expect(part).toBeDefined();
    if (!part) throw new Error('Unrecognized word');
    seen.add(part.id);
    const correct = game.locator(`.dot[data-part="${part.id}"]`).last();
    await expect(correct).toBeVisible();
    const rect = await correct.boundingBox();
    expect(rect?.width).toBeGreaterThanOrEqual(44);
    expect(rect?.height).toBeGreaterThanOrEqual(44);
    expect(rect?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((rect?.x ?? 0) + (rect?.width ?? 0)).toBeLessThanOrEqual(320);

    if (i === 0) {
      await game.getByRole('button', { name: 'Kanji: av' }).click();
      await expect(game.locator('#word')).toHaveText(part.kanji || part.kana);
      await game.getByRole('button', { name: 'Kanji: på' }).click();
      await game.locator(`.dot:not([data-part="${part.id}"])`).first().click();
      await expect(game.locator('.feedback')).toContainText('Prova igen!');
      await game.getByText('Svara med text').click();
      await game.locator(`.text-options [data-part="${part.id}"]`).click();
    } else if (i === 1) {
      await game.getByRole('button', { name: 'Visa svar' }).click();
      await expect(game.locator('.feedback')).toContainText(part.sv);
    } else {
      await correct.click();
      await expect(game.locator('.feedback')).toContainText('Rätt!');
    }
    await game.getByRole('button', { name: /Nästa ord|Visa resultat/ }).click();
  }
  expect(seen.size).toBe(18);
  await expect(game.locator('#result')).toHaveText('16 av 18 rätt på första försöket');
  await expect(game.locator('.review li')).toHaveCount(2);
  await game.getByRole('button', { name: 'Öva missarna' }).click();
  await expect(game.getByText('Repetition · 1 / 2')).toBeVisible();
  await page.getByRole('button', { name: 'Tillbaka till Extra studier' }).click();
  await expect(page.getByRole('button', { name: /Spela Kroppskollen/ })).toBeVisible();
});

test('rotates 3D hotspots and restores the starting view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(/https?:\/\/(?!127\.0\.0\.1:5176\/)/, (route) => route.abort());
  await page.addInitScript(() => {
    Math.random = () => 0.999;
  });
  await page.goto('/#/extra');
  test.skip(
    !(await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const canLoseContext = Boolean(gl?.getExtension('WEBGL_lose_context'));
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return canLoseContext;
    })),
    'WebGL 2 with context-loss simulation is unavailable.',
  );
  await page.getByRole('button', { name: /Spela Kroppskollen/ }).click();
  const game = page.locator('japc-body-game');
  await expect(game.locator('#word')).toHaveText('かみ');
  await expect(game.locator('.art')).toHaveAttribute('data-figure', '3d');
  const marker = game.locator('[data-key="hair-0"]');
  const canvas = game.locator('canvas');
  const initial = await marker.evaluate((node) => node.style.left);
  const rect = await canvas.boundingBox();
  if (!rect) throw new Error('Canvas has no layout');
  await page.mouse.move(rect.x + rect.width * 0.3, rect.y + rect.height * 0.82);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * 0.43, rect.y + rect.height * 0.82, { steps: 4 });
  await page.mouse.up();
  expect(await marker.evaluate((node) => node.style.left)).not.toEqual(initial);
  await game.getByRole('button', { name: 'Återställ vyn' }).click();
  expect(await marker.evaluate((node) => node.style.left)).toEqual(initial);
  await marker.click();
  await expect(game.locator('.feedback')).toContainText('Rätt!');
  await expect(game.locator('canvas')).toHaveCount(1);

  await game.getByRole('button', { name: 'Nästa ord' }).click();
  await game.locator('canvas').evaluate((canvas) => {
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await expect(game.locator('.art')).not.toHaveAttribute('data-figure', '3d');
  await expect(game.locator('svg')).toBeVisible();
  await expect(game.locator('#word')).toHaveText('まゆげ');
  await game.locator('[data-key="brow-0"]').click();
  await expect(game.locator('.feedback')).toContainText('Rätt!');
});
