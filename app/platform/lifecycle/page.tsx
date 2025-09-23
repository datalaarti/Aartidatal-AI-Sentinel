import { LifecycleOverview } from "@/components/platform/lifecycle-overview"
import { PlatformHeader } from "@/components/platform/header"

export default function LifecyclePage() {
  return (
    <div className="min-h-screen bg-background">
      <PlatformHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">ML Lifecycle Testing Platform</h1>
          <p className="text-muted-foreground">
            Test, validate, and optimize your models and datasets throughout the complete AI lifecycle
          </p>
        </div>
        <LifecycleOverview />
      </main>
    </div>
  )
}
