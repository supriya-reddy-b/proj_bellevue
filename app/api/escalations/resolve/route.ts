import { NextResponse } from "next/server";
import { dbNow, getDb } from "@/lib/db";

export async function POST(request: Request) {
  const { escalationId } = (await request.json()) as { escalationId?: string };

  if (!escalationId) {
    return NextResponse.json({ error: "escalationId is required." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("UPDATE escalations SET status = 'RESOLVED', resolved_at = ? WHERE id = ?").run(dbNow(), escalationId);

  return NextResponse.json({ ok: true });
}
