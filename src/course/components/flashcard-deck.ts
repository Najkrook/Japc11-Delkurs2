import { html } from 'lit-html';
import type {
  CourseHostContext,
  CourseProgressData,
  CourseTemplate,
  CourseWeek,
} from '../types.ts';
import type { UpdateCourseProgress } from '../course-progress.ts';
import { studyDrills } from '../study-drills.ts';
import { courseWeeks } from '../data/index.ts';
import { bindSwipeableFlashcard } from '../apple-physics.ts';
import { renderKanjiQuizModule } from './kanji-quiz.ts';
import { renderKanjiDrawSection } from './kanji-draw.ts';
import { renderVocabQuizSection } from './vocab-quiz.ts';

let vocabMode: 'cards' | 'quiz' | 'list' = 'cards';
let kanjiMode: 'bank' | 'cards' | 'draw' | 'quiz' = 'bank';

export function resetKanjiMode(): void {
  kanjiMode = 'bank';
}
const vocabDrill = studyDrills.vocab;
const kanjiDrill = studyDrills.kanji;

const CATEGORY_LABELS: Record<string, string> = {
  'verb-u': 'U-verb',
  'verb-ru': 'Ru-verb',
  'verb-irr': 'Oregelbundet verb',
  adjective: 'Adjektiv',
  noun: 'Substantiv',
  expression: 'Uttryck / Adverb',
};

