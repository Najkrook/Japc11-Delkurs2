import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, formatRoute, normalizeHash, CourseRouter } from '../src/course/router.ts';
import {
  createCourseProgress,
  type CourseProgressPersistence,
} from '../src/course/course-progress.ts';
import { createFreshCourseProgress, readCourseProgress } from '../src/course/course-state.ts';
import {
  ALL_L12_BLANK_IDS,
  L12_SHEET2_PART1,
  L12_SHEET2_PART2,
  L12_SHEET3_TABLE,
} from '../src/course/data/l12-worksheet-data.ts';
import type { CourseProgressData } from '../src/course/types.ts';

test('L12 worksheet data: all blank IDs are unique and word banks match blanks 1-to-1', () => {
  const uniqueIds = new Set(ALL_L12_BLANK_IDS);
  assert.equal(uniqueIds.size, ALL_L12_BLANK_IDS.length);
  assert.ok(ALL_L12_BLANK_IDS.length >= 45);

  const part1Keys = L12_SHEET2_PART1.items.flatMap((item) =>
    item.lines.flatMap((line) =>
      line
        .filter((seg) => typeof seg !== 'string' && seg.wordBankKey)
        .map((seg) => (typeof seg === 'string' ? '' : seg.wordBankKey!)),
    ),
  );
  assert.deepEqual([...part1Keys].sort(), [...L12_SHEET2_PART1.wordBank].sort());

  const part2Keys = L12_SHEET2_PART2.items.flatMap((item) =>
    item.lines.flatMap((line) =>
      line
        .filter((seg) => typeof seg !== 'string' && seg.wordBankKey)
        .map((seg) => (typeof seg === 'string' ? '' : seg.wordBankKey!)),
    ),
  );
  assert.deepEqual([...part2Keys].sort(), [...L12_SHEET2_PART2.wordBank].sort());

  // Verify corrected verb form table: -つもりです belongs to short nonpast, not Verb stem
  const verbStemGroup = L12_SHEET3_TABLE.find((g) => g.formLabel === 'Verb stem');
  const shortNonpastGroup = L12_SHEET3_TABLE.find((g) => g.formLabel === 'short nonpast');
  const teFormGroup = L12_SHEET3_TABLE.find((g) => g.formLabel === 'Te-form');

  assert.ok(verbStemGroup);
  assert.ok(shortNonpastGroup);
  assert.ok(teFormGroup);
  assert.equal(
    verbStemGroup.rows.some((r) => r.pattern.includes('つもり')),
    false,
  );
  assert.equal(
    shortNonpastGroup.rows.some((r) => r.pattern.includes('つもり')),
    true,
  );
  assert.equal(
    shortNonpastGroup.rows.some((r) => r.example === '行く。何する？'),
    true,
  );
  assert.equal(
    teFormGroup.rows.find((r) => r.pattern === '-もいいです')?.example,
    '使ってもいいです',
  );
  assert.equal(
    teFormGroup.rows.find((r) => r.pattern === '-はいけません')?.example,
    '使ってはいけません',
  );
  assert.equal(
    teFormGroup.rows.find((r) => r.pattern === '-、')?.example,
    'ごはんを食べて、ねました',
  );
});

test('Router: parses, formats, and normalizes unlisted #/l12-papper route', () => {
  assert.deepEqual(parseRoute('#/l12-papper', 'week-4'), {
    weekId: 'week-4',
    subView: 'l12-papper',
  });
  assert.equal(formatRoute({ weekId: 'week-7', subView: 'l12-papper' }), '#/l12-papper');
  assert.equal(normalizeHash('#/l12-papper', 'week-2'), '#/l12-papper');
});

test('Router: pathname /l12-papper without hash redirects cleanly to #/l12-papper', () => {
  const listeners: Record<string, (() => void)[]> = {};
  let activeSubView = 'hub';
  let activeWeekId = 'week-1';
  const win = {
    location: { hash: '', pathname: '/l12-papper' },
    history: {
      replaceState(_data: unknown, _unused: string, url: string) {
        const hashIdx = url.indexOf('#');
        win.location.hash = hashIdx >= 0 ? url.slice(hashIdx) : '';
      },
    },
    addEventListener(event: string, fn: () => void) {
      listeners[event] = listeners[event] || [];
      listeners[event].push(fn);
    },
    removeEventListener() {},
  };

  const progress = {
    snapshot: () => ({ activeWeekId, activeSubView: activeSubView as 'hub' | 'l12-papper' }),
    update(cmd: { type: 'week'; weekId: string } | { type: 'subview'; subView: string }) {
      if (cmd.type === 'week') activeWeekId = cmd.weekId;
      if (cmd.type === 'subview') activeSubView = cmd.subView;
    },
    subscribe: () => () => {},
  };

  const arenaManager = {
    getState: () => ({ room: null, joinCodeInput: '' }),
    setJoinCodeInput() {},
    leaveRoom: async () => {},
    onStateChange: () => () => {},
  };

  const router = new CourseRouter({
    windowObj: win as unknown as Window,
    progress,
    arenaManager,
  });
  router.init();

  assert.equal(activeSubView, 'l12-papper');
  assert.equal(win.location.hash, '#/l12-papper');
  router.destroy();
});

test('CourseProgress: l12-papper is never persisted to localStorage or cloud and survives hydration', async () => {
  const localWrites: CourseProgressData[] = [];
  const cloudWrites: CourseProgressData[] = [];
  const cloudData: CourseProgressData = {
    ...createFreshCourseProgress(),
    activeWeekId: 'week-7',
    activeSubView: 'vocab',
    updatedAt: 500,
  };

  const persistence: CourseProgressPersistence = {
    readLocal: () => createFreshCourseProgress(),
    writeLocal: (_uid, data) => {
      localWrites.push(structuredClone(data));
    },
    readCloud: async () => structuredClone(cloudData),
    writeCloud: async (_uid, data) => {
      cloudWrites.push(structuredClone(data));
    },
  };

  const progress = createCourseProgress(
    persistence,
    () => {},
    () => 1000,
  );

  // Visiting l12-papper updates in-memory state only (no local or cloud writes)
  progress.update({ type: 'subview', subView: 'l12-papper' });
  assert.equal(progress.snapshot().activeSubView, 'l12-papper');
  assert.equal(localWrites.length, 0);
  assert.equal(cloudWrites.length, 0);

  // Hydrating a signed-in user keeps l12-papper active in memory, while persisted copies sanitize to hub
  await progress.useUser('user-1');
  assert.equal(progress.snapshot().activeSubView, 'l12-papper');
  assert.equal(progress.snapshot().activeWeekId, 'week-7');
  assert.ok(localWrites.every((w) => w.activeSubView !== 'l12-papper'));
  assert.ok(cloudWrites.every((w) => w.activeSubView !== 'l12-papper'));

  // Even if legacy/corrupt storage contained l12-papper, readCourseProgress normalizes to hub
  const restored = readCourseProgress(
    {
      getItem: () =>
        JSON.stringify({
          ...createFreshCourseProgress(),
          activeSubView: 'l12-papper',
        }),
    },
    null,
  );
  assert.equal(restored.activeSubView, 'hub');
});
