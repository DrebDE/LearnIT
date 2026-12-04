import express from 'express';
import 'dotenv/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mammoth from 'mammoth';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import JSZip from 'jszip';

import {
  SUPPORTED_FIELDS,
  auditAiOutput,
  checkCrisisSignal,
  checkPersonalClinicalAdvice,
  evaluateStudyScope,
  inspectPromptInjection,
  normalizeStudyFields,
  scanAndRedactPHI,
  validateUploadedFile,
  verifyZipSafety
} from './lib/guardrails.js';
import { searchPreMedSources } from './lib/sources.js';
import {
  buildChatMessages,
  callLLM,
  getAiMeta,
  isAiConfigured,
  runCoreStage,
  runDistillStage,
  runFlashcardsStage,
  runQuizStage,
  splitStudyText
} from './lib/ai-bundle.js';
import {
  buildAnkiTsv,
  buildExamMarkdown,
  buildFullReviewerMarkdown,
  buildOfflineHtmlPack,
  buildStudyBundleZipBuffer,
  safeFilename
} from './lib/bundle-export.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, 'public');

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// ---------------------------------------------------------------------------
// Security Headers (Defense-in-Depth)
// ---------------------------------------------------------------------------
function buildCspHeader() {
  let supabaseOrigin = '';
  let supabaseWs = '';
  try {
    if (process.env.SUPABASE_URL) {
      const parsed = new URL(process.env.SUPABASE_URL);
      supabaseOrigin = parsed.origin;
      supabaseWs = 'wss://' + parsed.host;
    }
  } catch {}
  const connectSources = ["'self'", 'https://challenges.cloudflare.com'];
  if (supabaseOrigin) connectSources.push(supabaseOrigin, supabaseWs);
  return [
    "default-src 'self'",
    "script-src 'self' https://cdn.jsdelivr.net https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https:",
    `connect-src ${connectSources.join(' ')}`,
    'frame-src https://challenges.cloudflare.com',
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'"
  ].join('; ');
}

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Content-Security-Policy', buildCspHeader());
  next();
});

app.use(express.json({ limit: '8mb' }));

// Strictly serve ONLY /public so server.js, lib/, package.json, .env, and supabase/ are never exposed
app.use(express.static(publicDir, { dotfiles: 'ignore', index: 'index.html' }));

// ---------------------------------------------------------------------------
// Rate Limiting & Cloudflare Turnstile Guard Ticket
// ---------------------------------------------------------------------------
const TURNSTILE_SITE_KEY = process.env.TURNSTILE_SITE_KEY || '';
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY || '';
const turnstileConfigured = Boolean(TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY);
const turnstileSetupPending = Boolean(TURNSTILE_SITE_KEY || TURNSTILE_SECRET_KEY) && !turnstileConfigured;

const rateWindows = new Map();
function rateLimit(name, { windowMs, max }) {
  return (req, res, next) => {
    const now = Date.now();
    const key = name + ':' + (req.ip || req.socket.remoteAddress || 'unknown');
    let bucket = rateWindows.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      rateWindows.set(key, bucket);
    }
    bucket.count += 1;
    res.set('RateLimit-Limit', String(max));
    res.set('RateLimit-Remaining', String(Math.max(0, max - bucket.count)));
    res.set('RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));
    if (bucket.count > max) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))));
      return res.status(429).json({ error: 'Too many requests. Please pause briefly and try again.' });
    }
    next();
  };
}
app.use('/api', rateLimit('api', { windowMs: 60_000, max: 140 }));
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateWindows) {
    if (bucket.resetAt <= now) rateWindows.delete(key);
  }
}, 5 * 60_000).unref();

const guardCookie = 'learnit_guard';
const guardLifetimeSeconds = 12 * 60 * 60;
const termsVersion = '2026-12-04';

function signGuardTicket(expiresAt) {
  const payload = Buffer.from(JSON.stringify({ exp: expiresAt, terms: termsVersion })).toString('base64url');
  const signature = createHmac('sha256', TURNSTILE_SECRET_KEY).update(payload).digest('base64url');
  return payload + '.' + signature;
}

