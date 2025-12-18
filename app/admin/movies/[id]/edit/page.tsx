"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase/client"
import { DatePickerWithInput } from "@/components/date-picker-with-input"

const GENRES = ["ドラマ", "サスペンス", "コメディ", "ホラー", "SF", "恋愛", "アニメ"] as const

export default function EditMoviePage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [posterFile, setPosterFile] = useState<File | null>(null)
    const [currentPosterUrl, setCurrentPosterUrl] = useState("")
    const [genre, setGenre] = useState("")
    const [duration, setDuration] = useState<number | "">("")
    const [published, setPublished] = useState(false)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")

    useEffect(() => {
        const fetchMovie = async () => {
            try {
                const { data, error } = await supabase
                    .from("movies")
                    .select("*")
                    .eq("id", params.id)
                    .single()

                if (error) throw error

                setTitle(data.title)
                setDescription(data.description)
                setCurrentPosterUrl(data.poster_url || "")
                // genreは配列で保存されている
                if (Array.isArray(data.genre) && data.genre.length > 0) {
                    setGenre(data.genre[0])
                } else if (typeof data.genre === 'string') {
                    // 古いデータなどが文字列の場合のフォールバック
                    try {
                        const parsed = JSON.parse(data.genre)
                        if (Array.isArray(parsed) && parsed.length > 0) setGenre(parsed[0])
                    } catch {
                        setGenre(data.genre)
                    }
                }

                setDuration(data.duration || "")
                setPublished(data.published)
                setStartDate(data.start_date || "")
                setEndDate(data.end_date || "")
            } catch (error) {
                console.error("Error fetching movie:", error)
                alert("映画情報の取得に失敗しました")
                router.push("/admin/movies")
            } finally {
                setLoading(false)
            }
        }

        fetchMovie()
    }, [params.id, router])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)

        try {
            // Validation
            if (!title) throw new Error("タイトルを入力してください")
            if (!genre) throw new Error("ジャンルを選択してください")
            if (!duration) throw new Error("上映時間を入力してください")

            // Strict Date Validation
            const isValidDate = (d: string) => {
                if (!d) return false
                const parsed = new Date(d)
                if (isNaN(parsed.getTime())) return false
                const [y, m, day] = d.split('-').map(Number)
                if (parsed.getFullYear() !== y || parsed.getMonth() + 1 !== m || parsed.getDate() !== day) {
                    return false
                }
                return true
            }

            const isFutureOrToday = (d: string) => {
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                const target = new Date(d)
                return target >= today
            }

            if (!startDate) throw new Error("上映開始日を入力してください")
            if (!isValidDate(startDate)) throw new Error("上映開始日が正しくありません")
            // Edit page allows past start date for ongoing movies

            if (!endDate) throw new Error("上映終了日を入力してください")
            if (!isValidDate(endDate)) throw new Error("上映終了日が正しくありません")
            if (!isFutureOrToday(endDate)) throw new Error("上映終了日は今日以降の日付を指定してください (過去の日付だと自動削除されます)")

            let poster_url = currentPosterUrl

            if (posterFile) {
                const fileName = `${Date.now()}_${posterFile.name.replace(/\s+/g, "_")}`
                const { error: uploadError } = await supabase.storage
                    .from("posters")
                    .upload(fileName, posterFile, { upsert: true })

                if (uploadError) {
                    throw new Error(uploadError.message)
                }

                const { data } = supabase.storage.from("posters").getPublicUrl(fileName)
                poster_url = data?.publicUrl ?? ""
            }

            // ジャンルは配列として保存
            const genreData = genre ? [genre] : []

            const { error: updateError } = await supabase
                .from("movies")
                .update({
                    title,
                    description,
                    poster_url,
                    genre: genreData, // 配列を直接渡す
                    duration: Number(duration),
                    published,
                    start_date: startDate || null,
                    end_date: endDate || null,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", params.id)

            if (updateError) throw updateError

            router.refresh()
            router.push("/admin/movies")
        } catch (err: any) {
            console.error(err)
            alert(err?.message ?? "更新中にエラーが発生しました")
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="p-8 text-white">読み込み中...</div>

    return (
        <div className="min-h-screen bg-black text-white p-6">
            <div className="max-w-3xl mx-auto">
                <Card className="bg-gray-900 border-gray-800 text-white">
                    <CardHeader>
                        <CardTitle>映画情報編集</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label className="text-sm">タイトル</Label>
                                <Input value={title} onChange={(e) => setTitle(e.target.value)} required className="bg-gray-800" />
                            </div>

                            <div>
                                <Label className="text-sm">説明</Label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full bg-gray-800 p-2 rounded text-white min-h-[100px]"
                                />
                            </div>

                            <div>
                                <Label className="text-sm">ポスター画像</Label>
                                {currentPosterUrl && (
                                    <div className="mb-2">
                                        <img src={currentPosterUrl} alt="Current Poster" className="h-40 object-cover rounded" />
                                    </div>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setPosterFile(e.target.files ? e.target.files[0] : null)}
                                    className="w-full text-sm"
                                />
                                <p className="text-xs text-gray-400 mt-1">※新しい画像を選択すると上書きされます</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm">上映開始日</Label>
                                    <DatePickerWithInput
                                        value={startDate}
                                        onChange={setStartDate}
                                        required
                                    />
                                </div>
                                <div>
                                    <Label className="text-sm">上映終了日</Label>
                                    <DatePickerWithInput
                                        value={endDate}
                                        onChange={setEndDate}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm">ジャンル</Label>
                                    <select
                                        value={genre}
                                        onChange={(e) => setGenre(e.target.value)}
                                        className="w-full bg-gray-800 text-white p-2 rounded"
                                    >
                                        <option value="">選択してください</option>
                                        {GENRES.map((g) => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <Label className="text-sm">上映時間（分）</Label>
                                    <Input
                                        type="number"
                                        value={String(duration)}
                                        onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : "")}
                                        className="bg-gray-800"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <label className="flex items-center gap-2">
                                    <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
                                    <span className="text-sm">公開する</span>
                                </label>
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit" className="bg-blue-600" disabled={saving}>
                                    {saving ? "保存中..." : "保存する"}
                                </Button>
                                <Button type="button" variant="ghost" onClick={() => router.push("/admin/movies")}>キャンセル</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
