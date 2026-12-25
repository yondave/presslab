import * as THREE from 'three';
import { STUDIO_THEMES } from './themes.js';
import { StudioScene } from './studioScene.js';
import { Keyboard3D } from './keyboard3d.js';
import { Words3D } from './words3d.js';
import { getWordBatch, resetCustomCursor } from './words.js';
import { soundEngine } from './sound.js';

const STORAGE_KEY = 'typestudio_settings_v1';

const DEFAULT_SETTINGS = {
  theme: 'daylight',
  wordCount: 1,
  mode: 'flow', // 'flow' | '15' | '30' | '60'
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
  startedAt: null,
  timerInterval: null,
  timeLeft: 0,
  isFinished: false,
  correctChars: 0,
  errorChars: 0,
  totalKeystrokes: 0,
  wordsCompleted: 0,
  pendingReset: false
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
const elHintToggle = document.getElementById('setting-hint');
const elParallaxToggle = document.getElementById('setting-parallax');

const elResultsModal = document.getElementById('results-modal');
const elResWpm = document.getElementById('res-wpm');
const elResAcc = document.getElementById('res-acc');
const elResWords = document.getElementById('res-words');
const elResKeys = document.getElementById('res-keys');
const elResErrors = document.getElementById('res-errors');
const elBtnRunAgain = document.getElementById('btn-run-again');

function syncUiFromSettings() {
  document.body.dataset.theme = settings.theme;
  const isDark = settings.theme === 'darkroom';
  elIconSun.toggleAttribute('hidden', isDark);
  elIconMoon.toggleAttribute('hidden', !isDark);

  elWordCountRange.value = String(settings.wordCount);
  elWordCountVal.textContent = String(settings.wordCount);
  document.querySelectorAll('.quick-count .pill-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.wordCount) === settings.wordCount);
  });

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

  const isTimed = settings.mode !== 'flow';
  elTimerStat.hidden = !isTimed;
  elTimerDivider.hidden = !isTimed;
  if (isTimed && !session.startedAt) {
    elTime.textContent = `${settings.mode}s`;
  }
}

function loadNextBatch() {
  session.batchWords = getWordBatch(settings.deck, settings.wordCount, settings.customText);
  session.targetText = session.batchWords.join(' ');
  session.cursorIndex = 0;
  words3d.setText(session.targetText, 0);
  updateTargetHint();
}

function updateTargetHint() {
  const nextChar = session.targetText[session.cursorIndex];
  const needsShift = keyboard.setTargetChar(nextChar);
  elShiftIndicator.hidden = !(settings.showHint && needsShift);
}

function updateStatsUI() {
  let wpm = 0;
  if (session.startedAt) {
    const elapsedMin = Math.max(0.015, (performance.now() - session.startedAt) / 60000);
    wpm = Math.round((session.correctChars / 5) / elapsedMin);
  }
  const attempts = session.correctChars + session.errorChars;
  const acc = attempts === 0 ? 100 : Math.round((session.correctChars / attempts) * 100);

  elWpm.textContent = String(wpm);
  elAcc.textContent = `${acc}%`;
  elWords.textContent = String(session.wordsCompleted);

  if (settings.mode !== 'flow') {
    elTime.textContent = `${Math.max(0, session.timeLeft)}s`;
  }
}

function startTimerIfNeeded() {
  if (session.startedAt) return;
  session.startedAt = performance.now();
  elHintChip.classList.add('dimmed');

  if (settings.mode !== 'flow') {
    session.timeLeft = Number(settings.mode);
    updateStatsUI();
    session.timerInterval = setInterval(() => {
      session.timeLeft -= 1;
      updateStatsUI();
      if (session.timeLeft <= 0) {
        finishSession();
      }
    }, 1000);
  }
}

function finishSession() {
  if (session.isFinished) return;
  session.isFinished = true;
  if (session.timerInterval) {
    clearInterval(session.timerInterval);
    session.timerInterval = null;
  }

  const elapsedMin = session.startedAt ? Math.max(0.05, Number(settings.mode) / 60) : 1;
  const wpm = Math.round((session.correctChars / 5) / elapsedMin);
  const attempts = session.correctChars + session.errorChars;
  const acc = attempts === 0 ? 100 : Math.round((session.correctChars / attempts) * 100);

  elResWpm.textContent = String(wpm);
  elResAcc.textContent = `${acc}%`;
  elResWords.textContent = String(session.wordsCompleted);
  elResKeys.textContent = String(session.totalKeystrokes);
  elResErrors.textContent = String(session.errorChars);
  elResultsModal.hidden = false;
}

function restartSession() {
  if (session.timerInterval) {
    clearInterval(session.timerInterval);
    session.timerInterval = null;
  }
  session.startedAt = null;
  session.timeLeft = settings.mode !== 'flow' ? Number(settings.mode) : 0;
  session.isFinished = false;
  session.correctChars = 0;
  session.errorChars = 0;
  session.totalKeystrokes = 0;
  session.wordsCompleted = 0;
  session.pendingReset = false;

  resetCustomCursor();
  elHintChip.classList.remove('dimmed');
  elResultsModal.hidden = true;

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
    words3d.markChar(session.cursorIndex, 'correct');
    keyboard.triggerKeyDown(code, 'correct');
    soundEngine.playKey({ isCorrect: true, isSpace: char === ' ' });

    // Track completed word when crossing space boundary
    if (char === ' ') {
      session.wordsCompleted += 1;
    }

    session.cursorIndex += 1;
    if (session.cursorIndex >= session.targetText.length) {
      session.wordsCompleted += 1;
      session.pendingReset = true;
      soundEngine.playBatchComplete();
      updateTargetHint();
      updateStatsUI();
      setTimeout(() => {
        if (!session.isFinished) {
          session.pendingReset = false;
          loadNextBatch();
        }
      }, 170);
      return;
    }

    words3d.setActiveIndex(session.cursorIndex);
    updateTargetHint();
  } else {
    session.errorChars += 1;
    words3d.markChar(session.cursorIndex, 'wrong');
    keyboard.triggerKeyDown(code, 'wrong');
    soundEngine.playKey({ isCorrect: false, isSpace: char === ' ' });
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
    setTimeout(() => keyboard.triggerKeyUp(code), 110);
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
});

elBtnRestart.addEventListener('click', restartSession);
elBtnRunAgain.addEventListener('click', restartSession);

function setWordCount(count) {
  settings.wordCount = Math.max(1, Math.min(6, Number(count) || 1));
  saveSettings(settings);
  syncUiFromSettings();
  if (!session.startedAt || session.cursorIndex === 0) {
    loadNextBatch();
  } else {
    restartSession();
  }
}

document.querySelectorAll('.quick-count .pill-btn').forEach((btn) => {
  btn.addEventListener('click', () => setWordCount(btn.dataset.wordCount));
});

elWordCountRange.addEventListener('input', (e) => {
  setWordCount(e.target.value);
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
    resetCustomCursor();
    loadNextBatch();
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
    if (wpmTick > 0.35) {
      wpmTick = 0;
      updateStatsUI();
    }
  }
}

animate();
