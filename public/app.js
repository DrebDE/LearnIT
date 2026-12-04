/* ==========================================================================
   LearnIT Pre-Med Studio v2 — Application Logic
   ========================================================================== */

const AVAILABLE_FIELDS = ['Pre-Med Core', 'Biology', 'MLS', 'Nursing', 'Psychology', 'Pharmacy'];
const PROGRAMS = window.LEARNIT_PROGRAMS || [];
const OPEN_TEXTBOOKS = window.LEARNIT_OPEN_TEXTBOOKS || [];
const GUIDES = window.LEARNIT_GUIDES || [];
const GLOSSARY = window.LEARNIT_GLOSSARY || {};
const LAB_VALUES = window.LEARNIT_LAB_VALUES || [];
const SAMPLE_BUNDLE = window.LEARNIT_SAMPLE_BUNDLE || null;

const CURRICULUM_SUGGESTIONS = PROGRAMS.flatMap((program) =>
  program.topics.map(([title, description]) => ({
    field: program.field,
    title,
    description,
    query: title,
    keywords: `${program.field} ${title} ${description}`
  }))
);

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SVG_ICONS = {
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  flask: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  bookmarkFill: '<path fill="currentColor" d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  flagFill: '<path fill="currentColor" d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  sigma: '<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>'
};

function svgIcon(name, cls = 'ico-xs') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${SVG_ICONS[name] || ''}</svg>`;
}

function getStore(k, fallback) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch {
    return fallback;
  }
}
function setStore(k, val) {
  try {
    localStorage.setItem(k, JSON.stringify(val));
  } catch {}
}
function getSession(k) {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
}
function setSession(k, v) {
  try {
    sessionStorage.setItem(k, v);
  } catch {}
}
function delSession(k) {
  try {
    sessionStorage.removeItem(k);
  } catch {}
}

function safeHref(value) {
  try {
    const url = new URL(value, location.origin);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '#';
  } catch {
    return '#';
  }
}

function normalizeTrackName(name) {
  if (name === 'Medical Technology (Medical Laboratory Science)') return 'MLS';
  return AVAILABLE_FIELDS.includes(name) ? name : '';
}

function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 3100);
}

// ---------------------------------------------------------------------------
// Application State
// ---------------------------------------------------------------------------
let prefs = getStore('ms-prefs', null);
let history = [];
let bookmarks = getStore('learnit-bookmarks', []);
let savedMaterials = [];

let authConfig = { authConfigured: false, supabaseUrl: '', supabaseAnonKey: '' };
let authSession = getStore('learnit-auth', null);
let guestAccess = getSession('learnit-guest') === 'true';
let accountMode = 'login';
let socialAuthClient = null;

let securityConfig = { turnstileConfigured: false, turnstileSetupPending: false, turnstileSiteKey: '' };
let turnstileToken = '';
let turnstileWidgetId = null;
let securityTicketRequest = null;
let securityRefreshOnly = false;
let securityResumeGuest = false;

let aiStatus = { configured: false, model: '' };

// Search state
let currentSearchPayload = null;
let currentSearchResults = [];
let currentCompound = null;
let activeSearchFilter = 'All sources';
let activeProviderFilter = 'ALL';
let currentSearchTerm = '';
let currentSearchFields = [];
let searchFieldOverride = '';

// Library state
let activeLibTab = 'guides';
let activeSubjectFilter = 'All';

// Study Guide & Standalone Tool state
let currentGuide = null;
let toolReturnPage = 'home';
let toolQuizItems = [];
let toolCards = [];
let toolCardIdx = 0;
let toolSource = '';
let toolTitle = '';

// Study Studio / Bundle state
let currentMaterialId = '';
let currentFile = '';
let currentDeckTitle = '';
let uploadedText = '';
let extractedPages = [];
let extractedUnitLabel = 'Page';
let currentGuardrailReport = null;
let currentBundle = null;
let activeStudioTab = 'overview';

// Spaced-Repetition Flashcard state
let fcMode = 'flip'; // 'flip' | 'typed' | 'choice'
let fcFilter = 'all'; // 'all' | 'due' | 'mastered'
let fcIndex = 0;
let fcRevealed = false;
let fcShowHint = false;
let srsMap = {}; // front -> { interval, reps, ease, dueAt, rating }

// Exam Simulator state
let examMode = 'tutor'; // 'tutor' | 'timed'
let examIndex = 0;
let examAnswers = {}; // qIdx -> choiceIdx
let examFlagged = new Set();
let examStruck = {}; // qIdx -> Set(choiceIdx)
let examSubmitted = false;
let examSeconds = 0;
let examTimerHandle = null;
let examSubset = null; // null or array of original indices for "Retry Missed"

// Ask Lumi state
let lumiMode = 'tutor';
let lumiChatMessages = (() => {
  const raw = getStore('learnit-lumi-chat', []);
  return Array.isArray(raw) ? raw.filter((m) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string').slice(-40) : [];
})();
let lumiChatBusy = false;

// Pomodoro Timer state
let pomoTotalSeconds = 25 * 60;
let pomoRemaining = pomoTotalSeconds;
let pomoRunning = false;
let pomoHandle = null;

// ---------------------------------------------------------------------------
// Daily Study Streak Tracking
// ---------------------------------------------------------------------------
function updateStudyStreak() {
  const today = new Date().toISOString().slice(0, 10);
  const data = getStore('learnit-streak', { lastDate: '', count: 0 });
  if (data.lastDate === today) return data.count || 1;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextCount = data.lastDate === yesterday ? (data.count || 0) + 1 : 1;
  setStore('learnit-streak', { lastDate: today, count: nextCount });
  return nextCount;
}

// ---------------------------------------------------------------------------
// Theme & Preferences Helpers
// ---------------------------------------------------------------------------
function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'black' : theme || 'light';
  document.documentElement.dataset.theme = normalized;
  const themeBtn = $('#themeCycleBtn');
  if (themeBtn) {
    themeBtn.innerHTML = normalized === 'black' ? svgIcon('sun', 'ico-sm') : svgIcon('moon', 'ico-sm');
  }
}

function savePrefs() {
  setStore('ms-prefs', prefs);
}

function selectedFields() {
  if (!prefs || prefs.exploring) return [];
  return (prefs.fields || []).map(normalizeTrackName).filter(Boolean);
}

function searchFields() {
  const chosen = selectedFields();
  return chosen.length ? chosen : [...AVAILABLE_FIELDS];
}

function fieldsMarkup(selected = []) {
  const subtitles = {
    'Pre-Med Core': 'NMAT · MCAT · Chem · Phys · Biochem',
    Biology: 'CHED CMO 49 · Cell · Genetics · Physio',
    MLS: 'CHED CMO 13 · Hema · Micro · ClinChem',
    Nursing: 'CHED CMO 15 · ADPIE · Med-Surg · OB',
    Psychology: 'CHED CMO 34 · Neuro · Psychometrics',
    Pharmacy: 'CHED CMO 25 · ADME · PharmaChem'
  };
  return AVAILABLE_FIELDS.map(
    (f) =>
      `<label class="check-row"><input type="checkbox" value="${esc(f)}" ${selected.includes(f) ? 'checked' : ''}><span><b>${esc(f)}</b><small>${esc(subtitles[f] || '')}</small></span></label>`
  ).join('');
}

// ---------------------------------------------------------------------------
// Rich Markdown Renderer (Tables, Headings + ToC, Lists, Blockquotes, Code)
// + AMBOSS-Inspired Glossary Highlighter
// ---------------------------------------------------------------------------
function renderInlineMd(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
}

function renderRichMarkdown(raw, { withToc = false } = {}) {
  const lines = String(raw || '').replace(/\r\n?/g, '\n').split('\n');
  const html = [];
  const toc = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Headings
    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = Math.min(4, Math.max(2, hMatch[1].length));
      const text = hMatch[2].trim();
      const slug = 'sec-' + toc.length + '-' + text.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
      if (level <= 3) toc.push({ id: slug, text, level });
      html.push(`<h${level} id="${slug}">${renderInlineMd(text)}</h${level}>`);
      i += 1;
      continue;
    }

    // Markdown Tables
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (r) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        bodyRows.push(parseRow(lines[i]));
        i += 1;
      }
      html.push(
        `<div class="md-table-wrap"><table><thead><tr>${headers.map((h) => `<th>${renderInlineMd(h)}</th>`).join('')}</tr></thead><tbody>${bodyRows
          .map((row) => `<tr>${headers.map((_, ci) => `<td>${renderInlineMd(row[ci] || '')}</td>`).join('')}</tr>`)
          .join('')}</tbody></table></div>`
      );
      continue;
    }

    // Blockquotes
    if (/^\s*>\s?/.test(line)) {
      const qLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        qLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      html.push(`<blockquote>${qLines.map(renderInlineMd).join('<br>')}</blockquote>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMd(lines[i].replace(/^\s*[-*•]\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMd(lines[i].replace(/^\s*\d+[.)]\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i])
    ) {
      if (lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) break;
      pLines.push(lines[i]);
      i += 1;
    }
    html.push(`<p>${pLines.map(renderInlineMd).join('<br>')}</p>`);
  }

  return withToc ? { html: html.join(''), toc } : html.join('');
}

// Safely annotate glossary terms inside rendered DOM text nodes (AMBOSS hover tooltips)
const GLOSSARY_KEYS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
const GLOSSARY_REGEX = GLOSSARY_KEYS.length
  ? new RegExp(`\\b(${GLOSSARY_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi')
  : null;

function applyGlossaryTooltips(container) {
  if (!container || !GLOSSARY_REGEX) return;
  const seen = new Set();
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let n;
  while ((n = walker.nextNode())) {
    const parent = n.parentElement;
    if (!parent || parent.closest('a, button, code, h1, h2, h3, h4, .glossary-term')) continue;
    if (GLOSSARY_REGEX.test(n.nodeValue)) {
      GLOSSARY_REGEX.lastIndex = 0;
      nodes.push(n);
    }
  }
  for (const textNode of nodes) {
    const text = textNode.nodeValue;
    GLOSSARY_REGEX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    let match;
    let changed = false;
    while ((match = GLOSSARY_REGEX.exec(text)) !== null) {
      const key = match[1].toLowerCase();
      if (seen.has(key)) continue; // Highlight first occurrence per section for clean readability
      seen.add(key);
      changed = true;
      if (match.index > lastIndex) frag.append(text.slice(lastIndex, match.index));
      const span = document.createElement('span');
      span.className = 'glossary-term';
      span.tabIndex = 0;
      span.dataset.glossary = key;
      span.textContent = match[0];
      frag.append(span);
      lastIndex = match.index + match[0].length;
    }
    if (changed) {
      if (lastIndex < text.length) frag.append(text.slice(lastIndex));
      textNode.replaceWith(frag);
    }
  }
}

function showGlossaryPopover(target) {
  const key = target?.dataset?.glossary;
  const def = GLOSSARY[key];
  const pop = $('#glossaryPopover');
  if (!def || !pop) return;
  $('#glossaryTermTitle').textContent = key;
  $('#glossaryTermDef').textContent = def;
  pop.hidden = false;
  const rect = target.getBoundingClientRect();
  const popRect = pop.getBoundingClientRect();
  let top = rect.bottom + 8;
  if (top + popRect.height > window.innerHeight - 12) top = Math.max(12, rect.top - popRect.height - 8);
  let left = Math.min(window.innerWidth - popRect.width - 12, Math.max(12, rect.left));
  pop.style.top = top + 'px';
  pop.style.left = left + 'px';
}

function hideGlossaryPopover() {
  const pop = $('#glossaryPopover');
  if (pop) pop.hidden = true;
}

// ---------------------------------------------------------------------------
// SM-2 Spaced Repetition Engine
// ---------------------------------------------------------------------------
function getCardSrs(front) {
  return srsMap[front] || { interval: 0, reps: 0, ease: 2.5, dueAt: 0, rating: '' };
}

function isCardDue(card) {
  const st = getCardSrs(card.front);
  return !st.dueAt || st.dueAt <= Date.now();
}

function isCardMastered(card) {
  const st = getCardSrs(card.front);
  return st.reps >= 2 && st.interval >= 3;
}

function computeNextSm2(prev, quality) {
  // quality: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy
  let { interval = 0, reps = 0, ease = 2.5 } = prev || {};
  const qMap = { 1: 1, 2: 3, 3: 4, 4: 5 };
  const q = qMap[quality] ?? 4;

  if (q < 3) {
    reps = 0;
    interval = 0;
  } else {
    if (reps === 0) interval = quality === 4 ? 4 : 1;
    else if (reps === 1) interval = quality === 2 ? 2 : quality === 4 ? 6 : 3;
    else interval = Math.max(1, Math.round(interval * ease * (quality === 2 ? 0.8 : quality === 4 ? 1.3 : 1)));
    reps += 1;
  }
  ease = Math.max(1.3, Number((ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));
  const dueAt = interval === 0 ? Date.now() + 10 * 60 * 1000 : Date.now() + interval * 86400000;
  const label = { 1: 'Again', 2: 'Hard', 3: 'Good', 4: 'Easy' }[quality];
  return { interval, reps, ease, dueAt, rating: label };
}

function formatIntervalPreview(prev, quality) {
  const next = computeNextSm2(prev, quality);
  if (next.interval === 0) return '10 min';
  return next.interval === 1 ? '1 day' : `${next.interval} days`;
}

function countDueAcrossDecks() {
  let due = 0;
  let total = 0;
  let known = 0;
  const now = Date.now();
  for (const deck of savedMaterials) {
    const cards = deck.flashcards || [];
    const srs = deck.srsProgress || {};
    const legacyKnown = new Set(deck.knownCards || []);
    total += cards.length;
    for (const c of cards) {
      const st = srs[c.front];
      if (st) {
        if (!st.dueAt || st.dueAt <= now) due += 1;
        if (st.reps >= 1) known += 1;
      } else {
        if (!legacyKnown.has(c.front)) due += 1;
        else known += 1;
      }
    }
  }
  return { due, total, masteryPct: total ? Math.round((known / total) * 100) : 0 };
}

// ---------------------------------------------------------------------------
// Dashboard & Home Rendering
// ---------------------------------------------------------------------------
function updateDashboardStats() {
  const streak = updateStudyStreak();
  const { due, masteryPct } = countDueAcrossDecks();
  const chosen = selectedFields();
  if ($('#dashTrackBadge')) $('#dashTrackBadge').textContent = chosen.length ? chosen.join(' · ') : 'All Tracks';
  if ($('#statDecks')) $('#statDecks').textContent = String(savedMaterials.length);
  if ($('#statDue')) $('#statDue').textContent = String(due);
  if ($('#statMastered')) $('#statMastered').textContent = `${masteryPct}%`;
  if ($('#statStreak')) $('#statStreak').textContent = `${streak}d`;
  if ($('#bookmarkCount')) $('#bookmarkCount').textContent = String(bookmarks.length);

  const aiBadge = $('#dashAiStatus');
  if (aiBadge) {
    aiBadge.classList.toggle('ready', !!aiStatus.configured);
    aiBadge.textContent = aiStatus.configured ? 'Lumi is ready' : 'Study library ready';
  }
}

function guideMatchesScope(guide, scope) {
  if (!scope.length) return true;
  const tags = guide.trackTags || [guide.field];
  return scope.some((f) => tags.includes(f) || guide.field === f);
}

function guideCardMarkup(g) {
  const isSaved = bookmarks.some((b) => b.id === `guide-${g.id}`);
  return `
    <article class="guide-card">
      <div>
        <div class="guide-card-top">
          <span class="tag">${esc(g.field)}</span>
          <span class="guide-meta-pill">${esc(g.difficulty || 'Core')} · ${esc(g.readTime || '6 min')}</span>
        </div>
        <h3><a href="#study/${esc(g.id)}" data-topic="${esc(g.id)}">${esc(g.title)}</a></h3>
        <p>${esc(g.description)}</p>
      </div>
      <div class="guide-card-foot">
        <a href="#study/${esc(g.id)}" data-topic="${esc(g.id)}">Read guide →</a>
        <button type="button" class="text-button" data-bookmark-guide="${esc(g.id)}">${isSaved ? svgIcon('bookmarkFill') + ' Saved' : svgIcon('bookmark') + ' Save'}</button>
      </div>
    </article>`;
}

function suggestedTopicCard(t) {
  return `
    <article class="topic-card">
      <div>
        <span class="tag neutral">${esc(t.field)}</span>
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.description)}</p>
      </div>
      <div class="card-foot">
        <button type="button" class="text-button" data-search-topic="${esc(t.query)}" data-search-field="${esc(t.field)}">Search sources →</button>
      </div>
    </article>`;
}

function renderHome(localMatches = null, query = '') {
  updateDashboardStats();
  const chosen = selectedFields();

  if (query) {
    const found = localMatches || [];
    $('#guidesSectionTitle').textContent = `Guides matching “${query}”`;
    $('#featuredGuides').innerHTML = found.length
      ? found.map(guideCardMarkup).join('')
      : `<div class="empty">No built-in guide matches “${esc(query)}”. Check the literature results above.</div>`;
    return;
  }

  const prioritizedGuides = [...GUIDES].sort((a, b) => Number(guideMatchesScope(b, chosen)) - Number(guideMatchesScope(a, chosen)));
  $('#guidesSectionTitle').textContent = chosen.length ? `Guides for ${chosen.join(', ')}` : 'High-Yield Guides';
  $('#featuredGuides').innerHTML = prioritizedGuides.slice(0, 6).map(guideCardMarkup).join('');

  const suggestions = CURRICULUM_SUGGESTIONS.filter((t) => !chosen.length || chosen.includes(t.field)).slice(0, 6);
  $('#suggestionTitle').textContent = chosen.length ? `Topics · ${chosen.join(', ')}` : 'Suggested topics';
  $('#topicResults').innerHTML = suggestions.map(suggestedTopicCard).join('');
}

// ---------------------------------------------------------------------------
// Unified Federated Multi-Source Search (15+ Live Sources in One Search)
// ---------------------------------------------------------------------------
function localGuideSearch(q) {
  const term = q.trim().toLowerCase();
  if (!term) return [];
  return GUIDES.filter((g) =>
    `${g.title} ${g.field} ${(g.trackTags || []).join(' ')} ${g.description} ${g.keywords} ${JSON.stringify(g.sections || {})}`.toLowerCase().includes(term)
  );
}

function renderKnowledgePanels(data) {
  const box = $('#knowledgePanels');
  if (!box) return;
  if (!data) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }

  const cards = [];

  // 1. Instant Topic Overview (Wikipedia Science & Medicine)
  if (data.overview?.extract) {
    const ov = data.overview;
    cards.push(`
      <article class="k-card overview-k">
        <div class="k-card-head">
          <div>
            <span class="tag">TOPIC OVERVIEW · WIKIPEDIA</span>
            <h3>${esc(ov.title)}</h3>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" href="${safeHref(ov.url)}" target="_blank" rel="noopener noreferrer">Full Article ↗</a>
            <button type="button" class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" data-ask-topic="Explain ${esc(ov.title)} clearly with mechanisms and high-yield exam takeaways.">Ask Lumi</button>
          </div>
        </div>
        <p>${esc(ov.extract)}</p>
      </article>`);
  }

  // 2. MedTech / Clinical Laboratory Assays (NLM LOINC)
  if (Array.isArray(data.loincTests) && data.loincTests.length) {
    cards.push(`
      <article class="k-card loinc-k">
        <div class="k-card-head">
          <div>
            <span class="tag accent">NLM LOINC · CLINICAL LAB ASSAYS</span>
            <h3>Standardized Laboratory Tests (${data.loincTests.length})</h3>
          </div>
          <button type="button" class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" id="loincOpenLabsBtn">${svgIcon('flask')} Reference Ranges</button>
        </div>
        <div class="loinc-table-wrap">
          <table class="loinc-table">
            <thead><tr><th>LOINC</th><th>Laboratory Assay</th><th>Component</th><th>Method</th></tr></thead>
            <tbody>
              ${data.loincTests
                .map(
                  (t) => `
                <tr>
                  <td class="loinc-code"><a href="${safeHref(t.url)}" target="_blank" rel="noopener noreferrer">${esc(t.code)} ↗</a></td>
                  <td><b>${esc(t.name)}</b></td>
                  <td>${esc(t.component || '—')}</td>
                  <td>${esc(t.method || 'Standard assay')}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </article>`);
  }

  // 3. Medical Conditions & ICD-10-CM Codes (NLM)
  if (Array.isArray(data.conditions) && data.conditions.length) {
    cards.push(`
      <article class="k-card">
        <span class="tag neutral">NLM CLINICAL TABLES · CONDITIONS &amp; ICD-10</span>
        <div class="cond-list" style="margin-top:10px;">
          ${data.conditions
            .map(
              (c) => `
            <span class="cond-pill">
              <b>${esc(c.name)}</b>
              ${c.icd10 ? `<code>${esc(c.icd10)}</code>` : ''}
            </span>`
            )
            .join('')}
        </div>
      </article>`);
  }

  // 4. Official FDA Drug Monograph (OpenFDA)
  if (data.fdaDrug) {
    const d = data.fdaDrug;
    cards.push(`
      <article class="k-card fda-k">
        <div class="k-card-head">
          <div>
            <span class="tag amber">OPENFDA · DRUG MONOGRAPH</span>
            <h3>${esc(d.genericName)} ${d.brandNames?.length ? `<small style="font-weight:500;color:var(--muted);">(${esc(d.brandNames.join(', '))})</small>` : ''}</h3>
            ${d.pharmClass?.length ? `<p class="hint" style="margin:2px 0 0;">Class: ${esc(d.pharmClass.join(' · '))}${d.route?.length ? ` · Route: ${esc(d.route.join(', '))}` : ''}</p>` : ''}
          </div>
          <a class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" href="${safeHref(d.url)}" target="_blank" rel="noopener noreferrer">DailyMed Label ↗</a>
        </div>
        <div class="fda-sections">
          ${d.moa ? `<div class="fda-block"><b>Mechanism / Pharmacology</b>${esc(d.moa)}</div>` : ''}
          ${d.indications ? `<div class="fda-block"><b>Indications &amp; Usage</b>${esc(d.indications)}</div>` : ''}
          ${d.adverse ? `<div class="fda-block"><b>Key Adverse Reactions / Warnings</b>${esc(d.adverse)}</div>` : ''}
        </div>
        <p class="hint">FDA labeling excerpt for educational study only; not prescribing guidance.</p>
      </article>`);
  }

  // 5. NIH PubChem Chemical Properties Card
  if (data.compound) {
    const c = data.compound;
    cards.push(`
      <article class="k-card pubchem-k">
        <div class="pubchem-grid">
          <div>
            <span class="tag accent">NIH PUBCHEM · COMPOUND</span>
            <h3 style="margin:6px 0 4px;">${esc(c.title)}</h3>
            ${c.iupacName ? `<p class="hint" style="margin:0;">IUPAC: ${esc(c.iupacName)}</p>` : ''}
            <div class="pubchem-props">
              ${c.formula ? `<span>Formula: <b>${esc(c.formula)}</b></span>` : ''}
              ${c.molecularWeight ? `<span>MW: <b>${esc(c.molecularWeight)}</b></span>` : ''}
              ${c.xLogP !== null && c.xLogP !== undefined ? `<span>XLogP: <b>${esc(c.xLogP)}</b></span>` : ''}
              ${c.hDonors !== null && c.hDonors !== undefined ? `<span>H-Donors: <b>${esc(c.hDonors)}</b></span>` : ''}
              ${c.hAcceptors !== null && c.hAcceptors !== undefined ? `<span>H-Acceptors: <b>${esc(c.hAcceptors)}</b></span>` : ''}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="primary" href="${safeHref(c.url)}" target="_blank" rel="noopener noreferrer">PubChem CID ${esc(c.cid)} ↗</a>
            <button type="button" class="secondary" data-ask-topic="Explain the chemistry, pharmacology, and key mechanisms of ${esc(c.title)}.">Ask Lumi</button>
          </div>
        </div>
      </article>`);
  }

  box.hidden = !cards.length;
  box.innerHTML = cards.join('');
  $('#loincOpenLabsBtn')?.addEventListener('click', openLabDrawer);
}

