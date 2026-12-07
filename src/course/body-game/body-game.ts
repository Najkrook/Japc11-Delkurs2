import type { BodyFigure } from './body-figure.ts';

export type BodyPanel = 'face' | 'mouth' | 'hand' | 'front' | 'back';
type Part = {
  id: string;
  kana: string;
  kanji?: string;
  sv: string;
  panel: BodyPanel;
  spots: readonly (readonly [number, number])[];
};

export const BODY_PARTS: readonly Part[] = [
  { id: 'hair', kana: 'かみ', kanji: '髪', sv: 'hår', panel: 'face', spots: [[160, 69]] },
  {
    id: 'brow',
    kana: 'まゆげ',
    kanji: '眉毛',
    sv: 'ögonbryn',
    panel: 'face',
    spots: [
      [116, 113],
      [204, 113],
    ],
  },
  {
    id: 'ear',
    kana: 'みみ',
    kanji: '耳',
    sv: 'öra',
    panel: 'face',
    spots: [
      [72, 163],
      [248, 163],
    ],
  },
  {
    id: 'eye',
    kana: 'め',
    kanji: '目',
    sv: 'öga',
    panel: 'face',
    spots: [
      [116, 157],
      [204, 157],
    ],
  },
  { id: 'nose', kana: 'はな', kanji: '鼻', sv: 'näsa', panel: 'face', spots: [[160, 185]] },
  { id: 'mouth', kana: 'くち', kanji: '口', sv: 'mun', panel: 'mouth', spots: [[160, 193]] },
  { id: 'teeth', kana: 'は', kanji: '歯', sv: 'tand', panel: 'mouth', spots: [[160, 134]] },
  { id: 'finger', kana: 'ゆび', kanji: '指', sv: 'finger', panel: 'hand', spots: [[152, 64]] },
  { id: 'hand', kana: 'て', kanji: '手', sv: 'hand', panel: 'hand', spots: [[158, 188]] },
  { id: 'neck', kana: 'くび', kanji: '首', sv: 'hals', panel: 'front', spots: [[160, 107]] },
  { id: 'face', kana: 'かお', kanji: '顔', sv: 'ansikte', panel: 'front', spots: [[160, 62]] },
  {
    id: 'shoulder',
    kana: 'かた',
    kanji: '肩',
    sv: 'axel',
    panel: 'front',
    spots: [
      [107, 126],
      [213, 126],
    ],
  },
  { id: 'chest', kana: 'むね', kanji: '胸', sv: 'bröst', panel: 'front', spots: [[160, 155]] },
  { id: 'stomach', kana: 'おなか', sv: 'mage', panel: 'front', spots: [[160, 203]] },
  {
    id: 'foot',
    kana: 'あし',
    kanji: '足',
    sv: 'fot',
    panel: 'front',
    spots: [
      [129, 290],
      [191, 290],
    ],
  },
  { id: 'head', kana: 'あたま', kanji: '頭', sv: 'huvud', panel: 'back', spots: [[160, 62]] },
  { id: 'back', kana: 'せなか', kanji: '背中', sv: 'rygg', panel: 'back', spots: [[160, 155]] },
  { id: 'bottom', kana: 'おしり', kanji: 'お尻', sv: 'rumpa', panel: 'back', spots: [[160, 229]] },
];

const panelNames: Record<BodyPanel, string> = {
  face: 'Ansikte · närbild',
  mouth: 'NÄRBILD',
  hand: 'NÄRBILD',
  front: 'Framifrån',
  back: 'Bakifrån',
};

const bodyOutline = `<path class="skin" d="M143 90v19l-26 7q-20 1-28 25l-19 53q-5 15 7 19 10 4 15-8l21-48 5 54-7 74-11 8q-8 9 2 14h30q7-1 8-8l20-62 20 62q1 7 8 8h30q10-5 2-14l-11-8-7-74 5-54 21 48q5 12 15 8 12-4 7-19l-19-53q-8-24-28-25l-26-7V90Z"/>
  <path class="skin" d="M125 58q0-34 35-34t35 34v12q-2 28-35 33-33-5-35-33Z"/>`;
