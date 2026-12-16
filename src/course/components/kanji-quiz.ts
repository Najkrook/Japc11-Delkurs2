import { html } from 'lit-html';
import type {
  CourseHostContext,
  CourseKanjiItem,
  CourseProgressData,
  CourseTemplate,
  CourseWeek,
} from '../types.ts';
import {
  studyDrills,
  type KanjiQuizFocus,
  type KanjiQuizSessionSize,
} from '../study-drills.ts';
import type { UpdateCourseProgress } from '../course-progress.ts';

const kanjiQuizDrill = studyDrills.kanjiQuiz;

export interface KanjiQuizPoolOptions {
  pool: CourseKanjiItem[];
  distractorPool: CourseKanjiItem[];
  scopeLabel: string;
}

export function renderKanjiQuizModule(
  week: CourseWeek,
  progress: CourseProgressData,
  host: CourseHostContext,
  updateProgress: UpdateCourseProgress,
  onExitQuiz: () => void,
  poolOptions?: KanjiQuizPoolOptions,
): CourseTemplate {
  const activePool = poolOptions?.pool ?? week.kanji;
  const distractorPool = poolOptions?.distractorPool ?? activePool;
  const scopeLabel = poolOptions?.scopeLabel ?? `Kapitel ${week.lessonNumber}`;

  const state = poolOptions
    ? kanjiQuizDrill.readPool(activePool, distractorPool, scopeLabel)
    : kanjiQuizDrill.read(week);
  const { questions, total, score } = state;

  const focusOptions: Array<[KanjiQuizFocus, string]> = [
    ['mixed', 'Blandat'],
    ['meaning', 'Betydelse'],
    ['reading', 'Läsning (ON/KUN)'],
    ['compound', 'Sammansatta ord'],
  ];

  const sizeOptions: Array<[KanjiQuizSessionSize, string]> = [
    [10, '10 frågor'],
    [20, '20 frågor'],
    ['all', `Alla (${activePool.length})`],
  ];

  const restartWith = (nextFocus: KanjiQuizFocus, nextSize: KanjiQuizSessionSize) => {
    kanjiQuizDrill.startPool(activePool, distractorPool, nextFocus, nextSize, scopeLabel);
    host.render();
  };

  if (!questions.length) {
    return html`
      <div class="course-empty-card">
        <h2>Inga kanji-frågor att testa i detta urval.</h2>
        <p>Välj ett bredare kapitel- eller fokusfilter för att starta quizet.</p>
        <button class="course-btn-primary" @click=${onExitQuiz}>Tillbaka till Kanjibanken</button>
      </div>
    `;
  }

  // Result screen when finished
  if (state.finished) {
    const pct = Math.round((score / total) * 100);

    const correctKanjiIds = Array.from(
      new Set(
        questions
          .filter((q) => {
            if (!q.kanjiId) return false;
            const isOk =
              q.id in state.correctness ? state.correctness[q.id] : state.answers[q.id] === q.answer;
            return isOk;
          })
          .map((q) => q.kanjiId!),
      ),
    );
    const unmasteredCorrect = correctKanjiIds.filter((id) => !progress.masteredKanjiIds[id]);

    return html`
      <section class="course-module-section" aria-label="Resultat för kanji-quiz">
        <div class="course-quiz-result-card">
          <span class="course-eyebrow">KANJI-QUIZ AVKLARAT · ${scopeLabel.toUpperCase()}</span>
          <h1>
            ${pct >= 90 ? '🌟 Fantastiskt kanji-minne!' : pct >= 70 ? '🎉 Riktigt bra jobbat!' : '💪 Bra kämpat, övning ger färdighet!'}
          </h1>
          <div class="course-quiz-score-circle">
            <strong>${score} / ${total}</strong>
            <span>rätt (${pct}%)</span>
          </div>
          <p>
            ${
              pct === 100
                ? 'Full pott! Du har järnkoll på dessa kanji, läsningar och sammansättningar.'
                : 'Gå igenom förklaringarna nedan för att repetera tecknen och minnesreglerna.'
            }
          </p>

          ${
            unmasteredCorrect.length > 0
              ? html`
                  <div class="kanji-quiz-mastery-action">
                    <button
                      type="button"
                      class="course-btn-primary"
                      @click=${() => {
                        unmasteredCorrect.forEach((id) => {
                          updateProgress({
                            type: 'mastery',
                            kind: 'kanji',
                            id,
                            mastered: true,
                          });
                        });
                        host.render();
                      }}
                    >
                      ✨ Markera ${unmasteredCorrect.length} godkända kanji som bemästrade
                    </button>
                  </div>
                `
              : ''
          }

          <div class="course-quiz-review-list">
            ${questions.map((q, i) => {
              const userAns = state.answers[q.id];
              const ok =
                q.id in state.correctness ? state.correctness[q.id] : userAns === q.answer;
              return html`
                <div class="course-quiz-review-item ${ok ? 'ok' : 'err'}">
                  <div class="course-quiz-review-head">
                    <span>#${i + 1} · Kanji</span>
                    <strong>${ok ? '✓ Rätt' : '✗ Fel svar'}</strong>
                  </div>
                  <p class="prompt">${q.prompt}</p>
                  <p class="ans">
                    Ditt svar: <b>${userAns || '—'}</b>
                    ${!ok ? html` · Rätt svar: <b class="correct-text">${q.answer}</b>` : ''}
                  </p>
                  <small>${q.explanationSv}</small>
                </div>
              `;
            })}
          </div>

          <div class="course-quiz-result-actions">
            <button
              type="button"
              class="course-btn-secondary"
              @click=${() => restartWith(state.focus, state.sessionSize)}
            >
              🔄 Gör om testet med nya frågor
            </button>
            <button type="button" class="course-btn-primary" @click=${onExitQuiz}>
              Tillbaka till Kanjibanken →
            </button>
          </div>
        </div>
      </section>
    `;
  }

  // Active quiz screen
  const { index: safeIdx, current, chosen, chosenCorrect } = state;

  const chooseOption = (choice: string) => {
    kanjiQuizDrill.choose(choice);
    host.render();
  };

  const handleTypedSubmit = (e?: Event) => {
    e?.preventDefault();
    kanjiQuizDrill.submitTyped();
    host.render();
  };

  const advance = () => {
    kanjiQuizDrill.advance();
    host.render();
    if (typeof requestAnimationFrame !== 'undefined' && state.inputMode === 'write') {
      requestAnimationFrame(() => {
        const input = document.getElementById('kanji-quiz-write-input') as HTMLInputElement | null;
        input?.focus();
      });
    }
  };

  return html`
    <div class="vocab-quiz-shell" data-testid="kanji-quiz-shell">
      <div class="vocab-quiz-controls-row">
        <div class="course-pill-switch" role="group" aria-label="Svarssätt för kanji-quiz">
          <button
            type="button"
            class=${state.inputMode === 'choices' ? 'active' : ''}
            @click=${() => {
              kanjiQuizDrill.setInputMode('choices');
              host.render();
            }}
          >
            Flerval
          </button>
          <button
            type="button"
            class=${state.inputMode === 'write' ? 'active' : ''}
            @click=${() => {
              kanjiQuizDrill.setInputMode('write');
              host.render();
            }}
          >
            Skriv svar
          </button>
        </div>

        <div class="vocab-quiz-size-group" role="group" aria-label="Fokus för kanji-quiz">
          ${focusOptions.map(
            ([fKey, fLabel]) => html`
              <button
                type="button"
                class="course-filter-chip ${state.focus === fKey ? 'active' : ''}"
                @click=${() => restartWith(fKey, state.sessionSize)}
              >
                ${fLabel}
              </button>
            `,
          )}
        </div>

        <div class="vocab-quiz-size-group" role="group" aria-label="Antal frågor">
          ${sizeOptions.map(
            ([sz, szLabel]) => html`
              <button
                type="button"
                class="course-filter-chip ${state.sessionSize === sz ? 'active' : ''}"
                @click=${() => restartWith(state.focus, sz)}
              >
                ${szLabel}
              </button>
            `,
          )}
        </div>
      </div>

      <div class="course-quiz-progress-bar">
        <span style="width: ${((safeIdx + 1) / total) * 100}%"></span>
      </div>

      <div class="dojo-arena-card course-quiz-card">
        <div class="dojo-arena-meta">
          <span class="dojo-step-counter">Fråga ${safeIdx + 1} / ${total}</span>
          <span class="course-cat-tag">Kanji · ${scopeLabel}</span>
          <span class="dojo-step-counter">Rätt: ${score}</span>
        </div>

        ${
          current.contextJp && current.contextJp.length <= 4
            ? html`<div class="kanji-quiz-hero-glyph" lang="ja">${current.contextJp}</div>`
            : ''
        }

        <h2 class="course-quiz-prompt">${current.prompt}</h2>

        ${state.inputMode === 'choices'
          ? html`
              <div class="dojo-choices-grid" role="group" aria-label="Svarsalternativ">
                ${current.choices.map((choice) => {
                  const isSelected = chosen === choice;
                  const isCorrect = choice === current.answer;
                  let stateClass = '';
                  if (chosen !== null) {
                    if (isCorrect) stateClass = 'correct';
                    else if (isSelected) stateClass = 'wrong';
                  }
                  return html`
                    <button
                      type="button"
                      class="dojo-choice-btn ${stateClass}"
                      ?disabled=${chosen !== null}
                      @click=${() => chooseOption(choice)}
                    >
                      <span>${choice}</span>
                    </button>
                  `;
                })}
              </div>
            `
          : html`
              <form class="vocab-quiz-write-form" @submit=${handleTypedSubmit}>
                <input
                  id="kanji-quiz-write-input"
                  type="text"
                  class="vocab-quiz-input"
                  autocomplete="off"
                  spellcheck="false"
                  ?disabled=${chosen !== null}
                  placeholder="Skriv läsning (hiragana/katakana), kanji eller betydelse..."
                  .value=${state.typedInput}
                  @input=${(e: Event) => {
                    kanjiQuizDrill.setTypedInput((e.target as HTMLInputElement).value);
                    host.render();
                  }}
                />
                <button
                  type="submit"
                  class="course-btn-primary"
                  ?disabled=${chosen !== null || !state.typedInput.trim()}
                >
                  Kontrollera
                </button>
              </form>
            `}

        ${
          chosen !== null
            ? html`
                <div
                  class="dojo-feedback-box ${chosenCorrect ? 'ok' : 'err'}"
                  role="status"
                  data-testid="kanji-quiz-feedback"
                >
                  <strong>
                    ${chosenCorrect ? '✨ Rätt svar!' : `💡 Rätt svar: ${current.answer}`}
                  </strong>
                  <p>${current.explanationSv}</p>
                </div>
                <div class="dojo-footer-nav">
                  <span></span>
                  <button type="button" class="course-btn-primary" @click=${advance}>
                    ${safeIdx < total - 1 ? 'Nästa fråga →' : 'Visa resultat 🏁'}
                  </button>
                </div>
              `
            : ''
        }
      </div>
    </div>
  `;
}
