import { env } from "@/lib/env";

const BOX_API = "https://api.box.com/2.0";
const BOX_UPLOAD_API = "https://upload.box.com/api/2.0";

type BoxItem = {
  id: string;
  type: "file" | "folder";
  name: string;
  shared_link?: { url: string | null } | null;
};

function hasBoxConfig() {
  return Boolean(env.BOX_DEVELOPER_TOKEN);
}

async function boxFetch<T>(url: string, init?: RequestInit): Promise<T> {
  if (!hasBoxConfig()) {
    throw new Error("Box is not configured.");
  }

  const response = await fetch(url, {
    ...init,
    headers: {
      authorization: `Bearer ${env.BOX_DEVELOPER_TOKEN}`,
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Box request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export async function ensureFolder(name: string, parentId: string) {
  const items = await boxFetch<{ entries: BoxItem[] }>(
    `${BOX_API}/folders/${parentId}/items?fields=id,name,type&limit=1000`
  );

  const existing = items.entries.find((entry) => entry.type === "folder" && entry.name === name);

  if (existing) {
    return existing;
  }

  return boxFetch<BoxItem>(`${BOX_API}/folders`, {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify({
      name,
      parent: { id: parentId }
    })
  });
}

export async function ensureOfferOsFolders() {
  const rootId = env.BOX_ROOT_FOLDER_ID;
  const appFolder = await ensureFolder("OfferOS", rootId);
  const commonFolder = await ensureFolder("Common", appFolder.id);
  const candidatesFolder = await ensureFolder("Candidates", appFolder.id);

  return { appFolder, commonFolder, candidatesFolder };
}

export async function ensureCandidateFolder(slug: string) {
  const { candidatesFolder } = await ensureOfferOsFolders();
  return ensureFolder(slug, candidatesFolder.id);
}

export async function listFolderItems(folderId: string) {
  return boxFetch<{ entries: BoxItem[] }>(
    `${BOX_API}/folders/${folderId}/items?fields=id,name,type,shared_link&limit=1000`
  );
}

export async function createSharedFileLink(fileId: string) {
  return boxFetch<{ shared_link?: { url: string | null } }>(`${BOX_API}/files/${fileId}`, {
    method: "PUT",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify({
      shared_link: { access: "open" }
    })
  });
}

export async function uploadFileToFolder(folderId: string, fileName: string, bytes: Uint8Array) {
  const form = new FormData();
  form.append("attributes", JSON.stringify({ name: fileName, parent: { id: folderId } }));
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  form.append("file", new Blob([buffer]), fileName);

  if (!hasBoxConfig()) {
    throw new Error("Box is not configured.");
  }

  const response = await fetch(`${BOX_UPLOAD_API}/files/content`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.BOX_DEVELOPER_TOKEN}`
    },
    body: form
  });

  if (!response.ok) {
    throw new Error(`Box upload failed (${response.status})`);
  }

  return response.json() as Promise<{
    entries: Array<{ id: string; name: string }>;
  }>;
}
