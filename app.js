"use strict";

/* ============================================================
   Réglages
   ============================================================ */

// Version de l'app : réglée dans config.js (CONFIG.VERSION).
const VERSION_APP = typeof CONFIG !== "undefined" && CONFIG.VERSION ? CONFIG.VERSION : "?";

// Nom de la sauvegarde dans la mémoire du téléphone. NE JAMAIS CHANGER.
const CLE_SAUVEGARDE = "automatismes-stmg";
// Version de test : dépôt dont le nom finit par « -test » (ou adresse avec ?test).
// Elle a sa propre sauvegarde, pour ne jamais toucher à celle de la vraie app.
const ESSAI = /-test(\/|$)/.test(location.pathname) || /[?&]test\b/.test(location.search);
const CLE = CLE_SAUVEGARDE + (ESSAI ? "-test" : "");
// Version du FORMAT de la sauvegarde (voir migrer()).
const FORMAT_SAUVEGARDE = 3;

const NB_QUESTIONS_THEME = 10;
const NB_QUESTIONS_AUTO = 3;
const NB_QUESTIONS_BAC = 10;
const CLASSE_PAR_DEFAUT = "1stmg";   // classe des profils créés avant la v0.8
const MAX_HISTORIQUE = 500;   // réponses gardées pour les stats (par classe)
const MAX_SERIES = 200;       // séries gardées pour les stats (par classe)
const NB_RECENTES = 10;       // pour chaque variante, on garde les 10 dernières réponses


/* ============================================================
   Sauvegarde (localStorage)
   ============================================================ */

let donnees = null;   // sauvegarde de l'élève, en mémoire

function stockageDisponible() {
  try {
    localStorage.setItem("__test__", "1");
    localStorage.removeItem("__test__");
    return true;
  } catch (e) { return false; }
}

function lireSauvegarde() {
  try {
    const texte = localStorage.getItem(CLE);
    if (!texte) return null;
    return migrer(JSON.parse(texte));
  } catch (e) { return null; }
}

function ecrireSauvegarde() {
  try {
    localStorage.setItem(CLE, JSON.stringify(donnees));
    return true;
  } catch (e) { return false; }
}

function effacerSauvegarde() {
  try { localStorage.removeItem(CLE); } catch (e) { /* rien */ }
}

// Convertit une ancienne sauvegarde au format actuel et complète
// les champs manquants (un champ nouveau = une valeur par défaut).
// Format 2 (v0.8) : une progression séparée par classe, dans d.classes.
function migrer(d) {
  if (!d || typeof d !== "object" || !d.profil) return null;
  if (typeof d.visites !== "number") d.visites = 1;
  delete d.progression;   // champ vide des versions 0.1 et 0.2
  if (!d.profil.classe) d.profil.classe = CLASSE_PAR_DEFAUT;
  if (!d.classes || typeof d.classes !== "object") d.classes = {};
  // Format 1 : historique et séries à la racine = progression de 1re STMG.
  // (Aussi le cas d'un téléphone revenu un moment sur une ancienne version :
  //  on fusionne au lieu d'écraser.)
  if (Array.isArray(d.historique) || Array.isArray(d.series)) {
    const p = progressionDe(d, CLASSE_PAR_DEFAUT);
    p.historique = fusionner(p.historique, d.historique || []).slice(-MAX_HISTORIQUE);
    p.series = fusionner(p.series, d.series || []).slice(-MAX_SERIES);
    delete d.historique;
    delete d.series;
  }
  progressionDe(d, d.profil.classe);
  // Automatismes renommés (voir RENOMMAGES dans exercices/classes.js) : leurs stats suivent
  Object.keys(d.classes).forEach(function (c) {
    const st = d.classes[c].stats;
    Object.keys(RENOMMAGES).forEach(function (ancien) {
      if (!st[ancien]) return;
      const nouveau = RENOMMAGES[ancien];
      if (!st[nouveau]) st[nouveau] = st[ancien];
      else Object.keys(st[ancien].v).forEach(function (cle) {
        const a = st[ancien].v[cle], b = st[nouveau].v[cle];
        st[nouveau].v[cle] = b ? { n: a.n + b.n, ok: a.ok + b.ok, d: (a.d + b.d).slice(-NB_RECENTES), t: Math.max(a.t, b.t) } : a;
      });
      delete st[ancien];
    });
  });
  d.format = FORMAT_SAUVEGARDE;
  return d;
}

// Réunit deux listes datées (champ t) sans doublon, dans l'ordre chronologique
function fusionner(a, b) {
  const vus = {}, r = [];
  a.concat(b).forEach(function (x) {
    const cle = JSON.stringify(x);
    if (!vus[cle]) { vus[cle] = true; r.push(x); }
  });
  return r.sort(function (x, y) { return x.t - y.t; });
}

function progressionDe(d, classeId) {
  let p = d.classes[classeId];
  if (!p || typeof p !== "object") p = d.classes[classeId] = {};
  if (!Array.isArray(p.historique)) p.historique = [];   // { a: automatisme, th: thème, ok: bool, t: date (ms) }
  if (!Array.isArray(p.series)) p.series = [];           // { t, type, th, a, score, sur, duree (s) }
  // Choix de l'élève pour les séries aléatoires (thèmes et automatismes exclus)
  if (!p.exclus || typeof p.exclus !== "object") p.exclus = {};
  if (!Array.isArray(p.exclus.themes)) p.exclus.themes = [];
  if (!Array.isArray(p.exclus.autos)) p.exclus.autos = [];
  // Statistiques par variante : stats[automatisme] = { r: réinitialisation, v: { variante: { n, ok, d, t } } }
  // (n réponses, ok justes, d = les dernières réponses "1"/"0", t = date de la dernière)
  // Format 3 : reconstruites une fois à partir de l'historique (variante inconnue « ? »)
  if (!p.stats || typeof p.stats !== "object") {
    p.stats = {};
    p.historique.forEach(function (e) { ajouterStat(p, e.a, e.v || "?", e.ok, e.t, 0); });
  }
  return p;
}

// Ajoute une réponse aux stats d'une variante
function ajouterStat(p, autoId, variante, ok, t, reinit) {
  let sa = p.stats[autoId];
  if (!sa || (sa.r || 0) !== (reinit || 0)) sa = p.stats[autoId] = { r: reinit || 0, v: {} };
  const sv = sa.v[variante] || (sa.v[variante] = { n: 0, ok: 0, d: "", t: 0 });
  sv.n++;
  if (ok) sv.ok++;
  sv.d = (sv.d + (ok ? "1" : "0")).slice(-NB_RECENTES);
  sv.t = t;
}

// Progression de la classe choisie dans le profil
function prog() {
  return progressionDe(donnees, donnees.profil.classe);
}

function nouvelleSauvegarde(pseudo, classeId) {
  const maintenant = new Date().toISOString();
  const d = {
    format: FORMAT_SAUVEGARDE,
    profil: { pseudo: pseudo, creeLe: maintenant, classe: classeId },
    nouveautesVues: VERSION_APP,
    visites: 1,
    derniereVisite: maintenant,
    classes: {}
  };
  progressionDe(d, classeId);
  return d;
}

function demanderStockagePersistant() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(function () {});
  }
}


/* ============================================================
   Outils
   ============================================================ */

const $ = function (id) { return document.getElementById(id); };

