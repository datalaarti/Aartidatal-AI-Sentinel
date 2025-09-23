"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Upload,
  Download,
  FileText,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Activity,
  Database,
  Brain,
  Shield,
  GitBranch,
  Users,
} from "lucide-react"
import Link from "next/link"

export default function ObservabilityPage() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisComplete, setAnalysisComplete] = useState(false)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedFile(file)
      startAnalysis()
    }
  }

  const startAnalysis = () => {
    setIsAnalyzing(true)
    setAnalysisProgress(0)

    // Simulate analysis progress
    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsAnalyzing(false)
          setAnalysisComplete(true)
          return 100
        }
        return prev + 10
      })
    }, 500)
  }

  const observabilityFeatures = [
    {
      title: "Data Drift Detection",
      description: "Monitor data distribution changes over time",
      icon: TrendingUp,
      status: "active",
      metrics: "12 alerts this week",
    },
    {
      title: "Model Performance",
      description: "Track accuracy, precision, recall metrics",
      icon: BarChart3,
      status: "healthy",
      metrics: "98.5% accuracy",
    },
    {
      title: "Fairness Analysis",
      description: "Detect bias across protected groups",
      icon: Shield,
      status: "warning",
      metrics: "2 bias alerts",
    },
    {
      title: "Explainability",
      description: "Understand model decision patterns",
      icon: GitBranch,
      status: "active",
      metrics: "SHAP analysis ready",
    },
    {
      title: "Trust Scoring",
      description: "Overall model reliability assessment",
      icon: Users,
      status: "healthy",
      metrics: "Trust Score: 87%",
    },
    {
      title: "Root Cause Analysis",
      description: "Identify performance degradation causes",
      icon: AlertTriangle,
      status: "monitoring",
      metrics: "3 investigations",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="h-8 w-8 text-cyan-600" />
              <div>
                <h1 className="text-2xl font-bold text-slate-900">ML Observability</h1>
                <p className="text-sm text-slate-600">Complete ML Lifecycle Monitoring</p>
              </div>
            </div>
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="upload">Upload & Analyze</TabsTrigger>
            <TabsTrigger value="monitoring">Live Monitoring</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          {/* Upload & Analyze Tab */}
          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Dataset Upload & Analysis
                </CardTitle>
                <CardDescription>
                  Upload your dataset or model to get comprehensive observability insights
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
                  <Input
                    type="file"
                    accept=".csv,.json,.parquet,.pkl"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <Label htmlFor="file-upload" className="cursor-pointer">
                    <div className="space-y-4">
                      <Database className="h-12 w-12 text-slate-400 mx-auto" />
                      <div>
                        <p className="text-lg font-medium">Drop your dataset here</p>
                        <p className="text-sm text-slate-500">Supports CSV, JSON, Parquet, PKL files</p>
                      </div>
                      <Button>Choose File</Button>
                    </div>
                  </Label>
                </div>

                {uploadedFile && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-slate-600" />
                        <div>
                          <p className="font-medium">{uploadedFile.name}</p>
                          <p className="text-sm text-slate-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>

                    {isAnalyzing && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Analyzing dataset...</span>
                          <span>{analysisProgress}%</span>
                        </div>
                        <Progress value={analysisProgress} className="h-2" />
                      </div>
                    )}

                    {analysisComplete && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm text-slate-600">Data Quality</p>
                                <p className="text-2xl font-bold text-green-600">94%</p>
                              </div>
                              <CheckCircle className="h-8 w-8 text-green-600" />
                            </div>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm text-slate-600">Missing Values</p>
                                <p className="text-2xl font-bold text-orange-600">2.3%</p>
                              </div>
                              <AlertTriangle className="h-8 w-8 text-orange-600" />
                            </div>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm text-slate-600">Outliers</p>
                                <p className="text-2xl font-bold text-blue-600">1.7%</p>
                              </div>
                              <BarChart3 className="h-8 w-8 text-blue-600" />
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Live Monitoring Tab */}
          <TabsContent value="monitoring" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {observabilityFeatures.map((feature, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <feature.icon className="h-6 w-6 text-cyan-600" />
                      <Badge
                        variant={
                          feature.status === "healthy"
                            ? "default"
                            : feature.status === "warning"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {feature.status}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm font-medium text-slate-700">{feature.metrics}</p>
                    <Button variant="outline" size="sm" className="mt-3 w-full bg-transparent">
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Generated Reports
                </CardTitle>
                <CardDescription>Download comprehensive analysis reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Data Quality Report", date: "2024-01-15", size: "2.3 MB", type: "PDF" },
                    { name: "Model Performance Analysis", date: "2024-01-14", size: "1.8 MB", type: "PDF" },
                    { name: "Fairness Assessment", date: "2024-01-13", size: "1.2 MB", type: "PDF" },
                    { name: "Drift Detection Summary", date: "2024-01-12", size: "0.9 MB", type: "PDF" },
                  ].map((report, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-slate-600" />
                        <div>
                          <p className="font-medium">{report.name}</p>
                          <p className="text-sm text-slate-500">
                            {report.date} • {report.size}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI-Powered Insights
                </CardTitle>
                <CardDescription>Intelligent recommendations for your ML models</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    type: "recommendation",
                    title: "Feature Engineering Opportunity",
                    description:
                      "Consider creating interaction features between 'age' and 'income' - correlation analysis shows 23% performance improvement potential.",
                    priority: "high",
                  },
                  {
                    type: "alert",
                    title: "Data Drift Detected",
                    description:
                      "Input feature 'transaction_amount' shows 15% distribution shift compared to training data. Recommend model retraining.",
                    priority: "critical",
                  },
                  {
                    type: "optimization",
                    title: "Model Compression Suggestion",
                    description:
                      "Your model can be compressed by 40% with less than 1% accuracy loss using knowledge distillation.",
                    priority: "medium",
                  },
                ].map((insight, index) => (
                  <div key={index} className="p-4 border-l-4 border-cyan-500 bg-cyan-50 rounded-r-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge
                            variant={
                              insight.priority === "critical"
                                ? "destructive"
                                : insight.priority === "high"
                                  ? "default"
                                  : "secondary"
                            }
                          >
                            {insight.priority}
                          </Badge>
                          <span className="text-sm text-slate-600 capitalize">{insight.type}</span>
                        </div>
                        <h4 className="font-medium text-slate-900 mb-1">{insight.title}</h4>
                        <p className="text-sm text-slate-700">{insight.description}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        Apply
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