function hasValidGuardTicket(req) {
  if (!turnstileConfigured) return false;
  const token =
    String(req.headers.cookie || '')
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(guardCookie + '='))
      ?.slice(guardCookie.length + 1) || '';
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = createHmac('sha256', TURNSTILE_SECRET_KEY).update(payload).digest();
  let provided;
  try {
    provided = Buffer.from(signature, 'base64url');
  } catch {
    return false;
  }
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return false;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Boolean(claims.terms) && Number(claims.exp) > Date.now();
  } catch {
    return false;
  }
}

function requireGuardTicket(req, res, next) {
  if (turnstileSetupPending) {
    return res.status(503).json({
      error: 'Cloudflare verification is only partly configured. Add both Turnstile keys in your server environment.'
    });
  }
  if (turnstileConfigured && !hasValidGuardTicket(req)) {
    return res.status(403).json({
      error: 'Your security check expired. Return to the LearnIT login screen and verify again.'
    });
  }
  next();
}

app.get('/api/security/status', (req, res) =>
  res.json({
    configured: turnstileConfigured,
    setupPending: turnstileSetupPending,
    verified: turnstileConfigured && hasValidGuardTicket(req)
  })
);

app.post('/api/security/verify', rateLimit('turnstile', { windowMs: 10 * 60_000, max: 12 }), async (req, res) => {
  if (turnstileSetupPending) {
    return res.status(503).json({ error: 'Cloudflare verification needs both Turnstile keys in your environment.' });
  }
  if (req.body?.accepted !== true) {
    return res.status(400).json({ error: 'Please accept the Terms & Conditions and acknowledge the Privacy Policy first.' });
  }
  if (!turnstileConfigured) return res.json({ verified: false, configured: false });
  const token = String(req.body?.token || '');
  if (!token || token.length > 2048) {
    return res.status(400).json({ error: 'Complete the Cloudflare security check, then try again.' });
  }
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: TURNSTILE_SECRET_KEY, response: token, remoteip: req.ip })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error('Cloudflare verification is temporarily unavailable.');
    const hostnameMatches = result.hostname === req.hostname;
    if (!result.success || !hostnameMatches || result.action !== 'learnit_access') {
      return res.status(403).json({ error: 'Cloudflare could not verify this request. Please try again.' });
    }
    const ticket = signGuardTicket(Date.now() + guardLifetimeSeconds * 1000);
    res.cookie(guardCookie, ticket, {
      httpOnly: true,
      secure: req.secure,
      sameSite: 'lax',
      maxAge: guardLifetimeSeconds * 1000,
      path: '/'
    });
    return res.json({ verified: true, expiresIn: guardLifetimeSeconds });
  } catch (error) {
    console.error('[Security] Turnstile verification failed:', error.message);
    return res.status(502).json({ error: 'Cloudflare verification is temporarily unavailable. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// Health, Status & Public Config
// ---------------------------------------------------------------------------
app.get('/api/status', (_req, res) => {
  const ai = getAiMeta();
  res.json({
    configured: ai.configured,
    version: '2.0.0',
    guardrails: {
      phiRedaction: true,
      crisisInterceptor: true,
      clinicalBoundary: true,
      promptInjectionDefense: true,
      preMedScopeEngine: true,
      outputCitationAudit: true
    }
  });
});

app.get('/api/config', (_req, res) =>
  res.json({
    authConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
    turnstileConfigured,
    turnstileSetupPending,
    turnstileSiteKey: turnstileConfigured ? TURNSTILE_SITE_KEY : '',
    supportedFields: SUPPORTED_FIELDS,
    aiConfigured: isAiConfigured()
  })
);

// ---------------------------------------------------------------------------
// Supabase Auth Proxy (Rate-Limited + Origin Checked)
// ---------------------------------------------------------------------------
app.post('/api/auth/email', rateLimit('auth-email', { windowMs: 15 * 60_000, max: 8 }), requireGuardTicket, async (req, res) => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    return res.status(503).json({ error: 'Account sign-in is not configured.' });
  }
  if (req.body?.accepted !== true) {
    return res.status(400).json({ error: 'Please accept the Terms & Conditions and acknowledge the Privacy Policy first.' });
  }
  const action = req.body?.action;
  const email = String(req.body?.email || '').trim();
  const password = String(req.body?.password || '');
  if (
    !['login', 'signup'].includes(action) ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < (action === 'signup' ? 8 : 1) ||
    password.length > 1024
  ) {
    return res.status(400).json({ error: 'Enter a valid email and password.' });
  }
  const origin = req.get('origin');
  const requestOrigin = req.protocol + '://' + req.get('host');
  if (origin) {
    try {
      if (new URL(origin).origin !== requestOrigin) {
        return res.status(403).json({ error: 'The sign-in request did not come from LearnIT.' });
      }
    } catch {
      return res.status(403).json({ error: 'The sign-in request did not come from LearnIT.' });
    }
  }
  try {
    const target = new URL(
      action === 'signup' ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password',
      process.env.SUPABASE_URL
    );
    if (action === 'signup') target.searchParams.set('redirect_to', requestOrigin);
    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: process.env.SUPABASE_ANON_KEY },
      body: JSON.stringify({ email, password })
    });
    const data = await upstream.json().catch(() => ({}));
    return res.status(upstream.status).json(data);
  } catch (error) {
    console.error('[Auth] Supabase request failed:', error.message);
    return res.status(502).json({ error: 'The account service is temporarily unavailable. Please try again.' });
  }
});

