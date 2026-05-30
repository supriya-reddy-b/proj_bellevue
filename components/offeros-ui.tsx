import Link from "next/link";
import clsx from "clsx";
import {
  apifySignals,
  candidates,
  candidateProfile,
  chatPreview,
  closingActions,
  commonDocuments,
  concernSignals,
  portalMessages,
  uploadedDocuments
} from "@/components/offeros-data";
import {
  ArrowTrendIcon,
  BellIcon,
  CalendarIcon,
  FileIcon,
  FolderIcon,
  LinkIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  PhoneIcon,
  PinIcon,
  SearchIcon,
  SendIcon,
  SparkIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  UsersIcon
} from "@/components/icons";

function AppShell({
  sidebar,
  topbar,
  children,
  contentClassName
}: {
  sidebar?: React.ReactNode;
  topbar?: React.ReactNode;
  children: React.ReactNode;
  contentClassName?: string;
}) {
  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="panel overflow-hidden">
        <div className="grid min-h-[calc(100vh-3rem)] lg:grid-cols-[280px_minmax(0,1fr)]">
          {sidebar ? <aside className="border-b border-line/70 bg-white lg:border-b-0 lg:border-r">{sidebar}</aside> : null}
          <main className="bg-white">
            {topbar ? <div className="border-b border-line/70">{topbar}</div> : null}
            <div className={clsx("p-4 md:p-6 xl:p-8", contentClassName)}>{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}

function PrimaryButton({ children }: { children: React.ReactNode }) {
  return (
    <button className="inline-flex items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600">
      {children}
    </button>
  );
}

function SecondaryButton({ children }: { children: React.ReactNode }) {
  return (
    <button className="inline-flex items-center justify-center rounded-2xl border border-primary/20 bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-indigo-50">
      {children}
    </button>
  );
}

export function HrDashboardPage({
  commonDocs = commonDocuments,
  candidateRows = candidates,
  controls
}: {
  commonDocs?: typeof commonDocuments;
  candidateRows?: typeof candidates;
  controls?: React.ReactNode;
}) {
  return (
    <AppShell
      sidebar={<DashboardSidebar />}
      contentClassName="space-y-6"
    >
      <section className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">OfferOS</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink">Dashboard</h1>
          <p className="mt-3 max-w-2xl text-lg text-slate">
            Manage Box-backed common documents, candidate-specific offer folders, and recruiter follow-up from one workspace.
          </p>
        </div>
        <PrimaryButton>Invite Candidate</PrimaryButton>
      </section>
      {controls}

      <section className="panel p-6">
        <div className="flex flex-col gap-4 border-b border-line/70 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-indigo-50 p-3 text-primary">
              <FolderIcon className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold">Common Documents</h2>
              <p className="mt-1 text-slate">Shared with every candidate and synced from Box.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <SecondaryButton>Open in Box</SecondaryButton>
            <PrimaryButton>Upload Common Docs</PrimaryButton>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="text-xs font-semibold uppercase tracking-[0.18em] text-slate">
              <tr>
                <th className="py-4">File Name</th>
                <th className="py-4">Uploaded</th>
                <th className="py-4">Size</th>
                <th className="py-4" />
              </tr>
            </thead>
            <tbody>
              {commonDocs.map((doc) => (
                <tr key={doc.name} className="border-t border-line/70 text-sm">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl border border-red-100 bg-red-50 px-2 py-1 text-[11px] font-bold uppercase text-danger">pdf</div>
                      <span className="font-medium text-ink">{doc.name}</span>
                    </div>
                  </td>
                  <td className="py-4 text-slate">{doc.uploaded}</td>
                  <td className="py-4 text-slate">{doc.size}</td>
                  <td className="py-4 text-right text-2xl text-slate">...</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-indigo-50 p-3 text-primary">
            <UsersIcon className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Candidates</h2>
            <p className="mt-1 text-slate">Track portal activation, offer docs, and recruiter actions.</p>
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="text-xs font-semibold uppercase tracking-[0.18em] text-slate">
              <tr>
                <th className="py-4">Candidate</th>
                <th className="py-4">Status</th>
                <th className="py-4">Offer Docs</th>
                <th className="py-4">Offer Details</th>
                <th className="py-4">Last Updated</th>
                <th className="py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidateRows.map((candidate) => (
                <tr key={candidate.id} className="border-t border-line/70 text-sm">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-sky-100 font-semibold text-primary">
                        {candidate.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")}
                      </div>
                      <div>
                        <div className="font-semibold text-ink">{candidate.name}</div>
                        <div className="text-slate">{candidate.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <span
                      className={clsx(
                        "pill",
                        candidate.status === "Active" ? "bg-blue-50 text-accent" : "bg-green-50 text-success"
                      )}
                    >
                      {candidate.status}
                    </span>
                  </td>
                  <td className="py-4 text-slate">{candidate.files}</td>
                  <td className="py-4">
                    <span className={clsx("inline-flex items-center gap-2", candidate.offerDetails === "Completed" ? "text-success" : "text-slate")}>
                      <span className={clsx("h-2.5 w-2.5 rounded-full", candidate.offerDetails === "Completed" ? "bg-success" : "bg-slate/30")} />
                      {candidate.offerDetails}
                    </span>
                  </td>
                  <td className="py-4 text-slate">{candidate.lastUpdated}</td>
                  <td className="py-4">
                    <div className="flex flex-wrap gap-2">
                      <SecondaryButton>Upload Docs</SecondaryButton>
                      <Link href={`/candidates/${candidate.id}`} className="inline-flex items-center justify-center rounded-2xl border border-line px-5 py-3 text-sm font-semibold text-ink transition hover:border-primary/30 hover:text-primary">
                        {candidate.offerDetails === "Completed" ? "Edit Details" : "Add Details"}
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

function DashboardSidebar() {
  return (
    <div className="flex h-full flex-col justify-between bg-[linear-gradient(180deg,#ffffff_0%,#f7f8fe_100%)] p-6">
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-primary p-3 text-white">
            <SparkIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-3xl font-semibold tracking-tight">Acme</div>
            <div className="text-slate">Offer Portal</div>
          </div>
        </div>
        <nav className="space-y-2 text-lg">
          <Link href="/" className="flex items-center gap-3 rounded-2xl bg-indigo-50 px-4 py-4 font-semibold text-primary">
            <FolderIcon className="h-5 w-5" />
            Dashboard
          </Link>
          <a className="flex items-center gap-3 rounded-2xl px-4 py-4 text-slate transition hover:bg-slate-50">
            <MenuIcon className="h-5 w-5" />
            Settings
          </a>
        </nav>
      </div>

      <div className="space-y-4">
        <div className="panel p-5">
          <div className="flex items-center gap-3 text-primary">
            <LinkIcon className="h-5 w-5" />
            <div className="font-semibold">Connected to Box</div>
          </div>
          <p className="mt-1 text-slate">Acme Offer Portal</p>
          <div className="mt-4 text-sm font-semibold text-primary">Open in Box</div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-line/70 bg-white p-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">SJ</div>
          <div>
            <div className="font-semibold">Sarah Johnson</div>
            <div className="text-sm text-slate">sarah@acme.com</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CandidateProfilePage({
  profile = candidateProfile,
  documents = uploadedDocuments,
  previewMessages = chatPreview,
  concerns = concernSignals,
  signals = apifySignals,
  actions = closingActions,
  pendingEscalation,
  controls
}: {
  profile?: typeof candidateProfile;
  documents?: Array<{
    id?: string;
    name: string;
    uploaded: string;
    action?: string;
    url?: string;
    scope?: string;
  }>;
  previewMessages?: typeof chatPreview;
  concerns?: typeof concernSignals;
  signals?: typeof apifySignals;
  actions?: typeof closingActions;
  pendingEscalation?: {
    id?: string;
    title: string;
    detail: string;
    requested: string;
  } | null;
  controls?: React.ReactNode;
}) {
  return (
    <AppShell
      topbar={
        <div className="flex items-center justify-between gap-4 px-4 py-5 md:px-8">
          <div className="flex items-center gap-4">
            <button className="rounded-2xl p-2 text-ink transition hover:bg-slate-100">
              <MenuIcon className="h-7 w-7" />
            </button>
            <div className="rounded-2xl bg-primary px-4 py-3 text-xl font-semibold text-white">HR</div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold md:text-4xl">Candidate Profile - {profile.name}</h1>
              <span className="pill border border-primary/20 bg-indigo-50 text-primary">{profile.status}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-slate">
            <SearchIcon className="h-7 w-7" />
            <BellIcon className="h-7 w-7" />
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 font-semibold text-primary">HR</div>
          </div>
        </div>
      }
      contentClassName="space-y-5"
    >
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-5">
          <section className="panel p-6">
            <h2 className="text-2xl font-semibold">Candidate Information</h2>
            <div className="mt-6 grid gap-8 xl:grid-cols-[1.2fr_1fr]">
              <div className="flex flex-col gap-6 md:flex-row">
                <div className="h-40 w-40 rounded-full bg-gradient-to-b from-slate-100 to-slate-200" />
                <div className="space-y-3">
                  <div>
                    <div className="text-4xl font-semibold">{profile.name}</div>
                    <div className="mt-1 text-2xl text-slate">{profile.role}</div>
                  </div>
                  <div className="space-y-3 text-lg text-slate">
                    <div className="flex items-center gap-3">
                      <MailIcon className="h-5 w-5" />
                      {profile.email}
                    </div>
                    <div className="flex items-center gap-3">
                      <PhoneIcon className="h-5 w-5" />
                      {profile.phone}
                    </div>
                    <div className="flex items-center gap-3">
                      <PinIcon className="h-5 w-5" />
                      {profile.location}
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid gap-3 border-line/70 xl:border-l xl:pl-8">
                {[
                  ["Application ID", profile.applicationId],
                  ["Source", profile.source],
                  ["Applied On", profile.appliedOn],
                  ["Current Stage", profile.currentStage],
                  ["Expected Start", profile.expectedStart],
                  ["Recruiter", profile.recruiter]
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[140px_1fr] gap-3 text-lg">
                    <div className="text-slate">{label}</div>
                    <div className="font-medium">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel p-6">
            <h2 className="text-2xl font-semibold">Uploaded Documents</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
              {documents.map((doc) => (
                <div key={doc.name} className="rounded-[24px] border border-line/70 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <FileIcon className="h-10 w-10 text-slate" />
                    {doc.action ? doc.url ? (
                      <a href={doc.url} target="_blank" rel="noreferrer" className="rounded-xl border border-primary/20 px-4 py-2 text-sm font-semibold text-primary">
                        {doc.action}
                      </a>
                    ) : (
                      <button className="rounded-xl border border-primary/20 px-4 py-2 text-sm font-semibold text-primary">
                        {doc.action}
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-4 text-xl font-medium">{doc.name}</div>
                  <div className="mt-2 text-slate">Uploaded {doc.uploaded}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel p-6">
            <h2 className="text-2xl font-semibold">Chat History (Preview)</h2>
            <div className="mt-5 space-y-6">
              {previewMessages.map((item) => (
                <div key={`${item.name}-${item.time}`} className="grid gap-3 md:grid-cols-[auto_1fr_auto] md:items-start">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 font-semibold text-primary">
                    {item.initials}
                  </div>
                  <div>
                    <div className="text-xl font-medium">
                      {item.name} <span className="text-slate">({item.role})</span>
                    </div>
                    <div className="mt-1 text-lg text-slate">{item.message}</div>
                  </div>
                  <div className="text-slate">{item.time}</div>
                </div>
              ))}
              <div className="text-lg font-semibold text-primary">View full conversation</div>
            </div>
          </section>

          <section className="panel flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 text-primary">
                <BellIcon className="h-9 w-9" />
              </div>
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Pending HR Response</div>
                <div className="mt-2 text-3xl font-semibold">{pendingEscalation?.title ?? "No pending escalation"}</div>
                <div className="mt-2 max-w-xl text-lg text-slate">
                  {pendingEscalation?.detail ?? "The AI layer has not escalated any candidate questions yet."}
                </div>
                <div className="mt-4 inline-flex rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold text-primary">
                  {pendingEscalation ? `Requested ${pendingEscalation.requested}` : "Waiting for candidate questions"}
                </div>
              </div>
            </div>
            <PrimaryButton>Respond</PrimaryButton>
          </section>
        </div>

        <aside className="space-y-5">
          {controls}
          <section className="panel p-6">
            <div className="flex items-center gap-3">
              <ArrowTrendIcon className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-semibold">HR Intelligence</h2>
            </div>

            <div className="mt-5 rounded-[24px] border border-line/70 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Concern Signals</h3>
                <div className="flex h-6 w-6 items-center justify-center rounded-full border border-line text-xs text-slate">i</div>
              </div>
              <div className="mt-4 space-y-4">
                {concerns.map((signal) => (
                  <div key={signal.label} className="flex items-center justify-between gap-4">
                    <span className="text-lg">{signal.label}</span>
                    <span className={clsx("pill min-w-24 justify-center", signal.tone)}>{signal.level}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-[24px] border border-line/70 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Candidate Signals from Apify</h3>
                <div className="flex h-6 w-6 items-center justify-center rounded-full border border-line text-xs text-slate">i</div>
              </div>
              <div className="mt-4 space-y-4">
                {signals.map((signal) => (
                  <div key={signal} className="flex gap-3 text-lg text-slate">
                    <span className="mt-2 h-2.5 w-2.5 rounded-full bg-accent" />
                    <span>{signal}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-[24px] border border-line/70 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Suggested Closing Actions</h3>
                <div className="flex h-6 w-6 items-center justify-center rounded-full border border-line text-xs text-slate">i</div>
              </div>
              <div className="mt-4 space-y-4">
                {actions.map((action) => (
                  <div key={action} className="flex items-center gap-3 text-lg text-slate">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    {action}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-[24px] border border-line/70 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Offer Health</h3>
                <div className="flex h-6 w-6 items-center justify-center rounded-full border border-line text-xs text-slate">i</div>
              </div>
              <div className="mt-5 flex items-center gap-6">
                <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-[conic-gradient(#4f46e5_0_72%,#dbe4f5_72%_100%)]">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-4xl font-semibold text-primary">
                    72%
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-primary">Good</div>
                  <div className="mt-2 max-w-[180px] text-lg text-slate">
                    Offer is healthy. Monitor compensation concerns.
                  </div>
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}

type PortalMessage = {
  question: string;
  answer: string;
  sources: string[];
};

export function CandidatePortalPage({
  candidateName = "Alex",
  messages = portalMessages,
  draft = "",
  setDraft,
  onSend,
  sending = false
}: {
  candidateName?: string;
  messages?: PortalMessage[];
  draft?: string;
  setDraft?: (value: string) => void;
  onSend?: () => void;
  sending?: boolean;
}) {
  return (
    <AppShell sidebar={<PortalSidebar />} contentClassName="space-y-8 p-0">
      <header className="flex items-center justify-between border-b border-line/70 px-6 py-7 md:px-10">
        <div className="text-4xl font-semibold tracking-tight">Ask about your offer</div>
        <div className="flex items-center gap-4 text-2xl">
          <span>Welcome, {candidateName}</span>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 font-semibold text-primary">{candidateName[0]}</div>
        </div>
      </header>

      <div className="space-y-6 px-4 pb-8 md:px-8">
        {messages.map((message, index) => (
          <div key={message.question} className="space-y-6">
            <div className="flex justify-end">
              <div className="max-w-3xl rounded-[28px] bg-indigo-50 px-8 py-6 text-3xl font-medium text-primary shadow-sm">
                {message.question}
              </div>
            </div>
            <div className="flex gap-4">
              <div className="mt-5 flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-primary">
                <SparkIcon className="h-6 w-6" />
              </div>
              <div className="panel w-full max-w-4xl p-7">
                <p className="max-w-3xl text-2xl leading-10 text-ink">{message.answer}</p>
                <div className="mt-6 flex items-center justify-between gap-4 border-t border-line/70 pt-5">
                  <div>
                    <div className="text-xl font-semibold text-ink">
                      {index === 0 ? `Sources (${message.sources.length})` : `Sources checked (${message.sources.length})`}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {message.sources.map((source) => (
                        <div key={source} className="flex items-center gap-3 rounded-2xl border border-line/70 bg-slate-50 px-4 py-3">
                          <FileIcon className="h-6 w-6 text-primary" />
                          <span className="text-lg font-medium text-slate">{source}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-slate">
                    <button className="rounded-full border border-line p-3 transition hover:border-primary/30 hover:text-primary">
                      <ThumbUpIcon className="h-6 w-6" />
                    </button>
                    <button className="rounded-full border border-line p-3 transition hover:border-primary/30 hover:text-primary">
                      <ThumbDownIcon className="h-6 w-6" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="panel flex items-center gap-4 rounded-[32px] px-5 py-5">
          <button className="rounded-2xl p-2 text-slate transition hover:bg-slate-100">
            <LinkIcon className="h-8 w-8" />
          </button>
          <input
            className="w-full border-0 bg-transparent text-2xl outline-none placeholder:text-slate"
            placeholder="Ask anything about your offer, benefits, or equity..."
            value={draft}
            onChange={(event) => setDraft?.(event.target.value)}
          />
          <button
            className="rounded-2xl bg-primary p-4 text-white transition hover:bg-indigo-600 disabled:opacity-60"
            onClick={onSend}
            disabled={sending}
          >
            <SendIcon className="h-7 w-7" />
          </button>
        </div>
      </div>
    </AppShell>
  );
}

function PortalSidebar() {
  return (
    <div className="flex h-full flex-col justify-between bg-[linear-gradient(180deg,#ffffff_0%,#f8f9ff_100%)] p-6">
      <div className="space-y-10">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-primary p-3 text-white">
            <SparkIcon className="h-5 w-5" />
          </div>
          <div className="text-4xl font-semibold tracking-tight">Acme</div>
        </div>
        <nav className="space-y-3 text-xl">
          <Link href="/portal/alex-rivera" className="flex items-center gap-4 rounded-[24px] bg-indigo-50 px-5 py-5 font-semibold text-primary">
            <SparkIcon className="h-6 w-6" />
            Ask
          </Link>
          <a className="flex items-center gap-4 rounded-[24px] px-5 py-5 text-slate transition hover:bg-slate-50">
            <FileIcon className="h-6 w-6" />
            Sources
          </a>
          <a className="flex items-center gap-4 rounded-[24px] px-5 py-5 text-slate transition hover:bg-slate-50">
            <BellIcon className="h-6 w-6" />
            Help
          </a>
        </nav>
        <div className="panel p-5 text-xl leading-9 text-slate">
          Answers are based only on documents provided by Acme. Not legal, tax, or financial advice. Please confirm details with Acme.
        </div>
      </div>
      <button className="flex items-center gap-3 px-4 py-4 text-xl text-slate transition hover:text-ink">
        <LogOutIcon className="h-6 w-6" />
        Log out
      </button>
    </div>
  );
}
