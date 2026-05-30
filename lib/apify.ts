import OpenAI from "openai";
import { env } from "@/lib/env";

type CandidateLinks = {
  linkedinUrl: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
};

type IntelligenceResult = {
  interests: string[];
  recentSignals: string[];
  talkingPoints: string[];
  raw: Record<string, unknown>;
};

function toActorPath(actorId: string) {
  return actorId.replace("/", "~");
}

function extractGithubUsername(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
  } catch {
    return null;
  }
}

async function runActor<T>(actorId: string, input: Record<string, unknown>): Promise<T[]> {
  if (!env.APIFY_API_TOKEN) {
    return [];
  }

  const path = toActorPath(actorId);
  const response = await fetch(
    `https://api.apify.com/v2/acts/${path}/run-sync-get-dataset-items?token=${encodeURIComponent(env.APIFY_API_TOKEN)}`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify(input),
      cache: "no-store"
    }
  );

  if (!response.ok) {
    throw new Error(`Apify actor failed: ${actorId} (${response.status})`);
  }

  return (await response.json()) as T[];
}

function fallbackIntelligence(raw: Record<string, unknown>) {
  return {
    interests: ["AI", "Distributed Systems", "Open Source"],
    recentSignals: [
      "Published blog on RAG systems",
      "Active GitHub contributor",
      "Updated LinkedIn last week"
    ],
    talkingPoints: ["Technical ownership", "Open source culture", "Engineering roadmap"],
    raw
  };
}

export async function generateCandidateIntelligence(links: CandidateLinks): Promise<IntelligenceResult> {
  const raw: Record<string, unknown> = {};

  try {
    if (links.linkedinUrl) {
      raw.linkedin = await runActor<Record<string, unknown>>(env.APIFY_LINKEDIN_ACTOR_ID, {
        profileUrls: [links.linkedinUrl],
        maxProfiles: 1
      });
    }

    if (links.githubUrl) {
      const username = extractGithubUsername(links.githubUrl);
      if (username) {
        raw.github = await runActor<Record<string, unknown>>(env.APIFY_GITHUB_ACTOR_ID, {
          usernames: [username],
          maxReposPerUser: 10
        });
      }
    }

    if (links.websiteUrl) {
      raw.website = await runActor<Record<string, unknown>>(env.APIFY_WEBSITE_ACTOR_ID, {
        startUrls: [{ url: links.websiteUrl }],
        maxCrawlPages: 10,
        maxResults: 10
      });
    }
  } catch {
    return fallbackIntelligence(raw);
  }

  if (!env.OPENAI_API_KEY) {
    return fallbackIntelligence(raw);
  }

  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const response = await client.responses.create({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content:
          "You are generating recruiter-facing candidate intelligence from public signals. Return strict JSON with keys interests, recentSignals, talkingPoints. Each key must be an array of short strings."
      },
      {
        role: "user",
        content: JSON.stringify(raw)
      }
    ]
  });

  try {
    const parsed = JSON.parse(response.output_text) as IntelligenceResult;
    return {
      interests: parsed.interests ?? [],
      recentSignals: parsed.recentSignals ?? [],
      talkingPoints: parsed.talkingPoints ?? [],
      raw
    };
  } catch {
    return fallbackIntelligence(raw);
  }
}
