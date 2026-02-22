// app.js — PRD Analyzer Core Logic
import { SYSTEM_PROMPT, LOADING_MESSAGES, SAMPLE_PRD } from './prompt.js';

// ──────────────────────────────────────────
// DOM REFERENCES
// ──────────────────────────────────────────
const prdTextarea = document.getElementById('prd-textarea');
const wordCountEl = document.getElementById('word-count');
const analyzeBtn = document.getElementById('analyze-btn');
const clearBtn = document.getElementById('clear-btn');
const fileInput = document.getElementById('file-input');
const fileNameDisplay = document.getElementById('file-name');
const loadingSample = document.getElementById('load-sample');
const loadingState = document.getElementById('loading-state');
const loadingMessage = document.getElementById('loading-message');
const resultsSection = document.getElementById('results-section');
const errorPanel = document.getElementById('error-panel');
const exportBar = document.getElementById('export-bar');
const settingsPanel = document.getElementById('settings-panel');
const settingsHeader = document.getElementById('settings-header');
const apiKeyInput = document.getElementById('api-key');
const toggleKeyBtn = document.getElementById('toggle-key');
const modelSelect = document.getElementById('model-select');
const depthSelect = document.getElementById('depth-select');
const toast = document.getElementById('toast');

// Settings persistence
const settings = {
    apiKey: localStorage.getItem('prd_api_key') || '',
    model: localStorage.getItem('prd_model') || 'gemini-2.0-flash',
    depth: localStorage.getItem('prd_depth') || 'deep',
};

// ──────────────────────────────────────────
// INIT
// ──────────────────────────────────────────
function init() {
    // Restore settings
    apiKeyInput.value = settings.apiKey;
    modelSelect.value = settings.model;
    depthSelect.value = settings.depth;

    // Save on change
    apiKeyInput.addEventListener('input', () => {
        settings.apiKey = apiKeyInput.value.trim();
        localStorage.setItem('prd_api_key', settings.apiKey);
    });
    modelSelect.addEventListener('change', () => {
        settings.model = modelSelect.value;
        localStorage.setItem('prd_model', settings.model);
    });
    depthSelect.addEventListener('change', () => {
        settings.depth = depthSelect.value;
        localStorage.setItem('prd_depth', settings.depth);
    });

    // Toggle API key visibility
    toggleKeyBtn.addEventListener('click', () => {
        const isHidden = apiKeyInput.type === 'password';
        apiKeyInput.type = isHidden ? 'text' : 'password';
        toggleKeyBtn.textContent = isHidden ? '🙈' : '👁️';
    });

    // Settings panel toggle
    settingsHeader.addEventListener('click', () => {
        settingsPanel.classList.toggle('open');
    });

    // Word count with debounce
    let wcTimer;
    prdTextarea.addEventListener('input', () => {
        updateAnalyzeBtn();
        clearTimeout(wcTimer);
        wcTimer = setTimeout(updateWordCount, 150);
    });

    // Clear button
    clearBtn.addEventListener('click', () => {
        prdTextarea.value = '';
        fileNameDisplay.classList.remove('visible');
        fileNameDisplay.textContent = '';
        updateWordCount();
        updateAnalyzeBtn();
    });

    // Load sample PRD
    if (loadingSample) {
        loadingSample.addEventListener('click', (e) => {
            e.preventDefault();
            prdTextarea.value = SAMPLE_PRD;
            updateWordCount();
            updateAnalyzeBtn();
            showToast('Sample PRD loaded! Click Analyze PRD to test.', 'success');
        });
    }

    // File upload
    fileInput.addEventListener('change', handleFileUpload);

    // Drag and drop
    prdTextarea.addEventListener('dragover', (e) => {
        e.preventDefault();
        prdTextarea.classList.add('drag-over');
    });
    prdTextarea.addEventListener('dragleave', () => prdTextarea.classList.remove('drag-over'));
    prdTextarea.addEventListener('drop', (e) => {
        e.preventDefault();
        prdTextarea.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file) loadFile(file);
    });

    // Analyze button
    analyzeBtn.addEventListener('click', runAnalysis);

    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            if (!analyzeBtn.disabled) runAnalysis();
        }
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Export
    document.getElementById('copy-markdown-btn').addEventListener('click', copyAsMarkdown);
    document.getElementById('print-btn').addEventListener('click', () => window.print());

    updateWordCount();
    updateAnalyzeBtn();
}

