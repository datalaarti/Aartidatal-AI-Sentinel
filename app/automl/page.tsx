"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Zap,
  Upload,
  Settings,
  BarChart3,
  Download,
  Brain,
  Target,
  Cpu,
  Clock,
  CheckCircle,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react"
import Link from "next/link"

export default function AutoMLPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isTraining, setIsTraining] = useState(false)
  const [trainingProgress, setTrainingProgress] = useState(0)
  const [selectedDataset, setSelectedDataset] = useState("")
  const [selectedTarget, setSelectedTarget] = useState("")
  const [selectedTask, setSelectedTask] = useState("")

  const startTraining = () => {
    setIsTraining(true)
    setTrainingProgress(0)

    // Simulate training progress
    const interval = setInterval(() => {
      setTrainingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsTraining(false)
          setCurrentStep(4)
          return 100
        }
        return prev + 2
      })
    }, 200)
  }

  const steps = [
    { id: 1, title: "Data Upload", description: "Upload your dataset" },
    { id: 2, title: "Configuration", description: "Configure ML task" },
    { id: 3, title: "Training", description: "AutoML training" },
    { id: 4, title: "Results", description: "Model results" },
  ]

  const modelResults = [
    { name: "Random Forest", accuracy: 0.94, f1: 0.92, training_time: "2.3 min", rank: 1 },
    { name: "XGBoost", accuracy: 0.93, f1: 0.91, training_time: "3.1 min", rank: 2 },
    { name: "Neural Network", accuracy: 0.91, f1: 0.89, training_time: "8.7 min", rank: 3 },
    { name: "SVM", accuracy: 0.89, f1: 0.87, training_time: "1.8 min", rank: 4 },
    { name: "Logistic Regression", accuracy: 0.86, f1: 0.84, training_time: "0.5 min", rank: 5 },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap className="h-8 w-8 text-purple-600" />
              <div>
                <h1 className="text-2xl font-bold text-slate-900">AutoML Cloud</h1>
                <p className="text-sm text-slate-600">Automated Machine Learning Platform</p>
              </div>
            </div>
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    currentStep >= step.id
                      ? "bg-purple-600 border-purple-600 text-white"
                      : "border-slate-300 text-slate-400"
                  }`}
                >
                  {currentStep > step.id ? <CheckCircle className="h-5 w-5" /> : step.id}
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${currentStep >= step.id ? "text-purple-600" : "text-slate-400"}`}>
                    {step.title}
                  </p>
                  <p className="text-xs text-slate-500">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-8 ${currentStep > step.id ? "bg-purple-600" : "bg-slate-200"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Dataset
              </CardTitle>
              <CardDescription>Upload your dataset to start the AutoML process</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-dashed border-purple-300 rounded-lg p-8 text-center">
                <Input
                  type="file"
                  accept=".csv,.json,.parquet"
                  className="hidden"
                  id="dataset-upload"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setSelectedDataset(e.target.files[0].name)
                      setCurrentStep(2)
                    }
                  }}
                />
                <Label htmlFor="dataset-upload" className="cursor-pointer">
                  <div className="space-y-4">
                    <Upload className="h-12 w-12 text-purple-400 mx-auto" />
                    <div>
                      <p className="text-lg font-medium">Upload your dataset</p>
                      <p className="text-sm text-slate-500">CSV, JSON, or Parquet files supported</p>
                    </div>
                    <Button>Choose File</Button>
                  </div>
                </Label>
              </div>
            </CardContent>
          </Card>
        )}

        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Configure AutoML Task
              </CardTitle>
              <CardDescription>Set up your machine learning task configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="task-type">Task Type</Label>
                  <Select value={selectedTask} onValueChange={setSelectedTask}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select ML task" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="classification">Classification</SelectItem>
                      <SelectItem value="regression">Regression</SelectItem>
                      <SelectItem value="clustering">Clustering</SelectItem>
                      <SelectItem value="forecasting">Time Series Forecasting</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target-column">Target Column</Label>
                  <Select value={selectedTarget} onValueChange={setSelectedTarget}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select target column" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="target">target</SelectItem>
                      <SelectItem value="label">label</SelectItem>
                      <SelectItem value="outcome">outcome</SelectItem>
                      <SelectItem value="price">price</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">AutoML Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium">Training Time</span>
                    </div>
                    <Select defaultValue="medium">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fast">Fast (5 min)</SelectItem>
                        <SelectItem value="medium">Medium (30 min)</SelectItem>
                        <SelectItem value="thorough">Thorough (2 hours)</SelectItem>
                      </SelectContent>
                    </Select>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium">Optimization Metric</span>
                    </div>
                    <Select defaultValue="accuracy">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="accuracy">Accuracy</SelectItem>
                        <SelectItem value="f1">F1 Score</SelectItem>
                        <SelectItem value="auc">AUC-ROC</SelectItem>
                        <SelectItem value="precision">Precision</SelectItem>
                      </SelectContent>
                    </Select>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Cpu className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-medium">Compute</span>
                    </div>
                    <Select defaultValue="standard">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basic CPU</SelectItem>
                        <SelectItem value="standard">Standard GPU</SelectItem>
                        <SelectItem value="premium">Premium GPU</SelectItem>
                      </SelectContent>
                    </Select>
                  </Card>
                </div>
              </div>

              <Button
                onClick={() => setCurrentStep(3)}
                className="w-full bg-purple-600 hover:bg-purple-700"
                disabled={!selectedTask || !selectedTarget}
              >
                Start AutoML Training
              </Button>
            </CardContent>
          </Card>
        )}

        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AutoML Training in Progress
              </CardTitle>
              <CardDescription>AI is automatically testing multiple algorithms and hyperparameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                  <Brain className="h-8 w-8 text-purple-600 animate-pulse" />
                </div>
                <div>
                  <p className="text-lg font-medium">Training Models...</p>
                  <p className="text-sm text-slate-600">Testing 15+ algorithms with hyperparameter optimization</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{trainingProgress}%</span>
                </div>
                <Progress value={trainingProgress} className="h-3" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">15</p>
                  <p className="text-sm text-slate-600">Models Tested</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">94.2%</p>
                  <p className="text-sm text-slate-600">Best Accuracy</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">12:34</p>
                  <p className="text-sm text-slate-600">Time Elapsed</p>
                </div>
              </div>

              <div className="flex justify-center gap-4">
                <Button variant="outline" onClick={() => setIsTraining(!isTraining)}>
                  {isTraining ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                  {isTraining ? "Pause" : "Resume"}
                </Button>
                <Button variant="outline" onClick={() => setCurrentStep(2)}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Restart
                </Button>
              </div>

              {!isTraining && trainingProgress === 0 && (
                <Button onClick={startTraining} className="w-full bg-purple-600 hover:bg-purple-700">
                  <Play className="h-4 w-4 mr-2" />
                  Start Training
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  AutoML Results
                </CardTitle>
                <CardDescription>Your models have been trained and ranked by performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {modelResults.map((model, index) => (
                    <div
                      key={index}
                      className={`p-4 border rounded-lg ${
                        model.rank === 1 ? "border-purple-500 bg-purple-50" : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Badge variant={model.rank === 1 ? "default" : "secondary"}>#{model.rank}</Badge>
                          <div>
                            <h4 className="font-medium">{model.name}</h4>
                            <p className="text-sm text-slate-600">Training time: {model.training_time}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <p className="text-sm text-slate-600">Accuracy</p>
                            <p className="font-bold">{(model.accuracy * 100).toFixed(1)}%</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-slate-600">F1 Score</p>
                            <p className="font-bold">{(model.f1 * 100).toFixed(1)}%</p>
                          </div>
                          <Button variant={model.rank === 1 ? "default" : "outline"} size="sm">
                            {model.rank === 1 ? "Deploy" : "Details"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-center gap-4">
                  <Button className="bg-purple-600 hover:bg-purple-700">
                    <Download className="h-4 w-4 mr-2" />
                    Download Best Model
                  </Button>
                  <Button variant="outline">Deploy to Production</Button>
                  <Button variant="outline" onClick={() => setCurrentStep(1)}>
                    Start New Project
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
