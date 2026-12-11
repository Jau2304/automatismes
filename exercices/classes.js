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
   - serieBac: true : le thème entre dans la série mélangée (série bac)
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
//   partDifficile: 0.3          part des questions difficiles (0.2 par défaut)
//   variantes: {                une ligne par variante à changer (par son nom de code « cle ») :
//     "fraction": false,          → variante retirée pour cette classe
//     "double": { niveau: "facile", poids: 3 }
//                                 → variante passée en facile, tirée plus souvent
//   }
// Les variantes non citées restent comme dans la banque.
function regle(auto, r) {
  const a = Object.create(auto);   // même automatisme, réglages à part
  if (r.titre) a.titre = r.titre;
  if (r.actif === false) a.actif = false;
  const m = Object.assign({}, auto.modele);
  if (r.partDifficile !== undefined) m.partDifficile = r.partDifficile;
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


/* ---------- Les classes ---------- */

const CLASSES = [

  {
    id: "1stmg",
    nom: "Première STMG",
    court: "1re STMG",
    serieMelangee: "Série bac",
    seriesMelangees: "Séries bac",
    themes: [
      { id: "proportions", titre: "Proportions et pourcentages", visible: true, serieBac: true, automatismes: tous(AUTOS_PROPORTIONS) },
      { id: "evolutions", titre: "Taux d'évolution", visible: true, serieBac: true, automatismes: tous(AUTOS_EVOLUTIONS) },
      { id: "calcul-numerique", titre: "Calcul numérique", visible: true, serieBac: true, automatismes: tous(AUTOS_CALCUL_NUMERIQUE) },
      { id: "calcul-litteral", titre: "Calcul littéral", visible: true, serieBac: true, automatismes: tous(AUTOS_CALCUL_LITTERAL, {
        "lit-developper": { variantes: { ir: false } },
        "lit-factoriser": { variantes: { ir: false, parenthese: false } }
      }) },
      { id: "fonctions", titre: "Généralités sur les fonctions", visible: true, serieBac: true, automatismes: tous(AUTOS_FONCTIONS) },
      { id: "fonctions-affines", titre: "Fonctions affines et droites", visible: true, serieBac: true, automatismes: tous(AUTOS_FONCTIONS_AFFINES, {
        "aff-quelle-droite": false
      }) },
      { id: "suites", titre: "Suites numériques", visible: true, serieBac: true, automatismes: tous(AUTOS_SUITES, {
        "suite-variation": false,
        "suite-explicite": { variantes: { quotient: false, "puissance-affine": false } },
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
    serieMelangee: "Série bac",
    seriesMelangees: "Séries bac",
    themes: [
      { id: "calcul-numerique", titre: "Calcul numérique", visible: true, serieBac: true, automatismes:
        pris(AUTOS_CALCUL_NUMERIQUE, ["num-fractions-somme", "num-fractions-produit", "num-puissances-10"])
          .concat(tous(AUTOS_NOMBRES, { "num-priorites": false, "num-arrondi": false, "num-scientifique": false })) },
      { id: "calcul-litteral", titre: "Calcul littéral et équations", visible: true, serieBac: true, automatismes:
        pris(AUTOS_CALCUL_LITTERAL, ["lit-reduire", "lit-developper", "lit-factoriser", "lit-equations"])
          .concat(pris(AUTOS_ALGEBRE, ["lit-inequations"]), pris(AUTOS_CALCUL_LITTERAL, ["lit-produit-nul", "lit-exprimer"]), pris(AUTOS_ALGEBRE, ["lit-formule"])) },
      { id: "signes", titre: "Signe d'une expression", visible: true, serieBac: true, automatismes:
        pris(AUTOS_FONCTIONS_AFFINES, ["aff-signe"]).concat(pris(AUTOS_ALGEBRE, ["sgn-factorise"])) },
      { id: "proportions", titre: "Proportions et pourcentages", visible: true, serieBac: true, automatismes: tous(AUTOS_PROPORTIONS) },
      { id: "evolutions", titre: "Taux d'évolution", visible: true, serieBac: true, automatismes: tous(AUTOS_EVOLUTIONS) },
      { id: "fonctions", titre: "Généralités sur les fonctions", visible: true, serieBac: true, automatismes: tous(AUTOS_FONCTIONS) },
      { id: "fonctions-affines", titre: "Fonctions affines et droites", visible: true, serieBac: true, automatismes:
        tous(AUTOS_FONCTIONS_AFFINES, { "aff-signe": false }) },
      { id: "second-degre", titre: "Second degré", visible: true, serieBac: true, automatismes: tous(AUTOS_SECOND_DEGRE) },
      { id: "suites", titre: "Suites : généralités", visible: true, serieBac: true, automatismes: tous(AUTOS_SUITES, {
        "suite-explicite": { partDifficile: 0.35 },
        "suite-recurrence": { partDifficile: 0.35 },
        "suite-modeliser": { partDifficile: 0.35 }
      }) },
      { id: "suites-ag", titre: "Suites arithmétiques et géométriques", visible: true, serieBac: true, automatismes: tous(AUTOS_SUITES_AG) },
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
    serieMelangee: "Série mélangée",
    seriesMelangees: "Séries mélangées",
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
        pris(AUTOS_CALCUL_LITTERAL, ["lit-equations", "lit-produit-nul"]).concat(pris(AUTOS_ALGEBRE, ["eq-carre", "eq-quotient-nul", "lit-inequations", "eq-mise-en-equation"])) },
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
  { id: "suites-ag", titre: "Suites arithmétiques et géométriques", automatismes: AUTOS_SUITES_AG },
  { id: "derivation", titre: "Dérivation", automatismes: AUTOS_DERIVATION },
  { id: "ensembles", titre: "Ensembles", automatismes: AUTOS_ENSEMBLES },
  { id: "arithmetique", titre: "Arithmétique", automatismes: AUTOS_ARITHMETIQUE },
  { id: "racines", titre: "Racines carrées", automatismes: AUTOS_RACINES },
  { id: "ensembles-nombres", titre: "Ensembles de nombres, intervalles, valeur absolue", automatismes: AUTOS_ENSEMBLES_NOMBRES },
  { id: "reperage", titre: "Repérage dans le plan", automatismes: AUTOS_REPERAGE }
];
