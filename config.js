"use strict";

/* ============================================================
   RÉGLAGES DU PROFESSEUR
   C'est le seul fichier à modifier pour ces deux réglages.
   ============================================================ */

const CONFIG = {

  /* ---------- Signalements ----------
     Collez ici, entre les guillemets, le « lien pré-rempli » du formulaire Google
     (les 8 champs remplis avec 1, 2, 3… 8, dans l'ordre : Version, Classe, Automatisme,
     Variante, Énoncé, Réponse de l'élève, Réponse attendue, Commentaire).
     Tant que c'est vide, le bouton « Signaler un problème » n'apparaît pas. */
  SIGNALEMENT: "https://docs.google.com/forms/d/e/1FAIpQLSfYJC7nJCdLf_D7H8uddAXkbkvR43on_UY0eiJUrReoapOrBA/viewform?usp=pp_url&entry.1448808533=1&entry.1304022408=2&entry.30287106=3&entry.1755989677=4&entry.1674900057=5&entry.1036773289=6&entry.1084743745=7&entry.1152872568=8",

  /* ---------- Message de nouveautés ----------
     Affiché une fois, au premier lancement après la mise à jour vers cette version
     (les nouveaux élèves ne le voient pas). Pour aller à la ligne : \n
     Facultatif : classes: ["2nde"] pour ne l'afficher qu'à certaines classes
     (1stmg, 1spe, 2nde). Les anciens messages peuvent rester : seul celui
     de la version en cours compte. */
  NOUVEAUTES: [
    {
      version: "0.11",
      texte: "Nouveautés de cette version :\n• Dans chaque thème, des interrupteurs te permettent de choisir ce qui peut tomber dans la série mélangée. Pratique pour retirer un chapitre pas encore terminé en classe.\n• Tes stats sont plus détaillées : dans l'onglet Stats, touche un thème pour voir ta réussite pour chaque automatisme.\n• Tu repères une erreur dans une question ou une correction ? Touche « ⚠️ Signaler un problème » sous la correction. C'est anonyme, et ça m'aide beaucoup à améliorer l'app !"
    }
  ]
};
