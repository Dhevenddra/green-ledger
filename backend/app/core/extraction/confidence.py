"""
Confidence Scoring for ESG Extractions

Determines if extractions need human review.
"""
from typing import Dict, Any
from app.config import settings


def calculate_review_status(extraction: Dict[str, Any]) -> str:
    """
    Determine if an extraction needs human review.
    
    Returns: "APPROVED", "REQUIRES_REVIEW", or "REJECTED"
    """
    confidence = extraction.get("confidence", 0)
    
    # High confidence - auto approve
    if confidence >= 0.85:
        return "APPROVED"
    
    # Above threshold - requires review
    if confidence >= settings.CONFIDENCE_THRESHOLD:
        return "REQUIRES_REVIEW"
    
    # Below threshold - still include but flag strongly
    if confidence >= 0.4:
        return "REQUIRES_REVIEW"
    
    # Very low confidence - reject
    return "REJECTED"


def should_include_extraction(extraction: Dict[str, Any]) -> bool:
    """
    Determine if extraction should be stored.
    
    Even rejected extractions might be stored for review.
    """
    confidence = extraction.get("confidence", 0)
    return confidence >= 0.3  # Include anything above 0.3 for potential review


def get_confidence_label(confidence: float) -> str:
    """Get human-readable confidence label"""
    if confidence >= 0.85:
        return "High"
    if confidence >= 0.7:
        return "Medium"
    if confidence >= 0.5:
        return "Low"
    return "Very Low"


def extract_quality_metrics(extraction: Dict[str, Any]) -> Dict[str, Any]:
    """
    Calculate quality metrics for an extraction.
    """
    obligations = extraction.get("obligations", [])
    
    return {
        "confidence": extraction.get("confidence", 0),
        "confidence_label": get_confidence_label(extraction.get("confidence", 0)),
        "has_kpi": any(o.get("kpi") for o in obligations),
        "has_deadline": any(o.get("deadline") for o in obligations),
        "has_target": any(o.get("target_value") for o in obligations),
        "has_penalty": any(o.get("penalty") for o in obligations),
        "is_fallback": extraction.get("fallback", False),
        "obligation_count": len(obligations)
    }
