import type { Character, RulePack } from './characterSchema';

export const exportCharacter = (c: Character) => ({ format: 'dnd-card-web', version: 1, exportedAt: new Date().toISOString(), character: c });
export const exportCharacters = (characters: Character[]) => ({ format: 'dnd-card-web-collection', version: 1, exportedAt: new Date().toISOString(), characters });
export const exportRulePack = (pack: RulePack) => ({ ...pack, entries: pack.entries.map(e => ({ id: e.id.slice(pack.id.length + 1), kind: e.kind, name: e.name, english: e.english, entries: e.entries, raw: e.raw, effects: e.effects || [], choices: e.choices || [] })) });
