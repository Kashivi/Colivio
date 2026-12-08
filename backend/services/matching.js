// Roommate matching.
//
// 1. Hard rules (a candidate failing any is never shown):
//    same city, overlapping budgets, smoking compatible both ways.
// 2. Pairwise similarities (matchFeatures.js) scored by the learned model
//    (matchModel.js), personalised to the user once they have given enough
//    feedback. The score is the model's predicted chance (0-100) that the user
//    will want this person as a roommate.
// 3. The top reasons, in plain words, from the factors that pushed the score up most.
const Application = require('../models/Application');
const MatchFeedback = require('../models/MatchFeedback');
const Profile = require('../models/Profile');
const { FEATURES, hardRuleQuery, passesHardRules, pairFeatures, sharedInterests } = require('./matchFeatures');
const { getActiveModel, personalize, predict, toVector } = require('./matchModel');
const { getBioCorpus } = require('./textSimilarity');

// ---- Reasons --------------------------------------------------------------

const sleepLabel = (s) => (s < 0.35 ? 'early birds' : s > 0.65 ? 'night owls' : 'on a regular sleep schedule');
const levelWord = (n) => ['very low', 'low', 'moderate', 'high', 'very high'][n - 1];
const DIET_WORDS = {
  vegetarian: 'vegetarian',
  'non-vegetarian': 'non-vegetarian',
  eggetarian: 'eggetarian',
  vegan: 'vegan',
  jain: 'Jain',
};
const WORK_WORDS = {
  office: 'work from an office',
  remote: 'work from home',
  hybrid: 'work hybrid',
  student: 'are students',
};
const listWords = (xs) =>
  xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
const budgetReason = (a, b) =>
  `Your budgets overlap (${rupees(Math.max(a.budgetMin, b.budgetMin))}–${rupees(Math.min(a.budgetMax, b.budgetMax))})`;

// One sentence per factor, worded for how similar the pair is.
const REASONS = {
  sleepSchedule: (a, b, s) =>
    s >= 0.8 && sleepLabel(a.sleepSchedule) === sleepLabel(b.sleepSchedule)
      ? `You're both ${sleepLabel(a.sleepSchedule)}`
      : 'Your sleep schedules are close',
  cleanliness: (a, b, s) =>
    s === 1 ? `You both rate tidiness as ${levelWord(a.cleanliness)}` : 'You have similar standards of tidiness',
  noiseTolerance: (a, b, s) =>
    s === 1 ? `You have the same tolerance for noise (${levelWord(a.noiseTolerance)})` : 'You have similar tolerance for noise',
  guestsFrequency: (a, b, s) =>
    s === 1 ? 'You expect to have guests over about equally often' : 'You have similar expectations about guests',
  diet: (a, b) =>
    a.diet === b.diet && DIET_WORDS[a.diet] ? `You're both ${DIET_WORDS[a.diet]}` : 'Your diets fit well in a shared kitchen',
  workMode: (a, b) =>
    a.workMode === b.workMode ? `You both ${WORK_WORDS[a.workMode]}` : 'Your work routines fit well together',
  interests: (a, b) => {
    const shared = sharedInterests(a.interests, b.interests);
    return `You share ${shared.length === 1 ? 'an interest' : 'interests'} in ${listWords(shared.slice(0, 3))}`;
  },
  bio: () => 'Your bios describe similar personalities and lifestyles',
  budgetOverlap: budgetReason,
  sameArea: (a) => `You're both looking in ${a.area}`,
};

// A factor only counts as a reason if the pair is genuinely alike on it.
const REASON_MIN_SIM = 0.6;

const reasonsFor = (me, other, feats, params) => {
  const reasons = FEATURES.map((f, i) => ({ f, sim: feats[f], points: params.weights[i] * (feats[f] ?? 0) }))
    .filter(({ f, sim, points }) =>
      sim !== null &&
      sim >= REASON_MIN_SIM &&
      points > 0 &&
      !(f === 'interests' && !sharedInterests(me.interests, other.interests).length))
    .sort((x, y) => y.points - x.points)
    .slice(0, 3)
    .map(({ f, sim }) => REASONS[f](me, other, sim));
  // Budget overlap is a hard rule, so it is always true; use it to fill gaps.
  const budget = budgetReason(me, other);
  if (reasons.length < 3 && !reasons.includes(budget)) reasons.push(budget);
  return reasons;
};

