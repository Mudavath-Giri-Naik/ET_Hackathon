export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";

export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

export function getSupabaseProjectHost() {
  try {
    return new URL(supabaseUrl).host;
  } catch {
    return "invalid Supabase URL";
  }
}
