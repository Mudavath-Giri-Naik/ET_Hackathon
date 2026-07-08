import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { invokeJsonPrompt } from "@/lib/groq";
import { riskSystemPrompt } from "@/lib/prompts";
import type { RiskAnalysis } from "@/lib/types";

const bodySchema = z.object({
  text: z.string().trim().min(8).max(8000),
});

const responseSchema = z.object({
  risk_score: z.number().int().min(0).max(100),
  risk_category: z.enum([
    "Digital Arrest",
    "Investment Scam",
    "KYC Fraud",
    "Courier Scam",
    "Sextortion",
    "Job Scam",
    "Safe",
  ]),
  red_flags: z.array(z.string()).max(5),
  explanation: z.string(),
});

export async function POST(request: NextRequest) {
  const parsedBody = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Provide suspicious text between 8 and 8000 characters." },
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
    const rawAnalysis = await invokeJsonPrompt<RiskAnalysis>({
      system: riskSystemPrompt,
      human: "Text to analyze:\n\n{text}",
      input: { text: parsedBody.data.text },
    });

    const analysis = responseSchema.parse(rawAnalysis);
    const { error: insertError } = await supabase.from("risk_logs").insert({
      user_id: user.id,
      input_text: parsedBody.data.text,
      risk_score: analysis.risk_score,
      risk_category: analysis.risk_category,
      red_flags: analysis.red_flags,
    });

    if (insertError) {
      return NextResponse.json(
        { ...analysis, saved: false, warning: insertError.message },
        { status: 200 },
      );
    }

    return NextResponse.json({ ...analysis, saved: true });
  } catch (error) {
    const message =
      error instanceof Error && error.message === "Missing GROQ_API_KEY"
        ? "Missing GROQ_API_KEY in .env.local."
        : "Risk analysis failed. Check the Groq key and try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
