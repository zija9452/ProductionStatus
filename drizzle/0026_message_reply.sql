-- WhatsApp-style replies: the message a chat message answers (owner 2026-10-27).

ALTER TABLE "request_message" ADD COLUMN "reply_to" text;