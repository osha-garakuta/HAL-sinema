"use client"

import { Button } from "@/components/ui/button"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface CancelButtonProps {
  reservationId: string
  screeningTime: string
  status: string
}

export default function CancelButton({ reservationId, screeningTime, status }: CancelButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleCancel = async () => {
    if (!confirm("本当に予約をキャンセルしますか？")) {
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch(`/api/reservations/${reservationId}/cancel`, {
        method: "PATCH",
      })

      const data = await response.json()

      if (response.ok) {
        alert("予約をキャンセルしました")
        router.refresh()
      } else {
        alert(data.error || "キャンセルに失敗しました")
      }
    } catch (error) {
      alert("キャンセル処理中にエラーが発生しました")
    } finally {
      setIsLoading(false)
    }
  }

  if (status === "cancelled") {
    return (
      <Button
        variant="secondary"
        size="sm"
        disabled
        className="bg-gray-100 text-gray-500"
      >
        キャンセル済み
      </Button>
    )
  }

  if (status !== "reserved") {
    return (
      <Button
        variant="secondary"
        size="sm"
        disabled
        className="bg-gray-100 text-gray-500"
      >
        キャンセル不可
      </Button>
    )
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleCancel}
      disabled={isLoading}
      className="bg-red-600 hover:bg-red-700"
    >
      {isLoading ? "処理中..." : "キャンセル"}
    </Button>
  )
}
