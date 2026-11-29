import {itemChargeIdentity,itemChargeRule} from './automation/itemChargeDebitSource';
import {limitedSourceIdentity,limitedSourceRule} from './automation/limitedSourceUseSource';
import {reviewedAlertIdentity} from './automation/reviewedAlertSource';
import {editionAllows,type Character,type Entry} from './characterSchema';
export * from './characterSchema';

/** Saved sources keep their declared mechanics when the card edition changes.
 * Availability, dependencies and explicit opt-outs still govern their effects. */
export function selectionEffectsAllowed(c: Character, e: Entry): boolean {
  if(limitedSourceIdentity(e)&&!limitedSourceRule(e))return false;
  if(itemChargeIdentity(e)&&!itemChargeRule(e))return false;
  // A known Alert identity cannot impersonate a class/race/other executor,
  // even through a retained exception. Genuine feat availability is unchanged.
  if(e.kind!=='feat'&&reviewedAlertIdentity(e))return false;
  if (c.profile.disabledEntries?.includes(e.id)) return false;
  if (c.profile.exceptions[e.id]?.trim()) return true;
  // Unmapped external card records have no publisher source to enable. Keep
  // their manually supplied values until the player replaces the snapshot.
  if (e.source === 'IMPORTED' && e.packId === 'imported') return true;
  if(e.source==='CUSTOM'&&e.raw._custom&&!e.raw._workbenchCustom)return e.kind!=='feat'||c.profile.optional.feats;
  return c.profile.enabledSources.includes(e.source) && (e.kind !== 'feat' || c.profile.optional.feats) && (e.dependencies || []).every(id => c.profile.enabledSources.includes(id));
}
/** New catalog selections still follow the card's edition filter. */
export function selectionAllowed(c: Character, e: Entry): boolean {
  return selectionEffectsAllowed(c,e) && (!!c.profile.exceptions[e.id]?.trim() || e.source==='IMPORTED'&&e.packId==='imported' || e.source==='CUSTOM'&&e.raw._custom&&!e.raw._workbenchCustom || editionAllows(e,c.edition,c.profile.optional.legacy));
}
