# FR-07: Ethics-Compliant Professional Discovery, Q&A & Shared Case Room

**Layer:** Layer 3 (Compliant Ecosystem) · **Target Audience:** Citizens ↔ Advocates, CAs, CSs (`PLATFORM_VERIFIER` moderated)

!!! warning "Critical Regulatory Requirement (India)"
    Must strictly comply with:

    - **Bar Council of India (BCI) Rule 36** (reinforced by Madras HC in *P.N. Vignesh v. BCI*, July 2024 & BCI March 2025 directives)
    - **ICAI Code of Ethics Clauses 6 & 7** (Revised April 2026)
    - **ICSI Advertisement Guidelines (2020)**

---

## Functional Specifications

### FR-07.1 Jurisdiction Policy Gate (`JurisdictionEthicsPolicy`)
When `jurisdiction == "IN"`, the backend API and UI **must hard-enforce** the following policy settings:

```json
{
  "allow_paid_ranking": false,
  "allow_star_ratings": false,
  "allow_lead_bidding": false,
  "allow_referral_commission": false,
  "directory_sort_mode": "neutral_rotating_deterministic",
  "advocate_profile_schema": "bci_5_particulars_only"
}
```

| Policy Flag | Enforcement Behavior (India `IN`) |
| :--- | :--- |
| `allow_paid_ranking = false` | Zero sponsored or featured directory slots |
| `allow_star_ratings = false` | Zero user ratings, reviews, or `"Top Rated"` / `"Win Rate"` badges |
| `allow_lead_bidding = false` | Professionals cannot bid on citizen cases or cold-contact citizens |
| `allow_referral_commission = false` | Zero percentage fee sharing or pay-per-lead charges |
| `directory_sort_mode = "neutral_rotating_deterministic"` | Daily seeded shuffle or alphabetical order filtered strictly by user-selected location, language, and practice area |
| `advocate_profile_schema = "bci_5_particulars_only"` | Name, Contact info, Bar Enrolment Number & State Bar, Academic/Professional Qualifications, Areas of Practice — zero promotional taglines or client testimonials |

*(See [Automated Ethics Policy Enforcement CI/CD Guardrail](../governance-and-business/security-compliance-nfrs.md#92-automated-ethics-policy-enforcement-cicd-guardrail).)*

### FR-07.2 Automated Credential Verification Workflow
1. Professionals register by submitting:
   - **Advocates:** State Bar Council Enrolment ID / COP
   - **Chartered Accountants:** ICAI Membership Number
   - **Company Secretaries:** ICSI Membership Number
   - Identity verification credentials
2. Profiles remain **hidden** from the public directory until verified by `PLATFORM_VERIFIER` (or official registry verification hooks).
3. Verified profiles display **only objective factual verification tags**:
   - `Bar Enrolment Verified`
   - `ICAI Member Verified`
   - `ICSI Member Verified`

### FR-07.3 Public Educational Q&A Authority Hub
- Citizens post anonymized legal, consumer, tax, or corporate questions (`public_qa_questions`).
- Verified professionals may post educational, non-promotional answers explaining applicable legal principles (`public_qa_answers`).
- Automated LLM moderation blocks **self-promotion**, **phone numbers**, **fee solicitation**, or **comparative claims** in public answers before publication.

### FR-07.4 Citizen-Initiated Case Brief Handoff
- **Pull-Only Initiation:** Only the **citizen** can initiate contact from a neutral directory profile or an educational Q&A answer.
- With one click, the citizen chooses which artifacts from their Layer 2 workspace to share (`shared_scope_json`):
  - AI Case Summary
  - Chronology
  - Redacted Evidence Vault
  - Draft Consumer Complaint
- Sends a structured **Consultation / Review Request** to the chosen professional.

### FR-07.5 Encrypted Shared Case Room (Collaboration Workspace)
Once a professional accepts a citizen's request, the platform provisions an isolated, end-to-end access-controlled **Case Room** (`UUID`-keyed in [`case_rooms`](../architecture/data-model.md#c-ecosystem-qa-handoff-shared-case-rooms)):

- Shared document vault with version history
- Threaded encrypted chat (`case_room_messages`)
- Collaborative draft review
- Live court/tribunal docket status sync
- Task checklist
- e-Sign integration (**Aadhaar eSign / DSC**)
- Transparent direct invoicing *(platform charges professionals a flat SaaS workspace subscription, never a lead commission)*

!!! important "Citizen Data Ownership & Revocation"
    Citizens retain full data ownership and can revoke a professional's Case Room access at any time (`PATCH /case-rooms/{room_id}/revoke`).
