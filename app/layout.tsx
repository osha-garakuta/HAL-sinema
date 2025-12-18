import type React from "react"
import type { Metadata } from "next"
import { Inter, Noto_Sans_Display } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const notoSansDisplay = Noto_Sans_Display({
  subsets: ["latin"],
  variable: "--font-noto",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Cinema - 映画予約サイト",
  description: "最新映画の上映時間確認と座席予約ができる映画館サイト",
  generator: "v0.app",
}

import { createClient } from "@/lib/supabase/server"
import SiteHeader from "@/components/SiteHeader"

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <html lang="ja" className="dark">
      <body className={`font-body ${inter.variable} ${notoSansDisplay.variable} antialiased`}>
        <Suspense fallback={null}>
          <SiteHeader user={user} />
          {children}
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
