from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import os
from dotenv import load_dotenv

from app.services.document_processor import DocumentProcessor
from app.services.ai_legal_assistant import AILegalAssistant
from app.services.irac_analyzer import IRACAnalyzer
from app.services.legal_glossary import LegalGlossary
from app.services.chat_history import ChatHistoryService
from app.models.schemas import ChatMessage, DocumentAnalysis, IRACResponse

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="LegalTech AI API",
    description="Revolutionary AI-powered legal document analysis and advisory system",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
document_processor = DocumentProcessor()
ai_assistant = AILegalAssistant()
irac_analyzer = IRACAnalyzer()
legal_glossary = LegalGlossary()
chat_history = ChatHistoryService()

# Pydantic models for requests
class ChatRequest(BaseModel):
    message: str
    document_id: Optional[str] = None
    session_id: str

class GlossaryRequest(BaseModel):
    term: str

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "🏛️ LegalTech AI API - Revolutionary Legal Technology",
        "version": "1.0.0",
        "features": [
            "Legal Document Analysis",
            "AI-Powered Legal Advice", 
            "IRAC Analysis",
            "Legal Glossary",
            "Chat History",
            "RAG System"
        ],
        "endpoints": {
            "upload": "POST /api/upload",
            "chat": "POST /api/chat", 
            "analysis": "GET /api/analysis/{doc_id}",
            "glossary": "GET /api/glossary/{term}",
            "history": "GET /api/history/{session_id}"
        }
    }

# Document upload and processing
@app.post("/api/upload", response_model=DocumentAnalysis)
async def upload_document(file: UploadFile = File(...)):
    """
    Upload a legal document for AI analysis
    Supports: PDF, DOCX, TXT
    """
    try:
        # Validate file type
        allowed_types = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"]
        if file.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail="Unsupported file type")
        
        # Process document
        result = await document_processor.process_document(file)
        
        # Get AI analysis
        analysis = await ai_assistant.analyze_document(result["text"], result["metadata"])
        
        # Store in chat history
        await chat_history.save_document_analysis(result["document_id"], analysis)
        
        return DocumentAnalysis(
            document_id=result["document_id"],
            filename=file.filename,
            text_preview=result["text"][:500] + "..." if len(result["text"]) > 500 else result["text"],
            analysis=analysis,
            metadata=result["metadata"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Document processing failed: {str(e)}")

# Chat with AI legal assistant
@app.post("/api/chat", response_model=ChatMessage)
async def chat_with_ai(request: ChatRequest):
    """
    Chat with AI legal assistant
    Can reference uploaded documents
    """
    try:
        # Get document context if provided
        document_context = None
        if request.document_id:
            document_context = await document_processor.get_document_context(request.document_id)
        
        # Get AI response
        response = await ai_assistant.chat(
            message=request.message,
            document_context=document_context,
            session_id=request.session_id
        )
        
        # Save to chat history
        await chat_history.save_chat_exchange(
            session_id=request.session_id,
            user_message=request.message,
            ai_response=response["message"],
            document_id=request.document_id
        )
        
        return ChatMessage(
            session_id=request.session_id,
            message=response["message"],
            is_user=False,
            timestamp=response["timestamp"],
            document_id=request.document_id,
            legal_terms=response.get("legal_terms", [])
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat processing failed: {str(e)}")

# IRAC legal analysis
@app.get("/api/analysis/{document_id}", response_model=IRACResponse)
async def get_irac_analysis(document_id: str):
    """
    Get IRAC (Issue, Rule, Application, Conclusion) analysis for a document
    """
    try:
        # Get document
        document = await document_processor.get_document(document_id)
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")
        
        # Perform IRAC analysis
        irac_result = await irac_analyzer.analyze(document["text"])
        
        return IRACResponse(
            document_id=document_id,
            issues=irac_result["issues"],
            rules=irac_result["rules"],
            application=irac_result["application"],
            conclusion=irac_result["conclusion"],
            confidence_score=irac_result["confidence_score"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"IRAC analysis failed: {str(e)}")

# Legal glossary
@app.get("/api/glossary/{term}")
async def get_legal_definition(term: str):
    """
    Get definition of a legal term
    """
    try:
        definition = await legal_glossary.get_definition(term)
        if not definition:
            raise HTTPException(status_code=404, detail="Legal term not found")
        
        return {
            "term": term,
            "definition": definition["definition"],
            "examples": definition.get("examples", []),
            "related_terms": definition.get("related_terms", []),
            "sources": definition.get("sources", [])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Glossary lookup failed: {str(e)}")

# Chat history
@app.get("/api/history/{session_id}")
async def get_chat_history(session_id: str):
    """
    Get chat history for a session
    """
    try:
        history = await chat_history.get_session_history(session_id)
        return {
            "session_id": session_id,
            "messages": history,
            "total_messages": len(history)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"History retrieval failed: {str(e)}")

# Health check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "services": {
            "document_processor": "running",
            "ai_assistant": "running", 
            "irac_analyzer": "running",
            "legal_glossary": "loaded",
            "chat_history": "running"
        }
    }

# Run the app
if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
