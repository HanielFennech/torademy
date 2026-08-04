import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { AuthProvider } from './lib/auth/AuthContext';
import { LanguageProvider } from './lib/i18n/LanguageContext';
import App from './App';
import './index.css';
import './lib/i18n/rtl.css';
import { apiService } from './lib/api';
import { initializeCapacitor } from './capacitor';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000,
    },
  },
});

const persister = createSyncStoragePersister({
  storage: window.localStorage,
  key: 'torademy-query-cache-v2',
});

async function initializeApp() {
  const root = document.getElementById('root');

  root.innerHTML = `
    <div style="
      position: fixed; inset: 0; z-index: 9999;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      background: white;
    ">
      <img
        src="https://torademy.com/Torademy/Images/logo2.avif"
        alt="Torademy"
        style="width: 128px; height: 128px; object-fit: contain;"
      />
      <div style="
        margin-top: 24px; width: 192px; height: 4px;
        background: #e5e7eb; border-radius: 9999px; overflow: hidden;
      ">
        <div style="
          height: 100%; width: 40%; background: #2563eb;
          border-radius: 9999px;
          animation: loading-bar 1.5s ease-in-out infinite;
        "></div>
      </div>
      <p style="margin-top: 16px; font-size: 14px; color: #6b7280; font-family: system-ui, sans-serif;">
        Chargement...
      </p>
      <style>
        @keyframes loading-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(380%); }
        }
      </style>
    </div>
  `;

  try {
    await initializeCapacitor();
    await apiService.init();

    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <BrowserRouter>
          <PersistQueryClientProvider
            client={queryClient}
            persistOptions={{ persister, maxAge: 24 * 60 * 60 * 1000 }}
          >
            <LanguageProvider>
              <AuthProvider>
                <App />
              </AuthProvider>
            </LanguageProvider>
          </PersistQueryClientProvider>
        </BrowserRouter>
      </React.StrictMode>
    );
  } catch (error) {
    root.innerHTML = `
      <div style="
        min-height: 100vh;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        padding: 20px; text-align: center;
        font-family: system-ui, -apple-system, sans-serif;
      ">
        <h1 style="color: #1a1a1a; margin-bottom: 16px;">
          Erreur de connexion
        </h1>
        <p style="color: #666; margin-bottom: 24px;">
          ${error.message || 'Une erreur est survenue. Veuillez vérifier votre connexion internet.'}
        </p>
        <button
          onclick="window.location.reload()"
          style="
            background: #2563eb; color: white;
            border: none; padding: 10px 20px;
            border-radius: 8px; cursor: pointer;
            font-size: 14px; font-weight: 500;
          "
        >
          Réessayer
        </button>
      </div>
    `;
  }
}

initializeApp();
