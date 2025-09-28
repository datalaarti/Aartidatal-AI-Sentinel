"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { Brain, Eye, Download, Lightbulb, Shield, TrendingUp, AlertTriangle } from "lucide-react"
import { useState } from "react"

const featureImportance = [
  { feature: "credit_score", importance: 0.35, impact: "positive", trend: "increasing" },
  { feature: "income", importance: 0.28, impact: "positive", trend: "stable" },
  { feature: "debt_ratio", importance: 0.22, impact: "negative", trend: "decreasing" },
  { feature: "employment_length", importance: 0.15, impact: "positive", trend: "increasing" },
  { feature: "age", importance: 0.10, impact: "positive", trend: "stable" },
  { feature: "loan_amount", importance: 0.08, impact: "negative", trend: "decreasing" },
]

const shapValues = [
  { feature: "credit_score", shap: 0.12, baseline: 0.5, confidence: 0.95 },
  { feature: "income", shap: 0.08, baseline: 0.5, confidence: 0.92 },
  { feature: "debt_ratio", shap: -0.15, baseline: 0.5, confidence: 0.98 },
  { feature: "age", shap: 0.03, baseline: 0.5, confidence: 0.87 },
  { feature: "employment_length", shap: 0.05, baseline: 0.5, confidence: 0.90 },
]

const predictionHistory = [
  { date: "2024-01-10", confidence: 0.76, actual: "approved", predicted: "approved" },
  { date: "2024-01-11", confidence: 0.82, actual: "approved", predicted: "approved" },
  { date: "2024-01-12", confidence: 0.45, actual: "rejected", predicted: "rejected" },
  { date: "2024-01-13", confidence: 0.91, actual: "approved", predicted: "approved" },
  { date: "2024-01-14", confidence: 0.67, actual: "approved", predicted: "approved" },
  { date: "2024-01-15", confidence: 0.87, actual: "pending", predicted: "approved" },
]

