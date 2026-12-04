/**
 * LearnIT Multi-Source Pre-Med & Biomedical Literature Engine
 *
 * Authoritative public open-access sources (no API keys required):
 *  1. NCBI Bookshelf & StatPearls (NIH / NLM open textbooks & clinical reviews)
 *  2. MedlinePlus Health Topics (NIH / NLM authoritative topic summaries)
 *  3. Europe PMC (biomedical literature, abstracts, citation counts, open access)
 *  4. OpenAlex (open scholarly graph, biomedical/science works, citation counts, OA PDFs)
 *  5. PubMed (NCBI biomedical index, polite rate-queued)
 *  6. PubChem PUG REST (NIH drug & biomolecule quick-reference cards)
 */

import { SUPPORTED_FIELDS, normalizeStudyFields } from './guardrails.js';

const CACHE_TTL_MS = 12 * 60 * 1000;
const MAX_CACHE_ENTRIES = 250;
const searchCache = new Map();

let eutilsQueue = Promise.resolve();
let lastEutilsRequest = 0;

async function fetchEutils(url) {
  const apiKey = process.env.NCBI_API_KEY || '';
  const target = new URL(url.toString());
  if (apiKey) target.searchParams.set('api_key', apiKey);
  const minInterval = apiKey ? 120 : 380;

  const task = eutilsQueue.then(async () => {
    const pause = Math.max(0, minInterval - (Date.now() - lastEutilsRequest));
    if (pause) await new Promise((resolve) => setTimeout(resolve, pause));
    lastEutilsRequest = Date.now();
    return fetch(target, {
      headers: { 'User-Agent': 'LearnIT-PreMed/2.0 (NCBI E-utilities educational library)' },
      signal: AbortSignal.timeout(11000)
    });
  });
  eutilsQueue = task.then(() => undefined, () => undefined);
  return task;
}

export const FIELD_SEARCH_PROFILES = {
  'Pre-Med Core': {
    search: [
      'human physiology', 'biochemistry', 'cell biology', 'molecular biology', 'anatomy',
      'organic chemistry', 'pathophysiology', 'genetics', 'immunology', 'biostatistics', 'medical education'
    ],
    relevant: [
      'anatom', 'physiolog', 'biochem', 'cell', 'molecular', 'genetic', 'enzyme', 'metabol',
      'acid-base', 'homeostas', 'immun', 'pathophysiolog', 'microbiolog', 'biostat', 'epidemiolog',
      'organic chem', 'receptor', 'hormon', 'neuron', 'cardiac', 'renal', 'pulmonary', 'clinical'
    ]
  },
  Biology: {
    search: [
      'cell biology', 'molecular biology', 'genetics', 'human biology', 'microbiology',
      'physiology', 'developmental biology', 'histology', 'evolutionary biology'
    ],
    relevant: [
      'biolog', 'cell', 'genetic', 'dna', 'rna', 'protein', 'enzyme', 'mitosis', 'meiosis',
      'evolution', 'histolog', 'embryolog', 'microb', 'ecolog', 'botan', 'zoolog', 'organelle', 'physiolog'
    ]
  },
  MLS: {
    search: [
      'medical laboratory science', 'clinical laboratory', 'laboratory medicine', 'laboratory diagnosis',
      'diagnostic testing', 'hematology', 'transfusion', 'blood bank', 'clinical chemistry', 'immunohematology'
    ],
    relevant: [
      'laborator', 'diagnostic', 'test', 'assay', 'specimen', 'transfusion', 'blood bank',
      'blood cell', 'hematolog', 'haematolog', 'coagulation', 'clinical chemistry', 'cytolog',
      'histopatholog', 'microbiolog', 'urinalysis', 'serology', 'quality control', 'hemoglobin', 'pcr', 'elisa'
    ]
  },
  Nursing: {
    search: [
      'nursing', 'nursing care', 'patient care', 'nursing practice', 'nursing education',
      'nursing assessment', 'nursing intervention', 'clinical nursing'
    ],
    relevant: [
      'nurs', 'patient care', 'care delivery', 'clinical practice', 'nursing education',
      'nursing assessment', 'nursing intervention', 'medication safety', 'therapeutic communication',
      'vital sign', 'infection control', 'maternal', 'pediatric', 'triage'
    ]
  },
  Psychology: {
    search: [
      'psychology', 'psychological', 'cognitive', 'behavior', 'behaviour', 'psychometrics',
      'psychotherapy', 'mental health', 'developmental psychology', 'neuropsychology'
    ],
    relevant: [
      'psycholog', 'cognit', 'behavior', 'behaviour', 'mental health', 'psychometric', 'personality',
      'psychotherap', 'developmental', 'learning', 'memory', 'social psychology', 'neuropsych',
      'conditioning', 'emotion', 'stress', 'disorder', 'dsm'
    ]
  },
  Pharmacy: {
    search: [
      'pharmacy', 'pharmacist', 'pharmaceutical', 'pharmacology', 'pharmacotherapy',
      'pharmaceutics', 'medication safety', 'clinical pharmacy', 'pharmacokinetics'
    ],
    relevant: [
      'pharmac', 'medicine', 'medication', 'drug', 'pharmaceutical', 'dispensing', 'pharmacotherapy',
      'pharmaceutics', 'pharmacognosy', 'pharmacology', 'toxicology', 'dosage form', 'medicinal chemistry',
      'bioavailability', 'clearance', 'receptor', 'adverse', 'antimicrobial'
    ]
  }
};

