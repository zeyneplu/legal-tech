import React from 'react'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-900 text-white p-4">
        <h1 className="text-2xl font-bold">🏛️ LegalTech AI</h1>
        <p className="text-blue-200">Revolutionary Legal Assistant</p>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-blue-900 mb-4">
            Welcome to Your AI Legal Assistant
          </h2>
          <p className="text-xl text-gray-600">
            Upload legal documents and get AI-powered analysis and advice.
          </p>
        </div>
        
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="text-4xl mb-4">📄</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Upload Your Legal Document
            </h3>
            <p className="text-gray-600 mb-4">
              Drag and drop or click to select a PDF, DOCX, or TXT file
            </p>
            <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
              Choose File
            </button>
          </div>
        </div>
        
        <div className="mt-8 text-center text-gray-500">
          <p>✅ AI Document Analysis • ✅ IRAC Framework • ✅ Legal Advice</p>
        </div>
      </main>
    </div>
  )
}

export default App
