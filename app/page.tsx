import Link from "next/link";
import { HrDashboardActions } from "@/components/hr-dashboard-actions";
import { HrDashboardPage } from "@/components/offeros-ui";
import { getDashboardData, syncBoxDocuments } from "@/lib/data";

export default async function Home() {
  await syncBoxDocuments();
  const { commonDocuments, candidates } = await getDashboardData();

  return (
    <>
      <HrDashboardPage commonDocs={commonDocuments} candidateRows={candidates} controls={<HrDashboardActions />} />
      <div className="fixed bottom-5 right-5 z-20 flex flex-col gap-2 rounded-2xl border border-line/80 bg-white/95 p-3 text-sm shadow-panel backdrop-blur">
        <Link href="/" className="font-semibold text-primary">
          HR Dashboard
        </Link>
        <Link href="/candidates/alex-rivera" className="text-slate">
          Candidate Profile
        </Link>
        <Link href="/portal/alex-rivera" className="text-slate">
          Candidate Portal
        </Link>
      </div>
    </>
  );
}