function decodeXmlEntities(text = '') {
  return String(text)
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&');
}

function cleanSnippet(value = '', maxLen = 420) {
  return decodeXmlEntities(String(value || ''))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function buildScopedEntrezQuery(query, fields, db) {
  const safeFields = normalizeStudyFields(fields);
  const isAll = safeFields.length >= SUPPORTED_FIELDS.length - 1;
  const tag = db === 'pubmed' ? '[Title/Abstract]' : '';
  const cleanQ = query.replace(/"/g, '').trim();
  const topic = /\s/.test(cleanQ) ? `"${cleanQ}"${tag}` : `${cleanQ}${tag}`;

  if (db === 'books') {
    // Bookshelf is already 100% NIH biomedical textbooks & StatPearls — keep query clean so StatPearls hits cleanly!
    return cleanQ;
  }
  if (isAll) {
    return `${topic}`;
  }
  const terms = [...new Set(safeFields.flatMap((f) => (FIELD_SEARCH_PROFILES[f]?.search || []).slice(0, 5)))];
  if (!terms.length) return topic;
  const context = terms.map((t) => `"${t}"${tag}`).join(' OR ');
  return `(${topic}) AND (${context})`;
}

// 1. NCBI Bookshelf & StatPearls
async function searchBookshelf(query, fields = []) {
  const searchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
  searchUrl.search = new URLSearchParams({
    db: 'books',
    term: buildScopedEntrezQuery(query, fields, 'books'),
    retmode: 'json',
    retmax: '8',
    sort: 'relevance'
  }).toString();

  const searchRes = await fetchEutils(searchUrl);
  if (!searchRes.ok) throw new Error(`NCBI Bookshelf returned ${searchRes.status}`);
  const searchData = await searchRes.json();
  const ids = searchData.esearchresult?.idlist || [];
  const count = Number(searchData.esearchresult?.count || 0);
  if (!ids.length) return { count, results: [] };

  const summaryUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi');
  summaryUrl.search = new URLSearchParams({
    db: 'books',
    id: ids.join(','),
    retmode: 'json'
  }).toString();
  const summaryRes = await fetchEutils(summaryUrl);
  if (!summaryRes.ok) throw new Error(`NCBI Bookshelf summaries returned ${summaryRes.status}`);
  const summaryData = await summaryRes.json();
  const summary = summaryData.result || {};

  const results = ids.map((uid) => {
    const item = summary[uid] || {};
    const authors = (item.authors || [])
      .slice(0, 3)
      .map((a) => (typeof a === 'string' ? a : a.name))
      .filter(Boolean);
    const accession = item.bookaccession || item.uid || uid;
    const venue = item.booktitle || item.publisher || item.source || 'NCBI Bookshelf';
    const isStatPearls = /statpearls/i.test(venue) || /statpearls/i.test(item.publisher || '');
    const title = item.title || item.chapter || item.booktitle || 'NCBI Bookshelf chapter';
    const url = `https://www.ncbi.nlm.nih.gov/books/${encodeURIComponent(accession)}/`;
    return {
      id: `book-${uid}`,
      title: cleanSnippet(title, 240),
      authors,
      venue,
      year: String(item.pubdate || '').match(/\b(19|20)\d{2}\b/)?.[0] || '',
      url,
      fullText: url,
      doi: '',
      snippet: item.text ? cleanSnippet(item.text) : (isStatPearls ? 'Peer-reviewed clinical and foundational review chapter from StatPearls on NCBI Bookshelf.' : `Open-access biomedical textbook section from ${venue}.`),
      provider: isStatPearls ? 'StatPearls (NIH)' : 'NCBI Bookshelf',
      type: isStatPearls ? 'Peer-reviewed chapter' : 'Open textbook chapter',
      evidenceTier: isStatPearls ? 'statpearls' : 'textbook',
      citations: null
    };
  });

  return { count, results };
}

// 2. PubMed (NCBI)
async function searchPubMed(query, fields = []) {
  const searchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
  const scoped = buildScopedEntrezQuery(query, fields, 'pubmed');
  searchUrl.search = new URLSearchParams({
    db: 'pubmed',
    term: scoped,
    retmode: 'json',
    retmax: '8',
    sort: 'relevance'
  }).toString();

  const searchRes = await fetchEutils(searchUrl);
  if (!searchRes.ok) throw new Error(`PubMed returned ${searchRes.status}`);
  const searchData = await searchRes.json();
  const ids = searchData.esearchresult?.idlist || [];
  const count = Number(searchData.esearchresult?.count || 0);
  if (!ids.length) return { count, results: [] };

  const summaryUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi');
  summaryUrl.search = new URLSearchParams({
    db: 'pubmed',
    id: ids.join(','),
    retmode: 'json'
  }).toString();
  const summaryRes = await fetchEutils(summaryUrl);
  if (!summaryRes.ok) throw new Error(`PubMed summaries returned ${summaryRes.status}`);
  const summaryData = await summaryRes.json();
  const summary = summaryData.result || {};

  const results = ids.map((pmid) => {
    const item = summary[pmid] || {};
    const pubTypes = Array.isArray(item.pubtype) ? item.pubtype : [];
    const isReview = pubTypes.some((t) => /review/i.test(t));
    const doiObj = (item.articleids || []).find((x) => x.idtype === 'doi');
    const pmcObj = (item.articleids || []).find((x) => x.idtype === 'pmc');
    const fullText = pmcObj?.value ? `https://pmc.ncbi.nlm.nih.gov/articles/${encodeURIComponent(pmcObj.value)}/` : '';
    return {
      id: `pubmed-${pmid}`,
      title: cleanSnippet(item.title || 'Untitled PubMed record', 260),
      authors: (item.authors || []).slice(0, 3).map((a) => a.name).filter(Boolean),
      venue: item.fulljournalname || item.source || 'PubMed',
      year: String(item.pubdate || '').match(/\b(19|20)\d{2}\b/)?.[0] || '',
      url: `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pmid)}/`,
      fullText,
      doi: doiObj?.value || '',
      snippet: '',
      provider: 'PubMed',
      type: isReview ? 'Review article' : (fullText ? 'Open-access article' : 'Research article'),
      evidenceTier: isReview ? 'review' : 'journal',
      citations: null
    };
  });

  return { count, results };
}

// 3. MedlinePlus Health Topics (NIH / NLM XML Web Service)
async function searchMedlinePlus(query) {
  const url = new URL('https://wsearch.nlm.nih.gov/ws/query');
  url.search = new URLSearchParams({
    db: 'healthTopics',
    term: query,
    retmax: '5'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-PreMed/2.0 (NIH MedlinePlus educational search)' },
    signal: AbortSignal.timeout(9000)
  });
  if (!res.ok) throw new Error(`MedlinePlus returned ${res.status}`);
  const xml = await res.text();
  const countMatch = xml.match(/<count>(\d+)<\/count>/i);
  const count = countMatch ? Number(countMatch[1]) : 0;

  const results = [];
  const docRegex = /<document\b[^>]*url="([^"]+)"[^>]*>([\s\S]*?)<\/document>/gi;
  let match;
  let idx = 0;
  while ((match = docRegex.exec(xml)) !== null && idx < 5) {
    idx += 1;
    const docUrl = decodeXmlEntities(match[1]);
    const inner = match[2];
    const extractContent = (name) => {
      const re = new RegExp(`<content\\s+name="${name}"[^>]*>([\\s\\S]*?)<\\/content>`, 'i');
      const m = inner.match(re);
      return m ? cleanSnippet(m[1], 420) : '';
    };
    const title = extractContent('title');
    const summary = extractContent('FullSummary') || extractContent('snippet');
    const org = extractContent('organizationName') || 'National Library of Medicine (NIH)';
    if (!title || !/^https:\/\//i.test(docUrl)) continue;
    results.push({
      id: `medlineplus-${idx}-${normalizeSearchText(title).slice(0, 24)}`,
      title,
      authors: ['U.S. National Library of Medicine'],
      venue: `MedlinePlus · ${org}`,
      year: '',
      url: docUrl,
      fullText: docUrl,
      doi: '',
      snippet: summary,
      provider: 'MedlinePlus (NIH)',
      type: 'NIH health reference',
      evidenceTier: 'nih_ref',
      citations: null
    });
  }

  return { count, results };
}

// 4. Europe PMC (Abstracts + Citations + Open Access)
async function searchEuropePmc(query, fields = []) {
  const safeFields = normalizeStudyFields(fields);
  const isAll = safeFields.length >= SUPPORTED_FIELDS.length - 1;
  const cleanQ = query.replace(/"/g, '').trim();
  const fieldTerms = [...new Set(safeFields.flatMap((f) => (FIELD_SEARCH_PROFILES[f]?.search || []).slice(0, 4)))];
  const epmcQuery =
    !isAll && fieldTerms.length
      ? `(${cleanQ}) AND (${fieldTerms.map((t) => `"${t}"`).join(' OR ')})`
      : cleanQ;

  const url = new URL('https://www.ebi.ac.uk/europepmc/webservices/rest/search');
  url.search = new URLSearchParams({
    query: epmcQuery,
    format: 'json',
    pageSize: '8',
    resultType: 'core',
    sort: 'CITED desc'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-PreMed/2.0 (Europe PMC educational search)' },
    signal: AbortSignal.timeout(11000)
  });
  if (!res.ok) throw new Error(`Europe PMC returned ${res.status}`);
  const data = await res.json();
  const rows = data.resultList?.result || [];

  const results = rows.map((item) => {
    const pmid = item.pmid || (item.source === 'MED' ? item.id : '');
    const pmcid = item.pmcid || '';
    const doi = item.doi || '';
    const isOA = item.isOpenAccess === 'Y';
    const isReview = /review/i.test(String(item.pubTypeList?.pubType?.join(' ') || ''));
    const fullText = isOA
      ? item.fullTextUrlList?.fullTextUrl?.find((link) => /^https:\/\//i.test(link.url || ''))?.url ||
        (pmcid ? `https://europepmc.org/articles/${encodeURIComponent(pmcid)}` : '')
      : '';
    const recordUrl = pmid
      ? `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pmid)}/`
      : pmcid
        ? `https://europepmc.org/articles/${encodeURIComponent(pmcid)}`
        : doi
          ? `https://doi.org/${encodeURIComponent(doi)}`
          : `https://europepmc.org/search?query=${encodeURIComponent(query)}`;

    return {
      id: `epmc-${item.source || 'record'}-${item.id}`,
      title: cleanSnippet(item.title || 'Untitled Europe PMC record', 260),
      authors: String(item.authorString || '')
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean)
        .slice(0, 3),
      venue: item.journalTitle || item.bookOrReportDetails?.publisher || 'Europe PMC',
      year: String(item.pubYear || ''),
      url: recordUrl,
      fullText,
      doi,
      snippet: cleanSnippet(item.abstractText),
      provider: 'Europe PMC',
      type: isReview ? 'Review article' : isOA ? 'Open-access article' : 'Research article',
      evidenceTier: isReview ? 'review' : isOA ? 'open_access' : 'journal',
      citations: Number.isFinite(Number(item.citedByCount)) ? Number(item.citedByCount) : null
    };
  });

  return { count: Number(data.hitCount || 0), results };
}

// 5. OpenAlex (Scholarly biomedical & life sciences index with OA PDFs & citations)
function reconstructOpenAlexAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (pos < 120) words[pos] = word;
    }
  }
  return cleanSnippet(words.filter(Boolean).join(' '), 400);
}

