# Enveloppes — installer sur ta tablette

## 1. Mettre les fichiers en ligne (nécessaire pour l'installer comme une app)
Une PWA doit être servie en HTTPS. Le plus simple et 100% gratuit :

**Option Netlify Drop (le plus rapide, 2 min, sans compte requis) :**
1. Va sur https://app.netlify.com/drop depuis un ordinateur ou ta tablette
2. Glisse-dépose le dossier `finance-app` (avec index.html, app.js, manifest.json, sw.js, icons/) directement sur la page
3. Netlify te donne une URL du type `https://ton-nom-au-hasard.netlify.app`
4. Ouvre cette URL dans Chrome sur ta tablette

**Alternative : GitHub Pages**
1. Crée un dépôt GitHub, mets-y les fichiers
2. Active GitHub Pages dans Settings > Pages
3. Ton URL sera `https://tonpseudo.github.io/nom-du-repo`

## 2. Installer l'app sur l'écran d'accueil
1. Ouvre l'URL dans **Chrome** sur ta tablette Lenovo
2. Menu (⋮) en haut à droite → **"Installer l'application"** ou **"Ajouter à l'écran d'accueil"**
3. Une icône "Enveloppes" apparaît sur ton écran d'accueil, comme une vraie app
4. Ouvre-la : elle se lance en plein écran, sans barre d'adresse

## 3. Activer les notifications
Dans l'app → icône ⚙ (réglages) → **"Activer les notifications"**. Accepte la demande du navigateur.

⚠️ **Limite honnête** : comme il n'y a pas de serveur derrière cette app, les notifications ne peuvent apparaître que quand tu **ouvres l'app**. Un vrai rappel qui arrive tout seul le samedi, même app fermée, demanderait un serveur (hors scope d'un weekend). Deux solutions simples en attendant :
- Ouvre l'app le samedi matin, la bannière de rappel s'affichera automatiquement.
- Ou configure une **alarme native** sur ta tablette (Horloge) le samedi à l'heure de ton choix, qui te dira d'ouvrir l'app.

## 4. Tes données
Tout est stocké **en local sur ta tablette** (rien n'est envoyé sur internet). Si tu changes de tablette ou vides le cache du navigateur, tu perds tes données — pense à faire un export régulier via ⚙ → **"Exporter mes données"** (télécharge un fichier `.json` de sauvegarde).

## 5. Modifier l'app toi-même
Les fichiers sont en HTML/CSS/JS pur (`index.html`, `app.js`) — pas de build, pas de dépendances. Tu peux les éditer directement avec Acode ou Spck sur ta tablette, puis re-déployer sur Netlify (glisser à nouveau le dossier, ou connecter le déploiement continu à un dépôt GitHub pour que ça se mette à jour tout seul).

## Structure du projet
```
finance-app/
├── index.html      → structure + design
├── app.js          → toute la logique (données, calculs, graphiques)
├── manifest.json   → configuration PWA (nom, icône, couleurs)
├── sw.js           → service worker (fonctionnement hors-ligne)
└── icons/          → icônes de l'app
```
