# AI-Driven Legal, Tax & Corporate Intelligence Ecosystem

**Functional Requirements Document (FRD)** — *Ecosystem Edition (B2C Citizen + B2B Professional)*

| Attribute | Specification |
| :--- | :--- |
| **Document Version** | 2.0 (Ecosystem Edition — B2C Citizen + B2B Professional) |
| **Target Market** | India (Phase 1) → Common Law & Global Jurisdictions (Phase 2+) |
| **Intended Audience** | Engineering Teams, System Architects, and Autonomous Coding Agents |

---

## Ecosystem Overview

This documentation organizes the Functional Requirements, Architecture, Data Model, API Contracts, Governance Controls, and Phased Implementation Roadmap for a unified, AI-native **Legal, Tax, and Corporate Intelligence Ecosystem** serving two interconnected audiences:

1. **The Common Citizen & MSMEs (B2C):** Plain-language legal and tax knowledge, self-help dispute resolution, guided consumer forum filing (`e-Jagriti`-ready), and frictionless discovery of verified professionals.
2. **Licensed Professionals (B2B):** Advocates (Civil, Criminal, Consumer), Chartered Accountants (CAs), and Company Secretaries (CSs) who need citation-verified research, live docket tracking, automated drafting, and compliance monitoring.

---

## Three-Layer Platform Architecture

| Layer | Target Audience | Core Capabilities | Strategic Role |
| :--- | :--- | :--- | :--- |
| **[Layer 1: Unified Legal & Regulatory Data Engine](services/service-catalog.md#31-layer-1-data-intelligence-services-launch-wedge)** *(Launch Wedge)* | Citizens + Advocates + CAs + CSs | Hybrid statutory & case search, old-to-new code mapping, point-in-time law, live docket lookups (eCourts, `e-Jagriti`, Tribunals), regulatory feeds | Organic acquisition, trust building, and single source of truth |
| **[Layer 2: Citizen Self-Help & Filing Assistant (B2C)](services/service-catalog.md#32-layer-2-b2c-citizen-self-help-filing-services)** | Common Citizens, Consumers, MSMEs | Guided Consumer Complaint Builder (`e-Jagriti` pack), grievance notice generator, statutory fee/limitation calculators, vernacular voice/chat triage | Solves DIY disputes end-to-end and qualifies complex matters |
| **[Layer 3: Compliant Professional Discovery & Case Room](services/service-catalog.md#33-layer-3-b2b-professional-suite-compliant-ecosystem)** | Citizens ↔ Advocates, CAs & CSs | Credential-verified neutral directory, public educational Q&A hub, citizen-initiated case brief handoff, encrypted shared workspace | Bridges citizens and professionals while complying with BCI/ICAI/ICSI ethics rules |

---

## Documentation Map

<div class="grid cards" markdown>

-   :material-compass-outline:{ .lg .middle } **Vision, Personas & Services**

    ---

    Strategic vision, Data-First Flywheel, global expansion principles, RBAC matrix, and the three-layer service catalog.

    - [Executive Summary & Vision](vision-and-strategy/executive-summary.md)
    - [User Personas & RBAC](vision-and-strategy/personas-and-rbac.md)
    - [Comprehensive Service Catalog](services/service-catalog.md)

-   :material-account-group-outline:{ .lg .middle } **Low-Level Customer Blueprints (UI)**

    ---

    Deep-dive operational workflows, deterministic engines, and UI screen specifications tailored to all 5 customer segments.

    - [Cross-Segment Matrix](customer-blueprints/index.md)
    - [Law Firms](customer-blueprints/law-firms.md) · [Individual Advocates](customer-blueprints/individual-advocates.md)
    - [Chartered Accountants](customer-blueprints/chartered-accountants.md) · [Company Secretaries](customer-blueprints/company-secretaries.md)
    - [Common Man & Consumers](customer-blueprints/common-citizen.md)

-   :material-clipboard-check-outline:{ .lg .middle } **Functional Requirements (FR-01 to FR-09)**

    ---

    Detailed requirements and acceptance criteria across search, `e-Jagriti` filing, drafting, dockets, OCR, CA/CS tax/corporate compliance, and ethics gates.

    - [Requirements Index & Traceability](functional-requirements/index.md)
    - [FR-01: Knowledge Engine](functional-requirements/fr-01-knowledge-engine.md)
    - [FR-02: Citizen `e-Jagriti` Engine](functional-requirements/fr-02-citizen-ejagriti.md)

-   :material-sitemap-outline:{ .lg .middle } **Technical Architecture & APIs**

    ---

    PostgreSQL DDL blueprint, separated vector store, multi-agent topology with Verification Critic gate, ingestion pipelines, and REST contracts.

    - [Canonical Data Model & SCD Type 2](architecture/data-model.md)
    - [Build-Time Intelligence & AI Topology](architecture/ai-agents.md)
    - [Ingestion & OCR Pipeline](architecture/ingestion-pipeline.md)
    - [Starter REST API Contract](architecture/api-contract.md)

-   :material-shield-lock-outline:{ .lg .middle } **Compliance, Monetization & Roadmap**

    ---

    India DPDP Act 2023 controls, automated BCI/ICAI/ICSI CI/CD guardrails, SLAs, ethics-compliant pricing tiers, and Phase 1–4 coding epics.

    - [Security, NFRs & Compliance](governance-and-business/security-compliance-nfrs.md)
    - [Monetization Architecture](governance-and-business/monetization.md)
    - [Current Status & Next Steps (Living Plan)](roadmap/current-status-and-next-steps.md)
    - [Implementation Roadmap](roadmap/implementation-roadmap.md)

</div>
