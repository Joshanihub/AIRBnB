/**
 * Mira Platform - E2E Authentication Tests
 * 
 * Comprehensive test suite for authentication flows including:
 * - User registration and login
 * - OTP verification
 * - 2FA authentication
 * - Admin and gatekeeper access
 * - Role-based access control
 */

import { test, expect } from '@playwright/test';

// Test data
const TEST_USERS = {
  SUPER_ADMIN: {
    email: 'admin@bnb.app',
    password: 'Admin@12345',
    role: 'SUPER_ADMIN'
  },
  GATEKEEPER: {
    email: 'gatekeeper@bnb.app',
    password: 'Gatekeeper@12345',
    role: 'GATEKEEPER'
  },
  HOST_BASIC: {
    email: 'host.dev@bnb.app',
    password: 'Host@12345',
    role: 'HOST'
  },
  CLIENT_BASIC: {
    email: 'client.dev@bnb.app',
    password: 'Client@12345',
    role: 'CLIENT'
  }
};

const TEST_PHONE = '+254711000001';
const TEST_OTP = '123456';

test.describe('Authentication Flows', () => {
  test.beforeEach(async ({ page }) => {
    // Enable test mode
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.setItem('test_mode', 'true');
      localStorage.setItem('otp_mock_mode', 'true');
    });
  });

  test('should register new user with email and phone', async ({ page }) => {
    await page.goto('/register');
    
    // Fill registration form
    await page.fill('[data-testid="email-input"]', 'newuser@test.com');
    await page.fill('[data-testid="phone-input"]', '+254712345678');
    await page.fill('[data-testid="password-input"]', 'NewUser@12345');
    await page.fill('[data-testid="confirm-password-input"]', 'NewUser@12345');
    await page.fill('[data-testid="name-input"]', 'Test User');
    
    // Submit registration
    await page.click('[data-testid="register-button"]');
    
    // Should redirect to OTP verification
    await expect(page).toHaveURL(/.*\/verify-otp/);
    await expect(page.locator('[data-testid="otp-instruction"]')).toBeVisible();
    
    // Enter OTP
    await page.fill('[data-testid="otp-input"]', TEST_OTP);
    await page.click('[data-testid="verify-otp-button"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.locator('[data-testid="welcome-message"]')).toContainText('Test User');
  });

  test('should login existing user with email and password', async ({ page }) => {
    await page.goto('/login');
    
    // Fill login form
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT_BASIC.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT_BASIC.password);
    
    // Submit login
    await page.click('[data-testid="login-button"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
  });

  test('should handle phone OTP login', async ({ page }) => {
    await page.goto('/login');
    
    // Switch to phone login
    await page.click('[data-testid="phone-login-tab"]');
    
    // Fill phone number
    await page.fill('[data-testid="phone-input"]', TEST_PHONE);
    await page.click('[data-testid="send-otp-button"]');
    
    // Should show OTP input
    await expect(page.locator('[data-testid="otp-input"]')).toBeVisible();
    
    // Enter OTP
    await page.fill('[data-testid="otp-input"]', TEST_OTP);
    await page.click('[data-testid="verify-otp-button"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/.*\/dashboard/);
  });

  test('should handle invalid login credentials', async ({ page }) => {
    await page.goto('/login');
    
    // Fill invalid credentials
    await page.fill('[data-testid="email-input"]', 'invalid@test.com');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    
    // Submit login
    await page.click('[data-testid="login-button"]');
    
    // Should show error message
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Invalid credentials');
  });

  test('should handle OTP verification with wrong code', async ({ page }) => {
    await page.goto('/login');
    
    // Switch to phone login
    await page.click('[data-testid="phone-login-tab"]');
    await page.fill('[data-testid="phone-input"]', TEST_PHONE);
    await page.click('[data-testid="send-otp-button"]');
    
    // Enter wrong OTP
    await page.fill('[data-testid="otp-input"]', '999999');
    await page.click('[data-testid="verify-otp-button"]');
    
    // Should show error message
    await expect(page.locator('[data-testid="otp-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="otp-error"]')).toContainText('Invalid OTP');
  });

  test('should handle password reset flow', async ({ page }) => {
    await page.goto('/login');
    
    // Click forgot password
    await page.click('[data-testid="forgot-password-link"]');
    
    // Should redirect to password reset
    await expect(page).toHaveURL(/.*\/forgot-password/);
    
    // Fill email
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT_BASIC.email);
    await page.click('[data-testid="send-reset-link-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Reset link sent');
  });
});

