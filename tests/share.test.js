// Copyright (c) 2026 Blaine Bouvier. Licensed under CPAL-1.0.
import test from 'node:test';
import assert from 'node:assert/strict';
import { downloadSparkImage } from '../src/share.js';
import { generateSpark } from '../src/engine.js';

// Deliberately make W wider than an em and count Unicode code points rather
// than UTF-16 units. This exercises narrower, wider, and astral glyphs without
// depending on a particular operating system's installed fonts.
function measuredWidth(text, font) {
  const size = Number.parseFloat(font);
  return [...text].reduce((width, char) => width + size * (
    char === 'W' ? 1.1 : /\s/u.test(char) ? 0.3 : /[il.,:;'!]/u.test(char) ? 0.28 : /\p{Extended_Pictographic}/u.test(char) ? 1.15 : 0.6
  ), 0);
}

function canvasEnvironment(t, { context = true, blob = new Blob(['png'], { type: 'image/png' }), blobError = false } = {}) {
  const draws = [];
  const downloads = [];
  const deferred = [];
  const revoked = [];
  const ctx = {
    font: '10px sans-serif',
    measureText(text) { return { width: measuredWidth(text, this.font) }; },
    fillText(text, x, y) { draws.push({ text, x, y, font: this.font, size: Number.parseFloat(this.font), width: this.measureText(text).width }); },
    fillRect() {}, beginPath() {}, ellipse() {}, stroke() {}, arc() {}, fill() {}, moveTo() {}, lineTo() {},
    createRadialGradient() { return { addColorStop() {} }; },
  };
  const canvas = {
    getContext(type) { assert.equal(type, '2d'); return context ? ctx : null; },
    toBlob(callback, type) {
      assert.equal(type, 'image/png');
      if (blobError) throw new Error('canvas serialization failed');
      callback(blob);
    },
  };
  const elements = [];
  const document = {
    createElement(tag) {
      if (tag === 'canvas') return canvas;
      assert.equal(tag, 'a');
      const anchor = {
        click() { downloads.push({ href: this.href, filename: this.download }); },
        remove() { this.removed = true; },
      };
      elements.push(anchor);
      return anchor;
    },
    body: { append(element) { assert.ok(elements.includes(element)); } },
  };
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, writable: true, value: document });
  t.after(() => {
    if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument);
    else delete globalThis.document;
  });
  t.mock.method(URL, 'createObjectURL', (value) => { assert.equal(value, blob); return 'blob:in-test'; });
  t.mock.method(URL, 'revokeObjectURL', (url) => revoked.push(url));
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => { deferred.push({ callback, delay }); return 1; });
  return { draws, downloads, deferred, revoked, elements, canvas };
}

function assertParagraph(draws, original, { top, bottom, width }) {
  const lines = draws.filter(({ y }) => y >= top && y < bottom);
  assert.ok(lines.length > 0, `paragraph starting at ${top} must be rendered`);
  // Wrapping may replace inter-word whitespace with a line break. It must not
  // lose letters or truncate a long word to make it fit.
  assert.equal(lines.map(({ text }) => text).join('').replace(/\s/gu, ''), original.replace(/\s/gu, ''));
  const font = lines[0].font;
  for (const line of lines) {
    assert.equal(line.font, font, 'one final font must be used for the complete paragraph');
    assert.ok(line.width <= width + 0.001, `line exceeds width: ${line.width} > ${width}`);
    assert.ok(line.y + Math.ceil(line.size * 1.22) <= bottom, `line exceeds height: ${line.y} + ${line.size} > ${bottom}`);
    assert.ok(line.x >= 0 && line.x + line.width <= 1080, 'text remains on the canvas horizontally');
  }
  return lines;
}

