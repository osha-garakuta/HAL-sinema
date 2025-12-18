"use client"

import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function DeleteButton({ id }: { id: number }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const handleDelete = async () => {
        if (!confirm("本当にこの映画を削除しますか？\nこの操作は取り消せません。")) return

        setLoading(true)
        try {
            const { error } = await supabase.from("movies").delete().eq("id", id)

            if (error) {
                throw error
            }

            router.refresh()
        } catch (err) {
            console.error(err)
            alert("削除に失敗しました")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Button
            onClick={handleDelete}
            variant="ghost"
            size="icon"
            className="hover:text-red-400 text-red-500"
            disabled={loading}
            title="削除する"
        >
            <Trash2 className="w-4 h-4" />
        </Button>
    )
}