function renderResultFilters() {
  const options = ['All sources', 'Textbooks & StatPearls', 'Peer-Reviewed Papers', 'Free Full Text', 'Clinical & Lab'];
  $('#resultFilters').innerHTML = options
    .map((name) => `<button class="chip ${activeSearchFilter === name ? 'active' : ''}" type="button" data-result-filter="${esc(name)}">${esc(name)}</button>`)
    .join('');
}

function renderProviderFilters() {
  const box = $('#providerFilters');
  if (!box) return;
  const counts = currentSearchPayload?.providerCounts || {};
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!entries.length) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML =
    `<button type="button" class="provider-pill ${activeProviderFilter === 'ALL' ? 'active' : ''}" data-provider-filter="ALL">All databases (${currentSearchResults.length})</button>` +
    entries
      .map(
        ([name, count]) =>
          `<button type="button" class="provider-pill ${activeProviderFilter === name ? 'active' : ''}" data-provider-filter="${esc(name)}">${esc(name)} (${count})</button>`
      )
      .join('');
}

function tierBadgeMarkup(item) {
  const map = {
    statpearls: ['tag success', 'StatPearls'],
    textbook: ['tag success', 'Textbook'],
    nih_ref: ['tag accent', 'NIH MedlinePlus'],
    review: ['tag amber', 'Review Article'],
    open_access: ['tag', 'Free Full Text'],
    trial: ['tag accent', 'Clinical Trial'],
    journal: ['tag neutral', 'Research Paper']
  };
  const [cls, label] = map[item.evidenceTier] || ['tag neutral', item.type || 'Source'];
  return `<span class="${cls}">${esc(label)}</span>`;
}

