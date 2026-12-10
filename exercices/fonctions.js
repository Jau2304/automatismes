"use strict";

/* ============================================================
   THÈME : GÉNÉRALITÉS SUR LES FONCTIONS
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_FONCTIONS = (function () {
  const { entier, choix, nombre, arrondi, cap } = M;
  const { tirerVariante, fabriquer, fracTexte, fracHTML, rel, poly, affine, nz, CF, CG, SVG_CG, INF, intervalleTexte,
          courbeAleatoire, antecedentsNoeuds, toucheSansTraverser, ensembleSigne, signesCourbe, complement, SYMB,
          partiesMonotones, texteSolutions, INTRO_COURBE, graphiqueCourbe, substitution, valeursTermes, evalPoly } = OUTILS;

  const COURBE = { role: "la courbe tracée", liste: [
    "un point à chaque abscisse entière, d'ordonnée entière entre −4 et 6",
    "définie sur [−4 ou −3 ; 4 ou 5]",
    "2 ou 3 parties monotones (montées et descentes) ; entre deux points, la courbe ne fait pas de bosse : toutes les lectures tombent sur des points du quadrillage"] };
  function nouvelleCourbe() { return courbeAleatoire(choix([-4, -3]), choix([4, 5]), -4, 6); }
  function domaine(noeuds) { return intervalleTexte(noeuds[0][0], noeuds[noeuds.length - 1][0]); }
  const TROU_INTRO = "« On a tracé ci-dessous la courbe C<sub>f</sub> d'une fonction f définie sur [a ; b]. »";

  return [

    /* ---------- 1. Calculer une image ---------- */
    {
      id: "fct-image",
      titre: "Calculer une image avec la formule",
      fiche: `
        <p>L'image de a par f est f(a) : on remplace x par a dans la formule.</p>
        <div class="formule">f(x) = 2x² − 3 &nbsp;→&nbsp; f(−2) = 2 × (−2)² − 3 = 5</div>
        <p>Un point de la courbe de f d'abscisse a a pour ordonnée f(a).</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On remplace x par le nombre <strong>entre parenthèses</strong>, surtout s'il est négatif.<br>
          Priorités : le carré d'abord, puis les multiplications, puis les additions.<br>
          (−2)² = (−2) × (−2) = 4 : le carré d'un nombre négatif est positif.</p>
        <p class="piege"><strong>Piège</strong> : 2 × (−2)² = 2 × 4 = 8, et pas (2 × (−2))² = 16.</p>`,
      modele: {
        valeurs: {
          x0: { role: "le nombre dont on calcule l'image", liste: ["négatif (de −4 à −1) trois fois sur cinq", "sinon de 0 à 5"] },
          coefficients: { role: "coefficients de f", liste: ["nombres de −9 à 9, non nuls (de −6 à 6 pour le coefficient de x en variante 3)", "coefficient de x² : 1, 2, 3, −1 ou −2 (1, 2, −1 ou 3 en variante 3)"] }
        },
        calculs: ["f(x0) calculé directement"],
        trous: { f: "l'expression de f", x0: "x0", x0Rel: "x0 entre parenthèses s'il est négatif", x0c: "x0²",
                 prefixe: "« L'ordonnée de A est f(x0). » avec la formulation 2, rien sinon",
                 subst: "x remplacé par x0 dans la formule", valeurs: "les termes calculés", r: "le résultat" },
        enonces: ["Soit f la fonction définie par f(x) = {f}. Calculer f({x0}).",
                  "Soit f la fonction définie par f(x) = {f}. Le point A d'abscisse {x0} appartient à la courbe de f. Quelle est son ordonnée ?"],
        reponse: "{r}",
        corrige: "{prefixe}f({x0}) = {subst} = {valeurs} = <strong>{r}</strong>.",
        astuces: { selon: "x0 et la présence d'un x²", carte: [
          { cle: "carre-negatif", quand: "x0 < 0 et f contient x²", texte: "({x0})² = ({x0}) × ({x0}) = {x0c} : le carré d'un nombre négatif est positif." },
          { cle: "negatif", quand: "x0 < 0 sans x²", texte: "On remplace x par {x0Rel} entre parenthèses, et on applique la règle des signes." },
          { cle: "autre", quand: "x0 ≥ 0", texte: null }] },
        erreurs: [
          { si: "le carré de x0 compté négatif", message: "Attention : ({x0})² = {x0c}. Le carré d'un nombre négatif est positif." },
          { si: "(coefficient × x0)² au lieu de coefficient × x0²", message: "Le carré porte seulement sur x : on calcule {x0Rel}² d'abord, puis on multiplie par le coefficient." },
          { si: "erreur de signe sur le terme en x", message: "Attention au signe du terme en x quand x est négatif." }],
        variantes: [
          { nom: "f affine : ax + b", cle: "affine", niveau: "facile" },
          { nom: "f(x) = ax² + c", cle: "carre", niveau: "facile" },
          { nom: "f(x) = ax² + bx + c", cle: "complet", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        const c = cle === "affine" ? [nz(-9, 9), nz(-5, 5), 0] : cle === "carre" ? [nz(-9, 9), 0, choix([1, 2, 3, -1, -2])] : [nz(-9, 9), nz(-6, 6), choix([1, 2, -1, 3])];
        const x0 = Math.random() < 0.6 ? -entier(1, 4) : entier(0, 5), r = evalPoly(c, x0);
        const i = opts.enonce !== undefined ? opts.enonce : (Math.random() < 0.3 ? 1 : 0);
        const v = { f: poly(c), x0: nombre(x0), x0Rel: rel(x0), x0c: String(x0 * x0), prefixe: i === 1 ? "L'ordonnée de A est f(" + nombre(x0) + "). " : "",
                    subst: substitution(c, x0), valeurs: valeursTermes(c, x0), r: nombre(r) };
        return fabriquer(t.V, Object.assign({}, opts, { enonce: i }), v, {
          type: "nombre", reponse: r,
          astuce: { cle: x0 < 0 ? (c[2] ? "carre-negatif" : "negatif") : "autre" },
          erreurs: [c[2] && x0 < 0 ? evalPoly([c[0], c[1], -c[2]], x0) : null,
                    c[2] && Math.abs(c[2]) !== 1 ? c[0] + c[1] * x0 + Math.pow(c[2] * x0, 2) : null,
                    c[1] && x0 < 0 ? c[0] - c[1] * x0 + c[2] * x0 * x0 : null]
        });
      }
    },

    /* ---------- 2. Calculer un antécédent ---------- */
    {
      id: "fct-antecedent",
      titre: "Calculer un antécédent avec la formule",
      fiche: `
        <p>Un antécédent de k par f est un nombre x tel que f(x) = k : on <strong>résout l'équation</strong> f(x) = k.</p>
        <div class="formule">f(x) = 3x − 2 ; antécédent de 10 : 3x − 2 = 10 → 3x = 12 → x = 4</div>
        <p class="exemple"><strong>Avec un carré</strong><br>
          f(x) = x² + 1 ; antécédents de 10 : x² + 1 = 10 → x² = 9 → x = 3 ou x = −3.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Vérifie en calculant l'image de ta réponse : f(4) = 3 × 4 − 2 = 10 ✔.</p>
        <p class="piege"><strong>Piège</strong> : ne pas confondre avec l'image. L'image de 10 est f(10) ; un antécédent de 10 est un x tel que f(x) = 10.</p>`,
      modele: {
        valeurs: {
          affine: { role: "f(x) = ax + b (variantes 1 et 2)", liste: ["a de −6 à 6, non nul (2, 3, 4, 5, −2 ou −3 en variante 2)", "b de −9 à 9, non nul", "variante 1 : solution entière de −8 à 8", "variante 2 : k de −15 à 15 choisi pour une solution non entière"] },
          carre: { role: "f(x) = x² + c (variante 3)", liste: ["c de −9 à 9, non nul", "solutions ± s, s de 1 à 7"] }
        },
        calculs: ["k est calculé à partir de la solution choisie"],
        trous: { f: "l'expression de f", k: "le nombre dont on cherche l'antécédent", ax: "le terme en x", kb: "k − b", a: "a", aRel: "a entre parenthèses",
                 s: "solution", sHTML: "solution sur deux étages", verif: "vérification « f(s) = … = k »", c: "c avec son signe", s2: "s²", sol: "les deux solutions" },
        variantes: [
          { nom: "f affine, solution entière", cle: "entier", niveau: "facile",
            enonces: ["Soit f la fonction définie par f(x) = {f}. Déterminer l'antécédent de {k} par f."], reponse: "{s}",
            corrige: "On résout {f} = {k}. {ax} = {k} − {bRel} = {kb}, donc x = {kb} ÷ {aRel} = <strong>{sHTML}</strong>.",
            astuce: "Vérifie : {verif}.",
            erreurs: [{ si: "f(k) (l'image de k)", message: "Tu as calculé l'image de {k}. Un antécédent de {k} est un nombre x tel que f(x) = {k}." },
                      { si: "(k + b) ÷ a", message: "Quand {b} change de côté, il change de signe." }] },
          { nom: "f affine, solution fractionnaire", cle: "fraction", niveau: "difficile", poids: 2,
            enonces: ["Soit f la fonction définie par f(x) = {f}. Déterminer l'antécédent de {k} par f."], reponse: "{s}",
            corrige: "On résout {f} = {k}. {ax} = {k} − {bRel} = {kb}, donc x = {kb} ÷ {aRel} = <strong>{sHTML}</strong>.",
            erreurs: [{ si: "f(k) (l'image de k)", message: "Tu as calculé l'image de {k}. Un antécédent de {k} est un nombre x tel que f(x) = {k}." },
                      { si: "(k + b) ÷ a", message: "Quand {b} change de côté, il change de signe." }] },
          { nom: "f(x) = x² + c (deux antécédents)", cle: "carre", niveau: "difficile", poids: 3,
            enonces: ["Soit f la fonction définie par f(x) = {f}. Déterminer les antécédents de {k} par f."], reponse: "{sol}",
            consigne: "Donne tous les antécédents, séparés par « ; ».",
            corrige: "On résout {f} = {k}, soit x² = {s2}. Donc x = {s} ou x = −{s}. Réponse : <strong>{sol}</strong>.",
            astuce: "Vérifie : {s}² {c} = {k} et (−{s})² {c} = {k}.",
            erreurs: [{ si: "f(k) (l'image de k)", message: "Tu as calculé l'image de {k}. On cherche les x tels que f(x) = {k}." },
                      { si: "s seulement", message: "N'oublie pas la solution négative : (−{s})² = {s2} aussi." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "carre") {
          const c = nz(-9, 9), s = entier(1, 7), k = s * s + c;
          return fabriquer(t.V, opts, { f: "x² " + (c > 0 ? "+ " + c : "− " + (-c)), k: nombre(k), s: String(s), s2: String(s * s), c: c > 0 ? "+ " + c : "− " + (-c), sol: s + " ; −" + s },
            { type: "solutions", reponse: [s, -s], erreurs: [[k * k + c], [s]] });
        }
        const a = cle === "fraction" ? choix([2, 3, 4, 5, -2, -3]) : nz(-6, 6), b = nz(-9, 9);
        let s, k;
        if (cle === "entier") { s = nz(-8, 8); k = a * s + b; }
        else { do { k = entier(-15, 15); } while ((k - b) % a === 0); s = (k - b) / a; }
        return fabriquer(t.V, opts, {
          f: affine(a, b), k: nombre(k), ax: a === 1 ? "x" : a === -1 ? "−x" : nombre(a) + "x", b: nombre(b), bRel: rel(b), kb: nombre(k - b),
          a: nombre(a), aRel: rel(a), s: fracTexte(k - b, a), sHTML: fracHTML(k - b, a),
          verif: Number.isInteger(s) ? "f(" + nombre(s) + ") = " + nombre(a) + " × " + rel(s) + (b > 0 ? " + " + b : " − " + (-b)) + " = " + nombre(k) : ""
        }, { type: "fraction", reponse: s, erreurs: [a * k + b, arrondi((k + b) / a)] });
      }
    },

    /* ---------- 3. Lire une image ---------- */
    {
      id: "fct-lire-image",
      titre: "Lire une image sur une courbe",
      fiche: `
        <p>Pour lire l'image de a :</p>
        <p class="exemple">1. On place a sur l'axe des <strong>abscisses</strong> (horizontal).<br>
          2. On monte (ou on descend) verticalement jusqu'à la courbe.<br>
          3. On lit l'<strong>ordonnée</strong> du point obtenu sur l'axe vertical : c'est f(a).</p>
        <p class="calcul"><strong>Astuce</strong><br>
          Suis une ligne du quadrillage avec le doigt pour ne pas te décaler.</p>
        <p class="piege"><strong>Piège</strong> : l'image se lit sur l'axe vertical. Ne pas confondre avec un antécédent, qui se lit sur l'axe horizontal.</p>`,
      modele: {
        valeurs: { courbe: COURBE, a: { role: "le nombre dont on lit l'image", liste: ["une abscisse entière de la courbe, au hasard"] } },
        calculs: ["l'image est l'ordonnée du point de la courbe d'abscisse a"],
        trous: { intro: TROU_INTRO, a: "le nombre", y: "son image" },
        enonces: ["{intro}Lire graphiquement l'image de {a} par f.", "{intro}Déterminer graphiquement f({a})."],
        reponse: "{y}",
        corrige: "On part de x = {a} sur l'axe des abscisses, on rejoint la courbe verticalement, puis on lit l'ordonnée du point : f({a}) = <strong>{y}</strong>.",
        erreurs: [{ si: "un antécédent de a (lecture à l'envers)", message: "Tu as lu un antécédent de {a} (sur l'axe horizontal). L'image de {a} se lit sur l'axe vertical." }]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), noeuds = nouvelleCourbe(), p = choix(noeuds), a = p[0], y = p[1];
        const ant = noeuds.filter(function (q) { return q[1] === a; });
        return fabriquer(t.V, opts, { intro: INTRO_COURBE(noeuds), a: nombre(a), y: nombre(y) },
          { graphique: graphiqueCourbe(noeuds), type: "nombre", reponse: y, erreurs: [ant.length ? ant[0][0] : null] });
      }
    },

    /* ---------- 4. Lire des antécédents ---------- */
    {
      id: "fct-lire-antecedents",
      titre: "Lire des antécédents sur une courbe",
      fiche: `
        <p>Pour lire les antécédents de k :</p>
        <p class="exemple">1. On place k sur l'axe des <strong>ordonnées</strong> (vertical).<br>
          2. On trace la droite horizontale y = k.<br>
          3. On lit les <strong>abscisses</strong> de tous les points où elle coupe la courbe.</p>
        <p>Il peut y avoir 0, 1, 2 antécédents ou plus.</p>
        <p class="piege"><strong>Piège</strong> : ne pas en oublier ! Parcours toute la courbe, de gauche à droite.</p>`,
      modele: {
        valeurs: { courbe: COURBE, k: { role: "le nombre dont on lit les antécédents", liste: ["une ordonnée d'un point de la courbe", "on garde k si tous ses antécédents sont sur des points du quadrillage, et s'il y en a de 1 à 3"] } },
        calculs: ["les antécédents sont les abscisses des points de la courbe d'ordonnée k"],
        trous: { intro: TROU_INTRO, k: "le nombre", lesOuLe: "« les » s'il y a plusieurs antécédents, sinon « le ou les »", sol: "les antécédents", nb: "leur nombre" },
        enonces: ["{intro}Lire graphiquement {lesOuLe} antécédents de {k} par f."],
        consigne: "Donne tous les antécédents, séparés par « ; ».",
        reponse: "{sol}",
        corrige: "On trace la droite horizontale y = {k} et on lit les abscisses des points d'intersection avec la courbe : <strong>{sol}</strong>.",
        astuces: { selon: "le nombre d'antécédents", carte: [
          { cle: "plusieurs", quand: "au moins deux antécédents", texte: "Il y a {nb} antécédents : parcours toute la courbe de gauche à droite." },
          { cle: "autre", quand: "un seul", texte: null }] },
        erreurs: [{ si: "l'image de k (lecture à l'envers)", message: "Tu as lu l'image de {k}. Les antécédents de {k} se lisent sur l'axe horizontal." }]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts);
        for (let essai = 0; essai < 300; essai++) {
          const noeuds = nouvelleCourbe(), k = choix(noeuds)[1], ant = antecedentsNoeuds(noeuds, k);
          if (!ant || !ant.length || ant.length > 3) continue;
          const img = noeuds.find(function (q) { return q[0] === k; });
          return fabriquer(t.V, opts, { intro: INTRO_COURBE(noeuds), k: nombre(k), lesOuLe: ant.length > 1 ? "les" : "le ou les", sol: texteSolutions(ant), nb: String(ant.length) },
            { graphique: graphiqueCourbe(noeuds), type: "solutions", reponse: ant, astuce: { cle: ant.length > 1 ? "plusieurs" : "autre" },
              erreurs: [img ? [img[1]] : null] });
        }
      }
    },

    /* ---------- 5. Résoudre graphiquement une équation ---------- */
    {
      id: "fct-resoudre-equation",
      titre: "Résoudre graphiquement une équation",
      fiche: `
        <p><strong>f(x) = k</strong> : les solutions sont les abscisses des points de la courbe d'ordonnée k (on trace la droite y = k).</p>
        <p><strong>f(x) = 0</strong> : les solutions sont les abscisses des points où la courbe coupe l'axe des abscisses.</p>
        <p><strong>f(x) = g(x)</strong> : les solutions sont les abscisses des points d'intersection des deux courbes.</p>
        <p class="piege"><strong>Piège</strong> : les solutions sont des abscisses (lues sur l'axe horizontal), pas des ordonnées.</p>`,
      modele: {
        valeurs: {
          courbe: COURBE,
          k: { role: "second membre (variante 2)", liste: ["une ordonnée d'un point de la courbe, toutes les solutions sur des points du quadrillage, de 1 à 3 solutions"] },
          g: { role: "droite g (variante 3)", liste: ["g(x) = ax + b, a parmi −2, −1, 1, 2 et b de −3 à 4", "on garde la droite si les intersections (1 à 3) sont toutes sur des points du quadrillage"] }
        },
        calculs: ["les solutions sont les abscisses des points d'intersection"],
        trous: { intro: TROU_INTRO, k: "le second membre", sol: "les solutions" },
        consigne: "Donne toutes les solutions, séparées par « ; ».",
        reponse: "{sol}",
        variantes: [
          { nom: "f(x) = 0", cle: "zero", niveau: "facile", poids: 2,
            enonces: ["{intro}Résoudre graphiquement l'équation f(x) = 0."],
            corrige: "Les solutions sont les abscisses des points où la courbe coupe l'axe des abscisses : <strong>{sol}</strong>.",
            erreurs: [] },
          { nom: "f(x) = k", cle: "k", niveau: "facile", poids: 3,
            enonces: ["{intro}Résoudre graphiquement l'équation f(x) = {k}."],
            corrige: "On trace la droite y = {k} ; les solutions sont les abscisses des points d'intersection : <strong>{sol}</strong>.",
            erreurs: [] },
          { nom: "f(x) = g(x)", cle: "g", niveau: "difficile",
            enonces: ["{intro}On a aussi tracé la droite " + CG + " représentant la fonction g. Résoudre graphiquement l'équation f(x) = g(x)."],
            corrige: "Les solutions sont les abscisses des points d'intersection de " + CF + " et " + CG + " : <strong>{sol}</strong>.",
            erreurs: [{ si: "les ordonnées des points d'intersection", message: "Ce sont les ordonnées des points d'intersection. Les solutions sont leurs abscisses." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        for (let essai = 0; essai < 500; essai++) {
          const noeuds = nouvelleCourbe();
          if (cle !== "g") {
            const k = cle === "zero" ? 0 : choix(noeuds)[1], sol = antecedentsNoeuds(noeuds, k);
            if (!sol || !sol.length || sol.length > 3) continue;
            return fabriquer(t.V, opts, { intro: INTRO_COURBE(noeuds), k: nombre(k), sol: texteSolutions(sol) },
              { graphique: graphiqueCourbe(noeuds), type: "solutions", reponse: sol });
          }
          const a = choix([-2, -1, 1, 2]), b = entier(-3, 4), g = function (x) { return a * x + b; };
          const f = M.interpolation(noeuds);
          const sol = noeuds.filter(function (p) { return p[1] === g(p[0]); }).map(function (p) { return p[0]; });
          if (!sol.length || sol.length > 3) continue;
          let propre = true;
          for (let i = 0; i < noeuds.length - 1 && propre; i++) {
            let signe = 0;
            for (let s = 0.03; s < 0.98; s += 0.03) {
              const h = f(noeuds[i][0] + s) - g(noeuds[i][0] + s);
              if (Math.abs(h) < 1e-3 || (signe && Math.sign(h) !== signe)) { propre = false; break; }
              signe = Math.sign(h);
            }
          }
          if (!propre) continue;
          return fabriquer(t.V, opts, { intro: INTRO_COURBE(noeuds), sol: texteSolutions(sol) },
            { graphique: graphiqueCourbe(noeuds, { droites: [{ a: a, b: b, nom: SVG_CG }] }), type: "solutions", reponse: sol, erreurs: [sol.map(g)] });
        }
      }
    },

    /* ---------- 6. Inéquations, signe, tableau de signes ---------- */
    {
      id: "fct-inequations-signe",
      titre: "Lire une inéquation, un signe, un tableau de signes",
      fiche: `
        <p><strong>f(x) &lt; k</strong> : on cherche les abscisses des points de la courbe situés <strong>strictement sous</strong> la droite y = k. Pour f(x) ≤ k, on ajoute les points <strong>sur</strong> la droite.</p>
        <p><strong>Signe de f</strong> : f est positive là où la courbe est au-dessus de l'axe des abscisses, négative là où elle est en dessous.</p>
        <p><strong>Tableau de signes</strong> : on lit directement les intervalles où f(x) est positif (+) ou négatif (−) ; f(x) = 0 aux valeurs marquées 0.</p>
        <p class="exemple"><strong>Crochets</strong><br>
          Inégalité stricte (&lt; ou &gt;) : la valeur où f(x) = k est exclue → crochet ouvert.<br>
          Inégalité large (≤ ou ≥) : elle est incluse → crochet fermé.<br>
          Plusieurs morceaux : on les réunit avec ∪.</p>
        <p class="piege"><strong>Piège</strong> : on répond avec des abscisses (axe horizontal).</p>`,
      modele: {
        valeurs: {
          courbe: COURBE,
          k: { role: "second membre (variante 3)", liste: ["une ordonnée d'un point de la courbe, la courbe la traverse (sans la toucher seulement)"] },
          inegalite: { role: "symbole", liste: [">", "≥", "<", "≤"] },
          tableau: { role: "tableau de signes (variante 1)", liste: ["1 ou 2 valeurs où f s'annule (entiers de −4 à 4)", "signes alternés", "domaine fini en question facile, ℝ (de −∞ à +∞) en question difficile"] }
        },
        calculs: ["l'ensemble des solutions est calculé à partir des signes"],
        trous: { intro: TROU_INTRO, domaine: "l'intervalle de définition (ou ℝ)", op: "le symbole d'inégalité", k: "le second membre", sol: "les solutions (intervalles)",
                 posneg: "« positive » ou « négative »", positifNegatif: "« positif (+) » ou « négatif (−) »", inclusion: "« en incluant / sans les valeurs où f(x) = 0 »",
                 position: "« sous » ou « au-dessus de »", positionAxe: "« au-dessus » ou « en dessous »", stricte: "« ou sur elle » (inégalité large) ou « (strictement) »",
                 zeros: "les abscisses où la courbe coupe la droite (ou l'axe)", inverse: "« négative » ou « positive »", positionInverse: "« au-dessus » ou « en dessous »" },
        reponse: "{sol}",
        format: "intervalle(s), réunis par ∪ ; les crochets sont contrôlés, sauf pour la variante 2 (signe lu sur la courbe)",
        variantes: [
          { nom: "Tableau de signes", cle: "tableau",
            enonces: ["Voici le tableau de signes d'une fonction f définie sur {domaine}. Résoudre l'inéquation f(x) {op} 0."],
            corrige: "On lit les intervalles où f(x) est {positifNegatif}, {inclusion} : S = <strong>{sol}</strong>.",
            astuces: { selon: "le symbole", carte: [
              { cle: "large", quand: "≥ ou ≤", texte: "Inégalité large ({op}) : crochets fermés aux valeurs où f(x) = 0." },
              { cle: "stricte", quand: "> ou <", texte: "Inégalité stricte ({op}) : crochets ouverts aux valeurs où f(x) = 0." }] },
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : on cherche où f(x) {op} 0." }] },
          { nom: "Signe lu sur la courbe", cle: "signe",
            enonces: ["{intro}Sur quel(s) intervalle(s) la fonction f est-elle {posneg} ?"],
            corrige: "f est {posneg} là où la courbe est {positionAxe} de l'axe des abscisses : <strong>{sol}</strong>.",
            astuce: "Repère d'abord les points où la courbe coupe l'axe des abscisses : x = {zeros}.",
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : là, f est {inverse}." }] },
          { nom: "Inéquation lue sur la courbe", cle: "courbe",
            enonces: ["{intro}Résoudre graphiquement l'inéquation f(x) {op} {k}."],
            corrige: "On trace la droite y = {k}. On garde les abscisses des points de la courbe situés {position} cette droite{stricte} : S = <strong>{sol}</strong>.",
            astuces: { selon: "le symbole", carte: [
              { cle: "large", quand: "≥ ou ≤", texte: "La courbe coupe la droite y = {k} en x = {zeros}. Inégalité large : crochets fermés en ces valeurs." },
              { cle: "stricte", quand: "> ou <", texte: "La courbe coupe la droite y = {k} en x = {zeros}. Inégalité stricte : crochets ouverts en ces valeurs." }] },
            erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : ce sont les x où la courbe est {positionInverse}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "tableau") {
          const infini = t.difficile, nbZeros = choix([1, 2, 2]);
          let z;
          do { z = [nz(-4, 4), nz(-4, 4)].slice(0, nbZeros).sort(function (u, w) { return u - w; }); } while (nbZeros === 2 && z[0] === z[1]);
          const debut = infini ? -INF : Math.min(z[0] - entier(1, 3), -1), fin = infini ? INF : Math.max(z[z.length - 1] + entier(1, 3), 1);
          const xs = [debut].concat(z, [fin]);
          let s = choix([1, -1]);
          const ss = [];
          for (let i = 0; i < xs.length - 1; i++) { ss.push(s); s = -s; }
          const sp = xs.map(function (x, i) { return i === 0 ? ss[0] : i === xs.length - 1 ? ss[ss.length - 1] : 0; });
          const op = choix([">", ">=", "<", "<="]), sol = ensembleSigne(xs, sp, ss, op);
          const txt = function (x) { return x === -INF ? "−∞" : x === INF ? "+∞" : nombre(x); };
          return fabriquer(t.V, opts, {
            domaine: infini ? "ℝ" : intervalleTexte(debut, fin), op: SYMB[op], sol: M.texteIntervalles(sol),
            positifNegatif: op[0] === ">" ? "positif (+)" : "négatif (−)",
            inclusion: op.length === 2 ? "en incluant les valeurs où f(x) = 0" : "sans les valeurs où f(x) = 0"
          }, {
            tableau: { type: "signes", x: xs.map(txt), signes: ss.map(function (w) { return w > 0 ? "+" : "−"; }), zeros: sp.map(function (w) { return w === 0; }) },
            type: "intervalle", reponse: sol, astuce: { cle: op.length === 2 ? "large" : "stricte" },
            erreurs: [ensembleSigne(xs, sp, ss, complement(op)) || []]
          });
        }
        for (let essai = 0; essai < 500; essai++) {
          const noeuds = nouvelleCourbe(), k = cle === "signe" ? 0 : choix(noeuds)[1];
          const ant = antecedentsNoeuds(noeuds, k);
          if (!ant || !ant.length || toucheSansTraverser(noeuds, k)) continue;
          const sg = signesCourbe(noeuds, k);
          if (cle === "signe") {
            const positive = Math.random() < 0.5, op = positive ? ">=" : "<=";
            const sol = ensembleSigne(sg.xs, sg.sp, sg.ss, op);
            if (!sol || !sol.length) continue;
            return fabriquer(t.V, opts, {
              intro: INTRO_COURBE(noeuds), posneg: positive ? "positive" : "négative", positionAxe: positive ? "au-dessus" : "en dessous",
              sol: M.texteIntervalles(sol), zeros: ant.map(nombre).join(", "), inverse: positive ? "négative" : "positive"
            }, { graphique: graphiqueCourbe(noeuds), type: "intervalle", souple: true, reponse: sol,
                 erreurs: [ensembleSigne(sg.xs, sg.sp, sg.ss, positive ? "<=" : ">=") || []] });
          }
          const op = choix([">", ">=", "<", "<="]), sol = ensembleSigne(sg.xs, sg.sp, sg.ss, op);
          if (!sol || !sol.length) continue;
          const dessous = op[0] === "<";
          return fabriquer(t.V, opts, {
            intro: INTRO_COURBE(noeuds), op: SYMB[op], k: nombre(k), sol: M.texteIntervalles(sol), zeros: ant.map(nombre).join(", "),
            position: dessous ? "sous" : "au-dessus de", stricte: op.length === 2 ? " ou sur elle" : " (strictement)",
            positionInverse: dessous ? "au-dessus" : "en dessous"
          }, { graphique: graphiqueCourbe(noeuds), type: "intervalle", reponse: sol, astuce: { cle: op.length === 2 ? "large" : "stricte" },
               erreurs: [ensembleSigne(sg.xs, sg.sp, sg.ss, complement(op)) || []] });
        }
      }
    },

    /* ---------- 7. Extremums et variations ---------- */
    {
      id: "fct-extremums-variations",
      titre: "Lire un extremum ou des variations",
      fiche: `
        <p><strong>Maximum</strong> : la plus grande valeur de f(x), lue sur l'axe des ordonnées (le point le plus haut de la courbe). Il est <strong>atteint</strong> en une valeur de x, lue sur l'axe des abscisses.</p>
        <p><strong>Minimum</strong> : la plus petite valeur de f(x) (le point le plus bas).</p>
        <p><strong>Variations</strong> : f est croissante sur un intervalle si la courbe « monte » de gauche à droite, décroissante si elle « descend ».</p>
        <p class="exemple"><strong>Dans un tableau de variations</strong><br>
          Les flèches ↗ et ↘ donnent les variations ; les valeurs en haut et en bas sont les maximums et minimums.</p>
        <p class="piege"><strong>Piège</strong> : un maximum est une valeur de f(x). « Où est-il atteint ? » demande une valeur de x. Les intervalles de variation se lisent sur l'axe des abscisses.</p>`,
      modele: {
        valeurs: {
          courbe: COURBE,
          support: { role: "ce qui est montré", liste: ["la courbe (6 fois sur 10)", "le tableau de variations de la même fonction (4 fois sur 10)"] },
          condition: { role: "condition", liste: ["maximum et minimum atteints une seule fois"] }
        },
        calculs: ["maximum, minimum et parties croissantes / décroissantes lus sur les points de la courbe"],
        trous: { intro: TROU_INTRO + " ou « Voici le tableau de variations d'une fonction f définie sur [a ; b]. »", domaine: "l'intervalle de définition",
                 val: "la valeur de l'extremum", x: "l'abscisse où il est atteint", sol: "les intervalles", ouLire: "« la courbe monte / descend de gauche à droite » ou « la flèche monte (↗) / descend (↘) »",
                 inverse: "« décroissante » ou « croissante »" },
        variantes: [
          { nom: "Maximum", cle: "max",
            enonces: ["{intro}Quel est le maximum de f sur {domaine} ?"], reponse: "{val}",
            corrige: "Le maximum est la plus grande valeur de f(x) : <strong>{val}</strong>, atteint en x = {x}.",
            erreurs: [{ si: "l'abscisse où il est atteint", message: "C'est la valeur de x où il est atteint. Le maximum est la valeur de f(x) : {val}." }] },
          { nom: "Minimum", cle: "min",
            enonces: ["{intro}Quel est le minimum de f sur {domaine} ?"], reponse: "{val}",
            corrige: "Le minimum est la plus petite valeur de f(x) : <strong>{val}</strong>, atteint en x = {x}.",
            erreurs: [{ si: "l'abscisse où il est atteint", message: "C'est la valeur de x où il est atteint. Le minimum est la valeur de f(x) : {val}." }] },
          { nom: "Où le maximum est atteint", cle: "xmax",
            enonces: ["{intro}En quelle valeur de x le maximum de f est-il atteint ?"], reponse: "{x}",
            corrige: "Le maximum de f vaut {val} ; il est atteint en x = <strong>{x}</strong>.",
            erreurs: [{ si: "la valeur du maximum", message: "C'est la valeur du maximum (f(x)). On demande la valeur de x où il est atteint." }] },
          { nom: "Où le minimum est atteint", cle: "xmin",
            enonces: ["{intro}En quelle valeur de x le minimum de f est-il atteint ?"], reponse: "{x}",
            corrige: "Le minimum de f vaut {val} ; il est atteint en x = <strong>{x}</strong>.",
            erreurs: [{ si: "la valeur du minimum", message: "C'est la valeur du minimum (f(x)). On demande la valeur de x où il est atteint." }] },
          { nom: "Intervalles où f est croissante", cle: "croissante",
            enonces: ["{intro}Sur quel(s) intervalle(s) f est-elle croissante ?"], reponse: "{sol}",
            corrige: "f est croissante là où {ouLire} : <strong>{sol}</strong>.",
            astuces: { selon: "le nombre d'intervalles", carte: [
              { cle: "plusieurs", quand: "plusieurs intervalles", texte: "Il y a plusieurs intervalles : on les réunit avec ∪." },
              { cle: "autre", quand: "un seul", texte: null }] },
            erreurs: [{ si: "les intervalles où f décroît", message: "C'est l'inverse : sur cet intervalle, f est {inverse}." },
                      { si: "[minimum ; maximum] (lecture sur l'axe vertical)", message: "Les intervalles de variation se lisent sur l'axe des abscisses (valeurs de x)." }] },
          { nom: "Intervalles où f est décroissante", cle: "decroissante",
            enonces: ["{intro}Sur quel(s) intervalle(s) f est-elle décroissante ?"], reponse: "{sol}",
            corrige: "f est décroissante là où {ouLire} : <strong>{sol}</strong>.",
            astuces: { selon: "le nombre d'intervalles", carte: [
              { cle: "plusieurs", quand: "plusieurs intervalles", texte: "Il y a plusieurs intervalles : on les réunit avec ∪." },
              { cle: "autre", quand: "un seul", texte: null }] },
            erreurs: [{ si: "les intervalles où f croît", message: "C'est l'inverse : sur cet intervalle, f est {inverse}." },
                      { si: "[minimum ; maximum] (lecture sur l'axe vertical)", message: "Les intervalles de variation se lisent sur l'axe des abscisses (valeurs de x)." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        for (let essai = 0; essai < 300; essai++) {
          const noeuds = nouvelleCourbe(), ys = noeuds.map(function (p) { return p[1]; });
          const max = Math.max.apply(null, ys), min = Math.min.apply(null, ys);
          const xMax = noeuds.filter(function (p) { return p[1] === max; }), xMin = noeuds.filter(function (p) { return p[1] === min; });
          if (xMax.length > 1 || xMin.length > 1) continue;
          const parts = partiesMonotones(noeuds), avecTableau = Math.random() < 0.4, dom = domaine(noeuds);
          const d = { };
          let intro;
          if (avecTableau) {
            const pts = [parts[0].a].concat(parts.map(function (p) { return p.b; }));
            d.tableau = { type: "variations", x: pts.map(nombre), y: pts.map(function (x) { return noeuds.find(function (p) { return p[0] === x; })[1]; }) };
            intro = "Voici le tableau de variations d'une fonction f définie sur " + dom + ". ";
          } else { d.graphique = graphiqueCourbe(noeuds); intro = INTRO_COURBE(noeuds); }
          if (cle === "max" || cle === "min" || cle === "xmax" || cle === "xmin") {
            const estMax = cle.indexOf("max") >= 0, val = estMax ? max : min, x = (estMax ? xMax : xMin)[0][0];
            const demandeX = cle[0] === "x";
            return fabriquer(t.V, opts, { intro: intro, domaine: dom, val: nombre(val), x: nombre(x) }, Object.assign(d, {
              type: "nombre", reponse: demandeX ? x : val, erreurs: [x !== val ? (demandeX ? val : x) : null]
            }));
          }
          const sens = cle === "croissante" ? 1 : -1;
          const sol = parts.filter(function (p) { return p.sens === sens; }).map(function (p) { return { a: p.a, b: p.b, fa: true, fb: true }; });
          if (!sol.length) continue;
          return fabriquer(t.V, opts, {
            intro: intro, sol: M.texteIntervalles(sol), inverse: sens > 0 ? "décroissante" : "croissante",
            ouLire: avecTableau ? "la flèche " + (sens > 0 ? "monte (↗)" : "descend (↘)") : "la courbe " + (sens > 0 ? "monte" : "descend") + " de gauche à droite"
          }, Object.assign(d, {
            type: "intervalle", souple: true, reponse: sol, astuce: { cle: sol.length > 1 ? "plusieurs" : "autre" },
            erreurs: [parts.filter(function (p) { return p.sens === -sens; }).map(function (p) { return { a: p.a, b: p.b, fa: true, fb: true }; }),
                      [{ a: min, b: max, fa: true, fb: true }]]
          }));
        }
      }
    }
  ];
})();
