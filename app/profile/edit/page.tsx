import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import ProfileForm from "./profile-form"
import BackButton from "@/components/BackButton"

export default async function ProfileEditPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect("/auth/login")
    }

    const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).single()

    const initialProfile = profile || {
        id: user.id,
        user_name: user.user_metadata?.user_name || "",
        description: "",
        email: user.email!,
    }

    return (
        <div className="min-h-screen bg-[#fcfcfc] text-[#1a1a1a] pt-24">
            <div className="max-w-2xl mx-auto p-4 md:p-8">
                <ProfileForm initialProfile={initialProfile} />
            </div>
        </div>
    )
}
