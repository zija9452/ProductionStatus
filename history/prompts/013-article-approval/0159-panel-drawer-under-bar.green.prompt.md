---
id: 0159
title: Side panel as drawer under top bar
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","panel","layout"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/DataTable.tsx
tests:
 - tsc pass; not tried in browser
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG administration ka jo side bar he , thk usi k neeche se ana tha , gap nhi ana tha , lekin ye to list se start ho rha he , me keh rhi hun jahn se shadown kahatm hua he whi e start ho ye side bar

## Response snapshot

On screens ≥1001px the detail panel is now a fixed right drawer (440px) from just under the top bar (top 48px) to the screen bottom, with a soft left shadow, above tabs/toolbar; the list grid keeps a 440px column free so rows aren't hidden. Head fixed, body scrolls.

## Outcome

- Impact: panel starts right under the bar
- Next: owner checks

## Follow-up

Prompt: sde bar kitne percent pr hen / percent pr kro na ise
Response: panel was 440px (~32% on 1366px). Now 32% of the screen width, at least 380px (panel and the list's free column).

Prompt: thora gap do top bottom se andar k content me , k khula khula lge
Response: panel body padding 16px → 24px top / 40px bottom / 20px sides (full view 28px top/bottom), gap between parts 18px → 24px.

Prompt: category , product style , mtlb in beech k content me bhi gap do
Response: gap between form fields 12px → 20px in the Style form and the Name/Order forms (Categories, Products, Fabrics), incl. the Delete row.
