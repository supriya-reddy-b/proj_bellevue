"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function CandidateProfileActions({
  candidateSlug,
  escalationId
}: {
  candidateSlug: string;
  escalationId?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [file, setFile] = useState<File | null>(null);

  function uploadCandidateDoc() {
    if (!file) return;

    startTransition(async () => {
      const body = new FormData();
      body.append("scope", "CANDIDATE");
      body.append("candidateSlug", candidateSlug);
      body.append("file", file);

      const response = await fetch("/api/documents/upload", {
        method: "POST",
        body
      });

      if (!response.ok) {
        return;
      }

      setFile(null);
      router.refresh();
    });
  }

  function refreshIntelligence() {
    startTransition(async () => {
      await fetch("/api/intelligence/refresh", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: candidateSlug })
      });
      router.refresh();
    });
  }

  function resolveEscalation() {
    if (!escalationId) return;

    startTransition(async () => {
      await fetch("/api/escalations/resolve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ escalationId })
      });
      router.refresh();
    });
  }

  return (
    <div className="grid gap-4">
      <div className="panel p-5">
        <div className="text-lg font-semibold">Upload Candidate Document</div>
        <input
          className="mt-4 block w-full rounded-2xl border border-line px-4 py-3"
          type="file"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button
          className="mt-4 rounded-2xl bg-primary px-5 py-3 font-semibold text-white disabled:opacity-60"
          disabled={pending || !file}
          onClick={uploadCandidateDoc}
        >
          {pending ? "Uploading..." : "Upload to Box"}
        </button>
      </div>

      <div className="panel p-5">
        <div className="text-lg font-semibold">Candidate Intelligence</div>
        <button
          className="mt-4 rounded-2xl border border-primary/20 px-5 py-3 font-semibold text-primary disabled:opacity-60"
          disabled={pending}
          onClick={refreshIntelligence}
        >
          {pending ? "Refreshing..." : "Refresh from Apify"}
        </button>
      </div>

      {escalationId ? (
        <div className="panel p-5">
          <div className="text-lg font-semibold">Escalation</div>
          <button
            className="mt-4 rounded-2xl border border-green-200 px-5 py-3 font-semibold text-success disabled:opacity-60"
            disabled={pending}
            onClick={resolveEscalation}
          >
            {pending ? "Resolving..." : "Resolve escalation"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