export function renderVocabModule(
  week: CourseWeek,
  progress: CourseProgressData,
  host: CourseHostContext,
  updateProgress: UpdateCourseProgress,
  onBackToHub: () => void,
): CourseTemplate {
  const state = vocabDrill.read(week, progress, courseWeeks);
  const { items, current, index: safeIdx, masteredCount, totalPoolCount, scope, selectedLessons } =
    state;
  const isMultiChapter = scope === 'all' || selectedLessons.length > 1;
  const allChaptersVocab = courseWeeks.flatMap((w) => w.vocab);

  const scopeEyebrow =
    scope === 'all'
      ? 'KAPITEL 6–12 · ALLA GLOSOR'
      : scope === 'custom'
        ? `KAPITEL ${selectedLessons.join(', ')} · ANPASSAT URVAL`
        : `KAPITEL ${week.lessonNumber} · ORDFÖRRÅD`;

  const scopeHeading =
    scope === 'all'
      ? `Alla glosor kapitel 6–12 (${totalPoolCount} ord)`
      : scope === 'custom'
        ? `Valda kapitel (${totalPoolCount} ord)`
        : `Kapitlets glosor (${totalPoolCount} ord)`;

  const markAndAdvance = (mastered: boolean) => {
    const command = vocabDrill.markAndAdvance(mastered);
    if (command) updateProgress(command);
    host.render();
  };

  return html`
    <section class="course-module-section" aria-label="Kapitlets glosor">
      <div class="course-module-topbar">
        <button class="course-back-btn" @click=${onBackToHub}>
          ← Tillbaka till ${week.titleSv.split(':')[0]}
        </button>
        <div class="course-module-controls">
          <div class="course-pill-switch" role="group" aria-label="Visningsläge för glosor">
            <button
              type="button"
              class=${vocabMode === 'cards' ? 'active' : ''}
              @click=${() => {
                vocabMode = 'cards';
                host.render();
              }}
            >
              Flashcards
            </button>
            <button
              type="button"
              class=${vocabMode === 'quiz' ? 'active' : ''}
              @click=${() => {
                vocabMode = 'quiz';
                host.render();
              }}
            >
              Quiz & Skriv
            </button>
            <button
              type="button"
              class=${vocabMode === 'list' ? 'active' : ''}
              @click=${() => {
                vocabMode = 'list';
                host.render();
              }}
            >
              Hela ordlistan (${totalPoolCount})
            </button>
          </div>
        </div>
      </div>

      <div class="dojo-header-banner">
        <div>
          <span class="course-eyebrow">${scopeEyebrow}</span>
          <h1>${scopeHeading}</h1>
          <p>
            Vänd korten, öva aktivt med Quiz & Skriv, eller sök i hela ordlistan över kapitel 6–12.
          </p>
        </div>
        <div class="dojo-score-pill">
          <strong>${masteredCount} / ${totalPoolCount}</strong>
          <span>ord bemästrade</span>
        </div>
      </div>

      <div class="vocab-scope-bar" role="group" aria-label="Välj kapitel för glosövning">
        <button
          type="button"
          class="course-filter-chip vocab-scope-btn ${scope === 'current' ? 'active' : ''}"
          @click=${() => {
            vocabDrill.selectScope('current');
            host.render();
          }}
        >
          Detta kapitel (Kap ${week.lessonNumber})
        </button>
        <button
          type="button"
          class="course-filter-chip vocab-scope-btn ${scope === 'all' ? 'active' : ''}"
          data-testid="vocab-scope-all"
          @click=${() => {
            vocabDrill.selectScope('all');
            host.render();
          }}
        >
          Alla kapitel 6–12 (${allChaptersVocab.length})
        </button>
        <span class="vocab-scope-divider" aria-hidden="true">|</span>
        ${courseWeeks.map((w) => {
          const isSelected = scope === 'custom' && selectedLessons.includes(w.lessonNumber);
          return html`
            <button
              type="button"
              class="course-filter-chip vocab-chapter-chip ${isSelected ? 'active' : ''}"
              aria-pressed=${isSelected ? 'true' : 'false'}
              @click=${() => {
                vocabDrill.toggleLesson(w.lessonNumber, week.lessonNumber);
                host.render();
              }}
            >
              Kap ${w.lessonNumber}
            </button>
          `;
        })}
      </div>

      <div class="vocab-toolbar">
        <div class="course-pill-switch vocab-direction-switch" role="group" aria-label="Övningsriktning">
          <button
            type="button"
            class=${state.direction === 'jp-sv' ? 'active' : ''}
            @click=${() => {
              vocabDrill.setDirection('jp-sv');
              host.render();
            }}
          >
            JP → SV
          </button>
          <button
            type="button"
            class=${state.direction === 'sv-jp' ? 'active' : ''}
            @click=${() => {
              vocabDrill.setDirection('sv-jp');
              host.render();
            }}
          >
            SV → JP
          </button>
        </div>

        <div class="vocab-shuffle-controls">
          <button
            type="button"
            class="course-filter-chip ${state.shuffled ? 'active' : ''}"
            @click=${() => {
              vocabDrill.toggleShuffle();
              host.render();
            }}
          >
            🔀 Slumpa
          </button>
          ${state.shuffled
            ? html`
                <button
                  type="button"
                  class="course-filter-chip"
                  title="Blanda om kortordningen"
                  @click=${() => {
                    vocabDrill.reshuffle();
                    host.render();
                  }}
                >
                  ↻ Blanda om
                </button>
              `
            : ''}
        </div>

        <div class="vocab-search-wrap">
          <input
            type="search"
            class="vocab-search-input"
            aria-label="Sök bland glosor"
            placeholder="Sök kana, kanji, svenska eller engelska..."
            .value=${state.searchQuery}
            @input=${(e: Event) => {
              vocabDrill.setSearchQuery((e.target as HTMLInputElement).value);
              host.render();
            }}
          />
          ${state.searchQuery
            ? html`
                <button
                  type="button"
                  class="vocab-search-clear"
                  aria-label="Rensa sökning"
                  @click=${() => {
                    vocabDrill.setSearchQuery('');
                    host.render();
                  }}
                >
                  ×
                </button>
              `
            : ''}
        </div>
      </div>

      <div class="course-filter-bar" role="group" aria-label="Filtrera ordklass">
        ${[
          ['all', `Alla (${totalPoolCount})`],
          ['unmastered', `Kvar att lära (${state.remainingCount})`],
          ['mistakes', `⚠️ Svaga ord (${state.mistakeCount})`],
          ['verb-u', 'U-verb'],
          ['verb-ru', 'Ru-verb'],
          ['verb-irr', 'Oregelbundna verb'],
          ['adjective', 'Adjektiv'],
          ['noun', 'Substantiv'],
          ['expression', 'Uttryck'],
        ].map(
          ([key, label]) => html`
            <button
              type="button"
              class="course-filter-chip ${key === 'mistakes' ? 'chip-mistakes' : ''} ${state.filter === key ? 'active' : ''}"
              @click=${() => {
                vocabDrill.selectFilter(key);
                host.render();
              }}
            >
              ${label}
            </button>
          `,
        )}
      </div>

      ${
        !items.length
          ? html`<div class="course-empty-card" role="status">
              <p>
                ${
                  state.searchQuery
                    ? `Inga glosor matchar sökningen "${state.searchQuery}".`
                    : state.filter === 'mistakes'
                      ? 'Inga svaga ord sparade i detta urval än! 🎉 När du klickar "Behöver öva mer" på ett kort eller svarar fel i Quiz/Dojon hamnar det automatiskt här.'
                      : state.filter === 'unmastered' && totalPoolCount
                        ? scope === 'current'
                          ? 'Alla kapitlets glosor är bemästrade.'
                          : 'Alla glosor i detta urval är bemästrade.'
                        : 'Inga glosor matchar det valda filtret.'
                }
              </p>
              <p>
                ${
                  state.searchQuery
                    ? html`<button
                        type="button"
                        class="course-btn-primary"
                        @click=${() => {
                          vocabDrill.setSearchQuery('');
                          host.render();
                        }}
                      >
                        Rensa sökning
                      </button>`
                    : state.filter === 'mistakes'
                      ? html`<button
                          type="button"
                          class="course-btn-primary"
                          @click=${() => {
                            vocabDrill.selectFilter('all');
                            host.render();
                          }}
                        >
                          Visa alla glosor (${totalPoolCount})
                        </button>`
                      : 'Välj ett annat filter för att fortsätta.'
                }
              </p>
            </div>`
          : vocabMode === 'quiz'
            ? renderVocabQuizSection(
                items,
                allChaptersVocab,
                state.direction,
                isMultiChapter,
                progress,
                host,
                updateProgress,
              )
            : vocabMode === 'cards'
              ? html`
                <div class="course-flashcard-stage">
                  <div
                    class="course-flashcard ${state.flipped ? 'flipped' : ''}"
                    role="button"
                    tabindex="0"
                    aria-label="Vänd gloskort"
                    @pointerdown=${(e: PointerEvent) => {
                      const cardEl = e.currentTarget as HTMLElement;
                      bindSwipeableFlashcard(
                        cardEl,
                        {
                          onSwipeLeft: () => {
                            vocabDrill.move(1);
                            host.render();
                          },
                          onSwipeRight: () => {
                            vocabDrill.move(-1);
                            host.render();
                          },
                        },
                        e,
                      );
                    }}
                    @click=${(e: MouseEvent) => {
                      const cardEl = e.currentTarget as HTMLElement;
                      const suppressUntil = Number(cardEl?.dataset?.suppressClickUntil || 0);
                      if (suppressUntil > performance.now()) return;
                      vocabDrill.flip();
                      host.render();
                    }}
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        vocabDrill.flip();
                        host.render();
                      } else if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        vocabDrill.move(1);
                        host.render();
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        vocabDrill.move(-1);
                        host.render();
                      }
                    }}
                  >
                    <div class="course-flashcard-top">
                      <span class="course-card-counter"
                        >Kort ${safeIdx + 1} av ${items.length}</span
                      >
                      ${isMultiChapter
                        ? html`<span class="course-lesson-tag">Kap ${current.lesson}</span>`
                        : ''}
                      <span class="course-cat-tag">${CATEGORY_LABELS[current.category]}</span>
                      ${current.isAdditional
                        ? html`<span class="course-additional-tag">Tillägg</span>`
                        : ''}
                      ${
                        progress.mistakeVocabIds?.[current.id]
                          ? html`<span class="course-weak-tag">⚠️ Svagt ord</span>`
                          : ''
                      }
                      ${
                        progress.masteredVocabIds[current.id]
                          ? html`<span class="dojo-mastered-tag">✓ Kan detta</span>`
                          : ''
                      }
                    </div>

                    ${state.direction === 'jp-sv'
                      ? html`
                          <div class="course-flashcard-center" lang="ja">
                            <h2 class="course-flashcard-jp">${current.kanji || current.kana}</h2>
                            ${
                              current.kanji && current.kanji !== current.kana
                                ? html`<p class="course-flashcard-reading">${current.kana}</p>`
                                : ''
                            }
                            ${
                              host.tts
                                ? html`<button
                                    type="button"
                                    class="course-tts-btn"
                                    title="Lyssna på uttal"
                                    @click=${(e: Event) => {
                                      e.stopPropagation();
                                      const result = host.speak(
                                        current.kana,
                                        e.currentTarget as HTMLElement,
                                      );
                                      if (result === 'no-voice') {
                                        host.announce?.('Din enhet saknar japansk talsyntesröst');
                                      }
                                    }}
                                  >
                                    🔊 Lyssna
                                  </button>`
                                : ''
                            }
                          </div>

                          ${
                            state.flipped
                              ? html`
                                  <div class="course-flashcard-answer">
                                    <h3>${current.sv}</h3>
                                    <p class="course-en-sub">${current.en}</p>
                                    ${
                                      current.noteSv
                                        ? html`<p class="course-vocab-note">💡 ${current.noteSv}</p>`
                                        : ''
                                    }
                                    <div class="course-example-box">
                                      <p lang="ja">${current.exampleJp}</p>
                                      <small>${current.exampleSv}</small>
                                    </div>
                                  </div>
                                `
                              : html`<p class="course-flip-hint">
                                  Klicka eller tryck mellanslag för att vända kortet ↻ · Svep för att
                                  bläddra ↔
                                </p>`
                          }
                        `
                      : html`
                          <div class="course-flashcard-center">
                            <h2 class="course-flashcard-sv-front">${current.sv}</h2>
                            <p class="course-en-sub">${current.en}</p>
                          </div>

                          ${
                            state.flipped
                              ? html`
                                  <div class="course-flashcard-answer">
                                    <h3 class="course-flashcard-jp-back" lang="ja">
                                      ${current.kanji || current.kana}
                                    </h3>
                                    ${
                                      current.kanji && current.kanji !== current.kana
                                        ? html`<p class="course-flashcard-reading" lang="ja">
                                            ${current.kana}
                                          </p>`
                                        : ''
                                    }
                                    ${
                                      host.tts
                                        ? html`<button
                                            type="button"
                                            class="course-tts-btn"
                                            title="Lyssna på uttal"
                                            @click=${(e: Event) => {
                                              e.stopPropagation();
                                              const result = host.speak(
                                                current.kana,
                                                e.currentTarget as HTMLElement,
                                              );
                                              if (result === 'no-voice') {
                                                host.announce?.(
                                                  'Din enhet saknar japansk talsyntesröst',
                                                );
                                              }
                                            }}
                                          >
                                            🔊 Lyssna
                                          </button>`
                                        : ''
                                    }
                                    ${
                                      current.noteSv
                                        ? html`<p class="course-vocab-note">💡 ${current.noteSv}</p>`
                                        : ''
                                    }
                                    <div class="course-example-box">
                                      <p lang="ja">${current.exampleJp}</p>
                                      <small>${current.exampleSv}</small>
                                    </div>
                                  </div>
                                `
                              : html`<p class="course-flip-hint">
                                  Klicka eller tryck mellanslag för att se japanska ↻ · Svep för att
                                  bläddra ↔
                                </p>`
                          }
                        `}
                  </div>

                  <div class="course-flashcard-actions">
                    <button
                      type="button"
                      class="course-btn-secondary"
                      @click=${() => {
                        vocabDrill.move(-1);
                        host.render();
                      }}
                    >
                      ← Föregående
                    </button>
                    <button
                      type="button"
                      class="course-btn-retry"
                      @click=${() => markAndAdvance(false)}
                    >
                      Behöver öva mer
                    </button>
                    <button
                      type="button"
                      class="course-btn-success"
                      @click=${() => markAndAdvance(true)}
                    >
                      ✓ Jag kan detta!
                    </button>
                    <button
                      type="button"
                      class="course-btn-secondary"
                      @click=${() => {
                        vocabDrill.move(1);
                        host.render();
                      }}
                    >
                      Nästa →
                    </button>
                  </div>
                </div>
              `
            : html`
                <div class="course-vocab-list">
                  ${items.map((item) => {
                    const isDone = Boolean(progress.masteredVocabIds[item.id]);
                    const isWeak = Boolean(progress.mistakeVocabIds?.[item.id]);
                    return html`
                      <article
                        class="course-vocab-row ${isDone ? 'mastered' : ''} ${isWeak ? 'weak' : ''}"
                      >
                        <div class="course-vocab-row-jp" lang="ja">
                          <strong>${item.kanji || item.kana}</strong>
                          ${
                            item.kanji && item.kanji !== item.kana
                              ? html`<span>${item.kana}</span>`
                              : ''
                          }
                          ${
                            host.tts
                              ? html`<button
                                  type="button"
                                  class="course-tts-inline"
                                  title="Lyssna"
                                  @click=${(e: Event) => {
                                    const result = host.speak(
                                      item.kana,
                                      e.currentTarget as HTMLElement,
                                    );
                                    if (result === 'no-voice') {
                                      host.announce?.('Din enhet saknar japansk talsyntesröst');
                                    }
                                  }}
                                >
                                  🔊
                                </button>`
                              : ''
                          }
                        </div>
                        <div class="course-vocab-row-sv">
                          <div class="row-tags-line">
                            ${isMultiChapter
                              ? html`<span class="course-lesson-tag">Kap ${item.lesson}</span>`
                              : ''}
                            <span class="course-cat-tag">${CATEGORY_LABELS[item.category]}</span>
                            ${item.isAdditional
                              ? html`<span class="course-additional-tag">Tillägg</span>`
                              : ''}
                            ${isWeak ? html`<span class="course-weak-tag">⚠️ Svagt ord</span>` : ''}
                          </div>
                          <strong>${item.sv}</strong>
                          ${item.noteSv ? html`<small class="note">💡 ${item.noteSv}</small>` : ''}
                          <small lang="ja">${item.exampleJp} — ${item.exampleSv}</small>
                        </div>
                        <div class="course-vocab-row-actions">
                          <button
                            type="button"
                            class="course-weak-toggle ${isWeak ? 'active' : ''}"
                            title=${
                              isWeak
                                ? 'Ta bort från svaga ord'
                                : 'Markera som svagt ord i misstagsbanken'
                            }
                            @click=${() => {
                              const command = vocabDrill.toggleMistake(item.id);
                              if (command) updateProgress(command);
                              host.render();
                            }}
                          >
                            ${isWeak ? '⚠️ Svagt' : '☆ Svagt'}
                          </button>
                          <button
                            type="button"
                            class="course-mastery-toggle ${isDone ? 'active' : ''}"
                            @click=${() => {
                              const command = vocabDrill.toggleMastered(item.id);
                              if (command) updateProgress(command);
                              host.render();
                            }}
                          >
                            ${isDone ? '✓ Kan' : 'Markera'}
                          </button>
                        </div>
                      </article>
                    `;
                  })}
                </div>
              `
      }
    </section>
  `;
}

