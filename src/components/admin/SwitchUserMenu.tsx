'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { LogOut, ChevronDown, Loader2 } from 'lucide-react';

interface TestUser {
  email: string;
  role: string;
  label: string;
}

const TEST_USERS: TestUser[] = [
  { email: 'client.test@bnb.app', role: 'CLIENT', label: 'Test Client' },
  { email: 'host.test@bnb.app', role: 'HOST', label: 'Test Host' },
  { email: 'admin.test@bnb.app', role: 'ADMIN', label: 'Test Admin' },
  { email: 'staff.test@bnb.app', role: 'STAFF', label: 'Test Staff' },
  { email: 'gatekeeper.test@bnb.app', role: 'GATEKEEPER', label: 'Test Gatekeeper' },
  { email: 'superadmin.test@bnb.app', role: 'SUPER_ADMIN', label: 'Test Super Admin' },
];

export default function SwitchUserMenu() {
  const router = useRouter();
  const { logout } = useUnifiedAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  const handleSwitchUser = async (testUser: TestUser) => {
    setSwitching(true);
    try {
      // Logout current user
      await logout();

      // Redirect to login with pre-filled email
      // In a real implementation, you might use a session storage or query param
      router.push(`/login?email=${encodeURIComponent(testUser.email)}&role=${testUser.role.toLowerCase()}`);
    } catch (error) {
      console.error('Failed to switch user:', error);
      setSwitching(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium transition-colors"
        disabled={switching}
      >
        {switching ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <LogOut size={16} />
        )}
        <span>Switch User</span>
        <ChevronDown
          size={16}
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && !switching && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown Menu */}
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg z-40 border border-gray-200">
            <div className="p-3 border-b border-gray-200">
              <p className="text-xs font-semibold text-gray-600 uppercase">
                Test User Accounts
              </p>
            </div>

            <div className="py-2 max-h-96 overflow-y-auto">
              {TEST_USERS.map((testUser) => (
                <button
                  key={testUser.email}
                  onClick={() => {
                    handleSwitchUser(testUser);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-surface-100 transition-colors flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">
                      {testUser.label}
                    </span>
                    <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded">
                      {testUser.role}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">{testUser.email}</span>
                </button>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 text-xs text-gray-600">
              <p>
                💡 Password: <span className="font-mono font-semibold">TestPassword123!</span>
              </p>
              <p className="mt-1">See TEST_CREDENTIALS.md for more info.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
