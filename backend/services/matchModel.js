// Learned roommate-compatibility model.
//
// A logistic regression predicts P(user likes candidate) from the pairwise
// similarities in matchFeatures.js. It is trained on real feedback:
//   - Like / Pass on a suggested roommate (label 1 / 0, weight 1)
//   - a later roommate rating, which is a stronger signal (>= 4 -> 1, <= 2 -> 0, weight 2)
//
// Cold start: with no data the weights are the hand-set PRIOR_WEIGHTS, scaled so the
// ranking equals a plain weighted average. Training is MAP estimation with a Gaussian
// prior centred on those weights, so a little data nudges them and a lot of data
// overrides them. A learned model is validated on a 20% holdout and only used if it
// ranks at least as well as the prior (AUC).
//
// Personalisation: once a user has given enough feedback, a per-user model is fitted
// on the fly with the global model as its (strong) prior, so it learns what *this*
// user cares about without overfitting a handful of clicks.
//
// Note: features are computed from the *current* profiles of both users, so a user
// who edits their survey after giving feedback slightly shifts their past samples.
const MatchFeedback = require('../models/MatchFeedback');
const MatchModel = require('../models/MatchModel');
const Profile = require('../models/Profile');
const { FEATURES, PRIOR_WEIGHTS, pairFeatures } = require('./matchFeatures');
const { getBioCorpus } = require('./textSimilarity');

const PRIOR_SCALE = 6; // logit range of the prior: weighted average 0 -> -3, 1 -> +3
const MISSING = 0.5; // unknown similarity counts as neutral
const MIN_SAMPLES = 20; // global model needs this many labelled pairs
const HOLDOUT_MIN = 40; // and this many before a holdout split is meaningful
const AUC_TOLERANCE = 0.02; // learned model may not rank worse than the prior by more than this
const RETRAIN_EVERY = 10; // feedback events between automatic retrains
const GLOBAL_LAMBDA = 2;
const PERSONAL_LAMBDA = 10;
const MIN_PERSONAL = 5;

// ---- Maths ----------------------------------------------------------------

const sigmoid = (z) => 1 / (1 + Math.exp(-z));
const dotBias = (bias, weights, x) => x.reduce((z, v, i) => z + weights[i] * v, bias);
const predict = (params, x) => sigmoid(dotBias(params.bias, params.weights, x));

const priorParams = () => ({
  source: 'prior',
  bias: -PRIOR_SCALE / 2,
  weights: FEATURES.map((f) => (PRIOR_SCALE * PRIOR_WEIGHTS[f]) / 100),
});

const toVector = (feats) => FEATURES.map((f) => (feats[f] === null || feats[f] === undefined ? MISSING : feats[f]));

// MAP logistic regression by gradient descent:
//   minimise  sum_i c_i * logloss(y_i, p_i) + lambda/2 * ||w - w0||^2 + lambda/20 * (b - b0)^2
const fit = (samples, prior, lambda, { iters = 2000, lr = 0.5, tol = 1e-6 } = {}) => {
  const d = FEATURES.length;
  const w = prior.weights.slice();
  let b = prior.bias;
  const total = samples.reduce((s, x) => s + x.c, 0) || 1;
  // Features are in [0, 1], so the loss curvature is at most d/4 (+ the prior's lambda/total);
  // keep the step below 1/curvature so descent never oscillates.
  const step = Math.min(lr, 1 / (0.25 * d + lambda / total));
  for (let it = 0; it < iters; it += 1) {
    const gw = w.map((wi, i) => lambda * (wi - prior.weights[i]));
    let gb = 0.1 * lambda * (b - prior.bias);
    for (const { x, y, c } of samples) {
      const e = (sigmoid(dotBias(b, w, x)) - y) * c;
      for (let i = 0; i < d; i += 1) gw[i] += e * x[i];
      gb += e;
    }
    let maxStep = Math.abs(gb);
    for (let i = 0; i < d; i += 1) {
      w[i] -= (step * gw[i]) / total;
      maxStep = Math.max(maxStep, Math.abs(gw[i]));
    }
    b -= (step * gb) / total;
    if (maxStep / total < tol) break;
  }
  return { bias: b, weights: w };
};

