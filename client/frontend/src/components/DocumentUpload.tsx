import React, { useRef } from 'react'

interface DocumentUploadProps {
  onUpload: (file: File) => void
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      onUpload(file)
    }
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file) {
      onUpload(file)
    }
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
  }

  return (
    <div className="w-full">
      <h3 className="text-sm font-medium text-gray-700 mb-3">Upload Legal Document</h3>
      
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors cursor-pointer"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="text-4xl mb-2">📄</div>
        <p className="text-sm text-gray-600 mb-2">
          Drop your document here or click to browse
        </p>
        <p className="text-xs text-gray-500">
          Supports PDF, DOCX, TXT files
        </p>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
      
      <div className="mt-3 text-xs text-gray-500">
        <div className="flex items-center space-x-2">
          <span>✓ AI Document Analysis</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>✓ IRAC Legal Framework</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>✓ Legal Term Definitions</span>
        </div>
      </div>
    </div>
  )
}

export default DocumentUpload
