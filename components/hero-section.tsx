import { Button } from "@/components/ui/button"
import { ArrowRight, Play } from "lucide-react"
import Link from "next/link"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-20 sm:py-32">
      <div className="container relative">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Empowering Your <span className="text-primary">ML Journey</span> with Observability and Automation
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground text-pretty">
            AI Sentinel provides comprehensive ML lifecycle observability and automated ML pipelines. Monitor, explain,
            and optimize your models while automating preprocessing, training, and deployment with generative AI.
          </p>

          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/auth/signup">
              <Button size="lg" className="gap-2">
                Start Free Trial
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/observability">
              <Button variant="outline" size="lg" className="gap-2 bg-transparent">
                <Play className="h-4 w-4" />
                Watch Demo
              </Button>
            </Link>
          </div>

          <div className="mt-16 flow-root sm:mt-24">
            <div className="relative rounded-xl bg-card/50 p-2 ring-1 ring-border backdrop-blur">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-X0uLlGBxbvKGmSLKb7LEixDT11mT09.png"
                alt="AI Sentinel Dashboard"
                className="rounded-lg shadow-2xl ring-1 ring-border"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
