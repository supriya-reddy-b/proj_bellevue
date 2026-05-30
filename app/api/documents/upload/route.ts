import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createSharedFileLink, ensureOfferOsFolders, uploadFileToFolder } from "@/lib/box";
import { dbNow, getDb } from "@/lib/db";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const scope = String(formData.get("scope") ?? "");
  const candidateSlug = formData.get("candidateSlug");

  if (!(file instanceof File) || !scope) {
    return NextResponse.json({ error: "File and scope are required." }, { status: 400 });
  }

  const db = getDb();
  let folderId: string | null = null;
  let candidateId: string | null = null;

  if (scope === "COMMON") {
    const { commonFolder } = await ensureOfferOsFolders();
    folderId = commonFolder.id;
  } else {
    if (!candidateSlug || typeof candidateSlug !== "string") {
      return NextResponse.json({ error: "candidateSlug is required for candidate uploads." }, { status: 400 });
    }

    const candidate = db
      .prepare("SELECT id, box_folder_id FROM candidates WHERE slug = ? LIMIT 1")
      .get(candidateSlug) as { id: string; box_folder_id: string | null } | undefined;

    if (!candidate?.box_folder_id) {
      return NextResponse.json({ error: "Candidate folder is not configured." }, { status: 404 });
    }

    folderId = candidate.box_folder_id;
    candidateId = candidate.id;
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const upload = await uploadFileToFolder(folderId, file.name, bytes);
  const uploaded = upload.entries[0];
  const shared = await createSharedFileLink(uploaded.id);

  db.prepare(
    `INSERT INTO documents
     (id, candidate_id, scope, name, box_file_id, box_shared_url, uploaded_at, summary)
     VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`
  ).run(
    randomUUID(),
    candidateId,
    scope,
    uploaded.name,
    uploaded.id,
    shared.shared_link?.url ?? null,
    dbNow()
  );

  return NextResponse.json({ ok: true, fileId: uploaded.id });
}
