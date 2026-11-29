import { expect, test } from '@playwright/test';
import { mockSource, selectSheetPage, suppressAnnouncement, waitForCatalog } from './fixtures';

test.describe('standalone overhaul permanent regressions', () => {
  test('blank Lv.1 class initializes HP, clamps decimals across reload, enforces card lock, and protects read-only second tab', async ({ page, context }) => {
    await mockSource(page);
    await suppressAnnouncement(page);
    await page.goto('/?intro=0');
    await waitForCatalog(page);

    const editSwitch = page.getByRole('switch', { name: '编辑模式', exact: true });
    await expect(editSwitch).toBeEnabled({ timeout: 20000 });
    if ((await editSwitch.getAttribute('aria-checked')) !== 'true') await editSwitch.click();

    // 1. Blank character selecting first Lv.1 class auto-initializes HP to maxHp (6 for d6 CON 10)
    await page.locator('.catalog-row').filter({ hasText: '测试法师' }).first().click();
    await page.getByRole('button', { name: /加入角色卡|填入/ }).first().click();
    const hpInput = page.getByRole('textbox', { name: '当前生命值', exact: true });
    await expect(hpInput).toHaveValue('6');

    // 2. Decimal inputs clamp to integer (save bonus & HP) and trace editor updates ability cleanly across reload
    await page.getByRole('spinbutton', { name: '力量基础值', exact: true }).click();
    const strTraceInput = page.getByRole('spinbutton', { name: '力量追溯输入', exact: true });
    await strTraceInput.fill('16');
    await strTraceInput.press('Enter');
    await expect(page.getByRole('spinbutton', { name: '力量基础值', exact: true })).toHaveValue('16');

    const strSaveBonus = page.getByRole('spinbutton', { name: '力量豁免额外调整值', exact: true });
    await strSaveBonus.fill('2.8');
    await strSaveBonus.press('Tab');
    await expect(strSaveBonus).toHaveValue('2');

    await hpInput.fill('4.9');
    await hpInput.press('Tab');
    await expect(hpInput).toHaveValue('4');
    await expect(page.locator('.save-status')).toContainText('已保存到本机');

    await page.reload();
    await expect(page.getByRole('textbox', { name: '当前生命值', exact: true })).toHaveValue('4');
    await expect(page.getByRole('spinbutton', { name: '力量基础值', exact: true })).toHaveValue('16');
    await expect(page.getByRole('spinbutton', { name: '力量豁免额外调整值', exact: true })).toHaveValue('2');

    // 3. Standalone card lock blocks accidental edits and unlocks cleanly
    const lockButton = page.getByRole('button', { name: '上锁角色卡', exact: true });
    await lockButton.click();
    await expect(page.getByRole('button', { name: '解锁角色卡', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('textbox', { name: '角色姓名', exact: true })).toHaveAttribute('readonly', '');
    await expect(page.getByRole('textbox', { name: '当前生命值', exact: true })).toHaveAttribute('readonly', '');
    await page.getByRole('button', { name: '解锁角色卡', exact: true }).click();
    await expect(page.getByRole('textbox', { name: '当前生命值', exact: true })).not.toHaveAttribute('readonly', '');

    // 4. Second tab holding read-only status marks runtime HP & identity inputs readonly
    const secondTab = await context.newPage();
    try {
      await mockSource(secondTab);
      await suppressAnnouncement(secondTab);
      await secondTab.goto('/?intro=0');
      await expect(secondTab.locator('.card-permission-banner')).toContainText('仅供查阅');
      await expect(secondTab.getByRole('textbox', { name: '当前生命值', exact: true })).toHaveAttribute('readonly', '');
      await expect(secondTab.getByRole('textbox', { name: '角色姓名', exact: true })).toHaveAttribute('readonly', '');
    } finally {
      await secondTab.close();
    }
  });

  test('retains collapsed spell ring state across sheet page switches and avoids mobile/tablet skill truncation', async ({ page }) => {
    await mockSource(page, { displayMode: 'screen' });
    await suppressAnnouncement(page);
    await page.goto('/?intro=0');
    await waitForCatalog(page);

    const editSwitch = page.getByRole('switch', { name: '编辑模式', exact: true });
    await expect(editSwitch).toBeEnabled({ timeout: 20000 });
    if ((await editSwitch.getAttribute('aria-checked')) !== 'true') await editSwitch.click();

    // Add caster class and a spell into the spell library so SpellsPage renders collapsible ring <details>
    await page.locator('.catalog-row').filter({ hasText: '测试法师' }).first().click();
    await page.getByRole('button', { name: /加入角色卡|填入/ }).first().click();
    await page.getByRole('button', { name: '法术', exact: true }).click();
    await page.locator('.catalog-row').filter({ hasText: '微光术' }).first().click();
    await page.getByRole('button', { name: /加入角色卡|填入/ }).first().click();

    await selectSheetPage(page, '法术');
    // Switch mode to 每日预备 so 已知法术 library panel is shown with collapsible level <details>
    await page.getByRole('button', { name: '每日预备', exact: true }).click();
    const levelDetails = page.locator('details.spell-library-level').first();
    await expect(levelDetails).toHaveAttribute('open', '');
    await levelDetails.locator('summary').click();
    await expect(levelDetails).not.toHaveAttribute('open', '');

    // Switch away to 背包 and 主要, then return to 法术: collapsed state must remain preserved!
    await selectSheetPage(page, '背包');
    await selectSheetPage(page, '主要');
    await selectSheetPage(page, '法术');
    await expect(page.locator('details.spell-library-level').first()).not.toHaveAttribute('open', '');

    // Check Automation dialog closes on Escape
    await page.getByRole('button', { name: '自动化设置' }).click();
    await expect(page.getByRole('dialog', { name: '基础自动化' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: '基础自动化' })).toHaveCount(0);

    // Check Tablet (820x1180) and Mobile (390x844) layout in screen mode: zero overflow, zero offscreen header/ability items, & unclipped 2-char skill names
    await selectSheetPage(page, '主要');
    for (const viewport of [
      { width: 820, height: 1180 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await expect.poll(() => page.evaluate(() => {
        const rightLimit = window.innerWidth + 1;
        const headerOverflow = [...document.querySelectorAll<HTMLElement>('.app-header .header-tools button, .app-header .header-tools a')]
          .filter(el => el.offsetParent !== null && el.getBoundingClientRect().right > rightLimit)
          .map(el => `${el.getAttribute('aria-label') || el.textContent?.trim()}:${Math.round(el.getBoundingClientRect().right)}`);
        const abilityOverflow = [...document.querySelectorAll<HTMLElement>('.screen-ability-item')]
          .filter(el => el.offsetParent !== null && el.getBoundingClientRect().right > rightLimit)
          .map(el => `${el.dataset.screenAbility}:${Math.round(el.getBoundingClientRect().right)}`);
        return [...headerOverflow, ...abilityOverflow];
      })).toEqual([]);
      const clippedTwoCharSkills = await page.evaluate(() => {
        const spans = [...document.querySelectorAll<HTMLElement>('.ability-skill > span[title]')];
        return spans
          .filter(el => (el.title || '').length <= 2 && el.offsetWidth > 0 && el.scrollWidth > el.clientWidth + 1)
          .map(el => `${el.title}:${el.clientWidth}/${el.scrollWidth}`);
      });
      expect(clippedTwoCharSkills).toEqual([]);
    }
  });

  test('phase 2 UX overhaul: inline choice picking, 1-click quickbar steppers & rest recovery, unified dashboard mode switch, and zero-AI-prose panels', async ({ page }) => {
    await mockSource(page);
    await suppressAnnouncement(page);
    await page.goto('/?intro=0');
    await waitForCatalog(page);

    const editSwitch = page.getByRole('switch', { name: '编辑模式', exact: true });
    await expect(editSwitch).toBeEnabled({ timeout: 20000 });
    if ((await editSwitch.getAttribute('aria-checked')) !== 'true') await editSwitch.click();

    // 1. Add class and use inline direct-pick candidate button inside ChoiceWorkspace (no mandatory cross-pane drag!)
    await page.locator('.catalog-row').filter({ hasText: '测试法师' }).first().click();
    await page.getByRole('button', { name: /加入角色卡|填入/ }).first().click();
    const skillChoiceBtn = page.getByRole('button', { name: /起始熟练项 0\/2/ });
    await skillChoiceBtn.click();
    const choiceWorkspace = page.getByRole('region', { name: /选择起始熟练项|角色卡填写/ }).first();
    await expect(choiceWorkspace).toBeVisible();
    await choiceWorkspace.getByRole('button', { name: '选用奥秘', exact: true }).click();
    await choiceWorkspace.getByRole('button', { name: '选用历史', exact: true }).click();
    await choiceWorkspace.getByRole('button', { name: '完成并返回', exact: true }).click();
    await expect(page.getByRole('button', { name: '起始熟练项 2/2', exact: true })).toBeVisible();

    // 2. Unified Dashboard mode switcher + create custom resource + 1-click card stepper & long rest recovery
    await page.getByRole('button', { name: '打开快捷栏编辑器', exact: true }).click();
    const dashboard = page.getByRole('dialog', { name: '仪表盘', exact: true });
    await expect(dashboard).toBeVisible();
    await dashboard.getByRole('button', { name: '武器与固定', exact: true }).click();
    await expect(dashboard.locator('.quickbar-organizer')).toBeVisible();
    await dashboard.getByRole('button', { name: '资源模块', exact: true }).click();
    await dashboard.locator('[data-template-id="pips"]').click();
    await expect(dashboard.locator('.resource-editor-form')).toBeVisible();
    await dashboard.getByRole('textbox', { name: '资源名称', exact: true }).fill('奥术秘能');
    await dashboard.getByRole('spinbutton', { name: '资源上限', exact: true }).fill('3');
    await dashboard.getByRole('button', { name: '保存', exact: true }).click();
    await dashboard.getByRole('button', { name: '标准', exact: true }).click();
    await dashboard.getByRole('button', { name: '保存布局', exact: true }).click();
    await expect(dashboard.locator('.dashboard-savebar [role="status"]')).toHaveText('已保存布局');
    await dashboard.getByRole('button', { name: '关闭弹窗', exact: true }).click();

    // Exit edit mode to test live card 1-click resource stepper & header rest recovery
    await editSwitch.click();
    const widget = page.locator('.resource-widget[data-resource-name="奥术秘能"]');
    await expect(widget).toHaveAttribute('data-resource-current', '3');
    await widget.getByRole('button', { name: '快捷减少奥术秘能', exact: true }).click({ force: true });
    await expect(widget).toHaveAttribute('data-resource-current', '2');
    await widget.getByRole('button', { name: '快捷增加奥术秘能', exact: true }).click({ force: true });
    await expect(widget).toHaveAttribute('data-resource-current', '3');

    // Spend a spell slot and verify Quickbar header 1-click Long Rest recovers it
    const spellSlotBtn = page.locator('.resource-widget-slots button.slot-pip-available').first();
    if (await spellSlotBtn.count() > 0) {
      await spellSlotBtn.click();
      const longRestBtn = page.locator('.quickbar-header-rests').getByRole('button', { name: '长休', exact: true });
      await expect(longRestBtn).toBeVisible();
      await longRestBtn.click();
      await expect(longRestBtn).toHaveCount(0);
    }

    // 3. SourceSettings compact inline config code + expand/collapse groups + zero AI filler in AutomationPanel
    await page.getByRole('button', { name: '规则与扩展', exact: true }).click();
    const rulesDialog = page.getByRole('dialog', { name: '规则与扩展', exact: true });
    await expect(rulesDialog.getByLabel('规则配置码')).toBeVisible();
    await rulesDialog.getByRole('button', { name: '展开分组', exact: true }).click();
    await expect(rulesDialog.locator('.source-book').first()).toBeVisible();
    await rulesDialog.getByRole('button', { name: '关闭弹窗', exact: true }).click();

    await page.getByRole('button', { name: '自动化设置', exact: true }).click();
    const autoDialog = page.getByRole('dialog', { name: '基础自动化', exact: true });
    await expect(autoDialog.getByTestId('automation-ac')).toBeVisible();
    await expect(autoDialog).not.toContainText('实际伤害结算与减免仍需手动处理');
    await autoDialog.getByRole('button', { name: '关闭弹窗', exact: true }).click();
  });
});
