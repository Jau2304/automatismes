# Automatismes 1re STMG

Application d'entraînement aux automatismes, pensée pour le téléphone.
La progression de chaque élève est enregistrée sur son propre téléphone
(aucune donnée n'est envoyée en ligne).

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page de l'app (contient le numéro de version) |
| `exercices/` | **Le contenu**, un fichier par thème (voir ci-dessous) |
| `rendu.js` | Mise en page d'une question (énoncé, graphique, tableau, corrigé), commune à l'app et à la page de relecture |
| `relecture.html` | Page de relecture pour le professeur (non reliée à l'app des élèves) |
| `app.js` | Fonctionnement : écrans, séries, sauvegarde, stats, mises à jour |
| `maths.js` | Lecture et vérification des réponses, mise en forme des nombres |
| `style.css` | Apparence |
| `version.json` | Numéro de la dernière version publiée |
| `manifest.json`, `icon-*.png` | Installation sur l'écran d'accueil |

## Le dossier `exercices/`

| Fichier | Contenu |
| --- | --- |
| `outils.js` | Outils communs (tirage des variantes, remplissage des modèles, courbes, intervalles…) |
| `proportions.js`, `evolutions.js`, `calcul-numerique.js`, `calcul-litteral.js`, `fonctions.js`, `fonctions-affines.js`, `suites.js` | Les automatismes de la banque, utilisés par la 1re STMG (et en partie par la 1re Spé) |
| `nombres.js`, `algebre.js`, `second-degre.js`, `suites-ag.js`, `derivation.js` | Les automatismes ajoutés pour la 1re Spé (v0.9) |
| `ensembles.js`, `arithmetique.js`, `racines.js`, `ensembles-nombres.js`, `reperage.js` | Les automatismes ajoutés pour la Seconde (v0.10), qui utilise aussi des automatismes des autres fichiers |
| `classes.js` | **Les classes** (1re STMG, 1re Spé maths, 2de) : pour chacune, ses thèmes et les automatismes qu'elle prend dans la banque |

Dans un fichier de thème, chaque automatisme a un `modele` qui contient **tous les textes** :
énoncés, réponse, corrigé, astuce, messages d'erreur, éventuellement découpés en `variantes`.
Les mots entre accolades, comme `{total}`, sont remplacés par les valeurs tirées au hasard.
Pour corriger une formulation, il suffit de modifier le texte dans le `modele`,
en gardant les mots entre accolades. La page `relecture.html` montre tout cela
avec des exemples.

Les fichiers de thème forment une **banque commune** à toutes les classes.
Pour ajouter un fichier à la banque : le créer dans `exercices/`, l'ajouter dans
`classes.js` (liste `BANQUE` en bas, et dans les thèmes des classes concernées)
et dans la liste des fichiers chargés de `index.html` et `relecture.html`.

## Les classes

Chaque élève choisit sa classe dans son profil (il peut en changer dans l'onglet Stats).
Chaque classe a sa propre progression : changer de classe ne perd rien.

Dans `classes.js`, une classe compose ses thèmes avec les automatismes de la banque :

- `tous(AUTOS_PROPORTIONS)` : tous ceux d'un fichier ;
- `pris(AUTOS_FONCTIONS_AFFINES, ["aff-coefficients", "aff-signe"])` : seulement certains ;
- `regle(automatisme, { … })` : avec des réglages propres à cette classe
  (titre, part de questions difficiles, variantes retirées ou passées en facile/difficile,
  poids). Le mode d'emploi est en commentaire au-dessus de la fonction `regle`.

Un même automatisme peut ainsi apparaître dans plusieurs classes,
avec des réglages différents, sans être recopié.

## Activer un thème

Dans `exercices/classes.js`, chaque thème d'une classe a deux réglages :

- `visible: true` : le thème apparaît (sinon il est grisé « Bientôt ») ;
- `serieBac: true` : il entre dans la série mélangée (« Série bac »).

Un thème ne devient actif que s'il contient des automatismes.

Pour masquer un seul automatisme (par exemple pas encore étudié en classe),
ajouter `actif: false,` juste sous sa ligne `id: "…",` (dans le fichier du thème).

## Publier une mise à jour

1. Modifier les fichiers voulus.
2. Dans **index.html**, changer le numéro de la ligne marquée ★ :
   `<meta name="version-app" content="0.10">`
3. Dans **version.json**, mettre le même numéro : `{ "version": "0.10" }`.
4. Envoyer tous les fichiers modifiés **dans un seul commit**
   (Add file → Upload files → Commit changes). Pour le dossier `exercices/`,
   glisser le dossier entier dans la zone d'envoi : GitHub garde son nom.

Après quelques minutes, les élèves voient le bandeau
« Nouvelle version disponible » (jamais pendant une série).
Leur progression est conservée.

## À ne jamais faire

- Renommer le dépôt (l'adresse changerait et les élèves perdraient leur progression).
- Changer `CLE_SAUVEGARDE` dans app.js.
- Changer l'identifiant (`id`) d'une classe, d'un thème ou d'un automatisme existant.

## Formats de réponse

- **Nombre, fraction, pourcentage** : clavier habituel.
- **Expression** (touche x en italique, distincte du ×) ; la touche ^ apparaît quand il faut une puissance (2^n).
- **Égalité complète** : pour les équations de droites et de tangentes (touches y et =)
  et pour les suites (touches uₙ₊₁, uₙ et =). Si l'élève oublie « y = », on le lui demande
  sans compter la réponse fausse.
- **Réponse à choisir** (croissante / décroissante, arithmétique / géométrique, ℕ ℤ 𝔻 ℚ ℝ…) :
  des boutons remplacent le clavier.
- **Racines carrées** (touche √) : la valeur exacte simplifiée est exigée (5√2 et pas √50,
  pas de racine au dénominateur) ; une forme juste mais non simplifiée est signalée sans être comptée fausse.
- **Coordonnées** : (x ; y), l'ordre est contrôlé.
- **Ensemble vide** : touche ∅ pour les équations sans solution et les ensembles vides.
- **Écriture scientifique, produit de facteurs premiers, quotient unique** : la forme est contrôlée.
