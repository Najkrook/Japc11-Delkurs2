import { test, expect } from '@playwright/test';
import { courseWeeks } from '../../src/course/data/index.ts';

test('practice all 102 kanji across chapters 6-12 via sidebar shortcut, flashcards, drawing pad, and quiz', async ({
  page,
}) => {
  const totalKanji = courseWeeks.reduce((sum, w) => sum + w.kanji.length, 0);

  await page.goto('/');

  // Open via sidebar shortcut "Alla kanji 6–12"
  await page.locator('[data-course-nav="all-kanji"]').click();
  await expect(page.locator('h1')).toContainText(`Alla kanji kapitel 6–12 (${totalKanji} tecken)`);
  await expect(page).toHaveURL(/#\/kanji\/alla$/);

  // Search across all chapters in Kanjibank
  await page.getByLabel('Sök bland kanji').fill('病院');
  await expect(page.locator('.course-kanji-card').first()).toContainText('Kap 11');
  await page.getByLabel('Rensa kanjisökning').click();

  // Switch to Flashcards, flip card and toggle SV -> Kanji
  await page.getByRole('button', { name: 'Flashcards', exact: true }).click();
  await expect(page.getByTestId('kanji-flashcard-stage')).toBeVisible();
  await page.locator('.course-flashcard').click();
  await expect(page.locator('.course-flashcard-answer')).toBeVisible();
  await page.getByRole('button', { name: 'SV → Kanji', exact: true }).click();
  await expect(page.locator('.course-flashcard-sv-front')).toBeVisible();

  // Switch to Ritplatta (drawing pad), draw a stroke, verify stroke meter, toggle guide, clear
  await page.getByRole('button', { name: '✍️ Ritplatta', exact: true }).click();
  await expect(page.getByTestId('kanji-draw-stage')).toBeVisible();
  const canvas = page.locator('#kanji-draw-canvas');
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.25);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.75, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByTestId('kanji-stroke-meter')).toContainText('1 /');

  // Hide ghost guide and reveal compare overlay
  await page.getByTestId('kanji-toggle-guide').click();
  await page.getByTestId('kanji-compare-btn').click();
  await expect(page.locator('.kanji-draw-ghost.compare-overlay')).toBeVisible();

  // Clear canvas
  await page.getByTestId('kanji-clear-canvas').click();
  await expect(page.getByTestId('kanji-stroke-meter')).toContainText('0 /');

  // Switch to Quiz & Skriv, switch focus to Sammansatta ord, answer 1 question, then switch to Skriv svar
  await page.getByRole('button', { name: '🎯 Quiz & Skriv', exact: true }).click();
  await expect(page.getByTestId('kanji-quiz-shell')).toBeVisible();
  await page.getByRole('button', { name: 'Sammansatta ord', exact: true }).click();
  await page.locator('.dojo-choice-btn').first().click();
  await expect(page.getByTestId('kanji-quiz-feedback')).toBeVisible();
  await page.getByRole('button', { name: 'Skriv svar', exact: true }).click();
  await page.getByRole('button', { name: /Nästa fråga/ }).click();
  await expect(page.locator('#kanji-quiz-write-input')).toBeVisible();
});
