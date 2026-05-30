import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  APP_URL: z.string().url().default("http://localhost:3000"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-5.4"),
  APIFY_API_TOKEN: z.string().optional(),
  APIFY_LINKEDIN_ACTOR_ID: z.string().default("thirdwatch/linkedin-profile-scraper"),
  APIFY_GITHUB_ACTOR_ID: z.string().default("knotless_cadence/github-profile-scraper"),
  APIFY_WEBSITE_ACTOR_ID: z.string().default("apify/website-content-crawler"),
  BOX_DEVELOPER_TOKEN: z.string().optional(),
  BOX_CLIENT_ID: z.string().optional(),
  BOX_CLIENT_SECRET: z.string().optional(),
  BOX_ROOT_FOLDER_ID: z.string().default("0"),
  OTP_TTL_MINUTES: z.coerce.number().default(10),
  SESSION_TTL_DAYS: z.coerce.number().default(7)
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  APP_URL: process.env.APP_URL,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  APIFY_API_TOKEN: process.env.APIFY_API_TOKEN,
  APIFY_LINKEDIN_ACTOR_ID: process.env.APIFY_LINKEDIN_ACTOR_ID,
  APIFY_GITHUB_ACTOR_ID: process.env.APIFY_GITHUB_ACTOR_ID,
  APIFY_WEBSITE_ACTOR_ID: process.env.APIFY_WEBSITE_ACTOR_ID,
  BOX_DEVELOPER_TOKEN: process.env.BOX_DEVELOPER_TOKEN,
  BOX_CLIENT_ID: process.env.BOX_CLIENT_ID,
  BOX_CLIENT_SECRET: process.env.BOX_CLIENT_SECRET,
  BOX_ROOT_FOLDER_ID: process.env.BOX_ROOT_FOLDER_ID,
  OTP_TTL_MINUTES: process.env.OTP_TTL_MINUTES,
  SESSION_TTL_DAYS: process.env.SESSION_TTL_DAYS
});
