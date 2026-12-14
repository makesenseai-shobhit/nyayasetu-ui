# 8. Data Ingestion & Enrichment Pipeline Architecture

## 8.1 Three-Tier Ingestion Strategy

```mermaid
flowchart LR
    T1["Tier 1: Historical Corpus Bootstrap\n(Open India Law + India Code XML/HTML)"]
    NLP["OpenNyAI NLP Batch Workers\n(FACTS, ARGUMENTS, RATIO, PRECEDENT, STATUTE)"]
    T2["Tier 2: Live Docket & Order Sync\n(eCourtsIndia / Indian Kanoon APIs + Playwright/httpx Crawlers)"]
    T3["Tier 3: Regulatory Monitoring (6-Hr Cron)\n(eGazette, CBIC, CBDT, MCA, SEBI, RBI, IBBI + SHA-256)"]
    OCR["Async OCR & Quality Queue\n(AWS SQS + PyMuPDF/pdfplumber + Multilingual OCR)"]

    S3["AWS S3 (ap-south-1)\nImmutable Raw PDFs + Provenance Metadata"]
    PG["PostgreSQL 16+\nCanonical Statutes, Cases, Orders, Citations"]
    VEC["Vector & Hybrid Search Store\nEmbeddings + BM25 + Payload Indexes"]

    T1 --> NLP --> PG
    NLP --> VEC
    T2 --> OCR
    T3 --> OCR
    OCR --> S3
    OCR --> PG
    OCR --> VEC
```

### Tier 1 — Historical Corpus Bootstrap (Batch ETL)
- Ingest open-source Indian legal corpora (e.g., *Open India Law* covering Supreme Court/High Court judgments, ITAT, NCLT, CESTAT, DRT, SAT, SEBI, MCA, RBI, and structured bare acts) alongside official **India Code** statutory XML/HTML snapshots.
- Run **OpenNyAI** NLP batch workers to segment judgments into Rhetorical Roles (`FACTS`, `ARGUMENTS`, `RATIO`, `PRECEDENT`, `STATUTE`) and extract entities before writing normalized records to PostgreSQL and chunk embeddings to the Vector Store.

### Tier 2 — Live Docket & Order Sync (Scheduled Workers)
- Integrate commercial legal APIs (e.g., eCourtsIndia API, Indian Kanoon API) for high-reliability CNR lookups, daily cause lists, and High Court/District orders.
- Deploy isolated, rate-limited Python crawler workers (`Playwright` / `httpx` + async queue) for **`e-Jagriti`** (Consumer Commissions) and regional tribunal benches lacking API coverage.

### Tier 3 — Event-Driven Regulatory Monitoring (6-Hour Cron)
- Poll official feeds and pages for **eGazette**, **CBIC**, **CBDT**, **MCA**, **SEBI**, **RBI**, and **IBBI**.
- Compute **SHA-256** content hashes to ensure idempotent ingestion.
- Trigger LLM impact summarization and link amended statute IDs automatically.

---

## 8.2 OCR & Document Quality Pipeline

- Route all scanned court orders and citizen evidence uploads through an asynchronous queue (**AWS SQS + worker pool**).
- Detect native text vs. scanned images (`PyMuPDF` / `pdfplumber`); invoke high-accuracy multilingual OCR (supporting **Devanagari**, **Telugu**, **Tamil**, and mixed English-vernacular legal stamps) only for scanned pages.
- Store immutable raw PDFs in AWS S3 (`ap-south-1`) with `source_url`, `fetched_at`, and `sha256_hash` metadata for complete legal provenance.

!!! note "Throughput & PII Masking"
    OCR worker nodes target **≥ 50 pages/minute** with dead-letter queue retries, and sensitive identifiers (`PAN`, `Aadhaar`) are masked immediately upon OCR extraction. See [NFRs & Security](../governance-and-business/security-compliance-nfrs.md#93-performance-reliability-security-slas).
