const { test, expect } = require('@playwright/test');

test.describe('Subscription Flow E2E Tests', () => {
  test('should complete full subscription flow from signup to property creation', async ({ page }) => {
    // Navigate to signup page
    await page.goto('http://localhost:3000/register');

    // Fill registration form
    await page.fill('[data-testid="email"]', 'test-e2e@example.com');
    await page.fill('[data-testid="password"]', 'TestPassword123!');
    await page.fill('[data-testid="name"]', 'Test User E2E');
    await page.click('[data-testid="register-button"]');

    // Should redirect to subscription selection
    await expect(page).toHaveURL(/.*subscription.*/);

    // Select a plan
    await page.click('[data-testid="plan-basic"]');
    await page.click('[data-testid="subscribe-button"]');

    // Should start trial
    await expect(page.locator('[data-testid="trial-banner"]')).toBeVisible();

    // Navigate to host dashboard
    await page.goto('http://localhost:3000/host');

    // Try to create property
    await page.click('[data-testid="create-property"]');

    // Fill property form
    await page.fill('[data-testid="property-name"]', 'E2E Test Property');
    await page.fill('[data-testid="property-description"]', 'Test property for E2E');
    await page.fill('[data-testid="price-per-night"]', '100');
    await page.selectOption('[data-testid="capacity"]', '2');
    await page.click('[data-testid="save-property"]');

    // Should succeed
    await expect(page.locator('[data-testid="property-created"]')).toBeVisible();

    // Try to create second property (should be blocked by limit)
    await page.click('[data-testid="create-property"]');
    await page.fill('[data-testid="property-name"]', 'E2E Test Property 2');
    await page.fill('[data-testid="property-description"]', 'Second test property');
    await page.fill('[data-testid="price-per-night"]', '150');
    await page.selectOption('[data-testid="capacity"]', '4');
    await page.click('[data-testid="save-property"]');

    // Should show upgrade prompt
    await expect(page.locator('[data-testid="upgrade-prompt"]')).toBeVisible();
  });

  test('should handle payment failure and grace period', async ({ page }) => {
    // Login as existing user with failed payment
    await page.goto('http://localhost:3000/login');
    await page.fill('[data-testid="email"]', 'failed-payment@example.com');
    await page.fill('[data-testid="password"]', 'password');
    await page.click('[data-testid="login-button"]');

    // Should see grace period warning
    await expect(page.locator('[data-testid="grace-period-warning"]')).toBeVisible();

    // Should still allow property creation during grace period
    await page.goto('http://localhost:3000/host');
    await page.click('[data-testid="create-property"]');

    // Fill property form
    await page.fill('[data-testid="property-name"]', 'Grace Period Property');
    await page.fill('[data-testid="property-description"]', 'Created during grace period');
    await page.fill('[data-testid="price-per-night"]', '120');
    await page.selectOption('[data-testid="capacity"]', '3');
    await page.click('[data-testid="save-property"]');

    // Should succeed
    await expect(page.locator('[data-testid="property-created"]')).toBeVisible();
  });

  test('should perform search with filters', async ({ page }) => {
    // Navigate to search page
    await page.goto('http://localhost:3000/search');

    // Apply filters
    await page.selectOption('[data-testid="category-filter"]', 'STAY');
    await page.fill('[data-testid="min-price"]', '50');
    await page.fill('[data-testid="max-price"]', '200');
    await page.fill('[data-testid="guests"]', '2');
    await page.fill('[data-testid="location"]', 'Nairobi');
    await page.click('[data-testid="search-button"]');

    // Should show filtered results
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible();

    // Results should match filters
    const results = page.locator('[data-testid="property-card"]');
    await expect(results).toHaveCountGreaterThan(0);

    // Check first result
    const firstResult = results.first();
    await expect(firstResult.locator('[data-testid="property-category"]')).toHaveText('STAY');
    await expect(firstResult.locator('[data-testid="property-price"]')).toBeInRange(50, 200);
  });

  test('should show search suggestions', async ({ page }) => {
    // Navigate to search page
    await page.goto('http://localhost:3000/search');

    // Type in search box
    await page.fill('[data-testid="search-input"]', 'beach');

    // Should show suggestions
    await expect(page.locator('[data-testid="search-suggestions"]')).toBeVisible();

    // Click on suggestion
    await page.click('[data-testid="suggestion-item"]:first-child');

    // Should perform search
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible();
  });
});
