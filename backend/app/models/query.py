"""
Pydantic Schemas for RAG Chat
"""
from pydantic import BaseModel
from typing import List, Optional


class ChatSource(BaseModel):
    """Source citation for RAG answer"""
    document: str
    page: int
    text: str
    relevance_score: float


class ChatRequest(BaseModel):
    """
    Schema for chat request.
    
    SCOPING RULES (NON-NEGOTIABLE):
    - Either document_id OR loan_id MUST be provided
    - If neither is provided, the system will REFUSE to answer
    - Cross-loan queries are NOT allowed on this endpoint
    """
    question: str
    document_id: Optional[int] = None  # Scope to specific document
    loan_id: Optional[str] = None      # Scope to specific loan (all its documents)
    category: Optional[str] = None     # Optional filter by ESG category


class ChatResponse(BaseModel):
    """Schema for chat response"""
    answer: str
    sources: List[ChatSource]
    is_refusal: bool = False  # True if insufficient data or scope missing


class ChatHistory(BaseModel):
    """Schema for chat history item"""
    id: int
    question: str
    answer: str
    sources: List[ChatSource]
    timestamp: str
