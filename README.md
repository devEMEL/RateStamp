# RateStamp

**Proof of the rate on invoice day.**  
Verifiable exchange rate proofs for invoices, powered by Primus zkTLS.

## What it proves (and does not prove)

A RateStamp proves that `https://api.fxratesapi.com/latest?base=<BASE>&currencies=<QUOTE>` returned a specific exchange rate and provider timestamp at the time the Primus zkTLS attestation was checked.

It does **not** prove the rate your bank, card issuer, fintech app, or parallel market would give, nor does it prove that an invoice was sent or paid. Optional invoice reference and amount fields are user-supplied context and are not attested by the rate API.

## Architecture & Primus Runtime

- **Framework:** Next.js App Router, React, TypeScript, Tailwind CSS
- **Primus SDK:** `@primuslabs/zktls-core-sdk` (`0.3.9`) running server-side in Node.js (`proxytls` mode) with zero browser extension, wallet, or user account required.
- **Persistence:** File-based JSON storage (`.data/stamps.json`, with OS temp fallback) — no database required.

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `PRIMUS_APP_ID` | Yes | Primus App ID |
| `PRIMUS_APP_SECRET` | Yes | Primus App Secret (**server-only**) |
| `PRIMUS_SUBJECT_ADDRESS` | No | Optional subject address (defaults to `0x0000...0000`) |
| `APP_BASE_URL` | Prod | Public deployed origin |

## Local Development & Verification

```bash
npm install
npm test
npm run build
npm run dev
```

## API Surface

- `POST /api/stamps` — Validates currency pair (and optional invoice context), checks `fxratesapi.com`, runs Primus zkTLS attestation + claim binding, persists immutable stamp, returns `stampId` & `stampUrl`.
- `GET /api/stamps/:id` — Returns public stamp data and attestation inspector fields.
- `POST /api/stamps/:id/verify` — Rate-limited re-verification of the stored immutable attestation.
- `GET /api/health` — Service health & configuration status.
