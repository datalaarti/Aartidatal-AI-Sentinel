"use client"  // ← ADD THIS LINE AT THE VERY TOP

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Zap,
  Upload,
  BarChart3,
  Download,
  Brain,
  CheckCircle,
  RotateCcw,
  AlertCircle,
  FileText,
  Sparkles,
  Workflow,
  Rocket,
  Shield,
  Trophy,
  LineChart,
  Clock,
  Target,
  TrendingUp,
  Database,
  Cpu,
  Activity,
  Play,
  Eye,
  Package,
  Server,
  BarChart4,
  DownloadCloud,
  Archive,
  Monitor,
  Gauge,
  Users,
  Calendar,
  Layers,
  GitBranch
} from "lucide-react"

const API_BASE_URL = "http://localhost:5000"

interface PipelineStatus {
  pipeline_id: string
  status: 'running' | 'completed' | 'failed'
  progress: number
  current_step: string
  steps: string[]
  selected_models?: string[]
  best_model?: string
  model_metrics?: any
  problem_type?: string
  all_models_results?: any
  dataset_info?: any
  genai_explanation?: string
  gen_ai_enhanced?: boolean
  model_path?: string
  preprocessing_summary?: any
  error?: string
  start_time?: string
  end_time?: string
}

interface UploadResponse {
  success: boolean
  filename: string
  file_size: number
  file_size_mb: number
  analysis: {
    rows: number | string
    columns: number | string
    column_names: string[]
    data_types?: any
    file_type: string
    missing_values_percentage?: any
    duplicate_rows?: number
    numeric_columns?: number
    categorical_columns?: number
    potential_targets?: string[]
  }
  gen_ai_ready?: boolean
}

interface Deployment {
  deployment_id: string
  pipeline_id: string
  status: string
  deployed_at: string
  predictions_count: number
  last_prediction: string | null
  model_info: any
  health_status?: string
}

