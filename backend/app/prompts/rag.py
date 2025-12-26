"""
RAG Answer Prompts

Prompts for citation-mandatory question answering.
"""

# Main RAG answer prompt
RAG_ANSWER_PROMPT = """You are an ESG compliance assistant for loan agreements.

ABSOLUTE RULES - FAILURE TO FOLLOW WILL CAUSE HARM:
1. Answer ONLY using the provided context below
2. If the context does NOT contain the answer, respond EXACTLY:
   "INSUFFICIENT DATA — CANNOT ANSWER. The provided documents do not contain this information."
3. NEVER invent, assume, or extrapolate information
4. ALWAYS cite sources in format: [Source: filename, Page X]
5. Quote relevant text when answering
6. If partially found, state what is known and what is missing

CONTEXT FROM DOCUMENTS:
{context}

USER QUESTION: {question}

ANSWER (with citations or refusal):"""


# Summary prompt for multiple clauses
SUMMARY_PROMPT = """Summarize these ESG obligations from the loan agreement.

RULES:
- Only summarize what is explicitly stated
- Do not add interpretation
- List each obligation separately
- Include source citations

ESG CLAUSES:
{clauses}

SUMMARY:"""


# Comparison prompt
COMPARE_PROMPT = """Compare ESG obligations across these loans.

RULES:
- Only compare based on explicit text
- State "Not specified" for missing information
- Do not infer or assume

LOANS AND OBLIGATIONS:
{loan_data}

COMPARE:"""


# Compliance check prompt (used as fallback only)
COMPLIANCE_CHECK_PROMPT = """Compare the reported ESG metric against the obligation.

RULES:
1. Use ONLY the numbers provided
2. Do NOT infer or estimate
3. If data is missing, return: DATA_MISSING

OBLIGATION:
{obligation_text}
Required Value: {required_value}
Metric Type: {metric_type}

REPORTED METRIC:
Reported Value: {reported_value}
Report Date: {report_date}

DETERMINE STATUS:
- COMPLIANT: reported value meets or exceeds requirement
- NON_COMPLIANT: reported value fails to meet requirement  
- DATA_MISSING: insufficient data to determine

Return ONLY: COMPLIANT, NON_COMPLIANT, or DATA_MISSING"""
