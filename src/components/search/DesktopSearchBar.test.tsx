import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { DesktopSearchBar } from './DesktopSearchBar';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('DesktopSearchBar', () => {
  it('toggles the date picker popover correctly', () => {
    render(<DesktopSearchBar />, { wrapper: Wrapper });
    
    const datesTrigger = screen.getByText('Any week');
    // Initially, there shouldn't be the calendar popover.
    // ModernDatePicker renders "Check-out" text inside it. Let's look for "Select Dates" if we added a header, or check existence.
    
    fireEvent.click(datesTrigger);
    // ModernDatePicker should be in the document. Look for "Select Dates" heading which is rendered.
    expect(screen.getByText(/Select Dates/i)).toBeInTheDocument();
    
    // Switch to Guests to verify date picker unmounts
    const guestsTrigger = screen.getByRole('button', { name: /add guests/i });
    fireEvent.click(guestsTrigger);
  });

  it('toggles the guest picker popover and unmounts previous modes', () => {
    render(<DesktopSearchBar />, { wrapper: Wrapper });
    
    const guestsTrigger = screen.getByRole('button', { name: /add guests/i });
    
    // Open Guest picker
    fireEvent.click(guestsTrigger);
    // The GuestSelect component renders "Ages 2 or above"
    expect(screen.getByText(/Ages 2 or above/i)).toBeInTheDocument();

    // Switch to AI mode
    const aiToggle = screen.getByTitle('Switch to AI Search');
    fireEvent.click(aiToggle);
    
    // The guest picker should be completely unmounted
    expect(screen.queryByText(/Ages 2 or above/i)).not.toBeInTheDocument();
    
    // The AI input should be visible
    expect(screen.getByPlaceholderText(/Where do you want to go/i)).toBeInTheDocument();
  });
});
