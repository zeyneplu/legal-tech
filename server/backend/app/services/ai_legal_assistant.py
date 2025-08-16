import os
from openai import OpenAI
from datetime import datetime
from typing import Dict, List, Optional, Any
import json
import re

class AILegalAssistant:
    def __init__(self):
        # Initialize Hugging Face OpenAI client
        self.client = OpenAI(
            base_url="https://router.huggingface.co/v1",
            api_key=os.environ.get("HF_TOKEN")
        )
        self.model = "openai/gpt-oss-120b:fireworks-ai"  # Hugging Face hosted model
        
    async def analyze_document(self, text: str, metadata: Dict) -> Dict[str, Any]:
        """
        Analyze a legal document and provide comprehensive legal advice using Hugging Face API
        """
        try:
            prompt = f"""
            You are an expert legal AI assistant. Analyze this legal document and provide comprehensive legal advice.
            
            Document: {metadata.get('filename', 'Unknown')}
            Text: {text[:4000]}  # Limit for token management
            
            Provide a detailed analysis including:
            1. Document Type and Purpose
            2. Key Legal Issues Identified
            3. Important Terms and Clauses
            4. Potential Risks or Red Flags
            5. Legal Recommendations
            6. Next Steps
            
            Format your response as structured JSON with these keys:
            - document_type
            - summary
            - key_issues
            - important_terms
            - risks
            - recommendations
            - next_steps
            - legal_terms_found
            """
            
            completion = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are an expert legal AI assistant providing accurate legal analysis and advice."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=2000,
                temperature=0.3
            )
            
            # Parse the response
            content = completion.choices[0].message.content
            
            # Try to extract JSON, fallback to structured text
            try:
                analysis = json.loads(content)
            except:
                analysis = self._parse_unstructured_response(content)
            
            analysis["timestamp"] = datetime.now().isoformat()
            analysis["model_used"] = self.model
            
            return analysis
            
        except Exception as e:
            return {
                "error": f"Analysis failed: {str(e)}",
                "timestamp": datetime.now().isoformat(),
                "fallback_analysis": self._generate_fallback_analysis(text, metadata)
            }
    
    async def chat(self, message: str, document_context: Optional[str] = None, session_id: str = "") -> Dict[str, Any]:
        """
        Chat with the AI legal assistant using Hugging Face API
        """
        try:
            # Build context-aware prompt
            if document_context:
                system_prompt = f"""
                You are an expert legal AI assistant. You have access to this document context:
                
                {document_context[:2000]}
                
                Provide helpful, accurate legal guidance. Always mention when you're referencing the uploaded document.
                Include relevant legal terms that might need explanation.
                Be specific and actionable in your advice.
                """
            else:
                system_prompt = """
                You are an expert legal AI assistant. Provide helpful, accurate legal guidance.
                Always be clear about limitations - you provide information, not formal legal advice.
                Include relevant legal terms that might need explanation.
                Be specific and actionable in your advice.
                """
            
            completion = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": message}
                ],
                max_tokens=1000,
                temperature=0.3
            )
            
            ai_message = completion.choices[0].message.content
            
            # Extract legal terms for glossary links
            legal_terms = self._extract_legal_terms(ai_message)
            
            return {
                "message": ai_message,
                "timestamp": datetime.now(),
                "legal_terms": legal_terms,
                "session_id": session_id
            }
            
        except Exception as e:
            # Fallback to rule-based responses if API fails
            fallback_response = self._generate_fallback_response(message)
            return {
                "message": fallback_response,
                "timestamp": datetime.now(),
                "legal_terms": self._extract_legal_terms(fallback_response),
                "session_id": session_id,
                "note": "Using fallback response due to API unavailability"
            }
    
    def _generate_fallback_analysis(self, text: str, metadata: Dict) -> Dict[str, Any]:
        """
        Generate basic analysis when AI API is unavailable
        """
        return {
            "document_type": "Legal Document",
            "summary": f"Document '{metadata.get('filename', 'Unknown')}' contains {len(text.split())} words. Basic text analysis completed.",
            "key_issues": ["Document requires professional legal review"],
            "important_terms": self._extract_legal_terms(text),
            "risks": ["Recommend professional legal consultation"],
            "recommendations": ["Have document reviewed by qualified attorney", "Understand all terms before signing"],
            "next_steps": ["Schedule consultation", "Review document thoroughly"],
            "legal_terms_found": self._extract_legal_terms(text)
        }
    
    def _generate_fallback_response(self, message: str) -> str:
        """
        Generate rule-based response when AI API is unavailable
        """
        message_lower = message.lower()
        
        if 'traffic' in message_lower and 'ticket' in message_lower:
            return """
            🚗 **Traffic Ticket Guidance**
            
            For traffic ticket issues:
            1. **Review the ticket** for accuracy (date, time, location, violation)
            2. **Check the deadline** - usually 30 days to respond
            3. **Your options**: Pay fine, contest in court, or attend traffic school
            4. **Consider contesting** if you believe you're innocent or if there are errors
            5. **Document everything** - photos, witness information, etc.
            
            ⚖️ **Important**: Ignoring a ticket can lead to license suspension and additional penalties.
            
            For specific advice, consult with a traffic attorney in your jurisdiction.
            """
        
        elif 'contract' in message_lower:
            return """
            📋 **Contract Review Guidance**
            
            When reviewing contracts:
            1. **Read everything** including fine print
            2. **Understand key terms**: payment, deadlines, termination clauses
            3. **Look for red flags**: automatic renewals, excessive penalties, one-sided terms
            4. **Negotiate** unfavorable terms before signing
            5. **Get legal review** for important contracts
            
            ⚖️ **Remember**: Contracts are legally binding once signed. Take time to understand all obligations.
            """
        
        elif 'employment' in message_lower or 'fired' in message_lower:
            return """
            👔 **Employment Law Guidance**
            
            For employment issues:
            1. **Know your rights** - at-will employment has exceptions
            2. **Document everything** - emails, reviews, incidents
            3. **File for unemployment** if eligible
            4. **Consider consultation** with employment attorney
            5. **Don't sign anything** without understanding it
            
            ⚖️ **Time limits apply** for discrimination and wrongful termination claims.
            """
        
        else:
            return f"""
            👋 **Legal Information**
            
            I understand you're asking about: "{message}"
            
            While the AI service is temporarily unavailable, here are general guidelines:
            
            1. **Document everything** related to your legal issue
            2. **Research applicable laws** in your jurisdiction
            3. **Consider consulting** with a qualified attorney
            4. **Act within deadlines** - many legal issues have time limits
            5. **Don't sign anything** you don't understand
            
            ⚖️ **Disclaimer**: This is general information, not legal advice. For your specific situation, consult with a licensed attorney.
            
            For immediate assistance, try rephrasing your question or contact a legal professional.
            """
    
    def _parse_unstructured_response(self, content: str) -> Dict[str, Any]:
        """
        Parse unstructured AI response into structured format
        """
        return {
            "document_type": "Analysis",
            "summary": content[:500],
            "key_issues": [],
            "important_terms": [],
            "risks": [],
            "recommendations": [],
            "next_steps": [],
            "legal_terms_found": [],
            "raw_response": content
        }
    
    def _extract_legal_terms(self, text: str) -> List[str]:
        """
        Extract potential legal terms from AI response
        """
        # Common legal terms to highlight
        legal_terms = [
            "contract", "agreement", "liability", "indemnity", "warranty", 
            "breach", "damages", "jurisdiction", "arbitration", "mediation",
            "plaintiff", "defendant", "discovery", "deposition", "subpoena",
            "motion", "injunction", "statute of limitations", "due process",
            "consideration", "force majeure", "intellectual property",
            "copyright", "trademark", "patent", "confidentiality", "NDA"
        ]
        
        found_terms = []
        text_lower = text.lower()
        
        for term in legal_terms:
            if term.lower() in text_lower:
                found_terms.append(term)
        
        return list(set(found_terms))  # Remove duplicates
