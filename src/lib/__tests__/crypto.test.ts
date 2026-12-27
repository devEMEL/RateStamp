import { describe, expect, it } from "vitest";
import { canonicalizeJson, computeAttestationSha256 } from "../crypto";
import type { AttestationRecord } from "../types";

describe("canonicalizeJson & computeAttestationSha256", () => {
  it("produces identical hashes regardless of object key order", () => {
    const a: AttestationRecord = {
      recipient: "0x0000000000000000000000000000000000000000",
      request: { url: "https://api.fxratesapi.com/latest?base=USD&currencies=NGN", method: "GET" },
      data: JSON.stringify({ base: "USD", rate: "1393.5", date: "2026-12-27T10:20:00.000Z" }),
      timestamp: 1798366848391,
      signatures: ["0xsig"],
    };

    const b = {
      signatures: ["0xsig"],
      timestamp: 1798366848391,
      data: JSON.stringify({ base: "USD", rate: "1393.5", date: "2026-12-27T10:20:00.000Z" }),
      request: { method: "GET", url: "https://api.fxratesapi.com/latest?base=USD&currencies=NGN" },
      recipient: "0x0000000000000000000000000000000000000000",
    } as AttestationRecord;

    expect(canonicalizeJson(a)).toBe(canonicalizeJson(b));
    expect(computeAttestationSha256(a)).toBe(computeAttestationSha256(b));
  });
});
