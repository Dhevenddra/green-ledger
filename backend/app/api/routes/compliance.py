"""
Compliance and Metrics API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from datetime import datetime
import pandas as pd
import io

from app.api.deps import get_db
from app.db.models import Obligation, Metric, Alert, ESGClause, Document, ComplianceStatus
from app.models.obligation import (
    ObligationResponse, ObligationListResponse, ObligationCreate,
    MetricUpload, MetricResponse, ComplianceStatusEnum
)
from app.core.tracking.compliance import calculate_compliance

router = APIRouter()


@router.post("/obligations", response_model=ObligationResponse)
async def create_obligation(
    obligation: ObligationCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Create an ESG Obligation from an approved clause.
    
    This is the human-in-the-loop step that operationalizes extracted clauses.
    The obligation tracks KPI, target, deadline, and compliance status.
    """
    # Verify clause exists and is approved
    result = await db.execute(
        select(ESGClause).where(ESGClause.id == obligation.clause_id)
    )
    clause = result.scalar_one_or_none()
    
    if not clause:
        raise HTTPException(status_code=404, detail="Clause not found")
    
    # Check if obligation already exists for this clause
    existing = await db.execute(
        select(Obligation).where(Obligation.clause_id == obligation.clause_id)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Obligation already exists for this clause")
    
    # Get document info
    doc_result = await db.execute(
        select(Document).where(Document.id == clause.document_id)
    )
    doc = doc_result.scalar_one_or_none()
    
    # Create obligation
    new_obligation = Obligation(
        clause_id=obligation.clause_id,
        obligation_type=obligation.obligation_type or "target",
        kpi=obligation.kpi,
        target_value=obligation.target_value,
        deadline=obligation.deadline,
        frequency=obligation.frequency,
        penalty=obligation.penalty,
        compliance_status=ComplianceStatus.PENDING
    )
    
    db.add(new_obligation)
    await db.commit()
    await db.refresh(new_obligation)
    
    return ObligationResponse(
        id=new_obligation.id,
        clause_id=new_obligation.clause_id,
        obligation_type=new_obligation.obligation_type,
        kpi=new_obligation.kpi,
        target_value=new_obligation.target_value,
        deadline=new_obligation.deadline,
        frequency=new_obligation.frequency,
        penalty=new_obligation.penalty,
        compliance_status=ComplianceStatusEnum(new_obligation.compliance_status.value),
        clause_text=clause.text,
        document_filename=doc.filename if doc else None,
        category=clause.category.value
    )


@router.get("/obligations", response_model=ObligationListResponse)
async def list_obligations(
    loan_id: str = None,
    status: ComplianceStatusEnum = None,
    db: AsyncSession = Depends(get_db)
):
    """List all ESG obligations with compliance status"""
    query = select(Obligation)
    
    if status:
        query = query.where(Obligation.compliance_status == ComplianceStatus(status.value))
    
    result = await db.execute(query)
    obligations = result.scalars().all()
    
    # Filter by loan_id if specified
    obligations_response = []
    compliant_count = 0
    non_compliant_count = 0
    pending_count = 0
    
    for obl in obligations:
        # Get clause and document info
        clause_result = await db.execute(
            select(ESGClause).where(ESGClause.id == obl.clause_id)
        )
        clause = clause_result.scalar_one_or_none()
        
        if clause:
            doc_result = await db.execute(
                select(Document).where(Document.id == clause.document_id)
            )
            doc = doc_result.scalar_one_or_none()
            
            # Filter by loan_id if specified
            if loan_id and doc and doc.loan_id != loan_id:
                continue
            
            obligations_response.append(ObligationResponse(
                id=obl.id,
                clause_id=obl.clause_id,
                obligation_type=obl.obligation_type,
                kpi=obl.kpi,
                target_value=obl.target_value,
                deadline=obl.deadline,
                frequency=obl.frequency,
                penalty=obl.penalty,
                compliance_status=ComplianceStatusEnum(obl.compliance_status.value),
                clause_text=clause.text if clause else None,
                document_filename=doc.filename if doc else None,
                category=clause.category.value if clause else None
            ))
            
            # Count by status
            if obl.compliance_status == ComplianceStatus.COMPLIANT:
                compliant_count += 1
            elif obl.compliance_status == ComplianceStatus.NON_COMPLIANT:
                non_compliant_count += 1
            else:
                pending_count += 1
    
    return ObligationListResponse(
        obligations=obligations_response,
        total=len(obligations_response),
        compliant_count=compliant_count,
        non_compliant_count=non_compliant_count,
        pending_count=pending_count
    )


@router.post("/metrics", response_model=MetricResponse)
async def upload_metric(
    metric: MetricUpload,
    db: AsyncSession = Depends(get_db)
):
    """
    Upload a reported ESG metric for compliance checking.
    
    This triggers compliance recalculation for the associated obligation.
    """
    # Verify obligation exists
    result = await db.execute(
        select(Obligation).where(Obligation.id == metric.obligation_id)
    )
    obligation = result.scalar_one_or_none()
    
    if not obligation:
        raise HTTPException(status_code=404, detail="Obligation not found")
    
    # Create metric record
    new_metric = Metric(
        obligation_id=metric.obligation_id,
        metric_name=metric.metric_name,
        reported_value=metric.reported_value,
        report_date=metric.report_date,
        source=metric.source
    )
    db.add(new_metric)
    await db.commit()
    await db.refresh(new_metric)
    
    # Recalculate compliance
    await calculate_compliance(obligation.id, db)
    
    return MetricResponse(
        id=new_metric.id,
        obligation_id=new_metric.obligation_id,
        metric_name=new_metric.metric_name,
        reported_value=new_metric.reported_value,
        report_date=new_metric.report_date,
        source=new_metric.source,
        upload_date=new_metric.upload_date
    )


@router.post("/metrics/csv")
async def upload_metrics_csv(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Bulk upload ESG metrics from CSV file.
    
    Expected CSV format:
    obligation_id, metric_name, reported_value, report_date
    """
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")
    
    # Read CSV
    contents = await file.read()
    df = pd.read_csv(io.BytesIO(contents))
    
    required_columns = ['obligation_id', 'metric_name', 'reported_value', 'report_date']
    if not all(col in df.columns for col in required_columns):
        raise HTTPException(
            status_code=400, 
            detail=f"CSV must contain columns: {required_columns}"
        )
    
    # Process each row
    created_count = 0
    errors = []
    
    for idx, row in df.iterrows():
        try:
            # Verify obligation exists
            result = await db.execute(
                select(Obligation).where(Obligation.id == int(row['obligation_id']))
            )
            obligation = result.scalar_one_or_none()
            
            if not obligation:
                errors.append(f"Row {idx}: Obligation {row['obligation_id']} not found")
                continue
            
            # Create metric
            new_metric = Metric(
                obligation_id=int(row['obligation_id']),
                metric_name=str(row['metric_name']),
                reported_value=str(row['reported_value']),
                report_date=pd.to_datetime(row['report_date']),
                source=file.filename
            )
            db.add(new_metric)
            created_count += 1
            
            # Calculate compliance
            await calculate_compliance(obligation.id, db)
            
        except Exception as e:
            errors.append(f"Row {idx}: {str(e)}")
    
    await db.commit()
    
    return {
        "status": "completed",
        "metrics_created": created_count,
        "errors": errors
    }


@router.get("/alerts")
async def list_alerts(
    include_resolved: bool = False,
    db: AsyncSession = Depends(get_db)
):
    """List compliance alerts and deadline reminders"""
    query = select(Alert)
    if not include_resolved:
        query = query.where(Alert.is_resolved == False)
    
    result = await db.execute(query)
    alerts = result.scalars().all()
    
    alerts_response = []
    for alert in alerts:
        # Get obligation info
        obl_result = await db.execute(
            select(Obligation).where(Obligation.id == alert.obligation_id)
        )
        obl = obl_result.scalar_one_or_none()
        
        alerts_response.append({
            "id": alert.id,
            "obligation_id": alert.obligation_id,
            "alert_type": alert.alert_type,
            "message": alert.message,
            "due_date": alert.due_date.isoformat() if alert.due_date else None,
            "is_resolved": alert.is_resolved,
            "created_date": alert.created_date.isoformat(),
            "obligation_kpi": obl.kpi if obl else None
        })
    
    return {"alerts": alerts_response, "total": len(alerts_response)}


@router.patch("/alerts/{alert_id}/resolve")
async def resolve_alert(
    alert_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Mark an alert as resolved"""
    result = await db.execute(
        select(Alert).where(Alert.id == alert_id)
    )
    alert = result.scalar_one_or_none()
    
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    alert.is_resolved = True
    await db.commit()
    
    return {"status": "resolved", "alert_id": alert_id}
