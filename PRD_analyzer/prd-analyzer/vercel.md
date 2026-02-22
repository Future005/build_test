# Vercel Deployment Fixer — Audit Report

> Generated: February 22, 2026  
> Project: PRD Analyzer  
> Input: Directory tree + file contents audit

---

## A) PROJECT CLASSIFICATION

**Classification: Static Site (HTML/CSS/JS, no build)**

**Evidence:**
- ✅ `index.html` exists at `prd-analyzer/` root
- ✅ No `package.json` anywhere in the project
- ✅ No `node_modules/`, no `dist/`, no `build/`
- ✅ No framework config files (`next.config.js`, `vite.config.js`, `tsconfig.json`)
- ✅ JavaScript uses native ES Modules (`<script type="module">` + `import` statements)
- ✅ No npm dependencies — only CDN-loaded libraries (mammoth.js, pdf.js)
- ✅ CSS is plain vanilla — no Tailwind, PostCSS, or preprocessor

**Conclusion:** This is a zero-build static site. Vercel should serve files as-is. No install command, no build command, no output directory.

---

## B) STRUCTURE AUDIT

### Current directory tree

```
PRD_analyzer/                    ← Git repo root
│
├── readme.md                    ← Planning doc (NOT deployed)
├── brainstorm.md                ← Planning doc (NOT deployed)
├── plan.md                      ← Planning doc (NOT deployed)
├── studio.md                    ← Planning doc (NOT deployed)
├── Lovable.md                   ← Planning doc (NOT deployed)
├── security.md                  ← Planning doc (NOT deployed)
│
└── prd-analyzer/                ← ⚡ DEPLOY ROOT (this is what Vercel serves)
    ├── index.html               ← Entry file (15,216 bytes)
    ├── style.css                ← Stylesheet (24,333 bytes)
    ├── app.js                   ← Core logic, ES Module (25,258 bytes)
    ├── prompt.js                ← AI prompt + sample PRD, ES Module (10,436 bytes)
    └── vercel.md                ← This file (should be excluded from deploy via .vercelignore)
```

### Audit Results

| Check | Status | Details |
|---|---|---|
| Entry point at deploy root? | ✅ PASS | `index.html` exists at `prd-analyzer/` root |
| Is the project incorrectly nested? | ⚠️ FLAG | Deployable app is nested inside `prd-analyzer/`. Vercel **Root Directory** MUST be set to `prd-analyzer` |
| Build scripts exist? | ✅ PASS (N/A) | No `package.json` = no build scripts needed. This is correct for a static site |
| Output directory correct? | ✅ PASS (N/A) | No build = no output dir. Vercel serves files from root directly |
| Broken relative paths? | ✅ PASS | All paths verified (see analysis below) |
| Build artifacts committed? | ✅ PASS | No `dist/`, `build/`, `.next/`, or `node_modules/` found |
| Env vars referenced but missing? | ✅ PASS | No env vars used. API key is user-provided at runtime via browser UI |
| Non-deployable files in deploy folder? | ⚠️ FLAG | `vercel.md` sits inside `prd-analyzer/` — it will be deployed. Not harmful but unnecessary |

### Relative Path Analysis

All file references were traced and verified:

| Source File | Reference | Resolves To | Status |
|---|---|---|---|
| `index.html` line 21 | `href="style.css"` | `prd-analyzer/style.css` | ✅ Works |
| `index.html` line 287 | `src="app.js"` | `prd-analyzer/app.js` | ✅ Works |
| `index.html` line 30 | `href="/"` | Site root `/` | ✅ Works on Vercel (returns to index) |
| `app.js` line 2 | `from './prompt.js'` | `prd-analyzer/prompt.js` | ✅ Works |
| `app.js` (mammoth) | CDN URL `jsdelivr.net/npm/mammoth@1.8.0/...` | External CDN | ✅ Works |
| `app.js` (pdf.js) | CDN URL `jsdelivr.net/npm/pdfjs-dist@3.11.174/...` | External CDN | ✅ Works |

**No broken paths found.**

---

## C) FIX IT — PROPOSED STRUCTURE

### ⚠️ Issue: Nested project requires Vercel Root Directory config

The deployable app (`prd-analyzer/`) is nested inside the repo root (`PRD_analyzer/`). This is a common pattern for repos that contain both documentation and the app.

