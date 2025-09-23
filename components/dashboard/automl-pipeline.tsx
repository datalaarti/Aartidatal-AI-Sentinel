"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Zap,
  Play,
  Pause,
  Settings,
  CheckCircle,
  Clock,
  Upload,
  Database,
  Brain,
  Target,
  BarChart3,
  Download,
  Sparkles,
  FileText,
  Cpu,
  TrendingUp,
} from "lucide-react"

const pipelineSteps = [
  {
    id: 1,
    name: "Data Upload & Validation",
    status: "completed",
    duration: "1m 32s",
    description: "Dataset uploaded and validated",
  },
  {
    id: 2,
    name: "Data Preprocessing",
    status: "completed",
    duration: "3m 45s",
    description: "Missing values, outliers, encoding",
  },
  {
    id: 3,
    name: "Feature Engineering",
    status: "completed",
    duration: "5m 18s",
    description: "AI-generated features, transformations",
  },
  {
    id: 4,
    name: "Model Selection",
    status: "running",
    duration: "2m 12s",
    description: "AI selecting optimal algorithms",
  },
  {
    id: 5,
    name: "Hyperparameter Tuning",
    status: "pending",
    duration: "-",
    description: "Automated parameter optimization",
  },
  { id: 6, name: "Model Training", status: "pending", duration: "-", description: "Training selected models" },
  { id: 7, name: "Model Evaluation", status: "pending", duration: "-", description: "Cross-validation and testing" },
  { id: 8, name: "Model Deployment", status: "pending", duration: "-", description: "Deploy best performing model" },
]

const modelCandidates = [
  {
    name: "XGBoost Classifier",
    accuracy: 0.967,
    precision: 0.943,
    recall: 0.921,
    f1: 0.932,
    status: "completed",
    confidence: 0.95,
    reasoning: "Best for structured data with mixed features",
  },
  {
    name: "Random Forest",
    accuracy: 0.954,
    precision: 0.928,
    recall: 0.915,
    f1: 0.921,
    status: "completed",
    confidence: 0.89,
    reasoning: "Robust to overfitting, good interpretability",
  },
  {
    name: "Neural Network",
    accuracy: 0.961,
    precision: 0.935,
    recall: 0.918,
    f1: 0.926,
    status: "running",
    confidence: 0.92,
    reasoning: "Deep learning for complex patterns",
  },
  {
    name: "LightGBM",
    accuracy: 0.959,
    precision: 0.931,
    recall: 0.913,
    f1: 0.922,
    status: "pending",
    confidence: 0.88,
    reasoning: "Fast gradient boosting for large datasets",
  },
]

const featureEngineering = [
  { name: "age_income_ratio", type: "Generated", importance: 0.23, description: "AI-created ratio feature" },
  { name: "transaction_frequency", type: "Aggregated", importance: 0.19, description: "Monthly transaction count" },
  {
    name: "credit_utilization_trend",
    type: "Time-series",
    importance: 0.17,
    description: "6-month utilization pattern",
  },
  { name: "location_risk_score", type: "Encoded", importance: 0.15, description: "Geographic risk encoding" },
  {
    name: "spending_category_diversity",
    type: "Generated",
    importance: 0.12,
    description: "Diversity index across categories",
  },
  {
    name: "seasonal_spending_pattern",
    type: "Time-series",
    importance: 0.14,
    description: "Seasonal behavior analysis",
  },
]

const dataQuality = {
  totalRows: 125847,
  totalColumns: 34,
  missingValues: 2.3,
  duplicates: 0.1,
  outliers: 4.7,
  dataTypes: {
    numerical: 18,
    categorical: 12,
    datetime: 4,
  },
}

