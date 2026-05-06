# NLP-Driven Cross-Modal Intelligence System

**Propaganda, Bias & Media Authenticity Detection with Explainable AI (XAI)**

A smart AI system that **analyzes text + images + videos together** to detect propaganda techniques, identify political/media bias, and verify the authenticity of media content — with human-readable explanations for every verdict.

---

## 🏗️ The 4 Pillars

| Pillar | Module | Purpose |
|--------|--------|---------|
| **01** | Multimodal Data Ingestion | Acquires data from news articles, social media, images, and videos |
| **02** | Linguistic Intelligence Engine | NLP-based propaganda, bias, clickbait, and sentiment detection |
| **03** | Visual & Temporal Forensic Module | CNN-based image manipulation and deepfake detection |
| **04** | Cross-Modal Fusion & XAI Engine | Combines all signals into a credibility score with SHAP/LIME explanations |

## 🧠 Core Concept

A smart AI system that **analyzes text + images + videos together** to:

- Detect **propaganda techniques** (emotional appeal, fear mongering, bandwagon, name-calling, etc.)
- Identify **political/media bias** (one-sided framing, selective attribution)
- Verify **authenticity of media** (fake vs real)
- Explain **WHY** content is flagged using Explainable AI (SHAP/LIME)

## 🌐 Regional Language Support

Solving misinformation in **Indian regional languages** using multilingual models:

| Language | Model | Coverage |
|----------|-------|----------|
| English | BERT / mBERT | Full NLP analysis |
| Tamil (தமிழ்) | IndicBERT / mBERT | Propaganda & bias detection |
| Hindi (हिन्दी) | IndicBERT / mBERT | Propaganda & bias detection |

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| NLP Models | BERT, IndicBERT (simulated in demo) |
| Vision | EfficientNet / CNN (simulated in demo) |
| Fusion | Multimodal Transformer |
| Explainability | SHAP / LIME-style Feature Attribution |
| Icons | Boxicons |
| Typography | Inter (Google Fonts) |

## ✨ Features

- **Landing Page** — Project overview, 4 pillars, tech stack, regional language support
- **Analysis Dashboard** — Text, URL, and Image input modes
- **8 Propaganda Techniques** — Emotional Appeal, Fear Mongering, Bandwagon, Name Calling, etc.
- **Bias Detection** — One-sided framing, selective attribution, emotional framing
- **Clickbait Detection** — 10 pattern-matched clickbait indicators
- **Sentiment Analysis** — Positive/Negative/Neutral with anger & fear tracking
- **Named Entity Recognition** — Identifies organizations, persons, sources
- **Readability Scoring** — Flesch-Kincaid grade level
- **Visual Forensics** — Image manipulation & deepfake scoring (simulated)
- **XAI Explanations** — Human-readable "Why This Verdict?" breakdown
- **SHAP-style Feature Importance** — Visual bar chart of contributing factors
- **Risk Levels** — 🔴 High / 🟡 Medium / 🟢 Safe with color-coded UI
- **Credibility Score** — 0–100 with animated ring visualization
- **5 Sample Inputs** — Propaganda, Biased, Credible, Tamil, Hindi
- **Analysis History** — Persistent localStorage history
- **Browser Extension Mock** — Planned feature UI prototype
- **Dark/Light Theme** — Full theme toggle with persistence
- **Responsive Design** — Works on desktop, tablet, and mobile

## 🚀 Getting Started

1. Clone or download the repository
2. Open `index.html` in any modern web browser
3. Click **Launch Dashboard** or navigate to the demo section
4. Try sample inputs or paste your own content
5. View results with pillar-by-pillar breakdown and XAI explanations

**No build tools, servers, or dependencies required** — runs entirely in the browser.

## 📁 Project Structure

```
ne-main/
├── index.html    # Landing page + Dashboard (SPA)
├── style.css     # Complete styling with dark/light themes  
├── script.js     # NLP engine + cross-modal analysis + XAI
└── README.md     # Project documentation
```

## 📊 How It Works

```
Input (Text/URL/Image)
        │
        ▼
┌─────────────────────┐
│ Pillar 1: Ingestion  │ → Tokenize, detect language, extract metadata
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ Pillar 2: Linguistic │ → Propaganda, Bias, Clickbait, Sentiment, NER, POS
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ Pillar 3: Visual     │ → Image forensics, deepfake detection (if image)
└────────┬────────────┘
         │
         ▼
┌─────────────────────────────┐
│ Pillar 4: Fusion + XAI      │ → Weighted aggregation → Credibility score
│                             │ → SHAP-style feature importance
│                             │ → Human-readable explanations
└─────────────────────────────┘
         │
         ▼
  Risk Level: 🔴 HIGH / 🟡 MEDIUM / 🟢 SAFE
  + "Why It's Fake" explanations
```

## ⚠️ Important Strategy

- Core modules (NLP + Fusion) are fully implemented
- Visual forensics module uses simulated CNN outputs (in-integration)
- Browser extension is a mock UI prototype
- The system is designed for **scalable extensions**

---

Built as a semester project demonstrating NLP applications in combating misinformation.