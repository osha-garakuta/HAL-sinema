"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { User } from "@supabase/supabase-js"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"

export default function SiteHeader({ user: initialUser }: { user: User | null }) {
    const pathname = usePathname()
    const [user, setUser] = useState<User | null>(initialUser)

    // Create Supabase client for client-side
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Sync with prop and listen for changes
    useEffect(() => {
        setUser(initialUser)

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        return () => {
            subscription.unsubscribe()
        }
    }, [initialUser, supabase])

    // Hide header on admin pages
    if (pathname?.startsWith("/admin")) {
        return null
    }

    return (
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-6 bg-[#fcfcfc]/90 backdrop-blur-sm border-b border-[#eee]">
            <Link href="/" className="font-title font-bold text-xl uppercase tracking-tighter hover:opacity-70 transition-opacity">
                HAL-CINEMA
            </Link>
            <div className="flex items-center gap-6">
                <Link href="/movies" className="text-sm font-bold tracking-widest hover:underline underline-offset-4 uppercase">
                    作品一覧
                </Link>
                {user ? (
                    <Link
                        href="/profile"
                        className="text-sm font-bold border border-black px-4 py-2 rounded hover:bg-black hover:text-white transition-colors"
                    >
                        マイページ
                    </Link>
                ) : (
                    <Link
                        href="/auth/login"
                        className="text-sm font-bold border border-black px-4 py-2 rounded hover:bg-black hover:text-white transition-colors"
                    >
                        ログイン
                    </Link>
                )}
            </div>
        </header>
    )
}
