"use client"

import {
  DashboardLayout,
  DashboardOverview,
  
  DataPreprocessingDashboard
} from "@/components/dashboard"

import { Button } from "@/components/ui/button"
import { Activity } from "lucide-react"
import Link from "next/link"

export default function ObservabilityPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        <DashboardOverview />
        
        <DataPreprocessingDashboard />
      </div>
    </DashboardLayout>
  )
}