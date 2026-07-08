import Link from "next/link";
import { Bot, Gauge, Map, Network } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

const cards = [
  {
    title: "Scam Risk Analyzer",
    href: "/dashboard/risk-analyzer",
    metric: "0-100",
    copy: "Classify transcripts and messages with Groq/Llama reasoning.",
    icon: Gauge,
  },
  {
    title: "Fraud Network",
    href: "/dashboard/fraud-graph",
    metric: "20 nodes",
    copy: "Inspect linked phone, UPI, bank, and IP clusters.",
    icon: Network,
  },
  {
    title: "Citizen Chatbot",
    href: "/dashboard/chatbot",
    metric: "4 languages",
    copy: "Generate calm next-step guidance for citizens.",
    icon: Bot,
  },
  {
    title: "Crime Map",
    href: "/dashboard/crime-map",
    metric: "India view",
    copy: "Filter geospatial incident markers by type and severity.",
    icon: Map,
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-cyan-200">
          Command center
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">
          Digital Public Safety Intelligence Platform
        </h1>
        <p className="mt-3 max-w-3xl text-slate-400">
          Prototype operations view for stopping cyber fraud during the scam
          interaction instead of after funds have moved.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.href} href={card.href}>
              <Card className="h-full transition hover:border-cyan-300/40 hover:bg-white/[0.08]">
                <CardHeader>
                  <Icon className="size-5 text-cyan-200" />
                  <CardTitle>{card.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-white">{card.metric}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{card.copy}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Architecture Layers</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm text-slate-300 md:grid-cols-4">
          {["Mock data", "AI reasoning", "Next.js app", "Vercel target"].map(
            (layer) => (
              <div key={layer} className="rounded-md bg-black/20 p-4">
                {layer}
              </div>
            ),
          )}
        </CardContent>
      </Card>
    </div>
  );
}
