"""
ESG Clauses API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional

from app.api.deps import get_db
from app.db.models import ESGClause, Document, ESGCategory, ReviewStatus
from app.models.clause import ClauseResponse, ClauseListResponse, ClauseReviewRequest, ESGCategoryEnum

router = APIRouter()


@router.get("/", response_model=ClauseListResponse)
async def list_clauses(
    document_id: Optional[int] = Query(None),
    category: Optional[ESGCategoryEnum] = Query(None),
    review_status: Optional[str] = Query(None),
    min_confidence: Optional[float] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """
    List ESG clauses with optional filters.
    
    Filters:
    - document_id: Filter by specific document
    - category: Environmental, Social, or Governance
    - review_status: APPROVED, REQUIRES_REVIEW, REJECTED
    - min_confidence: Minimum confidence threshold
    """
    # Build query
    query = select(ESGClause)
    
    if document_id:
        query = query.where(ESGClause.document_id == document_id)
    if category:
        query = query.where(ESGClause.category == ESGCategory(category.value))
    if review_status:
        query = query.where(ESGClause.review_status == ReviewStatus(review_status))
    if min_confidence:
        query = query.where(ESGClause.confidence >= min_confidence)
    
    # Get results
    result = await db.execute(query.offset(skip).limit(limit))
    clauses = result.scalars().all()
    
    # Get total count
    count_query = select(func.count(ESGClause.id))
    if document_id:
        count_query = count_query.where(ESGClause.document_id == document_id)
    count_result = await db.execute(count_query)
    total = count_result.scalar()
    
    # Get requires_review count
    review_query = select(func.count(ESGClause.id)).where(
        ESGClause.review_status == ReviewStatus.REQUIRES_REVIEW
    )
    if document_id:
        review_query = review_query.where(ESGClause.document_id == document_id)
    review_result = await db.execute(review_query)
    requires_review_count = review_result.scalar()
    
    # Build response with document info
    clauses_response = []
    for clause in clauses:
        # Get document filename
        doc_result = await db.execute(
            select(Document.filename).where(Document.id == clause.document_id)
        )
        doc_filename = doc_result.scalar()
        
        clauses_response.append(ClauseResponse(
            id=clause.id,
            document_id=clause.document_id,
            category=ESGCategoryEnum(clause.category.value),
            text=clause.text,
            page_number=clause.page_number,
            confidence=clause.confidence,
            review_status=clause.review_status.value,
            extraction_date=clause.extraction_date,
            document_filename=doc_filename
        ))
    
    return ClauseListResponse(
        clauses=clauses_response,
        total=total,
        requires_review_count=requires_review_count
    )


@router.get("/{clause_id}", response_model=ClauseResponse)
async def get_clause(
    clause_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific ESG clause by ID"""
    result = await db.execute(
        select(ESGClause).where(ESGClause.id == clause_id)
    )
    clause = result.scalar_one_or_none()
    
    if not clause:
        raise HTTPException(status_code=404, detail="Clause not found")
    
    # Get document filename
    doc_result = await db.execute(
        select(Document.filename).where(Document.id == clause.document_id)
    )
    doc_filename = doc_result.scalar()
    
    return ClauseResponse(
        id=clause.id,
        document_id=clause.document_id,
        category=ESGCategoryEnum(clause.category.value),
        text=clause.text,
        page_number=clause.page_number,
        confidence=clause.confidence,
        review_status=clause.review_status.value,
        extraction_date=clause.extraction_date,
        document_filename=doc_filename
    )


@router.patch("/{clause_id}/review")
async def review_clause(
    clause_id: int,
    review: ClauseReviewRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Update the review status of an ESG clause.
    
    Used for human-in-the-loop verification of extracted clauses.
    """
    result = await db.execute(
        select(ESGClause).where(ESGClause.id == clause_id)
    )
    clause = result.scalar_one_or_none()
    
    if not clause:
        raise HTTPException(status_code=404, detail="Clause not found")
    
    clause.review_status = ReviewStatus(review.review_status.value)
    await db.commit()
    
    return {
        "status": "updated",
        "clause_id": clause_id,
        "review_status": review.review_status.value
    }


@router.get("/stats/summary")
async def get_clause_stats(
    document_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    """Get summary statistics for ESG clauses"""
    base_query = select(ESGClause)
    if document_id:
        base_query = base_query.where(ESGClause.document_id == document_id)
    
    result = await db.execute(base_query)
    clauses = result.scalars().all()
    
    # Calculate stats
    stats = {
        "total": len(clauses),
        "by_category": {
            "Environmental": 0,
            "Social": 0,
            "Governance": 0
        },
        "by_review_status": {
            "APPROVED": 0,
            "REQUIRES_REVIEW": 0,
            "REJECTED": 0
        },
        "average_confidence": 0.0
    }
    
    if clauses:
        total_confidence = 0
        for clause in clauses:
            stats["by_category"][clause.category.value] += 1
            stats["by_review_status"][clause.review_status.value] += 1
            total_confidence += clause.confidence
        
        stats["average_confidence"] = round(total_confidence / len(clauses), 3)
    
    return stats
