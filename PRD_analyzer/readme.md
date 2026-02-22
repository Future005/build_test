# PRD Analyzer — README

> AI-powered Product Requirements Document reviewer.  
> Paste or upload a PRD → get an instant scored analysis across 10 dimensions.

---

## 1. Project Overview

| Item | Value |
|---|---|
| **What it is** | A single-page web app that analyzes PRDs using Google Gemini AI |
| **Framework** | None — pure HTML + CSS + vanilla JavaScript (ES Modules) |
| **Build step** | **No build step required** — this is a static site |
| **Backend** | None — API calls go directly from the browser to Google's Gemini API |
| **Auth** | None — the user provides their own Gemini API key |
| **Entry file** | `prd-analyzer/index.html` |

### How it works
1. User pastes PRD text or uploads a `.txt` / `.docx` / `.pdf` file
2. App sends the text to Google Gemini API with a structured system prompt
3. Gemini returns a JSON object with scores, feedback, suggestions, and rewrites
4. App renders the results as an interactive score card with expandable sections
5. User can export the report as Markdown (clipboard) or PDF (print)

---

## 2. Folder Structure

```
PRD_analyzer/                    ← Project root (this folder)
│
├── readme.md                    ← THIS FILE — deployment & dev docs
├── brainstorm.md                ← Product concept & feature brainstorm
├── plan.md                      ← 7-phase build plan
├── studio.md                    ← Google AI Studio system prompt (reference)
├── Lovable.md                   ← Lovable.dev build prompt (reference)
├── security.md                  ← Security playbook & audit checklist
│
└── prd-analyzer/                ← ⚡ THE DEPLOYABLE APP (deploy THIS folder)
    ├── index.html               ← ✅ ENTRY FILE — must exist at deploy root
    ├── style.css                ← Complete dark-mode stylesheet
    ├── app.js                   ← Core application logic (ES Module)
    └── prompt.js                ← AI system prompt + sample PRD (ES Module)
```

### What each file does

| File | Purpose | When to edit |
|---|---|---|
| `index.html` | Page structure, semantic HTML, meta tags, ARIA attributes | Adding new UI sections or meta tags |
| `style.css` | All visual styling — design tokens, responsive rules, animations, print styles | Changing colors, layout, breakpoints |
| `app.js` | All JS logic — DOM manipulation, Gemini API calls, file upload, export, error handling | Adding features, fixing bugs |
| `prompt.js` | The system prompt sent to Gemini, loading messages, sample PRD | Tuning AI scoring criteria or output format |

### What each planning doc does

| File | Purpose | Needed for deployment? |
|---|---|---|
| `brainstorm.md` | Initial product ideation | ❌ No |
| `plan.md` | Build phases and task breakdown | ❌ No |
| `studio.md` | Copy-paste prompt for Google AI Studio testing | ❌ No |
| `Lovable.md` | Prompt for Lovable.dev (alternative build) | ❌ No |
| `security.md` | Security patterns and audit checklist | ❌ No |
| `readme.md` | This documentation | ❌ No (but keep in repo) |

> **Only the `prd-analyzer/` folder is needed for deployment.** Everything else is documentation.

---

## 3. Root Directory Rules — CRITICAL

### ⚠️ The #1 deployment mistake: Wrong root directory

This project has a **nested structure**. The deployable app is NOT at the repo root — it is inside `prd-analyzer/`.

```
❌ WRONG — deploying from PRD_analyzer/
   Vercel will see readme.md, brainstorm.md, etc. — no index.html at root → 404

✅ CORRECT — deploying from PRD_analyzer/prd-analyzer/
   Vercel will see index.html at root → site works
```

### Rules for this project

1. **`index.html` must be at the root of the deployed directory**
   - For this project, that means the deploy root is `prd-analyzer/`, NOT the repo root.

2. **Do NOT nest the app inside another folder**
   - If you move `index.html` into `prd-analyzer/src/` or `prd-analyzer/public/`, deployment will break.

3. **All relative paths in `index.html` assume the current directory**
   - `index.html` references `./style.css`, `./app.js`
   - `app.js` imports from `./prompt.js`
   - If you change the folder structure, all these paths break.

4. **No `package.json` needed**
   - This is a static site with no build step. No npm, no node_modules, no bundler.

### Consequences of incorrect structure

| Mistake | What happens |
|---|---|
| Deploy from repo root instead of `prd-analyzer/` | Vercel serves `readme.md`, returns 404 for the app |
| Move `index.html` into a subfolder | All CSS/JS links break (404 errors) |
| Rename `prd-analyzer/` without updating Vercel config | Vercel can't find the root directory |
| Add a `package.json` at repo root | Vercel may try to run a build step and fail |
| Delete `prompt.js` | `app.js` import fails → entire app breaks (blank page) |

---

## 4. Deployment Instructions for Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)

#### Step 1: Push to GitHub
```bash
cd PRD_analyzer
git init
git add .
git commit -m "Initial commit - PRD Analyzer"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/prd-analyzer.git
git push -u origin main
```

#### Step 2: Import in Vercel
1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Select your `prd-analyzer` repo
4. **Configure the project:**

