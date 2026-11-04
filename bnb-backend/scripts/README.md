# Database Seeding Scripts

## Test User Seeding

Create a test user seeding script based on your environment needs.

### Example Structure

```typescript
import { prisma } from '../src/services/prisma.service.js';
import bcrypt from 'bcrypt';

const TEST_PASSWORD = process.env.TEST_USER_PASSWORD || 'CHANGE_ME';

const TEST_USERS = [
  {
    email: 'your-test-email@example.com',
    name: 'Test User',
    role: 'CLIENT',
    password: TEST_PASSWORD
  },
  // Add more test users as needed
];

// Hash passwords and insert into database
```

### Configuration

- Use environment variables for passwords
- Use generic example.com email addresses
- Never commit actual credentials

### Running

```bash
export TEST_USER_PASSWORD="YourSecurePassword"
npx tsx scripts/your-seed-script.ts
```

## Security

**DO NOT commit scripts containing real email addresses, passwords, or domain names to version control.**
