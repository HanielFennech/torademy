import React, { useState } from 'react';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { ErrorReportModal } from './ErrorReportModal';
import { useAuth } from '../lib/auth/AuthContext';
import { LoginModal } from './auth/LoginModal';

export function ErrorReportButton({ context = {}, className = '' }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { isAuthenticated } = useAuth();

  const handleClick = () => {
    if (isAuthenticated) {
      setIsModalOpen(true);
    } else {
      setShowLoginModal(true);
    }
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    setIsModalOpen(true);
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={`inline-flex items-center px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors ${className}`}
        title="Signaler un problème"
      >
        <ExclamationCircleIcon className="h-4 w-4 mr-1" />
        Signaler un problème
      </button>
      
      <ErrorReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        context={context}
      />

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={handleLoginSuccess}
      />
    </>
  );
}