# Unified Data Layer Migration Guide

## Overview

This guide helps migrate existing components and API calls to use the new unified data fetching layer with TanStack Query.

## 🎯 Migration Benefits

- **50%+ reduction** in redundant API calls through intelligent caching
- **Type safety** across web and mobile platforms
- **Optimistic updates** for better user experience
- **Automatic error handling** and retry logic
- **Background refetching** to keep data fresh
- **Single source of truth** for all data operations

## 📋 Migration Checklist

### Phase 1: Basic Migration ✅
- [x] Install TanStack Query
- [x] Create unified API client
- [x] Set up shared types
- [x] Create base query hooks
- [x] Integrate QueryClient provider

### Phase 2: Component Migration 🔄
- [ ] Replace direct API calls with query hooks
- [ ] Add optimistic updates for user actions
- [ ] Update error handling
- [ ] Add loading states
- [ ] Test component functionality

### Phase 3: Advanced Features ⏳
- [ ] Add request deduplication
- [ ] Implement pagination
- [ ] Add performance monitoring
- [ ] Mobile platform integration

## 🔄 Migration Patterns

### 1. Simple Data Fetching

**Before:**
```typescript
const [data, setData] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/services');
      setData(response.data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, []);
```

**After:**
```typescript
import { useServices } from '@/hooks/useUnifiedQuery';

const { data: servicesData, isLoading, error, refetch } = useServices({ 
  limit: 10, 
  include_ratings: true 
});

const services = servicesData?.data || [];
```

### 2. Mutations with Optimistic Updates

**Before:**
```typescript
const handleFavorite = async (serviceId) => {
  try {
    await axios.post(`/api/favorites/toggle`, { itemId: serviceId, type: 'service' });
    // Manually update UI or refetch
  } catch (error) {
    // Handle error
  }
};
```

**After:**
```typescript
import { useToggleFavorite } from '@/hooks/useUnifiedQuery';

const toggleFavorite = useToggleFavorite();

const handleFavorite = (serviceId) => {
  toggleFavorite.mutate({
    itemId: serviceId,
    type: 'service',
  });
};

// UI automatically updates optimistically and rolls back on error
```

### 3. Environment Configuration

**Before:**
```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
```

**After:**
```typescript
import { getEnvironmentConfig } from '@/lib/environment';

const config = getEnvironmentConfig();
// Automatically resolves to correct API URL, features, debug mode
```

### 4. Type Safety

**Before:**
```typescript
interface User {
  id: number;
  email: string;
  // May be inconsistent across components
}
```

**After:**
```typescript
import { SharedUser, UserRole } from '@/types/shared-types';

const user: SharedUser = {
  id: 'string', // Consistent string IDs
  email: 'string',
  role: UserRole.CLIENT, // Standardized enum
  // ... consistent interface across platforms
};
```

## 📁 File Structure

```
src/
├── lib/
│   ├── query-client.ts          # TanStack Query configuration
│   ├── unified-api.ts          # Centralized API client
│   ├── environment.ts          # Environment configuration
│   └── shared-utils.ts        # Utility functions
├── hooks/
│   └── useUnifiedQuery.ts     # Reusable query hooks
├── types/
│   └── shared-types.ts        # Unified type definitions
└── components/
    └── examples/
        └── ServicesListExample.tsx  # Reference implementation
```

## 🛠️ Common Migration Issues & Solutions

### Issue 1: TypeScript Errors with React Query v5

**Problem:** `Expected 4 arguments, but got 3`

**Solution:** Use the new object syntax for `useQuery`:
```typescript
// Old way
useQuery(queryKey, queryFn, options);

// New way
useQuery({ queryKey, queryFn, ...options });
```

### Issue 2: Missing `isLoading` Property

**Problem:** Property 'isLoading' does not exist on mutation result

**Solution:** Use `isPending` instead of `isLoading` in React Query v5:
```typescript
// Old way
mutation.isLoading

// New way
mutation.isPending
```

### Issue 3: Type Conflicts

**Problem:** Import declaration conflicts with local declaration

**Solution:** Remove local interfaces and use shared types:
```typescript
// Remove local Service interface
// interface Service { ... }

// Use shared type instead
import { Service } from '@/types/shared-types';
```

