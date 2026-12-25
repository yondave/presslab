export const WORD_DECKS = {
  common: [
    'time', 'light', 'sound', 'focus', 'space', 'swift', 'craft', 'clear', 'press', 'flow',
    'spark', 'frame', 'depth', 'touch', 'clean', 'sharp', 'pulse', 'quiet', 'rhythm', 'grain',
    'craft', 'build', 'trace', 'shape', 'blend', 'angle', 'drift', 'reach', 'still', 'crisp',
    'bright', 'smooth', 'simple', 'steady', 'motion', 'signal', 'mirror', 'object', 'layer',
    'paper', 'steel', 'glass', 'stone', 'silver', 'shadow', 'studio', 'planet', 'window',
    'typing', 'letter', 'canvas', 'screen', 'future', 'method', 'system', 'moment', 'energy',
    'center', 'weight', 'accent', 'vector', 'bridge', 'garden', 'harbor', 'meadow', 'forest',
    'desert', 'breeze', 'winter', 'summer', 'spring', 'autumn', 'golden', 'cobalt', 'velvet',
    'cotton', 'timber', 'canvas', 'fabric', 'chrome', 'marble', 'carbon', 'copper', 'bronze',
    'stream', 'thread', 'origin', 'spirit', 'vision', 'wisdom', 'wonder', 'growth', 'change',
    'create', 'design', 'listen', 'answer', 'direct', 'master', 'finish', 'search', 'notice',
    'launch', 'select', 'toggle', 'render', 'polish', 'align', 'travel', 'wander', 'gather'
  ],
  studio: [
    'aperture', 'keycap', 'bevel', 'cyclorama', 'shadow', 'diffusion', 'specular', 'anodized',
    'aluminum', 'tactile', 'switches', 'backlight', 'exposure', 'contrast', 'ceramic', 'chamfer',
    'gradient', 'lighting', 'monolith', 'parallax', 'topology', 'wireframe', 'material', 'foundry',
    'typeface', 'kerning', 'baseline', 'editorial', 'minimal', 'balance', 'contour', 'drafting',
    'blueprint', 'prototype', 'precision', 'optics', 'reflector', 'softbox', 'silhouette', 'texture',
    'extrude', 'sculpted', 'graphite', 'obsidian', 'titanium', 'tungsten', 'daylight', 'ambient',
    'perspective', 'keyframe', 'damping', 'inertia', 'physics', 'velocity', 'cadence', 'artisan',
    'industrial', 'acoustic', 'resonance', 'keystroke', 'mechanical', 'actuation', 'spring'
  ],
  code: [
    'const', 'return', 'async', 'await', 'import', 'export', 'function', 'module', 'vector',
    'shader', 'matrix', 'buffer', 'render', 'camera', 'canvas', 'mesh', 'scene', 'light',
    'array', 'object', 'string', 'number', 'boolean', 'filter', 'reduce', 'promise', 'stream',
    'socket', 'window', 'event', 'target', 'layout', 'margin', 'radius', 'border', 'shadow',
    'opacity', 'syntax', 'binary', 'cursor', 'scroll', 'update', 'config', 'server', 'client',
    'build', 'deploy', 'branch', 'commit', 'debug', 'verify', 'schema', 'packet', 'router',
    'engine', 'frame', 'delta', 'clamp', 'lerp', 'scale', 'rotate', 'normal', 'vertex'
  ]
};

let customCursor = 0;

export function resetCustomCursor() {
  customCursor = 0;
}

export function getWordBatch(deckName, count, customText = '') {
  const safeCount = Math.max(1, Math.min(6, Number(count) || 1));

  if (deckName === 'custom') {
    const cleaned = customText
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean);

    if (cleaned.length > 0) {
      const batch = [];
      for (let i = 0; i < safeCount; i++) {
        batch.push(cleaned[customCursor % cleaned.length]);
        customCursor++;
      }
      return batch;
    }
  }

  const pool = WORD_DECKS[deckName] || WORD_DECKS.common;
  const batch = [];
  let prev = '';

  for (let i = 0; i < safeCount; i++) {
    let pick = pool[Math.floor(Math.random() * pool.length)];
    let guard = 0;
    while (pick === prev && guard < 6) {
      pick = pool[Math.floor(Math.random() * pool.length)];
      guard++;
    }
    batch.push(pick);
    prev = pick;
  }

  return batch;
}
export const PARAGRAPHS = {
  common: [
    'Light moves softly across the desk as each key settles back into place. Steady rhythm beats frantic speed every time you sit down to practice. Keep your shoulders relaxed, breathe evenly, and let accuracy carry your pace forward until every phrase feels effortless.',
    'Good craft hides inside small details that most people never stop to notice. When you slow down just enough to find your timing, errors fade away and clean bursts of speed arrive on their own. Focus on the next letter, stay calm, and finish the line smoothly.',
    'Every clear morning brings a quiet window to build better habits. Typing cleanly is less about rushing your fingers and more about trusting where each key lives beneath your hands. Once the pattern clicks, words flow straight from thought onto the screen.'
  ],
  studio: [
    'Inside a quiet photo studio, soft diffused light traces the bevel of every sculpted keycap. Matte aluminum holds subtle reflections along each chamfer while deep shadows anchor the chassis firmly to the cyclorama floor. Balance, contrast, and tactile weight shape the entire experience.',
    'Industrial designers obsess over how an object feels during the very first second of touch. From the gentle slant of the typing deck to the crisp snap of a mechanical switch, small physical choices transform a daily tool into something genuinely satisfying to use.',
    'Extruded letterforms float above the frame, catching warm tungsten highlights on one edge and cool fill light on the other. Clean spacing lets your eyes jump ahead effortlessly as each word locks into place with crisp timing and balanced rhythm.'
  ],
  code: [
    'Clean code reads like clear prose when every name describes its intent. Start by writing the simplest working path, measure how it behaves under real input, and remove friction wherever a loop feels sluggish. Small focused commits keep complex systems calm and easy to verify.',
    'Great user interfaces answer input faster than your eyes expect a change. Tight spring damping, predictable state transitions, and crisp visual feedback turn routine actions into fluid motion. Keep data flowing in one direction so debugging stays effortless as features grow.',
    'When optimizing a frame loop, eliminate hidden allocations before tuning shader math. Cache reusable geometry once at startup, update only the transforms that actually move, and profile on a real screen so every animation feels snappy and intentional.'
  ]
};

let lastParagraphIndex = -1;

export function getParagraph(deckName, customText = '') {
  if (deckName === 'custom') {
    const cleaned = customText.replace(/\s+/g, ' ').trim();
    if (cleaned.length > 0) {
      return cleaned;
    }
  }

  const list = PARAGRAPHS[deckName] || PARAGRAPHS.common;
  let idx = Math.floor(Math.random() * list.length);
  if (list.length > 1 && idx === lastParagraphIndex) {
    idx = (idx + 1) % list.length;
  }
  lastParagraphIndex = idx;
  return list[idx];
}
