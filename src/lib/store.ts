import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { computeAttestationSha256 } from "./crypto";
import type { PublicRateStampView, RateStampRecord } from "./types";

const PRIMARY_STORE_PATH = path.join(process.cwd(), ".data", "stamps.json");
const FALLBACK_STORE_PATH = path.join(os.tmpdir(), "ratestamp-stamps.json");

let activeStorePath = PRIMARY_STORE_PATH;

export function getStorageMode(): "file" {
  return "file";
}

async function readLocalStore(): Promise<Record<string, RateStampRecord>> {
  for (const candidate of [activeStorePath, PRIMARY_STORE_PATH, FALLBACK_STORE_PATH]) {
    try {
      const raw = await fs.readFile(/*turbopackIgnore: true*/ candidate, "utf8");
      activeStorePath = candidate;
      return JSON.parse(raw) as Record<string, RateStampRecord>;
    } catch {
      // Try next candidate
    }
  }
  return {};
}

async function writeLocalStore(data: Record<string, RateStampRecord>): Promise<void> {
  const serialized = JSON.stringify(data, null, 2);
  try {
    await fs.mkdir(path.dirname(activeStorePath), { recursive: true });
    await fs.writeFile(activeStorePath, serialized, "utf8");
  } catch {
    activeStorePath = FALLBACK_STORE_PATH;
    await fs.mkdir(path.dirname(FALLBACK_STORE_PATH), { recursive: true });
    await fs.writeFile(FALLBACK_STORE_PATH, serialized, "utf8");
  }
}

export function generateStampId(): string {
  return crypto.randomBytes(16).toString("base64url");
}

export function isValidStampIdFormat(id: string): boolean {
  return /^[A-Za-z0-9_-]{16,64}$/.test(id);
}

export async function saveStamp(record: RateStampRecord): Promise<void> {
  const store = await readLocalStore();
  if (store[record.stampId]) {
    throw new Error("Stamp ID collision");
  }
  store[record.stampId] = record;
  await writeLocalStore(store);
}

export async function getStampById(stampId: string): Promise<RateStampRecord | null> {
  if (!isValidStampIdFormat(stampId)) {
    return null;
  }
  const store = await readLocalStore();
  return store[stampId] ?? null;
}

export async function recordReverificationResult(
  stampId: string,
  passed: boolean,
  checkedAtIso: string
): Promise<void> {
  const store = await readLocalStore();
  const existing = store[stampId];
  if (!existing) return;
  existing.lastReverifiedAt = checkedAtIso;
  existing.lastReverifyPassed = passed;
  await writeLocalStore(store);
}

export function toPublicStampView(record: RateStampRecord): PublicRateStampView {
  const computedSha256 = computeAttestationSha256(record.attestationJson);
  const evidenceSha256 = record.evidenceSha256 || computedSha256;
  const evidenceIntegrityMatch = computedSha256 === evidenceSha256;
  const hasSignatures =
    Array.isArray(record.attestationJson.signatures) &&
    record.attestationJson.signatures.length > 0;

  return {
    stampId: record.stampId,
    baseCurrency: record.baseCurrency,
    quoteCurrency: record.quoteCurrency,
    canonicalApiUrl: record.canonicalApiUrl,
    primusVerified: record.primusVerified,
    ecdsaVerified: Boolean(record.primusVerified && hasSignatures),
    verifiedAt: record.verifiedAt,
    createdAt: record.createdAt,
    attestorAddresses: record.attestorAddresses,
    extractedClaim: record.extractedClaim,
    ...(record.invoiceContext ? { invoiceContext: record.invoiceContext } : {}),
    evidenceSha256,
    evidenceIntegrityMatch,
    schemaVersion: record.schemaVersion,
    ...(record.lastReverifiedAt ? { lastReverifiedAt: record.lastReverifiedAt } : {}),
    ...(typeof record.lastReverifyPassed === "boolean"
      ? { lastReverifyPassed: record.lastReverifyPassed }
      : {}),
    attestationInspector: {
      recipient: record.attestationJson.recipient,
      requestUrl: record.attestationJson.request.url,
      requestMethod: record.attestationJson.request.method,
      timestamp: record.attestationJson.timestamp,
      data: record.attestationJson.data,
      signatures: record.attestationJson.signatures,
      attestors: record.attestationJson.attestors ?? [],
    },
  };
}
