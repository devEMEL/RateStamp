import crypto from "node:crypto";
import type { AttestationRecord } from "./types";

function sortJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonValue);
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const val = (value as Record<string, unknown>)[key];
      if (val !== undefined) {
        sorted[key] = sortJsonValue(val);
      }
    }
    return sorted;
  }
  return value;
}

/**
 * Deterministic canonical JSON stringification (sorted object keys recursively).
 */
export function canonicalizeJson(value: unknown): string {
  return JSON.stringify(sortJsonValue(value));
}

/**
 * Computes a reproducible SHA-256 hex fingerprint of the canonical Primus attestation.
 * Note: SHA-256 fingerprints the stored evidence for integrity comparison; it does not
 * independently prove an exchange rate.
 */
export function computeAttestationSha256(attestation: AttestationRecord): string {
  const canonical = canonicalizeJson(attestation);
  return crypto.createHash("sha256").update(canonical, "utf8").digest("hex");
}
