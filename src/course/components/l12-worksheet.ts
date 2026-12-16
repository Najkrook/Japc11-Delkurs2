import { html, nothing } from 'lit-html';
import type { CourseHostContext, CourseTemplate } from '../types.ts';
import {
  ALL_L12_BLANK_IDS,
  L12_SHEET1_ITEMS,
  L12_SHEET2_PART1,
  L12_SHEET2_PART2,
  L12_SHEET2_PART3_TO_5,
  L12_SHEET3_EXERCISES,
  L12_SHEET3_TABLE,
  SHEET1_BLANK_IDS,
  SHEET2_BLANK_IDS,
  SHEET3_BLANK_IDS,
  type WorksheetBlank,
  type WorksheetSentenceItem,
  type WorksheetWordBankSection,
} from '../data/l12-worksheet-data.ts';
import './l12-worksheet.css';

const revealedBlanks = new Set<string>();

export function resetL12WorksheetState(): void {
  revealedBlanks.clear();
}

export function getRevealedBlankIds(): ReadonlySet<string> {
  return revealedBlanks;
}

function toggleBlank(id: string, host: CourseHostContext): void {
  if (revealedBlanks.has(id)) {
    revealedBlanks.delete(id);
  } else {
    revealedBlanks.add(id);
  }
  host.render();
}

function toggleGroup(ids: readonly string[], host: CourseHostContext): void {
  const allRevealed = ids.every((id) => revealedBlanks.has(id));
  if (allRevealed) {
    for (const id of ids) revealedBlanks.delete(id);
  } else {
    for (const id of ids) revealedBlanks.add(id);
  }
  host.render();
}

function countRevealed(ids: readonly string[]): number {
  let count = 0;
  for (const id of ids) {
    if (revealedBlanks.has(id)) count++;
  }
  return count;
}