function formaterDuree(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function formaterDateCourte(t) {
  return new Date(t).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

function estIOS() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
         (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function estInstallee() {
  return window.matchMedia("(display-mode: standalone)").matches ||
         window.navigator.standalone === true;
}

function classeActuelle() {
  const id = donnees ? donnees.profil.classe : CLASSE_PAR_DEFAUT;
  return CLASSES.find(function (c) { return c.id === id; }) || CLASSES[0];
}

// Les thèmes de la classe choisie dans le profil
function themes() {
  return classeActuelle().themes;
}

function trouverTheme(id) {
  return themes().find(function (t) { return t.id === id; }) || null;
}

function trouverAuto(id) {
  for (const th of themes()) {
    for (const a of th.automatismes) if (a.id === id) return { theme: th, auto: a };
  }
  return null;
}

// Automatismes actifs d'un thème (actif: false = masqué, pas encore au programme)
// (bientot: true = affiché grisé « Bientôt » dans la page du thème, sans question)
function autosActifs(th) {
  return th.automatismes.filter(function (a) { return a.actif !== false && !a.bientot; });
}

function themesActifs() {
  return themes().filter(function (t) { return t.visible && autosActifs(t).length > 0; });
}

function themesBac() {
  return themesActifs().filter(function (t) { return t.serieBac; });
}


/* ============================================================
   État de l'app et navigation
   ------------------------------------------------------------
   Chaque écran est une entrée de l'historique du navigateur :
   le bouton « retour » d'Android ramène à l'écran précédent.
   ============================================================ */

const etat = {
  ecran: "accueil",     // profil | accueil | theme | serie | recap | stats
  themeId: null,
  serie: null,
  fiche: null,          // id de l'automatisme dont la fiche est ouverte
  recapOuverts: {},
  statsOuverts: {},     // thèmes dépliés dans l'écran Stats
  signalement: null,    // { i: numéro de la question, envoi: "", "en-cours", "ok", "erreur" }
  classeChoisie: null,  // classe choisie à la création du profil
  message: ""
};

function naviguer(ecran, params, remplacer) {
  etat.ecran = ecran;
  if (params && params.themeId) etat.themeId = params.themeId;
  const s = { ecran: ecran, themeId: etat.themeId };
  if (remplacer) history.replaceState(s, "");
  else history.pushState(s, "");
  afficher(true);
}

function retour() {
  history.back();
}

window.addEventListener("popstate", function (e) {
  const s = e.state || { ecran: "accueil" };

  if (etat.signalement) fermerSignalement();
  // 1. Une fiche ouverte se ferme d'abord
  if (etat.fiche && !s.fiche) {
    etat.fiche = null;
    afficherFiche();
    return;
  }
  // 2. Quitter une série en cours demande confirmation
  const serie = etat.serie;
  if (etat.ecran === "serie" && serie && !serie.terminee && !serie.abandon) {
    if (!confirm("Abandonner la série en cours ?")) {
      history.pushState({ ecran: "serie", themeId: etat.themeId }, "");
      return;
    }
    etat.serie = null;
  }
  if (etat.ecran === "recap") etat.serie = null;

  // 3. Écran demandé (une série ou un bilan sans série en mémoire -> accueil)
  let ecran = s.ecran || "accueil";
  if ((ecran === "serie" || ecran === "recap") && !etat.serie) ecran = "accueil";
  if (ecran === "theme" && !trouverTheme(s.themeId)) ecran = "accueil";
  if (!donnees) ecran = "profil";
  etat.ecran = ecran;
  if (s.themeId) etat.themeId = s.themeId;
  afficher(true);
});


/* ============================================================
   Affichage
   ============================================================ */

function afficher(nouvelEcran) {
  let html = "";
  switch (etat.ecran) {
    case "profil": html = ecranProfil(); break;
    case "accueil": html = ecranAccueil(); break;
    case "theme": html = ecranTheme(); break;
    case "serie": html = ecranSerie(); break;
    case "recap": html = ecranRecap(); break;
    case "stats": html = ecranStats(); break;
  }
  $("app").innerHTML = html;
  if (nouvelEcran) window.scrollTo(0, 0);
  majBandeauMaj();
  if (etat.ecran === "serie") majChrono();
}

function barreNav(actif) {
  return '<nav class="nav">' +
    '<button class="nav-bouton' + (actif === "accueil" ? " actif" : "") + '" data-action="nav-accueil">' +
      '<span class="nav-icone">🏠</span>Entraînement</button>' +
    '<button class="nav-bouton' + (actif === "stats" ? " actif" : "") + '" data-action="nav-stats">' +
      '<span class="nav-icone">📊</span>Stats</button>' +
    '</nav>';
}

function couleurReussite(n, pct) {
  if (n < 5) return "gris";
  if (pct >= 80) return "vert";
  if (pct >= 50) return "orange";
  return "rouge";
}

// Stats d'un automatisme : cumul de ses variantes.
// n et ok portent sur les réponses récentes (les 10 dernières de chaque variante),
// total sur toutes les réponses depuis le début.
function statsAuto(a) {
  const sa = prog().stats[a.id];
  const r = { n: 0, ok: 0, total: 0, justes: 0 };
  if (sa && (sa.r || 0) === (a.reinit || 0)) {
    Object.keys(sa.v).forEach(function (cle) {
      const sv = sa.v[cle];
      r.n += sv.d.length;
      r.ok += sv.d.split("").filter(function (c) { return c === "1"; }).length;
      r.total += sv.n;
      r.justes += sv.ok;
    });
  }
  r.pct = r.n ? Math.round(100 * r.ok / r.n) : 0;
  return r;
}

// Stats d'un thème : recalculées à partir des automatismes qu'il contient aujourd'hui
function statsTheme(themeId) {
  const th = trouverTheme(themeId);
  const r = { n: 0, ok: 0, total: 0, justes: 0 };
  if (th) autosActifs(th).forEach(function (a) {
    const s = statsAuto(a);
    r.n += s.n; r.ok += s.ok; r.total += s.total; r.justes += s.justes;
  });
  r.pct = r.n ? Math.round(100 * r.ok / r.n) : 0;
  return r;
}

// Choix de l'élève pour les séries aléatoires
function themeExclu(th) { return prog().exclus.themes.indexOf(th.id) >= 0; }
function autoExclu(a) { return prog().exclus.autos.indexOf(a.id) >= 0; }
function basculer(liste, id) {
  const i = liste.indexOf(id);
  if (i >= 0) liste.splice(i, 1); else liste.push(id);
  ecrireSauvegarde();
}
// Série Révision (config.js, REVISION) : liste d'automatismes de la classe, ou rien
function listeRevision() {
  const R = typeof CONFIG !== "undefined" && CONFIG.REVISION;
  const l = R && R[donnees.profil.classe];
  return Array.isArray(l) && l.length ? l : null;
}
function titreRevision() { return (CONFIG.REVISION && CONFIG.REVISION.titre) || "Série Révision"; }
// Les paires [thème, automatisme] de la Série Révision (les interrupteurs ne comptent pas)
function poolRevision() {
  const pool = [];
  for (const id of listeRevision() || []) {
    for (const th of classeActuelle().themes) {
      const a = th.visible !== false && autosActifs(th).find(function (x) { return x.id === id; });
      if (a) { pool.push([th, a]); break; }
    }
  }
  return pool;
}
// Les paires [thème, automatisme] qui peuvent tomber dans la série aléatoire
function poolMelange() {
  const pool = [];
  for (const th of themesBac()) {
    if (themeExclu(th)) continue;
    for (const a of autosActifs(th)) if (!autoExclu(a)) pool.push([th, a]);
  }
  return pool;
}


/* ---------- Écran : création du profil ---------- */

function ecranProfil() {
  let conseil = "";
  if (estIOS() && !estInstallee()) {
    conseil = '<div class="conseil">📲 <strong>Avant de créer ton profil</strong>, touche ' +
      '<strong>Partager</strong> puis <strong>Sur l\'écran d\'accueil</strong>, ' +
      'et ouvre l\'app depuis l\'icône.</div>';
  }
  return '<div class="ecran sans-nav">' +
    '<header class="bandeau"><h1>Automaths</h1></header>' +
    '<main>' + alerteStockage() + conseil +
      '<section class="carte">' +
        '<h2>Bienvenue&nbsp;!</h2>' +
        '<p>Choisis un pseudo et ta classe pour créer ton profil. Ta progression sera enregistrée sur ce téléphone.</p>' +
        '<form id="form-profil" novalidate>' +
          '<label for="pseudo">Pseudo</label>' +
          '<input id="pseudo" type="text" autocomplete="nickname" autocapitalize="words" maxlength="20" placeholder="ex. Léa">' +
          '<label>Classe</label>' + choixClasse(etat.classeChoisie) +
          '<p class="erreur">' + echapper(etat.message) + '</p>' +
          '<button type="submit" class="bouton">Créer mon profil</button>' +
        '</form>' +
      '</section>' +
    '</main>' +
    piedDePage() +
    '</div>';
}

// Boutons de choix de la classe (création du profil et écran Stats)
function choixClasse(courante) {
  return '<div class="choix-classe">' + CLASSES.map(function (c) {
    return '<button type="button" class="classe' + (c.id === courante ? " choisie" : "") + '" data-action="choisir-classe" data-classe="' + c.id + '">' +
      echapper(c.nom) + '</button>';
  }).join("") + '</div>';
}

function alerteStockage() {
  if (stockageDisponible()) return "";
  return '<div class="alerte">⚠️ Ce navigateur ne peut pas enregistrer ta progression ' +
    '(navigation privée ou fenêtre intégrée de Pronote&nbsp;?). ' +
    'Ouvre le lien dans <strong>Safari</strong> ou <strong>Chrome</strong>.</div>';
}

function piedDePage() {
  return '<footer class="pied">Version ' + echapper(VERSION_APP) + '</footer>';
}


/* ---------- Écran : accueil ---------- */

function ecranAccueil() {
  let conseil = "";
  if (!estInstallee()) {
    conseil = '<div class="conseil">📲 ' + (estIOS()
      ? "Pour retrouver l'app facilement : <strong>Partager</strong> puis <strong>Sur l'écran d'accueil</strong>. " +
        "Sur iPhone, l'icône a sa propre mémoire : il faudra recréer ton profil depuis l'icône."
      : "Pour retrouver l'app facilement : menu <strong>⋮</strong> de Chrome puis <strong>Ajouter à l'écran d'accueil</strong>.") +
      '</div>';
  }

  const bacPossible = poolMelange().length > 0;
  const classe = classeActuelle();
  let themes = "";
  for (const th of classe.themes) {
    if (th.visible && autosActifs(th).length) {
      const st = statsTheme(th.id);
      const badge = st.n
        ? '<span class="pastille-stat ' + couleurReussite(st.n, st.pct) + '">' + st.pct + '&nbsp;%</span>'
        : "";
      const inclus = !themeExclu(th);
      themes += '<div class="theme-carte' + (th.serieBac && !inclus ? " exclu" : "") + '">' +
        '<button class="theme' + (th.serieBac ? " avec-bande" : "") + '" data-action="theme" data-theme="' + th.id + '">' +
          '<span class="theme-texte"><span class="theme-nom">' + echapper(th.titre) + '</span>' +
          '<span class="theme-info">' + autosActifs(th).length + ' automatismes</span></span>' +
          badge + '<span class="chevron">›</span></button>' +
        (th.serieBac ? '<div class="theme-inclure"><span>Inclure ce thème dans les séries aléatoires</span>' +
          interrupteur("basculer-theme", th.id, inclus, false, "Inclure « " + th.titre + " » dans les séries aléatoires") + '</div>' : "") +
        '</div>';
    } else {
      themes += '<div class="theme inactif"><span class="theme-texte"><span class="theme-nom">' +
        echapper(th.titre) + '</span></span><span class="bientot">Bientôt</span></div>';
    }
  }

  const alerteLien = ESSAI && typeof CONFIG !== "undefined" && CONFIG.SIGNALEMENT && !FORMULAIRE
    ? '<div class="conseil alerte-prof">⚠️ <strong>Version de test</strong> : le lien SIGNALEMENT de config.js n\'est pas un lien pré-rempli valide (il doit contenir « usp=pp_url » et huit « entry. »). Le bouton « Signaler » est caché.</div>' : "";
  return '<div class="ecran">' +
    '<header class="bandeau"><h1>Automaths <span>' + echapper(classe.court) + '</span></h1></header>' +
    '<main>' + alerteLien + alerteStockage() + conseil +
      '<p class="bonjour">Bonjour <strong>' + echapper(donnees.profil.pseudo) + '</strong> 👋</p>' +
      (classe.themes.length
        ? '<button class="carte-bac" data-action="serie-bac"' + (bacPossible ? "" : " disabled") + '>' +
            '<span class="cb-titre">🎯 ' + echapper(classe.serieMelangee) + '</span>' +
            '<span class="cb-sous">' + (bacPossible || !themesBac().length ? NB_QUESTIONS_BAC + ' questions sur n\'importe quel thème'
              : "Tu as désactivé tous les thèmes ou automatismes : réactive-en avec les interrupteurs") + '</span>' +
          '</button>' +
          (listeRevision() && poolRevision().length ? '<button class="carte-bac carte-revision" data-action="serie-revision">' +
            '<span class="cb-titre">📝 ' + echapper(titreRevision()) + '</span>' +
            '<span class="cb-sous">' + NB_QUESTIONS_THEME + ' questions pour préparer l\'évaluation</span></button>' : "") +
          '<h2 class="section">Thèmes</h2>' +
          '<div class="liste-themes">' + themes + '</div>'
        : '<div class="carte vide"><p><strong>Les thèmes de ta classe sont en préparation.</strong></p>' +
          '<p>Ton professeur les ajoutera bientôt&nbsp;: tu verras le bandeau « Nouvelle version disponible ».</p>' +
          '<p class="aide">Tu t\'es trompé de classe&nbsp;? Change-la dans l\'onglet <strong>Stats</strong>, rubrique Profil.</p></div>') +
      piedDePage() +
    '</main>' +
    barreNav("accueil") +
    '</div>';
}


/* ---------- Écran : thème ---------- */

// Interrupteur (séries aléatoires)
function interrupteur(action, id, actif, grise, libelle) {
  return '<button class="bascule' + (actif ? " on" : "") + (grise ? " grise" : "") + '" role="switch" aria-checked="' + actif + '"' +
    ' aria-label="' + echapper(libelle) + '" data-action="' + action + '" data-id="' + id + '"' + (grise ? " disabled" : "") + '><span></span></button>';
}

function badgeStat(st) {
  return st.n ? '<span class="pastille-stat ' + couleurReussite(st.n, st.pct) + '">' + st.pct + '&nbsp;%</span>' : "";
}

function ecranTheme() {
  const th = trouverTheme(etat.themeId);
  const aleatoire = th.serieBac;
  let autos = "";
  for (const a of autosActifs(th)) {
    autos += '<div class="auto' + (aleatoire && autoExclu(a) ? " exclu" : "") + '">' +
      '<div class="auto-tete"><div class="auto-titre">' + echapper(a.titre) + '</div>' + badgeStat(statsAuto(a)) + '</div>' +
      '<div class="auto-actions">' +
        '<button class="petit" data-action="serie-auto" data-auto="' + a.id + '">S\'entraîner</button>' +
        '<button class="petit secondaire" data-action="fiche" data-auto="' + a.id + '">Fiche</button>' +
      '</div>' +
      (aleatoire ? '<div class="inclure"><span>Inclure dans les séries aléatoires si le thème est inclus</span>' +
        interrupteur("basculer-auto", a.id, !autoExclu(a), false, "Inclure « " + a.titre + " » dans les séries aléatoires") + '</div>' : "") +
      '</div>';
  }
  for (const a of th.automatismes) {
    if (a.bientot && a.actif !== false) autos += '<div class="auto bientot-auto"><div class="auto-tete"><div class="auto-titre">' + echapper(a.titre) + '</div>' +
      '<span class="bientot">Bientôt</span></div></div>';
  }
  return '<div class="ecran">' +
    '<header class="bandeau"><button class="retour" data-action="retour" aria-label="Retour">‹</button>' +
      '<h1>' + echapper(th.titre) + '</h1></header>' +
    '<main>' +
      '<button class="bouton gros" data-action="serie-theme">Série sur ce thème' +
        '<small>' + NB_QUESTIONS_THEME + ' questions</small></button>' +
      '<div class="liste-autos">' + autos + '</div>' +
    '</main>' +
    barreNav("accueil") +
    '</div>';
}



/* ============================================================
   Séries
   ============================================================ */

function genererQuestion(theme, auto, vus) {
  let q;
  for (let essai = 0; essai < 30; essai++) {
    q = auto.generer();
    if (!vus[q.enonce]) break;
  }
  vus[q.enonce] = true;
  return preparerQuestion(q, theme, auto);
}

// Tire n éléments selon leurs poids (fréquence d'apparition), le plus régulièrement possible :
// chacun reçoit d'abord sa part entière (n × poids ÷ total), le reste est tiré au hasard selon
// les parts restantes, sans tirer deux fois le même. Avec des poids égaux et n plus petit que
// la liste, on obtient n éléments différents.
function tirerSelonPoids(liste, poids, n) {
  const w = liste.map(poids), tot = w.reduce(function (x, y) { return x + y; }, 0);
  if (!liste.length || tot <= 0) return [];
  const parts = w.map(function (x) { return n * x / tot; });
  let res = [];
  const restes = [];
  liste.forEach(function (el, i) {
    const k = Math.floor(parts[i] + 1e-9);
    for (let j = 0; j < k; j++) res.push(el);
    restes.push({ el: el, r: parts[i] - k });
  });
  while (res.length < n) {
    const tr = restes.reduce(function (x, o) { return x + o.r; }, 0);
    let u = Math.random() * tr, i = 0;
    while (i < restes.length - 1 && u >= restes[i].r) { u -= restes[i].r; i++; }
    res.push(restes[i].el);
    restes.splice(i, 1);
    if (!restes.length) break;
  }
  return M.melanger(res);
}
// Fréquence d'apparition d'un automatisme dans son thème (1 par défaut, réglée dans classes.js)
function frequence(a) { return a.frequence === undefined ? 1 : a.frequence; }

function creerSerie(type, themeId, autoId) {
  const vus = {};
  let liste = [];   // paires [thème, automatisme]

  if (type === "auto") {
    const r = trouverAuto(autoId);
    for (let i = 0; i < NB_QUESTIONS_AUTO; i++) liste.push([r.theme, r.auto]);
  } else if (type === "theme") {
    const th = trouverTheme(themeId);
    liste = tirerSelonPoids(autosActifs(th), frequence, NB_QUESTIONS_THEME).map(function (a) { return [th, a]; });
  } else if (type === "revision") {
    liste = tirerSelonPoids(poolRevision(), function (p) { return frequence(p[1]); }, NB_QUESTIONS_THEME);
  } else {
    liste = tirerSelonPoids(poolMelange(), function (p) { return frequence(p[1]); }, NB_QUESTIONS_BAC);
  }

  return {
    type: type,
    themeId: themeId || null,
    autoId: autoId || null,
    questions: liste.map(function (p) { return genererQuestion(p[0], p[1], vus); }),
    index: 0,
    debut: Date.now(),
    terminee: false,
    abandon: false
  };
}

function lancerSerie(type, themeId, autoId, remplacer) {
  etat.serie = creerSerie(type, themeId, autoId);
  etat.message = "";
  naviguer("serie", null, remplacer);
}

function titreSerie(s) {
  if (s.type === "bac") return classeActuelle().serieMelangee;
  if (s.type === "revision") return titreRevision();
  if (s.type === "auto") return trouverAuto(s.autoId).auto.titre;
  return trouverTheme(s.themeId).titre;
}


/* ---------- Écran : série ---------- */

function ecranSerie() {
  const s = etat.serie;
  const q = s.questions[s.index];
  const bac = s.type === "bac";
  const n = s.questions.length;

  let haut = '<div class="serie-haut">' +
    '<button class="icone" data-action="quitter" aria-label="Quitter">✕</button>' +
    '<div class="serie-titre">' + echapper(titreSerie(s)) + '</div>' +
    '<div class="serie-compteur">' + (bac ? '<span id="chrono" class="chrono"></span>' : (s.index + 1) + "/" + n) + '</div>' +
    '</div>';

  if (bac) {
    haut += '<div class="pastilles">' + s.questions.map(function (qq, i) {
      return '<button class="pastille' + (i === s.index ? " courante" : "") +
        (qq.reponseEleve !== null ? " repondue" : "") + '" data-action="aller" data-i="' + i + '">' + (i + 1) + '</button>';
    }).join("") + '</div>';
  } else {
    haut += '<div class="progression"><div style="width:' + Math.round(100 * (s.index + (q.corrigee ? 1 : 0)) / n) + '%"></div></div>';
  }

  const cons = consigne(q);
  const carte = '<div class="carte question">' +
    (bac ? "" : '<div class="q-auto">' + echapper(trouverAuto(q.autoId).auto.titre) + '</div>') +
    '<div class="enonce">' + q.enonce + '</div>' +
    illustration(q) +
    (cons ? '<div class="consigne">' + cons + '</div>' : "") +
    '</div>';

  const etatSaisie = q.corrigee ? (q.ok ? " juste" : " faux") : "";
  const champSaisie = function (i, titre, classe) {
    const juste = q.corrigee ? (q.resultats && q.resultats[i] ? " juste" : " faux") : "";
    return '<button type="button" class="' + classe + (i === q.actif && !q.corrigee ? " actif" : "") + '" data-action="champ" data-i="' + i + '">' +
      (titre ? '<span class="champ-titre">' + echapper(titre) + '</span>' : "") +
      '<span id="saisie-' + i + '" class="saisie' + juste + (q.saisies[i] ? "" : " vide") + '">' +
      '<span class="saisie-texte">' + afficherSaisie(q, q.saisies[i]) + '</span><span class="curseur"></span></span></button>';
  };
  const saisie = q.type === "code"
    ? '<pre class="code">' + q.code.replace(/§(\d)§/g, function (m0, i) { return champSaisie(Number(i), "", "trou"); }) + '</pre>' +
      '<p id="message-saisie" class="message-saisie">' + echapper(etat.message) + '</p>'
    : q.type === "nature"
    ? '<p id="message-saisie" class="message-saisie">' + echapper(etat.message) + '</p>'
    : (q.type === "deux"
    ? '<div class="saisies-deux">' + q.parties.map(function (pa, i) {
        const juste = q.corrigee ? (q.resultats && q.resultats[i] ? " juste" : " faux") : "";
        return '<button type="button" class="champ' + (i === q.actif && !q.corrigee ? " actif" : "") + '" data-action="champ" data-i="' + i + '">' +
          '<span class="champ-titre">' + echapper(pa.titre) + '</span>' +
          '<span id="saisie-' + i + '" class="saisie' + juste + (q.saisies[i] ? "" : " vide") + '">' +
          '<span class="saisie-texte">' + joli(q.saisies[i]) + '</span><span class="curseur"></span></span></button>';
      }).join("") + '</div>'
    : '<div id="saisie" class="saisie' + etatSaisie + (q.saisie ? "" : " vide") + '">' +
      '<span id="saisie-texte">' + joli(q.saisie) + '</span><span class="curseur"></span></div>') +
    '<p id="message-saisie" class="message-saisie">' + echapper(etat.message) + '</p>';

  let bas;
  if (q.corrigee) {
    const derniere = s.index === n - 1;
    bas = '<div class="retour-correction ' + (q.ok ? "juste" : "faux") + '">' +
      '<div class="rc-titre">' + (q.ok ? "✅ Bonne réponse&nbsp;!" : "❌ Pas tout à fait") + '</div>' +
      (q.ok ? "" : '<p>Réponse attendue&nbsp;: <strong>' + q.reponseAffichee + '</strong></p>') +
      (q.messageErreur ? '<p class="piege">💡 ' + q.messageErreur + '</p>' : "") +
      blocCorrection(q) + boutonSignaler(s.index) +
      '</div>' +
      '<button class="bouton" data-action="suivante">' + (derniere ? "Voir le bilan" : "Question suivante") + '</button>';
  } else {
    let extra = "";
    if (bac) {
      const toutes = s.questions.every(function (qq) { return qq.reponseEleve !== null; });
      extra = '<button class="lien terminer' + (toutes ? " fort" : "") + '" data-action="terminer">' +
        (toutes ? "✔ Toutes les questions ont une réponse : terminer la série" : "Terminer la série") + '</button>';
    }
    bas = extra + clavier(q);
  }

  return '<div class="serie">' + haut + carte + saisie + '<div class="bas">' + bas + '</div></div>';
}

function clavier(q) {
  // Réponse à choisir parmi quelques mots (croissante / décroissante…)
  if (q.type === "choix") {
    const court = q.choix.every(function (c) { return c.length <= 4; });
    return '<div class="choix-reponse' + (court ? " court" : "") + '">' + q.choix.map(function (c) {
      return '<button class="choix' + (q.saisie === c ? " choisi" : "") + '" data-choix="' + echapper(c) + '">' + echapper(c) + '</button>';
    }).join("") + '</div><div class="clavier"><button class="k-valider seul" data-action="valider">Valider</button></div>';
  }
  // Nature d'une suite : trois boutons, puis la raison si la suite est arithmétique ou géométrique
  let avant = "";
  if (q.type === "nature") {
    avant = '<div class="choix-reponse">' + q.choix.map(function (c) {
      return '<button class="choix' + (q.nat === c ? " choisi" : "") + '" data-choix="' + echapper(c) + '">' + echapper(c) + '</button>';
    }).join("") + '</div>';
    if (q.nat && q.nat !== q.choix[2]) {
      const juste = q.corrigee ? (q.resultats && q.resultats[0] ? " juste" : " faux") : "";
      avant += '<div class="raison-ligne"><span class="champ-titre">Raison&nbsp;:</span>' +
        '<span id="saisie-0" class="saisie' + juste + (q.saisies[0] ? "" : " vide") + '"><span class="saisie-texte">' + joli(q.saisies[0]) + '</span><span class="curseur"></span></span></div>';
    } else {
      return avant + '<div class="clavier"><button class="k-valider seul" data-action="valider">Valider</button></div>';
    }
  }
  if (q.type === "code") {
    // clavier du programme : chiffres, variables, opérations, comparaisons
    const lettres = q.lettres || [];
    let h = '<div class="clavier-extra">' + lettres.concat(["<", "<=", ">", ">="]).map(function (k) {
      return '<button class="op k-code" data-key="' + echapper(k) + '">' + echapper(k) + '</button>';
    }).join("") + '</div><div class="clavier">';
    [["7"], ["8"], ["9"], ["/", "/", "op"], ["(", "(", "op"], [")", ")", "op"],
     ["4"], ["5"], ["6"], ["*", "*", "op"], ["+", "+", "op"], ["-", "-", "op"],
     ["1"], ["2"], ["3"], ["0"], [".", ".", ""]].forEach(function (t) {
      h += '<button class="' + (t[2] || "") + '" data-key="' + echapper(t[0]) + '">' + (t[1] || t[0]) + '</button>';
    });
    h += '<button class="k-del" data-key="del" aria-label="Effacer">⌫</button><button class="k-valider" data-action="valider">Valider</button></div>';
    return h;
  }
  const touches = [
    ["7"], ["8"], ["9"], ["/", "÷", "op"], ["(", "(", "op"], [")", ")", "op"],
    ["4"], ["5"], ["6"], ["*", "×", "op"], ["x", LIBELLE_TOUCHE.x, "op k-x"], ["²", "²", "op k-carre"],
    ["1"], ["2"], ["3"], ["-", "−", "op"], ["+", "+", "op"], ["%", "%", "op"],
    ["0"], [",", ","]
  ];
  // Touches propres à la question : « ; » pour plusieurs solutions, autres lettres
  // (égalité complète : la lettre de gauche, les autres lettres, puis « = »)
  const extras = q.type === "nature" ? []
    : q.type === "solutions" || q.type === "deux" ? [";"].concat(q.touches || [])
    : q.type === "couple" ? [";"]
    : q.type === "intervalle" ? ["[", "]", ";", "∞", "∪"]
    : q.type === "inegalite" ? ["<", "≤", ">", "≥", " ou "]
    : q.egalite ? [q.egalite].concat((q.lettres || []).filter(function (l) { return l !== "x" && l !== q.egalite; }), ["="], q.touches || [])
    : (q.lettres || []).filter(function (l) { return l !== "x"; }).concat(q.touches || []);
  let html = avant;
  if (extras.length) {
    html += '<div class="clavier-extra">' + extras.map(function (k) {
      return '<button class="op" data-key="' + echapper(k) + '">' + (LIBELLE_TOUCHE[k] || echapper(k)) + '</button>';
    }).join("") + '</div>';
  }
  html += '<div class="clavier">';
  for (const t of touches) {
    html += '<button class="' + (t[2] || "") + '" data-key="' + echapper(t[0]) + '">' + (t[1] || t[0]) + '</button>';
  }
  html += '<button class="k-del" data-key="del" aria-label="Effacer">⌫</button>';
  html += '<button class="k-valider" data-action="valider">Valider</button>';
  return html + '</div>';
}

function majSaisie() {
  const s = etat.serie, q = s.questions[s.index];
  if (q.saisies) {
    q.saisies.forEach(function (_, i) {
      const el = $("saisie-" + i);
      if (!el) return;
      el.querySelector(".saisie-texte").innerHTML = afficherSaisie(q, q.saisies[i]);
      el.classList.toggle("vide", !q.saisies[i]);
    });
    $("message-saisie").textContent = etat.message;
    return;
  }
  const el = $("saisie");
  if (!el) return;
  $("saisie-texte").innerHTML = joli(q.saisie);
  el.classList.toggle("vide", !q.saisie);
  $("message-saisie").textContent = etat.message;
}

function taper(touche) {
  const s = etat.serie;
  if (!s || etat.ecran !== "serie") return;
  const q = s.questions[s.index];
  if (q.corrigee) return;
  if (q.saisies) {
    const i = q.actif;
    if (q.type === "nature" && (!q.nat || q.nat === q.choix[2])) return;
    if (touche === "del") q.saisies[i] = q.saisies[i].slice(0, -1);
    else if (q.saisies[i].length < 30) q.saisies[i] += touche;
    q.saisie = q.type === "nature" ? q.nat + "|" + q.saisies[0] : q.saisies.join("|");
  } else if (touche === "del") q.saisie = q.saisie.slice(0, / ou $/.test(q.saisie) ? -4 : -1);
  else if (q.saisie.length < 30) q.saisie += touche;
  etat.message = "";
  majSaisie();
}

function detecterErreur(q, r) {
  if (q.type === "nature") {
    for (const e of q.erreurs) if (e[0] === r.nature) return e[1];
    if (r.natureOk && !r.raisonOk) return q.aideRaison || "La nature est bonne, mais pas la raison.";
    return null;
  }
  if (q.type === "code") {
    const i = r.parties.findIndex(function (x) { return !x.ok; });
    if (i < 0) return null;
    const pa = q.parties[i], x = r.parties[i], debut = q.parties.length > 1 ? "Case " + (i + 1) + " : " : "";
    if (pa.genre === "condition" && x.bonsTermes) return debut + "les termes sont bons, mais pas le symbole. " + (pa.aide || "");
    return pa.aide ? debut + pa.aide : null;
  }
  if (q.type === "deux") {
    for (const e of q.erreurs) {
      if (Array.isArray(e[0]) && e[0].every(function (l, i) { return l === null || M.memeListe(r.parties[i].valeurs, l); })) return e[1];
    }
    if (!r.parties[0].ok) return q.parties[0].aide || null;
    const interdite = r.parties[1].valeurs.find(function (x) { return q.parties[0].reponse.some(function (y) { return M.proche(x, y); }); });
    if (interdite !== undefined) return M.nombre(interdite) + " est une valeur interdite : elle ne peut pas être solution.";
    return null;
  }
  if (q.type === "choix") {
    for (const e of q.erreurs) if (e[0] === r.valeur) return e[1];
    return null;
  }
  if (q.type === "solutions") {
    for (const e of q.erreurs) if (Array.isArray(e[0]) && M.memeListe(r.valeurs, e[0])) return e[1];
    if (r.valeurs.length < q.reponse.length) {
      return "Il y a " + q.reponse.length + " solutions : sépare-les par « ; ».";
    }
    return null;
  }
  if (q.type === "couple") {
    for (const e of q.erreurs) if (M.proche(r.valeurs[0], e[0][0]) && M.proche(r.valeurs[1], e[0][1])) return e[1];
    if (M.proche(r.valeurs[0], q.reponse[1]) && M.proche(r.valeurs[1], q.reponse[0])) return "Tu as inversé l'abscisse et l'ordonnée : on écrit (x ; y).";
    return null;
  }
  if (q.type === "intervalle" || q.type === "inegalite") {
    for (const e of q.erreurs) if (M.memeIntervalles(r.intervalles, e[0], true)) return e[1];
    if (q.type === "inegalite" && M.memeIntervalles(r.intervalles, q.reponse, true)) {
      return "Les nombres sont bons, mais vérifie les symboles : ≤ ou ≥ quand la borne est comprise, &lt; ou &gt; sinon.";
    }
    if (M.memeIntervalles(r.intervalles, q.reponse, true)) {
      return "Les bornes sont bonnes, mais vérifie les crochets (ouverts ou fermés).";
    }
    return null;
  }
  if (q.type === "expression") {
    for (const e of q.erreurs) {
      if (typeof e[0] === "function" && M.memeFonction(r.fonction, e[0], q.lettres)) return e[1];
    }
    return null;
  }
  const v = r.valeur;
  if (v === null || v === undefined) return null;
  for (const e of q.erreurs) if (typeof e[0] === "number" && M.proche(v, e[0])) return e[1];
  if (q.type === "pourcentage" && M.proche(v, -q.reponse)) {
    return q.reponse < 0
      ? "Attention au signe : c'est une baisse, le taux est négatif."
      : "Attention au signe : c'est une hausse, le taux est positif.";
  }
  return null;
}

function valider() {
  const s = etat.serie, q = s.questions[s.index];
  if (q.corrigee) return;
  const r = M.verifier(q.saisie, q);
  if (!r.valide) {
    etat.message = r.message;
    majSaisie();
    return;
  }
  etat.message = "";
  q.reponseEleve = q.saisie;
  q.ok = r.ok;
  if (q.type === "deux" || q.type === "code") q.resultats = r.parties.map(function (x) { return x.ok; });
  if (q.type === "nature") q.resultats = [r.raisonOk];
  q.messageErreur = r.ok ? null : detecterErreur(q, r);

  if (s.type === "bac") {
    // Pas de correction pendant la série aléatoire : question suivante sans réponse
    const n = s.questions.length;
    for (let k = 1; k <= n; k++) {
      const j = (s.index + k) % n;
      if (s.questions[j].reponseEleve === null) { s.index = j; break; }
    }
    afficher();
    return;
  }

  q.corrigee = true;
  enregistrerReponse(q);
  afficher();
}

function questionSuivante() {
  const s = etat.serie;
  if (s.index < s.questions.length - 1) {
    s.index++;
    afficher(true);
  } else {
    terminerSerie();
  }
}

// Une réponse : dans l'historique (activité récente) et dans les stats de sa variante
function noterReponse(q, t) {
  const p = prog();
  p.historique.push({ a: q.autoId, th: q.themeId, v: q.variante, ok: q.ok, t: t });
  if (p.historique.length > MAX_HISTORIQUE) p.historique = p.historique.slice(-MAX_HISTORIQUE);
  const r = trouverAuto(q.autoId);
  ajouterStat(p, q.autoId, q.variante || "base", q.ok, t, r ? r.auto.reinit || 0 : 0);
}

function enregistrerReponse(q) {
  noterReponse(q, Date.now());
  ecrireSauvegarde();
}

function terminerSerie() {
  const s = etat.serie;
  if (s.terminee) return;
  s.terminee = true;
  s.fin = Date.now();

  if (s.type === "bac") {
    // Une question sans réponse compte fausse
    for (const q of s.questions) {
      if (q.reponseEleve === null) q.ok = false;
      q.corrigee = true;
      noterReponse(q, s.fin);
    }
  }

  s.score = s.questions.filter(function (q) { return q.ok; }).length;
  prog().series.push({
    t: s.fin, type: s.type, th: s.themeId, a: s.autoId,
    score: s.score, sur: s.questions.length, duree: Math.round(dureeSerie(s) / 1000)
  });
  { const p = prog(); p.series = p.series.slice(-MAX_SERIES); }
  ecrireSauvegarde();

  etat.recapOuverts = {};
  etat.ecran = "recap";
  history.replaceState({ ecran: "recap", themeId: etat.themeId }, "");
  afficher(true);
}

function dureeSerie(s) {
  return (s.fin || Date.now()) - s.debut;
}

function quitterSerie() {
  const s = etat.serie;
  if (!confirm("Abandonner la série en cours ?")) return;
  s.abandon = true;
  etat.serie = null;
  retour();
}


/* ---------- Chronomètre de la série aléatoire (temps écoulé, sans limite) ---------- */

function majChrono() {
  const s = etat.serie;
  const el = $("chrono");
  if (!s || s.type !== "bac" || s.terminee || !el) return;
  el.textContent = "⏱ " + formaterDuree(Date.now() - s.debut);
}

setInterval(function () {
  if (etat.ecran === "serie") majChrono();
}, 500);


/* ---------- Écran : bilan ---------- */

function ecranRecap() {
  const s = etat.serie;
  const n = s.questions.length;
  const ratio = s.score / n;
  const message = ratio === 1 ? "Parfait&nbsp;! 🎉" : ratio >= 0.8 ? "Très bien&nbsp;!" :
                  ratio >= 0.5 ? "C'est en bonne voie." : "Revois les fiches et recommence&nbsp;!";

  let liste = "";
  s.questions.forEach(function (q, i) {
    const ouvert = !!etat.recapOuverts[i];
    let court = sansBalises(q.enonce);
    if (court.length > 70) court = court.slice(0, 68) + "…";
    liste += '<div class="recap-item ' + (q.ok ? "juste" : "faux") + (ouvert ? " ouvert" : "") + '">' +
      '<button class="recap-tete" data-action="deplier" data-i="' + i + '">' +
        '<span class="recap-num">' + (i + 1) + '</span>' +
        '<span class="recap-enonce">' + echapper(court) + '</span>' +
        '<span class="recap-icone">' + (q.ok ? "✅" : "❌") + '</span></button>';
    if (ouvert) {
      liste += '<div class="recap-detail">' +
        '<div class="enonce">' + q.enonce + '</div>' + illustration(q) +
        '<p>Ta réponse&nbsp;: <strong>' + (q.reponseEleve !== null ? joliReponse(q, q.reponseEleve) : "<em>aucune</em>") + '</strong></p>' +
        (q.ok ? "" : '<p>Réponse attendue&nbsp;: <strong>' + q.reponseAffichee + '</strong></p>') +
        (q.messageErreur ? '<p class="piege">💡 ' + q.messageErreur + '</p>' : "") +
        blocCorrection(q) + boutonSignaler(i) +
        '</div>';
    }
    liste += '</div>';
  });

  return '<div class="ecran sans-nav">' +
    '<header class="bandeau"><h1>Bilan · ' + echapper(titreSerie(s)) + '</h1></header>' +
    '<main>' +
      '<div class="carte score">' +
        '<div class="score-valeur">' + s.score + '<span>/' + n + '</span></div>' +
        '<div class="score-texte">' + message + '</div>' +
        (s.type === "bac" ? '<div class="score-duree">Durée&nbsp;: ' + formaterDuree(dureeSerie(s)) + '</div>' : "") +
      '</div>' +
      '<p class="aide">Touche une question pour voir la correction.</p>' +
      '<div class="liste-recap">' + liste + '</div>' +
      '<button class="bouton" data-action="rejouer">Nouvelle série</button>' +
      '<button class="bouton secondaire" data-action="fin-recap">Terminer</button>' +
    '</main>' +
    '</div>';
}


/* ---------- Écran : stats ---------- */

function ecranStats() {
  const semaine = Date.now() - 7 * 24 * 3600 * 1000;
  const seriesSemaine = prog().series.filter(function (x) { return x.t >= semaine; });
  const questionsSemaine = prog().historique.filter(function (x) { return x.t >= semaine; }).length;

  const ligneStat = function (titre, st, classe) {
    const coul = couleurReussite(st.n, st.pct);
    return '<div class="' + classe + '">' +
      '<div class="stat-ligne"><span>' + titre + '</span>' +
      '<span class="stat-valeur ' + coul + '">' + (st.n ? st.pct + "&nbsp;%" : "—") + '</span></div>' +
      '<div class="barre"><div class="' + coul + '" style="width:' + (st.n ? st.pct : 0) + '%"></div></div>' +
      '<div class="stat-detail">' + (st.n
        ? st.ok + (st.ok > 1 ? " justes" : " juste") + " sur " + st.n + " réponse" + (st.n > 1 ? "s" : "") + " récente" + (st.n > 1 ? "s" : "") +
          (st.total > st.n ? " · " + st.total + " au total" : "") + (st.n < 5 ? " (encore trop peu pour juger)" : "")
        : "Pas encore de réponse") + '</div></div>';
  };
  let themes = "";
  for (const th of themesActifs()) {
    const ouvert = !!etat.statsOuverts[th.id];
    themes += '<div class="stat-bloc' + (ouvert ? " ouvert" : "") + '"><button class="stat-tete" data-action="deplier-stat" data-theme="' + th.id + '">' +
      ligneStat(echapper(th.titre) + ' <span class="stat-fleche">' + (ouvert ? "▾" : "▸") + '</span>', statsTheme(th.id), "stat-theme") + '</button>';
    if (ouvert) themes += '<div class="stat-autos">' + autosActifs(th).map(function (a) { return ligneStat(echapper(a.titre), statsAuto(a), "stat-auto"); }).join("") + '</div>';
    themes += '</div>';
  }

  const classe = classeActuelle();
  const bacs = prog().series.filter(function (x) { return x.type === "bac"; }).slice(-5).reverse();
  let listeBac = bacs.length ? "" : '<p class="aide">Aucune ' + echapper(classe.serieMelangee.toLowerCase()) + ' pour l\'instant.</p>';
  for (const b of bacs) {
    listeBac += '<div class="stat-bac"><span>' + formaterDateCourte(b.t) + '</span>' +
      '<span class="stat-bac-score">' + b.score + '/' + b.sur + '</span>' +
      '<span class="stat-bac-duree">' + formaterDuree(b.duree * 1000) + '</span></div>';
  }

  return '<div class="ecran">' +
    '<header class="bandeau"><h1>Mes stats</h1></header>' +
    '<main>' +
      '<div class="carte resume">' +
        '<div><span class="gros-chiffre">' + seriesSemaine.length + '</span>série' + (seriesSemaine.length > 1 ? "s" : "") + '</div>' +
        '<div><span class="gros-chiffre">' + questionsSemaine + '</span>question' + (questionsSemaine > 1 ? "s" : "") + '</div>' +
        '<div class="resume-legende">sur les 7 derniers jours</div>' +
      '</div>' +
      (themes ? '<h2 class="section">Réussite par thème</h2>' +
      '<p class="aide">Calculée sur tes réponses récentes. Touche un thème pour voir le détail de ses automatismes.</p>' +
      '<div class="carte">' + themes + '</div>' +
      '<h2 class="section">Dernières ' + echapper(classe.seriesMelangees.toLowerCase()) + '</h2>' +
      '<div class="carte">' + listeBac + '</div>' : "") +
      '<h2 class="section">Profil</h2>' +
      '<div class="carte profil">' +
        '<p><strong>' + echapper(donnees.profil.pseudo) + '</strong> · profil créé le ' +
          new Date(donnees.profil.creeLe).toLocaleDateString("fr-FR") + ' · ' + donnees.visites + ' visites</p>' +
        '<p class="aide" style="margin:12px 0 6px">Ma classe (chaque classe a sa propre progression, rien n\'est perdu en changeant)&nbsp;:</p>' +
        choixClasse(donnees.profil.classe) +
        '<button class="lien danger" data-action="effacer">Effacer mon profil et ma progression</button>' +
      '</div>' +
      piedDePage() +
    '</main>' +
    barreNav("stats") +
    '</div>';
}


/* ---------- Fiche de méthode (fenêtre par-dessus l'écran) ---------- */

function ouvrirFiche(autoId) {
  etat.fiche = autoId;
  history.pushState({ ecran: etat.ecran, themeId: etat.themeId, fiche: autoId }, "");
  afficherFiche();
}

function afficherFiche() {
  const el = $("fiche");
  if (!etat.fiche) {
    el.hidden = true;
    el.innerHTML = "";
    document.body.classList.remove("fige");
    return;
  }
  const r = trouverAuto(etat.fiche);
  el.innerHTML = '<div class="fiche-fond" data-action="fermer-fiche"></div>' +
    '<div class="fiche-panneau" role="dialog" aria-modal="true">' +
      '<div class="fiche-haut"><h2>📘 ' + echapper(r.auto.titre) + '</h2>' +
      '<button class="icone" data-action="fermer-fiche" aria-label="Fermer">✕</button></div>' +
      '<div class="fiche-contenu">' + italiqueX(r.auto.fiche) + '</div>' +
      '<button class="bouton" data-action="fermer-fiche">J\'ai compris</button>' +
    '</div>';
  el.hidden = false;
  document.body.classList.add("fige");
}


/* ============================================================
   Mises à jour (voir LISEZMOI.md)
   ============================================================ */

let dernierControle = 0;
let versionEnLigne = null;

function lireSession(cle) {
  try { return sessionStorage.getItem(cle); } catch (e) { return null; }
}
function ecrireSession(cle, valeur) {
  try { sessionStorage.setItem(cle, valeur); } catch (e) { /* rien */ }
}

// Le bandeau n'apparaît jamais pendant une série (il la ferait perdre)
function majBandeauMaj() {
  const visible = versionEnLigne !== null && etat.ecran !== "serie";
  $("bandeau-maj").hidden = !visible;
  document.body.classList.toggle("avec-maj", visible);
}

async function verifierMiseAJour() {
  const maintenant = Date.now();
  if (maintenant - dernierControle < 60 * 1000) return;
  dernierControle = maintenant;
  try {
    // Le numéro de la version en ligne est lu dans config.js
    // (version.json ne sert plus qu'aux anciennes versions, jusqu'à la 0.11)
    const reponse = await fetch("config.js?t=" + maintenant, { cache: "no-store" });
    if (!reponse.ok) return;
    const m = /VERSION\s*:\s*"([^"]+)"/.exec(await reponse.text());
    if (!m) return;
    const enLigne = m[1];
    if (enLigne === VERSION_APP || lireSession("maj-tentee") === enLigne) {
      versionEnLigne = null;
    } else {
      versionEnLigne = enLigne;
    }
    majBandeauMaj();
  } catch (e) { /* pas de réseau */ }
}

async function appliquerMiseAJour() {
  const bouton = $("bouton-maj");
  bouton.disabled = true;
  bouton.textContent = "Mise à jour…";
  if (versionEnLigne) ecrireSession("maj-tentee", versionEnLigne);
  try {
    await Promise.all([
      fetch("./", { cache: "reload" }),
      fetch("index.html", { cache: "reload" })
    ]);
  } catch (e) { /* on recharge quand même */ }
  location.replace(location.pathname);
}

document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") verifierMiseAJour();
});
window.addEventListener("pageshow", function (e) {
  if (e.persisted) verifierMiseAJour();
});


