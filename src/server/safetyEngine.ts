import type { SeverityLevel } from '../shared/types.ts';

export interface CuratedDrug {
  genericName: string;
  activeIngredients: string[];
  aliases: string[];
  rxCui: string;
  drugClass: string;
  commonBrands: string[];
  sourceRef: string;
  sourceUrl: string;
  summaryPurpose: string;
  commonSideEffects: string;
  precautions: string;
  storage: string;
}

// Structured, evidence-referenced core pharmacology reference used alongside live RxNorm & openFDA APIs.
export const CURATED_DRUGS: CuratedDrug[] = [
  {
    genericName: 'Acetaminophen',
    activeIngredients: ['acetaminophen'],
    aliases: ['paracetamol', 'tylenol', 'panadol', 'panadol extra', 'calpol', 'febrol', 'disprol', 'percocet', 'dayquil', 'nyquil', 'apap', 'acetaminophen'],
    rxCui: '161',
    drugClass: 'Analgesic / Antipyretic',
    commonBrands: ['Panadol', 'Tylenol', 'Calpol', 'Febrol'],
    sourceRef: 'DailyMed / FDA Acetaminophen Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=acetaminophen',
    summaryPurpose: 'Used to relieve mild to moderate pain and reduce fever.',
    commonSideEffects: 'Generally well tolerated at recommended doses; rare rash or nausea. Liver injury risk occurs with exceeding total daily limits across multiple products.',
    precautions: 'Check all combination cold, flu, and pain medicines for hidden acetaminophen/paracetamol to avoid unintentional double dosing. Discuss alcohol intake and liver conditions with a clinician.',
    storage: 'Store at room temperature (20°C–25°C) in a dry place away from heat and moisture.',
  },
  {
    genericName: 'Ibuprofen',
    activeIngredients: ['ibuprofen'],
    aliases: ['ibuprofen', 'advil', 'motrin', 'brufen', 'nurofen', 'combiflam', 'arfen'],
    rxCui: '5640',
    drugClass: 'NSAID (Nonsteroidal Anti-Inflammatory Drug)',
    commonBrands: ['Brufen', 'Advil', 'Motrin', 'Nurofen'],
    sourceRef: 'DailyMed / FDA Ibuprofen Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=ibuprofen',
    summaryPurpose: 'Reduces inflammation, pain, swelling, and fever.',
    commonSideEffects: 'Stomach upset, heartburn, nausea, dizziness, or mild headache.',
    precautions: 'NSAIDs can irritate the stomach lining, increase bleeding risk with anticoagulants, and affect kidney function or blood pressure. Take with food or water if advised by your prescriber.',
    storage: 'Keep tightly closed at room temperature (20°C–25°C) away from direct light.',
  },
  {
    genericName: 'Warfarin',
    activeIngredients: ['warfarin'],
    aliases: ['warfarin', 'coumadin', 'jantoven', 'marevan'],
    rxCui: '11289',
    drugClass: 'Vitamin K Antagonist Anticoagulant',
    commonBrands: ['Coumadin', 'Jantoven', 'Marevan'],
    sourceRef: 'DailyMed / FDA Boxed Warning — Warfarin Sodium',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=warfarin',
    summaryPurpose: 'Prevents and treats harmful blood clots in veins, lungs, or heart.',
    commonSideEffects: 'Easy bruising, minor bleeding from gums or nose, and sensitivity to diet changes (Vitamin K).',
    precautions: 'Requires regular INR blood monitoring and careful review before adding OTC painkillers, herbal supplements, or antibiotics. Report unusual bleeding promptly.',
    storage: 'Store at controlled room temperature (15°C–30°C) in a light-resistant container.',
  },
  {
    genericName: 'Metformin',
    activeIngredients: ['metformin'],
    aliases: ['metformin', 'glucophage', 'glumetza', 'fortamet', 'neodipar', 'glycomet'],
    rxCui: '6809',
    drugClass: 'Biguanide Antihyperglycemic',
    commonBrands: ['Glucophage', 'Glumetza', 'Neodipar'],
    sourceRef: 'DailyMed / FDA Metformin Hydrochloride Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=metformin',
    summaryPurpose: 'Helps lower blood sugar levels in adults with type 2 diabetes.',
    commonSideEffects: 'Nausea, stomach upset, metallic taste, or loose stools, especially when first started.',
    precautions: 'Kidney function is typically monitored periodically. Inform clinicians before imaging scans involving iodinated contrast dye. Avoid excessive alcohol use.',
    storage: 'Store at room temperature (20°C–25°C) in a tightly closed, moisture-free container.',
  },
  {
    genericName: 'Lisinopril',
    activeIngredients: ['lisinopril'],
    aliases: ['lisinopril', 'prinivil', 'zestril', 'qbrelis', 'lisopril'],
    rxCui: '29046',
    drugClass: 'ACE Inhibitor',
    commonBrands: ['Zestril', 'Prinivil', 'Qbrelis'],
    sourceRef: 'DailyMed / FDA Lisinopril Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=lisinopril',
    summaryPurpose: 'Treats high blood pressure, heart failure, and supports heart recovery after a heart attack.',
    commonSideEffects: 'Dry persistent cough, dizziness when standing, headache, or mild fatigue.',
    precautions: 'Do not use during pregnancy (boxed warning). NSAIDs and potassium supplements may alter kidney function or potassium levels. Seek immediate care for swelling of lips, face, or throat.',
    storage: 'Store at 20°C–25°C, protected from moisture and excessive heat.',
  },
  {
    genericName: 'Aspirin',
    activeIngredients: ['aspirin'],
    aliases: ['aspirin', 'acetylsalicylic acid', 'asa', 'ecotrin', 'disprin', 'loprin', 'bayer aspirin'],
    rxCui: '1191',
    drugClass: 'Salicylate / Antiplatelet',
    commonBrands: ['Loprin', 'Disprin', 'Ecotrin'],
    sourceRef: 'DailyMed / FDA Aspirin Monograph',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=aspirin',
    summaryPurpose: 'Low doses help prevent blood clots; higher doses relieve pain, fever, and inflammation.',
    commonSideEffects: 'Heartburn, stomach irritation, bruising, or ringing in ears at high doses.',
    precautions: 'Avoid giving to children or teenagers recovering from viral illness (Reye syndrome risk). Combining with other blood thinners or NSAIDs increases gastrointestinal bleeding risk.',
    storage: 'Store in a cool, dry place below 25°C. Discard if tablets smell strongly of vinegar.',
  },
  {
    genericName: 'Atorvastatin',
    activeIngredients: ['atorvastatin'],
    aliases: ['atorvastatin', 'lipitor', 'atorva', 'lipiget', 'torvast'],
    rxCui: '83367',
    drugClass: 'HMG-CoA Reductase Inhibitor (Statin)',
    commonBrands: ['Lipitor', 'Lipiget', 'Atorva'],
    sourceRef: 'DailyMed / FDA Atorvastatin Calcium Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=atorvastatin',
    summaryPurpose: 'Lowers LDL cholesterol and triglycerides to reduce cardiovascular risk.',
    commonSideEffects: 'Mild muscle aches, joint pain, diarrhea, or mild stomach discomfort.',
    precautions: 'Report unexplained muscle pain, tenderness, or dark urine. Limit large quantities of grapefruit juice and check antibiotic interactions (such as clarithromycin).',
    storage: 'Store at 20°C–25°C away from heat and moisture.',
  },
  {
    genericName: 'Omeprazole',
    activeIngredients: ['omeprazole'],
    aliases: ['omeprazole', 'prilosec', 'losec', 'risek', 'omez'],
    rxCui: '7646',
    drugClass: 'Proton Pump Inhibitor (PPI)',
    commonBrands: ['Risek', 'Prilosec', 'Losec', 'Omez'],
    sourceRef: 'DailyMed / FDA Omeprazole Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=omeprazole',
    summaryPurpose: 'Reduces stomach acid to treat acid reflux (GERD), heartburn, and stomach ulcers.',
    commonSideEffects: 'Headache, nausea, abdominal pain, gas, or constipation.',
    precautions: 'Long-term use may affect magnesium and vitamin B12 levels. Can reduce activation of clopidogrel; verify compatibility with your prescriber or pharmacist.',
    storage: 'Store at room temperature (20°C–25°C) tightly sealed away from moisture.',
  },
  {
    genericName: 'Clopidogrel',
    activeIngredients: ['clopidogrel'],
    aliases: ['clopidogrel', 'plavix', 'lowplat', 'clopid', 'noclot'],
    rxCui: '32968',
    drugClass: 'P2Y12 Antiplatelet Agent',
    commonBrands: ['Plavix', 'Lowplat', 'Noclot'],
    sourceRef: 'DailyMed / FDA Clopidogrel Boxed Warning',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=clopidogrel',
    summaryPurpose: 'Helps keep blood platelets from clumping to lower stroke and heart attack risk.',
    commonSideEffects: 'Easy bruising, longer bleeding from small cuts, mild indigestion.',
    precautions: 'Avoid combining with omeprazole or esomeprazole unless explicitly managed by a physician because it can reduce clopidogrel effectiveness. Inform dentists and surgeons before procedures.',
    storage: 'Store at room temperature (25°C) in its original blister or dry container.',
  },
  {
    genericName: 'Amoxicillin',
    activeIngredients: ['amoxicillin'],
    aliases: ['amoxicillin', 'amoxil', 'trimox', 'moxatag', 'augmentin', 'amoxicillin/clavulanate'],
    rxCui: '723',
    drugClass: 'Penicillin Antibiotic',
    commonBrands: ['Amoxil', 'Augmentin (with clavulanate)'],
    sourceRef: 'DailyMed / FDA Amoxicillin Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=amoxicillin',
    summaryPurpose: 'Treats bacterial infections including ear, throat, sinus, chest, and urinary infections.',
    commonSideEffects: 'Nausea, mild diarrhea, stomach upset, or mild skin rash.',
    precautions: 'Confirm any prior penicillin or beta-lactam allergy before taking. Complete the prescribed duration as directed by your doctor to prevent resistant infection.',
    storage: 'Store capsules/tablets at room temperature (20°C–25°C). Follow label instructions for oral suspensions (often refrigerated).',
  },
  {
    genericName: 'Amlodipine',
    activeIngredients: ['amlodipine'],
    aliases: ['amlodipine', 'norvasc', 'sofvasc', 'amlodac'],
    rxCui: '17767',
    drugClass: 'Calcium Channel Blocker',
    commonBrands: ['Norvasc', 'Sofvasc', 'Amlodac'],
    sourceRef: 'DailyMed / FDA Amlodipine Besylate Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=amlodipine',
    summaryPurpose: 'Relaxes blood vessels to treat high blood pressure and chest pain (angina).',
    commonSideEffects: 'Mild ankle or foot swelling, flushing, dizziness, or palpitations.',
    precautions: 'Stand up slowly from sitting or lying down. Notify your prescriber if taking simvastatin because dose limits may apply.',
    storage: 'Store at room temperature (15°C–30°C) in a light-resistant, dry container.',
  },
  {
    genericName: 'Simvastatin',
    activeIngredients: ['simvastatin'],
    aliases: ['simvastatin', 'zocor', 'simvotin', 'flolipid'],
    rxCui: '36567',
    drugClass: 'HMG-CoA Reductase Inhibitor (Statin)',
    commonBrands: ['Zocor', 'Simvotin'],
    sourceRef: 'DailyMed / FDA Simvastatin Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=simvastatin',
    summaryPurpose: 'Lowers blood cholesterol and helps prevent cardiovascular events.',
    commonSideEffects: 'Headache, mild stomach upset, constipation, or muscle soreness.',
    precautions: 'Avoid grapefruit juice and check drug interactions with amlodipine, amiodarone, and clarithromycin due to increased risk of muscle injury (myopathy).',
    storage: 'Store at room temperature (5°C–30°C) in a tightly closed container.',
  },
  {
    genericName: 'Clarithromycin',
    activeIngredients: ['clarithromycin'],
    aliases: ['clarithromycin', 'biaxin', 'klaricid', 'claritek'],
    rxCui: '21212',
    drugClass: 'Macrolide Antibiotic',
    commonBrands: ['Klaricid', 'Biaxin'],
    sourceRef: 'DailyMed / FDA Clarithromycin Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=clarithromycin',
    summaryPurpose: 'Treats specific bacterial respiratory, skin, and stomach (H. pylori) infections.',
    commonSideEffects: 'Metallic/bitter taste, nausea, abdominal cramping, or diarrhea.',
    precautions: 'Strong CYP3A4 inhibitor — can raise levels of several statins, blood thinners, and heart rhythm medicines. Review complete medication list with your pharmacist.',
    storage: 'Store tablets at 20°C–25°C in a dry, dark place.',
  },
  {
    genericName: 'Sertraline',
    activeIngredients: ['sertraline'],
    aliases: ['sertraline', 'zoloft', 'serta', 'lustral'],
    rxCui: '36437',
    drugClass: 'SSRI Antidepressant',
    commonBrands: ['Zoloft', 'Serta', 'Lustral'],
    sourceRef: 'DailyMed / FDA Sertraline Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=sertraline',
    summaryPurpose: 'Used for depression, anxiety disorders, OCD, PTSD, and panic disorder.',
    commonSideEffects: 'Mild nausea, dry mouth, sleep changes, dizziness, or sweating.',
    precautions: 'Combine cautiously with other serotonergic drugs (e.g., tramadol) or NSAIDs/anticoagulants (bleeding risk). Never stop abruptly without clinician guidance.',
    storage: 'Store at 20°C–25°C in a dry place out of reach of children.',
  },
  {
    genericName: 'Tramadol',
    activeIngredients: ['tramadol'],
    aliases: ['tramadol', 'ultram', 'tramal', 'tonphet'],
    rxCui: '10689',
    drugClass: 'Opioid Analgesic',
    commonBrands: ['Tramal', 'Ultram'],
    sourceRef: 'DailyMed / FDA Tramadol Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=tramadol',
    summaryPurpose: 'Prescribed for moderate to moderately severe pain when other options are insufficient.',
    commonSideEffects: 'Drowsiness, dizziness, nausea, constipation, or headache.',
    precautions: 'May cause serotonin syndrome when combined with SSRIs like sertraline. Avoid driving until you know how it affects you. Use only as prescribed.',
    storage: 'Store securely at 20°C–25°C in a locked or child-resistant cabinet.',
  },
  {
    genericName: 'Losartan',
    activeIngredients: ['losartan'],
    aliases: ['losartan', 'cozaar', 'eziday', 'losar'],
    rxCui: '52175',
    drugClass: 'Angiotensin II Receptor Blocker (ARB)',
    commonBrands: ['Cozaar', 'Eziday'],
    sourceRef: 'DailyMed / FDA Losartan Potassium Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=losartan',
    summaryPurpose: 'Treats high blood pressure and protects kidneys in patients with type 2 diabetes.',
    commonSideEffects: 'Dizziness, mild fatigue, nasal congestion, or elevated potassium.',
    precautions: 'Avoid in pregnancy (boxed warning). NSAIDs may blunt blood pressure control and stress kidney function.',
    storage: 'Store at 25°C, protected from light and moisture.',
  },
  {
    genericName: 'Ciprofloxacin',
    activeIngredients: ['ciprofloxacin'],
    aliases: ['ciprofloxacin', 'cipro', 'cifran', 'ciproxin'],
    rxCui: '2551',
    drugClass: 'Fluoroquinolone Antibiotic',
    commonBrands: ['Cipro', 'Ciproxin', 'Cifran'],
    sourceRef: 'DailyMed / FDA Ciprofloxacin Boxed Warning',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=ciprofloxacin',
    summaryPurpose: 'Treats select bacterial infections of the urinary tract, abdomen, skin, or airways.',
    commonSideEffects: 'Nausea, diarrhea, dizziness, or sun sensitivity.',
    precautions: 'Separate from dairy, calcium, iron, zinc, or antacids because absorption can drop substantially. Report tendon pain or swelling promptly.',
    storage: 'Store below 30°C in a tightly closed container.',
  },
  {
    genericName: 'Naproxen',
    activeIngredients: ['naproxen'],
    aliases: ['naproxen', 'aleve', 'naprosyn', 'synflex'],
    rxCui: '7258',
    drugClass: 'NSAID (Nonsteroidal Anti-Inflammatory Drug)',
    commonBrands: ['Aleve', 'Naprosyn', 'Synflex'],
    sourceRef: 'DailyMed / FDA Naproxen Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=naproxen',
    summaryPurpose: 'Relieves joint pain, arthritis inflammation, muscle aches, and menstrual cramps.',
    commonSideEffects: 'Heartburn, stomach discomfort, dizziness, or drowsiness.',
    precautions: 'Do not combine with other NSAIDs (like ibuprofen) or anticoagulants without medical review. Monitor stomach and kidney tolerance.',
    storage: 'Store at 20°C–25°C in a dry, well-closed container.',
  },
];

