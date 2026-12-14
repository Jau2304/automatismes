"use strict";

/* ============================================================
   AUTOMATHS — RÉGLAGES DU PROFESSEUR
   ============================================================ */

const CONFIG = {

  /* ---------- Numéro de version ----------
     À changer à chaque mise à jour, ici et nulle part ailleurs.
     Avant la 1.0 : 0.x pour une version publiée (0.12), 0.x.y pour une version de test (0.11.3).
     À partir de la 1.0 : 1.x pour une nouveauté majeure, 1.x.y pour une version publiée
     intermédiaire, 1.x.y.z pour une version de test.
     Garder les guillemets droits. */
  VERSION: "0.12",

  /* ---------- Signalements ----------
     Collez ici, entre les guillemets, le « lien pré-rempli » du formulaire Google
     (les 8 champs remplis avec 1, 2, 3… 8, dans l'ordre : Version, Classe, Automatisme,
     Variante, Énoncé, Réponse de l'élève, Réponse attendue, Commentaire).
     Tant que c'est vide, le bouton « Signaler un problème » n'apparaît pas. */
  SIGNALEMENT: "https://docs.google.com/forms/d/e/1FAIpQLSfYJC7nJCdLf_D7H8uddAXkbkvR43on_UY0eiJUrReoapOrBA/viewform?usp=pp_url&entry.1448808533=1&entry.1304022408=2&entry.30287106=3&entry.1755989677=4&entry.1674900057=5&entry.1036773289=6&entry.1084743745=7&entry.1152872568=8",

  /* ---------- Message de nouveautés ----------
     Une entrée par version PUBLIÉE (aucune pour les versions de test), la plus récente
     en haut. Au premier lancement après une mise à jour, chaque élève voit, une seule fois,
     les messages de toutes les versions publiées depuis sa dernière visite (la plus récente
     d'abord, chacune sous son numéro s'il y en a plusieurs). Les nouveaux profils ne voient rien.
     Le numéro doit être celui qui sera mis dans VERSION à la publication : un message
     d'un numéro plus grand que la version en cours n'est pas encore affiché.
     - general : pour tout le monde (affiché en premier) ;
     - 1stmg, 1spe, 2nde : pour une seule classe (affiché après le message général).
     Chaque partie est facultative : laisser "" pour ne rien afficher.
     Pour aller à la ligne : \n. Pas de guillemets droits " à l'intérieur d'un texte
     (les guillemets « » et les apostrophes ne posent pas de problème).
     Garder les anciens messages : ils servent aux élèves qui ont sauté des versions. */
  /* Série Révision (temporaire) : un bouton sous la série aléatoire, pour les classes listées.
     10 questions tirées parmi les automatismes donnés (par leur id), sans tenir compte des
     interrupteurs. Pour la retirer : REVISION: null. */
  REVISION: {
    titre: "Série Révision",
    "1spe": ["der-taux", "der-nombre-derive", "der-approx", "der-lecture", "der-tangente",
             "sag-nature", "suite-algo",
             "sa-modeliser", "sa-explicite", "sa-raison", "sa-terme", "sa-variation", "sa-graphique", "sa-somme",
             "sg-modeliser", "sg-explicite", "sg-terme", "sg-variation", "sg-somme"],
    "2nde": ["enb-decimal", "enb-plus-petit", "enb-intervalle", "enb-representer", "enb-union-intersection", "enb-valeur-absolue", "enb-abs-intervalle",
             "lit-equations", "lit-produit-nul", "eq-carre", "eq-quotient-nul", "lit-inequations", "eq-quotients"]
  },

  NOUVEAUTES: [
    {
      version: "0.12",
      general: "Nouveautés de cette version :\n• L'app s'appelle désormais Automaths !\n• La série mélangée devient la « Série aléatoire ».\n• Un interrupteur sous chaque thème permet de l'inclure ou non, de même pour chaque automatisme dans un thème.",
      "1stmg": "",
      "1spe": "• Refonte du thème de la dérivation.\n• Refonte du thème des équations et inéquations.\n• Les suites sont maintenant en trois thèmes : généralités, arithmétiques et géométriques.\n• Nouvelle « Série Révision » pour préparer l'évaluation du 17/12.",
      "2nde": "• Refonte du thème des équations et inéquations.\n• Refonte du thème des ensembles de nombres et intervalles.\n• Nouvelle « Série Révision » pour préparer l'évaluation du 18/12."
    },
    {
      version: "0.11",
      general: "Nouveautés de cette version :\n• Dans chaque thème, des interrupteurs te permettent de choisir ce qui peut tomber dans la série mélangée. Pratique pour retirer un chapitre pas encore terminé en classe.\n• Tes stats sont plus détaillées : dans l'onglet Stats, touche un thème pour voir ta réussite pour chaque automatisme.\n• Tu repères une erreur dans une question ou une correction ? Touche « ⚠️ Signaler un problème » sous la correction. C'est anonyme, et ça m'aide beaucoup à améliorer l'app !"
    }
  ]
};
