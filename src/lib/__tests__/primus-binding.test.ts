import { describe, expect, it } from "vitest";
import { validateRateClaimBinding } from "../primus";
import type { AttestationRecord } from "../types";

const BASE_URL = "https://api.fxratesapi.com/latest?base=USD&currencies=NGN";

function makeAttestation(overrides?: Partial<AttestationRecord>): AttestationRecord {
  return {
    recipient: "0x0000000000000000000000000000000000000000",
    request: {
      url: BASE_URL,
      method: "GET",
    },
    data: JSON.stringify({
      base: "USD",
      rate: "1393.5152444415",
      date: "2026-12-27T10:20:00.000Z",
    }),
    timestamp: 1798366848391,
    signatures: ["0xsignature"],
    ...overrides,
  };
}

describe("validateRateClaimBinding", () => {
  it("accepts a valid attestation bound to the canonical URL and pair", () => {
    const res = validateRateClaimBinding(makeAttestation(), BASE_URL, "USD", "NGN", {
      nowMs: 1798366850000,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.claim.base).toBe("USD");
      expect(res.claim.quote).toBe("NGN");
      expect(res.claim.numericRate).toBeCloseTo(1393.5152444415);
    }
  });

  it("rejects mismatched request URL", () => {
    const res = validateRateClaimBinding(
      makeAttestation({ request: { url: "https://evil.example/latest", method: "GET" } }),
      BASE_URL,
      "USD",
      "NGN",
      { skipFreshnessCheck: true }
    );
    expect(res.ok).toBe(false);
  });

  it("rejects mismatched base currency", () => {
    const res = validateRateClaimBinding(
      makeAttestation({
        data: JSON.stringify({ base: "EUR", rate: "1495.2", date: "2026-12-27T10:20:00.000Z" }),
      }),
      BASE_URL,
      "USD",
      "NGN",
      { skipFreshnessCheck: true }
    );
    expect(res.ok).toBe(false);
  });

  it("rejects stale timestamps when freshness check is active", () => {
    const res = validateRateClaimBinding(makeAttestation(), BASE_URL, "USD", "NGN", {
      nowMs: 1798366848391 + 60 * 60 * 1000,
    });
    expect(res.ok).toBe(false);
  });
});
