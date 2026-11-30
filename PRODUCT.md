# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two audiences, weighted equally (confirmed 2026-11-30):
- NZ/AU recruiters and hiring managers screening Johnson for a graduate/junior software-engineering role. They skim fast and want role, evidence and a CV within a minute.
- Students and developers who come for the blog posts and projects, and read for longer.

## Product Purpose
Johnson Zhang's (Runjia Zhang) personal portfolio and blog. It shows who he is as an engineer, hosts his writing, lets visitors question an AI "Virtual Johnson", and gets them to a CV download or a message.

## Positioning
An engineer who understands the architecture first, then uses AI tooling to move faster, and who works like a product-minded, customer-caring forward-deployed engineer (FDE). Evidence: production Java/AWS work at EROAD (a crash-detection ingestion endpoint rolled out to all APAC organisations at 99.9% line coverage), MCP-based AI tooling, and Product Owner work at AUSS.

## Operating Context
Visitors arrive from LinkedIn, GitHub, applications and the CV link. It's a static React SPA on GitHub Pages under `/PersonalWebsite-V2/`. "Ask Me" chat runs on a Cloudflare Worker (RAG over the CV and blog posts, with `worker/knowledge-base.json` built by `npm run embed`).

## Capabilities and Constraints
Features to keep (confirmed):
- the Ask Me chatbot and its avatar;
- the dark/light toggle;
- the EmailJS contact form;
- a personal side: Instagram, piano (Level 10), a 2nd Dan black belt and barista work.

Other routes: `/blog`, `/blog/:slug` and an unlisted `/admin`. The CV source of truth is Reactive Resume (rxresu.me, via MCP); `src/data/resume.json` and `public/Runjia_Zhang_Resume.pdf` mirror it.

## Brand Commitments
The names "Johnson Zhang" / "Runjia Zhang". Only publicly known information about EROAD work may appear. No internal system names, security or ops details, or partner names. The current team's work is described as the crash-detection project.

## Evidence on Hand
- A profile photo: `src/assets/Profile_Pic.jpg`.
- Blog photos in `public/blog/`: EROAD intern 2026, Microsoft AI conference, Spotto hackathon, intern lunch, BBQ barista.
- Project screenshots in `public/projects/`.
- The RAG architecture image.
- Verified CV numbers, and only these: 99.9% line coverage, PostgreSQL 14.22, all APAC organisations, ~12 data-quality epics, 8 PRs.

No testimonials, user counts or revenue exist. Don't invent them.

## Product Principles
- Show the work, not adjectives. Real projects, posts and verified numbers carry the claims.
- One-minute path for recruiters: role, evidence and the CV are reachable from the first screen.
- Reading is a first-class job: blog posts get a calm, long-form reading surface.
- Honest about AI: the chatbot is a tool to explore him, not a gimmick.

## Accessibility & Inclusion
WCAG AA contrast in both themes, full keyboard reach, and motion that respects `prefers-reduced-motion`.
