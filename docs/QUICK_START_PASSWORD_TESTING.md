# Quick Start - Password Change System Testing

**Expected Time**: 30 minutes
**Difficulty**: Easy

---

## Prerequisites

- ✅ Application running locally (http://localhost:3000)
- ✅ Backend running (Express.js server)
- ✅ Supabase connected
- ✅ Test users seeded in database

---

## Test 1: Change Own Password (5 min)

### Steps:

1. **Open Login Page**
   - Go to http://localhost:3000/login

2. **Login with Test User**
   - Email: `client.test@bnb.app`
   - Password: `TestPassword123!`
   - Click "Login"

3. **Navigate to Security**
   - Look for profile icon (top right)
   - Or direct URL: http://localhost:3000/security

4. **Find Change Password Button**
   - Scroll to "Overview" tab
   - Find "Change Password" button (with Key icon)
   - Click it

5. **Fill Change Password Modal**
   - **Current Password**: `TestPassword123!`
   - **New Password**: `NewTest123!`
   - Watch the strength indicator (should show "strong")
   - **Confirm Password**: `NewTest123!`

6. **Submit & Verify**
   - Click "Change Password" button
   - See "Password changed successfully!" message
   - Browser redirects to `/login`
   - ✅ **Success**: You're logged out

7. **Login with New Password**
   - Email: `client.test@bnb.app`
   - Password: `NewTest123!` (the new one)
   - Click "Login"
   - ✅ **Success**: Logged in with new password

---

## Test 2: Password Strength Indicator (3 min)

### Steps:

1. **Go to Security Page**
   - http://localhost:3000/security

2. **Click "Change Password"**

3. **Test Password Strength**
   - Type each password and watch indicator:

| Password | Expected Result |
|----------|-----------------|
| `abc` | 🔴 Weak - "Min 8 characters" |
| `abcdefgh` | 🟠 Fair - "Uppercase, Number, Special" |
| `Abcdefgh` | 🟡 Good - "Number, Special" |
| `Abcdefgh1` | 🟡 Good - "Special char" |
| `Abcdefgh1!` | 🟢 Strong - All checks pass |

- ✅ **Success**: Indicator matches expected strength

---

## Test 3: Password Reset Email Flow (10 min)

### Steps:

1. **Logout**
   - Click profile icon → Logout
   - Or go to `/login`

2. **Go to Forgot Password**
   - Click "Forgot Password?" link on login page
   - Or direct: http://localhost:3000/forgot-password

3. **Request Reset Link**
   - Email: `client.test@bnb.app`
   - Click "Send Reset Link"
   - See: "Check Your Inbox" confirmation

4. **Check Email**
   - Open your email inbox
   - Look for email from Supabase: "Reset Password Link"
   - ⏱️ May take 10-30 seconds
   - If not found, check spam folder

5. **Click Reset Link in Email**
   - Click the link (should say "Reset Password")
   - Browser opens to `/reset-password?token=...`

6. **Set New Password**
   - New Password: `ResetTest123!`
   - Confirm: `ResetTest123!`
   - Click "Reset Password"
   - See success message

7. **Login with Reset Password**
   - Email: `client.test@bnb.app`
   - Password: `ResetTest123!`
   - Click "Login"
   - ✅ **Success**: Logged in

---

## Test 4: Admin Force Password Reset (5 min)

### Steps:

1. **Login as Admin**
   - Email: `admin.test@bnb.app`
   - Password: `TestPassword123!`

2. **Go to Admin Panel**
   - Click profile → Admin Panel
   - Or direct: http://localhost:3000/admin

3. **Go to User Management**
   - Click "User Management" in sidebar
   - Or direct: http://localhost:3000/admin/users

4. **Find User & Reset Password**
   - Search: `client.test@bnb.app`
   - Click row to select
   - Find "Reset Pass" button
   - Click it

5. **Confirm Reset**
   - Modal appears asking to confirm
   - Click "Reset Password"
   - See toast: "Password reset email sent"

6. **Verify Email Sent**
   - Check client.test@bnb.app email
   - See password reset email from Supabase

---

## Test 5: Form Validation (5 min)

### Steps:

1. **Go to Security**
   - http://localhost:3000/security

2. **Click "Change Password"**

3. **Test Validation Rules**

| Test | Action | Expected | Result |
|------|--------|----------|--------|
| Empty fields | Try to submit empty form | Button disabled | ✅ Works |
| Wrong current | Enter wrong old password | Error: "incorrect" | ✅ Works |
| Password mismatch | New: `Test123!` Confirm: `Test123?` | Red border, error text | ✅ Works |
| Same password | Current & New both `Test123!` | Error: "must be different" | ✅ Works |
| Weak password | New: `test123!` (no uppercase) | Strength: Fair | ✅ Works |

---

## Test 6: Error Handling (3 min)

### Steps:

1. **Test Network Error**
   - Open DevTools (F12)
   - Network tab
   - Change Password
   - See XHR request to `/api/v1/auth/change-password`
   - Response: `200 OK` with success message

2. **Test Invalid Current Password**
   - Current: `WrongPassword123!`
   - New: `NewPass123!`
   - Submit
   - See error: "Current password is incorrect"

3. **Test Rate Limiting** (Optional)
   - Try changing password 3 times rapidly
   - On 4th attempt:
   - Expected: Rate limit error (if configured)

---

## Checklist: All Tests Pass?

| Test | Status |
|------|--------|
| Change own password | ✅ |
| Password strength indicator | ✅ |
| Password reset email flow | ✅ |
| Admin force reset | ✅ |
| Form validation | ✅ |
| Error handling | ✅ |
| Session invalidation | ✅ |
| Can login with new password | ✅ |

---

## Troubleshooting

### "Modal won't open"
- ✅ **Solution**: Check browser console for errors
- Likely cause: API service not initialized

### "Email not received"
- ✅ **Solution**: Check spam folder
- ✅ **Solution**: Wait 30 seconds
- ✅ **Solution**: Check Supabase email configuration

### "Change password button doesn't work"
- ✅ **Solution**: Refresh page
- ✅ **Solution**: Check browser console for JavaScript errors
- ✅ **Solution**: Verify you're logged in

### "API returns 401"
- ✅ **Solution**: Make sure you're logged in
- ✅ **Solution**: Check authentication token in localStorage

### "Password strength shows 'weak' for good password"
- ✅ **Solution**: Ensure all 5 rules are met:
  - Min 8 characters
  - 1 uppercase letter
  - 1 lowercase letter
  - 1 number
  - 1 special character

---

## Expected Results Summary

| Feature | Should Work | Status |
|---------|------------|--------|
| Modal opens/closes | Yes | ✅ |
| Password fields toggle visibility | Yes | ✅ |
| Strength indicator updates real-time | Yes | ✅ |
| Form validates before submit | Yes | ✅ |
| Success message shows | Yes | ✅ |
| Auto-logout after change | Yes | ✅ |
| Can login with new password | Yes | ✅ |
| Reset email sent | Yes | ✅ |
| Admin can force reset | Yes | ✅ |

---

## Commands Reference

### Backend Logs
```bash
# If using npm
npm run dev

# If using yarn
yarn dev

# Watch logs for password change action
grep "PASSWORD_CHANGE" logs.txt
```

### Database Query (Check Audit Logs)
```sql
SELECT
  user_id,
  action,
  details,
  created_at
FROM audit_logs
WHERE action LIKE '%password%'
ORDER BY created_at DESC
LIMIT 10;
```

### Test User Credentials
```
Email: client.test@bnb.app
Password: TestPassword123! (original)
Role: CLIENT

Email: admin.test@bnb.app
Password: TestPassword123! (original)
Role: ADMIN
```

---

## Next Steps After Testing

1. ✅ If all tests pass → Ready for team testing
2. ✅ If issues found → Check troubleshooting section
3. ✅ Document any edge cases
4. ✅ Get stakeholder sign-off
5. ✅ Deploy to staging
6. ✅ Run final acceptance tests
7. ✅ Deploy to production

---

## Success Criteria

✅ All tests pass without errors
✅ Passwords are securely changed
✅ Users are logged out after change
✅ Reset emails are received
✅ Admin can reset user passwords
✅ Strength indicator provides real feedback
✅ No sensitive data in logs

---

**Happy Testing!** 🎉

For detailed documentation, see [PASSWORD_CHANGE_SYSTEM.md](PASSWORD_CHANGE_SYSTEM.md)
