import { createClient } from "@/lib/supabase/server"
import SeatSelection from "@/components/seat-selection"
import { notFound } from "next/navigation"
import { SCREEN_LAYOUTS, TICKET_PRICES } from "@/lib/constants/cinema"
import { format, parseISO } from "date-fns"

// スクリーンIDに基づいてサイズを判定する仮関数
function getScreenSize(screenId: number): "large" | "medium" | "small" {
  // 1-3: Large, 4-5: Medium, 6-8: Small
  if (screenId >= 1 && screenId <= 3) return "large"
  if (screenId >= 4 && screenId <= 5) return "medium"
  if (screenId >= 6 && screenId <= 8) return "small"
  return "large" // default
}

// 時間表示のフォーマット関数（エラーハンドリング付き）
function formatShowtime(timeStr: string | undefined): string {
  if (!timeStr) return "09:25"

  // HH:mm 形式ならそのまま返す（後方互換性）
  if (/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(timeStr)) {
    return timeStr
  }

  try {
    return format(parseISO(timeStr), "HH:mm")
  } catch (e) {
    console.warn("Invalid time format:", timeStr)
    return "09:25"
  }
}

export default async function BookingPage({ params, searchParams }: { params: { id: string }; searchParams: any }) {
  const supabase = await createClient()
  const movieId = Number(params.id)

  const { data: movie, error } = await supabase
    .from("movies")
    .select("*")
    .eq("id", movieId)
    .eq("published", true)
    .single()

  if (error || !movie) return notFound()

  let showtime = searchParams.time || "09:25"

  // URLデコードで "+" がスペースになってしまった場合の補正 (例: "2025-12-15T07:35:00 00:00")
  if (showtime.includes(" ") && !showtime.includes("+")) {
    showtime = showtime.replace(" ", "+")
  }

  const { data: reserved } = await supabase
    .from("reservations")
    .select("seat_number")
    .eq("movie_id", movieId)
    .eq("screening_time", showtime)
    .limit(1000)

  // 重要: supabase の data が null になる場合があるため null 合体で配列化
  const reservedSeats = ((reserved ?? []) as any[]).map((r) => r.seat_number)

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // スクリーン情報の取得
  const screenId = Number(searchParams.screen) || 1

  const { data: screenData } = await supabase
    .from("screens")
    .select("seat_map")
    .eq("name", `SCREEN ${screenId}`)
    .single()

  const seatMap = screenData?.seat_map || SCREEN_LAYOUTS[getScreenSize(screenId)]

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1a1a] pt-[120px] pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Movie Info Header */}
        <div className="mb-8 border-b pb-8">
          <h1 className="text-3xl font-bold font-title uppercase tracking-tighter mb-2">{movie.title}</h1>
          <div className="flex items-center gap-4 text-sm font-bold text-gray-500">
            <span className="bg-black text-white px-2 py-1 rounded-sm text-xs">SCREEN {screenId}</span>
            <span>{formatShowtime(searchParams.time)} START</span>
          </div>
        </div>

        <div className="bg-white p-6 md:p-12 rounded-lg shadow-sm border border-[#eee]">
          <SeatSelection
            seatMap={seatMap}
            reservedSeats={reservedSeats}
            movieId={movieId}
            showtime={searchParams.time || "09:25"}
            screenId={screenId}
            userId={user?.id || ""}
            ticketPrices={TICKET_PRICES}
          />
        </div>
      </div>
    </div>
  )
}