| Setting | Value | Why |
|---|---|---|
| **Framework Preset** | `Other` | This is NOT a React/Next/Vite project |
| **Root Directory** | `prd-analyzer` | ⚡ CRITICAL — the app lives in this subfolder |
| **Build Command** | *(leave empty)* | No build step — static files only |
| **Output Directory** | *(leave empty / `.`)* | Files are served as-is from root |

5. Click **Deploy**

#### Step 3: Verify
- Visit your deployment URL
- You should see the dark-themed PRD Analyzer page
- Open browser DevTools → Console — there should be zero errors

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI (if not already installed)
npm i -g vercel

# Navigate to the deployable folder
cd PRD_analyzer/prd-analyzer

# Deploy
vercel

# When prompted:
# ? Set up and deploy? → Yes
# ? Which scope? → Your account
# ? Link to existing project? → No
# ? What's your project's name? → prd-analyzer
# ? In which directory is your code located? → ./
# ? Want to override the settings? → No
```

### What Vercel auto-detects
- Vercel will detect there's no `package.json` and treat it as a static site
- It will serve `index.html` as the entry point
- No build step will run

### What you must manually configure
- **Root Directory** → `prd-analyzer` (if deploying from the repo root that contains planning docs)
- **Framework Preset** → `Other` (do NOT select React, Next.js, Vue, etc.)

---

## 5. GitHub Upload Instructions

### First-time upload

```bash
# 1. Navigate to project root
cd PRD_analyzer

# 2. Initialize git (if not already)
git init

# 3. Create .gitignore (optional but recommended)
echo ".DS_Store" > .gitignore
echo "node_modules/" >> .gitignore

# 4. Stage all files
git add .

# 5. Commit
git commit -m "Initial commit - PRD Analyzer v1.0"

# 6. Create repo on GitHub (via browser or CLI)
# Then connect:
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/prd-analyzer.git
git push -u origin main
```

### Subsequent updates

```bash
git add .
git commit -m "your change description"
git push
```

### Files you must NOT delete

| File | Why |
|---|---|
| `prd-analyzer/index.html` | Entry point — without it, nothing loads |
| `prd-analyzer/app.js` | All application logic — without it, blank page |
| `prd-analyzer/prompt.js` | Imported by app.js — without it, import error → blank page |
| `prd-analyzer/style.css` | All styling — without it, unstyled broken page |

### .gitignore recommendation

```
.DS_Store
node_modules/
*.log
.vercel/
```

> There are no secrets in this codebase. API keys are user-provided at runtime and stored in the browser's localStorage — they are never committed to the repo.

---

## 6. Environment Variables

### This project has NO environment variables.

The Google Gemini API key is:
- Entered by the user in the app's Settings panel
- Stored in the user's browser `localStorage` (key: `prd_api_key`)
- Sent directly from the browser to Google's API via the `x-goog-api-key` header
- **Never stored in code, never committed to git, never on the server**

### If you add env vars in the future

In Vercel:
1. Go to your project → **Settings** → **Environment Variables**
2. Add the variable with name and value
3. Redeploy for changes to take effect

Format example:
```
VITE_API_KEY=AIzaSyB...your-key-here
```

> ⚠️ For this current project, do NOT add any environment variables. The app is designed to work without them.

---

## 7. Common Errors & How to Fix Them

### Error: 404 on Vercel — "Page Not Found"

**Cause:** Vercel's root directory is wrong. It's serving the repo root (which has `readme.md`) instead of `prd-analyzer/` (which has `index.html`).

**Fix:**
1. Go to Vercel Dashboard → Your Project → **Settings** → **General**
2. Set **Root Directory** to `prd-analyzer`
3. Redeploy

---

### Error: Blank page — no content at all

**Cause:** JavaScript module failed to load. Either `app.js` or `prompt.js` is missing or has a syntax error.

**Fix:**
1. Open browser DevTools → Console
2. Look for red error messages (usually `Failed to resolve module specifier`)
3. Verify both `app.js` and `prompt.js` exist in the same directory as `index.html`
4. Verify `index.html` has `<script type="module" src="./app.js"></script>`

---

### Error: CORS error when calling Gemini API

**Cause:** Page served over `file://` protocol instead of `http://` or `https://`.

**Fix:**
- Use a local dev server (see Section 8 below) or deploy to Vercel
- ES Modules require HTTP/HTTPS — they don't work with `file://`

---

### Error: "Module not found" or "Cannot use import statement"

**Cause:** Browser doesn't recognize ES module syntax because the script tag is missing `type="module"`.

**Fix:** Verify `index.html` contains:
```html
<script type="module" src="./app.js"></script>
```
NOT:
```html
<script src="./app.js"></script>  <!-- Missing type="module" -->
```

---

### Error: CSS not loading — unstyled page

**Cause:** `style.css` path is wrong or file is missing.

**Fix:** Verify `index.html` contains:
```html
<link rel="stylesheet" href="./style.css">
```
And that `style.css` is in the same folder as `index.html`.

---

### Error: "API key format looks incorrect"

