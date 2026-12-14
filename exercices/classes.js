"use strict";

/* ============================================================
   LES CLASSES ET LEURS THÈMES
   ------------------------------------------------------------
   Les automatismes sont rangés dans une banque commune (un fichier
   par thème : proportions.js, evolutions.js…). Chaque classe pioche
   dans cette banque pour composer SES thèmes. Un même automatisme
   peut donc servir à plusieurs classes, avec des réglages différents.

   Pour une classe :
   - visible: true / false sur un thème : il apparaît ou il est grisé (« Bientôt »)
   - serieBac: true : le thème peut entrer dans la série aléatoire
   - automatismes : la liste de ceux de la banque, dans l'ordre voulu.
       tous(AUTOS_PROPORTIONS)               → tous ceux d'un fichier
       tous(AUTOS_SUITES, { "suite-variation": false })
                                             → tous sauf un (ou avec des réglages)
       pris(AUTOS_FONCTIONS_AFFINES, ["aff-coefficients", "aff-signe"])
                                             → seulement certains
       regle(auto, { … })                    → avec des réglages propres
         à cette classe (voir la fonction regle() plus bas).

   ⚠ Ne jamais changer l'id d'une classe, d'un thème ou d'un automatisme :
     la progression des élèves y est liée.
   ============================================================ */

/* ---------- Outils pour composer les listes ---------- */

// Tous les automatismes d'un fichier. Facultatif : des réglages par id,
// false pour en retirer un, ou des réglages comme pour regle() :
//   tous(AUTOS_SUITES, { "suite-variation": false, "suite-explicite": { variantes: { quotient: false } } })
function tous(banque, reglages) {
  reglages = reglages || {};
  Object.keys(reglages).forEach(function (id) {
    if (!banque.some(function (a) { return a.id === id; })) throw new Error("Automatisme inconnu : " + id);
  });
  return banque.filter(function (a) { return reglages[a.id] !== false; })
    .map(function (a) { return reglages[a.id] ? regle(a, reglages[a.id]) : a; });
}

// Seulement certains automatismes d'un fichier (par leur id), dans l'ordre donné
function pris(banque, ids) {
  return ids.map(function (id) {
    const a = banque.find(function (x) { return x.id === id; });
    if (!a) throw new Error("Automatisme inconnu : " + id);
    return a;
  });
}

// Un automatisme avec des réglages propres à une classe. Réglages possibles :
//   titre: "…"                  autre titre affiché
//   actif: false                masqué pour l'instant (pas encore étudié)
//   bientot: true               affiché grisé « Bientôt » dans le thème, sans question
//   frequence: 2                fréquence d'apparition dans les séries du thème et les séries
//                                 aléatoires (1 par défaut : tous les automatismes d'un thème
//                                 tombent aussi souvent ; 2 = deux fois plus souvent)
//   variantes: {                une ligne par variante à changer (par son nom de code « cle ») :
//     "fraction": false,          → variante retirée pour cette classe
//     "double": { poids: 3 }      → variante tirée plus souvent (poids 1 par défaut :
//                                   une variante de poids 3 tombe trois fois plus
//                                   souvent qu'une variante de poids 1)
//   }
// Les variantes non citées restent comme dans la banque.
function regle(auto, r) {
  const a = Object.create(auto);   // même automatisme, réglages à part
  if (r.titre) a.titre = r.titre;
  if (r.actif === false) a.actif = false;
  if (r.bientot) a.bientot = true;
  if (r.frequence !== undefined) a.frequence = r.frequence;
  const m = Object.assign({}, auto.modele);
  if (r.variantes && m.variantes) {
    Object.keys(r.variantes).forEach(function (cle) {
      if (!m.variantes.some(function (V) { return V.cle === cle; })) throw new Error(auto.id + " : variante inconnue « " + cle + " »");
    });
    m.variantes = m.variantes
      .filter(function (V) { return r.variantes[V.cle] !== false; })
      .map(function (V) { return r.variantes[V.cle] ? Object.assign({}, V, r.variantes[V.cle]) : V; });
  }
  a.modele = m;
  return a;
}


