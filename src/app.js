/* Copyright (c) 2026 Blaine Bouvier. CPAL-1.0; see LICENSE. */
import { PATHS } from './content.js';
import { generateSpark, retuneSpark } from './engine.js';
import { createStore, sameSparkContent, STORAGE_KEY, STORAGE_LIMITS } from './storage.js';
import { createAmbience } from './audio.js';
import { downloadBlob, downloadSparkImage } from './share.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const store = createStore();
const ambience = createAmbience();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let state = store.load();
let currentSpark;
let activeStep;
let recentIds = [];
let toastTimeout;
let timerInterval;
let timerDeadline = 0;
let timerRemaining = 60_000;
let collectionTab = 'saved';
let confirmAction;
let dialogOpener;

const pathLabels = { begin:'Starting something', speak:'Speaking up', create:'Making things', recover:'Starting again', belong:'Feeling enough', uncertain:'The unknown' };
const pathIcons = { begin:'seed', speak:'voice', create:'create', recover:'rise', belong:'heart', uncertain:'compass' };
const textNode = (tag, text, className) => {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
};
function icon(name) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.classList.add('icon');
  el.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(el.namespaceURI, 'use');
  use.setAttribute('href', `#i-${name}`);
  el.append(use);
  return el;
}
function announce(message, duration = 4500) {
  clearTimeout(toastTimeout);
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  const modalStatus = $('dialog[open] .dialog-status');
  if (modalStatus) { modalStatus.textContent = message; modalStatus.hidden = false; }
  toastTimeout = setTimeout(() => $('#toast').classList.remove('visible'), duration);
}
function accept(result, successMessage) {
  if (!result.ok) { announce(result.error || 'That change could not be saved.', 8000); return false; }
  state = result.state;
  updateCollection();
  if (result.error) announce(result.error, 10000);
  else if (successMessage) announce(successMessage);
  return true;
}
function saveSettings(patch) {
  const result = store.updateSettings(patch);
  if (!result.ok || result.error) announce(result.error || 'Preferences could not be saved.', 8000);
  if (result.ok) state = result.state;
  renderStorageStatus();
}

