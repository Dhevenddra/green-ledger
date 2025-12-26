"""
Pydantic Schemas for Obligations
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from enum import Enum


class ComplianceStatusEnum(str, Enum):
    COMPLIANT = "COMPLIANT"
    NON_COMPLIANT = "NON_COMPLIANT"
    DATA_MISSING = "DATA_MISSING"
    PENDING = "PENDING"


class ObligationBase(BaseModel):
    """Base obligation schema"""
    obligation_type: Optional[str] = None
    kpi: Optional[str] = None
    target_value: Optional[str] = None
    deadline: Optional[datetime] = None
    frequency: Optional[str] = None
    penalty: Optional[str] = None


class ObligationCreate(ObligationBase):
    """Schema for creating an obligation"""
    clause_id: int


class ObligationResponse(ObligationBase):
    """Schema for obligation response"""
    id: int
    clause_id: int
    compliance_status: ComplianceStatusEnum
    clause_text: Optional[str] = None
    document_filename: Optional[str] = None
    category: Optional[str] = None
    
    class Config:
        from_attributes = True


class ObligationListResponse(BaseModel):
    """Schema for listing obligations"""
    obligations: List[ObligationResponse]
    total: int
    compliant_count: int
    non_compliant_count: int
    pending_count: int


class MetricUpload(BaseModel):
    """Schema for uploading a metric"""
    obligation_id: int
    metric_name: str
    reported_value: str
    report_date: datetime
    source: Optional[str] = "manual"


class MetricResponse(BaseModel):
    """Schema for metric response"""
    id: int
    obligation_id: int
    metric_name: str
    reported_value: str
    report_date: datetime
    source: str
    upload_date: datetime
    
    class Config:
        from_attributes = True