function renderResultCards() {
  const filtered = currentSearchResults.filter((r) => {
    if (activeProviderFilter !== 'ALL' && !(r.providers || [r.provider]).includes(activeProviderFilter)) return false;
    if (activeSearchFilter === 'All sources') return true;
    if (activeSearchFilter === 'Textbooks & StatPearls') return r.evidenceTier === 'statpearls' || r.evidenceTier === 'textbook' || r.category === 'textbooks';
    if (activeSearchFilter === 'Peer-Reviewed Papers') return r.evidenceTier === 'review' || r.evidenceTier === 'journal' || r.evidenceTier === 'open_access';
    if (activeSearchFilter === 'Free Full Text') return Boolean(r.fullText);
    if (activeSearchFilter === 'Clinical & Lab') return r.evidenceTier === 'nih_ref' || r.evidenceTier === 'trial' || r.category === 'clinical';
    return true;
  });

  if (!filtered.length) {
    $('#searchResultList').innerHTML = `<div class="empty">No records match this filter for “${esc(currentSearchTerm)}”. Switch back to “All sources”.</div>`;
    return;
  }

  $('#searchResultList').innerHTML = filtered
    .map((r) => {
      const meta = [r.authors?.join(', '), r.venue, r.year].filter(Boolean).map(esc).join(' · ');
      const providers = (r.providers || [r.provider]).map(esc).join(' · ');
      const citeBadge = r.citations !== null && r.citations !== undefined && r.citations > 0 ? `<span class="tag neutral">${r.citations.toLocaleString()} citations</span>` : '';
      const isSaved = bookmarks.some((b) => b.url === r.url);
      const link = safeHref(r.url);
      const ft = r.fullText && safeHref(r.fullText) !== '#' ? `<a class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" href="${safeHref(r.fullText)}" target="_blank" rel="noopener noreferrer">Free Full Text ↗</a>` : '';
      return `
        <article class="search-result-card">
          <div class="result-labels">
            ${tierBadgeMarkup(r)}
            <span class="tag neutral">${providers}</span>
            ${citeBadge}
          </div>
          <h3><a href="${link}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a></h3>
          ${meta ? `<p class="result-meta">${meta}</p>` : ''}
          ${r.snippet ? `<p class="result-snippet">${esc(r.snippet)}</p>` : ''}
          <div class="result-actions">
            <button type="button" class="primary" style="min-height:32px;padding:4px 11px;font-size:12px;" data-read-source="${esc(r.id)}">Read Summary</button>
            ${ft || `<a class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" href="${link}" target="_blank" rel="noopener noreferrer">Open Source ↗</a>`}
            <button type="button" class="text-button" data-bookmark-url="${esc(r.url)}" data-bookmark-title="${esc(r.title)}" data-bookmark-source="${esc(providers)}">${isSaved ? svgIcon('bookmarkFill') + ' Saved' : svgIcon('bookmark') + ' Save'}</button>
            <button type="button" class="text-button" data-ask-topic="Explain the core concepts behind: ${esc(r.title)}">Ask Lumi →</button>
          </div>
        </article>`;
    })
    .join('');
}

function formatApaCitation(item) {
  const auth = item.authors?.length ? item.authors.join(', ') : item.provider;
  const yr = item.year ? `(${item.year}).` : '(n.d.).';
  const venue = item.venue ? `${item.venue}.` : '';
  const ref = item.doi ? `https://doi.org/${item.doi}` : item.url;
  return `${auth} ${yr} ${item.title}. ${venue} ${ref}`.replace(/\s+/g, ' ').trim();
}

function openSourceReader(id) {
  const item = currentSearchResults.find((r) => r.id === id);
  if (!item) return;
  const apa = formatApaCitation(item);
  const fullTextBody = item.fullSnippet || item.snippet || 'No abstract was supplied by this publisher. Open the full record below to read the complete paper.';
  const meta = [item.authors?.join(', '), item.venue, item.year].filter(Boolean).join(' · ');

  $('#sourceReaderBody').innerHTML = `
    <div class="result-labels">
      ${tierBadgeMarkup(item)}
      <span class="tag neutral">${esc((item.providers || [item.provider]).join(' · '))}</span>
      ${item.citations ? `<span class="tag neutral">${item.citations.toLocaleString()} citations</span>` : ''}
    </div>
    <h2 style="margin:10px 0 4px;">${esc(item.title)}</h2>
    ${meta ? `<p class="hint" style="margin:0;">${esc(meta)}</p>` : ''}
    <div class="reader-body-text">${esc(fullTextBody)}</div>
    <div class="reader-citation"><b>Citation (APA):</b> ${esc(apa)}</div>
    <div class="output-actions">
      <a class="primary" href="${safeHref(item.fullText || item.url)}" target="_blank" rel="noopener noreferrer">Open Full Source ↗</a>
      <button type="button" class="secondary" id="readerSendStudioBtn">Send to Study Studio</button>
      <button type="button" class="secondary" id="readerCopyCiteBtn">${svgIcon('copy')} Copy Citation</button>
      <button type="button" class="text-button" id="readerAskLumiBtn">Ask Lumi →</button>
    </div>`;

  $('#readerCopyCiteBtn').onclick = () => {
    navigator.clipboard?.writeText(apa);
    toast('Citation copied');
  };
  $('#readerSendStudioBtn').onclick = () => {
    $('#sourceReaderDialog').close();
    sendTextToStudyStudio(item.title, `${item.title}\nSource: ${meta}\n\n${fullTextBody}`);
  };
  $('#readerAskLumiBtn').onclick = () => {
    $('#sourceReaderDialog').close();
    navigate('chat');
    $('#lumiChatInput').value = `Break down this source for my coursework: "${item.title}" — ${fullTextBody.slice(0, 700)}`;
    $('#lumiChatInput').focus();
  };
  $('#sourceReaderDialog').showModal();
}

function sendTextToStudyStudio(title, compiledText) {
  navigate('upload');
  // Switch to Paste Notes tab and auto-prepare
  $$('[data-input-mode]').forEach((b) => b.classList.toggle('active', b.dataset.inputMode === 'paste'));
  $('#fileInputPane').hidden = true;
  $('#pasteInputPane').hidden = false;
  $('#pasteTitleInput').value = String(title || 'Study Notes').slice(0, 80);
  $('#pasteNotesInput').value = compiledText;
  handlePastedNotes();
}

function buildCombinedSearchNotes() {
  if (!currentSearchPayload) return '';
  const parts = [`Topic: ${currentSearchTerm} (${currentSearchFields.join(', ')})`];
  if (currentSearchPayload.overview?.extract) {
    parts.push(`OVERVIEW (${currentSearchPayload.overview.title}):\n${currentSearchPayload.overview.extract}`);
  }
  if (currentSearchPayload.loincTests?.length) {
    parts.push(
      'CLINICAL LABORATORY ASSAYS (LOINC):\n' +
        currentSearchPayload.loincTests.map((t) => `- ${t.code}: ${t.name} (Method: ${t.method || 'Standard'})`).join('\n')
    );
  }
  if (currentSearchPayload.fdaDrug) {
    const d = currentSearchPayload.fdaDrug;
    parts.push(`PHARMACOLOGY (${d.genericName}):\nMOA: ${d.moa}\nIndications: ${d.indications}\nAdverse Reactions: ${d.adverse}`);
  }
  if (currentSearchPayload.compound) {
    const c = currentSearchPayload.compound;
    parts.push(`COMPOUND (${c.title}): Formula ${c.formula}, MW ${c.molecularWeight}, IUPAC: ${c.iupacName}`);
  }
  const topWithText = currentSearchResults.filter((r) => (r.fullSnippet || r.snippet || '').length > 60).slice(0, 8);
  if (topWithText.length) {
    parts.push(
      'LITERATURE & TEXTBOOK SUMMARIES:\n' +
        topWithText.map((r, i) => `${i + 1}. ${r.title} (${r.provider}, ${r.year || 'n.d.'}): ${r.fullSnippet || r.snippet}`).join('\n\n')
    );
  }
  return parts.join('\n\n');
}

async function runSearch(q, scopeOverride = '') {
  const term = String(q || '').trim();
  if (!term) {
    $('#researchSection').hidden = true;
    currentSearchPayload = null;
    currentSearchResults = [];
    currentCompound = null;
    renderHome();
    return;
  }

  const courseDropdown = $('#searchCourseSelect')?.value || '';
  let scope;
  if (scopeOverride) {
    scope = [scopeOverride];
    if ($('#searchCourseSelect') && [...$('#searchCourseSelect').options].some((o) => o.value === scopeOverride)) {
      $('#searchCourseSelect').value = scopeOverride;
    }
  } else if (searchFieldOverride) {
    scope = [searchFieldOverride];
  } else if (courseDropdown === 'ALL') {
    scope = [...AVAILABLE_FIELDS];
  } else if (courseDropdown) {
    scope = [courseDropdown];
  } else {
    scope = searchFields();
  }
  searchFieldOverride = '';
  currentSearchTerm = term;
  currentSearchFields = scope;

  renderHome(localGuideSearch(term), term);
  $('#researchSection').hidden = false;
  $('#studyFromSearchBtn').hidden = true;
  $('#searchResultsTitle').textContent = `“${term}” · ${scope.length >= AVAILABLE_FIELDS.length ? 'All Courses' : scope.join(', ')}`;
  $('#searchStatus').textContent = 'Searching textbooks, journals, lab standards, and clinical databases…';
  $('#knowledgePanels').hidden = true;
  $('#knowledgePanels').innerHTML = '';
  $('#resultFilters').innerHTML = '';
  $('#providerFilters').innerHTML = '';
  $('#searchResultList').innerHTML = '<div class="empty" aria-live="polite">Searching all online sources at once…</div>';
  $('#researchSection').scrollIntoView({ behavior: 'smooth', block: 'start' });

  try {
    await ensureSecurityTicket();
    const params = new URLSearchParams({ q: term, fields: scope.join(',') });
    const res = await fetch(`/api/search?${params}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Search temporarily unavailable.');

    currentSearchPayload = data;
    currentSearchResults = data.results || [];
    currentCompound = data.compound || null;
    activeSearchFilter = 'All sources';
    activeProviderFilter = 'ALL';

    const srcCount = data.activeSourceCount || Object.keys(data.providerCounts || {}).length;
    $('#searchStatus').textContent = `${currentSearchResults.length} records pulled from ${srcCount} live online sources in one search.`;
    $('#studyFromSearchBtn').hidden = !(currentSearchResults.length || data.overview || data.fdaDrug || data.loincTests?.length);

    renderKnowledgePanels(data);
    renderResultFilters();
    renderProviderFilters();
    renderResultCards();
  } catch (err) {
    currentSearchPayload = null;
    currentSearchResults = [];
    $('#searchStatus').textContent = `Search unavailable: ${err.message}`;
    $('#searchResultList').innerHTML = '<div class="empty">Live search is temporarily unavailable. Try again in a moment.</div>';
  }
}

// ---------------------------------------------------------------------------
// Library Page (Guides, Program Blueprints, Open Textbooks, Reading List)
// ---------------------------------------------------------------------------
function renderLibrary() {
  $$('[data-lib-tab]').forEach((btn) => {
    const active = btn.dataset.libTab === activeLibTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  const filtersBox = $('#subjectFilters');
  const contentBox = $('#libraryTabContent');

  if (activeLibTab === 'bookmarks') {
    filtersBox.innerHTML = '';
    if (!bookmarks.length) {
      contentBox.innerHTML = '<div class="empty">Your reading list is empty. Click “Save” on any guide or search result to pin it here.</div>';
      return;
    }
    contentBox.innerHTML = `<div class="search-result-list">${bookmarks
      .map(
        (b, idx) => `
      <article class="search-result-card">
        <div class="result-labels"><span class="tag">${esc(b.source || 'Saved Source')}</span></div>
        <h3>${b.guideId ? `<a href="#study/${esc(b.guideId)}" data-topic="${esc(b.guideId)}">${esc(b.title)}</a>` : `<a href="${safeHref(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.title)} ↗</a>`}</h3>
        <div class="result-actions">
          ${b.guideId ? `<a href="#study/${esc(b.guideId)}" data-topic="${esc(b.guideId)}">Open Study Guide →</a>` : `<a href="${safeHref(b.url)}" target="_blank" rel="noopener noreferrer">Open External Reference ↗</a>`}
          <button type="button" class="text-button" data-remove-bookmark="${idx}">Remove</button>
        </div>
      </article>`
      )
      .join('')}</div>`;
    return;
  }

  filtersBox.innerHTML = ['All', ...AVAILABLE_FIELDS]
    .map((f) => `<button type="button" class="chip ${activeSubjectFilter === f ? 'active' : ''}" data-filter="${esc(f)}">${esc(f)}</button>`)
    .join('');

  if (activeLibTab === 'guides') {
    const visible = GUIDES.filter((g) => activeSubjectFilter === 'All' || guideMatchesScope(g, [activeSubjectFilter]));
    contentBox.innerHTML = visible.length
      ? `<div class="guide-grid">${visible.map(guideCardMarkup).join('')}</div>`
      : '<div class="empty">No study guides match this filter.</div>';
    return;
  }

  if (activeLibTab === 'textbooks') {
    const visible = OPEN_TEXTBOOKS.filter((t) => activeSubjectFilter === 'All' || (t.fields || []).includes(activeSubjectFilter));
    contentBox.innerHTML = `<div class="guide-grid">${visible
      .map(
        (tb) => `
      <article class="guide-card">
        <div>
          <div class="guide-card-top"><span class="tag success">FREE OPEN TEXTBOOK</span><span class="guide-meta-pill">${esc(tb.publisher)}</span></div>
          <h3><a href="${safeHref(tb.url)}" target="_blank" rel="noopener noreferrer">${esc(tb.title)} ↗</a></h3>
          <p>${esc(tb.description)}</p>
        </div>
        <div class="guide-card-foot">
          <span class="hint" style="margin:0;">${esc((tb.fields || []).join(' · '))}</span>
          <a href="${safeHref(tb.url)}" target="_blank" rel="noopener noreferrer">Read Free ↗</a>
        </div>
      </article>`
      )
      .join('')}</div>`;
    return;
  }

  // Program Blueprints
  const visiblePrograms = PROGRAMS.filter((p) => activeSubjectFilter === 'All' || p.field === activeSubjectFilter);
  contentBox.innerHTML = `<div class="program-grid">${visiblePrograms
    .map((p) => {
      const topics = CURRICULUM_SUGGESTIONS.filter((t) => t.field === p.field);
      return `
      <article class="program-card">
        <div class="program-card-heading">
          <span class="tag">${esc(p.basis)}</span>
          <h2>${esc(p.field)}</h2>
          <p><strong>${esc(p.degree)}</strong></p>
          <p>${esc(p.description)}</p>
        </div>
        <h3>Core Study Areas</h3>
        <div class="program-topic-list">
          ${topics
            .map(
              (t) =>
                `<button type="button" class="program-topic" data-search-topic="${esc(t.query)}" data-search-field="${esc(p.field)}"><span>${esc(t.title)}</span><small>Search sources →</small></button>`
            )
            .join('')}
        </div>
        <div class="program-sources">
          <b>Official &amp; Open References</b>
          ${p.sources.map((s) => `<a href="${safeHref(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join('')}
        </div>
      </article>`;
    })
    .join('')}</div>`;
}

// ---------------------------------------------------------------------------
// Interactive Study Guide Reader (with Glossary Tooltips)
// ---------------------------------------------------------------------------
function openGuide(id) {
  const g = GUIDES.find((x) => x.id === id);
  if (!g) return;
  currentGuide = g;
  const s = g.sections || {};
  const isSaved = bookmarks.some((b) => b.id === `guide-${g.id}`);

  $('#studyContent').innerHTML = `
    <div class="study-header-meta">
      <span class="tag">${esc(g.field)}</span>
      <span class="tag neutral">${esc(g.difficulty || 'Core')} · ${esc(g.readTime || '6 min')}</span>
      <span class="tag accent">Hover underlined terms for instant glossary</span>
    </div>
    <h1>${esc(g.title)}</h1>
    <p class="lede" style="font-size:15.5px;color:var(--muted);">${esc(g.description)}</p>

    <div class="callout-grid">
      ${g.highYield?.length ? `<div class="callout-box pearls"><h3>${svgIcon('sparkles', 'ico-sm')} High-Yield Pearls</h3><ul>${g.highYield.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${g.examTraps?.length ? `<div class="callout-box traps"><h3>${svgIcon('alert', 'ico-sm')} Common Exam Traps</h3><ul>${g.examTraps.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${g.formulas?.length ? `<div class="callout-box formulas"><h3>${svgIcon('sigma', 'ico-sm')} Key Equations &amp; Rules</h3><ul>${g.formulas.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    </div>

    <h2>Overview</h2><p>${esc(s.overview)}</p>
    <h2>Key Concepts</h2><p>${esc(s.concepts)}</p>
    <h2>Mechanisms &amp; Processes</h2><p>${esc(s.process)}</p>
    <h2>Clinical &amp; Lab Correlation</h2><p>${esc(s.clinicalLink || s.significance || '')}</p>
    <h2>Limitations &amp; Caveats</h2><p>${esc(s.limitations)}</p>
    <h2>Quick Recap</h2><p><strong>${esc(s.recap)}</strong></p>

    <h2>References</h2>
    <div class="sources-box">
      ${(g.sources || [])
        .map(
          (src) =>
            `<div class="source-citation"><b>${esc(src[0])}</b><br><span class="hint">${esc(src[1])} · ${esc(src[2])}</span><br><a href="${safeHref(src[3])}" target="_blank" rel="noopener noreferrer">Open source ↗</a></div>`
        )
        .join('')}
    </div>

    <div class="study-buttons">
      <button type="button" class="primary" data-guide-ask="${esc(g.id)}">Ask Lumi</button>
      <button type="button" class="secondary" data-tool="quiz">Practice Quiz</button>
      <button type="button" class="secondary" data-tool="cards">Make Flashcards</button>
      <button type="button" class="secondary" data-bookmark-guide="${esc(g.id)}">${isSaved ? svgIcon('bookmarkFill') + ' Saved' : svgIcon('bookmark') + ' Save'}</button>
    </div>`;

  applyGlossaryTooltips($('#studyContent'));
  addHistory({ type: 'topic', id: g.id, title: g.title, field: g.field, date: new Date().toLocaleDateString() });
  navigate('study');
}

// ---------------------------------------------------------------------------
// Study Studio: File Upload, Drag & Drop, Paste Notes, Multi-Stage AI Pipeline
// ---------------------------------------------------------------------------
function renderGuardrailBanner(report) {
  const box = $('#guardrailScanBanner');
  if (!box) return;
  if (!report) {
    box.hidden = true;
    return;
  }
  const hasWarn = report.hadPHI || report.injectionFlagged || report.scopeAllowed === false;
  box.hidden = false;
  box.className = 'guardrail-banner' + (hasWarn ? ' warn' : '');
  const lines = [];
  if (report.hadPHI) {
    const details = (report.redactions || []).map((r) => `${r.count} ${r.type}`).join(', ');
    lines.push(`<strong>${svgIcon('shield')} Privacy Filter:</strong> Masked ${details} automatically.`);
  } else {
    lines.push(`<strong>${svgIcon('check')} Ready:</strong> No personal or patient identifiers found.`);
  }
  if (report.injectionFlagged) {
    lines.push(`<strong>${svgIcon('alert')} Safety Note:</strong> Unusual formatting isolated safely.`);
  }
  if (report.scopeAllowed === false && report.scopeNote) {
    lines.push(`<strong>Topic Note:</strong> ${esc(report.scopeNote)}`);
  }
  box.innerHTML = lines.join('<br>');
}

function setPipelineStage(stageName, state, etaText = '') {
  const box = $('#bundlePipeline');
  if (!box) return;
  box.hidden = false;
  if (etaText && $('#pipelineEta')) $('#pipelineEta').textContent = etaText;
  const order = ['scan', 'distill', 'core', 'flashcards', 'quiz'];
  const targetIdx = order.indexOf(stageName);
  $$('#pipelineSteps li').forEach((li) => {
    const idx = order.indexOf(li.dataset.stage);
    li.classList.remove('active', 'done');
    if (state === 'all-done') li.classList.add('done');
    else if (idx < targetIdx) li.classList.add('done');
    else if (idx === targetIdx) li.classList.add(state === 'done' ? 'done' : 'active');
  });
}

function parseDocumentPages(text) {
  const src = String(text || '');
  const parts = src.split(/(?=^(?:Page|Slide)\s+\d+:)/m).map((p) => p.trim()).filter(Boolean);
  if (parts.length <= 1 || !/^(?:Page|Slide)\s+\d+:/i.test(parts[0])) return [];
  return parts;
}

function getActiveSourceText() {
  if (extractedPages.length > 1) {
    const startInput = $('#pageRangeStart');
    const endInput = $('#pageRangeEnd');
    const total = extractedPages.length;
    let from = Math.max(1, Math.min(total, Number(startInput?.value) || 1));
    let to = Math.max(from, Math.min(total, Number(endInput?.value) || total));
    return extractedPages.slice(from - 1, to).join('\n\n');
  }
  return uploadedText;
}

function updatePageRangeInfo() {
  const wrap = $('#pageRangeWrap');
  if (!wrap) return;
  if (extractedPages.length <= 1) {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  const total = extractedPages.length;
  const startEl = $('#pageRangeStart');
  const endEl = $('#pageRangeEnd');
  const from = Math.max(1, Math.min(total, Number(startEl?.value) || 1));
  const to = Math.max(from, Math.min(total, Number(endEl?.value) || total));
  const slice = extractedPages.slice(from - 1, to).join('\n\n');
  const words = slice.split(/\s+/).filter(Boolean).length;
  const chunks = clientSplitChunks(slice, 34000).length;
  const label = extractedUnitLabel === 'Slide' ? 'slides' : 'pages';
  const count = to - from + 1;
  const longHint = chunks > 3 ? ' · Tip: select a smaller range for faster, deeper notes.' : '';
  if ($('#pageRangeLabel')) {
    $('#pageRangeLabel').textContent = `${extractedUnitLabel} Range (${total} ${label} detected — optional)`;
  }
  if ($('#pageRangeInfo')) {
    $('#pageRangeInfo').textContent = `${count} ${label} · ${words.toLocaleString()} words (${chunks} ${chunks === 1 ? 'section' : 'sections'})${longHint}`;
  }
}

async function handleFileUpload(file) {
  if (!file) return;
  currentGuide = null;
  uploadedText = '';
  extractedPages = [];
  extractedUnitLabel = 'Page';
  currentBundle = null;
  currentMaterialId = '';
  currentFile = file.name;
  currentDeckTitle = file.name.replace(/\.[^.]+$/, '');
  $('#deckTitle').value = currentDeckTitle;
  $('#fileActions').hidden = true;
  if ($('#pageRangeWrap')) $('#pageRangeWrap').hidden = true;
  $('#bundleWorkspace').hidden = true;
  $('#bundlePipeline').hidden = true;
  renderGuardrailBanner(null);
  $('#fileStatus').textContent = `Validating & extracting text from ${file.name}…`;

  try {
    await ensureSecurityTicket();
    const res = await fetch('/api/extract?name=' + encodeURIComponent(file.name), {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: file
    });
    const data = await res.json().catch(() => ({ error: 'File could not be processed.' }));
    if (!res.ok) throw new Error(data.error || 'File extraction failed.');

    uploadedText = data.text;
    extractedUnitLabel = data.unitLabel || 'Page';
    extractedPages = parseDocumentPages(uploadedText);
    if (extractedPages.length > 1) {
      const startEl = $('#pageRangeStart');
      const endEl = $('#pageRangeEnd');
      if (startEl) {
        startEl.min = '1';
        startEl.max = String(extractedPages.length);
        startEl.value = '1';
      }
      if (endEl) {
        endEl.min = '1';
        endEl.max = String(extractedPages.length);
        endEl.value = String(extractedPages.length);
      }
    }
    updatePageRangeInfo();

    currentGuardrailReport = data.guardrails || { hadPHI: false, redactions: [] };
    renderGuardrailBanner(currentGuardrailReport);
    $('#fileActions').hidden = false;
    $('#makeReviewer').textContent = 'Create Study Bundle';

    const parts = [`Extracted ${Number(data.wordCount || 0).toLocaleString()} words`];
    if (extractedPages.length > 1) parts.push(`across ${extractedPages.length} ${extractedUnitLabel.toLowerCase()}s`);
    parts.push(`from ${file.name}.`);
    if (data.cleanedSavedChars > 500) parts.push('Cleaned repeated headers & extra whitespace.');
    if (data.truncated) parts.push('Large file trimmed to the first 500,000 characters — use the range picker if studying later chapters.');
    $('#fileStatus').textContent = parts.join(' ');
  } catch (err) {
    $('#fileStatus').textContent = err.message || 'File extraction failed.';
  }
}

async function handlePastedNotes() {
  const text = ($('#pasteNotesInput')?.value || '').trim();
  const title = ($('#pasteTitleInput')?.value || '').trim() || 'Lecture Notes';
  if (text.length < 60) {
    toast('Paste at least a few sentences of study notes.');
    return;
  }
  $('#fileStatus').textContent = 'Checking notes…';
  try {
    await ensureSecurityTicket();
    const res = await fetch('/api/guardrails/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, fields: searchFields() })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Scan failed.');
    uploadedText = data.redactedText;
    extractedPages = [];
    if ($('#pageRangeWrap')) $('#pageRangeWrap').hidden = true;
    currentFile = title + '.txt';
    currentDeckTitle = title;
    currentMaterialId = '';
    currentBundle = null;
    $('#deckTitle').value = title;
    currentGuardrailReport = data.guardrails;
    renderGuardrailBanner(currentGuardrailReport);
    $('#fileActions').hidden = false;
    $('#bundleWorkspace').hidden = true;
    $('#fileStatus').textContent = `Prepared ${Number(data.wordCount || 0).toLocaleString()} words. Ready to build your bundle.`;
  } catch (err) {
    $('#fileStatus').textContent = err.message || 'Could not prepare notes.';
  }
}

function clientSplitChunks(text, maxChars = 34000) {
  const source = String(text || '').trim();
  const chunks = [];
  let start = 0;
  while (start < source.length) {
    let end = Math.min(start + maxChars, source.length);
    if (end < source.length) {
      for (const sep of ['\n\n', '\n', '. ']) {
        const b = source.lastIndexOf(sep, end);
        if (b > start + maxChars * 0.62) {
          end = b + sep.length;
          break;
        }
      }
    }
    chunks.push(source.slice(start, end).trim());
    start = end;
  }
  return chunks.filter(Boolean);
}

async function callBundleStage(payload) {
  await ensureSecurityTicket();
  const res = await fetch('/api/ai/bundle/stage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Stage "${payload.stage}" failed.`);
  return data;
}

async function generateStudyBundle() {
  const sourceForRun = getActiveSourceText();
  if (!sourceForRun || sourceForRun.trim().length < 40) {
    toast('Upload a lecture file or paste study notes first.');
    return;
  }
  const deckTitle = ($('#deckTitle').value || currentDeckTitle || currentFile || 'Untitled Study Bundle').trim();
  const flashcardCount = Number($('#flashcardCount').value);
  const quizCount = Number($('#quizCount').value);
  const examStyle = $('input[name="examStyle"]:checked')?.value || 'undergrad';
  const emphasis = $$('input[name="emphasis"]:checked').map((x) => x.value);

  if (!Number.isInteger(flashcardCount) || flashcardCount < 1 || flashcardCount > 50) {
    toast('Choose between 1 and 50 flashcards.');
    return;
  }
  if (!Number.isInteger(quizCount) || quizCount < 1 || quizCount > 30) {
    toast('Choose between 1 and 30 quiz questions.');
    return;
  }

  const btn = $('#makeReviewer');
  btn.disabled = true;
  btn.textContent = 'Building Study Bundle…';
  currentDeckTitle = deckTitle;

  const scopes = searchFields();
  const selectedPrograms = PROGRAMS.filter((p) => scopes.includes(p.field));
  const curriculumTopics = selectedPrograms.flatMap((p) => p.topics.map((t) => t[0]));
  const previousQuestions = (currentBundle?.flashcards || []).map((c) => c.front);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  try {
    setPipelineStage('scan', 'active', 'Step 1 of 5 · Checking notes');
    const stRes = await fetch('/api/status');
    const stData = stRes.ok ? await stRes.json() : { configured: false };
    if (!stData.configured) {
      throw new Error('Study bundle generation is not enabled on this server yet. Try “Load Sample Deck” to explore the workspace.');
    }

    // Stage 2: Hierarchical Map-Reduce for large multi-chapter PDFs
    const chunks = clientSplitChunks(sourceForRun, 34000);
    let workingSource = sourceForRun;
    if (chunks.length > 1) {
      const notes = [];
      for (let i = 0; i < chunks.length; i += 1) {
        if (i > 0) await sleep(1200);
        setPipelineStage('distill', 'active', `Step 2 of 5 · Reading section ${i + 1} of ${chunks.length}`);
        const d = await callBundleStage({
          stage: 'distill',
          fields: scopes,
          title: deckTitle,
          sourceText: chunks[i],
          chunkIndex: i,
          totalChunks: chunks.length
        });
        notes.push(d.notes);
      }
      workingSource = notes.join('\n\n');

      // Level-2 synthesis if distilled notes are still huge so late-chapter pages are never truncated
      if (workingSource.length > 52000) {
        const metaChunks = clientSplitChunks(workingSource, 55000);
        const condensed = [];
        for (let m = 0; m < metaChunks.length; m += 1) {
          await sleep(1000);
          setPipelineStage(
            'distill',
            'active',
            `Step 2 of 5 · Merging master notes (${m + 1}/${metaChunks.length})`
          );
          const merged = await callBundleStage({
            stage: 'distill',
            compress: true,
            fields: scopes,
            title: deckTitle,
            sourceText: metaChunks[m],
            chunkIndex: m,
            totalChunks: metaChunks.length
          });
          condensed.push(merged.notes);
        }
        workingSource = condensed.join('\n\n');
      }
      await sleep(900);
    } else {
      setPipelineStage('distill', 'done', 'Step 2 of 5 · Notes organized');
    }

    // Stage 3: Teaching Core
    setPipelineStage('core', 'active', 'Step 3 of 5 · Writing reviewer & pearls');
    const core = await callBundleStage({
      stage: 'core',
      fields: scopes,
      title: deckTitle,
      sourceText: workingSource,
      curriculumTopics,
      examStyle,
      emphasis
    });

    // Stage 4: Active-Recall Flashcards (automatically sub-batched on server for large counts)
    if (chunks.length > 1) await sleep(800);
    setPipelineStage('flashcards', 'active', `Step 4 of 5 · Creating ${flashcardCount} flashcards`);
    const cardsRes = await callBundleStage({
      stage: 'flashcards',
      fields: scopes,
      title: deckTitle,
      sourceText: workingSource,
      flashcardCount,
      previousQuestions,
      examStyle,
      emphasis
    });

    // Stage 5: Exam Quiz (automatically sub-batched on server for large counts)
    if (chunks.length > 1) await sleep(800);
    setPipelineStage('quiz', 'active', `Step 5 of 5 · Building ${quizCount} exam questions`);
    const quizRes = await callBundleStage({
      stage: 'quiz',
      fields: scopes,
      title: deckTitle,
      sourceText: workingSource,
      quizCount,
      examStyle,
      emphasis
    });

    setPipelineStage('quiz', 'all-done', 'Done');

    const topicFieldMap = new Map(PROGRAMS.flatMap((p) => p.topics.map((t) => [t[0], p.field])));
    const enrichedMissing = (core.missingTopics || []).map((m) => ({
      ...m,
      field: topicFieldMap.get(m.topic) || scopes[0] || 'Pre-Med Core'
    }));

    const bundle = {
      id: currentMaterialId || 'deck-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      ownerId: libraryUserId(),
      title: currentFile || deckTitle,
      deckTitle,
      field: scopes.join(' · ') || 'Pre-Med Core',
      savedAt: new Date().toISOString(),
      examStyle,
      source: sourceForRun,
      reviewer: core.reviewer,
      plainLanguage: core.plainLanguage,
      highYieldPearls: core.highYieldPearls || [],
      commonTraps: core.commonTraps || [],
      keyTerms: core.keyTerms || [],
      conceptOutline: core.conceptOutline || [],
      missingTopics: enrichedMissing,
      flashcards: cardsRes.flashcards || [],
      hardQuiz: quizRes.hardQuiz || [],
      knownCards: [],
      srsProgress: {},
      auditReport: {
        hadPHI: Boolean(currentGuardrailReport?.hadPHI),
        redactions: currentGuardrailReport?.redactions || [],
        warnings: core.auditWarnings || [],
        groundingStatus: (core.auditWarnings || []).length
          ? 'Completed with verification advisories — inspect notes below'
          : 'Passed privacy, scope & source check'
      }
    };

    currentMaterialId = bundle.id;
    srsMap = {};
    openBundleInStudio(bundle, 'overview');
    await persistMaterial(bundle);
    $('#fileStatus').textContent = `“${deckTitle}” saved! ${bundle.flashcards.length} flashcards & ${bundle.hardQuiz.length} exam questions ready.`;
    toast('Study bundle created & saved to My Decks');
  } catch (err) {
    $('#fileStatus').textContent = err.message || 'Could not create study bundle.';
    toast(err.message || 'Bundle generation paused.');
  } finally {
    btn.disabled = false;
    btn.textContent = currentBundle ? 'Regenerate Bundle' : 'Create Study Bundle';
  }
}

function loadSampleBundle() {
  if (!SAMPLE_BUNDLE) return;
  const copy = JSON.parse(JSON.stringify(SAMPLE_BUNDLE));
  uploadedText = copy.source;
  currentFile = copy.title;
  currentDeckTitle = copy.deckTitle;
  currentMaterialId = copy.id;
  currentGuardrailReport = { hadPHI: false, redactions: [] };
  srsMap = getStore('learnit-sample-srs', {});
  copy.srsProgress = srsMap;
  navigate('upload');
  openBundleInStudio(copy, 'overview');
  $('#bundleWorkspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
  toast('Loaded Sample Pre-Med Study Bundle (Acid-Base & ABG)');
}

// ---------------------------------------------------------------------------
// Tabbed Study Bundle Workspace Rendering
// ---------------------------------------------------------------------------
function openBundleInStudio(bundle, initialTab = 'overview') {
  currentBundle = bundle;
  currentDeckTitle = bundle.deckTitle || bundle.title || 'Study Bundle';
  currentFile = bundle.title || currentDeckTitle;
  uploadedText = bundle.source || '';
  srsMap = { ...(bundle.srsProgress || {}) };
  // Backwards-compat: hydrate srsMap from legacy knownCards if empty
  if (!Object.keys(srsMap).length && Array.isArray(bundle.knownCards)) {
    for (const front of bundle.knownCards) {
      srsMap[front] = { interval: 4, reps: 2, ease: 2.5, dueAt: Date.now() + 4 * 86400000, rating: 'Good' };
    }
  }

  // Reset flashcard & exam session indices
  fcIndex = 0;
  fcRevealed = false;
  fcShowHint = false;
  fcFilter = 'all';
  resetExamState();

  $('#bundleWorkspace').hidden = false;
  $('#bundleHeaderTitle').textContent = currentDeckTitle;
  const examLabel = { undergrad: 'Coursework', board: 'Board Exam', entrance: 'Entrance Exam' }[bundle.examStyle] || 'Study Set';
  $('#bundleBadges').innerHTML = `
    <span class="tag">${esc(bundle.field || 'Study Deck')}</span>
    <span class="tag accent">${esc(examLabel)}</span>
    ${bundle.isSample ? '<span class="tag amber">Sample Deck</span>' : `<span class="tag success">${svgIcon('shield')} Verified</span>`}`;
  $('#bundleHeaderMeta').textContent = `${(bundle.flashcards || []).length} flashcards · ${(bundle.hardQuiz || []).length} questions · ${currentFile}`;
  $('#tabCardCount').textContent = String((bundle.flashcards || []).length);
  $('#tabQuizCount').textContent = String((bundle.hardQuiz || []).length);

  renderOverviewTab();
  renderReviewerTab();
  renderPlainTab();
  renderFlashcardsTab();
  renderExamQuizTab();
  renderGapsTab();
  renderSourceTab();
  switchStudioTab(initialTab);
  refreshLumiContextDropdown();
}

function switchStudioTab(tab) {
  activeStudioTab = tab;
  $$('[data-studio-tab]').forEach((b) => b.classList.toggle('active', b.dataset.studioTab === tab));
  const map = {
    overview: '#tabOverview',
    reviewer: '#tabReviewer',
    plain: '#tabPlain',
    cards: '#tabCards',
    quiz: '#tabQuiz',
    gaps: '#tabGaps',
    source: '#tabSource'
  };
  Object.entries(map).forEach(([k, sel]) => {
    const el = $(sel);
    if (el) el.hidden = k !== tab;
  });
}

function renderOverviewTab() {
  const b = currentBundle;
  const pearls = b.highYieldPearls || [];
  const traps = b.commonTraps || [];
  const terms = b.keyTerms || [];
  const outline = b.conceptOutline || [];
  const audit = b.auditReport || {};

  $('#tabOverview').innerHTML = `
    ${outline.length ? `
      <p class="eyebrow">CONCEPT MAP OUTLINE</p>
      <div class="overview-grid" style="margin-bottom:22px;">
        ${outline.map((o, i) => `<div class="pearl-card"><span class="tag neutral">MODULE 0${i + 1}</span><h4>${esc(o.heading)}</h4><p>${esc(o.summary)}</p></div>`).join('')}
      </div>` : ''}

    <p class="eyebrow">${svgIcon('sparkles')} HIGH-YIELD PEARLS</p>
    ${pearls.length
      ? `<div class="overview-grid" style="margin-bottom:22px;">${pearls
          .map((p) => `<article class="pearl-card"><span class="tag">${esc(p.tag || 'High-Yield')}</span><h4>${esc(p.title)}</h4><p>${esc(p.detail)}</p></article>`)
          .join('')}</div>`
      : '<p class="hint">Open the Reviewer tab for the full breakdown.</p>'}

    ${traps.length ? `
      <p class="eyebrow">${svgIcon('alert')} COMMON EXAM TRAPS</p>
      <div class="trap-list" style="margin-bottom:22px;">
        ${traps.map((t) => `<div class="trap-item"><b>Trap:</b> ${esc(t.trap)}<br><b>Fix:</b> ${esc(t.correction)}</div>`).join('')}
      </div>` : ''}

    ${terms.length ? `
      <p class="eyebrow">KEY TERMS</p>
      <div class="term-grid">
        ${terms.map((k) => `<div class="term-card"><b>${esc(k.term)}</b><p>${esc(k.definition)}</p>${k.context ? `<p class="hint" style="margin-top:4px;">${esc(k.context)}</p>` : ''}</div>`).join('')}
      </div>` : ''}

    <div class="audit-strip">
      <b>${svgIcon('shield')} Source Check:</b> ${esc(audit.groundingStatus || 'Built from your uploaded notes.')}
      ${audit.hadPHI ? `<br><span>Masked ${(audit.redactions || []).map((r) => `${r.count} ${r.type}`).join(', ')} automatically.</span>` : ''}
      ${(audit.warnings || []).length ? `<br><span style="color:var(--amber);">Notes: ${esc(audit.warnings.join(' · '))}</span>` : ''}
    </div>`;
}

function renderReviewerTab() {
  const { html, toc } = renderRichMarkdown(currentBundle.reviewer || '', { withToc: true });
  $('#tabReviewer').innerHTML = `
    <div class="reviewer-layout">
      <aside class="reviewer-toc" aria-label="Reviewer sections">
        <b>Jump to Section</b>
        ${toc.length ? toc.map((t) => `<a href="#${t.id}" style="padding-left:${t.level === 3 ? 14 : 6}px;">${esc(t.text)}</a>`).join('') : '<span class="hint">Full teaching guide</span>'}
      </aside>
      <div class="rich-md" id="reviewerRichBody">${html}</div>
    </div>`;
  applyGlossaryTooltips($('#reviewerRichBody'));
}

function renderPlainTab() {
  $('#tabPlain').innerHTML = `
    <p class="eyebrow">INTUITIVE EXPLANATION · CLASSMATE WALKTHROUGH</p>
    <div class="rich-md">${renderRichMarkdown(currentBundle.plainLanguage || '')}</div>`;
}

// ---------------------------------------------------------------------------
// SM-2 Active-Recall Flashcards Renderer
// ---------------------------------------------------------------------------
function getFilteredCards() {
  const all = currentBundle?.flashcards || [];
  if (fcFilter === 'due') return all.filter(isCardDue);
  if (fcFilter === 'mastered') return all.filter(isCardMastered);
  return all;
}

function getChoiceDistractors(card) {
  const all = currentBundle?.flashcards || [];
  const others = all.filter((c) => c.front !== card.front).sort(() => Math.random() - 0.5).slice(0, 3);
  return [{ text: card.back, correct: true }, ...others.map((o) => ({ text: o.back, correct: false }))].sort(() => Math.random() - 0.5);
}

function renderFlashcardsTab() {
  const box = $('#tabCards');
  const allCards = currentBundle?.flashcards || [];
  if (!allCards.length) {
    box.innerHTML = '<div class="empty">No flashcards in this deck yet.</div>';
    return;
  }

  const dueCount = allCards.filter(isCardDue).length;
  const masteredCount = allCards.filter(isCardMastered).length;
  const pct = Math.round((masteredCount / allCards.length) * 100);
  const pool = getFilteredCards();

  if (!pool.length) {
    box.innerHTML = `
      <div class="srs-toolbar">
        <div class="chips" style="margin:0;">
          <button type="button" class="chip ${fcFilter === 'all' ? 'active' : ''}" data-fc-filter="all">All (${allCards.length})</button>
          <button type="button" class="chip ${fcFilter === 'due' ? 'active' : ''}" data-fc-filter="due">Due Now (${dueCount})</button>
          <button type="button" class="chip ${fcFilter === 'mastered' ? 'active' : ''}" data-fc-filter="mastered">Mastered (${masteredCount})</button>
        </div>
      </div>
      <div class="empty">${svgIcon('check')} All caught up in this filter. Switch to “All” to keep reviewing.</div>`;
    return;
  }

  if (fcIndex >= pool.length) fcIndex = 0;
  const card = pool[fcIndex];
  const srs = getCardSrs(card.front);
  const canChoice = allCards.length >= 2;
  if (fcMode === 'choice' && !canChoice) fcMode = 'flip';
  const choices = fcMode === 'choice' ? getChoiceDistractors(card) : [];

  box.innerHTML = `
    <div class="srs-toolbar">
      <div class="chips" style="margin:0;">
        <button type="button" class="chip ${fcFilter === 'all' ? 'active' : ''}" data-fc-filter="all">All (${allCards.length})</button>
        <button type="button" class="chip ${fcFilter === 'due' ? 'active' : ''}" data-fc-filter="due">Due (${dueCount})</button>
        <button type="button" class="chip ${fcFilter === 'mastered' ? 'active' : ''}" data-fc-filter="mastered">Mastered (${masteredCount})</button>
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
        <button type="button" class="mode-chip ${fcMode === 'flip' ? 'active' : ''}" data-fc-mode="flip">Flip</button>
        <button type="button" class="mode-chip ${fcMode === 'typed' ? 'active' : ''}" data-fc-mode="typed">Type</button>
        <button type="button" class="mode-chip ${fcMode === 'choice' ? 'active' : ''}" data-fc-mode="choice" ${canChoice ? '' : 'disabled'}>Multiple Choice</button>
        <button type="button" class="text-button" data-fc-nav="shuffle">${svgIcon('shuffle')} Shuffle</button>
      </div>
    </div>

    <div class="srs-progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" title="${pct}% mastered">
      <span style="width:${pct}%"></span>
    </div>

    <div class="flashcard-stage">
      <div class="fc-meta-row">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="tag">${esc(card.tag || 'Concept')}</span>
          <span class="tag neutral">${esc(card.difficulty || 'intermediate')}</span>
          ${card.cardType ? `<span class="tag accent">${esc(card.cardType)}</span>` : ''}
          ${card.sourceRef ? `<span class="tag neutral">${esc(card.sourceRef)}</span>` : ''}
        </div>
        <span class="hint" style="margin:0;">Card ${fcIndex + 1} of ${pool.length}${srs.rating ? ` · Last: ${esc(srs.rating)}` : ''}</span>
      </div>

      <p class="fc-question">${esc(card.front)}</p>

      ${card.hint ? `
        <div style="margin-bottom:10px;">
          <button type="button" class="text-button" id="toggleFcHint">${fcShowHint ? 'Hide hint' : svgIcon('lightbulb') + ' Show hint (H)'}</button>
          ${fcShowHint ? `<div class="fc-hint-box"><strong>Hint:</strong> ${esc(card.hint)}</div>` : ''}
        </div>` : ''}

      ${fcMode === 'typed' ? `
        <form id="fcTypedForm" style="display:grid;gap:8px;">
          <textarea id="fcTypedInput" class="field-textarea" rows="3" placeholder="Type what you recall before checking…"></textarea>
          <div><button type="submit" class="primary">Check Answer</button></div>
        </form>` : ''}

      ${fcMode === 'choice' ? `
        <div class="card-choice-list" id="fcChoices">
          ${choices.map((ch, idx) => `<button type="button" class="card-choice" data-fc-choice="${idx}" data-correct="${ch.correct}">${esc(ch.text)}</button>`).join('')}
        </div>` : ''}

      ${fcMode === 'flip' && !fcRevealed ? `
        <div style="margin-top:14px;">
          <button type="button" class="primary" id="fcRevealBtn">Reveal Answer &amp; Rate Recall (Space)</button>
        </div>` : ''}

      <div id="fcAnswerArea" ${fcRevealed ? '' : 'hidden'}>
        <div class="fc-answer-box">
          <div class="eyebrow" style="margin-bottom:5px;">EXPLANATION &amp; REASONING</div>
          ${esc(card.back)}
        </div>
        <div class="srs-rating-grid" role="group" aria-label="Rate how well you recalled this card">
          <button type="button" class="srs-btn again" data-srs-rate="1">1 · Again<small>${formatIntervalPreview(srs, 1)}</small></button>
          <button type="button" class="srs-btn hard" data-srs-rate="2">2 · Hard<small>${formatIntervalPreview(srs, 2)}</small></button>
          <button type="button" class="srs-btn good" data-srs-rate="3">3 · Good<small>${formatIntervalPreview(srs, 3)}</small></button>
          <button type="button" class="srs-btn easy" data-srs-rate="4">4 · Easy<small>${formatIntervalPreview(srs, 4)}</small></button>
        </div>
      </div>

      <div class="fc-nav-row">
        <button type="button" class="secondary" data-fc-nav="prev">← Previous</button>
        <button type="button" class="secondary" data-fc-nav="next">Next Card →</button>
      </div>
    </div>

    <div class="kbd-hints">
      <span><kbd>Space</kbd> Reveal</span>
      <span><kbd>1</kbd>–<kbd>4</kbd> Rate SM-2</span>
      <span><kbd>H</kbd> Hint</span>
      <span><kbd>←</kbd> <kbd>→</kbd> Navigate</span>
    </div>`;

  $('#toggleFcHint')?.addEventListener('click', () => {
    fcShowHint = !fcShowHint;
    renderFlashcardsTab();
  });
  $('#fcRevealBtn')?.addEventListener('click', () => {
    fcRevealed = true;
    renderFlashcardsTab();
  });
  $('#fcTypedForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    fcRevealed = true;
    $('#fcAnswerArea').hidden = false;
  });
  $$('#fcChoices [data-fc-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ok = btn.dataset.correct === 'true';
      $$('#fcChoices [data-fc-choice]').forEach((b) => {
        b.disabled = true;
        if (b.dataset.correct === 'true') b.classList.add('is-correct');
      });
      if (!ok) btn.classList.add('is-incorrect');
      fcRevealed = true;
      $('#fcAnswerArea').hidden = false;
    });
  });
}

async function rateCurrentFlashcard(quality) {
  const pool = getFilteredCards();
  const card = pool[fcIndex];
  if (!card) return;
  const next = computeNextSm2(getCardSrs(card.front), quality);
  srsMap[card.front] = next;
  currentBundle.srsProgress = { ...srsMap };
  currentBundle.knownCards = Object.entries(srsMap)
    .filter(([, st]) => st.reps >= 1)
    .map(([front]) => front);

  if (currentBundle.isSample) {
    setStore('learnit-sample-srs', srsMap);
  } else {
    await persistDeckProgress();
  }

  fcRevealed = false;
  fcShowHint = false;
  const nextPool = getFilteredCards();
  if (nextPool.length) fcIndex = (fcIndex + 1) % nextPool.length;
  renderFlashcardsTab();
  updateDashboardStats();
}

// ---------------------------------------------------------------------------
// Board-Style Exam Simulator Quiz (Strikethrough, Flagging, Timer, Bloom's Analytics)
// ---------------------------------------------------------------------------
function stopExamTimer() {
  if (examTimerHandle) {
    clearInterval(examTimerHandle);
    examTimerHandle = null;
  }
}

function resetExamState(subset = null) {
  stopExamTimer();
  examIndex = 0;
  examAnswers = {};
  examFlagged = new Set();
  examStruck = {};
  examSubmitted = false;
  examSubset = subset;
  examSeconds = 0;
}

function getActiveQuizList() {
  const all = currentBundle?.hardQuiz || [];
  if (!examSubset) return all;
  return examSubset.map((idx) => all[idx]).filter(Boolean);
}

function formatSec(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function startExamTimerIfNeeded() {
  if (examTimerHandle || examSubmitted) return;
  examTimerHandle = setInterval(() => {
    examSeconds += 1;
    const el = $('#examTimerDisplay');
    if (el) el.textContent = formatSec(examSeconds);
  }, 1000);
}

function renderExamQuizTab() {
  const box = $('#tabQuiz');
  const questions = getActiveQuizList();
  if (!questions.length) {
    box.innerHTML = '<div class="empty">No exam quiz questions in this study bundle yet.</div>';
    return;
  }
  if (examIndex >= questions.length) examIndex = 0;
  const q = questions[examIndex];
  const chosen = examAnswers[examIndex];
  const isAnswered = chosen !== undefined;
  const revealNow = examSubmitted || (examMode === 'tutor' && isAnswered);
  const struckSet = examStruck[examIndex] || new Set();
  const letters = ['A', 'B', 'C', 'D'];
  const answeredCount = Object.keys(examAnswers).length;

  // Compute summary analytics if submitted
  let analyticsHtml = '';
  if (examSubmitted) {
    let correctTotal = 0;
    const byBloom = {};
    const missedOriginalIndices = [];
    questions.forEach((item, idx) => {
      const ok = Number(examAnswers[idx]) === Number(item.answer);
      if (ok) correctTotal += 1;
      else missedOriginalIndices.push(examSubset ? examSubset[idx] : idx);
      const bl = item.bloomLevel || 'Apply';
      byBloom[bl] = byBloom[bl] || { right: 0, total: 0 };
      byBloom[bl].total += 1;
      if (ok) byBloom[bl].right += 1;
    });
    const pct = Math.round((correctTotal / questions.length) * 100);
    analyticsHtml = `
      <div class="exam-analytics">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <p class="eyebrow" style="margin-bottom:4px;">EXAM PERFORMANCE SUMMARY</p>
            <h3 style="margin:0;font-size:1.35rem;">${correctTotal} / ${questions.length} Correct (${pct}%) · Time ${formatSec(examSeconds)}</h3>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${missedOriginalIndices.length ? `<button type="button" class="primary" id="retryMissedBtn">Retry Missed (${missedOriginalIndices.length})</button>` : ''}
            <button type="button" class="secondary" id="restartExamBtn">Restart Full Exam</button>
          </div>
        </div>
        <div class="bloom-bars">
          ${Object.entries(byBloom)
            .map(([lvl, stat]) => `<div class="bloom-stat"><span class="tag neutral">${esc(lvl)}</span><div style="font-weight:700;margin-top:5px;">${stat.right} / ${stat.total} (${Math.round((stat.right / stat.total) * 100)}%)</div></div>`)
            .join('')}
        </div>
      </div>`;
  }

  box.innerHTML = `
    <div class="exam-topbar">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <button type="button" class="mode-chip ${examMode === 'tutor' ? 'active' : ''}" data-exam-mode="tutor">Tutor Mode</button>
        <button type="button" class="mode-chip ${examMode === 'timed' ? 'active' : ''}" data-exam-mode="timed">Timed Mode</button>
        <button type="button" class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" id="examOpenLabsBtn">${svgIcon('flask')} Lab Values</button>
      </div>
      <div style="display:flex;gap:12px;align-items:center;">
        <span class="hint" style="margin:0;">${answeredCount}/${questions.length} answered</span>
        <span class="exam-timer" id="examTimerDisplay">${formatSec(examSeconds)}</span>
        ${!examSubmitted ? `<button type="button" class="primary" style="min-height:34px;padding:5px 12px;font-size:12.5px;" id="finishExamBtn">Score Exam</button>` : ''}
      </div>
    </div>

    <div class="q-nav-strip" role="navigation" aria-label="Question navigator">
      ${questions
        .map((item, idx) => {
          const ans = examAnswers[idx];
          let cls = 'q-nav-dot';
          if (idx === examIndex) cls += ' current';
          else if (examSubmitted || (examMode === 'tutor' && ans !== undefined)) {
            if (ans !== undefined) cls += Number(ans) === Number(item.answer) ? ' correct' : ' wrong';
          } else if (ans !== undefined) cls += ' answered';
          if (examFlagged.has(idx)) cls += ' flagged';
          return `<button type="button" class="${cls}" data-q-jump="${idx}" title="Question ${idx + 1}${examFlagged.has(idx) ? ' (Flagged)' : ''}">${idx + 1}</button>`;
        })
        .join('')}
    </div>

    <article class="exam-q-card">
      <div class="fc-meta-row">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="tag">Question ${examIndex + 1} of ${questions.length}</span>
          ${q.bloomLevel ? `<span class="tag accent">${esc(q.bloomLevel)}</span>` : ''}
          ${q.topicTag ? `<span class="tag neutral">${esc(q.topicTag)}</span>` : ''}
          ${q.sourceRef ? `<span class="tag neutral">${esc(q.sourceRef)}</span>` : ''}
        </div>
        <button type="button" class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" id="toggleFlagBtn">
          ${examFlagged.has(examIndex) ? svgIcon('flagFill') + ' Flagged' : svgIcon('flag') + ' Flag'}
        </button>
      </div>

      ${q.vignette ? `<div class="exam-vignette">${esc(q.vignette)}</div>` : ''}
      <p class="exam-stem">${esc(q.question)}</p>

      <div class="exam-options">
        ${q.options
          .map((opt, cIdx) => {
            let cls = 'exam-option-btn';
            if (chosen === cIdx) cls += ' selected';
            if (struckSet.has(cIdx)) cls += ' struck';
            if (revealNow) {
              if (cIdx === Number(q.answer)) cls += ' is-correct';
              else if (chosen === cIdx) cls += ' is-wrong';
            }
            return `
              <div class="exam-option-row">
                <button type="button" class="${cls}" data-exam-choice="${cIdx}" ${revealNow ? 'disabled' : ''}>
                  <span class="opt-letter">${letters[cIdx]}</span>
                  <span>${esc(opt)}</span>
                </button>
                <button type="button" class="strike-btn" data-exam-strike="${cIdx}" title="Cross out distractor (or right-click option)" aria-label="Strike out option ${letters[cIdx]}">×</button>
              </div>`;
          })
          .join('')}
      </div>

      ${revealNow ? `
        <div class="rationale-panel">
          <p class="eyebrow" style="margin-bottom:4px;">${Number(chosen) === Number(q.answer) ? '✓ CORRECT REASONING' : '✕ REVIEW EXPLANATION'} · ANSWER ${letters[q.answer]}</p>
          <p style="margin:0 0 10px;color:var(--text);font-size:14px;">${esc(q.explanation)}</p>
          ${Array.isArray(q.distractorNotes) && q.distractorNotes.length === 4 ? `
            <b style="font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;">Option-by-Option Breakdown</b>
            <ul class="distractor-list">
              ${q.distractorNotes
                .map((note, idx) => `<li class="${idx === Number(q.answer) ? 'is-correct' : ''}"><b>${letters[idx]}:</b> ${esc(note)}</li>`)
                .join('')}
            </ul>` : ''}
        </div>` : ''}

      <div class="fc-nav-row">
        <button type="button" class="secondary" id="examPrevBtn" ${examIndex === 0 ? 'disabled' : ''}>← Previous</button>
        <span class="hint" style="margin:0;">Tip: Click × or right-click any choice to cross out distractors</span>
        <button type="button" class="primary" id="examNextBtn">${examIndex < questions.length - 1 ? 'Next Question →' : examSubmitted ? 'View Summary' : 'Finish & Score Exam'}</button>
      </div>
    </article>

    ${analyticsHtml}`;

  startExamTimerIfNeeded();

  $('#examOpenLabsBtn')?.addEventListener('click', openLabDrawer);
  $('#toggleFlagBtn')?.addEventListener('click', () => {
    if (examFlagged.has(examIndex)) examFlagged.delete(examIndex);
    else examFlagged.add(examIndex);
    renderExamQuizTab();
  });
  $('#finishExamBtn')?.addEventListener('click', () => {
    examSubmitted = true;
    stopExamTimer();
    renderExamQuizTab();
  });
  $('#examPrevBtn')?.addEventListener('click', () => {
    examIndex = Math.max(0, examIndex - 1);
    renderExamQuizTab();
  });
  $('#examNextBtn')?.addEventListener('click', () => {
    if (examIndex < questions.length - 1) {
      examIndex += 1;
      renderExamQuizTab();
    } else if (!examSubmitted) {
      examSubmitted = true;
      stopExamTimer();
      renderExamQuizTab();
    }
  });
  $('#restartExamBtn')?.addEventListener('click', () => {
    resetExamState(null);
    renderExamQuizTab();
  });
  $('#retryMissedBtn')?.addEventListener('click', () => {
    const missed = [];
    questions.forEach((item, idx) => {
      if (Number(examAnswers[idx]) !== Number(item.answer)) missed.push(examSubset ? examSubset[idx] : idx);
    });
    resetExamState(missed);
    renderExamQuizTab();
  });

  $$('[data-exam-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      examAnswers[examIndex] = Number(btn.dataset.examChoice);
      renderExamQuizTab();
    });
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const idx = Number(btn.dataset.examChoice);
      examStruck[examIndex] = examStruck[examIndex] || new Set();
      if (examStruck[examIndex].has(idx)) examStruck[examIndex].delete(idx);
      else examStruck[examIndex].add(idx);
      renderExamQuizTab();
    });
  });
  $$('[data-exam-strike]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.examStrike);
      examStruck[examIndex] = examStruck[examIndex] || new Set();
      if (examStruck[examIndex].has(idx)) examStruck[examIndex].delete(idx);
      else examStruck[examIndex].add(idx);
      renderExamQuizTab();
    });
  });
}

