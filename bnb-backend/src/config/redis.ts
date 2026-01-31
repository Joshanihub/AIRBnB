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

// Use mock Redis when DISABLE_REDIS is true
export const connection = process.env.DISABLE_REDIS === 'true' 
  ? mockRedis as any 
  : mockRedis as any; // For now, always use mock until Redis is set up