/* ---------- Renommages et réinitialisations ----------
   Les stats des élèves sont rattachées à l'id de chaque automatisme et au
   nom de code (cle) de chaque variante.
   - Renommer l'id d'un automatisme : ajouter ici "ancien-id": "nouvel-id",
     et ses stats suivent (laisser la ligne en place ensuite).
   - Remettre à zéro les stats d'un automatisme profondément modifié : ajouter
     reinit: 1 dans sa définition (à côté de son id), puis 2 la fois suivante, etc. */

const RENOMMAGES = {
  // "ancien-id": "nouvel-id",
};


/* ---------- Automatismes annoncés (« Bientôt »), sans contenu pour l'instant ---------- */

const BIENTOT_MODELISER_INEQUATION = { id: "eq-modeliser-inequation", titre: "Modéliser par une inéquation", bientot: true };


/* ---------- Les classes ---------- */

const CLASSES = [

  {
    id: "1stmg",
    nom: "Première STMG",
    court: "1re STMG",
    serieMelangee: "Série aléatoire",
    seriesMelangees: "Séries aléatoires",
    themes: [
      { id: "proportions", titre: "Proportions et pourcentages", visible: true, serieBac: true, automatismes: tous(AUTOS_PROPORTIONS) },
      { id: "evolutions", titre: "Taux d'évolution", visible: true, serieBac: true, automatismes: tous(AUTOS_EVOLUTIONS) },
      { id: "calcul-numerique", titre: "Calcul numérique", visible: true, serieBac: true, automatismes: tous(AUTOS_CALCUL_NUMERIQUE) },
      { id: "calcul-litteral", titre: "Calcul littéral", visible: true, serieBac: true, automatismes: tous(AUTOS_CALCUL_LITTERAL, {
        "lit-developper": { variantes: { ir: false } },
        "lit-factoriser": { variantes: { ir: false, parenthese: false, k: { poids: 8 }, x: { poids: 4 }, kx: { poids: 3 } } }
      }).concat([regle(pris(AUTOS_ALGEBRE, ["eq-carre"])[0], { variantes: { "x2-racine": false, "simple-racine": false } })]) },
      { id: "fonctions", titre: "Généralités sur les fonctions", visible: true, serieBac: true, automatismes: tous(AUTOS_FONCTIONS) },
      { id: "fonctions-affines", titre: "Fonctions affines et droites", visible: true, serieBac: true, automatismes: tous(AUTOS_FONCTIONS_AFFINES, {
        "aff-quelle-droite": false
      }) },
      { id: "suites", titre: "Suites numériques", visible: true, serieBac: true, automatismes: tous(AUTOS_SUITES, {
        "suite-variation": false,
        "suite-algo": false,
        "suite-explicite": { variantes: { quotient: false, "puissance-affine": false, affine: { poids: 9 }, carre: { poids: 6 }, complet: { poids: 2 }, puissance: { poids: 2 } } },
        "suite-recurrence": { variantes: { "avec-n": false, carre: false } },
        "suite-modeliser": { variantes: { "hausse-ajout": false, "retrait-pourcentage": false } }
      }) },
      { id: "second-degre", titre: "Second degré", visible: false, serieBac: false, automatismes: [] },
      { id: "probabilites", titre: "Probabilités", visible: false, serieBac: false, automatismes: [] }
    ]
  },

  {
    id: "1spe",
    nom: "Première spécialité maths",
    court: "1re Spé maths",
    serieMelangee: "Série aléatoire",
    seriesMelangees: "Séries aléatoires",
    themes: [
      { id: "calcul-numerique", titre: "Calcul numérique", visible: true, serieBac: true, automatismes:
        pris(AUTOS_CALCUL_NUMERIQUE, ["num-fractions-somme", "num-fractions-produit", "num-puissances-10"])
          .concat(tous(AUTOS_NOMBRES, { "num-priorites": false, "num-arrondi": false, "num-scientifique": false })) },
      { id: "calcul-litteral", titre: "Calcul littéral et équations", visible: true, serieBac: true, automatismes:
        pris(AUTOS_CALCUL_LITTERAL, ["lit-reduire", "lit-developper", "lit-factoriser", "lit-equations", "lit-produit-nul"])
          .concat(pris(AUTOS_ALGEBRE, ["eq-carre", "eq-quotient-nul", "lit-inequations", "eq-quotients", "eq-identite-remarquable"]),
                  pris(AUTOS_CALCUL_LITTERAL, ["lit-exprimer"]), pris(AUTOS_ALGEBRE, ["lit-formule"])) },
      { id: "signes", titre: "Signe d'une expression", visible: true, serieBac: true, automatismes:
        pris(AUTOS_FONCTIONS_AFFINES, ["aff-signe"]).concat(pris(AUTOS_ALGEBRE, ["sgn-factorise"])) },
      { id: "proportions", titre: "Proportions et pourcentages", visible: true, serieBac: true, automatismes: tous(AUTOS_PROPORTIONS) },
      { id: "evolutions", titre: "Taux d'évolution", visible: true, serieBac: true, automatismes: tous(AUTOS_EVOLUTIONS) },
      { id: "fonctions", titre: "Généralités sur les fonctions", visible: true, serieBac: true, automatismes: tous(AUTOS_FONCTIONS) },
      { id: "fonctions-affines", titre: "Fonctions affines et droites", visible: true, serieBac: true, automatismes:
        tous(AUTOS_FONCTIONS_AFFINES, { "aff-signe": false }) },
      { id: "second-degre", titre: "Second degré", visible: true, serieBac: true, automatismes: tous(AUTOS_SECOND_DEGRE) },
      { id: "suites", titre: "Suites : généralités", visible: true, serieBac: true, automatismes: tous(AUTOS_SUITES, {
        "suite-explicite": { variantes: { affine: { poids: 9 }, carre: { poids: 6 }, complet: { poids: 2 }, puissance: { poids: 2 }, quotient: { poids: 2 }, "puissance-affine": { poids: 2 } } },
        "suite-recurrence": { variantes: { ajout: { poids: 4 }, fois: { poids: 4 }, affine: { poids: 4 }, "avec-n": { poids: 1 }, carre: { poids: 1 } } },
        "suite-modeliser": { variantes: { hausse: { poids: 2 }, baisse: { poids: 2 }, ajout: { poids: 2 }, retrait: { poids: 2 }, mixte: { poids: 1 }, "hausse-ajout": { poids: 1 }, "retrait-pourcentage": { poids: 1 }, double: { poids: 1 } } }
      }) },
      { id: "suites-arith", titre: "Suites arithmétiques", visible: true, serieBac: true, automatismes: tous(AUTOS_SUITES_ARITH) },
      { id: "suites-geo", titre: "Suites géométriques", visible: true, serieBac: true, automatismes: tous(AUTOS_SUITES_GEO) },
      { id: "derivation", titre: "Dérivation", visible: true, serieBac: true, automatismes: tous(AUTOS_DERIVATION) },
      { id: "statistiques", titre: "Statistiques", visible: false, serieBac: false, automatismes: [] },
      { id: "geometrie", titre: "Géométrie", visible: false, serieBac: false, automatismes: [] },
      { id: "probabilites", titre: "Probabilités", visible: false, serieBac: false, automatismes: [] }
    ]
  },

  {
    id: "2nde",
    nom: "Seconde",
    court: "2de",
    serieMelangee: "Série aléatoire",
    seriesMelangees: "Séries aléatoires",
    themes: [
      { id: "ensembles", titre: "Généralités sur les ensembles", visible: true, serieBac: true, automatismes: tous(AUTOS_ENSEMBLES) },
      { id: "calcul-numerique", titre: "Calcul numérique", visible: true, serieBac: true, automatismes:
        pris(AUTOS_NOMBRES, ["num-priorites"]).concat(pris(AUTOS_CALCUL_NUMERIQUE, ["num-relatifs", "num-fractions-somme", "num-fractions-produit"]), pris(AUTOS_NOMBRES, ["num-arrondi"])) },
      { id: "calcul-litteral", titre: "Calcul littéral", visible: true, serieBac: true, automatismes:
        pris(AUTOS_CALCUL_LITTERAL, ["lit-reduire", "lit-developper", "lit-factoriser"]).concat(pris(AUTOS_ALGEBRE, ["lit-meme-denominateur", "lit-simplifier-quotient"])) },
      { id: "arithmetique", titre: "Arithmétique", visible: true, serieBac: true, automatismes: tous(AUTOS_ARITHMETIQUE) },
      { id: "puissances-racines", titre: "Puissances et racines carrées", visible: true, serieBac: true, automatismes:
        pris(AUTOS_NOMBRES, ["num-puissances"]).concat(pris(AUTOS_CALCUL_NUMERIQUE, ["num-puissances-10"]), pris(AUTOS_NOMBRES, ["num-scientifique"]), tous(AUTOS_RACINES)) },
      { id: "ensembles-nombres", titre: "Ensembles de nombres et intervalles", visible: true, serieBac: true, automatismes: tous(AUTOS_ENSEMBLES_NOMBRES) },
      { id: "equations", titre: "Équations et inéquations", visible: true, serieBac: true, automatismes:
        pris(AUTOS_CALCUL_LITTERAL, ["lit-equations", "lit-produit-nul"]).concat(
          pris(AUTOS_ALGEBRE, ["eq-carre", "eq-quotient-nul", "lit-inequations", "eq-quotients", "eq-identite-remarquable"]),
          [regle(pris(AUTOS_ALGEBRE, ["eq-mise-en-equation"])[0], { bientot: true }), BIENTOT_MODELISER_INEQUATION]) },
      { id: "reperage", titre: "Repérage dans le plan", visible: true, serieBac: true, automatismes: tous(AUTOS_REPERAGE) }
    ]
  }
];


