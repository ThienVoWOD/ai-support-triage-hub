import OpenAI from "openai";

const fallback = () => ({
  category: "Technical",
  sentiment: 5,
  urgency: "Medium",
  draft:
    "Thanks for reaching out. We’re looking into your issue now and will follow up shortly with next steps.",
});

export const triageWithAI = async ({ title, description, apiKey, model }) => {
  if (!apiKey) {
    return fallback();
  }

  const client = new OpenAI({ apiKey });
  const system =
    "You are an AI support triage assistant. Return JSON ONLY with keys: " +
    "category (Billing|Technical|Feature Request), sentiment (1-10), urgency (High|Medium|Low), draft (string).";

  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: `Title: ${title}\nDescription: ${description}` },
    ],
    temperature: 0.2,
    response_format: { type: "json_object" },
  });

  const content = response.choices?.[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(content);
  } catch {
    return fallback();
  }
};
