"""
Metadata Tagging for Document Chunks

Adds structured metadata to chunks for filtered retrieval.
"""
from typing import List, Dict, Any
from datetime import datetime


def tag_chunks(
    chunks: List[Dict[str, Any]],
    document_id: int,
    filename: str,
    loan_id: str = None,
    borrower: str = None
) -> List[Dict[str, Any]]:
    """
    Add metadata tags to document chunks.
    
    Args:
        chunks: List of chunks from chunker
        document_id: Database document ID
        filename: Original filename
        loan_id: Optional loan identifier
        borrower: Optional borrower name
        
    Returns:
        Chunks enriched with metadata
    """
    tagged_chunks = []
    
    for chunk in chunks:
        tagged_chunk = {
            **chunk,
            "metadata": {
                "document_id": document_id,
                "filename": filename,
                "loan_id": loan_id or "unknown",
                "borrower": borrower or "unknown",
                "page_number": chunk["page_number"],
                "chunk_index": chunk["chunk_index"],
                "indexed_at": datetime.utcnow().isoformat(),
                "doc_type": "loan_agreement"
            }
        }
        tagged_chunks.append(tagged_chunk)
    
    return tagged_chunks


def create_chunk_id(document_id: int, chunk_index: int) -> str:
    """Create a unique ID for a chunk"""
    return f"doc_{document_id}_chunk_{chunk_index}"
