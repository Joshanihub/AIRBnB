const ALLOWED_TEST_DATABASE_NAMES = new Set(['hearth_test']);
const ALLOWED_TEST_DATABASE_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);

export function assertTestDatabaseUrl(
  databaseUrl: string | undefined,
  nodeEnv: string | undefined,
  directUrl?: string,
): void {
  if (nodeEnv !== 'test') {
    throw new Error('Tests may run only when NODE_ENV is test.');
  }

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required for tests.');
  }

  const validateAllowedUrl = (value: string): string => {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(value);
    } catch {
      throw new Error('Database URLs must be valid PostgreSQL URLs.');
    }

    if (!['postgres:', 'postgresql:'].includes(parsedUrl.protocol)) {
      throw new Error('Test database URLs must use PostgreSQL.');
    }

    const hostname = parsedUrl.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    const databaseName = decodeURIComponent(parsedUrl.pathname.replace(/^\/+/, ''));
    const hasConnectionOverrides = ['host', 'hostaddr', 'service', 'dbname'].some((key) =>
      parsedUrl.searchParams.has(key),
    );

    if (
      !ALLOWED_TEST_DATABASE_HOSTS.has(hostname) ||
      !ALLOWED_TEST_DATABASE_NAMES.has(databaseName) ||
      hasConnectionOverrides
    ) {
      throw new Error(
        'Tests may connect only to the explicitly allowlisted local PostgreSQL database hearth_test.',
      );
    }

    return `${hostname}:${parsedUrl.port || '5432'}/${databaseName}`;
  };

  const databaseTarget = validateAllowedUrl(databaseUrl);
  if (directUrl && validateAllowedUrl(directUrl) !== databaseTarget) {
    throw new Error('DIRECT_URL must use the same allowlisted test database as DATABASE_URL.');
  }
}
