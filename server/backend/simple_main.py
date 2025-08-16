import os
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import uvicorn
from dotenv import load_dotenv

# Simplified AI assistant for testing
from openai import OpenAI

# Load environment variables
load_dotenv()

app = FastAPI(title="LegalTech AI API", version="1.0.0")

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
    client = OpenAI(
        base_url="https://router.huggingface.co/v1",
        api_key=os.environ.get("HF_TOKEN", "demo_token")
    )
    model = "openai/gpt-oss-120b:fireworks-ai"
except:
    client = None
    model = None

# Pydantic models
class ChatRequest(BaseModel):
    message: str
    document_id: Optional[str] = None
    session_id: str

class DocumentAnalysis(BaseModel):
    document_id: str
    filename: str
    text_preview: str
    analysis: dict
    metadata: dict

class ChatMessage(BaseModel):
    session_id: str
    message: str
    timestamp: datetime
    document_id: Optional[str] = None

# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "🏛️ LegalTech AI API - Revolutionary Legal Technology",
        "version": "1.0.0",
        "status": "running",
        "ai_model": model if client else "fallback",
        "features": ["Document Upload", "AI Chat", "Legal Analysis"]
    }

# Document upload
@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    """Upload a legal document for AI analysis"""
    try:
        # Read file content
        content = await file.read()
        text_content = content.decode('utf-8', errors='ignore')[:2000]  # Simple text extraction
        
        document_id = f"doc_{int(datetime.now().timestamp())}"
        
        # Generate AI analysis if available
        analysis = {}
        if client:
            try:
                completion = client.chat.completions.create(
                    model=model,
                    messages=[
                        {"role": "system", "content": "You are a legal AI assistant. Analyze this document and provide a brief summary, key legal issues, and recommendations."},
                        {"role": "user", "content": f"Analyze this legal document: {text_content[:1000]}"}
                    ],
                    max_tokens=500,
                    temperature=0.3
                )
                analysis = {
                    "summary": completion.choices[0].message.content,
                    "document_type": "Legal Document",
                    "ai_powered": True
                }
            except Exception as e:
                analysis = {
                    "summary": f"Document uploaded successfully. Contains {len(text_content.split())} words. Ready for legal consultation.",
                    "document_type": "Legal Document", 
                    "ai_powered": False,
                    "note": "Using fallback analysis"
                }
        else:
            analysis = {
                "summary": f"Document uploaded successfully. Contains {len(text_content.split())} words. Ready for legal consultation.",
                "document_type": "Legal Document",
                "ai_powered": False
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

# Chat endpoint
@app.post("/api/chat")
async def chat_with_ai(request: ChatRequest):
    """Chat with AI legal assistant"""
    try:
        ai_response = ""
        
        if client:
            try:
                # Use Hugging Face API
                completion = client.chat.completions.create(
                    model=model,
                    messages=[
                        {"role": "system", "content": "You are an expert legal AI assistant. Provide helpful, accurate legal guidance. Be specific and actionable in your advice."},
                        {"role": "user", "content": request.message}
                    ],
                    max_tokens=800,
                    temperature=0.3
                )
                ai_response = completion.choices[0].message.content
            except Exception as e:
                ai_response = generate_fallback_response(request.message)
        else:
            ai_response = generate_fallback_response(request.message)
        
        return {
            "session_id": request.session_id,
            "message": ai_response,
            "timestamp": datetime.now(),
            "document_id": request.document_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")

def generate_fallback_response(message: str) -> str:
    """Generate rule-based response when AI API is unavailable"""
    message_lower = message.lower()
    
    if 'traffic' in message_lower and 'ticket' in message_lower:
        return """
🚗 **Traffic Ticket Legal Advice**

Here's what you should do:

**Immediate Steps:**
1. **Review the ticket** for accuracy (date, time, location, violation)
2. **Check the deadline** - usually 30 days to respond
3. **Your options**: Pay fine, contest in court, or traffic school

**When to Fight It:**
- If you believe you're innocent
- If there are errors on the ticket
- For serious violations affecting your license

**⚖️ Important:** Ignoring a ticket can lead to license suspension.

For specific advice, consult with a traffic attorney in your jurisdiction.
        """
    
    elif 'contract' in message_lower:
        return """
📋 **Contract Review Guidance**

**Key Things to Review:**
1. **Read everything** including fine print
2. **Understand obligations**: payment terms, deadlines, termination
3. **Look for red flags**: automatic renewals, excessive penalties
4. **Negotiate** unfavorable terms before signing
5. **Get legal review** for important contracts

**⚖️ Remember:** Contracts are legally binding once signed.
        """
    
    elif 'employment' in message_lower or 'fired' in message_lower:
        return """
👔 **Employment Law Guidance**

**Your Rights:**
1. **At-will employment** has exceptions (discrimination, retaliation)
2. **Document everything** - emails, reviews, incidents
3. **File for unemployment** benefits if eligible
4. **Consider legal consultation** for wrongful termination

**⚖️ Time limits apply** for discrimination claims (usually 180-300 days).
        """
    
    else:
        return f"""
👋 **Legal AI Assistant**

I understand you're asking about: "{message}"

**General Legal Guidance:**
1. **Document everything** related to your legal issue
2. **Research applicable laws** in your jurisdiction  
3. **Consider consulting** with a qualified attorney
4. **Act within deadlines** - many legal issues have time limits

**⚖️ Disclaimer:** This is general information, not formal legal advice.

For your specific situation, consult with a licensed attorney in your area.
        """

# Health check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "ai_service": "connected" if client else "fallback",
        "model": model
    }

if __name__ == "__main__":
    uvicorn.run("simple_main:app", host="0.0.0.0", port=8000, reload=True)
