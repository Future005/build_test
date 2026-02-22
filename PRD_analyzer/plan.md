# PRD Analyzer — Detailed Build Plan

> **Goal**: Build a fast, beautiful, web-friendly PRD Analyzer that PMs can use without signup to get instant AI-powered feedback on their Product Requirements Documents.

---

## 📋 Project Overview

| Item | Detail |
|---|---|
| **App Name** | PRD Analyzer |
| **Type** | Single-page web application |
| **Stack** | HTML + CSS + Vanilla JS + Gemini API |
| **Hosting** | Vercel / Netlify (static deploy) |
| **Auth** | None (MVP — no login) |
| **Timeline** | 1 day (focused sprint) |

---

## 🗂️ File Structure

```
prd-analyzer/
├── index.html          ← Main page (single page app)
├── style.css           ← All styles (dark theme, cards, animations)
├── app.js              ← Core logic (API calls, DOM updates, file parsing)
├── prompt.js           ← AI prompt templates (keep isolated for easy iteration)
├── parser.js           ← File upload parsing (.txt, .docx, .pdf basics)
└── README.md
```

---

## 🎨 Phase 1 — Design System & Layout (2 hours)

### Color Palette (Dark Mode First)
```css
--bg-primary:    #0D0F14   /* near-black */
--bg-card:       #151820   /* card surface */
--bg-input:      #1A1D26   /* input areas */
--accent:        #6366F1   /* indigo-500 */
--accent-glow:   #6366F140 /* accent with opacity */
--success:       #22C55E   /* green */
--warning:       #F59E0B   /* amber */
--danger:        #EF4444   /* red */
--text-primary:  #F1F5F9
--text-muted:    #64748B
--border:        #1E2333
```

### Typography
- **Font**: `Inter` from Google Fonts
- **Heading**: 700 weight, tight tracking
- **Body**: 400/500 weight
- **Code/Monospace**: `JetBrains Mono` for PRD text preview

### Layout Sections
1. **Hero / Input Section** — top half, dark, centered CTA
2. **Results Section** — appears below after analysis
3. **Footer** — minimal: link, tagline

---

## 🏗️ Phase 2 — Input & Upload (1.5 hours)

### Input Component
- Large textarea (`min-height: 300px`) with placeholder copy:
  > *"Paste your PRD here — problem statement, user stories, success metrics, anything you have..."*
- Character/word count indicator (bottom-right of textarea)
- **File Upload** button (secondary): accepts `.txt`, `.pdf`, `.docx`
  - `.txt` → direct `FileReader` read
  - `.docx` → use `mammoth.js` (CDN) to extract text
  - `.pdf` → use `PDF.js` (CDN) to extract text
- Drag & drop support on the textarea zone
- "Clear" button to reset state

### CTA Button
- Label: **"Analyze PRD →"**
- Disabled state if textarea is empty
- Loading state: spinner + copy like *"Reading your PRD..."* → *"Analyzing gaps..."* → *"Scoring sections..."*

---

## 🤖 Phase 3 — AI Integration (2 hours)

### API: Google Gemini (gemini-2.0-flash)
- User enters their own API key (stored in `localStorage`) — shown as a collapsible "Settings" panel
- OR: pre-fill a demo key for testing (rate-limited)
- Call `generateContent` endpoint directly from the browser (no backend)

### Prompt Engineering
See `studio.md` for the full detailed prompt. Summary:

The prompt instructs Gemini to act as a **Senior PM Reviewer** and return a **strict JSON response** with:
```json
{
  "overall_score": 72,
  "overall_summary": "...",
  "sections": [
    {
      "name": "Problem Statement",
      "score": 8,
      "max_score": 10,
      "status": "good",       // "good" | "warning" | "poor"
      "feedback": "...",
      "suggestions": ["...", "..."],
      "rewrite": "..."        // optional improved version
    },
    ...
  ],
  "top_risks": ["...", "..."],
  "missing_elements": ["...", "..."],
  "strengths": ["...", "..."]
}
```

