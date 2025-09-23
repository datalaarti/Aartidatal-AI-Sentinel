"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Brain, Eye, Download, Lightbulb } from "lucide-react"

const featureImportance = [
  { feature: "credit_score", importance: 0.35, impact: "positive" },
  { feature: "income", importance: 0.28, impact: "positive" },
  { feature: "debt_ratio", importance: 0.22, impact: "negative" },
  { feature: "employment_length", importance: 0.15, impact: "positive" },
]

const shapValues = [
  { feature: "credit_score", shap: 0.12, baseline: 0.5 },
  { feature: "income", shap: 0.08, baseline: 0.5 },
  { feature: "debt_ratio", shap: -0.15, baseline: 0.5 },
  { feature: "age", shap: 0.03, baseline: 0.5 },
]

export default function ExplainabilityPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Explainability</h1>
            <p className="text-slate-600 mt-1">Understand and interpret your model predictions</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Explanations
            </Button>
            <Button>
              <Eye className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>

        {/* Explainability Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Explainable Models</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">12</div>
              <p className="text-xs text-slate-500 mt-1">Out of 15 total</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Explanations Generated</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">1,247</div>
              <p className="text-xs text-slate-500 mt-1">This week</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Avg Confidence</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-cyan-600">87.3%</div>
              <p className="text-xs text-slate-500 mt-1">In explanations</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Interpretation Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">2.3s</div>
              <p className="text-xs text-slate-500 mt-1">Avg generation time</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="global" className="space-y-6">
          <TabsList>
            <TabsTrigger value="global">Global Explanations</TabsTrigger>
            <TabsTrigger value="local">Local Explanations</TabsTrigger>
            <TabsTrigger value="counterfactual">Counterfactuals</TabsTrigger>
          </TabsList>

          <TabsContent value="global" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Feature Importance</CardTitle>
                  <CardDescription>Global feature importance across all predictions</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={featureImportance} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[0, 0.4]} />
                      <YAxis dataKey="feature" type="category" width={100} />
                      <Tooltip />
                      <Bar dataKey="importance" fill="#0891b2" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Model Interpretability Score</CardTitle>
                  <CardDescription>Overall model transparency and explainability</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-cyan-600 mb-2">8.7/10</div>
                      <p className="text-sm text-slate-600">Interpretability Score</p>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Feature Transparency</span>
                        <Badge variant="secondary">High</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Decision Boundaries</span>
                        <Badge variant="secondary">Clear</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Prediction Confidence</span>
                        <Badge variant="secondary">High</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Model Behavior Analysis</CardTitle>
                <CardDescription>Understanding how your model makes decisions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-900">Key Decision Factors</h4>
                    <div className="space-y-3">
                      {featureImportance.map((feature, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-3 h-3 rounded-full ${
                                feature.impact === "positive" ? "bg-green-500" : "bg-red-500"
                              }`}
                            />
                            <span className="text-sm font-medium">{feature.feature}</span>
                          </div>
                          <span className="text-sm text-slate-600">{(feature.importance * 100).toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-900">Model Insights</h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Lightbulb className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-900">Key Insight</span>
                        </div>
                        <p className="text-sm text-blue-800">
                          Credit score has the highest impact on loan approval decisions
                        </p>
                      </div>
                      <div className="p-3 bg-amber-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Lightbulb className="w-4 h-4 text-amber-600" />
                          <span className="text-sm font-medium text-amber-900">Pattern</span>
                        </div>
                        <p className="text-sm text-amber-800">High debt ratio consistently leads to rejection</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="local" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Individual Prediction Explanation</CardTitle>
                <CardDescription>SHAP values for a specific prediction</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-slate-900">Prediction: Loan Approved</h4>
                      <Badge variant="secondary">Confidence: 87.3%</Badge>
                    </div>
                    <div className="text-sm text-slate-600">Customer ID: #12847 | Prediction Date: 2024-01-15</div>
                  </div>

                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={shapValues} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" domain={[-0.2, 0.15]} />
                      <YAxis dataKey="feature" type="category" width={100} />
                      <Tooltip />
                      <Bar dataKey="shap" fill={(entry) => (entry.shap > 0 ? "#10b981" : "#ef4444")} />
                    </BarChart>
                  </ResponsiveContainer>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-slate-900 mb-3">Positive Contributions</h5>
                      <div className="space-y-2">
                        {shapValues
                          .filter((f) => f.shap > 0)
                          .map((feature, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded">
                              <span className="text-sm text-green-800">{feature.feature}</span>
                              <span className="text-sm font-medium text-green-600">+{feature.shap.toFixed(3)}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-slate-900 mb-3">Negative Contributions</h5>
                      <div className="space-y-2">
                        {shapValues
                          .filter((f) => f.shap < 0)
                          .map((feature, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-red-50 rounded">
                              <span className="text-sm text-red-800">{feature.feature}</span>
                              <span className="text-sm font-medium text-red-600">{feature.shap.toFixed(3)}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="counterfactual" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Counterfactual Explanations</CardTitle>
                <CardDescription>What would need to change for a different prediction?</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <h4 className="font-medium text-slate-900 mb-2">Current Prediction: Loan Rejected</h4>
                    <p className="text-sm text-slate-600">To get approved, the following changes would be needed:</p>
                  </div>

                  <div className="space-y-4">
                    {[
                      { feature: "Credit Score", current: "620", needed: "680", change: "+60 points" },
                      { feature: "Annual Income", current: "$45,000", needed: "$55,000", change: "+$10,000" },
                      { feature: "Debt-to-Income Ratio", current: "45%", needed: "35%", change: "-10%" },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h5 className="font-medium text-slate-900">{item.feature}</h5>
                          <div className="flex items-center gap-4 text-sm text-slate-600 mt-1">
                            <span>Current: {item.current}</span>
                            <span>→</span>
                            <span>Needed: {item.needed}</span>
                          </div>
                        </div>
                        <Badge variant="outline">{item.change}</Badge>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-5 h-5 text-blue-600" />
                      <h5 className="font-medium text-blue-900">Recommendation</h5>
                    </div>
                    <p className="text-sm text-blue-800">
                      The most impactful change would be improving the credit score by 60 points, which alone would
                      increase approval probability by 73%.
                    </p>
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
