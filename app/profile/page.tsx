import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User, Ticket, Calendar } from "lucide-react"
import { redirect } from "next/navigation"
import Link from "next/link"
import LogoutButton from "@/components/logout-button"
import BackToTopButton from "@/components/BackToTopButton"
import LeftBackButton from "@/components/LeftBackButton"
import CancelButton from "@/components/CancelButton"

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: { booking?: string }
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).single()

  const { data: reservations } = await supabase
    .from("reservations")
    .select(`
      *,
      movies (
        title,
        poster_url
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const bookingSuccess = searchParams.booking === "success"

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1a1a1a] p-8 pt-24">
      {/* Header */}
      <header className="shadow-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-gray-900"></h1>
          </div>

          {/* ここでトップへ戻るボタンを直接追加（ファイル分割不要） */}
          <div className="flex items-center gap-2">
            <LogoutButton />
          </div>
        </div>
      </header>

      {bookingSuccess && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4 mx-6 mt-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-green-700">
                予約が完了しました！チケット情報は下記の予約履歴でご確認いただけます。
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  プロフィール
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-50">お名前</label>
                  <p className="text-lg font-semibold">{profile?.user_name || "ユーザー"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-50">メールアドレス</label>
                  <p className="text-gray-70">{user.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-50">会員歴</label>
                  <p className="text-gray-70">
                    {profile?.created_at ? new Date(profile.created_at).toLocaleDateString("ja-JP") : "不明"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-50">総予約回数</label>
                  <p className="text-lg font-semibold text-blue-500">{reservations?.length || 0}回</p>
                </div>
                <Link href="/profile/edit">
                  <button className="w-full border rounded px-3 py-2 text-sm hover:bg-gray-800 transition-colors">
                    プロフィール編集
                  </button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Booking History */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="h-5 w-5" />
                  予約履歴
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reservations && reservations.length > 0 ? (
                    reservations.map((reservation: any) => (
                      <div key={reservation.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-70">{reservation.movies?.title}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-60 mt-1">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {new Date(reservation.screening_time).toLocaleDateString("ja-JP")}
                              </span>
                              <span>
                                {new Date(reservation.screening_time).toLocaleTimeString("ja-JP", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                              <span>{reservation.screen_type}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={reservation.status === "reserved" ? "default" : "secondary"}
                              className={
                                reservation.status === "reserved"
                                  ? "bg-blue-100 text-blue-800"
                                  : reservation.status === "cancelled"
                                    ? "bg-red-100 text-red-800"
                                    : ""
                              }
                            >
                              {reservation.status === "reserved"
                                ? "予約中"
                                : reservation.status === "cancelled"
                                  ? "キャンセル済み"
                                  : reservation.status}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-70">座席: {reservation.seat_number}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className={`font-semibold ${reservation.status === "cancelled" ? "text-gray-400 line-through" : ""}`}>
                                ¥1,800
                              </p>
                            </div>
                            <CancelButton
                              reservationId={reservation.id}
                              screeningTime={reservation.screening_time}
                              status={reservation.status}
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-8">まだ予約履歴がありません</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <BackToTopButton />
    </div>
  )
}
