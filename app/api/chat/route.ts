import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedCandidate } from "@/lib/auth";
import { generateAnswer } from "@/lib/ai";
import { createCandidateMessage } from "@/lib/data";
import { dbNow, getDb } from "@/lib/db";
import type { DocumentRecord } from "@/lib/types";

export async function POST(request: Request) {
  const db = getDb();
  const candidate = await getAuthenticatedCandidate();

  if (!candidate) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { message } = (await request.json()) as { message?: string };

  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  const conversation = db.prepare("SELECT id FROM conversations WHERE candidate_id = ? ORDER BY created_at ASC LIMIT 1").get(candidate.id) as { id: string } | undefined;
  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }
  const rows = db.prepare("SELECT * FROM documents WHERE scope = 'COMMON' OR candidate_id = ?").all(candidate.id) as Array<Record<string, string | null>>;
  const documents: DocumentRecord[] = rows.map((row) => ({
    id: row.id ?? "",
    candidateId: row.candidate_id,
    scope: (row.scope as "COMMON" | "CANDIDATE") ?? "COMMON",
    name: row.name ?? "",
    boxFileId: row.box_file_id,
    boxSharedUrl: row.box_shared_url,
    uploadedAt: row.uploaded_at ?? "",
    summary: row.summary
  }));

  const result = await generateAnswer(message, documents);

  await createCandidateMessage(
    candidate.id,
    conversation.id,
    message,
    result.classification,
    result.answer,
    result.confidence,
    result.sources
  );

  if (result.classification === "YELLOW" || result.classification === "RED") {
    db.prepare("INSERT INTO escalations (id, candidate_id, question, category, priority, status, suggested_response, created_at) VALUES (?, ?, ?, ?, ?, 'OPEN', ?, ?)")
      .run(
        randomUUID(),
        candidate.id,
        message,
        result.classification === "RED" ? "Sensitive" : "Approval request",
        result.classification === "RED" ? "High" : "Medium",
        result.classification === "RED" ? "Human review required before responding." : "Acknowledge the request and route to recruiter review.",
        dbNow()
      );
  }

  return NextResponse.json(result);
}
