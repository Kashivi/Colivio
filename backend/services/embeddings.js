// Bio embeddings via OpenAI (text-embedding-3-small). Everything here is optional:
// without OPENAI_API_KEY matching simply ignores bios.
const MODEL = 'text-embedding-3-small';
const URL = 'https://api.openai.com/v1/embeddings';
const TIMEOUT_MS = 10000;

const embeddingsEnabled = () => Boolean(process.env.OPENAI_API_KEY);

// Embed one or more texts; resolves to an array of vectors in input order.
const embedTexts = async (texts) => {
  if (!embeddingsEnabled()) throw new Error('OPENAI_API_KEY is not set');
  const res = await fetch(URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model: MODEL, input: texts }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`OpenAI embeddings failed (${res.status}): ${detail.slice(0, 200)}`);
  }
  const { data } = await res.json();
  return data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
};

// Recompute profile.bioEmbedding if the bio changed. Never throws: a failed
// embedding only means bio is left out of this profile's match scores.
const refreshBioEmbedding = async (profile) => {
  if (!profile.isModified('bio')) return;
  const bio = (profile.bio || '').trim();
  if (!bio || !embeddingsEnabled()) {
    profile.bioEmbedding = undefined;
    return;
  }
  try {
    [profile.bioEmbedding] = await embedTexts([bio]);
  } catch (err) {
    console.warn('Could not embed bio:', err.message);
    profile.bioEmbedding = undefined;
  }
};

module.exports = { embeddingsEnabled, embedTexts, refreshBioEmbedding };
