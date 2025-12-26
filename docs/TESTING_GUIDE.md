# GreenLedger Complete API Testing Guide

This guide provides step-by-step instructions for testing every API endpoint in GreenLedger.

---

## Prerequisites

### 1. Start the Backend Server
```powershell
cd backend
.\venv\Scripts\activate
python run.py
```
Server runs at: **http://localhost:8000**

### 2. Ensure Ollama is Running
```powershell
# In separate terminal
ollama serve
```

### 3. Check Available LLM Models
```powershell
Invoke-RestMethod -Uri "http://localhost:11434/api/tags" | Select-Object -ExpandProperty models | Select-Object name
```
Expected: `llama3.2:latest` (or configure in `backend/app/config.py`)

---

## Testing Tools

### Option 1: Swagger UI (Recommended for Manual Testing)
- Open: http://localhost:8000/docs
- Click endpoint → "Try it out" → Fill parameters → "Execute"

### Option 2: PowerShell Commands
```powershell
# GET request
Invoke-RestMethod -Uri "http://localhost:8000/api/endpoint" -Method Get

# POST request with JSON body
$body = @{key='value'} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8000/api/endpoint" -Method Post -Body $body -ContentType "application/json"
```

---

## API Tests by Category

## 1. Document Management

### 1.1 Upload Document

**Endpoint:** `POST /api/documents/upload`

**Input:**
- File: PDF document (multipart/form-data)
- loan_id: Loan identifier (optional)
- borrower: Borrower name (optional)

**PowerShell Test:**
```powershell
# Upload via Swagger UI - file picker handles upload
# Or use curl in Git Bash:
curl -X POST http://localhost:8000/api/documents/upload \
  -F "file=@sample.pdf" \
  -F "loan_id=LOAN-2024-001" \
  -F "borrower=Acme Corp"
```

**Expected Response (200 OK):**
```json
{
  "id": 1,
  "filename": "sample.pdf",
  "loan_id": "LOAN-2024-001",
  "borrower": "Acme Corp",
  "upload_date": "2025-12-27T00:00:00",
  "processed": false,
  "page_count": 0,
  "clause_count": 0
}
```

**Success Criteria:**
- ✅ Document ID assigned
- ✅ File saved to `backend/data/documents/`
- ✅ Processing starts automatically

---

### 1.2 List Documents

**Endpoint:** `GET /api/documents/`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/documents/" | ConvertTo-Json -Depth 5
```

**Expected Response:**
```json
{
  "documents": [
    {
      "id": 1,
      "filename": "SYNTHETIC TEST DOCUMENT.pdf",
      "loan_id": "LOAN-SYNTH-001",
      "borrower": "Synthetic Corp",
      "processed": true,
      "page_count": 6,
      "clause_count": 3
    }
  ],
  "total": 1
}
```

---

### 1.3 Get Document Details

**Endpoint:** `GET /api/documents/{document_id}`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/documents/3" | ConvertTo-Json
```

**Expected Response:**
```json
{
  "id": 3,
  "filename": "SYNTHETIC TEST DOCUMENT — FOR DEMONSTRATION ONLY.pdf",
  "loan_id": "LOAN-SYNTH-001",
  "borrower": "Synthetic Corp",
  "processed": true,
  "page_count": 6,
  "clause_count": 3
}
```

---

### 1.4 Reprocess Document

**Endpoint:** `POST /api/documents/{document_id}/reprocess`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/documents/3/reprocess" -Method Post
```

**Expected Response:**
```json
{
  "status": "reprocessing",
  "document_id": 3
}
```

---

### 1.5 Delete Document

**Endpoint:** `DELETE /api/documents/{document_id}`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/documents/1" -Method Delete
```

**Expected Response:**
```json
{
  "status": "deleted",
  "document_id": 1
}
```

---

## 2. ESG Clauses

### 2.1 List Clauses

**Endpoint:** `GET /api/clauses/`

