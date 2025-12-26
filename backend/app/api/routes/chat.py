"""
RAG Chat API Routes
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from app.api.deps import get_db
from app.models.query import ChatRequest, ChatResponse, ChatSource
from app.core.rag.retriever import retrieve_relevant_chunks
from app.core.rag.generator import generate_answer

router = APIRouter()


@router.post("/query", response_model=ChatResponse)
async def query_documents(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Query the document corpus using RAG.
    
    The system will:
    1. Retrieve relevant chunks from the vector store
    2. If no relevant chunks found, REFUSE to answer
    3. Generate answer ONLY from retrieved context
    4. Include mandatory citations for all claims
    
    IMPORTANT: If insufficient data, returns is_refusal=True
    """
    # Retrieve relevant chunks
    retrieved_chunks = await retrieve_relevant_chunks(
        query=request.question,
        loan_id=request.loan_id,
        category=request.category,
        db=db
    )
    
    # Check if we have any results
    if not retrieved_chunks:
        return ChatResponse(
            answer="INSUFFICIENT DATA — CANNOT ANSWER. No relevant documents found for your query.",
            sources=[],
            is_refusal=True
        )
    
    # Generate answer with citations
    answer, sources = await generate_answer(
        question=request.question,
        context_chunks=retrieved_chunks
    )
    
    # Check if generator refused (insufficient context)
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


@router.post("/query/simple")
async def simple_query(
    question: str,
    db: AsyncSession = Depends(get_db)
):
    """Simple query endpoint without loan/category filters"""
    request = ChatRequest(question=question)
    return await query_documents(request, db)


@router.get("/examples")
async def get_example_queries():
    """Get example queries that can be asked"""
    return {
        "examples": [
            "What ESG targets does this loan require?",
            "Which loans require carbon reporting?",
            "What are the sustainability-linked KPIs?",
            "When is the next ESG reporting deadline?",
            "What penalties apply for ESG non-compliance?",
            "Which borrowers have environmental obligations?",
            "What social responsibility requirements exist?",
            "Are there any governance-related clauses?"
        ]
    }
