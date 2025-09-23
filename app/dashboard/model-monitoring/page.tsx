"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts"
import { Activity, AlertTriangle, TrendingUp, Eye, Bell } from "lucide-react"

const performanceData = [
  { time: "00:00", accuracy: 94.2, latency: 120, throughput: 450 },
  { time: "04:00", accuracy: 94.1, latency: 125, throughput: 380 },
  { time: "08:00", accuracy: 93.8, latency: 135, throughput: 620 },
  { time: "12:00", accuracy: 93.5, latency: 142, throughput: 780 },
  { time: "16:00", accuracy: 93.7, latency: 138, throughput: 690 },
  { time: "20:00", accuracy: 94.0, latency: 128, throughput: 520 },
]

export default function ModelMonitoringPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Model Monitoring</h1>
            <p className="text-slate-600 mt-1">Monitor model performance and detect anomalies in real-time</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Bell className="w-4 h-4 mr-2" />
              Configure Alerts
            </Button>
            <Button>
              <Eye className="w-4 h-4 mr-2" />
              Real-time View
            </Button>
          </div>
        </div>

        {/* Monitoring Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Models Monitored</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">15</div>
              <p className="text-xs text-slate-500 mt-1">12 healthy, 3 alerts</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Avg Model Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">93.7%</div>
              <p className="text-xs text-red-500 mt-1">↓ 0.8% from baseline</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Active Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">7</div>
              <p className="text-xs text-slate-500 mt-1">3 critical, 4 warning</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Data Points</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">2.4M</div>
              <p className="text-xs text-slate-500 mt-1">Processed today</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="performance" className="space-y-6">
          <TabsList>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="alerts">Alerts & Anomalies</TabsTrigger>
            <TabsTrigger value="models">Model Health</TabsTrigger>
          </TabsList>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Model Accuracy Over Time</CardTitle>
                  <CardDescription>Track accuracy degradation and performance trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis domain={[90, 95]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="accuracy" stroke="#0891b2" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Response Latency</CardTitle>
                  <CardDescription>Monitor API response times and throughput</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="latency" stroke="#f59e0b" fill="#fef3c7" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Real-time Performance Metrics</CardTitle>
                <CardDescription>Live monitoring of key performance indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-slate-900 mb-1">142ms</div>
                    <div className="text-sm text-slate-600">Avg Response Time</div>
                    <div className="text-xs text-red-500 mt-1">↑ 12% from baseline</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-slate-900 mb-1">780</div>
                    <div className="text-sm text-slate-600">Requests/min</div>
                    <div className="text-xs text-green-500 mt-1">↑ 5% from yesterday</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-slate-900 mb-1">99.2%</div>
                    <div className="text-sm text-slate-600">Uptime</div>
                    <div className="text-xs text-slate-500 mt-1">Last 30 days</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Active Alerts</CardTitle>
                <CardDescription>Critical issues requiring immediate attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      model: "Fraud Detection API",
                      alert: "Accuracy dropped below threshold",
                      severity: "critical",
                      time: "5 minutes ago",
                      value: "91.2% (threshold: 93%)",
                    },
                    {
                      model: "Recommendation Engine",
                      alert: "High response latency detected",
                      severity: "warning",
                      time: "12 minutes ago",
                      value: "245ms (threshold: 200ms)",
                    },
                    {
                      model: "Price Optimizer",
                      alert: "Data drift detected in feature X",
                      severity: "warning",
                      time: "1 hour ago",
                      value: "PSI: 0.15 (threshold: 0.1)",
                    },
                  ].map((alert, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                      <AlertTriangle
                        className={`w-5 h-5 mt-0.5 ${
                          alert.severity === "critical" ? "text-red-500" : "text-amber-500"
                        }`}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-medium text-slate-900">{alert.model}</h3>
                          <Badge variant={alert.severity === "critical" ? "destructive" : "secondary"}>
                            {alert.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-700 mb-1">{alert.alert}</p>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span>{alert.time}</span>
                          <span>{alert.value}</span>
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

          <TabsContent value="models" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Model Health Dashboard</CardTitle>
                <CardDescription>Overview of all monitored models and their current status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      name: "Fraud Detection API",
                      status: "critical",
                      accuracy: "91.2%",
                      latency: "156ms",
                      requests: "450K",
                    },
                    {
                      name: "Recommendation Engine",
                      status: "warning",
                      accuracy: "94.1%",
                      latency: "245ms",
                      requests: "1.2M",
                    },
                    {
                      name: "Price Optimizer",
                      status: "healthy",
                      accuracy: "96.3%",
                      latency: "89ms",
                      requests: "230K",
                    },
                    {
                      name: "Customer Segmentation",
                      status: "healthy",
                      accuracy: "93.8%",
                      latency: "112ms",
                      requests: "89K",
                    },
                    {
                      name: "Sentiment Analysis",
                      status: "healthy",
                      accuracy: "95.1%",
                      latency: "67ms",
                      requests: "340K",
                    },
                  ].map((model, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            model.status === "healthy"
                              ? "bg-green-500"
                              : model.status === "warning"
                                ? "bg-amber-500"
                                : "bg-red-500"
                          }`}
                        />
                        <div>
                          <h3 className="font-medium text-slate-900 mb-1">{model.name}</h3>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <span>Accuracy: {model.accuracy}</span>
                            <span>Latency: {model.latency}</span>
                            <span>{model.requests} requests/day</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Activity className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <TrendingUp className="w-4 h-4" />
                        </Button>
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