async function searchOpenAlex(query) {
  const url = new URL('https://api.openalex.org/works');
  url.search = new URLSearchParams({
    search: query,
    filter: 'type:article|review|book-chapter,is_retracted:false',
    'per-page': '7',
    sort: 'relevance_score:desc',
    select: 'id,doi,display_name,publication_year,cited_by_count,type,open_access,primary_location,authorships,abstract_inverted_index,primary_topic'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-PreMed/2.0 (mailto:learnit-study@example.org)' },
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) throw new Error(`OpenAlex returned ${res.status}`);
  const data = await res.json();
  const rows = data.results || [];

  // Filter OpenAlex broadly to health / life / chemical / behavioral sciences when domain metadata is present
  const allowedDomains = new Set(['Health Sciences', 'Life Sciences', 'Physical Sciences', 'Social Sciences']);
  const results = rows
    .filter((w) => {
      const domain = w.primary_topic?.domain?.display_name || '';
      return !domain || allowedDomains.has(domain);
    })
    .map((work) => {
      const doi = String(work.doi || '').replace(/^https?:\/\/doi\.org\//i, '');
      const oaUrl = work.open_access?.oa_url || work.primary_location?.pdf_url || '';
      const landing = work.primary_location?.landing_page_url || (doi ? `https://doi.org/${encodeURIComponent(doi)}` : work.id);
      const safeLanding = /^https:\/\//i.test(landing || '') ? landing : '';
      const safeFullText = /^https:\/\//i.test(oaUrl || '') ? oaUrl : '';
      const authors = (work.authorships || [])
        .slice(0, 3)
        .map((a) => a.author?.display_name)
        .filter(Boolean);
      const venue = work.primary_location?.source?.display_name || work.primary_topic?.subfield?.display_name || 'OpenAlex';
      const isReview = work.type === 'review';
      const isBook = work.type === 'book-chapter' || work.type === 'book';
      return {
        id: `openalex-${String(work.id || Math.random()).split('/').pop()}`,
        title: cleanSnippet(work.display_name || 'Untitled scholarly work', 260),
        authors,
        venue,
        year: String(work.publication_year || ''),
        url: safeLanding,
        fullText: safeFullText,
        doi,
        snippet: reconstructOpenAlexAbstract(work.abstract_inverted_index),
        provider: 'OpenAlex',
        type: isBook ? 'Book or chapter' : isReview ? 'Review article' : safeFullText ? 'Open-access article' : 'Scholarly work',
        evidenceTier: isBook ? 'textbook' : isReview ? 'review' : safeFullText ? 'open_access' : 'journal',
        citations: Number.isFinite(Number(work.cited_by_count)) ? Number(work.cited_by_count) : null
      };
    })
    .filter((item) => item.url);

  return { count: Number(data.meta?.count || 0), results };
}

// 6. PubChem Compound Quick-Reference Card (NIH — activates when query looks like a compound/drug/biomolecule)
async function searchPubChemCompound(query) {
  const clean = String(query || '').trim();
  // Only query PubChem for concise single/two-word chemical/drug/biomolecule names
  if (!clean || clean.length < 3 || clean.length > 42 || clean.split(/\s+/).length > 2) {
    return null;
  }
  if (/^(what|how|why|the|and|for|study|nursing|psychology|anatomy|physiology|research|blood|cell|history|ethics)\b/i.test(clean)) {
    return null;
  }
  const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(clean)}/property/Title,MolecularFormula,MolecularWeight,IUPACName,XLogP,HBondDonorCount,HBondAcceptorCount/JSON`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-PreMed/2.0 (NIH PubChem educational lookup)' },
    signal: AbortSignal.timeout(5500)
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const prop = data?.PropertyTable?.Properties?.[0];
  if (!prop?.CID) return null;
  return {
    cid: prop.CID,
    title: prop.Title || clean,
    formula: prop.MolecularFormula || '',
    molecularWeight: prop.MolecularWeight ? `${prop.MolecularWeight} g/mol` : '',
    iupacName: prop.IUPACName || '',
    xLogP: prop.XLogP ?? null,
    hDonors: prop.HBondDonorCount ?? null,
    hAcceptors: prop.HBondAcceptorCount ?? null,
    url: `https://pubchem.ncbi.nlm.nih.gov/compound/${encodeURIComponent(prop.CID)}`
  };
}

