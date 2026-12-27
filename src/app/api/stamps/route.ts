import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { computeAttestationSha256 } from "@/lib/crypto";
import { logEvent } from "@/lib/logger";
import { generateAndVerifyRateProof } from "@/lib/primus";
import { fetchPublicRateMetadata } from "@/lib/rate-api";
import {
  acquireAttestationSlot,
  checkStampCreationRateLimit,
  getClientIpFromHeaders,
  releaseAttestationSlot,
} from "@/lib/rate-limit";
import { generateStampId, saveStamp } from "@/lib/store";
import { encodeStampToken } from "@/lib/token";
import type { RateStampRecord } from "@/lib/types";
import { validateAndCanonicalizeStampInput } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  const correlationId = crypto.randomUUID();
  const clientIp = getClientIpFromHeaders(request.headers);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON.", correlationId },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request payload.", correlationId },
      { status: 400 }
    );
  }

  const {
    baseCurrency: rawBase,
    quoteCurrency: rawQuote,
    invoiceRef: rawRef,
    invoiceAmount: rawAmount,
  } = body as Record<string, unknown>;

  const validated = validateAndCanonicalizeStampInput(rawBase, rawQuote, rawRef, rawAmount);
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, field: validated.field, correlationId },
      { status: 400 }
    );
  }

  const { baseCurrency, quoteCurrency, canonicalApiUrl, invoiceContext } = validated.data;
  const normalizedKey = `${baseCurrency}/${quoteCurrency}`;

  const rateLimit = checkStampCreationRateLimit(clientIp, normalizedKey);
  if (!rateLimit.allowed) {
    logEvent("warn", "stamp.rate_limited", correlationId, { baseCurrency, quoteCurrency });
    return NextResponse.json(
      { error: rateLimit.reason, correlationId },
      {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  logEvent("info", "stamp.lookup_started", correlationId, { baseCurrency, quoteCurrency });

  const apiCheck = await fetchPublicRateMetadata(canonicalApiUrl, baseCurrency, quoteCurrency);
  if (!apiCheck.ok) {
    logEvent("warn", "stamp.rate_lookup_failed", correlationId, {
      baseCurrency,
      quoteCurrency,
      code: apiCheck.code,
    });
    return NextResponse.json(
      { error: apiCheck.message, code: apiCheck.code, correlationId },
      { status: apiCheck.status }
    );
  }

  if (!acquireAttestationSlot()) {
    return NextResponse.json(
      {
        error: "Attestation service is currently busy. Please retry in a few seconds.",
        code: "CONCURRENCY_LIMIT",
        correlationId,
      },
      { status: 503 }
    );
  }

  try {
    logEvent("info", "stamp.primus_started", correlationId, { baseCurrency, quoteCurrency });
    const proof = await generateAndVerifyRateProof(
      canonicalApiUrl,
      baseCurrency,
      quoteCurrency
    );

    if (!proof.ok) {
      logEvent("warn", "stamp.primus_failed", correlationId, {
        baseCurrency,
        quoteCurrency,
        code: proof.code,
      });
      const status =
        proof.code === "PRIMUS_NOT_CONFIGURED"
          ? 503
          : proof.code === "CLAIM_MISMATCH" || proof.code === "VERIFICATION_FAILED"
            ? 422
            : 502;
      return NextResponse.json(
        { error: proof.message, code: proof.code, correlationId },
        { status }
      );
    }

    const nowIso = new Date().toISOString();
    const stampId = generateStampId();
    const evidenceSha256 = computeAttestationSha256(proof.attestation);

    const record: RateStampRecord = {
      stampId,
      baseCurrency,
      quoteCurrency,
      canonicalApiUrl,
      attestationJson: proof.attestation,
      primusVerified: true,
      verifiedAt: nowIso,
      createdAt: nowIso,
      attestorAddresses: proof.attestorAddresses,
      extractedClaim: proof.claim,
      ...(invoiceContext ? { invoiceContext } : {}),
      evidenceSha256,
      schemaVersion: 1,
    };

    await saveStamp(record);
    logEvent("info", "stamp.created", correlationId, {
      stampId,
      baseCurrency,
      quoteCurrency,
      rate: proof.claim.rate,
    });

    const configuredBaseUrl = process.env.APP_BASE_URL?.trim().replace(/\/$/, "");
    const hostHeader =
      request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
    const isLocalHost =
      hostHeader.startsWith("localhost") || hostHeader.startsWith("127.0.0.1");
    const protoHeader =
      request.headers.get("x-forwarded-proto") || (isLocalHost ? "http" : "https");
    const requestOrigin = hostHeader ? `${protoHeader}://${hostHeader}` : "";
    const baseUrl = isLocalHost ? requestOrigin : configuredBaseUrl || requestOrigin;

    const token = encodeStampToken(record);
    const stampPath = `/stamps/${stampId}?d=${token}`;
    const stampUrl = baseUrl ? `${baseUrl}${stampPath}` : stampPath;

    return NextResponse.json(
      {
        stampId,
        stampPath,
        stampUrl,
        baseCurrency,
        quoteCurrency,
        canonicalApiUrl,
        primusVerified: true,
        ecdsaVerified: true,
        evidenceSha256,
        verifiedAt: nowIso,
        extractedClaim: record.extractedClaim,
        ...(record.invoiceContext ? { invoiceContext: record.invoiceContext } : {}),
      },
      { status: 201 }
    );
  } catch (err) {
    logEvent("error", "stamp.unexpected_error", correlationId, {
      message: err instanceof Error ? err.message : "Unknown error",
    });
    return NextResponse.json(
      { error: "Unable to create RateStamp right now. Please try again.", correlationId },
      { status: 500 }
    );
  } finally {
    releaseAttestationSlot();
  }
}
