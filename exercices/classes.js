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
       pris(AUTOS_FONCTIONS_AFFINES, ["aff-coefficients", "aff-signe"])
                                             → seulement certains
       regle(auto, { … })                    → avec des réglages propres
         à cette classe (voir la fonction regle() plus bas).

   ⚠ Ne jamais changer l'id d'une classe, d'un thème ou d'un automatisme :
     la progression des élèves y est liée.
   ============================================================ */

/* ---------- Outils pour composer les listes ---------- */

// Tous les automatismes d'un fichier de la banque
function tous(banque) { return banque.slice(); }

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
      { id: "calcul-litteral", titre: "Calcul littéral", visible: true, serieBac: true, automatismes: tous(AUTOS_CALCUL_LITTERAL) },
      { id: "fonctions", titre: "Généralités sur les fonctions", visible: true, serieBac: true, automatismes: tous(AUTOS_FONCTIONS) },
      { id: "fonctions-affines", titre: "Fonctions affines et droites", visible: true, serieBac: true, automatismes: tous(AUTOS_FONCTIONS_AFFINES) },
      { id: "suites", titre: "Suites numériques", visible: true, serieBac: true, automatismes: tous(AUTOS_SUITES) },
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
    themes: []
  },

  {
    id: "2nde",
    nom: "Seconde",
    court: "2de",
    serieMelangee: "Série mélangée",
    seriesMelangees: "Séries mélangées",
    themes: []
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
  { id: "suites", titre: "Suites numériques", automatismes: AUTOS_SUITES }
];
