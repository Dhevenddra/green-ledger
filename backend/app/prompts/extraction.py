"""
ESG Extraction Prompts

Prompts designed for NO HALLUCINATION and verbatim extraction.
"""

# Main extraction prompt
ESG_EXTRACTION_PROMPT = """You are extracting ESG obligations from legal text.

STRICT RULES:
1. Extract ONLY obligations that are EXPLICITLY stated in the text
2. Do NOT infer intent or generalize
3. Quote text VERBATIM
4. Do NOT add information not present in the source
5. If unsure, return found=false

CATEGORIZATION:
- Environmental: emissions, carbon, climate, energy, waste, water, biodiversity
- Social: labor, safety, diversity, community, human rights, supply chain
- Governance: reporting, audit, board, ethics, compliance, transparency

If no clear ESG obligation exists, return EXACTLY:
{"found": false, "reason": "No explicit ESG obligation found"}

If obligations exist, return this JSON structure:
{
  "found": true,
  "category": "Environmental|Social|Governance",
  "obligations": [
    {
      "text": "[EXACT QUOTE from source - copy verbatim]",
      "obligation_type": "target|reporting|restriction|general",
      "kpi": "[Specific metric if stated, null if not]",
      "target_value": "[Target value if stated, null if not]",
      "deadline": "[Date/period if stated, null if not]",
      "frequency": "[Reporting frequency if stated, null if not]",
      "penalty": "[Penalty/ratchet if stated, null if not]"
    }
  ],
  "confidence": 0.0 to 1.0
}

TEXT TO ANALYZE:
---
{text}
---

Page: {page}
Document: {document}

RESPOND WITH VALID JSON ONLY:"""


# Simplified extraction for quick scan
QUICK_SCAN_PROMPT = """Does this text contain ESG (Environmental, Social, Governance) obligations?

Look for:
- Sustainability targets or KPIs
- Carbon/emissions requirements  
- Reporting obligations
- Social responsibility clauses
- Governance requirements

Text:
{text}

Answer with ONLY "YES" or "NO":"""


# Classification confirmation prompt
CLASSIFICATION_CONFIRM_PROMPT = """Confirm the ESG category for this clause:

Clause: {text}

Categories:
- Environmental: emissions, carbon, climate, energy, waste, water
- Social: labor, safety, diversity, community, human rights
- Governance: reporting, audit, board, ethics, compliance

Detected keywords: {keywords}
Suggested category: {suggested_category}

Respond with ONLY the category name (Environmental, Social, or Governance):"""
