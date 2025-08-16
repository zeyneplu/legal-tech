import React from 'react'

const Footer = () => {
  return (
    <footer className="bg-legal-navy text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-legal-gold rounded flex items-center justify-center">
                <span className="text-legal-navy font-bold text-lg">⚖</span>
              </div>
              <span className="text-xl font-bold">LegalTech Pro</span>
            </div>
            <p className="text-gray-300 mb-4 max-w-md">
              Revolutionary legal technology platform that transforms how legal professionals work. 
              Streamline your practice with AI-powered tools and modern workflows.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">
                LinkedIn
              </a>
              <a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">
                Twitter
              </a>
              <a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">
                GitHub
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Product</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">Features</a></li>
              <li><a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">Pricing</a></li>
              <li><a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">API</a></li>
              <li><a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">Integrations</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">Documentation</a></li>
              <li><a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">Help Center</a></li>
              <li><a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">Contact Us</a></li>
              <li><a href="#" className="text-gray-300 hover:text-legal-gold transition-colors">Legal</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-300 text-sm">
              © 2025 LegalTech Pro. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-300 hover:text-legal-gold text-sm transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-300 hover:text-legal-gold text-sm transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-gray-300 hover:text-legal-gold text-sm transition-colors">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
