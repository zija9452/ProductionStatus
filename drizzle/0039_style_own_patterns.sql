-- Each style has its own patterns, typed on the style (owner 2026-10-29); no styles existed, so nothing to carry over.
ALTER TABLE "style" DROP COLUMN "part_ids";--> statement-breakpoint
ALTER TABLE "style" ADD COLUMN "patterns" text[] DEFAULT '{}' NOT NULL;
