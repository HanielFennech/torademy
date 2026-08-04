import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../lib/i18n/LanguageContext';
import { BookOpen, Mail, ExternalLink } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useTranslation();

  return (
    <footer className="bg-white border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-3">
            <img
              src="https://torademy.com/Torademy/Images/logo2.avif"
              alt="Torademy"
              className="h-9 w-auto"
            />
            <div>
              <p className="text-sm font-semibold text-gray-800">Torademy</p>
              <p className="text-xs text-gray-400">© {currentYear} — {t('footer.allRightsReserved')}</p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link
              to="/tutoriels"
              className="flex items-center gap-1.5 text-gray-500 hover:text-blue-600 transition-colors duration-150 font-medium"
            >
              <BookOpen size={14} />
              Tutoriels
            </Link>
            <Link
              to="/klcj"
              className="text-gray-500 hover:text-gray-800 transition-colors duration-150 font-medium"
            >
              KLCJ
            </Link>
            <Link
              to="/azkara"
              className="text-gray-500 hover:text-gray-800 transition-colors duration-150 font-medium"
            >
              Module Azkara
            </Link>
            <Link
              to="/terms"
              className="text-gray-500 hover:text-gray-800 transition-colors duration-150"
            >
              {t('footer.termsOfService')}
            </Link>
            <a
              href="mailto:contact@torademy.com"
              className="flex items-center gap-1.5 text-gray-500 hover:text-gray-800 transition-colors duration-150"
            >
              <Mail size={14} />
              {t('footer.contact')}
            </a>
            <a
              href="https://www.hebcal.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-gray-500 hover:text-gray-800 transition-colors duration-150"
            >
              Hebcal
              <ExternalLink size={12} className="text-gray-300" />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
