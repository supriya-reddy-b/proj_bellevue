import { randomUUID } from "node:crypto";
import { dbNow, getDb } from "@/lib/db";
import { ensureCandidateFolder, ensureOfferOsFolders, listFolderItems } from "@/lib/box";
import type { Classification } from "@/lib/types";

export async function getDashboardData() {
  const db = getDb();
  const candidateRows = db.prepare("SELECT * FROM candidates ORDER BY created_at DESC").all() as Array<Record<string, string>>;
  const commonDocs = db.prepare("SELECT * FROM documents WHERE scope = 'COMMON' ORDER BY uploaded_at DESC").all() as Array<Record<string, string>>;

  return {
    candidates: candidateRows.map((candidate) => {
      const fileCount = db.prepare(
        "SELECT COUNT(*) as count FROM documents WHERE candidate_id = ? AND scope = 'CANDIDATE'"
      ).get(candidate.id) as { count: number };

      return {
        id: candidate.slug,
        name: candidate.name,
        email: candidate.email,
        role: candidate.role,
        status: candidate.status === "ACTIVE" ? "Active" : "Invited",
        files: `${fileCount.count} files`,
        offerDetails: candidate.offer_status_label ? "Completed" : "Not added",
        lastUpdated: new Date(candidate.updated_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        })
      };
    }),
    commonDocuments: commonDocs.map((doc) => ({
      name: doc.name,
      uploaded: new Date(doc.uploaded_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }),
      size: doc.box_file_id ? "Box file" : "Local seed"
    }))
  };
}

export async function getCandidateDetail(slug: string) {
  const db = getDb();
  const candidate = db.prepare("SELECT * FROM candidates WHERE slug = ? LIMIT 1").get(slug) as Record<string, string> | undefined;
  if (!candidate) {
    return null;
  }

  const documents = db.prepare("SELECT * FROM documents WHERE candidate_id = ? OR scope = 'COMMON' ORDER BY uploaded_at DESC").all(candidate.id) as Array<Record<string, string>>;
  const intelligence = db.prepare("SELECT * FROM candidate_intelligence WHERE candidate_id = ? LIMIT 1").get(candidate.id) as Record<string, string> | undefined;
  const activities = db.prepare("SELECT * FROM candidate_activities WHERE candidate_id = ? ORDER BY created_at DESC LIMIT 10").all(candidate.id) as Array<Record<string, string>>;
  const escalations = db.prepare("SELECT * FROM escalations WHERE candidate_id = ? AND status = 'OPEN' ORDER BY created_at DESC").all(candidate.id) as Array<Record<string, string>>;
  const conversation = db.prepare("SELECT * FROM conversations WHERE candidate_id = ? ORDER BY created_at ASC LIMIT 1").get(candidate.id) as Record<string, string> | undefined;
  const messages = conversation
    ? (db.prepare("SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC").all(conversation.id) as Array<Record<string, string>>)
    : [];
  const auditLogs = db.prepare("SELECT * FROM audit_logs WHERE candidate_id = ? ORDER BY created_at DESC").all(candidate.id) as Array<Record<string, string>>;

  return { candidate, documents, intelligence, activities, escalations, conversation, messages, auditLogs };
}

export async function syncCandidateBoxFolder(candidateId: string, slug: string) {
  const db = getDb();
  const folder = await ensureCandidateFolder(slug);
  db.prepare("UPDATE candidates SET box_folder_id = ?, updated_at = ? WHERE id = ?").run(folder.id, dbNow(), candidateId);
  return folder;
}

export async function syncBoxDocuments(candidateId?: string) {
  const db = getDb();

  try {
    const { commonFolder } = await ensureOfferOsFolders();
    const commonItems = await listFolderItems(commonFolder.id);

    for (const item of commonItems.entries.filter((entry) => entry.type === "file")) {
      const existing = db.prepare("SELECT id FROM documents WHERE box_file_id = ? AND scope = 'COMMON' LIMIT 1").get(item.id) as { id: string } | undefined;
      if (existing) {
        db.prepare("UPDATE documents SET name = ?, box_shared_url = ? WHERE id = ?").run(item.name, item.shared_link?.url ?? null, existing.id);
      } else {
        db.prepare("INSERT INTO documents (id, candidate_id, scope, name, box_file_id, box_shared_url, uploaded_at, summary) VALUES (?, NULL, 'COMMON', ?, ?, ?, ?, NULL)")
          .run(randomUUID(), item.name, item.id, item.shared_link?.url ?? null, dbNow());
      }
    }

    if (!candidateId) {
      return;
    }

    const candidate = db.prepare("SELECT box_folder_id FROM candidates WHERE id = ? LIMIT 1").get(candidateId) as { box_folder_id: string | null } | undefined;
    if (!candidate?.box_folder_id) {
      return;
    }

    const items = await listFolderItems(candidate.box_folder_id);
    for (const item of items.entries.filter((entry) => entry.type === "file")) {
      const existing = db.prepare("SELECT id FROM documents WHERE candidate_id = ? AND box_file_id = ? LIMIT 1").get(candidateId, item.id) as { id: string } | undefined;
      if (existing) {
        db.prepare("UPDATE documents SET name = ?, box_shared_url = ? WHERE id = ?").run(item.name, item.shared_link?.url ?? null, existing.id);
      } else {
        db.prepare("INSERT INTO documents (id, candidate_id, scope, name, box_file_id, box_shared_url, uploaded_at, summary) VALUES (?, ?, 'CANDIDATE', ?, ?, ?, ?, NULL)")
          .run(randomUUID(), candidateId, item.name, item.id, item.shared_link?.url ?? null, dbNow());
      }
    }
  } catch {
    // Box sync remains best-effort during local development.
  }
}

