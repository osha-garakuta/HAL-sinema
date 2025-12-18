"use client"

import { useState } from "react"
import { Switch } from "@/components/ui/switch"
import { supabase } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export default function TogglePublish({
    id,
    initialPublished,
}: {
    id: number
    initialPublished: boolean
}) {
    const [published, setPublished] = useState(initialPublished)
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleToggle = async (checked: boolean) => {
        setPublished(checked) // Optimistic update
        setLoading(true)
        try {
            const { error } = await supabase
                .from("movies")
                .update({ published: checked })
                .eq("id", id)

            if (error) {
                throw error
            }

            router.refresh()
        } catch (err) {
            console.error(err)
            setPublished(!checked) // Revert on error
            alert("更新に失敗しました")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex items-center gap-2">
            <Switch
                checked={published}
                onCheckedChange={handleToggle}
                disabled={loading}
                className={published ? "data-[state=checked]:bg-green-600" : ""}
            />
            <span className={`text-xs font-medium ${published ? "text-green-500" : "text-gray-500"}`}>
                {published ? "公開中" : "非公開"}
            </span>
        </div>
    )
}