// ──────────────────────────────────────────
// WORD COUNT
// ──────────────────────────────────────────
function updateWordCount() {
    const text = prdTextarea.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = text.length;
    wordCountEl.textContent = text ? `${words} words · ${chars} chars` : '0 words';
}

function updateAnalyzeBtn() {
    analyzeBtn.disabled = prdTextarea.value.trim().length < 20;
}

// ──────────────────────────────────────────
// FILE UPLOAD
// ──────────────────────────────────────────
async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    await loadFile(file);
}

async function loadFile(file) {
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB max
    const ALLOWED_EXTENSIONS = ['txt', 'docx', 'pdf'];
    const ALLOWED_MIMES = [
        'text/plain',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/pdf'
    ];

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
        showToast('File too large. Maximum size is 5MB.', 'error');
        return;
    }

    const ext = file.name.split('.').pop().toLowerCase();

    // Validate extension
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
        showToast('Unsupported file type. Use .txt, .docx, or .pdf', 'error');
        return;
    }

    // Validate MIME type (if available — some browsers leave it blank)
    if (file.type && !ALLOWED_MIMES.includes(file.type) && file.type !== '') {
        showToast('File type mismatch. Please upload a valid .txt, .docx, or .pdf file.', 'error');
        return;
    }

    fileNameDisplay.textContent = `📄 ${escapeHtml(file.name)}`;
    fileNameDisplay.classList.add('visible');

    try {
        if (ext === 'txt') {
            const text = await file.text();
            prdTextarea.value = text;
        } else if (ext === 'docx') {
            const mammoth = await loadMammoth();
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            prdTextarea.value = result.value;
        } else if (ext === 'pdf') {
            const pdfjsLib = await loadPdfJs();
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                fullText += content.items.map(s => s.str).join(' ') + '\n';
            }
            prdTextarea.value = fullText;
        }

        // Enforce max input length
        if (prdTextarea.value.length > 100000) {
            prdTextarea.value = prdTextarea.value.substring(0, 100000);
            showToast('File content truncated to 100k characters.', 'warning');
        }

        updateWordCount();
        updateAnalyzeBtn();
    } catch (err) {
        console.error('File read error:', err);
        showToast('Could not read file. Please try a different format.', 'error');
    }
}

function loadMammoth() {
    return new Promise((resolve, reject) => {
        if (window.mammoth) return resolve(window.mammoth);
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';
        script.onload = () => resolve(window.mammoth);
        script.onerror = () => reject(new Error('Failed to load DOCX parser'));
        document.head.appendChild(script);
    });
}

function loadPdfJs() {
    return new Promise((resolve, reject) => {
        if (window.pdfjsLib) return resolve(window.pdfjsLib);
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
        script.onload = () => {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
            resolve(window.pdfjsLib);
        };
        script.onerror = () => reject(new Error('Failed to load PDF parser'));
        document.head.appendChild(script);
    });
}

// ──────────────────────────────────────────
// ANALYSIS
// ──────────────────────────────────────────
let analysisResult = null;
const MAX_INPUT_LENGTH = 100000; // 100K chars max

