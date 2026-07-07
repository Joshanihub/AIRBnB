import { test, expect } from '@playwright/test';

test.describe('Search Bar Verification', () => {
  const URL = 'http://localhost:3000'; // Make sure the dev server is running on 3000

  test('Desktop layout at 1440px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    // Give it a moment for animations
    await page.waitForTimeout(1000);
    
    // Screenshot at 1440px
    await page.screenshot({ path: 'C:/Users/amani/.gemini/antigravity-ide/brain/c7c27200-2ad2-481b-8649-88b93b74b195/desktop-1440px.png' });

    // Open Date Picker
    await page.click('text=Any week');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'C:/Users/amani/.gemini/antigravity-ide/brain/c7c27200-2ad2-481b-8649-88b93b74b195/desktop-datepicker.png' });

    // Close Date Picker by clicking outside or switching mode
    await page.mouse.click(0, 0);
    await page.waitForTimeout(300);

    // Open Guest Picker
    await page.click('text=Add guests');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'C:/Users/amani/.gemini/antigravity-ide/brain/c7c27200-2ad2-481b-8649-88b93b74b195/desktop-guestpicker.png' });

    // Switch to AI Mode
    await page.locator('button[title="Switch to AI Search"]').click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'C:/Users/amani/.gemini/antigravity-ide/brain/c7c27200-2ad2-481b-8649-88b93b74b195/desktop-aimode.png' });
  });

  test('Tablet layout at 768px', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto(URL);
    await page.waitForTimeout(1000);

    // Check for compact trigger instead of full search bar
    await page.screenshot({ path: 'C:/Users/amani/.gemini/antigravity-ide/brain/c7c27200-2ad2-481b-8649-88b93b74b195/tablet-768px.png' });
  });

  test('Mobile layout at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(URL);
    await page.waitForTimeout(1000);

    // Screenshot at 375px
    await page.screenshot({ path: 'C:/Users/amani/.gemini/antigravity-ide/brain/c7c27200-2ad2-481b-8649-88b93b74b195/mobile-375px.png' });
  });
});
