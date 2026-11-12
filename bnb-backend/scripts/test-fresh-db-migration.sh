#!/bin/bash
# Test fresh database migration by copying files into container and running migration

# Copy migration files into container
docker cp prisma/migrations hearth-migration-test:/tmp/migrations
docker cp prisma/schema.prisma hearth-migration-test:/tmp/schema.prisma

# Apply migrations using psql directly
echo "Applying init migration..."
docker exec hearth-migration-test psql -U postgres -d hearth_test -f /tmp/migrations/20261101161407_init/migration.sql

echo "Applying complete schema migration..."
docker exec hearth-migration-test psql -U postgres -d hearth_test -f /tmp/migrations/20261110_complete_schema/migration.sql

# Check tables
echo "Checking created tables..."
docker exec hearth-migration-test psql -U postgres -d hearth_test -c '\dt'
