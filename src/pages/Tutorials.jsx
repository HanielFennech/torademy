import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth/AuthContext';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import {
  SparklesIcon,
  XMarkIcon,
  PlayIcon,
  UserGroupIcon,
  BookOpenIcon,
  MegaphoneIcon,
  CalendarIcon,
  TagIcon,
  ArrowLeftIcon,
  UserPlusIcon,
  MagnifyingGlassIcon,
  MusicalNoteIcon,
  BookmarkIcon,
  ChartBarIcon,
  UserCircleIcon,
  ShareIcon,
  RocketLaunchIcon
} from '@heroicons/react/24/outline';

const tutorials = [
  {
    id: 10,
    title: "Premiers pas sur Torademy - Guide de démarrage",
    date: "2025-01-17",
    type: "guide",
    icon: RocketLaunchIcon,
    description: "Découvrez comment créer votre compte, naviguer sur le site et accéder à vos premiers cours Torah en quelques minutes.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Sur la page d'accueil, cliquez sur 'Se connecter' ou 'S'inscrire' en haut à droite",
        "Remplissez le formulaire d'inscription avec votre email et mot de passe sécurisé",
        "Confirmez votre email en cliquant sur le lien reçu dans votre boîte mail",
        "Explorez les thèmes proposés sur la page d'accueil pour découvrir les livres disponibles",
        "Cliquez sur un livre pour voir tous ses cours",
        "Sélectionnez un cours pour commencer à l'étudier"
      ],
      tips: [
        "🔐 Utilisez un mot de passe fort : au moins 8 caractères, majuscules, minuscules et chiffres",
        "📧 Vérifiez vos spams si vous ne recevez pas l'email de confirmation",
        "🎯 Commencez par explorer les thèmes qui vous intéressent le plus",
        "📱 Le site fonctionne parfaitement sur mobile, tablette et ordinateur",
        "💡 Une fois connecté, votre progression sera automatiquement sauvegardée",
        "🔖 Vous pourrez sauvegarder vos cours favoris pour y accéder rapidement"
      ]
    }
  },
  {
    id: 11,
    title: "Explorer les livres et cours - Navigation par thèmes",
    date: "2025-01-17",
    type: "guide",
    icon: BookOpenIcon,
    description: "Apprenez à naviguer efficacement dans la bibliothèque Torademy et à trouver rapidement les cours qui vous intéressent.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Sur la page d'accueil, découvrez la section 'Explorer par thème'",
        "Cliquez sur un thème (ex: Parachat Hachavoua, Halakha, Moussar...)",
        "Parcourez la liste des livres disponibles pour ce thème",
        "Cliquez sur un livre pour voir tous ses cours",
        "Utilisez les filtres et la recherche pour affiner vos résultats",
        "Cliquez sur un cours pour commencer à l'étudier"
      ],
      tips: [
        "📚 Les livres sont organisés de manière hiérarchique (séries et sous-séries)",
        "🔍 Utilisez la barre de recherche pour trouver un livre ou cours spécifique",
        "🏷️ Les tags vous permettent de trouver tous les cours sur un sujet précis",
        "📊 Le nombre de cours est affiché pour chaque livre",
        "⚡ Navigation rapide avec les boutons retour et accueil toujours disponibles",
        "🎯 Les livres parents peuvent contenir des sous-livres pour mieux organiser le contenu"
      ]
    }
  },
  {
    id: 12,
    title: "Utiliser le lecteur audio - Écouter et progresser",
    date: "2025-01-17",
    type: "guide",
    icon: MusicalNoteIcon,
    description: "Maîtrisez le lecteur audio pour une expérience d'écoute optimale avec contrôles avancés et suivi de progression.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Ouvrez un cours en cliquant dessus depuis la liste",
        "Le lecteur audio s'affiche automatiquement si le cours contient de l'audio",
        "Utilisez les contrôles : play/pause, avance/recul de 10 secondes",
        "Ajustez la vitesse de lecture (0.75x, 1x, 1.25x, 1.5x, 2x)",
        "Consultez les statistiques d'écoute en temps réel",
        "Le cours est automatiquement marqué comme 'en cours' dans votre progression"
      ],
      tips: [
        "⏯️ La barre d'espace permet de mettre en pause/reprendre",
        "⏩ Les flèches gauche/droite avancent ou reculent de 10 secondes",
        "📊 Vos statistiques d'écoute sont sauvegardées automatiquement",
        "🔔 Une notification vous avertit quand vous quittez un cours en cours d'écoute",
        "💾 Votre position dans le cours est sauvegardée pour reprendre plus tard",
        "🎧 Utilisez un casque pour une meilleure expérience d'écoute",
        "📱 Le lecteur fonctionne en arrière-plan sur mobile"
      ]
    }
  },
  {
    id: 13,
    title: "Gérer vos favoris - Sauvegarder vos cours préférés",
    date: "2025-01-17",
    type: "guide",
    icon: BookmarkIcon,
    description: "Découvrez comment sauvegarder vos cours préférés pour y accéder rapidement à tout moment.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Ouvrez un cours que vous souhaitez sauvegarder",
        "Cliquez sur l'icône de marque-page (bookmark) en haut de la page",
        "Le cours est instantanément ajouté à vos favoris",
        "Accédez à tous vos favoris depuis votre profil utilisateur",
        "Cliquez sur 'Mes favoris' dans le dashboard pour voir la liste complète",
        "Cliquez à nouveau sur le marque-page pour retirer un cours des favoris"
      ],
      tips: [
        "🔖 Vos favoris sont synchronisés sur tous vos appareils",
        "⚡ Accès ultra-rapide à vos cours préférés depuis votre profil",
        "📚 Organisez votre apprentissage en sauvegardant les cours importants",
        "🎯 Parfait pour créer votre propre programme d'étude personnalisé",
        "💡 L'icône change de couleur quand le cours est en favori",
        "📱 Vos favoris sont accessibles même hors connexion sur l'app mobile"
      ]
    }
  },
  {
    id: 14,
    title: "Suivre votre progression - Dashboard personnel",
    date: "2025-01-17",
    type: "guide",
    icon: ChartBarIcon,
    description: "Consultez vos statistiques d'étude, vos cours en cours et terminés pour suivre votre évolution spirituelle.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Cliquez sur votre icône de profil en haut à droite",
        "Accédez à votre dashboard personnel depuis le menu",
        "Consultez vos statistiques : cours terminés, en cours, temps d'écoute",
        "Voyez la liste de vos cours récemment étudiés",
        "Accédez rapidement à vos cours en cours pour les terminer",
        "Consultez vos groupes d'étude et votre Seder Yomi si configuré"
      ],
      tips: [
        "📊 Vos statistiques sont mises à jour en temps réel",
        "✅ Marquez vos cours comme terminés pour suivre votre progression",
        "🎯 Fixez-vous des objectifs d'étude hebdomadaires ou mensuels",
        "📈 Suivez votre évolution dans le temps avec les graphiques",
        "🏆 Célébrez vos réussites avec les notifications de completion",
        "💪 La régularité est la clé : étudiez un peu chaque jour",
        "📱 Vérifiez votre progression depuis n'importe où"
      ]
    }
  },
  {
    id: 15,
    title: "Utiliser votre profil - Paramètres et préférences",
    date: "2025-01-17",
    type: "guide",
    icon: UserCircleIcon,
    description: "Personnalisez votre expérience Torademy en configurant vos préférences et en gérant votre compte.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Cliquez sur votre icône de profil en haut à droite",
        "Sélectionnez 'Mon profil' ou 'Paramètres' dans le menu",
        "Modifiez vos informations personnelles (nom, email)",
        "Configurez vos préférences de langue (Français/Hébreu)",
        "Activez ou désactivez le module Hazara pour les révisions",
        "Gérez vos notifications et rappels",
        "Changez votre mot de passe si nécessaire"
      ],
      tips: [
        "🌐 Le site est disponible en français et hébreu",
        "🔔 Personnalisez vos notifications pour ne rien manquer",
        "📧 Vous pouvez changer votre email à tout moment",
        "🔒 Changez votre mot de passe régulièrement pour plus de sécurité",
        "🎨 Les préférences sont sauvegardées automatiquement",
        "💡 Activez Hazara pour un système de révisions automatiques",
        "📱 Vos préférences sont synchronisées sur tous vos appareils"
      ]
    }
  },
  {
    id: 16,
    title: "Rejoindre un groupe d'étude - Apprendre ensemble",
    date: "2025-01-17",
    type: "guide",
    icon: UserGroupIcon,
    description: "Découvrez comment rejoindre un groupe d'étude existant et participer à l'apprentissage collectif.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Recevez le lien d'invitation du groupe par email ou message",
        "Cliquez sur le lien pour accéder à la page du groupe",
        "Entrez votre nom (ou connectez-vous pour rejoindre automatiquement)",
        "Sélectionnez le ou les cours que vous souhaitez étudier",
        "Validez votre participation au groupe",
        "Étudiez votre cours et marquez-le comme terminé une fois fini",
        "Suivez la progression des autres membres sur le tableau de bord du groupe"
      ],
      tips: [
        "👥 Les groupes permettent d'étudier ensemble à distance",
        "📚 Choisissez les cours qui vous intéressent dans le livre du groupe",
        "✅ Marquez vos cours comme terminés pour que les autres voient votre progression",
        "🎯 Les groupes privés offrent plus de confidentialité",
        "💬 Vous pouvez voir qui étudie quoi en temps réel",
        "🔔 Recevez des notifications sur l'activité du groupe",
        "⚡ Vous pouvez participer à plusieurs groupes simultanément"
      ]
    }
  },
  {
    id: 17,
    title: "Rechercher un cours - Trouver rapidement ce que vous cherchez",
    date: "2025-01-17",
    type: "guide",
    icon: MagnifyingGlassIcon,
    description: "Utilisez efficacement les outils de recherche pour trouver exactement le cours ou le sujet que vous recherchez.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Sur la page d'accueil, trouvez la barre de recherche duale",
        "Méthode 1 - Recherche de livre : Tapez le nom d'un livre ou auteur",
        "Méthode 2 - Recherche par question : Posez votre question naturellement",
        "Méthode 3 - Recherche par tag : Cliquez sur un tag thématique",
        "Parcourez les résultats classés par pertinence",
        "Cliquez sur un résultat pour accéder directement au cours ou livre"
      ],
      tips: [
        "🔍 Trois méthodes de recherche pour tous les besoins",
        "💬 Recherche naturelle : 'Tu aurais des cours sur Souccot ?'",
        "🏷️ Les tags regroupent tous les cours sur un sujet précis",
        "📚 La recherche parcourt titres, descriptions, résumés et contenus",
        "⚡ Les résultats s'affichent instantanément pendant que vous tapez",
        "🎯 Combinez plusieurs mots-clés pour affiner votre recherche",
        "📖 La recherche inclut aussi les livres parents dans les résultats"
      ]
    }
  },
  {
    id: 18,
    title: "Partager un cours - Diffuser la Torah",
    date: "2025-01-17",
    type: "guide",
    icon: ShareIcon,
    description: "Apprenez à partager vos cours préférés avec votre famille, vos amis ou sur les réseaux sociaux.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Ouvrez le cours que vous souhaitez partager",
        "Copiez l'URL dans la barre d'adresse de votre navigateur",
        "Partagez ce lien par email, WhatsApp, Telegram ou réseaux sociaux",
        "Le destinataire pourra accéder directement au cours",
        "Alternative : Créez un groupe d'étude pour partager tout un livre",
        "Invitez vos proches à rejoindre le groupe pour étudier ensemble"
      ],
      tips: [
        "🔗 Chaque cours a une URL unique et permanente",
        "📱 Les liens fonctionnent sur tous les appareils",
        "👥 Créez un groupe d'étude pour un partage organisé",
        "💬 Partagez sur WhatsApp, Telegram, Facebook, etc.",
        "📧 Envoyez par email pour une diffusion professionnelle",
        "🎯 Les groupes permettent de suivre qui étudie quoi",
        "⚡ Pas besoin de compte pour accéder à un cours partagé",
        "🌍 Diffusez la Torah partout dans le monde en un clic"
      ]
    }
  },
  {
    id: 9,
    title: "Nouveau module Hazara - Révisions intelligentes et progressives",
    date: "2025-08-18",
    type: "feature",
    icon: BookOpenIcon,
    description: "Introduction du module Hazara basé sur la méthode du Rav Mazouz : révisez vos cours de façon progressive avec rappels automatiques et suivi intelligent.",
    adminOnly: false,
    tutorial: {
      steps: [
        "Activez Hazara dans vos paramètres pour démarrer le suivi des révisions",
        "Chaque nouveau cours écouté est automatiquement ajouté à votre plan de révision",
        "Suivez vos rappels quotidiens dans l'onglet dédié Hazara",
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
    adminOnly: false,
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
    id: 4,
    title: "Groupes d'étude collectifs - Etude entre amis et famille",
    date: "2025-01-14",
    type: "feature",
    icon: UserGroupIcon,
    description: "Interface repensée pour une meilleure gestion des groupes avec visibilité privée par défaut et sécurité renforcée.",
    adminOnly: false,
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
    id: 5,
    title: "Bannières publicitaires intelligentes",
    date: "2025-01-15",
    type: "feature",
    icon: MegaphoneIcon,
    description: "Créez des bannières texte ou image avec liens cliquables pour promouvoir vos événements et annonces importantes.",
    adminOnly: true,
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
    id: 6,
    title: "Système de livres hiérarchiques",
    date: "2025-01-13",
    type: "feature",
    icon: BookOpenIcon,
    description: "Organisation avancée avec livres parents et sous-livres pour une navigation plus intuitive dans vos contenus.",
    adminOnly: true,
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

export default function Tutorials() {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const isAdmin = hasRole('admin');
  const [selectedTutorial, setSelectedTutorial] = useState(null);
  const [filter, setFilter] = useState('all');

  const filteredTutorials = tutorials.filter(item => {
    if (item.adminOnly && !isAdmin) return false;
    if (filter === 'all') return true;
    return item.type === filter;
  });

  const getTypeColor = (type) => {
    switch (type) {
      case 'guide': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'feature': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'improvement': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'guide': return 'Guide';
      case 'feature': return 'Fonctionnalité';
      case 'improvement': return 'Amélioration';
      default: return 'Mise à jour';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Retour à l'accueil
          </button>

          <div className="bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30 rounded-2xl shadow-lg border border-gray-200/50 p-6 sm:p-8 mb-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg flex items-center justify-center">
                <BookOpenIcon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Tutoriels et Guides</h1>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">Découvrez comment utiliser toutes les fonctionnalités de Torademy</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === 'all'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Tous ({tutorials.filter(t => !t.adminOnly || isAdmin).length})
            </button>
            <button
              onClick={() => setFilter('guide')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === 'guide'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              📖 Guides de navigation
            </button>
            <button
              onClick={() => setFilter('feature')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === 'feature'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Fonctionnalités
            </button>
            <button
              onClick={() => setFilter('improvement')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === 'improvement'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Améliorations
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredTutorials.map(item => {
            const IconComponent = item.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4, boxShadow: "0 15px 30px rgba(0,0,0,0.12)" }}
                onClick={() => setSelectedTutorial(item)}
                className="bg-white border border-gray-200/50 rounded-xl p-5 cursor-pointer transition-all shadow-sm hover:shadow-lg"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                    <IconComponent className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {item.title}
                    </h3>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium border ${getTypeColor(item.type)}`}>
                      {getTypeLabel(item.type)}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-600 line-clamp-3 mb-3">
                  {item.description}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-400">
                    {new Date(item.date).toLocaleDateString('fr-FR')}
                  </span>
                  <button className="inline-flex items-center text-xs font-medium text-blue-600 hover:text-blue-700">
                    <PlayIcon className="w-4 h-4 mr-1" />
                    Voir le tutoriel
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </main>

      <AnimatePresence>
        {selectedTutorial && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
            >
              <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-purple-50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <selectedTutorial.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {selectedTutorial.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium border ${getTypeColor(selectedTutorial.type)}`}>
                        {getTypeLabel(selectedTutorial.type)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(selectedTutorial.date).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTutorial(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
                <p className="text-gray-600 mb-6 leading-relaxed">
                  {selectedTutorial.description}
                </p>

                {selectedTutorial.tutorial?.videoUrl && (
                  <div className="mb-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-3">
                      📹 Vidéo de démonstration
                    </h4>
                    <div className="relative w-full h-64 bg-gray-100 rounded-xl overflow-hidden shadow-inner">
                      <video
                        src={selectedTutorial.tutorial.videoUrl}
                        controls
                        className="w-full h-full object-contain"
                      >
                        Votre navigateur ne supporte pas la lecture de vidéos.
                      </video>
                    </div>
                  </div>
                )}

                {selectedTutorial.tutorial && (
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-lg font-bold text-gray-900 mb-4">
                        📋 Guide étape par étape
                      </h4>
                      <ol className="space-y-3">
                        {selectedTutorial.tutorial.steps.map((step, index) => (
                          <li key={index} className="flex gap-3">
                            <span className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-md">
                              {index + 1}
                            </span>
                            <span className="text-gray-700 pt-0.5">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {selectedTutorial.tutorial.tips && (
                      <div>
                        <h4 className="text-lg font-bold text-gray-900 mb-4">
                          💡 Conseils et astuces
                        </h4>
                        <ul className="space-y-2">
                          {selectedTutorial.tutorial.tips.map((tip, index) => (
                            <li key={index} className="text-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg border border-blue-100">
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
                  onClick={() => setSelectedTutorial(null)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-medium shadow-md hover:shadow-lg"
                >
                  Compris !
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