function assertCardLayout(draws, spark) {
  assertParagraph(draws, spark.title.toUpperCase(), { top: 255, bottom: 315, width: 900 });
  const quote = assertParagraph(draws, spark.line, { top: 340, bottom: 880, width: 910 });
  assertParagraph(draws, spark.action.label, { top: 995, bottom: 1145, width: 910 });
  assert.equal(draws.find(({ text }) => text === 'ONE SMALL STEP').y, 950);
  assert.equal(draws.find(({ text }) => text === 'in by Blaine Bouvier').y, 1220);
  for (const draw of draws) {
    assert.ok(draw.y >= 0 && draw.y + draw.size <= 1350, 'all text remains on the canvas vertically');
  }
  assert.ok(!draws.some(({ y }) => (y >= 315 && y < 340) || (y >= 880 && y < 950) || (y >= 1145 && y < 1220)), 'reserved gaps stay clear');
  return quote;
}

test('ordinary authored sparks export with the expected filename and complete reserved text regions', async (t) => {
  const env = canvasEnvironment(t);
  const spark = generateSpark({ random: () => 0 });
  await downloadSparkImage(spark);
  assertCardLayout(env.draws, spark);
  assert.equal(env.canvas.width, 1080);
  assert.equal(env.canvas.height, 1350);
  assert.deepEqual(env.downloads, [{ href: 'blob:in-test', filename: 'in-begin-01.png' }]);
  assert.equal(env.elements[0].removed, true);
  assert.equal(env.deferred[0].delay, 30_000);
  env.deferred[0].callback();
  assert.deepEqual(env.revoked, ['blob:in-test']);
});

test('an 800-character widest-glyph word is rendered completely without crossing the action area', async (t) => {
  const env = canvasEnvironment(t);
  const spark = { ...generateSpark(), line: 'W'.repeat(800) };
  await downloadSparkImage(spark);
  const quote = assertCardLayout(env.draws, spark);
  assert.ok(quote[0].size < 28, 'the fit must continue below the old incorrect minimum');
  assert.ok(quote[0].size >= 16, 'this valid maximum remains practically readable');
});

test('maximum spaced text and long title and action labels are complete in their own rectangles', async (t) => {
  const env = canvasEnvironment(t);
  const spark = {
    ...generateSpark(),
    title: 'W'.repeat(160),
    line: 'Wider words wander wonderfully. '.repeat(30).slice(0, 800),
    action: { label: 'W'.repeat(160), detail: 'unchanged', minutes: 1 },
  };
  await downloadSparkImage(spark);
  assertCardLayout(env.draws, spark);
});

test('Unicode glyphs and uppercase expansion remain complete when wrapping and fitting', async (t) => {
  const env = canvasEnvironment(t);
  const spark = {
    ...generateSpark(),
    title: 'ß'.repeat(160),
    line: '🌌'.repeat(400), // 800 UTF-16 code units, without splitting surrogate pairs.
    action: { label: '✨'.repeat(160), detail: 'unchanged', minutes: 1 },
  };
  await downloadSparkImage(spark);
  assertCardLayout(env.draws, spark);
  for (const { text } of env.draws) assert.ok(text.isWellFormed(), 'wrapping does not split a Unicode code point');
});

test('a missing drawing context reports a usable alternative without downloading', async (t) => {
  const env = canvasEnvironment(t, { context: false });
  await assert.rejects(downloadSparkImage(generateSpark()), /not supported.*copy the spark/i);
  assert.equal(env.downloads.length, 0);
});

test('a null encoded image reports a usable alternative without downloading', async (t) => {
  const env = canvasEnvironment(t, { blob: null });
  await assert.rejects(downloadSparkImage(generateSpark()), /could not be created.*copy the spark/i);
  assert.equal(env.downloads.length, 0);
});

test('a canvas encoding exception reports a usable alternative without downloading', async (t) => {
  const env = canvasEnvironment(t, { blobError: true });
  await assert.rejects(downloadSparkImage(generateSpark()), /could not be created.*copy the spark/i);
  assert.equal(env.downloads.length, 0);
});