### Error Handling
- API key invalid → show inline error with link to get key
- Empty/gibberish input → show "This doesn't look like a PRD" warning
- Rate limit hit → friendly message + retry after countdown
- Network error → retry button

---

## 📊 Phase 4 — Results Display (2.5 hours)

### Overall Score Card
- Large circular score (e.g., **72/100**) with animated fill
- Color-coded: 0-50 red, 51-75 amber, 76-100 green
- One-line overall summary below the score
- Row of badges: "3 Strengths · 4 Gaps · 2 Risks"

### Section Cards Grid
Each scored section becomes a card:
```
┌─────────────────────────────────────┐
│ 📋 Problem Statement          8/10 ✅│
│ Your problem is clearly defined...  │
│ ▶ 2 suggestions                     │
└─────────────────────────────────────┘
```
- Click to expand → shows `feedback`, `suggestions` list, and optional `rewrite`
- Status icon: ✅ good | ⚠️ warning | ❌ poor
- Smooth accordion expand animation

### Sections to Score
| Section | Max Score |
|---|---|
| Problem Statement | 10 |
| Target Users / Personas | 10 |
| User Stories | 15 |
| Success Metrics / KPIs | 15 |
| Technical Requirements | 10 |
| Out of Scope | 5 |
| Edge Cases & Constraints | 10 |
| Dependencies & Risks | 10 |
| Timeline & Milestones | 10 |
| Open Questions | 5 |
| **Total** | **100** |

### Side Panels (tabs or accordion below cards)
1. **🔴 Missing Elements** — list of what's not in the PRD at all
2. **⚠️ Top Risks** — bulleted risk list
3. **✅ Strengths** — what the PM did well (positive reinforcement)

### Export Options
- **Copy as Markdown** button → copies full report to clipboard
- **Download PDF** → uses `window.print()` with a print stylesheet

---

## 💅 Phase 5 — Polish & Micro-interactions (1 hour)

### Animations
- Fade-in results on scroll with `IntersectionObserver`
- Score counter animation (count up from 0 to final score)
- Card entrance: staggered slide-up
- Section expand: smooth `max-height` CSS transition
- Button: subtle scale on hover, ripple on click

### Empty State
- Before any analysis: show 3 sample "before/after" PRD snippets as inspiration

### Responsive Design
- Mobile: single column, full-width cards
- Tablet: 2-column card grid
- Desktop: 2–3 column card grid + sticky score panel on the right

### Performance
- No framework dependencies — pure vanilla JS
- Lazy-load `mammoth.js` and `pdf.js` only when file upload is triggered
- Debounce word count update

---

## 🔧 Phase 6 — Settings & Utility (30 min)

### Settings Panel (collapsible)
- API Key input (masked, saved to localStorage)
- Model selector: `gemini-2.0-flash` / `gemini-1.5-pro`
- Analysis depth: "Quick Scan" vs "Deep Review" (affects prompt detail)

### Misc
- "How it works" tooltip / short explainer (3 steps, inline)
- Keyboard shortcut: `Cmd+Enter` to trigger analysis
- Copy individual section feedback with one click

---

## 🚀 Phase 7 — Deploy (30 min)

1. Create GitHub repo: `prd-analyzer`
2. Push all files
3. Connect to **Vercel** → auto-deploy
4. Add custom domain (optional): `prd.yourdomain.com`
5. Set environment: none needed (key is client-side)

---

## ✅ MVP Definition of Done

- [ ] User can paste a PRD and click "Analyze"
- [ ] User can upload a `.txt` or `.docx` file
- [ ] Results appear with an overall score (0–100)
- [ ] Each section has a score, status, and suggestion list
- [ ] Missing elements and risks are surfaced
- [ ] User can copy the report as markdown
- [ ] Works on mobile
- [ ] API key is configurable via UI
- [ ] Deployed and accessible via URL
- [ ] Loads in under 2 seconds

---

## 🔮 Post-MVP Ideas (v2)

- Login + save history of past analyses
- Compare two versions of a PRD (diff view)
- Team sharing: shareable link to a report
- PRD templates: "Start from a blank template"
- Slack/Notion integration: push report directly
- GitHub PR comment bot: review PRDs in markdown files
