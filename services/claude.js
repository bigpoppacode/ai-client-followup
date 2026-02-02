const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

async function generateEmailDrafts(clientData) {
  const { clientName, industry, previousInteraction, daysAgo, behavior, goal } = clientData;

  const prompt = `Generate 3 follow-up email variations for this client.

Client: ${clientName}
Industry: ${industry}
Last contact: ${daysAgo} days ago
Previous interaction: ${previousInteraction}
Behavior: ${behavior}
Goal: ${goal}

Return JSON with 3 emails:
{
  "gentle": "email text - friendly, low-pressure approach",
  "valueFirst": "email text with resource/insight - share something valuable",
  "direct": "email text with clear ask - straightforward approach with deadline if appropriate"
}

Each email MUST:
- Be under 100 words
- Be professional but friendly
- Be personalized to ${industry} industry
- Have appropriate urgency for ${daysAgo} days since contact
- Include a clear next step/CTA
- Have a subject line on the first line (format: Subject: ...)
- Skip the greeting line - start with the body

Return ONLY valid JSON, no additional text.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    });

    const text = response.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error('No valid JSON in response');
    }

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Claude API Error:', error);
    throw error;
  }
}

module.exports = { generateEmailDrafts };
