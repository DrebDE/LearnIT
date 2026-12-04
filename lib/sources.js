/**
 * LearnIT Unified Federated Biomedical & Academic Search Engine
 *
 * Queries 15 authoritative open-access sources in parallel on ONE search so
 * Pre-Med, MedTech (MLS), Nursing, Psychology, Pharmacy, and Biology students
 * never need to leave LearnIT to search external engines:
 *
 *  Knowledge & Clinical Cards (instant in-app reading):
 *   1. Wikipedia Science & Medicine (intro extract + URL)
 *   2. NIH MedlinePlus Health Topics & Lab Tests
 *   3. NLM LOINC Clinical Laboratory Assays (essential for MedTech / MLS)
 *   4. NLM Medical Conditions & ICD-10-CM Codes
 *   5. OpenFDA Official Drug Monographs (MOA, Indications, Adverse Reactions)
 *   6. NIH PubChem Compound Properties (Formula, MW, IUPAC, XLogP)
 *
 *  Unified Ranked Literature, Textbooks & Trials:
 *   7. NCBI Bookshelf & StatPearls (NIH peer-reviewed open textbooks)
 *   8. NCBI PubMed Central / PMC (free full-text open-access articles)
 *   9. Europe PMC (full abstracts, citation counts, open-access PDFs)
 *  10. OpenAlex (250M+ global scholarly works, abstracts, OA PDFs, citations)
 *  11. DOAJ (100% open-access peer-reviewed journal articles + full abstracts)
 *  12. Crossref (worldwide scholarly DOIs, journals, books & chapters)
 *  13. PubMed (NCBI biomedical citation index)
 *  14. ClinicalTrials.gov v2 (NIH clinical studies & trial summaries)
 *  15. Open Library (medical, laboratory & science textbooks)
 *  16. Semantic Scholar (opportunistic / optional SEMANTIC_SCHOLAR_API_KEY)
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
  const minInterval = apiKey ? 120 : 360;

  const task = eutilsQueue.then(async () => {
    const pause = Math.max(0, minInterval - (Date.now() - lastEutilsRequest));
    if (pause) await new Promise((resolve) => setTimeout(resolve, pause));
    lastEutilsRequest = Date.now();
    return fetch(target, {
      headers: { 'User-Agent': 'LearnIT-Library/2.2 (NCBI E-utilities educational search)' },
      signal: AbortSignal.timeout(9500)
    });
  });
  eutilsQueue = task.then(() => undefined, () => undefined);
  return task;
}

export const FIELD_SEARCH_PROFILES = {
  'Pre-Med Core': {
    shortContext: 'physiology OR biochemistry OR anatomy OR medicine',
    search: [
      'human physiology', 'biochemistry', 'cell biology', 'molecular biology', 'anatomy',
      'organic chemistry', 'pathophysiology', 'genetics', 'immunology', 'biostatistics'
    ],
    relevant: [
      'anatom', 'physiolog', 'biochem', 'cell', 'molecular', 'genetic', 'enzyme', 'metabol',
      'acid-base', 'homeostas', 'immun', 'pathophysiolog', 'microbiolog', 'biostat', 'epidemiolog',
      'organic chem', 'receptor', 'hormon', 'neuron', 'cardiac', 'renal', 'pulmonary', 'clinical'
    ]
  },
  Biology: {
    shortContext: 'biology OR molecular OR genetics OR physiology',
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
    shortContext: 'clinical laboratory OR hematology OR microbiology OR diagnostic testing',
    search: [
      'medical laboratory science', 'clinical laboratory', 'laboratory medicine', 'laboratory diagnosis',
      'diagnostic testing', 'hematology', 'transfusion', 'blood bank', 'clinical chemistry',
      'immunohematology', 'clinical microbiology', 'urinalysis', 'histopathology', 'parasitology'
    ],
    relevant: [
      'laborator', 'diagnostic', 'test', 'assay', 'specimen', 'transfusion', 'blood bank', 'blood',
      'hematolog', 'haematolog', 'coagulation', 'clinical chemistry', 'cytolog', 'histopatholog',
      'microbiolog', 'parasitolog', 'urinalysis', 'serology', 'quality control', 'westgard',
      'hemoglobin', 'gram stain', 'culture', 'pcr', 'elisa', 'loinc', 'anemia', 'platelet'
    ]
  },
  Nursing: {
    shortContext: 'nursing OR patient care OR clinical assessment',
    search: [
      'nursing', 'nursing care', 'patient care', 'nursing practice', 'nursing education',
      'nursing assessment', 'nursing intervention', 'clinical nursing'
    ],
    relevant: [
      'nurs', 'patient care', 'care delivery', 'clinical practice', 'nursing education',
      'nursing assessment', 'nursing intervention', 'medication safety', 'therapeutic communication',
      'vital sign', 'infection control', 'maternal', 'pediatric', 'triage', 'care plan'
    ]
  },
  Psychology: {
    shortContext: 'psychology OR cognitive OR behavioral OR neuroscience',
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
    shortContext: 'pharmacology OR pharmacy OR pharmacokinetics OR drug',
    search: [
      'pharmacy', 'pharmacist', 'pharmaceutical', 'pharmacology', 'pharmacotherapy',
      'pharmaceutics', 'medication safety', 'clinical pharmacy', 'pharmacokinetics'
    ],
    relevant: [
      'pharmac', 'medicine', 'medication', 'drug', 'pharmaceutical', 'dispensing', 'pharmacotherapy',
      'pharmaceutics', 'pharmacognosy', 'pharmacology', 'toxicology', 'dosage form', 'medicinal chemistry',
      'bioavailability', 'clearance', 'receptor', 'adverse', 'antimicrobial', 'fda'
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

function cleanText(value = '', maxLen = 2400) {
  return decodeXmlEntities(String(value || ''))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function shorten(value = '', maxLen = 340) {
  const txt = cleanText(value, maxLen + 20);
  if (txt.length <= maxLen) return txt;
  return txt.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
}

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function courseKeywordBoost(fields) {
  const safe = normalizeStudyFields(fields);
  if (safe.length >= SUPPORTED_FIELDS.length - 1) return '';
  if (safe.length === 1) {
    const map = {
      MLS: 'clinical laboratory',
      Nursing: 'nursing',
      Psychology: 'psychology',
      Pharmacy: 'pharmacology',
      Biology: 'biology',
      'Pre-Med Core': 'medicine physiology'
    };
    return map[safe[0]] || '';
  }
  return '';
}

function buildScopedEntrezQuery(query, fields, db) {
  const safeFields = normalizeStudyFields(fields);
  const isAll = safeFields.length >= SUPPORTED_FIELDS.length - 1;
  const cleanQ = query.replace(/"/g, '').trim();
  if (db === 'books' || isAll) return cleanQ;
  const tag = db === 'pubmed' ? '[Title/Abstract]' : '';
  const topic = /\s/.test(cleanQ) ? `"${cleanQ}"${tag}` : `${cleanQ}${tag}`;
  const terms = [...new Set(safeFields.flatMap((f) => (FIELD_SEARCH_PROFILES[f]?.search || []).slice(0, 5)))];
  if (!terms.length) return cleanQ;
  return `(${topic}) AND (${terms.map((t) => `"${t}"${tag}`).join(' OR ')})`;
}

// ---------------------------------------------------------------------------
// A. Instant In-App Knowledge Cards (Wikipedia, MedlinePlus, LOINC, ICD-10, OpenFDA, PubChem)
// ---------------------------------------------------------------------------

// 1. Wikipedia Science & Medicine Overview (readable right inside LearnIT)
async function searchWikipediaOverview(query, fields) {
  const boost = courseKeywordBoost(fields);
  const searchUrl = new URL('https://en.wikipedia.org/w/api.php');
  searchUrl.search = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: boost ? `${query} ${boost}` : query,
    srlimit: '3',
    format: 'json',
    utf8: '1'
  }).toString();

  const searchRes = await fetch(searchUrl, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (educational encyclopedia lookup)' },
    signal: AbortSignal.timeout(6500)
  });
  if (!searchRes.ok) return null;
  const searchData = await searchRes.json();
  let topHit = searchData?.query?.search?.[0];

  // Fallback without boost if boosted search missed an exact topic page
  if (!topHit && boost) {
    searchUrl.search = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: query,
      srlimit: '2',
      format: 'json',
      utf8: '1'
    }).toString();
    const r2 = await fetch(searchUrl, { headers: { 'User-Agent': 'LearnIT-Library/2.2' }, signal: AbortSignal.timeout(5500) });
    if (r2.ok) {
      const d2 = await r2.json();
      topHit = d2?.query?.search?.[0];
    }
  }
  if (!topHit?.title) return null;

  const extractUrl = new URL('https://en.wikipedia.org/w/api.php');
  extractUrl.search = new URLSearchParams({
    action: 'query',
    prop: 'extracts|info',
    inprop: 'url',
    exintro: '1',
    explaintext: '1',
    redirects: '1',
    titles: topHit.title,
    format: 'json'
  }).toString();

  const extRes = await fetch(extractUrl, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2' },
    signal: AbortSignal.timeout(6500)
  });
  if (!extRes.ok) return null;
  const extData = await extRes.json();
  const pages = Object.values(extData?.query?.pages || {});
  const page = pages[0];
  if (!page?.extract || page.extract.length < 60) return null;

  // Guard against unrelated pop-culture pages
  const qNorm = normalizeSearchText(query);
  const titleNorm = normalizeSearchText(page.title);
  const bodyNorm = normalizeSearchText(page.extract.slice(0, 600));
  const sciCheck = /\b(cell|blood|organ|protein|enzyme|acid|bacteria|virus|drug|medicine|medical|clinical|laboratory|disease|syndrome|disorder|nerve|brain|heart|kidney|liver|immune|test|assay|chemical|compound|biology|chemistry|physics|psychology|nursing|pharmacy|anatomy|physiology|gene|dna|rna|hormone|tissue|stain|specimen|hemoglobin|glucose)\b/i.test(
    bodyNorm + ' ' + titleNorm
  );
  if (!sciCheck && !titleNorm.includes(qNorm)) return null;

  return {
    title: page.title,
    extract: cleanText(page.extract, 1500),
    shortExtract: shorten(page.extract, 460),
    url: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/\s+/g, '_'))}`,
    provider: 'Wikipedia'
  };
}

// 2. NIH MedlinePlus Health Topics & Lab Tests
async function searchMedlinePlus(query) {
  const url = new URL('https://wsearch.nlm.nih.gov/ws/query');
  url.search = new URLSearchParams({ db: 'healthTopics', term: query, retmax: '6' }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (NIH MedlinePlus)' },
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`MedlinePlus returned ${res.status}`);
  const xml = await res.text();
  const count = Number(xml.match(/<count>(\d+)<\/count>/i)?.[1] || 0);

  const results = [];
  const docRegex = /<document\b[^>]*url="([^"]+)"[^>]*>([\s\S]*?)<\/document>/gi;
  let match;
  let idx = 0;
  while ((match = docRegex.exec(xml)) !== null && idx < 6) {
    idx += 1;
    const docUrl = decodeXmlEntities(match[1]);
    const inner = match[2];
    const extractContent = (name) => {
      const re = new RegExp(`<content\\s+name="${name}"[^>]*>([\\s\\S]*?)<\\/content>`, 'i');
      const m = inner.match(re);
      return m ? cleanText(m[1], 2200) : '';
    };
    const title = extractContent('title');
    const fullSummary = extractContent('FullSummary') || extractContent('snippet');
    const org = extractContent('organizationName') || 'National Library of Medicine (NIH)';
    if (!title || !/^https:\/\//i.test(docUrl)) continue;
    results.push({
      id: `medlineplus-${idx}-${normalizeSearchText(title).slice(0, 24)}`,
      title: cleanText(title, 220),
      authors: ['U.S. National Library of Medicine'],
      venue: `MedlinePlus · ${org}`,
      year: '',
      url: docUrl,
      fullText: docUrl,
      doi: '',
      snippet: shorten(fullSummary, 340),
      fullSnippet: fullSummary,
      provider: 'MedlinePlus (NIH)',
      type: 'NIH health reference',
      category: 'clinical',
      evidenceTier: 'nih_ref',
      citations: null
    });
  }
  return { count, results };
}

// 3. NLM LOINC Clinical Laboratory Assays (Goldmine for MedTech / MLS)
async function searchLoincLabTests(query) {
  const url = new URL('https://clinicaltables.nlm.nih.gov/api/loinc_items/v3/search');
  url.search = new URLSearchParams({
    terms: query,
    maxList: '12',
    df: 'LOINC_NUM,text',
    ef: 'COMPONENT,METHOD_TYP,LONG_COMMON_NAME'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (NLM LOINC)' },
    signal: AbortSignal.timeout(7000)
  });
  if (!res.ok) return [];
  const data = await res.json();
  const codes = Array.isArray(data?.[1]) ? data[1] : [];
  const extra = data?.[2] || {};
  const display = Array.isArray(data?.[3]) ? data[3] : [];

  const items = [];
  for (let i = 0; i < codes.length; i += 1) {
    const code = codes[i];
    const longName = extra.LONG_COMMON_NAME?.[i] || display[i]?.[1] || '';
    const component = extra.COMPONENT?.[i] || '';
    const method = extra.METHOD_TYP?.[i] || '';
    if (!code || !longName) continue;
    if (/^deprecated\b/i.test(longName) || /phenx/i.test(method) || /phenx/i.test(component)) continue;
    items.push({
      code,
      name: cleanText(longName, 200),
      component: cleanText(component, 120),
      method: cleanText(method, 100),
      url: `https://loinc.org/${encodeURIComponent(code)}/`
    });
    if (items.length >= 6) break;
  }
  return items;
}

// 4. NLM Medical Conditions & ICD-10-CM Codes
async function searchNlmConditions(query) {
  const url = new URL('https://clinicaltables.nlm.nih.gov/api/conditions/v3/search');
  url.search = new URLSearchParams({
    terms: query,
    maxList: '5',
    df: 'primary_name,consumer_name',
    ef: 'icd10cm_codes,synonyms'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (NLM Conditions)' },
    signal: AbortSignal.timeout(6500)
  });
  if (!res.ok) return [];
  const data = await res.json();
  const display = Array.isArray(data?.[3]) ? data[3] : [];
  const extra = data?.[2] || {};
  return display
    .map((row, i) => ({
      name: row?.[0] || row?.[1] || '',
      icd10: extra.icd10cm_codes?.[i] || '',
      synonyms: Array.isArray(extra.synonyms?.[i]) ? extra.synonyms[i].slice(0, 4) : []
    }))
    .filter((c) => c.name);
}

// 5. OpenFDA Official Drug Monograph (Indications, MOA, Adverse Reactions)
async function searchOpenFdaDrug(query) {
  const clean = String(query || '').trim().replace(/[^a-zA-Z0-9\s-]/g, '');
  if (!clean || clean.length < 3 || clean.length > 40 || clean.split(/\s+/).length > 2) return null;
  if (/^(blood|cell|acid|gram|urine|heart|brain|renal|liver|test|study|nurse|memory|anemia|fever|cancer|protein|enzyme)\b/i.test(clean)) {
    return null;
  }
  const encoded = encodeURIComponent(clean.toLowerCase());
  const url = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:"${encoded}"+OR+openfda.brand_name:"${encoded}"&limit=6`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (OpenFDA educational monograph)' },
    signal: AbortSignal.timeout(6500)
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const candidates = Array.isArray(data?.results) ? data.results : [];
  if (!candidates.length) return null;
  // Prefer single-ingredient match over combination pills
  const lowerQ = clean.toLowerCase();
  const rec =
    candidates.find((r) => {
      const g = String(r?.openfda?.generic_name?.[0] || '').toLowerCase();
      return g && !g.includes(' and ') && !g.includes(',') && g.includes(lowerQ);
    }) || candidates[0];
  const ofda = rec.openfda || {};
  const genericName = ofda.generic_name?.[0] || clean;
  const brandNames = (ofda.brand_name || []).slice(0, 4);
  const pharmClass = (ofda.pharm_class_epc || ofda.pharm_class_moa || []).slice(0, 3);
  const route = (ofda.route || []).slice(0, 3);
  const moa = shorten((rec.mechanism_of_action || rec.clinical_pharmacology || [])[0] || '', 640);
  const indications = shorten((rec.indications_and_usage || rec.purpose || [])[0] || '', 640);
  const adverse = shorten((rec.adverse_reactions || rec.warnings || [])[0] || '', 540);
  if (!moa && !indications) return null;

  return {
    genericName,
    brandNames,
    pharmClass,
    route,
    moa,
    indications,
    adverse,
    splId: rec.set_id || '',
    url: rec.set_id
      ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${encodeURIComponent(rec.set_id)}`
      : `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(genericName)}`
  };
}

// 6. NIH PubChem Compound Card
async function searchPubChemCompound(query) {
  const clean = String(query || '').trim();
  if (!clean || clean.length < 3 || clean.length > 42 || clean.split(/\s+/).length > 2) return null;
  if (/^(what|how|why|the|and|for|study|nursing|psychology|anatomy|physiology|research|blood|cell|history|ethics|complete|gram)\b/i.test(clean)) {
    return null;
  }
  const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(clean)}/property/Title,MolecularFormula,MolecularWeight,IUPACName,XLogP,HBondDonorCount,HBondAcceptorCount/JSON`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (NIH PubChem)' },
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
// B. Unified Ranked Literature, Textbook, Open-Access & Clinical Trial Sources
// ---------------------------------------------------------------------------

// 7. NCBI Bookshelf & StatPearls
async function searchBookshelf(query, fields) {
  const searchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
  searchUrl.search = new URLSearchParams({
    db: 'books',
    term: buildScopedEntrezQuery(query, fields, 'books'),
    retmode: 'json',
    retmax: '8',
    sort: 'relevance'
  }).toString();

  const searchRes = await fetchEutils(searchUrl);
  if (!searchRes.ok) throw new Error(`Bookshelf ${searchRes.status}`);
  const searchData = await searchRes.json();
  const ids = searchData.esearchresult?.idlist || [];
  const count = Number(searchData.esearchresult?.count || 0);
  if (!ids.length) return { count, results: [] };

  const summaryUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi');
  summaryUrl.search = new URLSearchParams({ db: 'books', id: ids.join(','), retmode: 'json' }).toString();
  const summaryRes = await fetchEutils(summaryUrl);
  if (!summaryRes.ok) throw new Error(`Bookshelf summary ${summaryRes.status}`);
  const summary = (await summaryRes.json()).result || {};

  return {
    count,
    results: ids.map((uid) => {
      const item = summary[uid] || {};
      const authors = (item.authors || []).slice(0, 3).map((a) => (typeof a === 'string' ? a : a.name)).filter(Boolean);
      const accession = item.bookaccession || item.uid || uid;
      const venue = item.booktitle || item.publisher || item.source || 'NCBI Bookshelf';
      const isStatPearls = /statpearls/i.test(venue) || /statpearls/i.test(item.publisher || '');
      const url = `https://www.ncbi.nlm.nih.gov/books/${encodeURIComponent(accession)}/`;
      const fullSnippet = item.text
        ? cleanText(item.text, 1800)
        : isStatPearls
          ? `Peer-reviewed clinical and foundational review chapter from StatPearls on NCBI Bookshelf covering ${item.title || query}.`
          : `Open-access biomedical textbook chapter from ${venue}.`;
      return {
        id: `book-${uid}`,
        title: cleanText(item.title || item.chapter || item.booktitle || 'NCBI Bookshelf chapter', 240),
        authors,
        venue,
        year: String(item.pubdate || '').match(/\b(19|20)\d{2}\b/)?.[0] || '',
        url,
        fullText: url,
        doi: '',
        snippet: shorten(fullSnippet),
        fullSnippet,
        provider: isStatPearls ? 'StatPearls' : 'NCBI Bookshelf',
        type: isStatPearls ? 'Peer-reviewed chapter' : 'Open textbook',
        category: 'textbooks',
        evidenceTier: isStatPearls ? 'statpearls' : 'textbook',
        citations: null
      };
    })
  };
}

// 8. NCBI PubMed Central (PMC Free Full-Text Articles)
async function searchPmc(query, fields) {
  const boost = courseKeywordBoost(fields);
  const searchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
  searchUrl.search = new URLSearchParams({
    db: 'pmc',
    term: boost ? `(${query}) AND (${boost})` : query,
    retmode: 'json',
    retmax: '6',
    sort: 'relevance'
  }).toString();

  const searchRes = await fetchEutils(searchUrl);
  if (!searchRes.ok) throw new Error(`PMC ${searchRes.status}`);
  const searchData = await searchRes.json();
  const ids = searchData.esearchresult?.idlist || [];
  const count = Number(searchData.esearchresult?.count || 0);
  if (!ids.length) return { count, results: [] };

  const summaryUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi');
  summaryUrl.search = new URLSearchParams({ db: 'pmc', id: ids.join(','), retmode: 'json' }).toString();
  const summaryRes = await fetchEutils(summaryUrl);
  if (!summaryRes.ok) throw new Error(`PMC summary ${summaryRes.status}`);
  const summary = (await summaryRes.json()).result || {};

  return {
    count,
    results: ids.map((id) => {
      const item = summary[id] || {};
      const pmcid = `PMC${id}`;
      const doi = (item.articleids || []).find((x) => x.idtype === 'doi')?.value || '';
      const url = `https://pmc.ncbi.nlm.nih.gov/articles/${encodeURIComponent(pmcid)}/`;
      return {
        id: `pmc-${id}`,
        title: cleanText(item.title || 'PubMed Central Article', 260),
        authors: (item.authors || []).slice(0, 3).map((a) => a.name).filter(Boolean),
        venue: item.fulljournalname || item.source || 'PubMed Central',
        year: String(item.pubdate || '').match(/\b(19|20)\d{2}\b/)?.[0] || '',
        url,
        fullText: url,
        doi,
        snippet: '',
        fullSnippet: '',
        provider: 'PubMed Central',
        type: 'Free full-text article',
        category: 'open_access',
        evidenceTier: 'open_access',
        citations: null
      };
    })
  };
}

// 9. Europe PMC (Abstracts + Citations + OA)
async function searchEuropePmc(query, fields) {
  const safeFields = normalizeStudyFields(fields);
  const isAll = safeFields.length >= SUPPORTED_FIELDS.length - 1;
  const cleanQ = query.replace(/"/g, '').trim();
  const fieldTerms = [...new Set(safeFields.flatMap((f) => (FIELD_SEARCH_PROFILES[f]?.search || []).slice(0, 4)))];
  const epmcQuery = !isAll && fieldTerms.length ? `(${cleanQ}) AND (${fieldTerms.map((t) => `"${t}"`).join(' OR ')})` : cleanQ;

  const url = new URL('https://www.ebi.ac.uk/europepmc/webservices/rest/search');
  url.search = new URLSearchParams({
    query: epmcQuery,
    format: 'json',
    pageSize: '8',
    resultType: 'core',
    sort: 'CITED desc'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (Europe PMC)' },
    signal: AbortSignal.timeout(9500)
  });
  if (!res.ok) throw new Error(`Europe PMC ${res.status}`);
  const data = await res.json();
  const rows = data.resultList?.result || [];

  return {
    count: Number(data.hitCount || 0),
    results: rows.map((item) => {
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
      const fullAbstract = cleanText(item.abstractText, 2400);

      return {
        id: `epmc-${item.source || 'record'}-${item.id}`,
        title: cleanText(item.title || 'Europe PMC record', 260),
        authors: String(item.authorString || '').split(',').map((a) => a.trim()).filter(Boolean).slice(0, 3),
        venue: item.journalTitle || item.bookOrReportDetails?.publisher || 'Europe PMC',
        year: String(item.pubYear || ''),
        url: recordUrl,
        fullText,
        doi,
        snippet: shorten(fullAbstract),
        fullSnippet: fullAbstract,
        provider: 'Europe PMC',
        type: isReview ? 'Review article' : isOA ? 'Open-access article' : 'Research paper',
        category: isOA ? 'open_access' : 'papers',
        evidenceTier: isReview ? 'review' : isOA ? 'open_access' : 'journal',
        citations: Number.isFinite(Number(item.citedByCount)) ? Number(item.citedByCount) : null
      };
    })
  };
}

// 10. OpenAlex (Global Scholarly Graph — Open Google Scholar Replacement)
function reconstructOpenAlexAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (pos < 260) words[pos] = word;
    }
  }
  return cleanText(words.filter(Boolean).join(' '), 2200);
}

async function searchOpenAlex(query, fields) {
  const boost = courseKeywordBoost(fields);
  const url = new URL('https://api.openalex.org/works');
  url.search = new URLSearchParams({
    search: boost ? `${query} ${boost}` : query,
    filter: 'type:article|review|book-chapter|book,is_retracted:false',
    'per-page': '8',
    sort: 'relevance_score:desc',
    select: 'id,doi,display_name,publication_year,cited_by_count,type,open_access,primary_location,authorships,abstract_inverted_index,primary_topic'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (mailto:learnit-study@example.org)' },
    signal: AbortSignal.timeout(9000)
  });
  if (!res.ok) throw new Error(`OpenAlex ${res.status}`);
  const data = await res.json();
  const allowedDomains = new Set(['Health Sciences', 'Life Sciences', 'Physical Sciences', 'Social Sciences']);

  return {
    count: Number(data.meta?.count || 0),
    results: (data.results || [])
      .filter((w) => {
        const d = w.primary_topic?.domain?.display_name || '';
        return !d || allowedDomains.has(d);
      })
      .map((work) => {
        const doi = String(work.doi || '').replace(/^https?:\/\/doi\.org\//i, '');
        const oaUrl = work.open_access?.oa_url || work.primary_location?.pdf_url || '';
        const landing = work.primary_location?.landing_page_url || (doi ? `https://doi.org/${encodeURIComponent(doi)}` : work.id);
        const safeLanding = /^https:\/\//i.test(landing || '') ? landing : '';
        const safeFullText = /^https:\/\//i.test(oaUrl || '') ? oaUrl : '';
        const authors = (work.authorships || []).slice(0, 3).map((a) => a.author?.display_name).filter(Boolean);
        const venue = work.primary_location?.source?.display_name || work.primary_topic?.subfield?.display_name || 'OpenAlex';
        const isReview = work.type === 'review';
        const isBook = work.type === 'book-chapter' || work.type === 'book';
        const fullAbstract = reconstructOpenAlexAbstract(work.abstract_inverted_index);
        return {
          id: `openalex-${String(work.id || Math.random()).split('/').pop()}`,
          title: cleanText(work.display_name || 'Scholarly work', 260),
          authors,
          venue,
          year: String(work.publication_year || ''),
          url: safeLanding,
          fullText: safeFullText,
          doi,
          snippet: shorten(fullAbstract),
          fullSnippet: fullAbstract,
          provider: 'OpenAlex',
          type: isBook ? 'Textbook / chapter' : isReview ? 'Review article' : safeFullText ? 'Open-access article' : 'Scholarly paper',
          category: isBook ? 'textbooks' : safeFullText ? 'open_access' : 'papers',
          evidenceTier: isBook ? 'textbook' : isReview ? 'review' : safeFullText ? 'open_access' : 'journal',
          citations: Number.isFinite(Number(work.cited_by_count)) ? Number(work.cited_by_count) : null
        };
      })
      .filter((item) => item.url)
  };
}

// 11. DOAJ (Directory of Open Access Journals — 100% Free Full-Text Peer-Reviewed)
async function searchDoaj(query, fields) {
  const boost = courseKeywordBoost(fields);
  const qStr = boost ? `${query} ${boost}` : query;
  const url = `https://doaj.org/api/search/articles/${encodeURIComponent(qStr)}?pageSize=6`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (DOAJ open access search)' },
    signal: AbortSignal.timeout(8500)
  });
  if (!res.ok) throw new Error(`DOAJ ${res.status}`);
  const data = await res.json();
  const rows = data.results || [];

  return {
    count: Number(data.total || 0),
    results: rows
      .map((row) => {
        const bib = row.bibjson || {};
        const fullLink = (bib.link || []).find((l) => l.type === 'fulltext' && /^https?:\/\//i.test(l.url || ''))?.url || '';
        const doi = (bib.identifier || []).find((i) => i.type === 'doi')?.id || '';
        const urlFinal = fullLink || (doi ? `https://doi.org/${encodeURIComponent(doi)}` : '');
        const fullAbstract = cleanText(bib.abstract || '', 2200);
        return {
          id: `doaj-${row.id || Math.random()}`,
          title: cleanText(bib.title || 'DOAJ Open-Access Article', 260),
          authors: (bib.author || []).slice(0, 3).map((a) => a.name).filter(Boolean),
          venue: bib.journal?.title || 'DOAJ Open Access',
          year: String(bib.year || ''),
          url: urlFinal,
          fullText: fullLink,
          doi,
          snippet: shorten(fullAbstract),
          fullSnippet: fullAbstract,
          provider: 'DOAJ',
          type: 'Open-access article',
          category: 'open_access',
          evidenceTier: 'open_access',
          citations: null
        };
      })
      .filter((item) => item.url)
  };
}

// 12. Crossref (Global Scholarly DOIs, Journals, Books & Handbooks)
async function searchCrossref(query, fields) {
  const boost = courseKeywordBoost(fields);
  const url = new URL('https://api.crossref.org/works');
  url.search = new URLSearchParams({
    'query.bibliographic': boost ? `${query} ${boost}` : query,
    rows: '6',
    select: 'DOI,title,author,container-title,published,created,type,URL,abstract,is-referenced-by-count'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (https://github.com/DrebDE/LearnIT)' },
    signal: AbortSignal.timeout(8500)
  });
  if (!res.ok) throw new Error(`Crossref ${res.status}`);
  const data = await res.json();
  const rows = data.message?.items || [];

  return {
    count: Number(data.message?.['total-results'] || 0),
    results: rows
      .map((item) => {
        const doi = item.DOI || '';
        const year = item.published?.['date-parts']?.[0]?.[0] || item.created?.['date-parts']?.[0]?.[0] || '';
        const title = Array.isArray(item.title) ? item.title[0] : item.title;
        const authors = (item.author || []).slice(0, 3).map((a) => [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean);
        const recUrl = doi ? `https://doi.org/${encodeURIComponent(doi)}` : /^https:\/\//i.test(item.URL || '') ? item.URL : '';
        const isBook = item.type === 'book' || item.type === 'book-chapter' || item.type === 'reference-entry';
        const fullAbstract = cleanText(item.abstract || '', 2200);
        return {
          id: `crossref-${doi || Math.random()}`,
          title: cleanText(title || 'Scholarly work', 260),
          authors,
          venue: (item['container-title'] || [])[0] || item.publisher || 'Crossref',
          year: String(year || ''),
          url: recUrl,
          fullText: '',
          doi,
          snippet: shorten(fullAbstract),
          fullSnippet: fullAbstract,
          provider: 'Crossref',
          type: isBook ? 'Textbook / chapter' : 'Scholarly paper',
          category: isBook ? 'textbooks' : 'papers',
          evidenceTier: isBook ? 'textbook' : 'journal',
          citations: Number.isFinite(Number(item['is-referenced-by-count'])) ? Number(item['is-referenced-by-count']) : null
        };
      })
      .filter((item) => item.url)
  };
}

// 13. PubMed (NCBI)
async function searchPubMed(query, fields) {
  const searchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
  searchUrl.search = new URLSearchParams({
    db: 'pubmed',
    term: buildScopedEntrezQuery(query, fields, 'pubmed'),
    retmode: 'json',
    retmax: '8',
    sort: 'relevance'
  }).toString();

  const searchRes = await fetchEutils(searchUrl);
  if (!searchRes.ok) throw new Error(`PubMed ${searchRes.status}`);
  const searchData = await searchRes.json();
  const ids = searchData.esearchresult?.idlist || [];
  const count = Number(searchData.esearchresult?.count || 0);
  if (!ids.length) return { count, results: [] };

  const summaryUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi');
  summaryUrl.search = new URLSearchParams({ db: 'pubmed', id: ids.join(','), retmode: 'json' }).toString();
  const summaryRes = await fetchEutils(summaryUrl);
  if (!summaryRes.ok) throw new Error(`PubMed summary ${summaryRes.status}`);
  const summary = (await summaryRes.json()).result || {};

  return {
    count,
    results: ids.map((pmid) => {
      const item = summary[pmid] || {};
      const pubTypes = Array.isArray(item.pubtype) ? item.pubtype : [];
      const isReview = pubTypes.some((t) => /review/i.test(t));
      const doi = (item.articleids || []).find((x) => x.idtype === 'doi')?.value || '';
      const pmc = (item.articleids || []).find((x) => x.idtype === 'pmc')?.value || '';
      const fullText = pmc ? `https://pmc.ncbi.nlm.nih.gov/articles/${encodeURIComponent(pmc)}/` : '';
      return {
        id: `pubmed-${pmid}`,
        title: cleanText(item.title || 'PubMed article', 260),
        authors: (item.authors || []).slice(0, 3).map((a) => a.name).filter(Boolean),
        venue: item.fulljournalname || item.source || 'PubMed',
        year: String(item.pubdate || '').match(/\b(19|20)\d{2}\b/)?.[0] || '',
        url: `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pmid)}/`,
        fullText,
        doi,
        snippet: '',
        fullSnippet: '',
        provider: 'PubMed',
        type: isReview ? 'Review article' : fullText ? 'Open-access article' : 'Research paper',
        category: fullText ? 'open_access' : 'papers',
        evidenceTier: isReview ? 'review' : fullText ? 'open_access' : 'journal',
        citations: null
      };
    })
  };
}

// 14. ClinicalTrials.gov v2 (NIH Clinical Studies)
async function searchClinicalTrials(query) {
  const url = new URL('https://clinicaltrials.gov/api/v2/studies');
  url.search = new URLSearchParams({
    'query.term': query,
    pageSize: '4',
    sort: '@relevance'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (ClinicalTrials.gov)' },
    signal: AbortSignal.timeout(7500)
  });
  if (!res.ok) throw new Error(`ClinicalTrials ${res.status}`);
  const data = await res.json();
  const studies = data.studies || [];

  return {
    count: studies.length,
    results: studies
      .map((s) => {
        const proto = s.protocolSection || {};
        const idMod = proto.identificationModule || {};
        const statusMod = proto.statusModule || {};
        const descMod = proto.descriptionModule || {};
        const designMod = proto.designModule || {};
        const nctId = idMod.nctId || '';
        const title = idMod.briefTitle || idMod.officialTitle || '';
        if (!nctId || !title) return null;
        const phase = (designMod.phases || []).join(', ');
        const status = statusMod.overallStatus || '';
        const summary = cleanText(descMod.briefSummary || '', 1800);
        const year = String(statusMod.startDateStruct?.date || '').match(/\b(19|20)\d{2}\b/)?.[0] || '';
        const recUrl = `https://clinicaltrials.gov/study/${encodeURIComponent(nctId)}`;
        return {
          id: `ct-${nctId}`,
          title: cleanText(title, 250),
          authors: [idMod.organization?.fullName || 'ClinicalTrials.gov'],
          venue: [nctId, phase, status].filter(Boolean).join(' · '),
          year,
          url: recUrl,
          fullText: recUrl,
          doi: '',
          snippet: shorten(summary),
          fullSnippet: summary,
          provider: 'ClinicalTrials.gov',
          type: 'Clinical study',
          category: 'clinical',
          evidenceTier: 'trial',
          citations: null
        };
      })
      .filter(Boolean)
  };
}

// 15. Open Library Academic & Medical Textbooks
async function searchOpenLibraryBooks(query, fields) {
  const boost = courseKeywordBoost(fields);
  const url = new URL('https://openlibrary.org/search.json');
  url.search = new URLSearchParams({
    q: boost ? `${query} ${boost}` : `${query} medicine`,
    limit: '5',
    fields: 'key,title,author_name,first_publish_year,publisher,ebook_access,edition_count'
  }).toString();

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LearnIT-Library/2.2 (Open Library textbook search)' },
    signal: AbortSignal.timeout(7000)
  });
  if (!res.ok) throw new Error(`Open Library ${res.status}`);
  const data = await res.json();
  return {
    count: Number(data.numFound || 0),
    results: (data.docs || [])
      .filter((b) => b.key && b.title)
      .map((b) => {
        const bookUrl = `https://openlibrary.org${b.key}`;
        const readable = b.ebook_access === 'public' || b.ebook_access === 'borrowable';
        const pub = Array.isArray(b.publisher) ? b.publisher[0] : '';
        return {
          id: `openlib-${b.key.replace(/[^a-z0-9]/gi, '')}`,
          title: cleanText(b.title, 220),
          authors: (b.author_name || []).slice(0, 3),
          venue: [pub, b.edition_count ? `${b.edition_count} editions` : ''].filter(Boolean).join(' · ') || 'Open Library',
          year: String(b.first_publish_year || ''),
          url: bookUrl,
          fullText: readable ? bookUrl : '',
          doi: '',
          snippet: readable
            ? 'Reference textbook available to preview or borrow free through Open Library.'
            : 'Academic reference book catalog record on Open Library.',
          fullSnippet: readable
            ? `Textbook record for "${b.title}" (${pub || 'Academic Press'}). Free digital preview/borrowing is available via Open Library.`
            : `Textbook catalog entry for "${b.title}" (${pub || 'Academic Press'}).`,
          provider: 'Open Library',
          type: 'Reference textbook',
          category: 'textbooks',
          evidenceTier: 'textbook',
          citations: null
        };
      })
  };
}

// 16. Semantic Scholar (Opportunistic / Optional SEMANTIC_SCHOLAR_API_KEY)
async function searchSemanticScholar(query, fields) {
  const boost = courseKeywordBoost(fields);
  const url = new URL('https://api.semanticscholar.org/graph/v1/paper/search');
  url.search = new URLSearchParams({
    query: boost ? `${query} ${boost}` : query,
    limit: '6',
    fields: 'title,year,citationCount,abstract,tldr,openAccessPdf,url,venue,authors,externalIds'
  }).toString();

  const headers = { 'User-Agent': 'LearnIT-Library/2.2' };
  if (process.env.SEMANTIC_SCHOLAR_API_KEY) {
    headers['x-api-key'] = process.env.SEMANTIC_SCHOLAR_API_KEY;
  }

  const res = await fetch(url, { headers, signal: AbortSignal.timeout(5500) });
  if (!res.ok) return { count: 0, results: [] }; // Silent graceful skip on anonymous 429
  const data = await res.json();
  return {
    count: Number(data.total || 0),
    results: (data.data || [])
      .filter((p) => p.title && p.url)
      .map((p) => {
        const summary = cleanText(p.abstract || p.tldr?.text || '', 2200);
        const oaPdf = p.openAccessPdf?.url || '';
        return {
          id: `s2-${p.paperId || Math.random()}`,
          title: cleanText(p.title, 260),
          authors: (p.authors || []).slice(0, 3).map((a) => a.name).filter(Boolean),
          venue: p.venue || 'Semantic Scholar',
          year: String(p.year || ''),
          url: p.url,
          fullText: /^https:\/\//i.test(oaPdf) ? oaPdf : '',
          doi: p.externalIds?.DOI || '',
          snippet: shorten(p.tldr?.text || summary),
          fullSnippet: summary,
          provider: 'Semantic Scholar',
          type: oaPdf ? 'Open-access article' : 'Research paper',
          category: oaPdf ? 'open_access' : 'papers',
          evidenceTier: oaPdf ? 'open_access' : 'journal',
          citations: Number.isFinite(Number(p.citationCount)) ? Number(p.citationCount) : null
        };
      })
  };
}

// ---------------------------------------------------------------------------
// Deduplication & Weighted Relevance Ranking Across All Sources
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
  if (titleNorm.includes(qNorm) && qNorm.length > 2) score += 45;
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
    if (bodyRatio < 0.45) return -1;
    score += titleRatio * 34 + bodyRatio * 22;
  }

  const safeFields = normalizeStudyFields(fields);
  const relevantTerms = [...new Set(safeFields.flatMap((f) => FIELD_SEARCH_PROFILES[f]?.relevant || []))];
  if (relevantTerms.some((t) => bodyNorm.includes(normalizeSearchText(t)))) score += 16;

  const tierBonus = {
    statpearls: 28,
    textbook: 24,
    nih_ref: 24,
    review: 18,
    open_access: 14,
    trial: 10,
    journal: 7
  };
  score += tierBonus[item.evidenceTier] || 5;
  if (item.fullText) score += 8;
  if (item.snippet && item.snippet.length > 60) score += 7;
  if (item.citations && item.citations >= 25) score += Math.min(15, Math.log10(item.citations) * 5);
  const yr = Number(item.year);
  if (yr >= 2021) score += 6;
  else if (yr >= 2016) score += 3;

  return Math.round(score);
}

function mergeAndRankResults(rawList, query, fields) {
  const byKey = new Map();
  for (const item of rawList) {
    if (!item?.title || !item?.url) continue;
    const key = (item.doi ? `doi:${item.doi.toLowerCase()}` : normalizeSearchText(item.title)).trim();
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...item, providers: [item.provider] });
      continue;
    }
    existing.providers = [...new Set([...existing.providers, item.provider])];
    if ((!existing.snippet || existing.snippet.length < 70) && item.snippet) existing.snippet = item.snippet;
    if ((!existing.fullSnippet || existing.fullSnippet.length < 120) && item.fullSnippet) existing.fullSnippet = item.fullSnippet;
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
    .slice(0, 48);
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
    searchBookshelf(query, fields),      // 0: StatPearls / Bookshelf
    searchMedlinePlus(query),            // 1: NIH MedlinePlus
    searchEuropePmc(query, fields),      // 2: Europe PMC
    searchOpenAlex(query, fields),       // 3: OpenAlex
    searchDoaj(query, fields),           // 4: DOAJ
    searchCrossref(query, fields),       // 5: Crossref
    searchPubMed(query, fields),         // 6: PubMed
    searchPmc(query, fields),            // 7: PubMed Central (OA)
    searchClinicalTrials(query),         // 8: ClinicalTrials.gov
    searchOpenLibraryBooks(query, fields), // 9: Open Library Textbooks
    searchSemanticScholar(query, fields),  // 10: Semantic Scholar (opportunistic)
    searchWikipediaOverview(query, fields), // 11: Wikipedia Science/Med Overview
    searchLoincLabTests(query),          // 12: NLM LOINC Lab Assays (MedTech/MLS)
    searchNlmConditions(query),          // 13: NLM Conditions + ICD-10
    searchOpenFdaDrug(query),            // 14: OpenFDA Drug Monograph
    searchPubChemCompound(query)         // 15: NIH PubChem Compound
  ]);

  const [
    booksRes, medlineRes, epmcRes, openAlexRes, doajRes, crossrefRes, pubmedRes, pmcRes,
    trialsRes, openLibRes, s2Res, wikiRes, loincRes, condRes, fdaRes, pubchemRes
  ] = settled;

  const listSources = [booksRes, medlineRes, epmcRes, openAlexRes, doajRes, crossrefRes, pubmedRes, pmcRes, trialsRes, openLibRes, s2Res];
  if (listSources.every((r) => r.status === 'rejected')) {
    throw new Error('All online search services are temporarily unavailable.');
  }

  const combined = listSources.flatMap((r) => (r.status === 'fulfilled' ? r.value.results || [] : []));
  const results = mergeAndRankResults(combined, query, fields);

  // Build provider breakdown counts from returned results
  const providerCounts = {};
  for (const r of results) {
    for (const p of r.providers || [r.provider]) {
      providerCounts[p] = (providerCounts[p] || 0) + 1;
    }
  }

  const overview = wikiRes.status === 'fulfilled' ? wikiRes.value : null;
  const loincTests = loincRes.status === 'fulfilled' ? loincRes.value : [];
  const conditions = condRes.status === 'fulfilled' ? condRes.value : [];
  const fdaDrug = fdaRes.status === 'fulfilled' ? fdaRes.value : null;
  const compound = pubchemRes.status === 'fulfilled' ? pubchemRes.value : null;

  const activeSourceCount =
    Object.keys(providerCounts).length +
    (overview ? 1 : 0) +
    (loincTests.length ? 1 : 0) +
    (conditions.length ? 1 : 0) +
    (fdaDrug ? 1 : 0) +
    (compound ? 1 : 0);

  const value = {
    query,
    fields,
    activeSourceCount,
    providerCounts,
    overview,
    loincTests,
    conditions,
    fdaDrug,
    compound,
    results,
    counts: {
      bookshelf: booksRes.status === 'fulfilled' ? booksRes.value.count : null,
      medlineplus: medlineRes.status === 'fulfilled' ? medlineRes.value.count : null,
      europepmc: epmcRes.status === 'fulfilled' ? epmcRes.value.count : null,
      openalex: openAlexRes.status === 'fulfilled' ? openAlexRes.value.count : null,
      doaj: doajRes.status === 'fulfilled' ? doajRes.value.count : null,
      crossref: crossrefRes.status === 'fulfilled' ? crossrefRes.value.count : null,
      pubmed: pubmedRes.status === 'fulfilled' ? pubmedRes.value.count : null,
      pmc: pmcRes.status === 'fulfilled' ? pmcRes.value.count : null,
      clinicaltrials: trialsRes.status === 'fulfilled' ? trialsRes.value.count : null,
      openlibrary: openLibRes.status === 'fulfilled' ? openLibRes.value.count : null
    },
    errors: {}
  };

  setCache(cacheKey, value);
  return value;
}
