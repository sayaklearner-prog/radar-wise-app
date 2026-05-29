[README.md](https://github.com/user-attachments/files/28405366/README.md)
<div align="center">

# 🛡️ RegRadar
### Your AI Regulatory Co-Pilot

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-radar--wise.onrender.com-4F6BFF?style=for-the-badge)](https://radar-wise.onrender.com/app)
[![Python](https://img.shields.io/badge/Python-14.9%25-3776AB?style=for-the-badge&logo=python)](https://python.org)
[![JavaScript](https://img.shields.io/badge/JavaScript-81.2%25-F7DF1E?style=for-the-badge&logo=javascript)](https://javascript.com)
[![Gradio](https://img.shields.io/badge/Gradio-5.x-FF7C00?style=for-the-badge)](https://gradio.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**An autonomous, multi-agent AI platform that monitors 50+ global regulators, scores compliance risk, and delivers executive-ready compliance briefs — in under 30 seconds.**

[🚀 Try Live Demo](https://radar-wise.onrender.com/app) · [📋 Report Bug](https://github.com/sayaklearner-prog/radar-wise-app/issues) · [✨ Request Feature](https://github.com/sayaklearner-prog/radar-wise-app/issues)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [The Problem](#-the-problem)
- [The Solution](#-the-solution)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [How It Works](#-how-it-works)
- [Report Types](#-report-types)
- [Supported Regulators](#-supported-regulators)
- [Agent Categories](#-agent-categories)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌐 Overview

RegRadar is an **autonomous multi-agent AI compliance intelligence platform** built for legal teams, fintech startups, enterprise compliance officers, and risk managers. It continuously monitors 50+ global regulatory bodies — including the SEC, FDA, GDPR, ESMA, FTC, and BIS — and transforms dense policy updates into concise, cited, risk-scored compliance briefs.

Built for a hackathon, RegRadar demonstrates how modern AI agent pipelines (tool use + memory + real-time web crawling + structured reasoning) can solve a real-world B2B problem at scale.

> **"From query to compliance brief in under 30 seconds."**

---

## 🚨 The Problem

Regulatory compliance is a global crisis hiding in plain sight:

- 📋 **300+ regulatory changes happen every single day** across SEC, FDA, GDPR, ESMA, BIS, and dozens more bodies
- 📄 **10,000+ pages** of dense legal text are published monthly that compliance teams must monitor
- 💸 **$4.2M** is the average cost of a compliance failure — one missed update can trigger multi-million dollar fines
- 👥 **78% of compliance teams** say manual regulatory monitoring is no longer sustainable at scale
- 🌍 **50+ jurisdictions** now have active regulatory frameworks — impossible to track manually

Traditional solutions are expensive, slow, and incomplete. Law firm retainers cost $50k+/year. Manual compliance teams cost $150k+/year per specialist. And both still miss updates.

---

## ✅ The Solution

RegRadar replaces manual regulatory monitoring with a **6-step autonomous AI pipeline** that:

1. Understands your compliance question in natural language
2. Identifies the relevant industry, region, and regulatory bodies
3. Crawls official regulator websites in real-time using Tavily
4. Retrieves your organisation's compliance history from persistent memory
5. Synthesises findings with GPT-4o and scores the risk level
6. Delivers a structured, cited compliance brief in under 30 seconds

No subscriptions. No paywalls. No manual reading. Just intelligent regulatory intelligence at the speed of AI.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔍 **Real-Time Web Crawling** | Crawls 50+ official regulatory bodies live using Tavily API with configurable time windows (7 days to 1 year) |
| 🧠 **Smart Query Routing** | Automatically distinguishes new regulatory queries from follow-ups — only real questions trigger the full pipeline |
| 🎯 **Dynamic Risk Scoring** | Every response includes a `HIGH / MEDIUM / LOW / INFO` risk badge with jurisdiction and urgency metadata |
| 📋 **3 Report Formats** | Quick Answer, Summary Brief, and Full Compliance Report — auto-detected from query intent |
| 💾 **Persistent Memory** | Mem0-powered vector memory remembers your organisation's compliance history across sessions |
| 📄 **Source Citations** | Every claim is backed by the exact regulator URL — full audit trail for legal defensibility |
| 📊 **Structured Parameter Extraction** | Automatically extracts industry, region, keywords, and report type from free-text queries |
| 🌍 **50+ Jurisdictions** | Covers SEC, FDA, FTC, ESMA, BIS, EU Commission, RBI, FCA, ASIC, MAS, and many more |
| ⚡ **Sub-30s Reports** | Multi-step pipeline completes full compliance analysis in under 30 seconds |
| 🆓 **Completely Free** | No paid tiers, no API paywalls for end users — open source and freely deployable |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     USER INTERFACE LAYER                      │
│              Gradio 5.x  ·  Responsive Web UI                │
└─────────────────────┬───────────────────────────────────────┘
                       │
┌─────────────────────▼───────────────────────────────────────┐
│                    AGENT ORCHESTRATION LAYER                  │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │Query Detector│→ │Info Extractor│→ │ Report Synthesiser│  │
│  │  (classify)  │  │ (structure)  │  │   (GPT-4o LLM)    │  │
│  └──────────────┘  └──────────────┘  └───────────────────┘  │
│                                                               │
│              KeywordsAI  ·  OpenAI GPT-4o                    │
└──────┬──────────────────────────────────────┬────────────────┘
       │                                        │
┌──────▼──────────┐                  ┌──────────▼──────────┐
│   DATA LAYER 1   │                  │    DATA LAYER 2      │
│   Tavily API     │                  │       Mem0           │
│ Real-time crawl  │                  │ Persistent memory    │
│ 50+ regulators   │                  │ Vector store         │
└──────────────────┘                  └─────────────────────┘
```

---

## 🛠️ Tech Stack

### Core Framework
| Component | Technology | Purpose |
|---|---|---|
| **UI** | Gradio 5.x | Responsive web interface with streaming chat |
| **LLM** | OpenAI GPT-4o via KeywordsAI | Language model with usage tracking |
| **Web Search** | Tavily API | Real-time regulatory web crawling |
| **Memory** | Mem0 | Persistent cross-session vector memory |
| **Backend** | Python 3.10+ | Agent orchestration and pipeline logic |
| **Frontend** | JavaScript / CSS | Custom UI enhancements and styling |

### Language Breakdown
```
JavaScript  ████████████████████░░░░  81.2%  (UI components, frontend logic)
Python      ████░░░░░░░░░░░░░░░░░░░░  14.9%  (agents, pipeline, Gradio app)
CSS         █░░░░░░░░░░░░░░░░░░░░░░░   3.6%  (custom styling)
HTML        ░░░░░░░░░░░░░░░░░░░░░░░░   0.3%  (templates)
```

---

## 📁 Project Structure

```
radar-wise-app/
├── regradar-gradio/          # Gradio web application
│   ├── app.py                # Main Gradio interface & layout
│   ├── agents/
│   │   ├── ui_handler.py     # Streaming pipeline orchestrator
│   │   ├── query_detector.py # Classifies query type
│   │   ├── info_extractor.py # Extracts structured parameters
│   │   └── synthesiser.py    # Final report generation
│   ├── tools/
│   │   ├── tavily_search.py  # Real-time regulatory web crawler
│   │   └── memory_store.py   # Mem0 read/write operations
│   └── requirements.txt      # Python dependencies
│
├── regradar/                 # Core agent package
│   ├── pipeline.py           # Main orchestration logic
│   ├── risk_scorer.py        # Risk badge computation
│   └── report_formatter.py   # Output formatting & citations
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or higher
- Node.js 18+ (for frontend components)
- API keys for Tavily, KeywordsAI/OpenAI, and Mem0

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/sayaklearner-prog/radar-wise-app.git
cd radar-wise-app

# 2. Navigate to the Gradio app
cd regradar-gradio

# 3. Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate

# 4. Install Python dependencies
pip install -r requirements.txt

# 5. Set up environment variables (see section below)
cp .env.example .env
# Edit .env with your API keys

# 6. Run the application
python app.py
```

The app will be available at `http://localhost:7860/app`

### Docker (Optional)

```bash
docker build -t regradar .
docker run -p 7860:7860 --env-file .env regradar
```

---

## 🔑 Environment Variables

Create a `.env` file in the `regradar-gradio/` directory:

```env
# Required
TAVILY_API_KEY=your_tavily_api_key_here
KEYWORDSAI_API_KEY=your_keywordsai_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
MEM0_API_KEY=your_mem0_api_key_here

# Optional
KEYWORDSAI_BASE_URL=https://api.keywordsai.co/api/
DEFAULT_TIME_WINDOW=30          # Days to look back (default: 30)
MAX_SEARCH_RESULTS=10           # Max Tavily results per query
LOG_LEVEL=INFO
```

### Getting API Keys

| Service | Free Tier | Get Key |
|---|---|---|
| **Tavily** | 1,000 searches/month free | [tavily.com](https://tavily.com) |
| **KeywordsAI** | Free tier available | [keywordsai.co](https://keywordsai.co) |
| **OpenAI** | Pay-as-you-go | [platform.openai.com](https://platform.openai.com) |
| **Mem0** | Free tier available | [mem0.ai](https://mem0.ai) |

---

## ⚙️ How It Works

RegRadar runs a **6-step autonomous pipeline** for every compliance query:

### Step 1 — Query Detection
```python
# Classifies whether the query is:
# - NEW_REGULATORY: triggers full 6-step pipeline
# - FOLLOW_UP: uses conversation context, skips crawling
# - GENERAL: answers from memory only
```

### Step 2 — Information Extraction
Extracts structured parameters from free-text queries using LLM parsing:
```json
{
  "industry": "Fintech",
  "region": "India + EU",
  "keywords": ["GDPR", "data localisation", "RBI"],
  "report_type": "full",
  "time_window": 30
}
```

### Step 3 — Live Web Crawling
Tavily crawls official regulator websites in real-time:
```python
results = tavily.search(
    query="GDPR fintech India compliance 2025",
    search_depth="advanced",
    include_domains=["sec.gov", "europa.eu", "rbi.org.in", ...],
    days=30
)
```

### Step 4 — Memory Lookup
Mem0 retrieves relevant past compliance queries and decisions:
```python
memories = mem0.search(query=user_query, user_id=session_id, limit=5)
```

### Step 5 — AI Synthesis
GPT-4o analyses all gathered data and generates the structured report with risk scoring embedded in a JSON block.

### Step 6 — Report Delivery
The final response includes:
- **Risk badge**: `HIGH / MEDIUM / LOW / INFO` with jurisdiction + urgency
- **Compliance analysis**: Structured findings in plain English
- **Action items**: Numbered, prioritised checklist
- **Source citations**: Exact URLs from regulators crawled
- **Disclaimer**: AI-generated, verify with official sources

---

## 📋 Report Types

RegRadar auto-detects the appropriate report format from your query, or you can specify explicitly:

| Type | Trigger | Output | Use Case |
|---|---|---|---|
| **⚡ Quick Answer** | `Quick:` prefix or simple question | 2–3 paragraph answer | Fast point queries |
| **📊 Summary Brief** | `Summary:` prefix or overview request | 1-page structured brief | Management updates |
| **📄 Full Report** | `Full report:` prefix or detailed request | Complete compliance report with action items | Audit preparation |

**Example queries:**
```
Quick: Did the EU AI Act change in the last 30 days?
Summary: ESG disclosure requirements for energy companies in Germany
Full report: GDPR compliance checklist for fintech startups in India
```

---

## 🌍 Supported Regulators

RegRadar monitors **50+ official regulatory bodies** including:

**Financial & Securities**
`SEC` · `FINRA` · `CFTC` · `FCA` · `ESMA` · `BIS` · `FSB` · `RBI` · `SEBI` · `MAS` · `ASIC` · `OSC`

**Health & Safety**
`FDA` · `EMA` · `MHRA` · `TGA` · `Health Canada`

**Data & Privacy**
`EU Commission (GDPR)` · `ICO` · `CNIL` · `BfDI` · `MEITY`

**Consumer & Competition**
`FTC` · `CMA` · `ACCC` · `Competition Bureau`

**AI & Technology**
`EU AI Office` · `NIST AI RMF` · `UK AI Safety Institute`

**Environment & ESG**
`EPA` · `ESRS` · `SEC Climate Disclosure` · `UK TPT`

---

## 🤖 Agent Categories

RegRadar is classified as a **multi-category autonomous agent** system:

| Category | Description |
|---|---|
| **Research & Analysis Agent** | Autonomously gathers, reads, and synthesises regulatory information |
| **Multi-Agent Orchestration** | Coordinates specialist sub-agents (detector, extractor, crawler, synthesiser) |
| **Memory-Augmented Agent** | Uses Mem0 persistent vector memory for personalised, context-aware responses |
| **Tool-Use Agent** | Integrates Tavily web search and KeywordsAI as external tool calls |
| **Reasoning Agent** | Applies structured LLM reasoning to score risk and generate actionable briefs |

---

## 🗺️ Roadmap

### ✅ Phase 1 — Hackathon MVP (Current)
- [x] Multi-agent pipeline live
- [x] 50+ regulators covered
- [x] Risk scoring with dynamic badges
- [x] 3 report formats
- [x] Persistent memory via Mem0
- [x] Source citations on every response

### 🔄 Phase 2 — Month 1–3
- [ ] Email / Slack alert system for watchlisted topics
- [ ] Custom per-organisation regulatory watchlists
- [ ] REST API for third-party integrations
- [ ] Team collaboration and shared workspaces
- [ ] PDF export with full audit trail

### 🔮 Phase 3 — Month 4–12
- [ ] Enterprise SSO and role-based access
- [ ] White-label licensing for law firms
- [ ] Predictive risk forecasting using trend analysis
- [ ] Direct webhook integrations with regulators
- [ ] SOC 2 Type II compliance certification

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

```bash
# Fork the repo and create your branch
git checkout -b feature/your-feature-name

# Make your changes, then commit
git commit -m "feat: add your feature description"

# Push and open a Pull Request
git push origin feature/your-feature-name
```

### Development Guidelines
- Follow PEP 8 for Python code
- Add docstrings to all agent functions
- Write tests for new pipeline steps in `/tests`
- Update this README for any new features or environment variables

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [Gradio](https://gradio.app) — for the incredible rapid UI framework
- [Tavily](https://tavily.com) — for real-time web search built for AI agents
- [Mem0](https://mem0.ai) — for the persistent memory layer
- [KeywordsAI](https://keywordsai.co) — for LLM observability and routing
- [OpenAI](https://openai.com) — for GPT-4o powering the analysis engine

---

<div align="center">

**Built with ❤️ for hackathon · RegRadar — Your AI Regulatory Co-Pilot**

[![Live Demo](https://img.shields.io/badge/Try_It_Now-radar--wise.onrender.com/app-4F6BFF?style=for-the-badge)](https://radar-wise.onrender.com/app)

</div>