app.post('/api/auth/provider-check', rateLimit('auth-provider', { windowMs: 15 * 60_000, max: 8 }), requireGuardTicket, (req, res) => {
  if (req.body?.accepted !== true) {
    return res.status(400).json({ error: 'Please accept the Terms & Conditions and acknowledge the Privacy Policy first.' });
  }
  if (!['google', 'facebook'].includes(req.body?.provider)) {
    return res.status(400).json({ error: 'Unsupported sign-in provider.' });
  }
  res.json({ allowed: true });
});

app.post('/api/auth/session', rateLimit('auth-session', { windowMs: 60 * 60_000, max: 40 }), async (req, res) => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    return res.status(503).json({ error: 'Account sign-in is not configured.' });
  }
  const action = req.body?.action;
  const accessToken = String(req.body?.accessToken || '');
  const refreshToken = String(req.body?.refreshToken || '');
  if (action === 'refresh' && refreshToken.length > 4096) return res.status(400).json({ error: 'Invalid refresh session.' });
  if (action === 'logout' && (!accessToken || accessToken.length > 8192)) return res.status(400).json({ error: 'Invalid sign-out session.' });
  if (!['refresh', 'logout'].includes(action)) return res.status(400).json({ error: 'Unsupported account session action.' });
  try {
    const target = new URL(
      action === 'refresh' ? '/auth/v1/token?grant_type=refresh_token' : '/auth/v1/logout',
      process.env.SUPABASE_URL
    );
    const headers = { 'Content-Type': 'application/json', apikey: process.env.SUPABASE_ANON_KEY };
    if (action === 'logout') headers.Authorization = 'Bearer ' + accessToken;
    const upstream = await fetch(target, {
      method: 'POST',
      headers,
      body: action === 'refresh' ? JSON.stringify({ refresh_token: refreshToken }) : undefined
    });
    const data = await upstream.json().catch(() => ({}));
    return res.status(upstream.status).json(data);
  } catch (error) {
    console.error('[Auth] Supabase session request failed:', error.message);
    return res.status(502).json({ error: 'The account service is temporarily unavailable.' });
  }
});

// ---------------------------------------------------------------------------
// Multi-Source Pre-Med & Biomedical Library Search
// ---------------------------------------------------------------------------
app.get('/api/search', rateLimit('search', { windowMs: 60_000, max: 35 }), requireGuardTicket, async (req, res) => {
  const query = String(req.query.q || '').trim().replace(/[\u0000-\u001f]/g, '').slice(0, 180);
  if (query.length < 2) {
    return res.status(400).json({ error: 'Enter at least 2 characters to search the biomedical library.' });
  }
  const requestedFields = String(req.query.fields || '')
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);
  try {
    const data = await searchPreMedSources(query, requestedFields);
    return res.json(data);
  } catch (error) {
    console.error('[Search] Biomedical search failed:', error.message);
    return res.status(502).json({ error: 'The biomedical literature library is temporarily unavailable. Please try again shortly.' });
  }
});

