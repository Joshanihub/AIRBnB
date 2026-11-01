import { defineConfig } from '@prisma/client/config';

export default defineConfig({
  migrate: {
    url: process.env.DIRECT_URL,
  },
});
