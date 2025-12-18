"use client"

import React, { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase/client"
import { addMinutes, format, parse } from "date-fns"
import { DatePickerWithInput } from "@/components/date-picker-with-input"
import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

// スクリーン番号の定義 (1-8)
const SCREENS = Array.from({ length: 8 }, (_, i) => i + 1)

function ScheduleForm() {
    const router = useRouter()
    const searchParams = useSearchParams()

    // URL Params
    const initialMovieId = searchParams.get('movie_id') || ""

    const [movies, setMovies] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)

    // Form States
    const [movieId, setMovieId] = useState(initialMovieId)
    const [screenNo, setScreenNo] = useState("1")
    const [date, setDate] = useState("")
    const [time, setTime] = useState("")

    useEffect(() => {
        const fetchMovies = async () => {
            const { data, error } = await supabase
                .from("movies")
                .select("id, title, duration, published")
                .order("created_at", { ascending: false })

            if (data) setMovies(data)
            setLoading(false)
        }
        fetchMovies()
    }, [])

    // Update state when URL param is available
    useEffect(() => {
        if (initialMovieId) {
            setMovieId(initialMovieId)
        }
    }, [initialMovieId])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErrorMsg(null)
        if (!movieId || !date || !time) {
            setErrorMsg("全ての項目を入力してください")
            return
        }

        setSubmitting(true)
        try {
            const selectedMovie = movies.find(m => m.id.toString() === movieId)
            if (!selectedMovie) throw new Error("映画が見つかりません")

            // 日時を結合してDateオブジェクトを作成
            // 例: date="2023-10-25", time="14:30" -> 2023-10-25T14:30:00
            const dateTimeStr = `${date}T${time}:00`
            const startTime = new Date(dateTimeStr)

            if (isNaN(startTime.getTime())) {
                throw new Error("日時の形式が正しくありません")
            }

            const endTime = addMinutes(startTime, selectedMovie.duration || 120) // デフォルト120分

            const { error } = await supabase.from("schedules").insert({
                movie_id: Number(movieId),
                screen_no: Number(screenNo),
                start_time: startTime.toISOString(),
                end_time: endTime.toISOString(),
            })

            if (error) throw error

            router.push("/admin/movies?tab=schedules")
            router.refresh()
        } catch (err: any) {
            console.error(err)
            setErrorMsg(err.message || "登録に失敗しました")
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <div className="p-8 text-white">読み込み中...</div>

    return (
        <Card className="bg-gray-900 border-gray-800 text-white">
            <CardHeader>
                <CardTitle>上映スケジュール登録</CardTitle>
            </CardHeader>
            <CardContent>
                {errorMsg && (
                    <Alert variant="destructive" className="mb-6 border-red-900 bg-red-900/20 text-red-200">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{errorMsg}</AlertDescription>
                    </Alert>
                )}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <Label>映画作品</Label>
                        <select
                            value={movieId}
                            onChange={(e) => setMovieId(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded p-2 mt-1 text-white"
                            required
                        >
                            <option value="">選択してください</option>
                            {movies.map(movie => (
                                <option key={movie.id} value={movie.id}>
                                    {movie.title} ({movie.duration}分) {!movie.published && "(非公開)"}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <Label>スクリーン</Label>
                        <select
                            value={screenNo}
                            onChange={(e) => setScreenNo(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded p-2 mt-1 text-white"
                        >
                            {SCREENS.map(num => (
                                <option key={num} value={num}>SCREEN {num}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label>上映日</Label>
                            <DatePickerWithInput
                                value={date}
                                onChange={setDate}
                                required
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label>開始時刻</Label>
                            <Input
                                type="time"
                                value={time}
                                onChange={e => setTime(e.target.value)}
                                required
                                className="bg-gray-800 border-gray-700 text-white mt-1"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex gap-2 justify-end">
                        <Button type="button" variant="ghost" onClick={() => router.push("/admin/movies?tab=schedules")}>
                            キャンセル
                        </Button>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={submitting}>
                            {submitting ? "登録中..." : "登録する"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}

export default function NewSchedulePage() {
    return (
        <div className="min-h-screen bg-black text-white p-6">
            <div className="max-w-2xl mx-auto">
                <Suspense fallback={<div>Loading...</div>}>
                    <ScheduleForm />
                </Suspense>
            </div>
        </div>
    )
}
