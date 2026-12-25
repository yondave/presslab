import './style.css';
import * as THREE from 'three';
import { STUDIO_THEMES } from './themes.js';
import { StudioScene } from './studioScene.js';
import { Keyboard3D } from './keyboard3d.js';
import { Words3D } from './words3d.js';
import { getWordBatch, getParagraph, resetCustomCursor, WORD_DECKS } from './words.js';
import { soundEngine } from './sound.js';
import { renderSpeedChart, renderAccuracyChart } from './charts.js';
import { coachEngine } from './coach.js';

const STORAGE_KEY = 'typestudio_settings_v1';

const DEFAULT_SETTINGS = {
  theme: 'daylight',
  wordCount: 1,
  mode: 'flow', // 'flow' | 'paragraph' | '15' | '30' | '60'
  teachMode: false, // independent toggle: works with 1W/2W/3W/Para/Timed
  deck: 'common', // 'common' | 'studio' | 'code' | 'custom'
  customText: '',
  sound: 'thock',
  tilt: 28,
  showHint: true,
  parallax: true
};

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { ...DEFAULT_SETTINGS, ...saved };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

function isTimedMode(mode) {
  return mode === '15' || mode === '30' || mode === '60';
}

// App State
const settings = loadSettings();
soundEngine.setProfile(settings.sound);

const canvas = document.getElementById('scene-canvas');
const themeObj = STUDIO_THEMES[settings.theme] || STUDIO_THEMES.daylight;
document.body.dataset.theme = themeObj.name;

const studio = new StudioScene(canvas, themeObj);
studio.setParallax(settings.parallax);

const keyboard = new Keyboard3D(themeObj);
keyboard.group.position.set(0, -1.75, 1.45);
keyboard.applyTilt(settings.tilt);
keyboard.setShowHints(settings.showHint);
studio.scene.add(keyboard.group);

const words3d = new Words3D(themeObj);
words3d.group.position.set(0, 1.68, -1.2);
studio.scene.add(words3d.group);

// Typing Session State
const session = {
  batchWords: [],
  targetText: '',
  cursorIndex: 0,
  paragraphWords: [],
  paragraphOffset: 0,
  startedAt: null,
  timerInterval: null,
  sampleInterval: null,
  timeLeft: 0,
  isFinished: false,
  pausedAt: null,
  correctChars: 0,
  errorChars: 0,
  totalKeystrokes: 0,
  wordsCompleted: 0,
  pendingReset: false,
  samples: [],
  errorsInBucket: 0,
  missedKeys: new Map()
};

// DOM Elements
const elWpm = document.getElementById('stat-wpm');
const elAcc = document.getElementById('stat-acc');
const elWords = document.getElementById('stat-words');
const elTime = document.getElementById('stat-time');
const elTimerStat = document.getElementById('timer-stat');
const elTimerDivider = document.getElementById('timer-divider');
const elHintChip = document.getElementById('hint-chip');
const elShiftIndicator = document.getElementById('shift-indicator');

const elParaStrip = document.getElementById('paragraph-strip');
const elParaLabel = document.getElementById('para-progress-label');
const elParaPct = document.getElementById('para-progress-pct');
const elParaBarFill = document.getElementById('para-bar-fill');
const elParaPreview = document.getElementById('para-preview');

const elCoachStrip = document.getElementById('coach-strip');
const elCoachStatus = document.getElementById('coach-status');
const elCoachKeys = document.getElementById('coach-keys');
const elBtnResetCoach = document.getElementById('btn-reset-coach');

const elBtnQuickPara = document.getElementById('btn-quick-para');
const elBtnQuickTeach = document.getElementById('btn-quick-teach');
const elBtnFinish = document.getElementById('btn-finish');
const elSettingsPanel = document.getElementById('settings-panel');
const elBtnSettings = document.getElementById('btn-settings');
const elBtnCloseSettings = document.getElementById('btn-close-settings');
const elBtnTheme = document.getElementById('btn-theme');
const elIconSun = document.getElementById('icon-sun');
const elIconMoon = document.getElementById('icon-moon');
const elBtnRestart = document.getElementById('btn-restart');

