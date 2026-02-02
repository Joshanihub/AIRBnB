import IORedis from 'ioredis';

// Mock Redis for development when Redis is not available
const mockRedis = {
  get: () => Promise.resolve(null),
  set: () => Promise.resolve('OK'),
  del: () => Promise.resolve(1),
  exists: () => Promise.resolve(0),
  expire: () => Promise.resolve(1),
  flushall: () => Promise.resolve('OK'),
  quit: () => Promise.resolve('OK'),
  disconnect: () => Promise.resolve(),
  on: () => {},
  once: () => {},
  emit: () => {},
};

const shouldDisableRedis = process.env.DISABLE_REDIS === 'true';

export const connection = shouldDisableRedis
  ? (mockRedis as any)
  : new IORedis(process.env.REDIS_URL as string, { maxRetriesPerRequest: null });