export function renderKanjiModule(
  week: CourseWeek,
  progress: CourseProgressData,
  host: CourseHostContext,
  updateProgress: UpdateCourseProgress,
  onBackToHub: () => void,
): CourseTemplate {
  const state = kanjiDrill.read(week, progress, courseWeeks);
  const { items, current, index: safeIdx, masteredCount, totalPoolCount, scope, selectedLessons } =
    state;
  const isMultiChapter = scope === 'all' || selectedLessons.length > 1;
  const allChaptersKanji = courseWeeks.flatMap((w) => w.kanji);

  const scopeEyebrow =
    scope === 'all'
      ? 'KAPITEL 6–12 · ALLA KANJI (読み書き編)'
      : scope === 'custom'
        ? `KAPITEL ${selectedLessons.join(', ')} · ANPASSAT KANJI-URVAL`
        : `KAPITEL ${week.lessonNumber} · KANJIBANK`;

  const scopeHeading =
    scope === 'all'
      ? `Alla kanji kapitel 6–12 (${totalPoolCount} tecken)`
      : scope === 'custom'
        ? `Valda kapitel (${totalPoolCount} tecken)`
        : `Kapitlets Kanji (${totalPoolCount} tecken)`;

  const scopeShortLabel =
    scope === 'all'
      ? 'Kapitel 6–12'
      : scope === 'custom'
        ? `Kap ${selectedLessons.join(', ')}`
        : `Kapitel ${week.lessonNumber}`;

  const markKanjiAndAdvance = (mastered: boolean) => {
    const cmd = kanjiDrill.markAndAdvance(mastered);
    if (cmd) updateProgress(cmd);
    host.render();
  };

  return html`
    <section class="course-module-section" aria-label="Kapitlets Kanji">
      <div class="course-module-topbar">
        <button
          class="course-back-btn"
          @click=${() => {
            kanjiMode = 'bank';
            onBackToHub();
          }}
        >
          ← Tillbaka till ${week.titleSv.split(':')[0]}
        </button>
        <div class="course-module-controls">
          <div class="course-pill-switch" role="group" aria-label="Övningsläge för kanji">
            <button
              type="button"
              class=${kanjiMode === 'bank' ? 'active' : ''}
              @click=${() => {
                kanjiMode = 'bank';
                host.render();
              }}
            >
              Kanjibank (${totalPoolCount})
            </button>
            <button
              type="button"
              class=${kanjiMode === 'cards' ? 'active' : ''}
              @click=${() => {
                kanjiMode = 'cards';
                host.render();
              }}
            >
              Flashcards
            </button>
            <button
              type="button"
              class=${kanjiMode === 'draw' ? 'active' : ''}
              @click=${() => {
                kanjiMode = 'draw';
                host.render();
              }}
            >
              ✍️ Ritplatta
            </button>
            <button
              type="button"
              class=${kanjiMode === 'quiz' ? 'active' : ''}
              @click=${() => {
                kanjiMode = 'quiz';
                host.render();
              }}
            >
              🎯 Quiz & Skriv
            </button>
          </div>
        </div>
      </div>

      <div class="dojo-header-banner">
        <div>
          <span class="course-eyebrow">${scopeEyebrow}</span>
          <h1>${scopeHeading}</h1>
          <p>
            Studera ON/KUN-läsningar och minnesregler, vänd flashcards, öva att rita tecknen för
            hand eller testa dig i Kanji-Quizet.
          </p>
        </div>
        <div class="dojo-score-pill">
          <strong>${masteredCount} / ${totalPoolCount}</strong>
          <span>kanji bemästrade</span>
        </div>
      </div>

      <div class="vocab-scope-bar" role="group" aria-label="Välj kapitel för kanjiövning">
        <button
          type="button"
          class="course-filter-chip vocab-scope-btn ${scope === 'current' ? 'active' : ''}"
          @click=${() => {
            kanjiDrill.selectScope('current');
            host.render();
          }}
        >
          Detta kapitel (Kap ${week.lessonNumber})
        </button>
        <button
          type="button"
          class="course-filter-chip vocab-scope-btn ${scope === 'all' ? 'active' : ''}"
          data-testid="kanji-scope-all"
          @click=${() => {
            kanjiDrill.selectScope('all');
            host.render();
          }}
        >
          Alla kapitel 6–12 (${allChaptersKanji.length})
        </button>
        <span class="vocab-scope-divider" aria-hidden="true">|</span>
        ${courseWeeks.map((w) => {
          const isSelected = scope === 'custom' && selectedLessons.includes(w.lessonNumber);
          return html`
            <button
              type="button"
              class="course-filter-chip vocab-chapter-chip ${isSelected ? 'active' : ''}"
              aria-pressed=${isSelected ? 'true' : 'false'}
              @click=${() => {
                kanjiDrill.toggleLesson(w.lessonNumber, week.lessonNumber);
                host.render();
              }}
            >
              Kap ${w.lessonNumber}
            </button>
          `;
        })}
      </div>

      <div class="vocab-toolbar">
        ${kanjiMode === 'cards'
          ? html`
              <div
                class="course-pill-switch vocab-direction-switch"
                role="group"
                aria-label="Kortriktning för kanji"
              >
                <button
                  type="button"
                  class=${state.direction === 'kanji-sv' ? 'active' : ''}
                  @click=${() => {
                    kanjiDrill.setDirection('kanji-sv');
                    host.render();
                  }}
                >
                  Kanji → SV
                </button>
                <button
                  type="button"
                  class=${state.direction === 'sv-kanji' ? 'active' : ''}
                  @click=${() => {
                    kanjiDrill.setDirection('sv-kanji');
                    host.render();
                  }}
                >
                  SV → Kanji
                </button>
              </div>
            `
          : ''}

        <div class="vocab-shuffle-controls">
          <button
            type="button"
            class="course-filter-chip ${state.filter === 'all' ? 'active' : ''}"
            @click=${() => {
              kanjiDrill.selectFilter('all');
              host.render();
            }}
          >
            Alla (${totalPoolCount})
          </button>
          <button
            type="button"
            class="course-filter-chip ${state.filter === 'unmastered' ? 'active' : ''}"
            @click=${() => {
              kanjiDrill.selectFilter('unmastered');
              host.render();
            }}
          >
            Kvar att lära (${state.remainingCount})
          </button>
          ${kanjiMode !== 'quiz'
            ? html`
                <button
                  type="button"
                  class="course-filter-chip ${state.shuffled ? 'active' : ''}"
                  @click=${() => {
                    kanjiDrill.toggleShuffle();
                    host.render();
                  }}
                >
                  🔀 Slumpa
                </button>
                ${state.shuffled
                  ? html`
                      <button
                        type="button"
                        class="course-filter-chip"
                        title="Blanda om ordningen"
                        @click=${() => {
                          kanjiDrill.reshuffle();
                          host.render();
                        }}
                      >
                        ↻ Blanda om
                      </button>
                    `
                  : ''}
              `
            : ''}
        </div>

        <div class="vocab-search-wrap">
          <input
            type="search"
            class="vocab-search-input"
            aria-label="Sök bland kanji"
            placeholder="Sök kanji, läsning, betydelse eller ord..."
            .value=${state.searchQuery}
            @input=${(e: Event) => {
              kanjiDrill.setSearchQuery((e.target as HTMLInputElement).value);
              host.render();
            }}
          />
          ${state.searchQuery
            ? html`
                <button
                  type="button"
                  class="vocab-search-clear"
                  aria-label="Rensa kanjisökning"
                  @click=${() => {
                    kanjiDrill.setSearchQuery('');
                    host.render();
                  }}
                >
                  ×
                </button>
              `
            : ''}
        </div>
      </div>

      ${!items.length
        ? html`
            <div class="course-empty-card" role="status">
              <p>
                ${state.searchQuery
                  ? `Inga kanji matchar sökningen "${state.searchQuery}".`
                  : state.filter === 'unmastered'
                    ? 'Alla kanji i detta urval är bemästrade! 🎉'
                    : 'Inga kanji i detta urval.'}
              </p>
              ${state.searchQuery
                ? html`<button
                    type="button"
                    class="course-btn-primary"
                    @click=${() => {
                      kanjiDrill.setSearchQuery('');
                      host.render();
                    }}
                  >
                    Rensa sökning
                  </button>`
                : html`<button
                    type="button"
                    class="course-btn-primary"
                    @click=${() => {
                      kanjiDrill.selectFilter('all');
                      host.render();
                    }}
                  >
                    Visa alla kanji (${totalPoolCount})
                  </button>`}
            </div>
          `
        : kanjiMode === 'quiz'
          ? renderKanjiQuizModule(
              week,
              progress,
              host,
              updateProgress,
              () => {
                kanjiMode = 'bank';
                host.render();
              },
              {
                pool: items,
                distractorPool: allChaptersKanji,
                scopeLabel: scopeShortLabel,
              },
            )
          : kanjiMode === 'draw' && current
            ? renderKanjiDrawSection(
                current,
                safeIdx,
                items.length,
                isMultiChapter,
                progress,
                host,
                (delta) => kanjiDrill.move(delta),
                () => markKanjiAndAdvance(true),
              )
            : kanjiMode === 'cards' && current
              ? html`
                  <div class="course-flashcard-stage" data-testid="kanji-flashcard-stage">
                    <div
                      class="course-flashcard ${state.flipped ? 'flipped' : ''}"
                      role="button"
                      tabindex="0"
                      aria-label="Vänd kanjikort"
                      @pointerdown=${(e: PointerEvent) => {
                        const cardEl = e.currentTarget as HTMLElement;
                        bindSwipeableFlashcard(
                          cardEl,
                          {
                            onSwipeLeft: () => {
                              kanjiDrill.move(1);
                              host.render();
                            },
                            onSwipeRight: () => {
                              kanjiDrill.move(-1);
                              host.render();
                            },
                          },
                          e,
                        );
                      }}
                      @click=${(e: MouseEvent) => {
                        const cardEl = e.currentTarget as HTMLElement;
                        const suppressUntil = Number(cardEl?.dataset?.suppressClickUntil || 0);
                        if (suppressUntil > performance.now()) return;
                        kanjiDrill.flip();
                        host.render();
                      }}
                      @keydown=${(e: KeyboardEvent) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          kanjiDrill.flip();
                          host.render();
                        } else if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          kanjiDrill.move(1);
                          host.render();
                        } else if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          kanjiDrill.move(-1);
                          host.render();
                        }
                      }}
                    >
                      <div class="course-flashcard-top">
                        <span class="course-card-counter"
                          >Tecken ${safeIdx + 1} av ${items.length}</span
                        >
                        ${isMultiChapter
                          ? html`<span class="course-lesson-tag">Kap ${current.lesson}</span>`
                          : ''}
                        <span class="course-strokes-badge">${current.strokes} streck</span>
                        ${progress.masteredKanjiIds[current.id]
                          ? html`<span class="dojo-mastered-tag">✓ Kan detta</span>`
                          : ''}
                      </div>

                      ${state.direction === 'kanji-sv'
                        ? html`
                            <div class="course-flashcard-center" lang="ja">
                              <h2 class="kanji-flashcard-glyph">${current.kanji}</h2>
                            </div>
                            ${state.flipped
                              ? html`
                                  <div class="course-flashcard-answer">
                                    <h3>${current.meaningSv}</h3>
                                    <div class="kanji-flashcard-readings" lang="ja">
                                      ${current.onyomi.length
                                        ? html`<span><strong>ON:</strong> ${current.onyomi.join('・')}</span>`
                                        : ''}
                                      ${current.kunyomi.length
                                        ? html`<span><strong>KUN:</strong> ${current.kunyomi.join('・')}</span>`
                                        : ''}
                                    </div>
                                    <p class="course-vocab-note">💡 ${current.mnemonicSv}</p>
                                    <div class="course-kanji-compounds">
                                      ${current.compounds.map(
                                        (c) => html`
                                          <div class="course-compound-item">
                                            <span lang="ja">
                                              <strong>${c.word}</strong>（${c.reading}）
                                              ${host.tts
                                                ? html`<button
                                                    type="button"
                                                    class="course-tts-inline"
                                                    title="Lyssna"
                                                    @click=${(e: Event) => {
                                                      e.stopPropagation();
                                                      host.speak(
                                                        c.reading,
                                                        e.currentTarget as HTMLElement,
                                                      );
                                                    }}
                                                  >
                                                    🔊
                                                  </button>`
                                                : ''}
                                            </span>
                                            <span>${c.sv}</span>
                                          </div>
                                        `,
                                      )}
                                    </div>
                                  </div>
                                `
                              : html`<p class="course-flip-hint">
                                  Klicka eller tryck mellanslag för att se betydelse, läsningar &
                                  ord ↻
                                </p>`}
                          `
                        : html`
                            <div class="course-flashcard-center">
                              <h2 class="course-flashcard-sv-front">${current.meaningSv}</h2>
                              <div class="kanji-flashcard-readings" lang="ja">
                                ${current.onyomi.length
                                  ? html`<span><strong>ON:</strong> ${current.onyomi.join('・')}</span>`
                                  : ''}
                                ${current.kunyomi.length
                                  ? html`<span><strong>KUN:</strong> ${current.kunyomi.join('・')}</span>`
                                  : ''}
                              </div>
                            </div>
                            ${state.flipped
                              ? html`
                                  <div class="course-flashcard-answer">
                                    <div class="kanji-flashcard-glyph-back" lang="ja">
                                      ${current.kanji}
                                    </div>
                                    <p class="course-vocab-note">💡 ${current.mnemonicSv}</p>
                                    <div class="course-kanji-compounds">
                                      ${current.compounds.map(
                                        (c) => html`
                                          <div class="course-compound-item">
                                            <span lang="ja"
                                              ><strong>${c.word}</strong>（${c.reading}）</span
                                            >
                                            <span>${c.sv}</span>
                                          </div>
                                        `,
                                      )}
                                    </div>
                                  </div>
                                `
                              : html`<p class="course-flip-hint">
                                  Klicka eller tryck mellanslag för att avslöja kanjit ↻
                                </p>`}
                          `}
                    </div>

                    <div class="course-flashcard-actions">
                      <button
                        type="button"
                        class="course-btn-secondary"
                        @click=${() => {
                          kanjiDrill.move(-1);
                          host.render();
                        }}
                      >
                        ← Föregående
                      </button>
                      <button
                        type="button"
                        class="course-btn-retry"
                        @click=${() => markKanjiAndAdvance(false)}
                      >
                        Behöver öva mer
                      </button>
                      <button
                        type="button"
                        class="course-btn-success"
                        @click=${() => markKanjiAndAdvance(true)}
                      >
                        ✓ Jag kan detta!
                      </button>
                      <button
                        type="button"
                        class="course-btn-secondary"
                        @click=${() => {
                          kanjiDrill.move(1);
                          host.render();
                        }}
                      >
                        Nästa →
                      </button>
                    </div>
                  </div>
                `
              : html`
                  <div class="course-kanji-grid">
                    ${items.map((k) => {
                      const isDone = Boolean(progress.masteredKanjiIds[k.id]);
                      return html`
                        <article class="course-kanji-card ${isDone ? 'mastered' : ''}">
                          <div class="course-kanji-card-top">
                            <div class="course-kanji-glyph" lang="ja">${k.kanji}</div>
                            <div class="course-kanji-meta">
                              <div class="row-tags-line">
                                ${isMultiChapter
                                  ? html`<span class="course-lesson-tag">Kap ${k.lesson}</span>`
                                  : ''}
                                <span class="course-strokes-badge">${k.strokes} streck</span>
                              </div>
                              <h3>${k.meaningSv}</h3>
                              ${k.onyomi.length
                                ? html`<p>
                                    <small>ON:</small> <span lang="ja">${k.onyomi.join('・')}</span>
                                  </p>`
                                : ''}
                              ${k.kunyomi.length
                                ? html`<p>
                                    <small>KUN:</small>
                                    <span lang="ja">${k.kunyomi.join('・')}</span>
                                  </p>`
                                : ''}
                            </div>
                            <button
                              type="button"
                              class="course-mastery-toggle ${isDone ? 'active' : ''}"
                              @click=${() => {
                                updateProgress({
                                  type: 'mastery',
                                  kind: 'kanji',
                                  id: k.id,
                                  mastered: !progress.masteredKanjiIds[k.id],
                                });
                                host.render();
                              }}
                            >
                              ${isDone ? '✓ Kan' : 'Markera'}
                            </button>
                          </div>
                          <p class="course-kanji-mnemonic">💡 ${k.mnemonicSv}</p>
                          <div class="course-kanji-compounds">
                            ${k.compounds.map(
                              (c) => html`
                                <div class="course-compound-item">
                                  <span lang="ja"><strong>${c.word}</strong>（${c.reading}）</span>
                                  <span>${c.sv}</span>
                                </div>
                              `,
                            )}
                          </div>
                        </article>
                      `;
                    })}
                  </div>
                `}
    </section>
  `;
}

