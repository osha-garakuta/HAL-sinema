import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()

    // ユーザー認証チェック
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 })
    }

    const reservationId = params.id

    // 予約が存在し、ユーザーのものかチェック
    const { data: reservation, error: fetchError } = await supabase
      .from("reservations")
      .select("*")
      .eq("id", reservationId)
      .eq("user_id", user.id)
      .single()

    if (fetchError || !reservation) {
      return NextResponse.json({ error: "予約が見つかりません" }, { status: 404 })
    }

    // 既にキャンセル済みかチェック
    if (reservation.status === "cancelled") {
      return NextResponse.json({ error: "この予約は既にキャンセル済みです" }, { status: 400 })
    }

    // 予約をキャンセル状態に更新（cancelled_atカラムを削除）
    const { error: updateError } = await supabase
      .from("reservations")
      .update({
        status: "cancelled",
        updated_at: new Date().toISOString()
      })
      .eq("id", reservationId)

    if (updateError) {
      console.error("Update error:", updateError)
      return NextResponse.json({ error: "キャンセル処理に失敗しました" }, { status: 500 })
    }

    return NextResponse.json({ message: "予約をキャンセルしました" })
  } catch (error) {
    console.error("キャンセル処理エラー:", error)
    return NextResponse.json({ error: "サーバーエラーが発生しました" }, { status: 500 })
  }
}
