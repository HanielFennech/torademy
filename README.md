# Torademy - Application Mobile

Application d'étude de la Torah avec support mobile via Capacitor.js.

## Développement Web

```bash
npm run dev
```

## Build pour Mobile

### Prérequis
- **Android** : Android Studio installé
- **iOS** : Xcode installé (macOS uniquement)

### Commandes

```bash
# Build et synchronisation


# Ouvrir Android Studio
npm run android

# Ouvrir Xcode (macOS uniquement)
npm run ios

# Synchroniser les changements
npm run sync
```

## Structure Mobile

- `capacitor.config.ts` - Configuration Capacitor
- `src/capacitor.ts` - Utilitaires Capacitor
- `android/` - Projet Android (généré automatiquement)
- `ios/` - Projet iOS (généré automatiquement)

## Fonctionnalités Mobile

- ✅ Application native Android/iOS
- ✅ Écran de démarrage personnalisé
- ✅ Barre de statut configurée
- ✅ Clavier adaptatif
- ✅ Détection de plateforme
- ✅ Gestion offline basique

## Déploiement

1. **Web** : Déployé automatiquement sur Netlify
2. **Android** : Générer APK via Android Studio
3. **iOS** : Générer IPA via Xcode

## Notes

- L'application fonctionne en mode hybride (WebView)
- Toutes les fonctionnalités web sont disponibles sur mobile
- Les API natives peuvent être ajoutées selon les besoins