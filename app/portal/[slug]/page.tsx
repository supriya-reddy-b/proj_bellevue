import { notFound } from "next/navigation";
import { PortalChat } from "@/components/portal-chat";
import { PortalLoginForm } from "@/components/portal-login-form";
import { getAuthenticatedCandidate } from "@/lib/auth";
import { getCandidateDetail, syncBoxDocuments, syncCandidateBoxFolder } from "@/lib/data";

export default async function PortalPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const candidate = await getCandidateDetail(slug);

  if (!candidate) {
    notFound();
  }

  if (!candidate.candidate.box_folder_id) {
    await syncCandidateBoxFolder(candidate.candidate.id, candidate.candidate.slug);
  }
  await syncBoxDocuments(candidate.candidate.id);

  const authCandidate = await getAuthenticatedCandidate();
  if (!authCandidate || authCandidate.id !== candidate.candidate.id) {
    return (
      <div className="min-h-screen p-6">
        <PortalLoginForm email={candidate.candidate.email} />
      </div>
    );
  }

  const messages = [];
  const sourcesByMessageId = new Map(
    candidate.auditLogs.map((log) => [log.message_id, JSON.parse(log.retrieved_docs_json) as string[]])
  );

  if (candidate.conversation) {
    for (let index = 0; index < candidate.messages.length; index += 2) {
      const question = candidate.messages[index];
      const answer = candidate.messages[index + 1];

      if (!question || !answer || question.role !== "CANDIDATE" || answer.role !== "ASSISTANT") {
        continue;
      }

      messages.push({
        question: question.content,
        answer: answer.content,
        sources: sourcesByMessageId.get(question.id) ?? []
      });
    }
  }

  return <PortalChat candidateName={candidate.candidate.name.split(" ")[0]} messages={messages} />;
}