const front = `${bodyOutline}
  <path class="hair" d="M125 58q-3-39 35-38 37 0 35 36-13-3-24-16-16 13-46 18Z"/>
  <path class="line" d="M145 67h1m28 0h1m-21 17q6 4 12 0m-36 66q10 8 23 4m14 0q13 4 23-4m-30 39v3"/>
  <path class="shorts" d="M118 216q42 10 84 0l6 40-30 4-18-22-18 22-30-4Z"/>`;
const back = `${bodyOutline}
  <path class="hair" d="M125 62q-6-44 35-42 38 0 35 41-6 28-35 31-31-5-35-30Z"/>
  <path class="line" d="M125 138q6 9 13 10m44 0q7-1 13-10m-35-9v63"/>
  <path class="shorts" d="M118 212q42 10 84 0l6 44-30 4-18-22-18 22-30-4Z"/>
  <path class="line" d="M160 225v13"/>`;
const illustrations: Record<BodyPanel, string> = {
  front,
  back,
  face: `<path class="shorts" d="M71 314q7-49 61-55h56q54 6 61 55Z"/>
    <path class="skin" d="M138 234v31q22 15 44 0v-31"/>
    <ellipse class="skin" cx="73" cy="161" rx="20" ry="25"/><ellipse class="skin" cx="247" cy="161" rx="20" ry="25"/>
    <path class="skin" d="M83 115Q82 51 160 51t77 64v50q0 80-77 90-77-10-77-90Z"/>
    <path class="hair" d="M82 128Q55 28 150 26q73-6 91 45 14 36-4 60-7-26-16-44-11 9-27 12 2-18-3-27-23 23-54 27l6-20q-36 21-61 49Z"/>
    <path class="line" d="M104 116q12-9 24-1m64 0q12-8 24 1m-62 61-5 13q5 4 13 2m-22 26q20 13 40 0"/>
    <ellipse fill="#282d37" cx="116" cy="157" rx="7" ry="10"/><ellipse fill="#282d37" cx="204" cy="157" rx="7" ry="10"/>`,
  mouth: `<path class="skin" d="M55 159q0-99 105-99t105 99q0 96-105 96T55 159Z"/>
    <path fill="#bd5c66" stroke="#573642" stroke-width="3" d="M73 151q36-29 66-40 12-3 21 7 9-10 21-7 30 11 66 40-26 62-87 62-61 0-87-62Z"/>
    <path fill="#53303b" d="M91 153q36-22 69-22t69 22q-23 32-69 32t-69-32Z"/>
    <path fill="#fffdf5" d="M98 149q31-19 62-19t62 19q-27 14-62 14t-62-14Z"/>
    <path fill="none" stroke="#ccaeb1" stroke-width="2" d="M145 133v29m15-31v32m15-30v29"/>
    <path class="line" d="M142 92q18 5 36 0"/>`,
  hand: `<path class="skin" d="M125 287v-40q-25-24-32-53l-17-48q-7-16 5-22 12-6 21 10l18 30-10-80q-2-15 10-17 11-2 14 12l10 46-4-77q-1-15 12-16 14-1 15 14l5 76 8-62q2-14 15-12 12 2 10 16l-5 68 13-38q4-14 16-10 10 4 7 18l-11 56q-1 52-33 86v43Z"/>
    <path class="line" d="M126 179q33 2 42 39m28-53q-24 0-37 14"/>
    <path class="shorts" d="M116 278h91v31h-91z"/>`,
};