/* ---------- La banque complète (pour la page de relecture) ---------- */

const BANQUE = [
  { id: "proportions", titre: "Proportions et pourcentages", automatismes: AUTOS_PROPORTIONS },
  { id: "evolutions", titre: "Taux d'évolution", automatismes: AUTOS_EVOLUTIONS },
  { id: "calcul-numerique", titre: "Calcul numérique", automatismes: AUTOS_CALCUL_NUMERIQUE },
  { id: "calcul-litteral", titre: "Calcul littéral", automatismes: AUTOS_CALCUL_LITTERAL },
  { id: "fonctions", titre: "Généralités sur les fonctions", automatismes: AUTOS_FONCTIONS },
  { id: "fonctions-affines", titre: "Fonctions affines et droites", automatismes: AUTOS_FONCTIONS_AFFINES },
  { id: "suites", titre: "Suites numériques", automatismes: AUTOS_SUITES },
  { id: "nombres", titre: "Nombres (puissances, comparaisons, unités)", automatismes: AUTOS_NOMBRES },
  { id: "algebre", titre: "Algèbre (inéquations, formules, signes)", automatismes: AUTOS_ALGEBRE },
  { id: "second-degre", titre: "Second degré", automatismes: AUTOS_SECOND_DEGRE },
  { id: "suites-arith", titre: "Suites arithmétiques", automatismes: AUTOS_SUITES_ARITH },
  { id: "suites-geo", titre: "Suites géométriques", automatismes: AUTOS_SUITES_GEO },
  { id: "derivation", titre: "Dérivation", automatismes: AUTOS_DERIVATION },
  { id: "ensembles", titre: "Ensembles", automatismes: AUTOS_ENSEMBLES },
  { id: "arithmetique", titre: "Arithmétique", automatismes: AUTOS_ARITHMETIQUE },
  { id: "racines", titre: "Racines carrées", automatismes: AUTOS_RACINES },
  { id: "ensembles-nombres", titre: "Ensembles de nombres, intervalles, valeur absolue", automatismes: AUTOS_ENSEMBLES_NOMBRES },
  { id: "reperage", titre: "Repérage dans le plan", automatismes: AUTOS_REPERAGE }
];
