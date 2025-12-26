"""
RAG Retriever

Retrieves relevant chunks for answering queries.
Supports metadata filtering by loan ID, category, etc.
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
    loan_id: Optional[str] = None,
    category: Optional[str] = None,
    db: AsyncSession = None,
    top_k: int = None
) -> List[Dict[str, Any]]:
    """
    Retrieve relevant document chunks for a query.
    
    Args:
        query: User's question
        loan_id: Optional filter by loan ID
        category: Optional filter by ESG category
        db: Database session
        top_k: Number of results to return
        
    Returns:
        List of relevant chunks with metadata
    """
    top_k = top_k or settings.TOP_K_RESULTS
    
    # Generate query embedding
    logger.info(f"Retrieving for query: {query[:100]}...")
    query_embedding = embed_query(query)
    
    # Build metadata filter
    filter_metadata = {}
    if loan_id:
        filter_metadata["loan_id"] = loan_id
    
    # Search vector store
    results = await search_vectors(
        query_embedding=query_embedding,
        n_results=top_k,
        filter_metadata=filter_metadata if filter_metadata else None
    )
    
    logger.info(f"Retrieved {len(results)} chunks")
    
    # Filter by relevance threshold
    relevant_chunks = [
        r for r in results 
        if r.get("relevance_score", 0) > 0.3  # Minimum relevance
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