const styles = `
:host{display:block;color:#22273a;font:500 1rem/1.5 system-ui,sans-serif}
*,*::before,*::after{box-sizing:border-box}
section{--ink:#22273a;--paper:#fffaf0;--accent:#2f5551;--wash:#efdfc3;--line:#e4d7c4;container-type:inline-size;display:block;margin:auto;max-width:760px;background:var(--paper);border:1px solid var(--line);border-radius:24px;padding:clamp(12px,4vw,27px);box-shadow:0 10px 24px #31291c11}
p,h2{margin:0} h2{line-height:1.13;font:800 clamp(1.75rem,5vw,2.45rem)/1.13 system-ui}
.overline{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;font-weight:800;font-size:.73rem;text-transform:uppercase;letter-spacing:.13em;color:#42615b;margin-bottom:8px}
.subtitle{margin-top:5px;color:#52535e;font-size:.94rem}
.toolbar{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:15px 0 7px}
progress{width:100%;height:8px;accent-color:var(--accent);display:block}
button{font:inherit;color:var(--ink);background:#fffaf0;border:1px solid #bcae9a;border-radius:12px;padding:8px 13px;min-height:44px;cursor:pointer;touch-action:manipulation}
button:hover:not(:disabled){background:#e8f0ea} button:focus-visible, .art:focus-visible{outline:3px solid #0b675c;outline-offset:3px}
button.primary{color:white;background:#2f5551;border-color:#2f5551;font-weight:750} button.primary:hover:not(:disabled){background:#22423e}
button:disabled{opacity:.55;cursor:default}
.round{display:grid;grid-template-columns:1fr;gap:12px;align-items:start;margin-top:12px}
.word{font:800 clamp(2.15rem,10vw,3.8rem)/1.25 system-ui,sans-serif;overflow-wrap:anywhere}
.reading{color:#425a57;font-size:1.02rem;min-height:1.55em}
.instruction,.feedback{font-size:.92rem;color:#414657}
.feedback{margin-top:7px;min-height:2.9em;font-weight:650}
.art{width:100%;max-width:360px;aspect-ratio:1;position:relative;margin:0 auto;border-radius:22px;overflow:hidden;background:radial-gradient(circle at 50% 59%,#fff5dd 0 28%,#f2dfb6 68%,#eed6a9 100%);box-shadow:inset 0 0 0 1px #e1cc9f}
.art small{position:absolute;z-index:1;top:8px;left:12px;padding:2px 6px;color:#383a46;background:#fffaed;border-radius:6px;pointer-events:none;font-size:.7rem;font-weight:700}
svg{width:100%;height:100%;display:block}
.body-canvas{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.body-canvas:active{cursor:grabbing}
[data-figure="3d"]>svg{display:none}
.dot[hidden]{display:none}
.figure-controls{position:absolute;inset:auto 0 0;z-index:300;display:none;align-items:center;justify-content:space-between;pointer-events:none;padding:0 6px 5px}
[data-figure="3d"] .figure-controls{display:flex}
.figure-controls span{font-size:.68rem;color:#414657;background:#fff9eca8;border-radius:4px;padding:1px 5px}
.figure-controls button{pointer-events:auto;font-size:.73rem;padding:4px 8px;min-height:44px;background:#fffaf0ea}
.skin,.hair,.shorts,.line{stroke:#3b3744;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.skin{fill:#e9a783}.hair{fill:#323347}.shorts{fill:#6c9594}.line{fill:none}
.dot{position:absolute;transform:translate(-50%,-50%);width:46px;height:46px;min-height:46px;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:transparent}
.dot:hover:not(:disabled){background:#ffffff59}
.dot::before{content:'';display:block;width:17px;height:17px;border-radius:50%;background:#fffaf0;border:2px solid #344850;box-shadow:0 0 0 3px #fffaf0ad}
.dot.good,.dot.bad{opacity:1}.dot.good::before{background:#166a50;border-color:white}.dot.bad::before{background:#a9384c;border-color:white}
.actions{display:flex;gap:8px;flex-wrap:wrap}.actions button{flex:1}
details{margin-top:10px;font-size:.93rem} summary{padding:9px 0;cursor:pointer}
.text-options{display:flex;flex-wrap:wrap;gap:6px}
.review{padding-left:22px}.review li{margin:4px 0}
@container (min-width:500px){
  .round{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);column-gap:20px}
  .prompt{grid-column:1;grid-row:1}.art{grid-column:2;grid-row:1 / span 2}
  .controls{grid-column:1;grid-row:2;align-self:start}
}
`;

export function shuffleParts(parts: readonly Part[], random = Math.random): Part[] {
  const shuffled = [...parts];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  return shuffled;
}

