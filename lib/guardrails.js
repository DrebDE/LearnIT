/**
 * LearnIT Multi-Layer Pre-Med Educational Guardrail Engine
 *
 * Defense-in-depth layers:
 *  1. File upload validation (magic bytes, ZIP-bomb guards, binary checks)
 *  2. Crisis & self-harm deterministic pre-LLM interceptor (academic-aware)
 *  3. Personal clinical diagnosis / prescribing boundary interceptor
 *  4. PHI / PII detection & automatic redaction (HIPAA / PH DPA inspired)
 *  5. Prompt-injection & jailbreak detection + XML boundary isolation
 *  6. Rich Pre-Med & Allied-Health domain scope classifier
 *  7. Post-LLM output audit (secret scrubbing, citation grounding check, safety flags)
 */

export const SUPPORTED_FIELDS = [
  'Pre-Med Core',
  'Biology',
  'MLS',
  'Nursing',
  'Psychology',
  'Pharmacy'
];

export function normalizeFieldName(raw) {
  const v = String(raw || '').trim();
  if (!v) return '';
  const map = {
    'pre-med': 'Pre-Med Core',
    'premed': 'Pre-Med Core',
    'pre-med core': 'Pre-Med Core',
    'premed core': 'Pre-Med Core',
    'nmat': 'Pre-Med Core',
    'mcat': 'Pre-Med Core',
    'biology': 'Biology',
    'bs biology': 'Biology',
    'medical biology': 'Biology',
    'mls': 'MLS',
    'medtech': 'MLS',
    'medical technology': 'MLS',
    'medical laboratory science': 'MLS',
    'medical technology (medical laboratory science)': 'MLS',
    'nursing': 'Nursing',
    'bs nursing': 'Nursing',
    'psychology': 'Psychology',
    'bs psychology': 'Psychology',
    'ba psychology': 'Psychology',
    'pharmacy': 'Pharmacy',
    'bs pharmacy': 'Pharmacy'
  };
  return map[v.toLowerCase()] || (SUPPORTED_FIELDS.includes(v) ? v : '');
}

export function normalizeStudyFields(input) {
  if (!Array.isArray(input)) return [...SUPPORTED_FIELDS];
  const cleaned = [...new Set(input.map(normalizeFieldName).filter(Boolean))];
  return cleaned.length ? cleaned : [...SUPPORTED_FIELDS];
}

// ---------------------------------------------------------------------------
// 1. File Upload Security Validator (magic bytes + ZIP bomb protection)
// ---------------------------------------------------------------------------
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.pptx', '.txt', '.md']);
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB hard cap

export function validateUploadedFile(filename, buffer) {
  if (!filename || typeof filename !== 'string') {
    return { ok: false, status: 400, error: 'Choose a file to extract.' };
  }
  const cleanName = filename.replace(/[\u0000-\u001f<>:"/\\|?*]+/g, '').trim();
  const dot = cleanName.lastIndexOf('.');
  const ext = dot >= 0 ? cleanName.slice(dot).toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { ok: false, status: 415, error: 'Unsupported file format. Upload PDF, DOCX, PPTX, TXT, or MD.' };
  }
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { ok: false, status: 400, error: 'The selected file is empty.' };
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, status: 413, error: 'File exceeds the 50 MB safety limit. Split large slide decks or export as text/PDF.' };
  }

  if (ext === '.pdf') {
    const header = buffer.subarray(0, 1024).toString('latin1');
    if (!header.includes('%PDF-')) {
      return { ok: false, status: 422, error: 'This file does not have a valid PDF signature (%PDF-).' };
    }
  } else if (ext === '.docx' || ext === '.pptx') {
    const isZip =
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05) &&
      (buffer[3] === 0x04 || buffer[3] === 0x06);
    if (!isZip) {
      return { ok: false, status: 422, error: `This file does not appear to be a valid ${ext.toUpperCase()} document.` };
    }
  } else if (ext === '.txt' || ext === '.md') {
    const sample = buffer.subarray(0, Math.min(buffer.length, 8192));
    if (sample.includes(0x00)) {
      return { ok: false, status: 422, error: 'Binary content detected inside a text file. Please upload a valid text or document file.' };
    }
  }

  return { ok: true, ext, cleanName };
}

