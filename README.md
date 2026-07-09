# Silence — Apprends la LSF à la webcam

Un site statique (HTML/CSS/JavaScript, **sans framework ni build**) qui utilise
ta webcam pour t'aider à apprendre quelques lettres de l'alphabet de la
**Langue des Signes Française (LSF)**, à la manière de Duolingo.

- 10 lettres détectées en temps réel grâce à [MediaPipe Hands](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker)
- 3 leçons courtes, score de confiance, validation par maintien du geste
- Série quotidienne, XP, progression — stockés en `localStorage`
- 100 % local : aucune image ne quitte ton navigateur

> ⚠️ Avertissement : ce site est un **prototype pédagogique**. Il ne remplace
> pas un cours avec un·e interprète LSF ou un·e enseignant·e sourd·e.

## Démo en local

Tu peux ouvrir `index.html` directement dans ton navigateur — mais la
caméra et `getUserMedia` exigent un contexte sécurisé (HTTPS ou
`localhost`). Le moyen le plus simple :

```bash
# avec Python 3
python3 -m http.server 8000

# ou avec Node
npx serve .
```

Puis ouvre [http://localhost:8000](http://localhost:8000).

## Déploiement sur GitHub Pages

1. Pousse le projet sur un dépôt GitHub (branche `main`).
2. Dans **Settings → Pages**, choisis :
   - **Source** : *Deploy from a branch*
   - **Branch** : `main` / `/ (root)`
3. GitHub te donne une URL en `https://<utilisateur>.github.io/<dépôt>/`.
4. C'est en ligne. La caméra fonctionne en HTTPS — parfait.

> Astuce : la racine est servie telle quelle. Tu n'as besoin d'aucune
> étape de build. `index.html` charge directement les dépendances depuis
> le CDN `cdn.jsdelivr.net` (MediaPipe) et `fonts.googleapis.com` (Inter/Fraunces).

## Structure du projet

```
.
├── index.html              ← entrée HTML, charge CSS + scripts
├── style.css               ← thème minimaliste éditorial
├── js/
│   ├── lessons.js          ← données des 3 leçons
│   ├── hand-tracker.js     ← wrapper MediaPipe Hands (UMD via CDN)
│   ├── sign-detector.js    ← détection heuristique des 10 lettres LSF
│   ├── store.js            ← localStorage : série, XP, lettres validées
│   └── app.js              ← routeur SPA + vues (home, leçons, pratique, à propos)
└── README.md
```

Aucun `node_modules`, aucun build, aucune TypeScript. Tout est lisible
dans le navigateur sans transformation.

## Stack

- **HTML / CSS / JS standards**, sans framework.
- **MediaPipe Hands** chargé via le CDN jsDelivr en `UMD`. Aucun bundler.
- **Google Fonts** : Inter (texte) et Fraunces (titres & accents).
- **Stockage** : `localStorage` uniquement.

## Lettres détectées

| Lettre | Signe                                                      |
|--------|------------------------------------------------------------|
| A      | Poing fermé, pouce sur le côté.                            |
| B      | Quatre doigts tendus, pouce replié sur la paume.           |
| V      | Index et majeur en V, écartés.                             |
| L      | Pouce et index forment un L perpendiculaire.               |
| Y      | Pouce et auriculaire tendus (geste « appelle »).           |
| W      | Index, majeur et annulaire dressés.                        |
| I      | Auriculaire seul pointé vers le haut.                      |
| U      | Index et majeur dressés et serrés l'un contre l'autre.      |
| D      | Index tendu, les autres doigts touchent le pouce.          |
| Cinq   | Main ouverte, les cinq doigts écartés.                     |

La détection repose sur des règles heuristiques appliquées aux 21
repères anatomiques fournis par MediaPipe Hands. Elle est **sensible à
l'angle, à la lumière et à la qualité de la caméra**. Les lettres à
deux mains et les signes composés ne sont pas couverts.

## Limitations honnêtes

- Pas de ML entraîné — la reconnaissance est heuristique.
- Pas conçue pour mobile (le modèle MediaPipe est plus lourd sur petit écran).
- Pas de dictionnaire de mots — uniquement l'alphabet.
- Pour un apprentissage sérieux : cours avec un·e enseignant·e sourd·e ou
  un·e interprète LSF.

## Permissions

La page demandera l'accès à la caméra *uniquement quand* tu cliques
« Activer la caméra » dans une leçon. Tu peux la couper à tout moment avec
le bouton « Couper la caméra ».

## Licence

À toi de choisir — `MIT` recommandé si tu veux que la communauté puisse
contribuer librement.
