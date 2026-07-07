'use client';

import React from 'react';
import { X } from 'lucide-react';

interface ResetPasswordModalProps {
  userId: number;
  userEmail: string;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export default function ResetPasswordModal({
  userId,
  userEmail,
  onClose,
  onConfirm,
}: ResetPasswordModalProps) {
  const [loading, setLoading] = React.useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Reset Password</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Send a password reset email to:
          </p>
          <div className="p-3 bg-gray-50 rounded border border-gray-200">
            <p className="text-sm font-medium text-gray-900">{userEmail}</p>
          </div>

          <div className="bg-info-surface border border-info rounded-lg p-3">
            <p className="text-xs text-info-dark">
              The user will receive an email with a link to reset their password. They have 1 hour to click the link.
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-info-dark text-white rounded-lg hover:bg-info-dark font-medium disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Reset Email'}
          </button>
        </div>
      </div>
    </div>
  );
}
