import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { format, isSameDay, parseISO } from "date-fns"
import { ja } from "date-fns/locale"
import MovieScheduleSection from "@/components/MovieScheduleSection"

export default async function MovieDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const movieId = Number.parseInt(params.id)

  // 1. Fetch Movie Details
  const { data: movie, error: movieError } = await supabase
    .from("movies")
    .select("*")
    .eq("id", movieId)
    .eq("published", true)
    .single()

  if (movieError || !movie) {
    notFound()
  }

  // 2. Fetch Future Schedules
  const today = new Date()
  today.setHours(0, 0, 0, 0) // 今日の0時

  const { data: schedulesData, error: scheduleError } = await supabase
    .from("schedules")
    .select("*")
    .eq("movie_id", movieId)
    .gte("start_time", today.toISOString()) // 今日以降のスケジュール
    .order("start_time", { ascending: true })

  if (scheduleError) {
    console.error("Error fetching schedules:", scheduleError)
  }

  // 3. Group Schedules by Date
  const schedules = schedulesData || []

  // ユニークな日付を取得
  const uniqueDates = Array.from(new Set(schedules.map(s => {
    const date = parseISO(s.start_time)
    return format(date, "yyyy-MM-dd")
  })))

  // 表示用日付オブジェクト作成
  const dates = uniqueDates.map(dateStr => {
    const date = parseISO(dateStr)
    const isToday = isSameDay(date, new Date())
    const dayLabel = isToday ? "今日" : format(date, "M/d (E)", { locale: ja })
    return {
      dateStr,
      label: dayLabel,
      isToday
    }
  })

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1a1a] pt-[100px] pb-20">
      {/* Movie Details Hero */}
      <div className="container mx-auto px-[5vw] mb-12">
        <div className="flex flex-col md:flex-row gap-12 items-start">
          <div className="flex-shrink-0 w-full md:w-[300px]">
            <img
              src={movie.poster_url || "/placeholder.svg?height=400&width=300"}
              alt={movie.title}
              className="w-full h-auto object-cover rounded-lg shadow-lg"
            />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-black text-white px-3 py-1 text-xs font-bold tracking-widest uppercase">上映中</span>
              <h1 className="text-4xl md:text-5xl font-bold font-title uppercase tracking-tighter leading-none">{movie.title}</h1>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-[#666] mb-8 font-medium">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                {movie.duration ? `${movie.duration}分` : "時間未設定"}
              </span>
              <span>監督: {movie.author_name || "未設定"}</span>
              <span>ジャンル: {displayGenre(movie.genre)}</span>
            </div>

            <p className="text-lg leading-relaxed text-[#1a1a1a] max-w-2xl mb-8 border-l-4 border-gray-200 pl-4">
              {movie.description}
            </p>

            <div className="bg-gray-50 border border-gray-200 p-4 rounded text-sm text-gray-600 mb-8">
              <p>※23時以降に終了する作品は、18歳未満（高校生以下）の方は保護者の方の同伴であってもご購入いただけません。</p>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Section */}
      <MovieScheduleSection schedules={schedules} dates={dates} movieId={movie.id} />
    </div>
  )
}

function displayGenre(genre: any) {
  if (Array.isArray(genre)) return genre.join(", ")
  return genre || "未設定"
}
