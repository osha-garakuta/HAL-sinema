// typescript
// File: `components/MovieGenreSelect.tsx`
"use client"
import React from "react"

export const GENRES = ["ドラマ", "サスペンス", "コメディ", "ホラー", "SF", "恋愛", "アニメ"] as const
type Genre = typeof GENRES[number]

type Props = {
  value?: string | string[]
  onChange: (v: string | string[]) => void
  multiple?: boolean
  id?: string
  className?: string
}

export default function MovieGenreSelect({ value, onChange, multiple = false, id, className }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (multiple) {
      const selected = Array.from(e.target.selectedOptions).map(o => o.value)
      onChange(selected)
    } else {
      onChange(e.target.value)
    }
  }

  return (
    <div className={className}>
      <label htmlFor={id} className="block mb-1 text-sm text-slate-200">ジャンル</label>
      <select
        id={id}
        multiple={multiple}
        value={multiple ? (Array.isArray(value) ? value : []) : (typeof value === "string" ? value : "")}
        onChange={handleChange}
        className="w-full bg-gray-800 text-white p-2 rounded"
        aria-label="映画のジャンル"
      >
        {!multiple && <option value="">選択してください</option>}
        {GENRES.map(g => (
          <option key={g} value={g}>{g}</option>
        ))}
      </select>
    </div>
  )
}

