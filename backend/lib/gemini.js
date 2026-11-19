import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

// Try the configured model first, then fall back to common ones.
const MODEL_CANDIDATES = Array.from(
  new Set(
    [process.env.GEMINI_MODEL, "gemini-2.0-flash", "gemini-1.5-flash-latest", "gemini-1.5-flash"]
      .filter(Boolean)
      .map((name) => String(name).replace(/^models\//, ""))
  )
);

export const isGeminiConfigured = () => Boolean(genAI);

/**
 * Generate text with Gemini. `system` carries instructions, `prompt` carries data/user input.
 * Set `json: true` to request a JSON reply.
 */
export async function generateText({ system, prompt, json = false, temperature = 0.4 }) {
  if (!genAI) {
    throw new Error("AI is disabled. Add GEMINI_API_KEY to your environment.");
  }

  let lastError;
  for (const model of MODEL_CANDIDATES) {
    try {
      const m = genAI.getGenerativeModel({
        model,
        ...(system ? { systemInstruction: system } : {}),
        generationConfig: {
          temperature,
          ...(json ? { responseMimeType: "application/json" } : {}),
        },
      });
      const result = await m.generateContent(prompt);
      const text = result.response.text();
      if (text) return text;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("AI returned an empty response");
}
