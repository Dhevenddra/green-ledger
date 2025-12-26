"""
RAG Answer Generator

Generates answers ONLY from retrieved context.
Mandatory citations. Refusal on insufficient data.
"""
from typing import List, Dict, Any, Tuple, Optional
import ollama
import logging

from app.config import settings
from app.core.rag.retriever import format_context_for_llm, extract_source_citations
from app.models.query import ChatSource

logger = logging.getLogger(__name__)


# RAG Answer prompt - STRICT no-hallucination
RAG_ANSWER_PROMPT = """You are an ESG compliance assistant for loan agreements.

ABSOLUTE RULES - FAILURE TO FOLLOW WILL CAUSE HARM:
1. Answer ONLY using the provided context below
2. If the context does NOT contain the answer, respond EXACTLY:
   "INSUFFICIENT DATA — CANNOT ANSWER. The provided documents do not contain this information."
3. NEVER invent, assume, or extrapolate information
4. ALWAYS cite sources in format: [Source: filename, Page X]
5. Quote relevant text when answering
6. If partially found, state what is known and what is missing

CONTEXT FROM DOCUMENTS:
{context}

USER QUESTION: {question}

ANSWER (with citations or refusal):"""


async def generate_answer(
    question: str,
    context_chunks: List[Dict[str, Any]]
) -> Tuple[str, List[ChatSource]]:
    """
    Generate answer from retrieved context.
    
    Args:
        question: User's question
        context_chunks: Retrieved relevant chunks
        
    Returns:
        (answer_text, list of source citations)
    """
    # Format context
    context = format_context_for_llm(context_chunks)
    
    # Build prompt
    prompt = RAG_ANSWER_PROMPT.format(
        context=context,
        question=question
    )
    
    try:
        # Call Ollama
        response = ollama.chat(
            model=settings.LLM_MODEL,
            messages=[{"role": "user", "content": prompt}],
            options={
                "temperature": 0.1,  # Low temperature for factual answers
                "num_predict": 1000
            }
        )
        
        answer = response["message"]["content"].strip()
        
        # Extract sources
        sources = extract_source_citations(context_chunks)
        chat_sources = [
            ChatSource(
                document=s["document"],
                page=s["page"],
                text=s["text"],
                relevance_score=s["relevance_score"]
            )
            for s in sources
        ]
        
        return answer, chat_sources
        
    except Exception as e:
        logger.error(f"LLM generation failed: {e}")
        return (
            "INSUFFICIENT DATA — CANNOT ANSWER. An error occurred while processing your query.",
            []
        )


async def generate_answer_streaming(
    question: str,
    context_chunks: List[Dict[str, Any]]
):
    """
    Generate answer with streaming response.
    
    Yields chunks of the answer as they are generated.
    """
    context = format_context_for_llm(context_chunks)
    prompt = RAG_ANSWER_PROMPT.format(
        context=context,
        question=question
    )
    
    try:
        stream = ollama.chat(
            model=settings.LLM_MODEL,
            messages=[{"role": "user", "content": prompt}],
            options={"temperature": 0.1},
            stream=True
        )
        
        for chunk in stream:
            if chunk.get("message", {}).get("content"):
                yield chunk["message"]["content"]
                
    except Exception as e:
        logger.error(f"Streaming generation failed: {e}")
        yield "INSUFFICIENT DATA — CANNOT ANSWER."


def validate_answer_has_citations(answer: str) -> bool:
    """
    Check if answer contains proper citations.
    
    Returns False if answer appears to be fabricated.
    """
    # Check for citation patterns
    has_source = "[Source:" in answer or "[Source " in answer
    has_page = "Page" in answer
    
    # Check for refusal
    is_refusal = "INSUFFICIENT DATA" in answer
    
    return has_source or has_page or is_refusal


def extract_answer_citations(answer: str) -> List[str]:
    """Extract citation references from answer text"""
    import re
    
    # Pattern for [Source: filename, Page X]
    pattern = r'\[Source[:\s]+([^\]]+)\]'
    matches = re.findall(pattern, answer)
    
    return matches
