import type { CourseProgressCommand } from './course-progress.ts';
import type {
  CourseKanjiItem,
  CourseProgressData,
  CourseQuizQuestion,
  CourseVocabItem,
  CourseWeek,
  VerbConjugationItem,
} from './types.ts';

const wrap = (index: number, length: number) => (length ? ((index % length) + length) % length : 0);
const normalizeJp = (answer: string) => answer.trim().replace(/\s+/g, '');

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Shared by solo Dojo and Arena; no rendering or browser dependencies. */
export function buildTeChoices(item: VerbConjugationItem): string[] {
  const stem = item.dictionaryKana.slice(0, -1);
  const candidates = new Set([item.teFormKana]);
  for (const choice of [
    `${stem}って`,
    `${stem}んで`,
    `${stem}いて`,
    `${stem}いで`,
    `${stem}して`,
    `${stem}て`,
    `${item.dictionaryKana}て`,
  ]) {
    if (candidates.size >= 4) break;
    if (choice !== item.teFormKana && choice.length >= 2) candidates.add(choice);
  }
  return [...candidates].sort((a, b) => a.localeCompare(b, 'ja'));
}

export function buildNaiChoices(item: VerbConjugationItem): string[] {
  const target = item.naiFormKana || `${item.dictionaryKana.slice(0, -1)}ない`;
  const stem = item.dictionaryKana.slice(0, -1);
  const candidates = new Set([target]);
  for (const choice of [
    `${stem}わない`,
    `${stem}らない`,
    `${stem}かない`,
    `${stem}さない`,
    `${stem}たない`,
    `${stem}まない`,
    `${stem}ばない`,
    `${stem}ない`,
    `${stem}いない`,
    `${stem}あない`,
    `${stem}しない`,
    `${stem}こない`,
  ]) {
    if (candidates.size >= 4) break;
    if (choice !== target && choice.length >= 2) candidates.add(choice);
  }
  return [...candidates].sort((a, b) => a.localeCompare(b, 'ja'));
}

export function buildTaChoices(item: VerbConjugationItem): string[] {
  const target = item.taFormKana || `${item.dictionaryKana.slice(0, -1)}た`;
  const stem = item.dictionaryKana.slice(0, -1);
  const candidates = new Set([target]);
  for (const choice of [
    `${stem}った`,
    `${stem}んだ`,
    `${stem}いた`,
    `${stem}いだ`,
    `${stem}した`,
    `${stem}た`,
    `${stem}だ`,
    `${item.dictionaryKana}た`,
  ]) {
    if (candidates.size >= 4) break;
    if (choice !== target && choice.length >= 2) candidates.add(choice);
  }
  return [...candidates].sort((a, b) => a.localeCompare(b, 'ja'));
}

export type DojoTargetForm = 'te' | 'nai' | 'ta';

export function getWeekDefaultTargetForm(weekId: string): DojoTargetForm {
  if (['week-3', 'week-5', 'week-7'].includes(weekId)) return 'nai';
  if (['week-4', 'week-6'].includes(weekId)) return 'ta';
  return 'te';
}

export function getDojoExpectedForm(
  item: VerbConjugationItem,
  targetForm?: DojoTargetForm,
): { kana: string; kanji: string } {
  const form = targetForm ?? getWeekDefaultTargetForm(item.weekId);
  if (form === 'nai' && item.naiFormKana) {
    return { kana: item.naiFormKana, kanji: item.naiFormKanji || item.naiFormKana };
  }
  if (form === 'ta' && item.taFormKana) {
    return { kana: item.taFormKana, kanji: item.taFormKanji || item.taFormKana };
  }
  return { kana: item.teFormKana, kanji: item.teFormKanji };
}

export function buildDojoChoices(item: VerbConjugationItem, targetForm?: DojoTargetForm): string[] {
  const form = targetForm ?? getWeekDefaultTargetForm(item.weekId);
  if (form === 'nai') {
    return buildNaiChoices(item);
  }
  if (form === 'ta') {
    return buildTaChoices(item);
  }
  return buildTeChoices(item);
}

export type VocabScope = 'current' | 'all' | 'custom';
export type VocabDirection = 'jp-sv' | 'sv-jp';
export type VocabQuizInputMode = 'choices' | 'write';
export type VocabQuizSessionSize = 10 | 20 | 40 | 'all';

export function formatVocabJpChoice(item: CourseVocabItem): string {
  return item.kanji && item.kanji !== item.kana ? `${item.kanji}（${item.kana}）` : item.kana;
}

export function buildVocabChoices(
  target: CourseVocabItem,
  pool: readonly CourseVocabItem[],
  direction: VocabDirection,
  rng: () => number = Math.random,
): string[] {
  const format = (item: CourseVocabItem) =>
    direction === 'jp-sv' ? item.sv : formatVocabJpChoice(item);
  const answer = format(target);
  const sameCategory = shuffleArray(
    pool.filter((item) => item.id !== target.id && item.category === target.category),
    rng,
  );
  const otherCategory = shuffleArray(
    pool.filter((item) => item.id !== target.id && item.category !== target.category),
    rng,
  );
  const choices = new Set<string>([answer]);
  for (const candidate of [...sameCategory, ...otherCategory]) {
    if (choices.size >= 4) break;
    const text = format(candidate);
    if (text && text !== answer) choices.add(text);
  }
  return shuffleArray([...choices], rng);
}

function normalizeJpVocabAnswer(raw: string): string {
  return raw
    .trim()
    .replace(/[\s\u3000]+/g, '')
    .replace(/[〜～~]/g, '')
    .replace(/[（(][^）)]*[）)]/g, '');
}

function normalizeTextVocabAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[!?.,。、]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTextVariants(raw: string): string[] {
  const results = new Set<string>();
  const full = normalizeTextVocabAnswer(raw);
  if (full) results.add(full);
  for (const part of raw.split(/[;/,]+/)) {
    const clean = normalizeTextVocabAnswer(part);
    if (clean.length >= 2) {
      results.add(clean);
      if (clean.startsWith('att ')) {
        const bare = clean.slice(4).trim();
        if (bare.length >= 2) results.add(bare);
      }
      if (clean.startsWith('to ')) {
        const bare = clean.slice(3).trim();
        if (bare.length >= 2) results.add(bare);
      }
    }
  }
  return [...results];
}

export function gradeVocabTypedAnswer(
  item: CourseVocabItem,
  rawInput: string,
  direction: VocabDirection,
): boolean {
  if (!rawInput || !rawInput.trim()) return false;
  if (direction === 'sv-jp') {
    const typed = normalizeJpVocabAnswer(rawInput);
    if (!typed) return false;
    const accepted = new Set<string>();
    for (const source of [item.kana, item.kanji || '']) {
      if (!source) continue;
      const full = normalizeJpVocabAnswer(source);
      if (full) accepted.add(full);
      for (const variant of source.split(/[／/]+/)) {
        const clean = normalizeJpVocabAnswer(variant);
        if (clean) accepted.add(clean);
      }
    }
    return accepted.has(typed);
  }

  const typed = normalizeTextVocabAnswer(rawInput);
  if (!typed) return false;
  const typedBare = typed.startsWith('att ')
    ? typed.slice(4).trim()
    : typed.startsWith('to ')
      ? typed.slice(3).trim()
      : typed;
  const accepted = new Set<string>([
    ...extractTextVariants(item.sv),
    ...extractTextVariants(item.en),
  ]);
  return accepted.has(typed) || (typedBare.length >= 2 && accepted.has(typedBare));
}

function createVocabDrill(rng: () => number = Math.random) {
  let weekId = '';
  let scope: VocabScope = 'current';
  let selectedLessons = new Set<number>();
  let direction: VocabDirection = 'jp-sv';
  let shuffled = false;
  let shuffleOrder: string[] = [];
  let searchQuery = '';
  let all: CourseVocabItem[] = [];
  let mastery: Record<string, boolean> = {};
  let mistakes: Record<string, boolean> = {};
  let filter = 'all';
  let index = 0;
  let flipped = false;

  const matchesSearch = (item: CourseVocabItem, query: string): boolean => {
    if (!query) return true;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.kana.toLowerCase().includes(q) ||
      (item.kanji ? item.kanji.toLowerCase().includes(q) : false) ||
      item.sv.toLowerCase().includes(q) ||
      item.en.toLowerCase().includes(q) ||
      (item.noteSv ? item.noteSv.toLowerCase().includes(q) : false)
    );
  };

  const applyOrder = (list: CourseVocabItem[]): CourseVocabItem[] => {
    if (!shuffled || shuffleOrder.length === 0) return list;
    const rank = new Map(shuffleOrder.map((id, i) => [id, i]));
    return [...list].sort((a, b) => (rank.get(a.id) ?? 99999) - (rank.get(b.id) ?? 99999));
  };

  const items = () => {
    const filtered = all.filter((item) => {
      if (filter === 'unmastered' && mastery[item.id]) return false;
      if (filter === 'mistakes' && !mistakes[item.id]) return false;
      if (
        filter !== 'all' &&
        filter !== 'unmastered' &&
        filter !== 'mistakes' &&
        item.category !== filter
      ) {
        return false;
      }
      return matchesSearch(item, searchQuery);
    });
    return applyOrder(filtered);
  };

  function rebuildShuffleOrder() {
    shuffleOrder = shuffleArray(
      all.map((item) => item.id),
      rng,
    );
  }

  function reset() {
    weekId = '';
    scope = 'current';
    selectedLessons = new Set<number>();
    shuffled = false;
    shuffleOrder = [];
    searchQuery = '';
    all = [];
    mastery = {};
    mistakes = {};
    index = 0;
    flipped = false;
  }

  function mark(id: string, mastered: boolean, mistake?: boolean): CourseProgressCommand {
    mastery[id] = mastered;
    if (mastered) {
      delete mistakes[id];
    } else if (mistake) {
      mistakes[id] = true;
    }
    return { type: 'mastery', kind: 'vocab', id, mastered, mistake };
  }

  return {
    reset,
    read(week: CourseWeek, progress: CourseProgressData, allWeeks?: CourseWeek[]) {
      if (weekId !== week.id && scope === 'current') {
        index = 0;
        flipped = false;
        shuffleOrder = [];
      }
      weekId = week.id;
      const weeks = allWeeks && allWeeks.length > 0 ? allWeeks : [week];
      if (scope === 'all') {
        all = weeks.flatMap((w) => w.vocab);
      } else if (scope === 'custom') {
        const activeSet =
          selectedLessons.size > 0 ? selectedLessons : new Set<number>([week.lessonNumber]);
        all = weeks.filter((w) => activeSet.has(w.lessonNumber)).flatMap((w) => w.vocab);
      } else {
        all = week.vocab;
      }
      if (shuffled && shuffleOrder.length !== all.length) {
        rebuildShuffleOrder();
      }
      mastery = { ...progress.masteredVocabIds };
      mistakes = { ...(progress.mistakeVocabIds || {}) };
      const filtered = items();
      index = wrap(index, filtered.length);
      return {
        items: filtered,
        current: filtered[index],
        index,
        filter,
        flipped,
        scope,
        selectedLessons:
          scope === 'all'
            ? weeks.map((w) => w.lessonNumber)
            : scope === 'custom'
              ? [...selectedLessons].sort((a, b) => a - b)
              : [week.lessonNumber],
        direction,
        shuffled,
        searchQuery,
        totalPoolCount: all.length,
        masteredCount: all.filter((item) => mastery[item.id]).length,
        remainingCount: all.filter((item) => !mastery[item.id]).length,
        mistakeCount: all.filter((item) => mistakes[item.id]).length,
        mistakes: { ...mistakes },
      };
    },
    getScope(): VocabScope {
      return scope;
    },
    selectScope(next: VocabScope, defaultLesson?: number) {
      scope = next;
      if (next === 'custom' && selectedLessons.size === 0 && defaultLesson !== undefined) {
        selectedLessons.add(defaultLesson);
      }
      index = 0;
      flipped = false;
      shuffleOrder = [];
    },
    toggleLesson(lesson: number, fallbackLesson?: number) {
      if (scope !== 'custom') {
        scope = 'custom';
        selectedLessons = new Set<number>([lesson]);
      } else if (selectedLessons.has(lesson)) {
        if (selectedLessons.size > 1) {
          selectedLessons.delete(lesson);
        }
      } else {
        selectedLessons.add(lesson);
      }
      if (selectedLessons.size === 0 && fallbackLesson !== undefined) {
        selectedLessons.add(fallbackLesson);
      }
      index = 0;
      flipped = false;
      shuffleOrder = [];
    },
    setDirection(next: VocabDirection) {
      direction = next;
      flipped = false;
    },
    toggleShuffle() {
      shuffled = !shuffled;
      if (shuffled) {
        rebuildShuffleOrder();
      } else {
        shuffleOrder = [];
      }
      index = 0;
      flipped = false;
    },
    reshuffle() {
      shuffled = true;
      rebuildShuffleOrder();
      index = 0;
      flipped = false;
    },
    setSearchQuery(query: string) {
      searchQuery = query;
      index = 0;
      flipped = false;
    },
    selectFilter(next: string) {
      filter = next;
      index = 0;
      flipped = false;
    },
    flip() {
      if (items().length) flipped = !flipped;
    },
    move(delta: number) {
      index = wrap(index + delta, items().length);
      flipped = false;
    },
    markAndAdvance(mastered: boolean): CourseProgressCommand | null {
      const before = items();
      const position = wrap(index, before.length);
      const current = before[position];
      if (!current) return null;
      const command = mark(current.id, mastered, !mastered);
      // Removing the current card shifts the next card into its position.
      const shouldShift =
        (filter === 'unmastered' && mastered) || (filter === 'mistakes' && mastered);
      index = wrap(position + (shouldShift ? 0 : 1), items().length);
      flipped = false;
      return command;
    },
    toggleMastered(id: string): CourseProgressCommand | null {
      if (!all.some((item) => item.id === id)) return null;
      return mark(id, !mastery[id]);
    },
    toggleMistake(id: string): CourseProgressCommand | null {
      if (!all.some((item) => item.id === id)) return null;
      const next = !mistakes[id];
      if (next) mistakes[id] = true;
      else delete mistakes[id];
      return { type: 'mistake', kind: 'vocab', id, mistake: next };
    },
  };
}

