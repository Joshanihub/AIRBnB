const { test, expect } = require('@playwright/test');

test.describe('Full Business Flow E2E Tests', () => {
  test('should complete full flow: admin creates host → host adds property → client books → pays → dashboards update', async ({ page, context }) => {
    // Step 1: Admin login via hidden shortcut
    await page.goto('http://localhost:3000/');

    // Simulate Ctrl+Alt+4 to trigger hidden admin login
    await page.keyboard.press('Control+Alt+4');

    // Should show admin login modal
    await expect(page.locator('[data-testid="admin-login-modal"]')).toBeVisible();

    // Login as admin
    await page.fill('[data-testid="admin-email"]', 'admin@mira.com');
    await page.fill('[data-testid="admin-password"]', 'admin123');
    await page.click('[data-testid="admin-login-submit"]');

    // Should redirect to admin dashboard
    await expect(page).toHaveURL(/.*admin.*/);

    // Step 2: Admin creates a new host user
    await page.click('[data-testid="create-user-button"]');
    await page.selectOption('[data-testid="user-role"]', 'HOST');
    await page.fill('[data-testid="user-email"]', `host-e2e-${Date.now()}@example.com`);
    await page.fill('[data-testid="user-name"]', 'E2E Test Host');
    await page.fill('[data-testid="user-phone"]', '+254700000000');
    await page.click('[data-testid="save-user"]');

    // Should show success message
    await expect(page.locator('[data-testid="user-created"]')).toBeVisible();

    // Get the created user ID (assuming it's displayed or we can extract from URL)
    const userCreatedMessage = page.locator('[data-testid="user-created"]');
    const userId = await userCreatedMessage.getAttribute('data-user-id');

    // Step 3: Admin approves the host
    await page.click(`[data-testid="approve-host-${userId}"]`);
    await expect(page.locator(`[data-testid="host-approved-${userId}"]`)).toBeVisible();

    // Step 4: Host logs in and adds property
    // Open new tab for host
    const hostPage = await context.newPage();
    await hostPage.goto('http://localhost:3000/login');

    await hostPage.fill('[data-testid="email"]', `host-e2e-${Date.now()}@example.com`);
    await hostPage.fill('[data-testid="password"]', 'defaultpassword'); // Assuming default password set
    await hostPage.click('[data-testid="login-button"]');

    // Should redirect to host dashboard
    await expect(hostPage).toHaveURL(/.*host.*/);

    // Create property
    await hostPage.click('[data-testid="add-property"]');
    await hostPage.fill('[data-testid="property-title"]', 'E2E Test Beach Villa');
    await hostPage.fill('[data-testid="property-description"]', 'Beautiful beach villa for testing');
    await hostPage.fill('[data-testid="property-price"]', '150');
    await hostPage.selectOption('[data-testid="property-category"]', 'STAY');
    await hostPage.fill('[data-testid="property-capacity"]', '4');
    await hostPage.fill('[data-testid="property-location"]', 'Mombasa, Kenya');
    await hostPage.click('[data-testid="save-property"]');

    // Should show property created
    await expect(hostPage.locator('[data-testid="property-saved"]')).toBeVisible();

    // Publish property
    await hostPage.click('[data-testid="publish-property"]');
    await expect(hostPage.locator('[data-testid="property-published"]')).toBeVisible();

    // Step 5: Client searches and books
    const clientPage = await context.newPage();
    await clientPage.goto('http://localhost:3000/rooms');

    // Search for the property
    await clientPage.fill('[data-testid="search-location"]', 'Mombasa');
    await clientPage.fill('[data-testid="search-checkin"]', '2024-12-01');
    await clientPage.fill('[data-testid="search-checkout"]', '2024-12-03');
    await clientPage.fill('[data-testid="search-guests"]', '2');
    await clientPage.click('[data-testid="search-submit"]');

    // Should show search results
    await expect(clientPage.locator('[data-testid="search-results"]')).toBeVisible();

    // Click on the test property
    await clientPage.click('[data-testid="property-card"]:has-text("E2E Test Beach Villa")');

    // Should go to property details
    await expect(clientPage).toHaveURL(/.*rooms\/\d+.*/);

    // Book the property
    await clientPage.click('[data-testid="book-now"]');

    // Fill booking details
    await clientPage.fill('[data-testid="booking-guests"]', '2');
    await clientPage.fill('[data-testid="booking-special-requests"]', 'Late check-in please');
    await clientPage.click('[data-testid="confirm-booking"]');

    // Should go to payment
    await expect(clientPage).toHaveURL(/.*payment.*/);

    // Step 6: Client pays (simulate M-Pesa)
    await clientPage.fill('[data-testid="mpesa-phone"]', '+254711000000');
    await clientPage.click('[data-testid="pay-now"]');

    // Simulate payment callback (this would normally come from M-Pesa)
    // For E2E, we might need to mock or use a test endpoint
    await clientPage.waitForSelector('[data-testid="payment-success"]');

    // Should show booking confirmation
    await expect(clientPage.locator('[data-testid="booking-confirmed"]')).toBeVisible();

    // Step 7: Verify dashboards update
    // Check host dashboard
    await hostPage.reload();
    await expect(hostPage.locator('[data-testid="new-booking-notification"]')).toBeVisible();
    await expect(hostPage.locator('[data-testid="booking-list"]')).toContainText('E2E Test Beach Villa');

    // Check admin dashboard
    await page.reload();
    await expect(page.locator('[data-testid="revenue-updated"]')).toBeVisible();
    await expect(page.locator('[data-testid="bookings-count"]')).toHaveText(/.*1.*/); // Increased by 1

    // Check client bookings
    await clientPage.goto('http://localhost:3000/my-bookings');
    await expect(clientPage.locator('[data-testid="booking-item"]')).toContainText('E2E Test Beach Villa');
    await expect(clientPage.locator('[data-testid="booking-status"]')).toHaveText('confirmed');
  });

  test('should handle booking cancellation and refunds', async ({ page }) => {
    // Login as client with existing booking
    await page.goto('http://localhost:3000/login');
    await page.fill('[data-testid="email"]', 'client-with-booking@example.com');
    await page.fill('[data-testid="password"]', 'password');
    await page.click('[data-testid="login-button"]');

    // Go to bookings
    await page.goto('http://localhost:3000/my-bookings');

    // Cancel booking
    await page.click('[data-testid="cancel-booking"]');
    await page.fill('[data-testid="cancellation-reason"]', 'Change of plans');
    await page.click('[data-testid="confirm-cancellation"]');

    // Should show cancellation confirmation
    await expect(page.locator('[data-testid="cancellation-confirmed"]')).toBeVisible();

    // Should show refund initiated
    await expect(page.locator('[data-testid="refund-status"]')).toHaveText('processing');
  });

  test('should verify real-time notifications', async ({ page, context }) => {
    // Login as host
    await page.goto('http://localhost:3000/login');
    await page.fill('[data-testid="email"]', 'host@example.com');
    await page.fill('[data-testid="password"]', 'password');
    await page.click('[data-testid="login-button"]');

    // Open chat in new tab
    const chatPage = await context.newPage();
    await chatPage.goto('http://localhost:3000/chat');

    // Client sends message (simulate via API or another tab)
    const clientPage = await context.newPage();
    await clientPage.goto('http://localhost:3000/login');
    await clientPage.fill('[data-testid="email"]', 'client@example.com');
    await clientPage.fill('[data-testid="password"]', 'password');
    await clientPage.click('[data-testid="login-button"]');

    await clientPage.goto('http://localhost:3000/chat');
    await clientPage.fill('[data-testid="message-input"]', 'Hello, interested in your property');
    await clientPage.click('[data-testid="send-message"]');

    // Host should receive real-time notification
    await expect(page.locator('[data-testid="notification-badge"]')).toBeVisible();
    await expect(chatPage.locator('[data-testid="new-message"]')).toBeVisible();
  });
});
