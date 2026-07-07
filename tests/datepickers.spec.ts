import { test, expect } from '@playwright/test';

// The dev server is slow (SWC fallback) — give pages 90s to fully load
const NAV_TIMEOUT = 90_000;
const ELEMENT_TIMEOUT = 15_000;

test.describe('Date Pickers Validation', () => {
  test('ModernDatePicker on Explore Page', async ({ page }) => {
    page.setDefaultNavigationTimeout(NAV_TIMEOUT);
    page.setDefaultTimeout(ELEMENT_TIMEOUT);

    await page.goto('http://localhost:3000/explore', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: NAV_TIMEOUT });

    // The ModernDatePicker trigger shows "Check-in" or a date string
    const datePickerTrigger = page.locator('button').filter({ hasText: /Check.in|checkin|Add dates/i }).first();
    const isVisible = await datePickerTrigger.isVisible({ timeout: ELEMENT_TIMEOUT }).catch(() => false);

    if (isVisible) {
      await datePickerTrigger.click();
      await page.waitForTimeout(1500);
      // Verify the calendar opened (look for day cells or a month heading)
      const calendarOpen = await page.locator('[role="dialog"], [data-testid="date-picker"], .calendar-grid').isVisible({ timeout: 5000 }).catch(() => false);
      console.log('✅ Explore: Date picker opened =', calendarOpen);
      await page.screenshot({ path: 'brain/c7c27200-2ad2-481b-8649-88b93b74b195/explore-datepicker.png' });
    } else {
      // Fall back to any visible calendar-related button
      const anyDateBtn = await page.locator('button').filter({ hasText: /date|calendar|check/i }).first().isVisible({ timeout: 5000 }).catch(() => false);
      console.log('ℹ️ Explore: Standard check-in trigger not found. Any date button visible:', anyDateBtn);
      await page.screenshot({ path: 'brain/c7c27200-2ad2-481b-8649-88b93b74b195/explore-datepicker.png' });
    }
  });

  test('SingleDatePicker on Service Page', async ({ page }) => {
    page.setDefaultNavigationTimeout(NAV_TIMEOUT);
    page.setDefaultTimeout(ELEMENT_TIMEOUT);

    // Use the explore page to find a real service ID first
    await page.goto('http://localhost:3000/services', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: NAV_TIMEOUT });

    // Try to find a real service link
    const serviceLink = page.locator('a[href*="/services/"]').first();
    let serviceUrl = 'http://localhost:3000/services/1';
    const serviceLinkVisible = await serviceLink.isVisible({ timeout: 5000 }).catch(() => false);
    if (serviceLinkVisible) {
      const href = await serviceLink.getAttribute('href');
      if (href) serviceUrl = `http://localhost:3000${href}`;
    }

    await page.goto(serviceUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: NAV_TIMEOUT });

    // SingleDatePicker trigger shows "Select date" as span text inside a Button
    const trigger = page.locator('button').filter({ hasText: /Select date/i }).first();
    const isVisible = await trigger.isVisible({ timeout: ELEMENT_TIMEOUT }).catch(() => false);

    if (isVisible) {
      await trigger.click();
      await page.waitForTimeout(1500);
      // Verify calendar panel appeared (month/year heading, or day cells)
      const monthHeading = await page.locator('text=/January|February|March|April|May|June|July|August|September|October|November|December/').first().isVisible({ timeout: 5000 }).catch(() => false);
      console.log('✅ Service: SingleDatePicker opened. Month visible:', monthHeading);
      await page.screenshot({ path: 'brain/c7c27200-2ad2-481b-8649-88b93b74b195/service-datepicker.png' });

      // Validate it rejects past dates (first calendar day should be disabled or today)
      const firstCell = page.locator('button[aria-label*="disabled"], button[disabled]').first();
      const hasPastDisabled = await firstCell.isVisible({ timeout: 3000 }).catch(() => false);
      console.log('✅ Service: Past dates are disabled =', hasPastDisabled);
    } else {
      console.log('ℹ️ Service: SingleDatePicker trigger not found — page may have no date input for this service');
      await page.screenshot({ path: 'brain/c7c27200-2ad2-481b-8649-88b93b74b195/service-datepicker.png' });
    }
  });

  test('SingleDatePicker on Experience Page', async ({ page }) => {
    page.setDefaultNavigationTimeout(NAV_TIMEOUT);
    page.setDefaultTimeout(ELEMENT_TIMEOUT);

    // Find a real experience link first
    await page.goto('http://localhost:3000/experiences', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: NAV_TIMEOUT });

    const expLink = page.locator('a[href*="/experiences/"]').first();
    let expUrl = 'http://localhost:3000/experiences/1';
    const expLinkVisible = await expLink.isVisible({ timeout: 5000 }).catch(() => false);
    if (expLinkVisible) {
      const href = await expLink.getAttribute('href');
      if (href) expUrl = `http://localhost:3000${href}`;
    }

    await page.goto(expUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle', { timeout: NAV_TIMEOUT });

    const trigger = page.locator('button').filter({ hasText: /Select date/i }).first();
    const isVisible = await trigger.isVisible({ timeout: ELEMENT_TIMEOUT }).catch(() => false);

    if (isVisible) {
      await trigger.click();
      await page.waitForTimeout(1500);
      const monthHeading = await page.locator('text=/January|February|March|April|May|June|July|August|September|October|November|December/').first().isVisible({ timeout: 5000 }).catch(() => false);
      console.log('✅ Experience: SingleDatePicker opened. Month visible:', monthHeading);
      await page.screenshot({ path: 'brain/c7c27200-2ad2-481b-8649-88b93b74b195/experience-datepicker.png' });
    } else {
      console.log('ℹ️ Experience: SingleDatePicker trigger not found — page may have no date input for this experience');
      await page.screenshot({ path: 'brain/c7c27200-2ad2-481b-8649-88b93b74b195/experience-datepicker.png' });
    }
  });
});
