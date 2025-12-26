# GreenLedger API Documentation

## Base URL

```
http://localhost:8000/api
```

## Authentication

Currently no authentication required (designed for local desktop use).

---

## Endpoints

### Health Check

#### `GET /health`

Check if the API is running.

**Response:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "database": "connected"
}
```

---

### Documents

#### `POST /documents/upload`

Upload a PDF loan agreement for ESG extraction.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `file` (required): PDF file
  - `loan_id` (optional): Loan identifier
  - `borrower` (optional): Borrower name

**Response:**
```json
{
  "id": 1,
  "filename": "loan_agreement.pdf",
  "loan_id": "LOAN-2024-001",
  "borrower": "Acme Corporation",
  "upload_date": "2024-12-26T23:00:00",
  "status": "processing"
}
```

---

#### `GET /documents/`

List all uploaded documents.

**Query Parameters:**
- `skip` (int): Pagination offset (default: 0)
- `limit` (int): Max results (default: 100)

**Response:**
```json
{
  "documents": [
    {
      "id": 1,
      "filename": "loan_agreement.pdf",
      "loan_id": "LOAN-2024-001",
      "borrower": "Acme Corporation",
      "upload_date": "2024-12-26T23:00:00",
      "processed": true,
      "page_count": 15,
      "clause_count": 8
    }
  ],
  "total": 1
}
```

---

#### `GET /documents/{document_id}`

Get details for a specific document.

**Response:**
```json
{
  "id": 1,
  "filename": "loan_agreement.pdf",
  "loan_id": "LOAN-2024-001",
  "borrower": "Acme Corporation",
  "upload_date": "2024-12-26T23:00:00",
  "processed": true,
  "page_count": 15,
  "clauses": [...]
}
```

---

#### `DELETE /documents/{document_id}`

Delete a document and all associated data.

**Response:**
```json
{
  "status": "deleted",
  "document_id": 1
}
```

---

### ESG Clauses

#### `GET /clauses/`

List extracted ESG clauses with filtering.

**Query Parameters:**
- `document_id` (int): Filter by document
- `category` (string): Environmental, Social, Governance
- `review_status` (string): APPROVED, REQUIRES_REVIEW, REJECTED
- `min_confidence` (float): Minimum confidence score (0-1)

**Response:**
```json
{
  "clauses": [
    {
      "id": 1,
      "document_id": 1,
      "category": "Environmental",
      "text": "The Borrower shall reduce Scope 1 emissions by 30% by 2027...",
      "page_number": 5,
      "confidence": 0.92,
      "review_status": "APPROVED",
      "document_filename": "loan_agreement.pdf"
    }
  ],
  "total": 8,
  "by_category": {
    "Environmental": 4,
    "Social": 2,
    "Governance": 2
  }
}
```

---

#### `PATCH /clauses/{clause_id}/review`

Approve or reject an extracted clause.

**Request:**
```json
{
  "review_status": "APPROVED"
}
```

**Response:**
```json
{
  "id": 1,
  "review_status": "APPROVED",
  "updated_at": "2024-12-26T23:30:00"
}
```

---

### RAG Chat

#### `POST /chat/query`

Ask a question about your loan documents.

**Request:**
```json
{
  "question": "What are the carbon emission reduction targets?",
  "loan_id": "LOAN-2024-001",
  "category": "Environmental"
}
```

**Response:**
```json
{
  "answer": "Based on the loan agreement, the Borrower is required to reduce Scope 1 and Scope 2 greenhouse gas emissions by at least 30% by December 31, 2027, measured against the 2023 baseline of 60,000 tonnes CO2 equivalent. [Source: loan_agreement.pdf, Page 5]",
  "sources": [
    {
      "document": "loan_agreement.pdf",
      "page": 5,
      "text": "The Borrower shall reduce its Scope 1 and Scope 2 greenhouse gas emissions by at least 30%...",
      "relevance_score": 0.94
    }
  ],
  "is_refusal": false
}
```

**Refusal Response (when no relevant context):**
```json
{
  "answer": "INSUFFICIENT DATA — CANNOT ANSWER. The provided documents do not contain information about biodiversity commitments.",
  "sources": [],
  "is_refusal": true
}
```

---

### Compliance

#### `GET /compliance/obligations`

List all ESG obligations with compliance status.

**Query Parameters:**
- `loan_id` (string): Filter by loan
- `status` (string): COMPLIANT, NON_COMPLIANT, DATA_MISSING

**Response:**
```json
{
  "obligations": [
    {
      "id": 1,
      "clause_id": 1,
      "obligation_type": "target",
      "kpi": "Carbon Emissions Reduction",
      "target_value": "30%",
      "deadline": "2027-12-31",
      "compliance_status": "DATA_MISSING",
      "document_filename": "loan_agreement.pdf",
      "category": "Environmental"
    }
  ],
  "total": 5,
  "compliant_count": 1,
  "non_compliant_count": 0,
  "pending_count": 4
}
```

---

#### `POST /compliance/metrics`

Upload a single ESG metric.

**Request:**
```json
{
  "obligation_id": 1,
  "metric_name": "Carbon Emissions",
  "reported_value": "45000",
  "report_date": "2024-06-30"
}
```

**Response:**
```json
{
  "id": 1,
  "obligation_id": 1,
  "metric_name": "Carbon Emissions",
  "reported_value": "45000",
  "report_date": "2024-06-30",
  "upload_date": "2024-12-26T23:45:00"
}
```

---

#### `POST /compliance/metrics/csv`

Bulk upload metrics from CSV.

**Request:**
- Content-Type: `multipart/form-data`
- Body: CSV file with columns: `obligation_id, metric_name, reported_value, report_date`

**Response:**
```json
{
  "status": "completed",
  "metrics_created": 6,
  "errors": []
}
```

---

#### `GET /compliance/alerts`

List compliance alerts.

**Query Parameters:**
- `include_resolved` (bool): Include resolved alerts (default: false)

**Response:**
```json
{
  "alerts": [
    {
      "id": 1,
      "obligation_id": 1,
      "alert_type": "deadline",
      "message": "ESG deadline in 30 days: Carbon Emissions Reduction",
      "due_date": "2025-01-25",
      "is_resolved": false,
      "created_date": "2024-12-26T23:00:00"
    }
  ],
  "total": 1
}
```

---

### Portfolio

#### `GET /portfolio/summary`

Get overall ESG portfolio statistics.

**Response:**
```json
{
  "documents": {
    "total": 5,
    "processed": 5,
    "pending": 0
  },
  "clauses": {
    "total": 25,
    "environmental": 12,
    "social": 8,
    "governance": 5
  },
  "compliance": {
    "compliant": 8,
    "non_compliant": 2,
    "pending": 15,
    "compliance_rate": 80
  },
  "alerts": {
    "active": 3
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "detail": "Error message describing what went wrong"
}
```

### Common Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (invalid input) |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## Interactive API Documentation

When the server is running, visit:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## Test Results

### Test Date: 2025-12-27

### Document Upload Test

**File:** `Loan_CompanyName_SEC.pdf`

| Test | Status | Details |
|------|--------|---------|
| Upload via Swagger UI | ✅ PASSED | Document ID=1 assigned |
| PDF Text Extraction | ✅ PASSED | PyMuPDF extracted all pages |
| Document Chunking | ✅ PASSED | 122 chunks created |
| Vector Store | ✅ PASSED | Chunks embedded in ChromaDB |
| ESG Clause Extraction | ⚠️ 0 FOUND | SEC doc lacks ESG keywords |

**Upload Response:**
```json
{
  "id": 1,
  "filename": "Loan_CompanyName_SEC.pdf",
  "loan_id": "LOAN-2024-SEC-001",
  "borrower": "Sample Company SEC",
  "upload_date": "2025-12-26T18:41:11.869431",
  "processed": true,
  "page_count": 33,
  "clause_count": 0
}
```

### RAG Anti-Hallucination Test

| Test | Status | Details |
|------|--------|---------|
| Query with no context | ✅ PASSED | Returns "INSUFFICIENT DATA" |
| Source citations | ✅ WORKING | Mandatory citation system active |
| Refusal on ambiguity | ✅ WORKING | Won't hallucinate |

**Refusal Response (expected behavior):**
```json
{
  "answer": "INSUFFICIENT DATA — CANNOT ANSWER",
  "sources": [],
  "is_refusal": true
}
```

### API Endpoints Verified

| Endpoint | Status |
|----------|--------|
| `GET /api/documents/` | ✅ |
| `GET /api/documents/{id}` | ✅ |
| `POST /api/documents/upload` | ✅ |
| `POST /api/documents/{id}/reprocess` | ✅ |
| `GET /api/clauses/` | ✅ |
| `GET /api/clauses/stats/summary` | ✅ |
| `POST /api/chat/query` | ✅ |
| `GET /api/chat/examples` | ✅ |
| `GET /api/compliance/alerts` | ✅ |
| `GET /api/portfolio/summary` | ✅ |

### Notes

1. **ESG Extraction**: Works on documents containing ESG keywords (carbon, emissions, sustainability, etc.). Standard financial SEC documents may not trigger extraction.

2. **RAG System**: Correctly refuses to answer when no relevant context is found (anti-hallucination working as designed).

3. **Performance**: 33-page PDF chunked into 122 chunks in ~30 seconds.

