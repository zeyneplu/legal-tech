const express = require('express')
const cors = require('cors')
const { HfInference } = require('@huggingface/inference')
const multer = require('multer')
require('dotenv').config()

const app = express()
const PORT = 5000

// Initialize Hugging Face (free tier - no API key needed for many models)
const hf = new HfInference(process.env.HUGGINGFACE_API_KEY) // Optional: get free API key from huggingface.co

// Middleware
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.static('public'))

// File upload setup
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
})

// ===== LEGAL AI ENDPOINTS =====

// 1. Document Summarization
app.post('/api/summarize', async (req, res) => {
  try {
    const { text } = req.body
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' })
    }

    // Use Hugging Face summarization model
    const summary = await hf.summarization({
      model: 'facebook/bart-large-cnn',
      inputs: text,
      parameters: {
        max_length: 200,
        min_length: 50
      }
    })

    res.json({
      success: true,
      originalLength: text.length,
      summary: summary.summary_text,
      model: 'facebook/bart-large-cnn'
    })

  } catch (error) {
    console.error('Summarization error:', error)
    res.status(500).json({ 
      error: 'Failed to summarize document',
      details: error.message 
    })
  }
})

// 2. Legal Document Q&A
app.post('/api/legal-qa', async (req, res) => {
  try {
    const { question, context } = req.body
    
    if (!question || !context) {
      return res.status(400).json({ error: 'Question and context are required' })
    }

    // Use Hugging Face Q&A model
    const answer = await hf.questionAnswering({
      model: 'deepset/roberta-base-squad2',
      inputs: {
        question: question,
        context: context
      }
    })

    res.json({
      success: true,
      question,
      answer: answer.answer,
      confidence: answer.score,
      model: 'deepset/roberta-base-squad2'
    })

  } catch (error) {
    console.error('Q&A error:', error)
    res.status(500).json({ 
      error: 'Failed to answer question',
      details: error.message 
    })
  }
})

// 3. Contract Analysis - Extract Key Information
app.post('/api/analyze-contract', async (req, res) => {
  try {
    const { text } = req.body
    
    if (!text) {
      return res.status(400).json({ error: 'Contract text is required' })
    }

    // Extract entities (names, organizations, dates, money)
    const entities = await hf.tokenClassification({
      model: 'dbmdz/bert-large-cased-finetuned-conll03-english',
      inputs: text
    })

    // Summarize the contract
    const summary = await hf.summarization({
      model: 'facebook/bart-large-cnn',
      inputs: text,
      parameters: {
        max_length: 150,
        min_length: 30
      }
    })

    // Simple keyword extraction for legal terms
    const legalKeywords = extractLegalKeywords(text)

    res.json({
      success: true,
      analysis: {
        summary: summary.summary_text,
        entities: processEntities(entities),
        legalTerms: legalKeywords,
        wordCount: text.split(' ').length
      }
    })

  } catch (error) {
    console.error('Contract analysis error:', error)
    res.status(500).json({ 
      error: 'Failed to analyze contract',
      details: error.message 
    })
  }
})

// 4. Legal Document Classification
app.post('/api/classify-document', async (req, res) => {
  try {
    const { text } = req.body
    
    if (!text) {
      return res.status(400).json({ error: 'Document text is required' })
    }

    // Use a general classification model and map to legal categories
    const classification = await hf.zeroShotClassification({
      model: 'facebook/bart-large-mnli',
      inputs: text,
      parameters: {
        candidate_labels: [
          'contract',
          'agreement',
          'legal memo',
          'court filing',
          'correspondence',
          'invoice',
          'employment document',
          'real estate document',
          'intellectual property document'
        ]
      }
    })

    res.json({
      success: true,
      documentType: classification.labels[0],
      confidence: classification.scores[0],
      allPredictions: classification.labels.map((label, index) => ({
        type: label,
        confidence: classification.scores[index]
      }))
    })

  } catch (error) {
    console.error('Classification error:', error)
    res.status(500).json({ 
      error: 'Failed to classify document',
      details: error.message 
    })
  }
})

// ===== UTILITY FUNCTIONS =====

function extractLegalKeywords(text) {
  const legalTerms = [
    'contract', 'agreement', 'party', 'parties', 'clause', 'term', 'condition',
    'liability', 'indemnity', 'breach', 'termination', 'confidential',
    'intellectual property', 'copyright', 'trademark', 'patent',
    'jurisdiction', 'governing law', 'dispute resolution', 'arbitration',
    'force majeure', 'consideration', 'warranty', 'representation'
  ]
  
  const found = []
  const lowerText = text.toLowerCase()
  
  legalTerms.forEach(term => {
    if (lowerText.includes(term)) {
      const count = (lowerText.match(new RegExp(term, 'g')) || []).length
      found.push({ term, count })
    }
  })
  
  return found.sort((a, b) => b.count - a.count)
}

function processEntities(entities) {
  const processed = {
    persons: [],
    organizations: [],
    locations: [],
    dates: [],
    other: []
  }
  
  entities.forEach(entity => {
    const category = entity.entity_group || entity.entity
    const text = entity.word
    
    if (category.includes('PER')) {
      processed.persons.push(text)
    } else if (category.includes('ORG')) {
      processed.organizations.push(text)
    } else if (category.includes('LOC')) {
      processed.locations.push(text)
    } else {
      processed.other.push({ text, category })
    }
  })
  
  return processed
}

// ===== BASIC ENDPOINTS =====

app.get('/', (req, res) => {
  res.json({
    message: '🏛️ LegalTech AI Server',
    version: '1.0.0',
    endpoints: {
      summarize: 'POST /api/summarize',
      qa: 'POST /api/legal-qa',
      analyze: 'POST /api/analyze-contract',
      classify: 'POST /api/classify-document'
    },
    models: [
      'facebook/bart-large-cnn (Summarization)',
      'deepset/roberta-base-squad2 (Q&A)',
      'dbmdz/bert-large-cased-finetuned-conll03-english (Entity Recognition)'
    ]
  })
})

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 LegalTech AI Server running on http://localhost:${PORT}`)
  console.log(`🤖 Hugging Face models ready for legal AI tasks`)
  console.log(`📋 Available endpoints:`)
  console.log(`   POST /api/summarize - Summarize legal documents`)
  console.log(`   POST /api/legal-qa - Ask questions about documents`)
  console.log(`   POST /api/analyze-contract - Analyze contracts`)
  console.log(`   POST /api/classify-document - Classify document types`)
})
