/* SPDX-License-Identifier: CPAL-1.0 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, sameSparkContent, STORAGE_KEY, STORAGE_LIMITS } from '../src/storage.js';

const sample = () => ({
  id: 'begin-01', path: 'begin', title: 'A door in the moon',
  line: 'You can begin before you feel ready.', perspective: 'A beginning only needs somewhere to land.',
  action: { label: 'Make one mark', detail: 'Write a first sentence. It can be unfinished.', minutes: 1 },
  reflection: 'What became easier after you began?', world: 'orbit', tone: 'gentle', energy: 'tiny',
});

function memoryStorage(initial) {
  const items = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]]);
  return { getItem: key => items.get(key) ?? null, setItem: (key, value) => items.set(key, value), removeItem: key => items.delete(key) };
}

test('fresh state is isolated from callers and settings use complete defaults', () => {
  const store = createStore(memoryStorage());
  const state = store.load();
  assert.deepEqual(state, { version: 1, saved: [], evidence: [], settings: { path: 'begin', tone: 'gentle', energy: 'tiny', motion: true, sound: false } });
  state.settings.path = 'speak';
  state.saved.push({ id: 'injected' });
  assert.equal(store.load().settings.path, 'begin');
  assert.deepEqual(store.load().saved, []);
});

test('save, duplicate save, reload, and deletion persist without mutating caller input', () => {
  const backend = memoryStorage();
  const store = createStore(backend);
  const input = sample();
  const saved = store.saveSpark(input);
  assert.equal(saved.ok, true);
  assert.equal(saved.persistent, true);
  assert.equal(input.savedAt, undefined);
  assert.ok(saved.state.saved[0].savedAt);
  saved.state.saved[0].line = 'mutation';
  assert.equal(store.saveSpark(sample()).duplicate, true);
  const reloaded = createStore(backend);
  assert.equal(reloaded.load().saved.length, 1);
  assert.equal(reloaded.load().saved[0].line, input.line);
  assert.equal(reloaded.removeSpark(input.id).state.saved.length, 0);
  assert.equal(createStore(backend).load().saved.length, 0);
});

test('saving a changed voice or action updates the kept variant through reload and backup', () => {
  const backend = memoryStorage();
  const store = createStore(backend);
  store.saveSpark(sample());
  const variant = { ...sample(), tone: 'bold', energy: 'brave', line: 'Put one imperfect sentence into the world.', action: { label: 'Share your first sentence', detail: 'Show a willing friend what you have started.', minutes: 5 } };
  assert.equal(sameSparkContent(store.load().saved[0], variant), false);
  const updated = store.saveSpark(variant);
  assert.equal(updated.updated, true);
  assert.equal(updated.state.saved.length, 1);
  assert.equal(sameSparkContent(updated.state.saved[0], variant), true);
  assert.equal(store.saveSpark(variant).duplicate, true);
  const reloaded = createStore(backend);
  assert.equal(reloaded.load().saved[0].line, variant.line);
  assert.equal(reloaded.load().saved[0].action.detail, variant.action.detail);
  const imported = createStore(memoryStorage());
  assert.equal(imported.importData(reloaded.exportData()).ok, true);
  assert.equal(sameSparkContent(imported.load().saved[0], variant), true);
});

test('moments receive unique IDs and valid timestamps, retain notes, and can be removed', () => {
  const store = createStore(memoryStorage());
  const input = { sparkId: sample().id, line: sample().line, action: 'Made one mark', note: 'I did it even though I was unsure.' };
  const first = store.addEvidence(input).state.evidence[0];
  const second = store.addEvidence(input).state.evidence[0];
  assert.notEqual(first.id, second.id);
  assert.ok(Number.isFinite(Date.parse(first.createdAt)));
  assert.equal(first.note, input.note);
  assert.equal(store.removeEvidence(first.id).state.evidence.length, 1);
  assert.equal(store.load().evidence[0].id, second.id);
});

test('full backup round-trip retains sparks, evidence, and settings', () => {
  const source = createStore(memoryStorage());
  source.saveSpark(sample());
  source.addEvidence({ sparkId: sample().id, line: sample().line, action: 'Wrote a sentence', note: 'It was enough.' });
  source.updateSettings({ path: 'create', tone: 'bold', energy: 'brave', sound: true, motion: false });
  const target = createStore(memoryStorage());
  assert.equal(target.importData(source.exportData()).ok, true);
  assert.deepEqual(target.load(), source.load());
});

test('invalid JSON, future formats, bad dates, and malformed entries never overwrite good data', () => {
  const store = createStore(memoryStorage());
  store.saveSpark(sample());
  const before = store.exportData();
  const invalidArchives = [
    'not json', 'null', '[]', JSON.stringify({ version: 2, saved: [], evidence: [], settings: {} }),
    JSON.stringify({ version: 1, saved: [{}], evidence: [], settings: {} }),
    JSON.stringify({ version: 1, saved: [sample(), sample()], evidence: [], settings: {} }),
    JSON.stringify({ version: 1, saved: [], evidence: [{ id: 'a', sparkId: 'a', line: 'a', action: 'a', note: '', createdAt: 'yesterday' }], settings: {} }),
    JSON.stringify({ version: 1, saved: [], evidence: [], settings: { motion: 'yes' } }),
    JSON.stringify({ version: 1, saved: [], evidence: [], settings: { path: '__proto__' } }),
  ];
  for (const invalid of invalidArchives) {
    assert.equal(store.importData(invalid).ok, false);
    assert.equal(store.exportData(), before);
  }
});

test('input limits prevent huge imports, notes, and invalid duration or settings', () => {
  const store = createStore(memoryStorage());
  assert.equal(store.importData('x'.repeat(STORAGE_LIMITS.importBytes + 1)).ok, false);
  assert.equal(store.saveSpark({ ...sample(), action: { ...sample().action, minutes: Infinity } }).ok, false);
  assert.equal(store.saveSpark({ ...sample(), title: 'x'.repeat(161) }).ok, false);
  assert.equal(store.addEvidence({ sparkId: 'a', line: 'a', action: 'a', note: 'x'.repeat(STORAGE_LIMITS.note + 1) }).ok, false);
  assert.equal(store.updateSettings({ motion: 'false' }).ok, false);
  assert.equal(store.updateSettings({ tone: 'magic' }).ok, false);
  assert.equal(store.load().saved.length, 0);
});

test('untrusted unknown keys cannot alter prototypes or escape the schema', () => {
  const store = createStore(memoryStorage());
  const archive = '{"version":1,"saved":[],"evidence":[],"settings":{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"motion":false},"__proto__":{"polluted":true}}';
  assert.equal(store.importData(archive).ok, true);
  assert.equal({}.polluted, undefined);
  assert.deepEqual(Object.keys(store.load()), ['version', 'saved', 'evidence', 'settings']);
  assert.equal(store.load().settings.polluted, undefined);
  assert.equal(store.load().settings.motion, false);
});

test('corrupt existing data is reported and remains untouched until an intentional write', () => {
  const backend = memoryStorage('{broken');
  const store = createStore(backend);
  assert.deepEqual(store.load().saved, []);
  assert.match(store.status().error, /could not be read/);
  assert.equal(backend.getItem(STORAGE_KEY), '{broken');
  store.saveSpark(sample());
  assert.equal(store.status().error, undefined);
  assert.equal(createStore(backend).load().saved.length, 1);
});

test('blocked reads and quota failures preserve changes in memory and report non-durable status', () => {
  const unavailable = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  const blocked = createStore(unavailable);
  assert.equal(blocked.status().persistent, false);
  assert.equal(blocked.saveSpark(sample()).ok, true);
  assert.equal(blocked.load().saved.length, 1);
  assert.equal(blocked.status().persistent, false);
  const backend = memoryStorage();
  const originalWrite = backend.setItem;
  backend.setItem = () => { throw new Error('quota'); };
  const quota = createStore(backend);
  const result = quota.saveSpark(sample());
  assert.equal(result.ok, true);
  assert.equal(result.persistent, false);
  assert.match(result.error, /this visit only/);
  assert.equal(JSON.parse(quota.exportData()).saved.length, 1);
  backend.setItem = originalWrite;
  quota.updateSettings({ tone: 'grounded' });
  assert.equal(quota.status().persistent, true);
  assert.equal(createStore(backend).load().saved.length, 1);
});

test('a denied global localStorage getter does not prevent application startup', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
  try {
    const store = createStore();
    assert.equal(store.status().persistent, false);
    assert.equal(store.saveSpark(sample()).ok, true);
    assert.equal(store.load().saved.length, 1);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});

test('clear removes only this app key; failed clears explicitly warn about returning data', () => {
  const backend = memoryStorage();
  backend.setItem('unrelated', 'keep');
  const store = createStore(backend);
  store.saveSpark(sample());
  store.updateSettings({ sound: true });
  assert.equal(store.clear().persistent, true);
  assert.equal(backend.getItem(STORAGE_KEY), null);
  assert.equal(backend.getItem('unrelated'), 'keep');
  assert.equal(store.load().settings.sound, false);
  store.saveSpark(sample());
  backend.removeItem = () => { throw new Error('blocked'); };
  const result = store.clear();
  assert.equal(result.state.saved.length, 0);
  assert.equal(result.persistent, false);
  assert.match(result.error, /may return after a reload/);
});

test('collection limits reject growth without deleting older entries', () => {
  const store = createStore(memoryStorage());
  const archive = { version: 1, saved: Array.from({ length: STORAGE_LIMITS.saved }, (_, i) => ({ ...sample(), id: `spark-${i}` })), evidence: [], settings: {} };
  assert.equal(store.importData(JSON.stringify(archive)).ok, true);
  assert.equal(store.saveSpark(sample()).ok, false);
  assert.equal(store.load().saved.length, STORAGE_LIMITS.saved);
  assert.equal(store.importData(JSON.stringify({ ...archive, saved: [...archive.saved, sample()] })).ok, false);
  assert.equal(store.load().saved.length, STORAGE_LIMITS.saved);
  const replacement = { ...sample(), id: 'spark-0', line: 'A revised spark still has a place here.', tone: 'bold' };
  assert.equal(store.saveSpark(replacement).updated, true);
  assert.equal(store.load().saved.length, STORAGE_LIMITS.saved);
  assert.equal(store.load().saved[0].line, replacement.line);
});

test('an archive at its byte limit remains exportable and re-importable without losing entries', () => {
  const store = createStore(memoryStorage());
  const largeMoment = { id: 'moment-0', sparkId: 'begin-01', line: '界'.repeat(800), action: '界'.repeat(2000), note: '界'.repeat(1200), createdAt: '2026-12-12T00:00:00.000Z' };
  const base = { version: 1, saved: [], evidence: [], settings: store.load().settings };
  const baseBytes = Buffer.byteLength(JSON.stringify(base, null, 2));
  const oneBytes = Buffer.byteLength(JSON.stringify({ ...base, evidence: [largeMoment] }, null, 2)) - baseBytes;
  const count = Math.floor((STORAGE_LIMITS.importBytes - baseBytes) / (oneBytes + 10)) - 1;
  const archive = { ...base, evidence: Array.from({ length: count }, (_, i) => ({ ...largeMoment, id: `moment-${i}` })) };
  assert.equal(store.importData(JSON.stringify(archive)).ok, true);
  let before;
  let result;
  for (let i = 0; i < 5; i++) {
    before = store.exportData();
    result = store.addEvidence(largeMoment);
    if (!result.ok) break;
  }
  assert.equal(result.ok, false);
  assert.match(result.error, /backup limit/);
  assert.equal(store.exportData(), before);
  assert.ok(Buffer.byteLength(before) <= STORAGE_LIMITS.importBytes);
  const imported = createStore(memoryStorage());
  assert.equal(imported.importData(before).ok, true);
  assert.deepEqual(imported.load(), store.load());
});

test('refresh reads validated saves, preferences, and clearing from another tab', () => {
  const backend = memoryStorage();
  const firstTab = createStore(backend);
  const secondTab = createStore(backend);
  firstTab.saveSpark(sample());
  assert.equal(secondTab.load().saved.length, 0);
  const refreshed = secondTab.refresh();
  assert.equal(refreshed.ok, true);
  assert.equal(refreshed.persistent, true);
  assert.equal(refreshed.state.saved.length, 1);
  secondTab.updateSettings({ tone: 'bold' });
  assert.equal(firstTab.refresh().state.settings.tone, 'bold');
  firstTab.clear();
  assert.equal(secondTab.refresh().state.saved.length, 0);
  assert.equal(secondTab.load().settings.tone, 'gentle');
});

test('corrupt or unavailable incoming state cannot discard a current collection', () => {
  const backend = memoryStorage();
  const store = createStore(backend);
  store.saveSpark(sample());
  const snapshot = store.exportData();
  backend.setItem(STORAGE_KEY, '{broken');
  assert.equal(store.refresh().ok, false);
  assert.equal(store.exportData(), snapshot);
  assert.equal(store.status().persistent, false);
  backend.setItem(STORAGE_KEY, snapshot);
  assert.equal(store.refresh().ok, true);
  assert.equal(store.status().persistent, true);
  backend.getItem = () => { throw new Error('blocked'); };
  assert.equal(store.refresh().ok, false);
  assert.equal(store.exportData(), snapshot);
});

test('refresh preserves this tab’s unsaved edits until a write succeeds', () => {
  const backend = memoryStorage();
  const store = createStore(backend);
  const write = backend.setItem;
  backend.setItem = () => { throw new Error('quota'); };
  store.saveSpark(sample());
  backend.setItem = write;
  const otherTab = createStore(backend);
  otherTab.updateSettings({ tone: 'bold' });
  const blocked = store.refresh();
  assert.equal(blocked.ok, false);
  assert.equal(blocked.persistent, false);
  assert.equal(blocked.state.saved.length, 1);
  assert.equal(blocked.state.settings.tone, 'gentle');
  assert.match(blocked.error, /not saved in browser storage/);
  store.updateSettings({ motion: false });
  assert.equal(store.refresh().ok, true);
  assert.equal(otherTab.refresh().state.saved.length, 1);
});
