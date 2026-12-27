import { NextResponse } from "next/server";
import { reverifyStoredAttestation } from "@/lib/primus";
import { checkReverifyRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { getStampById, isValidStampIdFormat, recordReverificationResult } from "@/lib/store";
import { decodeAndVerifyStampToken } from "@/lib/token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!isValidStampIdFormat(id)) {
    return NextResponse.json({ error: "Invalid stamp ID." }, { status: 400 });
  }

  const clientIp = getClientIpFromHeaders(request.headers);
  const rateLimit = checkReverifyRateLimit(clientIp, id);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: rateLimit.reason },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  let bodyToken: string | undefined;
  try {
    const body = (await request.json()) as { token?: unknown } | null;
    if (body && typeof body.token === "string" && body.token.length > 0) {
      bodyToken = body.token;
    }
  } catch {
    // Empty or non-JSON body is fine
  }

  let record = await getStampById(id);
  const fromStore = Boolean(record);
  if (!record && bodyToken) {
    record = await decodeAndVerifyStampToken(bodyToken, id);
  }

  if (!record) {
    return NextResponse.json({ error: "RateStamp not found." }, { status: 404 });
  }

  const result = await reverifyStoredAttestation(record);
  const checkedAt = new Date().toISOString();

  if (fromStore) {
    await recordReverificationResult(id, result.valid, checkedAt);
  }

  return NextResponse.json(
    {
      ...result,
      checkedAt,
    },
    { status: 200 }
  );
}