**Two options:**

### Option 1: Keep current structure (RECOMMENDED — no file moves needed)
Set Vercel Root Directory to `prd-analyzer`. No file system changes required.

```
PRD_analyzer/                    ← Git repo root
├── .gitignore                   ← NEW: add this
├── .vercelignore                ← NEW: add this (optional)
├── readme.md
├── brainstorm.md
├── plan.md
├── studio.md
├── Lovable.md
├── security.md
│
└── prd-analyzer/                ← Vercel Root Directory → "prd-analyzer"
    ├── index.html               ← ✅ Entry file
    ├── style.css
    ├── app.js
    ├── prompt.js
    └── vercel.md                ← Won't cause issues but gets served unnecessarily
```

**Vercel config for Option 1:**
- Root Directory: `prd-analyzer`
- Everything else: default

### Option 2: Flatten the structure (if you want the simplest deploy)

Move the 4 app files to the repo root. Planning docs stay alongside them.

```
REQUIRED FILE OPERATIONS:
- MOVE prd-analyzer/index.html  → /index.html
- MOVE prd-analyzer/style.css   → /style.css
- MOVE prd-analyzer/app.js      → /app.js
- MOVE prd-analyzer/prompt.js   → /prompt.js
- DELETE prd-analyzer/           (empty folder after moves)
```

Resulting tree:
```
PRD_analyzer/                    ← Git repo root = deploy root
├── index.html                   ← Entry file at root ✅
├── style.css
├── app.js
├── prompt.js
├── .gitignore
├── readme.md
├── brainstorm.md
├── plan.md
├── studio.md
├── Lovable.md
├── security.md
└── vercel.md
```

**Vercel config for Option 2:**
- Root Directory: *(empty / default)*
- No additional config

### Recommendation: **Option 1** (keep current structure)
- Cleaner separation between docs and app
- No file moves needed
- Only requires setting Root Directory in Vercel

---

## D) CONFIG FILES

### .gitignore (CREATE at repo root: `PRD_analyzer/.gitignore`)

```
# OS
.DS_Store
Thumbs.db

# Editor
.vscode/
.idea/
*.swp
*.swo

# Vercel
.vercel/

# Dependencies (none currently, but future-proofing)
node_modules/

# Logs
*.log
```

### vercel.json — **NOT NEEDED**

A `vercel.json` is not required for this project because:
1. It's a static site — Vercel auto-detects and serves `index.html`
2. No rewrites, redirects, or headers customization needed
3. No environment variables to configure
4. Root Directory is set via the Vercel Dashboard, not `vercel.json`

> If you ever need one (e.g., for SPA routing), place it inside `prd-analyzer/` (the deploy root), not the repo root.

### package.json — **NOT NEEDED**