const elWordCountRange = document.getElementById('setting-word-count');
const elWordCountVal = document.getElementById('val-word-count');
const elTiltRange = document.getElementById('setting-tilt');
const elTiltVal = document.getElementById('val-tilt');
const elCustomText = document.getElementById('custom-text-input');
const elTeachToggle = document.getElementById('setting-teach');
const elHintToggle = document.getElementById('setting-hint');
const elParallaxToggle = document.getElementById('setting-parallax');

const elResultsModal = document.getElementById('results-modal');
const elSummaryKicker = document.getElementById('summary-kicker');
const elBtnCloseSummary = document.getElementById('btn-close-summary');
const elBtnKeepGoing = document.getElementById('btn-keep-going');
const elResWpm = document.getElementById('res-wpm');
const elResAcc = document.getElementById('res-acc');
const elResRaw = document.getElementById('res-raw');
const elResPeak = document.getElementById('res-peak');
const elResWords = document.getElementById('res-words');
const elResErrors = document.getElementById('res-errors');
const elResDuration = document.getElementById('res-duration');
const elChartSpeed = document.getElementById('chart-speed');
const elChartAcc = document.getElementById('chart-acc');
const elMissedKeysList = document.getElementById('missed-keys-list');
const elBtnRunAgain = document.getElementById('btn-run-again');

function computeMetrics(elapsedMs) {
  const safeMin = Math.max(0.015, elapsedMs / 60000);
  const wpm = Math.round((session.correctChars / 5) / safeMin);
  const rawWpm = Math.round((session.totalKeystrokes / 5) / safeMin);
  const attempts = session.correctChars + session.errorChars;
  const acc = attempts === 0 ? 100 : Math.round((session.correctChars / attempts) * 100);
  return { wpm, rawWpm, acc };
}

function syncUiFromSettings() {
  document.body.dataset.theme = settings.theme;
  const isDark = settings.theme === 'darkroom';
  elIconSun.toggleAttribute('hidden', isDark);
  elIconMoon.toggleAttribute('hidden', !isDark);

  const isPara = settings.mode === 'paragraph';
  const isTeach = Boolean(settings.teachMode);
  const isTimed = isTimedMode(settings.mode);

  document.body.classList.toggle('mode-paragraph', isPara);

  elWordCountRange.value = String(settings.wordCount);
  elWordCountVal.textContent = String(settings.wordCount);
  document.querySelectorAll('.quick-count .pill-btn[data-word-count]').forEach((btn) => {
    btn.classList.toggle('active', !isPara && Number(btn.dataset.wordCount) === settings.wordCount);
  });
  elBtnQuickPara.classList.toggle('active', isPara);
  elBtnQuickTeach.classList.toggle('active', isTeach);
  elBtnQuickTeach.setAttribute('aria-pressed', String(isTeach));
  elTeachToggle.checked = isTeach;

  document.querySelectorAll('#mode-selector button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === settings.mode);
  });

  document.querySelectorAll('#deck-selector button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.deck === settings.deck);
  });
  elCustomText.hidden = settings.deck !== 'custom';
  if (elCustomText.value !== settings.customText) {
    elCustomText.value = settings.customText;
  }

  document.querySelectorAll('#sound-selector button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sound === settings.sound);
  });

  elTiltRange.value = String(settings.tilt);
  elTiltVal.textContent = `${settings.tilt}°`;
  elHintToggle.checked = settings.showHint;
  elParallaxToggle.checked = settings.parallax;

  elTimerStat.hidden = !isTimed;
  elTimerDivider.hidden = !isTimed;
  if (isTimed && !session.startedAt) {
    elTime.textContent = `${settings.mode}s`;
  }

  elParaStrip.hidden = !isPara;
  elCoachStrip.hidden = !isTeach;
  if (isTeach) updateCoachUI();
  elBtnFinish.hidden = !session.startedAt || session.isFinished;
}

function getCurrentWord() {
  const before = session.targetText.slice(0, session.cursorIndex);
  const start = before.lastIndexOf(' ') + 1;
  const endRel = session.targetText.slice(start).indexOf(' ');
  const end = endRel === -1 ? session.targetText.length : start + endRel;
  return session.targetText.slice(start, end);
}

