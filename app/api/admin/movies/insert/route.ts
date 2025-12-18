import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Vibrant } from "node-vibrant/node";

const SUPABASE_URL = process.env.SUPABASE_URL ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY が未設定です（.env.local を確認して再起動してください）");
}

const serverSupabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

export async function POST(req: Request) {
  try {
    console.log("POST /api/admin/movies/insert called on server");
    console.log("SUPABASE_URL present:", !!SUPABASE_URL);
    console.log("SERVICE_ROLE_KEY present (masked):", SERVICE_ROLE_KEY ? `${SERVICE_ROLE_KEY.slice(0, 6)}...` : "no");

    const contentType = (req.headers.get("content-type") ?? "").toLowerCase();
    let title = "";
    let description = "";
    let genre: string[] = [];
    let duration: number | null = null;
    let published = false;
    let poster_url: string | null = null;

    let start_date: string | null = null;
    let end_date: string | null = null;
    let is_promoted: boolean = false;
    let theme_colors: any | null = null;

    if (contentType.includes("application/json")) {
      const json = await req.json();
      title = String(json?.title ?? "");
      description = String(json?.description ?? "");
      genre = Array.isArray(json?.genre) ? json.genre : [];
      duration = json?.duration ?? null;
      // published = json?.published ?? false; 
      published = true; // Always true for auto-publish feature
      poster_url = json?.poster_url ?? null;
      start_date = json?.start_date ?? null;
      end_date = json?.end_date ?? null;
      is_promoted = json?.is_promoted ?? false;
      theme_colors = json?.theme_colors ?? null;
    } else if (contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded")) {
      const form = await req.formData();
      title = String(form.get("title") ?? "");
      const posterFile = form.get("poster") as File | null;

      if (posterFile && posterFile.name) {
        const bucket = "posters";
        const fileName = `${Date.now()}_${posterFile.name.replace(/\s+/g, "_")}`;
        const arrayBuffer = await posterFile.arrayBuffer();

        const { error: uploadError } = await serverSupabase.storage
          .from(bucket)
          .upload(fileName, new Uint8Array(arrayBuffer), { upsert: true });

        if (uploadError) {
          console.error("Upload error:", uploadError);
          throw uploadError;
        }

        const { data: publicData } = serverSupabase.storage
          .from(bucket)
          .getPublicUrl(fileName);

        poster_url = publicData.publicUrl;
        console.log("Generated public URL:", poster_url);
      }
    }

    // Auto-generate theme colors if missing and poster exists
    if (!theme_colors && poster_url) {
      try {
        console.log("Auto-generating theme colors from:", poster_url);
        // Use node-vibrant (Server side)
        const palette = await Vibrant.from(poster_url).getPalette();
        const vibrant = palette.Vibrant?.hex || '#000000';
        const darkVibrant = palette.DarkVibrant?.hex || '#000000';
        const lightVibrant = palette.LightVibrant?.hex || '#ffffff';
        const muted = palette.Muted?.hex || '#666666';

        theme_colors = {
          primary: vibrant,
          secondary: darkVibrant,
          muted: muted,
          accent: lightVibrant,
          background_gradient: `linear-gradient(135deg, ${vibrant} 0%, ${darkVibrant} 100%)`
        };
      } catch (colorErr) {
        console.error("Failed to auto-generate theme colors:", colorErr);
        // Continue without theme_colors (null)
      }
    }

    // If promoted, unpromote all others first
    if (is_promoted) {
      await serverSupabase
        .from("movies")
        .update({ is_promoted: false })
        .neq("id", -1) // Unsafe update protection usually requires condition
    }

    const { data: inserted, error: insertErr } = await serverSupabase
      .from("movies")
      .insert([{
        title, description, poster_url, genre, duration, published, start_date, end_date,
        is_promoted, theme_colors
      }])
      .select("id")
      .single();

    if (insertErr) {
      console.error("insert error:", insertErr);
      const status = insertErr.message.includes("row-level security") ? 403 : 500;
      return NextResponse.json({ error: insertErr.message }, { status, headers: { "x-used-service-role": !!SERVICE_ROLE_KEY ? "yes" : "no" } });
    }

    if (!inserted || !("id" in inserted)) {
      console.error("insert returned no id:", inserted);
      return NextResponse.json({ error: "insert failed: no id returned" }, { status: 500, headers: { "x-used-service-role": !!SERVICE_ROLE_KEY ? "yes" : "no" } });
    }

    return NextResponse.json({ data: { id: (inserted as any).id } }, { status: 201, headers: { "x-used-service-role": !!SERVICE_ROLE_KEY ? "yes" : "no" } });
  } catch (e: any) {
    console.error("unexpected error:", e);
    return NextResponse.json({ error: e?.message ?? "server error" }, { status: 500, headers: { "x-used-service-role": !!SERVICE_ROLE_KEY ? "yes" : "no" } });
  }
}
