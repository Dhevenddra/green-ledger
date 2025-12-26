"""
RAG Retriever

Retrieves relevant chunks for answering queries.
Supports STRICT metadata filtering by document_id or loan_id.

SCOPING ENFORCEMENT (v1.1):
- document_id takes precedence over loan_id
- Filters are applied at vector search time
- No cross-scope contamination allowed
"""
from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.rag.embeddings import embed_query
from app.core.rag.vectorstore import search_vectors
from app.config import settings
import logging

logger = logging.getLogger(__name__)


async def retrieve_relevant_chunks(
    query: str,
    document_id: Optional[int] = None,
    loan_id: Optional[str] = None,
    category: Optional[str] = None,
    db: AsyncSession = None,
    top_k: int = None
) -> List[Dict[str, Any]]:
    """
    Retrieve relevant document chunks for a query with STRICT SCOPING.
    
    SCOPING RULES (v1.1 - NON-NEGOTIABLE):
    
    1. If document_id is provided:
       - Filter ONLY to that document
       - loan_id is IGNORED even if provided
       
    2. If loan_id is provided (and no document_id):
       - Filter to all documents with that loan_id
       
    3. If neither provided:
       - This function should NOT be called without scope
       - The API layer enforces this, but we log a warning
       
    Args:
        query: User's question
        document_id: REQUIRED OR loan_id - Filter by document ID (takes precedence)
        loan_id: REQUIRED OR document_id - Filter by loan ID
        category: Optional additional filter by ESG category
        db: Database session
        top_k: Number of results to return
        
    Returns:
        List of relevant chunks with metadata (all from same scope)
    """
    top_k = top_k or settings.TOP_K_RESULTS
    
    # ═══════════════════════════════════════════════════════════════════════
    # SCOPE VALIDATION - Log warning if no scope (should be caught by API)
    # ═══════════════════════════════════════════════════════════════════════
    
    if document_id is None and loan_id is None:
        logger.warning(
            "retrieve_relevant_chunks called without scope! "
            "This should have been blocked by the API layer."
        )
        # Return empty to prevent cross-scope retrieval
        return []
    
    # ═══════════════════════════════════════════════════════════════════════
    # BUILD METADATA FILTER - document_id takes precedence
    # ═══════════════════════════════════════════════════════════════════════
    
    filter_metadata = {}
    
    if document_id is not None:
        # Document-level scope (most restrictive, takes precedence)
        filter_metadata["document_id"] = str(document_id)
        logger.info(f"Scoped retrieval: document_id={document_id}")
    elif loan_id is not None:
        # Loan-level scope
        filter_metadata["loan_id"] = loan_id
        logger.info(f"Scoped retrieval: loan_id={loan_id}")
    
    # ═══════════════════════════════════════════════════════════════════════
    # GENERATE QUERY EMBEDDING
    # ═══════════════════════════════════════════════════════════════════════
    
    logger.info(f"Retrieving for query: {query[:100]}...")
    query_embedding = embed_query(query)
    
    # ═══════════════════════════════════════════════════════════════════════
    # SCOPED VECTOR SEARCH - Filter is ALWAYS applied
    # ═══════════════════════════════════════════════════════════════════════
    
    results = await search_vectors(
        query_embedding=query_embedding,
        n_results=top_k,
        filter_metadata=filter_metadata  # ALWAYS has scope filter
    )
    
    logger.info(f"Retrieved {len(results)} chunks within scope")
    
    # ═══════════════════════════════════════════════════════════════════════
    # RELEVANCE FILTERING - Only return sufficiently relevant chunks
    # ═══════════════════════════════════════════════════════════════════════
    
    relevant_chunks = [
        r for r in results 
        if r.get("relevance_score", 0) > 0.3  # Minimum relevance threshold
    ]
    
    # ═══════════════════════════════════════════════════════════════════════
    # SCOPE VERIFICATION - Double-check all chunks belong to same scope
    # ═══════════════════════════════════════════════════════════════════════
    
    if document_id is not None:
        # Verify all chunks are from the specified document
        for chunk in relevant_chunks:
            metadata = chunk.get("metadata", {})
            if str(metadata.get("document_id")) != str(document_id):
                logger.error(
                    f"SCOPE VIOLATION: Retrieved chunk from document_id="
                    f"{metadata.get('document_id')} when scope was {document_id}"
                )
                # Remove violating chunk
                relevant_chunks = [
                    c for c in relevant_chunks 
                    if str(c.get("metadata", {}).get("document_id")) == str(document_id)
                ]
    elif loan_id is not None:
        # Verify all chunks are from the specified loan
        for chunk in relevant_chunks:
            metadata = chunk.get("metadata", {})
            if metadata.get("loan_id") != loan_id:
                logger.error(
                    f"SCOPE VIOLATION: Retrieved chunk from loan_id="
                    f"{metadata.get('loan_id')} when scope was {loan_id}"
                )
                # Remove violating chunk
                relevant_chunks = [
                    c for c in relevant_chunks 
                    if c.get("metadata", {}).get("loan_id") == loan_id
                ]
    
    return relevant_chunks


def format_context_for_llm(chunks: List[Dict[str, Any]]) -> str:
    """
    Format retrieved chunks as context for the LLM.
    
    Includes source citations inline.
    """
    if not chunks:
        return "NO CONTEXT AVAILABLE"
    
    context_parts = []
    
    for i, chunk in enumerate(chunks, 1):
        metadata = chunk.get("metadata", {})
        source = f"{metadata.get('filename', 'Unknown')} (Page {metadata.get('page_number', '?')})"
        
        context_parts.append(f"""
[Source {i}: {source}]
{chunk.get('text', '')}
""")
    
    return "\n---\n".join(context_parts)


def extract_source_citations(chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Extract source citations from chunks.
    """
    citations = []
    
    for chunk in chunks:
        metadata = chunk.get("metadata", {})
        citations.append({
            "document": metadata.get("filename", "Unknown"),
            "page": metadata.get("page_number", 0),
            "text": chunk.get("text", "")[:200] + "..." if len(chunk.get("text", "")) > 200 else chunk.get("text", ""),
            "relevance_score": chunk.get("relevance_score", 0)
        })
    
    return citations
