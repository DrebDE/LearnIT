/**
 * LearnIT Complete Study Bundle Exporter
 * Generates self-contained offline HTML study packs, full Markdown guides,
 * separate Exam + Answer Key sheets, Anki (.tsv) decks, portable JSON backups,
 * and bundled .zip archives (via JSZip).
 */

import JSZip from 'jszip';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function safeFilename(name, fallback = 'learnit-study-bundle') {
  const clean = String(name || '')
    .replace(/[^a-z0-9\-_\s]+/gi, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 64);
  return clean || fallback;
}

function renderInlineMd(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
}

function renderMarkdownHtml(raw) {
  const lines = String(raw || '').replace(/\r\n?/g, '\n').split('\n');
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      const lvl = Math.min(4, Math.max(2, h[1].length));
      html.push(`<h${lvl}>${renderInlineMd(h[2].trim())}</h${lvl}>`);
      i += 1;
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      html.push(
        `<table><thead><tr>${headers.map((c) => `<th>${renderInlineMd(c)}</th>`).join('')}</tr></thead><tbody>${rows
          .map((r) => `<tr>${headers.map((_, idx) => `<td>${renderInlineMd(r[idx] || '')}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`
      );
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      const q = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        q.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      html.push(`<blockquote>${q.map(renderInlineMd).join('<br>')}</blockquote>`);
      continue;
    }
    if (/^\s*[-*•]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMd(lines[i].replace(/^\s*[-*•]\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMd(lines[i].replace(/^\s*\d+[.)]\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }
    const p = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i])
    ) {
      if (lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) break;
      p.push(lines[i]);
      i += 1;
    }
    html.push(`<p>${p.map(renderInlineMd).join('<br>')}</p>`);
  }
  return html.join('\n');
}

export function buildAnkiTsv(bundle) {
  const cleanCell = (s) => String(s || '').replace(/\t/g, ' ').replace(/\r?\n/g, '<br>').trim();
  return (bundle.flashcards || [])
    .map((c) => {
      const front = cleanCell(c.front) + (c.hint ? `<br><br><i>Hint: ${cleanCell(c.hint)}</i>` : '');
      const back = cleanCell(c.back) + (c.sourceRef ? `<br><small>Source: ${cleanCell(c.sourceRef)}</small>` : '');
      const tags = ['LearnIT', c.tag, c.difficulty, c.cardType]
        .filter(Boolean)
        .map((t) => String(t).replace(/\s+/g, '_'))
        .join(' ');
      return `${front}\t${back}\t${tags}`;
    })
    .join('\n');
}

export function buildFullReviewerMarkdown(bundle) {
  const title = bundle.deckTitle || bundle.title || 'LearnIT Study Bundle';
  const lines = [
    `# ${title}`,
    `> Track: ${bundle.field || 'Health Sciences'} · Exported ${new Date().toLocaleDateString()} · For educational study only`,
    ''
  ];

  if (bundle.conceptOutline?.length) {
    lines.push('## Concept Map', '');
    bundle.conceptOutline.forEach((o, i) => lines.push(`${i + 1}. **${o.heading}** — ${o.summary}`));
    lines.push('');
  }
  if (bundle.highYieldPearls?.length) {
    lines.push('## High-Yield Pearls', '');
    bundle.highYieldPearls.forEach((p) => lines.push(`- **${p.title}** (${p.tag || 'Pearl'}): ${p.detail}`));
    lines.push('');
  }
  if (bundle.commonTraps?.length) {
    lines.push('## Common Exam Traps', '');
    bundle.commonTraps.forEach((t) => lines.push(`- **Trap:** ${t.trap}  \n  **Fix:** ${t.correction}`));
    lines.push('');
  }
  if (bundle.keyTerms?.length) {
    lines.push('## Key Terminology', '', '| Term | Definition | Context |', '| --- | --- | --- |');
    bundle.keyTerms.forEach((k) =>
      lines.push(`| **${String(k.term || '').replace(/\|/g, '/')}** | ${String(k.definition || '').replace(/\|/g, '/')} | ${String(k.context || '').replace(/\|/g, '/')} |`)
    );
    lines.push('');
  }
  lines.push('## Detailed Teaching Reviewer', '', bundle.reviewer || '', '');
  if (bundle.plainLanguage) {
    lines.push('## Plain-Language Walkthrough', '', bundle.plainLanguage, '');
  }
  if (bundle.missingTopics?.length) {
    lines.push('## Potential Uncovered Curriculum Topics', '');
    bundle.missingTopics.forEach((m) => lines.push(`- **${m.topic}:** ${m.reason}`));
    lines.push('');
  }
  return lines.join('\n');
}

