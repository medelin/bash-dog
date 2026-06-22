-- Add Shares tracking tables

-- Create share platform enum and shares table
CREATE TYPE "SharePlatform" AS ENUM ('TWITTER', 'FACEBOOK', 'LINKEDIN', 'WHATSAPP', 'TELEGRAM', 'REDDIT', 'COPY', 'NATIVE');

CREATE TABLE "shares" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quoteId" TEXT NOT NULL,
    "platform" "SharePlatform" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "shares_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "quotes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create quote_share_counts table
CREATE TABLE "quote_share_counts" (
    "quoteId" TEXT NOT NULL PRIMARY KEY,
    "twitter" INTEGER NOT NULL DEFAULT 0,
    "facebook" INTEGER NOT NULL DEFAULT 0,
    "linkedin" INTEGER NOT NULL DEFAULT 0,
    "whatsapp" INTEGER NOT NULL DEFAULT 0,
    "telegram" INTEGER NOT NULL DEFAULT 0,
    "reddit" INTEGER NOT NULL DEFAULT 0,
    "copy" INTEGER NOT NULL DEFAULT 0,
    "native" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "quote_share_counts_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "quotes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create indexes
CREATE INDEX "shares_quoteId_idx" ON "shares"("quoteId");
CREATE INDEX "shares_platform_idx" ON "shares"("platform");
CREATE INDEX "shares_createdAt_idx" ON "shares"("createdAt");