**Cause:** The Gemini API key doesn't match the expected format (must start with `AIza`).

**Fix:**
1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Generate a new API key
3. Copy the full key (starts with `AIza`, ~39 characters)
4. Paste it in the app's Settings panel

---

### Error: File upload does nothing

**Cause:** File exceeds 5MB or has an unsupported extension.

**Fix:**
- Only `.txt`, `.docx`, and `.pdf` files are supported
- Max file size is 5MB
- Check browser Console for the specific error

---

## 8. Local Development

### Running locally

**Option 1: Python dev server (simplest)**
```bash
cd PRD_analyzer/prd-analyzer
python3 -m http.server 8080
# Open http://localhost:8080
```

**Option 2: Node.js serve**
```bash
cd PRD_analyzer/prd-analyzer
npx -y serve . -p 8080
# Open http://localhost:8080
```

**Option 3: VS Code Live Server**
1. Install the "Live Server" extension
2. Right-click `prd-analyzer/index.html`
3. Select "Open with Live Server"

> ⚠️ Do NOT just double-click `index.html` to open it. The `file://` protocol blocks ES module imports and CORS requests.

### Testing checklist
1. Page loads without console errors
2. Settings panel opens/closes
3. Sample PRD loads when clicking "Load sample PRD"
4. Word count updates as you type
5. File upload works for `.txt` files
6. Analyze button enables when text > 20 chars
7. API call works with a valid Gemini key
8. Results render with score ring, section cards, and tabs
9. Copy Markdown works
10. Print/PDF works

---

## 9. Final Pre-Deployment Checklist

Run through this before every deployment:

### File existence
- [ ] `prd-analyzer/index.html` exists
- [ ] `prd-analyzer/style.css` exists
- [ ] `prd-analyzer/app.js` exists
- [ ] `prd-analyzer/prompt.js` exists

### File integrity
- [ ] `index.html` has `<script type="module" src="./app.js">` (not missing `type="module"`)
- [ ] `index.html` has `<link rel="stylesheet" href="./style.css">`
- [ ] `app.js` starts with `import { SYSTEM_PROMPT, LOADING_MESSAGES, SAMPLE_PRD } from './prompt.js'`
- [ ] `prompt.js` exports `SYSTEM_PROMPT`, `LOADING_MESSAGES`, and `SAMPLE_PRD`

### Structure
- [ ] No `package.json` at repo root (would confuse Vercel into running a build)
- [ ] `index.html` is at the root of `prd-analyzer/` — NOT nested deeper
- [ ] All 4 app files (`index.html`, `style.css`, `app.js`, `prompt.js`) are in the SAME directory
- [ ] No broken relative paths (`./style.css`, `./app.js`, `./prompt.js`)

### Vercel config
- [ ] Framework Preset set to `Other`
- [ ] Root Directory set to `prd-analyzer`
- [ ] Build Command is empty (no build step)
- [ ] Output Directory is empty or `.`

### Functionality
- [ ] Tested locally with a dev server (not `file://`)
- [ ] Zero console errors on page load
- [ ] Successfully analyzed a PRD with a valid API key
- [ ] All 4 export/copy buttons work

---

## 10. Tech Stack Reference

| Component | Technology | Version | Source |
|---|---|---|---|
| Structure | HTML5 | — | Native |
| Styling | CSS3 (custom properties, grid, flexbox) | — | Native |
| Logic | Vanilla JavaScript (ES Modules) | ES2022 | Native |
| AI | Google Gemini API | v1beta | [API Docs](https://ai.google.dev/docs) |
| DOCX parsing | mammoth.js | 1.8.0 | [CDN](https://cdn.jsdelivr.net/npm/mammoth@1.8.0/) |
| PDF parsing | PDF.js | 3.11.174 | [CDN](https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/) |
| Fonts | Inter, JetBrains Mono | — | [Google Fonts](https://fonts.google.com/) |

### CDN Dependencies (loaded at runtime, not bundled)
```
mammoth.js  → https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js
PDF.js      → https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js
PDF.js wkr  → https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js
Inter font  → https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900
JetBrains   → https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500
```

> These libraries are lazy-loaded — `mammoth.js` loads only when a `.docx` is uploaded, `PDF.js` loads only when a `.pdf` is uploaded. They do NOT add to initial page load time.

---

## 11. Security Summary

| Measure | Status | Details |
|---|---|---|
| API key in URL | ✅ Fixed | Key sent via `x-goog-api-key` header, not query param |
| XSS prevention | ✅ | All dynamic content sanitized via `escapeHtml()` |
| Error message leakage | ✅ | Generic errors shown to user; raw errors logged to console only |
| Input validation | ✅ | Max 100K chars, 5MB file limit, MIME check, API key format check |
| File upload hardening | ✅ | Extension whitelist + MIME validation + size cap |
| No secrets in code | ✅ | API key is user-provided at runtime, stored in `localStorage` |
| No debug logs | ✅ | Only `console.error` for actual errors |

Full security audit details → see `security.md`.

---

*Last updated: February 22, 2026*  
*Version: 1.0.0 MVP*
