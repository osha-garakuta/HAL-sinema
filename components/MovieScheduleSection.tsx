"use client"

import React, { useState } from "react"
import Link from "next/link"
import { format, parseISO } from "date-fns"

type Schedule = {
    id: number
    screen_no: number
    start_time: string
    end_time: string
    status?: string
}

type DateInfo = {
    dateStr: string
    label: string
    isToday: boolean
}

interface MovieScheduleSectionProps {
    schedules: Schedule[]
    dates: DateInfo[]
    movieId: number
}

export default function MovieScheduleSection({ schedules, dates, movieId }: MovieScheduleSectionProps) {
    // デフォルトで最初の日付を選択。日付がない場合はnull
    const [selectedDate, setSelectedDate] = useState<string | null>(dates.length > 0 ? dates[0].dateStr : null)

    // 選択された日付のスケジュールをフィルタリング
    const filteredSchedules = schedules.filter(s => {
        if (!selectedDate) return false
        const scheduleDate = format(parseISO(s.start_time), "yyyy-MM-dd")
        return scheduleDate === selectedDate
    })

    if (dates.length === 0) {
        return (
            <div className="container mx-auto px-[5vw]">
                <h2 className="text-2xl font-bold font-title uppercase tracking-tighter mb-6 border-b-2 border-black inline-block">
                    上映スケジュール
                </h2>
                <p className="text-gray-500">現在予定されている上映スケジュールはありません。</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-[5vw]">
            <h2 className="text-2xl font-bold font-title uppercase tracking-tighter mb-6 border-b-2 border-black inline-block">
                上映スケジュール
            </h2>

            {/* Date Selection */}
            <div className="flex overflow-x-auto gap-2 mb-8 pb-2">
                {dates.map((date, index) => {
                    const isSelected = selectedDate === date.dateStr
                    return (
                        <button
                            key={index}
                            onClick={() => setSelectedDate(date.dateStr)}
                            className={`flex-shrink-0 px-6 py-3 border rounded transition-all ${isSelected
                                ? "bg-black text-white border-black"
                                : "bg-white text-gray-500 border-gray-200 hover:border-black hover:text-black"
                                }`}
                        >
                            <div className="text-sm font-bold">{date.label}</div>
                        </button>
                    )
                })}
            </div>

            {/* Times Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSchedules.length > 0 ? (
                    filteredSchedules.map((showtime) => {
                        const start = parseISO(showtime.start_time)
                        const end = parseISO(showtime.end_time)
                        const timeStr = format(start, "HH:mm")
                        const endTimeStr = format(end, "HH:mm")
                        // 現時点より前のスケジュールは受付終了とする簡易ロジック
                        const isPast = new Date() > start
                        const isFull = false // 満席判定はまだ実装されていないため仮
                        const isAvailable = !isPast && !isFull

                        return (
                            <div key={showtime.id} className="bg-white border border-gray-200 p-6 rounded-lg hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <div className="text-2xl font-bold font-title">
                                            {timeStr} <span className="text-base font-normal text-gray-400">~ {endTimeStr}</span>
                                        </div>
                                        <div className="text-xs text-gray-500 font-bold mt-1 uppercase tracking-wider">SCREEN {showtime.screen_no}</div>
                                    </div>
                                </div>

                                {!isAvailable ? (
                                    <div className="w-full py-3 bg-gray-100 text-gray-400 text-center font-bold text-sm rounded cursor-not-allowed">
                                        {isPast ? "受付終了" : "満席"}
                                    </div>
                                ) : (
                                    <Link
                                        href={`/booking/${movieId}?time=${encodeURIComponent(showtime.start_time)}&screen=${showtime.screen_no}`}
                                        className="block"
                                    >
                                        <button className="w-full py-3 bg-black text-white text-center font-bold text-sm rounded hover:bg-gray-800 transition-colors uppercase tracking-widest">
                                            座席選択
                                        </button>
                                    </Link>
                                )}
                            </div>
                        )
                    })
                ) : (
                    <p className="text-gray-500 col-span-full">この日の上映スケジュールはありません。</p>
                )}
            </div>
        </div>
    )
}
