# 1. Executive Summary & Product Vision

## 1.1 Strategic Vision

Build a unified, AI-native **Legal, Tax, and Corporate Intelligence Ecosystem** serving both:

1. **The Common Citizen & MSMEs (B2C):** Plain-language legal/tax knowledge, self-help dispute resolution, guided consumer forum filing (`e-Jagriti`-ready), and frictionless discovery of verified professionals.
2. **Licensed Professionals (B2B):** Advocates (Civil, Criminal, Consumer), Chartered Accountants (CAs), and Company Secretaries (CSs) who need verifiable research, live docket tracking, automated drafting, and compliance monitoring.

---

## 1.2 Go-To-Market Wedge: Data-First Flywheel

The platform launches with **[Layer 1 (Data & Intelligence Services)](../services/service-catalog.md#31-layer-1-data-intelligence-services-launch-wedge)** as its primary acquisition engine:

- **Attracts Citizens:** Free, plain-language searchable statutes, consumer rights guides, and live court/tribunal case status lookups drive high-intent organic traffic.
- **Attracts Professionals:** Structured multi-forum case law, statute crosswalks (IPC ↔ BNS), point-in-time tax/corporate rules, and automated docket alerts bring practitioners onto the platform daily.
- **Activates the Ecosystem:** Citizens using self-help tools who encounter complex disputes can export their AI-structured case brief and initiate collaboration with verified professionals inside a compliant, encrypted [Case Room](../functional-requirements/fr-07-ethics-discovery-caseroom.md).

```mermaid
flowchart LR
    L1["Layer 1: Unified Legal & Regulatory Data Engine\n(Free Search, Crosswalks, Live Dockets)"]
    B2C["Attracts Citizens & MSMEs\n(Plain-Language Guides, Case Status, e-Jagriti DIY)"]
    B2B["Attracts Advocates, CAs & CSs\n(Ratio Search, Point-in-Time Law, Docket Alerts)"]
    ECO["Activates Layer 3 Ecosystem\n(Citizen-Initiated Case Brief Handoff -> Encrypted Case Room)"]

    L1 --> B2C
    L1 --> B2B
    B2C --> ECO
    B2B --> ECO
    ECO -. "Q&A Authority & Verified Workflows" .-> L1
```

!!! tip "Dual Flywheel Architecture (Growth + Self-Evolving Build-Time Engineering)"
    Alongside the **Data-First Growth Flywheel** above, the platform operates an internal **Engineering Capability Flywheel**: whenever a user query falls below the runtime intent confidence threshold or hits an uncovered capability gap, DPDP-scrubbed telemetry triggers a **Build-Time Deep Agent** to synthesize new deterministic pipelines/tools in a PR—verified through a **mandatory Human Review gate** and shipped rapidly via **fast CI/CD**. See [Continuous Intent-Gap → Build-Time Intelligence Flywheel](../architecture/ai-agents.md#64-continuous-intent-gap-build-time-intelligence-flywheel).

---

## 1.3 Three-Layer Platform Architecture

| Layer | Target Audience | Core Capabilities | Strategic Role |
| :--- | :--- | :--- | :--- |
| **Layer 1: Unified Legal & Regulatory Data Engine** *(Launch Wedge)* | Citizens + Advocates + CAs + CSs | Hybrid statutory & case search, old-to-new code mapping, point-in-time law, live docket lookups (eCourts, `e-Jagriti`, Tribunals), regulatory feeds | Organic acquisition, trust building, and single source of truth |
| **Layer 2: Citizen Self-Help & Filing Assistant (B2C)** | Common Citizens, Consumers, MSMEs | Guided Consumer Complaint Builder (`e-Jagriti` pack), grievance notice generator, statutory fee/limitation calculators, vernacular voice/chat triage | Solves DIY disputes end-to-end and qualifies complex matters |
| **Layer 3: Compliant Professional Discovery & Case Room** | Citizens ↔ Advocates, CAs & CSs | Credential-verified neutral directory, public educational Q&A hub, citizen-initiated case brief handoff, encrypted shared workspace | Bridges citizens and professionals while complying with BCI/ICAI/ICSI ethics rules |

---

## 1.4 Global Expansion Design Principle

Every data schema, statutory parser, document template, and discovery rule must be decoupled through two configuration objects (detailed further in [FR-09: Multi-Jurisdiction Expansion Framework](../functional-requirements/fr-09-multi-jurisdiction.md)):

- **`JurisdictionPack`:** Defines court hierarchy, citation formats, statutory ontology, currency, languages, and data ingestion connectors (e.g., `IN`, `SG`, `UK`, `AE-DIFC`).
- **`JurisdictionEthicsPolicy`:** Dynamically enforces local professional advertising and solicitation laws (e.g., `IN` enforces strict no-solicitation, no-ratings, and no-paid-ranking rules; `UK`/`US` allow configurable review/directory features).

!!! info "Architectural Isolation"
    Hardcoding Indian court hierarchies, fee brackets, or Bar Council advertising rules inside application logic is prohibited. All jurisdiction-specific logic is resolved dynamically from the active [`jurisdictions`](../architecture/data-model.md#a-jurisdiction-legal-knowledge-graph) pack configuration.
