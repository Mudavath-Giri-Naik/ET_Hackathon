import { FraudGraph } from "@/components/FraudGraph";

export default function FraudGraphPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-white">Fraud Network Graph</h1>
        <p className="mt-2 text-slate-400">
          Force-directed view of linked mock fraud records from Supabase.
        </p>
      </div>
      <FraudGraph />
    </div>
  );
}