**Query Parameters:**
- `document_id` (optional): Filter by document
- `category` (optional): ENVIRONMENTAL, SOCIAL, GOVERNANCE
- `review_status` (optional): APPROVED, REQUIRES_REVIEW, REJECTED

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/clauses/" | ConvertTo-Json -Depth 5
```

**Expected Response:**
```json
{
  "clauses": [
    {
      "id": 1,
      "document_id": 3,
      "category": "ENVIRONMENTAL",
      "text": "The Borrower shall reduce emissions by 30%...",
      "page_number": 3,
      "confidence": 0.85,
      "review_status": "REQUIRES_REVIEW"
    }
  ],
  "total": 3,
  "requires_review_count": 3
}
```

---

### 2.2 Get Clause Statistics

**Endpoint:** `GET /api/clauses/stats/summary`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/clauses/stats/summary" | ConvertTo-Json
```

**Expected Response:**
```json
{
  "total": 3,
  "by_category": {
    "ENVIRONMENTAL": 2,
    "SOCIAL": 1,
    "GOVERNANCE": 0
  },
  "by_status": {
    "APPROVED": 0,
    "REQUIRES_REVIEW": 3,
    "REJECTED": 0
  }
}
```

---

### 2.3 Review Clause

**Endpoint:** `PATCH /api/clauses/{clause_id}/review`

**PowerShell Test:**
```powershell
$body = @{review_status='APPROVED'} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8000/api/clauses/1/review" -Method Patch -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "id": 1,
  "review_status": "APPROVED",
  "updated_at": "2025-12-27T00:00:00"
}
```

---

## 3. RAG Chat (Question Answering)

### 3.1 Ask Question

**Endpoint:** `POST /api/chat/query`

**PowerShell Test:**
```powershell
$body = @{question='What are the carbon emission reduction targets?'} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8000/api/chat/query" -Method Post -Body $body -ContentType "application/json" -TimeoutSec 120 | ConvertTo-Json -Depth 5
```

---

### SUCCESSFUL ANSWER EXAMPLE

**Question:** "What are the carbon emission reduction targets?"

**Response:**
```json
{
  "answer": "The Borrower shall reduce its Scope 1 and Scope 2 greenhouse gas emissions by at least thirty percent (30%) by December 31, 2027, measured against a 2023 baseline, in accordance with the GHG Protocol.\n\n[Source: Synthetic Test Document — FOR DEMONSTRATION ONLY.pdf, Page 3]",
  "sources": [
    {
      "document": "SYNTHETIC TEST DOCUMENT — FOR DEMONSTRATION ONLY.pdf",
      "page": 3,
      "text": "2. ENVIRONMENTAL OBLIGATIONS...",
      "relevance_score": 0.48
    }
  ],
  "is_refusal": false
}
```

**Success Criteria:**
- ✅ Answer contains specific target (30% by 2027)
- ✅ Citation with [Source: filename, Page X]
- ✅ is_refusal = false

---

### SUCCESSFUL PENALTY ANSWER EXAMPLE

**Question:** "Is there a penalty for missing ESG targets?"

**Response:**
```json
{
  "answer": "The provided documents mention margin ratchet adjustments as a consequence for missing ESG targets. In the event the Borrower fails to meet the emissions reduction target, the applicable interest margin shall increase...\n\n[Source: Synthetic Test Document — FOR DEMONSTRATION ONLY.pdf, Page 4]",
  "sources": [
    {
      "document": "SYNTHETIC TEST DOCUMENT — FOR DEMONSTRATION ONLY.pdf",
      "page": 4,
      "text": "3. SUSTAINABILITY-RELATED ADJUSTMENTS...",
      "relevance_score": 0.53
    }
  ],
  "is_refusal": false
}
```

---

### CORRECT REFUSAL EXAMPLE

**Question:** "Does the loan include biodiversity commitments?"

**Response:**
```json
{
  "answer": "INSUFFICIENT DATA — CANNOT ANSWER. The provided documents do not contain any information regarding biodiversity commitments.",
  "sources": [],
  "is_refusal": true
}
```

**Success Criteria:**
- ✅ is_refusal = true
- ✅ Answer begins with "INSUFFICIENT DATA"
- ✅ No hallucinated content

---

### 3.2 Get Example Questions