function updateCoachUI() {
  if (!settings.teachMode) {
    elCoachStrip.hidden = true;
    return;
  }
  elCoachStrip.hidden = false;
  const weakKeys = coachEngine.getWeakKeys(5);
  elCoachKeys.innerHTML = '';

  if (weakKeys.length === 0) {
    elCoachStatus.textContent = 'Warming up — keep typing to detect weak keys';
    return;
  }

  elCoachStatus.textContent = 'Drilling';
  weakKeys.forEach((item) => {
    const pill = document.createElement('span');
    pill.className = 'coach-key-pill';
    pill.textContent = item.char.toUpperCase() + ' ';
    const small = document.createElement('small');
    small.textContent = `${item.acc}%`;
    pill.appendChild(small);
    elCoachKeys.appendChild(pill);
  });
}

function updateParagraphProgressUI() {
  if (settings.mode !== 'paragraph') {
    elParaStrip.hidden = true;
    return;
  }
  elParaStrip.hidden = false;
  const total = Math.max(1, session.paragraphWords.length);
  const done = Math.min(total, session.wordsCompleted);
  const pct = Math.round((done / total) * 100);

  elParaLabel.textContent = `${done} / ${total} words`;
  elParaPct.textContent = `${pct}%`;
  elParaBarFill.style.width = `${pct}%`;

  const upcomingStart = session.paragraphOffset + session.batchWords.length;
  const upcoming = session.paragraphWords.slice(upcomingStart, upcomingStart + 12).join(' ');
  elParaPreview.textContent = upcoming ? `Next: ${upcoming}${upcomingStart + 12 < total ? '…' : ''}` : 'Final phrase — finish strong!';
}

function loadParagraphIfNeeded() {
  if (settings.teachMode && coachEngine.getWeakKeys(5).length > 0) {
    const extraPool = WORD_DECKS[settings.deck] || [];
    const full = coachEngine.getAdaptiveParagraph(30, extraPool);
    session.paragraphWords = full.split(' ').filter(Boolean);
    session.paragraphOffset = 0;
    return;
  }
  const full = getParagraph(settings.deck, settings.customText);
  session.paragraphWords = full.split(' ').filter(Boolean);
  session.paragraphOffset = 0;
}

function loadNextBatch() {
  if (settings.mode === 'paragraph') {
    if (session.paragraphWords.length === 0) {
      loadParagraphIfNeeded();
    }
    const chunkSize = Math.max(2, Math.min(4, settings.wordCount === 1 ? 3 : settings.wordCount));
    const slice = session.paragraphWords.slice(session.paragraphOffset, session.paragraphOffset + chunkSize);
    if (slice.length === 0) {
      finishSession('Paragraph complete', false);
      return;
    }
    session.batchWords = slice;
    session.targetText = slice.join(' ');
    session.cursorIndex = 0;
    words3d.setText(session.targetText, 0);
    updateParagraphProgressUI();
    updateTargetHint();
    return;
  }

  if (settings.teachMode) {
    const extraPool = WORD_DECKS[settings.deck] || [];
    session.batchWords = coachEngine.getAdaptiveBatch(settings.wordCount, extraPool);
    session.targetText = session.batchWords.join(' ');
    session.cursorIndex = 0;
    words3d.setText(session.targetText, 0);
    updateCoachUI();
    updateTargetHint();
    return;
  }

  session.batchWords = getWordBatch(settings.deck, settings.wordCount, settings.customText);
  session.targetText = session.batchWords.join(' ');
  session.cursorIndex = 0;
  words3d.setText(session.targetText, 0);
  updateTargetHint();
}

function updateTargetHint() {
  const nextChar = session.targetText[session.cursorIndex];
  const needsShift = keyboard.setTargetChar(nextChar);
  elShiftIndicator.toggleAttribute('hidden', !(settings.showHint && needsShift));
}

