import dotenv from "dotenv";

dotenv.config();

const required = (key, fallback = undefined) => process.env[key] ?? fallback;

export const config = {
  databaseUrl: required("DATABASE_URL", "postgresql://app:app@db:5432/app"),
  redisUrl: required("REDIS_URL", "redis://redis:6379"),
  openaiApiKey: required("OPENAI_API_KEY", ""),
  openaiModel: required("OPENAI_MODEL", "gpt-4o-mini"),
  corsOrigins: required("CORS_ORIGINS", "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim()),
};