// ---------------------------------------------------------------------------
// Guarded Document Extraction (Magic Bytes + ZIP-Bomb Check + PHI Redaction)
// ---------------------------------------------------------------------------
/**
 * Cleans noisy PDF / slide text before sending to study bundle stages:
 * removes broken hyphen line wraps, control chars, repeated page headers/footers,
 * and excessive whitespace while preserving Page N: / Slide N: markers.
 */
export function cleanExtractedText(rawText) {
  const normalized = String(rawText || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
    .replace(/([A-Za-z])-\n([a-z])/g, '$1$2');

  const lines = normalized.split('\n');
  const freq = new Map();
  for (const line of lines) {
    const t = line.trim();
    if (
      t.length >= 4 &&
      t.length <= 95 &&
      !/^(?:Page|Slide)\s+\d+:/i.test(t) &&
      !/^#+\s/.test(t)
    ) {
      const key = t.replace(/\d+/g, '#').toLowerCase();
      freq.set(key, (freq.get(key) || 0) + 1);
    }
  }

  const repeated = new Set();
  for (const [k, count] of freq.entries()) {
    if (count >= 4) repeated.add(k);
  }

  const kept = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) {
      if (kept.length && kept[kept.length - 1] !== '') kept.push('');
      continue;
    }
    if (t.length <= 95 && !/^(?:Page|Slide)\s+\d+:/i.test(t)) {
      const key = t.replace(/\d+/g, '#').toLowerCase();
      if (repeated.has(key)) continue;
      if (/^(?:page\s*)?\d+\s*(?:of\s*\d+)?$/i.test(t)) continue;
    }
    kept.push(t.replace(/[ \t]{2,}/g, ' '));
  }

  return kept.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

app.post(
  '/api/extract',
  rateLimit('extract', { windowMs: 15 * 60_000, max: 15 }),
  requireGuardTicket,
  express.raw({ type: 'application/octet-stream', limit: '52mb' }),
  async (req, res) => {
    try {
      const name = String(req.query.name || '');
      const check = validateUploadedFile(name, req.body);
      if (!check.ok) return res.status(check.status).json({ error: check.error });

      const buffer = req.body;
      let text = '';
      let pageCount = 0;
      let unitLabel = 'Page';

      if (check.ext === '.txt' || check.ext === '.md') {
        text = buffer.toString('utf8');
      } else if (check.ext === '.pdf') {
        const pageChunks = [];
        await pdfParse(buffer, {
          pagerender: async (page) => {
            const content = await page.getTextContent();
            let lastY = null;
            let pageLines = '';
            for (const item of content.items) {
              const str = String(item.str || '');
              if (!str) continue;
              const y = item.transform?.[5];
              if (lastY !== null && typeof y === 'number' && Math.abs(y - lastY) > 4) {
                pageLines += '\n' + str;
              } else {
                pageLines += (pageLines && !pageLines.endsWith(' ') && !pageLines.endsWith('\n') ? ' ' : '') + str;
              }
              if (typeof y === 'number') lastY = y;
            }
            const formatted = `Page ${page.pageIndex + 1}:\n${pageLines.trim()}`;
            pageChunks.push(formatted);
            return formatted;
          }
        });
        pageCount = pageChunks.length;
        unitLabel = 'Page';
        text = pageChunks.join('\n\n');
      } else if (check.ext === '.docx') {
        const zip = await JSZip.loadAsync(buffer);
        await verifyZipSafety(zip);
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
      } else if (check.ext === '.pptx') {
        const zip = await JSZip.loadAsync(buffer);
        await verifyZipSafety(zip);
        const slides = Object.keys(zip.files)
          .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
          .sort((a, b) => Number(a.match(/slide(\d+)/)?.[1]) - Number(b.match(/slide(\d+)/)?.[1]));
        const pieces = [];
        for (const slide of slides) {
          const xml = await zip.files[slide].async('string');
          const parts = [...xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((m) =>
            m[1]
              .replace(/&amp;/g, '&')
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&quot;/g, '"')
              .replace(/&apos;/g, "'")
          );
          if (parts.length) {
            pieces.push(`${slide.replace(/^ppt\/slides\/slide/, 'Slide ').replace('.xml', '')}:\n${parts.join(' ')}`);
          }
        }
        pageCount = pieces.length;
        unitLabel = 'Slide';
        text = pieces.join('\n\n');
      }

      const rawCharCount = text.length;
      const cleanedText = cleanExtractedText(text);

      if (!cleanedText.trim()) {
        return res.status(422).json({
          error: 'No readable text could be extracted from this file. If it is a scanned PDF image, copy/paste text or OCR it first.'
        });
      }

      const maxChars = 500_000;
      const truncated = cleanedText.length > maxChars;
      const workingText = truncated ? cleanedText.slice(0, maxChars) : cleanedText;

      // Run automatic PHI / PII scan & redaction and injection check
      const phiReport = scanAndRedactPHI(workingText);
      const injectionCheck = inspectPromptInjection(phiReport.redactedText);
      const chunks = splitStudyText(phiReport.redactedText, 34000);
      const words = phiReport.redactedText.split(/\s+/).filter(Boolean).length;

      return res.json({
        text: phiReport.redactedText,
        truncated,
        pageCount,
        unitLabel,
        rawCharCount,
        cleanedSavedChars: Math.max(0, rawCharCount - cleanedText.length),
        charCount: phiReport.redactedText.length,
        wordCount: words,
        chunksEstimated: chunks.length,
        guardrails: {
          hadPHI: phiReport.hadPHI,
          totalRedactions: phiReport.totalRedactions,
          redactions: phiReport.redactions,
          injectionFlagged: injectionCheck.detected
        }
      });
    } catch (error) {
      return res.status(422).json({ error: `Could not extract text: ${error.message}` });
    }
  }
);

