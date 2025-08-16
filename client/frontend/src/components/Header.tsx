import React from 'react'

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-900 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">⚖</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">LegalTech AI</h1>
            <p className="text-sm text-gray-600">Revolutionary Legal Assistant</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            Powered by OpenAI GPT-4
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
