import { html } from 'lit-html';
import type {
  CourseHostContext,
  CourseKanjiItem,
  CourseProgressData,
  CourseTemplate,
} from '../types.ts';

interface StrokePoint {
  x: number;
  y: number;
}

type Stroke = StrokePoint[];

let activeKanjiId = '';
let strokes: Stroke[] = [];
let activeStroke: Stroke | null = null;
let showGhostGuide = true;
let compareRevealed = false;

function resetCanvasStateForKanji(kanjiId: string): void {
  if (activeKanjiId !== kanjiId) {
    activeKanjiId = kanjiId;
    strokes = [];
    activeStroke = null;
    compareRevealed = false;
  }
}

function redrawCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  const cssSize = Math.max(220, Math.round(rect.width || 300));
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const targetPx = Math.round(cssSize * dpr);

  if (canvas.width !== targetPx || canvas.height !== targetPx) {
    canvas.width = targetPx;
    canvas.height = targetPx;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssSize, cssSize);

  const isDarkInk =
    typeof getComputedStyle !== 'undefined'
      ? getComputedStyle(canvas).getPropertyValue('--c-ink').trim() || '#1b1d1a'
      : '#1b1d1a';

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = isDarkInk;
  ctx.lineWidth = Math.max(7, cssSize * 0.032);

  const allStrokes = activeStroke ? [...strokes, activeStroke] : strokes;
  for (const stroke of allStrokes) {
    if (stroke.length === 0) continue;
    ctx.beginPath();
    if (stroke.length === 1) {
      const p = stroke[0];
      ctx.arc(p.x * cssSize, p.y * cssSize, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = isDarkInk;
      ctx.fill();
    } else {
      ctx.moveTo(stroke[0].x * cssSize, stroke[0].y * cssSize);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x * cssSize, stroke[i].y * cssSize);
      }
      ctx.stroke();
    }
  }
}

function getNormalizedPoint(canvas: HTMLCanvasElement, e: PointerEvent): StrokePoint {
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 300;
  const h = rect.height || 300;
  return {
    x: Math.max(0, Math.min(1, (e.clientX - rect.left) / w)),
    y: Math.max(0, Math.min(1, (e.clientY - rect.top) / h)),
  };
}