export interface VocabQuizEntry {
  item: CourseVocabItem;
  choices: string[];
  correctChoice: string;
}

function createVocabQuizDrill(rng: () => number = Math.random) {
  let poolKey = '';
  let inputMode: VocabQuizInputMode = 'choices';
  let direction: VocabDirection = 'jp-sv';
  let sessionSize: VocabQuizSessionSize = 20;
  let entries: VocabQuizEntry[] = [];
  let index = 0;
  let answered = false;
  let lastCorrect: boolean | null = null;
  let lastAnswerText = '';
  let typedInput = '';
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let missedItems: CourseVocabItem[] = [];
  let finished = false;

  function clearQuestionState() {
    answered = false;
    lastCorrect = null;
    lastAnswerText = '';
    typedInput = '';
  }

  function reset() {
    poolKey = '';
    entries = [];
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    missedItems = [];
    finished = false;
    clearQuestionState();
  }

  function start(
    items: readonly CourseVocabItem[],
    distractorPool: readonly CourseVocabItem[],
    nextDirection?: VocabDirection,
    nextSize?: VocabQuizSessionSize,
  ) {
    if (nextDirection) direction = nextDirection;
    if (nextSize !== undefined) sessionSize = nextSize;
    const shuffled = shuffleArray(items, rng);
    const limited = sessionSize === 'all' ? shuffled : shuffled.slice(0, sessionSize);
    const fullPool = distractorPool.length >= 4 ? distractorPool : items;
    entries = limited.map((item) => ({
      item,
      choices: buildVocabChoices(item, fullPool, direction, rng),
      correctChoice: direction === 'jp-sv' ? item.sv : formatVocabJpChoice(item),
    }));
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    missedItems = [];
    finished = false;
    clearQuestionState();
    poolKey = `${direction}:${sessionSize}:${items.map((i) => i.id).join(',')}`;
  }

  return {
    reset,
    start,
    read(
      items: readonly CourseVocabItem[],
      distractorPool: readonly CourseVocabItem[],
      syncedDirection: VocabDirection,
    ) {
      const nextKey = `${syncedDirection}:${sessionSize}:${items.map((i) => i.id).join(',')}`;
      if (poolKey !== nextKey) {
        start(items, distractorPool, syncedDirection, sessionSize);
      }
      const current = entries[index];
      return {
        entries,
        current,
        index,
        total: entries.length,
        inputMode,
        direction,
        sessionSize,
        answered,
        lastCorrect,
        lastAnswerText,
        typedInput,
        score,
        streak,
        bestStreak,
        missedItems: [...missedItems],
        finished,
      };
    },
    setInputMode(next: VocabQuizInputMode) {
      inputMode = next;
    },
    setSessionSize(
      next: VocabQuizSessionSize,
      items: readonly CourseVocabItem[],
      distractorPool: readonly CourseVocabItem[],
    ) {
      start(items, distractorPool, direction, next);
    },
    setTypedInput(value: string) {
      typedInput = value;
    },
    submitChoice(choice: string): CourseProgressCommand | null {
      const current = entries[index];
      if (!current || answered || finished) return null;
      answered = true;
      lastAnswerText = choice;
      const ok = choice === current.correctChoice;
      lastCorrect = ok;
      if (ok) {
        score++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
        return { type: 'mistake', kind: 'vocab', id: current.item.id, mistake: false };
      }
      streak = 0;
      missedItems.push(current.item);
      return { type: 'mistake', kind: 'vocab', id: current.item.id, mistake: true };
    },
    submitTyped(rawValue?: string): CourseProgressCommand | null {
      const current = entries[index];
      const value = rawValue !== undefined ? rawValue : typedInput;
      if (!current || answered || finished || !value.trim()) return null;
      answered = true;
      lastAnswerText = value.trim();
      const ok = gradeVocabTypedAnswer(current.item, value, direction);
      lastCorrect = ok;
      if (ok) {
        score++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
        return { type: 'mistake', kind: 'vocab', id: current.item.id, mistake: false };
      }
      streak = 0;
      missedItems.push(current.item);
      return { type: 'mistake', kind: 'vocab', id: current.item.id, mistake: true };
    },
    next() {
      if (!answered || finished) return;
      if (index < entries.length - 1) {
        index++;
        clearQuestionState();
      } else {
        finished = true;
      }
    },
    practiceMissed(distractorPool: readonly CourseVocabItem[]) {
      if (missedItems.length === 0) return;
      const toRetry = [...missedItems];
      start(toRetry, distractorPool, direction, 'all');
    },
  };
}