// ---------------------------------------------------------------------------
// Deduplication & Weighted Relevance Ranking
// ---------------------------------------------------------------------------
const STOP_WORDS = new Set([
  'and', 'the', 'for', 'with', 'from', 'into', 'about', 'what', 'how', 'why',
  'theory', 'study', 'studies', 'basic', 'basics', 'introduction', 'overview', 'of', 'in', 'to', 'a', 'an'
]);

function scoreResult(item, query, fields) {
  const qNorm = normalizeSearchText(query);
  const terms = qNorm.split(/\s+/).filter((t) => t.length > 2 && !STOP_WORDS.has(t));
  const titleNorm = normalizeSearchText(item.title);
  const bodyNorm = normalizeSearchText([item.title, item.snippet, item.venue, item.provider].join(' '));

  let score = 0;

  // Query phrase & token match
  if (titleNorm.includes(qNorm) && qNorm.length > 2) score += 42;
  if (terms.length) {
    let titleHits = 0;
    let bodyHits = 0;
    for (const term of terms) {
      const stem = term.endsWith('y') && term.length > 4 ? term.slice(0, -1) : term;
      if (titleNorm.includes(term) || titleNorm.includes(stem)) titleHits += 1;
      if (bodyNorm.includes(term) || bodyNorm.includes(stem)) bodyHits += 1;
    }
    const bodyRatio = bodyHits / terms.length;
    const titleRatio = titleHits / terms.length;
    if (bodyRatio < 0.5) return -1; // Drop completely unrelated noise
    score += titleRatio * 34 + bodyRatio * 22;
  }

  // Course field relevance bonus
  const safeFields = normalizeStudyFields(fields);
  const relevantTerms = [...new Set(safeFields.flatMap((f) => FIELD_SEARCH_PROFILES[f]?.relevant || []))];
  const fieldMatched = relevantTerms.some((t) => bodyNorm.includes(normalizeSearchText(t)));
  if (fieldMatched) score += 16;

  // Authoritative evidence tier bonus (prioritizes student-friendly textbooks, StatPearls, NIH & reviews)
  const tierBonus = {
    statpearls: 26,
    textbook: 24,
    nih_ref: 22,
    review: 16,
    open_access: 12,
    journal: 6
  };
  score += tierBonus[item.evidenceTier] || 4;

  // Full text & abstract bonus
  if (item.fullText) score += 8;
  if (item.snippet && item.snippet.length > 60) score += 6;

  // Citation & recency signals
  if (item.citations && item.citations >= 50) score += Math.min(14, Math.log10(item.citations) * 5);
  const yearNum = Number(item.year);
  if (yearNum >= 2020) score += 6;
  else if (yearNum >= 2015) score += 3;

  return Math.round(score);
}