// Deterministic combination-product ingredient mapping (multi-ingredient drugs common in prescriptions)
const COMBINATION_INGREDIENTS: Record<string, string[]> = {
  'panadol extra': ['acetaminophen', 'caffeine'],
  'percocet': ['acetaminophen', 'oxycodone'],
  'dayquil': ['acetaminophen', 'dextromethorphan', 'phenylephrine'],
  'nyquil': ['acetaminophen', 'dextromethorphan', 'doxylamine'],
  'combiflam': ['ibuprofen', 'acetaminophen'],
  'augmentin': ['amoxicillin', 'clavulanate'],
  'amoxicillin/clavulanate': ['amoxicillin', 'clavulanate'],
};

interface InteractionRule {
  ingredientA: string;
  ingredientB: string;
  severity: SeverityLevel;
  title: string;
  description: string;
  evidenceSummary: string;
  sourceRef: string;
  sourceUrl: string;
}

const INTERACTION_RULES: InteractionRule[] = [
  {
    ingredientA: 'warfarin',
    ingredientB: 'ibuprofen',
    severity: 'high',
    title: 'Increased bleeding risk (Warfarin + Ibuprofen)',
    description: 'Combining an anticoagulant (warfarin) with an NSAID (ibuprofen) substantially increases the risk of gastrointestinal and systemic bleeding.',
    evidenceSummary: 'FDA labeling advises avoiding concurrent NSAIDs with warfarin unless closely monitored by a physician with INR checks.',
    sourceRef: 'DailyMed / FDA Warfarin Sodium Label',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=warfarin',
  },
  {
    ingredientA: 'warfarin',
    ingredientB: 'naproxen',
    severity: 'high',
    title: 'Increased bleeding risk (Warfarin + Naproxen)',
    description: 'Naproxen impairs platelet function and irritates gastric mucosa, compounding bleeding risk when taken alongside warfarin.',
    evidenceSummary: 'Documented major pharmacodynamic interaction requiring prescriber evaluation and INR surveillance.',
    sourceRef: 'DailyMed / FDA Naproxen & Warfarin Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=naproxen',
  },
  {
    ingredientA: 'warfarin',
    ingredientB: 'aspirin',
    severity: 'high',
    title: 'Major bleeding interaction (Warfarin + Aspirin)',
    description: 'Dual anticoagulant and antiplatelet activity significantly elevates the likelihood of serious bleeding events.',
    evidenceSummary: 'Concurrent therapy is reserved strictly for specific physician-supervised indications with close monitoring.',
    sourceRef: 'DailyMed / FDA Warfarin Sodium Label',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=warfarin',
  },
  {
    ingredientA: 'clopidogrel',
    ingredientB: 'omeprazole',
    severity: 'high',
    title: 'Reduced antiplatelet effect (Clopidogrel + Omeprazole)',
    description: 'Omeprazole inhibits CYP2C19, which can reduce conversion of clopidogrel to its active form and weaken clot protection.',
    evidenceSummary: 'FDA boxed warning advises avoiding omeprazole with clopidogrel and discussing alternative acid reducers with the prescriber.',
    sourceRef: 'DailyMed / FDA Clopidogrel Drug Interactions',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=clopidogrel',
  },
  {
    ingredientA: 'lisinopril',
    ingredientB: 'ibuprofen',
    severity: 'moderate',
    title: 'Reduced blood pressure control & kidney stress (Lisinopril + Ibuprofen)',
    description: 'NSAIDs may diminish the antihypertensive effect of ACE inhibitors and increase risk of reduced kidney function, especially if dehydrated.',
    evidenceSummary: 'Clinical labeling notes monitoring renal function and blood pressure if combined therapy is required.',
    sourceRef: 'DailyMed / FDA Lisinopril Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=lisinopril',
  },
  {
    ingredientA: 'losartan',
    ingredientB: 'ibuprofen',
    severity: 'moderate',
    title: 'Reduced blood pressure control & renal caution (Losartan + Ibuprofen)',
    description: 'Concurrent ARB and NSAID therapy may lessen blood pressure lowering and strain kidney filtration.',
    evidenceSummary: 'FDA labeling advises caution and periodic kidney function checks, especially in older adults.',
    sourceRef: 'DailyMed / FDA Losartan Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=losartan',
  },
  {
    ingredientA: 'simvastatin',
    ingredientB: 'clarithromycin',
    severity: 'high',
    title: 'Severe muscle toxicity risk (Simvastatin + Clarithromycin)',
    description: 'Clarithromycin strongly blocks CYP3A4 metabolism of simvastatin, raising drug levels and risk of myopathy or rhabdomyolysis.',
    evidenceSummary: 'Contraindicated combination per FDA simvastatin prescribing information; prescriber review required.',
    sourceRef: 'DailyMed / FDA Simvastatin Contraindications',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=simvastatin',
  },
  {
    ingredientA: 'atorvastatin',
    ingredientB: 'clarithromycin',
    severity: 'moderate',
    title: 'Elevated statin exposure (Atorvastatin + Clarithromycin)',
    description: 'Clarithromycin can increase blood concentrations of atorvastatin, increasing risk of muscle aches or liver enzyme elevation.',
    evidenceSummary: 'Prescribing guidance recommends clinical review and dose cap evaluation during concurrent antibiotic use.',
    sourceRef: 'DailyMed / FDA Atorvastatin Drug Interactions',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=atorvastatin',
  },
  {
    ingredientA: 'simvastatin',
    ingredientB: 'amlodipine',
    severity: 'moderate',
    title: 'Statin dose-limit interaction (Simvastatin + Amlodipine)',
    description: 'Amlodipine increases simvastatin exposure; FDA guidance caps simvastatin at 20 mg daily when paired with amlodipine.',
    evidenceSummary: 'Confirm exact prescribed daily strength with your physician or pharmacist.',
    sourceRef: 'DailyMed / FDA Simvastatin Label Update',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=simvastatin',
  },
  {
    ingredientA: 'sertraline',
    ingredientB: 'tramadol',
    severity: 'high',
    title: 'Serotonin syndrome & seizure risk (Sertraline + Tramadol)',
    description: 'Combining an SSRI with tramadol increases serotonergic activity and may trigger agitation, tremor, fast heartbeat, or fever.',
    evidenceSummary: 'FDA safety communication advises close clinician review before co-administering serotonergic agents.',
    sourceRef: 'DailyMed / FDA Sertraline & Tramadol Warnings',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=sertraline',
  },
  {
    ingredientA: 'ibuprofen',
    ingredientB: 'naproxen',
    severity: 'high',
    title: 'Duplicate NSAID class exposure (Ibuprofen + Naproxen)',
    description: 'Taking two systemic NSAIDs together adds minimal pain relief while significantly raising stomach ulcer, bleeding, and kidney risks.',
    evidenceSummary: 'Guideline-confirmed therapeutic duplication requiring prescriber or pharmacist clarification.',
    sourceRef: 'DailyMed / FDA NSAID Class Medication Guide',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=ibuprofen',
  },
  {
    ingredientA: 'ibuprofen',
    ingredientB: 'aspirin',
    severity: 'moderate',
    title: 'Gastrointestinal risk & antiplatelet interference (Ibuprofen + Aspirin)',
    description: 'Ibuprofen can interfere with the heart-protective antiplatelet effect of low-dose aspirin and elevate stomach bleeding risk.',
    evidenceSummary: 'Consult a pharmacist on timing and necessity before taking ibuprofen alongside daily aspirin.',
    sourceRef: 'FDA Drug Safety Communication — Aspirin & Ibuprofen',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=aspirin',
  },
  {
    ingredientA: 'warfarin',
    ingredientB: 'clarithromycin',
    severity: 'high',
    title: 'Elevated INR & bleeding risk (Warfarin + Clarithromycin)',
    description: 'Clarithromycin slows warfarin clearance and can markedly raise INR values within days of starting.',
    evidenceSummary: 'Close INR monitoring and prescriber review are recommended whenever macrolides are prescribed with warfarin.',
    sourceRef: 'DailyMed / FDA Warfarin Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=warfarin',
  },
  {
    ingredientA: 'sertraline',
    ingredientB: 'ibuprofen',
    severity: 'moderate',
    title: 'Additive GI bleeding risk (Sertraline + Ibuprofen)',
    description: 'SSRIs mildly reduce platelet serotonin uptake, which can add to stomach bleeding risk when combined with NSAIDs.',
    evidenceSummary: 'Clinical caution advised; discuss stomach protection or alternative pain relievers with a clinician.',
    sourceRef: 'DailyMed / FDA Sertraline Drug Interactions',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=sertraline',
  },
  {
    ingredientA: 'sertraline',
    ingredientB: 'aspirin',
    severity: 'moderate',
    title: 'Additive bleeding caution (Sertraline + Aspirin)',
    description: 'Combining SSRIs with aspirin can moderately increase bruising or gastrointestinal bleeding risk.',
    evidenceSummary: 'Prescriber should weigh benefit vs. GI bleeding risk, especially in older patients.',
    sourceRef: 'DailyMed / FDA Sertraline Labeling',
    sourceUrl: 'https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=sertraline',
  },
];

export interface NormalizedDrugResult {
  rawName: string;
  normalizedName: string;
  genericName: string;
  brandName: string;
  activeIngredients: string[];
  activeIngredientDisplay: string;
  rxCui: string;
  sourceRef: string;
  sourceUrl: string;
  matchConfidence: 'confirmed' | 'uncertain';
  productIdentified: boolean;
  ingredientsIdentified: boolean;
  interactionRuleCovered: boolean;
  ingredientCoverageStatus: 'full' | 'partial' | 'none';
  coveredIngredients: string[];
  uncoveredIngredients: string[];
  matchReason: string;
}

export const CURATED_RULE_SET_INFO = {
  curatedDrugs: CURATED_DRUGS.length,
  interactionRules: INTERACTION_RULES.length,
};

const BENIGN_FORMULATION_WORDS = new Set([
  'sodium',
  'potassium',
  'calcium',
  'besylate',
  'maleate',
  'tartrate',
  'fumarate',
  'succinate',
  'citrate',
  'acetate',
  'phosphate',
  'hydrochloride',
  'extra',
  'plus',
  'forte',
  'ds',
  'oral',
  'susp',
  'suspension',
  'drops',
  'delayed',
  'extended',
  'release',
  'coated',
  'acid',
  'with',
  'and',
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanDrugName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|%)\b/gi, '')
    .replace(
      /\b(tab|tablet|tablets|cap|capsule|capsules|caplet|caplets|syrup|inj|injection|od|bd|tds|qid|prn|er|sr|xr|dr|hcl)\b/gi,
      '',
    )
    .replace(/[^\w\s/+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function levenshteinSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(a, b) / maxLen;
}

function hasExactOrBoundaryToken(haystack: string, alias: string): boolean {
  const normAlias = alias.trim().toLowerCase();
  if (!normAlias) return false;
  if (haystack === normAlias) return true;
  // Short acronyms (<= 3 chars, e.g. "asa" for Aspirin) must match the full cleaned name exactly
  // to prevent false matches inside words ("sulfasalazine", "basaglar", "nasal spray") or phrases.
  if (normAlias.length <= 3) {
    return false;
  }
  const re = new RegExp(`(?:^|[\\s/+-])${escapeRegExp(normAlias)}(?:$|[\\s/+-])`);
  return re.test(haystack);
}

function getAllDrugTerms(drug: CuratedDrug): string[] {
  return Array.from(
    new Set([
      drug.genericName.toLowerCase(),
      ...drug.aliases.map((a) => a.toLowerCase()),
      ...drug.commonBrands.map((b) => b.toLowerCase()),
      ...drug.activeIngredients.map((i) => i.toLowerCase()),
    ]),
  ).sort((a, b) => b.length - a.length);
}

/**
 * Strict, context-aware curated drug matcher.
 * - Never matches substrings inside unrelated words (fixes "asa" -> Sulfasalazine/Basaglar/Nasal spray).
 * - Short acronyms (<= 3 chars) only match standalone exact strings.
 * - Rejects ambiguous entries matching more than one distinct curated drug.
 * - Rejects multi-word entries containing unrecognized extra words (e.g. "furosemide warfarin typo").
 */
export function findCuratedDrug(rawName: string): CuratedDrug | null {
  const cleaned = cleanDrugName(rawName);
  if (!cleaned) return null;

  // 1. Exact full-string match on generic name or explicit alias/combination name
  const exactMatches = CURATED_DRUGS.filter(
    (drug) =>
      cleaned === drug.genericName.toLowerCase() ||
      drug.aliases.some((alias) => cleaned === alias.toLowerCase()),
  );
  if (exactMatches.length === 1) return exactMatches[0];
  if (exactMatches.length > 1) return null;

  // 2. Whole-token boundary match across curated drugs (excluding short acronyms)
  const matchedDrugs: Array<{ drug: CuratedDrug; matchedTerms: string[] }> = [];
  for (const drug of CURATED_DRUGS) {
    const terms = getAllDrugTerms(drug).filter((t) => hasExactOrBoundaryToken(cleaned, t));
    if (terms.length > 0) {
      matchedDrugs.push({ drug, matchedTerms: terms });
    }
  }

  // Reject if no curated drug matched OR if multiple distinct curated drugs match one input string
  if (matchedDrugs.length !== 1) return null;

  const { drug, matchedTerms } = matchedDrugs[0];
  // Verify there are no unrecognized non-descriptor words left over after removing matched terms
  // (e.g. "Brufen (Ibuprofen)" -> residual "", allowed; "furosemide warfarin typo" -> residual "furosemide typo", rejected!)
  let residual = cleaned;
  for (const term of matchedTerms.sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`(?:^|[\\s/+-])${escapeRegExp(term)}(?=$|[\\s/+-])`, 'g');
    residual = residual.replace(re, ' ');
  }
  const leftoverTokens = residual
    .split(/[\s/+-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && !BENIGN_FORMULATION_WORDS.has(t));

  // Allow explicit combo companion ingredient tokens for known combination products (e.g. "clavulanate", "caffeine")
  const comboTokens = new Set(
    Object.values(COMBINATION_INGREDIENTS)
      .flat()
      .map((i) => i.toLowerCase()),
  );
  const isKnownCombo = Object.keys(COMBINATION_INGREDIENTS).some((k) =>
    hasExactOrBoundaryToken(cleaned, k),
  );
  const unexpectedTokens = leftoverTokens.filter(
    (t) => !(isKnownCombo && comboTokens.has(t)) && !drug.activeIngredients.includes(t),
  );

  if (unexpectedTokens.length > 0) {
    return null;
  }

  return drug;
}

export function findCuratedDrugByRxCui(rxCui: string | undefined): CuratedDrug | null {
  const trimmed = (rxCui || '').trim();
  if (!trimmed) return null;
  return CURATED_DRUGS.find((drug) => drug.rxCui === trimmed) || null;
}

export function findCuratedDrugByIngredient(ingredient: string): CuratedDrug | null {
  const norm = ingredient.trim().toLowerCase();
  if (!norm) return null;
  return (
    CURATED_DRUGS.find(
      (drug) =>
        drug.genericName.toLowerCase() === norm ||
        drug.activeIngredients.some((i) => i.toLowerCase() === norm),
    ) || null
  );
}

export function evaluateIngredientsCoverage(ingredients: string[]): {
  coveredIngredients: string[];
  uncoveredIngredients: string[];
  allCovered: boolean;
  status: 'full' | 'partial' | 'none';
} {
  const unique = Array.from(
    new Set(ingredients.map((i) => i.trim().toLowerCase()).filter(Boolean)),
  );
  const coveredIngredients = unique.filter((i) => Boolean(findCuratedDrugByIngredient(i)));
  const uncoveredIngredients = unique.filter((i) => !findCuratedDrugByIngredient(i));
  const allCovered = unique.length > 0 && uncoveredIngredients.length === 0;
  const status: 'full' | 'partial' | 'none' = allCovered
    ? 'full'
    : coveredIngredients.length > 0
      ? 'partial'
      : 'none';
  return {
    coveredIngredients,
    uncoveredIngredients,
    allCovered,
    status,
  };
}

export function getStoredMedIngredientCoverage(med: {
  rawName?: string;
  genericName?: string;
  activeIngredient?: string;
  rxCui?: string;
  ocrUncertain?: boolean;
  sourceRef?: string;
  interactionRuleCovered?: boolean;
  ingredientsIdentified?: boolean;
  ingredientCoverageStatus?: 'full' | 'partial' | 'none';
}): {
  productIdentified: boolean;
  ingredientsIdentified: boolean;
  interactionRuleCovered: boolean;
  ingredientCoverageStatus: 'full' | 'partial' | 'none';
} {
  if (!med.rxCui || med.ocrUncertain) {
    return {
      productIdentified: false,
      ingredientsIdentified: false,
      interactionRuleCovered: false,
      ingredientCoverageStatus: 'none',
    };
  }

  // If explicit coverage metadata was already computed and supplied, respect it directly.
  if (
    typeof med.interactionRuleCovered === 'boolean' &&
    med.ingredientCoverageStatus &&
    typeof med.ingredientsIdentified === 'boolean'
  ) {
    return {
      productIdentified: true,
      ingredientsIdentified: med.ingredientsIdentified,
      interactionRuleCovered: med.interactionRuleCovered,
      ingredientCoverageStatus: med.ingredientCoverageStatus,
    };
  }

  const parsedIngredients = (med.activeIngredient || '')
    .toLowerCase()
    .split(/[+,/]/)
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('unverified'));

  const comboFromName = med.rawName ? extractComboIngredients(med.rawName, null) : [];
  const combinedIngredients = Array.from(new Set([...comboFromName, ...parsedIngredients]));

  const isPartialSource = Boolean(
    med.sourceRef && /Partial Curated Coverage/i.test(med.sourceRef),
  );
  const isRxNormOnlySource = Boolean(
    med.sourceRef &&
      /RxNorm Public API|Uncertain RxNorm|No database match/i.test(med.sourceRef) &&
      !/Verified Curated Combination/i.test(med.sourceRef),
  );

  if (combinedIngredients.length >= 2) {
    const ingCov = evaluateIngredientsCoverage(combinedIngredients);
    const covered =
      typeof med.interactionRuleCovered === 'boolean'
        ? med.interactionRuleCovered && ingCov.allCovered
        : !isPartialSource && !isRxNormOnlySource && ingCov.allCovered;
    return {
      productIdentified: true,
      ingredientsIdentified: true,
      interactionRuleCovered: covered,
      ingredientCoverageStatus: covered ? 'full' : ingCov.status,
    };
  }

  if (isPartialSource) {
    return {
      productIdentified: true,
      ingredientsIdentified: true,
      interactionRuleCovered: false,
      ingredientCoverageStatus: 'partial',
    };
  }

  if (isRxNormOnlySource) {
    const hasUnexpanded =
      combinedIngredients.length === 0 ||
      (med.genericName || '').toLowerCase() === combinedIngredients[0];
    return {
      productIdentified: true,
      ingredientsIdentified: !hasUnexpanded,
      interactionRuleCovered: false,
      ingredientCoverageStatus: 'none',
    };
  }

  const curatedByRxCui = findCuratedDrugByRxCui(med.rxCui);
  if (curatedByRxCui) {
    const covered =
      typeof med.interactionRuleCovered === 'boolean' ? med.interactionRuleCovered : true;
    return {
      productIdentified: true,
      ingredientsIdentified: true,
      interactionRuleCovered: covered,
      ingredientCoverageStatus: covered ? 'full' : 'partial',
    };
  }

  return {
    productIdentified: true,
    ingredientsIdentified: combinedIngredients.length > 0,
    interactionRuleCovered: false,
    ingredientCoverageStatus: 'none',
  };
}

