"""
RAG Chat API Routes

SCOPING ENFORCEMENT (v1.1):
This module enforces STRICT scoping for RAG queries.
- Either document_id OR loan_id MUST be provided
- No scope = HARD REFUSAL (no retrieval, no fallback)
- Cross-loan queries are forbidden on the /query endpoint
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from app.api.deps import get_db
from app.models.query import ChatRequest, ChatResponse, ChatSource
from app.core.rag.retriever import retrieve_relevant_chunks
from app.core.rag.generator import generate_answer

router = APIRouter()

# Hard refusal message for missing scope (NON-NEGOTIABLE)
SCOPE_REQUIRED_MESSAGE = "INSUFFICIENT CONTEXT — PLEASE SPECIFY A LOAN OR DOCUMENT"


@router.post("/query", response_model=ChatResponse)
async def query_documents(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Query the document corpus using RAG with STRICT SCOPING.
    
    SCOPING RULES (v1.1 - NON-NEGOTIABLE):
    
    1. If document_id is provided:
       - Retrieve context ONLY from that document
       - Ignore all other documents
       
    2. If loan_id is provided (and no document_id):
       - Retrieve context ONLY from documents associated with that loan_id
       - Multiple documents per loan are allowed
       
    3. If NEITHER document_id NOR loan_id is provided:
       - DO NOT retrieve any documents
       - DO NOT answer the question
       - Return a hard refusal with guidance
       
    The system will:
    - REFUSE to answer without explicit scope
    - Generate answer ONLY from scoped context
    - Include mandatory citations for all claims
    
    IMPORTANT: Implicit scope is not allowed in regulated systems.
    """
    
    # ═══════════════════════════════════════════════════════════════════════
    # SCOPE ENFORCEMENT - MUST HAPPEN BEFORE ANY RETRIEVAL
    # ═══════════════════════════════════════════════════════════════════════
    
    if request.document_id is None and request.loan_id is None:
        # HARD REFUSAL: No scope provided
        # This is NON-NEGOTIABLE for regulated financial context
        return ChatResponse(
            answer=SCOPE_REQUIRED_MESSAGE,
            sources=[],
            is_refusal=True
        )
    
    # ═══════════════════════════════════════════════════════════════════════
    # SCOPED RETRIEVAL - Only retrieve from specified scope
    # ═══════════════════════════════════════════════════════════════════════
    
    retrieved_chunks = await retrieve_relevant_chunks(
        query=request.question,
        document_id=request.document_id,  # Takes precedence if provided
        loan_id=request.loan_id,           # Used if document_id not provided
        category=request.category,
        db=db
    )
    
    # Check if we have any results within scope
    if not retrieved_chunks:
        return ChatResponse(
            answer="INSUFFICIENT DATA — CANNOT ANSWER. No relevant content found within the specified scope.",
            sources=[],
            is_refusal=True
        )
    
    # ═══════════════════════════════════════════════════════════════════════
    # ANSWER GENERATION - From scoped context only
    # ═══════════════════════════════════════════════════════════════════════
    
    answer, sources = await generate_answer(
        question=request.question,
        context_chunks=retrieved_chunks
    )
    
    # Check if generator refused (insufficient context within scope)
    if answer.startswith("INSUFFICIENT DATA"):
        return ChatResponse(
            answer=answer,
            sources=sources,
            is_refusal=True
        )
    
    return ChatResponse(
        answer=answer,
        sources=sources,
        is_refusal=False
    )


# NOTE: The /query/simple endpoint has been REMOVED in v1.1
# Implicit context is not allowed in regulated systems.
# All queries MUST specify a scope (document_id or loan_id).


@router.get("/examples")
async def get_example_queries():
    """
    Get example queries that can be asked.
    
    NOTE: All queries require a scope (document_id or loan_id).
    """
    return {
        "examples": [
            "What ESG targets does this loan require?",
            "What are the carbon emission reduction targets?",
            "What are the sustainability-linked KPIs?",
            "When is the next ESG reporting deadline?",
            "What penalties apply for ESG non-compliance?",
            "Are there any environmental obligations?",
            "What social responsibility requirements exist?",
            "Are there any governance-related clauses?"
        ],
        "note": "All queries require a scope. Provide either document_id or loan_id in the request."
    }
