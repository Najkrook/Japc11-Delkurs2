import { test, expect } from '@playwright/test';
import { courseWeeks } from '../../src/course/data/index.ts';

test('practice all vocabulary across chapters 6-12 via sidebar shortcut, flashcards, quiz, and search', async ({
  page,
}) => {
  const totalVocab = courseWeeks.reduce((sum, w) => sum + w.vocab.length, 0);

  await page.goto('/');

  // Open via sidebar shortcut "Alla glosor 6–12"
  await page.locator('[data-course-nav="all-vocab"]').click();
  await expect(page.locator('h1')).toContainText(`Alla glosor kapitel 6–12 (${totalVocab} ord)`);
  await expect(page).toHaveURL(/#\/glosor\/alla$/);

  // Switch direction to SV -> JP on flashcards and flip card
  await page.getByRole('button', { name: 'SV → JP', exact: true }).click();
  await expect(page.locator('.course-flashcard-sv-front')).toBeVisible();
  await page.locator('.course-flashcard').click();
  await expect(page.locator('.course-flashcard-jp-back')).toBeVisible();

  // Switch back to JP -> SV and test Quiz & Skriv mode
  await page.getByRole('button', { name: 'JP → SV', exact: true }).click();
  await page.getByRole('button', { name: 'Quiz & Skriv', exact: true }).click();
  await expect(page.getByTestId('vocab-quiz-shell')).toBeVisible();
  await expect(page.locator('.vocab-quiz-choice-btn')).toHaveCount(4);

  // Answer one multiple-choice question and verify feedback appears
  await page.locator('.vocab-quiz-choice-btn').first().click();
  await expect(page.getByTestId('vocab-quiz-feedback')).toBeVisible();

  // Switch to Skriv svar mode
  await page.getByRole('button', { name: 'Skriv svar', exact: true }).click();
  await page.getByRole('button', { name: /Nästa fråga/ }).click();
  await expect(page.locator('#vocab-quiz-write-input')).toBeVisible();

  // Switch to searchable word list across all chapters
  await page.getByRole('button', { name: /Hela ordlistan/ }).click();
  await page.getByLabel('Sök bland glosor').fill('新幹線');
  await expect(page.locator('.course-vocab-row')).toHaveCount(1);
  await expect(page.locator('.course-vocab-row')).toContainText('Kap 10');

  // Custom chapter selection: Kap 6 + Kap 12
  await page.getByLabel('Rensa sökning').click();
  await page.getByRole('button', { name: 'Kap 6', exact: true }).click();
  await page.getByRole('button', { name: 'Kap 12', exact: true }).click();
  const expectedCustomCount = courseWeeks[0].vocab.length + courseWeeks[6].vocab.length;
  await expect(page.locator('h1')).toContainText(`Valda kapitel (${expectedCustomCount} ord)`);
});
