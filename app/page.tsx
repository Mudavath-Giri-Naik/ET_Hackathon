import Link from "next/link";
import { ArrowRight, Bot, Gauge, Map, Network, ShieldCheck } from "lucide-react";
import { buttonClassName } from "@/components/ui/Button";

const features = [
  {
    title: "Scam Risk Classifier",
    copy: "Analyze call transcripts, SMS, and WhatsApp messages before a payment is made.",
    icon: Gauge,
  },
  {
    title: "Fraud Network Graph",
    copy: "Cluster phone numbers, UPI IDs, banks, and IP blocks into inspectable networks.",
    icon: Network,
  },
  {
    title: "Citizen Fraud Shield",
    copy: "A multilingual assistant that tells citizens what to do in the moment.",
    icon: Bot,
  },
  {
    title: "Geospatial Crime Map",
    copy: "Map mock incident hotspots across India with severity and incident filters.",
    icon: Map,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto grid min-h-[92vh] w-full max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-sm font-medium text-cyan-100">
            <ShieldCheck className="size-4" />
            Built for ET AI Hackathon 2026
          </div>
          <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-white md:text-6xl">
            India lost Rs 22,495 crore to cyber fraud in 2025. We are stopping it
            before the money moves.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            A digital public safety intelligence platform for real-time scam
            risk analysis, linked fraud networks, citizen guidance, and
            geospatial cybercrime visibility.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className={buttonClassName({ size: "lg" })}>
              Launch Platform
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/dashboard"
              className={buttonClassName({ variant: "secondary", size: "lg" })}
            >
              View Dashboard
            </Link>
          </div>
        </div>

        <div className="grid gap-4 rounded-lg border border-white/10 bg-white/[0.05] p-4">
          <div className="rounded-lg bg-black/30 p-5">
            <p className="text-sm font-medium text-slate-400">Live risk simulation</p>
            <div className="mt-4 grid gap-3">
              {[
                ["Digital arrest call", "92", "Critical"],
                ["KYC update SMS", "74", "High"],
                ["Verified bank alert", "12", "Safe"],
              ].map(([label, score, status]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.04] p-3"
                >
                  <span className="text-sm text-slate-200">{label}</span>
                  <span className="font-bold text-cyan-200">
                    {score}/100 {status}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="rounded-lg border border-white/10 bg-black/20 p-4"
                >
                  <Icon className="mb-3 size-5 text-cyan-200" />
                  <h2 className="font-semibold text-white">{feature.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {feature.copy}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <footer className="border-t border-white/10 px-6 py-6 text-center text-sm text-slate-400">
        Built for ET AI Hackathon 2026 - Problem Statement: Digital Public Safety
      </footer>
    </main>
  );
}
