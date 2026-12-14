# 9. Non-Functional Requirements (NFRs), Security & Compliance

## 9.1 Data Privacy & Sovereignty (India DPDP Act, 2023)

- **Data Residency:** All Indian user data, citizen evidence vaults, and client case rooms must be stored strictly in Indian cloud regions (e.g., AWS `ap-south-1` Mumbai / `ap-south-2` Hyderabad).
- **Consent Ledger:** Maintain granular, versioned consent records (`dpdp_consent_version`, `dpdp_consented_at`) for document processing, OCR, and Case Room sharing; support one-click data export and right-to-erasure deletion cascades across PostgreSQL, Vector Store, and S3.
- **Zero-Training Isolation:** Client uploads, tax notices, and private Case Room chats must **never** be used to train or fine-tune external or internal foundation models. Enforce tenant-scoped retrieval filters (`tenant_id` / `case_room_id`) at the vector-DB query level.

---

## 9.2 Automated Ethics Policy Enforcement (CI/CD Guardrail)

Implement an automated compliance middleware and CI test suite asserting that for `jurisdiction == "IN"`, API responses from `/directory/*` and `/qa/*` **cannot** contain prohibited keys:

- `star_rating`
- `review_count`
- `is_sponsored`
- `boost_score`
- `win_rate`
- `referral_fee`

!!! warning "Build Gate Enforcement"
    Any schema violation introducing prohibited solicitation, ranking, or rating fields for `IN` endpoints **must fail the CI/CD build**.

---

## 9.3 Performance, Reliability & Security SLAs

| Metric / Control | Requirement |
| :--- | :--- |
| **Hybrid Search Latency** | p95 **≤ 1.5 s** across ≥ 15M indexed documents |
| **AI Streaming** | Time-to-First-Token (TTFT) **≤ 2.0 s** |
| **Bulk OCR Throughput** | **≥ 50 pages/minute** per worker node with graceful dead-letter queue retries |
| **Transport Encryption** | **TLS 1.3** in transit |
| **Storage Encryption** | **AES-256 (SSE-KMS)** at rest |
| **Sensitive PII Masking** | Application-level encryption for sensitive identifiers; `PAN` and `Aadhaar` masked immediately upon OCR extraction |