// Score one pair with the given model parameters.
const scorePair = (me, other, params, ctx = {}) => {
  const feats = pairFeatures(me, other, ctx);
  const score = Math.round(predict(params, toVector(feats)) * 100);
  const factors = Object.fromEntries(
    Object.entries(feats).filter(([, v]) => v !== null).map(([k, v]) => [k, Math.round(v * 100) / 100])
  );
  return { score, reasons: reasonsFor(me, other, feats, params), factors };
};

// ---- Public API -----------------------------------------------------------

class NoProfileError extends Error {}

// Ranked matches for a user. Candidates the user already liked or passed on are
// left out. With `listingId`, candidates who also applied to that listing are flagged.
// Throws NoProfileError if the user has not filled in the survey.
const findMatches = async (userId, { limit = 20, listingId } = {}) => {
  const me = await Profile.findOne({ user: userId }).select('+bioEmbedding').lean();
  if (!me) throw new NoProfileError('Complete the roommate survey to see matches');

  const seen = await MatchFeedback.find({ user: userId }).distinct('matchedUser');
  const [candidates, corpus, global] = await Promise.all([
    Profile.find({ ...hardRuleQuery(me), user: { $nin: [userId, ...seen] } })
      .select('+bioEmbedding')
      .populate({ path: 'user', select: 'name role suspended', match: { role: 'user', suspended: { $ne: true } } })
      .lean(),
    getBioCorpus(),
    getActiveModel(),
  ]);
  const params = await personalize(userId, global);

  const pool = candidates.filter((p) => p.user && passesHardRules(me, p));
  const coApplicants = new Set();
  if (listingId) {
    const ids = await Application.find({
      listing: listingId,
      status: { $in: ['pending', 'approved'] },
      applicant: { $in: pool.map((p) => p.user._id) },
    }).distinct('applicant');
    ids.forEach((id) => coApplicants.add(String(id)));
  }

  const matches = pool
    .map((p) => {
      const { score, reasons, factors } = scorePair(me, p, params, { corpus });
      const sameListing = coApplicants.has(String(p.user._id));
      return {
        userId: p.user._id,
        profileId: p._id,
        name: p.user.name,
        score,
        reasons: sameListing ? ['Also interested in the same place', ...reasons].slice(0, 4) : reasons,
        factors,
        sameListing,
        city: p.city,
        area: p.area,
        budgetMin: p.budgetMin,
        budgetMax: p.budgetMax,
        sleepSchedule: p.sleepSchedule,
        cleanliness: p.cleanliness,
        noiseTolerance: p.noiseTolerance,
        guestsFrequency: p.guestsFrequency,
        smokes: p.smokes,
        diet: p.diet,
        workMode: p.workMode,
        interests: p.interests,
        commonInterests: sharedInterests(me.interests, p.interests),
        bio: p.bio,
      };
    })
    .sort((a, b) => b.sameListing - a.sameListing || b.score - a.score)
    .slice(0, limit);

  return {
    matches,
    model: {
      source: params.source,
      personalized: Boolean(params.personalized),
      trainedAt: params.trainedAt,
      trainingSamples: params.nSamples || 0,
    },
  };
};

// People the user liked who liked them back. Only mutual matches see each other's email.
const findMutualMatches = async (userId) => {
  const mine = await MatchFeedback.find({ user: userId, liked: true }).lean();
  if (!mine.length) return [];
  const likedBack = await MatchFeedback.find({
    user: { $in: mine.map((f) => f.matchedUser) },
    matchedUser: userId,
    liked: true,
  })
    .populate({ path: 'user', select: 'name email suspended' })
    .lean();
  const myFeedback = new Map(mine.map((f) => [String(f.matchedUser), f]));
  const profiles = await Profile.find({ user: { $in: likedBack.map((f) => f.user?._id) } })
    .select('user city area')
    .lean();
  const profileOf = new Map(profiles.map((p) => [String(p.user), p]));

  return likedBack
    .filter((f) => f.user && !f.user.suspended)
    .map((f) => {
      const mineFb = myFeedback.get(String(f.user._id));
      const profile = profileOf.get(String(f.user._id));
      return {
        userId: f.user._id,
        name: f.user.name,
        email: f.user.email,
        city: profile?.city,
        area: profile?.area,
        feedbackId: mineFb._id,
        scoreShown: mineFb.scoreShown,
        rating: mineFb.rating,
        comment: mineFb.comment,
        matchedAt: new Date(Math.max(new Date(mineFb.createdAt), new Date(f.createdAt))),
      };
    })
    .sort((a, b) => b.matchedAt - a.matchedAt);
};

module.exports = {
  findMatches,
  findMutualMatches,
  scorePair,
  NoProfileError,
};