/* ============================================================
   Événements
   ============================================================ */

document.addEventListener("click", function (e) {
  const touche = e.target.closest("[data-key]");
  if (touche) { taper(touche.dataset.key); return; }
  const choix = e.target.closest("[data-choix]");
  if (choix && etat.serie && etat.ecran === "serie") {
    const q = etat.serie.questions[etat.serie.index];
    if (!q.corrigee) {
      if (q.type === "nature") { q.nat = choix.dataset.choix; q.actif = 0; q.saisie = q.nat + "|" + q.saisies[0]; }
      else q.saisie = choix.dataset.choix;
      etat.message = ""; afficher();
    }
    return;
  }

  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    case "nav-accueil":
      if (etat.ecran !== "accueil") naviguer("accueil");
      break;
    case "nav-stats":
      if (etat.ecran !== "stats") naviguer("stats");
      break;
    case "retour": retour(); break;
    case "theme": naviguer("theme", { themeId: el.dataset.theme }); break;
    case "serie-theme": lancerSerie("theme", etat.themeId); break;
    case "serie-auto": lancerSerie("auto", etat.themeId, el.dataset.auto); break;
    case "serie-bac": lancerSerie("bac"); break;
    case "serie-revision": lancerSerie("revision"); break;
    case "fiche": ouvrirFiche(el.dataset.auto); break;
    case "fermer-fiche": retour(); break;
    case "valider": valider(); break;
    case "suivante": questionSuivante(); break;
    case "quitter": quitterSerie(); break;
    case "aller":
      etat.serie.index = Number(el.dataset.i);
      etat.message = "";
      afficher();
      break;
    case "terminer": {
      const s = etat.serie;
      const sansReponse = s.questions.filter(function (q) { return q.reponseEleve === null; }).length;
      if (sansReponse === 0 || confirm(sansReponse + " question(s) sans réponse compteront fausses. Terminer quand même ?")) {
        terminerSerie();
      }
      break;
    }
    case "deplier": {
      const i = el.dataset.i;
      etat.recapOuverts[i] = !etat.recapOuverts[i];
      afficher();
      break;
    }
    case "rejouer": {
      const s = etat.serie;
      lancerSerie(s.type, s.themeId, s.autoId, true);
      break;
    }
    case "fin-recap": retour(); break;
    case "choisir-classe": {
      const id = el.dataset.classe;
      if (etat.ecran === "profil") {
        etat.classeChoisie = id;
        etat.message = "";
        const pseudo = $("pseudo").value;
        afficher();
        $("pseudo").value = pseudo;
      } else if (donnees && donnees.profil.classe !== id) {
        donnees.profil.classe = id;
        prog();
        ecrireSauvegarde();
        etat.themeId = null;
        afficher();
      }
      break;
    }
    case "basculer-theme": basculer(prog().exclus.themes, el.dataset.id); afficher(); break;
    case "basculer-auto": basculer(prog().exclus.autos, el.dataset.id); afficher(); break;
    case "deplier-stat": etat.statsOuverts[el.dataset.theme] = !etat.statsOuverts[el.dataset.theme]; afficher(); break;
    case "signaler": ouvrirSignalement(Number(el.dataset.i)); break;
    case "champ": {
      const q = etat.serie && etat.serie.questions[etat.serie.index];
      if (q && q.saisies && !q.corrigee) { q.actif = Number(el.dataset.i); etat.message = ""; afficher(); }
      break;
    }
    case "fermer-signalement": fermerSignalement(); break;
    case "envoyer-signalement": envoyerSignalement(); break;
    case "fermer-nouveautes": fermerNouveautes(); break;
    case "effacer":
      if (confirm("Effacer ton profil et toute ta progression sur ce téléphone ?") &&
          confirm("Vraiment ? C'est définitif.")) {
        effacerSauvegarde();
        donnees = null;
        etat.message = "";
        naviguer("profil", null, true);
      }
      break;
  }
});

