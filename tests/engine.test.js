// Copyright (c) 2026 Blaine Bouvier. Licensed under CPAL-1.0.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PATHS, TONES, ENERGIES, SPARKS, SPARK_COUNT } from '../src/content.js';
import { generateSpark, retuneSpark, getPathCount, validateSpark } from '../src/engine.js';

test('each of the six paths contains twelve distinct, complete authored cards', () => {
  assert.equal(SPARK_COUNT, 72);
  assert.equal(new Set(SPARKS.map(({ id }) => id)).size, SPARK_COUNT);
  assert.equal(PATHS.length, 6);
  for (const path of PATHS) {
    assert.equal(getPathCount(path.id), 12);
    const seen = [];
    for (let i = 0; i < getPathCount(path.id); i += 1) {
      const spark = generateSpark({ path: path.id, previousIds: seen, random: () => 0 });
      assert.equal(spark.path, path.id);
      assert.ok(validateSpark(spark), spark.id);
      assert.ok(!seen.includes(spark.id));
      seen.push(spark.id);
    }
  }
});

test('all tone and effort combinations remain coherent and complete', () => {
  for (const seed of SPARKS) {
    for (const tone of TONES) {
      for (const energy of ENERGIES) {
        const excluded = SPARKS.filter((item) => item.path === seed.path && item.id !== seed.id).map(({ id }) => id);
        const spark = generateSpark({ path: seed.path, tone, energy, previousIds: excluded, random: () => 0.5 });
        assert.equal(spark.id, seed.id);
        assert.equal(spark.line, seed.variants[tone]);
        assert.deepEqual(spark.action, seed.actions[energy]);
        assert.equal(spark.title, seed.title);
        assert.equal(spark.perspective, seed.perspective);
        assert.ok(validateSpark(spark), `${seed.id}/${tone}/${energy}`);
        assert.ok(!JSON.stringify(spark).includes('undefined'));
      }
    }
  }
});

test('tone changes wording and effort changes the action without changing the selected idea', () => {
  const gentle = generateSpark({ tone: 'gentle', energy: 'tiny', random: () => 0 });
  const grounded = generateSpark({ tone: 'grounded', energy: 'small', random: () => 0 });
  const bold = generateSpark({ tone: 'bold', energy: 'brave', random: () => 0 });
  assert.equal(gentle.id, grounded.id);
  assert.equal(grounded.id, bold.id);
  assert.equal(new Set([gentle.line, grounded.line, bold.line]).size, 3);
  assert.equal(new Set([gentle.action.detail, grounded.action.detail, bold.action.detail]).size, 3);
  assert.ok(gentle.action.minutes <= grounded.action.minutes);
  assert.ok(grounded.action.minutes <= bold.action.minutes);
});

test('retuning changes voice and effort while preserving the same authored idea', () => {
  for (const { id: path } of PATHS) {
    const original = generateSpark({ path, tone: 'gentle', energy: 'tiny', random: () => 0.5 });
    const tuned = retuneSpark(original, { tone: 'bold', energy: 'brave' });
    const seed = SPARKS.find(({ id }) => id === original.id);
    for (const field of ['id', 'path', 'title', 'perspective', 'reflection', 'world']) {
      assert.equal(tuned[field], original[field], `${path}/${field}`);
    }
    assert.equal(tuned.tone, 'bold');
    assert.equal(tuned.energy, 'brave');
    assert.equal(tuned.line, seed.variants.bold);
    assert.deepEqual(tuned.action, seed.actions.brave);
    assert.notEqual(tuned.line, original.line);
    assert.notEqual(tuned.action.detail, original.action.detail);
    assert.ok(validateSpark(tuned));
    assert.equal(original.tone, 'gentle');
    assert.equal(original.energy, 'tiny');
  }
});

test('retuning unspecified or invalid settings preserves valid current settings before defaults', () => {
  const original = generateSpark({ tone: 'grounded', energy: 'small', random: () => 0 });
  assert.deepEqual(retuneSpark(original), original);
  assert.deepEqual(retuneSpark(original, { tone: 'invalid', energy: null }), original);
  assert.deepEqual(retuneSpark(original, null), original);
  const toneOnly = retuneSpark(original, { tone: 'bold' });
  assert.equal(toneOnly.energy, 'small');
  const energyOnly = retuneSpark(original, { energy: 'brave' });
  assert.equal(energyOnly.tone, 'grounded');
  const invalidCurrent = retuneSpark({ ...original, tone: 'invalid', energy: 'invalid' });
  assert.equal(invalidCurrent.id, original.id);
  assert.equal(invalidCurrent.tone, 'gentle');
  assert.equal(invalidCurrent.energy, 'tiny');
});

