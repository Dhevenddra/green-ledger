# GreenLedger User Flow

> Complete journey from first visit to compliance tracking

---

## 🎯 User Persona

**Role:** ESG Compliance Officer at a commercial bank  
**Goal:** Track sustainability-linked loan obligations and ensure borrowers meet ESG targets

---

## 📱 Complete User Journey

### Phase 1: First Visit (Dashboard)

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 1.1 | Open app | Redirects to `/dashboard` |
| 1.2 | View dashboard | Shows empty state: 0 Documents, 0 Clauses, 0 Alerts |
| 1.3 | User thinks | "I need to upload loan documents" |

**Current Status:** ✅ Working

---

### Phase 2: Document Upload

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 2.1 | Click "Upload" in sidebar | Navigate to `/upload` page |
| 2.2 | Enter Loan ID | e.g., "LOAN-2024-001" |
| 2.3 | Enter Borrower Name | e.g., "Acme Corp" |
| 2.4 | Drag/drop PDF file | File selected, shown in upload zone |
| 2.5 | Click "Upload Document" | Progress bar, file uploads |
| 2.6 | Wait for processing | Backend: PDF parsed → chunks created → ESG extraction → vector store |
| 2.7 | See success message | "Document processed. X ESG clauses extracted." |

**Current Status:** ✅ Working

---

### Phase 3: ESG Clause Review (Human-in-the-Loop)

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 3.1 | Click "ESG Clauses" in sidebar | Navigate to `/clauses` |
| 3.2 | See extracted clauses | List of clauses with category badges (Environmental, Social, Governance) |
| 3.3 | Notice "REQUIRES_REVIEW" status | Yellow badge indicating human review needed |
| 3.4 | Click on a clause card | Modal opens with full clause text |
| 3.5 | Read clause text | Verify it's a valid ESG clause |
| 3.6 | Click "Approve" or "Reject" | Clause status updates |
| 3.7 | Dashboard updates | Clause review counts refresh |

**Current Status:** ✅ Working

---

### Phase 4: Create Obligation (Operationalize Clause)

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 4.1 | Click on an APPROVED clause | Modal opens |
| 4.2 | See "Create Obligation" button | Blue button at bottom |
| 4.3 | Click "Create Obligation" | Form modal appears |
| 4.4 | Fill in KPI Name | e.g., "Carbon Emission Reduction" |
| 4.5 | Fill in Target Value | e.g., "30%" |
| 4.6 | Optionally add Deadline | e.g., "2027-12-31" |
| 4.7 | Optionally add Penalty | e.g., "+10 bps margin" |
| 4.8 | Click "Create Obligation" | Obligation created, metric upload offered |

**Current Status:** ✅ Working (if obligation doesn't exist yet)

---

### Phase 5: Upload Metric (Optional - Demonstrate Compliance)

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 5.1 | See "Upload Metric" modal | After creating obligation, or from existing obligation |
| 5.2 | See obligation info | KPI name and target value displayed |
| 5.3 | Enter reported value | e.g., "25%" |
| 5.4 | Click "Upload & Calculate" | Metric saved, compliance calculated |
| 5.5 | See success message | "Metric uploaded! Compliance status updated." |
| 5.6 | or Click "Skip" | Close modal, upload later |

**Current Status:** ✅ Working

---

### Phase 6: View Compliance Status

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 6.1 | Navigate to Dashboard | Click "Dashboard" in sidebar |
| 6.2 | View "Clause Review Status" | Shows Approved/Rejected/Pending counts |
| 6.3 | View "Obligation Compliance" | Shows Compliant/Non-Compliant/Pending counts |
| 6.4 | See compliance percentage | Ring chart with % |

**Current Status:** ✅ Working (shows counts)

---

### Phase 7: Ask Questions (RAG Chat)

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 7.1 | Click "Ask GreenLedger" in sidebar | Navigate to `/chat` |
| 7.2 | Select scope (mandatory) | Dropdown with loans/documents |
| 7.3 | Type question | e.g., "What are the carbon targets?" |
| 7.4 | Click Send | Loading indicator |
| 7.5 | Receive answer | Answer with source citations |
| 7.6 | See sources | Document name, page number, relevant text |

**Current Status:** ✅ Working

---

### Phase 8: Monitor Alerts

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 8.1 | Click "Alerts" in sidebar | Navigate to `/alerts` |
| 8.2 | View active alerts | List of deadline/breach/missing alerts |
| 8.3 | Click "Resolve" on an alert | Alert marked as resolved |

**Current Status:** ✅ Working

---

### Phase 9: Portfolio Overview

| Step | Action | Expected Behavior |
|------|--------|-------------------|
| 9.1 | Click "Portfolio" in sidebar | Navigate to `/portfolio` |
| 9.2 | View all loans | List of documents by loan |
| 9.3 | See compliance by loan | Per-loan compliance breakdown |

**Current Status:** ✅ Working

---

## 🔄 Recurring Workflow

Once set up, the ongoing workflow is:

```
Monthly/Quarterly:
1. Upload new performance metrics (CSV or individual)
2. System auto-calculates compliance
3. Review any non-compliant alerts
4. Use RAG to investigate specific clauses
```

---

## ⚠️ Known Gaps / Missing Features

| Feature | Status | Notes |
|---------|--------|-------|
| Bulk CSV metric upload UI | ⚠️ API exists, no UI | `POST /api/compliance/metrics/csv` works |
| Obligation list view | ⚠️ API exists, no dedicated UI | Only visible in clause modal |
| Edit obligation | ❌ No API/UI | Can't update KPI/target after creation |
| Delete obligation | ❌ No API/UI | Can't remove wrong obligations |
| Deadline alerts auto-creation | ⚠️ API exists | `check_deadlines()` not scheduled |
| Loan filtering in Dashboard | ❌ Not implemented | Dashboard is portfolio-wide only |

---

## 🎬 Demo Script (5 minutes)

1. **Dashboard Overview** (30s) - Show empty state, explain purpose
2. **Upload Document** (60s) - Upload sample PDF, watch extraction
3. **Review Clauses** (60s) - Approve/reject extracted clauses
4. **Create Obligation** (60s) - Operationalize an approved clause
5. **Upload Metric** (30s) - Enter reported value, see compliance
6. **RAG Query** (60s) - Ask "What are the ESG targets?"
7. **Dashboard Final** (30s) - Show updated compliance stats

---

## 📋 Sample Test Data

Use these for demo:
- **Loan ID:** `LOAN-SYNTH-001`
- **Document:** `SYNTHETIC_TEST_DOCUMENT_FOR_DEMONSTRATION_ONLY.pdf`
- **KPI:** "Carbon Emission Reduction"
- **Target:** "30%"
- **Reported Value:** "25%" (will show NON_COMPLIANT) or "35%" (will show COMPLIANT)