function createDojoDrill(rng: () => number = Math.random) {
  let weekId = '';
  let weekFilter: 'current' | 'all' | 'mistakes' = 'current';
  let explicitTargetForm: DojoTargetForm | 'auto' = 'auto';
  let pool: VerbConjugationItem[] = [];
  let index = 0;
  let selectedAnswer: string | null = null;
  let typedAnswer = '';
  let isCorrect: boolean | null = null;
  const choicesCache = new Map<string, string[]>();
  function clearAnswer() {
    selectedAnswer = null;
    typedAnswer = '';
    isCorrect = null;
  }
  function reset() {
    weekId = '';
    pool = [];
    index = 0;
    explicitTargetForm = 'auto';
    choicesCache.clear();
    clearAnswer();
  }
  function move(delta: number) {
    const prev = pool[index];
    if (prev && selectedAnswer !== null) {
      choicesCache.delete(`${prev.id}:${currentTargetForm()}`);
    }
    index = wrap(index + delta, pool.length);
    clearAnswer();
  }
  function currentTargetForm(): DojoTargetForm {
    return explicitTargetForm === 'auto' ? getWeekDefaultTargetForm(weekId) : explicitTargetForm;
  }
  function submit(answer: string): CourseProgressCommand | null {
    const current = pool[index];
    const clean = normalizeJp(answer);
    if (!current || !clean || selectedAnswer !== null) return null;
    selectedAnswer = answer;
    const form = currentTargetForm();
    const expected = getDojoExpectedForm(current, form);
    isCorrect = clean === normalizeJp(expected.kana) || clean === normalizeJp(expected.kanji);
    return {
      type: 'mastery',
      kind: 'dojo',
      id: current.id,
      mastered: isCorrect,
      mistake: !isCorrect,
    };
  }
  return {
    reset,
    read(week: CourseWeek, weeks: CourseWeek[], progress: CourseProgressData) {
      if (weekId !== week.id) reset();
      weekId = week.id;
      const allVerbs = weeks.flatMap((w) => w.conjugations);
      const mistakeVerbs = allVerbs.filter((c) => progress.mistakeDojoIds?.[c.id]);
      pool =
        weekFilter === 'all'
          ? allVerbs
          : weekFilter === 'mistakes'
            ? mistakeVerbs
            : week.conjugations;
      index = wrap(index, pool.length);
      const current = pool[index];
      const form = currentTargetForm();
      const expected = current ? getDojoExpectedForm(current, form) : { kana: '', kanji: '' };
      let cardChoices: string[] = [];
      if (current) {
        const cacheKey = `${current.id}:${form}`;
        const existing = choicesCache.get(cacheKey);
        if (existing) {
          cardChoices = existing;
        } else {
          cardChoices = shuffleArray(buildDojoChoices(current, form), rng);
          choicesCache.set(cacheKey, cardChoices);
        }
      }
      return {
        current,
        index,
        total: pool.length,
        weekFilter,
        targetForm: form,
        expected,
        selectedAnswer,
        typedAnswer,
        isCorrect,
        revealed: selectedAnswer !== null,
        choices: cardChoices,
        masteredCount: pool.filter((item) => progress.masteredDojoIds[item.id]).length,
        mistakeCount: mistakeVerbs.length,
      };
    },
    selectFilter(next: 'current' | 'all' | 'mistakes') {
      weekFilter = next;
      index = 0;
      choicesCache.clear();
      clearAnswer();
    },
    selectTargetForm(form: DojoTargetForm | 'auto') {
      explicitTargetForm = form;
      choicesCache.clear();
      clearAnswer();
    },
    setInput(value: string) {
      if (selectedAnswer === null) typedAnswer = value;
    },
    move,
    submit,
    submitInput(): CourseProgressCommand | null {
      if (selectedAnswer !== null) {
        move(1);
        return null;
      }
      return submit(typedAnswer);
    },
  };
}

