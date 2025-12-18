import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import MovieTable from "./movie-table"
import ScheduleTable from "../schedules/schedule-table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export const dynamic = "force-dynamic"

export default async function AdminMoviesPage(props: {
    searchParams: Promise<{ tab?: string }>
}) {
    // Next.js 15+ (or recent 14 changes) might treat searchParams as a promise.
    // Safe handling:
    const searchParams = await props.searchParams
    const currentTab = searchParams?.tab || "movies"

    const supabase = await createClient()

    // 映画データの取得
    const { data: movies, error: moviesError } = await supabase
        .from("movies")
        .select("*, start_date, end_date")
        .neq("is_deleted", true)
        .order("created_at", { ascending: false })

    if (moviesError) {
        console.error("Error fetching movies:", moviesError)
    }

    // スケジュールデータの取得
    const { data: schedules, error: schedulesError } = await supabase
        .from("schedules")
        .select(`
            *,
            movies (
                title,
                duration
            )
        `)
        .order("start_time", { ascending: true })

    if (schedulesError) {
        console.error("Error fetching schedules:", schedulesError)
    }

    // 現在時刻より未来のスケジュールのみを表示用にフィルタリング
    const now = new Date()
    const futureSchedules = (schedules || []).filter(s => new Date(s.start_time) > now)

    return (
        <div className="min-h-screen bg-black text-white p-8">
            <div className="max-w-6xl mx-auto space-y-6">

                <Tabs defaultValue={currentTab} className="w-full">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-4">
                            <h1 className="text-3xl font-bold">映画・スケジュール管理</h1>
                            <TabsList className="bg-gray-900 border-gray-800">
                                <TabsTrigger value="movies">映画一覧</TabsTrigger>
                                <TabsTrigger value="schedules">スケジュール</TabsTrigger>
                            </TabsList>
                        </div>
                    </div>

                    <TabsContent value="movies" className="space-y-4">
                        <div className="flex justify-end">
                            <Link href="/admin/movies/new">
                                <Button className="bg-blue-600 hover:bg-blue-700">
                                    <Plus className="w-4 h-4 mr-2" />
                                    映画を登録
                                </Button>
                            </Link>
                        </div>
                        <MovieTable movies={movies || []} schedules={schedules || []} />
                    </TabsContent>

                    <TabsContent value="schedules" className="space-y-4">
                        <div className="flex justify-end">
                            <Link href="/admin/schedules/new">
                                <Button className="bg-blue-600 hover:bg-blue-700">
                                    <Plus className="w-4 h-4 mr-2" />
                                    スケジュールを登録
                                </Button>
                            </Link>
                        </div>
                        <ScheduleTable schedules={futureSchedules} />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