async function runAnalysis() {
    const prdText = prdTextarea.value.trim();
    if (!prdText) return;

    // Validate input length
    if (prdText.length > MAX_INPUT_LENGTH) {
        showToast('PRD too long. Please limit to 100,000 characters.', 'error');
        return;
    }

    if (!settings.apiKey) {
        settingsPanel.classList.add('open');
        apiKeyInput.focus();
        showToast('Please add your Gemini API key in ⚙️ Settings', 'error');
        return;
    }

    // Basic API key format validation
    if (!/^AIza[A-Za-z0-9_-]{30,}$/.test(settings.apiKey)) {
        showToast('API key format looks incorrect. It should start with "AIza..."', 'error');
        return;
    }

    // Hide previous results & errors
    hideResults();
    hideError();

    // Show loading
    setLoading(true);
    const temperature = settings.depth === 'quick' ? 0.5 : 0.2;

    try {
        const response = await callGeminiAPI(prdText, settings.model, temperature);
        analysisResult = response;
        renderResults(response);
    } catch (err) {
        setLoading(false);
        // Log detailed error server-side only (console), show generic to user
        console.error('Analysis error:', err.message);

        if (err.status === 400 || err.isAuthError) {
            showError('Invalid API Key', 'Your Gemini API key appears to be invalid. <a href="https://aistudio.google.com/apikey" target="_blank">Get a free key here →</a>');
        } else if (err.status === 429) {
            showError('Rate Limit Reached', 'Too many requests. Please wait a moment and try again.');
        } else if (err.isParseError) {
            showError('Analysis Error', 'The AI returned an unexpected response. Please try again.');
        } else {
            showError('Analysis Failed', 'Something went wrong. Please check your connection and try again.');
        }
    }
}

async function callGeminiAPI(prdText, model, temperature) {
    // SECURITY: Pass API key via header instead of query param
    // This prevents the key from appearing in browser history, server logs, and network tab URLs
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const body = {
        system_instruction: {
            parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: [
            { role: 'user', parts: [{ text: prdText }] }
        ],
        generationConfig: {
            temperature,
            maxOutputTokens: 4096,
            topP: 0.9
        }
    };

    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': settings.apiKey  // Key in header, not URL
        },
        body: JSON.stringify(body)
    });

    if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        // Log real error server-side, don't expose to UI
        console.error('Gemini API error:', errData?.error?.message || res.status);
        const err = new Error('API request failed');
        err.status = res.status;
        if (errData?.error?.message?.includes('API_KEY_INVALID') || res.status === 400) {
            err.isAuthError = true;
        }
        throw err;
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Extract JSON — handle potential preamble
    let jsonText = rawText;
    const firstBrace = rawText.indexOf('{');
    const lastBrace = rawText.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
        jsonText = rawText.substring(firstBrace, lastBrace + 1);
    }

    let parsed;
    try {
        parsed = JSON.parse(jsonText);
    } catch {
        const err = new Error('Could not parse AI response.');
        err.isParseError = true;
        throw err;
    }

    if (parsed.error === 'not_a_prd') {
        throw new Error(parsed.message || 'Input does not appear to be a PRD.');
    }

    if (!parsed.sections || parsed.sections.length === 0) {
        const err = new Error('Incomplete analysis returned.');
        err.isParseError = true;
        throw err;
    }

    return parsed;
}

// ──────────────────────────────────────────
// LOADING
// ──────────────────────────────────────────
let loadingInterval = null;
let loadingMsgIndex = 0;

function setLoading(active) {
    if (active) {
        loadingState.classList.add('active');
        analyzeBtn.disabled = true;
        loadingMsgIndex = 0;
        loadingMessage.textContent = LOADING_MESSAGES[0];
        loadingInterval = setInterval(() => {
            loadingMsgIndex = (loadingMsgIndex + 1) % LOADING_MESSAGES.length;
            loadingMessage.style.opacity = '0';
            setTimeout(() => {
                loadingMessage.textContent = LOADING_MESSAGES[loadingMsgIndex];
                loadingMessage.style.opacity = '1';
            }, 200);
        }, 1800);
    } else {
        loadingState.classList.remove('active');
        clearInterval(loadingInterval);
        updateAnalyzeBtn();
    }
}