function updateStatsUI() {
  let wpm = 0;
  let acc = 100;
  if (session.startedAt) {
    const endTime = session.pausedAt || performance.now();
    const m = computeMetrics(endTime - session.startedAt);
    wpm = m.wpm;
    acc = m.acc;
  }

  elWpm.textContent = String(wpm);
  elAcc.textContent = `${acc}%`;
  elWords.textContent = String(session.wordsCompleted);

  if (isTimedMode(settings.mode)) {
    elTime.textContent = `${Math.max(0, session.timeLeft)}s`;
  }

  if (settings.mode === 'paragraph') {
    updateParagraphProgressUI();
  }
}

function recordTelemetrySample(force = false) {
  if (!session.startedAt) return;
  const elapsedSec = (performance.now() - session.startedAt) / 1000;
  if (!force && elapsedSec < 0.4) return;

  const { wpm, rawWpm, acc } = computeMetrics(elapsedSec * 1000);
  session.samples.push({
    t: elapsedSec,
    wpm,
    rawWpm,
    acc,
    errorsInBucket: session.errorsInBucket
  });
  session.errorsInBucket = 0;
}

function stopIntervals() {
  if (session.timerInterval) {
    clearInterval(session.timerInterval);
    session.timerInterval = null;
  }
  if (session.sampleInterval) {
    clearInterval(session.sampleInterval);
    session.sampleInterval = null;
  }
}

function startTimerIfNeeded() {
  if (session.startedAt) return;
  session.startedAt = performance.now();
  session.pausedAt = null;
  elHintChip.classList.add('dimmed');
  elBtnFinish.hidden = false;

  // Baseline starting sample so even quick runs plot smoothly
  session.samples = [{ t: 0, wpm: 0, rawWpm: 0, acc: 100, errorsInBucket: 0 }];
  session.errorsInBucket = 0;

  session.sampleInterval = setInterval(() => {
    if (!session.isFinished && session.startedAt) {
      recordTelemetrySample(false);
    }
  }, 850);

  if (isTimedMode(settings.mode)) {
    session.timeLeft = Number(settings.mode);
    updateStatsUI();
    session.timerInterval = setInterval(() => {
      session.timeLeft -= 1;
      updateStatsUI();
      if (session.timeLeft <= 0) {
        finishSession(`${settings.mode}s session complete`, false);
      }
    }, 1000);
  }
}

