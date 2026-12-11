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

  // Part des questions « difficiles » (0,2 = une sur cinq environ)
  const PART_DIFFICILE = 0.2;

  // force : true = valeurs difficiles, false = faciles, absent = tirage au hasard
  function dosage(faciles, difficiles, force) {
    const difficile = force !== undefined ? force : Math.random() < PART_DIFFICILE;
    return choix(difficiles && difficiles.length && difficile ? difficiles : faciles);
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
     Une variante peut être réservée aux questions faciles (niveau:
     "facile") ou difficiles (niveau: "difficile"). */

  function tirerVariante(m, opts) {
    opts = opts || {};
    let difficile = opts.difficile;
    // part de questions difficiles : réglage de la classe, sinon PART_DIFFICILE
    const part = m.partDifficile !== undefined ? m.partDifficile : PART_DIFFICILE;
    if (!m.variantes) {
      if (difficile === undefined) difficile = Math.random() < part;
      return { V: m, i: 0, difficile: difficile };
    }
    let i = opts.variante;
    if (i === undefined) {
      if (difficile === undefined) difficile = Math.random() < part;
      const candidats = [];
      m.variantes.forEach(function (V, k) {
        const niv = V.niveau || "tous";
        if (niv === "tous" || (niv === "difficile") === difficile) {
          for (let r = 0; r < (V.poids || 1); r++) candidats.push(k);
        }
      });
      i = choix(candidats.length ? candidats : m.variantes.map(function (_, k) { return k; }));
    } else {
      const niv = m.variantes[i].niveau || "tous";
      if (niv === "difficile") difficile = true;
      else if (niv === "facile") difficile = false;
      else if (difficile === undefined) difficile = Math.random() < part;
    }
    // Les champs non précisés dans la variante sont pris dans le modèle commun
    const V = {};
    ["enonces", "reponse", "corrige", "astuce", "astuces", "erreurs", "consigne"].forEach(function (k) {
      if (m[k] !== undefined) V[k] = m[k];
    });
    Object.assign(V, m.variantes[i]);
    return { V: V, i: i, difficile: difficile };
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

  return {
    SIGNE: SIGNE, PART_DIFFICILE: PART_DIFFICILE, dosage: dosage, remplir: remplir,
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
