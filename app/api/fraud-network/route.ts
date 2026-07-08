import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { FraudRecord } from "@/lib/types";

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fraud_records")
    .select("*")
    .order("reported_count", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const records = (data || []) as FraudRecord[];
  const nodes = records.map((record) => ({
    id: record.id,
    label: record.phone_number,
    upi: record.upi_id,
    bank: record.shared_bank,
    ipBlock: record.shared_ip_block,
    reportedCount: record.reported_count,
    riskLevel: record.risk_level,
    record,
  }));

  const validIds = new Set(records.map((record) => record.id));
  const edges = records.flatMap((record) =>
    (record.linked_to || [])
      .filter((target) => validIds.has(target))
      .map((target) => ({
        source: record.id,
        target,
      })),
  );

  return NextResponse.json({ nodes, edges });
}
