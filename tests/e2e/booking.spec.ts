/**
 * Mira Platform - E2E Booking Tests
 * 
 * Comprehensive test suite for booking flows including:
 * - Property search and discovery
 * - Booking creation and payment
 * - M-Pesa integration
 * - Booking management
 * - Reviews and ratings
 */

import { test, expect } from '@playwright/test';

// Test data
const TEST_USERS = {
  CLIENT: {
    email: 'client.dev@bnb.app',
    password: 'Client@12345'
  },
  HOST: {
    email: 'host.dev@bnb.app',
    password: 'Host@12345'
  }
};

const TEST_PROPERTY = {
  name: 'Cozy Apartment in Nairobi',
  price_per_night: 8000,
  capacity: 2
};

test.describe('Booking Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as client
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT.password);
    await page.click('[data-testid="login-button"]');
    await expect(page).toHaveURL(/.*\/dashboard/);
  });

  test('should search and book property successfully', async ({ page }) => {
    // Navigate to search
    await page.click('[data-testid="search-nav"]');
    await expect(page).toHaveURL(/.*\/search/);
    
    // Fill search criteria
    await page.fill('[data-testid="location-input"]', 'Nairobi');
    await page.fill('[data-testid="check-in-input"]', '2024-12-15');
    await page.fill('[data-testid="check-out-input"]', '2024-12-17');
    await page.fill('[data-testid="guests-input"]', '2');
    
    // Search
    await page.click('[data-testid="search-button"]');
    
    // Should show search results
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible();
    await expect(page.locator('[data-testid="property-card"]')).toHaveCount.greaterThan(0);
    
    // Click first property
    await page.click('[data-testid="property-card"]:first-child');
    
    // Should show property details
    await expect(page).toHaveURL(/.*\/property\/\d+/);
    await expect(page.locator('[data-testid="property-title"]')).toBeVisible();
    await expect(page.locator('[data-testid="property-price"]')).toBeVisible();
    
    // Click book now
    await page.click('[data-testid="book-now-button"]');
    
    // Should show booking form
    await expect(page.locator('[data-testid="booking-form"]')).toBeVisible();
    
    // Verify booking details
    await expect(page.locator('[data-testid="total-price"]')).toContainText('16,000');
    await expect(page.locator('[data-testid="booking-dates"]')).toContainText('Dec 15 - Dec 17');
    
    // Confirm booking
    await page.click('[data-testid="confirm-booking-button"]');
    
    // Should show payment options
    await expect(page.locator('[data-testid="payment-options"]')).toBeVisible();
    
    // Select M-Pesa payment
    await page.click('[data-testid="mpesa-payment-option"]');
    await page.fill('[data-testid="mpesa-phone"]', '+254711000001');
    await page.click('[data-testid="initiate-payment-button"]');
    
    // Should show M-Pesa STK push simulation
    await expect(page.locator('[data-testid="mpesa-stk-push"]')).toBeVisible();
    
    // Simulate successful payment (in test mode)
    await page.evaluate(() => {
      window.postMessage({ type: 'MPESA_SUCCESS', transactionId: 'TEST123456' }, '*');
    });
    
    // Should show booking confirmation
    await expect(page).toHaveURL(/.*\/booking\/\d+\/confirmation/);
    await expect(page.locator('[data-testid="booking-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="booking-reference"]')).toBeVisible();
  });

  test('should handle booking with unavailable dates', async ({ page }) => {
    // Navigate to property
    await page.goto('/property/1');
    
    // Try dates that are likely booked
    await page.fill('[data-testid="check-in-input"]', '2024-12-01');
    await page.fill('[data-testid="check-out-input"]', '2024-12-03');
    
    // Should show availability error
    await expect(page.locator('[data-testid="availability-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="book-now-button"]')).toBeDisabled();
  });

  test('should handle booking cancellation', async ({ page }) => {
    // Go to my trips
    await page.click('[data-testid="my-trips-nav"]');
    await expect(page).toHaveURL(/.*\/trips/);
    
    // Find active booking
    const bookingCard = page.locator('[data-testid="booking-card"]').first();
    await expect(bookingCard).toBeVisible();
    
    // Click cancel booking
    await bookingCard.locator('[data-testid="cancel-booking-button"]').click();
    
    // Should show cancellation confirmation
    await expect(page.locator('[data-testid="cancellation-modal"]')).toBeVisible();
    
    // Confirm cancellation
    await page.click('[data-testid="confirm-cancellation-button"]');
    
    // Should show cancellation success
    await expect(page.locator('[data-testid="cancellation-success"]')).toBeVisible();
    
    // Booking should be marked as cancelled
    await expect(bookingCard.locator('[data-testid="booking-status"]')).toContainText('Cancelled');
  });

  test('should handle booking modification', async ({ page }) => {
    // Go to my trips
    await page.click('[data-testid="my-trips-nav"]');
    
    // Find upcoming booking
    const bookingCard = page.locator('[data-testid="booking-card"][data-status="confirmed"]').first();
    await expect(bookingCard).toBeVisible();
    
    // Click modify booking
    await bookingCard.locator('[data-testid="modify-booking-button"]').click();
    
    // Should show modification form
    await expect(page.locator('[data-testid="modification-form"]')).toBeVisible();
    
    // Change dates
    await page.fill('[data-testid="new-check-in-input"]', '2024-12-20');
    await page.fill('[data-testid="new-check-out-input"]', '2024-12-22');
    
    // Submit modification
    await page.click('[data-testid="submit-modification-button"]');
    
    // Should show modification success
    await expect(page.locator('[data-testid="modification-success"]')).toBeVisible();
    
    // Verify updated dates
    await expect(bookingCard.locator('[data-testid="booking-dates"]')).toContainText('Dec 20 - Dec 22');
  });
});

