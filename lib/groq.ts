import { ChatGroq } from "@langchain/groq";
import { ChatPromptTemplate } from "@langchain/core/prompts";

function stripCodeFences(value: string) {
  return value
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export function parseModelJson<T>(value: unknown): T {
  const content =
    typeof value === "string"
      ? value
      : typeof value === "object" &&
          value !== null &&
          "content" in value &&
          typeof value.content === "string"
        ? value.content
        : JSON.stringify(value);

  return JSON.parse(stripCodeFences(content)) as T;
}

export function requireGroqKey() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GROQ_API_KEY");
  }
  return apiKey;
}

export function getGroqModel() {
  return new ChatGroq({
    apiKey: requireGroqKey(),
    model: "llama-3.3-70b-versatile",
    temperature: 0.2,
    maxRetries: 2,
  });
}

export async function invokeJsonPrompt<T>({
  system,
  human,
  input,
}: {
  system: string;
  human: string;
  input: Record<string, string>;
}) {
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", system],
    ["human", human],
  ]);
  const chain = prompt.pipe(getGroqModel());
  const response = await chain.invoke(input);
  return parseModelJson<T>(response);
}
