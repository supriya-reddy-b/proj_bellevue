# OfferOS

OfferOS is an AI-powered candidate offer portal built around Box as the document source of truth.

It includes:
- An HR dashboard for candidate management
- Candidate profile pages with escalations and intelligence
- A candidate-facing portal with OTP login and AI Q&A
- Box-backed document sync hooks
- Apify-backed candidate intelligence refresh
- OpenAI-backed question classification and response generation

## Current State

This repo is a working local demo flow.

Implemented:
- HR dashboard at `/`
- Candidate profile at `/candidates/[slug]`
- Candidate portal at `/portal/[slug]`
- Candidate OTP auth flow
- Local SQLite persistence
- Escalation creation and resolution
- Candidate creation flow
- Common and candidate document upload flows
- First-pass Apify intelligence refresh

Not yet production-complete:
- HR auth
- Email delivery for OTP
- Full RAG/chunk retrieval from uploaded docs
- Postgres/Vercel deployment migration

## Tech Stack

- Next.js
- React
- Tailwind CSS
- OpenAI
- Box
- Apify
- Local SQLite via Node's built-in `node:sqlite`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create local env values:

```bash
cp .env.example .env.local
```

3. Start the app:

```bash
npm run dev
```

4. Open:
- HR dashboard: `http://localhost:3000`
- Candidate portal: `http://localhost:3000/portal/alex-rivera`

## Environment Variables

Key env vars:
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `APIFY_API_TOKEN`
- `APIFY_LINKEDIN_ACTOR_ID`
- `APIFY_GITHUB_ACTOR_ID`
- `APIFY_WEBSITE_ACTOR_ID`
- `BOX_DEVELOPER_TOKEN`
- `BOX_CLIENT_ID`
- `BOX_CLIENT_SECRET`
- `BOX_ROOT_FOLDER_ID`

## Demo Flow

1. Open the HR dashboard.
2. Create a candidate.
3. Upload common docs and candidate docs.
4. Open the candidate’s profile.
5. Refresh candidate intelligence.
6. Open the candidate portal link.
7. Request OTP and log in.
8. Ask a question in the portal.
9. Review or resolve escalations from the HR side.

## Notes

- Local data is persisted in `dev.db`.
- Box and Apify integrations are wired for a first-pass hackathon flow.
- Secrets should be rotated if they were shared in plain text during development.
