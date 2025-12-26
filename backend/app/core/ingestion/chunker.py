"""
Legal Document Chunker

Splits documents into chunks suitable for embedding and retrieval.
Preserves page boundaries and legal document structure.
"""
from typing import List, Dict, Any
import re
from app.config import settings


class LegalChunker:
    """
    Chunks legal documents while preserving structure.
    
    Strategies:
    1. Respect page boundaries
    2. Split on legal clause markers (numbered sections)
    3. Fall back to paragraph splitting
    4. Overlap for context continuity
    """
    
    def __init__(
        self,
        chunk_size: int = None,
        chunk_overlap: int = None
    ):
        self.chunk_size = chunk_size or settings.CHUNK_SIZE
        self.chunk_overlap = chunk_overlap or settings.CHUNK_OVERLAP
        
        # Legal clause patterns
        self.clause_patterns = [
            r'\n\d+\.\d+\.?\s',      # 1.1 or 1.1.
            r'\n\d+\.\s',             # 1.
            r'\n\([a-z]\)\s',         # (a)
            r'\n\([iv]+\)\s',         # (i), (ii), (iii)
            r'\nSection\s+\d+',       # Section 1
            r'\nArticle\s+\d+',       # Article 1
            r'\nClause\s+\d+',        # Clause 1
            r'\nSchedule\s+\d+',      # Schedule 1
            r'\nExhibit\s+[A-Z]',     # Exhibit A
        ]
    
    def chunk_pages(self, pages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Chunk extracted pages into smaller pieces.
        
        Args:
            pages: List of {"page_number": int, "text": str}
            
        Returns:
            List of chunks with metadata
        """
        all_chunks = []
        chunk_index = 0
        
        for page in pages:
            page_chunks = self._chunk_text(
                page["text"],
                page["page_number"],
                chunk_index
            )
            all_chunks.extend(page_chunks)
            chunk_index += len(page_chunks)
        
        return all_chunks
    
    def _chunk_text(
        self,
        text: str,
        page_number: int,
        start_index: int
    ) -> List[Dict[str, Any]]:
        """Chunk a single page's text"""
        if not text.strip():
            return []
        
        # Try to split on legal clause markers first
        segments = self._split_on_clauses(text)
        
        # If no clause markers found, split on paragraphs
        if len(segments) == 1:
            segments = self._split_on_paragraphs(text)
        
        # Merge small segments and split large ones
        chunks = []
        current_chunk = ""
        current_index = start_index
        
        for segment in segments:
            segment = segment.strip()
            if not segment:
                continue
            
            # If adding this segment exceeds chunk size
            if len(current_chunk) + len(segment) > self.chunk_size:
                # Save current chunk if not empty
                if current_chunk:
                    chunks.append({
                        "chunk_index": current_index,
                        "page_number": page_number,
                        "text": current_chunk.strip()
                    })
                    current_index += 1
                
                # If segment itself is too large, split it
                if len(segment) > self.chunk_size:
                    sub_chunks = self._split_large_segment(
                        segment, page_number, current_index
                    )
                    chunks.extend(sub_chunks)
                    current_index += len(sub_chunks)
                    current_chunk = ""
                else:
                    # Start new chunk with overlap from previous
                    overlap = current_chunk[-self.chunk_overlap:] if current_chunk else ""
                    current_chunk = overlap + "\n" + segment if overlap else segment
            else:
                current_chunk += "\n" + segment if current_chunk else segment
        
        # Don't forget the last chunk
        if current_chunk.strip():
            chunks.append({
                "chunk_index": current_index,
                "page_number": page_number,
                "text": current_chunk.strip()
            })
        
        return chunks
    
    def _split_on_clauses(self, text: str) -> List[str]:
        """Split text on legal clause markers"""
        # Combine all patterns
        combined = '|'.join(self.clause_patterns)
        
        # Find all split positions
        splits = list(re.finditer(combined, text))
        
        if not splits:
            return [text]
        
        segments = []
        prev_end = 0
        
        for match in splits:
            if match.start() > prev_end:
                segments.append(text[prev_end:match.start()])
            prev_end = match.start()
        
        # Add final segment
        if prev_end < len(text):
            segments.append(text[prev_end:])
        
        return segments
    
    def _split_on_paragraphs(self, text: str) -> List[str]:
        """Split text on paragraph breaks"""
        # Split on double newlines or more
        paragraphs = re.split(r'\n\s*\n', text)
        return [p for p in paragraphs if p.strip()]
    
    def _split_large_segment(
        self,
        text: str,
        page_number: int,
        start_index: int
    ) -> List[Dict[str, Any]]:
        """Split a segment that's too large into smaller chunks"""
        chunks = []
        current_pos = 0
        current_index = start_index
        max_chunks = 1000  # Safeguard against infinite loops
        
        # Ensure overlap is smaller than chunk_size
        safe_overlap = min(self.chunk_overlap, self.chunk_size // 4)
        
        while current_pos < len(text) and len(chunks) < max_chunks:
            end_pos = min(current_pos + self.chunk_size, len(text))
            
            # Try to break at sentence boundary
            if end_pos < len(text):
                sentence_end = text.rfind('. ', current_pos, end_pos)
                if sentence_end > current_pos + self.chunk_size // 2:
                    end_pos = sentence_end + 1
            
            chunk_text = text[current_pos:end_pos].strip()
            if chunk_text:
                chunks.append({
                    "chunk_index": current_index,
                    "page_number": page_number,
                    "text": chunk_text
                })
                current_index += 1
            
            # Move forward - ensure we always advance to prevent infinite loop
            next_pos = end_pos - safe_overlap
            if next_pos <= current_pos:
                next_pos = current_pos + self.chunk_size // 2
            current_pos = next_pos
        
        return chunks


def chunk_document(pages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Convenience function to chunk extracted pages.
    
    Args:
        pages: List of page extractions from PDF parser
        
    Returns:
        List of chunks with metadata
    """
    chunker = LegalChunker()
    return chunker.chunk_pages(pages)
