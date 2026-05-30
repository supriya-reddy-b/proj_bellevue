"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function HrDashboardActions() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    linkedinUrl: "",
    githubUrl: "",
    websiteUrl: ""
  });
  const [file, setFile] = useState<File | null>(null);

  function createCandidate() {
    startTransition(async () => {
      const response = await fetch("/api/candidates", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        return;
      }

      setForm({
        name: "",
        email: "",
        role: "",
        linkedinUrl: "",
        githubUrl: "",
        websiteUrl: ""
      });
      router.refresh();
    });
  }

  function uploadCommonDoc() {
    if (!file) return;

    startTransition(async () => {
      const body = new FormData();
      body.append("scope", "COMMON");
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

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <div className="panel p-6">
        <div className="text-xl font-semibold">Create Candidate</div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            ["name", "Candidate name"],
            ["email", "Email"],
            ["role", "Role"],
            ["linkedinUrl", "LinkedIn URL"],
            ["githubUrl", "GitHub URL"],
            ["websiteUrl", "Website URL"]
          ].map(([key, label]) => (
            <input
              key={key}
              className="rounded-2xl border border-line px-4 py-3 outline-none focus:border-primary"
              placeholder={label}
              value={form[key as keyof typeof form]}
              onChange={(event) =>
                setForm((current) => ({ ...current, [key]: event.target.value }))
              }
            />
          ))}
        </div>
        <button
          className="mt-4 rounded-2xl bg-primary px-5 py-3 font-semibold text-white disabled:opacity-60"
          disabled={pending}
          onClick={createCandidate}
        >
          {pending ? "Creating..." : "Create candidate"}
        </button>
      </div>

      <div className="panel p-6">
        <div className="text-xl font-semibold">Upload Common Document</div>
        <input
          className="mt-4 block w-full rounded-2xl border border-line px-4 py-3"
          type="file"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button
          className="mt-4 rounded-2xl bg-primary px-5 py-3 font-semibold text-white disabled:opacity-60"
          disabled={pending || !file}
          onClick={uploadCommonDoc}
        >
          {pending ? "Uploading..." : "Upload to Box"}
        </button>
      </div>
    </div>
  );
}
