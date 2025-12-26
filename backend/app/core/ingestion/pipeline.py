"""
Document Processing Pipeline

Orchestrates the full ingestion flow:
1. PDF extraction
2. Chunking
3. Metadata tagging
4. ESG clause extraction
5. Vector embedding
"""
import asyncio
import logging
from typing import Optional

from app.db.database import async_session
from app.db.models import Document, DocumentChunk
from app.core.ingestion.pdf_parser import PDFParser, get_pdf_page_count
from app.core.ingestion.chunker import chunk_document
from app.core.ingestion.metadata import tag_chunks, create_chunk_id
from app.core.extraction.extractor import extract_esg_clauses
from app.core.rag.vectorstore import add_chunks_to_vectorstore

logger = logging.getLogger(__name__)


async def process_document(document_id: int):
    """
    Full document processing pipeline.
    
    This runs as a background task after document upload.
    """
    logger.info(f"Starting processing for document {document_id}")
    
    async with async_session() as db:
        try:
            # Get document
            from sqlalchemy import select
            result = await db.execute(
                select(Document).where(Document.id == document_id)
            )
            doc = result.scalar_one_or_none()
            
            if not doc:
                logger.error(f"Document {document_id} not found")
                return
            
            # Step 1: Extract PDF text
            logger.info(f"Extracting text from {doc.filename}")
            with PDFParser(doc.filepath) as parser:
                pages = parser.extract_all()
                doc.page_count = parser.page_count
            
            if not pages:
                logger.warning(f"No text extracted from {doc.filename}")
                doc.processed = True
                await db.commit()
                return
            
            # Step 2: Chunk the document
            logger.info(f"Chunking {len(pages)} pages")
            chunks = chunk_document(pages)
            
            # Step 3: Tag with metadata
            logger.info(f"Tagging {len(chunks)} chunks")
            tagged_chunks = tag_chunks(
                chunks,
                document_id=doc.id,
                filename=doc.filename,
                loan_id=doc.loan_id,
                borrower=doc.borrower
            )
            
            # Step 4: Store chunks in database
            logger.info("Storing chunks in database")
            for chunk in tagged_chunks:
                db_chunk = DocumentChunk(
                    document_id=doc.id,
                    chunk_index=chunk["chunk_index"],
                    page_number=chunk["page_number"],
                    text=chunk["text"],
                    embedding_id=create_chunk_id(doc.id, chunk["chunk_index"])
                )
                db.add(db_chunk)
            
            # Step 5: Add to vector store
            logger.info("Adding chunks to vector store")
            await add_chunks_to_vectorstore(tagged_chunks, doc.id)
            
            # Step 6: Extract ESG clauses
            logger.info("Extracting ESG clauses")
            await extract_esg_clauses(tagged_chunks, doc.id, db)
            
            # Mark as processed
            doc.processed = True
            await db.commit()
            
            logger.info(f"Successfully processed document {document_id}")
            
        except Exception as e:
            logger.error(f"Error processing document {document_id}: {e}")
            # Mark as failed but allow retry
            doc.processed = False
            await db.commit()
            raise


async def reindex_document(document_id: int):
    """Re-index an existing document in the vector store"""
    async with async_session() as db:
        from sqlalchemy import select
        
        # Get document chunks
        result = await db.execute(
            select(DocumentChunk).where(DocumentChunk.document_id == document_id)
        )
        chunks = result.scalars().all()
        
        if not chunks:
            logger.warning(f"No chunks found for document {document_id}")
            return
        
        # Get document info
        doc_result = await db.execute(
            select(Document).where(Document.id == document_id)
        )
        doc = doc_result.scalar_one_or_none()
        
        if not doc:
            return
        
        # Rebuild tagged chunks
        tagged_chunks = []
        for chunk in chunks:
            tagged_chunks.append({
                "chunk_index": chunk.chunk_index,
                "page_number": chunk.page_number,
                "text": chunk.text,
                "metadata": {
                    "document_id": doc.id,
                    "filename": doc.filename,
                    "loan_id": doc.loan_id or "unknown",
                    "borrower": doc.borrower or "unknown",
                    "page_number": chunk.page_number,
                    "chunk_index": chunk.chunk_index,
                    "doc_type": "loan_agreement"
                }
            })
        
        # Re-add to vector store
        await add_chunks_to_vectorstore(tagged_chunks, doc.id)