test.describe('Admin Authentication', () => {
  test('should access super admin with gatekeeper authentication', async ({ page }) => {
    // First access gatekeeper
    await page.goto('/admin/gatekeeper/login');
    
    // Fill gatekeeper credentials
    await page.fill('[data-testid="gatekeeper-username"]', 'gatekeeper');
    await page.fill('[data-testid="gatekeeper-password"]', 'Gatekeeper@12345');
    await page.click('[data-testid="gatekeeper-login-button"]');
    
    // Should redirect to super admin login
    await expect(page).toHaveURL(/.*\/admin\/login/);
    
    // Fill super admin credentials
    await page.fill('[data-testid="admin-email"]', TEST_USERS.SUPER_ADMIN.email);
    await page.fill('[data-testid="admin-password"]', TEST_USERS.SUPER_ADMIN.password);
    await page.click('[data-testid="admin-login-button"]');
    
    // Should show 2FA verification
    await expect(page.locator('[data-testid="2fa-input"]')).toBeVisible();
    
    // Mock 2FA (in test mode)
    await page.fill('[data-testid="2fa-input"]', '123456');
    await page.click('[data-testid="verify-2fa-button"]');
    
    // Should redirect to admin dashboard
    await expect(page).toHaveURL(/.*\/admin\/dashboard/);
    await expect(page.locator('[data-testid="admin-header"]')).toBeVisible();
  });

  test('should reject access without gatekeeper authentication', async ({ page }) => {
    // Try to access admin directly
    await page.goto('/admin/login');
    
    // Should redirect to gatekeeper
    await expect(page).toHaveURL(/.*\/admin\/gatekeeper\/login/);
    await expect(page.locator('[data-testid="gatekeeper-required"]')).toBeVisible();
  });

  test('should handle invalid gatekeeper credentials', async ({ page }) => {
    await page.goto('/admin/gatekeeper/login');
    
    // Fill invalid gatekeeper credentials
    await page.fill('[data-testid="gatekeeper-username"]', 'invalid');
    await page.fill('[data-testid="gatekeeper-password"]', 'wrong');
    await page.click('[data-testid="gatekeeper-login-button"]');
    
    // Should show error message
    await expect(page.locator('[data-testid="gatekeeper-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="gatekeeper-error"]')).toContainText('Invalid credentials');
  });
});

test.describe('Role-Based Access Control', () => {
  test('host should see host-specific features', async ({ page }) => {
    // Login as host
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.HOST_BASIC.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.HOST_BASIC.password);
    await page.click('[data-testid="login-button"]');
    
    // Should see host dashboard
    await expect(page).toHaveURL(/.*\/host\/dashboard/);
    await expect(page.locator('[data-testid="host-menu"]')).toBeVisible();
    await expect(page.locator('[data-testid="my-properties"]')).toBeVisible();
    await expect(page.locator('[data-testid="add-property"]')).toBeVisible();
  });

  test('client should see client-specific features', async ({ page }) => {
    // Login as client
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT_BASIC.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT_BASIC.password);
    await page.click('[data-testid="login-button"]');
    
    // Should see client dashboard
    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.locator('[data-testid="search-properties"]')).toBeVisible();
    await expect(page.locator('[data-testid="my-trips"]')).toBeVisible();
    await expect(page.locator('[data-testid="saved-properties"]')).toBeVisible();
  });

  test('should prevent unauthorized access to admin areas', async ({ page }) => {
    // Login as client
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT_BASIC.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT_BASIC.password);
    await page.click('[data-testid="login-button"]');
    
    // Try to access admin area
    await page.goto('/admin/dashboard');
    
    // Should redirect to unauthorized page
    await expect(page).toHaveURL(/.*\/unauthorized/);
    await expect(page.locator('[data-testid="access-denied"]')).toBeVisible();
  });
});

test.describe('Session Management', () => {
  test('should maintain session across page refreshes', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT_BASIC.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT_BASIC.password);
    await page.click('[data-testid="login-button"]');
    
    // Should be logged in
    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    
    // Refresh page
    await page.reload();
    
    // Should still be logged in
    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
  });

  test('should logout properly', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT_BASIC.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT_BASIC.password);
    await page.click('[data-testid="login-button"]');
    
    // Logout
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*\/login/);
    
    // Try to access protected page
    await page.goto('/dashboard');
    
    // Should redirect back to login
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('should handle session timeout', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT_BASIC.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT_BASIC.password);
    await page.click('[data-testid="login-button"]');
    
    // Simulate session timeout by clearing storage
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    
    // Try to access protected page
    await page.goto('/dashboard');
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*\/login/);
  });
});

test.describe('Social Authentication', () => {
  test('should handle Google OAuth login', async ({ page }) => {
    await page.goto('/login');
    
    // Click Google login button
    await page.click('[data-testid="google-login-button"]');
    
    // In test environment, this should mock Google OAuth
    // For real E2E tests, you'd need to handle OAuth flow
    await expect(page.locator('[data-testid="oauth-loading"]')).toBeVisible();
    
    // Mock successful OAuth response
    await page.evaluate(() => {
      window.postMessage({ type: 'OAUTH_SUCCESS', user: { email: 'google@test.com' } }, '*');
    });
    
    // Should redirect to dashboard
    await expect(page).toHaveURL(/.*\/dashboard/);
  });
});

test.describe('Security Features', () => {
  test('should enforce rate limiting on login attempts', async ({ page }) => {
    await page.goto('/login');
    
    // Try multiple failed logins
    for (let i = 0; i < 6; i++) {
      await page.fill('[data-testid="email-input"]', 'invalid@test.com');
      await page.fill('[data-testid="password-input"]', 'wrongpassword');
      await page.click('[data-testid="login-button"]');
      await page.waitForTimeout(100);
    }
    
    // Should show rate limiting message
    await expect(page.locator('[data-testid="rate-limit-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="rate-limit-error"]')).toContainText('Too many attempts');
  });

  test('should validate password strength', async ({ page }) => {
    await page.goto('/register');
    
    // Try weak password
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'weak');
    await page.fill('[data-testid="confirm-password-input"]', 'weak');
    
    // Should show password strength error
    await expect(page.locator('[data-testid="password-strength-error"]')).toBeVisible();
    
    // Try strong password
    await page.fill('[data-testid="password-input"]', 'StrongPassword123!');
    await page.fill('[data-testid="confirm-password-input"]', 'StrongPassword123!');
    
    // Should clear error
    await expect(page.locator('[data-testid="password-strength-error"]')).not.toBeVisible();
  });
});
