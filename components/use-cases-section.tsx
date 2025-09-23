import { Card, CardContent } from "@/components/ui/card"
import { GraduationCap, Building2, FlaskConical } from "lucide-react"

const useCases = [
  {
    icon: GraduationCap,
    title: "Education Technology",
    description: "Monitor student performance models and automate personalized learning recommendations.",
    metrics: ["95% accuracy improvement", "60% faster deployment", "40% cost reduction"],
    image: "/education-technology-dashboard.jpg",
  },
  {
    icon: Building2,
    title: "Enterprise Operations",
    description: "Scale ML operations across departments with comprehensive observability and automation.",
    metrics: ["10x faster model deployment", "99.9% uptime", "50% operational efficiency"],
    image: "/enterprise-ml-operations-dashboard.jpg",
  },
  {
    icon: FlaskConical,
    title: "Research & Development",
    description: "Accelerate research with automated experimentation and detailed model analysis.",
    metrics: ["3x faster experiments", "85% better reproducibility", "70% time savings"],
    image: "/research-ml-experimentation-interface.jpg",
  },
]

export function UseCasesSection() {
  return (
    <section id="use-cases" className="py-20 sm:py-32">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-balance">
            Real-World Impact Across Industries
          </h2>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            See how AI Sentinel transforms ML operations in education, enterprise, and research environments.
          </p>
        </div>

        <div className="mx-auto mt-16 space-y-16">
          {useCases.map((useCase, index) => (
            <div
              key={useCase.title}
              className={`grid gap-8 lg:grid-cols-2 lg:gap-16 ${index % 2 === 1 ? "lg:grid-flow-col-dense" : ""}`}
            >
              <div className={`flex flex-col justify-center ${index % 2 === 1 ? "lg:col-start-2" : ""}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <useCase.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold">{useCase.title}</h3>
                </div>

                <p className="text-lg text-muted-foreground mb-6 text-pretty">{useCase.description}</p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {useCase.metrics.map((metric) => (
                    <Card key={metric} className="text-center">
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-primary mb-1">{metric.split(" ")[0]}</div>
                        <div className="text-sm text-muted-foreground">{metric.split(" ").slice(1).join(" ")}</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className={`${index % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : ""}`}>
                <Card className="overflow-hidden">
                  <img
                    src={useCase.image || "/placeholder.svg"}
                    alt={`${useCase.title} dashboard`}
                    className="w-full h-64 object-cover"
                  />
                </Card>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