function createQuizDrill(rng: () => number = Math.random) {
  let weekId = '';
  let questions: CourseQuizQuestion[] = [];
  let index = 0;
  let answers: Record<string, string> = {};
  let finished = false;
  const score = () => questions.filter((q) => answers[q.id] === q.answer).length;
  function reset(nextWeekId = '') {
    weekId = nextWeekId;
    questions = [];
    index = 0;
    answers = {};
    finished = false;
  }
  return {
    reset,
    read(week: CourseWeek) {
      if (weekId !== week.id || questions.length !== week.quiz.length) {
        reset(week.id);
      }
      if (questions.length === 0 && week.quiz.length > 0) {
        questions = week.quiz.map((q) => ({
          ...q,
          choices: shuffleArray(q.choices, rng),
        }));
      }
      index = Math.min(index, Math.max(0, questions.length - 1));
      const current = questions[index];
      return {
        questions,
        current,
        index,
        total: questions.length,
        score: score(),
        finished,
        answers: { ...answers },
        chosen: current ? (answers[current.id] ?? null) : null,
      };
    },
    choose(choice: string): void {
      const current = questions[index];
      if (
        !current ||
        finished ||
        answers[current.id] !== undefined ||
        !current.choices.includes(choice)
      )
        return;
      answers[current.id] = choice;
    },
    advance(): CourseProgressCommand | null {
      const current = questions[index];
      if (!current || finished || answers[current.id] === undefined) return null;
      if (index < questions.length - 1) {
        index++;
        return null;
      }
      finished = true;
      return { type: 'quiz', weekId, score: score(), total: questions.length };
    },
  };
}

function pickDistinctDistractors(
  correct: string,
  pool: readonly string[],
  count = 3,
  rng: () => number = Math.random,
): string[] | null {
  const candidates = Array.from(
    new Set(pool.map((s) => s.trim()).filter((s) => s && s !== correct)),
  );
  if (candidates.length < count) return null;
  const shuffled = shuffleArray(candidates, rng);
  return shuffled.slice(0, count);
}

export type KanjiScope = 'current' | 'all' | 'custom';
export type KanjiDirection = 'kanji-sv' | 'sv-kanji';
export type KanjiQuizFocus = 'mixed' | 'meaning' | 'reading' | 'compound';
export type KanjiQuizInputMode = 'choices' | 'write';
export type KanjiQuizSessionSize = 10 | 20 | 'all';

function katakanaToHiragana(raw: string): string {
  return raw.replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function normalizeKanjiReading(raw: string): string {
  return katakanaToHiragana(
    raw
      .trim()
      .replace(/[\s\u3000]+/g, '')
      .replace(/[・.。、〜～~-]/g, '')
      .replace(/[（(][^）)]*[）)]/g, ''),
  );
}

export function gradeKanjiTypedAnswer(question: CourseQuizQuestion, rawInput: string): boolean {
  if (!rawInput || !rawInput.trim()) return false;
  const typedJp = normalizeKanjiReading(rawInput);
  const typedText = normalizeTextVocabAnswer(rawInput);

  const candidates = [question.answer, ...(question.acceptedAnswers || [])];
  for (const cand of candidates) {
    if (!cand) continue;
    // Direct JP / reading match (katakana/hiragana/kanji insensitive to okurigana dot)
    if (typedJp && normalizeKanjiReading(cand) === typedJp) return true;
    // Text meaning match (split on ; / ,)
    for (const variant of extractTextVariants(cand)) {
      if (typedText && variant === typedText) return true;
    }
  }
  return false;
}

