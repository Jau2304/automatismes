"use strict";

/* ============================================================
   Réglages
   ============================================================ */

// Version de l'app : lue dans index.html (balise <meta name="version-app">).
const VERSION_APP =
  (document.querySelector('meta[name="version-app"]') || {}).content || "?";

// Nom de la sauvegarde dans la mémoire du téléphone. NE JAMAIS CHANGER.
const CLE_SAUVEGARDE = "automatismes-stmg";
// Version du FORMAT de la sauvegarde (voir migrer()).
const FORMAT_SAUVEGARDE = 1;

const NB_QUESTIONS_THEME = 5;
const NB_QUESTIONS_AUTO = 3;
const NB_QUESTIONS_BAC = 10;
const DUREE_BAC_MS = 20 * 60 * 1000;
const MAX_HISTORIQUE = 500;   // réponses gardées pour les stats
const MAX_SERIES = 200;       // séries gardées pour les stats
const NB_STATS_THEME = 20;    // réussite calculée sur les 20 dernières réponses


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
    const texte = localStorage.getItem(CLE_SAUVEGARDE);
    if (!texte) return null;
    return migrer(JSON.parse(texte));
  } catch (e) { return null; }
}

function ecrireSauvegarde() {
  try {
    localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(donnees));
    return true;
  } catch (e) { return false; }
}

function effacerSauvegarde() {
  try { localStorage.removeItem(CLE_SAUVEGARDE); } catch (e) { /* rien */ }
}

// Convertit une ancienne sauvegarde au format actuel et complète
// les champs manquants (un champ nouveau = une valeur par défaut).
function migrer(d) {
  if (!d || typeof d !== "object" || !d.profil) return null;
  if (!Array.isArray(d.historique)) d.historique = [];
  if (!Array.isArray(d.series)) d.series = [];
  if (typeof d.visites !== "number") d.visites = 1;
  delete d.progression;   // champ vide des versions 0.1 et 0.2
  d.format = FORMAT_SAUVEGARDE;
  return d;
}

