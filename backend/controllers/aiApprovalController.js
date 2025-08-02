const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

exports.evaluateBuyerRequest = async (req, res) => {
  try {
    const { name, age, profession, preferences, bio } = req.body;

    const prompt = `
You are an assistant helping a woman find the right roommate. Based on the following info, determine if the person is a good match to live in a shared housing community:
Name: ${name}
Age: ${age}
Profession: ${profession}
Preferences: ${preferences}
Bio: ${bio}

Return a JSON response with fields:
{
  "match": "Good Match" | "Maybe" | "Not Recommended",
  "reason": "..."
}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
    });

    const result = JSON.parse(response.choices[0].message.content.trim());
    res.json(result);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'AI evaluation failed' });
  }
};