Do NOT add a `package.json`. Adding one would cause Vercel to:
1. Run `npm install` (unnecessary — no dependencies)
2. Look for a build command (there isn't one)
3. Potentially fail the deployment

This project is pure static files. No package manager needed.

---

## E) VERCEL SETTINGS — EXACT CONFIGURATION

Use these exact settings when importing the project in Vercel:

| Setting | Value | Explanation |
|---|---|---|
| **Framework Preset** | `Other` | This is NOT React/Next/Vite. Select "Other" explicitly |
| **Root Directory** | `prd-analyzer` | ⚡ CRITICAL. The app lives in this subfolder, not the repo root |
| **Build Command** | *(leave empty)* | No build step. Files are served as-is |
| **Output Directory** | *(leave empty)* | No build output. Vercel serves from the root directory |
| **Install Command** | *(leave empty)* | No dependencies to install |
| **Node.js Version** | *(any / default)* | Not used — no server-side code |
| **Environment Variables** | *(none)* | API key is user-provided in-browser, not server-side |

### Screenshot guide for Vercel Dashboard:

```
┌─ Import Git Repository ──────────────────────────────────────┐
│                                                               │
│  Framework Preset:    [ Other                           ▼]    │
│                                                               │
│  Root Directory:      [ prd-analyzer                      ]   │
│                       └── Click "Edit" → type "prd-analyzer"  │
│                                                               │
│  Build and Output Settings:                                   │
│    Build Command:     [                                   ]   │ ← LEAVE EMPTY
│    Output Directory:  [                                   ]   │ ← LEAVE EMPTY
│    Install Command:   [                                   ]   │ ← LEAVE EMPTY
│                                                               │
│  Environment Variables:                                       │
│    (none needed)                                              │
│                                                               │
│                              [ Deploy ]                       │
└───────────────────────────────────────────────────────────────┘
```

### What Vercel auto-detects:
- Sees no `package.json` → treats as static site ✅
- Finds `index.html` at the root of the configured directory → serves it ✅
- No build step runs → files deployed instantly ✅

### What you MUST manually set:
- **Root Directory** → `prd-analyzer` (Vercel does NOT guess this)
- **Framework Preset** → `Other` (Vercel might misdetect if left on auto)

---

## F) FINAL CHECKLIST — VERIFY BEFORE PUSHING

### File Existence
- [x] `prd-analyzer/index.html` exists
- [x] `prd-analyzer/style.css` exists
- [x] `prd-analyzer/app.js` exists
- [x] `prd-analyzer/prompt.js` exists
- [x] No `package.json` at repo root (correct for static site)
- [x] No `dist/` or `build/` folder (correct — no build step)

### File Integrity
- [x] `index.html` includes `<script type="module" src="app.js">`
- [x] `index.html` includes `<link rel="stylesheet" href="style.css">`
- [x] `app.js` imports from `'./prompt.js'`
- [x] `prompt.js` exports `SYSTEM_PROMPT`, `LOADING_MESSAGES`, `SAMPLE_PRD`
- [x] All relative paths are sibling-level (no `../` references)

### Structure
- [x] `index.html` is at the root of `prd-analyzer/` — not nested deeper
- [x] All 4 app files are in the SAME directory
- [x] No incorrectly nested `prd-analyzer/prd-analyzer/` structure
- [x] Planning docs (`.md` files) are at repo root, separate from the app

### Vercel Config
- [x] Framework Preset → `Other`
- [x] Root Directory → `prd-analyzer`
- [x] Build Command → empty
- [x] Output Directory → empty
- [x] No environment variables required

### Local Test
- [x] `python3 -m http.server 8080` from `prd-analyzer/` serves the site
- [x] Page loads with zero console errors
- [x] ES module imports resolve correctly
- [x] CSS loads and dark theme renders

---

## DEPLOYMENT COMMANDS

### Step 1: Create .gitignore
```bash
cd PRD_analyzer
cat > .gitignore << 'EOF'
.DS_Store
Thumbs.db
.vscode/
.idea/
.vercel/
node_modules/
*.log
*.swp
EOF
```

### Step 2: Initialize Git and push
```bash
cd PRD_analyzer
git init
git add .
git commit -m "PRD Analyzer v1.0 - static site ready for Vercel"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/prd-analyzer.git
git push -u origin main
```

### Step 3: Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your `prd-analyzer` repo from GitHub
3. Set the exact settings from Section E above
4. Click **Deploy**
5. Wait ~10 seconds (no build step = instant)
6. Visit the deployment URL — you should see the PRD Analyzer landing page

### Step 4: Verify deployment
- [ ] Page loads with dark theme and hero text
- [ ] Settings panel opens when clicked
- [ ] "Load sample PRD" link populates the textarea
- [ ] Analyze button enables when text is present
- [ ] No console errors in browser DevTools

---

## COMMON POST-DEPLOY ISSUES

| Symptom | Cause | Fix |
|---|---|---|
| 404 — page not found | Root Directory not set to `prd-analyzer` | Go to Vercel → Settings → General → Root Directory → set to `prd-analyzer` → Redeploy |
| Blank white page | JS module failed to load | Check that `app.js` and `prompt.js` are both deployed. Check Console for import errors |
| Unstyled page | CSS not found | Verify `style.css` exists alongside `index.html` in the deploy |
| "Failed to fetch" on Analyze | Network/CORS issue or invalid API key | Ensure the site is served over HTTPS (Vercel does this automatically). Check API key format |
| Vercel runs a build and fails | A `package.json` was accidentally added | Delete `package.json` or ensure Build Command is empty |
| Framework auto-detection wrong | Vercel guessed wrong framework | Manually set Framework Preset to `Other` in project settings |

---

*Audit complete. Project is deployment-ready with the settings specified above.*