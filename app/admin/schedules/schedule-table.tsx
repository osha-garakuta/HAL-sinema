"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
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
import { Trash2 } from "lucide-react"
import { format } from "date-fns"
import { ja } from "date-fns/locale"

type Schedule = {
    id: number
    movie_id: number
    screen_no: number
    start_time: string
    end_time: string
    created_at: string
    movies: {
        title: string
        duration: number
    } | null
}

export default function ScheduleTable({ schedules }: { schedules: any[] | null }) {
    const router = useRouter()
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [isDeleting, setIsDeleting] = useState(false)
    const [isSelectionMode, setIsSelectionMode] = useState(false)

    // 型キャスト: Supabaseの結合クエリ結果を扱うため
    const typedSchedules = (schedules as unknown as Schedule[]) ?? []

    const toggleSelect = (id: number) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(i => i !== id))
        } else {
            setSelectedIds([...selectedIds, id])
        }
    }

    const toggleSelectAll = () => {
        if (typedSchedules.length === 0) return
        if (selectedIds.length === typedSchedules.length) {
            setSelectedIds([])
        } else {
            setSelectedIds(typedSchedules.map(s => s.id))
        }
    }

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return
        if (!confirm(`選択した ${selectedIds.length} 件のスケジュールを削除しますか？\nこの操作は取り消せません。`)) return

        setIsDeleting(true)
        try {
            const { error } = await supabase
                .from("schedules")
                .delete()
                .in("id", selectedIds)

            if (error) throw error

            setSelectedIds([])
            setIsSelectionMode(false)
            router.refresh()
        } catch (err) {
            console.error(err)
            alert("削除に失敗しました")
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

    const formatDateTime = (dateStr: string) => {
        return format(new Date(dateStr), "MM/dd(eee) HH:mm", { locale: ja })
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
                            {typedSchedules.length > 0 && selectedIds.length === typedSchedules.length ? "全解除" : "すべて選択"}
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
                            <TableHead className="text-gray-400">映画タイトル</TableHead>
                            <TableHead className="text-gray-400">スクリーン</TableHead>
                            <TableHead className="text-gray-400">開始日時</TableHead>
                            <TableHead className="text-gray-400">終了日時</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {typedSchedules.map((schedule) => (
                            <TableRow key={schedule.id} className="border-gray-800 hover:bg-gray-800/50">
                                <TableCell className="font-medium text-gray-400">
                                    <div className="flex items-center gap-2">
                                        {isSelectionMode && (
                                            <Checkbox
                                                checked={selectedIds.includes(schedule.id)}
                                                onCheckedChange={() => toggleSelect(schedule.id)}
                                                className="border-gray-600"
                                            />
                                        )}
                                        {schedule.id}
                                    </div>
                                </TableCell>
                                <TableCell className="font-medium text-white">{schedule.movies?.title ?? "削除された映画"}</TableCell>
                                <TableCell>SCREEN {schedule.screen_no}</TableCell>
                                <TableCell>{formatDateTime(schedule.start_time)}</TableCell>
                                <TableCell>{formatDateTime(schedule.end_time)}</TableCell>
                            </TableRow>
                        ))}
                        {typedSchedules.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                                    スケジュールが登録されていません
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
