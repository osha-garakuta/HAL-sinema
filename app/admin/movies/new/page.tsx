// typescript
// File: `app/admin/movies/new/page.tsx`
"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase/client"
import { DatePickerWithInput } from "@/components/date-picker-with-input"
import { Switch } from "@/components/ui/switch"
import { extractPaletteFromImage, type ThemePalette } from "@/lib/utils/extract-palette"
import { Loader2, Palette } from "lucide-react"

const GENRES = ["ドラマ", "サスペンス", "コメディ", "ホラー", "SF", "恋愛", "アニメ"] as const

export default function NewMoviePage() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [posterFile, setPosterFile] = useState<File | null>(null)
  const [genre, setGenre] = useState("")
  const [duration, setDuration] = useState<number | "">("")
  const [published, setPublished] = useState(true)
  const [loading, setLoading] = useState(false)

  // Promotion & Theme
  const [isPromoted, setIsPromoted] = useState(false)
  const [themeColors, setThemeColors] = useState<ThemePalette | null>(null)
  const [analyzingColor, setAnalyzingColor] = useState(false)

  // Form state
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const handleAnalyzeColors = async () => {
    if (!posterFile) return
    setAnalyzingColor(true)
    try {
      // Create a temporary URL for the file to analyze
      const objectUrl = URL.createObjectURL(posterFile)
      const palette = await extractPaletteFromImage(objectUrl)
      if (palette) {
        setThemeColors(palette)
      }
      URL.revokeObjectURL(objectUrl)
    } catch (e) {
      console.error("Color analysis failed", e)
      alert("色の解析に失敗しました")
    } finally {
      setAnalyzingColor(false)
    }
  }

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validation
      if (!title) throw new Error("タイトルを入力してください")
      if (!genre) throw new Error("ジャンルを選択してください")
      if (!duration) throw new Error("上映時間を入力してください")

      // Strict Date Validation (Same as before)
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
      if (!isValidDate(startDate)) throw new Error("上映開始日が正しくありません (YYYY-MM-DD形式で実在する日付を入力してください)")
      if (!isFutureOrToday(startDate)) throw new Error("上映開始日は今日以降の日付を指定してください")

      if (!endDate) throw new Error("上映終了日を入力してください")
      if (!isValidDate(endDate)) throw new Error("上映終了日が正しくありません (YYYY-MM-DD形式で実在する日付を入力してください)")
      if (!isFutureOrToday(endDate)) throw new Error("上映終了日は今日以降の日付を指定してください")

      let poster_url = ""

      if (posterFile) {
        const fileName = `${Date.now()}_${posterFile.name.replace(/\s+/g, "_")}`
        const { error: uploadError } = await supabase.storage
          .from("posters")
          .upload(fileName, posterFile, { upsert: true })

        if (uploadError) {
          throw new Error(uploadError.message)
        }

        const { data } = supabase.storage.from("posters").getPublicUrl(fileName)
        poster_url = (data?.publicUrl) ?? ""
      }

      // ジャンルは必ず JSON 配列文字列で渡す
      const genreParam = JSON.stringify(genre ? [genre] : [])

      // Theme Colors handling
      const themeColorsParam = themeColors ? JSON.stringify(themeColors) : ""

      const params = new URLSearchParams({
        title,
        description,
        poster_url,
        genre: genreParam,
        duration: String(duration || ""),
        published: String(published),
        start_date: startDate,
        end_date: endDate,
        is_promoted: String(isPromoted),
        theme_colors: themeColorsParam
      })
      router.push(`/admin/movies/new/confirm?${params.toString()}`)
    } catch (err: any) {
      console.error(err)
      alert(err?.message ?? "アップロード中にエラーが発生しました")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-3xl mx-auto">
        <Card className="bg-gray-900 border-gray-800 text-white">
          <CardHeader>
            <CardTitle>上映映画情報入力</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleNext} className="space-y-4">
              <div>
                <Label className="text-sm">タイトル</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} required className="bg-gray-800 text-white" />
              </div>

              <div>
                <Label className="text-sm">説明</Label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-gray-800 p-2 rounded text-white"
                />
              </div>

              <div>
                <Label className="text-sm">ポスター画像（ファイル）</Label>
                <div className="flex gap-4 items-end">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPosterFile(e.target.files ? e.target.files[0] : null)}
                    className="w-full text-sm"
                  />
                  {posterFile && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={analyzingColor}
                      onClick={handleAnalyzeColors}
                      className="shrink-0"
                    >
                      {analyzingColor ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Palette className="w-4 h-4 mr-2" />}
                      AI配色解析
                    </Button>
                  )}
                </div>
                {themeColors && (
                  <div className="mt-4 p-4 border border-gray-700 rounded-lg bg-gray-800">
                    <p className="text-xs text-gray-400 mb-2">解析されたテーマカラー</p>
                    <div className="flex gap-2">
                      <div className="space-y-1 text-center">
                        <div className="w-10 h-10 rounded-full border border-gray-600" style={{ backgroundColor: themeColors.primary }} />
                        <span className="text-[10px]">Primary</span>
                      </div>
                      <div className="space-y-1 text-center">
                        <div className="w-10 h-10 rounded-full border border-gray-600" style={{ backgroundColor: themeColors.secondary }} />
                        <span className="text-[10px]">Secondary</span>
                      </div>
                      <div className="space-y-1 text-center">
                        <div className="w-10 h-10 rounded-full border border-gray-600" style={{ backgroundColor: themeColors.accent }} />
                        <span className="text-[10px]">Accent</span>
                      </div>
                      <div className="space-y-1 text-center flex-grow">
                        <div className="w-full h-10 rounded-md border border-gray-600" style={{ background: themeColors.background_gradient }} />
                        <span className="text-[10px]">Gradient Preview</span>
                      </div>
                    </div>
                  </div>
                )}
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
                    aria-label="ジャンルを選択"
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
                    className="bg-gray-800 text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-gray-800 pt-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm cursor-pointer" htmlFor="promote-switch">この映画を「注目の映画」に設定する</Label>
                  <Switch
                    id="promote-switch"
                    checked={isPromoted}
                    onCheckedChange={setIsPromoted}
                  />
                </div>
                {/* 自動公開 (常に公開許可状態とし、期間で制御) */}
                <div className="flex items-center justify-between opacity-50 pointer-events-none hidden">
                  <Label className="text-sm cursor-pointer" htmlFor="publish-switch">公開する</Label>
                  <Switch
                    id="publish-switch"
                    checked={true}
                    disabled
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="bg-blue-600" disabled={loading}>
                  {loading ? "アップロード中..." : "確認へ"}
                </Button>
                <Button variant="ghost" type="button" onClick={() => router.push("/admin/movies")}>キャンセル</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

