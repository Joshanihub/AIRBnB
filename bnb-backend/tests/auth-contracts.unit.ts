import assert from 'node:assert/strict';
import test from 'node:test';
import { resetPasswordSchema } from '../src/middleware/validate.js';

test('password reset requires matching new and confirmation passwords', () => {
  assert.equal(
    resetPasswordSchema.safeParse({
      token: 'reset-token',
      newPassword: 'ValidPass123',
      confirmPassword: 'ValidPass123',
    }).success,
    true,
  );
  assert.equal(
    resetPasswordSchema.safeParse({
      token: 'reset-token',
      newPassword: 'ValidPass123',
    }).success,
    false,
  );
  assert.equal(
    resetPasswordSchema.safeParse({
      token: 'reset-token',
      newPassword: 'ValidPass123',
      confirmPassword: 'OtherPass123',
    }).success,
    false,
  );
});
