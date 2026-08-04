import React from 'react';
import { NavLink } from 'react-router-dom';
import { HomeButton } from '../common/HomeButton';

const navItems = [
  { path: 'import', label: 'Import' },
  { path: 'themes', label: 'Thèmes' },
  { path: 'books', label: 'Livres' },
  { path: 'chapters', label: 'Chapitres' },
  { path: 'lessons', label: 'Cours' },
  { path: 'authors', label: 'Auteurs' },
  { path: 'users', label: 'Utilisateurs' },
  { path: 'study-groups', label: 'Groupes' },
  { path: 'dedications', label: 'Dédicaces' },
  { path: 'seder-yomi', label: 'Seder Yomi' },
  { path: 'banner', label: 'Bannières' },
  { path: 'announcements', label: 'Annonces' },
  { path: 'klcj', label: 'KLCJ' },
  { path: 'stats', label: 'Statistiques' },
  { path: 'error-reports', label: 'Rapports d\'erreurs' },
  { path: 'text-search', label: 'Recherche' },
  { path: 'embeddings', label: 'Embeddings' },
  { path: 'search-settings', label: 'Recherche IA' },
  { path: 'seo', label: 'SEO' }
];

export function AdminNav() {
  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <span className="text-xl font-bold text-gray-900">
                TRC - Administration
              </span>
            </div>
            <div className="ml-6 flex space-x-8 overflow-x-auto">
              {navItems.map(({ path, label }) => (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    `${
                      isActive
                        ? 'border-indigo-500 text-gray-900'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium whitespace-nowrap`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </div>
          </div>
          <div className="flex items-center">
            <HomeButton />
          </div>
        </div>
      </div>
    </nav>
  );
}