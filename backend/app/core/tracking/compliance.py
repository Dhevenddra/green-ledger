"""
Compliance Engine

Deterministic compliance calculation - NO LLM, NO guessing.
Compares reported metrics against obligations.
"""
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
import logging

from app.db.models import Obligation, Metric, Alert, ComplianceStatus

logger = logging.getLogger(__name__)


async def calculate_compliance(
    obligation_id: int,
    db: AsyncSession
) -> ComplianceStatus:
    """
    Calculate compliance status for an obligation.
    
    THIS IS DETERMINISTIC - no LLM, no inference.
    
    Rules:
    1. If no metrics uploaded → DATA_MISSING
    2. Compare latest metric against target
    3. Return COMPLIANT/NON_COMPLIANT based on comparison
    
    Args:
        obligation_id: ID of obligation to check
        db: Database session
        
    Returns:
        ComplianceStatus enum value
    """
    # Get obligation
    result = await db.execute(
        select(Obligation).where(Obligation.id == obligation_id)
    )
    obligation = result.scalar_one_or_none()
    
    if not obligation:
        logger.warning(f"Obligation {obligation_id} not found")
        return ComplianceStatus.DATA_MISSING
    
    # Get latest metric
    metrics_result = await db.execute(
        select(Metric)
        .where(Metric.obligation_id == obligation_id)
        .order_by(Metric.report_date.desc())
    )
    latest_metric = metrics_result.scalars().first()
    
    if not latest_metric:
        # No metrics uploaded
        obligation.compliance_status = ComplianceStatus.DATA_MISSING
        await create_alert_if_needed(
            obligation.id,
            "missing_report",
            f"No ESG metrics reported for KPI: {obligation.kpi or 'Unspecified'}",
            db
        )
        await db.commit()
        return ComplianceStatus.DATA_MISSING
    
    # Compare metric against target
    if not obligation.target_value:
        # No target specified in obligation
        obligation.compliance_status = ComplianceStatus.DATA_MISSING
        await db.commit()
        return ComplianceStatus.DATA_MISSING
    
    # Attempt numeric comparison
    status = compare_values(
        reported=latest_metric.reported_value,
        target=obligation.target_value,
        obligation_type=obligation.obligation_type
    )
    
    obligation.compliance_status = status
    
    # Create alert if non-compliant
    if status == ComplianceStatus.NON_COMPLIANT:
        await create_alert_if_needed(
            obligation.id,
            "breach",
            f"ESG target not met. Required: {obligation.target_value}, Reported: {latest_metric.reported_value}",
            db
        )
    
    await db.commit()
    return status


def compare_values(
    reported: str,
    target: str,
    obligation_type: Optional[str]
) -> ComplianceStatus:
    """
    Compare reported value against target.
    
    This is deterministic comparison logic.
    """
    try:
        # Try numeric comparison
        reported_num = extract_number(reported)
        target_num = extract_number(target)
        
        if reported_num is None or target_num is None:
            # Can't compare non-numeric values deterministically
            return ComplianceStatus.DATA_MISSING
        
        # For reduction targets (e.g., "reduce by 20%")
        if obligation_type == "target" and "reduce" in target.lower():
            # Lower is better
            if reported_num <= target_num:
                return ComplianceStatus.COMPLIANT
            else:
                return ComplianceStatus.NON_COMPLIANT
        
        # Default: higher or equal is compliant
        if reported_num >= target_num:
            return ComplianceStatus.COMPLIANT
        else:
            return ComplianceStatus.NON_COMPLIANT
            
    except Exception as e:
        logger.error(f"Comparison error: {e}")
        return ComplianceStatus.DATA_MISSING


def extract_number(value: str) -> Optional[float]:
    """Extract numeric value from string"""
    import re
    
    if not value:
        return None
    
    # Remove common units and symbols
    cleaned = re.sub(r'[%$€£,\s]', '', str(value))
    
    # Find first number
    match = re.search(r'-?\d+\.?\d*', cleaned)
    if match:
        return float(match.group())
    
    return None


async def create_alert_if_needed(
    obligation_id: int,
    alert_type: str,
    message: str,
    db: AsyncSession,
    due_date: datetime = None
):
    """Create alert if one doesn't already exist"""
    # Check for existing unresolved alert
    result = await db.execute(
        select(Alert).where(
            Alert.obligation_id == obligation_id,
            Alert.alert_type == alert_type,
            Alert.is_resolved == False
        )
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        return  # Alert already exists
    
    # Create new alert
    alert = Alert(
        obligation_id=obligation_id,
        alert_type=alert_type,
        message=message,
        due_date=due_date
    )
    db.add(alert)


async def check_deadlines(db: AsyncSession):
    """
    Check all obligations for upcoming deadlines.
    
    Creates alerts for obligations with deadlines in the next 30 days.
    """
    from datetime import timedelta
    
    now = datetime.utcnow()
    threshold = now + timedelta(days=30)
    
    result = await db.execute(
        select(Obligation).where(
            Obligation.deadline != None,
            Obligation.deadline <= threshold,
            Obligation.deadline >= now
        )
    )
    upcoming = result.scalars().all()
    
    for obl in upcoming:
        days_left = (obl.deadline - now).days
        await create_alert_if_needed(
            obl.id,
            "deadline",
            f"ESG deadline in {days_left} days: {obl.kpi or 'Unspecified KPI'}",
            db,
            due_date=obl.deadline
        )
    
    await db.commit()
    return len(upcoming)


async def recalculate_all_compliance(db: AsyncSession):
    """Recalculate compliance for all obligations"""
    result = await db.execute(select(Obligation))
    obligations = result.scalars().all()
    
    for obl in obligations:
        await calculate_compliance(obl.id, db)
    
    return len(obligations)
