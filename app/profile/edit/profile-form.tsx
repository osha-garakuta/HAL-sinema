"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Profile = {
    id: string
    user_name: string
    description: string | null
    email: string
}

export default function ProfileForm({ initialProfile }: { initialProfile: Profile }) {
    const router = useRouter()
    const [userName, setUserName] = useState(initialProfile.user_name || "")
    const [description, setDescription] = useState(initialProfile.description || "")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const { error } = await supabase
                .from("users")
                .upsert({
                    id: initialProfile.id,
                    user_name: userName,
                    description: description,
                    email: initialProfile.email,
                    updated_at: new Date().toISOString(),
                })

            if (error) throw error

            router.refresh()
            router.push("/profile")
        } catch (error) {
            console.error("Error updating profile:", error)
            alert("プロフィールの更新に失敗しました")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
                <CardTitle className="text-white">プロフィール編集</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="userName" className="text-gray-200">
                            ユーザー名
                        </Label>
                        <Input
                            id="userName"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            className="bg-gray-800 border-gray-700 text-white"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-gray-200">
                            自己紹介
                        </Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="bg-gray-800 border-gray-700 text-white min-h-[100px]"
                        />
                    </div>

                    <div className="flex gap-4">
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={loading}>
                            {loading ? "保存中..." : "保存する"}
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => router.back()}
                            className="text-gray-400 hover:text-white"
                        >
                            キャンセル
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