test('retuning an unknown imported card creates a valid card in its path', () => {
  const imported = { id: 'old-import-42', path: 'create', tone: 'grounded', energy: 'small' };
  const tuned = retuneSpark(imported, { tone: 'bold', energy: 'brave' });
  assert.ok(validateSpark(tuned));
  assert.equal(tuned.path, 'create');
  assert.equal(tuned.tone, 'bold');
  assert.equal(tuned.energy, 'brave');
  assert.notEqual(tuned.id, imported.id);
  const mismatched = retuneSpark({ ...imported, id: 'begin-01' });
  assert.equal(mismatched.path, 'create');
  assert.notEqual(mismatched.id, 'begin-01');
  for (const value of [undefined, null, false, 'invalid', {}]) {
    assert.ok(validateSpark(retuneSpark(value)));
  }
});

test('retuning returns a fresh action and restores authored content for known IDs', () => {
  const original = generateSpark({ random: () => 0 });
  const changed = { ...original, line: 'untrusted imported wording', action: { ...original.action, detail: 'changed' } };
  const tuned = retuneSpark(changed);
  assert.equal(tuned.line, original.line);
  assert.equal(tuned.action.detail, original.action.detail);
  tuned.action.detail = 'changed again';
  assert.equal(retuneSpark(original).action.detail, original.action.detail);
});

test('an exhausted collection does not immediately repeat its most recent matching card', () => {
  for (const { id: path } of PATHS) {
    const history = SPARKS.filter((spark) => spark.path === path).map(({ id }) => id);
    const last = history.at(-1);
    history.push('not-a-card', 'other-path-card');
    for (const value of [0, 0.5, 0.99, 1]) {
      const spark = generateSpark({ path, previousIds: history, random: () => value });
      assert.equal(spark.path, path);
      assert.notEqual(spark.id, last);
    }
  }
});

test('unrelated and malformed history does not hide cards in the selected path', () => {
  const spark = generateSpark({ path: 'begin', previousIds: ['create-01', null, 5, {}], random: () => 0 });
  assert.equal(spark.id, 'begin-01');
  assert.equal(generateSpark({ previousIds: 'begin-01', random: () => 0 }).id, 'begin-01');
});

test('unknown options, missing options and primitive input fall back safely', () => {
  for (const input of [undefined, null, false, 0, '', 'surprise', [], { path: 'unknown', tone: 'loud', energy: 'infinite' }]) {
    const spark = generateSpark(input);
    assert.equal(spark.path, 'begin');
    assert.equal(spark.tone, 'gentle');
    assert.equal(spark.energy, 'tiny');
    assert.ok(validateSpark(spark));
  }
});

test('random boundary values and invalid injected sources never produce missing cards', () => {
  for (const random of [() => 0, () => 1, () => -2, () => 300, () => NaN, () => Infinity, () => undefined, () => '0.5', () => { throw new Error('broken'); }, null, 5]) {
    assert.ok(validateSpark(generateSpark({ random })));
  }
  assert.equal(generateSpark({ random: () => 0 }).id, 'begin-01');
  assert.equal(generateSpark({ random: () => 1 }).id, 'begin-12');
});

test('returned actions are independent from the shared content catalog', () => {
  const first = generateSpark({ random: () => 0 });
  first.action.detail = 'changed';
  first.line = 'changed';
  const next = generateSpark({ random: () => 0 });
  assert.notEqual(next.action.detail, 'changed');
  assert.notEqual(next.line, 'changed');
  assert.ok(Object.isFrozen(SPARKS));
  assert.ok(Object.isFrozen(SPARKS[0].actions.tiny));
});

test('validation rejects incomplete, unknown and malformed stored cards', () => {
  const valid = generateSpark();
  for (const value of [null, undefined, [], {}, { ...valid, id: 'invented' }, { ...valid, path: 'other' }, { ...valid, title: '' }, { ...valid, line: 'x'.repeat(501) }, { ...valid, action: null }, { ...valid, action: { ...valid.action, minutes: -1 } }, { ...valid, action: { ...valid.action, minutes: 1.5 } }, { ...valid, world: 'unknown' }, { ...valid, energy: 'other' }, { ...valid, tone: 'other' }]) {
    assert.equal(validateSpark(value), false);
  }
  assert.equal(validateSpark(valid), true);
});

test('effort labels are paired with proportionate duration across the whole catalog', () => {
  for (const seed of SPARKS) {
    assert.equal(seed.actions.tiny.minutes, 1, seed.id);
    assert.ok(seed.actions.small.minutes >= 2 && seed.actions.small.minutes <= 3, seed.id);
    assert.ok(seed.actions.brave.minutes >= 5 && seed.actions.brave.minutes <= 10, seed.id);
    assert.equal(new Set(TONES.map((tone) => seed.variants[tone])).size, 3, seed.id);
  }
  assert.equal(getPathCount('missing'), 0);
});
