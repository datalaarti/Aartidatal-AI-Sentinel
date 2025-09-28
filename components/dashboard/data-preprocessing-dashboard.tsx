"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Upload, Database, FileText, BarChart3, Settings, Play, X, CheckCircle, AlertCircle } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Dataset {
  name: string
  project: string
  type: string
  size: string
  rows: number
  quality: number
  created: string
  status: "processed" | "processing" | "raw"
  file?: File
}

interface ProcessingJob {
  id: string
  dataset: string
  pipeline: string
  status: "completed" | "running" | "queued" | "failed"
  progress: number
  duration: string
}

export default function DataPreprocessingDashboard() {
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [processingJobs, setProcessingJobs] = useState<ProcessingJob[]>([])
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [uploadingFile, setUploadingFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [projectName, setProjectName] = useState("")

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      const allowedTypes = ['.csv', '.json', '.xlsx', '.xls', '.txt', '.parquet']
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
      
      if (!allowedTypes.includes(fileExtension)) {
        alert('Please select a valid file type (CSV, JSON, Excel, TXT, Parquet)')
        return
      }

      // Validate file size (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        alert('File size must be less than 50MB')
        return
      }

      setUploadingFile(file)
    }
  }

  const handleUpload = async () => {
    if (!uploadingFile || !projectName.trim()) {
      alert('Please select a file and enter a project name')
      return
    }

    setIsUploading(true)

    try {
      // Simulate upload process
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Create new dataset entry
      const newDataset: Dataset = {
        name: uploadingFile.name,
        project: projectName,
        type: uploadingFile.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
        size: formatFileSize(uploadingFile.size),
        rows: Math.floor(Math.random() * 100000) + 1000, // Simulated row count
        quality: Math.floor(Math.random() * 20) + 80, // Random quality between 80-100
        created: new Date().toISOString().split('T')[0],
        status: "raw",
        file: uploadingFile
      }

      // Create processing job
      const newJob: ProcessingJob = {
        id: `job_${Date.now()}`,
        dataset: uploadingFile.name,
        pipeline: "Standard Cleaning",
        status: "queued",
        progress: 0,
        duration: "-"
      }

      setDatasets(prev => [newDataset, ...prev])
      setProcessingJobs(prev => [newJob, ...prev])
      
      // Simulate processing
      simulateProcessing(newJob.id)

      setIsUploadDialogOpen(false)
      setUploadingFile(null)
      setProjectName("")
      
    } catch (error) {
      console.error('Upload failed:', error)
      alert('Upload failed. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const simulateProcessing = (jobId: string) => {
    let progress = 0
    const interval = setInterval(() => {
      progress += Math.random() * 10
      if (progress >= 100) {
        progress = 100
        clearInterval(interval)
        
        setProcessingJobs(prev => prev.map(job => 
          job.id === jobId 
            ? { ...job, progress: 100, status: "completed", duration: "1m 23s" }
            : job
        ))

        setDatasets(prev => prev.map(dataset => 
          dataset.name === processingJobs.find(j => j.id === jobId)?.dataset
            ? { ...dataset, status: "processed", quality: Math.floor(Math.random() * 20) + 80 }
            : dataset
        ))
      } else {
        setProcessingJobs(prev => prev.map(job => 
          job.id === jobId 
            ? { ...job, progress: Math.min(progress, 99), status: "running" }
            : job
        ))
      }
    }, 500)
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
      case "processed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "running":
      case "processing":
        return <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      case "queued":
      case "raw":
        return <div className="h-4 w-4 rounded-full bg-yellow-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-red-500" />
    }
  }

  const totalStorage = datasets.reduce((sum, dataset) => {
    const size = parseFloat(dataset.size) * (dataset.size.includes('GB') ? 1024 : 1)
    return sum + size
  }, 0)

  const averageQuality = datasets.length > 0 
    ? Math.round(datasets.reduce((sum, dataset) => sum + dataset.quality, 0) / datasets.length)
    : 0

  const dataQualityMetrics = [
    { metric: "Completeness", score: Math.max(80, averageQuality - 5) },
    { metric: "Consistency", score: Math.max(75, averageQuality - 8) },
    { metric: "Accuracy", score: Math.max(85, averageQuality - 3) },
    { metric: "Validity", score: Math.max(90, averageQuality - 2) },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Data & Preprocessing</h1>
          <p className="text-slate-600 mt-1">Manage datasets and preprocessing pipelines</p>
        </div>
        <div className="flex space-x-3">
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Upload Dataset
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload Dataset</DialogTitle>
                <DialogDescription>
                  Select a file and provide project details to upload your dataset.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Project Name</label>
                  <Input
                    placeholder="Enter project name"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Dataset File</label>
                  <div className="mt-1 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      className="hidden"
                      id="file-upload"
                      onChange={handleFileSelect}
                      accept=".csv,.json,.xlsx,.xls,.txt,.parquet"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="w-8 h-8 mx-auto text-gray-400" />
                      <p className="mt-2 font-medium">Click to upload or drag and drop</p>
                      <p className="text-sm text-gray-500">CSV, JSON, Excel, TXT, Parquet files (max 50MB)</p>
                    </label>
                  </div>
                  
                  {uploadingFile && (
                    <div className="mt-2 p-3 bg-green-50 rounded-lg flex items-center justify-between">
                      <div>
                        <p className="font-medium text-green-800">{uploadingFile.name}</p>
                        <p className="text-sm text-green-600">{formatFileSize(uploadingFile.size)}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setUploadingFile(null)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsUploadDialogOpen(false)
                      setUploadingFile(null)
                      setProjectName("")
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpload}
                    disabled={!uploadingFile || !projectName.trim() || isUploading}
                  >
                    {isUploading ? "Uploading..." : "Upload Dataset"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button className="bg-cyan-600 hover:bg-cyan-700">
            <Play className="w-4 h-4 mr-2" />
            New Job
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Datasets</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{datasets.length}</div>
            <p className="text-xs text-muted-foreground">
              {datasets.filter(d => new Date(d.created).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000).length} added this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processing Jobs</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{processingJobs.length}</div>
            <p className="text-xs text-muted-foreground">
              {processingJobs.filter(j => j.status === 'running').length} currently running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Quality</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageQuality}%</div>
            <p className="text-xs text-muted-foreground">Average across all datasets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatFileSize(totalStorage * 1024)}</div>
            <p className="text-xs text-muted-foreground">Across all datasets</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="datasets" className="space-y-6">
        <TabsList>
          <TabsTrigger value="datasets">Datasets</TabsTrigger>
          <TabsTrigger value="jobs">Processing Jobs</TabsTrigger>
          <TabsTrigger value="quality">Data Quality</TabsTrigger>
        </TabsList>

        <TabsContent value="datasets" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dataset Management</CardTitle>
              <CardDescription>View and manage your datasets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Input placeholder="Search datasets..." className="w-64" />
                  <Select>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="json">JSON</SelectItem>
                      <SelectItem value="parquet">Parquet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Rows</TableHead>
                    <TableHead>Quality</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {datasets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No datasets found. Upload your first dataset to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    datasets.map((dataset, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{dataset.name}</TableCell>
                        <TableCell>{dataset.project}</TableCell>
                        <TableCell>{dataset.type}</TableCell>
                        <TableCell>{dataset.size}</TableCell>
                        <TableCell>{dataset.rows.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Progress value={dataset.quality} className="h-2 w-16" />
                            <span>{dataset.quality}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{dataset.created}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(dataset.status)}
                            <span className="capitalize">{dataset.status}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">View</Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jobs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Processing Jobs</CardTitle>
              <CardDescription>Monitor your data preprocessing pipelines</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job ID</TableHead>
                    <TableHead>Dataset</TableHead>
                    <TableHead>Pipeline</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {processingJobs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No processing jobs found. Create a new job to start preprocessing your data.
                      </TableCell>
                    </TableRow>
                  ) : (
                    processingJobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="font-mono">{job.id}</TableCell>
                        <TableCell>{job.dataset}</TableCell>
                        <TableCell>{job.pipeline}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(job.status)}
                            <span className="capitalize">{job.status}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Progress value={job.progress} className="h-2 w-20" />
                            <span>{job.progress}%</span>
                          </div>
                        </TableCell>
                        <TableCell>{job.duration}</TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">
                            {job.status === 'running' ? 'Stop' : 'View'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Quality Metrics</CardTitle>
                <CardDescription>Overall quality assessment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dataQualityMetrics.map((metric) => (
                    <div key={metric.metric} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{metric.metric}</span>
                        <span className="font-medium">{metric.score}%</span>
                      </div>
                      <Progress value={metric.score} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quality Issues</CardTitle>
                <CardDescription>Detected data quality problems</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {datasets.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No data quality issues detected. Upload datasets to see quality analysis.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {datasets.filter(d => d.quality < 85).map((dataset, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                          <div>
                            <p className="font-medium">{dataset.name}</p>
                            <p className="text-sm text-yellow-700">Quality score: {dataset.quality}%</p>
                          </div>
                          <Button variant="outline" size="sm">Fix Issues</Button>
                        </div>
                      ))}
                      {datasets.filter(d => d.quality < 85).length === 0 && (
                        <div className="text-center py-4 text-green-600">
                          <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                          <p>No critical quality issues detected</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}