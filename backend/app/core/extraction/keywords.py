"""
ESG Keyword Detection

Rule-based first-pass filter to identify potential ESG clauses.
This runs BEFORE LLM classification to reduce false positives.
"""
from typing import List, Dict, Any, Tuple
import re


# ESG keyword categories
ESG_KEYWORDS = {
    "Environmental": [
        # Climate & Carbon
        "carbon", "co2", "emissions", "greenhouse gas", "ghg", "climate",
        "carbon footprint", "carbon neutral", "net zero", "scope 1", "scope 2", "scope 3",
        "paris agreement", "carbon offset", "carbon credit",
        # Energy
        "renewable energy", "solar", "wind", "energy efficiency", "clean energy",
        "energy consumption", "fossil fuel", "decarbonization", "decarbonisation",
        # Environment
        "environmental", "pollution", "waste", "recycling", "circular economy",
        "biodiversity", "deforestation", "water usage", "water consumption",
        "natural resources", "environmental impact", "sustainability", "sustainable",
        "esg", "green", "eco-friendly", "ecological",
    ],
    "Social": [
        # Labor & Human Rights
        "labor", "labour", "human rights", "worker safety", "workplace safety",
        "occupational health", "fair wage", "living wage", "minimum wage",
        "child labor", "forced labor", "modern slavery", "supply chain",
        # Diversity & Inclusion
        "diversity", "inclusion", "dei", "gender equality", "equal opportunity",
        "discrimination", "harassment", "minority", "representation",
        # Community
        "community", "community impact", "social responsibility", "csr",
        "stakeholder", "employee welfare", "health and safety", "h&s",
        "training", "development", "local community", "indigenous",
    ],
    "Governance": [
        # Corporate Governance
        "governance", "board", "board of directors", "independent director",
        "executive compensation", "shareholder", "voting rights", "audit",
        "internal controls", "risk management", "compliance", "ethics",
        "code of conduct", "anti-corruption", "bribery", "whistleblower",
        "transparency", "disclosure", "reporting", "esg reporting",
        # Regulatory
        "regulatory", "regulation", "tcfd", "gri", "sasb", "csrd", "sfdr",
        "eu taxonomy", "sdg", "sustainable development goals",
        "sustainability-linked", "margin ratchet", "kpi", "target",
    ]
}

# Obligation indicator phrases
OBLIGATION_INDICATORS = [
    "shall", "must", "will", "agrees to", "commits to", "undertakes to",
    "is required to", "obligation", "target", "threshold", "benchmark",
    "comply with", "compliance", "report", "disclose", "certify",
    "maintain", "achieve", "reduce", "increase", "limit",
]

# Reporting frequency patterns
FREQUENCY_PATTERNS = [
    r'annual(?:ly)?', r'quarterly', r'monthly', r'semi-annual(?:ly)?',
    r'bi-annual(?:ly)?', r'every\s+\d+\s+(?:month|year|quarter)s?',
    r'within\s+\d+\s+days', r'each\s+fiscal\s+year',
]


def detect_esg_keywords(text: str) -> Dict[str, List[str]]:
    """
    Detect ESG keywords in text.
    
    Returns dict of category -> list of matched keywords
    """
    text_lower = text.lower()
    matches = {
        "Environmental": [],
        "Social": [],
        "Governance": []
    }
    
    for category, keywords in ESG_KEYWORDS.items():
        for keyword in keywords:
            if keyword.lower() in text_lower:
                if keyword not in matches[category]:
                    matches[category].append(keyword)
    
    return matches


def has_esg_content(text: str) -> Tuple[bool, str, List[str]]:
    """
    Check if text contains ESG-related content.
    
    Returns:
        (has_content, primary_category, matched_keywords)
    """
    matches = detect_esg_keywords(text)
    
    # Find category with most matches
    max_category = None
    max_count = 0
    all_keywords = []
    
    for category, keywords in matches.items():
        all_keywords.extend(keywords)
        if len(keywords) > max_count:
            max_count = len(keywords)
            max_category = category
    
    return (max_count > 0, max_category, all_keywords)


def has_obligation_language(text: str) -> bool:
    """Check if text contains obligation indicator phrases"""
    text_lower = text.lower()
    for indicator in OBLIGATION_INDICATORS:
        if indicator in text_lower:
            return True
    return False


def extract_frequencies(text: str) -> List[str]:
    """Extract reporting frequency mentions from text"""
    frequencies = []
    text_lower = text.lower()
    
    for pattern in FREQUENCY_PATTERNS:
        matches = re.findall(pattern, text_lower)
        frequencies.extend(matches)
    
    return list(set(frequencies))


def filter_esg_chunks(chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Filter chunks to only those with potential ESG content.
    
    This is the first-pass filter before LLM classification.
    """
    esg_chunks = []
    
    for chunk in chunks:
        has_esg, category, keywords = has_esg_content(chunk["text"])
        has_obligation = has_obligation_language(chunk["text"])
        
        # Include if has ESG content AND obligation language
        # OR if has 3+ ESG keywords (even without explicit obligation)
        if (has_esg and has_obligation) or len(keywords) >= 3:
            chunk["detected_category"] = category
            chunk["detected_keywords"] = keywords
            chunk["has_obligation"] = has_obligation
            esg_chunks.append(chunk)
    
    return esg_chunks
