"use client"

import React, { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Upload, Download, Trash2, FolderOpen } from "lucide-react"

interface FileItem {
  id: string
  name: string
  type: 'dataset' | 'model'
  size: string
  uploadedAt: string
  status: 'uploaded' | 'processing' | 'ready'
  file: File | null
}

export default function FilesPage() {
  const [selectedOption, setSelectedOption] = useState<'dataset' | 'model'>('dataset')
  const [files, setFiles] = useState<FileItem[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files
    if (!selectedFiles || selectedFiles.length === 0) return

    const newFiles: FileItem[] = Array.from(selectedFiles).map(file => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: selectedOption,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      uploadedAt: new Date().toISOString().split('T')[0],
      status: 'uploaded',
      file: file
    }))

    setFiles(prev => [...newFiles, ...prev])
    
    // Reset the input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleDeleteFile = (id: string) => {
    setFiles(prev => prev.filter(file => file.id !== id))
  }

  const handleDownloadFile = (fileItem: FileItem) => {
    if (fileItem.file) {
      // Create a download link for the actual file
      const url = URL.createObjectURL(fileItem.file)
      const a = document.createElement('a')
      a.href = url
      a.download = fileItem.name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } else {
      // For demo purposes, show an alert if no actual file
      alert(`Downloading ${fileItem.name}`)
    }
  }

  const getFileAcceptString = () => {
    return selectedOption === 'dataset' 
      ? '.csv,.json,.xlsx,.xls,.txt,.tsv'
      : '.pkl,.h5,.pt,.onnx,.joblib,.pb,.tflite'
  }

  const getFileTypeDescription = () => {
    return selectedOption === 'dataset' 
      ? 'CSV, JSON, Excel, TXT, TSV supported' 
      : 'PKL, H5, PyTorch, ONNX, Joblib, TensorFlow supported'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Files Management</h1>
          <p className="text-muted-foreground">Upload and manage your datasets and models</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Section */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Upload Files</CardTitle>
            <CardDescription>Choose between dataset or model upload</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button
                variant={selectedOption === 'dataset' ? 'default' : 'outline'}
                onClick={() => setSelectedOption('dataset')}
                className="flex-1"
              >
                Dataset
              </Button>
              <Button
                variant={selectedOption === 'model' ? 'default' : 'outline'}
                onClick={() => setSelectedOption('model')}
                className="flex-1"
              >
                Model
              </Button>
            </div>

            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-3">
                Upload {selectedOption === 'dataset' ? 'dataset' : 'model'} files
              </p>
              
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept={getFileAcceptString()}
                onChange={handleFileSelect}
                className="hidden"
                multiple // Allow multiple file selection
              />
              
              {/* Upload button that triggers file selection */}
              <Button 
                variant="outline" 
                className="cursor-pointer"
                onClick={triggerFileInput}
              >
                <Upload className="w-4 h-4 mr-2" />
                Choose File from PC
              </Button>
              
              <p className="text-xs text-muted-foreground mt-2">
                {getFileTypeDescription()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Click "Choose File from PC" to select files from your computer
              </p>
            </div>

            {/* Uploaded files preview */}
            {files.filter(file => file.type === selectedOption).length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">Recently uploaded {selectedOption}s:</p>
                <div className="space-y-2">
                  {files
                    .filter(file => file.type === selectedOption)
                    .slice(0, 3) // Show only last 3
                    .map(file => (
                      <div key={file.id} className="flex items-center justify-between text-xs p-2 bg-muted rounded">
                        <span className="truncate">{file.name}</span>
                        <span>{file.size}</span>
                      </div>
                    ))
                  }
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Files List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Uploaded Files</CardTitle>
            <CardDescription>
              Total: {files.length} files • 
              Datasets: {files.filter(f => f.type === 'dataset').length} • 
              Models: {files.filter(f => f.type === 'model').length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {files.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No files uploaded yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Select "Dataset" or "Model" and click "Choose File from PC" to upload files
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {files.map((file) => (
                    <div key={file.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded ${
                          file.type === 'dataset' ? 'bg-blue-100' : 'bg-green-100'
                        }`}>
                          <FileText className={`w-4 h-4 ${
                            file.type === 'dataset' ? 'text-blue-600' : 'text-green-600'
                          }`} />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{file.name}</span>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              file.status === 'ready' ? 'bg-green-100 text-green-800' :
                              file.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {file.status}
                            </span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {file.type} • {file.size} • Uploaded on {file.uploadedAt}
                            {file.file && ` • Actual file: ${file.file.type}`}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDownloadFile(file)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeleteFile(file.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}