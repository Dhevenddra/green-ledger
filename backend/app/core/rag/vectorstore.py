"""
ChromaDB Vector Store

Stores document embeddings with metadata for filtered retrieval.
"""
import chromadb
from chromadb.config import Settings as ChromaSettings
from typing import List, Dict, Any, Optional
import logging

from app.config import settings
from app.core.rag.embeddings import embed_texts
from app.core.ingestion.metadata import create_chunk_id

logger = logging.getLogger(__name__)

# Global client
_chroma_client = None
_collection = None


def get_chroma_client():
    """Get or initialize ChromaDB client"""
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(
            path=str(settings.CHROMA_DIR),
            settings=ChromaSettings(anonymized_telemetry=False)
        )
    return _chroma_client


def get_collection():
    """Get or create the documents collection"""
    global _collection
    if _collection is None:
        client = get_chroma_client()
        _collection = client.get_or_create_collection(
            name="greenledger_documents",
            metadata={"hnsw:space": "cosine"}
        )
    return _collection


async def add_chunks_to_vectorstore(
    chunks: List[Dict[str, Any]],
    document_id: int
) -> int:
    """
    Add document chunks to vector store.
    
    Args:
        chunks: Tagged chunks with text and metadata
        document_id: Document ID for grouping
        
    Returns:
        Number of chunks added
    """
    if not chunks:
        return 0
    
    collection = get_collection()
    
    # Prepare data for ChromaDB
    ids = []
    texts = []
    metadatas = []
    
    for chunk in chunks:
        chunk_id = create_chunk_id(document_id, chunk["chunk_index"])
        ids.append(chunk_id)
        texts.append(chunk["text"])
        
        # Flatten metadata for ChromaDB
        metadata = {
            "document_id": str(document_id),
            "filename": chunk.get("metadata", {}).get("filename", ""),
            "loan_id": chunk.get("metadata", {}).get("loan_id", "unknown"),
            "borrower": chunk.get("metadata", {}).get("borrower", "unknown"),
            "page_number": chunk.get("page_number", 0),
            "chunk_index": chunk.get("chunk_index", 0),
        }
        metadatas.append(metadata)
    
    # Generate embeddings
    logger.info(f"Generating embeddings for {len(texts)} chunks")
    embeddings = embed_texts(texts)
    
    # Add to collection
    logger.info("Adding to ChromaDB")
    collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=texts,
        metadatas=metadatas
    )
    
    return len(chunks)


async def delete_document_vectors(document_id: int):
    """Delete all vectors for a document"""
    collection = get_collection()
    
    # Query to find all chunks for this document
    results = collection.get(
        where={"document_id": str(document_id)}
    )
    
    if results["ids"]:
        collection.delete(ids=results["ids"])
        logger.info(f"Deleted {len(results['ids'])} vectors for document {document_id}")


async def search_vectors(
    query_embedding: List[float],
    n_results: int = 5,
    filter_metadata: Optional[Dict[str, str]] = None
) -> List[Dict[str, Any]]:
    """
    Search for similar vectors.
    
    Args:
        query_embedding: Query embedding vector
        n_results: Number of results to return
        filter_metadata: Optional metadata filter
        
    Returns:
        List of matching documents with scores
    """
    collection = get_collection()
    
    # Build where clause
    where = None
    if filter_metadata:
        where = {k: v for k, v in filter_metadata.items() if v}
    
    # Query
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results,
        where=where,
        include=["documents", "metadatas", "distances"]
    )
    
    # Format results
    formatted = []
    if results["ids"] and results["ids"][0]:
        for i, doc_id in enumerate(results["ids"][0]):
            formatted.append({
                "id": doc_id,
                "text": results["documents"][0][i],
                "metadata": results["metadatas"][0][i],
                "distance": results["distances"][0][i],
                "relevance_score": 1 - results["distances"][0][i]  # Convert distance to similarity
            })
    
    return formatted


def get_vectorstore_stats() -> Dict[str, Any]:
    """Get statistics about the vector store"""
    collection = get_collection()
    return {
        "name": collection.name,
        "count": collection.count()
    }


async def reset_vector_store():
    """
    Completely reset the vector store.
    Deletes and recreates the collection.
    """
    global _collection
    
    try:
        client = get_chroma_client()
        
        # Delete the collection if it exists
        try:
            client.delete_collection("greenledger_documents")
            logger.info("Deleted greenledger_documents collection")
        except Exception as e:
            logger.warning(f"Collection deletion warning: {e}")
        
        # Reset the global reference
        _collection = None
        
        # Recreate empty collection
        _collection = client.get_or_create_collection(
            name="greenledger_documents",
            metadata={"hnsw:space": "cosine"}
        )
        
        logger.info("Vector store reset complete")
        return True
        
    except Exception as e:
        logger.error(f"Vector store reset failed: {e}")
        raise
