
"use server"

import { createClient } from "@/lib/supabase/server"

export interface MovieSales {
    movieId: number
    reservationCount: number
    estimatedSales: number
}

const PRICE_PER_TICKET = 1800 // 仮の単価

export async function getMovieSales(movieIds: number[]): Promise<MovieSales[]> {
    const supabase = await createClient()

    // 予約数を取得
    // Supabaseでグループ化集計はRPC無しだと難しいので、全件取得してJSで集計するか、
    // 映画ごとにカウントを取得する。映画数が多いとN+1になるが、現状の規模なら許容範囲。
    // ここでは .in() で対象映画の予約を一括取得して計算する。

    const { data: reservations, error } = await supabase
        .from("reservations")
        .select("movie_id")
        .in("movie_id", movieIds)

    if (error) {
        console.error("Error fetching reservation counts:", error)
        return []
    }

    const counts: Record<number, number> = {}
    reservations.forEach((r) => {
        counts[r.movie_id] = (counts[r.movie_id] || 0) + 1
    })

    return movieIds.map(id => ({
        movieId: id,
        reservationCount: counts[id] || 0,
        estimatedSales: (counts[id] || 0) * PRICE_PER_TICKET
    }))
}
