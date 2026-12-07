import { expect, test, type Locator } from '@playwright/test';
import { words } from '../../src/course/body-study/words.ts';

async function answerQuestion(card: Locator, correctly: boolean) {
  const prompt = (await card.getByRole('heading', { level: 2 }).textContent())!.trim();
  const tap = await card.locator('.body-tap-word').count();
  const word = words.find((w) =>
    tap ? prompt.startsWith(w.kanji) : prompt.includes(`”${w.sv}”`),
  )!;
  if (tap) await card.getByText('Svara med tangentbord').click();
  const buttons = card.locator('.body-answers button');
  const labels = (await buttons.allTextContents()).map((label) => label.trim());
  const correctIndex = labels.findIndex((label) =>
    tap ? label === word.sv : label.startsWith(word.kanji),
  );
  expect(correctIndex).toBeGreaterThanOrEqual(0);
  const pick = correctly ? correctIndex : (correctIndex + 1) % labels.length;
  const choice = words.find((w) =>
    tap ? labels[pick] === w.sv : labels[pick].startsWith(w.kanji),
  )!;
  await buttons.nth(pick).click();
  await card.getByRole('button', { name: /Nästa fråga|Visa resultat/ }).click();
  return { word, choice };
}

test('review lists missed targets and each retry uses only its remaining mistakes', async ({
  page,
}) => {
  await page.goto('/#/vecka/week-2/kroppen');
  const lesson = page.locator('body-study');
  const card = lesson.locator('.body-card');
  const retry = card.getByRole('button', { name: /Öva på missade ord/ });
  await lesson.getByRole('button', { name: 'Quiz', exact: true }).click();
  const misses = [];
  for (let i = 0; i < words.length; i++) {
    const result = await answerQuestion(card, i >= 2);
    if (i < 2) misses.push(result);
  }
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('16 av 18 rätt');
  const rows = card.getByRole('listitem');
  await expect(rows).toHaveCount(2);
  for (const [i, { word, choice }] of misses.entries()) {
    await expect(rows.nth(i).locator('strong')).toHaveText(word.sv);
    await expect(rows.nth(i)).toContainText(word.kanji);
    await expect(rows.nth(i).locator('small')).toContainText(choice.sv);
  }
  await retry.click();
  const remaining = await answerQuestion(card, false);
  const learned = await answerQuestion(card, true);
  expect([remaining.word.id, learned.word.id].sort()).toEqual(misses.map((m) => m.word.id).sort());
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('1 av 2 rätt');
  await expect(rows).toHaveCount(1);
  await expect(rows.locator('strong')).toHaveText(remaining.word.sv);
  await retry.click();
  expect((await answerQuestion(card, true)).word.id).toBe(remaining.word.id);
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('1 av 1 rätt');
  await expect(retry).toHaveCount(0);
  await card.getByRole('button', { name: 'Nytt quiz' }).click();
  await expect(card.locator('.body-kicker')).toHaveText('Fråga 1 av 18');
});