export function buildExamMarkdown(bundle) {
  const title = bundle.deckTitle || bundle.title || 'LearnIT Practice Exam';
  const letters = ['A', 'B', 'C', 'D'];
  const qs = bundle.hardQuiz || [];
  const lines = [`# ${title} — Practice Exam`, '', '> Test yourself first before scrolling to the Answer Key.', ''];

  qs.forEach((q, idx) => {
    lines.push(`### Question ${idx + 1}${q.bloomLevel ? ` (${q.bloomLevel})` : ''}`);
    if (q.vignette) lines.push(`> ${q.vignette}`, '');
    lines.push(`**${q.question}**`, '');
    (q.options || []).forEach((opt, j) => lines.push(`- **${letters[j]}.** ${opt}`));
    lines.push('');
  });

  lines.push('---', '', '## Answer Key & Explanations', '');
  qs.forEach((q, idx) => {
    lines.push(`### Question ${idx + 1} — Answer: **${letters[q.answer] || 'A'}**`, '', q.explanation || '', '');
    if (Array.isArray(q.distractorNotes) && q.distractorNotes.length === 4) {
      q.distractorNotes.forEach((note, j) => lines.push(`- **${letters[j]}:** ${note}`));
      lines.push('');
    }
  });
  return lines.join('\n');
}

