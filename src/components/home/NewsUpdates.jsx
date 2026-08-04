import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../lib/auth/AuthContext';
import { 
  SparklesIcon, 
  XMarkIcon, 
  PlayIcon,
  UserGroupIcon,
  BookOpenIcon,
  MegaphoneIcon,
  ChevronRightIcon,
  CalendarIcon,
  TagIcon
} from '@heroicons/react/24/outline';

const newsItems = [
  {
  id: 9,
  title: "Nouveau module Hazara - Révisions intelligentes et progressives",
  date: "2025-08-18",
  type: "feature",
  icon: BookOpenIcon,
  description: "Introduction du module Hazara basé sur la méthode du Rav Mazouz : révisez vos cours de façon progressive avec rappels automatiques et suivi intelligent.",
  isNew: true,
  adminOnly: false,
  tutorial: {
    steps: [
      "Activez Hazara dans vos paramètres pour démarrer le suivi des révisions",
      "Chaque nouveau cours écouté est automatiquement ajouté à votre plan de révision",
      "Suivez vos rappels quotidiens dans l’onglet dédié Hazara",
      "Validez vos révisions au fur et à mesure avec un simple clic",
      "Accédez à votre progression globale via le dashboard Hazara",
      "Personnalisez vos notifications pour ne manquer aucun rappel",
      "Consultez les explications détaillées sur la méthode pour bien l'appliquer"
    ],
    tips: [
      "📅 Le système planifie automatiquement 5 révisions espacées dans le temps",
      "🔔 Recevez des rappels quotidiens pour rester régulier",
      "✅ Marquez vos révisions comme terminées pour suivre vos progrès",
      "📊 Visualisez vos cours en attente, à réviser ou complétés",
      "⚡ Le filtre rapide vous aide à voir immédiatement vos priorités",
      "📖 Chaque étape est expliquée pour vous guider pas à pas",
      "🎯 Idéal pour ancrer durablement vos connaissances"
    ]
  }
},

  {
    id: 8,
    title: "Expérience utilisateur repensée - Interface moderne et intuitive",
    date: "2025-01-16",
    type: "improvement",
    icon: SparklesIcon,
    description: "Interface complètement repensée avec de nombreuses améliorations pour une expérience d'étude plus fluide et agréable.",
    isNew: true,
    adminOnly: false,
    tutorial: {
      steps: [
        "Navigation simplifiée avec boutons de retour et accueil toujours visibles",
        "Système de favoris : cliquez sur l'icône marque-page pour sauvegarder vos cours préférés",
        "Lecteur audio amélioré avec contrôles de vitesse et statistiques d'écoute",
        "Popup de confirmation intelligent quand vous quittez un cours en cours d'écoute",
        "Système de progression personnalisé avec suivi des cours terminés",
        "Interface responsive optimisée pour mobile et desktop",
        "Notifications en temps réel avec le bouton cloche dans l'en-tête"
      ],
      tips: [
        "🔖 Vos favoris sont sauvegardés dans votre profil utilisateur",
        "📊 Votre progression est automatiquement suivie et visible dans votre dashboard",
        "🎧 Les statistiques d'écoute sont mises à jour en temps réel",
        "💾 Le popup de confirmation vous aide à ne pas perdre votre progression",
        "📱 L'interface s'adapte automatiquement à votre écran",
        "🔔 Les notifications vous tiennent informé des nouveautés et activités",
        "⚡ Navigation fluide entre les cours avec les boutons précédent/suivant",
        "🎨 Design moderne avec animations subtiles et micro-interactions"
      ]
    }
  },
  {
    id: 1,
    title: "Recherche par tags - Navigation thématique",
    date: "2025-01-15",
    type: "feature",
    icon: TagIcon,
    description: "Explorez facilement les cours par thématiques grâce au nouveau système de tags. Trouvez rapidement tous les cours liés à un sujet spécifique.",
    isNew: true,
    adminOnly: false,
    tutorial: {
      steps: [
        "Sur la page d'accueil, trouvez la section 'Explorer par thématiques'",
        "Cliquez sur un tag qui vous intéresse (ex: 'daf yomi', 'berakhot', 'halakha')",
        "Vous accédez à une page dédiée avec tous les cours de ce tag",
        "Les cours sont organisés par livre avec la hiérarchie complète",
        "Cliquez sur un cours pour l'étudier directement"
      ],
      tips: [
        "🏷️ Les tags sont générés automatiquement à partir du contenu des cours",
        "📚 Chaque tag regroupe les cours de tous les livres qui en parlent",
        "🔍 Parfait pour étudier un sujet spécifique à travers différents ouvrages",
        "📖 La hiérarchie des livres (parent > enfant) est préservée",
        "⚡ Interface responsive optimisée mobile et desktop"
      ]
    }
  },
  {
    id: 2,
    title: "Recherche intelligente améliorée",
    date: "2025-01-15",
    type: "improvement",
    icon: SparklesIcon,
    description: "La recherche par question naturelle a été considérablement améliorée pour des résultats plus précis et pertinents.",
    isNew: true,
    adminOnly: false,
    tutorial: {
      steps: [
        "Cliquez sur l'onglet 'Recherche par question' sur la page d'accueil",
        "Posez votre question en langage naturel : 'Tu aurais des cours sur Rosh Hashana ?'",
        "La recherche analyse automatiquement votre question et extrait les mots-clés pertinents",
        "Les résultats sont classés par pertinence avec un score de correspondance",
        "Cliquez sur un résultat pour accéder directement au cours"
      ],
      tips: [
        "📚 Recherche dans tous les éléments : titres, descriptions, résumés, textes, tags et noms de livres",
        "🔍 Recherche aussi dans les livres ancêtres (parents, grands-parents)",
        "💬 Utilisez un langage naturel : 'J'aimerais étudier...', 'Tu aurais quelque chose sur...'",
        "🏷️ Les tags sont particulièrement bien pris en compte dans le scoring",
        "📖 Les résumés ont un poids important dans le calcul de pertinence"
      ]
    }
  },
  {
    id: 3,
    title: "Seder Yomi - Étude quotidienne personnalisée",
    date: "2025-06-13",
    type: "feature",
    icon: CalendarIcon,
    description: "Créez votre programme d'étude quotidienne personnalisé avec Seder Yomi. Choisissez vos livres préférés et suivez votre progression jour après jour.",
    isNew: true,
    adminOnly: false, // 📖 Accessible à tous
    tutorial: {
      steps: [
        "Cliquez sur 'Créer mon Seder Yomi' sur la page d'accueil",
        "Choisissez entre le mode classique (Hok LeIsrael, Daf Yomi, Michna Broura) ou personnalisé",
        "Pour le mode personnalisé, recherchez et sélectionnez les livres que vous souhaitez étudier",
        "Sélectionnez vos jours d'étude (tous les jours par défaut)",
        "Validez votre configuration",
        "Accédez à votre tableau de bord Seder Yomi pour suivre votre progression quotidienne"
      ],
      tips: [
        "🗓️ Vous pouvez naviguer entre les jours pour voir les leçons passées et futures",
        "✅ Marquez les leçons comme terminées pour suivre votre progression",
        "📚 Le mode classique propose une sélection d'études traditionnelles",
        "🔄 Vous pouvez modifier votre configuration à tout moment"
      ],
      videoUrl: "https://torademy.com/Torademy/Cours_Support/tuto_seder_yomi.mp4"
    }
  },
  {
    id: 5,
    title: "Bannières publicitaires intelligentes",
    date: "2025-01-15",
    type: "feature",
    icon: MegaphoneIcon,
    description: "Créez des bannières texte ou image avec liens cliquables pour promouvoir vos événements et annonces importantes.",
    isNew: false,
    adminOnly: true, // 🔒 Accessible uniquement aux admins
    tutorial: {
      steps: [
        "Allez dans Administration > Bannières",
        "Cliquez sur 'Ajouter une bannière'",
        "Entrez votre titre et contenu (texte ou URL d'image)",
        "Définissez les dates de début et fin",
        "Ajoutez un lien optionnel pour rendre la bannière cliquable",
        "Activez la bannière et elle apparaîtra automatiquement sur la page d'accueil"
      ],
      tips: [
        "💡 Les images sont automatiquement détectées par leur URL",
        "🎨 Les bannières texte utilisent une belle typographie avec dégradé",
        "📅 Les bannières s'affichent automatiquement selon leurs dates",
        "🔗 Ajoutez un lien pour diriger vers votre site ou événement"
      ]
    }
  },
  {
    id: 4,
    title: "Groupes d'étude collectifs - Etude entre amis et famille",
    date: "2025-01-14",
    type: "feature",
    icon: UserGroupIcon,
    description: "Interface repensée pour une meilleure gestion des groupes avec visibilité privée par défaut et sécurité renforcée.",
    isNew: true,
    adminOnly: false, // 📖 Accessible à tous
    tutorial: {
      steps: [
        "Cliquez sur 'Créer un groupe d'étude' sur la page d'accueil",
        "Recherchez et sélectionnez un livre disponible",
        "Remplissez vos informations (nom, email, objectif)",
        "Choisissez la visibilité : Privé (recommandé) ou Public",
        "Partagez le lien du groupe avec vos participants",
        "Les membres peuvent rejoindre et choisir leurs cours à étudier"
      ],
      tips: [
        "🔒 Les groupes privés offrent plus de sécurité",
        "📚 Seuls les livres activés par l'admin apparaissent",
        "👥 Suivez la progression de chaque membre",
        "📊 Statistiques en temps réel des cours terminés"
      ],
      videoUrl: "https://torademy.com/Torademy/Cours_Support/tuto_study_group.mp4"
    }
  },
  {
    id: 6,
    title: "Système de livres hiérarchiques",
    date: "2025-01-13",
    type: "feature",
    icon: BookOpenIcon,
    description: "Organisation avancée avec livres parents et sous-livres pour une navigation plus intuitive dans vos contenus.",
    isNew: false,
    adminOnly: true, // 🔒 Accessible uniquement aux admins (car tutoriel mentionne "Dans Administration...")
    tutorial: {
      steps: [
        "Dans Administration > Livres, créez d'abord le livre parent",
        "Activez 'Disponible pour les groupes d'étude' si nécessaire",
        "Créez ensuite les sous-livres en sélectionnant le livre parent",
        "Les cours peuvent être ajoutés à n'importe quel niveau",
        "La navigation affiche automatiquement la hiérarchie"
      ],
      tips: [
        "📖 Organisez vos contenus par séries ou collections",
        "🔄 Les groupes d'étude incluent automatiquement les sous-livres",
        "🎯 Activez seulement les livres principaux pour les groupes",
        "📱 Navigation optimisée sur mobile et desktop"
      ]
    }
  },
  {
    id: 7,
    title: "Vérification d'email et récupération de mot de passe",
    date: "2025-06-20",
    type: "feature",
    icon: MegaphoneIcon,
    description: "Sécurité renforcée avec vérification d'email obligatoire et possibilité de réinitialiser votre mot de passe en cas d'oubli.",
    isNew: true,
    adminOnly: false,
    tutorial: {
      steps: [
        "Lors de l'inscription, un email de confirmation est envoyé à votre adresse",
        "Cliquez sur le lien dans l'email pour confirmer votre compte",
        "Si vous oubliez votre mot de passe, cliquez sur 'Mot de passe oublié' sur la page de connexion",
        "Entrez votre email pour recevoir un lien de réinitialisation",
        "Suivez le lien dans l'email pour définir un nouveau mot de passe",
        "Votre nouveau mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre"
      ],
      tips: [
        "✉️ Vérifiez votre dossier spam si vous ne recevez pas l'email de confirmation",
        "🔒 Choisissez un mot de passe unique et sécurisé",
        "🔄 Les liens de réinitialisation expirent après 24 heures",
        "👤 Votre compte est protégé contre les accès non autorisés"
      ]
    }
  }
];