export function isStoredMedRuleCovered(med: {
  rawName?: string;
  genericName?: string;
  activeIngredient?: string;
  rxCui?: string;
  ocrUncertain?: boolean;
  sourceRef?: string;
  interactionRuleCovered?: boolean;
  ingredientsIdentified?: boolean;
  ingredientCoverageStatus?: 'full' | 'partial' | 'none';
}): boolean {
  return getStoredMedIngredientCoverage(med).interactionRuleCovered;
}

function titleCaseIngredient(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split('-')
        .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ''))
        .join('-'),
    )
    .join(' ');
}

function extractComboIngredients(rawName: string, curated: CuratedDrug | null): string[] {
  const cleaned = cleanDrugName(rawName);
  for (const [comboName, ingredients] of Object.entries(COMBINATION_INGREDIENTS)) {
    if (hasExactOrBoundaryToken(cleaned, comboName)) {
      return ingredients;
    }
  }
  if (curated) return curated.activeIngredients;
  return [];
}

interface RxNormLookupResult {
  rxCui: string;
  name: string;
  score: number;
  similarity: number;
  accepted: boolean;
  reason: string;
}

export async function lookupRxNorm(name: string): Promise<RxNormLookupResult | null> {
  const cleaned = cleanDrugName(name);
  if (!cleaned || cleaned.length < 4) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=${encodeURIComponent(cleaned)}&maxEntries=4`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      approximateGroup?: {
        candidate?: Array<{ rxcui?: string; name?: string; score?: string; rank?: string }>;
      };
    };
    const namedCandidates = (data.approximateGroup?.candidate || []).filter(
      (c): c is { rxcui: string; name: string; score?: string; rank?: string } =>
        Boolean(c?.rxcui && c?.name),
    );
    if (namedCandidates.length === 0) return null;

    // Group best candidate per distinct RxCUI to detect ambiguous ties
    const bestByRxCui = new Map<string, { rxCui: string; name: string; score: number }>();
    for (const c of namedCandidates) {
      const score = Number(c.score);
      if (!Number.isFinite(score)) continue;
      const prev = bestByRxCui.get(c.rxcui);
      if (!prev || score > prev.score) {
        bestByRxCui.set(c.rxcui, { rxCui: c.rxcui, name: c.name, score });
      }
    }

    const ranked = Array.from(bestByRxCui.values()).sort((a, b) => b.score - a.score);
    if (ranked.length === 0) return null;

    const top = ranked[0];
    const second = ranked[1];
    const normInput = cleaned;
    const normTop = cleanDrugName(top.name);
    const similarity = levenshteinSimilarity(normInput, normTop);
    const inputWordCount = normInput.split(/\s+/).filter(Boolean).length;
    const candWordCount = normTop.split(/\s+/).filter(Boolean).length;

    const isExactMatch = normInput === normTop;
    const isTiedAmbiguous =
      Boolean(second) &&
      Math.abs(top.score - second.score) < 0.05 &&
      !isExactMatch;
    const isStrictNearMatch =
      !isTiedAmbiguous &&
      top.score >= 10 &&
      inputWordCount === candWordCount &&
      normInput.length >= 4 &&
      normInput.slice(0, 3) === normTop.slice(0, 3) &&
      similarity >= 0.88;

    const accepted = !isTiedAmbiguous && top.score >= 10 && (isExactMatch || isStrictNearMatch);

    let reason = '';
    if (accepted) {
      reason = isExactMatch
        ? `Exact normalized name match in RxNorm (RxCUI ${top.rxCui}, score ${top.score.toFixed(1)}).`
        : `High-confidence RxNorm match (RxCUI ${top.rxCui}, score ${top.score.toFixed(1)}, similarity ${(similarity * 100).toFixed(0)}%).`;
    } else if (isTiedAmbiguous) {
      reason = `Ambiguous RxNorm lookup: multiple distinct drugs tied near "${top.name}" (score ${top.score.toFixed(1)}). Kept uncertain for manual verification.`;
    } else if (inputWordCount !== candWordCount) {
      reason = `Partial multi-word mismatch against RxNorm candidate "${top.name}" (similarity ${(similarity * 100).toFixed(0)}%). Kept uncertain — verify exact medicine name manually.`;
    } else {
      reason = `Low confidence RxNorm match against "${top.name}" (score ${top.score.toFixed(1)}, similarity ${(similarity * 100).toFixed(0)}%). Kept uncertain for manual verification.`;
    }

    return {
      rxCui: top.rxCui,
      name: top.name,
      score: top.score,
      similarity,
      accepted,
      reason,
    };
  } catch {
    return null;
  }
}

export interface RxNormIngredient {
  rxCui: string;
  name: string;
}

/**
 * Retrieves verified active ingredients (tty=IN) for a confirmed RxCUI from NLM RxNorm.
 * Returns null if the lookup fails; never fabricates or guesses ingredients.
 */
export async function fetchRxNormActiveIngredients(
  rxCui: string,
): Promise<RxNormIngredient[] | null> {
  const trimmed = rxCui.trim();
  if (!trimmed) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://rxnav.nlm.nih.gov/REST/rxcui/${encodeURIComponent(trimmed)}/related.json?tty=IN`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      relatedGroup?: {
        conceptGroup?: Array<{
          tty?: string;
          conceptProperties?: Array<{ rxcui?: string; name?: string }>;
        }>;
      };
    };
    const seen = new Map<string, RxNormIngredient>();
    for (const group of data.relatedGroup?.conceptGroup || []) {
      if (group.tty !== 'IN') continue;
      for (const prop of group.conceptProperties || []) {
        if (prop?.rxcui && prop?.name && !seen.has(prop.rxcui)) {
          seen.set(prop.rxcui, { rxCui: prop.rxcui, name: prop.name.trim() });
        }
      }
    }
    return Array.from(seen.values());
  } catch {
    return null;
  }
}

