"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase/client"

// DBのseat_mapの型定義
export interface SeatMapColumn {
  type: "seat" | "aisle"
  count?: number // typeがseatの場合の座席数
  start?: number // typeがseatの場合の開始番号
  width?: number // aisleの幅（必要であれば）
}

export interface SeatMap {
  rows: string[]
  columns: SeatMapColumn[]
}

interface SeatSelectionProps {
  seatMap: SeatMap // DBから取得したマップ
  reservedSeats?: string[]
  movieId: number
  showtime: string
  screenId: number
  userId: string
  ticketPrices: { name: string; price: number; type_code: string }[]
}

export default function SeatSelection({
  seatMap,
  reservedSeats = [],
  movieId,
  showtime,
  screenId,
  userId,
  ticketPrices,
}: SeatSelectionProps) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  // チケット種別の選択状態: { "A1": "general", "A2": "student" }
  const [seatTicketTypes, setSeatTicketTypes] = useState<Record<string, string>>({})

  const [isBooking, setIsBooking] = useState(false)
  const router = useRouter()

  const hasUser = Boolean(userId)

  const toggleSeat = (seatId: string) => {
    if (reservedSeats.includes(seatId)) return

    setSelectedSeats((prev) => {
      const isSelected = prev.includes(seatId)
      if (isSelected) {
        // 解除時はチケット選択も消す
        const newTypes = { ...seatTicketTypes }
        delete newTypes[seatId]
        setSeatTicketTypes(newTypes)
        return prev.filter((id) => id !== seatId)
      } else {
        // 選択時はデフォルトで「一般」とする
        const defaultType = ticketPrices.find(p => p.type_code === 'general')?.type_code || 'general'
        setSeatTicketTypes(prevTypes => ({
          ...prevTypes,
          [seatId]: defaultType
        }))
        return [...prev, seatId]
      }
    })
  }

  const handleTypeChange = (seatId: string, typeCode: string) => {
    setSeatTicketTypes(prev => ({
      ...prev,
      [seatId]: typeCode
    }))
  }

  const getSeatStatus = (seatId: string) => {
    if (reservedSeats.includes(seatId)) return "reserved"
    if (selectedSeats.includes(seatId)) return "selected"
    return "available"
  }

  const getSeatClass = (status: string) => {
    switch (status) {
      case "reserved":
        return "bg-gray-200 cursor-not-allowed text-gray-400 border border-gray-200"
      case "selected":
        return "bg-black text-white border-black"
      default:
        return "bg-white border-2 border-gray-300 hover:border-black cursor-pointer text-gray-700"
    }
  }

  const handleBooking = async () => {
    if (!hasUser) {
      router.push(`/auth/login`)
      return
    }
    if (selectedSeats.length === 0) return
    setIsBooking(true)
    try {
      const reservations = selectedSeats.map((seat) => {
        // 料金を計算
        const typeCode = seatTicketTypes[seat]
        // const price = ticketPrices.find(t => t.type_code === typeCode)?.price || 1800

        return {
          user_id: userId,
          movie_id: movieId,
          screening_time: showtime, // 予約テーブルのカラム定義要確認
          seat_number: seat,
          status: "reserved",
          // screen_id: screenId, // DBにカラムがないため一旦コメントアウト
          // ticket_type: typeCode // DBにカラムがないため一旦コメントアウト
        }
      })

      // NOTE: 実際には reservations テーブルのスキーマに合わせて修正が必要
      // ここでは既存のコードを踏襲しつつ、新しいカラム（screen_id, ticket_type）を使用想定
      // エラーが出ないよう、とりあえず既存の必須カラムのみにするか、DB更新が必要

      const { error } = await supabase.from("reservations").insert(reservations)

      if (error) {
        console.error("Booking error:", error)
        alert(error.message || "予約に失敗しました。")
        return
      }

      router.push("/profile?booking=success")
    } catch (err) {
      console.error("Booking unexpected error:", err)
      alert("予約に失敗しました。しばらくしてから再度お試しください。")
    } finally {
      setIsBooking(false)
    }
  }

  const totalPrice = useMemo(() => {
    return selectedSeats.reduce((sum, seat) => {
      const typeCode = seatTicketTypes[seat]
      const price = ticketPrices.find(t => t.type_code === typeCode)?.price || 0
      return sum + price
    }, 0)
  }, [selectedSeats, seatTicketTypes, ticketPrices])

  return (
    <div className="text-[#1a1a1a] max-w-4xl mx-auto">
      {/* Screen Visual */}
      <div className="mb-12">
        <div className="w-full h-2 bg-gray-200 mb-2 rounded-full relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-400 to-transparent opacity-30"></div>
        </div>
        <p className="text-center text-xs text-gray-400 uppercase tracking-widest">SCREEN</p>
      </div>

      <div className="space-y-2 mb-12 overflow-x-auto pb-4">
        {seatMap.rows.map((row) => (
          <div key={row} className="flex items-center justify-center gap-1 min-w-max">
            <div className="w-8 text-center font-bold text-gray-400">{row}</div>

            <div className="flex items-center">
              {seatMap.columns.map((block, blockIndex) => {
                if (block.type === "aisle") {
                  return <div key={`aisle-${blockIndex}`} className="w-8" /> // 通路
                }

                if (block.type === "seat" && block.count && block.start) {
                  return (
                    <div key={`block-${blockIndex}`} className="flex gap-1 mx-1">
                      {Array.from({ length: block.count }, (_, i) => {
                        const seatNum = block.start! + i
                        const seatId = `${row}${seatNum}`
                        const status = getSeatStatus(seatId)
                        return (
                          <button
                            key={seatId}
                            onClick={() => toggleSeat(seatId)}
                            disabled={status === "reserved"}
                            aria-label={`seat-${seatId}`}
                            className={`w-8 h-8 flex items-center justify-center text-xs font-medium rounded transition-all transform hover:scale-105 ${getSeatClass(status)}`}
                            title={status === "reserved" ? `${seatId} - 予約済` : seatId}
                          >
                            {seatNum}
                          </button>
                        )
                      })}
                    </div>
                  )
                }
                return null
              })}
            </div>

            <div className="w-8 text-center font-bold text-gray-400">{row}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t border-gray-200 pt-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 選択中の座席と料金選択 */}
          <div className="flex-1 space-y-4">
            <h3 className="font-bold text-lg mb-4">選択中の座席・チケット</h3>
            {selectedSeats.length === 0 ? (
              <p className="text-gray-500 text-sm">座席を選択してください</p>
            ) : (
              <div className="space-y-3">
                {selectedSeats.map(seat => (
                  <div key={seat} className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200">
                    <span className="font-bold text-lg w-12">{seat}</span>
                    <select
                      className="bg-white border border-gray-300 text-sm rounded p-2"
                      value={seatTicketTypes[seat] || ""}
                      onChange={(e) => handleTypeChange(seat, e.target.value)}
                    >
                      {ticketPrices.map(tp => (
                        <option key={tp.type_code} value={tp.type_code}>
                          {tp.name} (¥{tp.price.toLocaleString()})
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 合計とボタン */}
          <div className="w-full lg:w-80 bg-gray-50 p-6 rounded-lg h-fit">
            <div className="flex justify-between items-baseline mb-6 border-b border-gray-200 pb-4">
              <span className="text-sm text-gray-600">合計金額</span>
              <span className="text-3xl font-bold">¥{totalPrice.toLocaleString()}</span>
            </div>

            <div className="flex gap-4 text-xs text-gray-500 mb-6 justify-center">
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-white border border-gray-400 rounded-sm" /> 空席</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-black rounded-sm" /> 選択</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-gray-300 rounded-sm" /> 予約済</span>
            </div>

            {hasUser ? (
              <Button onClick={handleBooking} disabled={selectedSeats.length === 0 || isBooking} className="w-full bg-black hover:bg-gray-800 text-white font-bold py-4 rounded transition-all text-lg">
                {isBooking ? "処理中..." : "予約して決済へ"}
              </Button>
            ) : (
              <Button onClick={() => router.push("/auth/login")} className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded">
                ログインして予約
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
