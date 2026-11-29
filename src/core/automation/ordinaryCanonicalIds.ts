import ordinary from './ordinarySpellCastingEvidence.json' with { type: 'json' };

let cached: Set<string> | undefined;
/** Build the 65k canonical ID set once on first rule evaluation instead of multiple times during script parse. */
export function ordinaryCanonicalIds(): Set<string> {
  return (cached ??= new Set(ordinary.canonicalIds));
}
export function ordinaryEvidence() {
  return ordinary;
}
