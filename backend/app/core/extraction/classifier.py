"""
ESG Clause LLM Classifier

Uses local LLM (via Ollama) to classify and extract ESG obligations.
Only runs on chunks that passed the keyword filter.
"""
import json
import logging
from typing import Dict, Any, Optional, List
import ollama
from app.config import settings

logger = logging.getLogger(__name__)


# ESG Extraction prompt - designed for NO HALLUCINATION
ESG_EXTRACTION_PROMPT = """You are extracting ESG obligations from legal text.

STRICT RULES:
1. Extract ONLY obligations that are EXPLICITLY stated in the text
2. Do NOT infer intent or generalize
3. Quote text VERBATIM
4. Do NOT add information not present in the source
5. If unsure, return found=false

CATEGORIZATION:
- Environmental: emissions, carbon, climate, energy, waste, water, biodiversity
- Social: labor, safety, diversity, community, human rights, supply chain
- Governance: reporting, audit, board, ethics, compliance, transparency

If no clear ESG obligation exists, return EXACTLY:
{"found": false, "reason": "No explicit ESG obligation found"}

If obligations exist, return this JSON structure:
{
  "found": true,
  "category": "Environmental|Social|Governance",
  "obligations": [
    {
      "text": "[EXACT QUOTE from source - copy verbatim]",
      "obligation_type": "target|reporting|restriction|general",
      "kpi": "[Specific metric if stated, null if not]",
      "target_value": "[Target value if stated, null if not]",
      "deadline": "[Date/period if stated, null if not]",
      "frequency": "[Reporting frequency if stated, null if not]",
      "penalty": "[Penalty/ratchet if stated, null if not]"
    }
  ],
  "confidence": 0.0 to 1.0
}

TEXT TO ANALYZE:
---
{text}
---

Page: {page}
Document: {document}

RESPOND WITH VALID JSON ONLY:"""


async def classify_chunk(
    chunk: Dict[str, Any],
    detected_category: str = None
) -> Optional[Dict[str, Any]]:
    """
    Classify a chunk using the LLM.
    
    Args:
        chunk: Chunk with text and metadata
        detected_category: Category from keyword detection (hint)
        
    Returns:
        Extraction result or None if failed
    """
    try:
        # Build prompt
        prompt = ESG_EXTRACTION_PROMPT.format(
            text=chunk["text"],
            page=chunk.get("page_number", "unknown"),
            document=chunk.get("metadata", {}).get("filename", "unknown")
        )
        
        # Call Ollama
        response = ollama.chat(
            model=settings.LLM_MODEL,
            messages=[{"role": "user", "content": prompt}],
            options={
                "temperature": 0.1,  # Low temperature for consistency
                "num_predict": 1000
            }
        )
        
        # Parse response
        response_text = response["message"]["content"].strip()
        
        # Try to extract JSON from response
        result = parse_llm_response(response_text)
        
        if result and result.get("found"):
            # Add metadata
            result["chunk_index"] = chunk.get("chunk_index")
            result["page_number"] = chunk.get("page_number")
            result["document_id"] = chunk.get("metadata", {}).get("document_id")
            return result
        
        return None
        
    except Exception as e:
        logger.error(f"LLM classification failed: {e}")
        return None


def parse_llm_response(response_text: str) -> Optional[Dict[str, Any]]:
    """Parse LLM response to extract JSON"""
    try:
        # Direct JSON parse
        return json.loads(response_text)
    except json.JSONDecodeError:
        pass
    
    # Try to find JSON in response
    try:
        # Look for JSON block
        start = response_text.find("{")
        end = response_text.rfind("}") + 1
        
        if start >= 0 and end > start:
            json_str = response_text[start:end]
            return json.loads(json_str)
    except json.JSONDecodeError:
        pass
    
    logger.warning(f"Could not parse LLM response: {response_text[:200]}")
    return None


def calculate_confidence(
    result: Dict[str, Any],
    detected_keywords: List[str]
) -> float:
    """
    Calculate confidence score for extraction.
    
    Factors:
    - Number of keywords matched
    - LLM's own confidence
    - Presence of specific fields (KPI, deadline, etc.)
    """
    base_confidence = result.get("confidence", 0.5)
    
    # Boost for keyword matches
    keyword_boost = min(len(detected_keywords) * 0.05, 0.2)
    
    # Boost for specific fields
    field_boost = 0
    obligations = result.get("obligations", [])
    if obligations:
        obl = obligations[0]
        if obl.get("kpi"):
            field_boost += 0.1
        if obl.get("deadline"):
            field_boost += 0.1
        if obl.get("target_value"):
            field_boost += 0.1
    
    final_confidence = min(base_confidence + keyword_boost + field_boost, 1.0)
    return round(final_confidence, 3)


async def classify_chunk_with_fallback(
    chunk: Dict[str, Any],
    detected_category: str = None
) -> Optional[Dict[str, Any]]:
    """
    Classify chunk with fallback to rule-based extraction if LLM fails.
    """
    # Try LLM first
    result = await classify_chunk(chunk, detected_category)
    
    if result:
        # Calculate confidence
        detected_keywords = chunk.get("detected_keywords", [])
        result["confidence"] = calculate_confidence(result, detected_keywords)
        return result
    
    # Fallback: if LLM failed but we have high keyword confidence,
    # create a basic extraction
    keywords = chunk.get("detected_keywords", [])
    if len(keywords) >= 3 and chunk.get("has_obligation"):
        return {
            "found": True,
            "category": detected_category or "Governance",
            "obligations": [{
                "text": chunk["text"][:500],  # Truncate for storage
                "obligation_type": "general",
                "kpi": None,
                "target_value": None,
                "deadline": None,
                "frequency": None,
                "penalty": None
            }],
            "confidence": 0.4,  # Low confidence for fallback
            "chunk_index": chunk.get("chunk_index"),
            "page_number": chunk.get("page_number"),
            "document_id": chunk.get("metadata", {}).get("document_id"),
            "fallback": True
        }
    
    return None
