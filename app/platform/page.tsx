import { redirect } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"

export default async function PlatformPage() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Redirect to lifecycle overview
  redirect("/platform/lifecycle")
}
