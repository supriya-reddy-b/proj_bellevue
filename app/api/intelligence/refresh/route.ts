import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { generateCandidateIntelligence } from "@/lib/apify";
import { dbNow, getDb } from "@/lib/db";

export async function POST(request: Request) {
  const { slug } = (await request.json()) as { slug?: string };

  if (!slug) {
    return NextResponse.json({ error: "Candidate slug is required." }, { status: 400 });
  }

  const db = getDb();
  const candidate = db
    .prepare("SELECT id, linkedin_url, github_url, website_url FROM candidates WHERE slug = ? LIMIT 1")
    .get(slug) as
    | {
        id: string;
        linkedin_url: string | null;
        github_url: string | null;
        website_url: string | null;
      }
    | undefined;

  if (!candidate) {
    return NextResponse.json({ error: "Candidate not found." }, { status: 404 });
  }

  const intelligence = await generateCandidateIntelligence({
    linkedinUrl: candidate.linkedin_url,
    githubUrl: candidate.github_url,
    websiteUrl: candidate.website_url
  });

  const existing = db
    .prepare("SELECT id FROM candidate_intelligence WHERE candidate_id = ? LIMIT 1")
    .get(candidate.id) as { id: string } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE candidate_intelligence
       SET interests_json = ?, recent_signals_json = ?, talking_points_json = ?, generated_at = ?
       WHERE id = ?`
    ).run(
      JSON.stringify(intelligence.interests),
      JSON.stringify(intelligence.recentSignals),
      JSON.stringify(intelligence.talkingPoints),
      dbNow(),
      existing.id
    );
  } else {
    db.prepare(
      `INSERT INTO candidate_intelligence
       (id, candidate_id, interests_json, recent_signals_json, talking_points_json, generated_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      randomUUID(),
      candidate.id,
      JSON.stringify(intelligence.interests),
      JSON.stringify(intelligence.recentSignals),
      JSON.stringify(intelligence.talkingPoints),
      dbNow()
    );
  }

  return NextResponse.json({
    ok: true,
    interests: intelligence.interests,
    recentSignals: intelligence.recentSignals,
    talkingPoints: intelligence.talkingPoints
  });
}
