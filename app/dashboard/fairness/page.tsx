"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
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
  LineChart, 
  Line 
} from "recharts"
import { 
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Loader2,
  Download,
  AlertTriangle,
  Shield,
  Users,
  Scale,
  Clock
} from "lucide-react"

interface FairnessMetric {
  metric: string
  score: number
  threshold: number
  status: "pass" | "warning" | "fail"
  trend: "up" | "down" | "stable"
}

interface FairnessGroup {
  group: string
  demographic_parity: number
  equalized_odds: number
  calibration: number
  individual_fairness: number
  status: "fair" | "warning" | "biased"
}

interface FairnessAnalysis {
  analysis_id: string
  model_name: string
  deployment_id: string
  total_groups: number
  biased_groups: number
  warnings: number
  fair_groups: number
  overall_status: "fair" | "warning" | "biased"
  analysis_date: string
  fairness_score: number
}

interface MonitoringConfig {
  auto_check_enabled: boolean
  check_interval: number // in minutes
  fairness_threshold: number
  warning_threshold: number
}

export default function FairnessPage() {
  const [activeTab, setActiveTab] = useState("analysis")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  
  // Real data states - only from backend
  const [fairnessAnalysis, setFairnessAnalysis] = useState<FairnessAnalysis | null>(null)
  const [fairnessMetrics, setFairnessMetrics] = useState<FairnessMetric[]>([])
  const [fairnessGroups, setFairnessGroups] = useState<FairnessGroup[]>([])
  const [timeSeriesData, setTimeSeriesData] = useState<any[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [monitoringConfig, setMonitoringConfig] = useState<MonitoringConfig>({
    auto_check_enabled: true,
    check_interval: 60, // 1 hour
    fairness_threshold: 0.8,
    warning_threshold: 0.7
  })

  const API_BASE = 'http://localhost:5000/api/v1'

  // Auto-check for fairness on component mount
  useEffect(() => {
    loadLatestFairnessAnalysis()
    
    // Set up automatic fairness checking
    if (monitoringConfig.auto_check_enabled) {
      const interval = setInterval(() => {
        autoCheckFairness()
      }, monitoringConfig.check_interval * 60 * 1000)
      
      return () => clearInterval(interval)
    }
  }, [monitoringConfig.auto_check_enabled, monitoringConfig.check_interval])

  const loadLatestFairnessAnalysis = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/fairness/latest`)
      
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.analysis) {
          processFairnessData(data.analysis)
        }
      } else {
        setError("Failed to load fairness analysis. Make sure your Flask server is running.")
      }
    } catch (error) {
      console.error('Error loading latest fairness analysis:', error)
      setError("Failed to connect to backend. Make sure your Flask server is running on port 5000.")
    } finally {
      setLoading(false)
    }
  }

  const autoCheckFairness = async () => {
    try {
      console.log('Auto-checking fairness...')
      
      const response = await fetch(`${API_BASE}/fairness/auto-check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fairness_threshold: monitoringConfig.fairness_threshold,
          warning_threshold: monitoringConfig.warning_threshold
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          processFairnessData(data)
          setSuccess(`Auto-fairness check completed: ${data.fairness_status} detected`)
        }
      }
    } catch (error) {
      console.error('Auto-fairness check failed:', error)
    }
  }

  const analyzeFairness = async () => {
    setIsAnalyzing(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch(`${API_BASE}/fairness/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fairness_threshold: monitoringConfig.fairness_threshold,
          warning_threshold: monitoringConfig.warning_threshold
        })
      })

      if (!response.ok) {
        throw new Error('Fairness analysis endpoint failed')
      }
      
      const data = await response.json()
      processFairnessData(data)
      
    } catch (error: any) {
      setError(`Fairness analysis failed: ${error.message}`)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const processFairnessData = (data: any) => {
    if (data.success) {
      setFairnessAnalysis({
        analysis_id: data.analysis_id || `fairness_${Date.now()}`,
        model_name: data.model_name || "Current Model",
        deployment_id: data.deployment_id || "default",
        total_groups: data.summary?.total_groups || data.fairness_groups?.length || 0,
        biased_groups: data.summary?.biased_groups || 
          (data.fairness_groups?.filter((f: any) => f.status === 'biased').length || 0),
        warnings: data.summary?.warnings || 
          (data.fairness_groups?.filter((f: any) => f.status === 'warning').length || 0),
        fair_groups: data.summary?.fair_groups || 
          (data.fairness_groups?.filter((f: any) => f.status === 'fair').length || 0),
        overall_status: data.overall_status || 'fair',
        analysis_date: new Date().toISOString(),
        fairness_score: data.overall_fairness_score || 0
      })

      setFairnessMetrics(data.fairness_metrics || [])
      setFairnessGroups(data.fairness_groups || [])
      setTimeSeriesData(data.historical_data || [])
      setSuccess("Fairness analysis completed successfully")
    } else {
      throw new Error(data.error || 'Analysis failed')
    }
  }

  const getHistoricalData = async () => {
    try {
      const response = await fetch(`${API_BASE}/fairness/history`)
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setTimeSeriesData(data.historical_data || [])
        }
      }
    } catch (error) {
      console.error('Failed to load historical data:', error)
    }
  }

  const handleExportReport = async () => {
    if (!fairnessAnalysis) {
      setError("No analysis data to export")
      return
    }

    try {
      const response = await fetch(`${API_BASE}/fairness/report/${fairnessAnalysis.analysis_id}`)
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `fairness-report-${fairnessAnalysis.analysis_id}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        setSuccess("Report exported successfully")
      } else {
        // Fallback: create a JSON report
        const reportData = {
          analysis_id: fairnessAnalysis.analysis_id,
          model_name: fairnessAnalysis.model_name,
          deployment_id: fairnessAnalysis.deployment_id,
          generated_at: new Date().toISOString(),
          summary: fairnessAnalysis,
          metrics: fairnessMetrics,
          groups: fairnessGroups,
          historical_data: timeSeriesData,
          monitoring_config: monitoringConfig
        }
        
        const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `fairness-report-${fairnessAnalysis.analysis_id}.json`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        setSuccess("Report exported as JSON")
      }
    } catch (error) {
      setError("Export failed - backend not available")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'fair': return 'bg-green-500'
      case 'warning': return 'bg-amber-500'
      case 'biased': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'fair': return 'outline'
      case 'warning': return 'secondary'
      case 'biased': return 'destructive'
      default: return 'outline'
    }
  }

  const getOverallStatusIcon = (status: string) => {
    switch (status) {
      case 'fair': return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />
      case 'biased': return <AlertCircle className="w-5 h-5 text-red-500" />
      default: return <Shield className="w-5 h-5 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Fairness Analysis</h1>
          <p className="text-slate-600 mt-1">Monitor model fairness and detect bias across demographic groups</p>
          {monitoringConfig.auto_check_enabled && (
            <div className="flex items-center gap-2 mt-2 text-sm text-green-600">
              <Clock className="w-4 h-4" />
              <span>Auto-check enabled (every {monitoringConfig.check_interval} minutes)</span>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={loadLatestFairnessAnalysis} 
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            onClick={analyzeFairness} 
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Scale className="w-4 h-4 mr-2" />
            )}
            Run Analysis
          </Button>
          {fairnessAnalysis && (
            <Button variant="outline" onClick={handleExportReport}>
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-1">
          <TabsTrigger value="analysis">Fairness Analysis</TabsTrigger>
        </TabsList>

        {/* Analysis Tab */}
        <TabsContent value="analysis" className="space-y-6">
          {!fairnessAnalysis ? (
            <Card>
              <CardContent className="p-8 text-center">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-amber-500" />
                <h3 className="text-lg font-medium mb-2">No Analysis Data</h3>
                <p className="text-gray-600">Run fairness analysis to see results</p>
                <Button onClick={analyzeFairness} className="mt-4" disabled={isAnalyzing}>
                  {isAnalyzing ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Scale className="w-4 h-4 mr-2" />
                  )}
                  Run Analysis
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Overall Status */}
              <Card className={`border-l-4 ${
                fairnessAnalysis.overall_status === 'biased' ? 'border-l-red-500' :
                fairnessAnalysis.overall_status === 'warning' ? 'border-l-amber-500' :
                'border-l-green-500'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getOverallStatusIcon(fairnessAnalysis.overall_status)}
                      <div>
                        <h3 className="text-lg font-medium">Overall Fairness Status</h3>
                        <p className="text-slate-600">
                          {fairnessAnalysis.overall_status === 'biased' ? 'Significant bias detected' :
                           fairnessAnalysis.overall_status === 'warning' ? 'Potential fairness warning' :
                           'No significant bias detected'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{fairnessAnalysis.fairness_score.toFixed(3)}</div>
                      <div className="text-sm text-slate-500">Overall Fairness Score</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">Protected Groups</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{fairnessAnalysis.total_groups}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">Biased Groups</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600">{fairnessAnalysis.biased_groups}</div>
                    <p className="text-xs text-slate-500 mt-1">Score &lt; {monitoringConfig.fairness_threshold}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">Warnings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-amber-600">{fairnessAnalysis.warnings}</div>
                    <p className="text-xs text-slate-500 mt-1">Score &lt; {monitoringConfig.warning_threshold}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">Fair Groups</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">{fairnessAnalysis.fair_groups}</div>
                    <p className="text-xs text-slate-500 mt-1">Score &gt;= {monitoringConfig.fairness_threshold}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts and Groups */}
              {fairnessMetrics.length > 0 && (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Fairness Metrics Radar</CardTitle>
                        <CardDescription>Overall fairness assessment across different metrics (Threshold: {monitoringConfig.fairness_threshold})</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <RadarChart data={fairnessMetrics}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="metric" />
                            <PolarRadiusAxis domain={[0, 1]} />
                            <Radar name="Score" dataKey="score" stroke="#0891b2" fill="#0891b2" fillOpacity={0.3} />
                            <Radar name="Threshold" dataKey="threshold" stroke="#ef4444" strokeDasharray="5 5" fillOpacity={0} />
                            <Tooltip />
                          </RadarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {fairnessGroups.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle>Group Fairness Comparison</CardTitle>
                          <CardDescription>Demographic parity across protected groups</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={fairnessGroups}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="group" />
                              <YAxis domain={[0, 1]} />
                              <Tooltip />
                              <Bar dataKey="demographic_parity" name="Demographic Parity" fill="#0891b2" />
                              <Bar dataKey="equalized_odds" name="Equalized Odds" fill="#10b981" />
                            </BarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {timeSeriesData.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Fairness Timeline</CardTitle>
                        <CardDescription>Fairness score evolution over time</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <LineChart data={timeSeriesData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="fairness_score" stroke="#0891b2" strokeWidth={2} />
                            <Line 
                              type="monotone" 
                              dataKey={() => monitoringConfig.fairness_threshold} 
                              stroke="#ef4444" 
                              strokeDasharray="5 5" 
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  )}

                  {/* Group Details */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Protected Group Analysis</CardTitle>
                      <CardDescription>Detailed fairness assessment for each demographic group</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {fairnessGroups.map((group, index) => (
                          <div key={index} className="p-4 border rounded-lg">
                            <div className="flex items-center gap-3 mb-4">
                              <Users className="w-5 h-5 text-slate-600" />
                              <h3 className="font-medium text-slate-900">{group.group}</h3>
                              <Badge variant={getStatusVariant(group.status)}>
                                {group.status}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                              <div className="text-center p-3 bg-slate-50 rounded-lg">
                                <div className="text-lg font-bold text-slate-900 mb-1">{group.individual_fairness.toFixed(2)}</div>
                                <div className="text-xs text-slate-600">Individual Fairness</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}