export async function createCandidateMessage(
  candidateId: string,
  conversationId: string,
  content: string,
  classification: Classification,
  answer: string,
  confidence: number,
  sources: string[]
) {
  const db = getDb();
  const questionId = randomUUID();
  db.prepare("INSERT INTO messages (id, conversation_id, role, content, classification, confidence, created_at) VALUES (?, ?, 'CANDIDATE', ?, NULL, NULL, ?)")
    .run(questionId, conversationId, content, dbNow());
  db.prepare("INSERT INTO messages (id, conversation_id, role, content, classification, confidence, created_at) VALUES (?, ?, 'ASSISTANT', ?, ?, ?, ?)")
    .run(randomUUID(), conversationId, answer, classification, confidence, dbNow());
  db.prepare("INSERT INTO audit_logs (id, candidate_id, message_id, question, classification, retrieved_docs_json, confidence, escalated, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(randomUUID(), candidateId, questionId, content, classification, JSON.stringify(sources), confidence, classification === "GREEN" ? 0 : 1, dbNow());
  db.prepare("UPDATE conversations SET updated_at = ? WHERE id = ?").run(dbNow(), conversationId);
}

export function mapCandidateProfile(detail: NonNullable<Awaited<ReturnType<typeof getCandidateDetail>>>) {
  const { candidate, documents, intelligence, messages, escalations } = detail;
  const preview = [];

  for (const message of messages.slice(-6)) {
    if (message.role === "ASSISTANT") {
      continue;
    }

    preview.push({
      initials: message.role === "HR" ? "JR" : "AR",
      name: message.role === "HR" ? candidate.recruiter_name ?? "Recruiter" : candidate.name,
      role: message.role === "HR" ? "Recruiter" : "Candidate",
      message: message.content,
      time: new Date(message.created_at).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
      })
    });
  }

  const intel = intelligence
    ? {
        interests: JSON.parse(intelligence.interests_json) as string[],
        recentSignals: JSON.parse(intelligence.recent_signals_json) as string[],
        talkingPoints: JSON.parse(intelligence.talking_points_json) as string[]
      }
    : { interests: [], recentSignals: [], talkingPoints: [] };

  return {
    profile: {
      name: candidate.name,
      role: candidate.role,
      email: candidate.email,
      phone: "(415) 555-0198",
      location: candidate.location ?? "Remote",
      status: candidate.offer_status_label ?? "Invited",
      applicationId: `CND-${candidate.id.slice(0, 8).toUpperCase()}`,
      source: "LinkedIn",
      appliedOn: new Date(candidate.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }),
      currentStage: candidate.offer_status_label ?? "Invited",
      expectedStart: "Jun 17, 2024",
      recruiter: candidate.recruiter_name ?? "Jamie Lee"
    },
    uploadedDocuments: documents.map((doc) => ({
      id: doc.id,
      name: doc.name,
      uploaded: new Date(doc.uploaded_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }),
      action: doc.box_shared_url ? "Download" : undefined,
      url: doc.box_shared_url ?? undefined,
      scope: doc.scope
    })),
    chatPreview: preview,
    concernSignals: [
      { label: "Compensation", level: "High", tone: "bg-red-50 text-danger" },
      { label: "Equity", level: "Medium", tone: "bg-amber-50 text-warning" },
      { label: "Remote Work", level: "Low", tone: "bg-green-50 text-success" }
    ],
    apifySignals: intel.recentSignals,
    closingActions: intel.talkingPoints,
    pendingEscalation: escalations[0]
      ? {
          id: escalations[0].id,
          title: escalations[0].category,
          detail: escalations[0].question,
          requested: new Date(escalations[0].created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          })
        }
      : null
  };
}
