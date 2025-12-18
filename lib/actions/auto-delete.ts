"use server"

import { createClient } from "@/lib/supabase/server"

/**
 * Checks for movies where 'end_date' is in the past,
 * and updates their status to is_deleted=true.
 */
export async function checkAndDeleteExpiredMovies() {
    const supabase = await createClient()
    const now = new Date()
    // 終了日が昨日のもの（今日を含まない）を対象とするか、終了日が今日より前のものとするか。
    // "上映終了日" が 12/15 なら、12/16になったら削除されるべき。つまり end_date < today
    // supabase date column is YYYY-MM-DD.
    // Logic: end_date < current_date (exclusive)
    const todayStr = now.toISOString().split("T")[0] // YYYY-MM-DD

    try {
        // Find movies with end_date < today AND is_deleted = false
        const { data: expiredMovies, error: findError } = await supabase
            .from("movies")
            .select("id")
            .lt("end_date", todayStr)
            .eq("is_deleted", false)

        if (findError) {
            console.error("Auto-delete check error:", findError)
            return 0
        }

        if (!expiredMovies || expiredMovies.length === 0) return 0

        const movieIds = expiredMovies.map(m => m.id)

        // Update is_deleted = true
        const { error: updateError } = await supabase
            .from("movies")
            .update({ is_deleted: true, published: false })
            .in("id", movieIds)

        if (updateError) {
            console.error("Auto-delete update error:", updateError)
            return 0
        }

        console.log(`Auto-deleted ${movieIds.length} movies: ${movieIds.join(", ")}`)
        return movieIds.length

    } catch (e) {
        console.error("Auto-delete unexpected error:", e)
        return 0
    }
}
