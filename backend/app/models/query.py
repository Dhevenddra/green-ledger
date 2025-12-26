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
    """Schema for chat request"""
    question: str
    loan_id: Optional[str] = None  # Optional filter by loan
    category: Optional[str] = None  # Optional filter by ESG category


class ChatResponse(BaseModel):
    """Schema for chat response"""
    answer: str
    sources: List[ChatSource]
    is_refusal: bool = False  # True if insufficient data


class ChatHistory(BaseModel):
    """Schema for chat history item"""
    id: int
    question: str
    answer: str
    sources: List[ChatSource]
    timestamp: str
