# Lovable.dev — PRD Analyzer Build Prompt

> **How to use**: Go to [lovable.dev](https://lovable.dev), start a new project, and paste the prompt below exactly as written. This is optimized for Lovable's React + Tailwind stack.

---

## 🚀 LOVABLE PROMPT (Paste this as your first message)

```
Build me a beautiful, dark-mode PRD Analyzer web app. Here's everything you need to build it perfectly:

---

## APP OVERVIEW

Name: PRD Analyzer
Tagline: "Get a brutally honest review of your PRD in seconds."
Purpose: Product Managers paste their Product Requirements Document (PRD) and receive instant AI-powered analysis — a scored breakdown of 10 sections, strengths, risks, and actionable suggestions to improve the document.

---

## TECH REQUIREMENTS

- React + TypeScript
- Tailwind CSS for styling
- shadcn/ui for UI components (use Card, Badge, Progress, Accordion, Button, Textarea, Tooltip)
- Google Gemini API for AI analysis (via fetch to the REST endpoint)
- No backend — direct browser API calls
- No auth required
- LocalStorage for API key persistence

---

## COLOR THEME (Dark Mode Only)

Use these exact CSS variables in your tailwind config:
- Background: #0D0F14 (main), #151820 (cards), #1A1D26 (inputs)
- Accent: #6366F1 (indigo) — primary buttons and highlights
- Success: #22C55E | Warning: #F59E0B | Danger: #EF4444
- Text: #F1F5F9 (primary), #94A3B8 (muted)
- Border: #1E2333

Font: Inter (import from Google Fonts)

---

## PAGE STRUCTURE

### 1. Hero Section (top of page, full-width)
- App logo/icon on the left (use a simple document + sparkle icon)
- Headline: "PRD Analyzer" in large, bold white text
- Subheadline: "Paste your PRD. Get a brutally honest analysis in 10 seconds."
- Small badge below: "Powered by Gemini AI"

### 2. Settings Panel (collapsible, below hero)
- A subtle "⚙️ Settings" button that expands a panel
- Inside: Gemini API Key input (type="password", persistent via localStorage)
- Model selector dropdown: "gemini-2.0-flash" (default) | "gemini-1.5-pro"
- Analysis depth: "Quick Scan" | "Deep Review" (affects temperature: 0.5 vs 0.2)

### 3. Input Section (main CTA area)
- Large Textarea (min 300px height) with placeholder: "Paste your PRD here — problem statement, user stories, success metrics, anything you have..."
- Below textarea: word count indicator on the left, "Clear" button on the right
- File Upload button (secondary): accepts .txt and .docx files. Use FileReader for .txt. Show filename once loaded.
- Primary CTA button: "Analyze PRD →" (full width, indigo, large)
  - Disabled if textarea is empty
  - Loading state with 3-step animated text: "Reading PRD..." → "Analyzing sections..." → "Scoring your PRD..."

### 4. Results Section (appears BELOW the input after analysis completes)

#### 4a. Overall Score Card (prominent, centered)
- Large circular progress ring showing the score (e.g. 72/100)
- Animate the number counting up from 0 to final score
- Color: green if ≥75, amber if ≥50, red if <50
- Below the circle: "Overall Summary" — one paragraph of text
- Three stat badges in a row: "X Strengths · Y Gaps · Z Risks"

#### 4b. Section Cards Grid (2 columns on desktop, 1 on mobile)
Each of the 10 scored sections gets a card:
- Card header: section name + score (e.g. "Problem Statement · 8/10")
- Status icon: ✅ if "good", ⚠️ if "warning", ❌ if "poor"
- Short feedback preview (first sentence only, truncated)
- Accordion expand: click to see full feedback + suggestions list + rewrite example
  - Suggestions as a bulleted checklist
  - Rewrite (if score < 7) shown in a styled blockquote with a copy button

The 10 sections to display (in this order):
1. Problem Statement (/ 10)
2. Target Users / Personas (/ 10)
3. User Stories (/ 15)
4. Success Metrics / KPIs (/ 15)
5. Technical Requirements (/ 10)
6. Out of Scope (/ 5)
7. Edge Cases & Constraints (/ 10)
8. Dependencies & Risks (/ 10)
9. Timeline & Milestones (/ 10)
10. Open Questions (/ 5)

#### 4c. Three Bottom Panels (tabbed or side-by-side)
- ✅ Strengths — bullet list of what the PM did well
- 🔴 Missing Elements — bullet list of critical missing content
- ⚠️ Top Risks — numbered list of risks with brief explanations

#### 4d. Export Bar (sticky bottom bar when results are visible)
- "📋 Copy as Markdown" button → copies full report to clipboard
- "🖨️ Print / Save PDF" button → calls window.print()

---

## AI INTEGRATION

API Endpoint:
POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}

Request body:
{
  "system_instruction": {
    "parts": [{ "text": "<SYSTEM PROMPT FROM studio.md>" }]
  },
  "contents": [
    { "role": "user", "parts": [{ "text": "<user's PRD text>" }] }
  ],
  "generationConfig": {
    "temperature": 0.3,
    "maxOutputTokens": 4096
  }
}

Parse the JSON response from: response.candidates[0].content.parts[0].text

The AI returns a JSON object. Parse it with JSON.parse(). The shape is:
{
  overall_score: number,
  overall_summary: string,
  strengths: string[],
  missing_elements: string[],
  top_risks: string[],
  sections: Array<{
    name: string,
    score: number,
    max_score: number,
    status: "good" | "warning" | "poor",
    feedback: string,
    suggestions: string[],
    rewrite?: string
  }>
}

Handle these error cases:
- API key missing → show toast: "Please add your Gemini API key in Settings ⚙️"
- Response has "error": "not_a_prd" → show friendly card: "This doesn't look like a PRD. Try again with a product requirements document."
- JSON parse error → show: "Hmm, the analysis returned an unexpected format. Try again."
- Network error → show retry button

---

## ANIMATIONS & INTERACTIONS

- Page load: fade in hero with subtle slide-up
- Results appear: fade in + slide up from below (stagger each card by 50ms)
- Score ring: animated stroke-dashoffset draw on mount
- Score counter: count up animation (0 → final in 1.5s with easeOut)
- Section cards: hover lifts card with box-shadow
- Accordion expand: smooth height transition (not instant)
- Button hover: scale(1.02) + slight glow effect in indigo
- Copy button: flash "Copied!" for 2 seconds then revert

---

## EMPTY STATE (before first analysis)

Show 3 horizontal "example cards" below the input explaining the output:
1. "📊 Scored Analysis — 10 sections, each scored and rated Good / Warning / Poor"
2. "💡 Actionable Suggestions — Not vague advice, specific fixes with examples"
3. "⚡ Instant Results — No waiting, no signup, no cost"

---

## RESPONSIVE DESIGN

- Mobile (< 640px): single column, full-width everything, larger touch targets
- Tablet (640–1024px): 2-column card grid
- Desktop (> 1024px): 2-3 column card grid, with the overall score card spanning full width

---

## KEYBOARD & ACCESSIBILITY

- Cmd+Enter (Mac) / Ctrl+Enter (Win) triggers analysis
- All interactive elements have aria-labels
- Color is never the ONLY indicator — always pair with icon + text
- Focus rings visible on all clickable elements

---

## FOOTER

Simple one-line footer:
"PRD Analyzer · Built with Gemini AI · No data stored · Free to use"

---

## WHAT NOT TO DO

- Do NOT add authentication or login flows
- Do NOT add a database or backend
- Do NOT use any UI library other than shadcn/ui + Tailwind
- Do NOT make the design look plain or minimal — it should feel like a premium SaaS tool
- Do NOT skip the animations

---

Start by building the full single-page app with all sections above. Make it production-ready and visually stunning from the first render.
```

---

## 🔁 Follow-up Prompts for Lovable (use these after the initial build)

### If the score ring isn't animating:
```
The circular score ring should animate from 0 to the final score using an SVG stroke-dashoffset animation. Make the circle draw itself over 1.5 seconds with an easeOut timing function when results first appear.
```

### If suggestion cards look plain:
```
Each section card should feel premium: add a subtle left border in the status color (green/amber/red), a light glow on hover, and ensure the accordion transition is smooth (not instant). The suggestion bullets should have checkmark icons in indigo, not plain dots.
```

### If you need a "copy section" button:
```
Add a small copy icon button (top-right of each expanded section card) that copies just that section's feedback + suggestions to clipboard. Show a toast notification "Copied!" for 2 seconds on click.
```

### If you want to add the export PDF feature:
```
Add a "Download as PDF" button that uses the browser's print dialog styled with a clean print stylesheet. The print view should show: app name, date, overall score, and all 10 sections with their feedback. Hide the input area and buttons in print view.
```

### To add a sample PRD for demo purposes:
```
Add a "Load Sample PRD" link under the textarea that populates it with a realistic but incomplete PRD for a "Dark Mode Toggle" feature. The sample should be intentionally weak so users can immediately see what a low-score analysis looks like.
```