export async function fetchOpenFdaLabel(drugName: string): Promise<{
  indications?: string;
  warnings?: string;
  adverseReactions?: string;
  drugInteractions?: string;
  storage?: string;
  sourceUrl: string;
} | null> {
  const cleaned = cleanDrugName(drugName);
  if (!cleaned || cleaned.length < 3) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const query = `openfda.generic_name:"${cleaned}" OR openfda.brand_name:"${cleaned}"`;
    const url = `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(query)}&limit=1`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      results?: Array<{
        indications_and_usage?: string[];
        warnings?: string[];
        boxed_warning?: string[];
        adverse_reactions?: string[];
        drug_interactions?: string[];
        storage_and_handling?: string[];
        set_id?: string;
      }>;
    };
    const item = data.results?.[0];
    if (!item) return null;
    const trim = (arr?: string[]) => arr?.[0]?.slice(0, 750).trim();
    return {
      indications: trim(item.indications_and_usage),
      warnings: trim(item.boxed_warning) || trim(item.warnings),
      adverseReactions: trim(item.adverse_reactions),
      drugInteractions: trim(item.drug_interactions),
      storage: trim(item.storage_and_handling),
      sourceUrl: item.set_id
        ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${encodeURIComponent(item.set_id)}`
        : `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(cleaned)}`,
    };
  } catch {
    return null;
  }
}

export async function normalizeMedication(rawName: string): Promise<NormalizedDrugResult> {
  const curated = findCuratedDrug(rawName);
  if (curated) {
    const ingredients = extractComboIngredients(rawName, curated);
    const displayIng = ingredients.map((i) => titleCaseIngredient(i)).join(' + ');
    const ingCov = evaluateIngredientsCoverage(ingredients);
    const coveredDisplay = ingCov.coveredIngredients.map((i) => titleCaseIngredient(i)).join(', ');
    const uncoveredDisplay = ingCov.uncoveredIngredients
      .map((i) => titleCaseIngredient(i))
      .join(', ');

    if (ingCov.allCovered) {
      return {
        rawName,
        normalizedName: curated.genericName,
        genericName: curated.genericName,
        brandName:
          curated.commonBrands.find((b) => rawName.toLowerCase().includes(b.toLowerCase())) ||
          rawName,
        activeIngredients: ingredients,
        activeIngredientDisplay: displayIng,
        rxCui: curated.rxCui,
        sourceRef: curated.sourceRef,
        sourceUrl: curated.sourceUrl,
        matchConfidence: 'confirmed',
        productIdentified: true,
        ingredientsIdentified: true,
        interactionRuleCovered: true,
        ingredientCoverageStatus: 'full',
        coveredIngredients: ingCov.coveredIngredients,
        uncoveredIngredients: [],
        matchReason: `Matched curated drug registry (${displayIng}; RxCUI ${curated.rxCui}) covered by the ${INTERACTION_RULES.length}-rule interaction engine.`,
      };
    }

    return {
      rawName,
      normalizedName: curated.genericName,
      genericName: curated.genericName,
      brandName:
        curated.commonBrands.find((b) => rawName.toLowerCase().includes(b.toLowerCase())) ||
        rawName,
      activeIngredients: ingredients,
      activeIngredientDisplay: displayIng,
      rxCui: curated.rxCui,
      sourceRef: `Partial Curated Coverage (${curated.sourceRef})`,
      sourceUrl: curated.sourceUrl,
      matchConfidence: 'confirmed',
      productIdentified: true,
      ingredientsIdentified: true,
      interactionRuleCovered: false,
      ingredientCoverageStatus: ingCov.status,
      coveredIngredients: ingCov.coveredIngredients,
      uncoveredIngredients: ingCov.uncoveredIngredients,
      matchReason: `Product identified with verified combination ingredients (${displayIng}; primary RxCUI ${curated.rxCui}). Partially covered: ${coveredDisplay} included in duplicate/interaction rule checks, but ${uncoveredDisplay} ${
        ingCov.uncoveredIngredients.length === 1 ? 'is' : 'are'
      } outside the ${CURATED_DRUGS.length}-drug / ${INTERACTION_RULES.length}-rule curated interaction engine.`,
    };
  }

  // Fallback to live RxNorm lookup strictly after high-confidence / unambiguous acceptance
  const liveRx = await lookupRxNorm(rawName);
  if (liveRx?.accepted) {
    // 1. Check whether the confirmed RxCUI directly belongs to the curated drug registry
    //    (fixes valid minor misspellings such as "omeprazol" -> RxCUI 7646 Omeprazole).
    const curatedByRxCui = findCuratedDrugByRxCui(liveRx.rxCui);
    if (curatedByRxCui) {
      return {
        rawName,
        normalizedName: curatedByRxCui.genericName,
        genericName: curatedByRxCui.genericName,
        brandName: rawName,
        activeIngredients: curatedByRxCui.activeIngredients,
        activeIngredientDisplay: curatedByRxCui.activeIngredients
          .map((i) => titleCaseIngredient(i))
          .join(' + '),
        rxCui: curatedByRxCui.rxCui,
        sourceRef: curatedByRxCui.sourceRef,
        sourceUrl: curatedByRxCui.sourceUrl,
        matchConfidence: 'confirmed',
        productIdentified: true,
        ingredientsIdentified: true,
        interactionRuleCovered: true,
        ingredientCoverageStatus: 'full',
        coveredIngredients: curatedByRxCui.activeIngredients,
        uncoveredIngredients: [],
        matchReason: `${liveRx.reason} Resolved via RxCUI ${curatedByRxCui.rxCui} to curated registry drug ${curatedByRxCui.genericName} (covered by the ${INTERACTION_RULES.length}-rule interaction engine).`,
      };
    }

    // 2. Attempt verified active-ingredient expansion (tty=IN) from NLM RxNorm for brands & combos.
    //    Never invent ingredients; only expand when 1 to 6 verified IN entries are returned.
    const verifiedIngredients = await fetchRxNormActiveIngredients(liveRx.rxCui);
    if (verifiedIngredients && verifiedIngredients.length === 1) {
      const onlyIng = verifiedIngredients[0];
      const curatedSingle = findCuratedDrugByRxCui(onlyIng.rxCui);
      if (curatedSingle) {
        return {
          rawName,
          normalizedName: curatedSingle.genericName,
          genericName: curatedSingle.genericName,
          brandName: rawName,
          activeIngredients: curatedSingle.activeIngredients,
          activeIngredientDisplay: curatedSingle.activeIngredients
            .map((i) => titleCaseIngredient(i))
            .join(' + '),
          rxCui: curatedSingle.rxCui,
          sourceRef: curatedSingle.sourceRef,
          sourceUrl: curatedSingle.sourceUrl,
          matchConfidence: 'confirmed',
          productIdentified: true,
          ingredientsIdentified: true,
          interactionRuleCovered: true,
          ingredientCoverageStatus: 'full',
          coveredIngredients: curatedSingle.activeIngredients,
          uncoveredIngredients: [],
          matchReason: `${liveRx.reason} Verified active ingredient via RxNorm (RxCUI ${curatedSingle.rxCui}: ${curatedSingle.genericName}), covered by the ${INTERACTION_RULES.length}-rule interaction engine.`,
        };
      }

      const displayIng = titleCaseIngredient(onlyIng.name);
      return {
        rawName,
        normalizedName: liveRx.name,
        genericName: displayIng,
        brandName: rawName,
        activeIngredients: [onlyIng.name.toLowerCase()],
        activeIngredientDisplay: displayIng,
        rxCui: liveRx.rxCui,
        sourceRef: 'RxNorm Public API (NLM)',
        sourceUrl: `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(onlyIng.name)}`,
        matchConfidence: 'confirmed',
        productIdentified: true,
        ingredientsIdentified: true,
        interactionRuleCovered: false,
        ingredientCoverageStatus: 'none',
        coveredIngredients: [],
        uncoveredIngredients: [onlyIng.name.toLowerCase()],
        matchReason: `${liveRx.reason} Verified active ingredient via RxNorm: ${displayIng} (RxCUI ${onlyIng.rxCui}). Not covered by the ${CURATED_DRUGS.length}-drug / ${INTERACTION_RULES.length}-rule curated interaction engine.`,
      };
    }

    if (verifiedIngredients && verifiedIngredients.length >= 2 && verifiedIngredients.length <= 6) {
      const ingredientNames = verifiedIngredients.map((i) => titleCaseIngredient(i.name));
      const displayIng = ingredientNames.join(' + ');
      const coveredIngs = verifiedIngredients.filter((i) => Boolean(findCuratedDrugByRxCui(i.rxCui)));
      const uncoveredIngs = verifiedIngredients.filter((i) => !findCuratedDrugByRxCui(i.rxCui));
      const allCovered = uncoveredIngs.length === 0;
      const uncoveredNames = uncoveredIngs.map((i) => titleCaseIngredient(i.name)).join(', ');
      const coveredNames = coveredIngs.map((i) => titleCaseIngredient(i.name)).join(', ');

      return {
        rawName,
        normalizedName: liveRx.name,
        genericName: liveRx.name,
        brandName: rawName,
        activeIngredients: verifiedIngredients.map((i) => i.name.toLowerCase()),
        activeIngredientDisplay: displayIng,
        rxCui: liveRx.rxCui,
        sourceRef: allCovered
          ? 'RxNorm Public API (NLM) — Verified Curated Combination'
          : 'RxNorm Public API (NLM)',
        sourceUrl: `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(liveRx.name)}`,
        matchConfidence: 'confirmed',
        productIdentified: true,
        ingredientsIdentified: true,
        interactionRuleCovered: allCovered,
        ingredientCoverageStatus: allCovered
          ? 'full'
          : coveredIngs.length > 0
            ? 'partial'
            : 'none',
        coveredIngredients: coveredIngs.map((i) => i.name.toLowerCase()),
        uncoveredIngredients: uncoveredIngs.map((i) => i.name.toLowerCase()),
        matchReason: allCovered
          ? `${liveRx.reason} Expanded verified active ingredients via RxNorm (${displayIng}); all ingredients are in the ${CURATED_DRUGS.length}-drug / ${INTERACTION_RULES.length}-rule curated interaction engine.`
          : `${liveRx.reason} Expanded verified active ingredients via RxNorm (${displayIng}). ${
              coveredIngs.length > 0
                ? `Partially assessed: ${coveredNames} included in duplicate/rule checks, but ${uncoveredNames} ${uncoveredIngs.length === 1 ? 'is' : 'are'} outside the ${CURATED_DRUGS.length}-drug / ${INTERACTION_RULES.length}-rule curated interaction engine.`
                : `Not covered by the ${CURATED_DRUGS.length}-drug / ${INTERACTION_RULES.length}-rule curated interaction engine (${uncoveredNames} unassessed).`
            }`,
      };
    }

    const expansionNote =
      verifiedIngredients && verifiedIngredients.length > 6
        ? 'Active-ingredient expansion was ambiguous (more than 6 linked RxNorm ingredients) and was not auto-expanded.'
        : 'Verified active-ingredient expansion was unavailable from RxNorm.';

    return {
      rawName,
      normalizedName: liveRx.name,
      genericName: liveRx.name,
      brandName: rawName,
      activeIngredients: [cleanDrugName(liveRx.name) || cleanDrugName(rawName)],
      activeIngredientDisplay: liveRx.name,
      rxCui: liveRx.rxCui,
      sourceRef: 'RxNorm Public API (NLM)',
      sourceUrl: `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(liveRx.name)}`,
      matchConfidence: 'confirmed',
      productIdentified: true,
      ingredientsIdentified: false,
      interactionRuleCovered: false,
      ingredientCoverageStatus: 'none',
      coveredIngredients: [],
      uncoveredIngredients: [],
      matchReason: `${liveRx.reason} ${expansionNote} Not covered by the ${CURATED_DRUGS.length}-drug / ${INTERACTION_RULES.length}-rule curated interaction engine.`,
    };
  }

  return {
    rawName,
    normalizedName: rawName.trim(),
    genericName: '',
    brandName: rawName.trim(),
    activeIngredients: [],
    activeIngredientDisplay: 'Unverified — confirm with pharmacist',
    rxCui: '',
    sourceRef: liveRx
      ? 'Uncertain RxNorm candidate (rejected)'
      : 'No database match found',
    sourceUrl: '',
    matchConfidence: 'uncertain',
    productIdentified: false,
    ingredientsIdentified: false,
    interactionRuleCovered: false,
    ingredientCoverageStatus: 'none',
    coveredIngredients: [],
    uncoveredIngredients: [],
    matchReason:
      liveRx?.reason ||
      'No exact or high-confidence match found in the curated registry or RxNorm. Manual verification required.',
  };
}

export interface DeterministicFlagDraft {
  flagType: 'duplicate_ingredient' | 'drug_interaction' | 'uncertain_ocr' | 'contraindication';
  severity: SeverityLevel;
  title: string;
  description: string;
  involvedMeds: string[];
  evidenceSummary: string;
  sourceRef: string;
  sourceUrl: string;
  isConfirmedEvidence: boolean;
}

export interface MedForAnalysis {
  rawName: string;
  genericName: string;
  activeIngredient: string;
  ocrUncertain?: boolean;
  uncertaintyNote?: string;
  rxCui?: string;
  sourceRef?: string;
  interactionRuleCovered?: boolean;
  ingredientsIdentified?: boolean;
  ingredientCoverageStatus?: 'full' | 'partial' | 'none';
  matchReason?: string;
}

/**
 * Pure deterministic medication safety analyzer.
 * The LLM NEVER determines clinical safety, interaction severity, or duplicate status.
 */
export function runDeterministicSafetyChecks(meds: MedForAnalysis[]): DeterministicFlagDraft[] {
  const flags: DeterministicFlagDraft[] = [];

  // Map each medication to canonical active ingredient tokens (only for verified matches!)
  const medIngredients = meds.map((med) => {
    const curatedMatch = med.rxCui
      ? findCuratedDrugByRxCui(med.rxCui) ||
        findCuratedDrug(med.genericName || med.rawName) ||
        findCuratedDrug(med.rawName)
      : null;
    const cov = getStoredMedIngredientCoverage(med);
    const isRuleCovered = cov.interactionRuleCovered;
    const hasConfirmedId = Boolean(med.rxCui) && !med.ocrUncertain;

    const combo =
      hasConfirmedId && curatedMatch
        ? extractComboIngredients(med.rawName, curatedMatch)
        : [];
    const parsedFromField =
      hasConfirmedId && med.activeIngredient
        ? med.activeIngredient
            .toLowerCase()
            .split(/[+,/]/)
            .map((s) => s.trim())
            .filter((s) => s && !s.startsWith('unverified'))
        : [];
    const tokens = Array.from(new Set([...combo, ...parsedFromField].filter(Boolean)));

    return {
      label: med.rawName,
      generic: med.genericName || med.rawName,
      tokens,
      ocrUncertain: Boolean(med.ocrUncertain),
      uncertaintyNote: med.uncertaintyNote || '',
      rxCui: med.rxCui || '',
      isRuleCovered,
      ingredientCoverageStatus: cov.ingredientCoverageStatus,
      sourceRef: med.sourceRef || '',
      matchReason: med.matchReason || '',
    };
  });

  // 1. Flag uncertain OCR entries, unmatched/rejected names, and partially/uncovered drugs lacking full rules
  for (const m of medIngredients) {
    if (m.ocrUncertain) {
      flags.push({
        flagType: 'uncertain_ocr',
        severity: 'moderate',
        title: `Uncertain reading requires verification: ${m.label}`,
        description:
          m.uncertaintyNote ||
          'The uploaded prescription image had low clarity for this medicine name, strength, or dosage. Confirm against the original prescription or pharmacist.',
        involvedMeds: [m.label],
        evidenceSummary: 'Triggered by MediGuard OCR confidence threshold — never auto-substituted.',
        sourceRef: 'Prescription Verification Policy',
        sourceUrl: '',
        isConfirmedEvidence: false,
      });
    } else if (!m.rxCui) {
      flags.push({
        flagType: 'uncertain_ocr',
        severity: 'info',
        title: `Unverified or unmatched medication name: ${m.label}`,
        description:
          m.matchReason ||
          'This entry did not achieve a strict, high-confidence match in the curated registry or RxNorm. It was NOT screened for duplicates or interactions — verify spelling with a pharmacist.',
        involvedMeds: [m.label],
        evidenceSummary:
          'No confirmed reference record returned under strict matching thresholds. Unavailable data is not a negative safety finding.',
        sourceRef: m.sourceRef || 'RxNorm Lookup Verification',
        sourceUrl: '',
        isConfirmedEvidence: false,
      });
    } else if (!m.isRuleCovered) {
      const isPartialCombo = m.ingredientCoverageStatus === 'partial';
      const detail = m.matchReason
        ? `${m.matchReason}${/pharmacist/i.test(m.matchReason) ? '' : ' Consult a licensed pharmacist.'}`
        : isPartialCombo
          ? `One or more companion active ingredients in ${m.label} fall outside MediGuard AI's ${CURATED_RULE_SET_INFO.curatedDrugs}-drug / ${CURATED_RULE_SET_INFO.interactionRules}-rule curated interaction registry. Only curated ingredient(s) were checked — consult a licensed pharmacist for complete combination review.`
          : `Identified by name/RxCUI (${m.rxCui}) via RxNorm, but outside MediGuard AI's ${CURATED_RULE_SET_INFO.curatedDrugs}-drug / ${CURATED_RULE_SET_INFO.interactionRules}-rule curated interaction registry. Drug-drug interactions for this medicine were NOT evaluated here — consult a licensed pharmacist.`;
      flags.push({
        flagType: 'uncertain_ocr',
        severity: 'info',
        title: isPartialCombo
          ? `Partially assessed by curated interaction engine: ${m.label}`
          : `Not assessed by curated interaction engine: ${m.label}`,
        description: detail,
        involvedMeds: [m.label],
        evidenceSummary: isPartialCombo
          ? 'Product and active ingredients identified; companion ingredient(s) lack curated interaction-rule coverage.'
          : 'Medicine identification succeeded; full curated interaction-rule coverage is unavailable for one or more active ingredients.',
        sourceRef: 'Curated Interaction Registry Coverage Notice',
        sourceUrl: `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(m.generic)}`,
        isConfirmedEvidence: false,
      });
    }
  }

  // 2. Duplicate active ingredient detection across distinct verified medication rows
  const ingredientToMeds = new Map<string, Set<string>>();
  for (const m of medIngredients) {
    if (!m.rxCui) continue;
    for (const token of m.tokens) {
      if (!ingredientToMeds.has(token)) {
        ingredientToMeds.set(token, new Set());
      }
      ingredientToMeds.get(token)!.add(m.label);
    }
  }

  for (const [ingredient, labelSet] of ingredientToMeds.entries()) {
    if (labelSet.size > 1) {
      const displayIng = ingredient.charAt(0).toUpperCase() + ingredient.slice(1);
      const involved = Array.from(labelSet);
      flags.push({
        flagType: 'duplicate_ingredient',
        severity: 'high',
        title: `Duplicate active ingredient detected: ${displayIng}`,
        description: `More than one confirmed medication in this list contains ${displayIng}. Taking them together may unintentionally exceed safe daily limits.`,
        involvedMeds: involved,
        evidenceSummary: `Deterministic active-ingredient match across: ${involved.join(', ')}.`,
        sourceRef: 'Structured Active Ingredient Registry (RxNorm / DailyMed)',
        sourceUrl: `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(ingredient)}`,
        isConfirmedEvidence: true,
      });
    }
  }

  // 3. Pairwise deterministic drug-drug interaction rules (verified & rule-covered pairs only)
  const triggeredRuleKeys = new Set<string>();
  for (let i = 0; i < medIngredients.length; i++) {
    for (let j = i + 1; j < medIngredients.length; j++) {
      const a = medIngredients[i];
      const b = medIngredients[j];
      if (!a.rxCui || !b.rxCui) continue;
      for (const rule of INTERACTION_RULES) {
        const matchDirect =
          a.tokens.includes(rule.ingredientA) && b.tokens.includes(rule.ingredientB);
        const matchReverse =
          a.tokens.includes(rule.ingredientB) && b.tokens.includes(rule.ingredientA);
        if (matchDirect || matchReverse) {
          const ruleKey = `${rule.ingredientA}|${rule.ingredientB}`;
          if (!triggeredRuleKeys.has(ruleKey)) {
            triggeredRuleKeys.add(ruleKey);
            flags.push({
              flagType: 'drug_interaction',
              severity: rule.severity,
              title: rule.title,
              description: rule.description,
              involvedMeds: [a.label, b.label],
              evidenceSummary: rule.evidenceSummary,
              sourceRef: rule.sourceRef,
              sourceUrl: rule.sourceUrl,
              isConfirmedEvidence: true,
            });
          }
        }
      }
    }
  }

  return flags;
}

