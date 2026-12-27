export type RateApiCheckResult =
  | {
      ok: true;
      base: string;
      quote: string;
      rate: number;
      apiDate: string;
    }
  | {
      ok: false;
      code: "PAIR_NOT_SUPPORTED" | "RATE_API_ERROR" | "RATE_API_TIMEOUT";
      status: number;
      message: string;
    };

export async function fetchPublicRateMetadata(
  canonicalApiUrl: string,
  baseCurrency: string,
  quoteCurrency: string
): Promise<RateApiCheckResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(canonicalApiUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (res.status === 400 || res.status === 404 || res.status === 422) {
      return {
        ok: false,
        code: "PAIR_NOT_SUPPORTED",
        status: 404,
        message: `Currency pair ${baseCurrency}/${quoteCurrency} was not found on fxratesapi.com.`,
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        code: "RATE_API_ERROR",
        status: 502,
        message: `Public rate API returned HTTP ${res.status}. Please retry shortly.`,
      };
    }

    const payload = (await res.json()) as {
      success?: boolean;
      base?: string;
      date?: string;
      rates?: Record<string, unknown>;
    };

    const rawRate = payload?.rates?.[quoteCurrency];
    const numericRate = typeof rawRate === "number" ? rawRate : Number(rawRate);

    if (
      !payload?.success ||
      payload.base !== baseCurrency ||
      !Number.isFinite(numericRate) ||
      numericRate <= 0
    ) {
      return {
        ok: false,
        code: "PAIR_NOT_SUPPORTED",
        status: 404,
        message: `Public rate API did not return a valid rate for ${baseCurrency}/${quoteCurrency}.`,
      };
    }

    return {
      ok: true,
      base: payload.base,
      quote: quoteCurrency,
      rate: numericRate,
      apiDate: typeof payload.date === "string" ? payload.date : new Date().toISOString(),
    };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return {
        ok: false,
        code: "RATE_API_TIMEOUT",
        status: 504,
        message: "Timed out while checking the public rate API. Please retry.",
      };
    }
    return {
      ok: false,
      code: "RATE_API_ERROR",
      status: 502,
      message: "Unable to reach fxratesapi.com to verify currency pair availability.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