export function AutoMLPipeline() {
  const [isRunning, setIsRunning] = useState(true)
  const [selectedDataset, setSelectedDataset] = useState("customer_churn.csv")
  const [targetColumn, setTargetColumn] = useState("churn")
  const [problemType, setProblemType] = useState("classification")
  const [currentStep, setCurrentStep] = useState(4)
  const [progress, setProgress] = useState(67)

  const handleStartPipeline = () => {
    setIsRunning(true)
    // Simulate pipeline execution
    setTimeout(() => setIsRunning(false), 15000)
  }

  const handleUploadDataset = () => {
    // Handle dataset upload
    console.log("Dataset upload triggered")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">AutoML Pipeline</h1>
          <p className="text-slate-600 mt-1">
            Automated machine learning powered by generative AI - from data to deployment
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={handleUploadDataset}>
            <Upload className="w-4 h-4 mr-2" />
            Upload Dataset
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Configure
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-600" />
                  Configure AutoML Pipeline
                </DialogTitle>
                <DialogDescription>
                  Set up your automated machine learning pipeline. Our AI will handle preprocessing, feature
                  engineering, and model selection.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="dataset" className="text-right font-medium">
                    Dataset
                  </Label>
                  <Select value={selectedDataset} onValueChange={setSelectedDataset}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select dataset" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer_churn.csv">customer_churn.csv (125K rows)</SelectItem>
                      <SelectItem value="fraud_detection.json">fraud_detection.json (89K rows)</SelectItem>
                      <SelectItem value="sales_forecast.parquet">sales_forecast.parquet (234K rows)</SelectItem>
                      <SelectItem value="user_behavior.xlsx">user_behavior.xlsx (67K rows)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="target" className="text-right font-medium">
                    Target Column
                  </Label>
                  <Input
                    id="target"
                    value={targetColumn}
                    onChange={(e) => setTargetColumn(e.target.value)}
                    placeholder="e.g., churn, fraud, price"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="problem-type" className="text-right font-medium">
                    Problem Type
                  </Label>
                  <Select value={problemType} onValueChange={setProblemType}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select problem type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="classification">Binary/Multi-class Classification</SelectItem>
                      <SelectItem value="regression">Regression</SelectItem>
                      <SelectItem value="clustering">Unsupervised Clustering</SelectItem>
                      <SelectItem value="time-series">Time Series Forecasting</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-4 p-4 bg-cyan-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-4 h-4 text-cyan-600" />
                    <span className="text-sm font-medium text-cyan-900">AI Recommendations</span>
                  </div>
                  <p className="text-sm text-cyan-800">
                    Based on your data, we recommend classification with ensemble methods. Expected accuracy: 94-97%.
                    Processing time: ~15 minutes.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleStartPipeline} className="bg-cyan-600 hover:bg-cyan-700">
                  <Zap className="w-4 h-4 mr-2" />
                  Start AutoML Pipeline
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button onClick={handleStartPipeline} disabled={isRunning} className="bg-cyan-600 hover:bg-cyan-700">
            {isRunning ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start AutoML
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Progress Overview */}
      <Card className="border-l-4 border-l-cyan-500">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-600" />
                Pipeline Progress
              </CardTitle>
              <CardDescription>AutoML pipeline execution powered by generative AI</CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-cyan-600">{progress}%</div>
              <Badge variant={isRunning ? "default" : "secondary"}>{isRunning ? "Processing" : "Completed"}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="mb-4 h-3" />
          <div className="text-sm text-slate-600">
            Current: {pipelineSteps.find((step) => step.status === "running")?.name || "Completed"}
            {isRunning && " • Estimated time remaining: 8 minutes"}
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Status */}
      <Card>
        <CardHeader>
          <CardTitle>Automated Pipeline Steps</CardTitle>
          <CardDescription>Each step is powered by AI to achieve optimal results</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pipelineSteps.map((step) => (
              <div
                key={step.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100">
                    {step.status === "completed" && <CheckCircle className="w-5 h-5 text-green-600" />}
                    {step.status === "running" && <Clock className="w-5 h-5 text-blue-600 animate-spin" />}
                    {step.status === "pending" && <div className="w-5 h-5 rounded-full bg-slate-300" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <p className="font-medium text-slate-900">{step.name}</p>
                      <Badge
                        variant={
                          step.status === "completed" ? "default" : step.status === "running" ? "secondary" : "outline"
                        }
                      >
                        {step.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{step.description}</p>
                    <p className="text-xs text-slate-500 mt-1">Duration: {step.duration}</p>
                  </div>
                </div>
                {step.status === "running" && (
                  <div className="flex items-center gap-2 text-blue-600">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                    <span className="text-sm">Processing...</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tabs for detailed views */}
      <Tabs defaultValue="models" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="models">AI Model Selection</TabsTrigger>
          <TabsTrigger value="features">Feature Engineering</TabsTrigger>
          <TabsTrigger value="data">Data Analysis</TabsTrigger>
          <TabsTrigger value="results">Results & Deployment</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-cyan-600" />
                AI-Selected Model Candidates
              </CardTitle>
              <CardDescription>
                Our generative AI analyzed your data and selected the most suitable algorithms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {modelCandidates.map((model, index) => (
                  <div key={index} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <h3 className="font-medium text-slate-900">{model.name}</h3>
                        {index === 0 && <Badge className="bg-amber-100 text-amber-800">Recommended</Badge>}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            model.status === "completed"
                              ? "default"
                              : model.status === "running"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {model.status}
                        </Badge>
                        <span className="text-sm text-slate-600">
                          Confidence: {(model.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-4 text-sm mb-3">
                      <div className="text-center p-2 bg-slate-50 rounded">
                        <p className="text-slate-600">Accuracy</p>
                        <p className="font-bold text-lg text-slate-900">{(model.accuracy * 100).toFixed(1)}%</p>
                      </div>
                      <div className="text-center p-2 bg-slate-50 rounded">
                        <p className="text-slate-600">Precision</p>
                        <p className="font-bold text-lg text-slate-900">{(model.precision * 100).toFixed(1)}%</p>
                      </div>
                      <div className="text-center p-2 bg-slate-50 rounded">
                        <p className="text-slate-600">Recall</p>
                        <p className="font-bold text-lg text-slate-900">{(model.recall * 100).toFixed(1)}%</p>
                      </div>
                      <div className="text-center p-2 bg-slate-50 rounded">
                        <p className="text-slate-600">F1 Score</p>
                        <p className="font-bold text-lg text-slate-900">{(model.f1 * 100).toFixed(1)}%</p>
                      </div>
                    </div>

                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900">AI Reasoning</span>
                      </div>
                      <p className="text-sm text-blue-800">{model.reasoning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-cyan-600" />
                AI-Generated Features
              </CardTitle>
              <CardDescription>Advanced feature engineering powered by generative AI</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {featureEngineering.map((feature, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-medium text-slate-900">{feature.name}</h3>
                        <Badge variant="outline">{feature.type}</Badge>
                      </div>
                      <p className="text-sm text-slate-600">{feature.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-slate-600">Importance</div>
                      <div className="text-lg font-bold text-cyan-600">{(feature.importance * 100).toFixed(0)}%</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-900">Feature Engineering Impact</span>
                </div>
                <p className="text-sm text-green-800">
                  AI-generated features improved model performance by 12.3%. Created 6 new high-impact features from
                  existing data.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5 text-cyan-600" />
                Data Quality Analysis
              </CardTitle>
              <CardDescription>Automated data preprocessing and quality assessment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-slate-900">Dataset Overview</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium">Total Rows</span>
                      <span className="text-sm text-slate-600">{dataQuality.totalRows.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium">Total Columns</span>
                      <span className="text-sm text-slate-600">{dataQuality.totalColumns}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium">Missing Values</span>
                      <span className="text-sm text-slate-600">{dataQuality.missingValues}%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium">Duplicates</span>
                      <span className="text-sm text-slate-600">{dataQuality.duplicates}%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium text-slate-900">Data Types</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium">Numerical</span>
                      <span className="text-sm text-slate-600">{dataQuality.dataTypes.numerical} columns</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium">Categorical</span>
                      <span className="text-sm text-slate-600">{dataQuality.dataTypes.categorical} columns</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <span className="text-sm font-medium">DateTime</span>
                      <span className="text-sm text-slate-600">{dataQuality.dataTypes.datetime} columns</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Preprocessing Complete</span>
                </div>
                <p className="text-sm text-blue-800">
                  AI automatically handled missing values, outlier detection, feature scaling, and categorical encoding.
                  Data quality score: 94/100.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-cyan-600" />
                Pipeline Results & Deployment
              </CardTitle>
              <CardDescription>Best performing model ready for deployment</CardDescription>
            </CardHeader>
            <CardContent>
              {isRunning ? (
                <div className="text-center py-12 text-slate-500">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50 animate-spin" />
                  <p className="text-lg font-medium mb-2">AutoML Pipeline Running...</p>
                  <p>Results will be available once the pipeline completes processing.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-6 bg-gradient-to-r from-green-50 to-cyan-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-3 mb-4">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      <h3 className="text-lg font-bold text-slate-900">Best Model: XGBoost Classifier</h3>
                      <Badge className="bg-green-100 text-green-800">96.7% Accuracy</Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">96.7%</div>
                        <div className="text-sm text-slate-600">Accuracy</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">94.3%</div>
                        <div className="text-sm text-slate-600">Precision</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">92.1%</div>
                        <div className="text-sm text-slate-600">Recall</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">93.2%</div>
                        <div className="text-sm text-slate-600">F1 Score</div>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button className="bg-green-600 hover:bg-green-700">
                        <Upload className="w-4 h-4 mr-2" />
                        Deploy to Production
                      </Button>
                      <Button variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Download Model
                      </Button>
                      <Button variant="outline">
                        <FileText className="w-4 h-4 mr-2" />
                        View Report
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
