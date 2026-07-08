"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Textarea";
import { RiskMeter } from "@/components/RiskMeter";
import { createClient } from "@/lib/supabase/client";
import type { RiskAnalysis } from "@/lib/types";

type RiskLog = {
  id: string;
  input_text: string;
  risk_score: number;
  risk_category: string;
  created_at: string;
};

export default function RiskAnalyzerPage() {
  const [text, setText] = useState(
    "This is Mumbai Police. Your Aadhaar is linked to a parcel containing illegal items. Join this video call now and transfer Rs 48,000 as verification deposit or you will be arrested.",
  );
  const [analysis, setAnalysis] = useState<(RiskAnalysis & { saved?: boolean }) | null>(
    null,
  );
  const [history, setHistory] = useState<RiskLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadHistory() {
    const supabase = createClient();
    const { data } = await supabase
      .from("risk_logs")
      .select("id,input_text,risk_score,risk_category,created_at")
      .order("created_at", { ascending: false })
      .limit(5);
    setHistory((data || []) as RiskLog[]);
  }

  useEffect(() => {
    let isMounted = true;
    const supabase = createClient();

    supabase
      .from("risk_logs")
      .select("id,input_text,risk_score,risk_category,created_at")
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => {
        if (isMounted) setHistory((data || []) as RiskLog[]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function analyze() {
    setLoading(true);
    setError("");
    const response = await fetch("/api/analyze-risk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok || data.error) {
      setError(data.error || "Unable to analyze risk.");
      return;
    }
    setAnalysis(data);
    loadHistory();
  }

  const badgeTone =
    (analysis?.risk_score || 0) >= 70
      ? "red"
      : (analysis?.risk_score || 0) >= 40
        ? "yellow"
        : "green";

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="space-y-5">
        <div>
          <h1 className="text-3xl font-bold text-white">Scam Risk Classifier</h1>
          <p className="mt-2 text-slate-400">
            Paste a call transcript, SMS, or WhatsApp message.
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Analyze suspicious content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea value={text} onChange={(event) => setText(event.target.value)} />
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={analyze} disabled={loading || text.length < 8}>
                {loading ? "Analyzing..." : "Analyze risk"}
              </Button>
              {analysis?.saved ? (
                <Badge tone="green">Saved to history</Badge>
              ) : analysis ? (
                <Badge tone="yellow">Analyzed, not saved</Badge>
              ) : null}
            </div>
            {error ? <p className="text-sm text-red-200">{error}</p> : null}
          </CardContent>
        </Card>

        {analysis ? (
          <Card>
            <CardHeader>
              <CardTitle>Result</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <RiskMeter score={analysis.risk_score} />
              <Badge tone={badgeTone}>{analysis.risk_category}</Badge>
              <p className="leading-7 text-slate-300">{analysis.explanation}</p>
              <div>
                <h3 className="mb-2 font-semibold text-white">Red flags detected</h3>
                <ul className="list-inside list-disc space-y-1 text-sm text-slate-300">
                  {analysis.red_flags.map((flag) => (
                    <li key={flag}>{flag}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Recent history</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {history.length === 0 ? (
            <p className="text-sm text-slate-400">
              No saved analyses yet. Run the classifier after connecting Supabase.
            </p>
          ) : (
            history.map((item) => (
              <article key={item.id} className="rounded-md bg-black/20 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge
                    tone={
                      item.risk_score >= 70
                        ? "red"
                        : item.risk_score >= 40
                          ? "yellow"
                          : "green"
                    }
                  >
                    {item.risk_score}
                  </Badge>
                  <span className="text-xs text-slate-500">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm font-medium text-white">{item.risk_category}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">
                  {item.input_text}
                </p>
              </article>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
