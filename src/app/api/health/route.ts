import { NextResponse } from "next/server";
import { BRAND_CONFIG } from "@/config/brand";
import { checkDbHealth } from "@/lib/db";

export async function GET() {
  const db = await checkDbHealth();
  return NextResponse.json({
    service: BRAND_CONFIG.name,
    residency: BRAND_CONFIG.dataResidencyRegion,
    runtimeMode: "DETERMINISTIC_CORE_BOUNDED_AI",
    intentThreshold: BRAND_CONFIG.flywheel.intentConfidenceThreshold,
    database: db,
    timestamp: new Date().toISOString(),
  });
}
