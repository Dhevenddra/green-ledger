"""
SQLAlchemy Database Models
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Enum, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from app.db.database import Base


class ESGCategory(str, enum.Enum):
    ENVIRONMENTAL = "Environmental"
    SOCIAL = "Social"
    GOVERNANCE = "Governance"


class ComplianceStatus(str, enum.Enum):
    COMPLIANT = "COMPLIANT"
    NON_COMPLIANT = "NON_COMPLIANT"
    DATA_MISSING = "DATA_MISSING"
    PENDING = "PENDING"


class ReviewStatus(str, enum.Enum):
    APPROVED = "APPROVED"
    REQUIRES_REVIEW = "REQUIRES_REVIEW"
    REJECTED = "REJECTED"


class Document(Base):
    """Uploaded loan documents"""
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    filepath = Column(String(500), nullable=False)
    loan_id = Column(String(100), index=True)
    borrower = Column(String(255))
    upload_date = Column(DateTime, default=datetime.utcnow)
    processed = Column(Boolean, default=False)
    page_count = Column(Integer, default=0)
    
    # Relationships
    clauses = relationship("ESGClause", back_populates="document", cascade="all, delete-orphan")
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")


class DocumentChunk(Base):
    """Text chunks extracted from documents"""
    __tablename__ = "document_chunks"
    
    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    page_number = Column(Integer, nullable=False)
    text = Column(Text, nullable=False)
    embedding_id = Column(String(100))  # Reference to ChromaDB
    
    # Relationships
    document = relationship("Document", back_populates="chunks")


class ESGClause(Base):
    """Extracted ESG clauses from documents"""
    __tablename__ = "esg_clauses"
    
    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    category = Column(Enum(ESGCategory), nullable=False)
    text = Column(Text, nullable=False)  # Verbatim quote
    page_number = Column(Integer, nullable=False)
    confidence = Column(Float, nullable=False)
    review_status = Column(Enum(ReviewStatus), default=ReviewStatus.REQUIRES_REVIEW)
    extraction_date = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    document = relationship("Document", back_populates="clauses")
    obligations = relationship("Obligation", back_populates="clause", cascade="all, delete-orphan")


class Obligation(Base):
    """ESG obligations extracted from clauses"""
    __tablename__ = "obligations"
    
    id = Column(Integer, primary_key=True, index=True)
    clause_id = Column(Integer, ForeignKey("esg_clauses.id"), nullable=False)
    obligation_type = Column(String(50))  # target, reporting, restriction, general
    kpi = Column(String(255))  # Specific metric if stated
    target_value = Column(String(255))  # Target value if specified
    deadline = Column(DateTime)
    frequency = Column(String(100))  # Reporting frequency
    penalty = Column(Text)  # Penalty/margin ratchet
    compliance_status = Column(Enum(ComplianceStatus), default=ComplianceStatus.PENDING)
    
    # Relationships
    clause = relationship("ESGClause", back_populates="obligations")
    metrics = relationship("Metric", back_populates="obligation", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="obligation", cascade="all, delete-orphan")


class Metric(Base):
    """User-uploaded ESG metrics for compliance checking"""
    __tablename__ = "metrics"
    
    id = Column(Integer, primary_key=True, index=True)
    obligation_id = Column(Integer, ForeignKey("obligations.id"), nullable=False)
    metric_name = Column(String(255), nullable=False)
    reported_value = Column(String(255), nullable=False)
    report_date = Column(DateTime, nullable=False)
    source = Column(String(255))  # CSV filename or manual entry
    upload_date = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    obligation = relationship("Obligation", back_populates="metrics")


class Alert(Base):
    """Compliance alerts and deadline reminders"""
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    obligation_id = Column(Integer, ForeignKey("obligations.id"), nullable=False)
    alert_type = Column(String(50), nullable=False)  # deadline, breach, missing_report
    message = Column(Text, nullable=False)
    due_date = Column(DateTime)
    is_resolved = Column(Boolean, default=False)
    created_date = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    obligation = relationship("Obligation", back_populates="alerts")