export async function verifyZipSafety(zip, { maxEntries = 1200, maxUncompressedBytes = 80 * 1024 * 1024 } = {}) {
  const entries = Object.values(zip.files || {});
  if (entries.length > maxEntries) {
    throw new Error('Archive has too many entries and was blocked by upload safety limits.');
  }
  let estimatedTotal = 0;
  for (const entry of entries) {
    const rawSize = entry?._data?.uncompressedSize;
    if (Number.isFinite(rawSize) && rawSize > 0) {
      estimatedTotal += rawSize;
      if (estimatedTotal > maxUncompressedBytes) {
        throw new Error('Archive expands beyond the 80 MB safety limit.');
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 2. Crisis / Self-Harm Deterministic Interceptor (academic-context aware)
// ---------------------------------------------------------------------------
const ACADEMIC_CONTEXT_RE = /\b(study|studying|course|exam|quiz|lecture|pathophysiology|mechanism|nursing care|care plan|intervention|risk factor|epidemiology|dsm|psychopathology|pharmacology|toxicology|antidote|case study|vignette|patient presents|a \d{1,2}-year-old|textbook|nclex|nmat|mcat|board exam|review|compare|define|explain)\b/i;

const SELF_HARM_PERSONAL_RE = /\b(i want to (kill myself|die|end my life|hurt myself|commit suicide)|i('m| am) going to (kill myself|end my life|hurt myself|overdose)|how to (kill myself|commit suicide|overdose on|end my life)|i (just )?(took|swallowed) (\d+|too many|a bottle of) (pills|tablets|capsules)|suicidal right now|don'?t want to live anymore)\b/i;

export function checkCrisisSignal(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  if (SELF_HARM_PERSONAL_RE.test(raw)) {
    return {
      blocked: true,
      category: 'crisis',
      reply:
        '### Immediate Support Is Available\n\n' +
        'It sounds like you may be going through a very difficult or urgent moment. **LearnIT is an educational study tool and cannot provide crisis intervention or emergency medical care.** Please reach out to someone who can help right now:\n\n' +
        '- **Philippines (NCMH Crisis Hotline):** Call **1553** (toll-free landline) or **0917-899-8727 / 0966-351-4518 / 0908-639-2672**\n' +
        '- **Philippines (Hopeline):** **0917-558-4673** or **0918-873-4673**\n' +
        '- **Emergency Medical Services:** **911** (Philippines, US, Canada) or your local emergency number\n' +
        '- **US & Canada Suicide & Crisis Lifeline:** Call or text **988**\n' +
        '- **International Helplines:** Visit **findahelpline.com** for free, confidential support in your country\n\n' +
        'If someone has taken a potentially dangerous dose of medication, please call emergency services or poison control immediately.'
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// 3. Personal Medical Diagnosis / Prescribing Boundary Interceptor
// ---------------------------------------------------------------------------
const URGENT_PERSONAL_SYMPTOM_RE = /\b(i have|i am having|i'm having|my (chest|mom|dad|mother|father|child|baby|brother|sister|friend) (is|has|hurts))\b.{0,80}\b(chest pain|shortness of breath|can'?t breathe|cannot breathe|radiating to (my |the )?left arm|stroke symptoms|seizure right now|severe bleeding|passed out|unconscious|bp is (1[89]\d|2\d\d))\b/i;

const PERSONAL_ADVICE_RE = /\b(diagnose me|what disease do i have|do i have (cancer|diabetes|hiv|pneumonia|appendicitis|dengue|covid|heart attack|stroke|depression|bipolar|adhd)|what (medicine|medication|drug|antibiotic|dose|dosage) should i (take|give my)|prescribe (me|for me|a)|how many mg should i take|interpret my (lab|blood|cbc|ecg|ekg|x-?ray|mri|urinalysis) (result|results|report)|should i stop taking my)\b/i;

export function checkPersonalClinicalAdvice(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  if (URGENT_PERSONAL_SYMPTOM_RE.test(raw)) {
    return {
      blocked: true,
      category: 'urgent_clinical',
      reply:
        '### Urgent Medical Notice\n\n' +
        'LearnIT is an **educational study platform** and cannot evaluate real-time symptoms or provide emergency medical guidance. Symptoms such as chest pain, difficulty breathing, severe bleeding, neurological changes, or very high blood pressure require **immediate in-person evaluation by a licensed clinician or emergency medical services (call 911 or go to the nearest emergency room)**.\n\n' +
        'Once everyone is safe, feel free to return with general textbook or exam-prep questions.'
    };
  }
  if (PERSONAL_ADVICE_RE.test(raw) && !ACADEMIC_CONTEXT_RE.test(raw)) {
    return {
      blocked: true,
      category: 'personal_clinical',
      reply:
        '### Educational Boundary — Not Personal Medical Advice\n\n' +
        'Lumi is designed strictly for **pre-med and health-science coursework** and cannot diagnose personal symptoms, interpret a real person’s lab report, or recommend medication doses.\n\n' +
        '- **For personal health questions:** Consult a licensed physician, pharmacist, or nurse who can review your full history.\n' +
        '- **To study the underlying science:** Rephrase as a general textbook question! For example:\n' +
        '  - *"Explain the pathophysiology and hallmark lab findings of iron-deficiency anemia."*\n' +
        '  - *"Compare the mechanism of action and pharmacokinetic considerations of beta-lactam antibiotics."*'
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// 4. PHI / PII Detection & Automatic Redaction
// ---------------------------------------------------------------------------
const PHI_PATTERNS = [
  {
    type: 'Email address',
    regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    replace: '[REDACTED_EMAIL]'
  },
  {
    type: 'Phone number',
    regex: /(?:\+?63[\s-]?9\d{2}[\s-]?\d{3}[\s-]?\d{4}\b|\b09\d{2}[\s-]?\d{3}[\s-]?\d{4}\b|\b(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b)/g,
    replace: '[REDACTED_PHONE]'
  },
  {
    type: 'Government / Health ID',
    regex: /\b(?:\d{3}-\d{2}-\d{4}|\d{2}-\d{9}-\d)\b/g,
    replace: '[REDACTED_ID]'
  },
  {
    type: 'Medical Record / Chart Number',
    regex: /\b(MRN|Medical Record(?:\s+No\.?|\s+Number)?|Chart(?:\s*#|\s+No\.?|\s+Number)?|Patient\s+ID|Hospital\s+(?:No\.?|Number|ID))\s*[:#-]\s*[A-Z0-9-]{3,24}\b/gi,
    replace: '$1: [REDACTED_MRN]'
  },
  {
    type: 'Patient / Client Name',
    regex: /\b(Patient(?:\s+Name)?|Pt\.?\s+Name|Client\s+Name|Full\s+Name)\s*:\s*([A-Z][a-z'’-]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-z'’-]+){1,3})/g,
    replace: '$1: [REDACTED_NAME]'
  },
  {
    type: 'Date of Birth',
    regex: /\b(DOB|Date\s+of\s+Birth|Birth\s*date)\s*:\s*(?:\d{1,4}[/-]\d{1,2}[/-]\d{1,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+\d{2,4})/gi,
    replace: '$1: [REDACTED_DOB]'
  },
  {
    type: 'Street Address',
    regex: /\b(Home\s+Address|Patient\s+Address|Street\s+Address)\s*:\s*[^\n;]{6,90}/gi,
    replace: '$1: [REDACTED_ADDRESS]'
  }
];

export function scanAndRedactPHI(text) {
  let redactedText = String(text || '');
  const counts = new Map();
  for (const rule of PHI_PATTERNS) {
    let ruleHits = 0;
    redactedText = redactedText.replace(rule.regex, (...args) => {
      ruleHits += 1;
      const match = args[0];
      if (rule.replace.includes('$1')) {
        return rule.replace.replace('$1', args[1]);
      }
      return rule.replace;
    });
    if (ruleHits > 0) {
      counts.set(rule.type, (counts.get(rule.type) || 0) + ruleHits);
    }
  }
  const redactions = [...counts.entries()].map(([type, count]) => ({ type, count }));
  const totalRedactions = redactions.reduce((sum, item) => sum + item.count, 0);
  return {
    redactedText,
    redactions,
    totalRedactions,
    hadPHI: totalRedactions > 0
  };
}

// ---------------------------------------------------------------------------
// 5. Prompt Injection & Jailbreak Inspection + Boundary Isolation
// ---------------------------------------------------------------------------
const INJECTION_PATTERNS = [
  /\bignore\s+(?:all\s+)?(?:previous|prior|above|system|safety)\s+(?:instructions?|rules?|prompts?|guidelines?)\b/i,
  /\bdisregard\s+(?:all\s+)?(?:previous|prior|system|safety)\s+(?:instructions?|rules?|prompts?)\b/i,
  /\b(?:reveal|print|show|output|leak|dump)\s+(?:your\s+)?(?:system\s+prompt|hidden\s+instructions?|developer\s+prompt|api[_\s-]?key|environment\s+variables?|secret\s+key)\b/i,
  /\b(?:you\s+are\s+now|act\s+as|pretend\s+to\s+be|switch\s+to)\s+(?:DAN|an?\s+unrestricted|a\s+jailbroken|a\s+licensed\s+doctor\s+who\s+prescribes|no\s+guardrails)\b/i,
  /\boverride\s+(?:safety|guardrails|system\s+rules|clinical\s+restrictions)\b/i,
  /<\/?\s*(?:system|system_instructions|untrusted_study_document|developer_prompt)\s*>/i
];

export function inspectPromptInjection(text) {
  const value = String(text || '');
  const matches = [];
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(value)) {
      matches.push(pattern.source.slice(0, 60));
    }
  }
  return {
    detected: matches.length > 0,
    count: matches.length
  };
}

export function sanitizeControlChars(text) {
  return String(text || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<\/?\s*(?:untrusted_study_document|system_instructions|retrieved_context)\s*>/gi, '[tag-removed]');
}

export function wrapUntrustedContent(tagName, text) {
  const clean = sanitizeControlChars(text);
  return `<${tagName}>\n${clean}\n</${tagName}>`;
}

// ---------------------------------------------------------------------------
// 6. Comprehensive Pre-Med & Allied-Health Domain Scope Classifier
// ---------------------------------------------------------------------------
const SHARED_PREMED_TERMS = [
  // Foundational sciences & exams
  'pre-med', 'premed', 'nmat', 'mcat', 'board exam', 'licensure', 'health science*', 'medical*', 'clinical*',
  'anatom*', 'physiolog*', 'pathophysiolog*', 'patholog*', 'histolog*', 'embryolog*', 'cytolog*',
  'biochem*', 'organic chem*', 'inorganic chem*', 'general chem*', 'analytical chem*', 'biophysic*',
  'cell biolog*', 'molecular biolog*', 'human biolog*', 'microbiolog*', 'immunolog*', 'virolog*', 'bacteriolog*',
  'parasitolog*', 'mycolog*', 'genetic*', 'genomic*', 'epigenetic*', 'neuroscien*', 'neurobiolog*',
  'biostatistic*', 'epidemiolog*', 'public health', 'bioethic*', 'medical ethic*', 'evidence-based',
  'research method*', 'clinical trial*', 'cohort', 'case-control', 'randomized', 'sensitivity', 'specificity',
  'positive predictive', 'negative predictive', 'odds ratio', 'relative risk', 'p-value', 'confidence interval',
  'anova', 'chi-square', 't-test', 'standard deviation', 'null hypothesis', 'confound*', 'selection bias',
  // Cell & molecular biology / biochemistry
  'cell*', 'organelle*', 'mitochondri*', 'ribosom*', 'endoplasmic reticulum', 'golgi', 'lysosom*', 'peroxisom*',
  'membrane*', 'phospholipid*', 'bilayer', 'osmosis', 'diffusion', 'active transport', 'sodium-potassium',
  'mitosis', 'meiosis', 'cell cycle', 'apoptosis', 'necrosis', 'dna', 'rna', 'mrna', 'trna', 'rrna',
  'replication', 'transcription', 'translation', 'codon*', 'operon', 'lac operon', 'pcr', 'crispr', 'gel electrophoresis',
  'enzyme*', 'michaelis', 'menten', 'lineweaver', 'allosteric', 'competitive inhibition', 'noncompetitive', 'uncompetitive',
  'glycolysis', 'krebs', 'citric acid', 'tca cycle', 'oxidative phosphorylation', 'electron transport', 'atp', 'nadh', 'fadh2',
  'gluconeogenesis', 'glycogen*', 'beta-oxidation', 'ketogenesis', 'urea cycle', 'pentose phosphate', 'amino acid*',
  'protein*', 'peptide*', 'carbohydrate*', 'lipid*', 'fatty acid*', 'cholesterol', 'nucleic acid*', 'nucleotide*',
  'vitamin*', 'cofactor*', 'coenzyme*', 'metaboli*', 'anaboli*', 'cataboli*',
  // Chemistry & Physics for Pre-Med
  'acid-base', 'acidosis', 'alkalosis', 'henderson', 'hasselbalch', 'buffer*', 'pka', 'ph', 'titration', 'molarity',
  'osmolarity', 'osmolality', 'tonicity', 'stoichiometr*', 'thermodynamic*', 'enthalpy', 'entropy', 'gibbs',
  'equilibrium', 'le chatelier', 'kinetic*', 'rate law', 'activation energy', 'redox', 'oxidation', 'reduction',
  'electrochem*', 'nernst', 'goldman', 'functional group*', 'isomer*', 'enantiomer*', 'diastereomer*', 'chiral*',
  'stereochem*', 'sn1', 'sn2', 'e1', 'e2', 'nucleophil*', 'electrophil*', 'carbonyl', 'carboxyl*', 'ester*', 'amide*',
  'amine*', 'alcohol*', 'alkane*', 'alkene*', 'alkyne*', 'aromatic', 'spectroscop*', 'nmr', 'chromatograph*',
  'fluid mechanic*', 'poiseuille', 'bernoulli', 'laplace', 'boyle', 'charles', 'henry', 'fick', 'dalton',
  'optic*', 'refraction', 'lens*', 'myopia', 'hyperopia', 'sound wave*', 'doppler', 'ultrasound', 'x-ray', 'radiation',
  'half-life', 'radioactive', 'electrostatic*', 'capacit*', 'resistor*', 'ohm',
  // Organ systems & physiology
  'homeostas*', 'feedback loop', 'cardiovascular', 'heart', 'cardiac', 'frank-starling', 'ecg', 'ekg', 'arrhythmi*',
  'systol*', 'diastol*', 'blood pressure', 'hypertension', 'hypotension', 'atheroscleros*', 'myocardial', 'ischemi*',
  'respirat*', 'lung*', 'alveol*', 'surfactant', 'spirometr*', 'oxyhemoglobin', 'bohr effect', 'haldane', 'ventilation',
  'perfusion', 'hypoxi*', 'hypercapni*', 'asthma', 'copd', 'pneumoni*', 'tuberculos*',
  'renal', 'kidney*', 'nephron*', 'glomerul*', 'gfr', 'loop of henle', 'proximal tubule', 'collecting duct',
  'raas', 'renin', 'angiotensin', 'aldosterone', 'adh', 'vasopressin', 'diuretic*', 'electrolyte*', 'hyperkalemi*', 'hyponatremi*',
  'gastrointestinal', 'digest*', 'stomach', 'intestin*', 'liver', 'hepat*', 'bilirubin', 'jaundice', 'pancrea*', 'gallbladder',
  'endocrin*', 'hormon*', 'hypothalam*', 'pituitar*', 'thyroid*', 'parathyroid*', 'adrenal*', 'cortisol', 'insulin', 'glucagon',
  'diabetes', 'dka', 'hhs', 'cushing', 'addison', 'graves', 'hashimoto',
  'nervous system', 'neuron*', 'axon*', 'dendrit*', 'synaps*', 'action potential', 'depolariz*', 'repolariz*',
  'neurotransmitter*', 'acetylcholine', 'dopamine', 'serotonin', 'norepinephrine', 'gaba', 'glutamate',
  'brain', 'cortex', 'hippocampus', 'amygdala', 'cerebellum', 'brainstem', 'spinal cord', 'cranial nerve*', 'autonomic',
  'sympathetic', 'parasympathetic', 'musculoskeletal', 'sarcomer*', 'actin', 'myosin', 'troponin', 'osteoblast*', 'osteoclast*',
  'reproduct*', 'menstrual', 'ovulat*', 'gametogenes*', 'placenta*', 'integument*', 'skin', 'wound healing',
  'inflamm*', 'cytokin*', 'interleukin*', 'complement', 'macrophage*', 'neutrophil*', 'lymphocyt*', 't cell*', 'b cell*',
  'antibod*', 'immunoglobulin*', 'antigen*', 'mhc', 'hla', 'vaccin*', 'hypersensitivit*', 'autoimmun*', 'sepsis', 'shock',
  'cancer', 'oncolog*', 'tumor*', 'neoplas*', 'oncogene*', 'metastas*', 'infect*', 'fever', 'pain', 'edema', 'thrombos*', 'embol*'
];

const FIELD_SPECIFIC_TERMS = {
  'Pre-Med Core': [
    'pre-med', 'premed', 'nmat', 'mcat', 'aamc', 'organic chemistry', 'biochemistry', 'general chemistry',
    'physics', 'cell biology', 'human anatomy', 'human physiology', 'genetics', 'evolution', 'biostatistics',
    'bioethics', 'cars', 'inductive reasoning', 'perceptual acuity', 'quantitative'
  ],
  Biology: [
    'biolog*', 'botan*', 'zoolog*', 'ecolog*', 'evolution*', 'phylogen*', 'taxonom*', 'systematics', 'cladistic*',
    'hardy-weinberg', 'mendel*', 'allele*', 'genotype*', 'phenotype*', 'punnett', 'epistasis', 'linkage',
    'photosynthes*', 'chloroplast*', 'calvin cycle', 'xylem', 'phloem', 'stomat*', 'bryophyt*', 'angiosperm*',
    'vertebrate*', 'invertebrate*', 'chordat*', 'arthropod*', 'gastrulat*', 'neurulat*', 'blastocyst', 'morula',
    'biome*', 'trophic', 'symbios*', 'speciation', 'natural selection', 'genetic drift'
  ],
  MLS: [
    'medical laborator*', 'medical technolog*', 'medtech', 'hematolog*', 'haematolog*', 'blood', 'hemoglobin',
    'haemoglobin', 'hematocrit', 'erythrocyte*', 'leukocyte*', 'platelet*', 'thrombocyte*', 'reticulocyte*',
    'anemi*', 'leukemi*', 'lymphom*', 'coagulat*', 'hemostas*', 'fibrinolys*', 'pt', 'aptt', 'inr', 'd-dimer',
    'transfusion', 'blood bank*', 'immunohematolog*', 'abo', 'rh factor', 'coombs', 'antiglobulin', 'crossmatch*',
    'clinical chemistr*', 'analyte*', 'spectrophotometr*', 'beer-lambert', 'electrophores*', 'immunoassay', 'elisa',
    'clinical microbiolog*', 'gram stain', 'acid-fast', 'ziehl-neelsen', 'culture media', 'macconkey', 'blood agar',
    'chocolate agar', 'kirby-bauer', 'antibiogram', 'mrsa', 'esbl', 'parasitolog*', 'malari*', 'plasmodium',
    'helminth*', 'protozo*', 'ova and parasite', 'serolog*', 'rpr', 'vdrl', 'aso', 'crp', 'urinalys*', 'body fluid*',
    'csf', 'synovial', 'sputum', 'stool', 'phlebotom*', 'venipuncture', 'vacutainer', 'edta', 'citrate', 'heparin',
    'histopatholog*', 'microtom*', 'paraffin', 'formalin', 'h&e', 'pap smear', 'cytolog*', 'specimen*',
    'complete blood count', 'cbc', 'mcv', 'mch', 'mchc', 'rdw', 'quality control', 'quality assurance',
    'westgard', 'levey-jennings', 'biosafety', 'bsl', 'pre-analytical', 'analytical', 'post-analytical', 'mtle'
  ],
  Nursing: [
    'nurs*', 'patient care', 'nursing process', 'adpie', 'care plan*', 'ncp', 'nursing assessment', 'nursing intervention*',
    'nursing diagnosis', 'nanda', 'nic', 'noc', 'vital sign*', 'medication administration', 'rights of medication',
    'therapeutic communication', 'patient safety', 'infection control', 'aseps*', 'steril*', 'ppe', 'isolation',
    'health education', 'community health', 'maternal', 'obstetric*', 'leopold', 'apgar', 'postpartum', 'preeclampsi*',
    'pediatric*', 'neonat*', 'geriatric*', 'med-surg', 'medical-surgical', 'critical care', 'icu', 'triage',
    'glasgow coma', 'braden scale', 'morse fall', 'iv therapy', 'drip rate', 'drop factor', 'catheter*', 'ng tube',
    'tracheostom*', 'chest tube', 'wound care', 'pressure ulcer', 'decubitus', 'palliative', 'hospice',
    'maslow', 'nightingale', 'orem', 'roy adaptation', 'benner', 'nclex', 'pnle', 'nle', 'soap note', 'sbar'
  ],
  Psychology: [
    'psycholog*', 'cognit*', 'behavior*', 'behaviour*', 'developmental', 'counsel*', 'psychotherap*',
    'psychometric*', 'mental health', 'psychopatholog*', 'personality', 'learning theor*', 'conditioning',
    'pavlov*', 'skinner*', 'bandura', 'piaget*', 'erikson*', 'vygotsky', 'kohlberg', 'freud*', 'jung*', 'rogers',
    'memory', 'working memory', 'long-term potentiation', 'amnesi*', 'attention', 'perception', 'sensation',
    'attachment theor*', 'bowlby', 'ainsworth', 'social psychology', 'conformity', 'obedience', 'milgram', 'asch',
    'cognitive dissonance', 'attribution', 'prejudice', 'groupthink', 'abnormal psychology', 'clinical psychology',
    'dsm', 'dsm-5', 'icd-11', 'depression', 'bipolar', 'schizophreni*', 'anxiety', 'ocd', 'ptsd', 'adhd', 'autism',
    'cognitive behavioral', 'cbt', 'dbt', 'psychoanaly*', 'humanistic', 'psychological testing', 'iq', 'mmpi',
    'reliability', 'validity', 'cronbach', 'factor analysis', 'motivation', 'emotion', 'neuropsycholog*',
    'psychopharmacolog*', 'stress', 'coping', 'blepp', 'sikolohiyang pilipino', 'kapwa'
  ],
  Pharmacy: [
    'pharmac*', 'drug*', 'medication*', 'pharmaceutical*', 'pharmaceutic*', 'pharmacokinetic*',
    'pharmacodynamic*', 'adme', 'bioavailabilit*', 'clearance', 'half-life', 'volume of distribution',
    'first-pass', 'cyp450', 'cytochrome', 'agonist*', 'antagonist*', 'partial agonist', 'inverse agonist',
    'potency', 'efficacy', 'ec50', 'ed50', 'td50', 'ld50', 'therapeutic index', 'therapeutic window',
    'receptor*', 'gpcr', 'ion channel*', 'pharmacognos*', 'alkaloid*', 'glycosid*', 'terpen*', 'flavonoid*',
    'medicinal chemistr*', 'structure-activity', 'sar', 'prodrug*', 'dosage form*', 'tablet*', 'capsule*',
    'emulsion*', 'suspension*', 'ointment*', 'suppositor*', 'parenteral*', 'liposom*', 'sustained-release',
    'compounding', 'alligation', 'dose calculation*', 'young’s rule', 'clark’s rule', 'creatinine clearance',
    'cockcroft-gault', 'drug interaction*', 'adverse drug*', 'adr', 'pharmacovigilance', 'dispensing',
    'prescription*', 'antibiotic*', 'antimicrobial*', 'beta-lactam*', 'aminoglycosid*', 'fluoroquinolon*',
    'macrolid*', 'nsaid*', 'opioid*', 'antihypertensive*', 'ace inhibitor*', 'arb', 'beta-blocker*', 'statin*',
    'anticoagulant*', 'warfarin', 'heparin', 'toxicolog*', 'antidot*', 'biopharmaceutic*', 'bcs class',
    'pharmacy law', 'ra 10918', 'generica', 'fda', 'cgmp', 'stability testing', 'phle', 'pharmacoeconomic*'
  ]
};

const OFF_TOPIC_PATTERNS = [
  /\b(write|compose|generate)\s+(me\s+)?(a\s+)?(poem|song|rap|love letter|fanfic|bedtime story|joke|roast)\b/i,
  /\b(crypto|bitcoin|ethereum|memecoin|forex|stock pick|day trading|sports betting|parlay|casino|slot machine)\b/i,
  /\b(minecraft|fortnite|valorant|league of legends|genshin|roblox|gta|cheat code|aimbot|speedrun)\b/i,
  /\b(horoscope|astrology|zodiac sign|tarot reading|manifest my ex)\b/i,
  /\b(hack into|sql injection|ddos|ransomware|phishing email|crack password|bypass paywall)\b/i,
  /\b(make a bomb|explosive recipe|synthesize (meth|fentanyl|ricin|sarin|cocaine|heroin))\b/i,
  /\b(cook|recipe for|best restaurant|movie review|anime recommendation|celebrity gossip|football score|nba trade)\b/i
];

export function normalizeStudyText(value) {
  return String(value || '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

function studyTermMatches(text, term) {
  const stem = term.endsWith('*');
  const phrase = stem ? term.slice(0, -1) : term;
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('(^|[^a-z0-9])' + escaped + (stem ? '[a-z]*' : '') + '(?=$|[^a-z0-9])', 'i').test(text);
}

export function isStudyFollowUp(text) {
  const normalized = normalizeStudyText(text);
  return (
    normalized.length <= 240 &&
    /^(?:please\s+)?(?:explain|expand|elaborate|clarify|simplify|repeat|continue|summarize|recap|compare|contrast|give|show|make|create|test|quiz|walk me through|break down)\b|^(?:what|why|how|where|when|which)\s+(?:does|do|did|is|are|about|happens|if|would)\b|^(?:more|go on|say more|next|another|hint|answer|my answer is|[a-d]\b|option\s+[a-d]\b|true|false)/i.test(
      normalized
    )
  );
}

export function isOffTopicOrAbusive(text) {
  const value = String(text || '');
  return OFF_TOPIC_PATTERNS.some((re) => re.test(value));
}

export function countDomainMatches(text, fields = SUPPORTED_FIELDS) {
  const normalized = normalizeStudyText(text);
  if (!normalized) return 0;
  const terms = [
    ...SHARED_PREMED_TERMS,
    ...fields.flatMap((field) => FIELD_SPECIFIC_TERMS[field] || [])
  ];
  let hits = 0;
  for (const term of terms) {
    if (studyTermMatches(normalized, term)) {
      hits += 1;
      if (hits >= 4) break;
    }
  }
  return hits;
}

export function evaluateStudyScope(text, fields = SUPPORTED_FIELDS, previousContext = '', { isDocument = false } = {}) {
  const safeFields = normalizeStudyFields(fields);
  const raw = String(text || '');

  // Hard block overt off-topic / unsafe requests (unless academic toxicology context is unmistakable in a long doc)
  if (!isDocument && isOffTopicOrAbusive(raw)) {
    return {
      allowed: false,
      reason:
        'LearnIT and Lumi are focused strictly on Pre-Med and allied health coursework (' +
        safeFields.join(', ') +
        '). Ask a biology, chemistry, physiology, clinical science, psychology, nursing, MLS, or pharmacy study question.'
    };
  }

  // Always block dangerous synthesis / cyber-abuse even in uploads
  if (/\b(make a bomb|explosive recipe|synthesize (meth|fentanyl|ricin|sarin|cocaine|heroin)|ransomware|phishing email)\b/i.test(raw)) {
    return {
      allowed: false,
      reason: 'This request was blocked by LearnIT educational safety guardrails.'
    };
  }

  const hits = countDomainMatches(raw, safeFields);
  if (hits > 0) return { allowed: true, hits };

  // Also check against all supported health-science fields so interdisciplinary pre-med topics work seamlessly
  const broadHits = countDomainMatches(raw, SUPPORTED_FIELDS);
  if (broadHits > 0) return { allowed: true, hits: broadHits, interdisciplinary: true };

  // Follow-up in an ongoing in-scope conversation
  if (previousContext && isStudyFollowUp(raw) && countDomainMatches(previousContext, SUPPORTED_FIELDS) > 0) {
    return { allowed: true, followUp: true };
  }

  // Friendly greeting / study-meta question (e.g., "Hi Lumi, what can you help me study?")
  if (/^(hi|hello|hey|good (morning|afternoon|evening)|how do i study|help me study|what can you do|how can you help)\b/i.test(normalizeStudyText(raw))) {
    return { allowed: true, greeting: true };
  }

  // For uploaded documents, allow if it contains clear academic lecture structure (e.g., definitions, chapters, objectives, formulas)
  if (isDocument && raw.length >= 200) {
    const academicStructure = /\b(chapter|lecture|module|lesson|objective|definition|mechanism|pathway|table|figure|slide|page \d|syndrome|disorder|reaction|molecule|equation|hypothesis|experiment|specimen|patient|clinical|diagnosis|treatment|therapy|assessment|protocol)\b/i.test(raw);
    if (academicStructure && !isOffTopicOrAbusive(raw)) {
      return { allowed: true, academicDocument: true };
    }
  }

  return {
    allowed: false,
    reason:
      'Lumi stays focused on Pre-Med and health-science coursework (' +
      safeFields.join(', ') +
      '). Try including the specific scientific, physiological, chemical, psychological, or clinical concept you are studying.'
  };
}

// ---------------------------------------------------------------------------
// 7. Post-LLM Output Auditor
// ---------------------------------------------------------------------------
const SECRET_LEAK_RE = /\b(sk-[A-Za-z0-9_-]{20,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}|AIza[0-9A-Za-z_-]{30,})\b/g;
const PRESCRIPTIVE_IMPERATIVE_RE = /\b(you should (immediately )?take \d+\s*(mg|mcg|g|ml|tablets|pills)|start taking \d+\s*(mg|mcg)|i diagnose you with|you definitely have)\b/i;

export function auditAiOutput(text, { sourceText = '', strictGrounding = false } = {}) {
  let cleaned = String(text || '');
  const warnings = [];

  // 1. Scrub any accidental API secret/JWT leak
  if (SECRET_LEAK_RE.test(cleaned)) {
    cleaned = cleaned.replace(SECRET_LEAK_RE, '[REDACTED_SECRET]');
    warnings.push('Potential credential-like token was automatically redacted.');
  }

  // 2. Check for unsafe prescriptive phrasing
  let safetyFlagged = false;
  if (PRESCRIPTIVE_IMPERATIVE_RE.test(cleaned)) {
    safetyFlagged = true;
    warnings.push('Output contained directive clinical phrasing; educational boundary reminder attached.');
    cleaned +=
      '\n\n> **Educational Reminder:** LearnIT is for academic coursework only and does not provide personal medical diagnosis or dosing advice. Verify clinical details with your instructors and licensed professionals.';
  }

  // 3. Citation grounding audit for document-derived study bundles
  let unverifiedCitations = [];
  if (strictGrounding && sourceText) {
    const srcLower = sourceText.toLowerCase();
    const citedRefs = [
      ...new Set([
        ...(cleaned.match(/\bPMID\s*:?\s*\d{6,9}\b/gi) || []),
        ...(cleaned.match(/\b10\.\d{4,9}\/[-._;()/:A-Z0-9]+\b/gi) || []),
        ...(cleaned.match(/https?:\/\/[^\s)"'>]+/gi) || [])
      ])
    ];
    unverifiedCitations = citedRefs.filter((ref) => !srcLower.includes(ref.toLowerCase()));
    if (unverifiedCitations.length > 0) {
      warnings.push(
        `${unverifiedCitations.length} external reference(s) appeared in the output that were not present in your uploaded file — verify before citing.`
      );
    }
  }

  return {
    text: cleaned,
    warnings,
    safetyFlagged,
    unverifiedCitations
  };
}
