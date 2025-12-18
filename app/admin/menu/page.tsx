// File: `app/admin/menu/page.tsx`
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default async function AdminMenuPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const role = (user as any)?.user_metadata?.role


  return (
    <div className="min-h-screen bg-black text-white p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">管理メニュー</h1>
        <p className="text-gray-400">管理項目を追加できるダッシュボード</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">

        <Link href="/admin/movies" className="block">
          <Card className="cursor-pointer hover:border-blue-500 border-gray-800 bg-gray-900 text-white">
            <CardHeader>
              <CardTitle>映画・スケジュール一括管理</CardTitle>
            </CardHeader>
            <CardContent>
              上映映画の登録・編集および上映スケジュールの管理を行えます
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