function renderGapsTab() {
  const gaps = currentBundle.missingTopics || [];
  $('#tabGaps').innerHTML = `
    <p class="eyebrow">CURRICULUM COMPARISON</p>
    <p class="hint" style="margin-top:0;margin-bottom:14px;">Possible uncovered areas compared against selected curriculum suggestions. Always follow your school’s syllabus.</p>
    ${gaps.length
      ? `<div class="search-result-list">${gaps
          .map(
            (g) => `
          <article class="search-result-card">
            <h3 style="margin-bottom:4px;">${esc(g.topic)}</h3>
            <p class="result-snippet" style="margin-bottom:10px;">${esc(g.reason)}</p>
            <div class="result-actions">
              <button type="button" class="secondary" style="min-height:32px;padding:4px 10px;font-size:12px;" data-search-topic="${esc(g.topic)}" data-search-field="${esc(g.field || '')}">Search sources →</button>
              <button type="button" class="text-button" data-ask-topic="Give me a clear overview of ${esc(g.topic)} and how it connects to ${esc(currentDeckTitle)}.">Ask Lumi →</button>
            </div>
          </article>`
          )
          .join('')}</div>`
      : '<div class="empty">No obvious topic gaps found for this upload.</div>'}`;
}

function renderSourceTab() {
  $('#tabSource').innerHTML = `
    <p class="eyebrow">EXTRACTED SOURCE</p>
    <p class="hint" style="margin-top:0;">Text extracted from your notes (personal identifiers masked).</p>
    <pre style="white-space:pre-wrap;font-family:var(--font-sans);font-size:13px;line-height:1.65;max-height:460px;overflow:auto;padding:16px;background:var(--bg);border:1px solid var(--line);border-radius:var(--radius-sm);">${esc(currentBundle.source || '')}</pre>`;
}

