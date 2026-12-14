"use strict";

/* ============================================================
   OUTILS COMMUNS AUX FICHIERS DE CONTENU (exercices/*.js)
   ------------------------------------------------------------
   - hasard dosé (valeurs faciles / difficiles)
   - remplissage des modèles de texte à trous : {N}, {p}…
   - variantes d'un automatisme et fabrication d'une question
   - « cartes » d'astuces de calcul mental selon la valeur tirée
   - contextes, mise en forme (fractions, polynômes…), courbes
   ============================================================ */

const OUTILS = (function () {
  const { entier, choix, nombre, pc, taux, pgcd, arrondi, cap } = M;

  const SIGNE = "Réponse en %, avec le signe − si c'est une baisse.";

  // Valeurs : certains automatismes piochent leurs valeurs dans deux listes,
  // des valeurs simples (« faciles ») et des valeurs moins simples (« difficiles »).
  // Les valeurs moins simples sont tirées environ une fois sur cinq.
  const PART_RARES = 0.2;

  // force : true = valeurs moins simples, false = simples, absent = tirage au hasard
  function dosage(faciles, difficiles, force) {
    const rares = force !== undefined ? force : Math.random() < PART_RARES;
    return choix(difficiles && difficiles.length && rares ? difficiles : faciles);
  }

  // Remplit un modèle de texte : « {N} élèves » avec v.N = "200" → « 200 élèves »
  function remplir(modele, v) {
    if (modele === null || modele === undefined) return null;
    return modele.replace(/\{(\w+)\}/g, function (tout, cle) {
      return v[cle] !== undefined ? v[cle] : tout;
    }).replace(/ %/g, "\u00a0%");
  }

  /* ---------- Contextes des énoncés ---------- */
  // min/max : plage des valeurs « de base », multipliées par echelle.
  const CONTEXTES = [
    { nom: "le prix d'un article", ce: "ce prix", unite: "€", echelle: 1, min: 20, max: 400,
      intro: function (v) { return "un article coûte " + v; } },
    { nom: "le loyer d'un appartement", ce: "ce loyer", unite: "€", echelle: 10, min: 40, max: 120,
      intro: function (v) { return "le loyer d'un appartement est de " + v + " par mois"; } },
    { nom: "le nombre d'abonnés d'une chaîne vidéo", ce: "ce nombre d'abonnés", unite: "abonnés", echelle: 100, min: 20, max: 400,
      intro: function (v) { return "une chaîne vidéo compte " + v; } },
    { nom: "la population d'une commune", ce: "cette population", unite: "habitants", echelle: 100, min: 20, max: 400,
      intro: function (v) { return "une commune compte " + v; } },
    { nom: "le chiffre d'affaires d'une entreprise", ce: "ce chiffre d'affaires", unite: "€", echelle: 1000, min: 20, max: 400,
      intro: function (v) { return "une entreprise réalise un chiffre d'affaires de " + v; } },
    { nom: "le nombre de visiteurs d'un musée", ce: "ce nombre de visiteurs", unite: "visiteurs", echelle: 100, min: 20, max: 400,
      intro: function (v) { return "un musée reçoit " + v + " par an"; } }
  ];

  function val(c, v) { return nombre(v) + " " + c.unite; }

  // Valeur de départ « ronde » (calculs de tête faciles), multiple de « pas »
  const RONDES = [20, 40, 50, 60, 80, 100, 120, 150, 200, 240, 300, 400];
  function valeurRonde(c, pas) {
    let ok = RONDES.filter(function (v) { return v % pas === 0 && v >= c.min && v <= c.max; });
    if (!ok.length) {
      ok = [];
      for (let v = Math.ceil(c.min / pas) * pas; v <= c.max; v += pas) ok.push(v);
    }
    return choix(ok) * c.echelle;
  }

  function evolution(t) {      // t signé -> "une hausse de 20 %"
    return t > 0 ? "une hausse de " + pc(t) : "une baisse de " + pc(-t);
  }
  function verbe(t) {          // t signé -> "augmente de 20 %"
    return t > 0 ? "augmente de " + pc(t) : "baisse de " + pc(-t);
  }


  // Fraction affichée sur deux étages
  function F(a, b) {
    return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>';
  }
  function simplifier(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = pgcd(n, d) || 1;
    return [n / g, d / g];
  }
  // Fraction simplifiée, en texte (« −7/15 ») ou en affichage (deux étages)
  function fracTexte(n, d) {
    const s = simplifier(n, d);
    return s[1] === 1 ? nombre(s[0]) : (s[0] < 0 ? "−" : "") + Math.abs(s[0]) + "/" + s[1];
  }
  function fracHTML(n, d) {
    const s = simplifier(n, d);
    return s[1] === 1 ? nombre(s[0]) : (s[0] < 0 ? "−" : "") + F(Math.abs(s[0]), s[1]);
  }
  // Nombre relatif entre parenthèses s'il est négatif : (−3)
  function rel(n) { return n < 0 ? "(" + nombre(n) + ")" : nombre(n); }
  // « d'élèves », « de clients »
  function de(nom) { return /^[aeiouyéèêh]/i.test(nom) ? "d'" + nom : "de " + nom; }
  function ppcm(a, b) { return a * b / pgcd(a, b); }

  // Monôme c·x^d en texte ; premier = sans signe « + » devant
  function monome(c, d, premier) {
    const abs = Math.abs(c);
    const coef = d === 0 ? nombre(abs) : (abs === 1 ? "" : nombre(abs));
    const lettre = d === 0 ? "" : d === 1 ? "x" : "x" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[d];
    const signe = c < 0 ? (premier ? "−" : " − ") : (premier ? "" : " + ");
    return signe + coef + lettre;
  }
  // Liste de termes [coef, degré] dans l'ordre donné : « 5x + 3 − 2x »
  function termes(liste) {
    let s = "";
    liste.forEach(function (t, i) { s += monome(t[0], t[1], i === 0); });
    return s || "0";
  }
  // Polynôme [c0, c1, c2] écrit du plus haut degré au plus bas
  function poly(c) {
    const liste = [];
    for (let d = c.length - 1; d >= 0; d--) if (c[d]) liste.push([c[d], d]);
    return termes(liste);
  }
  function fonctionPoly(c) {
    return function (e) { return c.reduce(function (acc, k, d) { return acc + (k || 0) * Math.pow(e.x, d); }, 0); };
  }
  // Expression du premier degré ax + b, pour les parenthèses : « 2x − 3 »
  function affine(a, b) { return termes([[a, 1], [b, 0]].filter(function (t) { return t[0] !== 0; })); }


  const POPULATIONS = [
    { nom: "élèves", lieu: "un lycée", du: "du lycée",
      qualites: ["sont demi-pensionnaires", "pratiquent un sport", "viennent en bus", "sont en filière STMG"] },
    { nom: "salariés", lieu: "une entreprise", du: "de l'entreprise",
      qualites: ["travaillent à temps partiel", "sont des cadres", "viennent à vélo"] },
    { nom: "clients", lieu: "un magasin", du: "du magasin",
      qualites: ["ont la carte de fidélité", "paient sans contact", "ont acheté en promotion"] },
    { nom: "adhérents", lieu: "un club de sport", du: "du club",
      qualites: ["ont moins de 18 ans", "pratiquent la natation", "font de la compétition"] },
    { nom: "spectateurs", lieu: "une salle de concert", du: "de la salle",
      qualites: ["ont acheté leur billet en ligne", "sont venus en train", "ont moins de 25 ans"] }
  ];
  const EFFECTIFS = [20, 40, 50, 60, 80, 100, 120, 150, 200, 240, 250, 300, 400, 500, 600, 800, 1000, 1200];
  function effectif(p, max) {
    const ok = EFFECTIFS.filter(function (N) { return Number.isInteger(arrondi(N * p / 100, 6)) && N <= (max || 1e9); });
    return choix(ok);
  }


  function nz(a, b) { let v; do { v = entier(a, b); } while (v === 0); return v; }

  const CF = '<i>C</i><sub>f</sub>', CG = '<i>C</i><sub>g</sub>';
  const SVG_CF = '<tspan font-style="italic">C</tspan><tspan font-size="9" dy="3">f</tspan>';
  const SVG_CG = '<tspan font-style="italic">C</tspan><tspan font-size="9" dy="3">g</tspan>';
  const INF = Infinity;

  function intervalleTexte(a, b) { return "[" + nombre(a) + " ; " + nombre(b) + "]"; }

  // Courbe aléatoire : un nœud à chaque abscisse entière, ordonnées entières,
  // 2 ou 3 parties monotones (les extremums sont des nœuds).
  function courbeAleatoire(xmin, xmax, ymin, ymax) {
    for (let essai = 0; essai < 1000; essai++) {
      const n = xmax - xmin, nbParties = choix([2, 3, 3]);
      const longueurs = [];
      let reste = n, ok = true;
      for (let r = 0; r < nbParties - 1; r++) {
        const maxL = reste - 2 * (nbParties - 1 - r);
        if (maxL < 2) { ok = false; break; }
        const L = entier(2, maxL);
        longueurs.push(L); reste -= L;
      }
      if (!ok || reste < 2) continue;
      longueurs.push(reste);
      let sens = choix([1, -1]), y = entier(ymin + 1, ymax - 1);
      const ys = [y];
      longueurs.forEach(function (L) {
        for (let k = 0; k < L; k++) { y += sens * choix([1, 1, 2, 2, 3]); ys.push(y); }
        sens = -sens;
      });
      const mini = Math.min.apply(null, ys), maxi = Math.max.apply(null, ys);
      if (mini < ymin || maxi > ymax || maxi - mini < 4) continue;
      return ys.map(function (v, i) { return [xmin + i, v]; });
    }
    return null;
  }

  function fenetre(noeuds, extraY) {
    const xs = noeuds.map(function (p) { return p[0]; }), ys = noeuds.map(function (p) { return p[1]; }).concat(extraY || []);
    return {
      x: [Math.min(0, xs[0]) - 1, Math.max(0, xs[xs.length - 1]) + 1],
      y: [Math.min(0, Math.min.apply(null, ys)) - 1, Math.max(0, Math.max.apply(null, ys)) + 1]
    };
  }

  // Antécédents de k lisibles exactement (tous sur des nœuds), sinon null
  function antecedentsNoeuds(noeuds, k) {
    for (let i = 0; i < noeuds.length - 1; i++) {
      const a = noeuds[i][1], b = noeuds[i + 1][1];
      if ((a < k && k < b) || (b < k && k < a)) return null;
    }
    return noeuds.filter(function (p) { return p[1] === k; }).map(function (p) { return p[0]; });
  }

  // La courbe « touche » la hauteur k sans la traverser (extremum local intérieur) ?
  function toucheSansTraverser(noeuds, k) {
    for (let i = 1; i < noeuds.length - 1; i++) {
      if (noeuds[i][1] !== k) continue;
      const g = noeuds[i - 1][1] - k, d = noeuds[i + 1][1] - k;
      if (g * d > 0) return true;
    }
    return false;
  }

  // Ensemble des x où un signe vérifie une condition.
  // xs : abscisses (bornes du domaine et points où le signe peut changer ; ±∞ permis)
  // sp : signe en chaque point (−1, 0, 1), ss : signe sur chaque intervalle ouvert (−1 ou 1)
  // op : ">", ">=", "<", "<=". Renvoie une liste d'intervalles, ou null si un point isolé apparaît.
  function ensembleSigne(xs, sp, ss, op) {
    const test = function (s) { return op === ">" ? s > 0 : op === ">=" ? s >= 0 : op === "<" ? s < 0 : s <= 0; };
    const elements = [];
    xs.forEach(function (x, i) {
      elements.push({ point: true, x: x, ok: isFinite(x) && test(sp[i]) });
      if (i < xs.length - 1) elements.push({ point: false, a: x, b: xs[i + 1], ok: test(ss[i]) });
    });
    const res = [];
    let i = 0;
    while (i < elements.length) {
      if (!elements[i].ok) { i++; continue; }
      let j = i;
      while (j + 1 < elements.length && elements[j + 1].ok) j++;
      const u = elements[i], v = elements[j];
      if (i === j && u.point) return null;
      res.push({ a: u.point ? u.x : u.a, fa: u.point, b: v.point ? v.x : v.b, fb: v.point });
      i = j + 1;
    }
    return res;
  }

  function signesCourbe(noeuds, k) {
    const xs = noeuds.map(function (p) { return p[0]; });
    const sp = noeuds.map(function (p) { return Math.sign(p[1] - k); });
    const ss = [];
    for (let i = 0; i < noeuds.length - 1; i++) ss.push(sp[i] !== 0 ? sp[i] : sp[i + 1]);
    return { xs: xs, sp: sp, ss: ss };
  }

  function complement(op) { return { ">": "<=", ">=": "<", "<": ">=", "<=": ">" }[op]; }
  const SYMB = { ">": ">", ">=": "≥", "<": "<", "<=": "≤" };

  // Parties monotones d'une courbe : [{ a, b, sens }]
  function partiesMonotones(noeuds) {
    const parts = [];
    for (let i = 0; i < noeuds.length - 1; i++) {
      const sens = Math.sign(noeuds[i + 1][1] - noeuds[i][1]);
      const der = parts[parts.length - 1];
      if (der && der.sens === sens) der.b = noeuds[i + 1][0];
      else parts.push({ a: noeuds[i][0], b: noeuds[i + 1][0], sens: sens });
    }
    return parts;
  }

  function texteSolutions(l) {
    return l.length ? l.map(nombre).join(" ; ") : "aucune";
  }

  const INTRO_COURBE = function (noeuds) {
    return "On a tracé ci-dessous la courbe " + CF + " d'une fonction f définie sur " +
      intervalleTexte(noeuds[0][0], noeuds[noeuds.length - 1][0]) + ". ";
  };

  function graphiqueCourbe(noeuds, extra) {
    const fe = fenetre(noeuds, extra && extra.extraY);
    const g = { x: fe.x, y: fe.y, courbes: [{ noeuds: noeuds, nom: SVG_CF }] };
    if (extra && extra.droites) g.droites = extra.droites;
    return g;
  }

  // Substitution pas à pas : 2 × (−2)² − 3 × (−2) + 1
  function substitution(c, x0) {
    let s = "", premier = true;
    for (let d = c.length - 1; d >= 0; d--) {
      const k = c[d];
      if (!k) continue;
      const abs = Math.abs(k);
      const signe = k < 0 ? (premier ? "−" : " − ") : (premier ? "" : " + ");
      let corps;
      if (d === 0) corps = nombre(abs);
      else {
        const base = d === 2 ? (x0 < 0 ? "(" + nombre(x0) + ")²" : nombre(x0) + "²") : rel(x0);
        corps = (abs === 1 ? "" : nombre(abs) + " × ") + base;
      }
      s += signe + corps; premier = false;
    }
    return s;
  }
  function valeursTermes(c, x0) {
    const vals = [];
    for (let d = c.length - 1; d >= 0; d--) if (c[d]) vals.push(c[d] * Math.pow(x0, d));
    return vals.map(function (v, i) { return i === 0 ? nombre(v) : (v < 0 ? " − " + nombre(-v) : " + " + nombre(v)); }).join("");
  }
  function evalPoly(c, x) { return c.reduce(function (acc, k, d) { return acc + k * Math.pow(x, d); }, 0); }


  const FICHE_COEF = `
        <p>Le coefficient directeur de la droite passant par A(x<sub>A</sub> ; y<sub>A</sub>) et B(x<sub>B</sub> ; y<sub>B</sub>) est :</p>
        <div class="formule">a = <sup>y<sub>B</sub> − y<sub>A</sub></sup>⁄<sub>x<sub>B</sub> − x<sub>A</sub></sub></div>`;
  const FICHE_ORDONNEE = `
        <p>Si la droite d'équation y = ax + b passe par A(x<sub>A</sub> ; y<sub>A</sub>), alors y<sub>A</sub> = a × x<sub>A</sub> + b, donc :</p>
        <div class="formule">b = y<sub>A</sub> − a × x<sub>A</sub></div>`;


  const U = function (i) { return "u<sub>" + i + "</sub>"; };

  /* ---------- Variantes et fabrication d'une question ----------
     Un automatisme a un « modele » : ses valeurs, ses trous, et soit
     directement ses énoncés / réponse / corrigé / erreurs, soit une
     liste de « variantes » qui ont chacune les leurs.
     Chaque variante est tirée selon son poids (1 par défaut) : une variante
     de poids 3 tombe trois fois plus souvent qu'une variante de poids 1.
     t.rares (environ une question sur cinq) : le générateur peut alors choisir
     des valeurs moins simples (voir dosage). */

  function tirerVariante(m, opts) {
    opts = opts || {};
    const rares = opts.rares !== undefined ? opts.rares : Math.random() < PART_RARES;
    if (!m.variantes) return { V: m, i: 0, rares: rares };
    let i = opts.variante;
    if (i === undefined) {
      const candidats = [];
      m.variantes.forEach(function (V, k) {
        for (let r = 0; r < (V.poids === undefined ? 1 : V.poids); r++) candidats.push(k);
      });
      i = choix(candidats);
    }
    // Les champs non précisés dans la variante sont pris dans le modèle commun
    const V = {};
    ["enonces", "reponse", "corrige", "astuce", "astuces", "erreurs", "consigne"].forEach(function (k) {
      if (m[k] !== undefined) V[k] = m[k];
    });
    Object.assign(V, m.variantes[i]);
    return { V: V, i: i, rares: rares };
  }

  function trouverAstuce(carte, cle) {
    const k = String(cle);
    return carte.find(function (c) { return c.cle === k; }) || carte.find(function (c) { return c.cle === "autre"; }) || null;
  }

  // V : le modèle (ou la variante) ; v : les valeurs des trous (textes) ;
  // d : les données calculées (type, reponse, erreurs [valeurs dans l'ordre
  //     de V.erreurs], astuce { cle, vars }, graphique, tableau, …)
  function fabriquer(V, opts, v, d) {
    const n = V.enonces.length;
    const i = opts && opts.enonce !== undefined ? Math.min(opts.enonce, n - 1) : entier(0, n - 1);
    const q = {};
    Object.keys(d).forEach(function (k) { if (k !== "erreurs" && k !== "astuce") q[k] = d[k]; });
    q.enonce = remplir(V.enonces[i], v);
    // la variante (type d'exercice) : unité des statistiques
    q.variante = V.cle || "base";
    q.varianteNom = V.nom || "";
    q.reponseAffichee = remplir(V.reponse, v);
    q.explication = remplir(V.corrige, v);
    if (V.consigne) q.consigne = remplir(V.consigne, v);
    q.astuce = null;
    if (V.astuce) q.astuce = remplir(V.astuce, v);
    else if (V.astuces && d.astuce) {
      const c = trouverAstuce(V.astuces.carte, d.astuce.cle);
      if (c && c.texte) q.astuce = remplir(c.texte, Object.assign({}, v, d.astuce.vars || {}));
    }
    q.erreurs = [];
    (V.erreurs || []).forEach(function (e, k) {
      const val = d.erreurs ? d.erreurs[k] : undefined;
      if (val !== undefined && val !== null) q.erreurs.push([val, remplir(e.message, v)]);
    });
    return q;
  }

  /* ---------- Cartes d'astuces de calcul mental ----------
     Chaque carte associe une valeur (cle) à un texte à trous.
     La ligne « autre » sert pour toutes les autres valeurs.
     Un texte null = pas d'astuce dans ce cas. */

  // Calculer t % d'un nombre v
  const ASTUCES_POURCENTAGE = [
    { cle: "10", quand: "t = 10", texte: "10 % de {v} : on divise par 10 → {dix}." },
    { cle: "50", quand: "t = 50", texte: "50 %, c'est la moitié : {v} ÷ 2 = {res}." },
    { cle: "25", quand: "t = 25", texte: "25 %, c'est le quart : {v} ÷ 4 = {res}." },
    { cle: "75", quand: "t = 75", texte: "25 % = {v} ÷ 4 = {quart}, donc 75 % = 3 × {quart} = {res}." },
    { cle: "5", quand: "t = 5", texte: "10 % de {v} = {dix}, donc 5 % = la moitié = {res}." },
    { cle: "15", quand: "t = 15", texte: "10 % = {dix} et 5 % = {cinq}, donc 15 % = {dix} + {cinq} = {res}." },
    { cle: "100", quand: "t = 100", texte: "100 % de {v}, c'est {v} lui-même." },
    { cle: "autre", quand: "t = 20, 30, 40, 60", texte: "10 % de {v} = {dix}, donc {t} % = {k} × {dix} = {res}." }
  ];
  function varsPourcentage(t, v) {
    return { v: nombre(v), t: nombre(t), k: nombre(t / 10), dix: nombre(v / 10), cinq: nombre(v / 20),
             quart: nombre(v / 4), res: nombre(arrondi(v * t / 100)) };
  }

  // Retrouver le total N quand p % valent n
  const ASTUCES_TOUT = [
    { cle: "10", quand: "p = 10", texte: "10 % correspondent à {n} : le total (100 %) est 10 fois plus grand : {n} × 10 = {N}." },
    { cle: "20", quand: "p = 20", texte: "20 % correspondent à {n}. Comme 5 × 20 % = 100 %, le total vaut 5 × {n} = {N}." },
    { cle: "25", quand: "p = 25", texte: "25 %, c'est le quart : le total est 4 fois plus grand : {n} × 4 = {N}." },
    { cle: "50", quand: "p = 50", texte: "50 %, c'est la moitié : le total est le double : {n} × 2 = {N}." },
    { cle: "4", quand: "p = 4", texte: "Comme 25 × 4 % = 100 %, le total vaut 25 × {n} = {N}." },
    { cle: "5", quand: "p = 5", texte: "Comme 20 × 5 % = 100 %, le total vaut 20 × {n} = {N}." },
    { cle: "75", quand: "p = 75", texte: "75 %, ce sont trois quarts : un quart vaut {n} ÷ 3 = {tiers}, et le total (4 quarts) vaut 4 × {tiers} = {N}." },
    { cle: "autre", quand: "p = 30, 40, 60", texte: "{p} % correspondent à {n}, donc 10 % correspondent à {n} ÷ {k} = {dix}, et 100 % à 10 × {dix} = {N}." }
  ];
  function varsTout(p, n) {
    return { n: nombre(n), N: nombre(arrondi(n * 100 / p)), p: nombre(p), k: nombre(p / 10),
             dix: nombre(arrondi(n * 10 / p)), tiers: nombre(arrondi(n / 3)) };
  }

  // Diviser v par un coefficient multiplicateur cm
  const ASTUCES_DIVISION = [
    { cle: "2", quand: "CM = 2", texte: "{v} ÷ 2 = {r} (la moitié)." },
    { cle: "0.5", quand: "CM = 0,5", texte: "Diviser par 0,5 revient à multiplier par 2 : {v} × 2 = {r}." },
    { cle: "0.25", quand: "CM = 0,25", texte: "Diviser par 0,25 revient à multiplier par 4 : {v} × 4 = {r}." },
    { cle: "1.5", quand: "CM = 1,5", texte: "1,5 = 3/2, donc diviser par 1,5 revient à multiplier par 2 puis diviser par 3 : {v} × 2 = {double}, puis {double} ÷ 3 = {r}." },
    { cle: "1.25", quand: "CM = 1,25", texte: "1,25 = 5/4, donc diviser par 1,25 revient à multiplier par 4 puis diviser par 5 : {v} × 4 = {quadruple}, puis {quadruple} ÷ 5 = {r}." },
    { cle: "0.75", quand: "CM = 0,75", texte: "0,75 = 3/4, donc diviser par 0,75 revient à multiplier par 4 puis diviser par 3 : {v} × 4 = {quadruple}, puis {quadruple} ÷ 3 = {r}." },
    { cle: "0.8", quand: "CM = 0,8", texte: "0,8 = 4/5, donc diviser par 0,8 revient à multiplier par 5 puis diviser par 4 : {v} × 5 = {quintuple}, puis {quintuple} ÷ 4 = {r}." },
    { cle: "autre", quand: "CM = 1,1 · 1,2 · 0,9 · 0,6", texte: "On multiplie les deux nombres par 10 pour enlever la virgule : {v} ÷ {cm} = {v10} ÷ {cm10} = {r}." }
  ];
  function varsDivision(v, cm) {
    return { v: nombre(v), cm: nombre(cm), r: nombre(arrondi(v / cm)), double: nombre(2 * v), quadruple: nombre(4 * v),
             quintuple: nombre(5 * v), v10: nombre(v * 10), cm10: nombre(arrondi(cm * 10)) };
  }

  // Multiplier a par un facteur f « parlant »
  const FACTEURS_PARLANTS = [2, 0.5, 1.1, 0.9, 1.5, 1.25, 0.75, 1.2, 0.8];
  const ASTUCES_PRODUIT = [
    { cle: "2", quand: "un facteur vaut 2", texte: "× 2, c'est doubler : {a} × 2 = {p}." },
    { cle: "0.5", quand: "un facteur vaut 0,5", texte: "× 0,5, c'est prendre la moitié : {a} ÷ 2 = {p}." },
    { cle: "1.1", quand: "un facteur vaut 1,1", texte: "× 1,1, c'est ajouter le dixième : {a} + {dixieme} = {p}." },
    { cle: "0.9", quand: "un facteur vaut 0,9", texte: "× 0,9, c'est retirer le dixième : {a} − {dixieme} = {p}." },
    { cle: "1.5", quand: "un facteur vaut 1,5", texte: "× 1,5, c'est ajouter la moitié : {a} + {moitie} = {p}." },
    { cle: "1.25", quand: "un facteur vaut 1,25", texte: "× 1,25, c'est ajouter le quart : {a} + {quart} = {p}." },
    { cle: "0.75", quand: "un facteur vaut 0,75", texte: "× 0,75, c'est retirer le quart : {a} − {quart} = {p}." },
    { cle: "1.2", quand: "un facteur vaut 1,2", texte: "× 1,2, c'est ajouter deux dixièmes : {a} + 2 × {dixieme} = {a} + {deuxDixiemes} = {p}." },
    { cle: "0.8", quand: "un facteur vaut 0,8", texte: "× 0,8, c'est retirer deux dixièmes : {a} − 2 × {dixieme} = {a} − {deuxDixiemes} = {p}." },
    { cle: "autre", quand: "aucun facteur « parlant » (1,3 × 0,7…)", texte: "On calcule sans virgule : {ia} × {ib} = {iprod}, puis on replace {chiffres} après la virgule → {p}." }
  ];
  function varsProduit(a, b) {
    const da = (String(a).split(".")[1] || "").length, db = (String(b).split(".")[1] || "").length;
    const d = da + db;
    return { a: nombre(a), p: nombre(arrondi(a * b)), dixieme: nombre(arrondi(a / 10)), moitie: nombre(arrondi(a / 2)),
             quart: nombre(arrondi(a / 4)), deuxDixiemes: nombre(arrondi(a / 5)),
             ia: String(Math.round(a * Math.pow(10, da))), ib: String(Math.round(b * Math.pow(10, db))),
             iprod: String(Math.round(a * Math.pow(10, da)) * Math.round(b * Math.pow(10, db))),
             chiffres: d > 1 ? d + " chiffres" : "1 chiffre" };
  }

  // Inverse d'un coefficient multiplicateur
  const ASTUCES_RECIPROQUE = [
    { cle: "2", quand: "CM = 2", texte: "1 ÷ 2 = 0,5 (la moitié de 1)." },
    { cle: "0.5", quand: "CM = 0,5", texte: "1 ÷ 0,5 = 2 : il y a deux fois 0,5 dans 1." },
    { cle: "0.8", quand: "CM = 0,8", texte: "1 ÷ 0,8 = 10 ÷ 8 = 1,25. À retenir : 0,8 × 1,25 = 1." },
    { cle: "1.25", quand: "CM = 1,25", texte: "1 ÷ 1,25 = 0,8 : à retenir, 0,8 × 1,25 = 1." },
    { cle: "4", quand: "CM = 4", texte: "1 ÷ 4 = 0,25 (le quart de 1)." },
    { cle: "0.25", quand: "CM = 0,25", texte: "1 ÷ 0,25 = 4 : il y a quatre fois 0,25 dans 1." },
    { cle: "0.4", quand: "CM = 0,4", texte: "1 ÷ 0,4 = 10 ÷ 4 = 2,5." },
    { cle: "2.5", quand: "CM = 2,5", texte: "1 ÷ 2,5 = 10 ÷ 25 = 0,4." },
    { cle: "0.2", quand: "CM = 0,2", texte: "1 ÷ 0,2 = 10 ÷ 2 = 5." },
    { cle: "5", quand: "CM = 5", texte: "1 ÷ 5 = 0,2 (un cinquième)." }
  ];

  /* ---------- Résolution d'une équation ou inéquation du premier degré ----------
     Le calcul est écrit ligne par ligne : une ligne = [membre gauche, membre droit, symbole],
     et entre deux lignes, une phrase qui dit l'opération faite aux deux membres. */

  // Symboles : "=" ou "<", "<=", ">", ">=" (affichés =, <, ≤, >, ≥)
  const SYMB_HTML = { "=": "=", "<": "&lt;", "<=": "≤", ">": "&gt;", ">=": "≥" };
  const SYMB_INVERSE = { "=": "=", "<": ">", "<=": ">=", ">": "<", ">=": "<=" };

  const PHRASES_ETAPES = [
    { cle: "ajouter", quand: "éliminer un terme négatif", texte: "on ajoute {t} aux deux membres" },
    { cle: "soustraire", quand: "éliminer un terme positif", texte: "on soustrait {t} aux deux membres" },
    { cle: "multiplier", quand: "supprimer les dénominateurs", texte: "on multiplie les deux membres par {t}" },
    { cle: "diviser", quand: "isoler x (nombre devant x différent de 1)", texte: "on divise les deux membres par {t}" },
    { cle: "diviser-negatif", quand: "inéquation : diviser par un nombre négatif", texte: "on divise les deux membres par {t}, un nombre négatif : le sens de l'inégalité change" }
  ];
  function phraseEtape(cle, t) {
    return remplir(PHRASES_ETAPES.find(function (p) { return p.cle === cle; }).texte, { t: t });
  }
  // Calcul ligne par ligne, signes alignés : [gauche, droite, symbole?] ou une phrase
  function etapes(lignes) {
    // une ligne identique à la précédente (sans opération entre les deux) n'est pas répétée
    lignes = lignes.filter(function (l, i) {
      const p = lignes[i - 1];
      return !(Array.isArray(l) && Array.isArray(p) && l[0] === p[0] && l[1] === p[1] && (l[2] || "=") === (p[2] || "="));
    });
    return '<div class="etapes">' + lignes.map(function (l) {
      if (Array.isArray(l)) return '<span class="g">' + l[0] + '</span><span class="e">' + SYMB_HTML[l[2] || "="] + '</span><span class="d">' + l[1] + '</span>';
      return '<span class="op">' + l + '</span>';
    }).join("") + '</div>';
  }

  function coefX(a) { return a === 1 ? "x" : a === -1 ? "−x" : nombre(a) + "x"; }
  // terme a·puiss (« 3x² », « −x² »), sans signe + devant
  function terme(a, puiss) { return a === 1 ? puiss : a === -1 ? "−" + puiss : nombre(a) + puiss; }
  // coefficient fractionnaire devant x : (a/k)x, en premier terme
  function coefFracX(a, k) { return (a < 0 ? "−" : "") + F(Math.abs(a), k) + "x"; }
  // terme constant fractionnaire b/q, précédé de son signe
  function fracTerme(b, q) { return (b < 0 ? " − " : " + ") + F(Math.abs(b), q); }
  // x = num/den : la fraction brute n'est écrite que si elle se simplifie (ou si den < 0)
  function valeurX(num, den) {
    const simple = fracHTML(num, den);
    if (num % den === 0 || (den > 0 && pgcd(Math.abs(num), den) === 1)) return simple;
    return F(nombre(num), nombre(den)) + " = " + simple;
  }

  /* Tire une équation (symb "=") ou une inéquation du premier degré selon la variante,
     et écrit sa résolution. Variantes : simple, ax, fraction, deux, deux-fraction, carre,
     carre-fraction, sur-k, coef-fraction, coefs-fractions, deux-quotients.
     signeA : 1 ou −1 pour imposer le signe de a (variante simple). */
  function premierDegre(cle, symb, signeA) {
    const fractionnaire = /fraction$/.test(cle) && cle !== "coef-fraction" && cle !== "coefs-fractions";
    const lignes = [];
    let gauche, droite, A, B, C, D, k = 0, mult = null, depart = null;
    const borne = function (v, lim) { return Math.abs(v) <= lim; };
    for (let essai = 0; ; essai++) {
      if (essai > 5000) throw new Error("premierDegre : pas de valeurs pour " + cle);
      mult = null; depart = null; k = 0;
      if (cle === "ax") {
        A = nz(-10, 10); if (A === 1) continue;
        B = 0; C = 0; D = A * nz(-10, 10);
        gauche = coefX(A); droite = nombre(D);
      } else if (cle === "simple" || cle === "fraction") {
        A = nz(-10, 10); B = nz(-19, 19); C = 0;
        if (signeA && A * signeA < 0) A = -A;
        if (cle === "simple") { D = A * nz(-19, 19) + B; if (!borne(D, 19)) continue; }
        else { if (Math.abs(A) < 2) continue; D = entier(-19, 19); if ((D - B) % A === 0) continue; }
        gauche = affine(A, B); droite = nombre(D);
      } else if (/^(deux|carre)/.test(cle) && cle !== "deux-quotients") {
        A = nz(-10, 10); C = nz(-10, 10); B = nz(-19, 19);
        const ac = A - C;
        if (ac === 0 || Math.abs(ac) > 10) continue;
        let diff;
        if (fractionnaire) { if (Math.abs(ac) < 2) continue; diff = nz(-19, 19); if (diff % ac === 0) continue; }
        else { const m = Math.floor(19 / Math.abs(ac)); diff = ac * nz(-m, m); }
        D = B + diff; if (D === 0) continue;
        if (/^carre/.test(cle)) k = nz(-19, 19);
        gauche = poly([B, A, k]); droite = poly([D, C, k]);
        if (k) depart = { phrase: phraseEtape(k > 0 ? "soustraire" : "ajouter", terme(Math.abs(k), "x²")), g: affine(A, B), d: affine(C, D) };
      } else if (cle === "sur-k") {
        // (ax + b)/q = c
        const q = entier(2, 6), a = nz(-10, 10), b = nz(-19, 19);
        if (pgcd(pgcd(Math.abs(a), Math.abs(b)), q) !== 1) continue;
        const s = nz(-12, 12);
        if ((a * s + b) % q !== 0) continue;
        const c = (a * s + b) / q; if (!borne(c, 19)) continue;
        gauche = F(affine(a, b), q); droite = nombre(c);
        mult = { t: q, g: affine(a, b), d: nombre(q * c) };
        A = a; B = b; C = 0; D = q * c;
      } else if (cle === "coef-fraction") {
        // (a/q)x + b = c
        const q = entier(2, 6), a = nz(-9, 9);
        if (pgcd(Math.abs(a), q) !== 1) continue;
        const b = nz(-9, 9), s = q * nz(-4, 4), c = a * s / q + b;
        if (!borne(c, 19) || !borne(s, 19)) continue;
        gauche = coefFracX(a, q) + (b > 0 ? " + " + b : " − " + (-b)); droite = nombre(c);
        mult = { t: q, g: affine(a, q * b), d: nombre(q * c) };
        A = a; B = q * b; C = 0; D = q * c;
      } else if (cle === "coefs-fractions") {
        // (a/q)x + b/r = c
        const q = entier(2, 6), r = entier(2, 6), a = nz(-9, 9), b = nz(-9, 9);
        if (pgcd(Math.abs(a), q) !== 1 || pgcd(Math.abs(b), r) !== 1) continue;
        const m = q * r / pgcd(q, r), s = nz(-12, 12);
        const cm = a * s * (m / q) + b * (m / r);
        if (cm % m !== 0) continue;
        const c = cm / m; if (!borne(c, 19)) continue;
        gauche = coefFracX(a, q) + fracTerme(b, r); droite = nombre(c);
        mult = { t: m, g: affine(a * m / q, b * m / r), d: nombre(c * m) };
        A = a * m / q; B = b * m / r; C = 0; D = c * m;
        if (!borne(A, 30) || !borne(D, 60)) continue;
      } else if (cle === "deux-quotients") {
        // (ax + b)/q = (cx + d)/r
        const q = entier(2, 6), r = entier(2, 6); if (q === r) continue;
        const a = nz(-6, 6), b = nz(-10, 10), c = nz(-6, 6), d = nz(-10, 10);
        if (pgcd(pgcd(Math.abs(a), Math.abs(b)), q) !== 1 || pgcd(pgcd(Math.abs(c), Math.abs(d)), r) !== 1) continue;
        const m = q * r / pgcd(q, r), u = m / q, w = m / r;
        A = u * a; B = u * b; C = w * c; D = w * d;
        if (A === C || (D - B) % (A - C) !== 0 || (D - B) === 0 || Math.abs(A - C) > 10) continue;
        if (!borne(B, 40) || !borne(D, 40) || !borne((D - B) / (A - C), 15)) continue;
        gauche = F(affine(a, b), q); droite = F(affine(c, d), r);
        const fac = function (n, e) { return n === 1 ? e : n + "(" + e + ")"; };
        mult = { t: m, g: fac(u, affine(a, b)), d: fac(w, affine(c, d)), puis: [affine(A, B), affine(C, D)] };
      } else throw new Error("premierDegre : variante inconnue " + cle);
      break;
    }

    // Écriture de la résolution
    let s = symb;
    lignes.push([gauche, droite, s]);
    if (depart) lignes.push(depart.phrase, [depart.g, depart.d, s]);
    if (mult) {
      lignes.push(phraseEtape("multiplier", nombre(mult.t)), [mult.g, mult.d, s]);
      if (mult.puis) lignes.push([mult.puis[0], mult.puis[1], s]);
    }
    const r = finirPremierDegre(A, B, C, D, s, lignes);
    return Object.assign(r, { gauche: gauche, droite: droite, mult: mult ? mult.t : null });
  }

  /* Fin de la résolution de Ax + B (symb) Cx + D, la ligne de départ étant déjà dans « lignes » :
     on élimine Cx, puis B, puis on divise par A − C. */
  function finirPremierDegre(A, B, C, D, symb, lignes) {
    let s = symb;
    const ac = A - C, r = {};
    if (C) {
      r.cTerme = terme(C, "x");
      r.cEtape = phraseEtape(C > 0 ? "soustraire" : "ajouter", terme(Math.abs(C), "x"));
      r.ligneC = affine(ac, B) + " " + SYMB_HTML[s] + " " + nombre(D);
      lignes.push(r.cEtape, [affine(ac, B), nombre(D), s]);
    }
    if (B) {
      r.bTerme = B > 0 ? "+" + B : nombre(B);
      r.bEtape = phraseEtape(B > 0 ? "soustraire" : "ajouter", nombre(Math.abs(B)));
      r.ligneB = coefX(ac) + " " + SYMB_HTML[s] + " " + nombre(D - B);
      lignes.push(r.bEtape, [coefX(ac), nombre(D - B), s]);
    }
    r.divNeg = symb !== "=" && ac < 0;
    if (ac !== 1) {
      lignes.push(phraseEtape(r.divNeg ? "diviser-negatif" : "diviser", nombre(ac)));
      if (r.divNeg) s = SYMB_INVERSE[s];
      lignes.push(["x", valeurX(D - B, ac), s]);
    }
    return Object.assign(r, {
      etapes: etapes(lignes), symbFinal: s, A: A, B: B, C: C, D: D, ac: ac, aRel: nombre(ac),
      num: D - B, den: ac, solution: (D - B) / ac
    });
  }


/* Droite numérique (sans échelle) : seules les bornes figurent, régulièrement espacées.
     d = liste d'intervalles { a, b, fa, fb } (±Infinity pour l'infini). Crochet tourné vers
     l'intérieur de l'intervalle si la borne est comprise, vers l'extérieur sinon. */
    function svgDroite(d) {
    const W = 320, H = 64, y = 28, g = 16, dr = W - 22;
    const bornes = [];
    d.forEach(function (I) { [I.a, I.b].forEach(function (v) { if (isFinite(v) && bornes.indexOf(v) < 0) bornes.push(v); }); });
    bornes.sort(function (u, v) { return u - v; });
    const n = bornes.length, X = function (v) {
      if (v === -Infinity) return g; if (v === Infinity) return dr;
      return g + 36 + (dr - g - 72) * (n === 1 ? 0.5 : bornes.indexOf(v) / (n - 1));
    };
    const crochet = function (x, ouvertVersDroite) {
      // « [ » si ouvertVersDroite, sinon « ] »
      const s = ouvertVersDroite ? 1 : -1, h = 11, l = 6;
      return '<path d="M' + (x + s * l) + ' ' + (y - h) + ' H' + x + ' V' + (y + h) + ' H' + (x + s * l) + '" class="crochet"/>';
    };
    let svg = '<svg class="graphique droite" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Intervalle sur la droite des réels">' +
      '<defs><marker id="fld" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#475569"/></marker></defs>' +
      '<line x1="4" y1="' + y + '" x2="' + (W - 8) + '" y2="' + y + '" class="axe-droite" marker-end="url(#fld)"/>';
    d.forEach(function (I) {
      svg += '<line x1="' + X(I.a) + '" y1="' + y + '" x2="' + X(I.b) + '" y2="' + y + '" class="intervalle-trait"/>';
    });
    d.forEach(function (I) {
      if (isFinite(I.a)) svg += crochet(X(I.a), I.fa);
      if (isFinite(I.b)) svg += crochet(X(I.b), !I.fb);
    });
    bornes.forEach(function (v) { svg += '<text x="' + X(v) + '" y="' + (y + 28) + '" text-anchor="middle">' + nombre(v) + '</text>'; });
    return svg + '</svg>';
  }

  return {
    SIGNE: SIGNE, PART_RARES: PART_RARES, SYMB_HTML: SYMB_HTML, SYMB_INVERSE: SYMB_INVERSE, PHRASES_ETAPES: PHRASES_ETAPES,
    phraseEtape: phraseEtape, etapes: etapes, coefX: coefX, terme: terme, coefFracX: coefFracX, fracTerme: fracTerme, valeurX: valeurX, premierDegre: premierDegre, finirPremierDegre: finirPremierDegre, svgDroite: svgDroite, dosage: dosage, remplir: remplir,
    tirerVariante: tirerVariante, fabriquer: fabriquer, trouverAstuce: trouverAstuce,
    ASTUCES_POURCENTAGE: ASTUCES_POURCENTAGE, varsPourcentage: varsPourcentage,
    ASTUCES_TOUT: ASTUCES_TOUT, varsTout: varsTout,
    ASTUCES_DIVISION: ASTUCES_DIVISION, varsDivision: varsDivision,
    ASTUCES_PRODUIT: ASTUCES_PRODUIT, varsProduit: varsProduit, FACTEURS_PARLANTS: FACTEURS_PARLANTS,
    ASTUCES_RECIPROQUE: ASTUCES_RECIPROQUE,
    CONTEXTES: CONTEXTES, val: val, RONDES: RONDES, valeurRonde: valeurRonde, evolution: evolution, verbe: verbe,
    F: F, simplifier: simplifier, fracTexte: fracTexte, fracHTML: fracHTML, rel: rel, de: de, ppcm: ppcm,
    monome: monome, termes: termes, poly: poly, fonctionPoly: fonctionPoly, affine: affine,
    POPULATIONS: POPULATIONS, EFFECTIFS: EFFECTIFS, effectif: effectif, nz: nz,
    CF: CF, CG: CG, SVG_CF: SVG_CF, SVG_CG: SVG_CG, INF: INF, intervalleTexte: intervalleTexte,
    courbeAleatoire: courbeAleatoire, fenetre: fenetre, antecedentsNoeuds: antecedentsNoeuds,
    toucheSansTraverser: toucheSansTraverser, ensembleSigne: ensembleSigne, signesCourbe: signesCourbe,
    complement: complement, SYMB: SYMB, partiesMonotones: partiesMonotones, texteSolutions: texteSolutions,
    INTRO_COURBE: INTRO_COURBE, graphiqueCourbe: graphiqueCourbe, substitution: substitution,
    valeursTermes: valeursTermes, evalPoly: evalPoly, FICHE_COEF: FICHE_COEF, FICHE_ORDONNEE: FICHE_ORDONNEE, U: U
  };
})();
