import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const incidentType = searchParams.get("type");
  const severity = searchParams.get("severity");
  const supabase = await createClient();

  let query = supabase
    .from("crime_locations")
    .select("*")
    .order("reported_date", { ascending: false });

  if (incidentType && incidentType !== "all") {
    query = query.eq("incident_type", incidentType);
  }

  if (severity && severity !== "all") {
    query = query.eq("severity", severity);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data || []);
}
