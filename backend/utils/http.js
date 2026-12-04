// Copy only whitelisted keys from a request body (req.body may be undefined in Express 5).
const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj && obj[k] !== undefined).map((k) => [k, obj[k]]));

const notFound = (res, what = 'Resource') => res.status(404).json({ message: `${what} not found` });

// Compare ids that may be ObjectIds, populated documents or strings.
const sameId = (a, b) => a != null && b != null && String(a._id ?? a) === String(b._id ?? b);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Query-string value as a single string, or undefined (ignores repeated keys).
const queryString = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

module.exports = { pick, notFound, sameId, escapeRegex, queryString };
