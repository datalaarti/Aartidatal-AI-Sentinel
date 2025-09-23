"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Cloud, Server, Globe, Settings, Activity, AlertTriangle } from "lucide-react"

export default function ModelDeploymentPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Model Deployment</h1>
            <p className="text-slate-600 mt-1">Deploy and manage your models in production</p>
          </div>
          <Button>
            <Cloud className="w-4 h-4 mr-2" />
            Deploy Model
          </Button>
        </div>

        {/* Deployment Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Active Deployments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">12</div>
              <p className="text-xs text-slate-500 mt-1">8 healthy, 4 warning</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Total Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">2.4M</div>
              <p className="text-xs text-slate-500 mt-1">Last 24 hours</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Avg Response Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-cyan-600">127ms</div>
              <p className="text-xs text-slate-500 mt-1">↓ 15% from yesterday</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Success Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">99.7%</div>
              <p className="text-xs text-slate-500 mt-1">SLA: 99.5%</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="deployments" className="space-y-6">
          <TabsList>
            <TabsTrigger value="deployments">Active Deployments</TabsTrigger>
            <TabsTrigger value="endpoints">API Endpoints</TabsTrigger>
            <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          </TabsList>

          <TabsContent value="deployments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Production Deployments</CardTitle>
                <CardDescription>Monitor your deployed models and their performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      name: "Fraud Detection API",
                      version: "v2.1",
                      status: "healthy",
                      requests: "450K",
                      latency: "89ms",
                      environment: "production",
                    },
                    {
                      name: "Recommendation Engine",
                      version: "v1.8",
                      status: "warning",
                      requests: "1.2M",
                      latency: "156ms",
                      environment: "production",
                    },
                    {
                      name: "Price Optimizer",
                      version: "v3.0",
                      status: "healthy",
                      requests: "230K",
                      latency: "67ms",
                      environment: "staging",
                    },
                    {
                      name: "Customer Segmentation",
                      version: "v1.5",
                      status: "healthy",
                      requests: "89K",
                      latency: "112ms",
                      environment: "production",
                    },
                  ].map((deployment, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            deployment.status === "healthy"
                              ? "bg-green-500"
                              : deployment.status === "warning"
                                ? "bg-amber-500"
                                : "bg-red-500"
                          }`}
                        />
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-medium text-slate-900">{deployment.name}</h3>
                            <Badge variant="outline">{deployment.version}</Badge>
                            <Badge variant={deployment.environment === "production" ? "default" : "secondary"}>
                              {deployment.environment}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <span>{deployment.requests} requests/day</span>
                            <span>Avg latency: {deployment.latency}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Activity className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Settings className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="endpoints" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>API Endpoints</CardTitle>
                <CardDescription>Manage your model API endpoints and configurations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      endpoint: "/api/v1/fraud-detection",
                      method: "POST",
                      model: "Fraud Detection v2.1",
                      auth: "API Key",
                    },
                    {
                      endpoint: "/api/v1/recommendations",
                      method: "GET",
                      model: "Recommendation Engine v1.8",
                      auth: "OAuth 2.0",
                    },
                    {
                      endpoint: "/api/v1/price-optimize",
                      method: "POST",
                      model: "Price Optimizer v3.0",
                      auth: "API Key",
                    },
                    {
                      endpoint: "/api/v1/customer-segment",
                      method: "POST",
                      model: "Customer Segmentation v1.5",
                      auth: "JWT",
                    },
                  ].map((endpoint, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <Badge variant="outline">{endpoint.method}</Badge>
                          <code className="text-sm font-mono text-slate-700">{endpoint.endpoint}</code>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <span>Model: {endpoint.model}</span>
                          <span>Auth: {endpoint.auth}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Globe className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Settings className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="infrastructure" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Infrastructure Overview</CardTitle>
                <CardDescription>Monitor your deployment infrastructure and resources</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-900">Compute Resources</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Server className="w-5 h-5 text-slate-600" />
                          <span className="text-sm font-medium">CPU Instances</span>
                        </div>
                        <span className="text-sm text-slate-600">8 active</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Server className="w-5 h-5 text-slate-600" />
                          <span className="text-sm font-medium">GPU Instances</span>
                        </div>
                        <span className="text-sm text-slate-600">3 active</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-medium text-slate-900">Health Status</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-green-500 rounded-full" />
                          <span className="text-sm font-medium">Load Balancer</span>
                        </div>
                        <span className="text-sm text-green-600">Healthy</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                          <span className="text-sm font-medium">Auto Scaling</span>
                        </div>
                        <span className="text-sm text-amber-600">Warning</span>
                      </div>
                    </div>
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
