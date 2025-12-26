"""
PDF Parser using PyMuPDF

Extracts text from PDF documents with page number preservation.
NO summarization, NO modification - verbatim text extraction only.
"""
import fitz  # PyMuPDF
from typing import List, Dict, Any
from pathlib import Path
import logging

logger = logging.getLogger(__name__)


class PDFParser:
    """
    PDF text extraction with page-level granularity.
    
    This parser extracts text VERBATIM from PDFs, preserving:
    - Page numbers
    - Layout structure (as much as possible)
    - Original text without modification
    """
    
    def __init__(self, filepath: str):
        self.filepath = Path(filepath)
        self.doc = None
    
    def open(self):
        """Open the PDF document"""
        if not self.filepath.exists():
            raise FileNotFoundError(f"PDF not found: {self.filepath}")
        self.doc = fitz.open(str(self.filepath))
        return self
    
    def close(self):
        """Close the document"""
        if self.doc:
            self.doc.close()
    
    def __enter__(self):
        return self.open()
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        self.close()
    
    @property
    def page_count(self) -> int:
        """Get total page count"""
        return len(self.doc) if self.doc else 0
    
    def extract_page(self, page_num: int) -> Dict[str, Any]:
        """
        Extract text from a specific page.
        
        Returns:
            {
                "page_number": int,
                "text": str,
                "word_count": int
            }
        """
        if not self.doc:
            raise RuntimeError("Document not opened")
        
        if page_num < 0 or page_num >= len(self.doc):
            raise IndexError(f"Page {page_num} out of range")
        
        page = self.doc[page_num]
        text = page.get_text("text")
        
        return {
            "page_number": page_num + 1,  # 1-indexed for display
            "text": text.strip(),
            "word_count": len(text.split())
        }
    
    def extract_all(self) -> List[Dict[str, Any]]:
        """
        Extract text from all pages.
        
        Returns list of page extractions.
        """
        if not self.doc:
            raise RuntimeError("Document not opened")
        
        pages = []
        for page_num in range(len(self.doc)):
            try:
                page_data = self.extract_page(page_num)
                if page_data["text"]:  # Skip empty pages
                    pages.append(page_data)
            except Exception as e:
                logger.error(f"Failed to extract page {page_num}: {e}")
        
        return pages
    
    def get_metadata(self) -> Dict[str, Any]:
        """Get PDF metadata"""
        if not self.doc:
            raise RuntimeError("Document not opened")
        
        return {
            "filename": self.filepath.name,
            "page_count": len(self.doc),
            "metadata": self.doc.metadata
        }


def extract_pdf_text(filepath: str) -> List[Dict[str, Any]]:
    """
    Convenience function to extract all text from a PDF.
    
    Args:
        filepath: Path to PDF file
        
    Returns:
        List of page extractions with page_number and text
    """
    with PDFParser(filepath) as parser:
        return parser.extract_all()


def get_pdf_page_count(filepath: str) -> int:
    """Get the page count of a PDF without full extraction"""
    with PDFParser(filepath) as parser:
        return parser.page_count