function createKanjiDrill(rng: () => number = Math.random) {
  let weekId = '';
  let scope: KanjiScope = 'current';
  let selectedLessons = new Set<number>();
  let direction: KanjiDirection = 'kanji-sv';
  let shuffled = false;
  let shuffleOrder: string[] = [];
  let searchQuery = '';
  let filter: 'all' | 'unmastered' = 'all';
  let all: CourseKanjiItem[] = [];
  let mastery: Record<string, boolean> = {};
  let index = 0;
  let flipped = false;

  const matchesSearch = (item: CourseKanjiItem, query: string): boolean => {
    if (!query) return true;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const qHira = katakanaToHiragana(q);
    return (
      item.kanji.includes(q) ||
      item.meaningSv.toLowerCase().includes(q) ||
      item.mnemonicSv.toLowerCase().includes(q) ||
      item.onyomi.some((r) => r.toLowerCase().includes(q) || katakanaToHiragana(r).includes(qHira)) ||
      item.kunyomi.some((r) => r.toLowerCase().includes(q) || katakanaToHiragana(r).includes(qHira)) ||
      item.compounds.some(
        (c) =>
          c.word.includes(q) ||
          c.reading.includes(qHira) ||
          c.sv.toLowerCase().includes(q),
      )
    );
  };

  const applyOrder = (list: CourseKanjiItem[]): CourseKanjiItem[] => {
    if (!shuffled || shuffleOrder.length === 0) return list;
    const rank = new Map(shuffleOrder.map((id, i) => [id, i]));
    return [...list].sort((a, b) => (rank.get(a.id) ?? 99999) - (rank.get(b.id) ?? 99999));
  };

  const items = () => {
    const filtered = all.filter((item) => {
      if (filter === 'unmastered' && mastery[item.id]) return false;
      return matchesSearch(item, searchQuery);
    });
    return applyOrder(filtered);
  };

  function rebuildShuffleOrder() {
    shuffleOrder = shuffleArray(
      all.map((item) => item.id),
      rng,
    );
  }

  function reset() {
    weekId = '';
    scope = 'current';
    selectedLessons = new Set<number>();
    shuffled = false;
    shuffleOrder = [];
    searchQuery = '';
    filter = 'all';
    all = [];
    mastery = {};
    index = 0;
    flipped = false;
  }

  return {
    reset,
    read(week: CourseWeek, progress: CourseProgressData, allWeeks?: CourseWeek[]) {
      if (weekId !== week.id && scope === 'current') {
        index = 0;
        flipped = false;
        shuffleOrder = [];
      }
      weekId = week.id;
      const weeks = allWeeks && allWeeks.length > 0 ? allWeeks : [week];
      if (scope === 'all') {
        all = weeks.flatMap((w) => w.kanji);
      } else if (scope === 'custom') {
        const activeSet =
          selectedLessons.size > 0 ? selectedLessons : new Set<number>([week.lessonNumber]);
        all = weeks.filter((w) => activeSet.has(w.lessonNumber)).flatMap((w) => w.kanji);
      } else {
        all = week.kanji;
      }
      if (shuffled && shuffleOrder.length !== all.length) {
        rebuildShuffleOrder();
      }
      mastery = { ...progress.masteredKanjiIds };
      const filtered = items();
      index = wrap(index, filtered.length);
      return {
        items: filtered,
        allInScope: all,
        current: filtered[index],
        index,
        filter,
        flipped,
        scope,
        selectedLessons:
          scope === 'all'
            ? weeks.map((w) => w.lessonNumber)
            : scope === 'custom'
              ? [...selectedLessons].sort((a, b) => a - b)
              : [week.lessonNumber],
        direction,
        shuffled,
        searchQuery,
        totalPoolCount: all.length,
        masteredCount: all.filter((item) => mastery[item.id]).length,
        remainingCount: all.filter((item) => !mastery[item.id]).length,
      };
    },
    getScope(): KanjiScope {
      return scope;
    },
    selectScope(next: KanjiScope, defaultLesson?: number) {
      scope = next;
      if (next === 'custom' && selectedLessons.size === 0 && defaultLesson !== undefined) {
        selectedLessons.add(defaultLesson);
      }
      index = 0;
      flipped = false;
      shuffleOrder = [];
    },
    toggleLesson(lesson: number, fallbackLesson?: number) {
      if (scope !== 'custom') {
        scope = 'custom';
        selectedLessons = new Set<number>([lesson]);
      } else if (selectedLessons.has(lesson)) {
        if (selectedLessons.size > 1) {
          selectedLessons.delete(lesson);
        }
      } else {
        selectedLessons.add(lesson);
      }
      if (selectedLessons.size === 0 && fallbackLesson !== undefined) {
        selectedLessons.add(fallbackLesson);
      }
      index = 0;
      flipped = false;
      shuffleOrder = [];
    },
    selectFilter(next: 'all' | 'unmastered') {
      filter = next;
      index = 0;
      flipped = false;
    },
    setDirection(next: KanjiDirection) {
      direction = next;
      flipped = false;
    },
    toggleShuffle() {
      shuffled = !shuffled;
      if (shuffled) rebuildShuffleOrder();
      else shuffleOrder = [];
      index = 0;
      flipped = false;
    },
    reshuffle() {
      shuffled = true;
      rebuildShuffleOrder();
      index = 0;
      flipped = false;
    },
    setSearchQuery(query: string) {
      searchQuery = query;
      index = 0;
      flipped = false;
    },
    flip() {
      if (items().length) flipped = !flipped;
    },
    move(delta: number) {
      index = wrap(index + delta, items().length);
      flipped = false;
    },
    markAndAdvance(mastered: boolean): CourseProgressCommand | null {
      const before = items();
      const position = wrap(index, before.length);
      const current = before[position];
      if (!current) return null;
      mastery[current.id] = mastered;
      const shouldShift = filter === 'unmastered' && mastered;
      index = wrap(position + (shouldShift ? 0 : 1), items().length);
      flipped = false;
      return { type: 'mastery', kind: 'kanji', id: current.id, mastered };
    },
  };
}