export function NewsUpdates() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole('admin');
  
  const [selectedNews, setSelectedNews] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // 🔍 Filtrer les nouveautés selon le rôle de l'utilisateur
  const filteredNewsItems = newsItems.filter(item => {
    // Si l'élément est réservé aux admins, ne l'afficher que pour les admins
    if (item.adminOnly && !isAdmin) {
      return false;
    }
    return true;
  });

  const newItemsCount = filteredNewsItems.filter(item => item.isNew).length;

  // Si aucune nouveauté n'est visible pour cet utilisateur, ne pas afficher le composant
  if (filteredNewsItems.length === 0) {
    return null;
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'feature': return 'bg-blue-100 text-blue-800';
      case 'improvement': return 'bg-green-100 text-green-800';
      case 'fix': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'feature': return 'Nouveauté';
      case 'improvement': return 'Amélioration';
      case 'fix': return 'Correction';
      default: return 'Mise à jour';
    }
  };

  return (
    <>
      <div className="bg-white shadow-md rounded-lg overflow-hidden mb-8 max-w-5xl mx-auto">
        <div className="px-4 py-3 border-b flex justify-between items-center">
          <div className="flex items-center gap-2">
            <SparklesIcon className="w-6 h-6 text-yellow-500" />
            <h2 className="text-lg font-semibold">Nouveautés</h2>
            {newItemsCount > 0 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                {newItemsCount} nouveau{newItemsCount > 1 ? 'x' : ''}
              </span>
            )}
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
          >
            {isExpanded ? 'Voir moins' : 'Voir tout'}
            <ChevronRightIcon 
              className={`w-4 h-4 ml-1 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`}
            />
          </button>
        </div>

        <div className="p-4">
          <div className={`gap-4 ${isExpanded ? 'space-y-4' : 'flex overflow-x-auto'} pb-2`}>
            {(isExpanded ? filteredNewsItems : filteredNewsItems.slice(0, 2)).map(item => {
              const IconComponent = item.icon;
              return (
                <motion.div
                  key={item.id}
                  className={`${isExpanded ? 'w-full' : 'flex-none w-[320px]'} bg-white border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer`}
                  onClick={() => setSelectedNews(item)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <IconComponent className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-gray-900 truncate">
                          {item.title}
                        </h3>
                        {item.isNew && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                            Nouveau
                          </span>
                        )}
                        {item.adminOnly && isAdmin && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                            Admin
                          </span>
                        )}
                      </div>
                      
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(item.type)} mb-2`}>
                        {getTypeLabel(item.type)}
                      </span>
                      
                      <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                        {item.description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          {new Date(item.date).toLocaleDateString('fr-FR')}
                        </span>
                        <button className="inline-flex items-center text-xs text-blue-600 hover:text-blue-800">
                          <PlayIcon className="w-3 h-3 mr-1" />
                          Voir le tutoriel
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal de tutoriel */}
      <AnimatePresence>
        {selectedNews && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
            >
              <div className="flex items-center justify-between p-6 border-b">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <selectedNews.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {selectedNews.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(selectedNews.type)}`}>
                        {getTypeLabel(selectedNews.type)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(selectedNews.date).toLocaleDateString('fr-FR')}
                      </span>
                      {selectedNews.adminOnly && isAdmin && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          Fonctionnalité Admin
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedNews(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <p className="text-gray-600 mb-6">
                  {selectedNews.description}
                </p>

                {/* Vidéo de tutoriel si disponible */}
                {selectedNews.tutorial?.videoUrl && (
                  <div className="mb-6">
                    <h4 className="text-lg font-medium text-gray-900 mb-3">
                      📹 Vidéo de démonstration
                    </h4>
                    <div className="relative w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
                      <video 
                        src={selectedNews.tutorial.videoUrl} 
                        controls 
                        className="w-full h-full object-contain"
                      >
                        Votre navigateur ne supporte pas la lecture de vidéos.
                      </video>
                    </div>
                  </div>
                )}

                {selectedNews.tutorial && (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-lg font-medium text-gray-900 mb-4">
                        📋 Guide étape par étape
                      </h4>
                      <ol className="space-y-3">
                        {selectedNews.tutorial.steps.map((step, index) => (
                          <li key={index} className="flex gap-3">
                            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                              {index + 1}
                            </span>
                            <span className="text-gray-700">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {selectedNews.tutorial.tips && (
                      <div>
                        <h4 className="text-lg font-medium text-gray-900 mb-4">
                          💡 Conseils et astuces
                        </h4>
                        <ul className="space-y-2">
                          {selectedNews.tutorial.tips.map((tip, index) => (
                            <li key={index} className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="p-6 border-t bg-gray-50">
                <button
                  onClick={() => setSelectedNews(null)}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Compris !
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}