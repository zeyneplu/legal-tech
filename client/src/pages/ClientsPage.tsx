import React from 'react'

const ClientsPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-legal-navy">Clients</h1>
          <p className="text-gray-600 mt-2">Manage client relationships and communications.</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <span className="text-6xl mb-4 block">👥</span>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Client Management</h2>
          <p className="text-gray-600 mb-4">Secure client portal and relationship management</p>
          <button className="bg-legal-navy text-white px-6 py-3 rounded-lg hover:bg-blue-800 transition-colors">
            Add New Client
          </button>
        </div>
      </div>
    </div>
  )
}

export default ClientsPage
