window.LEARNIT_GUIDES = [
  {
    id: 'cell-biology',
    title: 'Cell Biology: Membranes & Transport',
    field: 'Pre-Med Core',
    trackTags: ['Pre-Med Core', 'Biology', 'MLS'],
    readTime: '6 min',
    difficulty: 'Foundation',
    description: 'Fluid mosaic membrane architecture, selective permeability, passive diffusion, osmosis, and ATP-coupled transport.',
    keywords: 'cell membrane phospholipid bilayer diffusion osmosis active transport sodium potassium pump tonicity',
    highYield: [
      'Cholesterol acts as a fluidity buffer: prevents tight packing at low temperatures and restrains excess motion at high temperatures.',
      'Simple diffusion favors small, nonpolar, uncharged molecules (O2, CO2, steroid hormones); ions require channels or carriers.',
      'Primary active transport hydrolyzes ATP directly (Na+/K+-ATPase pumps 3 Na+ out, 2 K+ in); secondary active transport harvests an existing ion gradient (e.g., SGLT1).'
    ],
    formulas: [
      'Osmolarity = Molarity × i (van ’t Hoff dissociation factor)',
      'Na+/K+-ATPase stoichiometry: 3 Na+ OUT / 2 K+ IN per 1 ATP (electrogenic, maintains negative resting potential)'
    ],
    examTraps: [
      'Facilitated diffusion displays saturation kinetics (Vmax) just like enzymes—do not confuse saturable transport with active transport.',
      'Osmosis is driven by non-penetrating solute concentration (tonicity), not merely total osmolarity (urea crosses membranes and does not sustain effective tonicity).'
    ],
    sections: {
      overview: 'The plasma membrane forms a dynamic, selectively permeable boundary around every cell. Described by the fluid mosaic model (Singer & Nicolson, 1972), it consists of an amphipathic phospholipid bilayer stabilized by cholesterol and studded with integral proteins, peripheral proteins, and extracellular glycoproteins/glycolipids.',
      concepts: 'Phospholipids possess hydrophilic phosphate heads facing aqueous environments and hydrophobic fatty-acid tails forming a nonpolar core. Membrane domains (lipid rafts) cluster signaling receptors. Permeability depends on molecular size, lipid solubility, and net electrical charge.',
      process: 'Passive transport moves solutes down their electrochemical gradient without direct ATP expenditure: simple diffusion crosses the bilayer directly, facilitated diffusion uses channels or carrier proteins, and osmosis moves water toward higher non-penetrating solute concentration. Active transport moves solutes against a gradient via primary ATP-driven pumps or secondary symporters/antiporters.',
      clinicalLink: 'In red blood cells, hypotonic solutions cause osmotic swelling and hemolysis, whereas hypertonic solutions cause crenation. Cystic fibrosis arises from defective CFTR chloride channel function, disrupting osmotic water movement across airway epithelia.',
      limitations: 'Introductory diagrams often portray membranes as static sheets. In reality, lipid asymmetry (e.g., phosphatidylserine kept on the inner leaflet until apoptosis) and membrane curvature dynamically regulate signaling and transport rates.',
      recap: 'Membranes are dynamic selective barriers. Passive transport follows electrochemical gradients; active transport requires direct or coupled energy to maintain cellular homeostasis.'
    },
    sources: [
      ['Molecular Biology of the Cell, 4th edition', 'Alberts et al.', 'NCBI Bookshelf / Garland Science, 2002', 'https://www.ncbi.nlm.nih.gov/books/NBK21054/'],
      ['OpenStax Biology 2e — Structure and Function of Plasma Membranes', 'OpenStax, Rice University', 'Open Access', 'https://openstax.org/books/biology-2e/pages/5-introduction']
    ]
  },
  {
    id: 'homeostasis',
    title: 'Homeostasis & Feedback Loops',
    field: 'Pre-Med Core',
    trackTags: ['Pre-Med Core', 'Biology', 'Nursing'],
    readTime: '5 min',
    difficulty: 'Foundation',
    description: 'How sensors, integrators, and effectors regulate internal variables through negative and positive feedback.',
    keywords: 'homeostasis negative feedback positive feedback setpoint baroreceptor thermoregulation physiology',
    highYield: [
      'Every reflex arc has 4 components: receptor (sensor) → afferent pathway → control center (integrator) → efferent pathway → effector.',
      'Negative feedback opposes the initial stimulus to restore a regulated variable (thermoregulation, blood glucose, arterial baroreceptor reflex).',
      'Positive feedback amplifies a signal until a discrete physiological endpoint breaks the loop (oxytocin in labor, LH surge, platelet plug/coagulation cascade, Na+ influx during action potential depolarization).'
    ],
    formulas: [
      'Feedback Gain = Correction / Remaining Error (higher gain = tighter physiological control)'
    ],
    examTraps: [
      'Homeostasis is a dynamic steady state around an adjustable setpoint—not static equilibrium (e.g., fever intentionally raises the hypothalamic setpoint via PGE2).',
      'Negative feedback does NOT mean harmful, and positive feedback does NOT mean beneficial—they describe directional sign.'
    ],
    sections: {
      overview: 'Homeostasis is the active maintenance of internal physiological variables (core temperature, arterial pH, blood glucose, osmolarity) within narrow operational ranges despite shifting external demands. Walter Cannon coined the term, expanding on Claude Bernard’s milieu intérieur.',
      concepts: 'A sensor monitors a regulated variable and relays signals to a control center, which compares input against a reference range and recruits effectors. Feedforward regulation anticipates disturbances before a variable deviates (e.g., cephalic phase insulin release).',
      process: 'In negative feedback, rising blood glucose triggers pancreatic beta-cell insulin release, increasing peripheral glucose uptake and lowering glucose back toward baseline. In positive feedback, cervical stretch enhances hypothalamic oxytocin release, strengthening uterine contractions until delivery removes the stretch stimulus.',
      clinicalLink: 'When compensatory feedback fails—such as loss of baroreceptor compensation in severe hemorrhage—decompensated shock develops as falling coronary perfusion further weakens cardiac output (a maladaptive vicious cycle).',
      limitations: 'Normal reference intervals vary with age, circadian rhythm, posture, and training status. Single-loop schematics simplify overlapping hormonal, neural, and paracrine controls.',
      recap: 'Negative feedback stabilizes variables by opposing change; positive feedback drives rapid transitions toward a defined biological endpoint.'
    },
    sources: [
      ['OpenStax Anatomy and Physiology 2e — Homeostasis', 'OpenStax, Rice University', '2022', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/1-5-homeostasis'],
      ['Physiology, Homeostasis', 'Libretti & Puckett', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK559138/']
    ]
  },
  {
    id: 'biochem-enzymes',
    title: 'Enzyme Kinetics & Inhibition',
    field: 'Pre-Med Core',
    trackTags: ['Pre-Med Core', 'Biology', 'Pharmacy', 'MLS'],
    readTime: '7 min',
    difficulty: 'Intermediate',
    description: 'Connect Michaelis-Menten parameters (Km, Vmax, kcat) with competitive, noncompetitive, uncompetitive, and allosteric regulation.',
    keywords: 'biochemistry enzymes michaelis menten kinetics inhibition km vmax lineweaver burk competitive noncompetitive',
    highYield: [
      'Enzymes lower activation energy (ΔG‡) by stabilizing the transition state; they NEVER alter overall ΔG or reaction equilibrium (Keq).',
      'Competitive inhibitors bind the active site: ↑ apparent Km, unchanged Vmax (overcome by excess substrate).',
      'Pure noncompetitive inhibitors bind an allosteric site equally on E and ES: unchanged Km, ↓ apparent Vmax.',
      'Uncompetitive inhibitors bind ONLY the ES complex: ↓ both apparent Km and apparent Vmax in parallel.'
    ],
    formulas: [
      'Michaelis-Menten: v = (Vmax · [S]) / (Km + [S])',
      'Lineweaver-Burk: 1/v = (Km / Vmax)(1/[S]) + 1/Vmax  (y-intercept = 1/Vmax, x-intercept = -1/Km)',
      'Catalytic efficiency = kcat / Km   where kcat = Vmax / [E]total'
    ],
    examTraps: [
      'Lower Km means HIGHER substrate affinity (less substrate needed to reach half Vmax).',
      'Cooperative allosteric enzymes (e.g., PFK-1, hemoglobin-like kinetics) display sigmoidal curves, NOT hyperbolic Michaelis-Menten curves.'
    ],
    sections: {
      overview: 'Enzymes are biological catalysts that accelerate biochemical reactions by stabilizing the high-energy transition state without being consumed. Quantitative kinetics describes how initial velocity (v0) responds to substrate concentration and inhibitors.',
      concepts: 'Vmax represents catalytic saturation when all enzyme active sites are occupied. Km is the substrate concentration producing v0 = ½ Vmax under steady-state assumptions and inversely reflects apparent affinity. Lineweaver-Burk double-reciprocal plots linearize these relationships to distinguish inhibition mechanisms.',
      process: 'Competitive inhibitors (e.g., statins inhibiting HMG-CoA reductase) compete with substrate at the active site, increasing x-intercept shift toward zero while keeping the y-intercept fixed. Noncompetitive inhibitors reduce functional enzyme pool (raising y-intercept 1/Vmax) without changing substrate binding affinity. Uncompetitive inhibitors produce parallel lines on a Lineweaver-Burk plot.',
      clinicalLink: 'Therapeutic drugs frequently exploit enzyme kinetics: ethanol competes with methanol/ethylene glycol at alcohol dehydrogenase (competitive inhibition), while aspirin irreversibly acetylates COX-1/COX-2 (covalent suicide inactivation requiring new enzyme synthesis).',
      limitations: 'Michaelis-Menten assumptions require initial-rate measurements ([P] ≈ 0) and excess substrate ([S] >> [E]). Multi-substrate reactions and cooperative allosteric regulation require expanded models.',
      recap: 'Memorize the Lineweaver-Burk signature of each inhibitor class: Competitive changes Km; Noncompetitive changes Vmax; Uncompetitive lowers both proportionally.'
    },
    sources: [
      ['Biochemistry, 5th edition — Enzymes: Basic Concepts and Kinetics', 'Berg, Tymoczko, Stryer', 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK22380/'],
      ['Enzyme Kinetics & Inhibition', 'Assay Guidance Manual', 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK92001/']
    ]
  },
  {
    id: 'cellular-respiration',
    title: 'Cellular Respiration & Bioenergetics',
    field: 'Pre-Med Core',
    trackTags: ['Pre-Med Core', 'Biology', 'Pharmacy'],
    readTime: '7 min',
    difficulty: 'Intermediate',
    description: 'Track carbon, NADH/FADH2 electron flow, rate-limiting enzymes, and ATP yield across glycolysis, TCA, and oxidative phosphorylation.',
    keywords: 'glycolysis krebs citric acid cycle oxidative phosphorylation electron transport chain atp synthase pfk1',
    highYield: [
      'Rate-limiting enzymes: Glycolysis = PFK-1; Citric Acid Cycle = Isocitrate dehydrogenase; Glycogenesis = Glycogen synthase; Gluconeogenesis = Fructose-1,6-bisphosphatase.',
      'Glycolysis occurs in the cytosol (net 2 ATP, 2 NADH, 2 pyruvate); PDH, TCA cycle, and beta-oxidation occur in the mitochondrial matrix.',
      'Complexes I, III, and IV pump protons (H+) into the intermembrane space; Complex II (succinate dehydrogenase) does NOT pump protons, explaining why FADH2 yields ~1.5 ATP vs ~2.5 ATP per NADH.'
    ],
    formulas: [
      'Approximate aerobic yield per glucose: ~30–32 ATP (varies by malate-aspartate vs glycerol-3-phosphate shuttle)',
      'Anaerobic glycolysis yields 2 net ATP + 2 lactate (regenerates NAD+ via lactate dehydrogenase)'
    ],
    examTraps: [
      'Uncouplers (e.g., 2,4-DNP, thermogenin/UCP1 in brown fat) dissipate the proton gradient as heat—O2 consumption and ETC rate INCREASE while ATP synthesis DROPS.',
      'Red blood cells lack mitochondria and rely 100% on anaerobic glycolysis.'
    ],
    sections: {
      overview: 'Cellular respiration couples the stepwise oxidation of fuel molecules to ATP synthesis via substrate-level phosphorylation and chemiosmotic oxidative phosphorylation.',
      concepts: 'High-energy electron carriers (NADH and FADH2) capture reducing equivalents from glycolysis, pyruvate dehydrogenase, and the citric acid cycle, delivering electrons down an increasing reduction-potential gradient to molecular oxygen (final electron acceptor at Complex IV).',
      process: 'Glycolysis splits 6-carbon glucose into two 3-carbon pyruvates. Under aerobic conditions, pyruvate dehydrogenase converts pyruvate to acetyl-CoA (releasing CO2 and NADH). The TCA cycle oxidizes acetyl-CoA, generating 3 NADH, 1 FADH2, 1 GTP, and 2 CO2 per turn. Electron transport builds an electrochemical proton-motive force across the inner mitochondrial membrane that drives rotary ATP synthase (Complex V).',
      clinicalLink: 'Cyanide and carbon monoxide inhibit Complex IV (cytochrome c oxidase), halting aerobic ATP production and triggering severe lactic acidosis. Thiamine (vitamin B1) deficiency impairs pyruvate dehydrogenase and α-ketoglutarate dehydrogenase.',
      limitations: 'Older textbooks cite 36–38 ATP per glucose; modern bioenergetic estimates (~30–32 ATP) reflect realistic P/O ratios (2.5 per NADH, 1.5 per FADH2) and ATP export costs.',
      recap: 'Follow the electrons and compartment locations: cytosol for glycolysis, mitochondrial matrix for PDH/TCA, inner membrane for ETC proton pumping and ATP synthase.'
    },
    sources: [
      ['Biochemistry, 5th edition — Oxidative Phosphorylation', 'Berg et al.', 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK21208/'],
      ['OpenStax Biology 2e — Cellular Respiration', 'OpenStax, Rice University', 'Open Access', 'https://openstax.org/books/biology-2e/pages/7-introduction']
    ]
  },
  {
    id: 'acid-base-balance',
    title: 'Acid-Base Balance & Buffer Systems',
    field: 'Pre-Med Core',
    trackTags: ['Pre-Med Core', 'MLS', 'Nursing', 'Pharmacy'],
    readTime: '7 min',
    difficulty: 'Board-Ready',
    description: 'Master Henderson-Hasselbalch, bicarbonate buffering, anion gap, and stepwise ABG interpretation.',
    keywords: 'acid base balance abg henderson hasselbalch bicarbonate acidosis alkalosis anion gap winters formula compensation',
    highYield: [
      'Normal arterial blood values: pH 7.35–7.45, PaCO2 35–45 mmHg, HCO3- 22–26 mEq/L.',
      'Respiratory compensation adjusts PaCO2 within minutes via chemoreceptors; renal compensation adjusts HCO3- reabsorption/H+ excretion over 2–5 days.',
      'Compensation moves PaCO2 and HCO3- in the SAME direction as the primary abnormality—and rarely overcorrects pH back across 7.40.'
    ],
    formulas: [
      'Henderson-Hasselbalch: pH = 6.1 + log10( [HCO3-] / (0.03 × PaCO2) )',
      'Serum Anion Gap (AG) = Na+ - (Cl- + HCO3-)   [typical reference: 8–12 mEq/L]',
      'Winter’s Formula (expected PaCO2 in metabolic acidosis) = (1.5 × HCO3-) + 8 ± 2'
    ],
    examTraps: [
      'If measured PaCO2 does NOT match Winter’s predicted range, a MIXED acid-base disorder is present—never stop after identifying the primary disturbance.',
      'Hypoalbuminemia lowers the measured anion gap (~2.5 mEq/L per 1 g/dL drop below 4 g/dL), potentially masking a high-anion-gap metabolic acidosis.'
    ],
    sections: {
      overview: 'Strict regulation of extracellular hydrogen-ion concentration (pH 7.35–7.45) preserves protein folding, enzyme catalysis, and neuromuscular excitability. Three integrated defenses maintain acid-base homeostasis: chemical buffers (seconds), pulmonary ventilation (minutes), and renal acid excretion (days).',
      concepts: 'The carbonic acid–bicarbonate buffer pair (H+ + HCO3- ⇌ H2CO3 ⇌ CO2 + H2O) dominates extracellular buffering because it is an open system: lungs independently regulate CO2 while kidneys independently regulate HCO3-.',
      process: 'Stepwise ABG evaluation: (1) Classify acidemia (pH < 7.35) vs alkalemia (pH > 7.45); (2) Determine whether PaCO2 (respiratory) or HCO3- (metabolic) explains the pH direction; (3) Calculate expected compensation (e.g., Winter’s formula) to detect hidden mixed disorders; (4) In metabolic acidosis, calculate the anion gap (MUDPILES causes high AG; diarrhea/RTA causes normal-AG hyperchloremic acidosis).',
      clinicalLink: 'Diabetic ketoacidosis (DKA) produces high-anion-gap metabolic acidosis with Kussmaul hyperventilation as respiratory compensation. Prolonged vomiting loses gastric HCl, producing hypochloremic metabolic alkalosis.',
      limitations: 'Venous blood gas (VBG) pH typically runs ~0.03–0.05 lower than arterial pH; always verify sample type and clinical history before interpreting numbers.',
      recap: 'pH reflects the ratio [HCO3-] / PaCO2. Identify the primary process first, check compensation equations, and always calculate the anion gap in metabolic acidosis.'
    },
    sources: [
      ['Physiology, Acid Base Balance', 'Hopkins, Sanvictores & Sharma', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK507807/'],
      ['OpenStax Anatomy & Physiology 2e — Acid-Base Balance', 'OpenStax, Rice University', '2022', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/26-4-acid-base-balance']
    ]
  },
  {
    id: 'organic-stereochem',
    title: 'Organic Functional Groups & Stereochemistry',
    field: 'Pre-Med Core',
    trackTags: ['Pre-Med Core', 'Pharmacy'],
    readTime: '6 min',
    difficulty: 'Intermediate',
    description: 'Chirality, R/S configuration, enantiomers vs diastereomers, and SN1/SN2 substitution principles in drug and biomolecule design.',
    keywords: 'organic chemistry stereochemistry chirality enantiomers diastereomers meso sn1 sn2 functional groups nucleophile',
    highYield: [
      'Enantiomers are non-superimposable mirror images with identical physical properties EXCEPT plane-polarized light rotation and chiral-receptor interactions.',
      'Diastereomers are stereoisomers that are NOT mirror images (including cis/trans & E/Z alkenes) and have DIFFERENT boiling points and solubilities.',
      'SN2 is concerted (1 step), bimolecular, causes Walden inversion, prefers methyl/1° substrates & polar aprotic solvents; SN1 is 2-step via planar carbocation, prefers 3° substrates & polar protic solvents, and yields racemic mixtures.'
    ],
    formulas: [
      'Maximum stereoisomers = 2^n (where n = number of chiral centers; subtract meso compounds)',
      'Rate(SN2) = k[Substrate][Nucleophile]   |   Rate(SN1) = k[Substrate]'
    ],
    examTraps: [
      'A meso compound has chiral centers AND an internal plane of symmetry—making the overall molecule optically INACTIVE (achiral).',
      'R/S configuration (Cahn-Ingold-Prelog priority) does NOT predict (+) dextrorotatory or (-) levorotatory optical rotation.'
    ],
    sections: {
      overview: 'Biological receptors and enzyme active sites are chiral three-dimensional pockets made of L-amino acids. Consequently, functional-group reactivity and stereochemistry dictate how biomolecules fold and how drugs bind targets.',
      concepts: 'A chiral carbon bears four distinct substituents. Cahn-Ingold-Prelog (CIP) rules rank substituents by atomic number; with priority 4 pointing away, 1→2→3 clockwise = R and counterclockwise = S. Key biological functional groups include hydroxyl, carbonyl (aldehyde/ketone), carboxyl, ester, amide (peptide bond), amine, phosphate, and sulfhydryl.',
      process: 'Nucleophilic substitution mechanisms govern numerous synthetic and enzymatic transformations. SN2 proceeds via backside attack through a pentacoordinate transition state (sterically hindered substrates react poorly). SN1 ionizes first to a resonance- or hyperconjugation-stabilized carbocation, allowing nucleophilic attack from either face.',
      clinicalLink: 'Drug enantiomers can have dramatically different pharmacology: S-ibuprofen is the active anti-inflammatory enantiomer, whereas thalidomide’s enantiomers illustrated why stereochemical purity and in-vivo racemization are critical in medicinal chemistry.',
      limitations: 'In aqueous physiological environments, enzymes override bulk solvent rules by creating tailored hydrophobic active sites that enforce complete stereospecificity.',
      recap: 'Distinguish enantiomers from diastereomers and meso forms cleanly, and match SN1 vs SN2 predictions to substrate degree, nucleophile strength, and solvent polarity.'
    },
    sources: [
      ['OpenStax Organic Chemistry — Stereochemistry at Tetrahedral Centers', 'John McMurry / OpenStax', 'Open Access, 2023', 'https://openstax.org/books/organic-chemistry/pages/5-why-this-chapter'],
      ['NIH PubChem — Chemical Structure & Properties Portal', 'National Library of Medicine', 'Ongoing', 'https://pubchem.ncbi.nlm.nih.gov/']
    ]
  },
  {
    id: 'genetics-central-dogma',
    title: 'Genetics & The Central Dogma',
    field: 'Biology',
    trackTags: ['Biology', 'Pre-Med Core', 'MLS'],
    readTime: '6 min',
    difficulty: 'Foundation',
    description: 'DNA replication fidelity, transcription, eukaryotic RNA processing, translation, and molecular diagnostic applications.',
    keywords: 'genetics dna replication transcription translation central dogma operon mutations pcr epigenetics',
    highYield: [
      'DNA and RNA polymerases ALWAYS synthesize new strands in the 5′ → 3′ direction (reading the template strand 3′ → 5′).',
      'Eukaryotic pre-mRNA undergoes 5′ 7-methylguanosine capping, 3′ poly-A tailing, and spliceosome-mediated intron removal before nuclear export.',
      'The genetic code is unambiguous, degenerate (wobble at 3rd codon base), non-overlapping, and nearly universal; AUG = Start (Met); UAA, UAG, UGA = Stop.'
    ],
    formulas: [
      'Chargaff’s Rules (dsDNA): %A = %T and %G = %C; higher GC content = higher melting temperature (Tm) due to 3 H-bonds vs 2',
      'Hardy-Weinberg Equilibrium: p + q = 1  and  p² + 2pq + q² = 1'
    ],
    examTraps: [
      'Frameshift mutations (insertions/deletions not divisible by 3) alter every downstream codon and are usually far more severe than single missense substitutions.',
      'Prokaryotes couple transcription and translation simultaneously in the cytosol and lack introns/5′-caps.'
    ],
    sections: {
      overview: 'The Central Dogma describes directional genetic information flow from DNA replication to RNA transcription and ribosomal polypeptide translation (with exceptions like retroviral reverse transcription).',
      concepts: 'Semiconservative DNA replication relies on helicase, topoisomerase, primase, DNA polymerase (continuous leading strand, Okazaki fragments on lagging strand), and DNA ligase. Gene expression is regulated at chromatin remodeling (histone acetylation activates; DNA methylation silences), transcriptional promoters/enhancers, alternative splicing, and miRNA decay.',
      process: 'RNA polymerase II transcribes protein-coding genes into pre-mRNA. After processing, mature mRNA binds the small ribosomal subunit; aminoacyl-tRNAs match codons at the A (aminoacyl), P (peptidyl), and E (exit) sites to form peptide bonds via ribozyme peptidyl transferase activity.',
      clinicalLink: 'PCR mimics heat-driven DNA denaturation, primer annealing, and Taq polymerase extension to amplify diagnostic pathogen or mutation targets in molecular diagnostics. Sickle-cell disease stems from a single missense point mutation (Glu → Val at beta-globin position 6).',
      limitations: 'Classical Mendelian ratios assume complete penetrance, independent assortment, and single-gene control—many human diseases are polygenic and shaped by environment.',
      recap: 'Keep polarity straight (5′→3′ synthesis), separate prokaryotic vs eukaryotic RNA processing, and connect mutation classes to their protein-level consequences.'
    },
    sources: [
      ['OpenStax Biology 2e — Genes and Proteins', 'OpenStax, Rice University', 'Open Access', 'https://openstax.org/books/biology-2e/pages/15-introduction'],
      ['Molecular Biology of the Cell — From DNA to RNA', 'Alberts et al.', 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK26887/']
    ]
  },
  {
    id: 'immune-response',
    title: 'Innate & Adaptive Immunity',
    field: 'Biology',
    trackTags: ['Biology', 'Pre-Med Core', 'MLS', 'Nursing'],
    readTime: '6 min',
    difficulty: 'Intermediate',
    description: 'Compare rapid pattern-recognition innate defenses with antigen-specific B/T lymphocyte responses and immunological memory.',
    keywords: 'immunity innate adaptive immunology antibodies immunoglobulins mhc t cells b cells complement vaccine',
    highYield: [
      'Innate immunity is immediate, non-specific, uses PRRs/TLRs against PAMPs, and generates NO classical clonal memory.',
      'MHC Class I is on ALL nucleated cells and presents endogenous peptides to CD8+ cytotoxic T cells; MHC Class II is on APCs (dendritic cells, macrophages, B cells) and presents exogenous peptides to CD4+ helper T cells.',
      'Immunoglobulin quick map: IgM (first responder, pentamer, fixes complement), IgG (most abundant, crosses placenta, opsonization), IgA (mucosal dimer), IgE (helminths & Type I allergy), IgD (B-cell receptor).'
    ],
    formulas: [
      'Rule of 8: MHC I × CD8 = 8  |  MHC II × CD4 = 8'
    ],
    examTraps: [
      'Mature red blood cells lack a nucleus and therefore do NOT express MHC Class I molecules.',
      'Active immunity (infection or vaccination) produces memory cells and durable protection; passive immunity (maternal IgG, IVIG, antivenom) gives immediate but temporary protection without memory.'
    ],
    sections: {
      overview: 'Host defense relies on tight collaboration between rapid innate barriers/phagocytes and highly specific adaptive lymphocytes capable of long-term immunological memory.',
      concepts: 'Innate immunity includes epithelial barriers, neutrophils, macrophages, NK cells, dendritic cells, and the complement cascade (classical, lectin, and alternative pathways converging on C3 convertase and C5b-9 MAC). Adaptive immunity comprises humoral (B-cell antibody) and cell-mediated (T-cell) arms.',
      process: 'Dendritic cells phagocytose pathogens at infection sites, migrate to lymph nodes, and present processed peptides on MHC II alongside co-stimulatory signals (B7–CD28) to activate naive CD4+ T cells. Helper T cells then coordinate B-cell class switching/affinity maturation and cytotoxic CD8+ expansion.',
      clinicalLink: 'Secondary immune responses mount faster, stronger, class-switched IgG peaks—the foundation of vaccination booster schedules. Serologic diagnostics measure acute IgM vs convalescent/past IgG titers.',
      limitations: 'Immune phenotypes span a spectrum rather than rigid silos; innate lymphoid cells and trained innate immunity add nuance beyond introductory summaries.',
      recap: 'Innate responds rapidly via pattern recognition and primes adaptive immunity; adaptive provides clonal specificity, class switching, and lasting memory.'
    },
    sources: [
      ['Janeway’s Immunobiology', 'Murphy & Weaver', 'NCBI Bookshelf / Garland Science', 'https://www.ncbi.nlm.nih.gov/books/NBK10757/'],
      ['Immunology Overview', 'National Institute of Allergy and Infectious Diseases (NIH)', 'Ongoing', 'https://www.niaid.nih.gov/research/immune-system-overview']
    ]
  },
  {
    id: 'microbiology',
    title: 'Bacterial Growth, Staining & Culture',
    field: 'MLS',
    trackTags: ['MLS', 'Biology', 'Pre-Med Core', 'Pharmacy'],
    readTime: '6 min',
    difficulty: 'Intermediate',
    description: 'Bacterial growth kinetics, Gram-stain cell wall structure, culture media selection, and pre-analytical diagnostic caveats.',
    keywords: 'bacteria microbiology laboratory culture growth phases gram stain peptidoglycan selective differential media',
    highYield: [
      'Closed-culture phases: Lag (metabolic adaptation, no division) → Log/Exponential (binary fission, maximal antibiotic susceptibility) → Stationary (nutrients depleted, spores form) → Death.',
      'Gram-positive bacteria have a thick peptidoglycan layer + teichoic acids (retain crystal violet = purple); Gram-negative have thin peptidoglycan + outer LPS endotoxin membrane (counterstain safranin = pink/red).',
      'MacConkey agar is BOTH selective (bile salts & crystal violet inhibit Gram+) and differential (lactose fermenters turn pink/red).'
    ],
    formulas: [
      'Exponential cell count: N = N0 × 2^n   (where n = number of generations = time / generation time)'
    ],
    examTraps: [
      'Over-decolorizing with acetone-alcohol turns Gram-positive organisms falsely pink; old cultures with degraded cell walls also appear Gram-variable.',
      'Prior empiric antibiotic administration before blood culture draw is a top cause of false-negative cultures.'
    ],
    sections: {
      overview: 'Diagnostic bacteriology combines microscopic staining, selective/differential culture media, biochemical profiling, and antimicrobial susceptibility testing to recover and identify clinically significant bacteria.',
      concepts: 'Growth depends on temperature, oxygen requirement (obligate aerobe, facultative anaerobe, obligate anaerobe, microaerophile), pH, and nutritional factors. Colony-forming units (CFU) estimate viable culturable bacteria rather than total microscopic cells.',
      process: 'Specimen collection must precede antibiotics and minimize normal-flora contamination. Primary Gram staining guides rapid presumptive grouping while plates incubate. Isolated colonies undergo identification (catalase, coagulase, oxidase, MALDI-TOF) and standardized susceptibility testing (Kirby-Bauer disk diffusion or MIC broth dilution).',
      clinicalLink: 'Blood agar reveals hemolysis patterns (β-hemolytic complete clearing vs α-hemolytic greenish partial hemolysis vs γ-nonhemolytic), aiding differentiation of Streptococcus species in MLS workflows.',
      limitations: 'Culture misses fastidious, intracellular, or non-culturable organisms (e.g., Treponema pallidum, Chlamydia), requiring serology or nucleic-acid amplification tests (NAAT/PCR).',
      recap: 'Match cell wall structure to Gram stain behavior, pair growth phase with metabolic activity, and always guard pre-analytical specimen quality.'
    },
    sources: [
      ['OpenStax Microbiology — Microbial Growth', 'Parker et al. / OpenStax', 'Open Access', 'https://openstax.org/books/microbiology/pages/9-introduction'],
      ['Medical Microbiology, 4th edition', 'Samuel Baron (ed.)', 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK7627/']
    ]
  },
  {
    id: 'mls-hematology',
    title: 'Hematology & Complete Blood Count (CBC)',
    field: 'MLS',
    trackTags: ['MLS', 'Nursing', 'Pre-Med Core'],
    readTime: '7 min',
    difficulty: 'Board-Ready',
    description: 'Interpret RBC indices (MCV, MCH, MCHC, RDW), anemia morphology, WBC differentials, and quality-control rules.',
    keywords: 'hematology cbc mcv mchc rdw anemia microcytic macrocytic reticulocyte coagulation pt aptt westgard',
    highYield: [
      'Morphologic anemia classification by MCV: Microcytic (<80 fL: iron deficiency, thalassemia, chronic disease, sideroblastic), Normocytic (80–100 fL: acute blood loss, hemolysis, renal/chronic disease), Macrocytic (>100 fL: B12/folate deficiency, liver disease, reticulocytosis).',
      'Corrected reticulocyte count assesses marrow response: high (>2%) = appropriate marrow regeneration (hemolysis/bleeding); low = hypoproliferative marrow.',
      'PT/INR monitors the extrinsic & common coagulation pathways (Factor VII; warfarin); aPTT monitors intrinsic & common pathways (Factors XII, XI, IX, VIII; unfractionated heparin).'
    ],
    formulas: [
      'MCV (fL) = (Hct % × 10) / RBC (×10¹²/L)     |     MCHC (g/dL) = (Hb × 100) / Hct',
      'Rule of Three check (normocytic/normochromic): RBC × 3 ≈ Hb  and  Hb × 3 ≈ Hct (±3%)'
    ],
    examTraps: [
      'Both iron-deficiency anemia and thalassemia trait are microcytic—IDA typically shows HIGH RDW (>15%) and low RBC count, whereas thalassemia trait shows NORMAL RDW and normal/elevated RBC count (Mentzer index MCV/RBC < 13).',
      'Cold agglutinins falsely elevate MCV and MCHC while lowering automated RBC count—pre-warming the EDTA sample to 37°C resolves the artifact.'
    ],
    sections: {
      overview: 'The Complete Blood Count (CBC) quantifies erythrocytes, leukocytes, and platelets while providing size and hemoglobinization indices that anchor diagnostic hematology.',
      concepts: 'EDTA (lavender-top tube) chelates calcium to prevent clotting and preserve cell morphology for CBC and peripheral smear evaluation. Sodium citrate (light-blue top, 9:1 blood-to-anticoagulant ratio) is strictly required for coagulation studies (PT/aPTT).',
      process: 'Automated hematology analyzers use electrical impedance (Coulter principle) and optical flow cytometry to size and classify cells. Any Rule-of-Three discrepancy or analyzer flag triggers manual peripheral blood smear verification and Westgard QC review (1-2s warning; 1-3s, 2-2s, R-4s rejection rules).',
      clinicalLink: 'Left shift (increased immature bands/metamyelocytes with toxic granulation) on a WBC differential points toward acute bacterial infection or marrow stress, while hypersegmented neutrophils (≥6 lobes) are a hallmark of megaloblastic (B12/folate) anemia.',
      limitations: 'Underfilled citrate tubes alter the 9:1 ratio and falsely prolong PT/aPTT. Always verify sample integrity (no clots, no hemolysis, no lipemia) before releasing laboratory values.',
      recap: 'Anchor hematology reasoning on MCV + RDW + reticulocyte index, verify the Rule of Three, and respect tube-anticoagulant pre-analytical rules.'
    },
    sources: [
      ['Complete Blood Count (CBC)', 'Dean / StatPearls', 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK560876/'],
      ['MedlinePlus: Complete Blood Count (CBC)', 'U.S. National Library of Medicine (NIH)', 'Ongoing', 'https://medlineplus.gov/lab-tests/complete-blood-count-cbc/']
    ]
  },
  {
    id: 'mls-clinchem',
    title: 'Clinical Chemistry: Renal & Hepatic Panels',
    field: 'MLS',
    trackTags: ['MLS', 'Pre-Med Core', 'Pharmacy', 'Nursing'],
    readTime: '6 min',
    difficulty: 'Board-Ready',
    description: 'Spectrophotometry (Beer-Lambert), BUN/Creatinine ratios, hepatocellular vs cholestatic liver injury patterns, and QC.',
    keywords: 'clinical chemistry beer lambert bun creatinine alt ast alp bilirubin renal hepatic panel quality control',
    highYield: [
      'AST/ALT elevation predominates in hepatocellular injury (ALT is more liver-specific; AST:ALT > 2:1 suggests alcoholic liver injury); ALP + GGT + conjugated bilirubin predominate in cholestatic/biliary obstruction.',
      'Pre-renal azotemia elevates BUN disproportionately (BUN:Cr > 20:1) because ADH increases tubular urea reabsorption while creatinine is not reabsorbed.',
      'Serum potassium is the analyte MOST falsely elevated by in-vitro hemolysis or prolonged tourniquet/fist-pumping during venipuncture.'
    ],
    formulas: [
      'Beer-Lambert Law: A = ε · b · c   (Absorbance is directly proportional to analyte concentration within linear range)',
      'Friedewald LDL-C estimate (mg/dL, valid when TG < 400): LDL = Total Chol - HDL - (TG / 5)'
    ],
    examTraps: [
      'ALP rises in BOTH biliary disease AND bone turnover (growth, Paget disease, fractures)—check GGT or 5′-nucleotidase (elevated in liver, normal in bone) to confirm hepatic origin.',
      'Serum glucose drops ~5–7% per hour at room temperature if cells are not separated promptly (glycolysis); gray-top sodium fluoride inhibits enolase.'
    ],
    sections: {
      overview: 'Clinical chemistry measures biochemical markers in serum, plasma, or urine to evaluate organ function, metabolic status, and electrolyte balance using optical spectrophotometry, ion-selective electrodes, and immunoassays.',
      concepts: 'Analytical accuracy (closeness to true value, monitored via systematic error/bias) and precision (reproducibility, monitored via standard deviation/CV) are tracked daily on Levey-Jennings charts.',
      process: 'Pre-analytical variables (fasting state, posture, hemolysis, lipemia, icterus, tube order of draw) account for the majority of total laboratory errors. Optical measurements rely on Beer-Lambert linearity; samples above linearity must be diluted with appropriate diluent.',
      clinicalLink: 'Unconjugated (indirect) hyperbilirubinemia reflects hemolysis or impaired conjugation (Gilbert/Crigler-Najjar), whereas conjugated (direct) hyperbilirubinemia indicates hepatocellular dysfunction or biliary tract obstruction and produces dark urine (water-soluble).',
      limitations: 'Single analyte shifts must be interpreted in panel context and against method-specific reference intervals.',
      recap: 'Separate hepatocellular (ALT/AST) from cholestatic (ALP/GGT) patterns, guard pre-analytical integrity (hemolysis → ↑K+/LDH/AST), and verify Beer-Lambert linearity.'
    },
    sources: [
      ['Liver Function Tests', 'Lala, Zubair & Minter', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK482489/'],
      ['Renal Function Tests', 'Gounden, Bhatt & Jialal', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK507821/']
    ]
  },
  {
    id: 'blood-pressure',
    title: 'Blood Pressure & Cardiovascular Hemodynamics',
    field: 'Nursing',
    trackTags: ['Nursing', 'Pre-Med Core', 'Pharmacy'],
    readTime: '6 min',
    difficulty: 'Foundation',
    description: 'Hemodynamic determinants (MAP, CO, SVR), Frank-Starling mechanism, auscultatory BP technique, and sources of error.',
    keywords: 'nursing blood pressure hemodynamics map cardiac output frank starling preload afterload korotkoff cuff',
    highYield: [
      'MAP ≈ DBP + ⅓(SBP - DBP) = CO × SVR; minimum MAP ~60–65 mmHg is generally required to perfuse vital organs.',
      'Frank-Starling Law: increased venous return (preload / EDV) stretches myocardial sarcomeres, increasing stroke volume up to physiological limits.',
      'Cuff size error rule: cuff TOO SMALL falsely OVERESTIMATES BP; cuff TOO LARGE falsely UNDERESTIMATES BP. Arm below heart level falsely raises BP (~2 mmHg per inch).'
    ],
    formulas: [
      'CO = HR × SV     |     Pulse Pressure (PP) = SBP - DBP',
      'Poiseuille’s Law: Resistance R ∝ (η · L) / r⁴   (halving arteriolar radius increases resistance 16-fold!)'
    ],
    examTraps: [
      'An auscultatory gap (silent interval between Korotkoff Phase I and II) can cause serious systolic underestimation if you do not palpate the radial pulse first to estimate SBP.',
      'Baroreceptors adapt over days in chronic hypertension—long-term blood pressure regulation is controlled primarily by renal sodium/water balance (RAAS).'
    ],
    sections: {
      overview: 'Arterial blood pressure reflects the force exerted by circulating blood against vessel walls, governed by cardiac output and total peripheral (systemic vascular) resistance.',
      concepts: 'Systolic pressure peaks during ventricular ejection (influenced by stroke volume and aortic compliance); diastolic pressure represents runoff pressure during diastole (strongly governed by arteriolar resistance). Korotkoff sounds arise from turbulent blood flow beneath a deflating cuff.',
      process: 'Standardized measurement requires 5 minutes of quiet rest, feet flat on the floor, back supported, empty bladder, proper cuff bladder width (~40% arm circumference) positioned at heart level, and slow deflation (2–3 mmHg/sec).',
      clinicalLink: 'Widened pulse pressure occurs in aortic regurgitation, hyperthyroidism, and arterial stiffening; narrowed pulse pressure is an early warning sign in hypovolemic shock or cardiac tamponade.',
      limitations: 'White-coat effect, recent caffeine/nicotine, talking, arrhythmias, and unvalidated devices distort single readings; diagnosis requires repeated standardized readings per current guidelines.',
      recap: 'Connect CO × SVR and r⁴ arteriolar radius to hemodynamic shifts, and master proper cuff/positioning technique to eliminate preventable measurement error.'
    },
    sources: [
      ['Measurement of Blood Pressure in Humans: AHA Scientific Statement', 'Muntner et al.', 'Hypertension, 2019', 'https://doi.org/10.1161/HYP.0000000000000087'],
      ['Physiology, Blood Pressure', 'Shahoud, Sanvictores & Aeddula', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK538509/']
    ]
  },
  {
    id: 'nursing-adpie-safety',
    title: 'Nursing Process (ADPIE) & Patient Safety',
    field: 'Nursing',
    trackTags: ['Nursing'],
    readTime: '6 min',
    difficulty: 'Foundation',
    description: 'Structured clinical reasoning via ADPIE, Maslow/ABC prioritization, SBAR handoffs, and infection-control precautions.',
    keywords: 'nursing process adpie assessment diagnosis prioritization abc maslow sbar infection control precautions',
    highYield: [
      'ADPIE sequence: Assessment (subjective + objective data) → Diagnosis (clinical problem) → Planning (SMART outcomes) → Implementation → Evaluation.',
      'Prioritization hierarchy: Airway → Breathing → Circulation (ABCs) → acute unstable physiological needs before chronic/stable needs or psychosocial teaching.',
      'Isolation precautions: Airborne (MTB, measles, varicella → N95 + negative pressure), Droplet (influenza, pertussis, meningococcus → surgical mask), Contact (MRSA, C. diff → gown + gloves; soap & water for C. diff spores!).'
    ],
    formulas: [
      'IV Gravity Drip Rate (gtt/min) = (Total Volume in mL × Drop Factor gtt/mL) / Time in minutes'
    ],
    examTraps: [
      'Alcohol-based hand rub does NOT kill Clostridioides difficile spores—always wash with soap and water.',
      'Never skip Assessment to jump straight to Implementation unless a life-threatening emergency already has clear objective cues.'
    ],
    sections: {
      overview: 'The Nursing Process (ADPIE) provides a systematic, cyclical framework for delivering safe, evidence-based, patient-centered care across clinical and community settings.',
      concepts: 'Assessment distinguishes subjective data (symptoms reported by the client) from objective data (measurable signs, vitals, physical exam). SBAR (Situation, Background, Assessment, Recommendation) standardizes interdisciplinary communication to prevent handoff errors.',
      process: 'Clinicians gather cues, validate abnormal findings, prioritize urgent physiological threats using ABCs and Maslow’s hierarchy, execute safe interventions (verifying medication rights and infection control), and continuously evaluate patient response to revise the care plan.',
      clinicalLink: 'Standard precautions apply to ALL patients regardless of diagnosis; transmission-based precautions (Contact, Droplet, Airborne) layer on top based on pathogen route.',
      limitations: 'Textbook algorithms support learning clinical prioritization but never replace institutional protocols, scope-of-practice regulations, and direct clinical supervision.',
      recap: 'Assess before acting, prioritize Airway-Breathing-Circulation, communicate with SBAR, and match PPE to pathogen transmission routes.'
    },
    sources: [
      ['Nursing Process', 'Toney-Butler & Thayer', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK499937/'],
      ['CDC Transmission-Based Precautions', 'Centers for Disease Control and Prevention', 'Ongoing', 'https://www.cdc.gov/infection-control/hcp/basics/transmission-based-precautions.html']
    ]
  },
  {
    id: 'neuro-action-potential',
    title: 'Neurobiology: Action Potentials & Synapses',
    field: 'Psychology',
    trackTags: ['Psychology', 'Pre-Med Core', 'Biology', 'Nursing'],
    readTime: '6 min',
    difficulty: 'Intermediate',
    description: 'Resting membrane potential, voltage-gated Na+/K+ channels, refractory periods, and chemical neurotransmission.',
    keywords: 'neurobiology neuron action potential depolarization repolarization refractory period synapse neurotransmitter',
    highYield: [
      'Resting membrane potential (~ -70 mV) sits closest to EK+ (-90 mV) because resting K+ leak permeability greatly exceeds Na+ permeability.',
      'Depolarization = rapid voltage-gated Na+ INFLUX; Repolarization = Na+ channel inactivation + delayed voltage-gated K+ EFFLUX; Hyperpolarization = brief overshoot toward EK+.',
      'Absolute refractory period (inactivated Na+ channels) prevents backward propagation and caps firing frequency; relative refractory period requires a stronger-than-normal stimulus.'
    ],
    formulas: [
      'Nernst Equation (at 37°C): Eion = (61.5 / z) · log10([Ion]out / [Ion]in)',
      'Action potentials are ALL-OR-NONE; stimulus intensity is coded by firing FREQUENCY, not spike amplitude.'
    ],
    examTraps: [
      'Myelination (Schwann cells in PNS; oligodendrocytes in CNS) speeds conduction via saltatory jumping between Nodes of Ranvier—it increases membrane resistance and DECREASES membrane capacitance.',
      'Calcium (Ca²⁺) influx through presynaptic voltage-gated channels is the direct trigger for SNARE-mediated vesicle exocytosis.'
    ],
    sections: {
      overview: 'Excitable neurons encode and transmit information through graded dendritic potentials, all-or-none axonal action potentials, and chemical synaptic transmission.',
      concepts: 'Ion gradients maintained by Na+/K+-ATPase create electrical and chemical driving forces quantified by the Nernst and Goldman-Hodgkin-Katz equations. Excitatory neurotransmitters (e.g., glutamate) cause EPSPs (depolarizing), while inhibitory transmitters (GABA, glycine) cause IPSPs (Cl- influx or K+ efflux).',
      process: 'When summed EPSPs reach threshold (~ -55 mV) at the axon hillock, voltage-gated Na+ channels open explosively, driving membrane potential toward +30 mV. Inactivation gates close while K+ channels open to repolarize. At the axon terminal, Ca²⁺ influx fuses synaptic vesicles; neurotransmitters diffuse across the cleft, bind postsynaptic receptors, and are cleared via reuptake, enzymatic breakdown (e.g., AChE), or diffusion.',
      clinicalLink: 'Local anesthetics (lidocaine) block intracellular voltage-gated Na+ channels; SSRIs inhibit presynaptic serotonin reuptake (SERT); demyelinating diseases like multiple sclerosis slow or block saltatory conduction.',
      limitations: 'Simplified single-axon models omit dendritic computing, neuromodulatory GPCR cascades, and glial tripartite-synapse regulation.',
      recap: 'K+ sets rest, Na+ drives depolarization, K+ drives repolarization, Ca²⁺ triggers synaptic release, and myelination enables rapid saltatory conduction.'
    },
    sources: [
      ['OpenStax Anatomy & Physiology 2e — The Action Potential', 'OpenStax, Rice University', '2022', 'https://openstax.org/books/anatomy-and-physiology-2e/pages/12-4-the-action-potential'],
      ['Neurophysiology, Action Potential', 'Grider, Jessu & Kabir', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK538143/']
    ]
  },
  {
    id: 'psych-learning',
    title: 'Learning: Conditioning & Memory Systems',
    field: 'Psychology',
    trackTags: ['Psychology', 'Pre-Med Core'],
    readTime: '6 min',
    difficulty: 'Foundation',
    description: 'Compare classical vs operant conditioning, reinforcement schedules, and explicit vs implicit memory consolidation.',
    keywords: 'psychology learning classical operant conditioning reinforcement punishment schedules memory hippocampus',
    highYield: [
      'Reinforcement ALWAYS increases behavior; Punishment ALWAYS decreases behavior. Positive = ADD stimulus; Negative = REMOVE stimulus.',
      'Resistance to extinction by reinforcement schedule: Variable-Ratio (highest, e.g., slot machines) > Variable-Interval > Fixed-Ratio > Fixed-Interval.',
      'Explicit (declarative: episodic & semantic) memory depends on the hippocampus for consolidation; Implicit (procedural skills, priming, conditioning) relies on basal ganglia and cerebellum.'
    ],
    formulas: [
      'Classical Conditioning: NS + UCS → UCR   ⇒   CS → CR (involuntary associative pairing)'
    ],
    examTraps: [
      'Negative reinforcement is NOT punishment! Taking ibuprofen to remove a headache (or buckling a seatbelt to stop the beeping alarm) INCREASES that behavior via removal of an aversive stimulus.',
      'Hippocampal damage (as in patient H.M.) causes anterograde amnesia for NEW explicit facts while sparing older consolidated memories and procedural motor learning.'
    ],
    sections: {
      overview: 'Learning represents enduring changes in behavior or knowledge resulting from experience, mediated biologically by synaptic plasticity such as long-term potentiation (LTP).',
      concepts: 'Classical conditioning (Pavlov) pairs a neutral stimulus with an unconditioned stimulus to elicit a conditioned response. Operant conditioning (Skinner) shapes voluntary behavior through consequences. Cognitive frameworks add observational learning (Bandura) and multi-store memory processing (sensory → working → long-term memory).',
      process: 'Encoding transforms sensory input into neural representations; semantic/elaborative encoding and active retrieval practice (the testing effect) dramatically outperform passive rereading. Spaced repetition strengthens consolidation across hippocampal-neocortical networks.',
      clinicalLink: 'Systematic desensitization and exposure therapy apply classical extinction principles to phobias and anxiety disorders, while contingency management applies operant reinforcement in behavioral medicine.',
      limitations: 'Conditioning alone cannot explain insight, language acquisition, cultural norms, or biological preparedness (e.g., taste aversion developing after a single pairing).',
      recap: 'Keep the 2×2 operant grid crisp (Positive/Negative × Reinforcement/Punishment), know variable-ratio persistence, and separate hippocampal explicit memory from basal-ganglia procedural memory.'
    },
    sources: [
      ['OpenStax Psychology 2e — Learning & Memory', 'OpenStax, Rice University', '2020', 'https://openstax.org/books/psychology-2e/pages/6-introduction'],
      ['Physiology, Memory', 'Almaraz-Espinoza & Grider', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK559063/']
    ]
  },
  {
    id: 'pharmacokinetics',
    title: 'Pharmacokinetics (ADME) & Pharmacodynamics',
    field: 'Pharmacy',
    trackTags: ['Pharmacy', 'Pre-Med Core', 'Nursing'],
    readTime: '7 min',
    difficulty: 'Board-Ready',
    description: 'Master bioavailability, Vd, clearance, half-life, first-pass metabolism, CYP450, and receptor agonist/antagonist curves.',
    keywords: 'pharmacology pharmacokinetics adme pharmacodynamics bioavailability clearance half life vd cyp450 agonist antagonist',
    highYield: [
      'IV administration has F = 100% bioavailability; oral drugs undergo GI absorption and hepatic first-pass metabolism.',
      'In first-order kinetics (most drugs), a constant FRACTION is eliminated per unit time; steady state is reached in ~4–5 half-lives regardless of dose.',
      'Zero-order kinetics (phenytoin, ethanol, high-dose aspirin = "PEA") eliminates a constant AMOUNT per unit time—risking sudden toxicity when enzymes saturate.',
      'Competitive antagonist shifts agonist curve RIGHT (↑ EC50, same Emax); Noncompetitive antagonist lowers Emax (cannot be overcome by more agonist).'
    ],
    formulas: [
      'Half-life: t½ = (0.693 × Vd) / CL',
      'Loading Dose (LD) = (Cp × Vd) / F     |     Maintenance Dose (MD) = (Cp × CL × τ) / F',
      'Therapeutic Index (TI) = TD50 / ED50   (higher TI = wider safety margin)'
    ],
    examTraps: [
      'Loading dose depends on Volume of Distribution (Vd), NOT clearance—so renal/hepatic impairment usually alters MAINTENANCE dose, not loading dose!',
      'Weak acids are better absorbed in acidic environments (unionized HA crosses membranes); trapping weak acids in alkaline urine (NaHCO3 for aspirin overdose) accelerates renal excretion.'
    ],
    sections: {
      overview: 'Pharmacokinetics describes what the body does to a drug (Absorption, Distribution, Metabolism, Excretion), whereas pharmacodynamics describes what the drug does to the body (receptor affinity, potency, and maximal efficacy).',
      concepts: 'Volume of distribution (Vd) reflects apparent tissue partitioning (lipophilic drugs have high Vd; plasma-protein-bound drugs have low Vd). Hepatic metabolism proceeds via Phase I (oxidation/reduction/hydrolysis—primarily CYP450) and Phase II (glucuronidation, sulfation, acetylation) to generate water-soluble metabolites for renal or biliary excretion.',
      process: 'Potency is inversely related to EC50 (lower EC50 = more potent), whereas efficacy is represented by maximal effect (Emax). A partial agonist produces lower Emax than a full agonist even at 100% receptor occupancy and can act as an antagonist in the presence of a full agonist.',
      clinicalLink: 'CYP450 inducers (rifampin, carbamazepine, phenytoin, St. John’s wort) accelerate clearance of co-administered drugs (risking treatment failure), whereas CYP450 inhibitors (ketoconazole, clarithromycin, grapefruit juice, ritonavir) raise drug levels and toxicity risk.',
      limitations: 'Simplified single-compartment equations do not capture multi-compartment redistribution, active metabolites, pharmacogenomic polymorphisms, or nonlinear kinetics; clinical dosing requires approved formularies and licensed oversight.',
      recap: 'Link LD → Vd, MD → CL, steady state → 4–5 half-lives, and distinguish potency (EC50 shift) from efficacy (Emax height) on dose-response curves.'
    },
    sources: [
      ['Pharmacokinetics', 'Grogan & Preuss', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK557744/'],
      ['Clinical Pharmacology Resources', 'U.S. Food and Drug Administration (FDA)', 'Ongoing', 'https://www.fda.gov/drugs/development-resources/clinical-pharmacology']
    ]
  },
  {
    id: 'public-health',
    title: 'Epidemiology: Incidence, Prevalence & Screening',
    field: 'Pre-Med Core',
    trackTags: ['Pre-Med Core', 'Nursing', 'MLS', 'Pharmacy'],
    readTime: '6 min',
    difficulty: 'Intermediate',
    description: 'Distinguish incidence vs prevalence, 2×2 diagnostic test metrics (Sensitivity, Specificity, PPV, NPV), and risk ratios.',
    keywords: 'epidemiology incidence prevalence sensitivity specificity ppv npv odds ratio relative risk nnt screening',
    highYield: [
      'Incidence = NEW cases over time among those at risk; Prevalence = ALL existing cases at a point in time (Prevalence ≈ Incidence × Duration).',
      'Sensitivity = TP / (TP + FN) → SnNOut (high sensitivity rules OUT disease when negative — ideal for screening).',
      'Specificity = TN / (TN + FP) → SpPIn (high specificity rules IN disease when positive — ideal for confirmatory testing).',
      'Sensitivity & Specificity are intrinsic to the test; PPV & NPV depend strongly on disease PREVALENCE (higher prevalence → ↑ PPV, ↓ NPV).'
    ],
    formulas: [
      'PPV = TP / (TP + FP)     |     NPV = TN / (TN + FN)',
      'Relative Risk (Cohort) = [a/(a+b)] / [c/(c+d)]     |     Odds Ratio (Case-Control) = (a·d) / (b·c)',
      'Number Needed to Treat (NNT) = 1 / ARR   (where ARR = Control Event Rate - Treatment Event Rate)'
    ],
    examTraps: [
      'A treatment that prolongs survival WITHOUT curing a chronic disease INCREASES prevalence while leaving incidence unchanged!',
      'Do NOT calculate Relative Risk directly from a case-control study (cases are pre-selected)—use Odds Ratio.'
    ],
    sections: {
      overview: 'Epidemiology quantifies disease frequency, evaluates diagnostic test accuracy, and measures associations between exposures and health outcomes across populations.',
      concepts: 'Every valid frequency measure requires a clear case definition, a population-at-risk denominator, and a specified time interval. Diagnostic validity separates true positives/negatives from false results via a 2×2 contingency table.',
      process: 'Lowering a screening test’s numerical cutoff threshold (e.g., calling fasting glucose positive at a lower value) increases Sensitivity and NPV while decreasing Specificity and PPV—visualized as moving along a Receiver Operating Characteristic (ROC) curve.',
      clinicalLink: 'Two-step diagnostic algorithms (e.g., high-sensitivity HIV antigen/antibody screening followed by high-specificity confirmatory differentiation assay) optimize both case detection and accuracy.',
      limitations: 'Lead-time bias (earlier detection appears to lengthen survival without delaying death) and length-time bias (screening disproportionately catches slow-growing disease) can distort screening survival statistics.',
      recap: 'Use SnNOut for screening, SpPIn for confirmation, remember PPV tracks prevalence, and match RR to cohort studies vs OR to case-control studies.'
    },
    sources: [
      ['Principles of Epidemiology in Public Health Practice, 3rd edition', 'Centers for Disease Control and Prevention (CDC)', 'Open Access', 'https://archive.cdc.gov/www_cdc_gov/csels/dsepd/ss1978/lesson3/section2.html'],
      ['Diagnostic Testing Accuracy: Sensitivity, Specificity, Predictive Values', 'Shreffler & Huecker', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK557491/']
    ]
  },
  {
    id: 'research-design',
    title: 'Research Design, Biostatistics & Bias',
    field: 'Psychology',
    trackTags: ['Psychology', 'Pre-Med Core', 'Nursing', 'Biology'],
    readTime: '6 min',
    difficulty: 'Intermediate',
    description: 'Study-design hierarchy, Type I/II errors, statistical test selection, confounding, and critical appraisal of literature.',
    keywords: 'research design bias confounding rct cohort case control p value type 1 error anova chi square t test',
    highYield: [
      'Randomization balances BOTH known and unknown confounders in expectation; blinding reduces observer and ascertainment bias.',
      'Type I error (α) = false positive (rejecting a true H0); Type II error (β) = false negative (failing to reject a false H0); Power = 1 - β (increases with larger sample size n).',
      'Statistical test cheat sheet: 2 group means → t-test; ≥3 group means → ANOVA; categorical counts/proportions → Chi-square; linear relationship between 2 continuous variables → Pearson r.'
    ],
    formulas: [
      'Power = 1 - β     |     If a 95% CI for RR or OR crosses 1.0 (or mean difference crosses 0), result is NOT statistically significant at α = 0.05.'
    ],
    examTraps: [
      'Confounding is NOT the same as effect modification: confounding is a distortion to eliminate (via randomization, matching, or stratification), whereas effect modification is a true biological difference across strata to REPORT.',
      'A p-value < 0.05 does NOT mean clinical importance or a 95% probability the hypothesis is true—always inspect effect size and confidence interval width.'
    ],
    sections: {
      overview: 'Critical appraisal separates robust causal evidence from biased or coincidental associations by examining how participants were sampled, assigned, measured, and analyzed.',
      concepts: 'Observational studies include cross-sectional (snapshot prevalence), case-control (retrospective, great for rare diseases, vulnerable to recall bias), and cohort (prospective/retrospective, measures incidence and RR). Randomized controlled trials (RCTs) and meta-analyses anchor causal inference.',
      process: 'Before analyzing data, define the primary outcome, null hypothesis, significance threshold (α), and required sample size. Intention-to-treat (ITT) analysis preserves randomization benefits even when participants drop out or switch arms.',
      clinicalLink: 'Evaluating clinical trials requires checking absolute risk reduction (ARR) and NNT—not just eye-catching relative risk reductions—plus inspecting exclusion criteria for external validity.',
      limitations: 'Even well-run RCTs may lack generalizability (external validity) to older or comorbid populations, and publication bias can skew literature toward positive findings.',
      recap: 'Match study design to the research question, separate bias from confounding, choose statistical tests by variable type, and check 95% confidence intervals alongside p-values.'
    },
    sources: [
      ['Types of Study Designs', 'Chidambaram & Josephson', 'NCBI StatPearls', 'https://www.ncbi.nlm.nih.gov/books/NBK541094/'],
      ['Users’ Guides to the Medical Literature', 'JAMA Network', 'Ongoing', 'https://jamanetwork.com/collections/6256/users-guides-to-the-medical-literature']
    ]
  }
];

// ---------------------------------------------------------------------------
// AMBOSS-Inspired Hover/Tap Pre-Med Glossary Dictionary
// ---------------------------------------------------------------------------
window.LEARNIT_GLOSSARY = {
  'amphipathic': 'Containing both a hydrophilic (water-loving) region and a hydrophobic (water-fearing) region, such as phospholipids.',
  'homeostasis': 'Dynamic physiological regulation maintaining internal variables (pH, temperature, glucose, osmolarity) within narrow operational ranges.',
  'negative feedback': 'Regulatory loop in which the effector response opposes and reduces the original deviation from a setpoint.',
  'positive feedback': 'Self-amplifying loop that accelerates a process until a discrete physiological endpoint terminates the stimulus.',
  'osmosis': 'Net movement of water across a selectively permeable membrane toward the compartment with higher non-penetrating solute concentration.',
  'active transport': 'Energy-dependent movement of solutes against an electrochemical gradient (primary uses ATP directly; secondary uses a coupled ion gradient).',
  'michaelis-menten': 'Kinetic model relating initial enzyme reaction velocity to substrate concentration: v = (Vmax·[S]) / (Km + [S]).',
  'km': 'Substrate concentration at which an enzyme reaches half of its maximum velocity (½ Vmax); lower Km generally indicates higher apparent substrate affinity.',
  'vmax': 'Maximum catalytic velocity achieved when all enzyme active sites are saturated with substrate.',
  'allosteric': 'Regulation of an enzyme or protein via binding of an effector molecule at a site distinct from the active site, inducing a conformational change.',
  'glycolysis': 'Cytosolic 10-step metabolic pathway converting 1 glucose into 2 pyruvate, 2 net ATP, and 2 NADH; rate-limiting enzyme is PFK-1.',
  'oxidative phosphorylation': 'Mitochondrial inner-membrane process coupling electron transport chain proton pumping to ATP synthesis via ATP synthase.',
  'henderson-hasselbalch': 'Equation linking pH, pKa, and conjugate base/acid ratio: pH = pKa + log10([A-]/[HA]). For blood bicarbonate: pH = 6.1 + log10([HCO3-]/(0.03·PaCO2)).',
  'anion gap': 'Calculated estimate of unmeasured serum anions: AG = Na+ - (Cl- + HCO3-). Normal textbook range is roughly 8–12 mEq/L.',
  'enantiomers': 'Stereoisomers that are non-superimposable mirror images; they rotate plane-polarized light equally in opposite directions and interact differently with chiral biological receptors.',
  'diastereomers': 'Stereoisomers that are NOT mirror images of each other (e.g., cis/trans isomers) and possess distinct physical properties.',
  'nucleophile': 'Electron-rich chemical species that donates an electron pair to form a covalent bond with an electron-poor electrophile.',
  'bioavailability': 'Fraction (F) of an administered drug dose reaching systemic circulation unchanged (100% for IV administration).',
  'first-pass metabolism': 'Hepatic and intestinal wall biotransformation of an orally administered drug before it enters systemic circulation, lowering oral bioavailability.',
  'clearance': 'Volume of plasma completely cleared of a drug per unit time (CL); governs steady-state concentration and maintenance dosing.',
  'half-life': 'Time required for plasma drug concentration to decrease by 50% (t½ = 0.693 × Vd / CL in first-order kinetics).',
  'cyp450': 'Superfamily of hepatic heme-containing monooxygenase enzymes responsible for most Phase I oxidative drug metabolism and many drug-drug interactions.',
  'therapeutic index': 'Ratio of median toxic dose to median effective dose (TD50 / ED50); a narrow index signals a tight safety window requiring close monitoring.',
  'frank-starling': 'Intrinsic cardiac property whereby increased end-diastolic ventricular stretch (preload) produces stronger myocardial contraction and higher stroke volume.',
  'preload': 'Ventricular wall stretch at end-diastole, clinically reflected by end-diastolic volume (EDV) and driven by venous return.',
  'afterload': 'Resistance or wall stress the left ventricle must overcome to eject blood into the aorta, strongly influenced by systemic vascular resistance.',
  'korotkoff': 'Audible tapping sounds caused by turbulent blood flow through a partially compressed brachial artery during sphygmomanometer cuff deflation.',
  'action potential': 'Rapid, all-or-none electrical reversal of neuronal/myocyte membrane potential driven by voltage-gated Na+ influx followed by K+ efflux.',
  'depolarization': 'Shift of membrane potential toward a less negative (more positive) value, typically via Na+ or Ca2+ influx.',
  'repolarization': 'Return of membrane potential back toward negative resting levels following depolarization, primarily via voltage-gated K+ efflux.',
  'refractory period': 'Post-spike interval during which an excitable membrane cannot fire again (absolute: inactivated Na+ channels) or requires an elevated stimulus (relative).',
  'synapse': 'Specialized junction where an axon terminal communicates with a target neuron, myocyte, or gland via chemical neurotransmitters or electrical gap junctions.',
  'long-term potentiation': 'Activity-dependent persistent strengthening of synaptic transmission (especially in the hippocampus), a core cellular mechanism of memory consolidation.',
  'classical conditioning': 'Associative learning in which a neutral stimulus paired repeatedly with an unconditioned stimulus comes to trigger a conditioned response.',
  'operant conditioning': 'Learning process in which the probability of a voluntary behavior is shaped by subsequent reinforcement or punishment.',
  'mhc': 'Major Histocompatibility Complex proteins presenting peptide antigens to T cells (MHC I → CD8+ on all nucleated cells; MHC II → CD4+ on APCs).',
  'immunoglobulin': 'Y-shaped glycoprotein antibody (IgG, IgM, IgA, IgE, IgD) secreted by plasma cells to neutralize, opsonize, or fix complement on antigens.',
  'complement': 'Cascade of circulating plasma proteins that opsonize pathogens (C3b), recruit phagocytes (C3a, C5a), and lyse microbes via the Membrane Attack Complex (C5b-9).',
  'peptidoglycan': 'Mesh-like bacterial cell-wall polymer of alternating NAM and NAG sugars cross-linked by short peptides; targeted by beta-lactam antibiotics.',
  'mcv': 'Mean Corpuscular Volume: average volume of a single red blood cell in femtoliters (fL); classifies anemias into microcytic (<80), normocytic (80–100), or macrocytic (>100).',
  'rdw': 'Red Cell Distribution Width: coefficient of variation in RBC size (anisocytosis); elevated in iron-deficiency anemia and mixed deficiencies.',
  'reticulocyte': 'Immature, non-nucleated red blood cell containing residual ribosomal RNA; elevated counts indicate active bone marrow regeneration.',
  'westgard': 'Statistical multi-rule quality control framework (e.g., 1-2s, 1-3s, 2-2s, R-4s) used in clinical laboratories to detect random and systematic analytical error.',
  'beer-lambert': 'Spectrophotometric law stating absorbance equals molar absorptivity × path length × concentration (A = εbc).',
  'hemolysis': 'Rupture of red blood cell membranes releasing intracellular hemoglobin, potassium, LDH, and AST—a major pre-analytical source of laboratory error.',
  'sensitivity': 'Probability that a test correctly returns positive when disease is present: TP / (TP + FN). High sensitivity rules OUT disease when negative (SnNOut).',
  'specificity': 'Probability that a test correctly returns negative when disease is absent: TN / (TN + FP). High specificity rules IN disease when positive (SpPIn).',
  'incidence': 'Rate or proportion of NEW disease cases developing in an at-risk population over a defined time period.',
  'prevalence': 'Proportion of a population with an EXISTING condition at a given point or period in time (approximates Incidence × Duration).',
  'confounding': 'Distortion of an exposure-outcome relationship caused by an extraneous third variable independently associated with both the exposure and the outcome.',
  'adpie': 'Five-step Nursing Process framework: Assessment, Diagnosis, Planning, Implementation, and Evaluation.',
  'sbar': 'Structured clinical communication framework: Situation, Background, Assessment, and Recommendation.'
};

// ---------------------------------------------------------------------------
// Educational Adult Normal Laboratory Reference Panel (UWorld/Board Style)
// ---------------------------------------------------------------------------
window.LEARNIT_LAB_VALUES = [
  {
    category: 'CBC & Hematology',
    items: [
      { test: 'Hemoglobin (Hb)', range: 'Male: 13.5–17.5 g/dL · Female: 12.0–16.0 g/dL', note: 'Oxygen-carrying capacity' },
      { test: 'Hematocrit (Hct)', range: 'Male: 41–53% · Female: 36–46%', note: 'Packed RBC volume fraction' },
      { test: 'Mean Corpuscular Volume (MCV)', range: '80–100 fL', note: '<80 microcytic · >100 macrocytic' },
      { test: 'RDW', range: '11.5–14.5%', note: 'RBC size variation (anisocytosis)' },
      { test: 'WBC Count', range: '4,500–11,000 /µL (4.5–11.0 × 10⁹/L)', note: 'Leukocytosis vs leukopenia' },
      { test: 'Platelets', range: '150,000–400,000 /µL', note: 'Primary hemostasis' },
      { test: 'Reticulocyte Count', range: '0.5–1.5% of RBCs', note: 'Bone marrow erythropoiesis index' }
    ]
  },
  {
    category: 'Arterial Blood Gas (ABG)',
    items: [
      { test: 'Arterial pH', range: '7.35–7.45', note: '<7.35 acidemia · >7.45 alkalemia' },
      { test: 'PaCO2', range: '35–45 mmHg', note: 'Respiratory acid-base component' },
      { test: 'PaO2', range: '80–100 mmHg (room air)', note: 'Arterial oxygenation' },
      { test: 'HCO3- (Bicarbonate)', range: '22–26 mEq/L', note: 'Metabolic acid-base component' },
      { test: 'SaO2', range: '95–100%', note: 'Hemoglobin O2 saturation' },
      { test: 'Serum Anion Gap', range: '8–12 mEq/L', note: 'Na+ - (Cl- + HCO3-)' }
    ]
  },
  {
    category: 'Electrolytes & Renal (BMP)',
    items: [
      { test: 'Sodium (Na+)', range: '135–145 mEq/L', note: 'Major extracellular osmolyte' },
      { test: 'Potassium (K+)', range: '3.5–5.0 mEq/L', note: 'Critical for cardiac excitability; ↑ with hemolysis' },
      { test: 'Chloride (Cl-)', range: '96–106 mEq/L', note: 'Extracellular anion paired with Na+/HCO3-' },
      { test: 'Calcium (Total)', range: '8.5–10.2 mg/dL', note: 'Adjust for low serum albumin' },
      { test: 'BUN', range: '7–20 mg/dL', note: 'BUN:Cr > 20:1 suggests pre-renal azotemia' },
      { test: 'Serum Creatinine', range: '0.6–1.2 mg/dL', note: 'Reflects GFR & muscle mass' },
      { test: 'Fasting Glucose', range: '70–99 mg/dL', note: '≥126 mg/dL fasting threshold for DM (confirm)' }
    ]
  },
  {
    category: 'Coagulation',
    items: [
      { test: 'Prothrombin Time (PT)', range: '11–13.5 sec', note: 'Extrinsic & common pathway (Factor VII)' },
      { test: 'INR', range: '0.8–1.1 (non-anticoagulated)', note: 'Standardized PT ratio (warfarin monitoring)' },
      { test: 'aPTT', range: '25–35 sec', note: 'Intrinsic & common pathway (heparin monitoring)' },
      { test: 'Fibrinogen', range: '200–400 mg/dL', note: 'Consumed in DIC; acute-phase reactant' }
    ]
  },
  {
    category: 'Hepatic, Cardiac & Lipids',
    items: [
      { test: 'ALT (SGPT)', range: '7–56 U/L', note: 'More liver-specific hepatocellular marker' },
      { test: 'AST (SGOT)', range: '10–40 U/L', note: 'Liver, cardiac & skeletal muscle' },
      { test: 'Alkaline Phosphatase (ALP)', range: '44–147 U/L', note: 'Biliary tree, bone, placenta (verify with GGT)' },
      { test: 'Total Bilirubin', range: '0.1–1.2 mg/dL', note: 'Direct (conjugated) < 0.3 mg/dL' },
      { test: 'Serum Albumin', range: '3.5–5.0 g/dL', note: 'Hepatic synthetic function & oncotic pressure' },
      { test: 'Total Cholesterol', range: '<200 mg/dL (desirable)', note: 'HDL ≥40 (M) / ≥50 (F); TG <150 mg/dL' }
    ]
  },
  {
    category: 'Urinalysis (Routine)',
    items: [
      { test: 'Specific Gravity', range: '1.005–1.030', note: 'Renal concentrating ability (fixed 1.010 = isosthenuria)' },
      { test: 'Urine pH', range: '4.5–8.0', note: 'Typically mildly acidic (~6.0)' },
      { test: 'Protein / Glucose / Ketones', range: 'Negative', note: 'Persistent proteinuria signals glomerular injury' },
      { test: 'RBCs / WBCs (Microscopic)', range: '0–2 RBC/hpf · 0–5 WBC/hpf', note: 'RBC casts → glomerulonephritis; WBC casts → pyelonephritis' }
    ]
  }
];

// ---------------------------------------------------------------------------
// Publication-Grade Sample Pre-Med Study Bundle (One-Click Demo)
// ---------------------------------------------------------------------------
window.LEARNIT_SAMPLE_BUNDLE = {
  id: 'sample-abg-premed-v2',
  isSample: true,
  title: 'Sample_Acid_Base_Physiology_Lecture.pdf',
  deckTitle: 'Acid-Base Physiology & ABG Interpretation (Sample)',
  field: 'Pre-Med Core · MLS · Nursing',
  savedAt: new Date().toISOString(),
  examStyle: 'board',
  source:
    'Page 1: Acid-Base Homeostasis & Buffer Physiology. Extracellular pH is strictly maintained between 7.35 and 7.45 ([H+] ≈ 40 nEq/L) to protect enzyme structure and cardiac/neural excitability. Three defense lines operate in sequence: (1) Chemical buffers (seconds)—primarily the open HCO3-/CO2 system (pKa = 6.1), intracellular proteins, hemoglobin, and urinary phosphate/ammonia; (2) Pulmonary ventilation (minutes)—central and peripheral chemoreceptors regulate PaCO2 (normal 35–45 mmHg); (3) Renal compensation (2–5 days)—proximal tubule reabsorbs ~80–85% of filtered HCO3- while distal/collecting intercalated cells secrete H+ and generate new bicarbonate.\n\n' +
    'Page 2: Quantitative Relationships & Stepwise ABG Evaluation. The Henderson-Hasselbalch equation states pH = 6.1 + log10([HCO3-] / (0.03 × PaCO2)). Normal HCO3- is 22–26 mEq/L. Step 1: Assess pH (<7.35 acidemia; >7.45 alkalemia). Step 2: Identify the primary disorder by seeing whether PaCO2 (respiratory) or HCO3- (metabolic) moves in the direction explaining pH. Step 3: Check expected compensation using Winter’s Formula for metabolic acidosis: Expected PaCO2 = (1.5 × [HCO3-]) + 8 ± 2. If measured PaCO2 is higher than predicted, concomitant respiratory acidosis exists; if lower, concomitant respiratory alkalosis exists. Step 4: Calculate Serum Anion Gap = Na+ - (Cl- + HCO3-) (normal 8–12 mEq/L). High AG metabolic acidosis (HAGMA) arises from unmeasured organic acids (lactic acidosis, ketoacidosis/DKA, uremia, salicylates, methanol/ethylene glycol). Normal AG (hyperchloremic) metabolic acidosis arises from GI bicarbonate loss (diarrhea) or renal tubular acidosis (RTA). Adjust AG upward by 2.5 mEq/L for every 1 g/dL decrease in serum albumin below 4.0 g/dL.',
  reviewer:
    '## 1. Physiological Architecture of Acid-Base Control\n\n' +
    'Human cellular metabolism continuously generates volatile acid (CO2, ~15,000 mmol/day) and fixed non-volatile acids (sulfuric, phosphoric, lactic, and ketoacids, ~50–100 mEq/day). Maintaining arterial pH within **7.35–7.45** preserves protein ionization, enzyme active-site geometry, and ion-channel gating.\n\n' +
    '### The Three Lines of Defense\n' +
    '| Defense Layer | Primary Mechanism | Onset Speed | Key Physiological Site |\n' +
    '| --- | --- | --- | --- |\n' +
    '| **1. Chemical Buffers** | Instant H+ binding/release via `H+ + HCO3- ⇌ H2CO3 ⇌ CO2 + H2O` | Seconds | Plasma (bicarbonate), RBCs (hemoglobin), cells (proteins/phosphate) |\n' +
    '| **2. Respiratory System** | Adjusts alveolar ventilation to alter `PaCO2` (35–45 mmHg) | Minutes to hours | Medullary & carotid/aortic chemoreceptors |\n' +
    '| **3. Renal System** | Reabsorbs filtered `HCO3-` (~85% PCT), excretes titratable acid & `NH4+` | 2 to 5 days | Proximal tubule & collecting duct α-intercalated cells |\n\n' +
    '## 2. Quantitative Foundation: Henderson-Hasselbalch & Anion Gap\n\n' +
    'Because the bicarbonate buffer is an **open system**—lungs independently blow off CO2 while kidneys independently regulate HCO3-—arterial pH behaves directly according to the ratio `[HCO3-] / PaCO2`:\n\n' +
    '- `pH = 6.1 + log10( [HCO3-] / (0.03 × PaCO2) )`\n' +
    '- **Serum Anion Gap:** `AG = Na+ - (Cl- + HCO3-)` (typical reference: **8–12 mEq/L**)\n' +
    '- **Albumin Correction:** Add **+2.5 mEq/L** to the observed AG for each **1.0 g/dL** drop in serum albumin below 4.0 g/dL.\n\n' +
    '## 3. Worked Exam Calculation (Winter’s Formula & Mixed Disorder Check)\n\n' +
    'Suppose a classroom case vignette presents a patient with diabetic ketoacidosis: `pH = 7.22`, `PaCO2 = 24 mmHg`, `HCO3- = 10 mEq/L`, `Na+ = 138`, `Cl- = 102`, `Albumin = 4.0 g/dL`.\n\n' +
    '1. **Classify pH:** `7.22 < 7.35` → **Acidemia**.\n' +
    '2. **Identify primary driver:** Low `HCO3-` (10 mEq/L) matches acidemia → **Primary Metabolic Acidosis**.\n' +
    '3. **Apply Winter’s Formula:** `Expected PaCO2 = (1.5 × 10) + 8 ± 2 = 23 ± 2` → **21–25 mmHg**. Measured `PaCO2 = 24 mmHg` falls inside 21–25 mmHg → **appropriate respiratory compensation** (no superimposed respiratory disorder).\n' +
    '4. **Calculate Anion Gap:** `138 - (102 + 10) = 26 mEq/L` (>12) → **High-Anion-Gap Metabolic Acidosis (HAGMA)** consistent with accumulated beta-hydroxybutyrate and acetoacetate.\n\n' +
    '## 4. Common Misconceptions & How to Avoid Them\n\n' +
    '- **Misconception:** “A normal pH (7.38) rules out an acid-base disorder.” **Correction:** Mixed opposing disorders (e.g., metabolic acidosis + respiratory alkalosis) can normalize pH while both `PaCO2` and `HCO3-` are markedly abnormal.\n' +
    '- **Misconception:** “Compensation moves in the opposite direction to cancel the error.” **Correction:** Look at the `HCO3- / PaCO2` ratio—to stabilize the ratio, both numerator and denominator move in the **SAME** direction (low HCO3- triggers low PaCO2 via hyperventilation).\n\n' +
    '## 5. Integrated Recap & Quick Self-Check\n\n' +
    '1. *Why is bicarbonate so effective at pH 7.4 despite a pKa of 6.1?* — Because the lungs continuously vent CO2, keeping it an open physiological buffer rather than a closed beaker buffer.\n' +
    '2. *In metabolic acidosis with HCO3- = 14 mEq/L, what PaCO2 indicates a superimposed respiratory acidosis?* — Winter’s formula gives `(1.5 × 14) + 8 ± 2 = 29 ± 2` (27–31 mmHg). Any `PaCO2 > 31 mmHg` proves concomitant CO2 retention (respiratory acidosis).\n' +
    '3. *Why does severe diarrhea produce a normal anion gap?* — Direct loss of bicarbonate in stool is electrically balanced by increased renal chloride retention (hyperchloremic non-anion-gap acidosis).',
  plainLanguage:
    'Think of blood pH like a seesaw balancing two players: the kidneys holding up bicarbonate (HCO3-, the alkaline base) on top, and the lungs blowing off carbon dioxide (PaCO2, the acid gas) on the bottom. Whenever one side shifts, the other partner shifts in the same direction to keep the seesaw level.\n\n' +
    'When you read an arterial blood gas on an exam, resist jumping straight to a diagnosis. First look at pH to see which way the seesaw tilted. Next check whether PaCO2 or HCO3- caused that tilt. Then run a quick math check—like Winter’s formula—to see if the lungs responded as much as expected, or if a second hidden problem is happening at the same time. Finally, in metabolic acidosis, calculate the Anion Gap to see whether an extra unmeasured acid entered the bloodstream (high gap, like ketones or lactate) or whether the body simply lost bicarbonate and replaced it with chloride (normal gap, like diarrhea).',
  highYieldPearls: [
    { title: 'Open Bicarbonate System', detail: 'Despite pKa = 6.1, HCO3-/CO2 dominates plasma buffering because the lungs independently regulate PaCO2 and kidneys regulate HCO3-.', tag: 'Mechanism' },
    { title: 'Same-Direction Compensation', detail: 'Physiological compensation always shifts PaCO2 and HCO3- in the SAME direction to preserve their ratio in Henderson-Hasselbalch.', tag: 'Rule' },
    { title: 'Winter’s Formula', detail: 'Expected PaCO2 = (1.5 × HCO3-) + 8 ± 2. Deviations outside this range prove a mixed respiratory + metabolic disorder.', tag: 'Formula' },
    { title: 'Albumin-Corrected Anion Gap', detail: 'Hypoalbuminemia lowers baseline AG by ~2.5 mEq/L per 1 g/dL albumin drop below 4.0—always correct AG in malnourished or critically ill vignettes.', tag: 'Lab Value' },
    { title: 'HAGMA vs NAGMA Split', detail: 'High AG = added unmeasured acids (lactate, ketones, uremia, toxins); Normal AG = hyperchloremic HCO3- loss (diarrhea, RTA).', tag: 'Clinical Link' },
    { title: 'Renal Time Lag', detail: 'Respiratory compensation kicks in within minutes, whereas full renal HCO3- compensation takes 2–5 days.', tag: 'Mechanism' }
  ],
  commonTraps: [
    { trap: 'Assuming a normal pH means no acid-base disorder exists.', correction: 'Inspect PaCO2 and HCO3- individually; opposing mixed disorders can cancel out pH while both values sit far outside normal ranges.' },
    { trap: 'Stopping ABG interpretation after naming the primary disorder.', correction: 'Always verify expected compensation (e.g., Winter’s formula) to catch life-threatening superimposed ventilatory fatigue.' },
    { trap: 'Forgetting to correct the anion gap for hypoalbuminemia.', correction: 'Albumin is the main unmeasured negative charge in normal serum; low albumin can hide a true high-anion-gap acidosis.' }
  ],
  keyTerms: [
    { term: 'Henderson-Hasselbalch Equation', definition: 'pH = 6.1 + log10([HCO3-] / (0.03 × PaCO2))', context: 'Connects arterial pH quantitatively to renal bicarbonate and pulmonary CO2.' },
    { term: 'Winter’s Formula', definition: 'Expected PaCO2 = (1.5 × HCO3-) + 8 ± 2 mmHg', context: 'Determines whether respiratory compensation in metabolic acidosis is appropriate.' },
    { term: 'Serum Anion Gap', definition: 'Na+ - (Cl- + HCO3-), typical reference 8–12 mEq/L', context: 'Separates unmeasured-acid accumulation (HAGMA) from hyperchloremic HCO3- loss (NAGMA).' },
    { term: 'Titratable Acid', definition: 'Urinary H+ buffered primarily by HPO4²- → H2PO4-', context: 'Enables renal net acid excretion alongside NH4+ synthesis.' },
    { term: 'Intercalated Cells', definition: 'Specialized collecting-duct epithelial cells (α-type secretes H+ and generates new HCO3-)', context: 'Execute final renal adjustment during chronic acidosis.' }
  ],
  conceptOutline: [
    { heading: 'Three Lines of Acid-Base Defense', summary: 'Chemical buffers act in seconds, ventilation in minutes, and renal HCO3-/H+ regulation over 2–5 days.' },
    { heading: 'Henderson-Hasselbalch Ratio', summary: 'Arterial pH tracks [HCO3-] / PaCO2; compensation moves both variables in the same direction.' },
    { heading: 'Stepwise ABG & Winter’s Check', summary: 'Evaluate pH → primary process → compensation formula → anion gap (with albumin correction).' }
  ],
  missingTopics: [
    { topic: 'Renal physiology and fluid homeostasis', reason: 'This lecture introduces bicarbonate reabsorption briefly, but does not cover GFR, countercurrent multiplication, or RAAS in detail.' },
    { topic: 'Cardiovascular and respiratory physiology', reason: 'Ventilatory control of PaCO2 is noted, but V/Q matching and oxyhemoglobin dissociation (Bohr effect) are not covered in this file.' }
  ],
  flashcards: [
    {
      front: 'Why is the HCO3-/CO2 system the dominant extracellular blood buffer despite having a pKa (6.1) far from arterial pH (7.4)?',
      back: 'Because it functions as an OPEN physiological system: the lungs continuously regulate PaCO2 via ventilation while the kidneys independently regulate [HCO3-], preventing CO2 buildup from exhausting buffering capacity.',
      hint: 'Compare an open physiological system with a closed beaker.',
      tag: 'Buffer Physiology',
      difficulty: 'foundation',
      cardType: 'mechanism',
      sourceRef: 'Page 1'
    },
    {
      front: 'A classroom vignette shows pH 7.26, HCO3- 12 mEq/L, and PaCO2 34 mmHg. What does Winter’s formula reveal?',
      back: 'Mixed metabolic acidosis AND superimposed respiratory acidosis. Expected PaCO2 = (1.5 × 12) + 8 ± 2 = 24–28 mmHg. Because measured PaCO2 (34 mmHg) is higher than predicted, the patient is failing to blow off CO2 adequately.',
      hint: 'Calculate (1.5 × 12) + 8 ± 2 first, then compare with 34.',
      tag: 'ABG Calculation',
      difficulty: 'board',
      cardType: 'calculation',
      sourceRef: 'Page 2'
    },
    {
      front: 'How does severe hypoalbuminemia (albumin 2.0 g/dL) affect the calculated serum anion gap, and how do you adjust for it?',
      back: 'Albumin accounts for most unmeasured serum anions, so low albumin artificially LOWERS the observed anion gap. Add +2.5 mEq/L per 1 g/dL drop below 4.0 g/dL (+5.0 mEq/L here) so a hidden high-anion-gap acidosis is not missed.',
      hint: 'Think about albumin’s net electrical charge at physiological pH.',
      tag: 'Anion Gap',
      difficulty: 'board',
      cardType: 'application',
      sourceRef: 'Page 2'
    },
    {
      front: 'Contrast the mechanism of High-Anion-Gap Metabolic Acidosis (HAGMA) versus Normal-Anion-Gap Metabolic Acidosis (NAGMA).',
      back: 'In HAGMA (e.g., DKA, lactic acidosis), added organic acids donate H+ that consumes HCO3- and leaves unmeasured anions behind (AG > 12). In NAGMA (e.g., severe diarrhea, RTA), HCO3- is lost directly and replaced electrically by Cl- retention, keeping AG normal (8–12).',
      hint: 'Look at what replaces the lost negative charge of HCO3- in each case.',
      tag: 'Metabolic Acidosis',
      difficulty: 'intermediate',
      cardType: 'comparison',
      sourceRef: 'Page 2'
    },
    {
      front: 'Where in the nephron is the majority (~80–85%) of filtered bicarbonate reabsorbed, and where is NEW bicarbonate generated?',
      back: 'The proximal convoluted tubule (PCT) reabsorbs ~80–85% of filtered HCO3-, whereas α-intercalated cells in the distal tubule/collecting duct secrete H+ (excreted with urinary phosphate/ammonia) to generate new HCO3-.',
      hint: 'Separate bulk reclamation (proximal) from fine acid excretion (distal/collecting).',
      tag: 'Renal Compensation',
      difficulty: 'intermediate',
      cardType: 'mechanism',
      sourceRef: 'Page 1'
    },
    {
      front: 'Why does physiological compensation move PaCO2 and HCO3- in the SAME direction rather than opposite directions?',
      back: 'In Henderson-Hasselbalch, pH depends on the ratio [HCO3-] / PaCO2. If HCO3- drops, lowering PaCO2 (hyperventilation) restores the ratio closer to 20:1 and moves pH back toward 7.40.',
      hint: 'Look at the numerator and denominator of the Henderson-Hasselbalch ratio.',
      tag: 'Henderson-Hasselbalch',
      difficulty: 'foundation',
      cardType: 'application',
      sourceRef: 'Page 2'
    },
    {
      front: 'Compare the onset timelines of chemical buffering, respiratory compensation, and renal compensation.',
      back: 'Chemical buffers act within seconds; pulmonary chemoreceptor-driven ventilation adjusts PaCO2 within minutes to hours; renal bicarbonate/H+ adaptation requires 2–5 days to reach maximal effect.',
      hint: 'Seconds → minutes → days.',
      tag: 'Defense Timelines',
      difficulty: 'foundation',
      cardType: 'comparison',
      sourceRef: 'Page 1'
    },
    {
      front: 'If a vignette shows pH 7.40, PaCO2 24 mmHg, and HCO3- 15 mEq/L, why is this NOT a normal ABG?',
      back: 'Physiological compensation rarely over- or completely normalizes pH with such severe shifts; markedly low PaCO2 and markedly low HCO3- yielding a normal pH strongly indicate a MIXED metabolic acidosis plus primary respiratory alkalosis (e.g., salicylate toxicity).',
      hint: 'Can pure compensation typically normalize pH completely?',
      tag: 'Mixed Disorders',
      difficulty: 'board',
      cardType: 'clinical-link',
      sourceRef: 'Page 2'
    }
  ],
  hardQuiz: [
    {
      vignette: 'A fictional classroom case describes an adult with severe sepsis and tissue hypoperfusion. Arterial blood gas and electrolytes show: pH 7.21, PaCO2 24 mmHg, HCO3- 10 mEq/L, Na+ 140 mEq/L, Cl- 104 mEq/L, Albumin 4.0 g/dL.',
      question: 'Which interpretation best describes this acid-base status?',
      options: [
        'Uncompensated respiratory acidosis with normal anion gap',
        'High-anion-gap metabolic acidosis with appropriate respiratory compensation',
        'High-anion-gap metabolic acidosis with superimposed respiratory acidosis',
        'Normal-anion-gap metabolic acidosis with concomitant respiratory alkalosis'
      ],
      answer: 1,
      explanation: 'Acidemia (pH 7.21) with low HCO3- (10 mEq/L) establishes primary metabolic acidosis. Serum AG = 140 - (104 + 10) = 26 mEq/L (high, consistent with lactic acidosis). Winter’s formula predicts PaCO2 = (1.5 × 10) + 8 ± 2 = 21–25 mmHg; measured PaCO2 of 24 mmHg sits cleanly within expected respiratory compensation.',
      distractorNotes: [
        'Incorrect: PaCO2 is low (24 mmHg), not elevated, ruling out primary respiratory acidosis.',
        'Correct: Low pH + low HCO3- + AG of 26 mEq/L + PaCO2 inside Winter’s expected range (21–25 mmHg).',
        'Incorrect: A superimposed respiratory acidosis would show PaCO2 clearly ABOVE Winter’s predicted upper limit (>25 mmHg).',
        'Incorrect: The anion gap is markedly elevated at 26 mEq/L, not normal (8–12 mEq/L).'
      ],
      bloomLevel: 'Analyze',
      topicTag: 'Winter’s Formula & HAGMA',
      sourceRef: 'Page 2'
    },
    {
      vignette: 'A malnourished student-case patient with chronic liver disease has serum Na+ 136 mEq/L, Cl- 104 mEq/L, HCO3- 20 mEq/L, and serum albumin 2.0 g/dL (normal 4.0 g/dL).',
      question: 'After adjusting for serum albumin, what is the corrected anion gap and its significance?',
      options: [
        'Corrected AG is 7 mEq/L, excluding any organic acidosis',
        'Corrected AG is 12 mEq/L, confirming pure hyperchloremic acidosis',
        'Corrected AG is 17 mEq/L, unmasking a high-anion-gap metabolic acidosis',
        'Albumin does not affect the anion gap because albumin carries a net positive charge'
      ],
      answer: 2,
      explanation: 'Observed AG = 136 - (104 + 20) = 12 mEq/L, which looks deceptively normal. Because albumin fell by 2.0 g/dL below 4.0 g/dL, add 2.0 × 2.5 = +5 mEq/L → Corrected AG = 17 mEq/L, revealing a hidden high-anion-gap metabolic acidosis.',
      distractorNotes: [
        'Incorrect: Subtracting instead of adding the albumin correction moves the calculation in the wrong direction.',
        'Incorrect: 12 mEq/L is the uncorrected AG, which misses the effect of severe hypoalbuminemia.',
        'Correct: Observed AG (12) + 2.5 × (4.0 - 2.0) = 17 mEq/L, unmasking unmeasured anions.',
        'Incorrect: At physiological pH 7.4, serum albumin carries a net NEGATIVE charge and is the largest normal unmeasured anion.'
      ],
      bloomLevel: 'Apply',
      topicTag: 'Albumin-Corrected AG',
      sourceRef: 'Page 2'
    },
    {
      vignette: 'A 22-year-old in a clinical vignette has persistent watery diarrhea for 3 days. Serum HCO3- drops to 15 mEq/L, Na+ is 138 mEq/L, and Cl- rises to 113 mEq/L.',
      question: 'Which mechanism best accounts for the anion gap in this scenario?',
      options: [
        'Accumulation of beta-hydroxybutyrate raises the anion gap above 20 mEq/L',
        'Direct GI bicarbonate loss balanced by renal chloride retention preserves a normal anion gap (10 mEq/L)',
        'Impaired proximal tubule Na+ reabsorption lowers serum chloride and raises the anion gap',
        'Pulmonary CO2 retention directly raises serum chloride to maintain electroneutrality'
      ],
      answer: 1,
      explanation: 'Calculated AG = 138 - (113 + 15) = 10 mEq/L (normal 8–12). In severe diarrhea, bicarbonate-rich intestinal fluid is lost directly and the kidney retains Cl- to maintain electroneutrality, producing hyperchloremic normal-anion-gap metabolic acidosis.',
      distractorNotes: [
        'Incorrect: Ketoacidosis produces a high anion gap, whereas AG here is 10 mEq/L.',
        'Correct: Loss of HCO3- paired with compensatory Cl- retention keeps Na+ - (Cl- + HCO3-) normal.',
        'Incorrect: Serum Cl- is elevated (113 mEq/L), not lowered.',
        'Incorrect: This is a primary metabolic disorder driven by GI HCO3- loss, not CO2 retention.'
      ],
      bloomLevel: 'Analyze',
      topicTag: 'NAGMA Physiology',
      sourceRef: 'Page 2'
    },
    {
      vignette: 'During a classroom simulation of acute opioid-induced hypoventilation (onset 25 minutes ago), arterial PaCO2 rises sharply from 40 to 62 mmHg.',
      question: 'Why has serum HCO3- increased only modestly (~2 mEq/L) at this 25-minute mark?',
      options: [
        'The kidneys cannot respond to respiratory acidosis at all',
        'Immediate chemical buffering provides only a small shift, whereas full renal HCO3- compensation requires 2–5 days',
        'Chemoreceptors block renal bicarbonate reabsorption during acute hypercapnia',
        'Hemoglobin cannot buffer hydrogen ions derived from dissolved CO2'
      ],
      answer: 1,
      explanation: 'In acute respiratory acidosis, rapid non-bicarbonate intracellular buffers (like hemoglobin) raise HCO3- slightly (~1 mEq/L per 10 mmHg PaCO2 rise), whereas upregulated renal H+ secretion and new HCO3- generation take 2–5 days to peak.',
      distractorNotes: [
        'Incorrect: Kidneys robustly compensate for chronic respiratory acidosis—just not within 25 minutes.',
        'Correct: Matches the multi-tier timeline of seconds (buffers) vs 2–5 days (renal compensation).',
        'Incorrect: Hypercapnia stimulates rather than blocks renal acid excretion.',
        'Incorrect: Hemoglobin is a major intracellular buffer for H+ formed from CO2 hydration in RBCs.'
      ],
      bloomLevel: 'Understand',
      topicTag: 'Compensation Timelines',
      sourceRef: 'Page 1'
    },
    {
      vignette: 'A fictional case presents with primary metabolic acidosis (HCO3- = 14 mEq/L). The student calculates Winter’s formula before inspecting the patient’s measured PaCO2 of 38 mmHg.',
      question: 'What critical complication does the measured PaCO2 of 38 mmHg signify?',
      options: [
        'Normal healthy lung ventilation requiring no further concern',
        'Superimposed primary respiratory alkalosis from anxiety',
        'Superimposed respiratory acidosis indicating inadequate ventilatory compensation',
        'Complete metabolic recovery back to baseline homeostasis'
      ],
      answer: 2,
      explanation: 'Winter’s formula predicts expected PaCO2 = (1.5 × 14) + 8 ± 2 = 27–31 mmHg. Although 38 mmHg sits inside the textbook "normal" range (35–45), it is dangerously TOO HIGH for a patient with HCO3- of 14 mEq/L, proving concomitant respiratory acidosis (e.g., ventilatory muscle fatigue).',
      distractorNotes: [
        'Incorrect: A "normal" PaCO2 of 38 mmHg is abnormal in severe metabolic acidosis where hyperventilation should drive PaCO2 down to 27–31 mmHg.',
        'Incorrect: Respiratory alkalosis would produce a PaCO2 LOWER than 27 mmHg, not higher.',
        'Correct: Measured PaCO2 > predicted upper limit (38 > 31) confirms a second, superimposed respiratory acidosis.',
        'Incorrect: HCO3- remains critically low at 14 mEq/L.'
      ],
      bloomLevel: 'Evaluate',
      topicTag: 'Mixed Disorder Detection',
      sourceRef: 'Page 2'
    }
  ],
  knownCards: [],
  srsProgress: {},
  auditReport: {
    hadPHI: false,
    redactions: [],
    warnings: [],
    groundingStatus: 'Verified Sample Pre-Med Bundle (NIH StatPearls & OpenStax aligned)'
  }
};
