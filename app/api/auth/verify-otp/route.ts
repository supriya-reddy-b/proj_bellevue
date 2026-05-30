import { NextResponse } from "next/server";
import { verifyOtp } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  const { email, code } = (await request.json()) as { email?: string; code?: string };

  if (!email || !code) {
    return NextResponse.json({ error: "Email and code are required." }, { status: 400 });
  }

  const db = getDb();
  const candidate = db.prepare("SELECT id, slug FROM candidates WHERE email = ? LIMIT 1").get(email.toLowerCase()) as { id: string; slug: string } | undefined;

  if (!candidate) {
    return NextResponse.json({ error: "Candidate not found." }, { status: 404 });
  }

  const session = await verifyOtp(candidate.id, code);

  if (!session) {
    return NextResponse.json({ error: "Invalid or expired code." }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    redirectTo: `/portal/${candidate.slug}`
  });
}
