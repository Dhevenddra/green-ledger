"""
Embedding Generation using BGE

Creates embeddings for document chunks and queries.
Uses open-source BGE model for high-quality embeddings.
"""
from typing import List
from sentence_transformers import SentenceTransformer
import numpy as np
from app.config import settings

# Lazy load model
_embedding_model = None


def get_embedding_model() -> SentenceTransformer:
    """Get or initialize the embedding model"""
    global _embedding_model
    if _embedding_model is None:
        _embedding_model = SentenceTransformer(settings.EMBEDDING_MODEL)
    return _embedding_model


def embed_text(text: str) -> List[float]:
    """
    Generate embedding for a single text.
    
    Args:
        text: Text to embed
        
    Returns:
        Embedding vector as list of floats
    """
    model = get_embedding_model()
    embedding = model.encode(text, normalize_embeddings=True)
    return embedding.tolist()


def embed_texts(texts: List[str]) -> List[List[float]]:
    """
    Generate embeddings for multiple texts.
    
    Args:
        texts: List of texts to embed
        
    Returns:
        List of embedding vectors
    """
    if not texts:
        return []
    
    model = get_embedding_model()
    embeddings = model.encode(texts, normalize_embeddings=True)
    return embeddings.tolist()


def embed_query(query: str) -> List[float]:
    """
    Generate embedding for a query.
    
    For BGE, queries should be prefixed for better retrieval.
    """
    # BGE recommends prefixing queries
    prefixed = f"Represent this sentence for searching relevant passages: {query}"
    return embed_text(prefixed)
