"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { 
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Loader2,
  Download,
  AlertTriangle,
  Activity,
  Clock,
  Upload,
  Play,
  History
} from "lucide-react"

interface DriftFeature {
  feature: string
  psi: number
  status: "stable" | "warning" | "drift"
  current_distribution: number[]
  reference_distribution: number[]
}

interface DriftAnalysis {
  analysis_id: string
  model_name: string
  deployment_id: string
  total_features: number
  drift_detected: number
  warnings: number
  stable: number
  overall_status: "stable" | "warning" | "drift"
  analysis_date: string
  psi_score: number
  automated?: boolean
}

interface MonitoringConfig {
  auto_check_enabled: boolean
  check_interval: number
  psi_threshold: number
  warning_threshold: number
}

interface FileItem {
  name: string
  type: 'dataset' | 'model'
  size: number
  uploaded_at: string
  path: string
  analysis_status: string
  last_analyzed?: string
  model_info?: any
}

interface AutomatedAnalysis {
  analysis_id: string
  timestamp: string
  reference_file: string
  current_file: string
  model_file: string
  overall_psi: number
  overall_status: string
  summary: any
}

export default function DataDriftPage() {
  const [activeTab, setActiveTab] = useState("analysis")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [files, setFiles] = useState<FileItem[]>([])
  const [automatedHistory, setAutomatedHistory] = useState<AutomatedAnalysis[]>([])
  
  const [driftAnalysis, setDriftAnalysis] = useState<DriftAnalysis | null>(null)
  const [driftFeatures, setDriftFeatures] = useState<DriftFeature[]>([])
  const [timeSeriesData, setTimeSeriesData] = useState<any[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isAutoAnalyzing, setIsAutoAnalyzing] = useState(false)

  const [selectedReference, setSelectedReference] = useState("")
  const [selectedCurrent, setSelectedCurrent] = useState("")
  const [selectedModel, setSelectedModel] = useState("")

  const API_BASE = 'http://localhost:5000/api/v1'

  useEffect(() => {
    loadFiles()
    loadLatestDriftAnalysis()
    loadAutomatedHistory()
    
    // Set up auto-refresh every 5 minutes
    const interval = setInterval(() => {
      loadFiles()
      loadLatestDriftAnalysis()
    }, 300000)
    
    return () => clearInterval(interval)
  }, [])

  const loadFiles = async () => {
    try {
      const response = await fetch(${API_BASE}/files/list)
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setFiles(data.files)
        }
      }
    } catch (error) {
      console.error('Error loading files:', error)
    }
  }

  const loadLatestDriftAnalysis = async () => {
    try {
      setLoading(true)
      const response = await fetch(${API_BASE}/data-drift/latest)
      
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.analysis) {
          processDriftData(data.analysis)
        } else {
          setDriftAnalysis(null)
          setDriftFeatures([])
        }
      }
    } catch (error) {
      console.error('Error loading latest drift analysis:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAutomatedHistory = async () => {
    try {
      const response = await fetch(${API_BASE}/data-drift/automated/history)
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setAutomatedHistory(data.automated_analyses || [])
        }
      }
    } catch (error) {
      console.error('Error loading automated history:', error)
    }
  }

  const triggerAutoAnalysis = async () => {
    setIsAutoAnalyzing(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch(${API_BASE}/data-drift/auto-analyze, {
        method: 'POST'
      })

      if (!response.ok) {
        throw new Error('Auto-analysis failed')
      }
      
      const data = await response.json()
      
      if (data.success && data.analysis) {
        processDriftData(data.analysis)
        setSuccess("Automated analysis completed successfully!")
        loadAutomatedHistory()
      } else {
        setSuccess(data.message || "No new files to analyze")
      }
      
    } catch (error: any) {
      setError(Auto-analysis failed: ${error.message})
    } finally {
      setIsAutoAnalyzing(false)
    }
  }

  const analyzeDrift = async () => {
    if (!selectedReference || !selectedCurrent) {
      setError("Please select both reference and current datasets")
      return
    }

    setIsAnalyzing(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch(${API_BASE}/data-drift/analyze, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reference_file: selectedReference,
          current_file: selectedCurrent,
          model_file: selectedModel
        })
      })

      if (!response.ok) {
        throw new Error('Drift analysis endpoint failed')
      }
      
      const data = await response.json()
      processDriftData(data)
      
    } catch (error: any) {
      setError(Drift analysis failed: ${error.message})
    } finally {
      setIsAnalyzing(false)
    }
  }

  const processDriftData = (data: any) => {
    if (data.success) {
      setDriftAnalysis({
        analysis_id: data.analysis_id || analysis_${Date.now()},
        model_name: data.model_name || "Current Model",
        deployment_id: data.deployment_id || "default",
        total_features: data.summary?.total_features || data.drift_features?.length || 0,
        drift_detected: data.summary?.drift_detected || 
          (data.drift_features?.filter((f: any) => f.status === 'drift').length || 0),
        warnings: data.summary?.warnings || 
          (data.drift_features?.filter((f: any) => f.status === 'warning').length || 0),
        stable: data.summary?.stable || 
          (data.drift_features?.filter((f: any) => f.status === 'stable').length || 0),
        overall_status: data.overall_status || 'stable',
        analysis_date: data.analysis_date || new Date().toISOString(),
        psi_score: data.overall_psi || 0,
        automated: data.automated || false
      })

      setDriftFeatures(data.drift_features || [])
      setTimeSeriesData(data.historical_data || [])
    } else {
      throw new Error(data.error || 'Analysis failed')
    }
  }

  const handleExportReport = async () => {
    if (!driftAnalysis) {
      setError("No analysis data to export")
      return
    }

    try {
      const response = await fetch(${API_BASE}/data-drift/report/${driftAnalysis.analysis_id})
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = drift-report-${driftAnalysis.analysis_id}.json
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        setSuccess("Report exported successfully")
      }
    } catch (error) {
      setError("Export failed - backend not available")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return 'bg-green-500'
      case 'warning': return 'bg-amber-500'
      case 'drift': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'stable': return 'outline'
      case 'warning': return 'secondary'
      case 'drift': return 'destructive'
      default: return 'outline'
    }
  }

  const getOverallStatusIcon = (status: string) => {
    switch (status) {
      case 'stable': return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />
      case 'drift': return <AlertCircle className="w-5 h-5 text-red-500" />
      default: return <Activity className="w-5 h-5 text-gray-500" />
    }
  }

  const datasetFiles = files.filter(f => f.type === 'dataset')
  const modelFiles = files.filter(f => f.type === 'model')
  const analyzedFiles = files.filter(f => f.analysis_status === 'analyzed')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Automated Data Drift Analysis</h1>
          <p className="text-slate-600 mt-1">Automatically monitor data distribution changes</p>
          <div className="flex items-center gap-2 mt-2 text-sm text-green-600">
            <Clock className="w-4 h-4" />
            <span>Auto-monitoring active (checks every 5 minutes)</span>
          </div>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={loadLatestDriftAnalysis} 
            disabled={loading}
          >
            <RefreshCw className={w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}} />
            Refresh
          </Button>
          <Button 
            onClick={triggerAutoAnalysis} 
            disabled={isAutoAnalyzing}
            variant="outline"
          >
            {isAutoAnalyzing ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            Run Auto-Analysis
          </Button>
          {driftAnalysis && (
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

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{files.length}</div>
            <p className="text-xs text-slate-500 mt-1">Datasets & Models</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Analyzed Files</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{analyzedFiles.length}</div>
            <p className="text-xs text-slate-500 mt-1">Automatically analyzed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Auto-Analyses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{automatedHistory.length}</div>
            <p className="text-xs text-slate-500 mt-1">Total automated runs</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Last Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {driftAnalysis ? (
                <Badge variant={getStatusVariant(driftAnalysis.overall_status)}>
                  {driftAnalysis.overall_status}
                </Badge>
              ) : (
                '--'
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">Status</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="analysis">Drift Analysis</TabsTrigger>
          <TabsTrigger value="files">File Management</TabsTrigger>
          <TabsTrigger value="history">Auto-History</TabsTrigger>
        </TabsList>

        {/* Analysis Tab */}
        <TabsContent value="analysis" className="space-y-6">
          {/* File Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Dataset Selection</CardTitle>
              <CardDescription>Choose files for manual analysis or let the system auto-analyze</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Reference Dataset</label>
                  <select 
                    className="w-full p-2 border rounded"
                    value={selectedReference}
                    onChange={(e) => setSelectedReference(e.target.value)}
                  >
                    <option value="">Select reference dataset</option>
                    {datasetFiles.map(file => (
                      <option key={file.name} value={file.name}>{file.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Current Dataset</label>
                  <select 
                    className="w-full p-2 border rounded"
                    value={selectedCurrent}
                    onChange={(e) => setSelectedCurrent(e.target.value)}
                  >
                    <option value="">Select current dataset</option>
                    {datasetFiles.map(file => (
                      <option key={file.name} value={file.name}>{file.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Model (Optional)</label>
                  <select 
                    className="w-full p-2 border rounded"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                  >
                    <option value="">Select model (optional)</option>
                    {modelFiles.map(file => (
                      <option key={file.name} value={file.name}>{file.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  onClick={analyzeDrift} 
                  disabled={isAnalyzing || !selectedReference || !selectedCurrent}
                  className="flex-1"
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Activity className="w-4 h-4 mr-2" />
                  )}
                  Manual Analysis
                </Button>
                
                <Button 
                  onClick={triggerAutoAnalysis} 
                  disabled={isAutoAnalyzing}
                  variant="outline"
                  className="flex-1"
                >
                  {isAutoAnalyzing ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Play className="w-4 h-4 mr-2" />
                  )}
                  Auto-Analyze Latest
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {!driftAnalysis ? (
            <Card>
              <CardContent className="p-8 text-center">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-amber-500" />
                <h3 className="text-lg font-medium mb-2">No Analysis Data</h3>
                <p className="text-gray-600">Run analysis to see results</p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Overall Status */}
              <Card className={`border-l-4 ${
                driftAnalysis.overall_status === 'drift' ? 'border-l-red-500' :
                driftAnalysis.overall_status === 'warning' ? 'border-l-amber-500' :
                'border-l-green-500'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getOverallStatusIcon(driftAnalysis.overall_status)}
                      <div>
                        <h3 className="text-lg font-medium">
                          Overall Drift Status 
                          {driftAnalysis.automated && (
                            <Badge variant="outline" className="ml-2">Automated</Badge>
                          )}
                        </h3>
                        <p className="text-slate-600">
                          {driftAnalysis.overall_status === 'drift' ? 'Significant drift detected' :
                           driftAnalysis.overall_status === 'warning' ? 'Potential drift warning' :
                           'No significant drift detected'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{driftAnalysis.psi_score.toFixed(3)}</div>
                      <div className="text-sm text-slate-500">Overall PSI Score</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Analysis Details */}
              {driftFeatures.length > 0 && (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Feature Drift Scores</CardTitle>
                        <CardDescription>PSI scores for monitored features</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={driftFeatures}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="feature" angle={-45} textAnchor="end" height={80} />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="psi" fill="#0891b2" />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {timeSeriesData.length > 0 && (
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
                            </LineChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </TabsContent>

        {/* Files Tab */}
        <TabsContent value="files" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Uploaded Files</CardTitle>
              <CardDescription>Datasets and models available for analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${
                        file.analysis_status === 'analyzed' ? 'bg-green-500' :
                        file.analysis_status === 'model' ? 'bg-blue-500' : 'bg-gray-300'
                      }`} />
                      <div>
                        <h4 className="font-medium">{file.name}</h4>
                        <p className="text-sm text-gray-600">
                          {file.type} • {Math.round(file.size / 1024)} KB • 
                          Uploaded: {new Date(file.uploaded_at).toLocaleDateString()}
                        </p>
                        {file.last_analyzed && (
                          <p className="text-xs text-green-600">
                            Last analyzed: {new Date(file.last_analyzed).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant={
                      file.analysis_status === 'analyzed' ? 'default' :
                      file.analysis_status === 'model' ? 'secondary' : 'outline'
                    }>
                      {file.analysis_status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Automated Analysis History</CardTitle>
              <CardDescription>History of automated drift detection runs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {automatedHistory.map((analysis, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <History className="w-5 h-5 text-blue-500" />
                      <div>
                        <h4 className="font-medium">Analysis {analysis.analysis_id.slice(-8)}</h4>
                        <p className="text-sm text-gray-600">
                          Reference: {analysis.reference_file} → Current: {analysis.current_file}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(analysis.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={getStatusVariant(analysis.overall_status)}>
                        {analysis.overall_status}
                      </Badge>
                      <p className="text-sm text-gray-600 mt-1">
                        PSI: {analysis.overall_psi.toFixed(3)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}