$("bouton-maj").addEventListener("click", appliquerMiseAJour);

document.addEventListener("submit", function (e) {
  if (e.target.id !== "form-profil") return;
  e.preventDefault();
  const pseudo = $("pseudo").value.trim().replace(/\s+/g, " ");
  if (pseudo.length < 2) {
    etat.message = "Ton pseudo doit contenir au moins 2 caractères.";
    afficher();
    $("pseudo").value = pseudo;
    return;
  }
  if (!etat.classeChoisie) {
    etat.message = "Choisis ta classe.";
    afficher();
    $("pseudo").value = pseudo;
    return;
  }
  etat.message = "";
  donnees = nouvelleSauvegarde(pseudo, etat.classeChoisie);
  ecrireSauvegarde();
  demanderStockagePersistant();
  naviguer("accueil", null, true);
});

// Clavier physique (pratique pour tester sur ordinateur)
document.addEventListener("keydown", function (e) {
  if (etat.ecran !== "serie" || etat.fiche || etat.signalement || !etat.serie) return;
  if (e.target && e.target.closest && e.target.closest("textarea, input")) return;
  const q = etat.serie.questions[etat.serie.index];
  if (e.key === "Enter") {
    e.preventDefault();
    if (q.corrigee) questionSuivante(); else valider();
    return;
  }
  if (e.key === "Backspace") { e.preventDefault(); taper("del"); return; }
  if (q.type === "choix") return;
  const lettres = (q.lettres || ["x"]).concat(q.egalite ? [q.egalite, "="] : [], q.touches || []);
  let k = e.key === "." ? "," : e.key;
  if (k === "X" && lettres.indexOf("X") < 0) k = "x";
  if (/^[0-9,+\-*/()%²;\[\]^√]$/.test(k) || lettres.indexOf(k) >= 0) { e.preventDefault(); taper(k); }
});