export function registerBodyGame(): void {
  if (typeof customElements === 'undefined' || customElements.get('japc-body-game')) return;

  class BodyGame extends HTMLElement {
    private readonly surface = this.attachShadow({ mode: 'open' });
    private deck = shuffleParts(BODY_PARTS);
    private index = 0;
    private direct = 0;
    private misses = new Set<Part>();
    private wrong = new Set<string>();
    private answer: 'correct' | 'shown' | null = null;
    private kanji = false;
    private textOpen = false;
    private resultMessage = '';
    private reviewOnly = false;

    private figure: BodyFigure | null = null;
    private figureLoading = false;
    private figureUnavailable = false;
    private lastFigurePart: Part | null = null;

    connectedCallback() {
      this.paint();
    }

    disconnectedCallback() {
      this.figure?.dispose();
      this.figure = null;
      this.lastFigurePart = null;
    }

    private syncFigure(current: Part) {
      const art = this.surface.querySelector<HTMLElement>('.art');
      if (!art) return;
      if (this.figure) {
        this.figure.mount(
          art,
          current.panel,
          this.lastFigurePart !== current || this.answer === 'shown',
        );
        this.lastFigurePart = current;
        art.querySelector('#reset-figure')?.addEventListener('click', () => this.figure?.reset());
      } else if (!this.figureUnavailable && !this.figureLoading && this.isConnected) {
        this.figureLoading = true;
        void import('./body-figure.ts')
          .then(({ makeBodyFigure }) => {
            if (!this.isConnected || !this.currentPart) return;
            this.figure = makeBodyFigure(() => this.fallBack());
            this.syncFigure(this.currentPart);
          })
          .catch(() => this.fallBack())
          .finally(() => {
            this.figureLoading = false;
          });
      }
    }

    private fallBack() {
      this.figure?.dispose();
      this.figure = null;
      this.figureUnavailable = true;
      if (this.isConnected) this.paint();
    }

    private get currentPart() {
      return this.deck[this.index];
    }

    private focusControl(selector: string) {
      this.surface.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
    }

    private start(parts: readonly Part[], reviewOnly = false) {
      this.deck = shuffleParts(parts);
      this.index = 0;
      this.direct = 0;
      this.misses.clear();
      this.wrong.clear();
      this.answer = null;
      this.resultMessage = '';
      this.reviewOnly = reviewOnly;
      this.paint();
      this.focusControl('#word');
    }

    private guess(guess: Part, selected: HTMLButtonElement, fromText: boolean) {
      const current = this.currentPart;
      if (!current || this.answer || this.wrong.has(guess.id)) return;
      if (guess !== current) {
        this.wrong.add(guess.id);
        this.misses.add(current);
        this.resultMessage = `Det var ${guess.sv}. Prova igen!`;
        const key = selected.dataset.key;
        this.paint();
        if (fromText) this.focusControl('.text-options button:not(:disabled)');
        else this.focusControl(`[data-key="${key}"]`);
        return;
      }
      if (!this.wrong.size) this.direct++;
      this.answer = 'correct';
      this.resultMessage = `Rätt! ${current.kana} betyder ${current.sv}.`;
      this.paint();
      this.focusControl('#next');
    }

    private paint() {
      const current = this.currentPart;
      const title = `<div class="overline"><span>MINISPEL · 体の部分</span><span>${BODY_PARTS.length} ord</span></div>
        <h2>Kroppskollen</h2><p class="subtitle">Läs ordet. Hitta kroppsdelen.</p>`;
      if (!current) {
        const mistakes = [...this.misses];
        this.surface.innerHTML = `<style>${styles}</style><section aria-label="Kroppskollen">${title}
          <div class="toolbar"><strong id="result" tabindex="-1">${this.direct} av ${this.deck.length} rätt på första försöket</strong></div>
          ${
            mistakes.length
              ? `<p>Repetera de här orden:</p><ul class="review">${mistakes
                  .map(
                    (part) =>
                      `<li><span lang="ja">${part.kanji ? part.kanji + '（' + part.kana + '）' : part.kana}</span> · ${part.sv}</li>`,
                  )
                  .join('')}</ul>`
              : '<p>Alla ord satt direkt!</p>'
          }
          <div class="actions">${mistakes.length ? '<button id="review" class="primary" type="button">Öva missarna</button>' : ''}
          <button id="all" type="button">Spela alla 18 igen</button></div></section>`;
        this.surface
          .querySelector('#review')
          ?.addEventListener('click', () => this.start(mistakes, true));
        this.surface.querySelector('#all')?.addEventListener('click', () => this.start(BODY_PARTS));
        return;
      }

      const choices = BODY_PARTS.filter((part) => part.panel === current.panel);
      const word = this.kanji ? current.kanji || current.kana : current.kana;
      const reading = this.kanji && current.kanji && this.answer ? current.kana : '&nbsp;';
      const visibleResult = this.resultMessage || '&nbsp;';

      this.surface.innerHTML = `<style>${styles}</style><section aria-label="Kroppskollen">${title}
        <div class="toolbar"><strong>${this.reviewOnly ? 'Repetition · ' : ''}${this.index + 1} / ${this.deck.length}</strong>
          <button id="script" type="button" aria-pressed="${this.kanji}">Kanji: ${this.kanji ? 'på' : 'av'}</button>
        </div>
        <progress value="${this.index + Number(Boolean(this.answer))}" max="${this.deck.length}" aria-label="Besvarade frågor"></progress>
        <div class="round">
          <div class="prompt"><p class="instruction">Tryck på rätt punkt.</p>
            <p class="word" id="word" tabindex="-1" lang="ja">${word}</p><p class="reading" lang="ja">${reading}</p>
          </div>
          <div class="art"><small>${panelNames[current.panel]}</small>
            <svg viewBox="0 0 320 320" aria-hidden="true">${illustrations[current.panel]}</svg>
            ${choices
              .flatMap((part) =>
                part.spots.map(([x, y], i) => {
                  const good = this.answer && part === current;
                  const bad = this.wrong.has(part.id);
                  return `<button type="button" class="dot ${good ? 'good' : bad ? 'bad' : ''}"
                style="left:${x / 3.2}%;top:${y / 3.2}%" aria-label="${part.sv}${part.spots.length > 1 ? ' i bilden ' + (i + 1) : ''}"
                data-part="${part.id}" data-key="${part.id}-${i}" data-x="${x}" data-y="${y}" aria-disabled="${Boolean(this.answer) || bad}"></button>`;
                }),
              )
              .join('')}
            <div class="figure-controls"><span>Dra för att vrida</span>
              <button id="reset-figure" type="button">Återställ vyn</button>
            </div>
          </div>
          <div class="controls">
            <p class="feedback" id="answer-feedback" aria-live="polite">${visibleResult}</p>
            <div class="actions">${
              this.answer
                ? `<button type="button" id="next" class="primary" aria-describedby="answer-feedback">${this.index + 1 === this.deck.length ? 'Visa resultat' : 'Nästa ord →'}</button>`
                : '<button type="button" id="reveal">Visa svar</button>'
            }</div>
            <details ${this.textOpen ? 'open' : ''}><summary>Svara med text</summary><div class="text-options">
            ${choices.map((part) => `<button type="button" data-part="${part.id}" ${this.answer || this.wrong.has(part.id) ? 'disabled' : ''}>${part.sv}</button>`).join('')}
            </div></details>
          </div>
        </div></section>`;

      this.syncFigure(current);
      const details = this.surface.querySelector('details');
      details?.addEventListener('toggle', () => {
        if (details.isConnected) this.textOpen = details.open;
      });
      this.surface.querySelectorAll<HTMLButtonElement>('[data-part]').forEach((button) => {
        button.addEventListener('click', () => {
          const picked = choices.find((part) => part.id === button.dataset.part);
          if (picked) this.guess(picked, button, !button.classList.contains('dot'));
        });
      });
      this.surface.querySelector('#script')?.addEventListener('click', () => {
        this.kanji = !this.kanji;
        this.paint();
        this.focusControl('#script');
      });
      this.surface.querySelector('#reveal')?.addEventListener('click', () => {
        this.misses.add(current);
        this.answer = 'shown';
        this.resultMessage = `Svar: ${current.kana} betyder ${current.sv}.`;
        this.paint();
        this.focusControl('#next');
      });
      this.surface.querySelector('#next')?.addEventListener('click', () => {
        this.index++;
        this.wrong.clear();
        this.answer = null;
        this.resultMessage = '';
        this.paint();
        this.focusControl(this.currentPart ? '#word' : '#result');
      });
    }
  }

  customElements.define('japc-body-game', BodyGame);
}
