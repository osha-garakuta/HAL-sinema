import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function SignupSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#fcfcfc] text-[#1a1a1a]">
      <div className="w-full max-w-md">
        <Card className="bg-white border-[#eeeeee] shadow-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-[#1a1a1a]">登録ありがとうございます！</CardTitle>
            <CardDescription className="text-[#666666]">メールを確認してください</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-[#1a1a1a] text-center leading-relaxed">
              登録が完了しました。<br />
              メールに送信された確認リンクをクリックして、<br />
              アカウントを有効化してください。
            </p>
            <div className="flex justify-center">
              <Button asChild className="w-full bg-black text-white hover:bg-gray-800 font-bold tracking-widest">
                <Link href="/">トップページに戻る</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
