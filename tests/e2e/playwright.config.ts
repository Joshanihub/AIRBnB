/**
 * Mira Platform - Playwright Configuration
 * 
 * Comprehensive E2E testing configuration for Mira platform
 * Supports multiple browsers, devices, and environments
 */

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Test directory
  testDir: './tests/e2e',
  
  // Run tests in files in parallel
  fullyParallel: true,
  
  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,
  
  // Retry on CI only
  retries: process.env.CI ? 2 : 0,
  
  // Opt out of parallel tests on CI
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter to use
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['list'],
    // Add custom console reporter for CI
    process.env.CI ? ['dot'] : ['line']
  ],
  
  // Global settings
  use: {
    // Base URL to use in actions like `await page.goto('/')`
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:3000',
    
    // Collect trace when retrying the failed test
    trace: 'on-first-retry',
    
    // Take screenshot on failure
    screenshot: 'only-on-failure',
    
    // Record video on failure
    video: 'retain-on-failure',
    
    // Global timeout for each action
    actionTimeout: 10000,
    
    // Global timeout for navigation
    navigationTimeout: 30000,
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    
    // Test against mobile viewports
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
    
    // Test against tablet viewports
    {
      name: 'Tablet',
      use: { ...devices['iPad Pro'] },
    },
    
    // Test against dark mode
    {
      name: 'chromium-dark',
      use: { 
        ...devices['Desktop Chrome'],
        colorScheme: 'dark',
        reducedMotion: 'reduce',
      },
    },
    
    // Debug mode project
    {
      name: 'debug',
      testMatch: '**/*.debug.spec.ts',
      use: { 
        ...devices['Desktop Chrome'],
        headless: false,
        slowMo: 100,
      },
    },
  ],

  // Global setup and teardown
  globalSetup: require.resolve('./tests/e2e/global-setup.ts'),
  globalTeardown: require.resolve('./tests/e2e/global-teardown.ts'),
  
  // Test environment variables
  testTimeout: 60000,
  expect: {
    // Timeout for expect() assertions
    timeout: 10000,
  },
  
  // Folder for test artifacts such as screenshots, videos, traces
  outputDir: 'test-results/',
  
  // Web server configuration (if needed)
  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
  
  // Metadata for test organization
  metadata: {
    'Test Environment': process.env.NODE_ENV || 'development',
    'Base URL': process.env.E2E_BASE_URL || 'http://localhost:3000',
    'Browser': 'Playwright',
    'Test Suite': 'Mira Platform E2E',
  },
  
  // Global test configuration
  grep: process.env.E2E_GREP ? new RegExp(process.env.E2E_GREP) : undefined,
  grepInvert: process.env.E2E_GREP_INVERT ? new RegExp(process.env.E2E_GREP_INVERT) : undefined,
  
  // Maximum number of test failures
  maxFailures: process.env.CI ? 10 : undefined,
  
  // Update snapshots flag
  updateSnapshots: process.env.E2E_UPDATE_SNAPSHOTS === 'true' ? 'all' : 'missing',
});
