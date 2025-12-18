
import { createClient } from "@/lib/supabase/server"
import { Search, User } from "lucide-react"
import Link from "next/link"
import MovieScrollList from "@/components/MovieScrollList"
import { Button } from "@/components/ui/button"

// Page specific styles mirroring the HTML structure provided
const dSectionStyle = {
  padding: "80px 5vw",
  position: "relative" as const,
  borderBottom: "1px solid #eee"
}

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch movies
  const { data: movies, error } = await supabase
    .from("movies")
    .select("*")
    .eq("published", true)

  if (error) {
    console.error("Error fetching movies:", error)
  }

  // Filter and Sort Movies
  // Use JST for date calculation to ensure "TODAY" matches user expectation in Japan
  const now = new Date()
  const jstNow = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const todayStr = jstNow.toISOString().split("T")[0]

  const allMovies = movies || []

  const nowShowing = allMovies.filter(movie => {
    if (!movie.start_date || !movie.end_date) return false
    return movie.start_date <= todayStr && movie.end_date >= todayStr
  })

  // Sort Now Showing by creation or priority if needed? default order is fine.
  nowShowing.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  const upcomingMovies = allMovies.filter(movie => {
    if (!movie.start_date) return false
    return movie.start_date > todayStr
  })

  // Sort Upcoming by date (nearest first)
  upcomingMovies.sort((a, b) => a.start_date.localeCompare(b.start_date))

  // Use the promoted movie for Hero, or fallback to the newest created
  const promotedMovie = allMovies.find(m => m.is_promoted)
  const heroMovie = promotedMovie || allMovies.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())?.[0]

  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1a1a]">

      <main className="pt-[80px]"> {/* Add padding for fixed header */}
        {/* Section 1: Hero */}
        <section id="D-hero" className="flex flex-col md:flex-row items-center justify-between min-h-[50vh] px-[5vw] py-[80px] md:pt-[150px]">
          <div className="D-hero-text text-center md:text-left">
            <h1 className="text-[15vw] md:text-[clamp(3rem,10vw,7rem)] leading-[0.9] uppercase tracking-[-3px]">
              NEXT<br />
              GENERATION<br />
              TICKET
            </h1>
            <p className="mt-[20px] max-w-[400px] text-[#444] mx-auto md:mx-0">
              映画のコマ送りのように、途切れることのない体験を。
            </p>
          </div>
          <div className="mt-[20px] md:mt-0">
            {/* Hero Image */}
            <img
              src={heroMovie?.poster_url || "https://placehold.co/600x400/000000/ffffff?text=Dramatic+Film+Still"}
              alt="Dramatic Film Still"
              className="w-[80vw] h-[300px] md:w-[35vw] md:h-[400px] object-cover border-[5px] border-black shadow-2xl skew-x-[-2deg]"
            />
          </div>
        </section>

        {/* Section 2: Now Showing */}
        {nowShowing.length > 0 && (
          <section id="D-now-showing" style={dSectionStyle}>
            <h2 className="text-[2rem] mb-[50px] inline-block border-b-[2px] border-black pb-[5px]">
              公開中の映画
            </h2>
            <MovieScrollList movies={nowShowing} />
          </section>
        )}

        {/* Section 3: Upcoming Listings */}
        <section id="D-listings" style={dSectionStyle} className="!border-b-0">
          <h2 className="text-[2rem] mb-[50px] inline-block border-b-[2px] border-black pb-[5px]">
            公開予定のストリップ
          </h2>

          <MovieScrollList movies={upcomingMovies} />

        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 px-[5vw] border-t border-[#eee] text-center text-[#666] text-sm md:text-left">
        &copy; 2024 HAL-CINEMA. CONCEPT D.
      </footer>
    </div>
  )
}

