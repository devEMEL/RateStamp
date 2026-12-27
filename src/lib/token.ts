import zlib from "node:zlib";
import { computeAttestationSha256 } from "./crypto";
import { reverifyStoredAttestation } from "./primus";
import type { RateStampRecord } from "./types";

/**
 * Compresses a RateStampRecord into a URL-safe base64url token so shareable
 * links remain self-contained and verifiable across stateless serverless instances
 * without requiring a database.
 */
export function encodeStampToken(record: RateStampRecord): string {
  const json = JSON.stringify(record);
  const compressed = zlib.deflateRawSync(Buffer.from(json, "utf8"), { level: 9 });
  return compressed.toString("base64url");
}

/**
 * Decodes and cryptographically verifies a self-contained stamp token.
 * Returns null if malformed, tampered, or if Primus ECDSA / claim binding fails.
 */
export async function decodeAndVerifyStampToken(
  token: string,
  expectedStampId: string
): Promise<RateStampRecord | null> {
  if (!token || token.length > 16384) {
    return null;
  }

  let parsed: RateStampRecord;
  try {
    const buf = Buffer.from(token, "base64url");
    const decompressed = zlib.inflateRawSync(buf, { maxOutputLength: 65536 });
    parsed = JSON.parse(decompressed.toString("utf8")) as RateStampRecord;
  } catch {
    return null;
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    parsed.stampId !== expectedStampId ||
    !parsed.attestationJson ||
    typeof parsed.canonicalApiUrl !== "string" ||
    typeof parsed.baseCurrency !== "string" ||
    typeof parsed.quoteCurrency !== "string"
  ) {
    return null;
  }

  const check = await reverifyStoredAttestation({
    attestationJson: parsed.attestationJson,
    canonicalApiUrl: parsed.canonicalApiUrl,
    baseCurrency: parsed.baseCurrency,
    quoteCurrency: parsed.quoteCurrency,
    evidenceSha256: parsed.evidenceSha256,
  });

  if (!check.valid) {
    return null;
  }

  return {
    ...parsed,
    primusVerified: true,
    evidenceSha256: parsed.evidenceSha256 || computeAttestationSha256(parsed.attestationJson),
  };
}
