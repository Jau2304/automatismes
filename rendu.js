"use strict";

/* ============================================================
   Rendu partagé entre l'app (app.js) et la page de relecture
   (relecture.html) : mise en forme des questions, corrigés,
   graphiques et tableaux.
   ============================================================ */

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


// La variable x en italique (police différente du signe ×).
// On ne touche qu'au texte, jamais à l'intérieur des balises.
function italiqueX(html) {
  if (!html) return html;
  return String(html).split(/(<[^>]+>)/).map(function (morceau) {
    if (morceau.charAt(0) === "<") return morceau;
    return morceau
      .replace(/(^|[^A-Za-zÀ-ÿ&#])x(?![A-Za-zÀ-ÿ])/g, '$1<span class="vx">x</span>')
      // « ax », « kx »… : une lettre de coefficient collée à x
      .replace(/(^|[^A-Za-zÀ-ÿ&#])([abckmpq])x(?![A-Za-zÀ-ÿ])/g, '$1$2<span class="vx">x</span>');
  }).join("");
}

// Complète une question produite par un générateur
function preparerQuestion(q, theme, auto) {
  q.autoId = auto.id;
  q.themeId = theme.id;
  q.saisie = "";
  // Réponse en deux cases (par ex. valeurs interdites, puis solutions)
  if (q.type === "deux" || q.type === "code") { q.saisies = q.parties.map(function () { return ""; }); q.actif = 0; }
  if (q.type === "nature") { q.saisies = [""]; q.actif = 0; q.nat = null; }
  q.reponseEleve = null;
  q.ok = false;
  q.corrigee = false;
  // On ne garde que les erreurs fréquentes différentes de la bonne réponse
  q.erreurs = (q.erreurs || []).filter(function (e) {
    if (q.type === "intervalle") return !M.memeIntervalles(e[0], q.reponse, false);
    if (typeof e[0] === "number" && typeof q.reponse === "number") return !M.proche(e[0], q.reponse);
    if (q.type === "couple") return !(M.proche(e[0][0], q.reponse[0]) && M.proche(e[0][1], q.reponse[1]));
    if (Array.isArray(e[0]) && Array.isArray(q.reponse)) return !M.memeListe(e[0], q.reponse);
    if (typeof e[0] === "function" && q.reponseFonction) return !M.memeFonction(e[0], q.reponseFonction, q.lettres);
    if (typeof e[0] === "string") return e[0] !== q.reponse;
    return true;
  });
  ["enonce", "reponseAffichee", "explication", "astuce", "consigne"].forEach(function (k) {
    if (typeof q[k] === "string") q[k] = italiqueX(q[k]);
  });
  q.erreurs.forEach(function (e) { e[1] = italiqueX(e[1]); });
  return q;
}

// Touches spéciales : U = uₙ₊₁, u = uₙ (suites)
const LIBELLE_TOUCHE = { U: "u<sub>n+1</sub>", u: "u<sub>n</sub>", x: '<span class="vx">x</span>' };

function joli(saisie) {
  return echapper(saisie).replace(/\*/g, "×").replace(/-/g, "−").replace(/;/g, " ; ")
    .replace(/=/g, " = ")
    .replace(/\^(−?\d+|n|\([^)]*\))/g, "<sup>$1</sup>")
    // lettres isolées seulement (pas dans un mot comme « géométrique »)
    .replace(/(^|[^A-Za-zÀ-ÿ])([Uux])(?![A-Za-zÀ-ÿ])/g, function (m, avant, c) { return avant + LIBELLE_TOUCHE[c]; });
}

// Ce que l'élève tape, mis en forme (dans un programme : tel quel)
function afficherSaisie(q, s) { return q.type === "code" ? echapper(s || "") : joli(s || ""); }

// Réponse de l'élève mise en forme (deux cases : « Titre : … · Titre : … »)
function joliReponse(q, saisie) {
  if (q.type === "nature") {
    const m = String(saisie).split("|");
    return echapper(m[0]) + (m[0] !== q.choix[2] && m[1] ? ", raison " + joli(m[1]) : "");
  }
  if (q.type === "code") return String(saisie).split("|").map(function (x, i) { return (q.parties.length > 1 ? "case " + (i + 1) + "&nbsp;: " : "") + "<code>" + echapper(x) + "</code>"; }).join(" · ");
  if (q.type !== "deux") return joli(saisie);
  const m = String(saisie).split("|");
  return q.parties.map(function (pa, i) { return echapper(pa.titre) + "&nbsp;: " + joli(m[i] || ""); }).join(" · ");
}

function blocCorrection(q) {
  return '<div class="explication">' + q.explication + '</div>' +
    (q.tableauCorrige ? tableauHTML(q.tableauCorrige) : "") +
    (q.astuce ? '<div class="astuce"><strong>🧮 Calcul sans calculatrice</strong><br>' + q.astuce + '</div>' : "") +
    '<button class="lien" data-action="fiche" data-auto="' + q.autoId + '">📘 Revoir la méthode</button>';
}

function consigne(q) {
  if (q.consigne) return q.consigne;
  switch (q.type) {
    case "pourcentage": return "Réponse en %.";
    case "fraction": return "Réponse sous forme d'entier ou de fraction irréductible (touche ÷ pour la barre de fraction).";
    case "solutions": return "Sépare les solutions par « ; ».";
    case "expression": return q.egalite ? "Écris l'égalité complète." : "Utilise la touche x pour la lettre x.";
    case "intervalle": return "Réponse sous forme d'intervalle, par exemple [−2 ; 3] ou ]−∞ ; 4[ (∪ pour une réunion).";
  }
  if (q.forme === "decimal") return "Réponse en écriture décimale.";
  return "";
}

/* ============================================================
   Graphiques et tableaux (dessinés à partir de la question)
   ============================================================ */

// Diagramme de Venn : v = { a, b, ab, hors (effectifs, ou "?"), nomA, nomB, nomE }
function svgVenn(v) {
  const t = function (x, y, val) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="17" font-weight="700" fill="#1d2430">' + val + '</text>'; };
  return '<svg class="graphique venn" viewBox="0 0 340 200" role="img" aria-label="Diagramme de Venn">' +
    '<rect x="6" y="6" width="328" height="188" rx="10" fill="#f4f6f9" stroke="#5b6473" stroke-width="1.5"/>' +
    '<text x="18" y="28" font-size="14" font-style="italic" fill="#5b6473">' + (v.nomE || "E") + '</text>' +
    '<circle cx="135" cy="105" r="70" fill="rgba(31,78,121,.12)" stroke="#1f4e79" stroke-width="2"/>' +
    '<circle cx="210" cy="105" r="70" fill="rgba(217,72,15,.10)" stroke="#d9480f" stroke-width="2"/>' +
    '<text x="88" y="42" font-size="15" font-weight="700" fill="#1f4e79">' + (v.nomA || "A") + '</text>' +
    '<text x="245" y="42" font-size="15" font-weight="700" fill="#d9480f">' + (v.nomB || "B") + '</text>' +
    t(105, 111, v.a) + t(172, 111, v.ab) + t(242, 111, v.b) + t(305, 180, v.hors) + '</svg>';
}

function illustration(q) {
  return (q.graphique ? svgGraphique(q.graphique) : "") + (q.tableau ? tableauHTML(q.tableau) : "") + (q.venn ? svgVenn(q.venn) : "") +
    (q.droite ? OUTILS.svgDroite(q.droite) : "");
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
  // Points (suites, repérage) ; p[2] = nom facultatif
  (g.points || []).forEach(function (p) {
    if (p[2]) s += '<text x="' + (X(p[0]) + 6) + '" y="' + (Y(p[1]) - 6) + '" font-size="13" font-weight="700" fill="#1f4e79" font-family="system-ui, sans-serif">' + p[2] + '</text>';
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
    // t.fleches (facultatif) : "↗" ou "↘" pour chaque intervalle ; une valeur y vaut null aux bornes infinies
    const fleche = function (i) { return t.fleches ? t.fleches[i] : (t.y[i + 1] > t.y[i] ? "↗" : "↘"); };
    for (let i = 0; i < n; i++) {
      let haut;
      if (i < n - 1) haut = fleche(i) === "↘";
      else haut = fleche(i - 1) === "↗";
      h += '<div class="tb-var ' + (haut ? "haut" : "bas") + '">' + (t.y[i] === null ? "" : M.nombre(t.y[i])) + '</div>';
      if (i < n - 1) h += '<div class="tb-fleche">' + fleche(i) + '</div>';
    }
  }
  return h + '</div>';
}

