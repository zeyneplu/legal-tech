import PyPDF2
import pdfplumber
from docx import Document
import uuid
import os
from datetime import datetime
from typing import Dict, Any, Optional
import io

class DocumentProcessor:
    def __init__(self):
        self.upload_dir = "uploads"
        self.documents_db = {}  # In-memory storage for demo
        os.makedirs(self.upload_dir, exist_ok=True)
    
    async def process_document(self, file) -> Dict[str, Any]:
        """
        Process uploaded document and extract text
        """
        try:
            # Generate unique document ID
            document_id = str(uuid.uuid4())
            
            # Read file content
            content = await file.read()
            
            # Extract text based on file type
            if file.content_type == "application/pdf":
                text = self._extract_pdf_text(content)
            elif file.content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                text = self._extract_docx_text(content)
            elif file.content_type == "text/plain":
                text = content.decode("utf-8")
            else:
                raise ValueError("Unsupported file type")
            
            # Create metadata
            metadata = {
                "filename": file.filename,
                "file_size": len(content),
                "file_type": file.content_type,
                "upload_time": datetime.now(),
                "word_count": len(text.split()),
                "character_count": len(text)
            }
            
            # Store document info
            self.documents_db[document_id] = {
                "text": text,
                "metadata": metadata,
                "processed_time": datetime.now()
            }
            
            return {
                "document_id": document_id,
                "text": text,
                "metadata": metadata
            }
            
        except Exception as e:
            raise Exception(f"Document processing failed: {str(e)}")
    
    def _extract_pdf_text(self, content: bytes) -> str:
        """
        Extract text from PDF file
        """
        try:
            # Try pdfplumber first (better for complex layouts)
            with io.BytesIO(content) as pdf_file:
                with pdfplumber.open(pdf_file) as pdf:
                    text = ""
                    for page in pdf.pages:
                        page_text = page.extract_text()
                        if page_text:
                            text += page_text + "\n"
            
            if text.strip():
                return text
            
            # Fallback to PyPDF2
            with io.BytesIO(content) as pdf_file:
                pdf_reader = PyPDF2.PdfReader(pdf_file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text() + "\n"
            
            return text
            
        except Exception as e:
            raise Exception(f"PDF text extraction failed: {str(e)}")
    
    def _extract_docx_text(self, content: bytes) -> str:
        """
        Extract text from DOCX file
        """
        try:
            with io.BytesIO(content) as docx_file:
                doc = Document(docx_file)
                text = ""
                for paragraph in doc.paragraphs:
                    text += paragraph.text + "\n"
            
            return text
            
        except Exception as e:
            raise Exception(f"DOCX text extraction failed: {str(e)}")
    
    async def get_document(self, document_id: str) -> Optional[Dict[str, Any]]:
        """
        Retrieve document by ID
        """
        return self.documents_db.get(document_id)
    
    async def get_document_context(self, document_id: str) -> Optional[str]:
        """
        Get document text for context in chat
        """
        document = self.documents_db.get(document_id)
        if document:
            # Return first 2000 characters for context
            return document["text"][:2000]
        return None
    
    def get_all_documents(self) -> Dict[str, Dict[str, Any]]:
        """
        Get all processed documents (for admin/debug)
        """
        return self.documents_db