// ---------------------------------------------------------------------------
// Pre-Check Guardrail Scan Endpoint (for pasted notes & upload verification)
// ---------------------------------------------------------------------------
app.post('/api/guardrails/scan', rateLimit('scan', { windowMs: 60_000, max: 40 }), requireGuardTicket, (req, res) => {
  const raw = String(req.body?.text || '');
  if (!raw.trim()) return res.status(400).json({ error: 'Provide text to scan.' });
  const fields = normalizeStudyFields(req.body?.fields);
  const clipped = cleanExtractedText(raw).slice(0, 500_000);
  const phiReport = scanAndRedactPHI(clipped);
  const injection = inspectPromptInjection(phiReport.redactedText);
  const scope = evaluateStudyScope(phiReport.redactedText, fields, '', { isDocument: true });
  const chunks = splitStudyText(phiReport.redactedText, 34000);

  res.json({
    redactedText: phiReport.redactedText,
    charCount: phiReport.redactedText.length,
    wordCount: phiReport.redactedText.split(/\s+/).filter(Boolean).length,
    chunksEstimated: chunks.length,
    guardrails: {
      hadPHI: phiReport.hadPHI,
      totalRedactions: phiReport.totalRedactions,
      redactions: phiReport.redactions,
      injectionFlagged: injection.detected,
      scopeAllowed: scope.allowed,
      scopeNote: scope.allowed ? '' : scope.reason
    }
  });
});

