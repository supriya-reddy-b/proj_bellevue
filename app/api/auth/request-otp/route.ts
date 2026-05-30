import { NextResponse } from "next/server";
import { issueOtp } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  const { email } = (await request.json()) as { email?: string };

  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  const db = getDb();
  const candidate = db.prepare("SELECT id, slug FROM candidates WHERE email = ? LIMIT 1").get(email.toLowerCase()) as { id: string; slug: string } | undefined;

  if (!candidate) {
    return NextResponse.json({ error: "Candidate not found." }, { status: 404 });
  }

  const otp = await issueOtp(candidate.id);

  return NextResponse.json({
    ok: true,
    candidateSlug: candidate.slug,
    otpPreview: otp.code
  });
}
