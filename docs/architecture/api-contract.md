# 7. Starter REST API Contract (For Coding Agent Scaffolding)

All endpoints are prefixed with `/api/v1/{jurisdiction_code}` (default `in`) and require **JWT authentication** (except public Layer 1 search and neutral directory endpoints).

---

## 7.1 Layer 1: Data & Search Endpoints

### `POST /search/hybrid`
Unified search across statutes, cases, and regulatory instruments.

=== "Request"

    ```json
    {
      "query": "section 420 cheating bail",
      "mode": "citizen",
      "filters": {
        "forums": ["SC", "HC"],
        "date_from": "2020-01-01",
        "include_statute_crosswalk": true
      },
      "language": "en"
    }
    ```

    *`mode` accepts `"citizen"` or `"practitioner"`.*

=== "Response"

    ```json
    {
      "results": [],
      "statute_crosswalk": {
        "legacy": "IPC 420",
        "current": "BNS 318"
      },
      "answer_stream_id": "uuid"
    }
    ```

### `GET /statutes/{statute_code}/sections/{section_no}?as_of=YYYY-MM-DD`
Point-in-time statutory section retrieval.

### `GET /cases/lookup?forum=ECOURTS|EJAGRITI|ITAT|NCLT&canonical_id=...`
Live or cached docket details and order list.

### `POST /dockets/subscribe`
Subscribe a CNR or Tribunal case to automated daily cause-list and order alerts.

---

## 7.2 Layer 2: Citizen Consumer Litigation (`e-Jagriti`) Endpoints

### `POST /citizen/consumer/triage`
Runs deterministic limitation, pecuniary jurisdiction, territorial bench, and court fee rules.

=== "Request"

    ```json
    {
      "cause_of_action_date": "2025-04-10",
      "consideration_inr": 185000,
      "complainant_pincode": "500081",
      "dispute_category": "INSURANCE_REJECTION"
    }
    ```

=== "Response"

    ```json
    {
      "limitation_status": "ELIGIBLE",
      "deadline_date": "2027-04-10",
      "forum": "DCDRC",
      "recommended_commission": "District Consumer Disputes Redressal Commission, Rangareddy",
      "statutory_fee_inr": 0,
      "complexity_flag": "DIY_SUITABLE"
    }
    ```

### `POST /citizen/disputes/{dispute_id}/evidence`
Multipart upload to S3; enqueues async OCR + event extraction job.

### `POST /citizen/disputes/{dispute_id}/generate-notice`
Generates pre-litigation legal/grievance notice (`.pdf` + `.docx`).

### `POST /citizen/disputes/{dispute_id}/generate-ejagriti-pack`
Compiles Index, Memo of Parties, Synopsis, Complaint, Affidavit, and paginated Annexures into a verified `e-Jagriti`-ready ZIP/PDF bundle.

---

## 7.3 Layer 3: B2B Drafting, CA/CS Compliance & Compliant Ecosystem Endpoints

### `POST /pro/drafts/generate`
Generates forum-calibrated pleadings, resolutions, or tax replies from facts + template ID.

### `POST /pro/tax/analyze-scn`
Ingests GST/IT notice PDF, verifies DIN & limitation, extracts issues, and produces structured reply draft.

### `GET /pro/regulatory-radar?regulators=MCA,SEBI,CBIC&cin=...`
Fetches client-impacting circulars and amendments.

### `GET /directory/professionals?profession=ADVOCATE|CA|CS&city=...&practice_area=...`
Returns strictly verified profiles in neutral rotating order (enforcing [`JurisdictionEthicsPolicy`](../functional-requirements/fr-07-ethics-discovery-caseroom.md#fr-071-jurisdiction-policy-gate-jurisdictionethicspolicy) field stripping at the serializer level).

### `POST /case-rooms`
Citizen-initiated creation of an encrypted Case Room with explicit `shared_scope_json` consent.

### `PATCH /case-rooms/{room_id}/revoke`
Immediate citizen revocation of professional access.