export default function ExplainabilityPage() {
  const [selectedPrediction, setSelectedPrediction] = useState(0)
  const [explanationType, setExplanationType] = useState("shap")

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Shield className="w-8 h-8 text-cyan-600" />
              Model Explainability
            </h1>
            <p className="text-slate-600 mt-1">Understand and interpret your model predictions with AI-powered insights</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
            <Button className="bg-cyan-600 hover:bg-cyan-700">
              <Brain className="w-4 h-4 mr-2" />
              Generate Insights
            </Button>
          </div>
        </div>

        {/* Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-cyan-700 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Model Trust Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-cyan-600">94%</div>
              <p className="text-xs text-cyan-600 mt-1">High interpretability</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Prediction Accuracy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">92.3%</div>
              <p className="text-xs text-green-600 mt-1">Based on 1,247 predictions</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-amber-700 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                Key Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">8</div>
              <p className="text-xs text-amber-600 mt-1">AI-generated patterns</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-purple-700 flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Active Monitoring
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">24/7</div>
              <p className="text-xs text-purple-600 mt-1">Real-time explanations</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="global" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="global" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Global Analysis
            </TabsTrigger>
            <TabsTrigger value="local" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Local Explanations
            </TabsTrigger>
            <TabsTrigger value="monitoring" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Model Monitoring
            </TabsTrigger>
          </TabsList>

          {/* Global Explanations Tab */}
          <TabsContent value="global" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-cyan-600" />
                    Feature Importance Analysis
                  </CardTitle>
                  <CardDescription>Global feature importance across all predictions with trend analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={featureImportance} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[0, 0.4]} />
                      <YAxis dataKey="feature" type="category" width={100} />
                      <Tooltip 
                        formatter={(value) => [`${(Number(value) * 100).toFixed(1)}%`, 'Importance']}
                      />
                      <Bar 
                        dataKey="importance" 
                        fill={(entry) => entry.impact === "positive" ? "#10b981" : "#ef4444"}
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-purple-600" />
                    Model Interpretability Dashboard
                  </CardTitle>
                  <CardDescription>Comprehensive model transparency assessment</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-cyan-600 mb-2">8.7/10</div>
                      <p className="text-sm text-slate-600">Overall Interpretability Score</p>
                      <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                        <div className="bg-cyan-600 h-2 rounded-full" style={{ width: '87%' }}></div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {[
                        { metric: "Feature Transparency", score: 9.2, status: "Excellent" },
                        { metric: "Decision Boundaries", score: 8.5, status: "Good" },
                        { metric: "Prediction Confidence", score: 8.9, status: "Excellent" },
                        { metric: "Bias Detection", score: 7.8, status: "Good" },
                      ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-sm text-slate-600">{item.metric}</span>
                          <div className="flex items-center gap-3">
                            <div className="w-16 bg-slate-200 rounded-full h-2">
                              <div 
                                className="bg-cyan-600 h-2 rounded-full" 
                                style={{ width: `${item.score * 10}%` }}
                              ></div>
                            </div>
                            <Badge variant={item.status === "Excellent" ? "default" : "secondary"}>
                              {item.score}/10
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Enhanced Model Behavior Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-600" />
                  AI-Powered Model Insights
                </CardTitle>
                <CardDescription>Advanced insights into model decision patterns and behavior</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-900 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      Key Decision Drivers
                    </h4>
                    <div className="space-y-3">
                      {featureImportance.slice(0, 4).map((feature, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-3 h-3 rounded-full ${
                                feature.impact === "positive" ? "bg-green-500" : "bg-red-500"
                              }`}
                            />
                            <span className="text-sm font-medium">{feature.feature}</span>
                            <Badge variant="outline" className="text-xs">
                              {feature.trend}
                            </Badge>
                          </div>
                          <span className="text-sm font-bold text-slate-700">
                            {(feature.importance * 100).toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-900 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Risk Indicators
                    </h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          <span className="text-sm font-medium text-amber-900">High Risk Pattern</span>
                        </div>
                        <p className="text-sm text-amber-800">
                          Debt ratio above 40% significantly increases rejection probability by 85%
                        </p>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2 mb-1">
                          <Lightbulb className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-900">Opportunity</span>
                        </div>
                        <p className="text-sm text-blue-800">
                          Credit score improvements have exponential impact on approval rates
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-900 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-purple-600" />
                      Model Confidence
                    </h4>
                    <div className="space-y-3">
                      <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
                        <div className="text-2xl font-bold text-green-600">92.3%</div>
                        <p className="text-sm text-green-700">Average Prediction Confidence</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="text-center p-2 bg-slate-50 rounded">
                          <div className="text-sm font-bold text-slate-700">98%</div>
                          <p className="text-xs text-slate-600">High Confidence</p>
                        </div>
                        <div className="text-center p-2 bg-slate-50 rounded">
                          <div className="text-sm font-bold text-slate-700">2%</div>
                          <p className="text-xs text-slate-600">Needs Review</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Local Explanations Tab */}
          <TabsContent value="local" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-600" />
                  Individual Prediction Analysis
                </CardTitle>
                <CardDescription>Detailed SHAP values and explanation for specific predictions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Prediction Selection */}
                  <div className="flex gap-4 overflow-x-auto pb-2">
                    {predictionHistory.map((pred, index) => (
                      <Button
                        key={index}
                        variant={selectedPrediction === index ? "default" : "outline"}
                        onClick={() => setSelectedPrediction(index)}
                        className="flex-shrink-0"
                      >
                        #{12840 + index}
                      </Button>
                    ))}
                  </div>

                  {/* Current Prediction Info */}
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-blue-900">
                        Prediction: {predictionHistory[selectedPrediction].predicted === "approved" ? "Loan Approved" : "Loan Rejected"}
                      </h4>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                        Confidence: {(predictionHistory[selectedPrediction].confidence * 100).toFixed(1)}%
                      </Badge>
                    </div>
                    <div className="text-sm text-blue-800 grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>Customer ID: #{12840 + selectedPrediction}</div>
                      <div>Date: {predictionHistory[selectedPrediction].date}</div>
                      <div>Status: {predictionHistory[selectedPrediction].actual}</div>
                      <div>Risk Level: Medium</div>
                    </div>
                  </div>

                  {/* SHAP Values Chart */}
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={shapValues} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[-0.2, 0.15]} />
                      <YAxis dataKey="feature" type="category" width={100} />
                      <Tooltip 
                        formatter={(value) => [Number(value).toFixed(3), 'SHAP Value']}
                      />
                      <Bar 
                        dataKey="shap" 
                        fill={(entry) => (entry.shap > 0 ? "#10b981" : "#ef4444")}
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>

                  {/* Contribution Analysis */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-green-600 text-sm">Positive Contributions</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {shapValues
                          .filter((f) => f.shap > 0)
                          .map((feature, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                              <div>
                                <span className="text-sm font-medium text-green-800">{feature.feature}</span>
                                <div className="text-xs text-green-600">Confidence: {(feature.confidence * 100).toFixed(1)}%</div>
                              </div>
                              <span className="text-sm font-bold text-green-600">+{feature.shap.toFixed(3)}</span>
                            </div>
                          ))}
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-red-600 text-sm">Negative Contributions</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {shapValues
                          .filter((f) => f.shap < 0)
                          .map((feature, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                              <div>
                                <span className="text-sm font-medium text-red-800">{feature.feature}</span>
                                <div className="text-xs text-red-600">Confidence: {(feature.confidence * 100).toFixed(1)}%</div>
                              </div>
                              <span className="text-sm font-bold text-red-600">{feature.shap.toFixed(3)}</span>
                            </div>
                          ))}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Model Monitoring Tab */}
          <TabsContent value="monitoring" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  Model Performance Monitoring
                </CardTitle>
                <CardDescription>Real-time tracking of model performance and explanation quality</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={predictionHistory}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 1]} />
                      <Tooltip formatter={(value) => [`${(Number(value) * 100).toFixed(1)}%`, 'Confidence']} />
                      <Line 
                        type="monotone" 
                        dataKey="confidence" 
                        stroke="#8b5cf6" 
                        strokeWidth={2}
                        dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-gradient-to-br from-green-50 to-emerald-50">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-green-600">94.2%</div>
                        <p className="text-sm text-green-700">Avg Explanation Quality</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-blue-50 to-cyan-50">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-blue-600">2.1s</div>
                        <p className="text-sm text-blue-700">Avg Generation Time</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-amber-50 to-orange-50">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-amber-600">12</div>
                        <p className="text-sm text-amber-700">Active Alerts</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}