// ---------------------------------------------------------------------------
// Complete Study Bundle Downloads (.zip, .html, .pdf, .md, .tsv, .json) & Import
// ---------------------------------------------------------------------------
function downloadBlob(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function bundleSlug(deck) {
  return String(deck?.deckTitle || deck?.title || 'learnit-bundle')
    .replace(/[^a-z0-9-_]+/gi, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 64) || 'learnit-bundle';
}

function exportDeckToAnki(deck = currentBundle) {
  if (!deck || !(deck.flashcards || []).length) {
    toast('No flashcards to export.');
    return;
  }
  const cleanCell = (s) => String(s || '').replace(/\t/g, ' ').replace(/\r?\n/g, '<br>').trim();
  const rows = (deck.flashcards || []).map((c) => {
    const front = cleanCell(c.front) + (c.hint ? `<br><br><i>Hint: ${cleanCell(c.hint)}</i>` : '');
    const back = cleanCell(c.back) + (c.sourceRef ? `<br><small>Source: ${cleanCell(c.sourceRef)}</small>` : '');
    const tags = ['LearnIT', c.tag, c.difficulty, c.cardType]
      .filter(Boolean)
      .map((t) => String(t).replace(/\s+/g, '_'))
      .join(' ');
    return `${front}\t${back}\t${tags}`;
  });
  downloadBlob(`${bundleSlug(deck)}_Anki.tsv`, rows.join('\n'), 'text/tab-separated-values;charset=utf-8');
  toast('Downloaded Anki deck (.tsv)');
}

function exportDeckJson(deck = currentBundle) {
  if (!deck) return;
  const payload = {
    schema: 'learnit-bundle-v2',
    exportedAt: new Date().toISOString(),
    deckTitle: deck.deckTitle || deck.title || 'Study Bundle',
    title: deck.title || deck.deckTitle || 'Study Bundle',
    field: deck.field || 'Pre-Med Core',
    examStyle: deck.examStyle || 'undergrad',
    reviewer: deck.reviewer || '',
    plainLanguage: deck.plainLanguage || '',
    highYieldPearls: deck.highYieldPearls || [],
    commonTraps: deck.commonTraps || [],
    keyTerms: deck.keyTerms || [],
    conceptOutline: deck.conceptOutline || [],
    missingTopics: deck.missingTopics || [],
    flashcards: deck.flashcards || [],
    hardQuiz: deck.hardQuiz || []
  };
  downloadBlob(`${bundleSlug(deck)}_LearnIT_Deck.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  toast('Downloaded shareable deck backup (.json)');
}

function printFullBundlePdf(deck = currentBundle) {
  if (!deck) return;
  const sheet = $('#fullBundlePrintArea');
  if (!sheet) return;
  const title = deck.deckTitle || deck.title || 'Study Bundle';
  const letters = ['A', 'B', 'C', 'D'];
  const reviewerHtml = renderRichMarkdown(deck.reviewer || '').html;
  const plainHtml = renderRichMarkdown(deck.plainLanguage || '').html;

  const outlineHtml = (deck.conceptOutline || []).length
    ? `<h2>Concept Map Outline</h2><div class="pb-grid">${deck.conceptOutline
        .map((o, i) => `<div class="pb-box"><b>0${i + 1}. ${esc(o.heading)}</b><br>${esc(o.summary)}</div>`)
        .join('')}</div>`
    : '';

  const pearlsHtml = (deck.highYieldPearls || []).length
    ? `<h2>High-Yield Pearls</h2><div class="pb-grid">${deck.highYieldPearls
        .map((p) => `<div class="pb-box"><b>${esc(p.title)}</b>${p.tag ? ` <small>(${esc(p.tag)})</small>` : ''}<br>${esc(p.detail)}</div>`)
        .join('')}</div>`
    : '';

  const trapsHtml = (deck.commonTraps || []).length
    ? `<h2>Common Exam Traps</h2>${deck.commonTraps
        .map((t) => `<div class="pb-trap"><b>Trap:</b> ${esc(t.trap)}<br><b>Fix:</b> ${esc(t.correction)}</div>`)
        .join('')}`
    : '';

  const termsHtml = (deck.keyTerms || []).length
    ? `<h2>Key Terms</h2><table><thead><tr><th>Term</th><th>Definition</th></tr></thead><tbody>${deck.keyTerms
        .map((k) => `<tr><td><b>${esc(k.term)}</b></td><td>${esc(k.definition)}${k.context ? `<br><i>${esc(k.context)}</i>` : ''}</td></tr>`)
        .join('')}</tbody></table>`
    : '';

  const cardsHtml = (deck.flashcards || []).length
    ? `<h2 class="pb-break">Active-Recall Flashcards (${deck.flashcards.length})</h2>${deck.flashcards
        .map(
          (c, i) => `
          <div class="pb-card">
            <b>Card ${i + 1}${c.tag ? ` · ${esc(c.tag)}` : ''}:</b> ${esc(c.front)}<br>
            <b>Answer:</b> ${esc(c.back)}
            ${c.hint ? `<br><i>Hint: ${esc(c.hint)}</i>` : ''}
          </div>`
        )
        .join('')}`
    : '';

  const quizQsHtml = (deck.hardQuiz || []).length
    ? `<h2 class="pb-break">Practice Exam (${deck.hardQuiz.length} Questions)</h2>${deck.hardQuiz
        .map(
          (q, i) => `
          <div class="pb-q">
            <b>Question ${i + 1}${q.topicTag ? ` · ${esc(q.topicTag)}` : ''}</b>
            ${q.vignette ? `<p style="margin:4px 0;font-style:italic;">${esc(q.vignette)}</p>` : ''}
            <p style="margin:4px 0 6px;">${esc(q.question)}</p>
            <div>${(q.options || []).map((o, j) => `<div><b>${letters[j]}.</b> ${esc(o)}</div>`).join('')}</div>
          </div>`
        )
        .join('')}`
    : '';

  const quizKeyHtml = (deck.hardQuiz || []).length
    ? `<h2 class="pb-break">Practice Exam — Answer Key &amp; Rationales</h2>${deck.hardQuiz
        .map(
          (q, i) => `
          <div class="pb-card">
            <b>Q${i + 1} · Answer ${letters[Number(q.answer) || 0]}:</b> ${esc(q.explanation)}
            ${Array.isArray(q.distractorNotes) && q.distractorNotes.length === 4
              ? `<div style="margin-top:4px;font-size:9pt;">${q.distractorNotes
                  .map((n, j) => `<div><b>${letters[j]}:</b> ${esc(n)}</div>`)
                  .join('')}</div>`
              : ''}
          </div>`
        )
        .join('')}`
    : '';

  sheet.innerHTML = `
    <h1>${esc(title)}</h1>
    <p class="pb-meta">${esc(deck.field || 'Pre-Med Core')} · ${(deck.flashcards || []).length} Flashcards · ${(deck.hardQuiz || []).length} Practice Questions · LearnIT Study Bundle</p>
    ${outlineHtml}
    ${pearlsHtml}
    ${trapsHtml}
    ${termsHtml}
    ${reviewerHtml ? `<h2 class="pb-break">Detailed Teaching Reviewer</h2><div>${reviewerHtml}</div>` : ''}
    ${plainHtml ? `<h2>Plain-Language Walkthrough</h2><div>${plainHtml}</div>` : ''}
    ${cardsHtml}
    ${quizQsHtml}
    ${quizKeyHtml}`;
  sheet.hidden = false;

  const prevTitle = document.title;
  document.title = `${title} — LearnIT Study Bundle`;
  document.body.classList.add('printing-full-bundle');
  const cleanup = () => {
    document.body.classList.remove('printing-full-bundle');
    sheet.hidden = true;
    sheet.innerHTML = '';
    document.title = prevTitle;
  };
  window.addEventListener('afterprint', cleanup, { once: true });
  toast('Select “Save as PDF” in your print dialog.');
  window.print();
  setTimeout(cleanup, 60000);
}

async function downloadStudyBundle(deck = currentBundle, format = 'zip') {
  if (!deck) {
    toast('Open or build a study bundle first.');
    return;
  }
  if (format === 'pdf') return printFullBundlePdf(deck);
  if (format === 'json') return exportDeckJson(deck);

  const labelMap = {
    zip: 'complete study bundle (.zip)',
    html: 'offline study pack (.html)',
    md: 'full Markdown notes (.md)',
    anki: 'Anki deck (.tsv)'
  };
  toast(`Preparing ${labelMap[format] || 'download'}…`);

  try {
    await ensureSecurityTicket();
    // Omit oversized raw source text to keep export payload snappy & well under body limits
    const { source: _omitSource, ...exportDeck } = deck;
    const res = await fetch('/api/bundle/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ format, bundle: exportDeck })
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Could not download bundle.');
    }
    const blob = await res.blob();
    const extMap = { zip: '_Study_Bundle.zip', html: '_Study_Pack.html', md: '_Full_Bundle.md', anki: '_Anki.tsv' };
    downloadBlob(`${bundleSlug(deck)}${extMap[format] || '.zip'}`, blob);
    toast(`Downloaded ${labelMap[format] || 'study bundle'}`);
  } catch (err) {
    if (format === 'anki') {
      exportDeckToAnki(deck);
      return;
    }
    toast(err.message || 'Download failed.');
  }
}

function closeDownloadMenu() {
  const menu = $('#downloadDropdown');
  const btn = $('#downloadMenuBtn');
  if (menu) menu.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

async function handleImportDeckFile(file) {
  if (!file) return;
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw);
    const hasContent = Boolean(String(parsed?.reviewer || '').trim() || (Array.isArray(parsed?.flashcards) && parsed.flashcards.length));
    if (!parsed || typeof parsed !== 'object' || !hasContent) {
      throw new Error('This JSON file does not look like a LearnIT study bundle.');
    }
    const deckTitle = String(parsed.deckTitle || parsed.title || file.name.replace(/\.json$/i, '')).slice(0, 100);
    const imported = {
      id: 'deck-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      ownerId: libraryUserId(),
      title: String(parsed.title || deckTitle).slice(0, 120),
      deckTitle,
      field: String(parsed.field || 'Pre-Med Core').slice(0, 80),
      savedAt: new Date().toISOString(),
      examStyle: parsed.examStyle || 'undergrad',
      source: String(parsed.source || '').slice(0, 200000),
      reviewer: String(parsed.reviewer || ''),
      plainLanguage: String(parsed.plainLanguage || ''),
      highYieldPearls: Array.isArray(parsed.highYieldPearls) ? parsed.highYieldPearls : [],
      commonTraps: Array.isArray(parsed.commonTraps) ? parsed.commonTraps : [],
      keyTerms: Array.isArray(parsed.keyTerms) ? parsed.keyTerms : [],
      conceptOutline: Array.isArray(parsed.conceptOutline) ? parsed.conceptOutline : [],
      missingTopics: Array.isArray(parsed.missingTopics) ? parsed.missingTopics : [],
      flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : [],
      hardQuiz: Array.isArray(parsed.hardQuiz) ? parsed.hardQuiz : [],
      knownCards: [],
      srsProgress: {},
      auditReport: { hadPHI: false, redactions: [], warnings: [], groundingStatus: 'Imported from LearnIT backup (.json)' }
    };
    await persistMaterial(imported);
    currentMaterialId = imported.id;
    navigate('upload');
    openBundleInStudio(imported, 'overview');
    $('#bundleWorkspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast(`Imported “${deckTitle}” (${imported.flashcards.length} cards)`);
  } catch (err) {
    toast(err.message || 'Could not import deck file.');
  }
}

// ---------------------------------------------------------------------------
// Ask Lumi Chat (5 Study Modes + Grounded Context Attachment)
// ---------------------------------------------------------------------------
function refreshLumiContextDropdown() {
  const select = $('#lumiContextSelect');
  if (!select) return;
  const prev = select.value;
  const opts = ['<option value="">No attached notes</option>'];
  if (currentBundle) {
    opts.push(`<option value="active-bundle">Active Deck: ${esc(currentDeckTitle)}</option>`);
  }
  savedMaterials.forEach((d) => {
    opts.push(`<option value="deck:${esc(d.id)}">Deck: ${esc(d.deckTitle || d.title)}</option>`);
  });
  GUIDES.forEach((g) => {
    opts.push(`<option value="guide:${esc(g.id)}">Guide: ${esc(g.title)}</option>`);
  });
  select.innerHTML = opts.join('');
  if ([...select.options].some((o) => o.value === prev)) select.value = prev;
}

function resolveAttachedContext() {
  const val = $('#lumiContextSelect')?.value || '';
  if (!val) return '';
  if (val === 'active-bundle' && currentBundle) {
    return `${currentBundle.deckTitle}\n\n${currentBundle.reviewer || ''}\n\n${(currentBundle.source || '').slice(0, 12000)}`;
  }
  if (val.startsWith('deck:')) {
    const id = val.slice(5);
    const d = savedMaterials.find((x) => x.id === id);
    if (d) return `${d.deckTitle}\n\n${d.reviewer || ''}\n\n${(d.source || '').slice(0, 12000)}`;
  }
  if (val.startsWith('guide:')) {
    const id = val.slice(6);
    const g = GUIDES.find((x) => x.id === id);
    if (g) return `${g.title}\nHigh-Yield: ${(g.highYield || []).join(' ')}\n${JSON.stringify(g.sections || {})}`;
  }
  return '';
}

function appendLumiMessage(role, content, metaNote = '') {
  const list = $('#lumiChatMessages');
  if (!list) return;
  const article = document.createElement('article');
  article.className = 'lumi-chat-message ' + (role === 'user' ? 'user' : 'assistant');

  if (role !== 'user') {
    const av = document.createElement('span');
    av.className = 'lumi-chat-avatar';
    av.innerHTML = '<img src="/lumi-face.svg" alt="">';
    article.append(av);
  }

  const bubble = document.createElement('div');
  bubble.className = 'lumi-chat-bubble';
  const speaker = document.createElement('div');
  speaker.className = 'lumi-chat-speaker';
  speaker.innerHTML = `<span>${role === 'user' ? 'You' : 'Lumi'}</span>${metaNote ? `<span class="tag neutral">${esc(metaNote)}</span>` : ''}`;

  const body = document.createElement('div');
  if (role === 'user') {
    body.className = 'lumi-chat-user-text';
    body.textContent = content;
  } else {
    body.className = 'rich-md';
    body.innerHTML = renderRichMarkdown(content);
  }

  bubble.append(speaker, body);

  if (role !== 'user') {
    const actions = document.createElement('div');
    actions.className = 'lumi-msg-actions';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'text-button';
    copyBtn.innerHTML = `${svgIcon('copy')} Copy`;
    copyBtn.onclick = () => {
      navigator.clipboard?.writeText(content);
      toast('Copied');
    };
    actions.append(copyBtn);
    bubble.append(actions);
  }

  article.append(bubble);
  list.append(article);
}

function renderLumiChat() {
  const list = $('#lumiChatMessages');
  if (!list) return;
  refreshLumiContextDropdown();
  const chosen = selectedFields();
  $('#lumiChatFieldContext').textContent = chosen.length ? chosen.join(', ') : 'All course tracks';
  list.replaceChildren();
  if (lumiChatMessages.length) {
    lumiChatMessages.forEach((m) => appendLumiMessage(m.role, m.content, m.meta || ''));
  } else {
    appendLumiMessage(
      'assistant',
      'Hi! I’m **Lumi**. Pick a study mode above, attach a deck or guide if you want, and ask me anything you’re working on.'
    );
  }
  list.scrollTop = list.scrollHeight;
}

async function submitLumiChat(e) {
  e.preventDefault();
  if (lumiChatBusy) return;
  const input = $('#lumiChatInput');
  const status = $('#lumiChatStatus');
  const sendBtn = $('#lumiChatSend');
  const text = input.value.trim();
  if (!text) return;

  lumiChatMessages.push({ role: 'user', content: text });
  lumiChatMessages = lumiChatMessages.slice(-40);
  setStore('learnit-lumi-chat', lumiChatMessages);
  renderLumiChat();
  input.value = '';
  status.textContent = 'Lumi is thinking…';
  lumiChatBusy = true;
  input.disabled = true;
  sendBtn.disabled = true;

  try {
    await ensureSecurityTicket();
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: searchFields(),
        mode: lumiMode,
        attachedContext: resolveAttachedContext(),
        messages: lumiChatMessages.slice(-18).map(({ role, content }) => ({ role, content }))
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Lumi could not reply right now.');

    const gAction = data.guardrailAction || {};
    let meta = '';
    if (gAction.intercepted) meta = 'STUDY BOUNDARY';
    else if (gAction.hadPHI) meta = 'PRIVACY MASKED';

    lumiChatMessages.push({ role: 'assistant', content: data.text, meta });
    lumiChatMessages = lumiChatMessages.slice(-40);
    setStore('learnit-lumi-chat', lumiChatMessages);
    renderLumiChat();

    if (gAction.hadPHI) {
      status.textContent = 'Personal identifiers were masked automatically.';
    } else if ((gAction.warnings || []).length) {
      status.textContent = gAction.warnings.join(' ');
    } else {
      status.textContent = '';
    }
  } catch (err) {
    status.textContent = err.message || 'Could not reach Lumi right now.';
  } finally {
    lumiChatBusy = false;
    input.disabled = false;
    sendBtn.disabled = false;
    input.focus();
  }
}

// ---------------------------------------------------------------------------
// Standalone AI Quiz / Flashcards from Built-In Guides
// ---------------------------------------------------------------------------
async function createStandaloneTool(kind, source, title, returnPage = 'study') {
  toolReturnPage = returnPage;
  toolSource = source;
  toolTitle = title;
  navigate('tools');
  const box = $('#toolContent');

  if (kind === 'quiz') {
    box.innerHTML = `<p class="eyebrow">LUMI · BOARD-STYLE QUIZ</p><h1>${esc(title)}</h1><div class="panel"><p>Authoring 6 exam-level questions with distractor rationales…</p></div>`;
    try {
      await ensureSecurityTicket();
      const res = await fetch('/api/ai/tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'quiz', fields: searchFields(), sourceText: source, title, count: 6, examStyle: 'board' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate quiz.');
      toolQuizItems = data.hardQuiz || [];
      renderStandaloneQuiz();
    } catch (err) {
      box.innerHTML = `<p class="eyebrow">LUMI · QUIZ</p><h1>${esc(title)}</h1><div class="panel"><p>${esc(err.message)}</p><button type="button" class="secondary" id="toolBackBtn">Go back</button></div>`;
      $('#toolBackBtn').onclick = () => navigate(toolReturnPage);
    }
    return;
  }

  box.innerHTML = `<p class="eyebrow">LUMI · FLASHCARDS</p><h1>${esc(title)}</h1><div class="panel"><p>Generating 10 active-recall flashcards with hints…</p></div>`;
  try {
    await ensureSecurityTicket();
    const res = await fetch('/api/ai/tool', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'cards', fields: searchFields(), sourceText: source, title, count: 10, examStyle: 'board' })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not generate flashcards.');
    toolCards = data.flashcards || [];
    toolCardIdx = 0;
    renderStandaloneCards();
  } catch (err) {
    box.innerHTML = `<p class="eyebrow">LUMI · FLASHCARDS</p><h1>${esc(title)}</h1><div class="panel"><p>${esc(err.message)}</p><button type="button" class="secondary" id="toolBackBtn">Go back</button></div>`;
    $('#toolBackBtn').onclick = () => navigate(toolReturnPage);
  }
}

function renderStandaloneQuiz() {
  const box = $('#toolContent');
  const letters = ['A', 'B', 'C', 'D'];
  box.innerHTML = `
    <p class="eyebrow">LUMI · PRACTICE QUIZ</p>
    <h1>${esc(toolTitle)}</h1>
    <form id="standaloneQuizForm" style="display:grid;gap:14px;">
      ${toolQuizItems
        .map(
          (q, i) => `
        <fieldset class="panel" style="border:1px solid var(--line);">
          <legend style="font-weight:700;padding:0 6px;">Question ${i + 1} · ${esc(q.bloomLevel || 'Apply')}</legend>
          ${q.vignette ? `<div class="exam-vignette">${esc(q.vignette)}</div>` : ''}
          <p class="exam-stem">${esc(q.question)}</p>
          <div style="display:grid;gap:7px;">
            ${q.options.map((o, j) => `<label class="check-row"><input type="radio" name="tq-${i}" value="${j}"><span><b>${letters[j]}.</b> ${esc(o)}</span></label>`).join('')}
          </div>
          <div class="rationale-panel" data-tq-ans="${i}" hidden></div>
        </fieldset>`
        )
        .join('')}
      <div class="output-actions">
        <button type="submit" class="primary">Check Answers</button>
        <button type="button" class="secondary" id="retryStandaloneQuiz">Reset</button>
      </div>
      <p id="standaloneScore" class="hint" style="font-weight:700;color:var(--brand-ink);"></p>
    </form>`;

  $('#standaloneQuizForm').onsubmit = (e) => {
    e.preventDefault();
    let score = 0;
    toolQuizItems.forEach((q, i) => {
      const chosen = $(`input[name="tq-${i}"]:checked`);
      const ok = chosen && Number(chosen.value) === Number(q.answer);
      if (ok) score += 1;
      const ans = $(`[data-tq-ans="${i}"]`);
      ans.hidden = false;
      ans.innerHTML = `<b>${ok ? '✓ Correct' : '✕ Review'} — Answer ${letters[q.answer]}:</b> ${esc(q.explanation)}`;
    });
    $('#standaloneScore').textContent = `Score: ${score} of ${toolQuizItems.length} (${Math.round((score / toolQuizItems.length) * 100)}%)`;
  };
  $('#retryStandaloneQuiz').onclick = renderStandaloneQuiz;
}

function renderStandaloneCards() {
  const box = $('#toolContent');
  const c = toolCards[toolCardIdx];
  if (!c) return;
  box.innerHTML = `
    <p class="eyebrow">LUMI · QUICK FLASHCARDS (${toolCardIdx + 1} / ${toolCards.length})</p>
    <h1>${esc(toolTitle)}</h1>
    <div class="flashcard-stage">
      <div class="fc-meta-row"><span class="tag">${esc(c.tag || 'Concept')}</span><span class="tag neutral">${esc(c.difficulty || 'board')}</span></div>
      <p class="fc-question">${esc(c.front)}</p>
      <div id="scAns" class="fc-answer-box" hidden>${esc(c.back)}</div>
      <div class="fc-nav-row">
        <button type="button" class="secondary" id="scPrev">← Prev</button>
        <button type="button" class="primary" id="scReveal">Show Answer</button>
        <button type="button" class="secondary" id="scNext">Next →</button>
      </div>
    </div>`;
  $('#scReveal').onclick = () => ($('#scAns').hidden = false);
  $('#scPrev').onclick = () => {
    toolCardIdx = (toolCardIdx - 1 + toolCards.length) % toolCards.length;
    renderStandaloneCards();
  };
  $('#scNext').onclick = () => {
    toolCardIdx = (toolCardIdx + 1) % toolCards.length;
    renderStandaloneCards();
  };
}

// ---------------------------------------------------------------------------
// My Decks, History & Persistence (IndexedDB + Supabase RLS Sync)
// ---------------------------------------------------------------------------
function openMaterialDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('IndexedDB unavailable in this browser.'));
    const req = indexedDB.open('learnit-study-materials', 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains('materials')) {
        req.result.createObjectStore('materials', { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Could not open local deck store.'));
  });
}

async function readLocalMaterials() {
  const db = await openMaterialDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction('materials', 'readonly').objectStore('materials').getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function writeLocalMaterial(item) {
  const db = await openMaterialDB();
  await new Promise((resolve, reject) => {
    const tx = db.transaction('materials', 'readwrite');
    tx.objectStore('materials').put(item);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error || new Error('Failed to save deck locally.'));
  });
}

function libraryUserId() {
  return hasActiveAuthSession() ? String(authSession.user?.id || '') : '';
}

function isCompleteDeck(item) {
  return Boolean(item && item.id && String(item.reviewer || '').trim() && Array.isArray(item.flashcards) && item.flashcards.length);
}

function cloudDeckToLocal(row) {
  const meta = row.bundle_meta || {};
  return {
    id: String(row.id),
    ownerId: String(row.user_id),
    title: row.title || 'Uploaded study material',
    deckTitle: row.deck_title || row.title || 'Untitled deck',
    field: row.field || 'Pre-Med Core',
    savedAt: row.saved_at || new Date().toISOString(),
    source: row.source || '',
    reviewer: row.reviewer || '',
    plainLanguage: row.plain_language || '',
    missingTopics: row.missing_topics || [],
    flashcards: row.flashcards || [],
    hardQuiz: row.hard_quiz || [],
    knownCards: row.known_cards || [],
    srsProgress: row.srs_progress || {},
    examStyle: meta.examStyle || 'undergrad',
    highYieldPearls: meta.highYieldPearls || [],
    commonTraps: meta.commonTraps || [],
    keyTerms: meta.keyTerms || [],
    conceptOutline: meta.conceptOutline || [],
    auditReport: meta.auditReport || {}
  };
}

function localDeckToCloud(item, includeExtended = true) {
  const base = {
    id: String(item.id),
    user_id: libraryUserId(),
    title: item.title || 'Uploaded study material',
    deck_title: item.deckTitle || item.title || 'Untitled deck',
    field: item.field || 'Pre-Med Core',
    saved_at: item.savedAt || new Date().toISOString(),
    source: item.source || '',
    reviewer: item.reviewer || '',
    plain_language: item.plainLanguage || '',
    missing_topics: item.missingTopics || [],
    flashcards: item.flashcards || [],
    hard_quiz: item.hardQuiz || [],
    known_cards: item.knownCards || []
  };
  if (includeExtended) {
    base.srs_progress = item.srsProgress || {};
    base.bundle_meta = {
      examStyle: item.examStyle || 'undergrad',
      highYieldPearls: item.highYieldPearls || [],
      commonTraps: item.commonTraps || [],
      keyTerms: item.keyTerms || [],
      conceptOutline: item.conceptOutline || [],
      auditReport: item.auditReport || {}
    };
  }
  return base;
}

async function deckRest(path, { method = 'GET', body = null, prefer = 'return=minimal' } = {}) {
  if (!authConfig.authConfigured || !authSession?.access_token) throw new Error('Sign in to sync your cloud deck library.');
  const headers = { apikey: authConfig.supabaseAnonKey, Authorization: 'Bearer ' + authSession.access_token, Accept: 'application/json' };
  if (body) {
    headers['Content-Type'] = 'application/json';
    headers.Prefer = prefer;
  }
  const res = await fetch(authConfig.supabaseUrl.replace(/\/$/, '') + '/rest/v1/learnit_decks' + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const raw = await res.text();
  let data = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {}
  if (!res.ok) throw new Error(data?.message || data?.hint || raw || 'Cloud deck sync error.');
  return data;
}

async function upsertCloudDeck(item) {
  try {
    return await deckRest('?on_conflict=id', { method: 'POST', body: localDeckToCloud(item, true), prefer: 'resolution=merge-duplicates,return=representation' });
  } catch (err) {
    // Graceful fallback if user's Supabase DB still uses v1 SQL columns without bundle_meta / srs_progress
    if (/column|bundle_meta|srs_progress/i.test(err.message)) {
      return deckRest('?on_conflict=id', { method: 'POST', body: localDeckToCloud(item, false), prefer: 'resolution=merge-duplicates,return=representation' });
    }
    throw err;
  }
}

function setLibraryStatus(msg) {
  const el = $('#deckLibraryStatus');
  if (el) el.textContent = msg;
}

async function loadSavedMaterials() {
  const userId = libraryUserId();
  let local = [];
  try {
    const all = await readLocalMaterials();
    local = all.filter((item) => isCompleteDeck(item) && (userId ? item.ownerId === userId : !item.ownerId));
  } catch (err) {
    setLibraryStatus('Local deck storage unavailable: ' + err.message);
  }

  if (userId) {
    try {
      const rows = await deckRest('?select=*&user_id=eq.' + encodeURIComponent(userId) + '&order=saved_at.desc');
      const remote = Array.isArray(rows) ? rows.map(cloudDeckToLocal).filter(isCompleteDeck) : [];
      const remoteIds = new Set(remote.map((r) => r.id));
      for (const item of local.filter((l) => !remoteIds.has(l.id))) {
        try {
          await upsertCloudDeck(item);
          remote.unshift(item);
        } catch {}
      }
      savedMaterials = [...new Map([...remote, ...local].map((i) => [i.id, i])).values()].sort((a, b) =>
        String(b.savedAt).localeCompare(String(a.savedAt))
      );
      for (const item of remote) {
        try {
          await writeLocalMaterial(item);
        } catch {}
      }
      setLibraryStatus('Personal Pre-Med deck library synced to your Supabase account.');
    } catch (err) {
      savedMaterials = local;
      setLibraryStatus('Showing device-saved decks (cloud sync unavailable: ' + err.message + ')');
    }
  } else {
    savedMaterials = local;
    setLibraryStatus('Guest decks are stored locally in this browser. Sign in to sync across devices.');
  }

  renderDecks();
  updateDashboardStats();
  refreshLumiContextDropdown();
}

async function persistMaterial(item) {
  await writeLocalMaterial(item);
  if (item.ownerId) {
    try {
      await upsertCloudDeck(item);
    } catch (err) {
      setLibraryStatus('Saved on this device; cloud sync will retry later (' + err.message + ')');
    }
  }
  savedMaterials = [item, ...savedMaterials.filter((d) => d.id !== item.id)].sort((a, b) =>
    String(b.savedAt).localeCompare(String(a.savedAt))
  );
  renderDecks();
  updateDashboardStats();
  refreshLumiContextDropdown();
}

async function persistDeckProgress() {
  const item = savedMaterials.find((d) => d.id === currentMaterialId);
  if (!item) return;
  item.srsProgress = { ...srsMap };
  item.knownCards = [...(currentBundle.knownCards || [])];
  try {
    await writeLocalMaterial(item);
  } catch {}
  if (item.ownerId) {
    try {
      await deckRest('?id=eq.' + encodeURIComponent(item.id) + '&user_id=eq.' + encodeURIComponent(item.ownerId), {
        method: 'PATCH',
        body: { known_cards: item.knownCards, srs_progress: item.srsProgress }
      });
    } catch {
      try {
        await deckRest('?id=eq.' + encodeURIComponent(item.id) + '&user_id=eq.' + encodeURIComponent(item.ownerId), {
          method: 'PATCH',
          body: { known_cards: item.knownCards }
        });
      } catch {}
    }
  }
  renderDecks();
}

async function deleteSavedMaterial(id) {
  const item = savedMaterials.find((d) => d.id === id);
  if (!item) return;
  try {
    if (item.ownerId) {
      await deckRest('?id=eq.' + encodeURIComponent(id) + '&user_id=eq.' + encodeURIComponent(item.ownerId), { method: 'DELETE' });
    }
    const db = await openMaterialDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('materials', 'readwrite');
      tx.objectStore('materials').delete(id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    savedMaterials = savedMaterials.filter((d) => d.id !== id);
    renderDecks();
    updateDashboardStats();
    refreshLumiContextDropdown();
    toast('Deck removed from library');
  } catch (err) {
    toast('Could not delete deck: ' + err.message);
  }
}

function renderDecks() {
  const box = $('#deckGrid');
  if (!box) return;
  const q = ($('#deckSearchInput')?.value || '').trim().toLowerCase();
  const sortMode = $('#deckSortSelect')?.value || 'recent';
  const now = Date.now();

  let list = savedMaterials.filter((d) => !q || `${d.deckTitle} ${d.title} ${d.field}`.toLowerCase().includes(q));

  const deckMetrics = (d) => {
    const cards = d.flashcards || [];
    const srs = d.srsProgress || {};
    const legacy = new Set(d.knownCards || []);
    let due = 0;
    let known = 0;
    cards.forEach((c) => {
      const st = srs[c.front];
      if (st) {
        if (!st.dueAt || st.dueAt <= now) due += 1;
        if (st.reps >= 1) known += 1;
      } else {
        if (!legacy.has(c.front)) due += 1;
        else known += 1;
      }
    });
    return { total: cards.length, due, known, pct: cards.length ? Math.round((known / cards.length) * 100) : 0 };
  };

  if (sortMode === 'due') list.sort((a, b) => deckMetrics(b).due - deckMetrics(a).due);
  else if (sortMode === 'mastery-asc') list.sort((a, b) => deckMetrics(a).pct - deckMetrics(b).pct);
  else list.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));

  if ($('#deckCount')) {
    $('#deckCount').textContent = `${savedMaterials.length} ${savedMaterials.length === 1 ? 'deck' : 'decks'} · ${libraryUserId() ? 'cloud synced' : 'this device'}`;
  }

  if (!list.length) {
    box.innerHTML = `
      <div class="deck-empty">
        <p class="eyebrow">GET STARTED</p>
        <h2>${savedMaterials.length ? 'No decks match your filter.' : 'Your deck library is empty.'}</h2>
        <p>Upload a lecture file or paste notes to build your first deck, or try the sample deck.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
          <a class="primary" href="#upload">Upload Notes</a>
          <button type="button" class="secondary" id="deckEmptySampleBtn">Try Sample Deck</button>
        </div>
      </div>`;
    $('#deckEmptySampleBtn')?.addEventListener('click', loadSampleBundle);
    return;
  }

  box.innerHTML = list
    .map((d, idx) => {
      const m = deckMetrics(d);
      const dateStr = d.savedAt ? new Date(d.savedAt).toLocaleDateString() : 'Recently saved';
      return `
      <article class="deck-card">
        <div class="deck-cover deck-cover-${idx % 4}">
          <span class="deck-kicker">${esc(d.field || 'PRE-MED CORE')}</span>
          <h2>${esc(d.deckTitle || d.title)}</h2>
          <span class="deck-cover-bottom">${m.total} CARDS · ${(d.hardQuiz || []).length} MCQs · ${m.due} DUE</span>
        </div>
        <div class="deck-card-body">
          <div class="deck-card-meta"><span><b>${m.pct}%</b> reviewed</span><time>${esc(dateStr)}</time></div>
          <div class="deck-progress"><span style="width:${m.pct}%"></span></div>
          <div class="deck-actions">
            <button type="button" class="primary" data-deck-open="${esc(d.id)}" data-deck-tab="cards">Study Cards</button>
            <button type="button" class="secondary" data-deck-open="${esc(d.id)}" data-deck-tab="quiz">Exam Quiz</button>
            <button type="button" class="text-button" data-deck-open="${esc(d.id)}" data-deck-tab="reviewer">Reviewer</button>
            <button type="button" class="text-button" data-deck-zip="${esc(d.id)}">${svgIcon('download')} Download (.zip)</button>
            <button type="button" class="text-button" data-deck-anki="${esc(d.id)}">Anki (.tsv)</button>
            <button type="button" class="text-button" style="color:var(--danger);justify-self:end;" data-delete-material="${esc(d.id)}">Delete</button>
          </div>
        </div>
      </article>`;
    })
    .join('');
}

function historyStorageKey() {
  return libraryUserId() ? 'ms-history-user-' + libraryUserId() : 'ms-history-guest';
}
function loadHistoryScope() {
  history = getStore(historyStorageKey(), []);
  if (!Array.isArray(history)) history = [];
}
function addHistory(item) {
  history = [item, ...history.filter((h) => h.id !== item.id)].slice(0, 30);
  setStore(historyStorageKey(), history);
}
function renderHistory() {
  const box = $('#historyList');
  if (!box) return;
  box.innerHTML = history.length
    ? history
        .map(
          (h, i) => `
      <div class="history-item">
        <div><b>${esc(h.title)}</b><small>${esc(h.field || 'Pre-Med')} · ${esc(h.date || 'Recently opened')}</small></div>
        <button type="button" class="secondary" data-history="${i}">Open Guide</button>
      </div>`
        )
        .join('')
    : '<div class="empty">No recently opened guides yet. Open any high-yield guide from Home or Library.</div>';
}

// ---------------------------------------------------------------------------
// Lab Values Drawer, Pomodoro Timer & Quick Command Search (Ctrl+K)
// ---------------------------------------------------------------------------
function renderLabValues(filter = '') {
  const q = filter.trim().toLowerCase();
  const body = $('#labValuesBody');
  if (!body) return;
  const html = LAB_VALUES.map((cat) => {
    const items = cat.items.filter((i) => !q || `${cat.category} ${i.test} ${i.range} ${i.note}`.toLowerCase().includes(q));
    if (!items.length) return '';
    return `
      <section class="lab-cat">
        <h3>${esc(cat.category)}</h3>
        <table class="lab-table">
          <tbody>
            ${items
              .map((i) => `<tr><td>${esc(i.test)}<span class="lab-note">${esc(i.note)}</span></td><td>${esc(i.range)}</td></tr>`)
              .join('')}
          </tbody>
        </table>
      </section>`;
  })
    .filter(Boolean)
    .join('');
  body.innerHTML = html || '<div class="empty">No lab tests match that search.</div>';
}

function openLabDrawer() {
  const drawer = $('#labDrawer');
  if (!drawer) return;
  drawer.hidden = false;
  renderLabValues($('#labSearchInput')?.value || '');
  $('#labSearchInput')?.focus();
}
function closeLabDrawer() {
  const drawer = $('#labDrawer');
  if (drawer) drawer.hidden = true;
}

function renderPomo() {
  if ($('#pomoTime')) $('#pomoTime').textContent = formatSec(pomoRemaining);
  $('#pomoPill')?.classList.toggle('running', pomoRunning);
}
function togglePomo() {
  if (pomoRunning) {
    clearInterval(pomoHandle);
    pomoRunning = false;
  } else {
    pomoRunning = true;
    pomoHandle = setInterval(() => {
      pomoRemaining -= 1;
      if (pomoRemaining <= 0) {
        clearInterval(pomoHandle);
        pomoRunning = false;
        pomoRemaining = pomoTotalSeconds;
        toast('Study sprint complete — take a 5-minute break.');
      }
      renderPomo();
    }, 1000);
  }
  renderPomo();
}
function resetOrCyclePomo() {
  clearInterval(pomoHandle);
  pomoRunning = false;
  pomoTotalSeconds = pomoTotalSeconds === 25 * 60 ? 50 * 60 : 25 * 60;
  pomoRemaining = pomoTotalSeconds;
  renderPomo();
  toast(`Focus timer set to ${pomoTotalSeconds / 60} min`);
}

function renderCommandResults(rawQuery = '') {
  const q = rawQuery.trim().toLowerCase();
  const items = [];

  if (q.length >= 2) {
    items.push({
      type: 'search',
      label: `Search library for “${rawQuery.trim()}”`,
      sub: 'Textbooks, journals, and compounds',
      value: rawQuery.trim()
    });
  }

  GUIDES.filter((g) => !q || `${g.title} ${g.field} ${g.keywords}`.toLowerCase().includes(q))
    .slice(0, 6)
    .forEach((g) => items.push({ type: 'guide', label: g.title, sub: `${g.field} · Study Guide`, value: g.id }));

  savedMaterials
    .filter((d) => !q || `${d.deckTitle} ${d.field}`.toLowerCase().includes(q))
    .slice(0, 4)
    .forEach((d) => items.push({ type: 'deck', label: d.deckTitle || d.title, sub: `Saved Study Deck · ${(d.flashcards || []).length} cards`, value: d.id }));

  if (q.length >= 2) {
    Object.entries(GLOSSARY)
      .filter(([k, v]) => k.includes(q) || v.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach(([k, v]) => items.push({ type: 'glossary', label: k, sub: v, value: k }));
  }

  $('#cmdResults').innerHTML = items.length
    ? items
        .map(
          (it, idx) => `
      <button type="button" class="cmd-item" data-cmd-idx="${idx}">
        <div><b>${esc(it.label)}</b><small>${esc(it.sub)}</small></div>
        <span class="tag neutral">${esc(it.type)}</span>
      </button>`
        )
        .join('')
    : '<div class="empty">Type any pre-med concept, drug, lab test, or deck name…</div>';

  $('#cmdResults')._items = items;
}

// ---------------------------------------------------------------------------
// Auth, Security & Turnstile Flow (Backwards Compatible)
// ---------------------------------------------------------------------------
const LEGAL_CONSENT_VERSION = '2026-12-04';
function hasLegalConsent() {
  return localStorage.getItem('learnit-legal-consent') === LEGAL_CONSENT_VERSION;
}
function saveLegalConsent() {
  localStorage.setItem('learnit-legal-consent', LEGAL_CONSENT_VERSION);
}
function requireLegalConsent(input, status) {
  if (input?.checked) return true;
  if (status) status.textContent = 'Please agree to the Terms & Conditions and Privacy Policy first.';
  input?.focus();
  return false;
}
function hasActiveAuthSession() {
  return Boolean(authSession?.access_token && (!authSession.expires_at || authSession.expires_at > Date.now()));
}

async function initializeTurnstile() {
  const status = $('#turnstileStatus');
  if (!securityConfig.turnstileConfigured) {
    if (status) {
      status.textContent = securityConfig.turnstileSetupPending
        ? 'Cloudflare Turnstile is partly configured. Add both keys in your server environment.'
        : '';
    }
    return;
  }
  status.textContent = 'Loading Cloudflare security check…';
  try {
    if (!window.turnstile) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true;
        s.defer = true;
        s.onload = resolve;
        s.onerror = () => reject(new Error('Could not load Cloudflare security check.'));
        document.head.appendChild(s);
      });
    }
    turnstileWidgetId = window.turnstile.render('#loginTurnstile', {
      sitekey: securityConfig.turnstileSiteKey,
      action: 'learnit_access',
      callback(token) {
        turnstileToken = token;
        status.textContent = 'Security check complete.';
      },
      'expired-callback'() {
        turnstileToken = '';
        status.textContent = 'Security check expired. Complete it again.';
      }
    });
    status.textContent = 'Complete the Cloudflare check to continue.';
  } catch (err) {
    status.textContent = err.message;
  }
}

async function ensureSecurityTicket() {
  if (securityConfig.turnstileSetupPending) throw new Error('Cloudflare verification needs both keys configured.');
  if (!securityConfig.turnstileConfigured) return true;
  if (securityTicketRequest) return securityTicketRequest;
  securityTicketRequest = (async () => {
    const cur = await fetch('/api/security/status');
    const curData = await cur.json().catch(() => ({}));
    if (cur.ok && curData.verified) return true;
    if (!hasLegalConsent()) {
      if (hasActiveAuthSession() || guestAccess) {
        securityRefreshOnly = true;
        securityResumeGuest = guestAccess && !hasActiveAuthSession();
        showLoginGate();
      }
      throw new Error('Please accept Terms & Conditions first.');
    }
    let token = turnstileToken;
    if (!token && window.turnstile && turnstileWidgetId !== null) {
      try {
        token = window.turnstile.getResponse(turnstileWidgetId);
      } catch {}
    }
    if (!token) {
      if (hasActiveAuthSession() || guestAccess) {
        securityRefreshOnly = true;
        securityResumeGuest = guestAccess && !hasActiveAuthSession();
        showLoginGate();
      }
      throw new Error('Complete the Cloudflare security check before continuing.');
    }
    const res = await fetch('/api/security/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, accepted: true })
    });
    const data = await res.json().catch(() => ({}));
    turnstileToken = '';
    if (window.turnstile && turnstileWidgetId !== null) {
      try {
        window.turnstile.reset(turnstileWidgetId);
      } catch {}
    }
    if (!res.ok || !data.verified) throw new Error(data.error || 'Verification failed.');
    return true;
  })();
  try {
    return await securityTicketRequest;
  } finally {
    securityTicketRequest = null;
  }
}

function saveAuthSession(data) {
  if (!data?.access_token) return false;
  authSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + Number(data.expires_in || 3600) * 1000,
    user: data.user || authSession?.user || null
  };
  setStore('learnit-auth', authSession);
  return true;
}

async function supabaseSessionAction(action, refreshToken = '', accessToken = '') {
  const res = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, refreshToken, accessToken })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.msg || data.message || data.error || 'Account request failed.');
  return data;
}

function updateLoginGate() {
  const ready = Boolean(authConfig.authConfigured);
  const refreshOnly = securityRefreshOnly && (hasActiveAuthSession() || securityResumeGuest);
  $('#loginTitle').textContent = refreshOnly ? 'Quick Security Renewal' : accountMode === 'signup' ? 'Create LearnIT Account' : 'Sign in to LearnIT';
  $('#loginSubmit').textContent = accountMode === 'signup' ? 'Create account' : 'Sign in';
  $('#loginToggle').textContent = ready
    ? accountMode === 'signup'
      ? 'Already have an account? Sign in'
      : 'New to LearnIT? Create account'
    : 'Email accounts not configured yet';
  $('#loginSubmit').disabled = !ready;
  $('#loginToggle').disabled = !ready;
  $('#loginContinue').hidden = !refreshOnly;
  $('#loginGuest').hidden = hasActiveAuthSession() || refreshOnly;
  $$('[data-oauth-provider]').forEach((b) => (b.disabled = !ready || !socialAuthClient));
  if (!ready) {
    $('#loginStatus').textContent = 'Check the consent box above and continue as Guest.';
  } else if ($('#loginStatus').dataset.setup === 'true') {
    $('#loginStatus').textContent = '';
    $('#loginStatus').dataset.setup = 'false';
  }
}

function updateAccountUI() {
  const signedIn = hasActiveAuthSession();
  const guest = guestAccess && !signedIn;
  $('#accountLabel').textContent = signedIn ? 'Account' : guest ? 'Guest' : 'Sign in';
  $('#accountTitle').textContent = signedIn ? 'Signed In' : guest ? 'Guest Preview' : accountMode === 'signup' ? 'Create Account' : 'Sign In';
  $('#accountInfo').textContent = signedIn
    ? `Signed in as ${authSession.user?.email || 'your account'}. Decks sync privately via Supabase RLS.`
    : 'You are in Guest Preview. Decks stay saved in this browser. Configure Supabase to sync across devices.';
  $('#accountEmail').hidden = signedIn;
  $('#accountPassword').hidden = signedIn;
  $('#accountForm label[for="accountEmail"]').hidden = signedIn;
  $('#accountForm label[for="accountPassword"]').hidden = signedIn;
  $('#accountSubmit').hidden = signedIn;
  $('#toggleAccountMode').hidden = signedIn;
  $('#accountSubmit').disabled = !authConfig.authConfigured;
  $('#toggleAccountMode').disabled = !authConfig.authConfigured;
  $('#accountLegalConsent').hidden = signedIn;
  $('#accountTerms').required = !signedIn;
  $('#signOutBtn').hidden = !signedIn && !guest;
  $('#signOutBtn').textContent = guest ? 'Return to Login Screen' : 'Sign out';
  $$('#accountForm [data-oauth-provider]').forEach((b) => {
    b.hidden = signedIn;
    b.disabled = !authConfig.authConfigured || !socialAuthClient;
  });
  updateLoginGate();
}

function showLoginGate() {
  $('#welcomeDialog')?.open && $('#welcomeDialog').close();
  $('#accountDialog')?.open && $('#accountDialog').close();
  guestAccess = false;
  delSession('learnit-guest');
  document.body.classList.remove('authenticated');
  $('#loginGate').hidden = false;
  updateLoginGate();
}

async function enterAuthenticatedApp() {
  if (!hasActiveAuthSession() && !guestAccess) {
    showLoginGate();
    return;
  }
  document.body.classList.add('authenticated');
  $('#loginGate').hidden = true;
  loadHistoryScope();
  updateAccountUI();
  renderLibrary();
  renderHistory();
  if (!prefs) {
    $('#welcomeFields').innerHTML = fieldsMarkup(['Pre-Med Core']);
    $('#settingsFields').innerHTML = fieldsMarkup(['Pre-Med Core']);
    $('#welcomeDialog').showModal();
  } else {
    applyTheme(prefs.theme);
  }
  renderHome();
  await loadSavedMaterials();
}

async function initializeApp() {
  applyTheme(prefs?.theme || 'light');
  renderPomo();

  try {
    const [cfgRes, stRes] = await Promise.all([fetch('/api/config'), fetch('/api/status')]);
    if (cfgRes.ok) {
      authConfig = await cfgRes.json();
      securityConfig = {
        turnstileConfigured: Boolean(authConfig.turnstileConfigured),
        turnstileSetupPending: Boolean(authConfig.turnstileSetupPending),
        turnstileSiteKey: authConfig.turnstileSiteKey || ''
      };
    }
    if (stRes.ok) aiStatus = await stRes.json();
  } catch {}

  await initializeTurnstile();

  if (authConfig.authConfigured && window.supabase?.createClient) {
    try {
      socialAuthClient = window.supabase.createClient(authConfig.supabaseUrl, authConfig.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      socialAuthClient.auth.onAuthStateChange((event, session) => {
        if (session?.access_token) {
          saveAuthSession(session);
          guestAccess = false;
          delSession('learnit-guest');
          if (!document.body.classList.contains('authenticated')) enterAuthenticatedApp();
        } else if (event === 'SIGNED_OUT') {
          authSession = null;
          localStorage.removeItem('learnit-auth');
        }
      });
      const { data } = await socialAuthClient.auth.getSession();
      if (data?.session?.access_token) saveAuthSession(data.session);
    } catch {}
  }

  if (authSession?.expires_at && authSession.expires_at < Date.now() + 60000 && authSession?.refresh_token) {
    try {
      const refreshed = await supabaseSessionAction('refresh', authSession.refresh_token);
      saveAuthSession(refreshed);
    } catch {
      authSession = null;
      localStorage.removeItem('learnit-auth');
    }
  }

  updateAccountUI();
  const hasSaved = (authConfig.authConfigured && hasActiveAuthSession()) || guestAccess;
  if (hasSaved) {
    let valid = !securityConfig.turnstileConfigured && !securityConfig.turnstileSetupPending;
    if (securityConfig.turnstileConfigured) {
      try {
        const r = await fetch('/api/security/status');
        const d = await r.json();
        valid = r.ok && d.verified;
      } catch {}
    }
    if (valid) await enterAuthenticatedApp();
    else {
      securityRefreshOnly = true;
      securityResumeGuest = guestAccess && !hasActiveAuthSession();
      showLoginGate();
    }
  } else {
    showLoginGate();
  }
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------
function setMobileNavOpen(open) {
  const mobile = window.matchMedia('(max-width: 860px)').matches;
  const shouldOpen = Boolean(open && mobile);
  document.body.classList.toggle('mobile-nav-open', shouldOpen);
  $('#mobileMenuToggle')?.setAttribute('aria-expanded', String(shouldOpen));
  if ($('#mobileNavBackdrop')) $('#mobileNavBackdrop').hidden = !shouldOpen;
}

function navigate(page) {
  if (!hasActiveAuthSession() && !guestAccess) {
    showLoginGate();
    return;
  }
  setMobileNavOpen(false);
  hideGlossaryPopover();
  const id = String(page || 'home').split('/')[0] || 'home';
  $$('.page').forEach((p) => p.classList.toggle('active', p.id === id));
  $$('[data-nav]').forEach((a) => a.classList.toggle('selected', a.dataset.nav === id));
  if (id === 'home') renderHome();
  if (id === 'subjects') renderLibrary();
  if (id === 'decks') renderDecks();
  if (id === 'history') renderHistory();
  if (id === 'chat') renderLumiChat();
  window.scrollTo(0, 0);
}

// ---------------------------------------------------------------------------
// Bookmarks Helper
// ---------------------------------------------------------------------------
function toggleBookmark(entry) {
  const idx = bookmarks.findIndex((b) => (entry.id && b.id === entry.id) || (entry.url && b.url === entry.url));
  if (idx >= 0) {
    bookmarks.splice(idx, 1);
    toast('Removed from Reading List');
  } else {
    bookmarks.unshift(entry);
    bookmarks = bookmarks.slice(0, 60);
    toast('Saved to Reading List');
  }
  setStore('learnit-bookmarks', bookmarks);
  updateDashboardStats();
  if ($('#subjects').classList.contains('active')) renderLibrary();
  if (!$('#researchSection').hidden) renderResultCards();
}

// ---------------------------------------------------------------------------
// Event Wiring
// ---------------------------------------------------------------------------
$('#searchForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  navigate('home');
  runSearch($('#searchInput').value);
});
$('#clearSearchBtn')?.addEventListener('click', () => {
  $('#searchInput').value = '';
  runSearch('');
});

$('#homeLoadSampleBtn')?.addEventListener('click', loadSampleBundle);
$('#studioSampleBtn')?.addEventListener('click', loadSampleBundle);

$('#dashChangeTracks')?.addEventListener('click', () => {
  $('#settingsFields').innerHTML = fieldsMarkup(selectedFields());
  $('#settingsExploring').checked = Boolean(prefs?.exploring);
  const t = prefs?.theme === 'dark' ? 'black' : prefs?.theme || 'light';
  $$('input[name="settingTheme"]').forEach((r) => (r.checked = r.value === t));
  $('#settingsDialog').showModal();
});

// Input Mode Tabs (Upload vs Paste)
$$('[data-input-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.inputMode;
    $$('[data-input-mode]').forEach((b) => b.classList.toggle('active', b === btn));
    $('#fileInputPane').hidden = mode !== 'file';
    $('#pasteInputPane').hidden = mode !== 'paste';
  });
});

// Drag & Drop File Upload
const dropzone = $('#dropzone');
if (dropzone) {
  ['dragenter', 'dragover'].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
    })
  );
  dropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileUpload(file);
  });
}
$('#fileInput')?.addEventListener('change', (e) => handleFileUpload(e.target.files?.[0]));
$('#pageRangeStart')?.addEventListener('input', updatePageRangeInfo);
$('#pageRangeEnd')?.addEventListener('input', updatePageRangeInfo);
$('#pageRangeResetBtn')?.addEventListener('click', () => {
  if (!extractedPages.length) return;
  if ($('#pageRangeStart')) $('#pageRangeStart').value = '1';
  if ($('#pageRangeEnd')) $('#pageRangeEnd').value = String(extractedPages.length);
  updatePageRangeInfo();
});
$('#usePastedNotesBtn')?.addEventListener('click', handlePastedNotes);
$('#makeReviewer')?.addEventListener('click', generateStudyBundle);
$('#removeFile')?.addEventListener('click', () => {
  uploadedText = '';
  extractedPages = [];
  currentFile = '';
  currentDeckTitle = '';
  currentBundle = null;
  currentMaterialId = '';
  $('#fileInput').value = '';
  $('#pasteNotesInput').value = '';
  $('#fileActions').hidden = true;
  if ($('#pageRangeWrap')) $('#pageRangeWrap').hidden = true;
  $('#bundleWorkspace').hidden = true;
  $('#bundlePipeline').hidden = true;
  renderGuardrailBanner(null);
  $('#fileStatus').textContent = 'Source cleared.';
});

// Bundle Download Dropdown, JSON Import & Ask Lumi Actions
$('#downloadMenuBtn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const menu = $('#downloadDropdown');
  const btn = $('#downloadMenuBtn');
  if (!menu || !btn) return;
  const open = menu.hidden;
  menu.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
});
$('#importDeckInput')?.addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  if (f) handleImportDeckFile(f);
  e.target.value = '';
});
$('#askLumiDeckBtn')?.addEventListener('click', () => {
  navigate('chat');
  refreshLumiContextDropdown();
  if ($('#lumiContextSelect')) $('#lumiContextSelect').value = 'active-bundle';
  $('#lumiChatInput').focus();
  toast('Attached active deck to Lumi');
});

// Lumi Chat Wiring
$('#lumiChatForm')?.addEventListener('submit', submitLumiChat);
$('#lumiChatInput')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    $('#lumiChatForm').requestSubmit();
  }
});
$('#clearLumiChat')?.addEventListener('click', () => {
  if (lumiChatBusy) return;
  lumiChatMessages = [];
  localStorage.removeItem('learnit-lumi-chat');
  renderLumiChat();
});
$$('[data-lumi-mode]').forEach((btn) =>
  btn.addEventListener('click', () => {
    lumiMode = btn.dataset.lumiMode;
    $$('[data-lumi-mode]').forEach((b) => b.classList.toggle('active', b === btn));
  })
);
$$('[data-lumi-prompt]').forEach((btn) =>
  btn.addEventListener('click', () => {
    $('#lumiChatInput').value = btn.dataset.lumiPrompt;
    $('#lumiChatInput').focus();
  })
);

// Decks Search/Sort
$('#deckSearchInput')?.addEventListener('input', renderDecks);
$('#deckSortSelect')?.addEventListener('change', renderDecks);

// Top Utilities: Lab Values, Pomodoro, Theme Cycle, Command Search, Guardrails Info
$('#labDrawerBtn')?.addEventListener('click', openLabDrawer);
$('#closeLabDrawer')?.addEventListener('click', closeLabDrawer);
$('#labDrawerBackdrop')?.addEventListener('click', closeLabDrawer);
$('#labSearchInput')?.addEventListener('input', (e) => renderLabValues(e.target.value));

$('#pomoToggle')?.addEventListener('click', togglePomo);
$('#pomoReset')?.addEventListener('click', resetOrCyclePomo);

$('#themeCycleBtn')?.addEventListener('click', () => {
  const order = ['light', 'warm', 'black'];
  const cur = document.documentElement.dataset.theme || 'light';
  const next = order[(order.indexOf(cur) + 1) % order.length];
  applyTheme(next);
  if (prefs) {
    prefs = { ...prefs, theme: next };
    savePrefs();
  }
  toast(`Theme: ${next === 'black' ? 'Midnight Dark' : next === 'warm' ? 'Warm Paper' : 'Clinical Light'}`);
});

$('#cmdSearchBtn')?.addEventListener('click', () => {
  renderCommandResults('');
  $('#cmdDialog').showModal();
  $('#cmdInput').value = '';
  $('#cmdInput').focus();
});
$('#closeCmdDialog')?.addEventListener('click', () => $('#cmdDialog').close());
$('#cmdInput')?.addEventListener('input', (e) => renderCommandResults(e.target.value));
$('#cmdInput')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const first = $('#cmdResults .cmd-item');
    if (first) first.click();
  }
});

$('#openGuardrailsInfo')?.addEventListener('click', () => $('#guardrailsDialog').showModal());
$('#closeGuardrailsDialog')?.addEventListener('click', () => $('#guardrailsDialog').close());
$('#closeSourceReader')?.addEventListener('click', () => $('#sourceReaderDialog').close());
$('#studyFromSearchBtn')?.addEventListener('click', () => {
  const compiled = buildCombinedSearchNotes();
  if (compiled.length < 60) {
    toast('Not enough summary text yet to build a deck.');
    return;
  }
  sendTextToStudyStudio(currentSearchTerm, compiled);
});

// Settings, Welcome & Account Modals
$('#settingsBtn')?.addEventListener('click', () => {
  $('#settingsFields').innerHTML = fieldsMarkup(selectedFields());
  $('#settingsExploring').checked = Boolean(prefs?.exploring);
  const t = prefs?.theme === 'dark' ? 'black' : prefs?.theme || 'light';
  $$('input[name="settingTheme"]').forEach((r) => (r.checked = r.value === t));
  $('#settingsDialog').showModal();
});
$('#closeSettings')?.addEventListener('click', () => $('#settingsDialog').close());
$('#accountBtn')?.addEventListener('click', () => {
  updateAccountUI();
  $('#accountDialog').showModal();
});
$('#closeAccount')?.addEventListener('click', () => $('#accountDialog').close());

$('#welcomeForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const chosen = $$('#welcomeFields input:checked').map((x) => x.value);
  const exploring = $('#exploring').checked;
  if (!chosen.length && !exploring) {
    toast('Select at least one track or “I’m exploring all tracks.”');
    return;
  }
  prefs = { fields: chosen, exploring, theme: $('input[name="theme"]:checked')?.value || 'light' };
  savePrefs();
  applyTheme(prefs.theme);
  $('#welcomeDialog').close();
  renderHome();
  renderLibrary();
});

$('#settingsForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const chosen = $$('#settingsFields input:checked').map((x) => x.value);
  const exploring = $('#settingsExploring').checked;
  if (!chosen.length && !exploring) {
    toast('Select at least one track or “Show all tracks.”');
    return;
  }
  prefs = { fields: chosen, exploring, theme: $('input[name="settingTheme"]:checked')?.value || 'light' };
  savePrefs();
  applyTheme(prefs.theme);
  $('#settingsDialog').close();
  renderHome();
  renderLibrary();
  toast('Preferences saved');
});

$$('input[name="theme"], input[name="settingTheme"]').forEach((inp) =>
  inp.addEventListener('change', (e) => applyTheme(e.target.value))
);

// Auth Form Events
async function submitAuth(e, gate = false) {
  e.preventDefault();
  const prefix = gate ? 'login' : 'account';
  const status = $('#' + prefix + 'Status');
  const email = $('#' + prefix + 'Email').value.trim();
  const passField = $('#' + prefix + 'Password');
  const btn = $('#' + prefix + 'Submit');
  const consent = $('#' + (gate ? 'loginTerms' : 'accountTerms'));

  if (!requireLegalConsent(consent, status)) return;
  saveLegalConsent();
  if (!authConfig.authConfigured) {
    status.textContent = 'Account sign-in is not configured yet. Use Guest Preview.';
    return;
  }
  btn.disabled = true;
  try {
    await ensureSecurityTicket();
    const res = await fetch('/api/auth/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: accountMode, email, password: passField.value, accepted: true })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.msg || data.message || data.error_description || data.error || 'Authentication failed.');
    if (saveAuthSession(data)) {
      guestAccess = false;
      delSession('learnit-guest');
      updateAccountUI();
      if (!gate) $('#accountDialog').close();
      await enterAuthenticatedApp();
    } else {
      status.textContent = 'Account created! Check your email for confirmation, then sign in.';
      accountMode = 'login';
      updateAccountUI();
    }
    passField.value = '';
  } catch (err) {
    status.textContent = err.message;
  } finally {
    btn.disabled = !authConfig.authConfigured;
  }
}

$('#loginForm')?.addEventListener('submit', (e) => submitAuth(e, true));
$('#accountForm')?.addEventListener('submit', (e) => submitAuth(e, false));
$('#loginGuest')?.addEventListener('click', async () => {
  const status = $('#loginStatus');
  if (!requireLegalConsent($('#loginTerms'), status)) return;
  saveLegalConsent();
  try {
    await ensureSecurityTicket();
    guestAccess = true;
    setSession('learnit-guest', 'true');
    securityRefreshOnly = false;
    securityResumeGuest = false;
    await enterAuthenticatedApp();
  } catch (err) {
    status.textContent = err.message;
  }
});
$('#loginContinue')?.addEventListener('click', async () => {
  const status = $('#loginStatus');
  if (!requireLegalConsent($('#loginTerms'), status)) return;
  saveLegalConsent();
  try {
    await ensureSecurityTicket();
    if (securityResumeGuest) {
      guestAccess = true;
      setSession('learnit-guest', 'true');
    }
    securityRefreshOnly = false;
    securityResumeGuest = false;
    await enterAuthenticatedApp();
  } catch (err) {
    status.textContent = err.message;
  }
});
$('#loginToggle')?.addEventListener('click', () => {
  accountMode = accountMode === 'signup' ? 'login' : 'signup';
  updateLoginGate();
});
$('#toggleAccountMode')?.addEventListener('click', () => {
  accountMode = accountMode === 'signup' ? 'login' : 'signup';
  updateAccountUI();
});
$('#signOutBtn')?.addEventListener('click', async () => {
  if (authSession?.access_token && authConfig.authConfigured) {
    try {
      await supabaseSessionAction('logout', '', authSession.access_token);
    } catch {}
  }
  if (socialAuthClient) {
    try {
      await socialAuthClient.auth.signOut({ scope: 'local' });
    } catch {}
  }
  authSession = null;
  guestAccess = false;
  delSession('learnit-guest');
  localStorage.removeItem('learnit-auth');
  $('#accountDialog').close();
  updateAccountUI();
  showLoginGate();
});

// Mobile Navigation
$('#mobileMenuToggle')?.addEventListener('click', () => setMobileNavOpen(!document.body.classList.contains('mobile-nav-open')));
$('#mobileNavClose')?.addEventListener('click', () => setMobileNavOpen(false));
$('#mobileNavBackdrop')?.addEventListener('click', () => setMobileNavOpen(false));
$('#backHome')?.addEventListener('click', () => navigate('home'));
$('#backStudy')?.addEventListener('click', () => navigate(toolReturnPage));
$('#clearHistory')?.addEventListener('click', () => {
  history = [];
  setStore(historyStorageKey(), history);
  renderHistory();
});

// Global Delegated Click Handler
document.addEventListener('click', async (e) => {
  const t = e.target;

  // Download Bundle Dropdown item or outside-click dismissal
  const dlBtn = t.closest('[data-download-format]');
  if (dlBtn) {
    closeDownloadMenu();
    downloadStudyBundle(currentBundle, dlBtn.dataset.downloadFormat);
    return;
  }
  if (!t.closest('#downloadMenuWrap')) {
    closeDownloadMenu();
  }

  // OAuth Provider Buttons
  const oauth = t.closest('[data-oauth-provider]');
  if (oauth) {
    const provider = oauth.dataset.oauthProvider;
    const inGate = Boolean(oauth.closest('#loginGate'));
    const status = inGate ? $('#loginStatus') : $('#accountStatus');
    const consent = inGate ? $('#loginTerms') : $('#accountTerms');
    if (!requireLegalConsent(consent, status) || !socialAuthClient) return;
    saveLegalConsent();
    try {
      await ensureSecurityTicket();
      const chk = await fetch('/api/auth/provider-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, accepted: true })
      });
      if (!chk.ok) throw new Error('Social sign-in blocked.');
      await socialAuthClient.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin } });
    } catch (err) {
      status.textContent = err.message;
    }
    return;
  }

  // Quick search pills
  const qp = t.closest('[data-quick-search]');
  if (qp) {
    $('#searchInput').value = qp.dataset.quickSearch;
    navigate('home');
    runSearch(qp.dataset.quickSearch, qp.dataset.quickCourse || '');
    return;
  }

  // Search topic buttons
  const st = t.closest('[data-search-topic]');
  if (st) {
    e.preventDefault();
    searchFieldOverride = st.dataset.searchField || '';
    $('#searchInput').value = st.dataset.searchTopic;
    navigate('home');
    runSearch(st.dataset.searchTopic, searchFieldOverride);
    return;
  }

  // Ask Lumi shortcuts
  const askTopic = t.closest('[data-ask-topic]');
  if (askTopic) {
    navigate('chat');
    $('#lumiChatInput').value = askTopic.dataset.askTopic;
    $('#lumiChatInput').focus();
    return;
  }
  const guideAsk = t.closest('[data-guide-ask]');
  if (guideAsk) {
    navigate('chat');
    refreshLumiContextDropdown();
    if ($('#lumiContextSelect')) $('#lumiContextSelect').value = 'guide:' + guideAsk.dataset.guideAsk;
    $('#lumiChatInput').focus();
    toast('Attached study guide to Lumi');
    return;
  }

  // Search category & provider filter chips + In-App Reader
  const rf = t.closest('[data-result-filter]');
  if (rf) {
    activeSearchFilter = rf.dataset.resultFilter;
    renderResultFilters();
    renderResultCards();
    return;
  }
  const pf = t.closest('[data-provider-filter]');
  if (pf) {
    activeProviderFilter = pf.dataset.providerFilter;
    renderProviderFilters();
    renderResultCards();
    return;
  }
  const rd = t.closest('[data-read-source]');
  if (rd) {
    openSourceReader(rd.dataset.readSource);
    return;
  }

  // Library tabs & filter chips
  const libTab = t.closest('[data-lib-tab]');
  if (libTab) {
    activeLibTab = libTab.dataset.libTab;
    renderLibrary();
    return;
  }
  const subFilter = t.closest('[data-filter]');
  if (subFilter) {
    activeSubjectFilter = subFilter.dataset.filter;
    renderLibrary();
    return;
  }

  // Studio tabs
  const stTab = t.closest('[data-studio-tab]');
  if (stTab) {
    switchStudioTab(stTab.dataset.studioTab);
    return;
  }

  // Flashcard controls
  const fcFilterBtn = t.closest('[data-fc-filter]');
  if (fcFilterBtn) {
    fcFilter = fcFilterBtn.dataset.fcFilter;
    fcIndex = 0;
    fcRevealed = false;
    fcShowHint = false;
    renderFlashcardsTab();
    return;
  }
  const fcModeBtn = t.closest('[data-fc-mode]');
  if (fcModeBtn) {
    fcMode = fcModeBtn.dataset.fcMode;
    fcRevealed = false;
    renderFlashcardsTab();
    return;
  }
  const fcNav = t.closest('[data-fc-nav]');
  if (fcNav) {
    const pool = getFilteredCards();
    if (!pool.length) return;
    if (fcNav.dataset.fcNav === 'prev') fcIndex = (fcIndex - 1 + pool.length) % pool.length;
    else if (fcNav.dataset.fcNav === 'next') fcIndex = (fcIndex + 1) % pool.length;
    else if (fcNav.dataset.fcNav === 'shuffle') {
      currentBundle.flashcards = [...currentBundle.flashcards].sort(() => Math.random() - 0.5);
      fcIndex = 0;
    }
    fcRevealed = false;
    fcShowHint = false;
    renderFlashcardsTab();
    return;
  }
  const srsRate = t.closest('[data-srs-rate]');
  if (srsRate) {
    rateCurrentFlashcard(Number(srsRate.dataset.srsRate));
    return;
  }

  // Exam Simulator controls
  const exMode = t.closest('[data-exam-mode]');
  if (exMode) {
    examMode = exMode.dataset.examMode;
    resetExamState(examSubset);
    renderExamQuizTab();
    return;
  }
  const qJump = t.closest('[data-q-jump]');
  if (qJump) {
    examIndex = Number(qJump.dataset.qJump);
    renderExamQuizTab();
    return;
  }

  // Bookmarks
  const bmGuide = t.closest('[data-bookmark-guide]');
  if (bmGuide) {
    const g = GUIDES.find((x) => x.id === bmGuide.dataset.bookmarkGuide);
    if (g) toggleBookmark({ id: `guide-${g.id}`, guideId: g.id, title: g.title, source: `${g.field} · Built-in Guide` });
    if ($('#study').classList.contains('active') && currentGuide?.id === g?.id) openGuide(g.id);
    if ($('#home').classList.contains('active')) renderHome();
    return;
  }
  const bmUrl = t.closest('[data-bookmark-url]');
  if (bmUrl) {
    toggleBookmark({
      id: 'url-' + Date.now(),
      url: bmUrl.dataset.bookmarkUrl,
      title: bmUrl.dataset.bookmarkTitle,
      source: bmUrl.dataset.bookmarkSource
    });
    return;
  }
  const rmBm = t.closest('[data-remove-bookmark]');
  if (rmBm) {
    bookmarks.splice(Number(rmBm.dataset.removeBookmark), 1);
    setStore('learnit-bookmarks', bookmarks);
    updateDashboardStats();
    renderLibrary();
    return;
  }

  // Open guide
  const topicLink = t.closest('[data-topic]');
  if (topicLink) {
    e.preventDefault();
    openGuide(topicLink.dataset.topic);
    return;
  }

  // Standalone AI tool from Guide
  const toolBtn = t.closest('[data-tool]');
  if (toolBtn && currentGuide) {
    const src = `${currentGuide.title}\nHigh-Yield: ${(currentGuide.highYield || []).join(' ')}\n${JSON.stringify(currentGuide.sections || {})}`;
    createStandaloneTool(toolBtn.dataset.tool, src, currentGuide.title, 'study');
    return;
  }

  // Deck Library actions
  const deckOpen = t.closest('[data-deck-open]');
  if (deckOpen) {
    const d = savedMaterials.find((x) => x.id === deckOpen.dataset.deckOpen);
    if (d) {
      currentMaterialId = d.id;
      navigate('upload');
      openBundleInStudio(d, deckOpen.dataset.deckTab || 'overview');
      $('#bundleWorkspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return;
  }
  const deckZip = t.closest('[data-deck-zip]');
  if (deckZip) {
    const d = savedMaterials.find((x) => x.id === deckZip.dataset.deckZip);
    if (d) downloadStudyBundle(d, 'zip');
    return;
  }
  const deckAnki = t.closest('[data-deck-anki]');
  if (deckAnki) {
    const d = savedMaterials.find((x) => x.id === deckAnki.dataset.deckAnki);
    if (d) exportDeckToAnki(d);
    return;
  }
  const delDeck = t.closest('[data-delete-material]');
  if (delDeck) {
    deleteSavedMaterial(delDeck.dataset.deleteMaterial);
    return;
  }

  // History open
  const histBtn = t.closest('[data-history]');
  if (histBtn) {
    const item = history[Number(histBtn.dataset.history)];
    if (item?.id) openGuide(item.id);
    return;
  }

  // Command Palette Item Click
  const cmdItem = t.closest('[data-cmd-idx]');
  if (cmdItem) {
    const entry = $('#cmdResults')._items?.[Number(cmdItem.dataset.cmdIdx)];
    $('#cmdDialog').close();
    if (!entry) return;
    if (entry.type === 'search') {
      $('#searchInput').value = entry.value;
      navigate('home');
      runSearch(entry.value);
    } else if (entry.type === 'guide') {
      openGuide(entry.value);
    } else if (entry.type === 'deck') {
      const d = savedMaterials.find((x) => x.id === entry.value);
      if (d) {
        currentMaterialId = d.id;
        navigate('upload');
        openBundleInStudio(d, 'overview');
      }
    } else if (entry.type === 'glossary') {
      toast(`${entry.label}: ${entry.sub}`);
    }
    return;
  }

  // Brand / Nav / In-page hash links
  if (t.closest('.brand')) {
    e.preventDefault();
    navigate('home');
    return;
  }
  const navLink = t.closest('#mainNav a, a[href^="#"]');
  if (navLink) {
    const hash = navLink.getAttribute('href').slice(1);
    if (hash && $(`#${hash}`)?.classList.contains('page')) {
      e.preventDefault();
      navigate(hash);
    }
  }
});

