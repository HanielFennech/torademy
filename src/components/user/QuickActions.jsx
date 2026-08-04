import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth/AuthContext';
import { useSederYomi } from '../../hooks/useSederYomi';
import { motion } from 'framer-motion';
import { PlusIcon, CalendarIcon, BookOpenIcon, UserGroupIcon, CogIcon } from '@heroicons/react/24/outline';

export function QuickActions({ onCreateStudyGroup, onOpenSederYomi }) {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { subscription, todayLessons } = useSederYomi();
  const isAdmin = hasRole('admin');

  const actions = [
    {
      id: 'seder-yomi',
      title: subscription ? 'Mon Seder Yomi' : 'Créer mon Seder Yomi',
      description: subscription 
        ? `${todayLessons?.length || 0} cours aujourd'hui`
        : 'Programme d\'étude quotidienne',
      icon: CalendarIcon,
      color: 'bg-indigo-500 hover:bg-indigo-600',
      onClick: onOpenSederYomi,
      badge: subscription && todayLessons?.length > 0 ? todayLessons.length : null
    },
    {
      id: 'study-group',
      title: 'Créer un groupe',
      description: 'Étudier en groupe',
      icon: UserGroupIcon,
      color: 'bg-blue-500 hover:bg-blue-600',
      onClick: onCreateStudyGroup
    },
    {
      id: 'browse-themes',
      title: 'Explorer les thèmes',
      description: 'Parcourir par catégorie',
      icon: BookOpenIcon,
      color: 'bg-green-500 hover:bg-green-600',
      onClick: () => {
        const themesSection = document.querySelector('[data-section="themes"]');
        if (themesSection) {
          themesSection.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  ];

  // Ajouter l'action admin si l'utilisateur est admin
  if (isAdmin) {
    actions.push({
      id: 'admin',
      title: 'Administration',
      description: 'Gérer le contenu',
      icon: CogIcon,
      color: 'bg-purple-500 hover:bg-purple-600',
      onClick: () => navigate('/admin')
    });
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
        <PlusIcon className="h-6 w-6 mr-2" />
        Actions rapides
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((action, index) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={action.onClick}
            className={`relative p-4 rounded-lg text-white text-left transition-colors ${action.color}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <action.icon className="h-6 w-6" />
                  <h3 className="font-medium">{action.title}</h3>
                  {action.badge && (
                    <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full">
                      {action.badge}
                    </span>
                  )}
                </div>
                <p className="text-sm opacity-90">{action.description}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