export function renderKanjiDrawSection(
  item: CourseKanjiItem,
  index: number,
  total: number,
  isMultiChapter: boolean,
  progress: CourseProgressData,
  host: CourseHostContext,
  onMove: (delta: number) => void,
  onMarkMasteredAndAdvance: () => void,
): CourseTemplate {
  resetCanvasStateForKanji(item.id);
  const isDone = Boolean(progress.masteredKanjiIds[item.id]);

  // Schedule a canvas redraw right after lit-html updates the DOM
  if (typeof requestAnimationFrame !== 'undefined') {
    requestAnimationFrame(() => {
      const canvas = document.getElementById('kanji-draw-canvas') as HTMLCanvasElement | null;
      if (canvas) redrawCanvas(canvas);
    });
  }

  const handlePointerDown = (e: PointerEvent) => {
    const canvas = e.currentTarget as HTMLCanvasElement;
    if (typeof canvas.setPointerCapture === 'function') {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* ignore synthetic events without active pointer */
      }
    }
    activeStroke = [getNormalizedPoint(canvas, e)];
    redrawCanvas(canvas);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!activeStroke) return;
    const canvas = e.currentTarget as HTMLCanvasElement;
    activeStroke.push(getNormalizedPoint(canvas, e));
    redrawCanvas(canvas);
  };

  const finishStroke = (e: PointerEvent) => {
    if (!activeStroke) return;
    const canvas = e.currentTarget as HTMLCanvasElement;
    if (activeStroke.length > 0) {
      strokes = [...strokes, activeStroke];
    }
    activeStroke = null;
    redrawCanvas(canvas);
    host.render();
  };

  const undoStroke = () => {
    if (strokes.length === 0) return;
    strokes = strokes.slice(0, -1);
    host.render();
  };

  const clearCanvas = () => {
    strokes = [];
    activeStroke = null;
    compareRevealed = false;
    host.render();
  };

  return html`
    <div class="kanji-draw-stage" data-testid="kanji-draw-stage">
      <div class="kanji-draw-card">
        <div class="course-flashcard-top">
          <span class="course-card-counter">Tecken ${index + 1} av ${total}</span>
          ${isMultiChapter ? html`<span class="course-lesson-tag">Kap ${item.lesson}</span>` : ''}
          <span class="course-strokes-badge">${item.strokes} streck</span>
          ${isDone ? html`<span class="dojo-mastered-tag">✓ Kan detta</span>` : ''}
        </div>

        <div class="kanji-draw-prompt">
          <h2>${item.meaningSv}</h2>
          <p class="kanji-draw-readings" lang="ja">
            ${item.onyomi.length ? html`<span><strong>ON:</strong> ${item.onyomi.join('・')}</span>` : ''}
            ${item.kunyomi.length ? html`<span><strong>KUN:</strong> ${item.kunyomi.join('・')}</span>` : ''}
          </p>
        </div>

        <div class="kanji-draw-workspace">
          <div class="kanji-draw-canvas-wrap">
            <div class="kanji-draw-grid" aria-hidden="true"></div>
            ${showGhostGuide || compareRevealed
              ? html`
                  <div
                    class="kanji-draw-ghost ${compareRevealed && !showGhostGuide ? 'compare-overlay' : ''}"
                    lang="ja"
                    aria-hidden="true"
                  >
                    ${item.kanji}
                  </div>
                `
              : ''}
            <canvas
              id="kanji-draw-canvas"
              class="kanji-draw-canvas"
              aria-label="Ritplatta för kanji ${item.meaningSv}"
              @pointerdown=${handlePointerDown}
              @pointermove=${handlePointerMove}
              @pointerup=${finishStroke}
              @pointercancel=${finishStroke}
            ></canvas>
          </div>

          <div class="kanji-draw-sidebar">
            <div class="kanji-draw-stroke-meter" data-testid="kanji-stroke-meter">
              <span>Ritade streck</span>
              <strong>${strokes.length} / ${item.strokes}</strong>
            </div>

            <div class="kanji-draw-tools">
              <button
                type="button"
                class="course-filter-chip ${showGhostGuide ? 'active' : ''}"
                data-testid="kanji-toggle-guide"
                @click=${() => {
                  showGhostGuide = !showGhostGuide;
                  if (showGhostGuide) compareRevealed = false;
                  host.render();
                }}
              >
                ${showGhostGuide ? '👁 Dölj mall (skriv ur minnet)' : '👁 Visa spökmall'}
              </button>

              ${!showGhostGuide
                ? html`
                    <button
                      type="button"
                      class="course-filter-chip ${compareRevealed ? 'active' : ''}"
                      data-testid="kanji-compare-btn"
                      @click=${() => {
                        compareRevealed = !compareRevealed;
                        host.render();
                      }}
                    >
                      ${compareRevealed ? 'Dölj facit' : '✨ Visa facit & jämför'}
                    </button>
                  `
                : ''}

              <button
                type="button"
                class="course-filter-chip"
                ?disabled=${strokes.length === 0}
                @click=${undoStroke}
              >
                ↩ Ångra streck
              </button>

              <button
                type="button"
                class="course-filter-chip"
                data-testid="kanji-clear-canvas"
                ?disabled=${strokes.length === 0}
                @click=${clearCanvas}
              >
                🗑 Rensa
              </button>
            </div>

            ${showGhostGuide || compareRevealed
              ? html`
                  <div class="kanji-draw-info-box">
                    <p class="course-kanji-mnemonic">💡 ${item.mnemonicSv}</p>
                    <div class="course-kanji-compounds">
                      ${item.compounds.slice(0, 3).map(
                        (c) => html`
                          <div class="course-compound-item">
                            <span lang="ja"><strong>${c.word}</strong>（${c.reading}）</span>
                            <span>${c.sv}</span>
                          </div>
                        `,
                      )}
                    </div>
                  </div>
                `
              : html`
                  <p class="kanji-draw-memory-hint">
                    Skriv tecknet för <strong>"${item.meaningSv}"</strong> ur minnet och klicka sedan på
                    <strong>Visa facit & jämför</strong>!
                  </p>
                `}
          </div>
        </div>

        <div class="course-flashcard-actions">
          <button
            type="button"
            class="course-btn-secondary"
            @click=${() => {
              onMove(-1);
              host.render();
            }}
          >
            ← Föregående
          </button>
          <button
            type="button"
            class="course-btn-success"
            @click=${() => {
              onMarkMasteredAndAdvance();
              host.render();
            }}
          >
            ${isDone ? '✓ Kan detta · Nästa →' : '✓ Jag kan detta!'}
          </button>
          <button
            type="button"
            class="course-btn-secondary"
            @click=${() => {
              onMove(1);
              host.render();
            }}
          >
            Nästa →
          </button>
        </div>
      </div>
    </div>
  `;
}
