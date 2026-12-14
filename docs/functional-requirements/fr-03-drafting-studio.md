# FR-03: AI Legal, Tax & Secretarial Drafting Studio

**Layer:** Layer 3 (B2B Professional Suite) · **Target Audience:** Advocates, CAs, CSs, Legal Firms

---

## Functional Specifications

### FR-03.1 Forum-Calibrated Template Engine
Support structured YAML/JSON templates calibrated to specific courts, tribunals, tax authorities, and corporate registries:

| Domain | Supported Templates |
| :--- | :--- |
| **Civil & Criminal** | Writ Petitions (Art. 226 / Art. 32), Bail & Anticipatory Bail Applications (BNSS), Plaints, Written Statements, Section 138 NI Act Complaints, Divorce / Maintenance Petitions |
| **Consumer** | District / State / National Consumer Complaints, Rejoinders, Execution Petitions |
| **CA / Tax** | Replies to GST `DRC-01` / `ASMT-10` / Sec 73 & 74 notices, Income Tax Sec 148A(b) / 143(2) / 270A replies, CIT(A) Form 35 Statements of Facts & Grounds of Appeal, ITAT Appeal Memos |
| **CS / Corporate** | Board & Shareholder Resolutions, AGM/EGM Notices, Secretarial Minutes, NCLT Section 7 / Section 9 IBC Petitions, NDAs, SHAs, Employment Agreements |

### FR-03.2 Fact-to-Draft Pipeline
1. Ingest raw attorney/practitioner notes or uploaded case PDFs.
2. Extract structured entities, timelines, and core legal/tax issues.
3. Invoke the [Research Agent](../architecture/ai-agents.md) to retrieve valid, non-overruled supporting precedents.
4. Assemble an editable structured document with inline `source_ref_id` links verified by the [Verification Critic Gate](../architecture/ai-agents.md#63-mandatory-verification-critic-rules-zero-hallucination-gate).

### FR-03.3 Inline Clause Copilot
Highlight any paragraph in the drafting editor to invoke contextual AI actions:

- **Insert Verified Precedent**
- **Strengthen Argument**
- **Simplify Language**
- **Check Statutory Limitation**
- **Translate**

### FR-03.4 Court-Rule Export Engine
Export `.docx` and `.pdf` obeying forum typography and filing conventions:

- Legal / A4 paper size per forum specification
- 1.5 / double line spacing
- Left binding margins
- Continuous line numbering where required
- Standardized signature, verification, and affidavit blocks
