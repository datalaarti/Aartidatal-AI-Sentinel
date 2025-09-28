import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import DashboardOverview from "@/components/dashboard/dashboard-overview" // ← Fixed import

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  return <DashboardOverview />  // ← Just return the content
}