**Endpoint:** `GET /api/chat/examples`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/chat/examples" | ConvertTo-Json
```

**Expected Response:**
```json
{
  "examples": [
    "What are the carbon emission targets?",
    "What ESG obligations exist in loan LOAN-2024-001?",
    "Are there any governance-related clauses?"
  ]
}
```

---

## 4. Compliance

### 4.1 List Obligations

**Endpoint:** `GET /api/compliance/obligations`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/compliance/obligations" | ConvertTo-Json -Depth 5
```

---

### 4.2 Upload Metrics (Single)

**Endpoint:** `POST /api/compliance/metrics`

**PowerShell Test:**
```powershell
$body = @{
  obligation_id = 1
  metric_name = "Carbon Emissions"
  reported_value = "45000"
  report_date = "2024-06-30"
} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8000/api/compliance/metrics" -Method Post -Body $body -ContentType "application/json"
```

---

### 4.3 Upload Metrics (CSV)

**Endpoint:** `POST /api/compliance/metrics/csv`

**CSV Format:**
```csv
obligation_id,metric_name,reported_value,report_date
1,Carbon Emissions,45000,2024-06-30
1,Carbon Emissions,42000,2024-09-30
2,Renewable Energy Percentage,35,2024-06-30
```

---

### 4.4 List Alerts

**Endpoint:** `GET /api/compliance/alerts`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/compliance/alerts" | ConvertTo-Json -Depth 5
```

---

### 4.5 Resolve Alert

**Endpoint:** `PATCH /api/compliance/alerts/{alert_id}/resolve`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/compliance/alerts/1/resolve" -Method Patch
```

---

## 5. Portfolio

### 5.1 Portfolio Summary

**Endpoint:** `GET /api/portfolio/summary`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/portfolio/summary" | ConvertTo-Json -Depth 5
```

**Expected Response:**
```json
{
  "documents": {
    "total": 3,
    "processed": 3,
    "pending": 0
  },
  "clauses": {
    "total": 3,
    "environmental": 2,
    "social": 1,
    "governance": 0
  },
  "compliance": {
    "compliant": 0,
    "non_compliant": 0,
    "pending": 0
  },
  "alerts": {
    "active": 0
  }
}
```

---

### 5.2 Portfolio by Loan

**Endpoint:** `GET /api/portfolio/by-loan`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/portfolio/by-loan" | ConvertTo-Json -Depth 5
```

---

### 5.3 Risk Summary

**Endpoint:** `GET /api/portfolio/risk-summary`

**PowerShell Test:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/portfolio/risk-summary" | ConvertTo-Json -Depth 5
```

---

## Test Summary Checklist

| Category | Endpoint | Status |
|----------|----------|--------|
| **Documents** | POST /upload | ✅ Tested |
| | GET /documents/ | ✅ Tested |
| | GET /documents/{id} | ✅ Tested |
| | POST /reprocess | ✅ Tested |
| | DELETE | ✅ Available |
| **Clauses** | GET /clauses/ | ✅ Tested |
| | GET /stats/summary | ✅ Tested |
| | PATCH /review | ✅ Available |
| **RAG Chat** | POST /query | ✅ Tested (3 questions) |
| | GET /examples | ✅ Tested |
| **Compliance** | GET /obligations | ✅ Tested |
| | POST /metrics | ✅ Available |
| | POST /metrics/csv | ✅ Available |
| | GET /alerts | ✅ Tested |
| | PATCH /resolve | ✅ Available |
| **Portfolio** | GET /summary | ✅ Tested |
| | GET /by-loan | ✅ Available |
| | GET /risk-summary | ✅ Available |

---

## Verified Test Results (2025-12-27)

### RAG Question Answers

| Question | Answer | Source |
|----------|--------|--------|
| What are the carbon emission reduction targets? | **30% reduction by Dec 31, 2027** | Page 3 |
| Is there a penalty for missing ESG targets? | **Yes - margin ratchet (interest increase)** | Page 4 |
| Does the loan include biodiversity commitments? | **INSUFFICIENT DATA — CANNOT ANSWER** (No biodiversity content in document) | N/A |

### Anti-Hallucination Verified
- ✅ Answers grounded in retrieved context
- ✅ Mandatory citations [Source: filename, Page X]
- ✅ Explicit refusal when no relevant context