// ──────────────────────────────────────────
// RENDER RESULTS
// ──────────────────────────────────────────
function renderResults(data) {
    setLoading(false);

    // ── Overall Score ──
    const score = data.overall_score ?? 0;
    const scoreColor = score >= 75 ? 'good' : score >= 50 ? 'warning' : 'poor';
    const scoreLabel = score >= 75 ? '✅ Strong PRD' : score >= 50 ? '⚠️ Needs Work' : '❌ Weak PRD';

    document.getElementById('score-number').textContent = '0';
    document.getElementById('score-label').textContent = scoreLabel;
    document.getElementById('score-label').className = `score-label ${scoreColor}`;
    document.getElementById('score-summary').textContent = data.overall_summary || '';

    // Badges
    document.getElementById('badge-strengths').innerHTML = `✅ ${data.strengths?.length || 0} Strengths`;
    document.getElementById('badge-gaps').innerHTML = `🔴 ${data.missing_elements?.length || 0} Gaps`;
    document.getElementById('badge-risks').innerHTML = `⚠️ ${data.top_risks?.length || 0} Risks`;

    // ── Score ring animation ──
    const ring = document.getElementById('score-ring-fill');
    ring.className = `score-ring-fill color-${scoreColor}`;
    const circumference = 440;
    requestAnimationFrame(() => {
        ring.style.strokeDashoffset = circumference;
        requestAnimationFrame(() => {
            const offset = circumference - (score / 100) * circumference;
            ring.style.strokeDashoffset = offset;
        });
    });

    // Score counter animation
    animateCounter(document.getElementById('score-number'), 0, score, 1500);

    // ── Section Cards ──
    const grid = document.getElementById('sections-grid');
    grid.innerHTML = '';

    (data.sections || []).forEach((section, i) => {
        const card = createSectionCard(section, i);
        grid.appendChild(card);
        // Staggered entrance
        setTimeout(() => card.classList.add('animated'), i * 60);
    });

    // ── Bottom Panels ──
    renderPanelList('strengths-list', data.strengths || [], '✅');
    renderPanelList('gaps-list', data.missing_elements || [], '🔴');
    renderPanelList('risks-list', data.top_risks || [], '⚠️');

    // ── Show results ──
    resultsSection.style.display = 'block';
    requestAnimationFrame(() => resultsSection.classList.add('visible'));
    exportBar.classList.add('visible');
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function createSectionCard(section, index) {
    const statusIcon = section.status === 'good' ? '✅' : section.status === 'warning' ? '⚠️' : '❌';
    const scoreStr = `${section.score}/${section.max_score}`;

    const card = document.createElement('div');
    card.className = `section-card border-${section.status}`;
    card.innerHTML = `
    <div class="section-header" role="button" aria-expanded="false" tabindex="0">
      <div class="section-header-left">
        <span class="section-status-icon">${statusIcon}</span>
        <span class="section-name">${escapeHtml(section.name)}</span>
      </div>
      <div class="section-header-right">
        <span class="section-score-badge ${section.status}">${scoreStr}</span>
        <span class="section-chevron">▼</span>
      </div>
    </div>
    <p class="feedback-preview">${escapeHtml(section.feedback || '')}</p>
    <div class="section-body">
      <div class="section-content">
        <p class="content-label">Feedback</p>
        <p class="feedback-text">${escapeHtml(section.feedback || '')}</p>

        <p class="content-label" style="margin-top:14px">Suggestions</p>
        <ul class="suggestions-list">
          ${(section.suggestions || []).map(s => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>

        ${section.rewrite ? `
          <p class="content-label" style="margin-top:14px">✏️ Suggested Rewrite</p>
          <div class="rewrite-block">${escapeHtml(section.rewrite)}</div>
        ` : ''}

        <button class="copy-section-btn" data-section="${index}">📋 Copy</button>
      </div>
    </div>
  `;

    // Accordion toggle
    const header = card.querySelector('.section-header');
    const toggleCard = () => {
        card.classList.toggle('open');
        header.setAttribute('aria-expanded', card.classList.contains('open'));
    };
    header.addEventListener('click', toggleCard);
    header.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') toggleCard(); });

    // Copy section
    card.querySelector('.copy-section-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        const md = buildSectionMarkdown(section);
        navigator.clipboard.writeText(md).then(() => showToast('Section copied!', 'success'));
    });

    return card;
}

