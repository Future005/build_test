# PRD Analyzer — Brainstorm

## What is it?
A web app where a user pastes or uploads their **Product Requirements Document (PRD)** and gets instant, structured AI-powered analysis. Think of it as a "code review" but for product docs — it catches gaps, ambiguities, and missing sections, and gives you a score + actionable suggestions.

---

## The Core Problem
Product Managers write PRDs but:
- They miss edge cases and user flows
- They forget to define success metrics
- They leave technical requirements vague
- They don't always consider dependencies / risks
- They get feedback too late (after eng starts building)

---

## Core Value Proposition
> "Paste your PRD. Get a brutally honest review in 10 seconds."

---

## Key Features (MVP)
1. **Paste / Upload PRD** — text area or .txt/.docx/.pdf upload
2. **AI Analysis Engine** — sends to Gemini/GPT, structured prompt
3. **Structured Output** — scored sections:
   - Problem Statement Clarity (score /10)
   - User Stories Completeness
   - Success Metrics Defined?
   - Technical Feasibility Flags
   - Edge Cases Coverage
   - Dependency & Risk Assessment
   - Overall PRD Score (total /100)
4. **Actionable Suggestions** — bullet list of "what to fix"
5. **Rewrite Suggestions** — optionally auto-rewrite weak sections
6. **Export Report** — download as PDF or copy as markdown

---

## User Flow
1. Land on homepage → CTA: "Analyze your PRD"
2. Paste text or upload file
3. Click "Analyze" → loading state (spinner + fun copy)
4. See results: score card + section-by-section breakdown
5. Click into any section → see detailed suggestions
6. Optional: "Auto-improve this section" → AI rewrites it
7. Export / Share report

---

## Tech Stack (Quick Web App)
- **Frontend**: Plain HTML + CSS + Vanilla JS (or React if going fancy)
- **AI**: Google Gemini API (via AI Studio key) or OpenAI GPT-4o
- **Backend**: None needed for MVP — direct API call from frontend
- **Hosting**: Vercel or Netlify (static)

---

## Design Vibe
- Dark mode, clean, developer/PM-friendly
- Card-based score display (like a report card)
- Green/Yellow/Red indicators for each section
- Fast and snappy — no bloat

---

## Audience
- Product Managers (junior to senior)
- Startup founders writing their first PRD
- Engineering leads reviewing incoming PRDs
- UX designers checking for user story gaps

---

## Monetization (Post-MVP)
- Free: 3 analyses/month
- Pro ($9/mo): Unlimited + PDF export + history
- Team ($29/mo): Shared workspace + version comparison

---

## Differentiators vs. existing tools
- No login required for MVP
- Instant, structured, scored output (not just raw AI text)
- Section-level granularity with rewrite suggestions
- Designed specifically for PRDs (not generic doc review)