test.describe('Payment Processing', () => {
  test.beforeEach(async ({ page }) => {
    // Login as client
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT.password);
    await page.click('[data-testid="login-button"]');
  });

  test('should process M-Pesa payment successfully', async ({ page }) => {
    // Start booking process
    await page.goto('/property/1');
    await page.click('[data-testid="book-now-button"]');
    await page.click('[data-testid="confirm-booking-button"]');
    
    // Select M-Pesa
    await page.click('[data-testid="mpesa-payment-option"]');
    await page.fill('[data-testid="mpesa-phone"]', '+254711000001');
    await page.click('[data-testid="initiate-payment-button"]');
    
    // Should initiate STK push
    await expect(page.locator('[data-testid="mpesa-stk-push"]')).toBeVisible();
    await expect(page.locator('[data-testid="stk-push-instruction"]')).toContainText('Enter M-Pesa PIN');
    
    // Simulate successful payment
    await page.waitForTimeout(2000); // Wait for STK push simulation
    await page.evaluate(() => {
      window.postMessage({ 
        type: 'MPESA_SUCCESS', 
        transactionId: 'TEST123456',
        amount: 16000,
        phone: '+254711000001'
      }, '*');
    });
    
    // Should confirm payment
    await expect(page).toHaveURL(/.*\/booking\/\d+\/confirmation/);
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="transaction-id"]')).toContainText('TEST123456');
  });

  test('should handle M-Pesa payment failure', async ({ page }) => {
    // Start booking process
    await page.goto('/property/1');
    await page.click('[data-testid="book-now-button"]');
    await page.click('[data-testid="confirm-booking-button"]');
    
    // Select M-Pesa
    await page.click('[data-testid="mpesa-payment-option"]');
    await page.fill('[data-testid="mpesa-phone"]', '+254711000001');
    await page.click('[data-testid="initiate-payment-button"]');
    
    // Simulate failed payment
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      window.postMessage({ 
        type: 'MPESA_FAILED', 
        errorCode: 'INSUFFICIENT_FUNDS',
        errorMessage: 'Insufficient funds in M-Pesa account'
      }, '*');
    });
    
    // Should show payment error
    await expect(page.locator('[data-testid="payment-error"]')).BeVisible();
    await expect(page.locator('[data-testid="payment-error"]')).toContainText('Insufficient funds');
    
    // Should allow retry
    await expect(page.locator('[data-testid="retry-payment-button"]')).toBeVisible();
  });

  test('should process card payment successfully', async ({ page }) => {
    // Start booking process
    await page.goto('/property/1');
    await page.click('[data-testid="book-now-button"]');
    await page.click('[data-testid="confirm-booking-button"]');
    
    // Select card payment
    await page.click('[data-testid="card-payment-option"]');
    
    // Fill card details (test card)
    await page.fill('[data-testid="card-number"]', '4242424242424242');
    await page.fill('[data-testid="card-expiry"]', '12/25');
    await page.fill('[data-testid="card-cvc"]', '123');
    await page.fill('[data-testid="card-name"]', 'Test User');
    
    // Submit payment
    await page.click('[data-testid="pay-with-card-button"]');
    
    // Should process payment
    await expect(page).toHaveURL(/.*\/booking\/\d+\/confirmation/);
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible();
  });

  test('should handle payment timeout', async ({ page }) => {
    // Start booking process
    await page.goto('/property/1');
    await page.click('[data-testid="book-now-button"]');
    await page.click('[data-testid="confirm-booking-button"]');
    
    // Select M-Pesa
    await page.click('[data-testid="mpesa-payment-option"]');
    await page.fill('[data-testid="mpesa-phone"]', '+254711000001');
    await page.click('[data-testid="initiate-payment-button"]');
    
    // Wait for timeout (don't simulate success/failure)
    await page.waitForTimeout(30000);
    
    // Should show timeout error
    await expect(page.locator('[data-testid="payment-timeout"]')).toBeVisible();
    await expect(page.locator('[data-testid="retry-payment-button"]')).toBeVisible();
  });
});

