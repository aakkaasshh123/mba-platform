// Server-only helper. Never import this from a "use client" file —
// it reads the secret ANTHROPIC_API_KEY and must only run on the server
// (API routes / server components), so the key is never shipped to the browser.

// Server-only Groq helper.
// Never import this from a "use client" file.

const MODEL = "llama-3.3-70b-versatile";

export async function callGroq(system, userText, maxTokens = 1000) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is not set on the server. Add it to .env.local."
    );
  }

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      messages: [
        {
          role: "system",
          content: system,
        },
        {
          role: "user",
          content: userText,
        },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(`Groq API error ${res.status}: ${errBody}`);
  }

  const data = await res.json();

  return (
    data.choices?.[0]?.message?.content ||
    "I couldn't generate a response just now — try again."
  );
}