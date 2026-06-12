import { test, expect } from '@playwright/test';

test.describe('Transaction Script Pattern', () => {
  test('database display updates after item update', async ({ page }) => {
    await page.goto('http://localhost:5173/transaction-script');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Verify the database table shows initial seeded data
    const dbTable = page.locator('table');
    await expect(dbTable).toBeVisible();
    await expect(dbTable.locator('tbody tr:has-text("item-1") td:has-text("square")')).toBeVisible();
    await expect(dbTable.locator('tbody tr:has-text("item-1") td:has-text("cyan")')).toBeVisible();

    // Change values to circle / orange
    await page.locator('select >> nth=0').selectOption('item-1');
    await page.locator('select >> nth=1').selectOption('circle');
    await page.locator('select >> nth=2').selectOption('orange');

    // Click Update and step through all Next/End buttons
    await page.locator('button:has-text("Update Shape & Color")').click();
    for (let i = 0; i < 10; i++) {
      const nextBtn = page.locator('button:has-text("Next")');
      const endBtn = page.locator('button:has-text("End")');
      if (await nextBtn.isVisible().catch(() => false)) {
        await nextBtn.click();
        await page.waitForTimeout(300);
      } else if (await endBtn.isVisible().catch(() => false)) {
        await endBtn.click();
        await page.waitForTimeout(300);
        break;
      } else {
        break;
      }
    }

    await page.waitForTimeout(500);

    // After stepping through, item-1 should show circle / orange
    await expect(dbTable.locator('tbody tr:has-text("item-1") td:has-text("circle")')).toBeVisible({ timeout: 3000 });
    await expect(dbTable.locator('tbody tr:has-text("item-1") td:has-text("orange")')).toBeVisible({ timeout: 3000 });
  });
});
