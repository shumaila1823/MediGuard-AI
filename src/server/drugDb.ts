import { db } from '../db/index.ts';
import { drugReference } from '../db/schema.ts';
import { CURATED_DRUGS } from './safetyEngine.ts';
import type { DrugReferenceItem } from '../shared/types.ts';

let seededOnce = false;

export async function ensureDrugReferenceSeeded(): Promise<void> {
  if (seededOnce) return;
  try {
    for (const drug of CURATED_DRUGS) {
      await db
        .insert(drugReference)
        .values({
          rxCui: drug.rxCui,
          genericName: drug.genericName,
          drugClass: drug.drugClass,
          activeIngredients: drug.activeIngredients,
          commonBrands: drug.commonBrands,
          aliases: drug.aliases,
          sourceRef: drug.sourceRef,
          sourceUrl: drug.sourceUrl,
          summaryPurpose: drug.summaryPurpose,
          commonSideEffects: drug.commonSideEffects,
          precautions: drug.precautions,
          storage: drug.storage,
        })
        .onConflictDoNothing({ target: drugReference.rxCui });
    }
    seededOnce = true;
  } catch (err) {
    console.error('[drugReference seed failed]', err);
    throw err;
  }
}

export async function searchDrugReference(query?: string): Promise<DrugReferenceItem[]> {
  await ensureDrugReferenceSeeded();
  const rows = await db.select().from(drugReference);
  const q = (query || '').trim().toLowerCase();

  const mapped: DrugReferenceItem[] = rows.map((r) => ({
    rxCui: r.rxCui,
    genericName: r.genericName,
    drugClass: r.drugClass,
    activeIngredients: r.activeIngredients || [],
    commonBrands: r.commonBrands || [],
    sourceRef: r.sourceRef,
    sourceUrl: r.sourceUrl,
    summaryPurpose: r.summaryPurpose,
    commonSideEffects: r.commonSideEffects,
    precautions: r.precautions,
    storage: r.storage,
  }));

  if (!q) {
    return mapped.sort((a, b) => a.genericName.localeCompare(b.genericName));
  }

  return mapped
    .filter((item) => {
      const row = rows.find((r) => r.rxCui === item.rxCui);
      const aliases = row?.aliases || [];
      return (
        item.genericName.toLowerCase().includes(q) ||
        item.drugClass.toLowerCase().includes(q) ||
        item.rxCui.toLowerCase() === q ||
        item.activeIngredients.some((i) => i.toLowerCase().includes(q)) ||
        item.commonBrands.some((b) => b.toLowerCase().includes(q)) ||
        aliases.some((a) => a.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => a.genericName.localeCompare(b.genericName));
}
