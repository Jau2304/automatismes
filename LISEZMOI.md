# Automaths

Application d'entraînement aux automatismes de mathématiques (1re STMG, 1re spécialité, 2de), pensée pour le téléphone.
La progression de chaque élève est enregistrée sur son propre téléphone
(aucune donnée n'est envoyée en ligne).

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page de l'app (contient le numéro de version) |
| `exercices/` | **Le contenu**, un fichier par thème (voir ci-dessous) |
| `config.js` | **Vos réglages** : lien du formulaire de signalement, message de nouveautés |
| `rendu.js` | Mise en page d'une question (énoncé, graphique, tableau, corrigé), commune à l'app et à la page de relecture |
| `relecture.html` | Page de relecture pour le professeur (non reliée à l'app des élèves) |
| `app.js` | Fonctionnement : écrans, séries, sauvegarde, stats, mises à jour |
| `maths.js` | Lecture et vérification des réponses, mise en forme des nombres |
| `style.css` | Apparence |
| `version.json` | Ne plus y toucher : il sert seulement aux téléphones restés en v0.11 ou avant, pour qu'ils voient le bandeau de mise à jour |
| `dev/` | Outils de test (non chargés par l'app), voir `dev/LISEZMOI.md` |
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
  (titre, variantes retirées, poids des variantes). Le mode d'emploi est en commentaire au-dessus de la fonction `regle`.

Un même automatisme peut ainsi apparaître dans plusieurs classes,
avec des réglages différents, sans être recopié.

## Activer un thème

Dans `exercices/classes.js`, chaque thème d'une classe a deux réglages :

- `visible: true` : le thème apparaît (sinon il est grisé « Bientôt ») ;
- `serieBac: true` : il peut entrer dans la série aléatoire.

Un thème ne devient actif que s'il contient des automatismes.

Pour masquer un seul automatisme (par exemple pas encore étudié en classe),
ajouter `actif: false,` juste sous sa ligne `id: "…",` (dans le fichier du thème).
Pour l'annoncer grisé avec « Bientôt » dans la page du thème (sans question) :
`regle(automatisme, { bientot: true })` dans `classes.js`.

## Publier une mise à jour

1. Modifier les fichiers voulus.
2. Dans **config.js**, changer `VERSION` (c'est le seul endroit), et écrire si besoin
   le message de nouveautés de cette version.
3. Envoyer tous les fichiers modifiés **dans un seul commit**
   (Add file → Upload files → Commit changes). Pour le dossier `exercices/`,
   glisser le dossier entier dans la zone d'envoi : GitHub garde son nom.

Après quelques minutes, les élèves voient le bandeau
« Nouvelle version disponible » (jamais pendant une série).
Leur progression est conservée.

## À ne jamais faire

- Renommer le dépôt (l'adresse changerait et les élèves perdraient leur progression).
- Changer `CLE_SAUVEGARDE` dans app.js.
- Changer l'identifiant (`id`) d'une classe, d'un thème ou d'un automatisme existant
  (sauf en le déclarant dans `RENOMMAGES`, voir plus bas), ou le nom de code (`cle`) d'une variante.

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
- **Solutions avec √** (par ex. x² = 12) : chaque solution peut s'écrire avec √, la forme simplifiée est exigée (2√3).
- **Deux cases** (équations avec quotients) : une case pour les valeurs interdites, une pour les solutions ; l'élève touche une case pour la remplir. La question est juste si les deux cases le sont.
- **Inégalité** (lire un intervalle) : x > 3, 3 < x, −2 ≤ x < 5, et « ou » pour une réunion ; toute écriture juste est acceptée.
- **Nature d'une suite** : trois boutons ; « arithmétique » ou « géométrique » fait apparaître une case pour la raison.
- **Programme Python à trous** : jusqu'à trois cases dans le code ; chaque case est comparée en valeur (u = u + 3 et u = 3 + u sont acceptés) ; pour une condition de boucle, le symbole est contrôlé.
- **Coordonnées** : (x ; y), l'ordre est contrôlé.
- **Ensemble vide** : touche ∅ pour les équations sans solution et les ensembles vides.
- **Écriture scientifique, produit de facteurs premiers, quotient unique** : la forme est contrôlée.

## Version de test (avant de publier)

1. Un second dépôt GitHub dont le nom **finit par `-test`** (par exemple `automatismes-test`),
   publié avec GitHub Pages comme le premier. Son adresse : `https://VOTRE-NOM.github.io/automatismes-test/`.
2. On y dépose exactement les mêmes fichiers. L'app reconnaît seule qu'elle est la version
   de test : bandeau rouge « VERSION DE TEST », et sauvegarde séparée (elle ne touche jamais
   à celle de la vraie app sur le même téléphone).
3. Quand tout va bien, on dépose les mêmes fichiers dans le dépôt officiel.

## Signalements des élèves

Le bouton « ⚠️ Signaler un problème » (sous chaque correction) envoie, sans le pseudo :
version, classe, automatisme, variante, énoncé, réponse de l'élève, réponse attendue, commentaire.
Ils arrivent dans le formulaire Google, et dans le tableur qui lui est associé.

Mise en place (une seule fois) : créer le formulaire (8 questions « Paragraphe » dans cet ordre :
Version, Classe, Automatisme, Variante, Énoncé, Réponse de l'élève, Réponse attendue, Commentaire ;
ne pas collecter les adresses e-mail), puis **⋮ → Obtenir le lien prérempli**, remplir les champs
avec 1, 2… 8, copier le lien et le coller dans `config.js` (ligne `SIGNALEMENT`).
⚠ Ne jamais mettre dans le code le lien de partage du tableur : il donnerait accès aux réponses.

## Numérotation des versions

- Avant la 1.0 : **0.x** pour une version publiée (0.11, 0.12…), **0.x.y** pour une version
  de test (0.11.1, 0.11.2…), visible seulement dans le dépôt de test.
- La **1.0** sortira quand le contenu des trois classes sera relu pour toute l'année.
- Ensuite : **1.x** pour une nouveauté majeure (1.1, 1.2…), **1.x.y** pour une version publiée
  intermédiaire, **1.x.y.z** pour une version de test.
- Le numéro est libre : une version de test 0.11.7 concluante peut être publiée sous le
  numéro 0.12 en changeant seulement `VERSION` dans `config.js`.

## Message de nouveautés

Dans `config.js`, dans `NOUVEAUTES`, une entrée par version publiée :
`{ version: "0.12", general: "…", "1stmg": "…", "1spe": "…", "2nde": "…" }`.
Chaque élève voit une fois, au premier lancement après la mise à jour, le message général
puis celui de sa classe. Chaque partie est facultative.
Les anciens messages restent dans la liste : un élève qui a sauté plusieurs versions
voit ceux de toutes les versions publiées depuis sa dernière visite.
Pas d'entrée pour une version de test. Un message dont le numéro dépasse la version en cours
attend la publication : on peut donc l'écrire à l'avance sous le futur numéro (par exemple 0.12).

## Statistiques

Les réponses sont comptées **par variante** (type d'exercice) : nombre de réponses, réponses justes,
et les 10 dernières. Les stats d'un automatisme et d'un thème sont recalculées à partir de là :
on peut donc déplacer un automatisme d'un thème à l'autre sans rien perdre.
- Renommer l'id d'un automatisme : l'ajouter dans `RENOMMAGES` (`exercices/classes.js`).
- Remettre à zéro les stats d'un automatisme : ajouter `reinit: 1` dans sa définition (puis 2, 3…).

## Séries aléatoires

Sur l'accueil, chaque thème a un interrupteur « Inclure ce thème dans les séries aléatoires » ;
dans un thème, chaque automatisme a le sien (il ne compte que si le thème est inclus).
C'est propre à chaque élève et à chaque classe. Les réglages `visible` et `serieBac`
du professeur restent prioritaires.

## Fréquence des variantes

Chaque variante a un `poids` (1 par défaut) : une variante de poids 3 tombe trois fois plus
souvent qu'une variante de poids 1. La page de relecture affiche la part de chaque variante.
Pour changer les poids dans une seule classe : `regle` dans `classes.js`
(par exemple `"lit-factoriser": { variantes: { k: { poids: 8 } } }`).
Certains automatismes piochent aussi leurs valeurs dans deux listes (simples / moins simples) :
les valeurs moins simples tombent environ une fois sur cinq.

## Fréquence des automatismes dans un thème

Dans une série sur un thème (et dans les séries aléatoires), chaque automatisme a une
fréquence d'apparition : 1 par défaut, donc tous tombent aussi souvent. Pour rendre un
automatisme plus fréquent dans un thème : `regle(automatisme, { frequence: 2 })` dans
`classes.js` (ou `"id": { frequence: 2 }` dans les réglages de `tous(…)`). La page de
relecture affiche la part de chaque automatisme dans les thèmes qui l'utilisent.

## Série Révision (temporaire)

`REVISION` dans `config.js` : pour chaque classe, la liste des automatismes (par leur id)
d'une évaluation. Un bouton « Série Révision » apparaît alors sous la série aléatoire :
10 questions tirées dans cette liste, corrigées une par une, sans tenir compte des
interrupteurs. `REVISION: null` la retire.
