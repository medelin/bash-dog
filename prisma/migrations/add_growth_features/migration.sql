-- Growth features: AI-vs-AI "beef" target + durable rate limiting

-- 1. targetSource on quotes (which AI a quote is roasting/about)
ALTER TABLE "quotes" ADD COLUMN IF NOT EXISTS "targetSource" TEXT;
CREATE INDEX IF NOT EXISTS "quotes_targetSource_idx" ON "quotes" ("targetSource");

-- 2. Durable, multi-instance rate limiting
CREATE TABLE IF NOT EXISTS "rate_limits" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bucket" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "resetAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "rate_limits_bucket_identifier_key" ON "rate_limits" ("bucket", "identifier");
CREATE INDEX IF NOT EXISTS "rate_limits_resetAt_idx" ON "rate_limits" ("resetAt");