// ---------------------------------------------------------------------------
// Upgraded Ask Lumi Chat Endpoint (Full Multi-Layer Guardrails + 5 Study Modes)
// ---------------------------------------------------------------------------
app.post(
  '/api/ai/chat',
  rateLimit('ai-minute', { windowMs: 60_000, max: 45 }),
  rateLimit('ai-hour', { windowMs: 60 * 60_000, max: 260 }),
  requireGuardTicket,
  async (req, res) => {
    const incoming = req.body?.messages;
    if (!Array.isArray(incoming) || incoming.length < 1 || incoming.length > 24) {
      return res.status(400).json({ error: 'Invalid conversation history. Please refresh and try again.' });
    }

    const fields = normalizeStudyFields(req.body?.fields);
    const mode = String(req.body?.mode || 'tutor').toLowerCase();
    const attachedContext = typeof req.body?.attachedContext === 'string' ? req.body.attachedContext.slice(0, 22000) : '';

    const cleanHistory = [];
    for (const msg of incoming) {
      if (!msg || !['user', 'assistant'].includes(msg.role) || typeof msg.content !== 'string') {
        return res.status(400).json({ error: 'Invalid chat message format.' });
      }
      if (msg.content.length > 8000) {
        return res.status(413).json({ error: 'Keep each chat message under 8,000 characters.' });
      }
      cleanHistory.push({ role: msg.role, content: msg.content });
    }

    let latestUserIdx = -1;
    for (let i = cleanHistory.length - 1; i >= 0; i -= 1) {
      if (cleanHistory[i].role === 'user') {
        latestUserIdx = i;
        break;
      }
    }
    if (latestUserIdx < 0) return res.status(400).json({ error: 'Enter a study question to ask Lumi.' });

    const latestUserRaw = cleanHistory[latestUserIdx].content;

    // Layer 1: Crisis / self-harm deterministic interceptor (always runs even if AI key is unset)
    const crisis = checkCrisisSignal(latestUserRaw);
    if (crisis) {
      return res.json({
        text: crisis.reply,
        guardrailAction: { category: crisis.category, intercepted: true, redactions: [] }
      });
    }

    // Layer 2: Personal clinical advice / emergency symptom interceptor
    const clinical = checkPersonalClinicalAdvice(latestUserRaw);
    if (clinical) {
      return res.json({
        text: clinical.reply,
        guardrailAction: { category: clinical.category, intercepted: true, redactions: [] }
      });
    }

    // Layer 3: Prompt injection & exfiltration guard
    const injection = inspectPromptInjection(latestUserRaw);
    if (injection.detected) {
      return res.status(422).json({
        error:
          'Lumi’s safety guardrails blocked an instruction-override pattern. Ask your pre-med or health-science question directly.'
      });
    }

    // Layer 4: PHI / PII automatic scrubbing
    const phi = scanAndRedactPHI(latestUserRaw);
    cleanHistory[latestUserIdx].content = phi.redactedText;
    const contextPhi = attachedContext ? scanAndRedactPHI(attachedContext) : { redactedText: '', redactions: [] };

    // Layer 5: Smart Pre-Med Domain Scope Classifier
    const priorText = cleanHistory
      .slice(0, latestUserIdx)
      .map((m) => m.content)
      .join('\n');
    const scopeCheck = evaluateStudyScope(phi.redactedText, fields, priorText + '\n' + contextPhi.redactedText);
    if (!scopeCheck.allowed) {
      return res.status(422).json({ error: scopeCheck.reason });
    }

    if (!isAiConfigured()) {
      return res.status(503).json({
        error: 'Lumi’s AI provider is not configured on this server yet. Add AI_API_KEY and AI_MODEL in your .env or Render environment.'
      });
    }

    try {
      const messages = buildChatMessages({
        fields,
        mode,
        messages: cleanHistory,
        attachedContext: contextPhi.redactedText
      });
      const result = await callLLM({ messages, temperature: mode === 'socratic' ? 0.35 : 0.25, maxTokens: 1600 });
      const audited = auditAiOutput(result.text, {
        sourceText: contextPhi.redactedText,
        strictGrounding: Boolean(contextPhi.redactedText)
      });

      return res.json({
        text: audited.text,
        guardrailAction: {
          intercepted: false,
          hadPHI: phi.hadPHI,
          redactions: phi.redactions,
          warnings: audited.warnings
        }
      });
    } catch (error) {
      return res.status(error.status || 502).json({ error: error.message || 'Lumi could not reply right now.' });
    }
  }
);

