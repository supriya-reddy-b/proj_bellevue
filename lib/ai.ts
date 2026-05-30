import OpenAI from "openai";
import { env } from "@/lib/env";
import type { Classification, DocumentRecord } from "@/lib/types";

const directKeywords = ["pto", "benefits", "equity", "vesting", "equipment"];
const escalateKeywords = ["increase", "adjust", "later", "remote", "country", "bonus", "switch", "team"];
const sensitiveKeywords = ["immigration", "visa", "tax", "employment law", "contract", "withdraw"];

let openaiClient: OpenAI | null = null;

function getClient() {
  if (!env.OPENAI_API_KEY) {
    return null;
  }

  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }

  return openaiClient;
}

export function classifyQuestion(question: string): Classification {
  const normalized = question.toLowerCase();

  if (sensitiveKeywords.some((keyword) => normalized.includes(keyword))) {
    return "RED";
  }

  if (escalateKeywords.some((keyword) => normalized.includes(keyword))) {
    return "YELLOW";
  }

  if (directKeywords.some((keyword) => normalized.includes(keyword))) {
    return "GREEN";
  }

  return "YELLOW";
}

export function chooseDocuments(question: string, documents: DocumentRecord[]) {
  const normalized = question.toLowerCase();
  const needsCandidateDocs =
    normalized.includes("salary") ||
    normalized.includes("offer") ||
    normalized.includes("signing") ||
    normalized.includes("grant");

  return documents.filter((doc) => (needsCandidateDocs ? true : doc.scope === "COMMON"));
}

export async function generateAnswer(question: string, documents: DocumentRecord[]) {
  const classification = classifyQuestion(question);

  if (classification === "RED") {
    return {
      classification,
      confidence: 0.99,
      answer: "This question requires human review.",
      sources: [] as string[]
    };
  }

  if (classification === "YELLOW") {
    return {
      classification,
      confidence: 0.97,
      answer: "Thank you. Your recruiter has been notified and will respond shortly.",
      sources: [] as string[]
    };
  }

  const selectedDocs = chooseDocuments(question, documents);
  const context = selectedDocs
    .map((doc) => `Document: ${doc.name}\nSummary: ${doc.summary ?? "No summary available."}`)
    .join("\n\n");

  const client = getClient();

  if (!client) {
    return {
      classification,
      confidence: 0.6,
      answer:
        "I found relevant offer documents, but the OpenAI API key is not configured yet. Add it to generate grounded answers from the uploaded material.",
      sources: selectedDocs.map((doc) => doc.name)
    };
  }

  const response = await client.responses.create({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content:
          "Answer only from the provided offer-related documents. If the answer is unclear, say so briefly and avoid making legal, tax, or policy commitments."
      },
      {
        role: "user",
        content: `Question: ${question}\n\nContext:\n${context}`
      }
    ]
  });

  return {
    classification,
    confidence: 0.9,
    answer: response.output_text,
    sources: selectedDocs.map((doc) => doc.name)
  };
}
