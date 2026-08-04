import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../lib/auth/AuthContext';
import { useTranslation } from '../lib/i18n/LanguageContext';
import { LanguageSelector } from '../components/common/LanguageSelector';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, isAuthenticated, resetPassword } = useAuth();
  const { t } = useTranslation();
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const from = location.state?.from || '/';
  const successMessage = location.state?.message;

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError(t('auth.fillAllFields'));
      return;
    }

    try {
      setError('');
      await login(email, password);
    } catch (error) {
      console.error('Login error:', error);
      setError(t('auth.invalidCredentials'));
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!resetEmail) {
      setError(t('auth.enterEmail'));
      return;
    }

    try {
      setError('');
      await resetPassword(resetEmail);
      setResetSent(true);
    } catch (error) {
      console.error('Reset password error:', error);
      setError(t('auth.errorSendingResetLink'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="flex justify-end mb-4">
          <LanguageSelector />
        </div>

        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {showResetPassword ? t('auth.resetPasswordTitle') : t('auth.loginTitle')}
          </h2>
          {!showResetPassword && (
            <p className="mt-2 text-center text-sm text-gray-600">
              {t('auth.or')}{' '}
              <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
                {t('auth.createNewAccount')}
              </Link>
            </p>
          )}
        </div>

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-600 rounded-md p-4 text-sm">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4 text-sm">
            {error}
          </div>
        )}

        {showResetPassword ? (
          resetSent ? (
            <div className="bg-green-50 border border-green-200 text-green-600 rounded-md p-4 text-sm">
              <p>{t('auth.resetLinkSent')}</p>
              <button
                onClick={() => {
                  setShowResetPassword(false);
                  setResetSent(false);
                }}
                className="mt-4 text-blue-600 hover:text-blue-500 font-medium"
              >
                {t('auth.backToLogin')}
              </button>
            </div>
          ) : (
            <form className="mt-8 space-y-6" onSubmit={handleResetPassword}>
              <div>
                <label htmlFor="resetEmail" className="block text-sm font-medium text-gray-700">{t('auth.email')}</label>
                <input
                  id="resetEmail"
                  name="resetEmail"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                  className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm mt-1"
                  placeholder={t('auth.yourEmail')}
                />
              </div>

              <div className="flex justify-between">
                <button
                  type="submit"
                  disabled={isLoading || !resetEmail}
                  className="group relative flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {t('auth.sendResetLinkButton')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetPassword(false)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-500"
                >
                  {t('auth.backToLogin')}
                </button>
              </div>
            </form>
          )
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="rounded-md shadow-sm -space-y-px">
              <div>
                <label htmlFor="email" className="sr-only">{t('auth.email')}</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder={t('auth.email')}
                />
              </div>
              <div>
                <label htmlFor="password" className="sr-only">{t('auth.password')}</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder={t('auth.password')}
                />
              </div>
            </div>

            <div className="flex items-center justify-end">
              <div className="text-sm">
                <button
                  type="button"
                  onClick={() => setShowResetPassword(true)}
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  {t('auth.forgotPassword')}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading || !email || !password}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? t('auth.signingIn') : t('auth.signIn')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