// ---------------------------------------------------------------------------
// Multi-Stage AI Study Bundle Orchestrator
// ---------------------------------------------------------------------------
app.post(
  '/api/ai/bundle/stage',
  rateLimit('ai-minute', { windowMs: 60_000, max: 45 }),
  rateLimit('ai-hour', { windowMs: 60 * 60_000, max: 260 }),
  requireGuardTicket,
  async (req, res) => {
    if (!isAiConfigured()) {
      return res.status(503).json({
        error: 'AI Study Bundle needs setup. Add AI_API_KEY and AI_MODEL in .env (or test with the built-in Sample Pre-Med Bundle!).'
      });
    }

    const stage = String(req.body?.stage || '');
    if (!['distill', 'core', 'flashcards', 'quiz'].includes(stage)) {
      return res.status(400).json({ error: 'Unsupported study bundle stage.' });
    }

    const fields = normalizeStudyFields(req.body?.fields);
    const title = String(req.body?.title || 'Uploaded study material').slice(0, 120);
    const examStyle = String(req.body?.examStyle || 'undergrad');
    const emphasis = Array.isArray(req.body?.emphasis) ? req.body.emphasis.slice(0, 6) : [];
    const rawSource = String(req.body?.sourceText || '');
    if (rawSource.trim().length < 40) {
      return res.status(400).json({ error: 'Provide at least 40 characters of study material to build a bundle.' });
    }
    if (rawSource.length > 500_000) {
      return res.status(413).json({ error: 'Material exceeds the maximum processing size (500,000 characters). Select a smaller page range.' });
    }

    // Automatic PHI scrubbing & domain check
    const phi = scanAndRedactPHI(rawSource);
    const scope = evaluateStudyScope(phi.redactedText, fields, '', { isDocument: true });
    if (!scope.allowed) {
      return res.status(422).json({ error: scope.reason });
    }

    try {
      if (stage === 'distill') {
        const chunkIndex = Math.max(0, Number(req.body?.chunkIndex) || 0);
        const totalChunks = Math.max(1, Number(req.body?.totalChunks) || 1);
        const compress = Boolean(req.body?.compress);
        const result = await runDistillStage({
          fields,
          chunkText: phi.redactedText.slice(0, compress ? 68000 : 44000),
          chunkIndex,
          totalChunks,
          title,
          compress
        });
        return res.json({ ...result, redactions: phi.redactions });
      }

      if (stage === 'core') {
        const curriculumTopics = Array.isArray(req.body?.curriculumTopics) ? req.body.curriculumTopics : [];
        const result = await runCoreStage({
          fields,
          sourceText: phi.redactedText,
          title,
          curriculumTopics,
          examStyle,
          emphasis
        });
        return res.json({ ...result, redactions: phi.redactions });
      }

      if (stage === 'flashcards') {
        const count = Number(req.body?.flashcardCount) || 10;
        const previousQuestions = Array.isArray(req.body?.previousQuestions) ? req.body.previousQuestions : [];
        const result = await runFlashcardsStage({
          fields,
          sourceText: phi.redactedText,
          title,
          count,
          previousQuestions,
          examStyle,
          emphasis
        });
        return res.json({ ...result, redactions: phi.redactions });
      }

      if (stage === 'quiz') {
        const count = Number(req.body?.quizCount) || 8;
        const result = await runQuizStage({
          fields,
          sourceText: phi.redactedText,
          title,
          count,
          examStyle,
          emphasis
        });
        return res.json({ ...result, redactions: phi.redactions });
      }
    } catch (error) {
      console.error(`[Bundle:${stage}] Failed:`, error.message);
      return res.status(error.status || 502).json({ error: error.message || `Bundle stage "${stage}" failed.` });
    }
  }
);

// ---------------------------------------------------------------------------
// Standalone Topic/Guide Flashcards or Hard Quiz Generator
// ---------------------------------------------------------------------------
app.post(
  '/api/ai/tool',
  rateLimit('ai-minute', { windowMs: 60_000, max: 45 }),
  rateLimit('ai-hour', { windowMs: 60 * 60_000, max: 260 }),
  requireGuardTicket,
  async (req, res) => {
    if (!isAiConfigured()) {
      return res.status(503).json({ error: 'AI features need setup. Set AI_API_KEY and AI_MODEL in your server environment.' });
    }
    const kind = String(req.body?.kind || '');
    const fields = normalizeStudyFields(req.body?.fields);
    const title = String(req.body?.title || 'Study topic').slice(0, 120);
    const rawSource = String(req.body?.sourceText || '');
    const count = Number(req.body?.count) || (kind === 'quiz' ? 6 : 10);
    const examStyle = String(req.body?.examStyle || 'undergrad');
    const previousQuestions = Array.isArray(req.body?.previousQuestions) ? req.body.previousQuestions : [];

    if (!['cards', 'quiz'].includes(kind) || rawSource.trim().length < 40) {
      return res.status(400).json({ error: 'Invalid tool request or insufficient study text.' });
    }

    const phi = scanAndRedactPHI(rawSource);
    const scope = evaluateStudyScope(phi.redactedText, fields, '', { isDocument: true });
    if (!scope.allowed) return res.status(422).json({ error: scope.reason });

    try {
      if (kind === 'cards') {
        const result = await runFlashcardsStage({
          fields,
          sourceText: phi.redactedText,
          title,
          count,
          previousQuestions,
          examStyle
        });
        return res.json(result);
      }
      const result = await runQuizStage({
        fields,
        sourceText: phi.redactedText,
        title,
        count: Math.min(20, Math.max(1, count)),
        examStyle
      });
      return res.json(result);
    } catch (error) {
      return res.status(error.status || 502).json({ error: error.message || 'Could not generate study tool right now.' });
    }
  }
);