test.describe('Host Booking Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login as host
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.HOST.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.HOST.password);
    await page.click('[data-testid="login-button"]');
  });

  test('should view and manage incoming bookings', async ({ page }) => {
    // Go to host dashboard
    await expect(page).toHaveURL(/.*\/host\/dashboard/);
    
    // View bookings tab
    await page.click('[data-testid="bookings-tab"]');
    
    // Should see booking requests
    await expect(page.locator('[data-testid="booking-request"]')).toHaveCount.greaterThan(0);
    
    // Accept first booking
    const bookingRequest = page.locator('[data-testid="booking-request"]:first-child');
    await bookingRequest.locator('[data-testid="accept-booking-button"]').click();
    
    // Should show confirmation modal
    await expect(page.locator('[data-testid="accept-booking-modal"]')).toBeVisible();
    
    // Confirm acceptance
    await page.click('[data-testid="confirm-accept-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="accept-success"]')).toBeVisible();
    
    // Booking should be marked as confirmed
    await expect(bookingRequest.locator('[data-testid="booking-status"]')).toContainText('Confirmed');
  });

  test('should reject booking with reason', async ({ page }) => {
    // Go to bookings tab
    await page.click('[data-testid="bookings-tab"]');
    
    // Reject first booking
    const bookingRequest = page.locator('[data-testid="booking-request"]:first-child');
    await bookingRequest.locator('[data-testid="reject-booking-button"]').click();
    
    // Should show rejection modal
    await expect(page.locator('[data-testid="reject-booking-modal"]')).toBeVisible();
    
    // Fill rejection reason
    await page.fill('[data-testid="rejection-reason"]', 'Property not available for these dates');
    
    // Confirm rejection
    await page.click('[data-testid="confirm-reject-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="reject-success"]')).BeVisible();
    
    // Booking should be marked as rejected
    await expect(bookingRequest.locator('[data-testid="booking-status"]')).toContainText('Rejected');
  });

  test('should communicate with guest', async ({ page }) => {
    // Go to bookings tab
    await page.click('[data-testid="bookings-tab"]');
    
    // Click on confirmed booking
    const confirmedBooking = page.locator('[data-testid="booking-request"][data-status="confirmed"]').first();
    await confirmedBooking.click();
    
    // Should show booking details
    await expect(page.locator('[data-testid="booking-details"]')).toBeVisible();
    
    // Click message guest
    await page.click('[data-testid="message-guest-button"]');
    
    // Should show messaging interface
    await expect(page.locator('[data-testid="message-interface"]')).BeVisible();
    
    // Send message
    await page.fill('[data-testid="message-input"]', 'Welcome to our property! Let us know if you need anything.');
    await page.click('[data-testid="send-message-button"]');
    
    // Should show message in conversation
    await expect(page.locator('[data-testid="message-sent"]')).toBeVisible();
    await expect(page.locator('[data-testid="message-content"]')).toContainText('Welcome to our property');
  });
});

