"""
ESG Clause Extractor

Orchestrates the extraction pipeline:
1. Rule-based keyword filtering
2. LLM classification
3. Confidence scoring
4. Database storage
"""
import logging
from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime

from app.db.models import ESGClause, Obligation, ESGCategory, ReviewStatus
from app.core.extraction.keywords import filter_esg_chunks, has_esg_content
from app.core.extraction.classifier import classify_chunk_with_fallback
from app.core.extraction.confidence import (
    calculate_review_status, 
    should_include_extraction
)

logger = logging.getLogger(__name__)


async def extract_esg_clauses(
    chunks: List[Dict[str, Any]],
    document_id: int,
    db: AsyncSession
) -> List[Dict[str, Any]]:
    """
    Extract ESG clauses from document chunks.
    
    Pipeline:
    1. Filter chunks with keyword detection
    2. Classify filtered chunks with LLM
    3. Score confidence
    4. Store in database
    
    Args:
        chunks: Tagged chunks from ingestion
        document_id: Database document ID
        db: Database session
        
    Returns:
        List of extracted clause data
    """
    logger.info(f"Starting ESG extraction for document {document_id}")
    logger.info(f"Processing {len(chunks)} chunks")
    
    # Step 1: Filter with keywords
    esg_candidates = filter_esg_chunks(chunks)
    logger.info(f"Found {len(esg_candidates)} potential ESG chunks")
    
    if not esg_candidates:
        logger.info("No ESG content detected in document")
        return []
    
    extracted_clauses = []
    
    # Step 2: Classify each candidate
    for chunk in esg_candidates:
        try:
            result = await classify_chunk_with_fallback(
                chunk,
                detected_category=chunk.get("detected_category")
            )
            
            if result and should_include_extraction(result):
                # Step 3: Store in database
                clause_data = await store_extraction(result, document_id, db)
                if clause_data:
                    extracted_clauses.append(clause_data)
                    
        except Exception as e:
            logger.error(f"Error processing chunk {chunk.get('chunk_index')}: {e}")
            continue
    
    logger.info(f"Extracted {len(extracted_clauses)} ESG clauses")
    return extracted_clauses


async def store_extraction(
    extraction: Dict[str, Any],
    document_id: int,
    db: AsyncSession
) -> Dict[str, Any]:
    """
    Store extraction results in database.
    """
    try:
        # Determine category enum
        category_str = extraction.get("category", "Governance")
        category = ESGCategory(category_str)
        
        # Determine review status
        review_status_str = calculate_review_status(extraction)
        review_status = ReviewStatus(review_status_str)
        
        # Get the main obligation text
        obligations = extraction.get("obligations", [])
        main_text = obligations[0]["text"] if obligations else ""
        
        # Create ESG Clause
        clause = ESGClause(
            document_id=document_id,
            category=category,
            text=main_text,
            page_number=extraction.get("page_number", 0),
            confidence=extraction.get("confidence", 0.5),
            review_status=review_status,
            extraction_date=datetime.utcnow()
        )
        db.add(clause)
        await db.flush()  # Get the ID
        
        # Create Obligation records
        for obl_data in obligations:
            obligation = Obligation(
                clause_id=clause.id,
                obligation_type=obl_data.get("obligation_type"),
                kpi=obl_data.get("kpi"),
                target_value=obl_data.get("target_value"),
                deadline=parse_deadline(obl_data.get("deadline")),
                frequency=obl_data.get("frequency"),
                penalty=obl_data.get("penalty")
            )
            db.add(obligation)
        
        await db.commit()
        
        return {
            "clause_id": clause.id,
            "category": category_str,
            "text": main_text,
            "confidence": extraction.get("confidence"),
            "review_status": review_status_str,
            "obligation_count": len(obligations)
        }
        
    except Exception as e:
        logger.error(f"Error storing extraction: {e}")
        await db.rollback()
        return None


def parse_deadline(deadline_str: str) -> datetime:
    """Parse deadline string to datetime"""
    if not deadline_str:
        return None
    
    # Try common date formats
    formats = [
        "%Y-%m-%d",
        "%d/%m/%Y",
        "%m/%d/%Y",
        "%Y",
        "%B %Y",
        "%b %Y"
    ]
    
    for fmt in formats:
        try:
            return datetime.strptime(deadline_str, fmt)
        except ValueError:
            continue
    
    # If all fail, return None
    return None
