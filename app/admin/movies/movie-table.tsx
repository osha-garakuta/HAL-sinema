"use client"
import Link from "next/link"
import { format } from "date-fns"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Pencil, Trash2, Calendar, Star } from "lucide-react"
import DeleteButton from "./delete-button"
import TogglePublish from "./toggle-publish"
import { getMovieSales, MovieSales } from "@/lib/actions/sales"
import { toggleMoviePromotion } from "@/lib/actions/movie-promotion"
import { useToast } from "@/components/ui/use-toast" // Or just alert if toast is not available

type Movie = {
    id: number
    title: string
    published: boolean
    duration: number | null
    created_at: string
    is_deleted?: boolean
    start_date: string
    end_date: string
    is_promoted: boolean
}

const getScreeningPeriod = (movie: Movie, schedules: any[]) => {
    if (movie.start_date && movie.end_date) {
        return `${movie.start_date} ~ ${movie.end_date}`
    }

    const movieSchedules = schedules.filter(s => s.movie_id === movie.id)
    if (movieSchedules.length === 0) return "未定"

    const startDates = movieSchedules.map(s => s.start_time).sort()
    const endDates = movieSchedules.map(s => s.end_time).sort()

    const start = startDates[0].split("T")[0]
    const end = endDates[endDates.length - 1].split("T")[0]

    return `${start} ~ ${end} (予定)`
}

export default function MovieTable({ movies, schedules }: { movies: Movie[] | null, schedules: any[] }) {
    const router = useRouter()
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [isDeleting, setIsDeleting] = useState(false)
    const [isSelectionMode, setIsSelectionMode] = useState(false)
    const [salesData, setSalesData] = useState<Record<number, number>>({})

    if (!movies) {
        movies = []
    }

    useEffect(() => {
        if (!movies || movies.length === 0) return

        getMovieSales(movies.map(m => m.id)).then(sales => {
            const map: Record<number, number> = {}
            sales.forEach(s => map[s.movieId] = s.estimatedSales)
            setSalesData(map)
        })
    }, [movies])

    const handleTogglePromotion = async (movie: Movie) => {
        const newValue = !movie.is_promoted
        const res = await toggleMoviePromotion(movie.id, newValue)
        if (!res.success) {
            alert(res.error || "更新に失敗しました")
        }
        // router.refresh() // action calls revalidatePath, so data should update.
    }

    const toggleSelect = (id: number) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(i => i !== id))
        } else {
            setSelectedIds([...selectedIds, id])
        }
    }

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return
        if (!confirm(`選択した ${selectedIds.length} 件の映画を削除しますか？\nこの操作は取り消せません。`)) return

        setIsDeleting(true)
        try {
            const { error } = await supabase
                .from("movies")
                .update({ is_deleted: true, published: false }) // 論理削除 + 非公開
                .in("id", selectedIds)

            if (error) throw error

            setSelectedIds([])
            setIsSelectionMode(false)
            router.refresh()
        } catch (err) {
            console.error(err)
            alert("一括削除に失敗しました")
        } finally {
            setIsDeleting(false)
        }
    }

    const toggleSelectionMode = () => {
        if (isSelectionMode) {
            setIsSelectionMode(false)
            setSelectedIds([])
        } else {
            setIsSelectionMode(true)
        }
    }

    const toggleSelectAll = () => {
        if (!movies) return
        if (selectedIds.length === movies.length) {
            setSelectedIds([])
        } else {
            setSelectedIds(movies.map(m => m.id))
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                {!isSelectionMode ? (
                    <Button onClick={toggleSelectionMode} variant="outline">
                        一括削除
                    </Button>
                ) : (
                    <div className="flex gap-2 items-center">
                        <span className="text-sm text-gray-400 mr-2">{selectedIds.length} 件選択中</span>
                        <Button onClick={toggleSelectAll} variant="outline" size="sm">
                            {movies.length > 0 && selectedIds.length === movies.length ? "全解除" : "すべて選択"}
                        </Button>
                        <Button
                            onClick={handleBulkDelete}
                            variant="destructive"
                            size="sm"
                            disabled={isDeleting || selectedIds.length === 0}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            削除する
                        </Button>
                        <Button onClick={toggleSelectionMode} variant="ghost" size="sm">
                            キャンセル
                        </Button>
                    </div>
                )}
            </div>

            <div className="rounded-md border border-gray-800 bg-gray-900">
                <Table>
                    <TableHeader>
                        <TableRow className="border-gray-800 hover:bg-gray-800/50">
                            <TableHead className="text-gray-400">ID</TableHead>
                            <TableHead className="text-gray-400 text-center">注目</TableHead>
                            <TableHead className="text-gray-400">タイトル</TableHead>
                            <TableHead className="text-gray-400">売上 (推定)</TableHead>
                            <TableHead className="text-gray-400">上映期間</TableHead>
                            {/* <TableHead className="text-gray-400">ステータス</TableHead> -- Removed Manual Publish */}
                            <TableHead className="text-gray-400">公開状態</TableHead>
                            <TableHead className="text-gray-400">上映時間</TableHead>
                            <TableHead className="text-right text-gray-400">アクション</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {movies.map((movie) => {
                            const todayStr = format(new Date(), "yyyy-MM-dd");

                            const isNowShowing = movie.published && (() => {
                                return movie.start_date <= todayStr && movie.end_date >= todayStr;
                            })();
                            const isUpcoming = movie.published && (() => {
                                return movie.start_date > todayStr;
                            })();

                            return (
                                <TableRow key={movie.id} className="border-gray-800 hover:bg-gray-800/50">
                                    <TableCell className="font-medium">{movie.id}</TableCell>
                                    <TableCell className="text-center">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleTogglePromotion(movie)}
                                            className={movie.is_promoted ? "text-yellow-400 hover:text-yellow-300" : "text-gray-600 hover:text-gray-400"}
                                        >
                                            <Star className="w-5 h-5" fill={movie.is_promoted ? "currentColor" : "none"} />
                                        </Button>
                                    </TableCell>
                                    <TableCell>{movie.title}</TableCell>
                                    <TableCell>¥{(salesData[movie.id] || 0).toLocaleString()}</TableCell>
                                    <TableCell className="text-sm text-gray-400">
                                        {getScreeningPeriod(movie, schedules)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col text-xs">
                                            {isNowShowing && <span className="text-green-400 font-bold">公開中</span>}
                                            {isUpcoming && <span className="text-blue-400 font-bold">公開予定</span>}
                                            {!isNowShowing && !isUpcoming && <span className="text-gray-600">期間外</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell>{movie.duration}分</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {isSelectionMode && (
                                                <Checkbox
                                                    checked={selectedIds.includes(movie.id)}
                                                    onCheckedChange={() => toggleSelect(movie.id)}
                                                    aria-label={`${movie.title}を選択`}
                                                    className="mr-2"
                                                />
                                            )}
                                            <Link href={`/admin/movies/${movie.id}/edit`}>
                                                <Button variant="ghost" size="icon" className="hover:text-blue-400">
                                                    <Pencil className="w-4 h-4" />
                                                </Button>
                                            </Link>
                                            <DeleteButton id={movie.id} />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                        {movies.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                                    映画が登録されていません
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