export function buildOfflineHtmlPack(bundle) {
  const title = bundle.deckTitle || bundle.title || 'LearnIT Study Bundle';
  const letters = ['A', 'B', 'C', 'D'];
  const pearlsHtml = (bundle.highYieldPearls || [])
    .map((p) => `<div class="card"><b>${esc(p.title)}</b> <span class="badge">${esc(p.tag || 'Pearl')}</span><p>${esc(p.detail)}</p></div>`)
    .join('');
  const trapsHtml = (bundle.commonTraps || [])
    .map((t) => `<div class="trap"><b>Trap:</b> ${esc(t.trap)}<br><b>Fix:</b> ${esc(t.correction)}</div>`)
    .join('');
  const termsHtml = (bundle.keyTerms || [])
    .map((k) => `<tr><td><b>${esc(k.term)}</b></td><td>${esc(k.definition)}</td><td>${esc(k.context || '')}</td></tr>`)
    .join('');
  const cardsHtml = (bundle.flashcards || [])
    .map(
      (c, i) => `
      <details class="fc">
        <summary><span class="num">#${i + 1}</span> ${esc(c.front)} ${c.tag ? `<span class="badge">${esc(c.tag)}</span>` : ''}</summary>
        ${c.hint ? `<p class="hint"><b>Hint:</b> ${esc(c.hint)}</p>` : ''}
        <div class="ans">${esc(c.back)}</div>
      </details>`
    )
    .join('');
  const quizHtml = (bundle.hardQuiz || [])
    .map(
      (q, i) => `
      <article class="q">
        <div class="q-head"><b>Question ${i + 1}</b> ${q.bloomLevel ? `<span class="badge">${esc(q.bloomLevel)}</span>` : ''}</div>
        ${q.vignette ? `<blockquote>${esc(q.vignette)}</blockquote>` : ''}
        <p class="stem">${esc(q.question)}</p>
        <ol type="A">${(q.options || []).map((o) => `<li>${esc(o)}</li>`).join('')}</ol>
        <details class="key">
          <summary>Show Answer &amp; Rationale</summary>
          <p><b>Correct Answer: ${letters[q.answer] || 'A'}</b> — ${esc(q.explanation || '')}</p>
          ${Array.isArray(q.distractorNotes) && q.distractorNotes.length === 4 ? `<ul>${q.distractorNotes.map((n, j) => `<li><b>${letters[j]}:</b> ${esc(n)}</li>`).join('')}</ul>` : ''}
        </details>
      </article>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — LearnIT Study Bundle</title>
<style>
  body{margin:0;background:#f6f9fb;color:#0f172a;font:15px/1.68 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .wrap{max-width:920px;margin:0 auto;padding:28px 20px 64px}
  header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;padding-bottom:18px;border-bottom:2px solid #0f766e;margin-bottom:24px}
  h1{margin:6px 0 4px;font-size:2rem;line-height:1.18}
  h2{margin:32px 0 12px;padding-bottom:6px;border-bottom:1px solid #dbe5ec;color:#0f172a}
  h3{margin:20px 0 8px}
  .eyebrow{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0f766e;margin:0}
  .meta{color:#64748b;font-size:13px;margin:0}
  .btn{background:#0f766e;color:#fff;border:0;padding:9px 15px;border-radius:6px;font-weight:600;cursor:pointer}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
  .card{background:#fff;border:1px solid #dbe5ec;border-radius:8px;padding:14px}
  .card p{margin:6px 0 0;font-size:13.5px;color:#334155}
  .badge{display:inline-block;padding:2px 7px;border-radius:4px;background:#e6f6f4;color:#0a5751;font-size:11px;font-weight:700;margin-left:6px}
  .trap{padding:12px 14px;border-left:3px solid #b45309;background:#fef3c7;border-radius:6px;margin:8px 0;font-size:13.5px}
  table{width:100%;border-collapse:collapse;background:#fff;margin:12px 0;font-size:13.5px}
  th,td{padding:9px 11px;border:1px solid #dbe5ec;text-align:left;vertical-align:top}
  th{background:#eef4f7}
  blockquote{margin:10px 0;padding:10px 14px;border-left:3px solid #0f766e;background:#eef4f7;border-radius:0 6px 6px 0}
  code{background:#eef4f7;padding:2px 5px;border-radius:4px;font-family:ui-monospace,Consolas,monospace;font-size:13px}
  .section-box{background:#fff;border:1px solid #dbe5ec;border-radius:10px;padding:20px 24px;margin:12px 0}
  .fc{background:#fff;border:1px solid #dbe5ec;border-radius:8px;padding:12px 14px;margin:9px 0}
  .fc summary{font-weight:600;cursor:pointer}
  .fc .num{color:#0f766e;font-weight:700;margin-right:6px}
  .fc .ans{margin-top:10px;padding:10px 12px;border-left:3px solid #0f766e;background:#f6f9fb}
  .fc .hint{font-size:13px;color:#64748b;margin:8px 0 0}
  .q{background:#fff;border:1px solid #dbe5ec;border-radius:8px;padding:16px 18px;margin:12px 0}
  .stem{font-weight:700;margin:8px 0}
  .key{margin-top:10px;padding:10px 12px;background:#eef4f7;border-radius:6px;font-size:13.5px}
  .key summary{font-weight:700;color:#0f766e;cursor:pointer}
  footer{margin-top:40px;padding-top:14px;border-top:1px solid #dbe5ec;font-size:12px;color:#64748b}
  @media print{.btn{display:none!important}body{background:#fff}.section-box,.q,.fc,.card{break-inside:avoid}}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <p class="eyebrow">LEARNIT STUDY BUNDLE · ${esc(bundle.field || 'HEALTH SCIENCES')}</p>
      <h1>${esc(title)}</h1>
      <p class="meta">${(bundle.flashcards || []).length} flashcards · ${(bundle.hardQuiz || []).length} practice questions · Educational study only</p>
    </div>
    <button class="btn" onclick="window.print()">Print / Save PDF</button>
  </header>

  ${pearlsHtml ? `<h2>High-Yield Pearls</h2><div class="grid">${pearlsHtml}</div>` : ''}
  ${trapsHtml ? `<h2>Common Exam Traps</h2>${trapsHtml}` : ''}
  ${termsHtml ? `<h2>Key Terminology</h2><table><thead><tr><th>Term</th><th>Definition</th><th>Context</th></tr></thead><tbody>${termsHtml}</tbody></table>` : ''}

  <h2>Detailed Reviewer</h2>
  <div class="section-box">${renderMarkdownHtml(bundle.reviewer || '')}</div>

  ${bundle.plainLanguage ? `<h2>Plain-Language Guide</h2><div class="section-box">${renderMarkdownHtml(bundle.plainLanguage)}</div>` : ''}

  ${cardsHtml ? `<h2>Active-Recall Flashcards (${(bundle.flashcards || []).length})</h2>${cardsHtml}` : ''}
  ${quizHtml ? `<h2>Practice Exam (${(bundle.hardQuiz || []).length})</h2>${quizHtml}` : ''}

  <footer>Exported from LearnIT · For educational coursework only, not medical or clinical advice.</footer>
</div>
</body>
</html>`;
}

export async function buildStudyBundleZipBuffer(bundle) {
  const zip = new JSZip();
  const base = safeFilename(bundle.deckTitle || bundle.title || 'learnit-study-bundle');
  const folder = zip.folder(base);

  folder.file('01_Offline_Study_Pack.html', buildOfflineHtmlPack(bundle));
  folder.file('02_Teaching_Reviewer.md', buildFullReviewerMarkdown(bundle));
  if ((bundle.flashcards || []).length) {
    folder.file('03_Flashcards_Anki.tsv', buildAnkiTsv(bundle));
  }
  if ((bundle.hardQuiz || []).length) {
    folder.file('04_Practice_Exam_and_Key.md', buildExamMarkdown(bundle));
  }

  const portableJson = {
    format: 'learnit-bundle-v2',
    exportedAt: new Date().toISOString(),
    deckTitle: bundle.deckTitle || bundle.title || 'Untitled Study Bundle',
    title: bundle.title || bundle.deckTitle || 'Study Material',
    field: bundle.field || 'Pre-Med Core',
    examStyle: bundle.examStyle || 'undergrad',
    reviewer: bundle.reviewer || '',
    plainLanguage: bundle.plainLanguage || '',
    highYieldPearls: bundle.highYieldPearls || [],
    commonTraps: bundle.commonTraps || [],
    keyTerms: bundle.keyTerms || [],
    conceptOutline: bundle.conceptOutline || [],
    missingTopics: bundle.missingTopics || [],
    flashcards: bundle.flashcards || [],
    hardQuiz: bundle.hardQuiz || [],
    source: bundle.source || ''
  };
  folder.file('05_LearnIT_Deck_Backup.json', JSON.stringify(portableJson, null, 2));

  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  return { filename: `${base}_Study_Bundle.zip`, buffer };
}