function mergeAndRankResults(rawList, query, fields) {
  const byKey = new Map();
  for (const item of rawList) {
    if (!item?.title || !item?.url) continue;
    const key = (item.doi ? `doi:${item.doi}` : normalizeSearchText(item.title)).toLowerCase();
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...item, providers: [item.provider] });
      continue;
    }
    existing.providers = [...new Set([...existing.providers, item.provider])];
    if ((!existing.snippet || existing.snippet.length < 70) && item.snippet) existing.snippet = item.snippet;
    if (!existing.fullText && item.fullText) existing.fullText = item.fullText;
    if (!existing.citations && item.citations) existing.citations = item.citations;
    if (!existing.doi && item.doi) existing.doi = item.doi;
    if (existing.evidenceTier === 'journal' && item.evidenceTier !== 'journal') {
      existing.evidenceTier = item.evidenceTier;
      existing.type = item.type;
    }
  }

  return [...byKey.values()]
    .map((item) => ({ ...item, relevanceScore: scoreResult(item, query, fields) }))
    .filter((item) => item.relevanceScore > 0)
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 28);
}

function setCache(key, value) {
  if (searchCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey) searchCache.delete(oldestKey);
  }
  searchCache.set(key, { time: Date.now(), value });
}

export async function searchPreMedSources(query, requestedFields = []) {
  const fields = normalizeStudyFields(requestedFields);
  const cacheKey = `${fields.slice().sort().join(',')}|${query.toLowerCase()}`;
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
    return cached.value;
  }

  const settled = await Promise.allSettled([
    searchBookshelf(query, fields),
    searchMedlinePlus(query),
    searchEuropePmc(query, fields),
    searchOpenAlex(query),
    searchPubMed(query, fields),
    searchPubChemCompound(query)
  ]);

  const [booksRes, medlineRes, epmcRes, openAlexRes, pubmedRes, pubchemRes] = settled;
  const primarySettled = [booksRes, medlineRes, epmcRes, openAlexRes, pubmedRes];
  if (primarySettled.every((r) => r.status === 'rejected')) {
    throw new Error('All biomedical literature services are temporarily unavailable.');
  }

  const combined = [
    ...(booksRes.status === 'fulfilled' ? booksRes.value.results : []),
    ...(medlineRes.status === 'fulfilled' ? medlineRes.value.results : []),
    ...(epmcRes.status === 'fulfilled' ? epmcRes.value.results : []),
    ...(openAlexRes.status === 'fulfilled' ? openAlexRes.value.results : []),
    ...(pubmedRes.status === 'fulfilled' ? pubmedRes.value.results : [])
  ];

  const results = mergeAndRankResults(combined, query, fields);
  const compound = pubchemRes.status === 'fulfilled' ? pubchemRes.value : null;

  const value = {
    query,
    fields,
    compound,
    results,
    counts: {
      bookshelf: booksRes.status === 'fulfilled' ? booksRes.value.count : null,
      medlineplus: medlineRes.status === 'fulfilled' ? medlineRes.value.count : null,
      europepmc: epmcRes.status === 'fulfilled' ? epmcRes.value.count : null,
      openalex: openAlexRes.status === 'fulfilled' ? openAlexRes.value.count : null,
      pubmed: pubmedRes.status === 'fulfilled' ? pubmedRes.value.count : null
    },
    errors: {
      bookshelf: booksRes.status === 'rejected' ? 'NCBI Bookshelf / StatPearls unavailable.' : '',
      medlineplus: medlineRes.status === 'rejected' ? 'NIH MedlinePlus unavailable.' : '',
      europepmc: epmcRes.status === 'rejected' ? 'Europe PMC unavailable.' : '',
      openalex: openAlexRes.status === 'rejected' ? 'OpenAlex unavailable.' : '',
      pubmed: pubmedRes.status === 'rejected' ? 'PubMed unavailable.' : ''
    }
  };

  setCache(cacheKey, value);
  return value;
}
