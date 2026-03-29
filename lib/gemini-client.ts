import { GoogleGenerativeAI } from "@google/generative-ai";

const TIMEOUT_MS = 30_000;

export async function* streamTranslation(params: {
  prompt: string;
  model: string;
}): AsyncGenerator<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: params.model });

  const abortController = new AbortController();
  const timeout = setTimeout(() => {
    abortController.abort();
  }, TIMEOUT_MS);

  try {
    const result = await model.generateContentStream(
      { contents: [{ role: "user", parts: [{ text: params.prompt }] }] },
      { signal: abortController.signal }
    );

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        yield text;
      }
    }
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      (error.name === "AbortError" || abortController.signal.aborted)
    ) {
      throw new Error("Translation request timed out");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
