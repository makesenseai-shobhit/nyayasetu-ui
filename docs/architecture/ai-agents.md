# 6. Build-Time Intelligence, Deterministic Runtime & AI Topology

## 6.1 Build-Time Intelligence vs. Deterministic Runtime

In a highly regulated legal, tax, and corporate environment, runtime execution cannot rely on unconstrained LLM reasoning for statutory eligibility, fee math, limitation deadlines, or compliance thresholds. The platform enforces a strict architectural split between **Build-Time Intelligence**, **Deterministic Runtime Execution**, and **Bounded Runtime AI**:

| Lifecycle Stage | Role of AI / Execution Model | Concrete Artifacts & Responsibilities |
| :--- | :--- | :--- |
| **1. Build-Time Intelligence** *(Offline / CI-Verified Engineering Pipeline)* | **High-leverage intelligence** generates code, pipelines, rules, and structured mappings—reviewed, unit-tested, and versioned before release. | • Statutory crosswalk tables (`IPC ↔ BNS`, `IT Act 1961 ↔ 2025`, `CGST 73/74 ↔ 74A`)<br>• Deterministic rule modules (CPA 2019 fees/limitation, Commercial Courts 120-day forfeiture, BNSS Sec 531 saving rules, FCRA 20% cap)<br>• Typed e-Form / Portal schemas (`e-Jagriti`, `e-Filing 3.0`, MCA V3, `Form 3CD`)<br>• Tier 1–3 ETL parsers, OpenNyAI tagging pipelines, and bitemporal SCD Type 2 loaders |
| **2. Deterministic Runtime Execution** *(Zero LLM Autonomy)* | **100% deterministic** execution in typed application code and SQL over [Bitemporal SCD Type 2 tables](data-model.md#53-bitemporal-scd-type-2-data-warehouse-modeling-laws-cases). | • Point-in-time law & rate lookups (`effective_period @> anchor_date AND system_period @> as_of`)<br>• Court fee, pre-deposit (`10%`/`20%`), limitation, and penalty calculations<br>• CBDT/GST `DIN` presence & format checks<br>• BCI/ICAI/ICSI ethics field stripping & neutral directory rotation<br>• PDF/A packaging, sequential pagination, bookmarking, and ≤ 10 MB / 25 MB / 50 MB splitting |
| **3. Bounded Runtime AI** *(Strictly Scoped)* | AI operates **only** at the edges: **(a) Intent Classification & Slot Extraction** and **(b) Grounded Output Generation** from verified data. | • **Input Edge:** Classify user intent (e.g., `CONSUMER_DISPUTE`, `GST_SCN`, `BAIL_BNSS`), normalize vernacular text/voice, and extract structured parameters (`cause_of_action_date`, `consideration_inr`, `DIN`, `FIR_date`) from user prompts or OCR text.<br>• **Output Edge:** Render deterministic rule outputs and retrieved `source_ref_id` passages into plain-language citizen guidance (`mode="citizen"`) or formal practitioner drafts (`mode="practitioner"`). |

```mermaid
flowchart LR
    subgraph BT["Build-Time Intelligence (Offline + CI/CD Tested)"]
        LLM_DEV["AI-Assisted Code & Rule Synthesis"]
        TESTS["Deterministic Unit Tests & Ethics CI Gates"]
        CODE["Versioned Rule Engines, Crosswalks,\nSCD2 ETL & Portal Templates"]
        LLM_DEV --> TESTS --> CODE
    end

    subgraph RT["Runtime Request Flow"]
        REQ["User Prompt / Voice / PDF"]
        INTENT["Bounded Runtime AI:\nIntent Classification & Slot Extraction"]
        DET["100% Deterministic Core:\nRule Engines + SCD2 Point-in-Time SQL\n+ Hybrid Retrieval"]
        GEN["Bounded Runtime AI:\nGrounded Output Generation"]
        CRITIC["Synchronous Verification Critic Gate"]
        RES["Auditable, Deterministic Response"]
        REQ --> INTENT --> DET --> GEN --> CRITIC --> RES
    end

    CODE -. "Deploys Tested Rules & Schemas" .-> DET
```

---

## 6.2 Orchestrator + Specialist Agent Topology

All runtime requests route through a central **Router & Context Agent** (performing **Intent Classification**, Jurisdiction & Persona resolution, and Parameter Extraction) before invoking **deterministic rule tools**, **SCD Type 2 queries**, and **Grounded Output Generation**. Every output passes through the synchronous **Verification & Ethics Critic** before streaming to the client.

```mermaid
flowchart TD
    IN["User Query / Document Upload"]
    ROUTER["1. Router & Context Agent (Intent & Slot Extraction)\nDetects Jurisdiction, Persona (5 Segments), Language & Policy Rules"]

    A2["2. Research Agent\n- Hybrid Vector + BM25 Search\n- Precedent SCD2 Treatment\n- Bitemporal Point-in-Time Law"]
    A3["3. Citizen Consumer Agent\n- Deterministic Fee & Limitation\n- e-Jagriti Filing Pack (<=10MB PDFs)\n- Evidence OCR"]
    A4["4. B2B Drafting & Review Agent\n- Forum Templates & BNSS 531 Rules\n- e-Filing 3.0 / Paperbook Assembly\n- Contradiction & Redlining"]
    A5["5. Tax / Corporate Compliance Agent\n- SCN Parser & DIN Check\n- 1961/2025 & Sec 74A Rules\n- FCRA 20% Cap / SEBI SDD / MCA V3"]

    CRITIC["6. Verification & Ethics Critic (MANDATORY SYNCHRONOUS GATE)\n- Citation Existence Check\n- Overruled Law Warning Injection\n- Deterministic Math Verification\n- BCI/ICAI/ICSI Ethics Filter (IN)"]

    OUT["Grounded Response + Verified Source Links"]

    IN --> ROUTER
    ROUTER --> A2
    ROUTER --> A3
    ROUTER --> A4
    ROUTER --> A5
    A2 --> CRITIC
    A3 --> CRITIC
    A4 --> CRITIC
    A5 --> CRITIC
    CRITIC --> OUT
```

---

## 6.3 Mandatory Verification Critic Rules (Zero-Hallucination Gate)

Every agent output passes through a deterministic + LLM verification stage before reaching the client:

1. **Citation Grounding Check:**
   Parse every case citation, CNR, circular reference, and section number emitted by the model; verify exact match against `retrieved_context_ids`. If an unverified citation appears, remove or block it and trigger a single retry with strict context pinning.
2. **Good-Law Check:**
   Query [`citation_edges`](data-model.md#a-jurisdiction-legal-knowledge-graph) for every cited case. If `treatment == "OVERRULED"`, append a prominent warning tag and disallow citing it as binding authority.
3. **Deterministic Calculation Guard:**
   Limitation dates, consumer court pecuniary tiers, and filing fees must be computed exclusively by Python/Go rule-engine tool calls—never freehand LLM arithmetic.
4. **Ethics & Unauthorized Practice Guard:**
   Append jurisdiction-appropriate informational disclaimers for `CITIZEN_USER` outputs; strip any promotional language in Layer 3 Q&A posts.
5. **Observability & Evaluation:**
   Log every agent span, retrieved chunk IDs, critic pass/fail rate, latency, and token cost to self-hosted **Langfuse** (or OpenTelemetry collector) to enable continuous drift monitoring and automated regression benchmarks.

!!! danger "Non-Bypassable Safety Invariant"
    No ungrounded legal citation or freehand LLM fee/limitation calculation may bypass the Verification Critic Gate. See [FR-01 Acceptance Criteria](../functional-requirements/fr-01-knowledge-engine.md#acceptance-criteria) (`0%` fabricated citations) and [FR-02 Acceptance Criteria](../functional-requirements/fr-02-citizen-ejagriti.md#acceptance-criteria) (`100%` deterministic rules math).

---

## 6.4 Continuous Intent-Gap → Build-Time Intelligence Flywheel

To expand deterministic coverage continuously without ever letting the runtime LLM improvise unregulated legal rules or unverified pipelines, the platform implements a **closed-loop Build-Time Intelligence Flywheel** gated by **Human-in-the-Loop (HITL) Review** and **Fast CI/CD**.

```mermaid
flowchart LR
    Q["Runtime Query / Workflow"]
    GATE{"Intent Confidence >= Threshold\nAND Deterministic Tool Exists?"}
    RUN["Deterministic Execution +\nGrounded Output"]
    FALLBACK["Safe Runtime Fallback\n(No Hallucinated Logic;\nOptional Notify-Me Opt-In)"]
    LOG["DPDP-Scrubbed Telemetry\n(intent_gap_events)\n+ Cluster/Priority Queue"]
    DEEP["Build-Time Deep Agent\nGenerates PR: New Pipeline /\nSCD2 Rule / Tool / Template + Tests"]
    HITL{"Mandatory Human Review\n(Legal/Tax Expert +\nEngineering Maintainer)"}
    CICD["Fast CI/CD Pipeline\n(Unit + SCD2 + Ethics Gates)\n-> Deploy to Runtime"]

    Q --> GATE
    GATE -- "Yes" --> RUN
    GATE -- "No (Intent < Threshold\nor Capability/Data Gap)" --> FALLBACK
    FALLBACK --> LOG
    LOG --> DEEP
    DEEP --> HITL
    HITL -- "Revise" --> DEEP
    HITL -- "Approved" --> CICD
    CICD -. "Promotes New Deterministic\nCapability to Runtime" .-> GATE
```

### Flywheel Execution Stages

1. **Runtime Gap Detection (`intent_confidence < threshold` or Capability/Data Gap):**
   - If the Router's Intent Classifier scores below the confidence threshold, detects an unsupported statutory domain/state rule (`CAPABILITY_GAP`), or finds missing corpus coverage (`DATA_GAP`), runtime **never** falls back to speculative reasoning or unverified fee/limitation math.
   - The user receives a transparent, safe fallback response (partial Layer 1 knowledge results if verifiable, plus clear notice that dedicated deterministic automation is not yet enabled, with an optional notification opt-in).
2. **DPDP-Safe Telemetry & Clustering (`intent_gap_events`):**
   - Scrubs client PII (`PAN`, `Aadhaar`, names, case IDs) and records the gap event in [`intent_gap_events`](data-model.md#e-flywheel-telemetry-build-time-governance), deduplicated and ranked by query frequency and customer segment (`Law Firm`, `Solo Advocate`, `CA`, `CS`, `Citizen`).
3. **Build-Time Deep Agent Synthesis (PR Generation):**
   - Triggered automatically (or on prioritized batch thresholds), the **Build-Time Deep Agent** authors a structured **Pull Request** containing the exact missing engineering artifacts:
     - New **data ingestion / SCD Type 2 ETL pipelines** or statutory crosswalk records
     - New **deterministic rule modules / calculators / portal packagers / tools**
     - Updated **intent taxonomy & slot-extraction schemas**
     - Comprehensive **unit tests, golden legal test vectors, and ethics CI assertions**
4. **Mandatory Human-in-the-Loop (HITL) Review Gate:**
   - **Zero direct agent-to-production merges.** A qualified human reviewer (Legal/Tax/CS domain specialist + engineering maintainer) inspects the Deep Agent's PR to verify statutory accuracy, deterministic behavior, data pipeline safety, and compliance before approving.
5. **Fast CI/CD Promotion to Runtime:**
   - Upon human approval, the fast CI/CD pipeline runs deterministic test suites, bitemporal SCD Type 2 checks, and [automated BCI/ICAI/ICSI ethics guardrails](../governance-and-business/security-compliance-nfrs.md#92-automated-ethics-policy-enforcement-cicd-guardrail), promoting the new deterministic capability rapidly to runtime so subsequent user requests execute deterministically.
