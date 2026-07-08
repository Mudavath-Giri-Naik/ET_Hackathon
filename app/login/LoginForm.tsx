"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseProjectHost } from "@/lib/supabase/config";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const projectHost = getSupabaseProjectHost();

  async function handlePasswordAuth() {
    setLoading(true);
    setMessage("");
    setDetails("");
    const supabase = createClient();
    const authCall =
      mode === "login"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/api/auth/callback?next=${next}`,
            },
          });
    const { error } = await authCall;
    setLoading(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    if (mode === "signup") {
      setMessage("Check your email to confirm the account, then sign in.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  async function handleGoogle() {
    setLoading(true);
    setMessage("");
    setDetails("");
    const supabase = createClient();
    const redirectTo = new URL("/api/auth/callback", window.location.origin);
    redirectTo.searchParams.set("next", next);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectTo.toString(),
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      setLoading(false);
      setMessage(error.message);
      setDetails(
        `Google OAuth was requested from Supabase project ${projectHost}. If you enabled Google in a different Supabase project, update NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then restart npm run dev.`,
      );
      return;
    }

    if (!data.url) {
      setLoading(false);
      setMessage("Supabase did not return a Google OAuth URL.");
      setDetails(`Connected Supabase project: ${projectHost}`);
      return;
    }

    window.location.assign(data.url);
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="mb-2 grid size-11 place-items-center rounded-lg bg-cyan-400 text-slate-950">
          <ShieldAlert className="size-5" />
        </div>
        <CardTitle>Access Public Safety AI</CardTitle>
        <p className="text-sm text-slate-400">
          Sign in with email/password or continue with Google.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-md bg-black/20 p-1">
          <Button
            variant={mode === "login" ? "default" : "ghost"}
            onClick={() => setMode("login")}
          >
            Login
          </Button>
          <Button
            variant={mode === "signup" ? "default" : "ghost"}
            onClick={() => setMode("signup")}
          >
            Sign up
          </Button>
        </div>
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button
          className="w-full"
          onClick={handlePasswordAuth}
          disabled={loading || !email || !password}
        >
          {loading ? "Working..." : mode === "login" ? "Login" : "Create account"}
        </Button>
        <Button
          className="w-full"
          variant="secondary"
          onClick={handleGoogle}
          disabled={loading}
        >
          Continue with Google
        </Button>
        <p className="text-xs text-slate-500">Supabase project: {projectHost}</p>
        {message ? <p className="text-sm text-amber-200">{message}</p> : null}
        {details ? <p className="text-xs leading-5 text-slate-400">{details}</p> : null}
      </CardContent>
    </Card>
  );
}
