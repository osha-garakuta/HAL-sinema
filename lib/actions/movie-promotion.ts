"use server"

import { createClient } from "@/lib/supabase/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

export async function toggleMoviePromotion(movieId: number, isPromoted: boolean) {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
        return { success: false, error: "認証されていません" }
    }

    // Use Service Role to bypass RLS for admin operations
    const adminClient = createAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { persistSession: false } }
    )

    try {
        if (isPromoted) {
            // If turning ON promotion:
            // 1. Turn off promotion for ALL movies (reset)
            // 2. Turn on promotion for the target movie

            // Best approach: Update all where is_promoted=true to false
            await adminClient
                .from("movies")
                .update({ is_promoted: false })
                .eq("is_promoted", true)

            // Update target
            const { error } = await adminClient
                .from("movies")
                .update({ is_promoted: true })
                .eq("id", movieId)

            if (error) throw error
        } else {
            // If turning OFF promotion:
            // Just turn it off. No other movie becomes promoted automatically.
            const { error } = await adminClient
                .from("movies")
                .update({ is_promoted: false })
                .eq("id", movieId)

            if (error) throw error
        }

        revalidatePath("/admin/movies")
        revalidatePath("/") // Update top page as well
        return { success: true }
    } catch (error: any) {
        console.error("Failed to toggle promotion:", error)
        return { success: false, error: error?.message || "更新に失敗しました" }
    }
}