for (const path of PATHS) {
  const label = document.createElement('label');
  label.className = 'path-option';
  const input = document.createElement('input');
  input.type = 'radio'; input.name = 'path'; input.value = path.id;
  const span = document.createElement('span');
  span.append(icon(pathIcons[path.id]), textNode('span', pathLabels[path.id] || path.label));
  label.append(input, span);
  $('#path-options').append(label);
}
function syncSettings() {
  for (const name of ['path', 'tone', 'energy']) {
    $$(`input[name="${name}"]`).forEach(input => { input.checked = input.value === state.settings[name]; });
  }
  applyMotion();
}
function applyMotion() {
  const paused = !state.settings.motion || reducedMotion.matches;
  document.documentElement.classList.toggle('motion-paused', paused);
  $('#motion-toggle').textContent = reducedMotion.matches ? 'Reduced motion on' : paused ? 'Resume motion' : 'Pause motion';
  $('#motion-toggle').setAttribute('aria-pressed', String(paused));
}
function renderSpark(spark, announceChange = false) {
  currentSpark = spark;
  $('#spark-title').textContent = spark.title.toUpperCase();
  $('#spark-line').textContent = spark.line;
  $('#spark-perspective').textContent = spark.perspective;
  $('#action-title').textContent = spark.action.label;
  $('#action-detail').textContent = spark.action.detail;
  $('#action-minutes').textContent = spark.action.minutes < 1 ? 'Less than a minute' : `About ${spark.action.minutes} ${spark.action.minutes === 1 ? 'minute' : 'minutes'}`;
  $('#spark-card').dataset.world = ['bloom', 'tide', 'orbit'].includes(spark.world) ? spark.world : 'bloom';
  updateSaveButton();
  if (announceChange) {
    $('#spark-announcement').textContent = `${spark.title}. ${spark.line} Your next step: ${spark.action.label}.`;
    $('#spark-card').classList.remove('shifting');
    requestAnimationFrame(() => $('#spark-card').classList.add('shifting'));
  }
}
function generate(announceChange = true) {
  const spark = generateSpark({ ...state.settings, previousIds: recentIds });
  recentIds = [...recentIds.slice(-10), spark.id];
  renderSpark(spark, announceChange);
}
function updateSaveButton() {
  if (!currentSpark) return;
  const saved = state.saved.find(item => item.id === currentSpark.id);
  const matches = saved && sameSparkContent(saved,currentSpark);
  $('#save-spark').setAttribute('aria-pressed', String(Boolean(matches)));
  $('#save-spark span').textContent = matches ? 'Spark kept' : saved ? 'Update kept spark' : 'Keep this spark';
}
for (const field of ['path', 'tone', 'energy']) {
  $(`#${field}-options`).addEventListener('change', event => {
    if (!(event.target instanceof HTMLInputElement)) return;
    saveSettings({ [field]: event.target.value });
    if (field === 'path') generate();
    else renderSpark(retuneSpark(currentSpark,state.settings),true);
  });
}
$('#generate').addEventListener('click', () => generate());
$('#save-spark').addEventListener('click', () => {
  const existing = state.saved.some(item => item.id === currentSpark.id && sameSparkContent(item,currentSpark));
  accept(existing ? store.removeSpark(currentSpark.id) : store.saveSpark(currentSpark), existing ? 'Spark removed from your collection.' : 'A little light, kept for later.');
});
$('#copy-spark').addEventListener('click', async () => {
  const text = `${currentSpark.line}\n\nA small step: ${currentSpark.action.label}\n${currentSpark.action.detail}\n\nin by Blaine Bouvier\nhttps://github.com/WebWalker3D/in`;
  try {
    await navigator.clipboard.writeText(text);
    announce('Copied. Carry a little possibility with you.');
  } catch {
    const selection = window.getSelection();
    const range = document.createRange(); range.selectNodeContents($('#spark-line'));
    selection?.removeAllRanges(); selection?.addRange(range);
    announce('Clipboard access is unavailable. The spark is selected so you can copy it.', 8000);
  }
});
$('#download-spark').addEventListener('click', async () => {
  const button = $('#download-spark');
  button.disabled = true;
  try { await downloadSparkImage(currentSpark); announce('Your spark image is ready to keep.'); }
  catch (error) { announce(error.message, 8000); }
  finally { button.disabled = false; }
});

