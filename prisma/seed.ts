import {
  CandidateStatus,
  Classification,
  DocumentScope,
  EscalationStatus,
  MessageRole,
  PrismaClient
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.escalation.deleteMany();
  await prisma.candidateActivity.deleteMany();
  await prisma.candidateIntelligence.deleteMany();
  await prisma.documentReference.deleteMany();
  await prisma.otpChallenge.deleteMany();
  await prisma.candidateSession.deleteMany();
  await prisma.candidate.deleteMany();

  const alex = await prisma.candidate.create({
    data: {
      slug: "alex-rivera",
      name: "Alex Rivera",
      email: "alex.rivera@gmail.com",
      role: "Senior Software Engineer",
      location: "San Francisco, CA (Remote)",
      recruiterName: "Jamie Lee",
      offerStatusLabel: "Offer Sent",
      status: CandidateStatus.OFFER_SENT
    }
  });

  await prisma.documentReference.createMany({
    data: [
      {
        scope: DocumentScope.COMMON,
        name: "Benefits Guide 2024.pdf",
        summary: "Overview of medical, dental, vision, PTO, remote support, equipment stipend, and leave policies."
      },
      {
        scope: DocumentScope.COMMON,
        name: "Equity FAQ.pdf",
        summary: "Explains vesting schedule, exercise window after termination, and common stock option questions."
      },
      {
        scope: DocumentScope.COMMON,
        name: "PTO Policy.pdf",
        summary: "Explains accrual, holidays, sick leave, and manager approval expectations."
      },
      {
        candidateId: alex.id,
        scope: DocumentScope.CANDIDATE,
        name: "Offer Letter - Draft.pdf",
        summary: "Alex Rivera offer with title, level, start date target, base salary, equity grant, and signing package."
      },
      {
        candidateId: alex.id,
        scope: DocumentScope.CANDIDATE,
        name: "Stock Option Agreement.pdf",
        summary: "Candidate-specific equity terms, grant details, and references to exercise conditions."
      }
    ]
  });

  await prisma.candidateActivity.createMany({
    data: [
      { candidateId: alex.id, type: "LOGIN", detail: "Candidate opened portal" },
      { candidateId: alex.id, type: "DOCUMENT_VIEW", detail: "Viewed Equity FAQ" },
      { candidateId: alex.id, type: "DOCUMENT_VIEW", detail: "Viewed Compensation Guide" }
    ]
  });

  await prisma.candidateIntelligence.create({
    data: {
      candidateId: alex.id,
      interestsJson: JSON.stringify(["AI", "Distributed Systems", "Open Source"]),
      recentSignalsJson: JSON.stringify([
        "Published blog on RAG systems",
        "Active GitHub contributor",
        "Updated LinkedIn last week"
      ]),
      talkingPointsJson: JSON.stringify([
        "Technical ownership",
        "Open source culture",
        "Engineering roadmap"
      ])
    }
  });

  const conversation = await prisma.conversation.create({
    data: {
      candidateId: alex.id
    }
  });

  const candidateQuestion = await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: MessageRole.CANDIDATE,
      content: "What is the exercise window after I leave?"
    }
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: MessageRole.ASSISTANT,
      classification: Classification.GREEN,
      confidence: 0.92,
      content:
        "Based on the Equity FAQ, vested options generally must be exercised within 90 days after leaving the company. Please verify against your final signed equity documents."
    }
  });

  const escalationQuestion = await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: MessageRole.CANDIDATE,
      content: "Can compensation be adjusted?"
    }
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: MessageRole.ASSISTANT,
      classification: Classification.YELLOW,
      confidence: 0.98,
      content: "Thank you. Your recruiter has been notified and will respond shortly."
    }
  });

  await prisma.escalation.create({
    data: {
      candidateId: alex.id,
      question: escalationQuestion.content,
      category: "Compensation",
      priority: "High",
      status: EscalationStatus.OPEN,
      suggestedResponse: "Acknowledge the request and confirm that recruiter review is required for compensation changes."
    }
  });

  await prisma.auditLog.create({
    data: {
      candidateId: alex.id,
      messageId: candidateQuestion.id,
      question: candidateQuestion.content,
      classification: Classification.GREEN,
      retrievedDocsJson: JSON.stringify(["Equity FAQ.pdf", "Stock Option Agreement.pdf"]),
      confidence: 0.92,
      escalated: false
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
