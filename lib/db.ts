import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { env } from "@/lib/env";

type DbCandidate = {
  id: string;
  slug: string;
  name: string;
  email: string;
  role: string;
  status: string;
  location: string | null;
  recruiter_name: string | null;
  offer_status_label: string | null;
  box_folder_id: string | null;
  created_at: string;
  updated_at: string;
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
};

let dbInstance: DatabaseSync | null = null;

function getDbPath() {
  const url = env.DATABASE_URL.replace(/^file:/, "");
  return resolve(process.cwd(), url);
}

function nowIso() {
  return new Date().toISOString();
}

function execMany(database: DatabaseSync, statements: string[]) {
  for (const statement of statements) {
    database.exec(statement);
  }
}

function seedIfEmpty(database: DatabaseSync) {
  const count = database.prepare("SELECT COUNT(*) as count FROM candidates").get() as { count: number };
  if (count.count > 0) {
    return;
  }

  const createdAt = nowIso();
  const candidateId = randomUUID();
  const conversationId = randomUUID();
  const firstQuestionId = randomUUID();
  const secondQuestionId = randomUUID();

  database
    .prepare(
      `INSERT INTO candidates (
        id, slug, name, email, role, status, location, recruiter_name, offer_status_label, created_at, updated_at,
        linkedin_url, github_url, website_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      candidateId,
      "alex-rivera",
      "Alex Rivera",
      "alex.rivera@gmail.com",
      "Senior Software Engineer",
      "OFFER_SENT",
      "San Francisco, CA (Remote)",
      "Jamie Lee",
      "Offer Sent",
      createdAt,
      createdAt,
      "https://www.linkedin.com/in/alex-rivera-demo",
      "https://github.com/alexrivera-demo",
      "https://alexrivera.dev"
    );

  const documentInsert = database.prepare(
    `INSERT INTO documents
      (id, candidate_id, scope, name, box_file_id, box_shared_url, uploaded_at, summary)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const docs = [
    [randomUUID(), null, "COMMON", "Benefits Guide 2024.pdf", null, null, createdAt, "Overview of medical, dental, vision, PTO, remote support, equipment stipend, and leave policies."],
    [randomUUID(), null, "COMMON", "Equity FAQ.pdf", null, null, createdAt, "Explains vesting schedule, exercise window after termination, and common stock option questions."],
    [randomUUID(), null, "COMMON", "PTO Policy.pdf", null, null, createdAt, "Explains accrual, holidays, sick leave, and manager approval expectations."],
    [randomUUID(), candidateId, "CANDIDATE", "Offer Letter - Draft.pdf", null, null, createdAt, "Alex Rivera offer with title, level, start date target, base salary, equity grant, and signing package."],
    [randomUUID(), candidateId, "CANDIDATE", "Stock Option Agreement.pdf", null, null, createdAt, "Candidate-specific equity terms, grant details, and references to exercise conditions."]
  ];
  for (const doc of docs) {
    documentInsert.run(...doc);
  }

  const activityInsert = database.prepare(
    "INSERT INTO candidate_activities (id, candidate_id, type, detail, created_at) VALUES (?, ?, ?, ?, ?)"
  );
  activityInsert.run(randomUUID(), candidateId, "LOGIN", "Candidate opened portal", createdAt);
  activityInsert.run(randomUUID(), candidateId, "DOCUMENT_VIEW", "Viewed Equity FAQ", createdAt);
  activityInsert.run(randomUUID(), candidateId, "DOCUMENT_VIEW", "Viewed Compensation Guide", createdAt);

  database
    .prepare(
      "INSERT INTO candidate_intelligence (id, candidate_id, interests_json, recent_signals_json, talking_points_json, generated_at) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(
      randomUUID(),
      candidateId,
      JSON.stringify(["AI", "Distributed Systems", "Open Source"]),
      JSON.stringify([
        "Published blog on RAG systems",
        "Active GitHub contributor",
        "Updated LinkedIn last week"
      ]),
      JSON.stringify(["Technical ownership", "Open source culture", "Engineering roadmap"]),
      createdAt
    );

  database
    .prepare("INSERT INTO conversations (id, candidate_id, created_at, updated_at) VALUES (?, ?, ?, ?)")
    .run(conversationId, candidateId, createdAt, createdAt);

  const messageInsert = database.prepare(
    "INSERT INTO messages (id, conversation_id, role, content, classification, confidence, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  messageInsert.run(firstQuestionId, conversationId, "CANDIDATE", "What is the exercise window after I leave?", null, null, createdAt);
  messageInsert.run(randomUUID(), conversationId, "ASSISTANT", "Based on the Equity FAQ, vested options generally must be exercised within 90 days after leaving the company. Please verify against your final signed equity documents.", "GREEN", 0.92, createdAt);
  messageInsert.run(secondQuestionId, conversationId, "CANDIDATE", "Can compensation be adjusted?", null, null, createdAt);
  messageInsert.run(randomUUID(), conversationId, "ASSISTANT", "Thank you. Your recruiter has been notified and will respond shortly.", "YELLOW", 0.98, createdAt);

  database
    .prepare("INSERT INTO escalations (id, candidate_id, question, category, priority, status, suggested_response, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(
      randomUUID(),
      candidateId,
      "Can compensation be adjusted?",
      "Compensation",
      "High",
      "OPEN",
      "Acknowledge the request and confirm that recruiter review is required for compensation changes.",
      createdAt
    );

  database
    .prepare("INSERT INTO audit_logs (id, candidate_id, message_id, question, classification, retrieved_docs_json, confidence, escalated, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(
      randomUUID(),
      candidateId,
      firstQuestionId,
      "What is the exercise window after I leave?",
      "GREEN",
      JSON.stringify(["Equity FAQ.pdf", "Stock Option Agreement.pdf"]),
      0.92,
      0,
      createdAt
    );
}

export function getDb() {
  if (dbInstance) {
    return dbInstance;
  }

  const path = getDbPath();
  mkdirSync(dirname(path), { recursive: true });
  const database = new DatabaseSync(path);
  database.exec("PRAGMA journal_mode = WAL;");

  execMany(database, [
    `CREATE TABLE IF NOT EXISTS candidates (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL,
      status TEXT NOT NULL,
      location TEXT,
      recruiter_name TEXT,
      offer_status_label TEXT,
      box_folder_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      linkedin_url TEXT,
      github_url TEXT,
      website_url TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      classification TEXT,
      confidence REAL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS escalations (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      question TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL,
      status TEXT NOT NULL,
      suggested_response TEXT,
      created_at TEXT NOT NULL,
      resolved_at TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS candidate_activities (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      type TEXT NOT NULL,
      detail TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS candidate_intelligence (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL UNIQUE,
      interests_json TEXT NOT NULL,
      recent_signals_json TEXT NOT NULL,
      talking_points_json TEXT NOT NULL,
      generated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      candidate_id TEXT,
      scope TEXT NOT NULL,
      name TEXT NOT NULL,
      box_file_id TEXT,
      box_shared_url TEXT,
      uploaded_at TEXT NOT NULL,
      summary TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      message_id TEXT,
      question TEXT NOT NULL,
      classification TEXT NOT NULL,
      retrieved_docs_json TEXT NOT NULL,
      confidence REAL,
      escalated INTEGER NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS otp_challenges (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      consumed_at TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS candidate_sessions (
      id TEXT PRIMARY KEY,
      candidate_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`
  ]);

  seedIfEmpty(database);
  dbInstance = database;
  return database;
}

export function dbNow() {
  return nowIso();
}

export function mapCandidateRow(row: unknown) {
  return row as DbCandidate;
}
