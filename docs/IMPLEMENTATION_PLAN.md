# GreenLedger Implementation Plan

## Project Overview

**GreenLedger** is a desktop application that extracts ESG (Environmental, Social, Governance) obligations from loan agreements, tracks compliance over time, and enables question-answering via RAG (Retrieval-Augmented Generation).

### Core Principles (Anti-Hallucination)

- ✅ **MUST Use RAG**: All answers grounded in retrieved documents
- ✅ **MUST Cite Sources**: Every answer includes filename + page number
- ✅ **MUST Refuse if Missing**: "INSUFFICIENT DATA — CANNOT ANSWER"
- ✅ **MUST NOT Hallucinate**: No invented facts or inferred intent
- ✅ **Deterministic Compliance**: No LLM in compliance calculations

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                   ELECTRON + REACT FRONTEND                      │
│  Dashboard │ Upload │ Clauses │ Chat │ Alerts │ Portfolio       │
├─────────────────────────────────────────────────────────────────┤
│                     FASTAPI REST API                             │
│  /documents │ /clauses │ /chat │ /compliance │ /portfolio       │
├─────────────────────────────────────────────────────────────────┤
│  Layer 1      │ Layer 2        │ Layer 3    │ Layer 4           │
│  PDF Parser   │ ESG Extractor  │ RAG System │ Compliance Engine │
│  (PyMuPDF)    │ (Keywords+LLM) │ (ChromaDB) │ (Deterministic)   │
├─────────────────────────────────────────────────────────────────┤
│           SQLite              │           ChromaDB              │
│    (Documents, Clauses,       │     (Vector Embeddings,         │
│     Obligations, Alerts)      │      Semantic Search)           │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| Desktop | Electron + React | Cross-platform desktop app |
| Backend | Python + FastAPI | REST API |
| Database | SQLite | Structured data storage |
| Vector DB | ChromaDB | Semantic similarity search |
| PDF Parser | PyMuPDF | High-performance text extraction |
| Embeddings | BGE-base-en-v1.5 | Semantic embeddings |
| LLM | Ollama + Mistral 7B | Local inference |
| Styling | Tailwind CSS | Modern UI design |

---

## Layer Details

### Layer 1: Document Ingestion

**Files:**
- `app/core/ingestion/pdf_parser.py` - PyMuPDF text extraction
- `app/core/ingestion/chunker.py` - Legal-document-aware chunking
- `app/core/ingestion/metadata.py` - Chunk tagging with loan_id, page
- `app/core/ingestion/pipeline.py` - Orchestrates full pipeline

**Process:**
1. PDF uploaded → PyMuPDF extracts text per page
2. Text chunked (1000 chars, 200 overlap, clause-aware)
3. Chunks tagged with document_id, page_number, loan_id
4. Chunks stored in SQLite + embedded in ChromaDB

---

### Layer 2: ESG Clause Extraction

**Files:**
- `app/core/extraction/keywords.py` - Rule-based keyword detection
- `app/core/extraction/classifier.py` - LLM classification with Ollama
- `app/core/extraction/confidence.py` - Confidence scoring
- `app/core/extraction/extractor.py` - Pipeline orchestration

**Process:**
1. Keywords filter chunks for ESG relevance (first pass)
2. LLM classifies: Environmental / Social / Governance
3. LLM extracts: KPI, target_value, deadline, penalty
4. Confidence score determines review status
5. Low confidence → REQUIRES_REVIEW for human approval

---

### Layer 3: RAG System

**Files:**
- `app/core/rag/embeddings.py` - BGE embeddings via sentence-transformers
- `app/core/rag/vectorstore.py` - ChromaDB operations
- `app/core/rag/retriever.py` - Metadata-filtered retrieval
- `app/core/rag/generator.py` - Citation-mandatory answer generation

**Process:**
1. Query embedded with BGE
2. Top-K chunks retrieved from ChromaDB
3. Chunks filtered by metadata (loan_id, category)
4. LLM generates answer with **mandatory citations**
5. If no relevant context → explicit refusal

---

### Layer 4: Compliance Tracking

**Files:**
- `app/core/tracking/compliance.py` - Deterministic comparison engine

**Process:**
1. User uploads ESG metrics (manual or CSV)
2. Metric compared against obligation target (NO LLM)
3. Status: COMPLIANT / NON_COMPLIANT / DATA_MISSING
4. Alerts generated for breaches and deadlines

---

## API Endpoints

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload PDF |
| GET | `/api/documents/` | List all documents |
| GET | `/api/documents/{id}` | Get document details |
| DELETE | `/api/documents/{id}` | Delete document |
| POST | `/api/documents/{id}/reprocess` | Re-extract ESG clauses |

### ESG Clauses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clauses/` | List clauses (filterable) |
| GET | `/api/clauses/{id}` | Get clause details |
| PATCH | `/api/clauses/{id}/review` | Approve/reject clause |
| GET | `/api/clauses/stats/summary` | Category statistics |

### RAG Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/query` | Ask question with citations |
| GET | `/api/chat/examples` | Example queries |

### Compliance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/compliance/obligations` | List obligations |
| POST | `/api/compliance/metrics` | Upload single metric |
| POST | `/api/compliance/metrics/csv` | Bulk upload metrics |
| GET | `/api/compliance/alerts` | List alerts |
| PATCH | `/api/compliance/alerts/{id}/resolve` | Resolve alert |

### Portfolio
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/portfolio/summary` | Overall stats |
| GET | `/api/portfolio/by-loan` | Grouped by loan |
| GET | `/api/portfolio/risk-summary` | At-risk obligations |

---

## Database Schema

```sql
documents (id, filename, filepath, loan_id, borrower, upload_date, processed, page_count)
document_chunks (id, document_id, chunk_index, page_number, text, embedding_id)
esg_clauses (id, document_id, category, text, page_number, confidence, review_status)
obligations (id, clause_id, obligation_type, kpi, target_value, deadline, frequency, penalty, compliance_status)
metrics (id, obligation_id, metric_name, reported_value, report_date, source)
alerts (id, obligation_id, alert_type, message, due_date, is_resolved)
```

---

## Running the Application

### Prerequisites
- Python 3.11 (exact - required for ML package compatibility)
- Node.js 18+
- Ollama (for local LLM)

### Backend Setup
```bash
cd backend
py -3.11 -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

### Ollama Setup
```bash
ollama serve
ollama pull mistral
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## Testing the API

### Health Check
```bash
curl http://localhost:8000/api/health
```

### Upload Document
```bash
curl -X POST http://localhost:8000/api/documents/upload \
  -F "file=@sample.pdf" \
  -F "loan_id=LOAN-2024-001" \
  -F "borrower=Acme Corp"
```

### Query ESG Clauses
```bash
curl http://localhost:8000/api/clauses/
```

### Ask RAG Question
```bash
curl -X POST http://localhost:8000/api/chat/query \
  -H "Content-Type: application/json" \
  -d '{"question": "What are the carbon emission targets?"}'
```

---

## Next Steps

1. ✅ Backend implementation complete
2. ✅ API endpoints implemented
3. ✅ Code pushed to GitHub
4. 🔲 Run API tests
5. 🔲 Set up frontend
6. 🔲 End-to-end testing with real documents
