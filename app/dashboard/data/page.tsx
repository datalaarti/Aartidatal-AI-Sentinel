import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { DataPreprocessingDashboard } from "@/components/dashboard/data-preprocessing-dashboard"

export default async function DataPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  return (
    <DashboardLayout>
      <DataPreprocessingDashboard />
    </DashboardLayout>
  )
}
