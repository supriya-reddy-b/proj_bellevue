export type Classification = "GREEN" | "YELLOW" | "RED";

export type DocumentRecord = {
  id: string;
  candidateId: string | null;
  scope: "COMMON" | "CANDIDATE";
  name: string;
  boxFileId: string | null;
  boxSharedUrl: string | null;
  uploadedAt: string;
  summary: string | null;
};
