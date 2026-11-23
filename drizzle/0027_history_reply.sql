-- A move written as a reply in a chat keeps the message it answers (owner 2026-10-27).

ALTER TABLE "request_history" ADD COLUMN "reply_to" text;