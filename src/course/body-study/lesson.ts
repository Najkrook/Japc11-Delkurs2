import { html, nothing, render } from 'lit-html';
import type { CourseHostContext } from '../types.ts';
import { createScene } from './scene.ts';
import { words, type BodyWord } from './words.ts';
import './lesson.css';

function shuffled<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

class BodyStudy extends HTMLElement {
  host!: CourseHostContext;
  goBack!: () => void;
  private word = words.find((w) => w.id === 'hand')!;
  private scene?: ReturnType<typeof createScene>;
  private fallback = false;
  private questions: { word: BodyWord; mode: 'tap' | 'translate' }[] = [];
  private choices: BodyWord[] = [];
  private answer?: BodyWord;
  private round = 0;
  private misses: { word: BodyWord; choice: BodyWord }[] = [];

  connectedCallback() {
    this.draw();
    try {
      this.scene = createScene(
        this.querySelector('.body-stage')!,
        (id) => {
          const part = words.find((w) => w.id === id);
          if (!part) return;
          if (!this.questions.length) this.select(part);
          else if (this.tapRound) this.submitAnswer(part);
        },
        () => this.showFallback(),
      );
      this.scene.select(this.word.id);
    } catch {
      this.showFallback();
    }
  }
  disconnectedCallback() {
    this.scene?.dispose();
    this.scene = undefined;
  }
  private showFallback() {
    this.scene?.dispose();
    this.scene = undefined;
    this.fallback = true;
    this.draw();
  }
  private select(word: BodyWord) {
    this.word = word;
    this.draw();
    this.scene?.select(word.id);
  }
  private startQuiz(deck: BodyWord[] = words) {
    const firstTapIndex = Math.random() < 0.5 ? 0 : 1;
    this.questions = shuffled(deck).map((word, index) => ({
      word,
      mode: index % 2 === firstTapIndex ? 'tap' : 'translate',
    }));
    this.misses = [];
    this.round = 0;
    this.nextQuestion();
  }
  private get tapRound() {
    return !this.fallback && this.questions[this.round]?.mode === 'tap';
  }
  private submitAnswer(choice: BodyWord) {
    if (this.answer || !this.questions[this.round]) return;
    this.answer = choice;
    if (choice !== this.word) this.misses.push({ word: this.word, choice });
    if (this.tapRound) this.scene?.select(this.word.id);
    this.draw();
  }
  private nextQuestion() {
    this.answer = undefined;
    const target = this.questions[this.round]?.word;
    if (!target) {
      this.draw();
      return;
    }
    this.choices = shuffled([target, ...shuffled(words.filter((w) => w !== target)).slice(0, 2)]);
    this.word = target;
    this.scene?.select(this.tapRound ? null : target.id);
    this.draw();
    if (this.getBoundingClientRect().width <= 590) {
      this.querySelector('.body-card')?.scrollIntoView({ block: 'start' });
    }
  }
  private explore() {
    this.questions = [];
    this.answer = undefined;
    this.select(this.word);
  }
  private wordCard() {
    const w = this.word;
    return html` <div class="body-word-heading" aria-live="polite">
        <span class="body-kicker">${w.region}</span>
        <div class="body-reading" lang="ja">${w.kanji !== w.kana ? w.kana : nothing}</div>
        <strong class="body-glyph" lang="ja">${w.kanji}</strong>
        <h2>${w.sv}</h2>
      </div>
      ${
        this.host.tts
          ? html`<button
              class="body-listen"
              @click=${(e: Event) => this.host.speak(w.kana, e.currentTarget as HTMLElement)}
            >
              ♪ Lyssna på uttal
            </button>`
          : nothing
      }
      <div class="body-example">
        <span class="body-kicker">Exempel</span>
        <p lang="ja">${w.example}</p>
        <small>${w.translation}</small>
      </div>
      <div class="body-card-nav">
        <button aria-label="Föregående ord" @click=${() => this.step(-1)}>←</button>
        <span>${words.indexOf(w) + 1} / ${words.length}</span>
        <button aria-label="Nästa ord" @click=${() => this.step(1)}>→</button>
      </div>`;
  }
  private step(direction: number) {
    this.select(words[(words.indexOf(this.word) + direction + words.length) % words.length]);
  }
  private resultsCard() {
    const total = this.questions.length;
    return html`<div role="status">
        <span class="body-kicker">Avslutat quiz</span>
        <h2>${total - this.misses.length} av ${total} rätt</h2>
      </div>
      <div class="body-result-actions">
        ${
          this.misses.length
            ? html`<button
                class="course-btn-primary"
                @click=${() => this.startQuiz(this.misses.map(({ word }) => word))}
              >
                Öva på missade ord (${this.misses.length})
              </button>`
            : nothing
        }
        <button
          class=${this.misses.length ? 'course-btn-secondary' : 'course-btn-primary'}
          @click=${() => this.startQuiz()}
        >
          Nytt quiz
        </button>
        <button class="course-btn-secondary" @click=${() => this.explore()}>Utforska orden</button>
      </div>
      ${
        this.misses.length
          ? html`<section class="body-missed" aria-labelledby="body-missed-title">
              <h3 id="body-missed-title">Kroppsdelar att repetera</h3>
              <ul>
                ${this.misses.map(
                  ({ word, choice }) =>
                    html`<li>
                      <strong>${word.sv}</strong>
                      <span lang="ja"
                        >${word.kanji}${word.kanji !== word.kana ? ` (${word.kana})` : ''}</span
                      >
                      <small>Du valde <span lang="ja">${choice.kanji}</span> · ${choice.sv}</small>
                    </li>`,
                )}
              </ul>
            </section>`
          : nothing
      }`;
  }
  private quizCard() {
    if (this.round === this.questions.length) return this.resultsCard();
    return html` <span class="body-kicker"
        >Fråga ${this.round + 1} av ${this.questions.length}</span
      >
      ${
        this.tapRound
          ? html`
              <h2 class="body-tap-word" lang="ja">
                ${
                  this.word.kanji === this.word.kana
                    ? this.word.kana
                    : html`<ruby>${this.word.kanji}<rt>${this.word.kana}</rt></ruby>`
                }
              </h2>
              <p>Tryck på rätt kroppsdel på modellen.</p>
              ${
                !this.answer
                  ? html`<details class="body-keyboard-answers">
                      <summary>Svara med tangentbord</summary>
                      <div class="body-answers">
                        ${this.choices.map(
                          (choice) =>
                            html`<button @click=${() => this.submitAnswer(choice)}>
                              ${choice.sv}
                            </button>`,
                        )}
                      </div>
                    </details>`
                  : nothing
              }
            `
          : html`<h2>Vad heter ”${this.word.sv}” på japanska?</h2>
              <div class="body-answers">
                ${this.choices.map(
                  (choice) =>
                    html` <button
                      lang="ja"
                      ?disabled=${!!this.answer}
                      class=${this.answer && choice === this.word ? 'correct' : this.answer === choice ? 'wrong' : ''}
                      @click=${() => this.submitAnswer(choice)}
                    >
                      ${choice.kanji}${choice.kanji !== choice.kana ? html`<small>${choice.kana}</small>` : nothing}
                    </button>`,
                )}
              </div>`
      }
      <div role="status">
        ${
          this.answer
            ? html` <p>
                  ${this.answer === this.word ? 'Rätt!' : this.tapRound ? `Du valde ${this.answer.sv}. Rätt svar är` : 'Rätt svar är'}
                  <span lang="ja">${this.word.kana}</span> · ${this.word.sv}
                </p>
                <button
                  class="course-btn-primary"
                  @click=${() => {
                    this.round++;
                    this.nextQuestion();
                  }}
                >
                  ${this.round + 1 === this.questions.length ? 'Visa resultat' : 'Nästa fråga'} →
                </button>`
            : nothing
        }
      </div>`;
  }
  private draw() {
    const quiz = this.questions.length > 0;
    const finished = quiz && this.round === this.questions.length;
    render(
      html` <section class="body-atlas" aria-labelledby="body-title">
        <button class="body-back" @click=${() => this.goBack()}>← Kapitelöversikt</button>
        <div class="body-header">
          <div>
            <span class="body-kicker" lang="ja">体の部分</span>
            <h1 id="body-title">Kroppsdelar</h1>
          </div>
          <div class="body-modes" aria-label="Studieläge">
            <button aria-pressed=${!quiz} @click=${() => this.explore()}>Utforska</button>
            <button
              aria-pressed=${quiz}
              @click=${() => {
                if (!quiz) this.startQuiz();
              }}
            >
              Quiz
            </button>
          </div>
        </div>
        <div
          class="body-workbench ${quiz ? 'body-quiz' : ''} ${this.tapRound ? 'body-tap-round' : ''} ${finished ? 'body-results' : ''}"
        >
          <div class="body-view" ?hidden=${finished}>
            <div class="body-stage">
              <canvas
                aria-label="Roterbar sumobrottare med valbara kroppsdelar"
                ?hidden=${this.fallback}
              ></canvas>
              <span class="body-marker" aria-hidden="true" ?hidden=${this.fallback}></span>
              ${
                this.fallback
                  ? html`<div class="body-no-3d">
                      <strong>3D-vyn är otillgänglig</strong>
                      <span
                        >${quiz ? 'Svara på frågan med ordknapparna.' : 'Välj en kroppsdel i ordlistan.'}</span
                      >
                    </div>`
                  : nothing
              }
            </div>
            ${
              this.fallback
                ? nothing
                : html`<div class="body-stage-tools">
                    <span
                      >${quiz ? 'Dra för att rotera' : 'Tryck på en kroppsdel · Dra för att rotera'}</span
                    >
                    <div>
                      ${
                        this.tapRound && !this.answer
                          ? html` <button
                              class="body-zoom"
                              aria-pressed=${!!this.scene?.closeUp}
                              @click=${() => {
                                this.scene?.toggleCloseUp();
                                this.draw();
                              }}
                            >
                              Närbild
                            </button>`
                          : nothing
                      }
                      <button aria-label="Rotera åt vänster" @click=${() => this.scene?.rotate(-1)}>
                        ↶
                      </button>
                      <button aria-label="Rotera åt höger" @click=${() => this.scene?.rotate(1)}>
                        ↷
                      </button>
                    </div>
                  </div>`
            }
          </div>
          <div class="body-card">${quiz ? this.quizCard() : this.wordCard()}</div>
        </div>
        ${
          !quiz
            ? html`<div class="body-index">
                <div class="body-index-head">
                  <h2>Ordlista</h2>
                  <span>${words.length} ord</span>
                </div>
                <div class="body-groups">
                  ${(['Huvud och hals', 'Överkropp', 'Armar och ben'] as const).map(
                    (region) =>
                      html` <section>
                        <h3>${region}</h3>
                        <div>
                          ${words
                            .filter((w) => w.region === region)
                            .map(
                              (w) =>
                                html` <button
                                  aria-pressed=${this.word === w}
                                  @click=${() => this.select(w)}
                                >
                                  ${w.sv}
                                </button>`,
                            )}
                        </div>
                      </section>`,
                  )}
                </div>
              </div>`
            : nothing
        }
      </section>`,
      this,
    );
  }
}

customElements.define('body-study', BodyStudy);
