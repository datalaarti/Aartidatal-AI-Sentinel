"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, Activity, AlertTriangle, CheckCircle, Clock, Database, Brain, Target, Zap } from "lucide-react"

const modelPerformanceData = [
  { name: "Jan", accuracy: 94, precision: 92, recall: 89 },
  { name: "Feb", accuracy: 96, precision: 94, recall: 91 },
  { name: "Mar", accuracy: 95, precision: 93, recall: 90 },
  { name: "Apr", accuracy: 97, precision: 95, recall: 93 },
  { name: "May", accuracy: 96, precision: 94, recall: 92 },
  { name: "Jun", accuracy: 98, precision: 96, recall: 94 },
]

const driftData = [
  { name: "Week 1", drift: 0.02 },
  { name: "Week 2", drift: 0.03 },
  { name: "Week 3", drift: 0.05 },
  { name: "Week 4", drift: 0.08 },
]

const modelDistribution = [
  { name: "Production", value: 12, color: "#10b981" },
  { name: "Staging", value: 8, color: "#f59e0b" },
  { name: "Development", value: 15, color: "#3b82f6" },
  { name: "Archived", value: 5, color: "#6b7280" },
]

export default function DashboardOverview() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">ML Observatory</h1>
          <p className="text-slate-600 mt-1">Monitor and optimize your machine learning lifecycle</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Database className="w-4 h-4 mr-2" />
            Upload Dataset
          </Button>
          <Button className="bg-cyan-600 hover:bg-cyan-700">
            <Zap className="w-4 h-4 mr-2" />
            Start AutoML
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Models</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +12% from last month
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">96.8%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +2.1% from last week
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Drift</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.08</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-amber-600 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                Moderate drift detected
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Healthy</div>
            <p className="text-xs text-muted-foreground">All systems operational</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Model Performance Trends</CardTitle>
            <CardDescription>Accuracy, precision, and recall over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={modelPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="precision" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="recall" stroke="#f59e0b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data Drift Detection</CardTitle>
            <CardDescription>Weekly drift score monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={driftData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="drift" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Model Distribution</CardTitle>
            <CardDescription>Models by environment</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={modelDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {modelDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {modelDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </div>
                  <span className="font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Alerts</CardTitle>
            <CardDescription>Latest system notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">Data drift detected</p>
                <p className="text-xs text-muted-foreground">Model accuracy may be affected</p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">Model deployment successful</p>
                <p className="text-xs text-muted-foreground">fraud-detection-v2.1 is live</p>
                <p className="text-xs text-muted-foreground">4 hours ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Clock className="w-4 h-4 text-blue-500 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">Training job completed</p>
                <p className="text-xs text-muted-foreground">customer-churn-model finished</p>
                <p className="text-xs text-muted-foreground">6 hours ago</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and workflows</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <Database className="w-4 h-4 mr-2" />
              Upload New Dataset
            </Button>
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <Brain className="w-4 h-4 mr-2" />
              Create New Model
            </Button>
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <Zap className="w-4 h-4 mr-2" />
              Run AutoML Pipeline
            </Button>
            <Button variant="outline" className="w-full justify-start bg-transparent">
              <Target className="w-4 h-4 mr-2" />
              Deploy Model
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
