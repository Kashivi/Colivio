// Pairwise features for roommate matching: hard rules (pass/fail) and a set of
// similarities in [0, 1] that the match model (services/matchModel.js) scores.
const { escapeRegex } = require('../utils/http');

// Feature order is the model's vector layout. Changing it invalidates saved models
// (matchModel.js checks this and falls back to the prior).
const FEATURES = [
  'sleepSchedule',
  'cleanliness',
  'noiseTolerance',
  'guestsFrequency',
  'diet',
  'workMode',
  'interests',
  'bio',
  'budgetOverlap',
  'sameArea',
];

// Hand-set importance (sums to 100). The model starts from these and learns
// away from them as real Like/Pass feedback and roommate ratings come in.
const PRIOR_WEIGHTS = {
  sleepSchedule: 16,
  cleanliness: 16,
  noiseTolerance: 9,
  guestsFrequency: 9,
  diet: 8,
  workMode: 5,
  interests: 13,
  bio: 13,
  budgetOverlap: 6,
  sameArea: 5,
};

// Survey cities are free text; treat common alternate names as the same city.
const CITY_ALIASES = [
  ['delhi', 'new delhi', 'delhi ncr'],
  ['gurgaon', 'gurugram'],
  ['noida', 'greater noida'],
  ['bangalore', 'bengaluru'],
  ['mumbai', 'bombay'],
];

const norm = (s) => String(s || '').trim().toLowerCase();
const cityNames = (city) => {
  const c = norm(city);
  return CITY_ALIASES.find((group) => group.includes(c)) || [c];
};

// ---- Hard rules -----------------------------------------------------------

const sameCity = (a, b) => cityNames(a.city).includes(norm(b.city));
const budgetsOverlap = (a, b) => a.budgetMin <= b.budgetMax && b.budgetMin <= a.budgetMax;
const smokingCompatible = (a, b) => (!a.smokes || b.okWithSmoker) && (!b.smokes || a.okWithSmoker);

const passesHardRules = (a, b) => sameCity(a, b) && budgetsOverlap(a, b) && smokingCompatible(a, b);

// MongoDB condition matching a city or any of its alternate names (case/space-insensitive).
const cityQuery = (city) => ({
  $in: cityNames(city).map((c) => new RegExp(`^\\s*${escapeRegex(c)}\\s*$`, 'i')),
});

// The same rules as a MongoDB filter, so candidates are narrowed in the database.
const hardRuleQuery = (me) => {
  const query = {
    city: cityQuery(me.city),
    budgetMin: { $lte: me.budgetMax },
    budgetMax: { $gte: me.budgetMin },
  };
  if (me.smokes) query.okWithSmoker = true;
  if (!me.okWithSmoker) query.smokes = false;
  return query;
};

// ---- Similarities (each returns a number in [0, 1], or null if unknown) ----

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const has = (v) => v !== undefined && v !== null && v !== '';
const likertSim = (a, b) => (has(a) && has(b) ? 1 - Math.abs(a - b) / 4 : null);

const MEAT_FREE = ['vegetarian', 'vegan', 'jain'];
const dietSim = (a, b) => {
  if (!has(a) || !has(b)) return null;
  if (a === b) return 1;
  if (a === 'other' || b === 'other') return 0.5;
  if (MEAT_FREE.includes(a) && MEAT_FREE.includes(b)) return 0.8;
  if ([a, b].includes('eggetarian') && [a, b].includes('non-vegetarian')) return 0.7;
  if ([a, b].includes('eggetarian')) return 0.6; // eggetarian with a meat-free diet
  return 0.2; // meat-free with non-vegetarian: shared kitchen friction
};

const workModeSim = (a, b) => {
  if (!has(a) || !has(b)) return null;
  if (a === b) return 1;
  if (a === 'hybrid' || b === 'hybrid') return 0.7;
  return 0.4;
};

const sharedInterests = (a = [], b = []) => {
  const B = new Set(b.map((s) => s.toLowerCase()));
  return a.filter((x) => B.has(x.toLowerCase()));
};

// Jaccard of a few interests is small even for good overlaps (2 of 5 shared = 0.25),
// so a square root keeps sharing a couple of interests from scoring near zero.
const interestSim = (a = [], b = []) => {
  const A = new Set(a.map((s) => s.toLowerCase()));
  const B = new Set(b.map((s) => s.toLowerCase()));
  if (!A.size || !B.size) return null;
  const shared = [...A].filter((x) => B.has(x)).length;
  return Math.sqrt(shared / (A.size + B.size - shared));
};

const cosine = (a, b) => {
  if (!a?.length || !b?.length || a.length !== b.length) return null;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na && nb ? dot / Math.sqrt(na * nb) : null;
};

// Raw cosines of related short texts sit in a narrow band; stretch it to [0, 1].
// text-embedding-3-small: unrelated ~0.2, closely related ~0.7.
// TF-IDF: unrelated ~0, clearly overlapping bios ~0.35.
const EMBED_COS = [0.2, 0.7];
const TFIDF_COS = [0, 0.35];
const stretch = (c, [low, high]) => (c === null ? null : clamp01((c - low) / (high - low)));

// Embedding cosine when both profiles have one, else local TF-IDF.
const bioSim = (a, b, corpus) => {
  const fromEmbeddings = stretch(cosine(a.bioEmbedding, b.bioEmbedding), EMBED_COS);
  if (fromEmbeddings !== null) return fromEmbeddings;
  if (!corpus || !has(a.bio) || !has(b.bio)) return null;
  return stretch(corpus.cosine(a.bio, b.bio), TFIDF_COS);
};

// How much of the narrower budget range the two ranges share.
const budgetOverlapSim = (a, b) => {
  if (![a.budgetMin, a.budgetMax, b.budgetMin, b.budgetMax].every(Number.isFinite)) return null;
  const overlap = Math.min(a.budgetMax, b.budgetMax) - Math.max(a.budgetMin, b.budgetMin);
  if (overlap < 0) return 0;
  const narrower = Math.min(a.budgetMax - a.budgetMin, b.budgetMax - b.budgetMin);
  return narrower <= 0 ? 1 : clamp01(overlap / narrower);
};

const sameAreaSim = (a, b) => (has(a.area) && has(b.area) ? Number(norm(a.area) === norm(b.area)) : null);

// { feature: similarity | null } for a pair of profiles (plain objects).
const pairFeatures = (a, b, { corpus } = {}) => ({
  sleepSchedule: has(a.sleepSchedule) && has(b.sleepSchedule) ? 1 - Math.abs(a.sleepSchedule - b.sleepSchedule) : null,
  cleanliness: likertSim(a.cleanliness, b.cleanliness),
  noiseTolerance: likertSim(a.noiseTolerance, b.noiseTolerance),
  guestsFrequency: likertSim(a.guestsFrequency, b.guestsFrequency),
  diet: dietSim(a.diet, b.diet),
  workMode: workModeSim(a.workMode, b.workMode),
  interests: interestSim(a.interests, b.interests),
  bio: bioSim(a, b, corpus),
  budgetOverlap: budgetOverlapSim(a, b),
  sameArea: sameAreaSim(a, b),
});

module.exports = {
  FEATURES,
  PRIOR_WEIGHTS,
  cityNames,
  cityQuery,
  passesHardRules,
  hardRuleQuery,
  pairFeatures,
  sharedInterests,
};
