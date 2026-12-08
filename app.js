"use strict";

/* ============================================================
   Réglages
   ============================================================ */

// Numéro affiché en bas de l'écran : changez-le à chaque mise à jour
// pour vérifier sur le téléphone que la nouvelle version est arrivée.
const VERSION_APP = "0.1 (maquette)";

// Nom de la sauvegarde dans la mémoire du téléphone. NE PAS CHANGER :
// sinon les élèves perdraient leur progression.
const CLE_SAUVEGARDE = "automatismes-stmg";

// Version du FORMAT de la sauvegarde (pas de l'app).
// À n'augmenter que si la structure des données change, en ajoutant
// alors une étape dans migrer().
const FORMAT_SAUVEGARDE = 1;


/* ============================================================
   Sauvegarde (localStorage)
   ============================================================ */

function stockageDisponible() {
  try {
    const test = "__test__";
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

function lireSauvegarde() {
  try {
    const texte = localStorage.getItem(CLE_SAUVEGARDE);
    if (!texte) return null;
    return migrer(JSON.parse(texte));
  } catch (e) {
    return null;
  }
}

function ecrireSauvegarde(donnees) {
  try {
    localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(donnees));
    return true;
  } catch (e) {
    return false;
  }
}

function effacerSauvegarde() {
  try { localStorage.removeItem(CLE_SAUVEGARDE); } catch (e) { /* rien */ }
}

// Convertit une ancienne sauvegarde vers le format actuel.
// Exemple pour plus tard :
//   if (d.format === 1) { d.historique = []; d.format = 2; }
function migrer(d) {
  if (!d || typeof d !== "object" || !d.profil) return null;
  // (aucune migration pour l'instant : format 1)
  return d;
}

function nouvelleSauvegarde(pseudo) {
  const maintenant = new Date().toISOString();
  return {
    format: FORMAT_SAUVEGARDE,
    profil: { pseudo: pseudo, creeLe: maintenant },
    visites: 1,
    derniereVisite: maintenant,
    progression: {}   // plus tard : { "pourcent-evol-03": { reussites: 2, essais: 3 }, ... }
  };
}

// Demande au navigateur de ne pas effacer la sauvegarde
// en cas de manque de place (pris en compte surtout par Chrome).
function demanderStockagePersistant() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () {});
  }
}


/* ============================================================
   Détection de l'appareil
   ============================================================ */

function estIOS() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
         (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function estInstallee() {
  return window.matchMedia("(display-mode: standalone)").matches ||
         window.navigator.standalone === true;
}


/* ============================================================
   Affichage
   ============================================================ */

const $ = function (id) { return document.getElementById(id); };

function formaterDate(iso) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long",
    hour: "2-digit", minute: "2-digit"
  });
}

function afficherProfil() {
  $("ecran-accueil").hidden = true;
  $("ecran-profil").hidden = false;
}

function afficherAccueil(donnees, visitePrecedente) {
  $("ecran-profil").hidden = true;
  $("ecran-accueil").hidden = false;

  $("nom-eleve").textContent = donnees.profil.pseudo;
  $("info-creation").textContent = formaterDate(donnees.profil.creeLe);
  $("info-visites").textContent = donnees.visites;

  if (visitePrecedente) {
    $("ligne-derniere").hidden = false;
    $("info-derniere").textContent = formaterDate(visitePrecedente);
  } else {
    $("ligne-derniere").hidden = true;
  }
}

function afficherConseilInstallation(profilExiste) {
  if (estInstallee()) return;
  const boite = $("conseil-installation");

  if (estIOS()) {
    // Sur iPhone, l'icône de l'écran d'accueil a sa propre mémoire,
    // distincte de Safari : il faut installer AVANT de créer le profil.
    boite.innerHTML = profilExiste
      ? "📲 Pour retrouver facilement l'app, touche <strong>Partager</strong> puis " +
        "<strong>Sur l'écran d'accueil</strong>. Attention&nbsp;: sur iPhone, " +
        "l'icône aura sa propre mémoire, il faudra recréer ton profil depuis l'icône."
      : "📲 <strong>Avant de créer ton profil</strong>, touche <strong>Partager</strong> " +
        "puis <strong>Sur l'écran d'accueil</strong>, et ouvre l'app depuis l'icône.";
  } else {
    boite.innerHTML =
      "📲 Pour retrouver facilement l'app, ouvre le menu <strong>⋮</strong> de Chrome " +
      "puis <strong>Ajouter à l'écran d'accueil</strong>.";
  }
  boite.hidden = false;
}


/* ============================================================
   Démarrage
   ============================================================ */

function demarrer() {
  $("version-app").textContent = VERSION_APP;

  if (!stockageDisponible()) {
    $("alerte-stockage").hidden = false;
  }

  const donnees = lireSauvegarde();
  afficherConseilInstallation(donnees !== null);

  if (donnees) {
    // Lancement suivant : on recharge le profil et on compte la visite
    const visitePrecedente = donnees.derniereVisite;
    donnees.visites += 1;
    donnees.derniereVisite = new Date().toISOString();
    ecrireSauvegarde(donnees);
    afficherAccueil(donnees, visitePrecedente);
  } else {
    // Premier lancement
    afficherProfil();
  }
}

$("form-profil").addEventListener("submit", function (e) {
  e.preventDefault();
  const pseudo = $("pseudo").value.trim().replace(/\s+/g, " ");
  const erreur = $("erreur-pseudo");

  if (pseudo.length < 2) {
    erreur.textContent = "Ton pseudo doit contenir au moins 2 caractères.";
    erreur.hidden = false;
    return;
  }
  erreur.hidden = true;

  const donnees = nouvelleSauvegarde(pseudo);
  if (!ecrireSauvegarde(donnees)) {
    $("alerte-stockage").hidden = false;
  }
  demanderStockagePersistant();
  $("pseudo").blur();
  afficherAccueil(donnees, null);
});

$("bouton-effacer").addEventListener("click", function () {
  if (confirm("Effacer ton profil et toute ta progression sur ce téléphone ?")) {
    effacerSauvegarde();
    $("pseudo").value = "";
    afficherProfil();
  }
});

demarrer();
