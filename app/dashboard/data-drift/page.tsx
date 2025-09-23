"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { TrendingDown, AlertTriangle, Activity, Settings, Download } from "lucide-react"

const driftData = [
  { feature: "age", psi: 0.05, status: "stable" },
  { feature: "income", psi: 0.12, status: "warning" },
  { feature: "location", psi: 0.18, status: "drift" },
  { feature: "purchase_history", psi: 0.03, status: "stable" },
  { feature: "credit_score", psi: 0.08, status: "stable" },
  { feature: "employment_type", psi: 0.15, status: "warning" },
]

const timeSeriesData = [
  { date: "2024-01-01", psi: 0.02, threshold: 0.1 },
  { date: "2024-01-02", psi: 0.04, threshold: 0.1 },
  { date: "2024-01-03", psi: 0.06, threshold: 0.1 },
  { date: "2024-01-04", psi: 0.08, threshold: 0.1 },
  { date: "2024-01-05", psi: 0.12, threshold: 0.1 },
  { date: "2024-01-06", psi: 0.15, threshold: 0.1 },
  { date: "2024-01-07", psi: 0.18, threshold: 0.1 },
]

export default function DataDriftPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Data Drift</h1>
            <p className="text-slate-600 mt-1">Monitor and detect data distribution changes over time</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
            <Button>
              <Settings className="w-4 h-4 mr-2" />
              Configure Thresholds
            </Button>
          </div>
        </div>

        {/* Drift Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Features Monitored</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">24</div>
              <p className="text-xs text-slate-500 mt-1">Across 8 models</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Drift Detected</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">3</div>
              <p className="text-xs text-slate-500 mt-1">Features above threshold</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Avg PSI Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">0.09</div>
              <p className="text-xs text-amber-500 mt-1">↑ 0.03 from last week</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Model Impact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">Medium</div>
              <p className="text-xs text-slate-500 mt-1">Performance degradation</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Drift Overview</TabsTrigger>
            <TabsTrigger value="features">Feature Analysis</TabsTrigger>
            <TabsTrigger value="trends">Historical Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Feature Drift Scores</CardTitle>
                  <CardDescription>PSI scores for each monitored feature</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={driftData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="feature" angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="psi" fill="#0891b2" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Drift Timeline</CardTitle>
                  <CardDescription>PSI score evolution over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={timeSeriesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="psi" stroke="#0891b2" strokeWidth={2} />
                      <Line type="monotone" dataKey="threshold" stroke="#ef4444" strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Critical Drift Alerts</CardTitle>
                <CardDescription>Features requiring immediate attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      feature: "location",
                      model: "Fraud Detection API",
                      psi: 0.18,
                      threshold: 0.1,
                      impact: "High",
                      recommendation: "Retrain model with recent data",
                    },
                    {
                      feature: "employment_type",
                      model: "Credit Scoring Model",
                      psi: 0.15,
                      threshold: 0.1,
                      impact: "Medium",
                      recommendation: "Monitor closely, consider retraining",
                    },
                    {
                      feature: "income",
                      model: "Customer Segmentation",
                      psi: 0.12,
                      threshold: 0.1,
                      impact: "Medium",
                      recommendation: "Update feature preprocessing",
                    },
                  ].map((alert, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                      <AlertTriangle className="w-5 h-5 mt-0.5 text-red-500" />
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-slate-900">{alert.feature}</h3>
                          <Badge variant="outline">{alert.model}</Badge>
                          <Badge variant="destructive">PSI: {alert.psi}</Badge>
                        </div>
                        <p className="text-sm text-slate-700 mb-2">{alert.recommendation}</p>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span>Impact: {alert.impact}</span>
                          <span>Threshold: {alert.threshold}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Investigate
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Feature Drift Analysis</CardTitle>
                <CardDescription>Detailed analysis of individual feature distributions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {driftData.map((feature, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            feature.status === "stable"
                              ? "bg-green-500"
                              : feature.status === "warning"
                                ? "bg-amber-500"
                                : "bg-red-500"
                          }`}
                        />
                        <div>
                          <h3 className="font-medium text-slate-900 mb-1">{feature.feature}</h3>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <span>PSI Score: {feature.psi}</span>
                            <Badge
                              variant={
                                feature.status === "stable"
                                  ? "secondary"
                                  : feature.status === "warning"
                                    ? "secondary"
                                    : "destructive"
                              }
                            >
                              {feature.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Activity className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <TrendingDown className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Historical Drift Trends</CardTitle>
                <CardDescription>Long-term patterns and seasonal variations in data drift</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-slate-500">
                  <TrendingDown className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Historical trend analysis will be displayed here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