export function computeSafetyCoverage(
  meds: Array<{
    rawName: string;
    rxCui?: string;
    matchConfidence?: 'confirmed' | 'uncertain';
    interactionRuleCovered?: boolean;
    ingredientsIdentified?: boolean;
    ingredientCoverageStatus?: 'full' | 'partial' | 'none';
  }>,
) {
  const totalChecked = meds.length;
  const unidentifiedMeds = meds
    .filter((m) => !m.rxCui || m.matchConfidence === 'uncertain')
    .map((m) => m.rawName);
  const identifiedCount = totalChecked - unidentifiedMeds.length;
  const unidentifiedCount = unidentifiedMeds.length;

  const ingredientsUnidentifiedMeds = meds
    .filter(
      (m) =>
        !m.rxCui ||
        m.matchConfidence === 'uncertain' ||
        m.ingredientsIdentified === false,
    )
    .map((m) => m.rawName);
  const ingredientsIdentifiedCount = totalChecked - ingredientsUnidentifiedMeds.length;
  const ingredientsUnidentifiedCount = ingredientsUnidentifiedMeds.length;

  const partialRuleCoveredMeds = meds
    .filter(
      (m) =>
        Boolean(m.rxCui) &&
        m.matchConfidence !== 'uncertain' &&
        !m.interactionRuleCovered &&
        m.ingredientCoverageStatus === 'partial',
    )
    .map((m) => m.rawName);
  const partialRuleCoveredCount = partialRuleCoveredMeds.length;

  const ruleCoveredMeds = meds.filter(
    (m) =>
      Boolean(m.rxCui) &&
      m.matchConfidence !== 'uncertain' &&
      Boolean(m.interactionRuleCovered),
  );
  const ruleUncoveredMeds = meds
    .filter(
      (m) =>
        !m.rxCui || m.matchConfidence === 'uncertain' || !m.interactionRuleCovered,
    )
    .map((m) => m.rawName);
  const ruleCoveredCount = ruleCoveredMeds.length;
  const ruleUncoveredCount = ruleUncoveredMeds.length;

  let identificationStatus: 'complete' | 'partial' | 'none' = 'complete';
  if (totalChecked === 0 || identifiedCount === 0) {
    identificationStatus = 'none';
  } else if (unidentifiedCount > 0) {
    identificationStatus = 'partial';
  }

  let ingredientIdentificationStatus: 'complete' | 'partial' | 'none' = 'complete';
  if (totalChecked === 0 || ingredientsIdentifiedCount === 0) {
    ingredientIdentificationStatus = 'none';
  } else if (ingredientsUnidentifiedCount > 0) {
    ingredientIdentificationStatus = 'partial';
  }

  let interactionCoverageStatus: 'complete_rules' | 'partial_rules' | 'no_rules' = 'complete_rules';
  if (totalChecked === 0 || (ruleCoveredCount === 0 && partialRuleCoveredCount === 0)) {
    interactionCoverageStatus = 'no_rules';
  } else if (ruleUncoveredCount > 0) {
    interactionCoverageStatus = 'partial_rules';
  }

  let status:
    | 'complete_coverage'
    | 'limited_interaction_coverage'
    | 'partial_coverage'
    | 'no_verified_data' = 'complete_coverage';
  let message = `All ${totalChecked} medicine(s) and their active ingredients matched curated reference records (${CURATED_RULE_SET_INFO.curatedDrugs} core drugs / ${CURATED_RULE_SET_INFO.interactionRules} curated rules). Absence of a flagged rule does NOT mean a medicine is safe—allergies, dosages, lab values, and unlisted products must still be verified with a licensed pharmacist.`;
  let interactionMessage = `All verified active ingredients across ${totalChecked} medicine(s) are included in the curated ${CURATED_RULE_SET_INFO.curatedDrugs}-drug / ${CURATED_RULE_SET_INFO.interactionRules}-rule interaction registry. Unlisted interactions are not ruled out.`;

  if (totalChecked === 0 || identifiedCount === 0) {
    status = 'no_verified_data';
    message =
      'No entered medicines achieved a high-confidence reference match. This is NOT a negative safety finding—identification and interaction data are unavailable here and must be checked with a licensed pharmacist.';
    interactionMessage =
      'Zero medicines were assessed by the curated interaction engine. No interaction safety conclusion can be drawn.';
  } else if (unidentifiedCount > 0) {
    status = 'partial_coverage';
    message = `Identification is incomplete: ${unidentifiedCount} item(s) (${unidentifiedMeds.join(', ')}) did not match strictly and were NOT screened. Verify manually with a pharmacist.`;
    interactionMessage =
      ruleCoveredCount === 0 && partialRuleCoveredCount === 0
        ? `0 of ${totalChecked} medicine(s) are covered by the curated ${CURATED_RULE_SET_INFO.interactionRules}-rule interaction engine. No interaction screening could be performed.`
        : `${ruleCoveredCount} of ${totalChecked} medicine(s) are fully covered${
            partialRuleCoveredCount > 0 ? ` and ${partialRuleCoveredCount} partially covered (${partialRuleCoveredMeds.join(', ')})` : ''
          } by the curated ${CURATED_RULE_SET_INFO.interactionRules}-rule interaction engine. Incomplete/unassessed: ${ruleUncoveredMeds.join(', ')}.`;
  } else if (ruleUncoveredCount > 0) {
    status = 'limited_interaction_coverage';
    message = `All ${totalChecked} product(s) were identified by name (${ingredientsIdentifiedCount} of ${totalChecked} with all active ingredients verified), BUT ${ruleUncoveredCount} item(s) (${ruleUncoveredMeds.join(', ')}) are NOT fully covered by MediGuard AI's ${CURATED_RULE_SET_INFO.curatedDrugs}-drug / ${CURATED_RULE_SET_INFO.interactionRules}-rule curated interaction engine.`;
    interactionMessage =
      partialRuleCoveredCount > 0
        ? `Interaction screening is partial: ${partialRuleCoveredMeds.join(', ')} contain companion active ingredient(s) outside the curated registry (only curated ingredients were screened). ${ruleCoveredCount} of ${totalChecked} medicine(s) have full curated rule coverage. Consult a licensed pharmacist.`
        : `Interaction screening is incomplete: ${ruleUncoveredMeds.join(', ')} could NOT be fully checked for drug-drug interactions here. Do NOT assume these combinations are safe—consult a licensed pharmacist.`;
  }

  return {
    totalChecked,
    verifiedCount: identifiedCount,
    unverifiedCount: unidentifiedCount,
    unverifiedMeds: unidentifiedMeds,
    identifiedCount,
    unidentifiedCount,
    unidentifiedMeds,
    identificationStatus,
    ingredientsIdentifiedCount,
    ingredientsUnidentifiedCount,
    ingredientsUnidentifiedMeds,
    ingredientIdentificationStatus,
    partialRuleCoveredCount,
    partialRuleCoveredMeds,
    ruleCoveredCount,
    ruleUncoveredCount,
    ruleUncoveredMeds,
    interactionCoverageStatus,
    ruleSetSize: { ...CURATED_RULE_SET_INFO },
    status,
    message,
    interactionMessage,
  };
}