function renderMissedKeys() {
  const entries = Array.from(session.missedKeys.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  if (entries.length === 0) {
    elMissedKeysList.innerHTML = '<span class="clean-badge">Clean run — zero misses!</span>';
    return;
  }

  elMissedKeysList.innerHTML = '';
  entries.forEach(([ch, count]) => {
    const pill = document.createElement('span');
    pill.className = 'missed-key-pill';
    const label = ch === ' ' ? 'SPACE' : ch.toUpperCase();
    pill.textContent = label + ' ';
    const small = document.createElement('small');
    small.textContent = `×${count}`;
    pill.appendChild(small);
    elMissedKeysList.appendChild(pill);
  });
}

function redrawSummaryCharts() {
  if (elResultsModal.hidden) return;
  renderSpeedChart(elChartSpeed, session.samples);
  renderAccuracyChart(elChartAcc, session.samples);
}

function finishSession(reasonLabel = 'Session summary', allowKeepGoing = true) {
  if (session.isFinished) return;
  const elapsedMs = session.startedAt
    ? isTimedMode(settings.mode) && !allowKeepGoing
      ? Number(settings.mode) * 1000
      : performance.now() - session.startedAt
    : 0;

  if (session.startedAt) {
    recordTelemetrySample(true);
  }

  session.isFinished = true;
  session.pausedAt = performance.now();
  stopIntervals();
  elBtnFinish.hidden = true;

  const { wpm, rawWpm, acc } = computeMetrics(elapsedMs);
  const peakWpm = Math.max(wpm, ...session.samples.map((s) => s.wpm || 0));
  const durationSec = Math.max(0, Math.round(elapsedMs / 1000));

  elSummaryKicker.textContent = reasonLabel;
  elResWpm.textContent = String(wpm);
  elResAcc.textContent = `${acc}%`;
  elResRaw.textContent = String(rawWpm);
  elResPeak.textContent = String(peakWpm);
  elResWords.textContent = String(session.wordsCompleted);
  elResErrors.textContent = String(session.errorChars);
  elResDuration.textContent = `${durationSec}s`;

  const canResume = allowKeepGoing && (settings.mode === 'flow' || settings.mode === 'paragraph');
  elBtnKeepGoing.hidden = !canResume;
  elBtnRunAgain.textContent = settings.mode === 'paragraph' ? 'New Paragraph' : 'New Session';

  renderMissedKeys();
  elResultsModal.hidden = false;

  // Render HiDPI charts on next frame so modal layout dimensions are settled
  requestAnimationFrame(() => redrawSummaryCharts());
}

function resumeSession() {
  if (!session.isFinished || !session.pausedAt) {
    elResultsModal.hidden = true;
    return;
  }
  const pausedDuration = performance.now() - session.pausedAt;
  if (session.startedAt) {
    session.startedAt += pausedDuration;
  }
  session.pausedAt = null;
  session.isFinished = false;
  elResultsModal.hidden = true;
  elBtnFinish.hidden = !session.startedAt;

  session.sampleInterval = setInterval(() => {
    if (!session.isFinished && session.startedAt) {
      recordTelemetrySample(false);
    }
  }, 850);
}

function restartSession() {
  stopIntervals();
  session.startedAt = null;
  session.pausedAt = null;
  session.timeLeft = isTimedMode(settings.mode) ? Number(settings.mode) : 0;
  session.isFinished = false;
  session.correctChars = 0;
  session.errorChars = 0;
  session.totalKeystrokes = 0;
  session.wordsCompleted = 0;
  session.pendingReset = false;
  session.samples = [];
  session.errorsInBucket = 0;
  session.missedKeys.clear();
  session.paragraphWords = [];
  session.paragraphOffset = 0;

  resetCustomCursor();
  elHintChip.classList.remove('dimmed');
  elResultsModal.hidden = true;
  elBtnFinish.hidden = true;

  if (settings.mode === 'paragraph') {
    loadParagraphIfNeeded();
  }
  loadNextBatch();
  updateStatsUI();
}

function handleCharacterInput(char, code) {
  if (session.isFinished || session.pendingReset) return;

  startTimerIfNeeded();
  session.totalKeystrokes += 1;

  const expected = session.targetText[session.cursorIndex];
  const isCorrect = char === expected;

  if (isCorrect) {
    session.correctChars += 1;
    coachEngine.recordHit(expected);
    words3d.markChar(session.cursorIndex, 'correct');
    keyboard.triggerKeyDown(code, 'correct');
    soundEngine.playKey({ isCorrect: true, isSpace: char === ' ' });

    if (char === ' ') {
      session.wordsCompleted += 1;
      const justFinished = session.targetText.slice(0, session.cursorIndex).split(' ').pop();
      coachEngine.recordWordSuccess(justFinished);
    }

    session.cursorIndex += 1;
    if (session.cursorIndex >= session.targetText.length) {
      session.wordsCompleted += 1;
      session.batchWords.forEach((w) => coachEngine.recordWordSuccess(w));
      session.pendingReset = true;
      soundEngine.playBatchComplete();
      updateTargetHint();
      updateStatsUI();
      if (settings.teachMode) updateCoachUI();

      if (settings.mode === 'paragraph') {
        session.paragraphOffset += session.batchWords.length;
        if (session.paragraphOffset >= session.paragraphWords.length) {
          session.pendingReset = false;
          finishSession('Paragraph complete', false);
          return;
        }
      }

      // Snappy batch advance
      setTimeout(() => {
        if (!session.isFinished) {
          session.pendingReset = false;
          loadNextBatch();
        }
      }, 55);
      return;
    }

    words3d.setActiveIndex(session.cursorIndex);
    updateTargetHint();
    if (settings.teachMode) updateCoachUI();
  } else {
    session.errorChars += 1;
    session.errorsInBucket += 1;
    const prevMiss = session.missedKeys.get(expected) || 0;
    session.missedKeys.set(expected, prevMiss + 1);
    coachEngine.recordMiss(expected, getCurrentWord());

    words3d.markChar(session.cursorIndex, 'wrong');
    keyboard.triggerKeyDown(code, 'wrong');
    soundEngine.playKey({ isCorrect: false, isSpace: char === ' ' });
    if (settings.teachMode) updateCoachUI();
  }

  updateStatsUI();
}

function isEditingCustomText(target) {
  return target === elCustomText || (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT'));
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!elSettingsPanel.hidden) {
      toggleSettings(false);
    } else if (!elResultsModal.hidden && !elBtnKeepGoing.hidden) {
      resumeSession();
    }
    return;
  }

  if (isEditingCustomText(e.target)) return;

  if (e.key === 'Tab') {
    e.preventDefault();
    keyboard.pulseKey('Tab', 'neutral');
    restartSession();
    return;
  }

  if (e.metaKey || e.ctrlKey || e.altKey) {
    keyboard.triggerKeyDown(e.code, 'neutral');
    return;
  }

  if (e.key === 'Backspace') {
    e.preventDefault();
    keyboard.triggerKeyDown(e.code, 'neutral');
    if (!session.isFinished && session.cursorIndex > 0) {
      soundEngine.playKey({ isCorrect: true, isSpace: false });
      const prevChar = session.targetText[session.cursorIndex - 1];
      if (prevChar === ' ' && session.wordsCompleted > 0) {
        session.wordsCompleted -= 1;
      }
      session.cursorIndex -= 1;
      words3d.setActiveIndex(session.cursorIndex);
      updateTargetHint();
      updateStatsUI();
    }
    return;
  }

  if (e.key === 'Shift' || e.key === 'CapsLock' || e.key === 'Enter') {
    keyboard.triggerKeyDown(e.code, 'neutral');
    if (e.key === 'Enter' && !elResultsModal.hidden) {
      restartSession();
    }
    return;
  }

  if (e.key.length === 1) {
    if (e.key === ' ') e.preventDefault();
    handleCharacterInput(e.key, e.code);
  }
});

