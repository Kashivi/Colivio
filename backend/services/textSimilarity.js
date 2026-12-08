// TF-IDF similarity between profile bios. Runs locally, so bios count towards
// matching even without an OpenAI key. Document frequencies come from every
// bio in the database and are cached for a few minutes.
const Profile = require('../models/Profile');

const CACHE_MS = 5 * 60 * 1000;

const STOP_WORDS = new Set(
  `the and for are but not you your yours with have has had was were this that these those from they them their
  there here what when where which who whom why how all any both each few more most other some such only own same
  than too very can will just don should now also into over under about after before again then once our ours out
  off its it's i'm im am is be been being do does did doing a an of at by on to up in or as if so no nor me my
  mine myself we us he she her hers him his would could like really much many lot lots get got being prefer
  looking someone roommate roommates flatmate flatmates who's i've i'd love`
    .split(/\s+/)
    .filter(Boolean)
);

// Very light stemming so "cooking"/"cook" and "books"/"book" meet.
const stem = (w) => {
  if (w.length <= 4) return w;
  if (w.endsWith('ings')) return w.slice(0, -4);
  if (w.endsWith('ing')) return w.slice(0, -3);
  if (w.endsWith('ies')) return `${w.slice(0, -3)}y`;
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
};

const tokenize = (text) =>
  (String(text || '').toLowerCase().match(/[a-z]+/g) || [])
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
    .map(stem);

class BioCorpus {
  constructor(texts) {
    this.size = texts.length;
    this.df = new Map();
    for (const text of texts) {
      for (const term of new Set(tokenize(text))) this.df.set(term, (this.df.get(term) || 0) + 1);
    }
    this.memo = new Map();
  }

  idf(term) {
    return Math.log((this.size + 1) / ((this.df.get(term) || 0) + 1)) + 1;
  }

  // L2-normalised sparse TF-IDF vector.
  vector(text) {
    if (this.memo.has(text)) return this.memo.get(text);
    const tf = new Map();
    for (const term of tokenize(text)) tf.set(term, (tf.get(term) || 0) + 1);
    const vec = new Map();
    let norm = 0;
    for (const [term, count] of tf) {
      const v = (1 + Math.log(count)) * this.idf(term);
      vec.set(term, v);
      norm += v * v;
    }
    norm = Math.sqrt(norm);
    if (norm) for (const [term, v] of vec) vec.set(term, v / norm);
    if (this.memo.size > 5000) this.memo.clear();
    this.memo.set(text, vec);
    return vec;
  }

  // Cosine similarity in [0, 1], or null when either text has no usable words.
  cosine(a, b) {
    const va = this.vector(a);
    const vb = this.vector(b);
    if (!va.size || !vb.size) return null;
    const [small, large] = va.size <= vb.size ? [va, vb] : [vb, va];
    let dot = 0;
    for (const [term, v] of small) dot += v * (large.get(term) || 0);
    return dot;
  }
}

let cached = null;
let cachedAt = 0;

const getBioCorpus = async () => {
  if (cached && Date.now() - cachedAt < CACHE_MS) return cached;
  const bios = await Profile.find({ bio: { $nin: [null, ''] } }).select('bio').lean();
  cached = new BioCorpus(bios.map((p) => p.bio));
  cachedAt = Date.now();
  return cached;
};

const invalidateBioCorpus = () => {
  cached = null;
};

module.exports = { BioCorpus, getBioCorpus, invalidateBioCorpus, tokenize };
