import { Card, CardContent } from "@/components/ui/card"

const partners = [
  { name: "TechCorp", logo: "/abstract-tech-logo.png" },
  { name: "DataFlow", logo: "/data-analytics-logo.png" },
  { name: "MLSystems", logo: "/machine-learning-company-logo.jpg" },
  { name: "AIVentures", logo: "/ai-startup-logo.png" },
  { name: "CloudTech", logo: "/cloud-technology-logo.jpg" },
  { name: "InnovateLab", logo: "/innovation-lab-logo.png" },
]

const testimonials = [
  {
    quote:
      "AI Sentinel transformed our ML operations. The observability features caught critical issues before they impacted production.",
    author: "Sarah Chen",
    role: "Senior ML Engineer",
    company: "TechCorp",
  },
  {
    quote:
      "The AutoML capabilities saved us months of development time. Our models are now deployed 10x faster with better accuracy.",
    author: "Michael Rodriguez",
    role: "Data Science Lead",
    company: "DataFlow",
  },
  {
    quote:
      "Trust scoring and explainability features are game-changers for our regulated industry. Compliance is now seamless.",
    author: "Dr. Emily Watson",
    role: "Chief Data Officer",
    company: "MLSystems",
  },
]

export function TrustSection() {
  return (
    <section className="py-20 sm:py-32 bg-muted/30">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-balance">
            Trusted by Leading Organizations
          </h2>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Join hundreds of data teams who rely on AI Sentinel for their ML operations.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6">
          {partners.map((partner) => (
            <div key={partner.name} className="flex items-center justify-center">
              <img
                src={partner.logo || "/placeholder.svg"}
                alt={`${partner.name} logo`}
                className="h-10 w-auto opacity-60 hover:opacity-100 transition-opacity"
              />
            </div>
          ))}
        </div>

        <div className="mx-auto mt-20 grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <blockquote className="text-sm leading-6">
                  <p>"{testimonial.quote}"</p>
                </blockquote>
                <div className="mt-4">
                  <div className="font-semibold text-sm">{testimonial.author}</div>
                  <div className="text-xs text-muted-foreground">
                    {testimonial.role}, {testimonial.company}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