test.describe('Reviews and Ratings', () => {
  test.beforeEach(async ({ page }) => {
    // Login as client
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', TEST_USERS.CLIENT.email);
    await page.fill('[data-testid="password-input"]', TEST_USERS.CLIENT.password);
    await page.click('[data-testid="login-button"]');
  });

  test('should leave review for completed stay', async ({ page }) => {
    // Go to my trips
    await page.click('[data-testid="my-trips-nav"]');
    
    // Find completed booking
    const completedBooking = page.locator('[data-testid="booking-card"][data-status="completed"]').first();
    await expect(completedBooking).toBeVisible();
    
    // Click leave review
    await completedBooking.locator('[data-testid="leave-review-button"]').click();
    
    // Should show review form
    await expect(page.locator('[data-testid="review-form"]')).toBeVisible();
    
    // Fill review
    await page.click('[data-testid="rating-star"][data-rating="5"]'); // 5 stars
    await page.fill('[data-testid="review-comment"]', 'Amazing place! Very clean and well-maintained. Host was very helpful.');
    
    // Submit review
    await page.click('[data-testid="submit-review-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="review-success"]')).toBeVisible();
    
    // Review should appear in booking
    await expect(completedBooking.locator('[data-testid="user-review"]')).toBeVisible();
    await expect(completedBooking.locator('[data-testid="review-rating"]')).toContainText('5.0');
  });

  test('should edit existing review', async ({ page }) => {
    // Go to my trips
    await page.click('[data-testid="my-trips-nav"]');
    
    // Find booking with review
    const reviewedBooking = page.locator('[data-testid="booking-card"][data-has-review="true"]').first();
    await expect(reviewedBooking).toBeVisible();
    
    // Click edit review
    await reviewedBooking.locator('[data-testid="edit-review-button"]').click();
    
    // Should show edit review form
    await expect(page.locator('[data-testid="edit-review-form"]')).toBeVisible();
    
    // Update review
    await page.click('[data-testid="rating-star"][data-rating="4"]'); // Change to 4 stars
    await page.fill('[data-testid="review-comment"]', 'Great place, but check-in was a bit delayed.');
    
    // Submit changes
    await page.click('[data-testid="update-review-button"]');
    
    // Should show success message
    await expect(page.locator('[data-testid="review-update-success"]')).toBeVisible();
    
    // Review should be updated
    await expect(reviewedBooking.locator('[data-testid="review-rating"]')).toContainText('4.0');
  });

  test('should respond to host reply', async ({ page }) => {
    // Go to my trips
    await page.click('[data-testid="my-trips-nav"]');
    
    // Find booking with host reply
    const bookingWithReply = page.locator('[data-testid="booking-card"][data-has-host-reply="true"]').first();
    await expect(bookingWithReply).toBeVisible();
    
    // View booking details
    await bookingWithReply.click();
    
    // Should show host reply
    await expect(page.locator('[data-testid="host-reply"]')).toBeVisible();
    
    // Respond to host
    await page.click('[data-testid="reply-to-host-button"]');
    await page.fill('[data-testid="reply-input"]', 'Thank you for your response! We appreciate your hospitality.');
    await page.click('[data-testid="send-reply-button"]');
    
    // Should show reply success
    await expect(page.locator('[data-testid="reply-success"]')).toBeVisible();
    
    // Reply should appear in conversation
    await expect(page.locator('[data-testid="guest-reply"]')).toBeVisible();
  });
});
