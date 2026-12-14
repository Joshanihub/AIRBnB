import assert from 'node:assert/strict';
import test from 'node:test';
import { assertTestDatabaseUrl } from '../src/utils/test-database-guard.js';

test('allows only the explicitly allowlisted local test database', () => {
  assert.doesNotThrow(() =>
    assertTestDatabaseUrl('postgresql://test:test@localhost:5432/hearth_test', 'test'),
  );
  assert.doesNotThrow(() =>
    assertTestDatabaseUrl('postgres://test:test@[::1]:5432/hearth_test?sslmode=disable', 'test'),
  );
});

test('rejects missing, malformed, remote, or non-allowlisted database configurations', () => {
  const invalidConfigurations: Array<[string | undefined, string | undefined]> = [
    [undefined, 'test'],
    ['not a connection URL', 'test'],
    ['postgresql://test:test@localhost:5432/neondb', 'test'],
    ['postgresql://test:test@db.example.com:5432/hearth_test', 'test'],
    ['postgresql://test:test@localhost:5432/hearth_test?host=db.example.com', 'test'],
    ['postgresql://test:test@localhost:5432/hearth_test', 'production'],
  ];

  for (const [databaseUrl, nodeEnv] of invalidConfigurations) {
    assert.throws(() => assertTestDatabaseUrl(databaseUrl, nodeEnv));
  }

  assert.throws(() =>
    assertTestDatabaseUrl(
      'postgresql://test:test@localhost:5432/hearth_test',
      'test',
      'postgresql://test:test@db.example.com:5432/hearth_test',
    ),
  );
});
