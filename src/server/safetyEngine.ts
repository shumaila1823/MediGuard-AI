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
}

function cleanDrugName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|%)\b/gi, '')
    .replace(/\b(tab|tablet|tablets|cap|capsule|capsules|syrup|inj|injection|od|bd|tds|qid|prn|er|sr|xr|dr|hcl)\b/gi, '')
    .replace(/[^\w\s/+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findCuratedDrug(rawName: string): CuratedDrug | null {
  const cleaned = cleanDrugName(rawName);
  if (!cleaned) return null;

  for (const drug of CURATED_DRUGS) {
    if (cleaned === drug.genericName.toLowerCase()) return drug;
    if (drug.aliases.some((alias) => cleaned === alias || cleaned.includes(alias))) {
      return drug;
    }
  }
  return null;
}

function extractComboIngredients(rawName: string, curated: CuratedDrug | null): string[] {
  const lower = rawName.toLowerCase();
  for (const [comboName, ingredients] of Object.entries(COMBINATION_INGREDIENTS)) {
    if (lower.includes(comboName)) {
      return ingredients;
    }
  }
  if (curated) return curated.activeIngredients;
  return [cleanDrugName(rawName) || rawName.toLowerCase()];
}

export async function lookupRxNorm(name: string): Promise<{ rxCui: string; name: string } | null> {
  const cleaned = cleanDrugName(name);
  if (!cleaned || cleaned.length < 3) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=${encodeURIComponent(cleaned)}&maxEntries=1`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json() as {
      approximateGroup?: { candidate?: Array<{ rxcui?: string; name?: string; score?: string }> };
    };
    const cand = data.approximateGroup?.candidate?.[0];
    if (cand?.rxcui) {
      return { rxCui: cand.rxcui, name: cand.name ?? cleaned };
    }
    return null;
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
    const data = await res.json() as {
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
  const ingredients = extractComboIngredients(rawName, curated);

  if (curated) {
    return {
      rawName,
      normalizedName: curated.genericName,
      genericName: curated.genericName,
      brandName: curated.commonBrands.find((b) => rawName.toLowerCase().includes(b.toLowerCase())) || rawName,
      activeIngredients: ingredients,
      activeIngredientDisplay: ingredients.map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(' + '),
      rxCui: curated.rxCui,
      sourceRef: curated.sourceRef,
      sourceUrl: curated.sourceUrl,
      matchConfidence: 'confirmed',
    };
  }

  // Fallback to live RxNorm lookup when drug is not in curated core dataset
  const liveRx = await lookupRxNorm(rawName);
  if (liveRx) {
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
    };
  }

  return {
    rawName,
    normalizedName: rawName.trim(),
    genericName: '',
    brandName: rawName.trim(),
    activeIngredients: [cleanDrugName(rawName) || rawName.toLowerCase()],
    activeIngredientDisplay: 'Unverified — confirm with pharmacist',
    rxCui: '',
    sourceRef: 'No database match found',
    sourceUrl: '',
    matchConfidence: 'uncertain',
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
}

/**
 * Pure deterministic medication safety analyzer.
 * The LLM NEVER determines clinical safety, interaction severity, or duplicate status.
 */
export function runDeterministicSafetyChecks(meds: MedForAnalysis[]): DeterministicFlagDraft[] {
  const flags: DeterministicFlagDraft[] = [];

  // Map each medication to canonical active ingredient tokens
  const medIngredients = meds.map((med) => {
    const combo = extractComboIngredients(med.rawName, findCuratedDrug(med.rawName || med.genericName));
    const parsedFromField = med.activeIngredient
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
    };
  });

  // 1. Flag uncertain OCR entries explicitly (never silently assume unreadable names/doses)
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
        title: `Unmatched medication name: ${m.label}`,
        description:
          'This entry did not match a structured RxNorm/DailyMed record. Verify spelling or ask a pharmacist to review active ingredients.',
        involvedMeds: [m.label],
        evidenceSummary: 'No confirmed reference record returned from structured database.',
        sourceRef: 'RxNorm Lookup Verification',
        sourceUrl: '',
        isConfirmedEvidence: false,
      });
    }
  }

  // 2. Duplicate active ingredient detection across distinct medication rows
  const ingredientToMeds = new Map<string, Set<string>>();
  for (const m of medIngredients) {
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
        description: `More than one medication in this list contains ${displayIng}. Taking them together may unintentionally exceed safe daily limits.`,
        involvedMeds: involved,
        evidenceSummary: `Deterministic active-ingredient match across: ${involved.join(', ')}.`,
        sourceRef: 'Structured Active Ingredient Registry (RxNorm / DailyMed)',
        sourceUrl: `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(ingredient)}`,
        isConfirmedEvidence: true,
      });
    }
  }

  // 3. Pairwise deterministic drug-drug interaction rules
  const triggeredRuleKeys = new Set<string>();
  for (let i = 0; i < medIngredients.length; i++) {
    for (let j = i + 1; j < medIngredients.length; j++) {
      const a = medIngredients[i];
      const b = medIngredients[j];
      for (const rule of INTERACTION_RULES) {
        const matchDirect = a.tokens.includes(rule.ingredientA) && b.tokens.includes(rule.ingredientB);
        const matchReverse = a.tokens.includes(rule.ingredientB) && b.tokens.includes(rule.ingredientA);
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
  meds: Array<{ rawName: string; rxCui?: string; matchConfidence?: 'confirmed' | 'uncertain' }>,
) {
  const totalChecked = meds.length;
  const unverifiedMeds = meds
    .filter((m) => !m.rxCui || m.matchConfidence === 'uncertain')
    .map((m) => m.rawName);
  const verifiedCount = totalChecked - unverifiedMeds.length;
  const unverifiedCount = unverifiedMeds.length;

  let status: 'complete_coverage' | 'partial_coverage' | 'no_verified_data' = 'complete_coverage';
  let message =
    'All entered medicines matched structured reference records. Note: absence of a flagged rule does not replace pharmacist verification for allergies, lab values, or unlisted products.';

  if (totalChecked === 0 || verifiedCount === 0) {
    status = 'no_verified_data';
    message =
      'No verified database records matched the entered medicines. This is NOT a negative safety finding—interaction data is unavailable here and must be checked with a licensed pharmacist.';
  } else if (unverifiedCount > 0) {
    status = 'partial_coverage';
    message = `Coverage is incomplete: ${unverifiedCount} item(s) (${unverifiedMeds.join(', ')}) did not match a structured database record. Unmatched medicines could NOT be screened for interactions.`;
  }

  return {
    totalChecked,
    verifiedCount,
    unverifiedCount,
    unverifiedMeds,
    status,
    message,
  };
}

