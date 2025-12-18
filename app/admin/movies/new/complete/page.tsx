// File: `app/admin/movies/new/complete/page.tsx`
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import BackButton from "@/components/BackButton"

export default function MovieCreateCompletePage({ searchParams }: { searchParams: { id?: string } }) {
  const id = searchParams?.id

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-2xl mx-auto">
        <Card className="bg-gray-900 border-gray-800 text-white">
          <CardHeader>
            <CardTitle>登録完了</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">上映映画情報の登録が完了しました。</p>
            {id && (
              <Link href={`/movie/${id}`} className="text-blue-400 hover:underline">
                作品ページを表示
              </Link>
            )}
            <div className="mt-4">
              <Link href="/admin/menu" className="px-4 py-2 bg-blue-600 rounded inline-block">
                管理メニューに戻る
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
