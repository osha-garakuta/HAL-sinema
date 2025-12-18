"use client"

import type React from "react"

import { supabase } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import BackButton from "@/components/BackButton"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    // const supabase = createClient() // Removed
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.refresh()
      router.push("/")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "ログインに失敗しました")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#fcfcfc] text-[#1a1a1a] pt-24">
      <div className="w-full max-w-md space-y-8">
        <Card className="bg-white border-[#eeeeee] shadow-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-title font-bold text-[#1a1a1a]">ログイン</CardTitle>
            <CardDescription className="text-[#666666]">アカウントにログインしてください</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-[#1a1a1a]">
                  メールアドレス
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-[#f0f0f0] border-transparent focus:border-black text-[#1a1a1a] placeholder:text-gray-400"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-[#1a1a1a]">
                  パスワード
                </Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[#f0f0f0] border-transparent focus:border-black text-[#1a1a1a]"
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" className="w-full bg-black text-white hover:bg-gray-800 font-bold tracking-widest" disabled={isLoading}>
                {isLoading ? "ログイン中..." : "ログイン"}
              </Button>
            </form>
            <div className="mt-6 text-center text-sm text-[#666666]">
              アカウントをまだお持ちでない方は{" "}
              <Link href="/auth/signup" className="text-black font-bold hover:underline">
                新規登録
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
