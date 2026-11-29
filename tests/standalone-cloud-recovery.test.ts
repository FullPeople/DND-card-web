import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { newCharacter } from '../src/core/model';
import { saveWorkspace, saveCloudBinding, stageCloudDraft, loadWorkspace } from '../src/platform/storage';

describe('Batch 2: stageCloudDraft deduplication against bound local characters', () => {
  it('reuses the existing local character ID instead of creating a duplicate cloud:* tab when already bound', async () => {
    const local = newCharacter('2024');
    local.name = '艾莉亚';
    await saveWorkspace({
      schemaVersion: 1,
      characters: [local],
      activeId: local.id,
      packs: [],
    });
    await saveCloudBinding(local.id, { accountId: 'acc-alpha', cloudId: 'JVGCGQ', revision: 1 });

    const stagedId = await stageCloudDraft(local, { accountId: 'acc-alpha', cloudId: 'JVGCGQ', revision: 1 });
    expect(stagedId).toBe(local.id);

    const workspace = await loadWorkspace();
    expect(workspace?.characters).toHaveLength(1);
    expect(workspace?.characters[0].id).toBe(local.id);
  });
});