/* ============================================================
   Démarrage
   ============================================================ */

/* ============================================================
   Signaler un problème (formulaire Google, voir config.js)
   ------------------------------------------------------------
   L'app envoie le signalement en arrière-plan au formulaire ;
   les réponses arrivent dans le tableur relié au formulaire.
   Rien de personnel n'est envoyé (pas de pseudo).
   ============================================================ */

// Lit le lien pré-rempli collé dans config.js : identifiant du formulaire et numéros des champs 1 à 8
function lireFormulaire(lien) {
  const m = /\/forms\/d\/e\/([^/?#]+)/.exec(lien || "");
  if (!m) return null;
  const champs = [];
  (lien.match(/entry\.\d+=[^&#]*/g) || []).forEach(function (x) {
    const p = x.split("=");
    const rang = Number(decodeURIComponent(p[1]));
    if (rang >= 1 && rang <= 8) champs[rang - 1] = p[0];
  });
  for (let k = 0; k < 8; k++) if (!champs[k]) return null;
  return { id: m[1], champs: champs };
}
const FORMULAIRE = typeof CONFIG !== "undefined" ? lireFormulaire(CONFIG.SIGNALEMENT) : null;

function boutonSignaler(i) {
  if (!FORMULAIRE) return "";
  const q = etat.serie.questions[i];
  return q.signale ? '<p class="signale">✔ Signalement envoyé, merci&nbsp;!</p>'
    : '<button class="lien signaler" data-action="signaler" data-i="' + i + '">⚠️ Signaler un problème</button>';
}

function ouvrirSignalement(i) {
  etat.signalement = { i: i, envoi: "" };
  afficherSignalement();
}

function fermerSignalement() {
  etat.signalement = null;
  afficherSignalement();
}

function afficherSignalement() {
  const el = $("signalement");
  if (!etat.signalement) { el.hidden = true; el.innerHTML = ""; document.body.classList.remove("fige"); return; }
  const sg = etat.signalement, q = etat.serie.questions[sg.i];
  const ancien = $("commentaire-signalement");
  const texte = ancien ? ancien.value : "";
  let bas;
  if (sg.envoi === "ok") bas = '<p class="signale">✔ Merci&nbsp;! Ton signalement a été envoyé.</p><button class="bouton" data-action="fermer-signalement">Fermer</button>';
  else bas = (sg.envoi === "erreur" ? '<p class="message-saisie">Envoi impossible : vérifie ta connexion et réessaie.</p>' : "") +
    '<button class="bouton" data-action="envoyer-signalement"' + (sg.envoi === "en-cours" ? " disabled" : "") + '>' + (sg.envoi === "en-cours" ? "Envoi…" : "Envoyer") + '</button>' +
    '<button class="bouton secondaire" data-action="fermer-signalement">Annuler</button>';
  el.innerHTML = '<div class="fiche-fond" data-action="fermer-signalement"></div>' +
    '<div class="fiche-panneau"><h2>⚠️ Signaler un problème</h2>' +
    '<p class="aide">Ton signalement est anonyme : ton professeur verra la question, ta réponse et ton commentaire, mais pas ton pseudo.</p>' +
    '<div class="signal-question">' + q.enonce + '</div>' +
    '<label for="commentaire-signalement">Qu\'est-ce qui ne va pas&nbsp;?</label>' +
    '<textarea id="commentaire-signalement" rows="4" maxlength="1000" placeholder="Ex. : ma réponse était juste, le corrigé contient une erreur, l\'énoncé est incompréhensible…"' +
    (sg.envoi === "ok" ? " disabled" : "") + '></textarea>' + bas + '</div>';
  $("commentaire-signalement").value = texte;
  el.hidden = false;
  document.body.classList.add("fige");
}

async function envoyerSignalement() {
  const sg = etat.signalement;
  if (!sg || sg.envoi === "en-cours") return;
  const q = etat.serie.questions[sg.i];
  const r = trouverAuto(q.autoId);
  const valeurs = [
    VERSION_APP + (ESSAI ? " (test)" : ""),
    classeActuelle().nom,
    (r ? r.auto.titre : "") + " [" + q.autoId + "]",
    (q.varianteNom || "") + " [" + (q.variante || "base") + "]",
    sansBalises(q.enonce),
    q.reponseEleve !== null && q.reponseEleve !== undefined ? sansBalises(joliReponse(q, q.reponseEleve)) : "(aucune)",
    sansBalises(q.reponseAffichee),
    $("commentaire-signalement").value.trim() || "(pas de commentaire)"
  ];
  const corps = new URLSearchParams();
  FORMULAIRE.champs.forEach(function (champ, k) { corps.append(champ, valeurs[k]); });
  sg.envoi = "en-cours"; afficherSignalement();
  try {
    if (navigator.onLine === false) throw new Error("hors ligne");
    // mode no-cors : Google ne renvoie pas de réponse lisible, mais l'envoi part bien
    await fetch("https://docs.google.com/forms/d/e/" + FORMULAIRE.id + "/formResponse", { method: "POST", mode: "no-cors", body: corps });
    sg.envoi = "ok";
    q.signale = true;
  } catch (e) {
    sg.envoi = "erreur";
  }
  if (etat.signalement === sg) afficherSignalement();
  afficher(true);
}


/* ============================================================
   Message de nouveautés après une mise à jour (voir config.js)
   ============================================================ */

// Compare deux numéros de version (« 0.11 », « 0.12.3 ») : négatif, 0 ou positif
function comparerVersions(a, b) {
  const x = String(a).split("."), y = String(b).split(".");
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (Number(x[i]) || 0) - (Number(y[i]) || 0);
    if (d) return d;
  }
  return 0;
}

// Messages à montrer : ceux de toutes les versions publiées depuis la dernière
// que l'élève a vue (une seule fois chacun), la plus récente en premier.
// Profil sans trace de message vu (créé avant la v0.11) : seulement la version en cours.
function nouveauteAAfficher() {
  if (!donnees || typeof CONFIG === "undefined" || !Array.isArray(CONFIG.NOUVEAUTES)) return null;
  const vue = donnees.nouveautesVues;
  if (vue === VERSION_APP) return null;
  const messages = CONFIG.NOUVEAUTES.filter(function (n) {
    if (!n || !n.version) return false;
    if (comparerVersions(n.version, VERSION_APP) > 0) return false;
    return vue ? comparerVersions(n.version, vue) > 0 : n.version === VERSION_APP;
  }).sort(function (x, y) { return comparerVersions(y.version, x.version); }).map(function (n) {
    // message général (pour tous), puis message propre à la classe de l'élève
    return { version: n.version, textes: [n.general || n.texte, n[donnees.profil.classe]].filter(function (t) { return t && String(t).trim(); }) };
  }).filter(function (m) { return m.textes.length; });
  return messages.length ? messages : null;
}

function afficherNouveautes() {
  const messages = nouveauteAAfficher();
  if (!messages) return;
  const plusieurs = messages.length > 1;
  const el = $("signalement");
  el.innerHTML = '<div class="fiche-fond" data-action="fermer-nouveautes"></div>' +
    '<div class="fiche-panneau nouveautes"><h2>🆕 Nouveautés</h2>' +
    messages.map(function (m) {
      return (plusieurs ? '<h3 class="nouveautes-version">Version ' + echapper(m.version) + '</h3>' : "") +
        m.textes.map(function (t) { return '<div class="nouveautes-texte">' + echapper(t).replace(/\n/g, "<br>") + '</div>'; }).join("");
    }).join("") +
    '<button class="bouton" data-action="fermer-nouveautes">C\'est noté&nbsp;!</button></div>';
  el.hidden = false;
  document.body.classList.add("fige");
}

function fermerNouveautes() {
  donnees.nouveautesVues = VERSION_APP;
  ecrireSauvegarde();
  const el = $("signalement");
  el.hidden = true; el.innerHTML = "";
  document.body.classList.remove("fige");
}

function demarrer() {
  if (ESSAI) {
    document.title = "[TEST] " + document.title;
    const b = document.createElement("div");
    b.className = "bandeau-essai";
    b.textContent = "VERSION DE TEST · v" + VERSION_APP;
    document.body.prepend(b);
    document.body.classList.add("essai");
  }
  donnees = lireSauvegarde();
  if (donnees) {
    donnees.visites += 1;
    donnees.derniereVisite = new Date().toISOString();
    ecrireSauvegarde();
    etat.ecran = "accueil";
  } else {
    etat.ecran = "profil";
  }
  history.replaceState({ ecran: etat.ecran }, "");
  afficher(true);
  afficherNouveautes();
  verifierMiseAJour();
}

demarrer();