// Area under the ROC curve (ties get average rank); null if only one class.
const auc = (ys, ps) => {
  const order = ys.map((y, i) => ({ y, p: ps[i] })).sort((a, b) => a.p - b.p);
  const nPos = ys.filter((y) => y === 1).length;
  const nNeg = ys.length - nPos;
  if (!nPos || !nNeg) return null;
  let rankSumPos = 0;
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j < order.length && order[j].p === order[i].p) j += 1;
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k += 1) if (order[k].y === 1) rankSumPos += avgRank;
    i = j;
  }
  return (rankSumPos - (nPos * (nPos + 1)) / 2) / (nPos * nNeg);
};

const logLoss = (samples, params) => {
  let loss = 0;
  let total = 0;
  for (const s of samples) {
    const p = Math.min(1 - 1e-9, Math.max(1e-9, predict(params, s.x)));
    loss -= s.c * (s.y * Math.log(p) + (1 - s.y) * Math.log(1 - p));
    total += s.c;
  }
  return total ? loss / total : null;
};

// Deterministic shuffle (mulberry32) so validation results are reproducible.
const shuffled = (items, seed) => {
  let t = seed >>> 0;
  const rand = () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

// ---- Training data --------------------------------------------------------

const labelOf = (fb) => {
  if (Number.isInteger(fb.rating) && fb.rating >= 4) return { y: 1, c: 2 };
  if (Number.isInteger(fb.rating) && fb.rating <= 2) return { y: 0, c: 2 };
  if (typeof fb.liked === 'boolean') return { y: Number(fb.liked), c: 1 };
  return null;
};

const loadSamples = async (filter = {}) => {
  const feedback = await MatchFeedback.find(filter).select('user matchedUser liked rating').lean();
  if (!feedback.length) return [];
  const ids = [...new Set(feedback.flatMap((f) => [String(f.user), String(f.matchedUser)]))];
  const profiles = await Profile.find({ user: { $in: ids } }).select('+bioEmbedding').lean();
  const byUser = new Map(profiles.map((p) => [String(p.user), p]));
  const corpus = await getBioCorpus();
  return feedback.flatMap((fb) => {
    const a = byUser.get(String(fb.user));
    const b = byUser.get(String(fb.matchedUser));
    const label = labelOf(fb);
    if (!a || !b || !label) return [];
    return [{ x: toVector(pairFeatures(a, b, { corpus })), ...label }];
  });
};

// ---- Active model ---------------------------------------------------------

let current = null;
let training = null;
let sinceRetrain = 0;

const toParams = (doc) => ({
  source: doc.source,
  bias: doc.bias,
  weights: doc.weights,
  trainedAt: doc.createdAt,
  nSamples: doc.nSamples,
});

const usable = (doc) =>
  doc && Array.isArray(doc.features) && doc.features.join() === FEATURES.join() && doc.weights.length === FEATURES.length;

const getActiveModel = async () => {
  if (current) return current;
  const doc = await MatchModel.findOne().sort({ createdAt: -1 }).lean();
  current = usable(doc) ? toParams(doc) : priorParams();
  return current;
};

const doTrain = async () => {
  const feedbackCount = await MatchFeedback.estimatedDocumentCount();
  const samples = await loadSamples();
  const nPositive = samples.filter((s) => s.y === 1).length;
  const prior = priorParams();
  const base = { features: FEATURES, feedbackCount, nSamples: samples.length, nPositive };

  const save = async (fields) => {
    const doc = await MatchModel.create({ ...base, ...fields });
    current = toParams(doc);
    return doc.toObject();
  };

  if (samples.length < MIN_SAMPLES || nPositive === 0 || nPositive === samples.length) {
    return save({
      source: 'prior',
      bias: prior.bias,
      weights: prior.weights,
      note: `Using hand-set weights: need at least ${MIN_SAMPLES} labelled pairs with both likes and passes (have ${samples.length}, ${nPositive} positive).`,
    });
  }

  const metrics = {};
  let note = '';
  if (samples.length >= HOLDOUT_MIN) {
    const data = shuffled(samples, 42);
    const cut = Math.floor(data.length * 0.8);
    const trainSet = data.slice(0, cut);
    const test = data.slice(cut);
    const candidate = fit(trainSet, prior, GLOBAL_LAMBDA);
    const ys = test.map((s) => s.y);
    Object.assign(metrics, {
      holdoutSize: test.length,
      holdoutAuc: auc(ys, test.map((s) => predict(candidate, s.x))),
      priorHoldoutAuc: auc(ys, test.map((s) => predict(prior, s.x))),
      holdoutLogLoss: logLoss(test, candidate),
      priorHoldoutLogLoss: logLoss(test, prior),
    });
    const worse =
      metrics.holdoutAuc !== null && metrics.priorHoldoutAuc !== null
        ? metrics.holdoutAuc < metrics.priorHoldoutAuc - AUC_TOLERANCE
        : metrics.holdoutLogLoss > metrics.priorHoldoutLogLoss;
    if (worse) {
      return save({
        source: 'prior',
        bias: prior.bias,
        weights: prior.weights,
        metrics,
        note: 'Learned model ranked worse than the hand-set weights on held-out feedback; keeping the prior.',
      });
    }
  } else {
    note = `Trained without a holdout check (fewer than ${HOLDOUT_MIN} samples); weights stay close to the prior.`;
  }

  const final = fit(samples, prior, GLOBAL_LAMBDA);
  metrics.trainAuc = auc(samples.map((s) => s.y), samples.map((s) => predict(final, s.x)));
  return save({ source: 'learned', ...final, metrics, note });
};

// Retrain now (concurrent calls share one run). Resolves to the saved model.
const train = () => {
  if (!training) {
    sinceRetrain = 0;
    training = doTrain().finally(() => {
      training = null;
    });
  }
  return training;
};

// Call after feedback is created or changed; retrains every RETRAIN_EVERY events.
const noteFeedback = () => {
  sinceRetrain += 1;
  if (sinceRetrain >= RETRAIN_EVERY) {
    train().catch((err) => console.warn('Match model retrain failed:', err.message));
  }
};

// On startup: train if there is no model yet or feedback changed since the last one.
const initMatchModel = async () => {
  const [latest, count] = await Promise.all([
    MatchModel.findOne().sort({ createdAt: -1 }).lean(),
    MatchFeedback.estimatedDocumentCount(),
  ]);
  if (!usable(latest) || latest.feedbackCount !== count) await train();
  else current = toParams(latest);
};

// Global model refined on this user's own feedback, when they have enough of it.
const personalize = async (userId, global) => {
  const samples = await loadSamples({ user: userId });
  const nPositive = samples.filter((s) => s.y === 1).length;
  if (samples.length < MIN_PERSONAL || nPositive === 0 || nPositive === samples.length) {
    return { ...global, personalized: false };
  }
  return {
    ...global,
    ...fit(samples, global, PERSONAL_LAMBDA, { iters: 800 }),
    personalized: true,
    personalSamples: samples.length,
  };
};

// Weights side by side with the prior, for the admin dashboard.
const describe = (params) => {
  const prior = priorParams();
  return FEATURES.map((feature, i) => ({ feature, weight: params.weights[i], prior: prior.weights[i] }));
};

module.exports = {
  FEATURES,
  MISSING,
  toVector,
  predict,
  getActiveModel,
  personalize,
  train,
  noteFeedback,
  initMatchModel,
  describe,
  // exported for tests
  fit,
  auc,
  priorParams,
};
