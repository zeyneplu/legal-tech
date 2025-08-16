import React, { useState, useRef } from 'react'

interface Message {
  id: string
  text: string
  isUser: boolean
  timestamp: Date
}

interface Document {
  id: string
  filename: string
  uploadTime: Date
}

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! I'm your AI Legal Assistant. I can help you analyze legal documents, answer legal questions, and provide IRAC analysis. How can I assist you today?",
      isUser: false,
      timestamp: new Date()
    }
  ])
  
  const [documents, setDocuments] = useState<Document[]>([])
  const [currentMessage, setCurrentMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const generateLegalResponse = (userMessage: string): string => {
    const question = userMessage.toLowerCase()
    
    // Traffic ticket advice
    if (question.includes('traffic ticket') || question.includes('speeding ticket') || question.includes('citation')) {
      return `🚗 **Traffic Ticket Legal Advice**

Here's what you should do immediately:

**1. Review the Ticket Carefully**
- Check all details: date, time, location, violation code
- Look for any errors (wrong license plate, incorrect information)
- Note the deadline for response (usually 30 days)

**2. Your Options:**
- **Pay the fine** (admits guilt, may affect insurance/driving record)
- **Contest the ticket** in court
- **Traffic school** (if eligible, may dismiss ticket)
- **Hire a traffic attorney** (for serious violations)

**3. Immediate Steps:**
- Don't ignore it - this can lead to license suspension
- Document everything (photos of the scene if possible)
- Research the specific violation code
- Check your driving record for prior violations

**4. When to Fight It:**
- If you believe you're innocent
- If the officer made procedural errors
- If equipment wasn't calibrated properly
- If it's a serious violation affecting your license

**⚖️ Legal Consideration:** In most states, traffic violations can affect your insurance rates for 3-5 years. A single ticket might increase premiums by 20-30%.

Would you like me to help you understand the specific violation code or discuss strategies for contesting it?`
    }
    
    // Contract advice
    if (question.includes('contract') || question.includes('agreement') || question.includes('lease')) {
      return `📋 **Contract Legal Guidance**

**Key Things to Review in Any Contract:**

**1. Essential Elements:**
- Clear identification of all parties
- Specific terms and obligations
- Consideration (what each party gets/gives)
- Performance deadlines
- Termination clauses

**2. Red Flags to Watch For:**
- Automatic renewal clauses
- Excessive penalty fees
- Unclear termination procedures
- One-sided indemnification clauses
- Waiver of legal rights

**3. Before Signing:**
- Read everything, including fine print
- Understand all financial obligations
- Negotiate unfavorable terms
- Consider having an attorney review for important contracts

**4. Document Everything:**
- Keep copies of all communications
- Note any verbal agreements in writing
- Save all related documents

Would you like me to review specific contract terms or help you understand particular clauses?`
    }
    
    // Employment law
    if (question.includes('fired') || question.includes('employment') || question.includes('workplace') || question.includes('boss')) {
      return `👔 **Employment Law Guidance**

**Understanding Your Rights:**

**1. At-Will Employment:**
- Most US states allow termination for any reason (with exceptions)
- Exceptions: discrimination, retaliation, public policy violations

**2. Wrongful Termination:**
- Discrimination based on protected characteristics
- Retaliation for whistleblowing
- Violation of employment contract
- Refusing to perform illegal acts

**3. Document Everything:**
- Save all emails, texts, performance reviews
- Note dates, times, witnesses to incidents
- Keep records of any complaints filed

**4. Next Steps:**
- File for unemployment benefits if eligible
- Consider consulting an employment attorney
- Review any severance agreements carefully
- Don't sign anything without understanding it

**⚖️ Important:** You typically have 180-300 days to file discrimination claims with EEOC, depending on your state.

What specific workplace issue are you dealing with?`
    }
    
    // Landlord/tenant
    if (question.includes('landlord') || question.includes('rent') || question.includes('eviction') || question.includes('tenant')) {
      return `🏠 **Landlord-Tenant Law Advice**

**Know Your Rights:**

**1. Tenant Rights (Generally):**
- Right to habitable living conditions
- Privacy rights (24-48 hour notice for entry)
- Protection from discriminatory practices
- Right to return of security deposit

**2. Common Issues & Solutions:**
- **Repairs:** Document problems, request in writing, know local laws about withholding rent
- **Security Deposits:** Must be returned within 14-60 days (varies by state)
- **Eviction:** Landlord must follow proper legal procedures

**3. Documentation is Key:**
- Take photos/videos of property condition
- Keep all communications in writing
- Save receipts for any repairs you make
- Know your local tenant protection laws

**4. Resources:**
- Local tenant rights organizations
- Housing authorities
- Legal aid societies
- Small claims court for deposit disputes

**⚖️ State Laws Vary:** Tenant protections differ significantly by state and city. Some have rent control, others don't.

What's your specific landlord-tenant situation?`
    }
    
    // Divorce/family law
    if (question.includes('divorce') || question.includes('custody') || question.includes('child support') || question.includes('alimony')) {
      return `👨‍👩‍👧‍👦 **Family Law Guidance**

**Understanding Your Options:**

**1. Types of Divorce:**
- **Uncontested:** Both parties agree on terms
- **Contested:** Disputes require court resolution
- **Mediation:** Third-party helps reach agreement
- **Collaborative:** Both parties have attorneys, work together

**2. Key Issues to Address:**
- Asset and debt division
- Child custody and visitation
- Child support calculations
- Spousal support/alimony
- Retirement accounts and benefits

**3. Protecting Your Interests:**
- Gather financial documents immediately
- Don't hide assets (this can backfire in court)
- Consider children's best interests
- Understand your state's laws (community property vs. equitable distribution)

**4. Financial Preparation:**
- Open individual bank account
- Understand all marital debts and assets
- Get copies of tax returns, bank statements, investment accounts
- Consider credit report to know all joint accounts

**⚖️ Important:** Don't make major financial decisions or move children without legal advice. This can affect the final outcome.

Are you looking for information about a specific aspect of family law?`
    }
    
    // Personal injury
    if (question.includes('accident') || question.includes('injury') || question.includes('insurance claim') || question.includes('hurt')) {
      return `🏥 **Personal Injury Legal Advice**

**Immediate Steps After an Injury:**

**1. Seek Medical Attention:**
- Get medical care even if injuries seem minor
- Follow all treatment recommendations
- Keep all medical records and bills

**2. Document Everything:**
- Take photos of the scene, injuries, property damage
- Get contact info from witnesses
- File police report if applicable
- Keep a daily journal of pain and limitations

**3. Insurance Considerations:**
- Report to your insurance company
- Be careful what you say to other party's insurance
- Don't sign anything without legal review
- Don't accept quick settlement offers

**4. When to Contact an Attorney:**
- Serious injuries requiring ongoing treatment
- Disputed liability
- Insurance company denying claims
- Permanent disability or disfigurement

**⚖️ Statute of Limitations:** Most personal injury claims must be filed within 1-3 years (varies by state and type of case).

**💡 Remember:** Most personal injury attorneys work on contingency (no fee unless you win).

What type of accident or injury are you dealing with?`
    }
    
    // Criminal law
    if (question.includes('arrested') || question.includes('charged') || question.includes('police') || question.includes('criminal')) {
      return `⚖️ **Criminal Law Rights & Advice**

**If You've Been Arrested or Charged:**

**1. Your Constitutional Rights:**
- Right to remain silent (USE IT!)
- Right to an attorney
- Right to know the charges against you
- Right to a speedy trial

**2. Immediate Actions:**
- Don't talk to police without an attorney
- Don't consent to searches
- Contact a criminal defense attorney immediately
- Don't discuss your case with anyone except your lawyer

**3. Types of Legal Representation:**
- Private criminal defense attorney
- Public defender (if you qualify financially)
- Court-appointed counsel

**4. Understanding Charges:**
- **Misdemeanor:** Up to 1 year in jail, fines
- **Felony:** More than 1 year in prison, serious consequences
- **Infraction:** Usually just fines (traffic tickets, etc.)

**⚠️ Critical:** Anything you say can be used against you. Police can legally lie to you during questioning.

**📞 Emergency:** If you're currently in custody, ask for an attorney immediately and stop answering questions.

What's your specific situation? Are you currently facing charges?`
    }
    
    // Default response for other questions
    return `👋 **Legal AI Assistant**

I understand you're asking: "${userMessage}"

While I can provide general legal information, I'd need more specific details to give you targeted advice. Here's how I can help:

**🔍 I can assist with:**
- Contract reviews and explanations
- Traffic violations and tickets
- Employment law questions
- Landlord-tenant disputes
- Family law basics
- Personal injury guidance
- Criminal law rights
- Business formation questions
- Estate planning basics

**⚖️ Important Disclaimer:** This is general legal information, not legal advice. For your specific situation, consider consulting with a qualified attorney in your jurisdiction.

**💡 To get better help:** Try asking more specific questions like:
- "What should I do about a traffic ticket?"
- "My landlord won't fix the heat, what are my options?"
- "I'm being discriminated at work, what can I do?"

What specific legal area would you like to explore?`
  }

  const handleSendMessage = async () => {
    if (!currentMessage.trim()) return
    
    const userMessage: Message = {
      id: Date.now().toString(),
      text: currentMessage,
      isUser: true,
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, userMessage])
    setCurrentMessage('')
    setIsLoading(true)

    try {
      // Call the real backend API
      console.log('Making API call to:', 'http://localhost:8003/api/chat')
      console.log('Request payload:', {
        message: userMessage.text,
        document_id: documents.length > 0 ? documents[documents.length - 1].id : null,
        session_id: 'session-' + Date.now()
      })
      
      const response = await fetch('http://localhost:8003/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.text,
          document_id: documents.length > 0 ? documents[documents.length - 1].id : null,
          session_id: 'session-' + Date.now() // Simple session ID
        }),
      })

      console.log('Response status:', response.status)
      console.log('Response ok:', response.ok)

      if (response.ok) {
        const data = await response.json()
        console.log('Response data:', data)
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.message,
          isUser: false,
          timestamp: new Date(data.timestamp)
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        console.log('Response not ok, status:', response.status)
        const errorText = await response.text()
        console.log('Error response:', errorText)
        throw new Error('Backend API unavailable')
      }
    } catch (error) {
      console.log('Fetch error:', error)
      // Fallback to intelligent local responses if backend is down
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: generateLegalResponse(userMessage.text),
        isUser: false,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, aiMessage])
    }
    
    setIsLoading(false)
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setIsLoading(true)
      
      try {
        // Upload to backend API
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('http://localhost:8003/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (response.ok) {
          const data = await response.json()
          
          const newDocument: Document = {
            id: data.document_id,
            filename: data.filename,
            uploadTime: new Date()
          }
          
          setDocuments(prev => [...prev, newDocument])
          
          // Add a message about the upload with AI analysis
          const uploadMessage: Message = {
            id: (Date.now() + 2).toString(),
            text: `📄 **Document "${file.name}" uploaded and analyzed successfully!**

**AI Analysis Summary:**
${data.analysis?.summary || 'Document processed and ready for legal consultation.'}

**Document Type:** ${data.analysis?.document_type || 'Legal Document'}

I'm ready to answer questions about this document. What would you like me to help you with?`,
            isUser: false,
            timestamp: new Date()
          }
          
          setMessages(prev => [...prev, uploadMessage])
        } else {
          throw new Error('Upload failed')
        }
      } catch (error) {
        // Fallback for when backend is unavailable
        const newDocument: Document = {
          id: Date.now().toString(),
          filename: file.name,
          uploadTime: new Date()
        }
        
        setDocuments(prev => [...prev, newDocument])
        
        const uploadMessage: Message = {
          id: (Date.now() + 2).toString(),
          text: `📄 Document "${file.name}" uploaded successfully! 

⚠️ **Note:** Backend API is currently unavailable, so I'm using offline mode. The document has been received and I can still provide general legal guidance based on your questions.

What would you like me to help you with regarding this document?`,
          isUser: false,
          timestamp: new Date()
        }
        
        setMessages(prev => [...prev, uploadMessage])
      }
      
      setIsLoading(false)
      setShowChat(true)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  if (showChat) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-blue-900 text-white p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">🏛️ LegalTech AI</h1>
              <p className="text-blue-200">AI-Powered Legal Assistant</p>
            </div>
            <button 
              onClick={() => setShowChat(false)}
              className="bg-blue-800 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors"
            >
              ← Back to Home
            </button>
          </div>
        </header>
        
        <div className="flex-1 flex">
          {/* Sidebar with documents */}
          <div className="w-80 bg-white border-r border-gray-200 p-4">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Upload Document</h3>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".pdf,.docx,.txt"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                📁 Choose File
              </button>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Documents ({documents.length})</h3>
              <div className="space-y-2">
                {documents.map(doc => (
                  <div key={doc.id} className="p-3 bg-gray-50 rounded-lg border">
                    <div className="font-medium text-gray-800 text-sm">{doc.filename}</div>
                    <div className="text-xs text-gray-500">
                      {doc.uploadTime.toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Chat area */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map(message => (
                <div key={message.id} className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-2xl p-4 rounded-lg ${
                    message.isUser 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-white border shadow-sm'
                  }`}>
                    <div className={`${message.isUser ? 'whitespace-pre-wrap' : 'whitespace-pre-wrap'}`}>
                      {message.isUser ? (
                        message.text
                      ) : (
                        <div className="prose prose-sm max-w-none">
                          {message.text.split('\n').map((line, index) => {
                            if (line.startsWith('**') && line.endsWith('**')) {
                              return <h4 key={index} className="font-bold text-gray-800 mt-3 mb-2">{line.slice(2, -2)}</h4>
                            }
                            if (line.startsWith('🚗 **') || line.startsWith('📋 **') || line.startsWith('👔 **') || 
                                line.startsWith('🏠 **') || line.startsWith('👨‍👩‍👧‍👦 **') || line.startsWith('🏥 **') || 
                                line.startsWith('⚖️ **') || line.startsWith('👋 **')) {
                              return <h3 key={index} className="font-bold text-blue-800 text-lg mb-3">{line.replace(/\*\*/g, '')}</h3>
                            }
                            if (line.startsWith('- **') && line.includes(':**')) {
                              const [boldPart, rest] = line.split(':**')
                              return <div key={index} className="mb-1"><strong className="text-gray-800">{boldPart.slice(3)}:</strong>{rest}</div>
                            }
                            if (line.startsWith('- ')) {
                              return <div key={index} className="ml-4 mb-1 text-gray-700">{line.slice(2)}</div>
                            }
                            if (line.startsWith('**') && line.includes(':**')) {
                              const [boldPart, rest] = line.split(':**')
                              return <div key={index} className="mb-2"><strong className="text-gray-800">{boldPart.slice(2)}:</strong>{rest}</div>
                            }
                            if (line.startsWith('⚖️') || line.startsWith('⚠️') || line.startsWith('💡') || line.startsWith('📞')) {
                              return <div key={index} className="bg-blue-50 p-3 rounded border-l-4 border-blue-400 my-3 text-blue-800">{line}</div>
                            }
                            if (line.trim() === '') {
                              return <br key={index} />
                            }
                            return <div key={index} className="mb-1 text-gray-700">{line}</div>
                          })}
                        </div>
                      )}
                    </div>
                    <div className={`text-xs mt-2 ${message.isUser ? 'text-blue-100' : 'text-gray-500'}`}>
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border shadow-sm p-4 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                      <span className="text-gray-600">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Message input */}
            <div className="border-t bg-white p-4">
              <div className="flex gap-3">
                <textarea
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me about legal documents, get IRAC analysis, or request legal advice..."
                  className="flex-1 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!currentMessage.trim() || isLoading}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-900 text-white p-4">
        <h1 className="text-2xl font-bold">🏛️ LegalTech AI</h1>
        <p className="text-blue-200">Revolutionary Legal Assistant</p>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-blue-900 mb-4">
            Welcome to Your AI Legal Assistant
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Upload legal documents and get AI-powered analysis, IRAC framework breakdowns, and expert legal advice.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-lg border hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-blue-900 mb-2">Document Analysis</h3>
            <p className="text-gray-600 mb-4">
              Upload PDFs, DOCX, or text files for instant AI-powered legal analysis.
            </p>
            <button 
              onClick={() => setShowChat(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Start Analysis
            </button>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold text-blue-900 mb-2">AI Legal Chat</h3>
            <p className="text-gray-600 mb-4">
              Ask questions and get expert legal advice powered by GPT-4.
            </p>
            <button 
              onClick={() => setShowChat(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Chat Now
            </button>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg border hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">⚖️</div>
            <h3 className="text-xl font-semibold text-blue-900 mb-2">IRAC Analysis</h3>
            <p className="text-gray-600 mb-4">
              Get structured Issue, Rule, Application, Conclusion breakdowns.
            </p>
            <button 
              onClick={() => setShowChat(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Try IRAC
            </button>
          </div>
        </div>

        <div className="text-center">
          <button 
            onClick={() => setShowChat(true)}
            className="bg-blue-900 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-800 transition-colors shadow-lg"
          >
            🚀 Launch Legal AI Assistant
          </button>
        </div>

        <div className="mt-12 text-center">
          <h3 className="text-2xl font-bold text-blue-900 mb-4">Features</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
            <div>✅ Document Upload</div>
            <div>✅ AI Analysis</div>
            <div>✅ IRAC Framework</div>
            <div>✅ Legal Advice</div>
            <div>✅ Chat History</div>
            <div>✅ Multiple Formats</div>
            <div>✅ Real-time Response</div>
            <div>✅ Secure & Private</div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