window.addEventListener('keyup', (e) => {
  keyboard.triggerKeyUp(e.code);
});

window.addEventListener('blur', () => {
  keyboard.keys.forEach((_, code) => keyboard.triggerKeyUp(code));
});

window.addEventListener('resize', () => {
  redrawSummaryCharts();
});

// Allow clicking directly on the 3D keycaps
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();

canvas.addEventListener('pointerdown', (e) => {
  pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, studio.camera);
  const hits = raycaster.intersectObjects(keyboard.raycastMeshes, false);
  if (hits.length === 0) return;

  const code = hits[0].object.userData.keyCode;
  const entry = keyboard.keys.get(code);
  if (!entry) return;

  if (code === 'Tab') {
    keyboard.pulseKey(code, 'neutral');
    restartSession();
  } else if (entry.spec.char !== undefined) {
    const expected = session.targetText[session.cursorIndex];
    const ch =
      entry.spec.shiftChar && expected === entry.spec.shiftChar
        ? entry.spec.shiftChar
        : entry.spec.char;
    handleCharacterInput(ch, code);
    setTimeout(() => keyboard.triggerKeyUp(code), 85);
  } else {
    keyboard.pulseKey(code, 'neutral');
  }
});

// Settings Panel & Controls
function toggleSettings(forceOpen) {
  const open = forceOpen !== undefined ? forceOpen : elSettingsPanel.hidden;
  elSettingsPanel.hidden = !open;
  elBtnSettings.setAttribute('aria-expanded', String(open));
}

elBtnSettings.addEventListener('click', () => toggleSettings());
elBtnCloseSettings.addEventListener('click', () => toggleSettings(false));

elBtnTheme.addEventListener('click', () => {
  settings.theme = settings.theme === 'daylight' ? 'darkroom' : 'daylight';
  const nextTheme = STUDIO_THEMES[settings.theme];
  studio.applyTheme(nextTheme);
  keyboard.applyTheme(nextTheme);
  words3d.applyTheme(nextTheme);
  saveSettings(settings);
  syncUiFromSettings();
  redrawSummaryCharts();
});

elBtnFinish.addEventListener('click', () => {
  finishSession('Session summary', true);
});

