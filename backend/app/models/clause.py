"""
Pydantic Schemas for ESG Clauses
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from enum import Enum


class ESGCategoryEnum(str, Enum):
    ENVIRONMENTAL = "Environmental"
    SOCIAL = "Social"
    GOVERNANCE = "Governance"


class ReviewStatusEnum(str, Enum):
    APPROVED = "APPROVED"
    REQUIRES_REVIEW = "REQUIRES_REVIEW"
    REJECTED = "REJECTED"


class ClauseBase(BaseModel):
    """Base clause schema"""
    category: ESGCategoryEnum
    text: str
    page_number: int
    confidence: float


class ClauseCreate(ClauseBase):
    """Schema for creating a clause"""
    document_id: int


class ClauseResponse(ClauseBase):
    """Schema for clause response"""
    id: int
    document_id: int
    review_status: ReviewStatusEnum
    extraction_date: datetime
    document_filename: Optional[str] = None
    
    class Config:
        from_attributes = True


class ClauseListResponse(BaseModel):
    """Schema for listing clauses"""
    clauses: List[ClauseResponse]
    total: int
    requires_review_count: int


class ClauseReviewRequest(BaseModel):
    """Schema for reviewing a clause"""
    review_status: ReviewStatusEnum
