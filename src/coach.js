const COACH_STORAGE_KEY = 'typestudio_coach_v1';

// Balanced everyday vocabulary ensuring strong multi-hit coverage for every letter a-z
const COACH_WORDS = [
  'about', 'above', 'accent', 'across', 'action', 'adjust', 'afford', 'agenda', 'always', 'anchor',
  'angle', 'animal', 'answer', 'appear', 'apples', 'around', 'artist', 'aspect', 'attach', 'author',
  'back', 'badge', 'baker', 'balance', 'bamboo', 'banana', 'banner', 'barber', 'basket', 'battle',
  'beacon', 'became', 'before', 'behave', 'behind', 'belief', 'better', 'beyond', 'binary', 'bitter',
  'blank', 'blend', 'blocks', 'bloom', 'board', 'bonus', 'border', 'bottle', 'bounce', 'branch',
  'brave', 'bread', 'breeze', 'bridge', 'bright', 'broken', 'bronze', 'browse', 'bubble', 'bucket',
  'budget', 'buffer', 'build', 'bundle', 'butter', 'button', 'bypass',
  'cabin', 'cable', 'cache', 'cadence', 'calmly', 'camera', 'camp', 'candle', 'canvas', 'carbon',
  'career', 'carpet', 'carry', 'castle', 'casual', 'catch', 'center', 'ceramic', 'chair', 'chalk',
  'chance', 'change', 'charge', 'chart', 'check', 'cherry', 'choice', 'choose', 'chrome', 'circle',
  'civic', 'claim', 'classic', 'clean', 'clear', 'click', 'client', 'climb', 'clock', 'close',
  'cloud', 'coach', 'cobalt', 'coffee', 'column', 'combo', 'comfort', 'commit', 'common', 'compact',
  'concept', 'config', 'connect', 'contact', 'cookie', 'copper', 'corner', 'cosmic', 'cotton', 'count',
  'cover', 'craft', 'crisp', 'crown', 'crystal', 'custom', 'cycle',
  'daily', 'damage', 'dance', 'darker', 'dashed', 'decade', 'decide', 'decode', 'deeply', 'define',
  'degree', 'delay', 'delta', 'demand', 'depend', 'deploy', 'depth', 'desert', 'design', 'detail',
  'device', 'dialog', 'direct', 'divide', 'doctor', 'dollar', 'domain', 'double', 'draft', 'dragon',
  'drawer', 'dream', 'drift', 'driver', 'during', 'dynamic',
  'eager', 'early', 'earth', 'easily', 'echo', 'editor', 'effect', 'effort', 'elbow', 'element',
  'ember', 'empty', 'enable', 'encode', 'endless', 'energy', 'engage', 'engine', 'enjoy', 'enough',
  'ensure', 'entire', 'entry', 'equal', 'erase', 'error', 'escape', 'estate', 'event', 'every',
  'exact', 'exceed', 'except', 'excite', 'exist', 'expand', 'expect', 'expert', 'export', 'extra',
  'fabric', 'factor', 'fairly', 'family', 'famous', 'faster', 'fault', 'favor', 'feature', 'fellow',
  'fender', 'fiber', 'field', 'fifth', 'figure', 'filter', 'final', 'finger', 'finish', 'first',
  'fixed', 'flame', 'flash', 'flavor', 'flight', 'float', 'floor', 'flower', 'fluid', 'flush',
  'focus', 'folder', 'follow', 'force', 'forest', 'forget', 'format', 'former', 'found', 'frame',
  'fresh', 'friend', 'front', 'frozen', 'future',
  'gadget', 'galaxy', 'gallery', 'gaming', 'garage', 'garden', 'gather', 'gauge', 'gears', 'gentle',
  'ghost', 'giant', 'gifted', 'ginger', 'given', 'giving', 'glacier', 'glance', 'glass', 'glide',
  'glimpse', 'global', 'glossy', 'glowing', 'golden', 'gospel', 'govern', 'grace', 'grade', 'grain',
  'grand', 'grant', 'graph', 'grasp', 'grass', 'gravity', 'great', 'green', 'greet', 'grew',
  'grid', 'grind', 'groove', 'ground', 'group', 'growth', 'guard', 'guess', 'guest', 'guide',
  'guitar', 'gully',
  'habit', 'handle', 'happen', 'harbor', 'hardly', 'harvest', 'hazard', 'health', 'heart', 'heavy',
  'height', 'hello', 'helper', 'hidden', 'higher', 'hollow', 'honest', 'horizon', 'hover', 'human',
  'humble', 'hunger', 'hybrid',
  'iconic', 'ideal', 'ignore', 'image', 'impact', 'import', 'improve', 'index', 'indigo', 'indoor',
  'inner', 'input', 'insert', 'inside', 'inspire', 'intent', 'invent', 'invest', 'invite', 'island',
  'jacket', 'jagged', 'jargon', 'jazzy', 'jersey', 'jigsaw', 'jingle', 'jogging', 'joined', 'joking',
  'jolly', 'journal', 'journey', 'joyful', 'judge', 'juggle', 'juice', 'jumble', 'jumped', 'junior',
  'justly',
  'keeper', 'kernel', 'kettle', 'keycap', 'keypad', 'kick', 'kidney', 'kindly', 'king', 'kitchen',
  'kitten', 'knack', 'knight', 'knock', 'known',
  'label', 'ladder', 'lagoons', 'landing', 'lantern', 'laptop', 'larger', 'lastly', 'latest', 'laugh',
  'launch', 'layer', 'layout', 'leader', 'league', 'learn', 'legacy', 'legend', 'lemon', 'length',
  'lesson', 'letter', 'level', 'lever', 'library', 'light', 'likely', 'limit', 'linen', 'liquid',
  'listen', 'little', 'lively', 'living', 'local', 'locked', 'logic', 'longer', 'lookup', 'lovely',
  'lumber', 'luxury',
  'magic', 'magnet', 'mainly', 'major', 'maker', 'manage', 'manner', 'manual', 'marble', 'margin',
  'market', 'master', 'match', 'matrix', 'matter', 'meadow', 'measure', 'medium', 'melody', 'member',
  'memory', 'mental', 'mentor', 'merely', 'message', 'metal', 'method', 'metric', 'middle', 'mighty',
  'minimal', 'minute', 'mirror', 'mobile', 'model', 'modern', 'modify', 'module', 'moment', 'money',
  'motion', 'motor', 'mount', 'mouse', 'moving', 'muscle', 'museum', 'music', 'mutual', 'mystic',
  'narrow', 'nation', 'native', 'nature', 'nearby', 'nearly', 'needle', 'nested', 'network', 'neutral',
  'newest', 'nickel', 'nights', 'nimble', 'nobody', 'normal', 'notice', 'notion', 'novel', 'number',
  'object', 'obtain', 'ocean', 'office', 'offset', 'online', 'opened', 'optics', 'option', 'orange',
  'orbit', 'order', 'origin', 'other', 'output', 'oxygen',
  'packet', 'paddle', 'page', 'painted', 'palace', 'panel', 'paper', 'parade', 'parcel', 'parent',
  'park', 'partly', 'party', 'pascal', 'passed', 'patch', 'patent', 'paths', 'pause', 'peach',
  'pebble', 'pencil', 'people', 'pepper', 'perfect', 'period', 'permit', 'person', 'petal', 'phase',
  'phone', 'photo', 'phrase', 'picker', 'pickup', 'picture', 'piece', 'pillow', 'pilot', 'pinch',
  'pivot', 'pixel', 'place', 'planet', 'plant', 'plate', 'player', 'please', 'pledge', 'plenty',
  'pocket', 'poetry', 'point', 'polish', 'portal', 'poster', 'potato', 'potter', 'pound', 'powder',
  'power', 'praise', 'prefix', 'prefer', 'press', 'pretty', 'price', 'pride', 'prime', 'print',
  'prism', 'prize', 'probe', 'profit', 'prompt', 'proper', 'proton', 'proud', 'prove', 'public',
  'pulse', 'pump', 'punch', 'purple', 'puzzle',
  'quaint', 'quality', 'quarry', 'quartz', 'queen', 'quench', 'query', 'quest', 'queue', 'quick',
  'quiet', 'quilt', 'quirk', 'quite', 'quota', 'quote',
  'rabbit', 'radial', 'radio', 'radius', 'random', 'range', 'rapid', 'rarely', 'ratio', 'reach',
  'reader', 'ready', 'reason', 'reboot', 'recall', 'recent', 'record', 'reduce', 'reform', 'refuse',
  'regard', 'region', 'reject', 'relate', 'relief', 'reload', 'remain', 'remark', 'remote', 'remove',
  'render', 'repair', 'repeat', 'replay', 'report', 'rescue', 'reset', 'resist', 'result', 'retail',
  'retain', 'return', 'reveal', 'review', 'reward', 'rhythm', 'ribbon', 'ridge', 'right', 'ripple',
  'rising', 'river', 'robust', 'rocket', 'rolling', 'router', 'rubber', 'runway', 'rustic',
  'sacred', 'saddle', 'safely', 'salary', 'salmon', 'sample', 'sandbox', 'saturn', 'saving', 'scale',
  'scatter', 'scene', 'schema', 'school', 'screen', 'script', 'scroll', 'search', 'season', 'second',
  'secret', 'sector', 'secure', 'select', 'seller', 'senior', 'sense', 'sensor', 'series', 'server',
  'settle', 'shadow', 'shape', 'shared', 'sharp', 'sheet', 'shell', 'shield', 'shift', 'shine',
  'short', 'should', 'shower', 'shutter', 'signal', 'silent', 'silver', 'simple', 'single', 'sister',
  'sketch', 'skill', 'slate', 'sleeve', 'slide', 'slight', 'slowly', 'smooth', 'snappy', 'socket',
  'softly', 'solid', 'solved', 'sooner', 'sound', 'source', 'space', 'spark', 'speak', 'speed',
  'spell', 'sphere', 'spiral', 'spirit', 'splash', 'split', 'spoke', 'spoken', 'spring', 'square',
  'stable', 'stack', 'staff', 'stage', 'stand', 'start', 'state', 'static', 'status', 'steady',
  'steel', 'steeper', 'stick', 'still', 'stone', 'store', 'story', 'stream', 'street', 'stress',
  'stride', 'strike', 'string', 'stroke', 'strong', 'studio', 'study', 'style', 'submit', 'subtle',
  'sudden', 'sugar', 'summer', 'summit', 'sunset', 'supply', 'surely', 'survey', 'switch', 'symbol',
  'syntax', 'system',
  'table', 'tablet', 'tackle', 'tactile', 'talent', 'target', 'taste', 'taught', 'temple', 'tender',
  'tennis', 'tested', 'texture', 'thanks', 'theme', 'theory', 'thick', 'thing', 'think', 'third',
  'thread', 'thrive', 'throat', 'through', 'thrown', 'thrust', 'ticket', 'tight', 'timber', 'timing',
  'tingle', 'tinted', 'title', 'toggle', 'token', 'tomato', 'tongue', 'topic', 'torch', 'total',
  'touch', 'tough', 'toward', 'tower', 'trace', 'track', 'trade', 'trail', 'train', 'traits',
  'travel', 'treat', 'trend', 'trial', 'trick', 'tried', 'triple', 'trophy', 'truck', 'trust',
  'truth', 'tunnel', 'turbo', 'turning', 'tutor', 'twelve', 'twenty', 'twist', 'typing',
  'unable', 'unfold', 'unique', 'united', 'unlock', 'unpack', 'update', 'upload', 'upper', 'uptime',
  'urban', 'urgent', 'useful', 'usual',
  'vacant', 'valley', 'value', 'valve', 'vanish', 'vapor', 'variety', 'varying', 'vector', 'velvet',
  'vendor', 'venture', 'verify', 'version', 'vertex', 'vessel', 'vibrant', 'victory', 'video', 'viewer',
  'village', 'vintage', 'violet', 'virtual', 'virtue', 'vision', 'visit', 'visual', 'vivid', 'vocal',
  'voice', 'volume', 'voting', 'voyage',
  'wafer', 'wagon', 'waited', 'walker', 'wallet', 'wander', 'wanted', 'warmth', 'washer', 'watch',
  'water', 'wealth', 'weapon', 'weekly', 'weight', 'welcome', 'western', 'wharf', 'wheel', 'where',
  'while', 'whisper', 'white', 'whole', 'widely', 'widget', 'width', 'willow', 'window', 'winner',
  'winter', 'wired', 'wisdom', 'wished', 'within', 'wizard', 'wobbly', 'wonder', 'wooden', 'worker',
  'world', 'worry', 'worth', 'worthy', 'would', 'woven', 'wrench', 'writer',
  'xylem', 'xylophone',
  'yacht', 'yearly', 'yellow', 'yield', 'yogurt', 'yonder', 'young', 'youth',
  'zebra', 'zenith', 'zeroes', 'zigzag', 'zipper', 'zodiac', 'zonal', 'zoning', 'zoomed'
];

