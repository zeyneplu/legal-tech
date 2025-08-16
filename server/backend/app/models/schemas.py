from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class ChatMessage(BaseModel):
    session_id: str
    message: str
    is_user: bool
    timestamp: datetime
    document_id: Optional[str] = None
    legal_terms: List[str] = []

class DocumentMetadata(BaseModel):
    filename: str
    file_size: int
    file_type: str
    upload_time: datetime
    page_count: Optional[int] = None
    word_count: int

class DocumentAnalysis(BaseModel):
    document_id: str
    filename: str
    text_preview: str
    analysis: Dict[str, Any]
    metadata: DocumentMetadata

class IRACResponse(BaseModel):
    document_id: str
    issues: List[str]
    rules: List[str] 
    application: str
    conclusion: str
    confidence_score: float

class LegalTerm(BaseModel):
    term: str
    definition: str
    examples: List[str] = []
    related_terms: List[str] = []
    sources: List[str] = []

class ChatSession(BaseModel):
    session_id: str
    created_at: datetime
    last_activity: datetime
    message_count: int
    documents: List[str] = []