function renderPanelList(id, items, icon) {
    const list = document.getElementById(id);
    if (!items.length) {
        list.innerHTML = `<li><span class="item-icon">—</span>None identified.</li>`;
        return;
    }
    list.innerHTML = items.map(item => `
    <li><span class="item-icon">${icon}</span> ${escapeHtml(item)}</li>
  `).join('');
}

// ──────────────────────────────────────────
// TABS
// ──────────────────────────────────────────
function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.toggle('active', panel.dataset.tab === tabId);
    });
}

// ──────────────────────────────────────────
// EXPORT
// ──────────────────────────────────────────
function copyAsMarkdown() {
    if (!analysisResult) return;
    const md = buildMarkdownReport(analysisResult);
    navigator.clipboard.writeText(md).then(() => showToast('Report copied to clipboard!', 'success'));
}

function buildMarkdownReport(data) {
    const lines = [
        `# PRD Analysis Report`,
        ``,
        `**Overall Score: ${data.overall_score}/100**`,
        ``,
        data.overall_summary,
        ``,
        `## Strengths`,
        ...(data.strengths || []).map(s => `- ${s}`),
        ``,
        `## Missing Elements`,
        ...(data.missing_elements || []).map(s => `- ${s}`),
        ``,
        `## Top Risks`,
        ...(data.top_risks || []).map(s => `- ${s}`),
        ``,
        `## Section Breakdown`,
    ];

    (data.sections || []).forEach(s => {
        lines.push(...[
            ``,
            `### ${s.name} — ${s.score}/${s.max_score} (${s.status.toUpperCase()})`,
            ``,
            s.feedback,
            ``,
            `**Suggestions:**`,
            ...(s.suggestions || []).map(sg => `- ${sg}`),
            s.rewrite ? `\n**Suggested Rewrite:**\n> ${s.rewrite}` : '',
        ].filter(Boolean));
    });

    return lines.join('\n');
}

function buildSectionMarkdown(section) {
    return [
        `## ${section.name} — ${section.score}/${section.max_score}`,
        ``,
        section.feedback,
        ``,
        `**Suggestions:**`,
        ...(section.suggestions || []).map(s => `- ${s}`),
        section.rewrite ? `\n**Suggested Rewrite:**\n> ${section.rewrite}` : '',
    ].filter(Boolean).join('\n');
}

// ──────────────────────────────────────────
// UTILITIES
// ──────────────────────────────────────────
function animateCounter(el, from, to, duration) {
    const start = performance.now();
    const update = (time) => {
        const elapsed = time - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        el.textContent = Math.round(from + (to - from) * eased);
        if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
}

function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showToast(msg, type = 'default') {
    toast.textContent = msg;
    toast.className = `toast toast-${type}`;
    requestAnimationFrame(() => {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    });
}

function showError(title, bodyHtml) {
    errorPanel.classList.add('visible');
    errorPanel.querySelector('h4').textContent = title;
    errorPanel.querySelector('p').innerHTML = bodyHtml;
    errorPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideError() { errorPanel.classList.remove('visible'); }

function hideResults() {
    resultsSection.classList.remove('visible');
    resultsSection.style.display = 'none';
    exportBar.classList.remove('visible');
}

// ──────────────────────────────────────────
// KICK OFF
// ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', init);
