import { NextResponse } from "next/server";
import { getPrimusConfigStatus } from "@/lib/primus";
import { getStorageMode } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const primusStatus = getPrimusConfigStatus();
  return NextResponse.json(
    {
      status: "ok",
      service: "RateStamp",
      primusConfigured: primusStatus.configured,
      storage: getStorageMode(),
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