export function renderGrammarModule(
  week: CourseWeek,
  host: CourseHostContext,
  onOpenDojo: () => void,
  onBackToHub: () => void,
): CourseTemplate {
  return html`
    <section class="course-module-section" aria-label="Kapitlets grammatik">
      <div class="course-module-topbar">
        <button class="course-back-btn" @click=${onBackToHub}>
          ← Tillbaka till ${week.titleSv.split(':')[0]}
        </button>
        <button class="course-btn-primary" @click=${onOpenDojo}>Öppna て-form Dojo →</button>
      </div>

      <div class="dojo-header-banner">
        <div>
          <span class="course-eyebrow">KAPITEL ${week.lessonNumber} · GRAMMATIKGUIDE</span>
          <h1>Kapitlets grammatik & mönster</h1>
          <p>Tydliga förklaringar på svenska med formationsregler och exempelmeningar.</p>
        </div>
      </div>

      <div class="course-grammar-list">
        ${week.grammar.map(
          (g) => html`
            <article class="course-grammar-card">
              <div class="course-grammar-header">
                <h2>${g.title}</h2>
                <code class="course-pattern-pill" lang="ja">${g.patternJp}</code>
              </div>
              <p class="course-grammar-lead">${g.summarySv}</p>
              <p class="course-grammar-body">${g.explanationSv}</p>

              <div class="course-grammar-rules">
                <h3>Så bygger du uttrycket:</h3>
                <ul>
                  ${g.formationRules.map((rule) => html`<li>${rule}</li>`)}
                </ul>
              </div>

              ${
                g.warningSv ? html`<div class="course-grammar-warning">⚠️ ${g.warningSv}</div>` : ''
              }

              <div class="course-grammar-examples">
                <h3>Exempelmeningar:</h3>
                ${g.examples.map(
                  (ex) => html`
                    <div class="course-grammar-example">
                      <div class="course-grammar-example-jp" lang="ja">
                        <strong>${ex.jp}</strong>
                        ${
                          host.tts
                            ? html`<button
                                type="button"
                                class="course-tts-inline"
                                title="Lyssna"
                                @click=${(e: Event) => {
                                  const result = host.speak(
                                    ex.kana || ex.jp,
                                    e.currentTarget as HTMLElement,
                                  );
                                  if (result === 'no-voice') {
                                    host.announce?.('Din enhet saknar japansk talsyntesröst');
                                  }
                                }}
                              >
                                🔊
                              </button>`
                            : ''
                        }
                      </div>
                      <small lang="ja">${ex.kana}</small>
                      <p>${ex.sv}</p>
                    </div>
                  `,
                )}
              </div>
            </article>
          `,
        )}
      </div>
    </section>
  `;
}
