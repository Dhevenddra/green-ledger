"""
Pydantic Schemas for Documents
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class DocumentBase(BaseModel):
    """Base document schema"""
    loan_id: Optional[str] = None
    borrower: Optional[str] = None


class DocumentCreate(DocumentBase):
    """Schema for creating a document"""
    filename: str


class DocumentResponse(DocumentBase):
    """Schema for document response"""
    id: int
    filename: str
    filepath: str
    upload_date: datetime
    processed: bool
    page_count: int
    clause_count: Optional[int] = 0
    
    class Config:
        from_attributes = True


class DocumentListResponse(BaseModel):
    """Schema for listing documents"""
    documents: List[DocumentResponse]
    total: int
