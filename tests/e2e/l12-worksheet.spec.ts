import { test, expect } from '@playwright/test';

test.describe('Gömd L12-genomgångssida (#/l12-papper)', () => {
  test('är helt olistad i kursappen men fungerar via direktlänk med dolda svar, förklaringar och ordbank', async ({
    page,
  }) => {
    // 1. Verify normal course app has zero links/references to l12-papper
    await page.goto('/');
    await expect(page).toHaveURL(/#\/vecka\/week-1/);
    await expect(page.locator('body')).not.toContainText('l12-papper');
    await expect(page.locator('body')).not.toContainText('Genomgångsblad');

    // 2. Navigate directly to #/l12-papper
    await page.goto('/#/l12-papper');
    await expect(page).toHaveURL(/#\/l12-papper$/);
    await expect(page.getByTestId('l12-worksheet-page')).toBeVisible();

    // Standalone layout: no course sidebar
    await expect(page.locator('.course-sidebar')).toHaveCount(0);

    // Starts with 0 revealed answers
    const counter = page.getByTestId('l12-global-counter');
    await expect(counter).toHaveText(/^\s*0 \/ \d+ visade\s*$/);

    // TOC jump button keeps URL hash intact
    await page.getByRole('button', { name: /ことばのクイズ/ }).click();
    await expect(page).toHaveURL(/#\/l12-papper$/);

    // 3. Click first kanji blank on Blad 1 (まいにち -> 毎日)
    const firstBlank = page.locator('[data-blank-id="s1-1-mainichi"]');
    await expect(firstBlank).toHaveAttribute('aria-pressed', 'false');
    await firstBlank.click();
    await expect(firstBlank).toHaveAttribute('aria-pressed', 'true');
    await expect(firstBlank).toContainText('毎日');

    // Explanation appears beneath sentence 1 ONLY for the revealed blank
    const s1Expl = page.getByTestId('l12-explanation-s1-1');
    await expect(s1Expl).toBeVisible();
    await expect(s1Expl).toContainText('varje dag');
    await expect(s1Expl).not.toContainText('klockan nio');

    // 4. Blad 2: revealing a blank dims/strikes the matching word in the word bank
    const wordChip = page.locator('[data-section-id="s2-part1"] [data-wordbank-word="むすめ"]');
    await expect(wordChip).not.toHaveClass(/is-used/);
    await page.locator('[data-blank-id="s2-a1"]').click();
    await expect(page.locator('[data-blank-id="s2-a1"]')).toContainText('むすめ');
    await expect(wordChip).toHaveClass(/is-used/);

    // 5. Blad 4: corrected verb form table renders cleanly
    const table = page.locator('.l12-grammar-table');
    await expect(table).toContainText('勉強するつもりです');
    await expect(table).toContainText('行く。何する？');
    await expect(table).toContainText('使ってもいいです');

    // 6. Global toggle shows all answers and hides them again
    const toggleAll = page.getByTestId('l12-toggle-all');
    await toggleAll.click();
    await expect(toggleAll).toContainText('Dölj alla svar');
    await expect(page.locator('[data-blank-id="s3-a1b"]')).toContainText('行った');

    // 7. Reloading starts fresh with all blanks hidden again
    await page.reload();
    await expect(page).toHaveURL(/#\/l12-papper$/);
    await expect(page.getByTestId('l12-global-counter')).toHaveText(/^\s*0 \/ \d+ visade\s*$/);

    // 8. Theme toggle switches between Washi (classic) and Sakura
    const shell = page.getByTestId('l12-worksheet-page');
    await expect(shell).toHaveAttribute('data-course-theme', 'classic');
    await page.getByRole('button', { name: /Sakura/ }).click();
    await expect(shell).toHaveAttribute('data-course-theme', 'sakura');

    // 9. Visiting root '/' does not reopen l12-papper (ephemeral, never persisted)
    await page.goto('/');
    await expect(page).toHaveURL(/#\/vecka\/week-1/);
    await expect(page.locator('.course-sidebar')).toBeVisible();

    // 10. Back button inside #/l12-papper returns to the normal course shell
    await page.goto('/#/l12-papper');
    await page.getByTestId('l12-back-btn').click();
    await expect(page).toHaveURL(/#\/vecka\/week-1/);
    await expect(page.locator('.course-sidebar')).toBeVisible();
  });
});
