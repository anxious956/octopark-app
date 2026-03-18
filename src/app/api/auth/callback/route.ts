import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  // If Supabase is not configured, redirect to login
  if (!supabaseUrl || supabaseUrl.includes("placeholder") || !supabaseAnonKey || supabaseAnonKey.includes("placeholder")) {
    return NextResponse.redirect(new URL("/login", requestUrl.origin));
  }

  if (code) {
    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      const { data } = await supabase.auth.exchangeCodeForSession(code);

      if (data.user) {
        // Check if profile exists
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

        if (profile) {
          const redirectPath = profile.role === "operator" ? "/dashboard" : "/map";
          return NextResponse.redirect(new URL(redirectPath, requestUrl.origin));
        }

        // New user from OAuth — create profile as driver by default
        await supabase.from("profiles").insert({
          id: data.user.id,
          role: "driver",
          full_name:
            data.user.user_metadata.full_name ||
            data.user.user_metadata.name ||
            "Kullanici",
          avatar_url: data.user.user_metadata.avatar_url || null,
        });

        return NextResponse.redirect(new URL("/map", requestUrl.origin));
      }
    } catch {
      // Auth exchange failed, redirect to login
    }
  }

  return NextResponse.redirect(new URL("/login", requestUrl.origin));
}
