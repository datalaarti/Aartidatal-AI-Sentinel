"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts"
import { Scale, AlertTriangle, Users, Shield, Download } from "lucide-react"

const fairnessMetrics = [
  { group: "Gender", demographic_parity: 0.85, equalized_odds: 0.78, calibration: 0.92 },
  { group: "Age", demographic_parity: 0.91, equalized_odds: 0.88, calibration: 0.89 },
  { group: "Race", demographic_parity: 0.73, equalized_odds: 0.69, calibration: 0.81 },
  { group: "Income", demographic_parity: 0.88, equalized_odds: 0.85, calibration: 0.87 },
]

const biasData = [
  { metric: "Demographic Parity", score: 0.84, threshold: 0.8, status: "pass" },
  { metric: "Equalized Odds", score: 0.75, threshold: 0.8, status: "fail" },
  { metric: "Calibration", score: 0.87, threshold: 0.8, status: "pass" },
  { metric: "Individual Fairness", score: 0.79, threshold: 0.8, status: "fail" },
]

export default function FairnessPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Fairness</h1>
            <p className="text-slate-600 mt-1">Monitor model fairness and detect bias across different groups</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Fairness Report
            </Button>
            <Button>
              <Shield className="w-4 h-4 mr-2" />
              Bias Mitigation
            </Button>
          </div>
        </div>

        {/* Fairness Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Models Audited</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">8</div>
              <p className="text-xs text-slate-500 mt-1">5 compliant, 3 flagged</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Fairness Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">0.81</div>
              <p className="text-xs text-slate-500 mt-1">Above threshold (0.8)</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Bias Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">4</div>
              <p className="text-xs text-slate-500 mt-1">Require attention</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Protected Groups</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">6</div>
              <p className="text-xs text-slate-500 mt-1">Being monitored</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Fairness Overview</TabsTrigger>
            <TabsTrigger value="metrics">Bias Metrics</TabsTrigger>
            <TabsTrigger value="groups">Group Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Fairness Metrics Radar</CardTitle>
                  <CardDescription>Overall fairness assessment across different metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={biasData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="metric" />
                      <PolarRadiusAxis domain={[0, 1]} />
                      <Radar name="Score" dataKey="score" stroke="#0891b2" fill="#0891b2" fillOpacity={0.3} />
                      <Radar name="Threshold" dataKey="threshold" stroke="#ef4444" strokeDasharray="5 5" />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Group Fairness Comparison</CardTitle>
                  <CardDescription>Demographic parity across protected groups</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={fairnessMetrics}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="group" />
                      <YAxis domain={[0, 1]} />
                      <Tooltip />
                      <Bar dataKey="demographic_parity" fill="#0891b2" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Bias Alerts</CardTitle>
                <CardDescription>Critical fairness issues requiring immediate attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      model: "Credit Scoring Model",
                      issue: "Racial bias detected in loan approvals",
                      metric: "Equalized Odds: 0.69",
                      severity: "critical",
                      recommendation: "Apply bias mitigation techniques",
                    },
                    {
                      model: "Hiring Algorithm",
                      issue: "Gender disparity in candidate selection",
                      metric: "Demographic Parity: 0.73",
                      severity: "high",
                      recommendation: "Rebalance training data",
                    },
                    {
                      model: "Insurance Pricing",
                      issue: "Age-based discrimination detected",
                      metric: "Individual Fairness: 0.76",
                      severity: "medium",
                      recommendation: "Review feature importance",
                    },
                  ].map((alert, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                      <AlertTriangle
                        className={`w-5 h-5 mt-0.5 ${
                          alert.severity === "critical"
                            ? "text-red-500"
                            : alert.severity === "high"
                              ? "text-orange-500"
                              : "text-amber-500"
                        }`}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-slate-900">{alert.model}</h3>
                          <Badge variant={alert.severity === "critical" ? "destructive" : "secondary"}>
                            {alert.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-700 mb-1">{alert.issue}</p>
                        <p className="text-sm text-slate-600 mb-2">{alert.recommendation}</p>
                        <div className="text-xs text-slate-500">{alert.metric}</div>
                      </div>
                      <Button size="sm" variant="outline">
                        Mitigate
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="metrics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Bias Metrics Dashboard</CardTitle>
                <CardDescription>Detailed fairness metrics for all monitored models</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {biasData.map((metric, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-3 h-3 rounded-full ${metric.status === "pass" ? "bg-green-500" : "bg-red-500"}`}
                        />
                        <div>
                          <h3 className="font-medium text-slate-900 mb-1">{metric.metric}</h3>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <span>Score: {metric.score}</span>
                            <span>Threshold: {metric.threshold}</span>
                            <Badge variant={metric.status === "pass" ? "secondary" : "destructive"}>
                              {metric.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Scale className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="groups" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Protected Group Analysis</CardTitle>
                <CardDescription>Fairness assessment across different demographic groups</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {fairnessMetrics.map((group, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center gap-3 mb-4">
                        <Users className="w-5 h-5 text-slate-600" />
                        <h3 className="font-medium text-slate-900">{group.group}</h3>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-3 bg-slate-50 rounded-lg">
                          <div className="text-lg font-bold text-slate-900 mb-1">
                            {group.demographic_parity.toFixed(2)}
                          </div>
                          <div className="text-xs text-slate-600">Demographic Parity</div>
                        </div>
                        <div className="text-center p-3 bg-slate-50 rounded-lg">
                          <div className="text-lg font-bold text-slate-900 mb-1">{group.equalized_odds.toFixed(2)}</div>
                          <div className="text-xs text-slate-600">Equalized Odds</div>
                        </div>
                        <div className="text-center p-3 bg-slate-50 rounded-lg">
                          <div className="text-lg font-bold text-slate-900 mb-1">{group.calibration.toFixed(2)}</div>
                          <div className="text-xs text-slate-600">Calibration</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
