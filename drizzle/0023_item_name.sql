-- The customer names each mockup card ("Home", "Away"; owner 2026-10-27).

ALTER TABLE "request_item" ADD COLUMN "item_name" text DEFAULT '' NOT NULL;