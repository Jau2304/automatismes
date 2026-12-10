"use strict";

/* ============================================================
   BANQUE : DÉRIVATION
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_DERIVATION = (function () {
  const { entier, choix, nombre, arrondi } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, poly, fonctionPoly, affine, nz, evalPoly, SVG_CF } = OUTILS;

  const plusB = function (b) { return b >= 0 ? " + " + nombre(b) : " − " + nombre(-b); };
  const derivee = function (c) { return c.slice(1).map(function (k, i) { return k * (i + 1); }); };
  const TANGENTE = '<tspan font-style="italic">T</tspan>';

  return [

    /* ---------- 1. Taux de variation ---------- */
    {
      id: "der-taux",
      titre: "Taux de variation, pente d'une sécante",
      fiche: `
        <p>Le <strong>taux de variation</strong> de f entre a et b est :</p>
        <div class="formule"><span class="frac"><span>f(b) − f(a)</span><span>b − a</span></span></div>
        <p>C'est le coefficient directeur (la pente) de la <strong>sécante</strong> passant par les points A(a ; f(a)) et B(b ; f(b)) de la courbe.</p>
        <p class="exemple"><strong>Exemple</strong> : f(x) = x², entre 1 et 3<br>
          <span class="frac"><span>f(3) − f(1)</span><span>3 − 1</span></span> = <span class="frac"><span>9 − 1</span><span>2</span></span> = 4</p>
        <p class="piege"><strong>Piège</strong> : on soustrait dans le même ordre en haut et en bas (b puis a).</p>`,
      modele: {
        valeurs: {
          valeurs: { role: "variante 1", liste: ["a de −3 à 4, b = a + 1 à 5", "f(a) de −10 à 10, taux entier de −6 à 6"] },
          formule: { role: "variante 2", liste: ["f(x) = kx² + c, k de −2 à 3 non nul, c de −5 à 5 ; a de −3 à 3, b = a + 1 à 4"] },
          inverse: { role: "variante 3", liste: ["f(x) = 1/x, a et b parmi 1, 2, 3, 4, 5, distincts"] }
        },
        calculs: ["taux = (f(b) − f(a)) ÷ (b − a)"],
        trous: { a: "a", b: "b", fa: "f(a)", fb: "f(b)", f: "l'expression de f", calcul: "le calcul", r: "le taux (texte)", rHTML: "le taux" },
        reponse: "{r}",
        corrige: F("f({b}) − f({a})", "{b} − {a}") + " = {calcul} = <strong>{rHTML}</strong>.",
        erreurs: [{ si: "(b − a) ÷ (f(b) − f(a))", message: "Tu as inversé : c'est la différence des images divisée par la différence des abscisses." },
                  { si: "f(b) − f(a) (division oubliée)", message: "Il reste à diviser par {b} − {a}." },
                  { si: "l'opposé", message: "On soustrait dans le même ordre en haut et en bas : f({b}) − f({a}) et {b} − {a}." }],
        variantes: [
          { nom: "Images données", cle: "valeurs", niveau: "facile",
            enonces: ["On sait que f({a}) = {fa} et f({b}) = {fb}. Calculer le taux de variation de f entre {a} et {b}.",
                      "Les points A({a} ; {fa}) et B({b} ; {fb}) sont sur la courbe de f. Quelle est la pente de la sécante (AB) ?"] },
          { nom: "f(x) = kx² + c", cle: "formule", niveau: "facile",
            enonces: ["Soit f(x) = {f}. Calculer le taux de variation de f entre {a} et {b}."] },
          { nom: "f(x) = 1/x", cle: "inverse", niveau: "difficile",
            enonces: ["Soit f(x) = " + F(1, "x") + ". Calculer le taux de variation de f entre {a} et {b}."],
            consigne: "Donne un entier ou une fraction irréductible." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, b, fa, fb, f = "", num, den, calc;
        if (v === "valeurs") {
          a = entier(-3, 4); b = a + entier(1, 5); const taux = nz(-6, 6); fa = entier(-10, 10); fb = fa + taux * (b - a);
        } else if (v === "formule") {
          const k = nz(-2, 3), c = entier(-5, 5); a = entier(-3, 3); b = a + entier(1, 4);
          f = poly([c, 0, k]); fa = k * a * a + c; fb = k * b * b + c;
        } else {
          do { a = entier(1, 5); b = entier(1, 5); } while (a === b);
          if (a > b) { const s = a; a = b; b = s; }
          num = a - b; den = a * b * (b - a);   // (1/b − 1/a) / (b − a) = −1/(ab)
          return fabriquer(t.V, opts, { a: String(a), b: String(b), f: "", calcul: F(F(1, b) + " − " + F(1, a), b - a) + " = " + F(fracHTML(a - b, a * b), b - a),
              r: fracTexte(-1, a * b), rHTML: fracHTML(-1, a * b), fa: fracTexte(1, a), fb: fracTexte(1, b) },
            { type: "fraction", reponse: -1 / (a * b), erreurs: [-a * b, arrondi((a - b) / (a * b), 9), 1 / (a * b)] });
        }
        const r = (fb - fa) / (b - a);
        calc = F(nombre(fb) + " − " + rel(fa), nombre(b) + " − " + rel(a)) + " = " + F(nombre(fb - fa), nombre(b - a));
        return fabriquer(t.V, opts, { a: nombre(a), b: nombre(b), fa: nombre(fa), fb: nombre(fb), f: f, calcul: calc, r: fracTexte(fb - fa, b - a), rHTML: fracHTML(fb - fa, b - a) },
          { type: "fraction", reponse: r, erreurs: [fb === fa ? null : (b - a) / (fb - fa), fb - fa, -r] });
      }
    },

    /* ---------- 2. Nombre dérivé lu sur une tangente ---------- */
    {
      id: "der-lecture",
      titre: "Lire un nombre dérivé sur une tangente",
      fiche: `
        <p>f′(a) est le <strong>coefficient directeur de la tangente</strong> à la courbe au point d'abscisse a.</p>
        <p>Pour le lire : on part d'un point de la tangente, on avance de 1 (ou plus) vers la droite, et on compte de combien on monte (+) ou on descend (−).</p>
        <div class="formule">f′(a) = <span class="frac"><span>déplacement vertical</span><span>déplacement horizontal</span></span></div>
        <p class="exemple"><strong>Exemple</strong> : la tangente passe par (1 ; 2) et (3 ; −2) : f′(1) = <span class="frac"><span>−2 − 2</span><span>3 − 1</span></span> = −2.</p>
        <p class="calcul"><strong>Tangente horizontale</strong><br>
          Au sommet d'une « bosse » ou d'un « creux », la tangente est horizontale : f′(a) = 0.</p>
        <p class="piege"><strong>Piège</strong> : f(a) est l'ordonnée du point ; f′(a) est la pente de la tangente. Ce ne sont pas les mêmes nombres.</p>`,
      modele: {
        valeurs: {
          courbe: { role: "la courbe", liste: ["parabole f(x) = p(x − h)² + k, p parmi ±0,5 et ±1, h de −2 à 2, k de −2 à 3"] },
          point: { role: "le point de tangence", liste: ["abscisse a entière, avec f(a) entier et f′(a) entier de −4 à 4", "variante 2 : a = h (tangente horizontale)"] }
        },
        calculs: ["f′(a) = 2p(a − h) : pente de la tangente tracée"],
        trous: { sens: "« monte » ou « descend »", abs: "|f′(a)|", a: "l'abscisse du point", fa: "f(a)", r: "f′(a)", p1: "un point de la tangente", p2: "un autre point de la tangente", calcul: "le calcul de la pente" },
        enonces: ["On a tracé ci-dessous la courbe C<sub>f</sub> d'une fonction f et sa tangente T au point d'abscisse {a}. Déterminer f′({a})."],
        reponse: "{r}",
        variantes: [
          { nom: "Tangente oblique", cle: "oblique", niveau: "facile", poids: 4,
            corrige: "La tangente passe par {p1} et {p2} : f′({a}) = {calcul} = <strong>{r}</strong>.",
            astuce: "Pars du point {p1} et avance de 1 vers la droite : la tangente {sens} de {abs}, donc f′({a}) = {r}.",
            erreurs: [{ si: "f(a)", message: "C'est f({a}), l'ordonnée du point. f′({a}) est la pente de la tangente." },
                      { si: "l'opposé", message: "Attention au signe : si la tangente descend (de gauche à droite), f′({a}) est négatif." }] },
          { nom: "Tangente horizontale", cle: "horizontale", niveau: "difficile",
            corrige: "La tangente en {a} est horizontale : sa pente vaut 0, donc f′({a}) = <strong>0</strong>.",
            erreurs: [{ si: "f(a)", message: "C'est f({a}), l'ordonnée du point. La tangente est horizontale : f′({a}) = 0." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        for (let essai = 0; essai < 200; essai++) {
          const p = choix([0.5, -0.5, 1, -1]), h = entier(-2, 2), k = entier(-2, 3);
          const a = v === "horizontale" ? h : entier(-3, 3);
          const f = function (x) { return p * (x - h) * (x - h) + k; };
          const fa = f(a), m = 2 * p * (a - h);
          if (!Number.isInteger(fa) || !Number.isInteger(m) || Math.abs(m) > 4 || (v === "oblique" && m === 0)) continue;
          // fenêtre : x de −5 à 5, y autour de la courbe
          const xs = []; for (let x = -4.5; x <= 4.5 + 1e-9; x += 0.25) xs.push(x);
          const ys = xs.map(f);
          const ymin = Math.floor(Math.max(Math.min.apply(null, ys), fa - 5)), ymax = Math.ceil(Math.min(Math.max.apply(null, ys), fa + 5));
          if (ymax - ymin > 12 || ymax - ymin < 4) continue;
          const y0 = Math.min(ymin, -1), y1 = Math.max(ymax, 1);
          const noeuds = xs.filter(function (x) { return f(x) >= y0 - 2 && f(x) <= y1 + 2; }).map(function (x) { return [x, f(x)]; });
          const g = { x: [-5, 5], y: [y0, y1], courbes: [{ noeuds: noeuds, nom: SVG_CF }], droites: [{ a: m, b: fa - m * a, nom: TANGENTE }], points: [[a, fa]] };
          const p2 = [a + 1, fa + m];
          return fabriquer(t.V, opts, { sens: m > 0 ? "monte" : "descend", abs: nombre(Math.abs(m)), a: nombre(a), fa: nombre(fa), r: nombre(m), p1: "(" + nombre(a) + " ; " + nombre(fa) + ")", p2: "(" + nombre(p2[0]) + " ; " + nombre(p2[1]) + ")",
              calcul: F(nombre(p2[1]) + " − " + rel(fa), nombre(p2[0]) + " − " + rel(a)) },
            { graphique: g, type: "nombre", reponse: m, erreurs: [fa, v === "oblique" ? -m : null] });
        }
      }
    },

    /* ---------- 3. Équation de la tangente ---------- */
    {
      id: "der-tangente",
      titre: "Équation de la tangente",
      fiche: `
        <p>La tangente à la courbe de f au point d'abscisse a a pour équation :</p>
        <div class="formule">y = f′(a)(x − a) + f(a)</div>
        <p class="exemple"><strong>Exemple</strong> : f(2) = 3 et f′(2) = −1<br>
          y = −1 × (x − 2) + 3 = −x + 2 + 3, soit <strong>y = −x + 5</strong>.</p>
        <p class="exemple"><strong>Avec une formule</strong> : f(x) = x² − 3x en a = 1<br>
          f(1) = −2 ; f′(x) = 2x − 3 donc f′(1) = −1 ; y = −(x − 1) − 2 = −x − 1.</p>
        <p class="piege"><strong>Pièges</strong> : c'est (x − a), donc (x + 2) si a = −2 ; on donne l'équation réduite y = mx + p.</p>`,
      modele: {
        valeurs: {
          valeurs: { role: "variante 1", liste: ["a de −3 à 4, f(a) de −9 à 9, f′(a) de −5 à 5 non nul"] },
          polynome: { role: "variante 2", liste: ["f(x) = x² + bx + c (b et c de −6 à 6) ou kx² + c ; a de −2 à 3"] }
        },
        calculs: ["y = f′(a)(x − a) + f(a), puis réduction"],
        trous: { a: "a", fa: "f(a)", m: "f′(a)", f: "l'expression de f", eq: "l'équation réduite (côté droit)", etape: "l'équation avant réduction", calculs: "calculs de f(a) et f′(a)", xa: "x − a écrit avec les nombres" },
        reponse: "y = {eq}",
        corrige: "{calculs}y = f′({a})(x − {aParenth}) + f({a}) = {etape}, soit <strong>y = {eq}</strong>.",
        erreurs: [{ si: "(x + a) au lieu de (x − a)", message: "C'est (x − a) : ici {xa}." },
                  { si: "f(a) et f′(a) inversés", message: "Le coefficient de x est f′({a}) = {m} (la pente), pas f({a})." }],
        variantes: [
          { nom: "f(a) et f′(a) donnés", cle: "valeurs", niveau: "facile", poids: 2,
            enonces: ["On sait que f({a}) = {fa} et f′({a}) = {m}. Déterminer l'équation réduite de la tangente à la courbe de f au point d'abscisse {a}."] },
          { nom: "f donnée par une formule", cle: "polynome", niveau: "difficile",
            enonces: ["Soit f(x) = {f}. Déterminer l'équation réduite de la tangente à la courbe de f au point d'abscisse {a}."],
            astuce: "Calcule d'abord f({a}), puis f′(x) et f′({a})." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, fa, m, f = "", calculs = "";
        if (v === "valeurs") { a = entier(-3, 4); fa = entier(-9, 9); m = nz(-5, 5); }
        else {
          const co = Math.random() < 0.6 ? [entier(-6, 6), nz(-6, 6), 1] : [entier(-6, 6), 0, choix([2, -1, 3])];
          a = entier(-2, 3); fa = evalPoly(co, a); const d = derivee(co); m = evalPoly(d, a);
          if (m === 0) return this.generer(opts);
          f = poly(co);
          calculs = "f(" + nombre(a) + ") = " + nombre(fa) + " ; f′(x) = " + poly(d) + ", donc f′(" + nombre(a) + ") = " + nombre(m) + ". ";
        }
        const p = fa - m * a;
        const xa = a === 0 ? "x" : "x " + (a > 0 ? "− " + a : "+ " + (-a));
        const etape = (m === 1 ? "" : m === -1 ? "−" : nombre(m)) + "(" + xa + ")" + plusB(fa);
        return fabriquer(t.V, opts, { a: nombre(a), aParenth: rel(a), fa: nombre(fa), m: nombre(m), f: f, eq: poly([p, m, 0]), etape: etape, calculs: calculs, xa: xa }, {
          type: "expression", lettres: ["x"], egalite: "y", forme: "reduite", reponseFonction: fonctionPoly([p, m]),
          erreurs: [fonctionPoly([fa + m * a, m]), fonctionPoly([m - fa * a, fa])]
        });
      }
    },

    /* ---------- 4. Dérivées usuelles ---------- */
    {
      id: "der-usuelles",
      titre: "Dérivées des fonctions usuelles",
      fiche: `
        <table class="fiche-tableau">
          <tr><th>f(x)</th><th>f′(x)</th></tr>
          <tr><td>k (constante)</td><td>0</td></tr>
          <tr><td>ax + b</td><td>a</td></tr>
          <tr><td>x²</td><td>2x</td></tr>
          <tr><td>x³</td><td>3x²</td></tr>
          <tr><td>x<sup>n</sup></td><td>n x<sup>n−1</sup></td></tr>
          <tr><td><span class="frac"><span>1</span><span>x</span></span></td><td>−<span class="frac"><span>1</span><span>x²</span></span></td></tr>
          <tr><td>√x</td><td><span class="frac"><span>1</span><span>2√x</span></span> (pour x &gt; 0)</td></tr>
        </table>
        <p class="exemple"><strong>Exemples</strong> : (5x)′ = 5 · (x³)′ = 3x² · (√x)′ en 9 : <span class="frac"><span>1</span><span>2 × 3</span></span> = <span class="frac"><span>1</span><span>6</span></span></p>
        <p class="piege"><strong>Piège</strong> : la dérivée d'une constante est 0, pas la constante elle-même.</p>`,
      modele: {
        valeurs: {
          fonctions: { role: "fonctions", liste: ["constante k de −9 à 9", "ax + b, a et b de −9 à 9", "x², x³, kx² ou kx³ (k de 2 à 5)", "k/x (k parmi 1, 2, 3, 5, −1)", "√x en a parmi 1, 4, 9, 16, 25, 100"] }
        },
        calculs: ["formule de dérivée usuelle"],
        trous: { f: "f(x)", d: "f′(x) (ou f′(a))", regle: "la règle utilisée", a: "a pour √x", ra: "√a" },
        variantes: [
          { nom: "Constante et ax + b", cle: "affine", niveau: "facile",
            enonces: ["Soit f(x) = {f}. Déterminer f′(x)."], reponse: "{d}", consigne: "Écris seulement l'expression de f′(x).",
            corrige: "{regle} : f′(x) = <strong>{d}</strong>.",
            erreurs: [{ si: "la constante elle-même", message: "La dérivée d'une constante est 0." }] },
          { nom: "x², x³, kx², kx³", cle: "puissance", niveau: "facile", poids: 2,
            enonces: ["Soit f(x) = {f}. Déterminer f′(x)."], reponse: "{d}", consigne: "Écris seulement l'expression de f′(x).",
            corrige: "{regle} : f′(x) = <strong>{d}</strong>.",
            erreurs: [{ si: "exposant non diminué (nxⁿ)", message: "(x<sup>n</sup>)′ = n x<sup>n−1</sup> : l'exposant diminue de 1." },
                      { si: "coefficient n oublié (xⁿ⁻¹)", message: "(x<sup>n</sup>)′ = n x<sup>n−1</sup> : l'exposant descend devant." }] },
          { nom: "k/x", cle: "inverse", niveau: "difficile",
            enonces: ["Soit f(x) = {f} pour x ≠ 0. Déterminer f′(x)."], reponse: "{d}", consigne: "Écris seulement l'expression de f′(x).",
            corrige: "{regle} : f′(x) = <strong>{d}</strong>.",
            erreurs: [{ si: "signe oublié", message: "(1/x)′ = −1/x² : il y a un signe moins." },
                      { si: "k/x² … sans carré (−k/x)", message: "Au dénominateur, c'est x²." }] },
          { nom: "√x en un point", cle: "racine", niveau: "difficile",
            enonces: ["Soit f(x) = √x. Calculer f′({a})."], reponse: "{d}", consigne: "Donne une fraction irréductible.",
            corrige: "f′(x) = " + F(1, "2√x") + ", donc f′({a}) = " + F(1, "2 × {ra}") + " = <strong>{dHTML}</strong>.",
            erreurs: [{ si: "1/(2a) (racine oubliée)", message: "C'est 2√{a} = 2 × {ra} au dénominateur, pas 2 × {a}." },
                      { si: "√a ou 1/√a", message: "f′(x) = 1 ÷ (2√x) : n'oublie pas le 2." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "racine") {
          const a = choix([1, 4, 9, 16, 25, 100]), ra = Math.sqrt(a);
          return fabriquer(t.V, opts, { a: String(a), ra: String(ra), d: fracTexte(1, 2 * ra), dHTML: fracHTML(1, 2 * ra) },
            { type: "fraction", reponse: 1 / (2 * ra), erreurs: [1 / (2 * a), ra === 1 ? null : ra] });
        }
        if (v === "affine") {
          if (Math.random() < 0.35) {
            const k = nz(-9, 9);
            return fabriquer(t.V, opts, { f: nombre(k), d: "0", regle: "La dérivée d'une constante vaut 0" },
              { type: "expression", lettres: ["x"], reponseFonction: function () { return 0; }, erreurs: [function () { return k; }] });
          }
          const a = nz(-9, 9), b = entier(-9, 9);
          return fabriquer(t.V, opts, { f: affine(a, b), d: nombre(a), regle: "(ax + b)′ = a" },
            { type: "expression", lettres: ["x"], reponseFonction: function () { return a; }, erreurs: [b ? function () { return b; } : null] });
        }
        if (v === "puissance") {
          const n = choix([2, 3]), k = choix([1, 1, 2, 3, 4, 5]);
          const c = [0, 0, 0, 0]; c[n] = k;
          const d = derivee(c);
          return fabriquer(t.V, opts, { f: poly(c), d: poly(d), regle: (k === 1 ? "" : "(k u)′ = k u′ et ") + "(x<sup>" + n + "</sup>)′ = " + n + "x" + (n === 3 ? "²" : "") }, {
            type: "expression", lettres: ["x"], forme: "reduite", reponseFonction: fonctionPoly(d),
            erreurs: [function (e) { return k * n * Math.pow(e.x, n); }, function (e) { return k * Math.pow(e.x, n - 1); }]
          });
        }
        const k = choix([1, 2, 3, 5, -1]);
        const fTxt = k === 1 ? F(1, "x") : k === -1 ? "−" + F(1, "x") : F(k, "x");
        const dTxt = k > 0 ? "−" + F(k, "x²") : F(-k, "x²");
        return fabriquer(t.V, opts, { f: fTxt, d: k > 0 ? "−" + k + "/x²" : (-k) + "/x²", regle: "(1/x)′ = −1/x²" }, {
          type: "expression", lettres: ["x"], reponseFonction: function (e) { return -k / (e.x * e.x); },
          erreurs: [function (e) { return k / (e.x * e.x); }, function (e) { return -k / e.x; }]
        });
      }
    },

    /* ---------- 5. Dérivée d'un polynôme ---------- */
    {
      id: "der-polynome",
      titre: "Dériver un polynôme",
      fiche: `
        <p>On dérive <strong>terme par terme</strong>, avec (k u)′ = k u′ et (u + v)′ = u′ + v′ :</p>
        <div class="formule">(ax³ + bx² + cx + d)′ = 3ax² + 2bx + c</div>
        <p class="exemple"><strong>Exemples</strong><br>
          f(x) = 4x² − 5x + 7 → f′(x) = 8x − 5<br>
          f(x) = 2x³ − x² + 3x − 1 → f′(x) = 6x² − 2x + 3<br>
          f′(2) pour ce dernier : 6 × 4 − 2 × 2 + 3 = 23</p>
        <p class="piege"><strong>Piège</strong> : la constante disparaît (sa dérivée est 0).</p>`,
      modele: {
        valeurs: {
          degre2: { role: "variante 1", liste: ["ax² + bx + c, a de −5 à 6 non nul, b et c de −9 à 9"] },
          degre3: { role: "variantes 2 et 3", liste: ["ax³ + bx² + cx + d, a de −3 à 3 non nul, b, c, d de −9 à 9 ; variante 3 : f′(a) pour a de −3 à 3"] }
        },
        calculs: ["dérivée terme par terme"],
        trous: { f: "f(x)", d: "f′(x)", a: "le point", calcul: "le calcul de f′(a)", r: "f′(a)" },
        variantes: [
          { nom: "Degré 2", cle: "deg2", niveau: "facile",
            enonces: ["Soit f(x) = {f}. Déterminer f′(x)."], reponse: "{d}", consigne: "Écris seulement l'expression de f′(x), réduite.",
            corrige: "On dérive terme par terme : f′(x) = <strong>{d}</strong>.",
            erreurs: [{ si: "constante gardée", message: "La dérivée de la constante est 0 : elle disparaît." },
                      { si: "ax² dérivé en ax", message: "(ax²)′ = 2ax : n'oublie pas le 2." }] },
          { nom: "Degré 3", cle: "deg3", niveau: "difficile",
            enonces: ["Soit f(x) = {f}. Déterminer f′(x)."], reponse: "{d}", consigne: "Écris seulement l'expression de f′(x), réduite.",
            corrige: "On dérive terme par terme : f′(x) = <strong>{d}</strong>.",
            erreurs: [{ si: "constante gardée", message: "La dérivée de la constante est 0 : elle disparaît." },
                      { si: "exposants non descendus", message: "(x<sup>n</sup>)′ = n x<sup>n−1</sup> : l'exposant descend devant." }] },
          { nom: "Nombre dérivé f′(a)", cle: "valeur", niveau: "difficile",
            enonces: ["Soit f(x) = {f}. Calculer f′({a})."], reponse: "{r}",
            corrige: "f′(x) = {d}, donc f′({a}) = {calcul} = <strong>{r}</strong>.",
            erreurs: [{ si: "f(a)", message: "C'est f({a}). On demande f′({a}) : il faut dériver d'abord." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const co = v === "deg2" ? [entier(-9, 9), entier(-9, 9), nz(-5, 6)] : [entier(-9, 9), entier(-9, 9), entier(-9, 9), nz(-3, 3)];
        const d = derivee(co);
        if (v === "valeur") {
          const a = nz(-3, 3), r = evalPoly(d, a);
          return fabriquer(t.V, opts, { f: poly(co), d: poly(d), a: nombre(a), r: nombre(r), calcul: OUTILS.substitution(d, a) },
            { type: "nombre", reponse: r, erreurs: [evalPoly(co, a)] });
        }
        const err1 = co[0] ? function (e) { return fonctionPoly(d)(e) + co[0]; } : null;
        const err2 = v === "deg2" ? fonctionPoly([co[1], co[2]]) : fonctionPoly([co[1], co[2], co[3]]);
        return fabriquer(t.V, opts, { f: poly(co), d: poly(d) },
          { type: "expression", lettres: ["x"], forme: "reduite", reponseFonction: fonctionPoly(d), erreurs: [err1, err2] });
      }
    },

    /* ---------- 6. Produit, quotient (cas simples) ---------- */
    {
      id: "der-produit-quotient",
      titre: "Dériver un produit ou un quotient",
      fiche: `
        <div class="formule">(uv)′ = u′v + uv′ &nbsp;·&nbsp; <span class="frac"><span>u</span><span>v</span></span>′ = <span class="frac"><span>u′v − uv′</span><span>v²</span></span> &nbsp;·&nbsp; <span class="frac"><span>1</span><span>v</span></span>′ = −<span class="frac"><span>v′</span><span>v²</span></span></div>
        <p class="exemple"><strong>Produit</strong> : f(x) = (2x + 1)(3x − 4)<br>
          u = 2x + 1, u′ = 2 ; v = 3x − 4, v′ = 3<br>
          f′(x) = 2(3x − 4) + (2x + 1) × 3 = 12x − 5</p>
        <p class="exemple"><strong>Quotient</strong> : f(x) = <span class="frac"><span>x + 2</span><span>x − 1</span></span><br>
          f′(x) = <span class="frac"><span>1 × (x − 1) − (x + 2) × 1</span><span>(x − 1)²</span></span> = <span class="frac"><span>−3</span><span>(x − 1)²</span></span></p>
        <p class="calcul"><strong>Au clavier</strong><br>
          Une fraction : −3/(x−1)², avec les parenthèses autour du dénominateur si besoin.</p>
        <p class="piege"><strong>Pièges</strong> : (uv)′ n'est pas u′v′ ; dans le quotient, c'est u′v <strong>moins</strong> uv′.</p>`,
      modele: {
        valeurs: {
          produit: { role: "variante 1", liste: ["(ax + b)(cx + d), a et c de 1 à 4, b et d de −6 à 6 non nuls"] },
          inverse: { role: "variante 2", liste: ["1/(ax + b), a de 1 à 4, b de −6 à 6 non nul"] },
          quotient: { role: "variante 3", liste: ["(ax + b)/(cx + d), a et c de 1 à 3, b et d de −6 à 6 non nuls, ad − bc ≠ 0"] }
        },
        calculs: ["formules (uv)′, (1/v)′, (u/v)′"],
        trous: { f: "f(x)", u: "u", up: "u′", v: "v", vp: "v′", detail: "la formule appliquée", d: "f′(x) simplifiée" },
        enonces: ["Soit f(x) = {f}. Déterminer f′(x)."],
        reponse: "{d}",
        consigne: "Écris seulement l'expression de f′(x) (toute écriture juste est acceptée).",
        variantes: [
          { nom: "Produit (ax + b)(cx + d)", cle: "produit", niveau: "facile",
            corrige: "u = {u}, u′ = {up} ; v = {v}, v′ = {vp}. f′(x) = u′v + uv′ = {detail} = <strong>{d}</strong>.",
            astuce: "Ici, on peut aussi développer f(x) d'abord, puis dériver le polynôme.",
            erreurs: [{ si: "u′ × v′", message: "(uv)′ n'est pas u′ × v′ : c'est u′v + uv′." }] },
          { nom: "Inverse 1/(ax + b)", cle: "inverse", niveau: "difficile",
            corrige: "Avec v = {v} et v′ = {vp} : f′(x) = −" + F("v′", "v²") + " = <strong>{dHTML}</strong>.",
            erreurs: [{ si: "signe oublié", message: "(1/v)′ = −v′/v² : il y a un signe moins." },
                      { si: "v′ oublié (−1/v²)", message: "(1/v)′ = −v′/v² : il faut multiplier par v′ = {vp}." }] },
          { nom: "Quotient (ax + b)/(cx + d)", cle: "quotient", niveau: "difficile",
            corrige: "u = {u}, u′ = {up} ; v = {v}, v′ = {vp}. f′(x) = " + F("u′v − uv′", "v²") + " = {detail} = <strong>{dHTML}</strong>.",
            erreurs: [{ si: "u′v + uv′ au numérateur", message: "Pour un quotient, c'est u′v MOINS uv′." },
                      { si: "u′/v′", message: "(u/v)′ n'est pas u′/v′ : utilise (u′v − uv′)/v²." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = entier(1, 4), b = nz(-6, 6);
        const U1 = affine(a, b);
        if (v === "produit") {
          const c = entier(1, 4), d = nz(-6, 6), V1 = affine(c, d);
          const dco = [a * d + b * c, 2 * a * c];
          return fabriquer(t.V, opts, { f: "(" + U1 + ")(" + V1 + ")", u: U1, up: nombre(a), v: V1, vp: nombre(c),
              detail: (a === 1 ? "" : a) + "(" + V1 + ") + " + (c === 1 ? "" : "") + "(" + U1 + ")" + (c === 1 ? "" : " × " + c), d: poly(dco) },
            { type: "expression", lettres: ["x"], reponseFonction: fonctionPoly(dco), erreurs: [function () { return a * c; }] });
        }
        if (v === "inverse") {
          const den = "(" + U1 + ")²";
          return fabriquer(t.V, opts, { f: F(1, U1), v: U1, vp: nombre(a), d: (-a) + "/" + den, dHTML: "−" + F(a, den) }, {
            type: "expression", lettres: ["x"], reponseFonction: function (e) { return -a / Math.pow(a * e.x + b, 2); },
            erreurs: [function (e) { return a / Math.pow(a * e.x + b, 2); }, a === 1 ? null : function (e) { return -1 / Math.pow(a * e.x + b, 2); }]
          });
        }
        let c, d; do { c = entier(1, 3); d = nz(-6, 6); } while (a * d - b * c === 0);
        const V1 = affine(c, d), num = a * d - b * c, den = "(" + V1 + ")²";
        return fabriquer(t.V, opts, { f: F(U1, V1), u: U1, up: nombre(a), v: V1, vp: nombre(c),
            detail: F(a + "(" + V1 + ") − " + c + "(" + U1 + ")", den), d: nombre(num) + "/" + den, dHTML: F(nombre(num), den) }, {
          type: "expression", lettres: ["x"], reponseFonction: function (e) { return num / Math.pow(c * e.x + d, 2); },
          erreurs: [function (e) { return (a * d + b * c + 2 * a * c * e.x) / Math.pow(c * e.x + d, 2); }, function () { return a / c; }]
        });
      }
    },

    /* ---------- 7. Approximation affine ---------- */
    {
      id: "der-approx",
      titre: "Valeur approchée de f(a + h)",
      fiche: `
        <p>Près de a, la courbe est très proche de sa tangente. Pour h petit :</p>
        <div class="formule">f(a + h) ≈ f(a) + h × f′(a)</div>
        <p class="exemple"><strong>Exemple</strong> : f(2) = 5 et f′(2) = 3<br>
          f(2,1) ≈ 5 + 0,1 × 3 = 5,3 · f(1,99) ≈ 5 + (−0,01) × 3 = 4,97</p>
        <p class="piege"><strong>Piège</strong> : h peut être négatif (1,99 = 2 − 0,01).</p>`,
      modele: {
        valeurs: {
          valeurs: { role: "variante 1", liste: ["a de 1 à 5, f(a) de −9 à 20, f′(a) de −6 à 8 non nul", "h parmi 0,1, 0,2, 0,01, −0,1, −0,01"] },
          polynome: { role: "variante 2", liste: ["f(x) = x² + bx (b de −4 à 4) ou x³, a de 1 à 3, h = 0,1 ou 0,01"] }
        },
        calculs: ["f(a) + h × f′(a)"],
        trous: { a: "a", ah: "a + h", h: "h", hRel: "h entre parenthèses s'il est négatif", fa: "f(a)", m: "f′(a)", r: "la valeur approchée", f: "f(x)", calculs: "calculs de f(a) et f′(a)" },
        reponse: "{r}",
        corrige: "{calculs}{ah} = {a} + {hRel}, donc f({ah}) ≈ f({a}) + {hRel} × f′({a}) = {fa} + {hRel} × {mRel} = <strong>{r}</strong>.",
        erreurs: [{ si: "f(a) + f′(a)", message: "Il faut multiplier f′({a}) par h = {h}." },
                  { si: "f(a) × h + f′(a) (rôles inversés)", message: "C'est f(a) + h × f′(a) : h multiplie le nombre dérivé." }],
        variantes: [
          { nom: "f(a) et f′(a) donnés", cle: "valeurs", niveau: "facile", poids: 2,
            enonces: ["On sait que f({a}) = {fa} et f′({a}) = {m}. Donner une valeur approchée de f({ah})."] },
          { nom: "f donnée par une formule", cle: "polynome", niveau: "difficile",
            enonces: ["Soit f(x) = {f}. En utilisant le nombre dérivé en {a}, donner une valeur approchée de f({ah})."] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, fa, m, h, f = "", calculs = "";
        if (v === "valeurs") { a = entier(1, 5); fa = entier(-9, 20); m = nz(-6, 8); h = choix([0.1, 0.2, 0.01, -0.1, -0.01]); }
        else {
          const co = Math.random() < 0.6 ? [0, entier(-4, 4), 1] : [0, 0, 0, 1];
          a = entier(1, 3); h = choix([0.1, 0.01]); fa = evalPoly(co, a); const d = derivee(co); m = evalPoly(d, a);
          f = poly(co); calculs = "f(" + a + ") = " + nombre(fa) + " ; f′(x) = " + poly(d) + ", f′(" + a + ") = " + nombre(m) + ". ";
        }
        const r = arrondi(fa + h * m, 6);
        return fabriquer(t.V, opts, { a: nombre(a), ah: nombre(arrondi(a + h, 6)), h: nombre(h), hRel: rel(h), fa: nombre(fa), m: nombre(m), mRel: rel(m), r: nombre(r), f: f, calculs: calculs },
          { type: "nombre", reponse: r, erreurs: [fa + m, arrondi(fa * h + m, 6)] });
      }
    }
  ];
})();
