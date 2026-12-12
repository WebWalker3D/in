// Copyright (c) 2026 Blaine Bouvier. Licensed under CPAL-1.0.
import { PATHS, TONES, ENERGIES, SPARKS } from './content.js';

export { PATHS, TONES, ENERGIES, SPARK_COUNT } from './content.js';

const pathIds = new Set(PATHS.map(({ id }) => id));
const sparksByPath = new Map(PATHS.map(({ id }) => [id, SPARKS.filter((spark) => spark.path === id)]));

function materializeSpark(selected, tone, energy) {
  return {
    id: selected.id,
    path: selected.path,
    title: selected.title,
    line: selected.variants[tone],
    perspective: selected.perspective,
    action: { ...selected.actions[energy] },
    reflection: selected.reflection,
    world: selected.world,
    tone,
    energy,
  };
}

function chooseIndex(length, random) {
  let value;
  try {
    value = typeof random === 'function' ? random() : Math.random();
  } catch {
    value = 0;
  }
  // Injected random sources are convenient for testing. Invalid results must
  // never produce an undefined card, including a source that returns 1.
  const fraction = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return Math.min(length - 1, Math.max(0, Math.floor(fraction * length)));
}

/**
 * Generate a coherent, entirely local confidence card.
 * previousIds is chronological (oldest first, most recent last). Cards do not
 * repeat within a path until its available set has been exhausted. Once every
 * card is in history, the most recent matching card is excluded from selection.
 * Callers should retain only their desired recent-history window.
 */
export function generateSpark(options = {}) {
  const input = options !== null && typeof options === 'object' ? options : {};
  const path = pathIds.has(input.path) ? input.path : 'begin';
  const tone = TONES.includes(input.tone) ? input.tone : 'gentle';
  const energy = ENERGIES.includes(input.energy) ? input.energy : 'tiny';
  const history = Array.isArray(input.previousIds) ? input.previousIds.filter((id) => typeof id === 'string') : [];
  const pool = sparksByPath.get(path);
  const seen = new Set(history);
  let candidates = pool.filter(({ id }) => !seen.has(id));

  if (candidates.length === 0) {
    const poolIds = new Set(pool.map(({ id }) => id));
    const lastForPath = history.findLast((id) => poolIds.has(id));
    candidates = pool.filter(({ id }) => id !== lastForPath);
    if (candidates.length === 0) candidates = pool;
  }

  const selected = candidates[chooseIndex(candidates.length, input.random)];
  return materializeSpark(selected, tone, energy);
}

/**
 * Change the voice or effort of the same authored idea. Invalid requested
 * settings preserve the card's settings when valid, then use the defaults.
 * Unknown imported IDs or mismatched ID/path pairs safely start a new card.
 */
export function retuneSpark(spark, options = {}) {
  const current = spark !== null && typeof spark === 'object' ? spark : {};
  const input = options !== null && typeof options === 'object' ? options : {};
  const tone = TONES.includes(input.tone) ? input.tone : TONES.includes(current.tone) ? current.tone : 'gentle';
  const energy = ENERGIES.includes(input.energy) ? input.energy : ENERGIES.includes(current.energy) ? current.energy : 'tiny';
  const selected = SPARKS.find(({ id, path }) => id === current.id && path === current.path);
  if (selected) return materializeSpark(selected, tone, energy);
  return generateSpark({ path: current.path, tone, energy });
}

/** Validate a generated card or a stored card before using its content. */
export function validateSpark(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const text = (input, limit) => typeof input === 'string' && input.trim().length > 0 && input.length <= limit;
  return text(value.id, 80)
    && SPARKS.some(({ id, path }) => id === value.id && path === value.path)
    && pathIds.has(value.path)
    && text(value.title, 160)
    && text(value.line, 500)
    && text(value.perspective, 1200)
    && text(value.reflection, 500)
    && ['tide', 'bloom', 'orbit'].includes(value.world)
    && TONES.includes(value.tone)
    && ENERGIES.includes(value.energy)
    && !!value.action
    && typeof value.action === 'object'
    && !Array.isArray(value.action)
    && text(value.action.label, 180)
    && text(value.action.detail, 1200)
    && Number.isInteger(value.action.minutes)
    && value.action.minutes > 0
    && value.action.minutes <= 30;
}

/** Useful for displaying the size of the chosen collection. */
export function getPathCount(path) {
  return sparksByPath.get(path)?.length ?? 0;
}