function openDialog(id) {
  const target = $(id);
  if (!$$('dialog[open]').length) dialogOpener = document.activeElement;
  $$('dialog[open]').forEach(dialog => dialog.close());
  const status = target.querySelector('.dialog-status');
  if (status) { status.textContent=''; status.hidden=true; }
  target.showModal();
  document.body.style.overflow = 'hidden';
}
$$('dialog').forEach(dialog => {
  const status = document.createElement('p');
  status.className='dialog-status'; status.setAttribute('role','status');
  status.setAttribute('aria-live','polite'); status.setAttribute('aria-atomic','true');
  status.hidden=true; dialog.querySelector('.dialog-inner').append(status);
  dialog.addEventListener('close', () => {
    if (dialog.id === 'ritual-dialog') pauseTimer();
    if (dialog.id === 'confirm-dialog' && !dialog.open) confirmAction = undefined;
    if (!$$('dialog[open]').length) {
      document.body.style.overflow = '';
      if (dialogOpener instanceof HTMLElement && dialogOpener.isConnected) dialogOpener.focus({ preventScroll: true });
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
$$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$('#privacy-open').addEventListener('click', () => openDialog('#privacy-dialog'));

function renderTimer() {
  const seconds = Math.ceil(timerRemaining / 1000);
  $('#timer-display').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  $('#timer-display').setAttribute('aria-label', `${seconds} seconds remaining`);
}
function pauseTimer() {
  if (timerInterval) timerRemaining = Math.max(0, timerDeadline - Date.now());
  clearInterval(timerInterval); timerInterval = undefined;
  renderTimer();
  $('#timer-toggle span').textContent = timerRemaining <= 0 ? 'Take another minute' : timerRemaining === 60_000 ? 'Start a one-minute space' : 'Resume your minute';
}
$('#timer-toggle').addEventListener('click', () => {
  if (timerInterval) { pauseTimer(); return; }
  if (timerRemaining <= 0) timerRemaining = 60_000;
  timerDeadline = Date.now() + timerRemaining;
  $('#timer-toggle span').textContent = 'Pause your minute';
  timerInterval = setInterval(() => {
    timerRemaining = Math.max(0, timerDeadline - Date.now());
    renderTimer();
    if (timerRemaining <= 0) { pauseTimer(); announce('A minute, made for you. There is no rush to finish.'); }
  }, 200);
});
$('#begin-step').addEventListener('click', () => {
  activeStep = structuredClone(currentSpark);
  $('#ritual-title').textContent = activeStep.action.label;
  $('#ritual-detail').textContent = activeStep.action.detail;
  pauseTimer(); timerRemaining = 60_000; renderTimer();
  $('#timer-toggle span').textContent = 'Start a one-minute space';
  openDialog('#ritual-dialog');
});
$('#finish-step').addEventListener('click', () => {
  if (!activeStep) return;
  $('#reflection-question').textContent = activeStep.reflection;
  $('#reflection-note').value = '';
  openDialog('#reflection-dialog');
});
$('#reflection-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!activeStep) return;
  const result = store.addEvidence({ sparkId: activeStep.id, line: activeStep.line, action: activeStep.action.label, note: $('#reflection-note').value.trim() });
  if (accept(result, 'A new point of light. Your attempt has a place here.')) {
    activeStep = undefined;
    $('#reflection-dialog').close();
    $('#constellation').scrollIntoView({ behavior: state.settings.motion && !reducedMotion.matches ? 'smooth' : 'instant', block:'center' });
  }
});

function formatDate(date) { return new Intl.DateTimeFormat(undefined, { month:'short', day:'numeric', year:'numeric' }).format(new Date(date)); }
function emptyState(title, body) {
  const el = document.createElement('div'); el.className = 'collection-empty';
  el.append(textNode('span','✧','empty-symbol'),textNode('h3',title),textNode('p',body));
  return el;
}
function actionButton(label, handler, className = '') {
  const button = textNode('button', label, `text-button ${className}`);
  button.type = 'button'; button.addEventListener('click', handler); return button;
}
function renderSaved() {
  const list = $('#saved-list'); list.replaceChildren();
  if (!state.saved.length) { list.append(emptyState('A little room for your favorites.','When a spark speaks to you, choose “Keep this spark.” It will be waiting here.')); return; }
  for (const spark of state.saved) {
    const item = document.createElement('article'); item.className = 'saved-item';
    item.append(textNode('small', `${pathLabels[spark.path]} · ${spark.tone}`),textNode('h3',spark.line),textNode('p',spark.action.label));
    const actions = document.createElement('div'); actions.className = 'item-actions';
    actions.append(actionButton('Return to this spark', () => {
      saveSettings({ path:spark.path, tone:spark.tone, energy:spark.energy }); syncSettings();
      renderSpark(spark,true); $('#collection-dialog').close();
      $('#generator').scrollIntoView({ behavior: state.settings.motion && !reducedMotion.matches ? 'smooth' : 'instant' });
    }),actionButton('Remove', () => accept(store.removeSpark(spark.id),'Spark removed.'),'remove-button'));
    item.append(actions); list.append(item);
  }
}
function renderEvidence() {
  const list = $('#evidence-list'); list.replaceChildren();
  if (!state.evidence.length) { list.append(emptyState('The first point of light is yours.','Try a small step, then choose “I gave it a go.” A moment can count even when it feels unfinished.')); return; }
  for (const moment of state.evidence) {
    const item = document.createElement('article'); item.className = 'evidence-item';
    const time = textNode('time',formatDate(moment.createdAt)); time.dateTime = moment.createdAt;
    item.append(time,textNode('h3',moment.action),textNode('p',moment.line));
    if (moment.note) item.append(textNode('p',moment.note,'evidence-note'));
    const actions = document.createElement('div'); actions.className = 'item-actions';
    actions.append(actionButton('Remove this moment', () => {
      askConfirmation('Remove this moment?', 'This removes this reflection from your collection. You can export a backup first.', 'Remove moment', () => { accept(store.removeEvidence(moment.id),'Moment removed.'); openCollection('evidence'); });
    },'remove-button'));
    item.append(actions); list.append(item);
  }
}
function selectTab(tab, focus = false) {
  collectionTab = tab;
  for (const name of ['saved','evidence']) {
    $(`#tab-${name}`).setAttribute('aria-selected', String(name === tab));
    $(`#tab-${name}`).tabIndex = name === tab ? 0 : -1;
    $(`#panel-${name}`).hidden = name !== tab;
  }
  if (focus) $(`#tab-${tab}`).focus();
}
function openCollection(tab = 'saved') { renderSaved(); renderEvidence(); selectTab(tab); openDialog('#collection-dialog'); }
$$('[data-open-collection]').forEach(button => button.addEventListener('click', () => openCollection('saved')));
$$('[data-open-evidence]').forEach(button => button.addEventListener('click', () => openCollection('evidence')));
$$('[data-tab]').forEach(button => button.addEventListener('click', () => selectTab(button.dataset.tab)));
$('.collection-tabs').addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  event.preventDefault();
  const tab = event.key === 'Home' ? 'saved' : event.key === 'End' ? 'evidence' : collectionTab === 'saved' ? 'evidence' : 'saved';
  selectTab(tab,true);
});
function renderStorageStatus() {
  $('#storage-status').textContent = store.status().error || 'Stored on this device, in this browser. Export a backup to keep it safe.';
}
function svgNode(name, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,String(value));
  return el;
}
function renderConstellation() {
  const stars = $('#constellation-stars'); stars.replaceChildren();
  for (let i = 0; i < 42; i++) {
    stars.append(svgNode('circle', { cx:18 + ((i*137.5)%560), cy:18 + ((i*73.7)%270), r:i%7 === 0 ? 1.5 : .7, fill:'#cde2b4', opacity:.12 + (i%4)*.07 }));
  }
  const moments = state.evidence.slice(0,30).reverse();
  const points = moments.map((_, i) => {
    const angle = i * 2.39996 - .5;
    const radius = 25 + Math.sqrt(i) * 29;
    return [300 + Math.cos(angle)*radius*1.4,148 + Math.sin(angle)*radius*.74];
  });
  if (points.length > 1) stars.append(svgNode('polyline',{ points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#d7eab8','stroke-opacity':.24,'stroke-width':1 }));
  points.forEach(([cx,cy],i) => {
    stars.append(svgNode('circle',{cx,cy,r:13,fill:'#e1fda2',opacity:.045}));
    const star = svgNode('circle',{cx,cy,r:i===points.length-1?6:3.5,fill:i===points.length-1?'url(#planet-gradient)':'#d7eab8'});
    const title = svgNode('title',{}); title.textContent = `${formatDate(moments[i].createdAt)}: ${moments[i].action}`;
    star.append(title); stars.append(star);
  });
  $('#universe-caption').hidden = moments.length > 0;
  $('#latest-moment').hidden = !moments.length;
  if (moments.length) $('#latest-moment').textContent = `${state.evidence.length} ${state.evidence.length === 1 ? 'moment':'moments'} of courage. Most recent: ${state.evidence[0].action}`;
  $('#constellation-svg').setAttribute('aria-label', moments.length ? `Your constellation: ${state.evidence.length} recorded moments. Showing the most recent ${moments.length}.` : 'Your constellation is waiting for its first moment');
}
function updateCollection() {
  $$('[data-saved-count]').forEach(el=>{ el.textContent=state.saved.length; });
  $$('[data-evidence-count]').forEach(el=>{ el.textContent=state.evidence.length; });
  updateSaveButton(); renderStorageStatus(); renderConstellation();
  if ($('#collection-dialog').open) { renderSaved(); renderEvidence(); }
}
$('#export-data').addEventListener('click', () => {
  downloadBlob(new Blob([store.exportData()], {type:'application/json'}),`in-collection-${new Date().toISOString().slice(0,10)}.json`);
  announce('Your collection backup is ready. Keep it somewhere private.');
});
function askConfirmation(title,description,label,action) {
  $('#confirm-title').textContent=title; $('#confirm-description').textContent=description; $('#confirm-clear').textContent=label;
  openDialog('#confirm-dialog'); confirmAction=action;
}
$('#confirm-clear').addEventListener('click', () => { const action=confirmAction; confirmAction=undefined; $('#confirm-dialog').close(); action?.(); });
$('#import-data').addEventListener('change', async event => {
  const file=event.target.files?.[0]; event.target.value=''; if (!file) return;
  if (file.size > STORAGE_LIMITS.importBytes) { announce('Choose an in backup smaller than 2 MB.',8000); return; }
  let raw;
  try { raw=await file.text(); } catch { announce('This backup could not be read.',8000); return; }
  const validation=createStore(null).importData(raw);
  if (!validation.ok) { announce(validation.error,8000); return; }
  askConfirmation('Bring this collection in?',`This replaces your current ${state.saved.length} saved sparks and ${state.evidence.length} moments, including preferences, with ${validation.state.saved.length} saved sparks and ${validation.state.evidence.length} moments from this backup. Export first if you want to keep both.`,'Replace collection',()=>{
    if (accept(store.importData(raw),'Your collection is here. Welcome back.')) { syncSettings(); generate(false); openCollection('saved'); }
  });
});
$('#clear-data').addEventListener('click',()=>askConfirmation('Clear your collection?','This removes saved sparks, moments, and preferences from this browser. You can export a backup first.','Clear my data',()=>{
  if (accept(store.clear(),'Your collection has been cleared. A fresh page awaits.')) { ambience.stop(); renderSound(); recentIds=[]; syncSettings(); generate(false); }
}));

function renderSound() {
  $('#sound-toggle').setAttribute('aria-pressed',String(ambience.enabled));
  $('#sound-toggle').setAttribute('aria-label',`Turn ambient sound ${ambience.enabled?'off':'on'}`);
  $('#sound-toggle use').setAttribute('href',`#i-${ambience.enabled?'sound':'mute'}`);
}
$('#sound-toggle').addEventListener('click',async()=>{
  const button=$('#sound-toggle'); button.disabled=true;
  try {
    if (ambience.enabled) { ambience.stop(); announce('A little quiet. Sound is off.'); }
    else { await ambience.start(); announce('Ambient sound is on. A quiet room for your thoughts.'); }
    // Never auto-play on a subsequent visit, even if a backup contains sound:true.
    saveSettings({sound:false});
  } catch(error) { announce(error.message,8000); }
  finally { renderSound(); button.disabled=false; }
});
document.addEventListener('visibilitychange',()=>{ ambience.visibility(document.hidden).catch(()=>{ ambience.stop(); renderSound(); }); });
$('#motion-toggle').addEventListener('click',()=>{
  if (reducedMotion.matches) { announce('Motion is paused to respect your device’s reduced-motion setting.'); return; }
  saveSettings({motion:!state.settings.motion}); applyMotion();
});
reducedMotion.addEventListener('change',applyMotion);
window.addEventListener('storage',event=>{
  if (event.key!==STORAGE_KEY && event.key!==null) return;
  if (typeof store.refresh!=='function') return;
  const result=store.refresh();
  if (result.ok) {
    const prior=state.settings;
    state=result.state; syncSettings(); updateCollection();
    if (prior.path!==state.settings.path) generate(false);
    else if (prior.tone!==state.settings.tone || prior.energy!==state.settings.energy) renderSpark(retuneSpark(currentSpark,state.settings));
  }
  else if (result.error) announce(result.error,8000);
});
syncSettings(); generate(false); updateCollection(); renderSound();
if (store.status().error) announce(store.status().error,12000);
if ('serviceWorker' in navigator && location.protocol==='https:' && document.documentElement.dataset.build==='production') {
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{scope:new URL('../',import.meta.url).pathname}).catch(()=>{
      // The development server intentionally has no worker; online use still works.
    });
  });
}
