import { AITestingSuite } from "@/components/platform/ai-testing-suite"
import { PlatformHeader } from "@/components/platform/header"

export default function AITestingPage() {
  return (
    <div className="min-h-screen bg-background">
      <PlatformHeader />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">AI for AI Testing Suite</h1>
          <p className="text-muted-foreground">
            Advanced AI-powered testing, validation, and optimization for your ML models and datasets
          </p>
        </div>
        <AITestingSuite />
      </main>
    </div>
  )
}
