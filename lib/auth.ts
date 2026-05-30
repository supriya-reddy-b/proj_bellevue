import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { dbNow, getDb } from "@/lib/db";
import { generateOtpCode, generateSessionToken, hashValue } from "@/lib/security";

const SESSION_COOKIE = "offeros_candidate_session";

export async function issueOtp(candidateId: string) {
  const db = getDb();
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + env.OTP_TTL_MINUTES * 60_000);

  db.prepare("UPDATE otp_challenges SET consumed_at = ? WHERE candidate_id = ? AND consumed_at IS NULL").run(dbNow(), candidateId);
  db.prepare("INSERT INTO otp_challenges (id, candidate_id, code_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(generateSessionToken(), candidateId, hashValue(code), expiresAt.toISOString(), dbNow());

  return { code, expiresAt };
}

export async function verifyOtp(candidateId: string, code: string) {
  const db = getDb();
  const challenge = db
    .prepare(
      `SELECT id, code_hash, expires_at
       FROM otp_challenges
       WHERE candidate_id = ? AND consumed_at IS NULL AND expires_at > ?
       ORDER BY created_at DESC LIMIT 1`
    )
    .get(candidateId, dbNow()) as { id: string; code_hash: string; expires_at: string } | undefined;

  if (!challenge || challenge.code_hash !== hashValue(code)) {
    return null;
  }

  db.prepare("UPDATE otp_challenges SET consumed_at = ? WHERE id = ?").run(dbNow(), challenge.id);

  const rawToken = generateSessionToken();
  const expiresAt = new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60_000);

  db.prepare("INSERT INTO candidate_sessions (id, candidate_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(generateSessionToken(), candidateId, hashValue(rawToken), expiresAt.toISOString(), dbNow());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/"
  });

  return { expiresAt };
}

export async function getAuthenticatedCandidate() {
  const db = getDb();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const session = db
    .prepare(
      `SELECT c.*
       FROM candidate_sessions s
       JOIN candidates c ON c.id = s.candidate_id
       WHERE s.token_hash = ? AND s.expires_at > ?
       LIMIT 1`
    )
    .get(hashValue(token), dbNow()) as Record<string, string> | undefined;

  if (!session) {
    return null;
  }

  return {
    id: session.id,
    slug: session.slug,
    name: session.name,
    email: session.email
  };
}
