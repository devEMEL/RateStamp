import { describe, expect, it } from "vitest";
import { validateAndCanonicalizeStampInput } from "../validation";

describe("validateAndCanonicalizeStampInput", () => {
  it("normalizes currency codes and builds canonical fxratesapi URL", () => {
    const res = validateAndCanonicalizeStampInput(" usd ", "ngn", "INV-101", "2500");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.baseCurrency).toBe("USD");
      expect(res.data.quoteCurrency).toBe("NGN");
      expect(res.data.canonicalApiUrl).toBe(
        "https://api.fxratesapi.com/latest?base=USD&currencies=NGN"
      );
      expect(res.data.invoiceContext).toEqual({
        invoiceRef: "INV-101",
        invoiceAmount: 2500,
      });
    }
  });

  it("rejects identical base and quote currencies", () => {
    const res = validateAndCanonicalizeStampInput("USD", "USD");
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.field).toBe("quoteCurrency");
    }
  });

  it("rejects invalid currency code formats", () => {
    const res = validateAndCanonicalizeStampInput("US", "NGN");
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.field).toBe("baseCurrency");
    }
  });

  it("rejects non-positive invoice amounts", () => {
    const res = validateAndCanonicalizeStampInput("USD", "NGN", "", -50);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.field).toBe("invoiceAmount");
    }
  });
});
