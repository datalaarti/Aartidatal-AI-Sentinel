import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Eye, Zap, Shield, TrendingUp, Brain, Cog } from "lucide-react"
import Link from "next/link"

const features = [
  {
    icon: Eye,
    title: "ML Observability",
    description:
      "Complete visibility into your ML models with real-time monitoring, drift detection, and explainability.",
    capabilities: [
      "Model Performance Monitoring",
      "Data Drift Detection",
      "SHAP/LIME Explanations",
      "Trust Score Generation",
    ],
    link: "/observability",
  },
  {
    icon: Zap,
    title: "AutoML Pipeline",
    description: "Fully automated ML workflows from data preprocessing to model deployment using generative AI.",
    capabilities: [
      "Automated Preprocessing",
      "Feature Engineering",
      "Model Selection & Training",
      "Automated Deployment",
    ],
    link: "/automl",
  },
]

const additionalFeatures = [
  {
    icon: Shield,
    title: "Bias Detection",
    description: "Identify and mitigate bias in your models with comprehensive fairness metrics.",
  },
  {
    icon: TrendingUp,
    title: "Performance Analytics",
    description: "Deep insights into model performance with advanced analytics and reporting.",
  },
  {
    icon: Brain,
    title: "Explainable AI",
    description: "Understand model decisions with integrated explainability tools and visualizations.",
  },
  {
    icon: Cog,
    title: "Model Management",
    description: "Centralized model registry with version control and lifecycle management.",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-32">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-balance">Two Powerful Platforms in One</h2>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Comprehensive ML lifecycle management with industry-leading observability and automation capabilities.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-2">
          {features.map((feature) => (
            <Card key={feature.title} className="relative overflow-hidden">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </div>
                <CardDescription className="text-base">{feature.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {feature.capabilities.map((capability) => (
                    <li key={capability} className="flex items-center gap-2 text-sm">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {capability}
                    </li>
                  ))}
                </ul>
                <Link href={feature.link}>
                  <Button className="mt-6 w-full bg-transparent" variant="outline">
                    Learn More
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {additionalFeatures.map((feature) => (
            <Card key={feature.title} className="text-center">
              <CardHeader>
                <div className="mx-auto rounded-lg bg-secondary/10 p-3 w-fit">
                  <feature.icon className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
