"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, Play, Pause, BarChart3, Settings, Download } from "lucide-react"

export default function ModelTrainingPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Model Training</h1>
            <p className="text-slate-600 mt-1">Train and manage your machine learning models</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Upload Model
            </Button>
            <Button>
              <Play className="w-4 h-4 mr-2" />
              Start Training
            </Button>
          </div>
        </div>

        {/* Training Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Active Training Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">3</div>
              <p className="text-xs text-slate-500 mt-1">2 running, 1 queued</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Completed Models</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">47</div>
              <p className="text-xs text-slate-500 mt-1">This month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Best Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-cyan-600">94.7%</div>
              <p className="text-xs text-slate-500 mt-1">Random Forest</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">GPU Hours Used</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">127.3</div>
              <p className="text-xs text-slate-500 mt-1">This week</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList>
            <TabsTrigger value="active">Active Training</TabsTrigger>
            <TabsTrigger value="completed">Completed Models</TabsTrigger>
            <TabsTrigger value="experiments">Experiments</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Current Training Jobs</CardTitle>
                <CardDescription>Monitor your active model training processes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      name: "Customer Churn Prediction",
                      model: "XGBoost",
                      progress: 78,
                      status: "training",
                      accuracy: "91.2%",
                    },
                    {
                      name: "Fraud Detection Model",
                      model: "Neural Network",
                      progress: 45,
                      status: "training",
                      accuracy: "88.7%",
                    },
                    {
                      name: "Price Optimization",
                      model: "Random Forest",
                      progress: 0,
                      status: "queued",
                      accuracy: "-",
                    },
                  ].map((job, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-slate-900">{job.name}</h3>
                          <Badge variant={job.status === "training" ? "default" : "secondary"}>{job.status}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <span>Model: {job.model}</span>
                          <span>Accuracy: {job.accuracy}</span>
                        </div>
                        <Progress value={job.progress} className="mt-2 h-2" />
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <Settings className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          {job.status === "training" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Model Registry</CardTitle>
                <CardDescription>Browse and manage your trained models</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      name: "Sales Forecasting v2.1",
                      model: "LSTM",
                      accuracy: "94.7%",
                      date: "2024-01-15",
                      status: "deployed",
                    },
                    {
                      name: "Recommendation Engine",
                      model: "Collaborative Filtering",
                      accuracy: "89.3%",
                      date: "2024-01-12",
                      status: "staging",
                    },
                    {
                      name: "Sentiment Analysis",
                      model: "BERT",
                      accuracy: "92.1%",
                      date: "2024-01-10",
                      status: "archived",
                    },
                  ].map((model, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-slate-900">{model.name}</h3>
                          <Badge
                            variant={
                              model.status === "deployed"
                                ? "default"
                                : model.status === "staging"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {model.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <span>Model: {model.model}</span>
                          <span>Accuracy: {model.accuracy}</span>
                          <span>Trained: {model.date}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <BarChart3 className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="experiments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Experiment Tracking</CardTitle>
                <CardDescription>Compare different model configurations and hyperparameters</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-slate-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Experiment tracking interface will be displayed here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
