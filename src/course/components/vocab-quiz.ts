import { html } from 'lit-html';
import type {
  CourseHostContext,
  CourseProgressData,
  CourseTemplate,
  CourseVocabItem,
} from '../types.ts';
import type { UpdateCourseProgress } from '../course-progress.ts';
import {
  studyDrills,
  type VocabDirection,
  type VocabQuizSessionSize,
} from '../study-drills.ts';

const vocabQuizDrill = studyDrills.vocabQuiz;

const CATEGORY_LABELS: Record<string, string> = {
  'verb-u': 'U-verb',
  'verb-ru': 'Ru-verb',
  'verb-irr': 'Oregelbundet verb',
  adjective: 'Adjektiv',
  noun: 'Substantiv',
  expression: 'Uttryck / Adverb',
};

export function renderVocabQuizSection(
  items: CourseVocabItem[],
  distractorPool: CourseVocabItem[],
  direction: VocabDirection,
  showChapterBadge: boolean,
  progress: CourseProgressData,
  host: CourseHostContext,
  updateProgress: UpdateCourseProgress,
): CourseTemplate {
  const state = vocabQuizDrill.read(items, distractorPool, direction);
  const { current, index, total, score, streak, bestStreak, finished, missedItems } = state;

  if (!items.length || !current) {
    return html`<div class="course-empty-card" role="status">
      <p>Inga glosor i detta urval att starta quiz på. Välj ett bredare kapitel- eller ordklassfilter.</p>
    </div>`;
  }

  const sizes: Array<[VocabQuizSessionSize, string]> = [
    [10, '10 ord'],
    [20, '20 ord'],
    [40, '40 ord'],
    ['all', `Alla (${items.length})`],
  ];

  const handleChoice = (choice: string) => {
    const cmd = vocabQuizDrill.submitChoice(choice);
    if (cmd) updateProgress(cmd);
    host.render();
  };

  const handleTypedSubmit = (e?: Event) => {
    e?.preventDefault();
    const cmd = vocabQuizDrill.submitTyped();
    if (cmd) updateProgress(cmd);
    host.render();
  };

  const handleNext = () => {
    vocabQuizDrill.next();
    host.render();
    if (typeof requestAnimationFrame !== 'undefined' && state.inputMode === 'write') {
      requestAnimationFrame(() => {
        const input = document.getElementById('vocab-quiz-write-input') as HTMLInputElement | null;
        input?.focus();
      });
    }
  };

  if (finished) {
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    return html`
      <div class="vocab-quiz-summary" data-testid="vocab-quiz-summary">
        <span class="course-eyebrow">GLOSQUIZ AVSLUTAT</span>
        <h2>${score} / ${total} rätt (${pct}%)</h2>
        <p class="vocab-quiz-summary-meta">
          Bästa svit: <strong>${bestStreak}</strong> i rad ·
          ${missedItems.length === 0
            ? 'Alla glosor satt felfritt!'
            : `${missedItems.length} ord sparades i Svaga ord för repetition.`}
        </p>

        ${missedItems.length > 0
          ? html`
              <div class="vocab-quiz-missed-list">
                <h3>Ord att repetera (${missedItems.length})</h3>
                <ul>
                  ${missedItems.map(
                    (m) => html`
                      <li>
                        <strong lang="ja">${m.kanji || m.kana}</strong>
                        ${m.kanji && m.kanji !== m.kana ? html`<span lang="ja">(${m.kana})</span>` : ''}
                        — ${m.sv}
                        ${showChapterBadge
                          ? html`<span class="course-lesson-tag">Kap ${m.lesson}</span>`
                          : ''}
                      </li>
                    `,
                  )}
                </ul>
              </div>
            `
          : ''}

        <div class="vocab-quiz-summary-actions">
          ${missedItems.length > 0
            ? html`
                <button
                  type="button"
                  class="course-btn-primary"
                  @click=${() => {
                    vocabQuizDrill.practiceMissed(distractorPool);
                    host.render();
                  }}
                >
                  🔁 Öva bara missade ord (${missedItems.length})
                </button>
              `
            : ''}
          <button
            type="button"
            class="course-btn-secondary"
            @click=${() => {
              vocabQuizDrill.start(items, distractorPool, direction, state.sessionSize);
              host.render();
            }}
          >
            ↻ Starta ny omgång
          </button>
        </div>
      </div>
    `;
  }

  const item = current.item;
  const isMastered = Boolean(progress.masteredVocabIds[item.id]);

  return html`
    <div class="vocab-quiz-shell" data-testid="vocab-quiz-shell">
      <div class="vocab-quiz-controls-row">
        <div class="course-pill-switch" role="group" aria-label="Svarssätt för glosquiz">
          <button
            type="button"
            class=${state.inputMode === 'choices' ? 'active' : ''}
            @click=${() => {
              vocabQuizDrill.setInputMode('choices');
              host.render();
            }}
          >
            Flerval
          </button>
          <button
            type="button"
            class=${state.inputMode === 'write' ? 'active' : ''}
            @click=${() => {
              vocabQuizDrill.setInputMode('write');
              host.render();
            }}
          >
            Skriv svar
          </button>
        </div>

        <div class="vocab-quiz-size-group" role="group" aria-label="Antal frågor i omgången">
          ${sizes.map(
            ([sz, label]) => html`
              <button
                type="button"
                class="course-filter-chip ${state.sessionSize === sz ? 'active' : ''}"
                @click=${() => {
                  vocabQuizDrill.setSessionSize(sz, items, distractorPool);
                  host.render();
                }}
              >
                ${label}
              </button>
            `,
          )}
        </div>

        <div class="vocab-quiz-score-meta">
          <span>Fråga <strong>${index + 1} / ${total}</strong></span>
          <span>Rätt: <strong>${score}</strong></span>
          ${streak >= 2 ? html`<span class="vocab-quiz-streak">🔥 ${streak}</span>` : ''}
        </div>
      </div>

      <div class="vocab-quiz-card">
        <div class="course-flashcard-top">
          ${showChapterBadge ? html`<span class="course-lesson-tag">Kap ${item.lesson}</span>` : ''}
          <span class="course-cat-tag">${CATEGORY_LABELS[item.category]}</span>
          ${item.isAdditional ? html`<span class="course-additional-tag">Tillägg</span>` : ''}
          ${isMastered ? html`<span class="dojo-mastered-tag">✓ Kan detta</span>` : ''}
        </div>

        <div class="vocab-quiz-prompt">
          ${direction === 'jp-sv'
            ? html`
                <p class="vocab-quiz-prompt-label">Vad betyder detta ord?</p>
                <h2 class="course-flashcard-jp" lang="ja">${item.kanji || item.kana}</h2>
                ${item.kanji && item.kanji !== item.kana
                  ? html`<p class="course-flashcard-reading" lang="ja">${item.kana}</p>`
                  : ''}
                ${host.tts
                  ? html`<button
                      type="button"
                      class="course-tts-btn"
                      title="Lyssna på uttal"
                      @click=${(e: Event) => {
                        const result = host.speak(item.kana, e.currentTarget as HTMLElement);
                        if (result === 'no-voice') {
                          host.announce?.('Din enhet saknar japansk talsyntesröst');
                        }
                      }}
                    >
                      🔊 Lyssna
                    </button>`
                  : ''}
              `
            : html`
                <p class="vocab-quiz-prompt-label">Vad heter detta på japanska?</p>
                <h2 class="vocab-quiz-prompt-sv">${item.sv}</h2>
                <p class="course-en-sub">${item.en}</p>
              `}
        </div>

        ${state.inputMode === 'choices'
          ? html`
              <div class="vocab-quiz-choices" role="group" aria-label="Svarsalternativ">
                ${current.choices.map((choice) => {
                  const isCorrectChoice = choice === current.correctChoice;
                  const isChosen = state.answered && state.lastAnswerText === choice;
                  const cls = state.answered
                    ? isCorrectChoice
                      ? 'correct'
                      : isChosen
                        ? 'wrong'
                        : 'dimmed'
                    : '';
                  return html`
                    <button
                      type="button"
                      class="vocab-quiz-choice-btn ${cls}"
                      ?disabled=${state.answered}
                      lang=${direction === 'sv-jp' ? 'ja' : 'sv'}
                      @click=${() => handleChoice(choice)}
                    >
                      ${choice}
                    </button>
                  `;
                })}
              </div>
            `
          : html`
              <form class="vocab-quiz-write-form" @submit=${handleTypedSubmit}>
                <input
                  id="vocab-quiz-write-input"
                  type="text"
                  class="vocab-quiz-input"
                  autocomplete="off"
                  spellcheck="false"
                  ?disabled=${state.answered}
                  placeholder=${direction === 'sv-jp'
                    ? 'Skriv hiragana, katakana eller kanji...'
                    : 'Skriv svensk eller engelsk betydelse...'}
                  .value=${state.typedInput}
                  @input=${(e: Event) => {
                    vocabQuizDrill.setTypedInput((e.target as HTMLInputElement).value);
                    host.render();
                  }}
                />
                <button
                  type="submit"
                  class="course-btn-primary"
                  ?disabled=${state.answered || !state.typedInput.trim()}
                >
                  Kontrollera
                </button>
              </form>
            `}

        ${state.answered
          ? html`
              <div
                class="dojo-feedback-box ${state.lastCorrect ? 'correct' : 'wrong'}"
                role="status"
                data-testid="vocab-quiz-feedback"
              >
                <div class="vocab-quiz-feedback-head">
                  <strong>
                    ${state.lastCorrect
                      ? '✓ Rätt svar!'
                      : `✕ Inte riktigt — rätt svar: ${
                          direction === 'jp-sv'
                            ? item.sv
                            : item.kanji && item.kanji !== item.kana
                              ? `${item.kanji}（${item.kana}）`
                              : item.kana
                        }`}
                  </strong>
                  ${direction === 'sv-jp' && host.tts
                    ? html`<button
                        type="button"
                        class="course-tts-inline"
                        title="Lyssna"
                        @click=${(e: Event) => {
                          host.speak(item.kana, e.currentTarget as HTMLElement);
                        }}
                      >
                        🔊 Lyssna
                      </button>`
                    : ''}
                </div>
                ${item.noteSv ? html`<p class="course-vocab-note">💡 ${item.noteSv}</p>` : ''}
                <div class="course-example-box">
                  <p lang="ja">${item.exampleJp}</p>
                  <small>${item.exampleSv}</small>
                </div>
                <div class="vocab-quiz-feedback-actions">
                  ${!isMastered && state.lastCorrect
                    ? html`
                        <button
                          type="button"
                          class="course-btn-success"
                          @click=${() => {
                            updateProgress({
                              type: 'mastery',
                              kind: 'vocab',
                              id: item.id,
                              mastered: true,
                            });
                            host.render();
                          }}
                        >
                          ✓ Markera som bemästrad
                        </button>
                      `
                    : ''}
                  <button type="button" class="course-btn-primary" @click=${handleNext}>
                    ${index < total - 1 ? 'Nästa fråga →' : 'Visa resultat →'}
                  </button>
                </div>
              </div>
            `
          : ''}
      </div>
    </div>
  `;
}
