"""
Portfolio Overview API Routes
"""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.api.deps import get_db
from app.db.models import Document, ESGClause, Obligation, Alert, ComplianceStatus, ESGCategory

router = APIRouter()


@router.get("/summary")
async def get_portfolio_summary(
    db: AsyncSession = Depends(get_db)
):
    """
    Get portfolio-level summary of all loans and ESG obligations.
    
    Returns aggregated statistics for executive dashboards.
    """
    # Document stats
    doc_result = await db.execute(select(func.count(Document.id)))
    total_documents = doc_result.scalar()
    
    processed_result = await db.execute(
        select(func.count(Document.id)).where(Document.processed == True)
    )
    processed_documents = processed_result.scalar()
    
    # Clause stats by category
    env_result = await db.execute(
        select(func.count(ESGClause.id)).where(ESGClause.category == ESGCategory.ENVIRONMENTAL)
    )
    env_clauses = env_result.scalar()
    
    social_result = await db.execute(
        select(func.count(ESGClause.id)).where(ESGClause.category == ESGCategory.SOCIAL)
    )
    social_clauses = social_result.scalar()
    
    gov_result = await db.execute(
        select(func.count(ESGClause.id)).where(ESGClause.category == ESGCategory.GOVERNANCE)
    )
    gov_clauses = gov_result.scalar()
    
    # Compliance stats
    compliant_result = await db.execute(
        select(func.count(Obligation.id)).where(Obligation.compliance_status == ComplianceStatus.COMPLIANT)
    )
    compliant_count = compliant_result.scalar()
    
    non_compliant_result = await db.execute(
        select(func.count(Obligation.id)).where(Obligation.compliance_status == ComplianceStatus.NON_COMPLIANT)
    )
    non_compliant_count = non_compliant_result.scalar()
    
    pending_result = await db.execute(
        select(func.count(Obligation.id)).where(
            Obligation.compliance_status.in_([ComplianceStatus.PENDING, ComplianceStatus.DATA_MISSING])
        )
    )
    pending_count = pending_result.scalar()
    
    # Active alerts
    alert_result = await db.execute(
        select(func.count(Alert.id)).where(Alert.is_resolved == False)
    )
    active_alerts = alert_result.scalar()
    
    return {
        "documents": {
            "total": total_documents,
            "processed": processed_documents,
            "pending": total_documents - processed_documents
        },
        "clauses": {
            "total": env_clauses + social_clauses + gov_clauses,
            "environmental": env_clauses,
            "social": social_clauses,
            "governance": gov_clauses
        },
        "compliance": {
            "compliant": compliant_count,
            "non_compliant": non_compliant_count,
            "pending": pending_count,
            "compliance_rate": round(
                compliant_count / (compliant_count + non_compliant_count) * 100, 1
            ) if (compliant_count + non_compliant_count) > 0 else 0
        },
        "alerts": {
            "active": active_alerts
        }
    }


@router.get("/by-loan")
async def get_portfolio_by_loan(
    db: AsyncSession = Depends(get_db)
):
    """Get ESG summary grouped by loan"""
    # Get all documents
    result = await db.execute(select(Document))
    documents = result.scalars().all()
    
    loans = []
    for doc in documents:
        # Get clause count
        clause_result = await db.execute(
            select(func.count(ESGClause.id)).where(ESGClause.document_id == doc.id)
        )
        clause_count = clause_result.scalar()
        
        # Get compliance summary for this document's obligations
        clauses_result = await db.execute(
            select(ESGClause.id).where(ESGClause.document_id == doc.id)
        )
        clause_ids = [c for c in clauses_result.scalars().all()]
        
        compliant = 0
        non_compliant = 0
        pending = 0
        
        if clause_ids:
            obl_result = await db.execute(
                select(Obligation).where(Obligation.clause_id.in_(clause_ids))
            )
            obligations = obl_result.scalars().all()
            
            for obl in obligations:
                if obl.compliance_status == ComplianceStatus.COMPLIANT:
                    compliant += 1
                elif obl.compliance_status == ComplianceStatus.NON_COMPLIANT:
                    non_compliant += 1
                else:
                    pending += 1
        
        loans.append({
            "document_id": doc.id,
            "filename": doc.filename,
            "loan_id": doc.loan_id or "Not specified",
            "borrower": doc.borrower or "Not specified",
            "processed": doc.processed,
            "clause_count": clause_count,
            "compliance": {
                "compliant": compliant,
                "non_compliant": non_compliant,
                "pending": pending
            }
        })
    
    return {"loans": loans, "total": len(loans)}


@router.get("/risk-summary")
async def get_risk_summary(
    db: AsyncSession = Depends(get_db)
):
    """Get risk summary for portfolio reporting"""
    # Get non-compliant obligations with details
    result = await db.execute(
        select(Obligation).where(Obligation.compliance_status == ComplianceStatus.NON_COMPLIANT)
    )
    non_compliant = result.scalars().all()
    
    risk_items = []
    for obl in non_compliant:
        clause_result = await db.execute(
            select(ESGClause).where(ESGClause.id == obl.clause_id)
        )
        clause = clause_result.scalar_one_or_none()
        
        if clause:
            doc_result = await db.execute(
                select(Document).where(Document.id == clause.document_id)
            )
            doc = doc_result.scalar_one_or_none()
            
            risk_items.append({
                "obligation_id": obl.id,
                "loan_id": doc.loan_id if doc else None,
                "borrower": doc.borrower if doc else None,
                "category": clause.category.value,
                "kpi": obl.kpi,
                "target": obl.target_value,
                "penalty": obl.penalty
            })
    
    return {
        "risk_items": risk_items,
        "total_at_risk": len(risk_items)
    }