function nouvelleSauvegarde(pseudo) {
  const maintenant = new Date().toISOString();
  return {
    format: FORMAT_SAUVEGARDE,
    profil: { pseudo: pseudo, creeLe: maintenant },
    visites: 1,
    derniereVisite: maintenant,
    historique: [],   // { a: automatisme, th: thème, ok: bool, t: date (ms) }
    series: []        // { t, type, th, a, score, sur, duree (s) }
  };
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

function echapper(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function sansBalises(html) {
  return html
    .replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, "$1/$2")
    .replace(/<sup>(.*?)<\/sup>/g, "^$1")
    .replace(/<[^>]+>/g, "");
}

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

function trouverTheme(id) {
  return THEMES.find(function (t) { return t.id === id; }) || null;
}

function trouverAuto(id) {
  for (const th of THEMES) {
    for (const a of th.automatismes) if (a.id === id) return { theme: th, auto: a };
  }
  return null;
}

// Automatismes actifs d'un thème (actif: false = masqué, pas encore au programme)
function autosActifs(th) {
  return th.automatismes.filter(function (a) { return a.actif !== false; });
}

function themesActifs() {
  return THEMES.filter(function (t) { return t.visible && autosActifs(t).length > 0; });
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

function statsTheme(themeId) {
  const h = donnees.historique.filter(function (e) { return e.th === themeId; }).slice(-NB_STATS_THEME);
  const ok = h.filter(function (e) { return e.ok; }).length;
  return { n: h.length, ok: ok, pct: h.length ? Math.round(100 * ok / h.length) : 0 };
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
    '<header class="bandeau"><h1>Automatismes <span>1re STMG</span></h1></header>' +
    '<main>' + alerteStockage() + conseil +
      '<section class="carte">' +
        '<h2>Bienvenue&nbsp;!</h2>' +
        '<p>Choisis un pseudo pour créer ton profil. Ta progression sera enregistrée sur ce téléphone.</p>' +
        '<form id="form-profil" novalidate>' +
          '<label for="pseudo">Pseudo</label>' +
          '<input id="pseudo" type="text" autocomplete="nickname" autocapitalize="words" maxlength="20" placeholder="ex. Léa">' +
          '<p class="erreur">' + echapper(etat.message) + '</p>' +
          '<button type="submit" class="bouton">Créer mon profil</button>' +
        '</form>' +
      '</section>' +
    '</main>' +
    piedDePage() +
    '</div>';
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

  const bacPossible = themesBac().length > 0;
  let themes = "";
  for (const th of THEMES) {
    if (th.visible && autosActifs(th).length) {
      const st = statsTheme(th.id);
      const badge = st.n
        ? '<span class="pastille-stat ' + couleurReussite(st.n, st.pct) + '">' + st.pct + '&nbsp;%</span>'
        : "";
      themes += '<button class="theme" data-action="theme" data-theme="' + th.id + '">' +
        '<span class="theme-texte"><span class="theme-nom">' + echapper(th.titre) + '</span>' +
        '<span class="theme-info">' + autosActifs(th).length + ' automatismes</span></span>' +
        badge + '<span class="chevron">›</span></button>';
    } else {
      themes += '<div class="theme inactif"><span class="theme-texte"><span class="theme-nom">' +
        echapper(th.titre) + '</span></span><span class="bientot">Bientôt</span></div>';
    }
  }

  return '<div class="ecran">' +
    '<header class="bandeau"><h1>Automatismes <span>1re STMG</span></h1></header>' +
    '<main>' + alerteStockage() + conseil +
      '<p class="bonjour">Bonjour <strong>' + echapper(donnees.profil.pseudo) + '</strong> 👋</p>' +
      '<button class="carte-bac" data-action="serie-bac"' + (bacPossible ? "" : " disabled") + '>' +
        '<span class="cb-titre">🎯 Série bac</span>' +
        '<span class="cb-sous">' + NB_QUESTIONS_BAC + ' questions mélangées · ' + (DUREE_BAC_MS / 60000) + ' min maximum</span>' +
      '</button>' +
      '<h2 class="section">Thèmes</h2>' +
      '<div class="liste-themes">' + themes + '</div>' +
      piedDePage() +
    '</main>' +
    barreNav("accueil") +
    '</div>';
}


/* ---------- Écran : thème ---------- */

function ecranTheme() {
  const th = trouverTheme(etat.themeId);
  let autos = "";
  for (const a of autosActifs(th)) {
    autos += '<div class="auto">' +
      '<div class="auto-titre">' + echapper(a.titre) + '</div>' +
      '<div class="auto-actions">' +
        '<button class="petit" data-action="serie-auto" data-auto="' + a.id + '">S\'entraîner</button>' +
        '<button class="petit secondaire" data-action="fiche" data-auto="' + a.id + '">Fiche</button>' +
      '</div></div>';
  }
  return '<div class="ecran">' +
    '<header class="bandeau"><button class="retour" data-action="retour" aria-label="Retour">‹</button>' +
      '<h1>' + echapper(th.titre) + '</h1></header>' +
    '<main>' +
      '<button class="bouton gros" data-action="serie-theme">Série du thème' +
        '<small>' + NB_QUESTIONS_THEME + ' questions au hasard</small></button>' +
      '<h2 class="section">Automatismes</h2>' +
      '<p class="aide">S\'entraîner = ' + NB_QUESTIONS_AUTO + ' questions sur un seul automatisme.</p>' +
      '<div class="liste-autos">' + autos + '</div>' +
    '</main>' +
    barreNav("accueil") +
    '</div>';
}



/* ============================================================
   Graphiques et tableaux (dessinés à partir de la question)
   ============================================================ */

function illustration(q) {
  return (q.graphique ? svgGraphique(q.graphique) : "") + (q.tableau ? tableauHTML(q.tableau) : "");
}

let numeroGraphique = 0;

// g = { x: [xmin, xmax], y: [ymin, ymax], pasX, pasY,
//       courbes: [{ noeuds: [[x, y], …], nom, couleur }], droites: [{ a, b, nom, couleur }],
//       points: [[x, y], …] }
function svgGraphique(g) {
  const px = g.pasX || 1, py = g.pasY || 1;
  const x0 = g.x[0], x1 = g.x[1], y0 = g.y[0], y1 = g.y[1];
  const marge = 22, L = 340;
  const ux = (L - 2 * marge) / (x1 - x0);
  const uy = g.uy || ux * px / py;
  const H = Math.round(2 * marge + (y1 - y0) * uy);
  const X = function (x) { return +(marge + (x - x0) * ux).toFixed(2); };
  const Y = function (y) { return +(H - marge - (y - y0) * uy).toFixed(2); };
  const id = "cadre" + (++numeroGraphique);
  let s = '<svg class="graphique" viewBox="0 0 ' + L + ' ' + H + '" role="img" aria-label="Graphique">' +
    '<defs><clipPath id="' + id + '"><rect x="' + X(x0) + '" y="' + Y(y1) + '" width="' + (X(x1) - X(x0)) +
    '" height="' + (Y(y0) - Y(y1)) + '"/></clipPath>' +
    '<marker id="fl' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">' +
    '<path d="M0 0L10 5L0 10z" fill="#5b6473"/></marker></defs>';
  // Quadrillage
  s += '<g stroke="#dde3ea" stroke-width="1">';
  for (let x = Math.ceil(x0 / px) * px; x <= x1 + 1e-9; x += px) s += '<line x1="' + X(x) + '" y1="' + Y(y0) + '" x2="' + X(x) + '" y2="' + Y(y1) + '"/>';
  for (let y = Math.ceil(y0 / py) * py; y <= y1 + 1e-9; y += py) s += '<line x1="' + X(x0) + '" y1="' + Y(y) + '" x2="' + X(x1) + '" y2="' + Y(y) + '"/>';
  s += '</g>';
  // Axes et graduations
  const axeY = Math.min(Math.max(0, y0), y1), axeX = Math.min(Math.max(0, x0), x1);
  s += '<g stroke="#5b6473" stroke-width="1.3">' +
    '<line x1="' + X(x0) + '" y1="' + Y(axeY) + '" x2="' + (X(x1) + 10) + '" y2="' + Y(axeY) + '" marker-end="url(#fl' + id + ')"/>' +
    '<line x1="' + X(axeX) + '" y1="' + Y(y0) + '" x2="' + X(axeX) + '" y2="' + (Y(y1) - 10) + '" marker-end="url(#fl' + id + ')"/></g>';
  s += '<g font-size="9.5" fill="#5b6473" font-family="system-ui, sans-serif">';
  const etiqX = g.etiquettesX || px, etiqY = g.etiquettesY || py;
  for (let x = Math.ceil(x0 / etiqX) * etiqX; x <= x1 + 1e-9; x += etiqX) {
    if (Math.abs(x) < 1e-9) continue;
    s += '<text x="' + X(x) + '" y="' + (Y(axeY) + 11) + '" text-anchor="middle">' + M.nombre(x) + '</text>';
  }
  for (let y = Math.ceil(y0 / etiqY) * etiqY; y <= y1 + 1e-9; y += etiqY) {
    if (Math.abs(y) < 1e-9) continue;
    s += '<text x="' + (X(axeX) - 4) + '" y="' + (Y(y) + 3.2) + '" text-anchor="end">' + M.nombre(y) + '</text>';
  }
  s += '<text x="' + (X(axeX) - 4) + '" y="' + (Y(axeY) + 11) + '" text-anchor="end">0</text>';
  s += '<text x="' + (X(x1) + 6) + '" y="' + (Y(axeY) - 5) + '" font-style="italic">' + (g.nomX || "x") + '</text>';
  s += '<text x="' + (X(axeX) + 5) + '" y="' + (Y(y1) - 4) + '" font-style="italic">' + (g.nomY || "y") + '</text>';
  s += '</g>';
  // Courbes
  const couleurs = ["#1f4e79", "#d9480f", "#2b8a3e"];
  (g.courbes || []).forEach(function (c, i) {
    const f = M.interpolation(c.noeuds);
    const a = c.noeuds[0][0], b = c.noeuds[c.noeuds.length - 1][0];
    let d = "";
    for (let k = 0; k <= 240; k++) {
      const x = a + (b - a) * k / 240;
      d += (k ? "L" : "M") + X(x) + " " + Y(f(x));
    }
    const coul = c.couleur || couleurs[i];
    s += '<path d="' + d + '" fill="none" stroke="' + coul + '" stroke-width="2.4" clip-path="url(#' + id + ')"/>';
    s += '<circle cx="' + X(a) + '" cy="' + Y(c.noeuds[0][1]) + '" r="2.6" fill="' + coul + '"/>' +
         '<circle cx="' + X(b) + '" cy="' + Y(c.noeuds[c.noeuds.length - 1][1]) + '" r="2.6" fill="' + coul + '"/>';
    if (c.nom) {
      const pos = c.etiquette || [b, c.noeuds[c.noeuds.length - 1][1]];
      s += '<text x="' + (X(pos[0]) + 4) + '" y="' + (Y(pos[1]) - 6) + '" font-size="12" font-weight="700" fill="' + coul +
        '" font-family="system-ui, sans-serif">' + c.nom + '</text>';
    }
  });
  // Droites
  (g.droites || []).forEach(function (dr, i) {
    const coul = dr.couleur || couleurs[(g.courbes || []).length + i];
    s += '<line x1="' + X(x0) + '" y1="' + Y(dr.a * x0 + dr.b) + '" x2="' + X(x1) + '" y2="' + Y(dr.a * x1 + dr.b) +
      '" stroke="' + coul + '" stroke-width="2.4" clip-path="url(#' + id + ')"/>';
    if (dr.nom) {
      // étiquette près du bord droit, à l'intérieur du cadre
      let xe = x1 - 0.6 * px, ye = dr.a * xe + dr.b;
      if (ye > y1 - 0.4 * py || ye < y0 + 0.4 * py) { ye = ye > y1 ? y1 - 0.6 * py : y0 + 0.6 * py; xe = dr.a ? (ye - dr.b) / dr.a : xe; }
      s += '<text x="' + (X(xe) + 5) + '" y="' + (Y(ye) - 6) + '" font-size="12" font-weight="700" fill="' + coul +
        '" font-family="system-ui, sans-serif">' + dr.nom + '</text>';
    }
  });
  // Points (suites)
  (g.points || []).forEach(function (p) {
    s += '<g stroke="#1f4e79" stroke-width="2"><line x1="' + (X(p[0]) - 4) + '" y1="' + (Y(p[1]) - 4) + '" x2="' + (X(p[0]) + 4) +
      '" y2="' + (Y(p[1]) + 4) + '"/><line x1="' + (X(p[0]) - 4) + '" y1="' + (Y(p[1]) + 4) + '" x2="' + (X(p[0]) + 4) +
      '" y2="' + (Y(p[1]) - 4) + '"/></g>';
  });
  return s + '</svg>';
}

// t = { type: "signes", x: [libellés], signes: ["+", "−", …], zeros: [bool par valeur de x], nom }
//   ou { type: "variations", x: [libellés], y: [nombres], nom }
function tableauHTML(t) {
  const n = t.x.length, cols = 2 * n - 1;
  let h = '<div class="tableau" style="grid-template-columns: 3.2em repeat(' + cols + ', 1fr)">';
  h += '<div class="tb-tete">x</div>';
  for (let i = 0; i < n; i++) {
    h += '<div class="tb-x">' + t.x[i] + '</div>';
    if (i < n - 1) h += '<div class="tb-x"></div>';
  }
  if (t.type === "signes") {
    h += '<div class="tb-tete">' + (t.nom || "f(x)") + '</div>';
    for (let i = 0; i < n; i++) {
      h += '<div class="tb-val' + (t.zeros[i] ? " tb-zero" : "") + '">' + (t.zeros[i] ? "0" : "") + '</div>';
      if (i < n - 1) h += '<div class="tb-signe">' + t.signes[i] + '</div>';
    }
  } else {
    h += '<div class="tb-tete tb-haute">' + (t.nom || "f") + '</div>';
    for (let i = 0; i < n; i++) {
      const avant = i > 0 ? t.y[i - 1] : null, apres = i < n - 1 ? t.y[i + 1] : null;
      const voisin = apres !== null ? apres : avant;
      const haut = t.y[i] > voisin;
      h += '<div class="tb-var ' + (haut ? "haut" : "bas") + '">' + M.nombre(t.y[i]) + '</div>';
      if (i < n - 1) h += '<div class="tb-fleche">' + (t.y[i + 1] > t.y[i] ? "↗" : "↘") + '</div>';
    }
  }
  return h + '</div>';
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
  q.autoId = auto.id;
  q.themeId = theme.id;
  q.saisie = "";
  q.reponseEleve = null;
  q.ok = false;
  q.corrigee = false;
  // On ne garde que les erreurs fréquentes différentes de la bonne réponse
  q.erreurs = (q.erreurs || []).filter(function (e) {
    if (q.type === "intervalle") return !M.memeIntervalles(e[0], q.reponse, false);
    if (typeof e[0] === "number" && typeof q.reponse === "number") return !M.proche(e[0], q.reponse);
    if (Array.isArray(e[0]) && Array.isArray(q.reponse)) return !M.memeListe(e[0], q.reponse);
    if (typeof e[0] === "function" && q.reponseFonction) return !M.memeFonction(e[0], q.reponseFonction, q.lettres);
    return true;
  });
  return q;
}

function creerSerie(type, themeId, autoId) {
  const vus = {};
  let liste = [];   // paires [thème, automatisme]

  if (type === "auto") {
    const r = trouverAuto(autoId);
    for (let i = 0; i < NB_QUESTIONS_AUTO; i++) liste.push([r.theme, r.auto]);
  } else if (type === "theme") {
    const th = trouverTheme(themeId);
    let autos = [];
    while (autos.length < NB_QUESTIONS_THEME) autos = autos.concat(M.melanger(autosActifs(th)));
    liste = autos.slice(0, NB_QUESTIONS_THEME).map(function (a) { return [th, a]; });
  } else {
    let pool = [];
    for (const th of themesBac()) for (const a of autosActifs(th)) pool.push([th, a]);
    let tirage = [];
    while (tirage.length < NB_QUESTIONS_BAC) tirage = tirage.concat(M.melanger(pool));
    liste = M.melanger(tirage.slice(0, NB_QUESTIONS_BAC));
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
  if (s.type === "bac") return "Série bac";
  if (s.type === "auto") return trouverAuto(s.autoId).auto.titre;
  return trouverTheme(s.themeId).titre;
}

function joli(saisie) {
  return echapper(saisie).replace(/\*/g, "×").replace(/-/g, "−").replace(/;/g, " ; ");
}

function blocCorrection(q) {
  return '<div class="explication">' + q.explication + '</div>' +
    (q.astuce ? '<div class="astuce"><strong>🧮 Calcul sans calculatrice</strong><br>' + q.astuce + '</div>' : "") +
    '<button class="lien" data-action="fiche" data-auto="' + q.autoId + '">📘 Revoir la méthode</button>';
}

function consigne(q) {
  if (q.consigne) return q.consigne;
  switch (q.type) {
    case "pourcentage": return "Réponse en %.";
    case "fraction": return "Réponse sous forme d'entier ou de fraction irréductible (touche ÷ pour la barre de fraction).";
    case "solutions": return "Sépare les solutions par « ; ».";
    case "expression": return "Utilise la touche x pour la lettre x.";
    case "intervalle": return "Réponse sous forme d'intervalle, par exemple [−2 ; 3] ou ]−∞ ; 4[ (∪ pour une réunion).";
  }
  if (q.forme === "decimal") return "Réponse en écriture décimale.";
  return "";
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
  const saisie = '<div id="saisie" class="saisie' + etatSaisie + (q.saisie ? "" : " vide") + '">' +
    '<span id="saisie-texte">' + joli(q.saisie) + '</span><span class="curseur"></span></div>' +
    '<p id="message-saisie" class="message-saisie">' + echapper(etat.message) + '</p>';

  let bas;
  if (q.corrigee) {
    const derniere = s.index === n - 1;
    bas = '<div class="retour-correction ' + (q.ok ? "juste" : "faux") + '">' +
      '<div class="rc-titre">' + (q.ok ? "✅ Bonne réponse&nbsp;!" : "❌ Pas tout à fait") + '</div>' +
      (q.ok ? "" : '<p>Réponse attendue&nbsp;: <strong>' + q.reponseAffichee + '</strong></p>') +
      (q.messageErreur ? '<p class="piege">💡 ' + q.messageErreur + '</p>' : "") +
      blocCorrection(q) +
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
  const touches = [
    ["7"], ["8"], ["9"], ["/", "÷", "op"], ["(", "(", "op"], [")", ")", "op"],
    ["4"], ["5"], ["6"], ["*", "×", "op"], ["x", "x", "op"], ["²", "²", "op k-carre"],
    ["1"], ["2"], ["3"], ["-", "−", "op"], ["+", "+", "op"], ["%", "%", "op"],
    ["0"], [",", ","]
  ];
  // Touches propres à la question : « ; » pour plusieurs solutions, autres lettres
  const extras = q.type === "solutions" ? [";"]
    : q.type === "intervalle" ? ["[", "]", ";", "∞", "∪"]
    : (q.lettres || []).filter(function (l) { return l !== "x"; });
  let html = "";
  if (extras.length) {
    html += '<div class="clavier-extra">' + extras.map(function (k) {
      return '<button class="op" data-key="' + echapper(k) + '">' + echapper(k) + '</button>';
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
  if (touche === "del") q.saisie = q.saisie.slice(0, -1);
  else if (q.saisie.length < 30) q.saisie += touche;
  etat.message = "";
  majSaisie();
}

function detecterErreur(q, r) {
  if (q.type === "solutions") {
    for (const e of q.erreurs) if (Array.isArray(e[0]) && M.memeListe(r.valeurs, e[0])) return e[1];
    if (r.valeurs.length < q.reponse.length) {
      return "Il y a " + q.reponse.length + " solutions : sépare-les par « ; ».";
    }
    return null;
  }
  if (q.type === "intervalle") {
    for (const e of q.erreurs) if (M.memeIntervalles(r.intervalles, e[0], true)) return e[1];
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
  q.messageErreur = r.ok ? null : detecterErreur(q, r);

  if (s.type === "bac") {
    // Pas de correction pendant la série bac : question suivante sans réponse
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

function enregistrerReponse(q) {
  donnees.historique.push({ a: q.autoId, th: q.themeId, ok: q.ok, t: Date.now() });
  if (donnees.historique.length > MAX_HISTORIQUE) {
    donnees.historique = donnees.historique.slice(-MAX_HISTORIQUE);
  }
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
      donnees.historique.push({ a: q.autoId, th: q.themeId, ok: q.ok, t: s.fin });
    }
    donnees.historique = donnees.historique.slice(-MAX_HISTORIQUE);
  }

  s.score = s.questions.filter(function (q) { return q.ok; }).length;
  donnees.series.push({
    t: s.fin, type: s.type, th: s.themeId, a: s.autoId,
    score: s.score, sur: s.questions.length, duree: Math.round(dureeSerie(s) / 1000)
  });
  donnees.series = donnees.series.slice(-MAX_SERIES);
  ecrireSauvegarde();

  etat.recapOuverts = {};
  etat.ecran = "recap";
  history.replaceState({ ecran: "recap", themeId: etat.themeId }, "");
  afficher(true);
}

function dureeSerie(s) {
  const d = (s.fin || Date.now()) - s.debut;
  return s.type === "bac" ? Math.min(d, DUREE_BAC_MS) : d;
}

function quitterSerie() {
  const s = etat.serie;
  if (!confirm("Abandonner la série en cours ?")) return;
  s.abandon = true;
  etat.serie = null;
  retour();
}


/* ---------- Chronomètre de la série bac ---------- */

function majChrono() {
  const s = etat.serie;
  const el = $("chrono");
  if (!s || s.type !== "bac" || s.terminee || !el) return;
  const reste = DUREE_BAC_MS - (Date.now() - s.debut);
  el.textContent = "⏱ " + formaterDuree(reste);
  el.classList.toggle("urgent", reste < 2 * 60 * 1000);
  if (reste <= 0) {
    alert("Temps écoulé ! Les questions sans réponse comptent fausses.");
    terminerSerie();
  }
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
        '<p>Ta réponse&nbsp;: <strong>' + (q.reponseEleve !== null ? joli(q.reponseEleve) : "<em>aucune</em>") + '</strong></p>' +
        (q.ok ? "" : '<p>Réponse attendue&nbsp;: <strong>' + q.reponseAffichee + '</strong></p>') +
        (q.messageErreur ? '<p class="piege">💡 ' + q.messageErreur + '</p>' : "") +
        blocCorrection(q) +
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
  const seriesSemaine = donnees.series.filter(function (x) { return x.t >= semaine; });
  const questionsSemaine = donnees.historique.filter(function (x) { return x.t >= semaine; }).length;

  let themes = "";
  for (const th of themesActifs()) {
    const st = statsTheme(th.id);
    const coul = couleurReussite(st.n, st.pct);
    themes += '<div class="stat-theme">' +
      '<div class="stat-ligne"><span>' + echapper(th.titre) + '</span>' +
      '<span class="stat-valeur ' + coul + '">' + (st.n ? st.pct + "&nbsp;%" : "—") + '</span></div>' +
      '<div class="barre"><div class="' + coul + '" style="width:' + (st.n ? st.pct : 0) + '%"></div></div>' +
      '<div class="stat-detail">' + (st.n
        ? st.ok + " réponses justes sur les " + st.n + " dernières" + (st.n < 5 ? " (encore trop peu pour juger)" : "")
        : "Pas encore de réponse") + '</div>' +
      '</div>';
  }

  const bacs = donnees.series.filter(function (x) { return x.type === "bac"; }).slice(-5).reverse();
  let listeBac = bacs.length ? "" : '<p class="aide">Aucune série bac pour l\'instant.</p>';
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
      '<h2 class="section">Réussite par thème</h2>' +
      '<div class="carte">' + themes + '</div>' +
      '<h2 class="section">Dernières séries bac</h2>' +
      '<div class="carte">' + listeBac + '</div>' +
      '<h2 class="section">Profil</h2>' +
      '<div class="carte profil">' +
        '<p><strong>' + echapper(donnees.profil.pseudo) + '</strong> · profil créé le ' +
          new Date(donnees.profil.creeLe).toLocaleDateString("fr-FR") + ' · ' + donnees.visites + ' visites</p>' +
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
      '<div class="fiche-contenu">' + r.auto.fiche + '</div>' +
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
    const reponse = await fetch("version.json?t=" + maintenant, { cache: "no-store" });
    if (!reponse.ok) return;
    const info = await reponse.json();
    if (!info || !info.version) return;
    if (info.version === VERSION_APP || lireSession("maj-tentee") === info.version) {
      versionEnLigne = null;
    } else {
      versionEnLigne = info.version;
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
  etat.message = "";
  donnees = nouvelleSauvegarde(pseudo);
  ecrireSauvegarde();
  demanderStockagePersistant();
  naviguer("accueil", null, true);
});

// Clavier physique (pratique pour tester sur ordinateur)
document.addEventListener("keydown", function (e) {
  if (etat.ecran !== "serie" || etat.fiche || !etat.serie) return;
  const q = etat.serie.questions[etat.serie.index];
  if (e.key === "Enter") {
    e.preventDefault();
    if (q.corrigee) questionSuivante(); else valider();
    return;
  }
  if (e.key === "Backspace") { e.preventDefault(); taper("del"); return; }
  const lettres = q.lettres || ["x"];
  let k = e.key === "." ? "," : e.key;
  if (k === "X" && lettres.indexOf("X") < 0) k = "x";
  if (/^[0-9,+\-*/()%²;\[\]]$/.test(k) || lettres.indexOf(k) >= 0) { e.preventDefault(); taper(k); }
});


/* ============================================================
   Démarrage
   ============================================================ */

function demarrer() {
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
  verifierMiseAJour();
}

demarrer();
