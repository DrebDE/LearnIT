# LearnIT — Pre-Med & Health-Science Study Studio (v2.0)

LearnIT is an educational active-recall study workspace built for **Pre-Med and Allied-Health students** across 6 tracks: **Pre-Med Core (NMAT / MCAT)**, **BS Biology (CHED CMO 49, s. 2017)**, **MLS / MedTech (CHED CMO 13, s. 2017)**, **BS Nursing (CHED CMO 15, s. 2017)**, **BS/BA Psychology (CHED CMO 34, s. 2017)**, and **BS Pharmacy (CHED CMO 25, s. 2021)**.

> **Educational Support Only:** LearnIT is strictly for academic study and exam preparation. It does not diagnose, prescribe, or replace instructors, licensed clinicians, or official school curricula.

## What’s Upgraded in v2.0

### 1. Clinical-Academic UI & Study UX
- **Unified Design System**: Rebuilt from scratch with **Clinical Light**, **Warm Paper**, and **Midnight Dark** themes using `Plus Jakarta Sans`, `Inter`, and `JetBrains Mono` (eliminating legacy CSS conflicts).
- **7-Tab Study Bundle Studio**: Cleanly organizes generated bundles into *High-Yield & Pearls*, *Detailed Reviewer* (with sticky Table of Contents & Markdown tables), *Plain Language*, *SM-2 Spaced Repetition Flashcards*, *Board-Style Exam Simulator*, *Curriculum Gaps*, and *Source Text*.
- **SM-2 Spaced Repetition Flashcards**: 4-tier active-recall rating (`Again`, `Hard`, `Good`, `Easy`), Flip / Type-Answer / Multiple-Choice modes, toggleable memory hints, full keyboard shortcuts (`Space`, `1–4`, `H`, `←/→`), and one-click **Anki (`.tsv`) export**.
- **Board-Style Exam Simulator**: Tutor Mode (instant feedback) vs. Timed Exam Mode, question navigator, question flagging, **option strikethrough** (`×` or right-click), option-by-option distractor rationales, Bloom’s cognitive-level analytics, and *Retry Missed Questions*.
- **Built-in Pre-Med Utilities**: Slide-over **Normal Adult Lab Reference Values Drawer**, **AMBOSS-inspired hover/tap Medical Glossary**, **Pomodoro Focus Timer**, **Quick Command Palette (`Ctrl+K`)**, **Reading List Bookmarks**, and **One-Click Sample ABG Bundle**.

### 2. Multi-Layer Educational & Security Guardrails (`lib/guardrails.js`)
- **Static Isolation & Security Headers**: Strictly serves only `/public` (preventing public exposure of `server.js`, `lib/`, `package.json`, or `.env`), paired with CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- **Deterministic Crisis & Clinical-Boundary Interceptors**: Detects self-harm crises (routing to verified Philippine NCMH/Hopeline, US 988, and international helplines) and personal symptom/prescribing requests *before* calling any AI model.
- **Automatic PHI / PII Redaction**: Scans and masks emails, phone numbers, government/PhilHealth IDs, labeled patient names, MRNs, DOBs, and street addresses before text leaves the server.
- **Prompt-Injection Defense**: Server-owned system prompts (never trusting client `system` roles), explicit `<untrusted_study_document>` isolation boundaries, and injection-pattern checks.
- **File Security Validation**: Verifies magic bytes (`%PDF-`, ZIP headers), binary checks, and ZIP-bomb entry/expansion limits.
- **Post-LLM Output Audit**: Scrubs accidental credential patterns and flags external DOIs/PMIDs/URLs not grounded in the uploaded source.

### 3. Authoritative Pre-Med Topic Sources (`lib/sources.js` & `public/data/`)
- **6 Public Biomedical APIs (Zero API keys required)**:
  1. **NCBI Bookshelf & StatPearls (NIH)** — peer-reviewed clinical & textbook chapters
  2. **NIH MedlinePlus Health Topics** — authoritative NLM topic summaries
  3. **Europe PMC** — abstracts, citation counts, and open-access full text
  4. **OpenAlex** — scholarly biomedical works, citation impact, and OA PDFs
  5. **PubMed (NCBI)** — polite rate-queued biomedical literature search
  6. **NIH PubChem PUG REST** — instant molecular formula, MW, IUPAC & property quick-cards for drugs and biomolecules
- **18 Built-in High-Yield Pre-Med Study Guides** with pearls, equations, exam traps, hoverable glossary terms, and verified primary references (OpenStax, NCBI Bookshelf/StatPearls, CDC, AHA, NIH) + **Curated Open Textbooks Hub**.

### 4. Multi-Stage AI Study Bundle Engine (`lib/ai-bundle.js`)
- Orchestrates structured multi-stage generation (`distill` → `core` → `flashcards` → `quiz`) so long lecture PDFs/PPTXs produce deep, untruncated reviewers alongside exact flashcard & MCQ counts with automatic top-up.
- **Provider-Adaptive JSON Cascade**: Gracefully adapts from strict `json_schema` → `json_object` → JSON extraction & escape repair, ensuring compatibility with OpenAI, Gemini, Groq, OpenRouter, DeepSeek, and Ollama.
- **5 Ask Lumi Pedagogical Modes**: *Tutor*, *Socratic Coach*, *Case Vignette*, *Compare Table*, and *High-Yield Brief*, with direct Deck/Guide context attachment.

## Run Locally

1. Install Node.js 18+ (tested on Node 24).
2. Install dependencies:
   ```bash
   npm install
   ```
3. *(Optional)* Copy `.env.example` to `.env` and add `AI_API_KEY` + `AI_MODEL` (plus optional `SUPABASE_URL`/`SUPABASE_ANON_KEY` and Turnstile keys). Even without keys, Guest Preview, all 6 live biomedical search APIs, 18 interactive guides, Lab Values drawer, and the Sample ABG Study Bundle work out of the box!
4. Run the automated verification suite:
   ```bash
   npm test
   ```
5. Start the server and visit `http://localhost:3000`:
   ```bash
   npm start
   ```