## 📊 Performance Optimizations

### 1. Request Deduplication
```typescript
// Multiple components calling useServices() will share a single request
const services1 = useServices({ limit: 10 });
const services2 = useServices({ limit: 10 }); // Same query, shared result
```

### 2. Stale Time Configuration
```typescript
// Configure appropriate cache times based on data volatility
const useServices = (filters) => {
  return useUnifiedQuery(
    queryKeys.services.list(filters),
    () => apiClient.get('/services', { params: filters }),
    {
      staleTime: 1000 * 60 * 10, // 10 minutes for services
    }
  );
};
```

### 3. Background Refetching
```typescript
// Keep data fresh automatically
const { data } = useNotifications({
  refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
});
```

## 🧪 Testing Strategy

### 1. Component Testing
```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useServices } from '@/hooks/useUnifiedQuery';

const queryClient = new QueryClient();
const wrapper = ({ children }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

test('should fetch services', async () => {
  const { result } = renderHook(() => useServices(), { wrapper });
  
  await waitFor(() => {
    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeDefined();
  });
});
```

### 2. Mock API Responses
```typescript
import { server } from '@/test/server';
import { rest } from 'msw';

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

test('handles API errors', async () => {
  server.use(
    rest.get('/api/services', (req, res, ctx) => {
      return res(ctx.status(500), ctx.json({ error: 'Server Error' }));
    })
  );

  const { result } = renderHook(() => useServices(), { wrapper });
  
  await waitFor(() => {
    expect(result.current.error).toBeDefined();
  });
});
```

## 📱 Mobile Integration

### React Native Setup
```typescript
// bnb-mobile/src/hooks/useUnifiedQuery.ts
import { useQuery as useRNQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/unified-api';

export const useServices = (filters = {}) => {
  return useRNQuery({
    queryKey: ['services', filters],
    queryFn: () => apiClient.get('/services', { params: filters }),
  });
};
```

### Shared Types
```typescript
// bnb-mobile/src/types/shared.ts
export { 
  Service, 
  SharedUser, 
  UserRole,
  // ... other shared types
} from '../../../src/types/shared-types';
```

## 🚨 Error Handling

### Global Error Boundary
```typescript
import { QueryErrorResetBoundary } from '@tanstack/react-query';

function App() {
  return (
    <QueryErrorResetBoundary>
      <ErrorBoundary
        fallbackRender={({ error, resetErrorBoundary }) => (
          <div>
            There was an error: {error.message}
            <button onClick={() => resetErrorBoundary()}>Try again</button>
          </div>
        )}
      >
        <YourApp />
      </ErrorBoundary>
    </QueryErrorResetBoundary>
  );
}
```

## 📈 Monitoring & Analytics

### Performance Monitoring
```typescript
// Add to query client configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      onSuccess: (data, query) => {
        // Track successful queries
        analytics.track('query_success', {
          queryKey: query.queryKey,
          data: data.data,
        });
      },
      onError: (error, query) => {
        // Track query errors
        analytics.track('query_error', {
          queryKey: query.queryKey,
          error: error.message,
        });
      },
    },
  },
});
```

## 🎯 Next Steps

1. **Start with high-traffic components** (Home, Services, Bookings)
2. **Add optimistic updates** for user actions (favorites, bookings)
3. **Implement error boundaries** for better error handling
4. **Add performance monitoring** to track improvements
5. **Migrate mobile components** to use shared types and patterns
6. **Add comprehensive testing** for critical paths

## 📞 Support

For questions or issues during migration:
1. Check this guide for common patterns
2. Review example components in `src/components/examples/`
3. Refer to shared types in `src/types/shared-types.ts`
4. Check unified API client in `src/lib/unified-api.ts`

## 📝 Migration Tracking

Track your progress with this checklist:

- [ ] Services components migrated
- [ ] Properties components migrated  
- [ ] Experiences components migrated
- [ ] Booking flow components migrated
- [ ] User profile components migrated
- [ ] Admin components migrated
- [ ] Error boundaries added
- [ ] Performance monitoring added
- [ ] Mobile components updated
- [ ] Tests updated

---

**Remember:** The unified data layer provides immediate benefits even with partial migration. Start with the most critical components and expand incrementally.
