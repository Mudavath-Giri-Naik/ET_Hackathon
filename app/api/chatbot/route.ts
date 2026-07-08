import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { invokeJsonPrompt } from "@/lib/groq";
import {
  citizenAdvisorSystemPrompt,
  regionalAdvisorSystemPrompt,
} from "@/lib/prompts";
import type { ChatbotResponse } from "@/lib/types";

const languageLabels: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  ta: "Tamil",
  te: "Telugu",
};

const bodySchema = z.object({
  message: z.string().trim().min(4).max(4000),
  language: z.enum(["en", "hi", "ta", "te"]),
});

const englishSchema = z.object({
  verdict: z.string(),
  advisory_en: z.string(),
  next_action: z.string(),
});

const regionalSchema = z.object({
  response_regional: z.string(),
});

export async function POST(request: NextRequest) {
  const parsedBody = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Send a message and language code." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const english = englishSchema.parse(
      await invokeJsonPrompt({
        system: citizenAdvisorSystemPrompt,
        human: "Citizen message:\n\n{message}",
        input: { message: parsedBody.data.message },
      }),
    );

    const regional = regionalSchema.parse(
      await invokeJsonPrompt({
        system: regionalAdvisorSystemPrompt,
        human:
          "Requested language: {language}\nVerdict: {verdict}\nEnglish advisory: {advisory}\nNext action: {next_action}",
        input: {
          language: languageLabels[parsedBody.data.language],
          verdict: english.verdict,
          advisory: english.advisory_en,
          next_action: english.next_action,
        },
      }),
    );

    const response: ChatbotResponse = {
      ...english,
      response_regional: regional.response_regional,
    };

    await supabase.from("chat_logs").insert({
      user_id: user.id,
      message: parsedBody.data.message,
      response_en: `${english.verdict}. ${english.advisory_en} Next: ${english.next_action}`,
      response_regional: regional.response_regional,
      language: parsedBody.data.language,
    });

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error && error.message === "Missing GROQ_API_KEY"
        ? "Missing GROQ_API_KEY in .env.local."
        : "Chatbot response failed. Check the Groq key and try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