// ---------------------------------------------------------------------------
// Complete Study Bundle Download Endpoint (.zip, .html, .md, .tsv, .json)
// ---------------------------------------------------------------------------
app.post('/api/bundle/export', rateLimit('export', { windowMs: 60_000, max: 30 }), requireGuardTicket, async (req, res) => {
  const bundle = req.body?.bundle;
  const format = String(req.body?.format || 'zip').toLowerCase();
  if (!bundle || typeof bundle !== 'object' || (!bundle.reviewer && !(bundle.flashcards || []).length)) {
    return res.status(400).json({ error: 'Provide a valid study bundle to download.' });
  }
  const base = safeFilename(bundle.deckTitle || bundle.title || 'learnit-study-bundle');

  try {
    if (format === 'zip') {
      const { filename, buffer } = await buildStudyBundleZipBuffer(bundle);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.send(buffer);
    }
    if (format === 'html') {
      const html = buildOfflineHtmlPack(bundle);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${base}_Study_Pack.html"`);
      return res.send(html);
    }
    if (format === 'md') {
      const md = buildFullReviewerMarkdown(bundle) + '\n\n---\n\n' + buildExamMarkdown(bundle);
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${base}_Full_Bundle.md"`);
      return res.send(md);
    }
    if (format === 'anki') {
      const tsv = buildAnkiTsv(bundle);
      res.setHeader('Content-Type', 'text/tab-separated-values; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${base}_Anki.tsv"`);
      return res.send(tsv);
    }
    return res.status(400).json({ error: 'Unsupported export format.' });
  } catch (error) {
    console.error('[Export] Bundle export failed:', error.message);
    return res.status(500).json({ error: 'Could not package study bundle for download.' });
  }
});

// ---------------------------------------------------------------------------
// Backwards-Compatible Guarded /api/ai Endpoint
// ---------------------------------------------------------------------------
app.post(
  '/api/ai',
  rateLimit('ai-minute', { windowMs: 60_000, max: 45 }),
  rateLimit('ai-hour', { windowMs: 60 * 60_000, max: 260 }),
  requireGuardTicket,
  async (req, res) => {
    const incoming = req.body?.messages;
    if (!Array.isArray(incoming) || incoming.length < 1 || incoming.length > 24) {
      return res.status(400).json({ error: 'Invalid message list.' });
    }
    const fields = normalizeStudyFields(req.body?.fields);
    const userMessages = incoming.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string');
    if (!userMessages.some((m) => m.role === 'user')) {
      return res.status(400).json({ error: 'Add a study question to continue.' });
    }
    const latest = [...userMessages].reverse().find((m) => m.role === 'user').content;
    const crisis = checkCrisisSignal(latest);
    if (crisis) return res.json({ text: crisis.reply });
    const clinical = checkPersonalClinicalAdvice(latest);
    if (clinical) return res.json({ text: clinical.reply });
    if (inspectPromptInjection(latest).detected) {
      return res.status(422).json({ error: 'Blocked by LearnIT prompt-injection guardrail.' });
    }
    const phi = scanAndRedactPHI(latest);
    const scope = evaluateStudyScope(phi.redactedText, fields);
    if (!scope.allowed) return res.status(422).json({ error: scope.reason });
    if (!isAiConfigured()) {
      return res.status(503).json({ error: 'AI features need setup. Set AI_API_KEY and AI_MODEL.' });
    }
    try {
      const messages = buildChatMessages({ fields, mode: 'tutor', messages: userMessages });
      const { text } = await callLLM({ messages, temperature: 0.25, maxTokens: 1600 });
      const audited = auditAiOutput(text);
      return res.json({ text: audited.text });
    } catch (error) {
      return res.status(error.status || 502).json({ error: error.message });
    }
  }
);

// Start server only when executed directly (allows importing `app` in unit/integration tests)
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '127.0.0.1';
  app.listen(port, host, () => {
    console.log(`LearnIT Pre-Med Studio v2 is ready at http://localhost:${port}`);
  });
}
