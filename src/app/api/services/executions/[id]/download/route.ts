import { NextResponse } from "next/server";
import { isPaidPackService } from "@/config/brand";
import { getSessionUser } from "@/lib/auth";
import { getPool, isDatabaseConfigured } from "@/lib/db";
import {
  buildDeliverableDocx,
  buildDeliverablePdf,
  buildDeliverableZip,
  type ExecutionArtifactPayload,
} from "@/lib/document-generators";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid execution ID." }, { status: 400 });
  }

  const url = new URL(req.url);
  const format = (url.searchParams.get("format") || "pdf").toLowerCase();
  if (!["pdf", "docx", "zip"].includes(format)) {
    return NextResponse.json({ error: "format must be pdf, docx, or zip." }, { status: 400 });
  }

  const pool = getPool();
  const res = await pool.query<{
    id: string;
    service_code: string;
    service_title: string;
    credits_spent: number;
    input_payload: Record<string, unknown>;
    deterministic_output: Record<string, unknown>;
    grounded_summary: string;
    source_refs_json: string[];
    created_at: Date;
  }>(
    `SELECT e.id, e.service_code, s.title AS service_title, e.credits_spent,
            e.input_payload, e.deterministic_output, e.grounded_summary,
            e.source_refs_json, e.created_at
     FROM public.service_executions AS e
     JOIN public.service_catalog AS s ON s.code = e.service_code
     WHERE e.id = $1 AND e.user_id = $2`,
    [id, user.id]
  );

  const row = res.rows[0];
  if (!row) {
    return NextResponse.json({ error: "Execution record not found." }, { status: 404 });
  }

  if ((format === "docx" || format === "zip") && !isPaidPackService(row.service_code)) {
    return NextResponse.json(
      { error: "Editable DOCX and Filing ZIP bundles are available on credit-gated Deliverable Packs." },
      { status: 403 }
    );
  }

  const artifactPayload: ExecutionArtifactPayload = {
    executionId: row.id,
    serviceCode: row.service_code,
    serviceTitle: row.service_title,
    creditsSpent: row.credits_spent,
    userFullName: user.fullName,
    userEmail: user.email,
    createdAt: row.created_at.toISOString(),
    inputPayload: row.input_payload ?? {},
    deterministicOutput: row.deterministic_output ?? {},
    groundedSummary: row.grounded_summary,
    sourceRefs: Array.isArray(row.source_refs_json) ? row.source_refs_json : [],
  };

  let buffer: Buffer;
  let contentType: string;
  const slug = row.service_code.toLowerCase().replaceAll("_", "-");
  const filename = `nyayasetu-${slug}-${row.id.slice(0, 8)}.${format}`;

  if (format === "pdf") {
    buffer = await buildDeliverablePdf(artifactPayload);
    contentType = "application/pdf";
  } else if (format === "docx") {
    buffer = await buildDeliverableDocx(artifactPayload);
    contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  } else {
    buffer = await buildDeliverableZip(artifactPayload);
    contentType = "application/zip";
  }

  await pool.query(
    `INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata_json)
     VALUES ($1, 'DELIVERABLE_DOWNLOADED', 'SERVICE_EXECUTION', $2, $3::jsonb)`,
    [user.id, row.id, JSON.stringify({ format, bytes: buffer.byteLength, serviceCode: row.service_code })]
  );

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(buffer.byteLength),
      "X-Content-Type-Options": "nosniff",
    },
  });
}
