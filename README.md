# 🐾 Chat’mineur pour Android

Un démineur félin autonome, en français. Quatre modes : Chaton, Matou, Félin expert et Infini. Le jeu, la playlist chill, le miaulement de défaite et les meilleurs scores sont locaux. Le bouton 🔊 coupe ou réactive la musique et les effets. Aucun serveur, compte, ni accès Internet n'est nécessaire pour jouer.

## Produire l'APK avec GitHub

1. Crée un dépôt GitHub **privé** si tu ne souhaites pas partager les sources.
2. Décompresse ce projet et envoie son contenu à la racine du dépôt, sur la branche `main` (y compris le dossier caché `.github`).
3. Dans GitHub, ouvre **Actions → Compiler Chatmineur pour Android**. Si nécessaire, clique sur **Run workflow**.
4. Après une compilation réussie, télécharge l'artifact **Chatmineur-Android** à la fin de l'exécution et décompresse-le.
5. Transfère `Chatmineur.apk` sur ton téléphone puis ouvre-le depuis le gestionnaire de fichiers. Android peut demander une autorisation d'installation pour cette source : vérifie que le fichier provient bien de ton propre dépôt avant de l'autoriser.

L'APK de test est signé automatiquement par Android Gradle. Il convient à une installation personnelle. Sans clé de signature stable, une compilation ultérieure peut nécessiter la désinstallation de l'ancienne version, ce qui efface ses records.

## Compiler sur ordinateur

Ouvre le dossier dans Android Studio, avec JDK 17, Android SDK 35 et Gradle 8.9, ou exécute :

```bash
gradle assembleDebug
```

Le fichier se trouvera dans `app/build/outputs/apk/debug/app-debug.apk`. La toute première compilation nécessite un accès Internet pour les outils et dépendances, mais pas le jeu installé.

## Jouer dans un navigateur

Le fichier `app/src/main/assets/index.html` s'ouvre dans un navigateur avec les trois autres fichiers du même dossier. Aucun framework ni dépendance externe. Le mode Infini génère des grilles à la difficulté croissante et enregistre le meilleur nombre de victoires consécutives.

## Tests

```bash
node --test tests/engine.test.cjs
```

Les tests JavaScript vérifient les trois niveaux, 100 grilles du mode Infini et les conditions de défaite. La compilation et le test sur un appareil Android restent à effectuer.

## À faire

- Possibilité de zoomer la partie "avec scroll sur souris ou avec les doigts"
- Ajouter une version anglaise
- Regarder jeu pour que sa dépasse pas la limite
- Un système de pièce lors d'une partie remportée avec une boutique
