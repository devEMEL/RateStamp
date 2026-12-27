import { NextResponse } from "next/server";
import { getStampById, isValidStampIdFormat, toPublicStampView } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!isValidStampIdFormat(id)) {
    return NextResponse.json({ error: "Invalid stamp ID." }, { status: 400 });
  }

  const record = await getStampById(id);
  if (!record) {
    return NextResponse.json({ error: "RateStamp not found." }, { status: 404 });
  }

  return NextResponse.json(toPublicStampView(record), { status: 200 });
}
