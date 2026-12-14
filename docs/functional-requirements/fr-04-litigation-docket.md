# FR-04: Multi-Forum Litigation, Docket & Limitation Management

**Layer:** Layer 1 & Layer 3 · **Target Audience:** Citizens (status lookup), Advocates, CAs, CSs

---

## Functional Specifications

### FR-04.1 Unified Portfolio Sync
Track matters across major Indian judicial and quasi-judicial forums:

- **eCourts** (via 16-character CNR)
- **`e-Jagriti` / Confonet** (Commission + Case Number + Year)
- **Tribunals:** `ITAT`, `NCLT`, `NCLAT`, `CESTAT`, `DRT`, `SAT`

*(See [Ingestion Pipeline Tier 2](../architecture/ingestion-pipeline.md#tier-2-live-docket-order-sync-scheduled-workers) for API + rate-limited crawler architecture.)*

### FR-04.2 Daily Cause-List Digests
Deliver morning schedules via **WhatsApp Business API**, **Email**, and the **in-app dashboard**, listing:

- Court Hall
- Item Number
- Bench
- Party Names
- Current Stage

### FR-04.3 Automated Order Retrieval & AI Brief
1. Detect newly uploaded court or tribunal orders.
2. Archive the original PDF in immutable object storage (S3).
3. Trigger OCR if the order is image-based.
4. Extract operative directions and next hearing dates.
5. Push instant alerts to the assigned practitioner or subscribed citizen.

### FR-04.4 Statutory Limitation Engine
Deterministic deadline calculator covering:

- **Limitation Act, 1963**
- **Code of Civil Procedure (CPC)**
- **Bharatiya Nagarik Suraksha Sanhita (BNSS)**
- **Consumer Protection Act, 2019** (including 30/45-day appeal windows)
- **Income Tax Act & GST Act**
- **Insolvency and Bankruptcy Code (IBC) CIRP timelines** (180 / 270 / 330 days)

Supports configurable automated reminder cadences at **T-15**, **T-7**, **T-3**, and **T-1** days.