// Glossary Hover & Focus Tooltips
document.addEventListener('mouseover', (e) => {
  const term = e.target.closest?.('.glossary-term');
  if (term) showGlossaryPopover(term);
});
document.addEventListener('mouseout', (e) => {
  if (e.target.closest?.('.glossary-term')) hideGlossaryPopover();
});
document.addEventListener('focusin', (e) => {
  const term = e.target.closest?.('.glossary-term');
  if (term) showGlossaryPopover(term);
});
document.addEventListener('focusout', (e) => {
  if (e.target.closest?.('.glossary-term')) hideGlossaryPopover();
});

// Global Keyboard Shortcuts (Ctrl+K, Esc, Spaced Repetition keys)
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    if (!document.body.classList.contains('authenticated')) return;
    e.preventDefault();
    renderCommandResults('');
    $('#cmdDialog').showModal();
    $('#cmdInput').value = '';
    $('#cmdInput').focus();
    return;
  }

  if (e.key === 'Escape') {
    closeDownloadMenu();
    closeLabDrawer();
    setMobileNavOpen(false);
    hideGlossaryPopover();
    return;
  }

  // Flashcard keyboard shortcuts (only when viewing Flashcards tab and not typing inside input/textarea)
  if (
    $('#upload')?.classList.contains('active') &&
    activeStudioTab === 'cards' &&
    currentBundle &&
    !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
  ) {
    const pool = getFilteredCards();
    if (!pool.length) return;
    if (e.code === 'Space' && fcMode === 'flip' && !fcRevealed) {
      e.preventDefault();
      fcRevealed = true;
      renderFlashcardsTab();
    } else if (e.key.toLowerCase() === 'h') {
      fcShowHint = !fcShowHint;
      renderFlashcardsTab();
    } else if (e.key === 'ArrowRight') {
      fcIndex = (fcIndex + 1) % pool.length;
      fcRevealed = false;
      fcShowHint = false;
      renderFlashcardsTab();
    } else if (e.key === 'ArrowLeft') {
      fcIndex = (fcIndex - 1 + pool.length) % pool.length;
      fcRevealed = false;
      fcShowHint = false;
      renderFlashcardsTab();
    } else if (fcRevealed && ['1', '2', '3', '4'].includes(e.key)) {
      rateCurrentFlashcard(Number(e.key));
    }
  }
});

initializeApp();
