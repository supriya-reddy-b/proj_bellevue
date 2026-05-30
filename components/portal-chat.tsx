"use client";

import { useState, useTransition } from "react";
import { CandidatePortalPage } from "@/components/offeros-ui";

type ChatMessage = {
  question: string;
  answer: string;
  sources: string[];
};

export function PortalChat({
  candidateName,
  messages: initialMessages
}: {
  candidateName: string;
  messages: ChatMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [pending, startTransition] = useTransition();

  function sendMessage() {
    if (!draft.trim()) {
      return;
    }

    const nextQuestion = draft.trim();
    setDraft("");

    startTransition(async () => {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: nextQuestion })
      });

      const payload = await response.json();

      if (!response.ok) {
        return;
      }

      setMessages((current) => [
        ...current,
        {
          question: nextQuestion,
          answer: payload.answer,
          sources: payload.sources
        }
      ]);
    });
  }

  return (
    <CandidatePortalPage
      candidateName={candidateName}
      messages={messages}
      draft={draft}
      setDraft={setDraft}
      onSend={sendMessage}
      sending={pending}
    />
  );
}
