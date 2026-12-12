/* SPDX-License-Identifier: CPAL-1.0 */

/**
 * Private, browser-local state. Every public read is a copy, every input is
 * validated, and unavailable storage degrades to an explicitly reported
 * in-memory session. Strings remain plain text: render them with textContent.
 */
export const STORAGE_KEY = 'in:confidence:v1';
export const STORAGE_LIMITS = Object.freeze({ saved: 250, evidence: 500, importBytes: 2_000_000, note: 1200 });

const PATHS = new Set(['begin', 'speak', 'create', 'recover', 'belong', 'uncertain']);
const TONES = new Set(['gentle', 'grounded', 'bold']);
const ENERGIES = new Set(['tiny', 'small', 'brave']);
const DEFAULT_SETTINGS = Object.freeze({ path: 'begin', tone: 'gentle', energy: 'tiny', motion: true, sound: false });

function initialState() {
  return { version: 1, saved: [], evidence: [], settings: { ...DEFAULT_SETTINGS } };
}

function copy(value) {
  return JSON.parse(JSON.stringify(value));
}

function record(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${label} must be an object.`);
  return value;
}

function text(value, label, limit, optional = false) {
  if (typeof value !== 'string' || value.length > limit || (!optional && !value.trim())) {
    throw new Error(`${label} must be ${optional ? 'text' : 'non-empty text'} of at most ${limit} characters.`);
  }
  return value;
}

function choice(value, allowed, label) {
  if (!allowed.has(value)) throw new Error(`${label} is not recognized.`);
  return value;
}

function timestamp(value, label) {
  if (typeof value !== 'string' || value.length > 32 || !/^\d{4}-\d{2}-\d{2}T/.test(value) || !Number.isFinite(Date.parse(value))) {
    throw new Error(`${label} must be a valid date.`);
  }
  return new Date(value).toISOString();
}

function settings(value, partial = false) {
  record(value, 'Settings');
  const result = partial ? {} : { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
    if (key === 'path') result.path = choice(value.path, PATHS, 'Path');
    else if (key === 'tone') result.tone = choice(value.tone, TONES, 'Tone');
    else if (key === 'energy') result.energy = choice(value.energy, ENERGIES, 'Step size');
    else {
      if (typeof value[key] !== 'boolean') throw new Error(`${key} must be true or false.`);
      result[key] = value[key];
    }
  }
  return result;
}

function spark(value) {
  record(value, 'Spark');
  const action = record(value.action, 'Action');
  if (!Number.isFinite(action.minutes) || action.minutes < 0 || action.minutes > 240) {
    throw new Error('Action duration must be between 0 and 240 minutes.');
  }
  const clean = {
    id: text(value.id, 'Spark ID', 100),
    path: choice(value.path, PATHS, 'Path'),
    title: text(value.title, 'Title', 160),
    line: text(value.line, 'Encouragement', 800),
    perspective: text(value.perspective, 'Perspective', 1600),
    action: { label: text(action.label, 'Action label', 160), detail: text(action.detail, 'Action detail', 1600), minutes: action.minutes },
    reflection: text(value.reflection, 'Reflection', 600),
    world: text(value.world, 'World', 40),
    tone: choice(value.tone, TONES, 'Tone'),
    energy: choice(value.energy, ENERGIES, 'Step size'),
  };
  if (value.savedAt !== undefined) clean.savedAt = timestamp(value.savedAt, 'Saved date');
  return clean;
}

/** Compare a kept spark with a displayed variant, ignoring its save timestamp. */
export function sameSparkContent(first, second) {
  try {
    const left = spark(first);
    const right = spark(second);
    delete left.savedAt;
    delete right.savedAt;
    return JSON.stringify(left) === JSON.stringify(right);
  } catch { return false; }
}

function evidence(value, isNew = false) {
  record(value, 'Moment');
  const clean = {
    sparkId: text(value.sparkId, 'Spark ID', 100),
    line: text(value.line, 'Encouragement', 800),
    action: text(value.action, 'Action', 2000),
    note: text(value.note ?? '', 'Note', STORAGE_LIMITS.note, true),
  };
  if (isNew) {
    clean.id = makeId();
    clean.createdAt = new Date().toISOString();
  } else {
    clean.id = text(value.id, 'Moment ID', 100);
    clean.createdAt = timestamp(value.createdAt, 'Moment date');
  }
  return clean;
}

let sequence = 0;
function makeId() {
  try {
    if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  } catch { /* Some browser modes deny access to crypto. */ }
  sequence += 1;
  return `moment-${Date.now().toString(36)}-${sequence.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function list(value, label, limit, cleanItem) {
  if (!Array.isArray(value) || value.length > limit) throw new Error(`${label} must be a list with no more than ${limit} entries.`);
  const items = value.map(item => cleanItem(item));
  if (new Set(items.map(item => item.id)).size !== items.length) throw new Error(`${label} contains duplicate IDs.`);
  return items;
}

function archiveSizeAllowed(state) {
  // Reserve enough room for the human-readable exported form as well as the
  // compact stored form. Every successfully saved collection must import again.
  return new TextEncoder().encode(JSON.stringify(state, null, 2)).byteLength <= STORAGE_LIMITS.importBytes;
}

function parseArchive(json) {
  if (typeof json !== 'string' || json.length > STORAGE_LIMITS.importBytes || new TextEncoder().encode(json).byteLength > STORAGE_LIMITS.importBytes) {
    throw new Error('Choose an in backup smaller than 2 MB.');
  }
  let value;
  try { value = JSON.parse(json); } catch { throw new Error('This file is not valid JSON.'); }
  record(value, 'Backup');
  if (value.version !== 1) throw new Error('This backup uses an unsupported format.');
  const clean = {
    version: 1,
    saved: list(value.saved, 'Saved sparks', STORAGE_LIMITS.saved, spark),
    evidence: list(value.evidence, 'Moments', STORAGE_LIMITS.evidence, evidence),
    settings: settings(value.settings),
  };
  if (!archiveSizeAllowed(clean)) throw new Error('This collection is too large to back up safely. Choose a smaller in backup.');
  return clean;
}

/**
 * Omit the argument to use localStorage; pass null for a temporary session.
 * Failed persistence still returns ok:true when the change exists in memory.
 * Check persistent/error to communicate that a backup is needed before leaving.
 */
export function createStore(storage) {
  let backend = storage;
  let state = initialState();
  let persistent = false;
  let error = null;
  let pendingWrite = false;

  if (arguments.length === 0) {
    try { backend = globalThis.localStorage; } catch { backend = null; }
  }

  if (backend && typeof backend.getItem === 'function' && typeof backend.setItem === 'function' && typeof backend.removeItem === 'function') {
    try {
      const raw = backend.getItem(STORAGE_KEY);
      persistent = true;
      if (raw !== null && raw !== undefined) {
        try { state = parseArchive(raw); }
        catch { error = 'Your saved data could not be read. The original remains in browser storage until you save or clear something.'; }
      }
    } catch {
      error = 'Browser storage is unavailable. Your changes will last only for this visit; export a backup to keep them.';
    }
  } else {
    backend = null;
    error = 'Browser storage is unavailable. Your changes will last only for this visit; export a backup to keep them.';
  }

  function result(ok = true, extra = {}) {
    return { ok, state: copy(state), persistent, ...(error ? { error } : {}), ...extra };
  }

  function fail(problem) {
    return result(false, { error: problem instanceof Error ? problem.message : 'This change could not be saved.' });
  }

  function persist(next, removing = false) {
    if (!archiveSizeAllowed(next)) {
      return fail(new Error('Your collection has reached its 2 MB backup limit. Export it and remove an entry before adding more.'));
    }
    state = next;
    try {
      if (!backend) throw new Error('Unavailable');
      if (removing) backend.removeItem(STORAGE_KEY);
      else backend.setItem(STORAGE_KEY, JSON.stringify(state));
      persistent = true;
      error = null;
      pendingWrite = false;
    } catch {
      persistent = false;
      pendingWrite = true;
      error = removing
        ? 'Cleared for this visit, but browser storage could not be cleared. Previously saved data may return after a reload. Clear this site’s data in your browser settings.'
        : 'This change is kept for this visit only. Browser storage is unavailable or full; export a backup before leaving.';
    }
    return result();
  }

  return Object.freeze({
    load() { return copy(state); },
    status() { return { persistent, ...(error ? { error } : {}) }; },
    refresh() {
      // A storage event may arrive after another tab writes. Do not let that
      // snapshot replace edits this tab has been unable to persist.
      if (pendingWrite) {
        return result(false, { error: 'This tab has changes that are not saved in browser storage. Export a backup before loading changes from another tab.' });
      }
      try {
        if (!backend) throw new Error('Unavailable');
        const raw = backend.getItem(STORAGE_KEY);
        let next;
        try { next = raw === null || raw === undefined ? initialState() : parseArchive(raw); }
        catch {
          persistent = false;
          error = 'Updated browser data could not be read. Your current collection has been kept for this visit; export a backup to preserve it.';
          return result(false);
        }
        state = next;
        persistent = true;
        error = null;
        return result();
      } catch {
        persistent = false;
        error = 'Browser storage could not be refreshed. Your current collection has been kept for this visit; export a backup to preserve it.';
        return result(false);
      }
    },
    saveSpark(value) {
      try {
        const clean = spark(value);
        const existing = state.saved.find(item => item.id === clean.id);
        if (existing) {
          if (sameSparkContent(existing, clean)) return result(true, { duplicate: true });
          clean.savedAt = new Date().toISOString();
          const updated = persist({ ...state, saved: [clean, ...state.saved.filter(item => item.id !== clean.id)] });
          return updated.ok ? { ...updated, updated: true } : updated;
        }
        if (state.saved.length >= STORAGE_LIMITS.saved) return fail(new Error(`Your collection is full (${STORAGE_LIMITS.saved} sparks). Export a backup and remove a spark to make room.`));
        clean.savedAt = new Date().toISOString();
        return persist({ ...state, saved: [clean, ...state.saved] });
      } catch (problem) { return fail(problem); }
    },
    removeSpark(id) {
      try {
        text(id, 'Spark ID', 100);
        return persist({ ...state, saved: state.saved.filter(item => item.id !== id) });
      } catch (problem) { return fail(problem); }
    },
    addEvidence(value) {
      try {
        if (state.evidence.length >= STORAGE_LIMITS.evidence) return fail(new Error(`Your collection is full (${STORAGE_LIMITS.evidence} moments). Export a backup and remove a moment to make room.`));
        const clean = evidence(value, true);
        return persist({ ...state, evidence: [clean, ...state.evidence] });
      } catch (problem) { return fail(problem); }
    },
    removeEvidence(id) {
      try {
        text(id, 'Moment ID', 100);
        return persist({ ...state, evidence: state.evidence.filter(item => item.id !== id) });
      } catch (problem) { return fail(problem); }
    },
    updateSettings(patch) {
      try { return persist({ ...state, settings: { ...state.settings, ...settings(patch, true) } }); }
      catch (problem) { return fail(problem); }
    },
    exportData() { return JSON.stringify(state, null, 2); },
    importData(json) {
      try { return persist(parseArchive(json)); }
      catch (problem) { return fail(problem); }
    },
    clear() { return persist(initialState(), true); },
  });
}
