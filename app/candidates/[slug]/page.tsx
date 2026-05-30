import { CandidateProfilePage } from "@/components/offeros-ui";
import { CandidateProfileActions } from "@/components/candidate-profile-actions";
import { getCandidateDetail, mapCandidateProfile, syncBoxDocuments } from "@/lib/data";
import { notFound } from "next/navigation";

export default async function CandidatePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const candidate = await getCandidateDetail(slug);

  if (!candidate) {
    notFound();
  }

  await syncBoxDocuments(candidate.candidate.id);
  const view = mapCandidateProfile(candidate);

  return (
    <CandidateProfilePage
      profile={view.profile}
      documents={view.uploadedDocuments}
      previewMessages={view.chatPreview}
      concerns={view.concernSignals}
      signals={view.apifySignals}
      actions={view.closingActions}
      pendingEscalation={view.pendingEscalation}
      controls={<CandidateProfileActions candidateSlug={slug} escalationId={view.pendingEscalation?.id} />}
    />
  );
}
