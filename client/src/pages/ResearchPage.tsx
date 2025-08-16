import React from 'react'

const ResearchPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-legal-navy">Legal Research</h1>
          <p className="text-gray-600 mt-2">AI-powered legal research and case law analysis.</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <span className="text-6xl mb-4 block">🔍</span>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Smart Legal Research</h2>
          <p className="text-gray-600 mb-4">Search case law, statutes, and legal precedents with AI assistance</p>
          <div className="max-w-md mx-auto">
            <input
              type="text"
              placeholder="Enter your legal research query..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-legal-navy focus:border-transparent"
            />
            <button className="w-full mt-4 bg-legal-navy text-white px-6 py-3 rounded-lg hover:bg-blue-800 transition-colors">
              Search Legal Database
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResearchPage
