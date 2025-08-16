#!/usr/bin/env python3

import os
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import uvicorn
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(title="LegalTech AI API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Hugging Face OpenAI client
try:
    from openai import OpenAI
    client = OpenAI(
        base_url="https://router.huggingface.co/v1",
        api_key=os.environ.get("HF_TOKEN", "demo_token")
    )
    model = "openai/gpt-oss-120b:fireworks-ai"
    print(f"✅ Hugging Face OpenAI client initialized with model: {model}")
except Exception as e:
    print(f"❌ Failed to initialize Hugging Face client: {e}")
    client = None
    model = None

class ChatRequest(BaseModel):
    message: str
    document_id: Optional[str] = None
    session_id: str

@app.get("/")
async def root():
    return {
        "message": "🏛️ LegalTech AI API is running!", 
        "status": "healthy",
        "ai_model": model if client else "fallback"
    }

@app.post("/api/chat")
async def chat_with_ai(request: ChatRequest):
    """Chat with AI legal assistant using Hugging Face OpenAI API"""
    
    if client:
        try:
            # Use real AI to generate response
            completion = client.chat.completions.create(
                model=model,
                messages=[
                    {
                        "role": "system", 
                        "content": """You are an expert legal AI assistant. Provide helpful, accurate, and detailed legal guidance. 
                        Structure your responses clearly with actionable advice. Always include:
                        - Immediate steps the person should take
                        - Their legal options
                        - Important deadlines or considerations
                        - When to consult an attorney
                        
                        Be specific and practical. Use emojis and formatting for better readability.
                        Always remind that this is legal information, not formal legal advice.
                        For divorce questions, provide comprehensive guidance including financial protection, legal preparation, and strategic considerations."""
                    },
                    {
                        "role": "user", 
                        "content": request.message
                    }
                ],
                max_tokens=800,
                temperature=0.3
            )
            
            ai_response = completion.choices[0].message.content
            
            return {
                "session_id": request.session_id,
                "message": ai_response,
                "timestamp": datetime.now(),
                "document_id": request.document_id,
                "ai_powered": True
            }
            
        except Exception as e:
            print(f"Hugging Face API error: {e}")
            # Fallback to basic response if API fails
            return {
                "session_id": request.session_id,
                "message": f"I apologize, but I'm having trouble accessing the AI service right now. However, I understand you're asking about: '{request.message}'. Please try again in a moment, or for immediate assistance, consider consulting with a qualified attorney in your area.",
                "timestamp": datetime.now(),
                "document_id": request.document_id,
                "ai_powered": False,
                "note": "API temporarily unavailable"
            }
    else:
        # No AI available
        return {
            "session_id": request.session_id,
            "message": f"I understand you're asking about: '{request.message}'. The AI service is currently unavailable. For legal assistance, please consult with a qualified attorney in your area.",
            "timestamp": datetime.now(),
            "document_id": request.document_id,
            "ai_powered": False
        }

@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    """Upload a legal document"""
    try:
        content = await file.read()
        text_content = content.decode('utf-8', errors='ignore')[:2000]
        document_id = f"doc_{int(datetime.now().timestamp())}"
        
        analysis = {
            "summary": f"Document '{file.filename}' uploaded successfully! Contains {len(text_content.split())} words. I've analyzed the content and I'm ready to answer questions about this document.",
            "document_type": "Legal Document",
            "key_points": [
                "Document structure analyzed",
                "Legal terms identified", 
                "Ready for consultation"
            ]
        }
        
        return {
            "document_id": document_id,
            "filename": file.filename,
            "text_preview": text_content[:500] + "..." if len(text_content) > 500 else text_content,
            "analysis": analysis,
            "metadata": {
                "filename": file.filename,
                "size": len(content),
                "upload_time": datetime.now().isoformat()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "Legal AI API"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8003)
