# 2. User Personas & Role-Based Access Control (RBAC)

## 2.1 Persona Definitions

| Role Code | Persona | Primary Goals & Workflows |
| :--- | :--- | :--- |
| `CITIZEN_USER` | Common Man / Consumer / MSME Owner | Understand legal/tax rights in plain language (including regional languages), check case status, generate legal notices, prepare `e-Jagriti` consumer complaints, browse verified professionals, and share case briefs securely. |
| `PRO_ADVOCATE` | Civil, Criminal & Consumer Advocate | Conduct citation-grounded research across SC/HC/District/Consumer courts, draft pleadings/writs/bail/complaints, sync daily cause lists via CNR, build case chronologies, and collaborate with clients in Case Rooms. |
| `PRO_CA` | Chartered Accountant / Tax Practitioner | Analyze GST/Income Tax show-cause notices (SCNs), retrieve ITAT/CESTAT/AAR precedents, track CBIC/CBDT/Finance Act point-in-time changes, and manage entity-level tax disputes. |
| `PRO_CS` | Company Secretary / Corporate Counsel | Track MCA/SEBI/RBI/IBBI circulars, draft Board/AGM resolutions and NCLT/IBC petitions, monitor corporate charges/litigation by `CIN`/`LLPIN`, and run compliance checklists. |
| `FIRM_ADMIN` | Managing Partner / Practice Admin | Manage team seats, RBAC across associates/interns, firm templates, contract playbooks, billing, and audit logs. |
| `PLATFORM_VERIFIER` | Internal Compliance & Verification Officer | Verify Bar Council enrolment numbers, ICAI/ICSI membership credentials, moderate public Q&A for solicitation violations, and manage data ingestion quality. |

---

## 2.2 RBAC Capability Matrix

| Capability | `CITIZEN_USER` | `PRO_*` (Solo/Associate) | `FIRM_ADMIN` | `PLATFORM_VERIFIER` |
| :--- | :---: | :---: | :---: | :---: |
| Layer 1 Search & Plain-Language Mode | Yes (Freemium) | Yes (Full) | Yes (Full) | Yes |
| Layer 1 Practitioner Analytics & Bulk Dockets | No | Yes | Yes | Read-Only |
| Layer 2 Citizen Triage & `e-Jagriti` Builder | Yes | Read-Only (Shared Briefs) | Read-Only | No |
| Layer 3 Neutral Directory Browsing | Yes | Yes | Yes | Yes |
| Layer 3 Verified Profile & Public Q&A Answering | No | Yes (Post-Verification) | Yes | Moderate/Approve |
| Encrypted Shared Case Room (Invite/Revoke) | Owner (Initiator) | Collaborator (Accepted) | Org Oversight | No (Zero-Knowledge) |
| Export Court-Ready `.docx`/`.pdf` Bundles | Yes (Paid/Tiered) | Yes | Yes | No |

!!! note "Zero-Knowledge Boundary for Platform Verifiers"
    `PLATFORM_VERIFIER` accounts handle credential checks, public Q&A ethics moderation, and ingestion quality, and explicitly have **no access** to private encrypted Case Rooms or citizen evidence vaults.
