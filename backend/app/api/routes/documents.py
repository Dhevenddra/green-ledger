"""
Document Upload and Management API Routes
"""
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
import shutil
import os

from app.api.deps import get_db
from app.db.models import Document, ESGClause
from app.models.document import DocumentResponse, DocumentListResponse
from app.config import settings

router = APIRouter()


@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    loan_id: Optional[str] = Form(None),
    borrower: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Upload a loan document PDF for processing.
    
    The document will be saved and queued for:
    1. Text extraction
    2. Chunking
    3. ESG clause extraction
    4. Vector embedding
    """
    # Validate file type
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    # Save file
    filepath = settings.DOCUMENTS_DIR / file.filename
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Create database record
    doc = Document(
        filename=file.filename,
        filepath=str(filepath),
        loan_id=loan_id,
        borrower=borrower,
        processed=False
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    
    # Queue background processing
    from app.core.ingestion.pipeline import process_document
    background_tasks.add_task(process_document, doc.id)
    
    return DocumentResponse(
        id=doc.id,
        filename=doc.filename,
        filepath=doc.filepath,
        loan_id=doc.loan_id,
        borrower=doc.borrower,
        upload_date=doc.upload_date,
        processed=doc.processed,
        page_count=doc.page_count,
        clause_count=0
    )


@router.get("/", response_model=DocumentListResponse)
async def list_documents(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """List all uploaded documents with clause counts"""
    # Get documents with clause counts
    result = await db.execute(
        select(Document).offset(skip).limit(limit)
    )
    documents = result.scalars().all()
    
    # Get total count
    count_result = await db.execute(select(func.count(Document.id)))
    total = count_result.scalar()
    
    # Build response with clause counts
    docs_response = []
    for doc in documents:
        clause_result = await db.execute(
            select(func.count(ESGClause.id)).where(ESGClause.document_id == doc.id)
        )
        clause_count = clause_result.scalar()
        
        docs_response.append(DocumentResponse(
            id=doc.id,
            filename=doc.filename,
            filepath=doc.filepath,
            loan_id=doc.loan_id,
            borrower=doc.borrower,
            upload_date=doc.upload_date,
            processed=doc.processed,
            page_count=doc.page_count,
            clause_count=clause_count
        ))
    
    return DocumentListResponse(documents=docs_response, total=total)


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific document by ID"""
    result = await db.execute(
        select(Document).where(Document.id == document_id)
    )
    doc = result.scalar_one_or_none()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Get clause count
    clause_result = await db.execute(
        select(func.count(ESGClause.id)).where(ESGClause.document_id == doc.id)
    )
    clause_count = clause_result.scalar()
    
    return DocumentResponse(
        id=doc.id,
        filename=doc.filename,
        filepath=doc.filepath,
        loan_id=doc.loan_id,
        borrower=doc.borrower,
        upload_date=doc.upload_date,
        processed=doc.processed,
        page_count=doc.page_count,
        clause_count=clause_count
    )


@router.delete("/{document_id}")
async def delete_document(
    document_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Delete a document and all associated data"""
    result = await db.execute(
        select(Document).where(Document.id == document_id)
    )
    doc = result.scalar_one_or_none()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Delete file
    if os.path.exists(doc.filepath):
        os.remove(doc.filepath)
    
    # Delete from vector store
    from app.core.rag.vectorstore import delete_document_vectors
    await delete_document_vectors(document_id)
    
    # Delete database record (cascades to clauses, chunks)
    await db.delete(doc)
    await db.commit()
    
    return {"status": "deleted", "document_id": document_id}


@router.post("/{document_id}/reprocess")
async def reprocess_document(
    document_id: int,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    """Reprocess a document for ESG extraction"""
    result = await db.execute(
        select(Document).where(Document.id == document_id)
    )
    doc = result.scalar_one_or_none()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Mark as unprocessed
    doc.processed = False
    await db.commit()
    
    # Queue reprocessing
    from app.core.ingestion.pipeline import process_document
    background_tasks.add_task(process_document, doc.id)
    
    return {"status": "reprocessing", "document_id": document_id}
