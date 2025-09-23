"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Upload,
  TestTube,
  Brain,
  Target,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
} from "lucide-react"

export function LifecycleOverview() {
  const [activeStage, setActiveStage] = useState("data-ingestion")

  const lifecycleStages = [
    {
      id: "data-ingestion",
      title: "Data Ingestion & Validation",
      description: "Upload and validate datasets with AI-powered quality assessment",
      icon: Upload,
      status: "active",
      progress: 75,
      tests: ["Schema Validation", "Data Quality Check", "Bias Detection", "Completeness Analysis"],
    },
    {
      id: "preprocessing",
      title: "Preprocessing & Feature Engineering",
      description: "AI-automated data preprocessing and intelligent feature creation",
      icon: TestTube,
      status: "pending",
      progress: 0,
      tests: ["Feature Selection", "Encoding Validation", "Scaling Tests", "Correlation Analysis"],
    },
    {
      id: "model-development",
      title: "Model Development & Training",
      description: "Automated model selection, training, and hyperparameter optimization",
      icon: Brain,
      status: "pending",
      progress: 0,
      tests: ["Architecture Testing", "Training Validation", "Overfitting Detection", "Performance Benchmarking"],
    },
    {
      id: "model-validation",
      title: "Model Validation & Testing",
      description: "Comprehensive model testing across multiple dimensions",
      icon: Target,
      status: "pending",
      progress: 0,
      tests: ["Accuracy Testing", "Robustness Analysis", "Fairness Evaluation", "Explainability Assessment"],
    },
    {
      id: "deployment-testing",
      title: "Deployment & Integration Testing",
      description: "Production readiness testing and integration validation",
      icon: Shield,
      status: "pending",
      progress: 0,
      tests: ["Load Testing", "Latency Analysis", "API Validation", "Security Assessment"],
    },
    {
      id: "monitoring",
      title: "Production Monitoring & Optimization",
      description: "Continuous monitoring, drift detection, and performance optimization",
      icon: TrendingUp,
      status: "pending",
      progress: 0,
      tests: ["Drift Monitoring", "Performance Tracking", "Alert Management", "Continuous Learning"],
    },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "active":
        return <Clock className="h-5 w-5 text-blue-500" />
      case "failed":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500"
      case "active":
        return "bg-blue-500"
      case "failed":
        return "bg-red-500"
      default:
        return "bg-gray-400"
    }
  }

  return (
    <div className="space-y-8">
      {/* Lifecycle Pipeline Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            ML Lifecycle Pipeline
          </CardTitle>
          <CardDescription>Complete AI lifecycle testing and validation pipeline</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lifecycleStages.map((stage, index) => {
              const Icon = stage.icon
              return (
                <Card
                  key={stage.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    activeStage === stage.id ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => setActiveStage(stage.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Icon className="h-6 w-6 text-primary" />
                      {getStatusIcon(stage.status)}
                    </div>
                    <CardTitle className="text-sm">{stage.title}</CardTitle>
                    <CardDescription className="text-xs">{stage.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Progress</span>
                        <span>{stage.progress}%</span>
                      </div>
                      <Progress value={stage.progress} className="h-2" />
                      <div className="flex flex-wrap gap-1">
                        {stage.tests.slice(0, 2).map((test) => (
                          <Badge key={test} variant="secondary" className="text-xs">
                            {test}
                          </Badge>
                        ))}
                        {stage.tests.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{stage.tests.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Active Stage Details */}
      <Tabs value={activeStage} onValueChange={setActiveStage}>
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          {lifecycleStages.map((stage) => (
            <TabsTrigger key={stage.id} value={stage.id} className="text-xs">
              {stage.title.split(" ")[0]}
            </TabsTrigger>
          ))}
        </TabsList>

        {lifecycleStages.map((stage) => (
          <TabsContent key={stage.id} value={stage.id} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <stage.icon className="h-5 w-5 text-primary" />
                  {stage.title}
                </CardTitle>
                <CardDescription>{stage.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Test Suite */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm">Available Tests</h3>
                    <div className="space-y-2">
                      {stage.tests.map((test, index) => (
                        <div key={test} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-2">
                            <TestTube className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{test}</span>
                          </div>
                          <Button size="sm" variant="outline">
                            Run Test
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm">Quick Actions</h3>
                    <div className="space-y-2">
                      <Button className="w-full justify-start" variant="default">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Dataset/Model
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        <Zap className="h-4 w-4 mr-2" />
                        Run AI Analysis
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        <Target className="h-4 w-4 mr-2" />
                        Generate Report
                      </Button>
                      <Button className="w-full justify-start bg-transparent" variant="outline">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        View Insights
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Testing Activity</CardTitle>
          <CardDescription>Latest tests and validations across your ML lifecycle</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                test: "Data Quality Assessment",
                dataset: "customer_churn.csv",
                status: "completed",
                time: "2 minutes ago",
              },
              {
                test: "Bias Detection Analysis",
                dataset: "loan_applications.csv",
                status: "active",
                time: "5 minutes ago",
              },
              {
                test: "Model Performance Validation",
                model: "fraud_detection_v2",
                status: "failed",
                time: "10 minutes ago",
              },
              {
                test: "Feature Engineering Test",
                dataset: "sales_data.csv",
                status: "completed",
                time: "15 minutes ago",
              },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(activity.status)}
                  <div>
                    <p className="text-sm font-medium">{activity.test}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.dataset || activity.model} • {activity.time}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    activity.status === "completed"
                      ? "default"
                      : activity.status === "active"
                        ? "secondary"
                        : "destructive"
                  }
                >
                  {activity.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
