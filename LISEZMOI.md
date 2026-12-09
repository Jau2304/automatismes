# Automatismes 1re STMG

Application d'entraînement aux automatismes, pensée pour le téléphone.
La progression de chaque élève est enregistrée sur son propre téléphone
(aucune donnée n'est envoyée en ligne).

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page de l'app (contient le numéro de version) |
| `exercices.js` | **Le contenu** : thèmes, automatismes, fiches, générateurs de questions |
| `app.js` | Fonctionnement : écrans, séries, sauvegarde, stats, mises à jour |
| `maths.js` | Lecture et vérification des réponses, mise en forme des nombres |
| `style.css` | Apparence |
| `version.json` | Numéro de la dernière version publiée |
| `manifest.json`, `icon-*.png` | Installation sur l'écran d'accueil |

## Activer un thème

Dans `exercices.js`, tout en bas, chaque thème a deux réglages :

- `visible: true` : le thème apparaît (sinon il est grisé « Bientôt ») ;
- `serieBac: true` : il entre dans la série bac.

Un thème ne devient actif que s'il contient des automatismes.

Pour masquer un seul automatisme (par exemple pas encore étudié en classe),
ajouter `actif: false,` juste sous sa ligne `id: "…",`.

## Publier une mise à jour

1. Modifier les fichiers voulus.
2. Dans **index.html**, changer le numéro de la ligne marquée ★ :
   `<meta name="version-app" content="0.4">`
3. Dans **version.json**, mettre le même numéro : `{ "version": "0.4" }`.
4. Envoyer tous les fichiers modifiés **dans un seul commit**
   (Add file → Upload files → Commit changes).

Après quelques minutes, les élèves voient le bandeau
« Nouvelle version disponible » (jamais pendant une série).
Leur progression est conservée.

## À ne jamais faire

- Renommer le dépôt (l'adresse changerait et les élèves perdraient leur progression).
- Changer `CLE_SAUVEGARDE` dans app.js.
- Changer l'identifiant (`id`) d'un thème ou d'un automatisme existant.