class CoachEngine {
  constructor() {
    this.keys = {}; // char -> { hits, misses, score }
    this.words = {}; // word -> { hits, misses }
    this.lastPicked = [];
    this.load();
  }

  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(COACH_STORAGE_KEY) || '{}');
      this.keys = raw.keys && typeof raw.keys === 'object' ? raw.keys : {};
      this.words = raw.words && typeof raw.words === 'object' ? raw.words : {};
    } catch {
      this.keys = {};
      this.words = {};
    }
  }

  save() {
    try {
      localStorage.setItem(
        COACH_STORAGE_KEY,
        JSON.stringify({ keys: this.keys, words: this.words })
      );
    } catch {
      // ignore storage limits
    }
  }

  reset() {
    this.keys = {};
    this.words = {};
    this.lastPicked = [];
    this.save();
  }

  normalizeChar(ch) {
    if (!ch || ch === ' ') return null;
    return ch.toLowerCase();
  }

  recordHit(ch) {
    const key = this.normalizeChar(ch);
    if (!key) return;
    const entry = this.keys[key] || { hits: 0, misses: 0, score: 0 };
    entry.hits += 1;
    // Gradual decay on weakness score as the user nails this key cleanly
    entry.score = Math.max(0, entry.score * 0.86);
    this.keys[key] = entry;
    this.save();
  }

  recordMiss(ch, currentWord = '') {
    const key = this.normalizeChar(ch);
    if (key) {
      const entry = this.keys[key] || { hits: 0, misses: 0, score: 0 };
      entry.misses += 1;
      // Recent mistakes jump sharply so Teaching Mode immediately responds
      entry.score = Math.min(12, entry.score * 0.92 + 1.8);
      this.keys[key] = entry;
    }

    const cleanWord = (currentWord || '').toLowerCase().replace(/[^a-z0-9'-]/g, '');
    if (cleanWord.length >= 2) {
      const wEntry = this.words[cleanWord] || { hits: 0, misses: 0 };
      wEntry.misses += 1;
      this.words[cleanWord] = wEntry;
    }
    this.save();
  }

  recordWordSuccess(word) {
    const cleanWord = (word || '').toLowerCase().replace(/[^a-z0-9'-]/g, '');
    if (!cleanWord) return;
    if (this.words[cleanWord]) {
      this.words[cleanWord].hits += 1;
      if (this.words[cleanWord].hits >= this.words[cleanWord].misses + 2) {
        delete this.words[cleanWord];
      }
      this.save();
    }
  }

  getWeakKeys(limit = 5) {
    return Object.entries(this.keys)
      .filter(([, data]) => data.score > 0.28 && data.misses > 0)
      .map(([char, data]) => {
        const total = data.hits + data.misses;
        const acc = total > 0 ? Math.round((data.hits / total) * 100) : 100;
        return {
          char,
          hits: data.hits,
          misses: data.misses,
          score: data.score,
          acc
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  getWeakWords(limit = 6) {
    return Object.entries(this.words)
      .filter(([, data]) => data.misses > 0)
      .sort((a, b) => (b[1].misses - b[1].hits) - (a[1].misses - a[1].hits))
      .map(([word]) => word)
      .slice(0, limit);
  }

  getAdaptiveBatch(count = 1, extraPool = [], allowLargeBatch = false) {
    const maxCap = allowLargeBatch ? 60 : 6;
    const safeCount = Math.max(1, Math.min(maxCap, Number(count) || 1));
    const weakKeys = this.getWeakKeys(5);
    const weakMap = new Map(weakKeys.map((k) => [k.char, k.score]));
    const weakWords = new Set(this.getWeakWords(6));

    // Merge rich alphabet bank with any extra deck words
    const poolSet = new Set(COACH_WORDS);
    extraPool.forEach((w) => {
      const clean = String(w || '').trim();
      if (clean.length >= 2) poolSet.add(clean.toLowerCase());
    });
    const pool = Array.from(poolSet);

    const picked = [];
    const recentSet = new Set(this.lastPicked.slice(-10));

    for (let i = 0; i < safeCount; i++) {
      let chosen;

      if (weakKeys.length === 0) {
        // Fresh learner: give smooth, varied words to discover weak keys
        const freshPool = pool.filter((w) => !recentSet.has(w) && !picked.includes(w));
        const list = freshPool.length > 0 ? freshPool : pool;
        chosen = list[Math.floor(Math.random() * list.length)];
      } else {
        // Score every word by how strongly it drills weak keys + missed words
        const weighted = [];
        for (let j = 0; j < pool.length; j++) {
          const w = pool[j];
          if (picked.includes(w)) continue;
          let weight = 0.08; // tiny diversity baseline

          for (let c = 0; c < w.length; c++) {
            const ks = weakMap.get(w[c]);
            if (ks) {
              // Extra kick for words containing multiple instances of weak keys
              weight += ks * 2.1;
            }
          }

          if (weakWords.has(w)) {
            weight += 5.5;
          }

          if (recentSet.has(w)) {
            weight *= 0.14;
          }

          if (weight > 0.2) {
            weighted.push({ word: w, weight });
          }
        }

        // Keep top targeted candidates for razor-sharp drilling with natural variety
        weighted.sort((a, b) => b.weight - a.weight);
        const topSlice = weighted.slice(0, Math.max(12, Math.min(28, weighted.length)));
        const totalWeight = topSlice.reduce((sum, item) => sum + item.weight, 0);

        let roll = Math.random() * totalWeight;
        chosen = topSlice[0]?.word || pool[0];
        for (const item of topSlice) {
          roll -= item.weight;
          if (roll <= 0) {
            chosen = item.word;
            break;
          }
        }
      }

      picked.push(chosen);
      recentSet.add(chosen);
    }

    this.lastPicked = [...this.lastPicked.slice(-14), ...picked];
    return picked;
  }

  getAdaptiveParagraph(wordCount = 30, extraPool = []) {
    const safeCount = Math.max(18, Math.min(48, Number(wordCount) || 30));
    const words = this.getAdaptiveBatch(safeCount, extraPool, true);
    return words.join(' ');
  }
}

export const coachEngine = new CoachEngine();