export function buildKanjiQuizQuestions(
  kanjiList: readonly CourseKanjiItem[],
  rng: () => number = Math.random,
  maxQuestions = 12,
  focus: KanjiQuizFocus = 'mixed',
  distractorPool?: readonly CourseKanjiItem[],
): CourseQuizQuestion[] {
  if (!kanjiList.length) return [];

  const pool = distractorPool && distractorPool.length >= 4 ? distractorPool : kanjiList;
  const meaningPool = pool.map((k) => k.meaningSv);
  const glyphPool = pool.map((k) => k.kanji);
  const kunPool = pool.flatMap((k) => k.kunyomi.map((r) => r.trim())).filter(Boolean);
  const onPool = pool.flatMap((k) => k.onyomi.map((r) => r.trim())).filter(Boolean);
  const compoundReadingsPool = pool
    .flatMap((k) => k.compounds.map((c) => c.reading.trim()))
    .filter(Boolean);
  const compoundMeaningsPool = pool
    .flatMap((k) => k.compounds.map((c) => c.sv.trim()))
    .filter(Boolean);

  const candidates: CourseQuizQuestion[] = [];
  let counter = 1;

  const includeMeaning = focus === 'mixed' || focus === 'meaning';
  const includeReading = focus === 'mixed' || focus === 'reading';
  const includeCompound = focus === 'mixed' || focus === 'compound';

  for (const item of kanjiList) {
    // Type A: Betydelse av Kanji
    if (includeMeaning) {
      const meaningDistractors = pickDistinctDistractors(item.meaningSv, meaningPool, 3, rng);
      if (meaningDistractors) {
        candidates.push({
          id: `kq-m-${item.id}-${counter++}`,
          weekId: item.weekId,
          category: 'kanji',
          kanjiId: item.id,
          contextJp: item.kanji,
          prompt: `Vad betyder kanjit 【${item.kanji}】?`,
          choices: shuffleArray([item.meaningSv, ...meaningDistractors], rng),
          answer: item.meaningSv,
          acceptedAnswers: [item.meaningSv],
          explanationSv: `【${item.kanji}】 betyder "${item.meaningSv}". ${item.mnemonicSv ? `Minnesregel: ${item.mnemonicSv}` : ''}`,
        });
      }
    }

    // Type B: KUN-läsning
    if (includeReading && item.kunyomi.length > 0) {
      const primaryKun = item.kunyomi[0].trim();
      const kunDistractors = pickDistinctDistractors(primaryKun, kunPool, 3, rng);
      if (kunDistractors) {
        candidates.push({
          id: `kq-kun-${item.id}-${counter++}`,
          weekId: item.weekId,
          category: 'kanji',
          kanjiId: item.id,
          contextJp: item.kanji,
          prompt: `Vilken är en vanlig KUN-läsning (japansk läsning) för 【${item.kanji}】?`,
          choices: shuffleArray([primaryKun, ...kunDistractors], rng),
          answer: primaryKun,
          acceptedAnswers: item.kunyomi.map((r) => r.trim()),
          explanationSv: `【${item.kanji}】 (${item.meaningSv}) har kun-läsningen "${item.kunyomi.join('・')}" och on-läsningen "${item.onyomi.join('・') || '—'}".`,
        });
      }
    }

    // Type C: ON-läsning
    if (includeReading && item.onyomi.length > 0) {
      const primaryOn = item.onyomi[0].trim();
      const onDistractors = pickDistinctDistractors(primaryOn, onPool, 3, rng);
      if (onDistractors) {
        candidates.push({
          id: `kq-on-${item.id}-${counter++}`,
          weekId: item.weekId,
          category: 'kanji',
          kanjiId: item.id,
          contextJp: item.kanji,
          prompt: `Vilken är en vanlig ON-läsning (kinesisk läsning) för 【${item.kanji}】?`,
          choices: shuffleArray([primaryOn, ...onDistractors], rng),
          answer: primaryOn,
          acceptedAnswers: item.onyomi.map((r) => r.trim()),
          explanationSv: `【${item.kanji}】 (${item.meaningSv}) har on-läsningen "${item.onyomi.join('・')}" och kun-läsningen "${item.kunyomi.join('・') || '—'}".`,
        });
      }
    }

    // Type D: Sammansättning (compound)
    if (includeCompound && item.compounds.length > 0) {
      const compoundsToUse = focus === 'compound' ? item.compounds.slice(0, 2) : [item.compounds[0]];
      for (const compound of compoundsToUse) {
        const compDistractors = pickDistinctDistractors(
          compound.reading.trim(),
          compoundReadingsPool,
          3,
          rng,
        );
        if (compDistractors) {
          candidates.push({
            id: `kq-comp-${item.id}-${counter++}`,
            weekId: item.weekId,
            category: 'kanji',
            kanjiId: item.id,
            contextJp: compound.word,
            prompt: `Hur uttalas sammansättningen 【${compound.word}】 (${compound.sv})?`,
            choices: shuffleArray([compound.reading.trim(), ...compDistractors], rng),
            answer: compound.reading.trim(),
            acceptedAnswers: [compound.reading.trim()],
            explanationSv: `【${compound.word}】 läses "${compound.reading}" och betyder "${compound.sv}".`,
          });
        } else {
          const compMeaningDistractors = pickDistinctDistractors(
            compound.sv.trim(),
            compoundMeaningsPool,
            3,
            rng,
          );
          if (compMeaningDistractors) {
            candidates.push({
              id: `kq-compm-${item.id}-${counter++}`,
              weekId: item.weekId,
              category: 'kanji',
              kanjiId: item.id,
              contextJp: compound.word,
              prompt: `Vad betyder ordet 【${compound.word}】 (${compound.reading})?`,
              choices: shuffleArray([compound.sv.trim(), ...compMeaningDistractors], rng),
              answer: compound.sv.trim(),
              acceptedAnswers: [compound.sv.trim()],
              explanationSv: `【${compound.word}】 (${compound.reading}) betyder "${compound.sv}".`,
            });
          }
        }
      }
    }

    // Type E: Identifiera Kanji från betydelse
    if (includeMeaning) {
      const glyphDistractors = pickDistinctDistractors(item.kanji, glyphPool, 3, rng);
      if (glyphDistractors) {
        candidates.push({
          id: `kq-glyph-${item.id}-${counter++}`,
          weekId: item.weekId,
          category: 'kanji',
          kanjiId: item.id,
          prompt: `Vilket kanji motsvarar betydelsen "${item.meaningSv}"?`,
          choices: shuffleArray([item.kanji, ...glyphDistractors], rng),
          answer: item.kanji,
          acceptedAnswers: [item.kanji],
          explanationSv: `【${item.kanji}】 betyder "${item.meaningSv}".`,
        });
      }
    }
  }

  // Group questions by kanjiId to ensure maximum coverage across the lesson
  const byKanji = new Map<string, CourseQuizQuestion[]>();
  for (const q of shuffleArray(candidates, rng)) {
    const kId = q.kanjiId || 'unknown';
    const list = byKanji.get(kId) || [];
    list.push(q);
    byKanji.set(kId, list);
  }

  const selected: CourseQuizQuestion[] = [];
  const kanjiIds = shuffleArray(Array.from(byKanji.keys()), rng);
  for (const id of kanjiIds) {
    if (selected.length >= maxQuestions) break;
    const questions = byKanji.get(id);
    if (questions && questions.length > 0) {
      selected.push(questions.shift()!);
    }
  }

  if (selected.length < maxQuestions) {
    const remaining = Array.from(byKanji.values()).flat();
    for (const q of shuffleArray(remaining, rng)) {
      if (selected.length >= maxQuestions) break;
      selected.push(q);
    }
  }

  return shuffleArray(selected, rng);
}

