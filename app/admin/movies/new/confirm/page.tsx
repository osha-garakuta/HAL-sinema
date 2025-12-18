"use client"

import React, { useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import BackButton from "@/components/BackButton"

export default function ConfirmNewMoviePage() {
  const search = useSearchParams()
  const router = useRouter()
  const title = search.get("title") || ""
  const description = search.get("description") || ""
  const poster_url = search.get("poster_url") || ""
  const genreParam = search.get("genre") || ""
  const duration = Number(search.get("duration") || 0)
  const startDate = search.get("start_date") || ""
  const endDate = search.get("end_date") || ""
  const published = search.get("published") === "true"
  const isPromoted = search.get("is_promoted") === "true"
  const themeColorsParam = search.get("theme_colors") || ""

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const parseGenre = (raw: string): string[] | null => {
    if (!raw) return null
    const trimmed = raw.trim()
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) return parsed.map(String)
      } catch {
        // ignore
      }
    }
    if (trimmed.includes(",")) {
      return trimmed.split(",").map(s => s.trim()).filter(Boolean)
    }
    return [trimmed]
  }

  const parseThemeColors = (raw: string): any | null => {
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }

  const parsedGenre = parseGenre(genreParam)
  // const genreForInsert: string[] | null = parsedGenre && parsedGenre.length ? parsedGenre : null // logic is inside payload now
  const parsedThemeColors = parseThemeColors(themeColorsParam)

  const handleConfirm = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      const payload = {
        title,
        description,
        poster_url: poster_url || null,
        genre: parsedGenre ?? [],
        duration: duration || null,
        published,
        start_date: startDate || null,
        end_date: endDate || null,
        is_promoted: isPromoted,
        theme_colors: parsedThemeColors
      }

      const res = await fetch("/api/admin/movies/insert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const contentType = res.headers.get("content-type") || ""
      const text = await res.text()

      if (!contentType.includes("application/json")) {
        throw new Error(`非JSON応答を受信しました: ${text.slice(0, 300)}`)
      }

      const json = JSON.parse(text)
      if (!res.ok) throw new Error(json?.error || "登録に失敗しました")

      router.push(`/admin/movies/new/complete?id=${encodeURIComponent(String((json.data as any)?.id))}`)
    } catch (err: any) {
      setError(err?.message ?? "登録に失敗しました")
    } finally {
      setIsSubmitting(false)
    }
  }

  const genreForDisplay = parsedGenre ? parsedGenre.join("、") : ""

  const posterPublicUrl = poster_url || "/placeholder.svg"

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-3xl mx-auto">
        <Card className="bg-gray-900 border-gray-800 text-white">
          <CardHeader>
            <CardTitle>入力内容確認</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="font-semibold text-lg">{title || "（タイトル未入力）"}</p>
              <p className="text-sm text-gray-400 whitespace-pre-wrap">{description || "（説明なし）"}</p>

              <div className="flex gap-4 items-start">
                <img
                  src={posterPublicUrl}
                  alt={title}
                  className="w-32 h-48 object-cover rounded bg-gray-800"
                />
                <div className="space-y-1">
                  <p>ジャンル: {genreForDisplay || "未設定"}</p>
                  <p>上映時間: {duration ? `${duration}分` : "未設定"}</p>
                  <p>上映開始: {startDate || "未設定"}</p>
                  <p>上映終了: {endDate || "未設定"}</p>
                  <p className="text-gray-500 text-xs mt-1">※上映期間に合わせて自動公開されます</p>
                  <p>注目の映画: {isPromoted ? "はい" : "いいえ"}</p>
                  {parsedThemeColors && (
                    <div className="flex items-center gap-2 mt-1">
                      <span>テーマカラー:</span>
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: parsedThemeColors.primary, border: "1px solid #666" }} title="Primary" />
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: parsedThemeColors.secondary, border: "1px solid #666" }} title="Secondary" />
                      <div className="w-6 h-4 rounded border border-gray-600" style={{ background: parsedThemeColors.background_gradient }} title="Gradient" />
                    </div>
                  )}
                </div>
              </div>

              {error && <p className="text-sm text-red-400">{error}</p>}

              <div className="mt-6 flex gap-2">
                <Button onClick={handleConfirm} className="bg-blue-600" disabled={isSubmitting}>
                  {isSubmitting ? "登録中..." : "登録する"}
                </Button>
                <Button variant="ghost" onClick={() => router.back()} disabled={isSubmitting}>
                  修正する
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

