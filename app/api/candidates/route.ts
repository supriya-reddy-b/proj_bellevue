import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { generateCandidateIntelligence } from "@/lib/apify";
import { dbNow, getDb } from "@/lib/db";
import { syncCandidateBoxFolder } from "@/lib/data";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    role?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    websiteUrl?: string;
  };

  if (!body.name || !body.email || !body.role) {
    return NextResponse.json({ error: "Name, email, and role are required." }, { status: 400 });
  }

  const db = getDb();
  const now = dbNow();
  const candidateId = randomUUID();
  const baseSlug = slugify(body.name);
  let slug = baseSlug;
  let index = 1;

  while (db.prepare("SELECT id FROM candidates WHERE slug = ? LIMIT 1").get(slug)) {
    slug = `${baseSlug}-${index}`;
    index += 1;
  }

  db.prepare(
    `INSERT INTO candidates
     (id, slug, name, email, role, status, location, recruiter_name, offer_status_label, box_folder_id, created_at, updated_at, linkedin_url, github_url, website_url)
     VALUES (?, ?, ?, ?, ?, 'INVITED', NULL, 'Jamie Lee', NULL, NULL, ?, ?, ?, ?, ?)`
  ).run(
    candidateId,
    slug,
    body.name,
    body.email.toLowerCase(),
    body.role,
    now,
    now,
    body.linkedinUrl ?? null,
    body.githubUrl ?? null,
    body.websiteUrl ?? null
  );

  db.prepare("INSERT INTO conversations (id, candidate_id, created_at, updated_at) VALUES (?, ?, ?, ?)").run(
    randomUUID(),
    candidateId,
    now,
    now
  );

  await syncCandidateBoxFolder(candidateId, slug);

  const intelligence = await generateCandidateIntelligence({
    linkedinUrl: body.linkedinUrl ?? null,
    githubUrl: body.githubUrl ?? null,
    websiteUrl: body.websiteUrl ?? null
  });

  db.prepare(
    `INSERT INTO candidate_intelligence
     (id, candidate_id, interests_json, recent_signals_json, talking_points_json, generated_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    candidateId,
    JSON.stringify(intelligence.interests),
    JSON.stringify(intelligence.recentSignals),
    JSON.stringify(intelligence.talkingPoints),
    now
  );

  return NextResponse.json({ ok: true, slug });
}
