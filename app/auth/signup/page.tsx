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

export default function SignupPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [userName, setUserName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    // const supabase = createClient() // Removed
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}`,
          data: {
            Display_name: userName,
          },
        },
      })
      if (error) throw error
      router.refresh()
      router.push("/auth/signup-success")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "登録に失敗しました")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#fcfcfc] text-[#1a1a1a] pt-24">
      <div className="w-full max-w-md space-y-8">
        <Card className="bg-white border-[#eeeeee] shadow-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-title font-bold text-[#1a1a1a]">新規登録</CardTitle>
            <CardDescription className="text-[#666666]">アカウントを作成してください</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignup} className="space-y-4">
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
              <div>
                <Label htmlFor="confirmPassword" className="text-[#1a1a1a]">
                  パスワード（確認）
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-[#f0f0f0] border-transparent focus:border-black text-[#1a1a1a]"
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" className="w-full bg-black text-white hover:bg-gray-800 font-bold tracking-widest" disabled={isLoading}>
                {isLoading ? "登録中..." : "アカウント作成"}
              </Button>
            </form>
            <div className="mt-6 text-center text-sm text-[#666666]">
              すでにアカウントをお持ちの方は{" "}
              <Link href="/auth/login" className="text-black font-bold hover:underline">
                ログイン
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