elBtnCloseSummary.addEventListener('click', () => {
  if (!elBtnKeepGoing.hidden) {
    resumeSession();
  } else {
    restartSession();
  }
});

elBtnKeepGoing.addEventListener('click', resumeSession);
elBtnRestart.addEventListener('click', restartSession);
elBtnRunAgain.addEventListener('click', restartSession);

function setWordCount(count) {
  settings.wordCount = Math.max(1, Math.min(6, Number(count) || 1));
  if (settings.mode === 'paragraph') {
    settings.mode = 'flow';
  }
  saveSettings(settings);
  syncUiFromSettings();
  restartSession();
}

function toggleTeachMode(forceValue) {
  settings.teachMode = forceValue !== undefined ? Boolean(forceValue) : !settings.teachMode;
  saveSettings(settings);
  syncUiFromSettings();
  restartSession();
}

document.querySelectorAll('.quick-count .pill-btn[data-word-count]').forEach((btn) => {
  btn.addEventListener('click', () => setWordCount(btn.dataset.wordCount));
});

elBtnQuickPara.addEventListener('click', () => {
  settings.mode = 'paragraph';
  saveSettings(settings);
  syncUiFromSettings();
  restartSession();
});

elBtnQuickTeach.addEventListener('click', () => toggleTeachMode());

elTeachToggle.addEventListener('change', () => toggleTeachMode(elTeachToggle.checked));

elBtnResetCoach.addEventListener('click', () => {
  coachEngine.reset();
  updateCoachUI();
  if (settings.mode === 'paragraph') {
    loadParagraphIfNeeded();
  }
  loadNextBatch();
});

elWordCountRange.addEventListener('input', (e) => {
  settings.wordCount = Math.max(1, Math.min(6, Number(e.target.value) || 1));
  saveSettings(settings);
  syncUiFromSettings();
  restartSession();
});

document.querySelectorAll('#mode-selector button').forEach((btn) => {
  btn.addEventListener('click', () => {
    settings.mode = btn.dataset.mode;
    saveSettings(settings);
    syncUiFromSettings();
    restartSession();
  });
});

document.querySelectorAll('#deck-selector button').forEach((btn) => {
  btn.addEventListener('click', () => {
    settings.deck = btn.dataset.deck;
    saveSettings(settings);
    syncUiFromSettings();
    restartSession();
  });
});

elCustomText.addEventListener('input', () => {
  settings.customText = elCustomText.value;
  saveSettings(settings);
  if (settings.deck === 'custom') {
    restartSession();
  }
});

document.querySelectorAll('#sound-selector button').forEach((btn) => {
  btn.addEventListener('click', () => {
    settings.sound = btn.dataset.sound;
    soundEngine.setProfile(settings.sound);
    saveSettings(settings);
    syncUiFromSettings();
    soundEngine.playKey({ isCorrect: true });
  });
});

elTiltRange.addEventListener('input', (e) => {
  settings.tilt = Number(e.target.value);
  keyboard.applyTilt(settings.tilt);
  elTiltVal.textContent = `${settings.tilt}°`;
  saveSettings(settings);
});

elHintToggle.addEventListener('change', () => {
  settings.showHint = elHintToggle.checked;
  keyboard.setShowHints(settings.showHint);
  updateTargetHint();
  saveSettings(settings);
});

elParallaxToggle.addEventListener('change', () => {
  settings.parallax = elParallaxToggle.checked;
  studio.setParallax(settings.parallax);
  saveSettings(settings);
});

// Initialize & Animation Loop
syncUiFromSettings();
if (settings.mode === 'paragraph') {
  loadParagraphIfNeeded();
}
loadNextBatch();
updateStatsUI();

const clock = new THREE.Clock();
let wpmTick = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const elapsed = clock.elapsedTime;

  studio.update(dt);
  keyboard.update(dt, elapsed);
  words3d.update(dt, elapsed);
  studio.render();

  if (session.startedAt && !session.isFinished) {
    wpmTick += dt;
    if (wpmTick > 0.25) {
      wpmTick = 0;
      updateStatsUI();
    }
  }
}

animate();