function scrollToSection(elementId: string): void {
  if (typeof document === 'undefined') return;
  const target = document.getElementById(elementId);
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function getRevealedBlanksInItem(item: WorksheetSentenceItem): WorksheetBlank[] {
  const found: WorksheetBlank[] = [];
  for (const line of item.lines) {
    for (const seg of line) {
      if (typeof seg !== 'string' && revealedBlanks.has(seg.id)) {
        found.push(seg);
      }
    }
  }
  return found;
}

function renderBlankButton(
  blank: WorksheetBlank,
  host: CourseHostContext,
  variant: 'box' | 'inline',
): CourseTemplate {
  const isRevealed = revealedBlanks.has(blank.id);
  const minWidth = blank.widthCh ? `${blank.widthCh}ch` : '4.5ch';

  if (variant === 'box') {
    return html`
      <span class="l12-kanji-slot">
        ${
          blank.kanaHint
            ? html`<span class="l12-kana-hint" lang="ja">${blank.kanaHint}</span>`
            : html`<span class="l12-kana-hint l12-kana-hint-empty" aria-hidden="true">　</span>`
        }
        <button
          type="button"
          class="l12-blank l12-blank-box ${isRevealed ? 'is-revealed' : ''}"
          style="min-width: ${minWidth}"
          data-blank-id=${blank.id}
          aria-pressed=${isRevealed ? 'true' : 'false'}
          aria-label=${
            isRevealed
              ? `Dölj svar: ${blank.answer}`
              : blank.kanaHint
                ? `Visa kanji för ${blank.kanaHint}`
                : 'Visa svar'
          }
          @click=${() => toggleBlank(blank.id, host)}
        >
          <span class="l12-blank-text" lang="ja">
            ${isRevealed ? blank.answer : html`<span class="l12-blank-placeholder" aria-hidden="true"></span>`}
          </span>
        </button>
      </span>
    `;
  }

  return html`
    <button
      type="button"
      class="l12-blank l12-blank-inline ${isRevealed ? 'is-revealed' : ''}"
      style="min-width: ${minWidth}"
      data-blank-id=${blank.id}
      aria-pressed=${isRevealed ? 'true' : 'false'}
      aria-label=${isRevealed ? `Dölj svar: ${blank.answer}` : 'Visa svar'}
      @click=${() => toggleBlank(blank.id, host)}
    >
      <span class="l12-blank-text" lang="ja">
        ${isRevealed ? blank.answer : html`<span class="l12-blank-placeholder" aria-hidden="true">•••</span>`}
      </span>
    </button>
  `;
}

function renderSentenceItem(
  item: WorksheetSentenceItem,
  host: CourseHostContext,
  variant: 'box' | 'inline',
): CourseTemplate {
  const revealed = getRevealedBlanksInItem(item);

  return html`
    <div class="l12-item ${revealed.length > 0 ? 'has-revealed' : ''}" data-item-id=${item.id}>
      <div class="l12-item-row">
        ${item.number ? html`<span class="l12-item-num">${item.number}.</span>` : nothing}
        <div class="l12-item-lines">
          ${item.lines.map(
            (line) => html`
              <p class="l12-jp-line ${variant === 'box' ? 'is-kanji-line' : ''}" lang="ja">
                ${line.map((seg) =>
                  typeof seg === 'string'
                    ? html`<span class="l12-jp-text">${seg}</span>`
                    : renderBlankButton(seg, host, variant),
                )}
              </p>
            `,
          )}
        </div>
      </div>

      ${
        revealed.length > 0
          ? html`
              <div class="l12-explanations" data-testid="l12-explanation-${item.id}">
                ${revealed.map(
                  (blank) => html`
                    <div class="l12-explanation-row">
                      <span class="l12-explanation-answer" lang="ja">${blank.answer}</span>
                      <span class="l12-explanation-text">${blank.explanationSv}</span>
                    </div>
                  `,
                )}
              </div>
            `
          : nothing
      }
    </div>
  `;
}

function getUsedWordBankKeys(section: WorksheetWordBankSection): Set<string> {
  const used = new Set<string>();
  for (const item of section.items) {
    for (const line of item.lines) {
      for (const seg of line) {
        if (typeof seg !== 'string' && seg.wordBankKey && revealedBlanks.has(seg.id)) {
          used.add(seg.wordBankKey);
        }
      }
    }
  }
  return used;
}

function renderWordBankSection(
  section: WorksheetWordBankSection,
  host: CourseHostContext,
): CourseTemplate {
  const usedKeys = getUsedWordBankKeys(section);

  return html`
    <div class="l12-subsection" data-section-id=${section.id}>
      <p class="l12-instruction">${section.instructionSv}</p>
      <div class="l12-wordbank" role="list" aria-label="Ordbank">
        ${section.wordBank.map((word) => {
          const isUsed = usedKeys.has(word);
          return html`
            <span
              role="listitem"
              class="l12-wordbank-chip ${isUsed ? 'is-used' : ''}"
              data-wordbank-word=${word}
              lang="ja"
            >
              ${word}
            </span>
          `;
        })}
      </div>
      <div class="l12-items-list">
        ${section.items.map((item) => renderSentenceItem(item, host, 'inline'))}
      </div>
    </div>
  `;
}

function renderSheetHeader(options: {
  titleId: string;
  paperTag: string;
  title: string;
  subtitle?: string;
  blankIds: readonly string[];
  host: CourseHostContext;
  testId: string;
}): CourseTemplate {
  const revealedCount = countRevealed(options.blankIds);
  const totalCount = options.blankIds.length;
  const allRevealed = revealedCount === totalCount && totalCount > 0;

  return html`
    <header class="l12-sheet-header">
      <div class="l12-sheet-heading">
        <span class="l12-paper-tag" lang="ja">${options.paperTag}</span>
        <h2 class="l12-sheet-title" id=${options.titleId} lang="ja">${options.title}</h2>
        ${
          options.subtitle
            ? html`<p class="l12-sheet-subtitle" lang="ja">${options.subtitle}</p>`
            : nothing
        }
      </div>
      <div class="l12-sheet-controls">
        <span class="l12-counter">${revealedCount} / ${totalCount}</span>
        <button
          type="button"
          class="l12-btn-secondary"
          data-testid=${options.testId}
          @click=${() => toggleGroup(options.blankIds, options.host)}
        >
          ${allRevealed ? 'Dölj alla i denna del' : 'Visa alla i denna del'}
        </button>
      </div>
    </header>
  `;
}

export function renderL12WorksheetPage(
  host: CourseHostContext,
  onBack: () => void,
): CourseTemplate {
  const totalRevealed = countRevealed(ALL_L12_BLANK_IDS);
  const totalBlanks = ALL_L12_BLANK_IDS.length;
  const allRevealed = totalRevealed === totalBlanks && totalBlanks > 0;

  return html`
    <div class="l12-sheet-shell" data-course-theme=${host.theme} data-testid="l12-worksheet-page">
      <header class="l12-topbar">
        <div class="l12-topbar-inner">
          <div class="l12-topbar-left">
            <button type="button" class="l12-back-btn" data-testid="l12-back-btn" @click=${onBack}>
              ← Tillbaka till kursen
            </button>
            <div class="l12-topbar-title">
              <strong lang="ja">L12 · よみかきへん</strong>
              <span>Genomgångsblad</span>
            </div>
          </div>

          <div class="l12-topbar-right">
            <span class="l12-global-counter" data-testid="l12-global-counter">
              ${totalRevealed} / ${totalBlanks} visade
            </span>
            <button
              type="button"
              class="l12-btn-primary"
              data-testid="l12-toggle-all"
              @click=${() => toggleGroup(ALL_L12_BLANK_IDS, host)}
            >
              ${allRevealed ? 'Dölj alla svar' : 'Visa alla svar'}
            </button>
            <button
              type="button"
              class="l12-icon-btn"
              @click=${() => host.toggleTheme()}
              title=${
                host.theme === 'sakura'
                  ? 'Växla till Washi & Matcha-tema'
                  : 'Slå på Sakura / Kawaii-tema'
              }
            >
              ${host.theme === 'sakura' ? '🍵 Washi' : '🌸 Sakura'}
            </button>
          </div>
        </div>
      </header>

      <main class="l12-main" id="main">
        <section class="l12-intro-bar" aria-label="Innehållsförteckning">
          <div class="l12-intro-copy">
            <h1>Kapitel 12 — Arbetsblad &amp; genomgång</h1>
            <p>
              Klicka på en enskild lucka för att visa svar och kort förklaring, eller använd
              knapparna för att visa allt på en gång.
            </p>
          </div>
          <nav class="l12-toc" aria-label="Hoppa till blad">
            <button
              type="button"
              class="l12-toc-pill"
              @click=${() => scrollToSection('l12-sheet-1')}
            >
              <span>1.</span> Kanji &amp; okurigana
            </button>
            <button
              type="button"
              class="l12-toc-pill"
              @click=${() => scrollToSection('l12-sheet-2')}
            >
              <span>2.</span> ことばのクイズ (1–5)
            </button>
            <button
              type="button"
              class="l12-toc-pill"
              @click=${() => scrollToSection('l12-sheet-3')}
            >
              <span>3.</span> かんじ＋ぶんけい①
            </button>
          </nav>
        </section>

        <!-- ==================== BLAD 1: KANJI & OKURIGANA ==================== -->
        <article class="l12-paper-card" id="l12-sheet-1" aria-labelledby="l12-sheet-1-title">
          ${renderSheetHeader({
            titleId: 'l12-sheet-1-title',
            paperTag: 'よみかきへん L12',
            title: 'かいてください。（おくりがなもかいてください。）',
            subtitle: 'L12 かんじを書きましょう。',
            blankIds: SHEET1_BLANK_IDS,
            host,
            testId: 'l12-toggle-sheet-1',
          })}

          <div class="l12-items-list l12-items-kanji">
            ${L12_SHEET1_ITEMS.map((item) => renderSentenceItem(item, host, 'box'))}
          </div>
        </article>

        <!-- ==================== BLAD 2–3: KOTOBA NO QUIZ L12 ==================== -->
        <article class="l12-paper-card" id="l12-sheet-2" aria-labelledby="l12-sheet-2-title">
          ${renderSheetHeader({
            titleId: 'l12-sheet-2-title',
            paperTag: 'ことばのクイズ L12',
            title: 'ことばのクイズ L12',
            subtitle: 'Del 1–5 · Ordval, böjningar, motsatser och kanji',
            blankIds: SHEET2_BLANK_IDS,
            host,
            testId: 'l12-toggle-sheet-2',
          })}
          ${renderWordBankSection(L12_SHEET2_PART1, host)}

          <hr class="l12-divider" />

          ${renderWordBankSection(L12_SHEET2_PART2, host)}

          <hr class="l12-divider" />

          <div class="l12-short-parts-grid">
            ${L12_SHEET2_PART3_TO_5.map(
              (part) => html`
                <div class="l12-subsection l12-short-part" data-section-id=${part.id}>
                  <p class="l12-instruction">${part.headingSv}</p>
                  <div class="l12-items-list">
                    ${part.items.map((item) => renderSentenceItem(item, host, 'inline'))}
                  </div>
                </div>
              `,
            )}
          </div>
        </article>

        <!-- ==================== BLAD 4: KANJI + BUNKEI 1 ==================== -->
        <article class="l12-paper-card" id="l12-sheet-3" aria-labelledby="l12-sheet-3-title">
          ${renderSheetHeader({
            titleId: 'l12-sheet-3-title',
            paperTag: 'よみかきへん L12',
            title: 'かんじ＋ぶんけい①',
            subtitle: 'Verbformer & meningsmönster',
            blankIds: SHEET3_BLANK_IDS,
            host,
            testId: 'l12-toggle-sheet-3',
          })}

          <div class="l12-table-wrap">
            <table class="l12-grammar-table" aria-label="Översikt över verbformer och mönster">
              <thead>
                <tr>
                  <th scope="col">Verbform</th>
                  <th scope="col">Mönster</th>
                  <th scope="col">Exempel</th>
                </tr>
              </thead>
              <tbody>
                ${L12_SHEET3_TABLE.map((group) =>
                  group.rows.map(
                    (row, idx) => html`
                      <tr class=${idx === 0 ? 'l12-table-group-start' : ''}>
                        ${
                          idx === 0
                            ? html`<th
                                scope="rowgroup"
                                rowspan=${group.rows.length}
                                class="l12-table-form-cell"
                              >
                                ${group.formLabel}
                              </th>`
                            : nothing
                        }
                        <td class="l12-table-pattern" lang="ja">${row.pattern}</td>
                        <td class="l12-table-example" lang="ja">${row.example}</td>
                      </tr>
                    `,
                  ),
                )}
              </tbody>
            </table>
          </div>

          <hr class="l12-divider" />

          <div class="l12-subsection">
            <p class="l12-instruction" lang="ja">
              verb を書いてください。かんじをつかってください。
            </p>
            <div class="l12-items-list">
              ${L12_SHEET3_EXERCISES.map((item) => renderSentenceItem(item, host, 'inline'))}
            </div>
          </div>
        </article>
      </main>
    </div>
  `;
}