function createKanjiQuizDrill(rng: () => number = Math.random) {
  let weekId = '';
  let poolKey = '';
  let scopeLabel = '';
  let focus: KanjiQuizFocus = 'mixed';
  let inputMode: KanjiQuizInputMode = 'choices';
  let sessionSize: KanjiQuizSessionSize = 12 as unknown as KanjiQuizSessionSize;
  let questions: CourseQuizQuestion[] = [];
  let index = 0;
  let answers: Record<string, string> = {};
  let correctness: Record<string, boolean> = {};
  let typedInput = '';
  let finished = false;

  const score = () =>
    questions.filter((q) =>
      q.id in correctness ? correctness[q.id] : answers[q.id] === q.answer,
    ).length;

  function reset(nextWeekId = '') {
    weekId = nextWeekId;
    poolKey = '';
    scopeLabel = '';
    questions = [];
    index = 0;
    answers = {};
    correctness = {};
    typedInput = '';
    finished = false;
  }

  function start(week: CourseWeek) {
    reset(week.id);
    scopeLabel = `Kapitel ${week.lessonNumber}`;
    questions = buildKanjiQuizQuestions(week.kanji, rng);
    poolKey = `week:${week.id}`;
  }

  function startPool(
    kanjiList: readonly CourseKanjiItem[],
    distractorPool: readonly CourseKanjiItem[],
    nextFocus?: KanjiQuizFocus,
    nextSize?: KanjiQuizSessionSize,
    label?: string,
  ) {
    if (nextFocus) focus = nextFocus;
    if (nextSize !== undefined) sessionSize = nextSize;
    const limit = sessionSize === 'all' ? Math.max(kanjiList.length, 1) : Number(sessionSize) || 12;
    reset(weekId);
    scopeLabel = label || scopeLabel;
    questions = buildKanjiQuizQuestions(kanjiList, rng, limit, focus, distractorPool);
    poolKey = `pool:${focus}:${sessionSize}:${kanjiList.map((k) => k.id).join(',')}`;
  }

  return {
    reset,
    start,
    startPool,
    read(week: CourseWeek) {
      if (weekId !== week.id || questions.length === 0) {
        start(week);
      }
      index = Math.min(index, Math.max(0, questions.length - 1));
      const current = questions[index];
      return {
        questions,
        current,
        index,
        total: questions.length,
        score: score(),
        finished,
        answers: { ...answers },
        correctness: { ...correctness },
        chosen: current ? (answers[current.id] ?? null) : null,
        chosenCorrect: current
          ? current.id in correctness
            ? correctness[current.id]
            : answers[current.id] !== undefined
              ? answers[current.id] === current.answer
              : null
          : null,
        focus,
        inputMode,
        sessionSize,
        typedInput,
        scopeLabel: scopeLabel || `Kapitel ${week.lessonNumber}`,
      };
    },
    readPool(
      kanjiList: readonly CourseKanjiItem[],
      distractorPool: readonly CourseKanjiItem[],
      label: string,
    ) {
      const nextKey = `pool:${focus}:${sessionSize}:${kanjiList.map((k) => k.id).join(',')}`;
      if (poolKey !== nextKey) {
        startPool(kanjiList, distractorPool, focus, sessionSize, label);
      }
      index = Math.min(index, Math.max(0, questions.length - 1));
      const current = questions[index];
      return {
        questions,
        current,
        index,
        total: questions.length,
        score: score(),
        finished,
        answers: { ...answers },
        correctness: { ...correctness },
        chosen: current ? (answers[current.id] ?? null) : null,
        chosenCorrect: current
          ? current.id in correctness
            ? correctness[current.id]
            : answers[current.id] !== undefined
              ? answers[current.id] === current.answer
              : null
          : null,
        focus,
        inputMode,
        sessionSize,
        typedInput,
        scopeLabel: label,
      };
    },
    setInputMode(next: KanjiQuizInputMode) {
      inputMode = next;
    },
    setTypedInput(value: string) {
      typedInput = value;
    },
    choose(choice: string): void {
      const current = questions[index];
      if (
        !current ||
        finished ||
        answers[current.id] !== undefined ||
        !current.choices.includes(choice)
      )
        return;
      answers[current.id] = choice;
      correctness[current.id] = choice === current.answer;
    },
    submitTyped(rawValue?: string): void {
      const current = questions[index];
      const val = rawValue !== undefined ? rawValue : typedInput;
      if (!current || finished || answers[current.id] !== undefined || !val.trim()) return;
      answers[current.id] = val.trim();
      correctness[current.id] = gradeKanjiTypedAnswer(current, val);
    },
    advance(): { finished: boolean; score: number; total: number } | null {
      const current = questions[index];
      if (!current || finished || answers[current.id] === undefined) return null;
      if (index < questions.length - 1) {
        index++;
        typedInput = '';
        return null;
      }
      finished = true;
      return { finished: true, score: score(), total: questions.length };
    },
  };
}

/** In-process Study Drills: transient sessions, returning commands for Course Progress. */
export function createStudyDrills(rng: () => number = Math.random) {
  const vocab = createVocabDrill(rng);
  const vocabQuiz = createVocabQuizDrill(rng);
  const kanji = createKanjiDrill(rng);
  const dojo = createDojoDrill(rng);
  const quiz = createQuizDrill(rng);
  const kanjiQuiz = createKanjiQuizDrill(rng);
  return {
    vocab,
    vocabQuiz,
    kanji,
    dojo,
    quiz,
    kanjiQuiz,
    reset(weekId?: string) {
      vocab.reset();
      vocabQuiz.reset();
      kanji.reset();
      dojo.reset();
      quiz.reset(weekId);
      kanjiQuiz.reset(weekId);
    },
  };
}

export const studyDrills = createStudyDrills();
