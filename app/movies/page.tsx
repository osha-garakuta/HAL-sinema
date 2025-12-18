import Link from "next/link"
import MovieGrid from "@/components/MovieGrid"
import { checkAndDeleteExpiredMovies } from "@/lib/actions/auto-delete"
import { createClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"

export default async function MoviesPage() {
    await checkAndDeleteExpiredMovies()

    const supabase = await createClient()

    // Fetch all movies, ordered by newest first
    const { data: movies, error } = await supabase
        .from("movies")
        .select("*")
        .eq("published", true)
        .neq("is_deleted", true)
        .order("created_at", { ascending: false })

    if (error) {
        console.error("Error fetching movies:", error)
    }

    const {
        data: { user },
    } = await supabase.auth.getUser()

    return (
        <div className="min-h-screen bg-[#fcfcfc] text-[#1a1a1a]">

            <main className="pt-[100px] pb-20">
                <div className="container mx-auto px-[5vw]">
                    <h1 className="text-[3rem] font-bold font-title uppercase tracking-tighter mb-12 border-b-4 border-black inline-block">
                        作品一覧
                    </h1>

                    {/* Grid View */}
                    <MovieGrid movies={movies || []} />

                    {(!movies || movies.length === 0) && (
                        <p className="text-center text-gray-500 mt-20">現在公開中の映画はありません。</p>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="py-12 px-[5vw] border-t border-[#eee] text-center text-[#666] text-sm md:text-left">
                &copy; 2024 HAL-CINEMA.
            </footer>
        </div>
    )
}