export default function AdvancedAutoMLPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [uploadResponse, setUploadResponse] = useState<UploadResponse | null>(null)
  const [pipelineId, setPipelineId] = useState<string>("")
  const [pipelineStatus, setPipelineStatus] = useState<PipelineStatus | null>(null)
  const [error, setError] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [backendHealth, setBackendHealth] = useState<any>(null)
  const [deployments, setDeployments] = useState<Deployment[]>([])
  const [activeDeployment, setActiveDeployment] = useState<string | null>(null)
  const [deploymentStats, setDeploymentStats] = useState<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Check backend health on mount
  useEffect(() => {
    checkBackendHealth()
  }, [])

  // Load deployments when pipeline completes
  useEffect(() => {
    if (pipelineStatus?.status === 'completed') {
      loadDeployments()
    }
  }, [pipelineStatus])

  const checkBackendHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`)
      if (response.ok) {
        const health = await response.json()
        setBackendHealth(health)
        console.log("Backend health:", health)
      }
    } catch (err) {
      console.error("Backend health check failed:", err)
    }
  }

  const loadDeployments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/deployments`)
      if (response.ok) {
        const data = await response.json()
        setDeployments(data.deployments || [])
      }
    } catch (err) {
      console.error("Failed to load deployments:", err)
    }
  }

  const startFullAutoMLPipeline = async () => {
    if (!uploadedFile || !uploadResponse) {
      setError("Please upload and analyze a dataset first")
      return
    }

    setLoading(true)
    setError("")
    
    console.log("Starting Gen AI AutoML pipeline with file:", uploadedFile.name)

    try {
      const pipelineResponse = await fetch(`${API_BASE_URL}/api/v1/automl/advanced/full-pipeline`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dataset_path: uploadResponse.filename,
          user_id: 1
        }),
      })

      if (!pipelineResponse.ok) {
        const errorData = await pipelineResponse.json()
        throw new Error(errorData.message || `Pipeline start failed: ${pipelineResponse.status}`)
      }

      const pipelineData = await pipelineResponse.json()
      console.log("Gen AI Pipeline started:", pipelineData)
      
      setPipelineId(pipelineData.pipeline_id)
      setCurrentStep(2)
      
      // Start polling pipeline status
      pollPipelineStatus(pipelineData.pipeline_id)
      
    } catch (err) {
      console.error("Pipeline start error:", err)
      setError(err instanceof Error ? err.message : 'Pipeline failed to start')
    } finally {
      setLoading(false)
    }
  }

  const uploadAndAnalyzeFile = async (file: File) => {
    setLoading(true)
    setError("")
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      console.log("Uploading and analyzing file:", file.name)

      const uploadResponse = await fetch(`${API_BASE_URL}/api/v1/datasets/upload`, {
        method: 'POST',
        body: formData,
      })

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json()
        throw new Error(errorData.message || `File upload failed: ${uploadResponse.status}`)
      }

      const uploadData: UploadResponse = await uploadResponse.json()
      console.log("Upload and analysis successful:", uploadData)
      
      setUploadResponse(uploadData)
      setUploadedFile(file)
      
    } catch (err) {
      console.error("Upload error:", err)
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  const pollPipelineStatus = async (id: string) => {
    const poll = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/automl/advanced/pipeline/${id}/status`)
        if (response.ok) {
          const data: PipelineStatus = await response.json()
          setPipelineStatus(data)
          
          if (data.status === 'completed') {
            setCurrentStep(3)
            return // Stop polling
          } else if (data.status === 'failed') {
            setError('Pipeline failed: ' + (data.error || 'Unknown error'))
            return // Stop polling
          }
          
          // Continue polling if still running
          setTimeout(poll, 2000)
        } else {
          console.error("Polling failed:", response.status)
          setTimeout(poll, 5000) // Retry after 5 seconds
        }
      } catch (err) {
        console.error('Polling error:', err)
        setTimeout(poll, 5000) // Retry after 5 seconds
      }
    }
    
    poll()
  }

  const deployModel = async () => {
    if (!pipelineId) {
      setError("No pipeline ID available")
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`${API_BASE_URL}/api/v1/deployments/deploy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pipeline_id: pipelineId
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Deployment failed')
      }

      const data = await response.json()
      setActiveDeployment(data.deployment_id)
      await loadDeployments()
      
      console.log("Model deployed successfully:", data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deployment failed')
    } finally {
      setLoading(false)
    }
  }

  const downloadModel = async () => {
    if (!pipelineId) {
      setError("No pipeline ID available")
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/download/model/${pipelineId}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `model_${pipelineId}.pkl`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        throw new Error('Download failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed')
    }
  }

  const downloadReport = async () => {
    if (!pipelineId) {
      setError("No pipeline ID available")
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/download/report/${pipelineId}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `pipeline_report_${pipelineId}.json`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        throw new Error('Report download failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Report download failed')
    }
  }

  const downloadAllArtifacts = async () => {
    if (!pipelineId) {
      setError("No pipeline ID available")
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/download/all/${pipelineId}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `pipeline_complete_${pipelineId}.zip`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        throw new Error('Download failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed')
    }
  }

  const getDeploymentStats = async (deploymentId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/deployments/${deploymentId}/stats`)
      if (response.ok) {
        const stats = await response.json()
        setDeploymentStats(stats.deployment_stats)
      }
    } catch (err) {
      console.error("Failed to get deployment stats:", err)
    }
  }

  const testConnection = async () => {
    try {
      console.log("Testing backend connection...")
      const response = await fetch(`${API_BASE_URL}/api/test-connection`)
      if (response.ok) {
        const data = await response.json()
        console.log("Backend connected successfully:", data)
        setBackendHealth(data)
        alert(`Backend connection successful!\nVersion: ${data.backend_version}\nGen AI: ${data.services?.gen_ai || 'Unknown'}`)
      } else {
        throw new Error(`Connection test failed: ${response.status}`)
      }
    } catch (err) {
      console.error("Backend connection failed:", err)
      alert("Backend connection failed: " + err)
    }
  }

  const steps = [
    { id: 1, title: "Data Upload & Analysis", description: "Upload and analyze your dataset", icon: Upload },
    { id: 2, title: "AI Processing", description: "Full Gen AI AutoML pipeline", icon: Workflow },
    { id: 3, title: "Results & Deployment", description: "Model ready for deployment", icon: Rocket },
  ]

  const DataAnalysisCard = () => {
    if (!uploadResponse) return null

    return (
      <Card className="mt-6 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-700">
            <Database className="h-5 w-5" />
            Dataset Analysis Complete
          </CardTitle>
          <CardDescription>
            AI has analyzed your dataset and is ready for ML pipeline
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center p-3 bg-white rounded-lg border">
              <p className="text-xl font-bold text-blue-600">{uploadResponse.analysis.rows}</p>
              <p className="text-sm text-gray-600">Rows</p>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border">
              <p className="text-xl font-bold text-green-600">{uploadResponse.analysis.columns}</p>
              <p className="text-sm text-gray-600">Features</p>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border">
              <p className="text-xl font-bold text-purple-600">{uploadResponse.analysis.file_type}</p>
              <p className="text-sm text-gray-600">File Type</p>
            </div>
            <div className="text-center p-3 bg-white rounded-lg border">
              <p className="text-xl font-bold text-orange-600">
                {uploadResponse.file_size_mb?.toFixed(1) || ((uploadResponse.file_size || 0) / 1024 / 1024).toFixed(1)}MB
              </p>
              <p className="text-sm text-gray-600">File Size</p>
            </div>
          </div>

          {uploadResponse.analysis.column_names && uploadResponse.analysis.column_names.length > 0 && (
            <div className="mt-4 p-4 bg-white rounded-lg border">
              <p className="font-medium text-gray-700 mb-2">Dataset Features:</p>
              <div className="flex flex-wrap gap-2">
                {uploadResponse.analysis.column_names.slice(0, 10).map((col, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {col}
                  </Badge>
                ))}
                {uploadResponse.analysis.column_names.length > 10 && (
                  <Badge variant="outline" className="text-xs">
                    +{uploadResponse.analysis.column_names.length - 10} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Enhanced data quality indicators */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {uploadResponse.analysis.duplicate_rows !== undefined && (
              <div className="p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Data Quality</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {uploadResponse.analysis.duplicate_rows} duplicates detected
                </p>
              </div>
            )}
            
            {uploadResponse.analysis.numeric_columns !== undefined && (
              <div className="p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Feature Types</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {uploadResponse.analysis.numeric_columns} numeric, {uploadResponse.analysis.categorical_columns} categorical
                </p>
              </div>
            )}

            {uploadResponse.analysis.potential_targets && uploadResponse.analysis.potential_targets.length > 0 && (
              <div className="p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium">Potential Targets</span>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {uploadResponse.analysis.potential_targets.join(', ')}
                </p>
              </div>
            )}
          </div>

          {backendHealth?.features?.gen_ai && (
            <div className="mt-4 p-3 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg border border-purple-200">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">Gen AI Enhanced Analysis Ready</span>
              </div>
              <p className="text-xs text-purple-600 mt-1">
                AI will provide intelligent model recommendations and explanations
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  const MLPipelineVisualization = () => {
    if (!pipelineStatus) return null

    const pipelineSteps = [
      { id: 'data-loading', name: 'Data Loading & Gen AI Analysis', status: 'completed' },
      { id: 'preprocessing', name: 'Intelligent Preprocessing', status: pipelineStatus.progress > 20 ? 'completed' : 'pending' },
      { id: 'feature-engineering', name: 'AI Feature Engineering', status: pipelineStatus.progress > 40 ? 'completed' : 'pending' },
      { id: 'model-selection', name: 'Gen AI Model Selection', status: pipelineStatus.progress > 60 ? 'completed' : 'pending' },
      { id: 'model-training', name: 'Multi-Model Training', status: pipelineStatus.progress > 80 ? 'completed' : 'running' },
      { id: 'model-evaluation', name: 'Performance Evaluation', status: pipelineStatus.progress > 90 ? 'completed' : 'pending' },
      { id: 'deployment', name: 'Deployment Ready', status: pipelineStatus.progress === 100 ? 'completed' : 'pending' },
    ]

    const getStepIcon = (status: string) => {
      switch (status) {
        case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />
        case 'running': return <div className="h-3 w-3 bg-blue-500 rounded-full animate-pulse" />
        default: return <div className="h-3 w-3 bg-gray-300 rounded-full" />
      }
    }

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Workflow className="h-5 w-5" />
              {pipelineStatus.gen_ai_enhanced ? 'Gen AI AutoML Pipeline' : 'AutoML Pipeline'} Progress
            </CardTitle>
            <CardDescription>
              AI is automatically executing the complete ML lifecycle with intelligent optimizations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Overall Progress</span>
                <span>{pipelineStatus.progress}%</span>
              </div>
              <Progress value={pipelineStatus.progress} className="h-3" />
              <p className="text-sm text-gray-600 flex items-center gap-2">
                <Activity className="h-4 w-4" />
                {pipelineStatus.current_step}
              </p>
            </div>

            <div className="space-y-4">
              {pipelineSteps.map((step, index) => (
                <div key={step.id} className="flex items-center gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      step.status === 'completed' ? 'bg-green-100 border-2 border-green-500' :
                      step.status === 'running' ? 'bg-blue-100 border-2 border-blue-500 animate-pulse' :
                      'bg-gray-100 border-2 border-gray-300'
                    }`}>
                      {getStepIcon(step.status)}
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium ${
                        step.status === 'running' ? 'text-blue-600' : ''
                      }`}>
                        {step.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {step.status === 'completed' ? 'Completed' : 
                         step.status === 'running' ? 'In progress...' : 'Pending'}
                      </p>
                    </div>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className={`w-12 h-0.5 ${
                      pipelineSteps[index + 1].status === 'completed' ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>

            {pipelineStatus.selected_models && (
              <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="h-4 w-4 text-purple-600" />
                  <p className="font-medium text-purple-800">
                    {pipelineStatus.gen_ai_enhanced ? 'Gen AI Selected Models:' : 'AI-Selected Models:'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {pipelineStatus.selected_models.map((model) => (
                    <Badge key={model} variant="outline" className="bg-white border-purple-300">
                      {model}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {pipelineStatus.dataset_info && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{pipelineStatus.dataset_info.rows}</p>
                  <p className="text-sm text-green-800">Data Points</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{pipelineStatus.dataset_info.columns}</p>
                  <p className="text-sm text-green-800">Features</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{pipelineStatus.problem_type}</p>
                  <p className="text-sm text-green-800">Problem Type</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  const DeploymentDashboard = () => {
    if (!pipelineStatus || pipelineStatus.status !== 'completed') return null

    return (
      <Card className="mb-6 border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700">
            <Server className="h-5 w-5" />
            Model Deployment & Monitoring
          </CardTitle>
          <CardDescription>
            Deploy your model for real-time monitoring and predictions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={deployModel}
              disabled={loading || deployments.some(d => d.pipeline_id === pipelineId)}
              className="w-full"
              variant="default"
            >
              <Rocket className="h-4 w-4 mr-2" />
              {deployments.some(d => d.pipeline_id === pipelineId) ? "Already Deployed" : "Deploy Model"}
            </Button>
            
            <Button 
              onClick={() => {
                const deployment = deployments.find(d => d.pipeline_id === pipelineId)
                if (deployment) {
                  getDeploymentStats(deployment.deployment_id)
                  setActiveDeployment(deployment.deployment_id)
                }
              }}
              disabled={!deployments.some(d => d.pipeline_id === pipelineId)}
              className="w-full"
              variant="outline"
            >
              <BarChart4 className="h-4 w-4 mr-2" />
              View Deployment Stats
            </Button>
          </div>

          {deploymentStats && (
            <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">Deployment Statistics</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-xl font-bold text-blue-600">{deploymentStats.predictions_count || 0}</p>
                  <p className="text-sm text-blue-800">Predictions</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-green-600">
                    {deploymentStats.average_confidence ? deploymentStats.average_confidence.toFixed(3) : 'N/A'}
                  </p>
                  <p className="text-sm text-green-800">Avg Confidence</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-purple-600">
                    {deploymentStats.deployed_at ? new Date(deploymentStats.deployed_at).toLocaleDateString() : 'N/A'}
                  </p>
                  <p className="text-xs text-purple-800">Deployed</p>
                </div>
                <div className="text-center">
                  <Badge variant={deploymentStats.health_status === 'healthy' ? 'default' : 'destructive'}>
                    {deploymentStats.health_status || 'Unknown'}
                  </Badge>
                  <p className="text-xs text-gray-600 mt-1">Health Status</p>
                </div>
              </div>
            </div>
          )}

          {deployments.length > 0 && (
            <div className="mt-4">
              <h4 className="font-medium text-gray-700 mb-2">Active Deployments</h4>
              <div className="space-y-2">
                {deployments.map((deployment) => (
                  <div key={deployment.deployment_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <Server className="h-4 w-4 text-green-600" />
                      <div>
                        <p className="font-medium text-sm">{deployment.model_info?.best_model || 'Trained Model'}</p>
                        <p className="text-xs text-gray-600">
                          {deployment.predictions_count || 0} predictions • {new Date(deployment.deployed_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant={deployment.status === 'deployed' ? "default" : "secondary"}>
                      {deployment.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  const DownloadCenter = () => {
    if (!pipelineStatus || pipelineStatus.status !== 'completed') return null

    return (
      <Card className="border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700">
            <DownloadCloud className="h-5 w-5" />
            Download Center
          </CardTitle>
          <CardDescription>
            Download your trained model, reports, and all pipeline artifacts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              onClick={downloadModel}
              className="w-full h-20 flex flex-col items-center justify-center gap-2"
              variant="outline"
            >
              <Package className="h-6 w-6" />
              <span>Download Model</span>
              <span className="text-xs text-gray-600">.pkl file</span>
            </Button>
            
            <Button 
              onClick={downloadReport}
              className="w-full h-20 flex flex-col items-center justify-center gap-2"
              variant="outline"
            >
              <FileText className="h-6 w-6" />
              <span>Download Report</span>
              <span className="text-xs text-gray-600">JSON report</span>
            </Button>
            
            <Button 
              onClick={downloadAllArtifacts}
              className="w-full h-20 flex flex-col items-center justify-center gap-2"
              variant="default"
            >
              <Archive className="h-6 w-6" />
              <span>Download All</span>
              <span className="text-xs">Complete package</span>
            </Button>
          </div>
          
          <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-700 text-center">
              All downloads include your trained model, performance metrics, and AI analysis reports
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const ResultsDashboard = () => {
    if (!pipelineStatus || pipelineStatus.status !== 'completed') return null

    return (
      <div className="space-y-6">
        <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <Trophy className="h-5 w-5" />
              Pipeline Completed Successfully!
            </CardTitle>
            <CardDescription>
              Your AI model is ready for deployment and monitoring
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-white rounded-lg border border-green-200">
                <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-xl font-bold text-green-700">{pipelineStatus.best_model}</p>
                <p className="text-sm text-green-600">Best Model</p>
              </div>
              
              <div className="text-center p-4 bg-white rounded-lg border border-blue-200">
                <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="text-xl font-bold text-blue-700">
                  {pipelineStatus.model_metrics?.accuracy 
                    ? (pipelineStatus.model_metrics.accuracy * 100).toFixed(1) + '%'
                    : pipelineStatus.model_metrics?.r2_score
                    ? pipelineStatus.model_metrics.r2_score.toFixed(3)
                    : 'N/A'
                  }
                </p>
                <p className="text-sm text-blue-600">
                  {pipelineStatus.problem_type === 'classification' ? 'Accuracy' : 'R² Score'}
                </p>
              </div>
              
              <div className="text-center p-4 bg-white rounded-lg border border-purple-200">
                <LineChart className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-xl font-bold text-purple-700">
                  {pipelineStatus.model_metrics?.cv_score 
                    ? (pipelineStatus.model_metrics.cv_score * 100).toFixed(1) + '%'
                    : 'N/A'
                  }
                </p>
                <p className="text-sm text-purple-600">CV Score</p>
              </div>
              
              <div className="text-center p-4 bg-white rounded-lg border border-orange-200">
                <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <p className="text-xl font-bold text-orange-700">
                  {pipelineStatus.model_metrics?.training_time 
                    ? pipelineStatus.model_metrics.training_time.toFixed(2) + 's'
                    : 'N/A'
                  }
                </p>
                <p className="text-sm text-orange-600">Training Time</p>
              </div>
            </div>

            {pipelineStatus.genai_explanation && (
              <Card className="mb-6 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-purple-700">
                    <Sparkles className="h-5 w-5" />
                    Gen AI Explanation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">
                    {pipelineStatus.genai_explanation}
                  </p>
                </CardContent>
              </Card>
            )}

            <DeploymentDashboard />
            <DownloadCenter />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Model Comparison
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {pipelineStatus.all_models_results && Object.entries(pipelineStatus.all_models_results).map(([modelName, metrics]: [string, any]) => (
                    <div key={modelName} className={`flex justify-between items-center p-3 mb-2 rounded-lg ${
                      modelName === pipelineStatus.best_model 
                        ? 'bg-green-100 border border-green-300' 
                        : 'bg-gray-100'
                    }`}>
                      <span className={`font-medium ${
                        modelName === pipelineStatus.best_model ? 'text-green-700' : 'text-gray-700'
                      }`}>
                        {modelName}
                        {modelName === pipelineStatus.best_model && (
                          <Badge className="ml-2 bg-green-500">Best</Badge>
                        )}
                      </span>
                      <span className="font-bold">
                        {pipelineStatus.problem_type === 'classification' 
                          ? (metrics.accuracy * 100).toFixed(1) + '%'
                          : metrics.r2_score?.toFixed(3) || 'N/A'
                        }
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Pipeline Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pipeline ID:</span>
                    <span className="font-mono text-sm">{pipelineId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Problem Type:</span>
                    <Badge variant="outline">{pipelineStatus.problem_type}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Models Trained:</span>
                    <span>{pipelineStatus.all_models_results ? Object.keys(pipelineStatus.all_models_results).length : 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Gen AI Enhanced:</span>
                    <Badge variant={pipelineStatus.gen_ai_enhanced ? "default" : "secondary"}>
                      {pipelineStatus.gen_ai_enhanced ? "Yes" : "No"}
                    </Badge>
                  </div>
                  {pipelineStatus.preprocessing_summary && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Duplicates Removed:</span>
                        <span>{pipelineStatus.preprocessing_summary.duplicates_removed || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Final Features:</span>
                        <span>{pipelineStatus.preprocessing_summary.final_features || 'N/A'}</span>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Sentinel Gen AI AutoML
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Advanced machine learning pipeline with Gen AI-powered analysis, automated model selection, 
            and intelligent feature engineering. Upload your data and let AI do the rest.
          </p>
        </div>

        {/* Backend Status */}
        <Card className="mb-8">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${backendHealth ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">Backend Status</p>
                  <p className="text-sm text-gray-600">
                    {backendHealth ? 
                      `Connected v${backendHealth.version || 'Unknown'} - Gen AI: ${backendHealth.features?.gen_ai ? 'Enabled' : 'Disabled'}` : 
                      'Disconnected'
                    }
                  </p>
                </div>
              </div>
              <Button variant="outline" onClick={testConnection}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Test Connection
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Progress Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {steps.map((step, index) => {
            const StepIcon = step.icon
            const isActive = currentStep >= step.id
            const isCompleted = currentStep > step.id
            
            return (
              <Card key={step.id} className={`relative overflow-hidden ${
                isActive ? 'border-blue-300 bg-blue-50' : 'border-gray-200'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                      isCompleted ? 'bg-green-100 text-green-600' :
                      isActive ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-400'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="h-6 w-6" />
                      ) : (
                        <StepIcon className="h-6 w-6" />
                      )}
                    </div>
                    <div>
                      <h3 className={`font-semibold ${
                        isActive ? 'text-blue-900' : 'text-gray-700'
                      }`}>
                        {step.title}
                      </h3>
                      <p className="text-sm text-gray-600">{step.description}</p>
                    </div>
                  </div>
                  
                  {isActive && !isCompleted && currentStep === step.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 animate-pulse" />
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Step 1: Data Upload */}
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Your Dataset
              </CardTitle>
              <CardDescription>
                Upload a CSV or Excel file for AI-powered analysis and machine learning
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      uploadAndAnalyzeFile(file)
                    }
                  }}
                />
                
                <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  Drag and drop your dataset file
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Supports CSV, Excel files. Maximum file size: 100MB
                </p>
                
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Choose File
                    </>
                  )}
                </Button>
                
                {uploadedFile && (
                  <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 text-green-700">
                      <CheckCircle className="h-4 w-4" />
                      <span className="font-medium">{uploadedFile.name}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Sample Datasets */}
              <div className="mt-6">
                <p className="text-sm text-gray-600 mb-3">Quick start with sample datasets:</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { name: 'Iris Classification', type: 'classification', rows: 150, features: 4 },
                    { name: 'Boston Housing', type: 'regression', rows: 506, features: 13 },
                    { name: 'Wine Quality', type: 'classification', rows: 4898, features: 11 }
                  ].map((dataset, idx) => (
                    <Card key={idx} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4 text-blue-600" />
                          <div>
                            <p className="font-medium text-sm">{dataset.name}</p>
                            <p className="text-xs text-gray-600">{dataset.rows} rows × {dataset.features} features</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {uploadResponse && (
                <div className="mt-6">
                  <Button 
                    onClick={startFullAutoMLPipeline}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    size="lg"
                  >
                    <Zap className="h-5 w-5 mr-2" />
                    Start Gen AI AutoML Pipeline
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Data Analysis Results */}
        {currentStep >= 1 && uploadResponse && <DataAnalysisCard />}

        {/* Step 2: Pipeline Progress */}
        {currentStep === 2 && pipelineStatus && <MLPipelineVisualization />}

        {/* Step 3: Results */}
        {currentStep === 3 && <ResultsDashboard />}

        {/* Footer Actions */}
        {(currentStep === 2 || currentStep === 3) && (
          <div className="mt-8 flex gap-4 justify-center">
            <Button
              variant="outline"
              onClick={() => {
                setCurrentStep(1)
                setPipelineStatus(null)
                setPipelineId("")
                setActiveDeployment(null)
                setDeploymentStats(null)
                setUploadResponse(null)
                setUploadedFile(null)
                setError("")
              }}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Start New Pipeline
            </Button>
            
            {currentStep === 3 && (
              <Button onClick={downloadAllArtifacts} disabled={!pipelineId}>
                <Download className="h-4 w-4 mr-2" />
                Export All Results
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}