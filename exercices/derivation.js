"use strict";

/* ============================================================
   BANQUE : DÉRIVATION
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_DERIVATION = (function () {
  const { entier, choix, nombre, arrondi, pgcd } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, poly, fonctionPoly, affine, nz, evalPoly, SVG_CF, coefX } = OUTILS;

  const plusB = function (b) { return b >= 0 ? " + " + nombre(b) : " − " + nombre(-b); };
  const derivee = function (c) { return c.slice(1).map(function (k, i) { return k * (i + 1); }); };
  const TANGENTE = '<tspan font-style="italic">T</tspan>';

  // Polynôme en h (coefficients du degré 0 au degré n)
  // écrit dans l'ordre croissant des puissances, comme on le fait pour un taux : 6 + h, 12 − 6h + h²
  const polyH = function (c) {
    const l = []; c.forEach(function (k, d) { if (k) l.push([k, d]); });
    return l.length ? OUTILS.termes(l).replace(/x/g, "h") : "0";
  };
  const fonctionH = function (c) { return function (e) { return c.reduce(function (acc, k, d) { return acc + (k || 0) * Math.pow(e.h, d); }, 0); }; };
  const puiss = function (n) { return n === 1 ? "x" : n === 2 ? "x²" : n === 3 ? "x³" : "x<sup>" + n + "</sup>"; };
  // au clavier : x, x², puis x^n (touche ^)
  const puissTexte = function (n) { return n === 1 ? "x" : n === 2 ? "x²" : "x^" + n; };
  const coefTexte = function (k, n) { return (k === 1 ? "" : k === -1 ? "−" : nombre(k)) + puiss(n); };

  return [

    /* ---------- 1. Taux de variation ---------- */
    {
      id: "der-taux",
      titre: "Taux de variation",
      fiche: `
        <p>Le <strong>taux de variation</strong> de f entre deux nombres a et b est :</p>
        <div class="formule"><span class="frac"><span>f(b) − f(a)</span><span>b − a</span></span></div>
        <p>C'est le coefficient directeur de la sécante qui passe par les points de la courbe d'abscisses a et b.</p>
        <p><strong>Stratégie</strong> : on calcule les deux images, puis le quotient. Entre a et a + h, le dénominateur est simplement h : on développe f(a + h) − f(a), puis on simplifie par h.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = x², entre 1 et 3.<br>
          ` + F("f(3) − f(1)", "3 − 1") + ` = ` + F("9 − 1", "2") + ` = ` + F(8, 2) + ` = 4.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = x², entre 3 et 3 + h (h ≠ 0).<br>
          f(3 + h) = (3 + h)² = 9 + 6h + h²<br>
          f(3 + h) − f(3) = 9 + 6h + h² − 9 = 6h + h²<br>
          ` + F("6h + h²", "h") + ` = ` + F("h(6 + h)", "h") + ` = 6 + h.<br>
          Le taux de variation entre 3 et 3 + h est 6 + h.</div>
        <p class="calcul"><strong>À connaître pour développer</strong> : (a + h)² = a² + 2ah + h².</p>`,
      modele: {
        valeurs: {
          valeurs: { role: "variante 1", liste: ["a de −3 à 4, b = a + 1 à 5", "f(a) de −10 à 10, taux entier de −6 à 6"] },
          formule: { role: "variante 2", liste: ["f(x) = kx² + c, k de −2 à 3 non nul, c de −5 à 5 ; a de −3 à 3, b = a + 1 à 4"] },
          inverse: { role: "variante 3", liste: ["f(x) = 1/x, a et b parmi 1, 2, 3, 4, 5, distincts"] },
          h: { role: "variantes 4 et 5 (entre a et a + h)", liste: ["f(x) = px² + qx + r (p de −3 à 3 non nul, q et r de −6 à 6) ou f(x) = x³ ; a de −3 à 3 non nul"] }
        },
        calculs: ["taux = (f(b) − f(a)) ÷ (b − a)"],
        trous: { a: "a", aRel: "a entre parenthèses s'il est négatif", b: "b", fa: "f(a)", fb: "f(b)", f: "l'expression de f", calcul: "le calcul", r: "le taux (texte)", rHTML: "le taux",
                 fah: "f(a + h) développé", diff: "f(a + h) − f(a)" },
        reponse: "{r}",
        corrige: F("f({b}) − f({aRel})", "{b} − {aRel}") + " = {calcul} = <strong>{rHTML}</strong>.",
        erreurs: [{ si: "(b − a) ÷ (f(b) − f(a))", message: "Tu as inversé : c'est la différence des images divisée par la différence des abscisses." },
                  { si: "f(b) − f(a) (division oubliée)", message: "Il reste à diviser par {b} − {aRel}." },
                  { si: "l'opposé", message: "On soustrait dans le même ordre en haut et en bas : f({b}) − f({aRel}) et {b} − {aRel}." }],
        variantes: [
          { nom: "Images données", cle: "valeurs", poids: 2,
            enonces: ["On sait que f({a}) = {fa} et f({b}) = {fb}. Calculer le taux de variation de f entre {a} et {b}.",
                      "Les points A({a} ; {fa}) et B({b} ; {fb}) sont sur la courbe de f. Calculer le taux de variation de f entre {a} et {b}."] },
          { nom: "f(x) = kx² + c", cle: "formule", poids: 2,
            enonces: ["Soit f(x) = {f}. Calculer le taux de variation de f entre {a} et {b}."] },
          { nom: "f(x) = 1/x", cle: "inverse", poids: 1,
            enonces: ["Soit f(x) = " + F(1, "x") + ". Calculer le taux de variation de f entre {a} et {b}."],
            consigne: "Donne un entier ou une fraction irréductible." },
          { nom: "Entre a et a + h, f(x) = px² + qx + r", cle: "h-carre", poids: 3,
            enonces: ["Soit f(x) = {f}. Exprimer en fonction de h (h ≠ 0) le taux de variation de f entre {a} et {a} + h."],
            consigne: "Écris le taux sous forme réduite (touche h).",
            corrige: "f({ah}) = {fah}<br>f({ah}) − f({a}) = {diff}<br>" + F("{diff}", "h") + " = <strong>{rHTML}</strong>.",
            erreurs: [{ si: "f(a + h) − f(a) (division par h oubliée)", message: "Il reste à diviser par h." },
                      { si: "(a + h)² développé en a² + h²", message: "({ah})² = {carre} : n'oublie pas le double produit." }] },
          { nom: "Entre a et a + h, f(x) = x³", cle: "h-cube", poids: 1,
            enonces: ["Soit f(x) = x³. Exprimer en fonction de h (h ≠ 0) le taux de variation de f entre {a} et {a} + h."],
            consigne: "Écris le taux sous forme réduite (touche h).",
            corrige: "f({ah}) = ({ah})³ = {fah}<br>f({ah}) − f({a}) = {diff}<br>" + F("{diff}", "h") + " = <strong>{rHTML}</strong>.",
            erreurs: [{ si: "division par h oubliée", message: "Il reste à diviser par h." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, b, fa, fb, f = "", num, den, calc;
        if (v === "h-carre" || v === "h-cube") {
          a = nz(-3, 3);
          const ahTxt = nombre(a) + " + h";
          // f(a + h) = Σ coefficients en h
          let co, fah, carre = "";
          if (v === "h-carre") {
            const p = nz(-3, 3), q = entier(-6, 6), r = entier(-6, 6);
            co = [r, q, p]; f = poly(co);
            // p(a + h)² + q(a + h) + r = (pa² + qa + r) + (2pa + q)h + p h²
            fah = [p * a * a + q * a + r, 2 * p * a + q, p];
            carre = polyH([a * a, 2 * a, 1]);
          } else {
            co = [0, 0, 0, 1]; f = "x³";
            fah = [a * a * a, 3 * a * a, 3 * a, 1];
          }
          const diff = fah.slice(); diff[0] = 0;
          const taux = diff.slice(1);
          const err1 = fonctionH(diff), err2 = v === "h-carre" ? fonctionH([fah[1] - 2 * co[2] * a, co[2]]) : null;
          return fabriquer(t.V, opts, { f: f, a: nombre(a), ah: ahTxt, fah: polyH(fah), diff: polyH(diff), r: polyH(taux).replace(/<sup>(\d+)<\/sup>/g, "^$1"), rHTML: polyH(taux), carre: carre },
            { type: "expression", lettres: ["h"], forme: "reduite", reponseFonction: fonctionH(taux), erreurs: [err1, err2] });
        }
        if (v === "valeurs") {
          a = entier(-3, 4); b = a + entier(1, 5); const taux = nz(-6, 6); fa = entier(-10, 10); fb = fa + taux * (b - a);
        } else if (v === "formule") {
          const k = nz(-2, 3), c = entier(-5, 5); a = entier(-3, 3); b = a + entier(1, 4);
          f = poly([c, 0, k]); fa = k * a * a + c; fb = k * b * b + c;
        } else {
          do { a = entier(1, 5); b = entier(1, 5); } while (a === b);
          if (a > b) { const s = a; a = b; b = s; }
          return fabriquer(t.V, opts, { a: String(a), aRel: String(a), b: String(b), f: "", calcul: F(F(1, b) + " − " + F(1, a), b - a) + " = " + F(fracHTML(a - b, a * b), b - a),
              r: fracTexte(-1, a * b), rHTML: fracHTML(-1, a * b), fa: fracTexte(1, a), fb: fracTexte(1, b) },
            { type: "fraction", reponse: -1 / (a * b), erreurs: [-a * b, arrondi((a - b) / (a * b), 9), 1 / (a * b)] });
        }
        const r = (fb - fa) / (b - a);
        calc = F(nombre(fb) + " − " + rel(fa), nombre(b) + " − " + rel(a)) + " = " + F(nombre(fb - fa), nombre(b - a));
        return fabriquer(t.V, opts, { a: nombre(a), aRel: rel(a), b: nombre(b), fa: nombre(fa), fb: nombre(fb), f: f, calcul: calc, r: fracTexte(fb - fa, b - a), rHTML: fracHTML(fb - fa, b - a) },
          { type: "fraction", reponse: r, erreurs: [fb === fa ? null : (b - a) / (fb - fa), fb - fa, -r] });
      }
    },

    /* ---------- 2. Nombre dérivé (limite du taux) ---------- */
    {
      id: "der-nombre-derive",
      titre: "Nombre dérivé",
      fiche: `
        <p>Le <strong>nombre dérivé</strong> de f en a, noté f′(a), est la limite du taux de variation de f entre a et a + h quand h tend vers 0 :</p>
        <div class="formule">f′(a) = lim<sub>h → 0</sub> <span class="frac"><span>f(a + h) − f(a)</span><span>h</span></span></div>
        <p>C'est aussi le <strong>coefficient directeur de la tangente</strong> à la courbe de f au point d'abscisse a.</p>
        <p><strong>Stratégie</strong> : une fois le taux simplifié (il n'y a plus de division par h), on regarde ce qu'il devient quand h est remplacé par 0.</p>
        <div class="exemple"><strong>Exemple 1</strong> : le taux de variation de f entre 3 et 3 + h vaut 6 + h.<br>
          Quand h tend vers 0, 6 + h tend vers 6 : f′(3) = 6.</div>
        <div class="exemple"><strong>Exemple 2</strong> : le taux de variation de f entre 2 et 2 + h vaut −` + F(1, "4 + 2h") + `.<br>
          Quand h tend vers 0, 4 + 2h tend vers 4 : f′(2) = −` + F(1, 4) + `. La tangente au point d'abscisse 2 a pour coefficient directeur −` + F(1, 4) + `.</div>`,
      modele: {
        valeurs: {
          polynome: { role: "taux polynôme en h", liste: ["m + kh (m de −9 à 9, k de −5 à 5 non nul)", "m + kh + ph² (variante 2)"] },
          fraction: { role: "taux en fraction", liste: ["(p + qh)/(r + sh), avec r de 1 à 9 et p/r simple", "ou −k/(a² + ah) (f(x) = k/x)"] }
        },
        calculs: ["on remplace h par 0 dans le taux simplifié"],
        trous: { a: "a", T: "le taux donné", T0: "ce que devient le taux quand h = 0", r: "f′(a) (texte)", rHTML: "f′(a)", objet: "« f′(a) » ou « le coefficient directeur de la tangente »" },
        reponse: "{r}",
        consigne: "Donne un nombre (entier ou fraction irréductible).",
        corrige: "Quand h tend vers 0, {T} tend vers {T0}. Donc f′({a}) = <strong>{rHTML}</strong>{fin}.",
        erreurs: [{ code: "coefH", si: "le coefficient de h", message: "On fait tendre h vers 0 : le terme en h disparaît, il reste {T0}." },
                  { code: "h1", si: "h remplacé par 1", message: "On fait tendre h vers 0 : on remplace h par 0, pas par 1." }],
        variantes: [
          { nom: "Taux m + kh → f′(a)", cle: "affine", poids: 3,
            enonces: ["Pour h ≠ 0, le taux de variation de f entre {a} et {a} + h vaut {T}. Déterminer f′({a})."] },
          { nom: "Taux m + kh + ph² → f′(a)", cle: "carre", poids: 2,
            enonces: ["Pour h ≠ 0, le taux de variation de f entre {a} et {a} + h vaut {T}. Déterminer f′({a})."] },
          { nom: "Taux en fraction → f′(a)", cle: "fraction", poids: 2,
            enonces: ["Pour h ≠ 0, le taux de variation de f entre {a} et {a} + h vaut {T}. Déterminer f′({a})."] },
          { nom: "Taux polynôme → pente de la tangente", cle: "tangente", poids: 2,
            enonces: ["Pour h ≠ 0, le taux de variation de f entre {a} et {a} + h vaut {T}. Quel est le coefficient directeur de la tangente à la courbe de f au point d'abscisse {a} ?"] },
          { nom: "Taux en fraction → pente de la tangente", cle: "tangente-fraction", poids: 1,
            enonces: ["Pour h ≠ 0, le taux de variation de f entre {a} et {a} + h vaut {T}. Quel est le coefficient directeur de la tangente à la courbe de f au point d'abscisse {a} ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = nz(-4, 5);
        const fin = /tangente/.test(v) ? " : c'est le coefficient directeur de la tangente" : "";
        if (v === "fraction" || v === "tangente-fraction") {
          let num, den, T, T0, h1;
          if (Math.random() < 0.4 && a > 0) {
            // f(x) = k/x : taux = −k/(a² + ah)
            const k = choix([1, 1, 2, 3, -1]);
            num = -k; den = a * a; T = F(nombre(-k), polyH([a * a, a])); T0 = F(nombre(-k), a * a); h1 = -k / (a * a + a);
          } else {
            let p, q, r, sh;
            do { r = entier(1, 9); sh = nz(-4, 4); p = nz(-9, 9); q = entier(-5, 5); } while (pgcd(Math.abs(p), r) !== 1 || r + sh === 0 || (q === 0 && sh === 0));
            num = p; den = r; T = F(polyH([p, q]), polyH([r, sh])); T0 = F(nombre(p), r); h1 = (p + q) / (r + sh);
          }
          return fabriquer(t.V, opts, { a: nombre(a), T: T, T0: den === 1 ? nombre(num) : T0, r: fracTexte(num, den), rHTML: fracHTML(num, den), fin: fin },
            { type: "fraction", reponse: num / den, erreurs: [null, isFinite(h1) && Math.abs(h1 - num / den) > 1e-9 ? h1 : null] });
        }
        const m = entier(-9, 9), k = nz(-5, 5), pp = v === "carre" || (v === "tangente" && Math.random() < 0.4) ? nz(-3, 3) : 0;
        const co = [m, k, pp];
        return fabriquer(t.V, opts, { a: nombre(a), T: polyH(co), T0: nombre(m), r: nombre(m), rHTML: nombre(m), fin: fin },
          { type: "fraction", reponse: m, erreurs: [k !== m ? k : null, m + k + pp] });
      }
    },

    /* ---------- 3. Approximation affine ---------- */
    {
      id: "der-approx",
      titre: "Approximation affine",
      fiche: `
        <p>Près de a, la courbe est très proche de sa tangente. Pour h proche de 0 :</p>
        <div class="formule">f(a + h) ≈ f(a) + h × f′(a)</div>
        <p><strong>Stratégie</strong> : on écrit le nombre sous la forme a + h (a « simple », h petit), puis on applique la formule.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(2) = 5 et f′(2) = 3. Valeur approchée de f(2,1) :<br>
          2,1 = 2 + 0,1, donc f(2,1) ≈ 5 + 0,1 × 3 = 5,3.</div>
        <div class="exemple"><strong>Exemple 2</strong> : même fonction, valeur approchée de f(1,99) :<br>
          1,99 = 2 + (−0,01), donc f(1,99) ≈ 5 + (−0,01) × 3 = 4,97.</div>
        <p class="calcul"><strong>h peut être négatif</strong> : 1,99 = 2 − 0,01.</p>`,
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
          { nom: "f(a) et f′(a) donnés", cle: "valeurs", poids: 4,
            enonces: ["On sait que f({a}) = {fa} et f′({a}) = {m}. Donner une valeur approchée de f({ah})."] },
          { nom: "f donnée par une formule", cle: "polynome",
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
    },

    /* ---------- 4. Lire un nombre dérivé ---------- */
    {
      id: "der-lecture",
      titre: "Lire un nombre dérivé",
      fiche: `
        <p>f′(a) est le <strong>coefficient directeur de la tangente</strong> à la courbe au point d'abscisse a.</p>
        <div class="formule">f′(a) = <span class="frac"><span>déplacement vertical</span><span>déplacement horizontal</span></span></div>
        <p><strong>Stratégie</strong> : on part d'un point de la tangente, on avance de 1 (ou plus) vers la droite, et on compte de combien la tangente monte (+) ou descend (−).</p>
        <div class="exemple"><strong>Exemple 1</strong> : la tangente au point d'abscisse 1 passe par (1 ; 2) et (3 ; −2).<br>
          f′(1) = ` + F("−2 − 2", "3 − 1") + ` = ` + F("−4", "2") + ` = −2.</div>
        <div class="exemple"><strong>Exemple 2</strong> : au sommet d'une « bosse » ou au fond d'un « creux », la tangente est horizontale, même si elle n'est pas tracée : f′(a) = 0.</div>
        <p class="calcul"><strong>Ne pas confondre</strong> : f(a) est l'ordonnée du point ; f′(a) est la pente de la tangente.</p>`,
      modele: {
        valeurs: {
          courbe: { role: "la courbe", liste: ["parabole f(x) = p(x − h)² + k, p parmi ±0,5 et ±1, h de −2 à 2, k de −2 à 3", "variante 3 : courbe de degré 3 avec un maximum et un minimum en des abscisses entières"] },
          point: { role: "le point de tangence", liste: ["abscisse a entière, avec f(a) entier et f′(a) entier de −4 à 4", "variante 2 : a = h (tangente horizontale)"] }
        },
        calculs: ["f′(a) = 2p(a − h) : pente de la tangente tracée"],
        trous: { sens: "« monte » ou « descend »", abs: "|f′(a)|", a: "l'abscisse du point", fa: "f(a)", r: "f′(a)", p1: "un point de la tangente", p2: "un autre point de la tangente", calcul: "le calcul de la pente" },
        enonces: ["On a tracé ci-dessous la courbe C<sub>f</sub> d'une fonction f et sa tangente T au point d'abscisse {a}. Déterminer f′({a})."],
        reponse: "{r}",
        variantes: [
          { nom: "Tangente oblique", cle: "oblique", poids: 4,
            corrige: "La tangente passe par {p1} et {p2} : quand on avance de 1 vers la droite, elle {sens} de {abs}. Donc f′({a}) = {calcul} = <strong>{r}</strong>.",
            erreurs: [{ si: "f(a)", message: "C'est f({a}), l'ordonnée du point. f′({a}) est la pente de la tangente." },
                      { si: "l'opposé", message: "Attention au signe : si la tangente descend (de gauche à droite), f′({a}) est négatif." }] },
          { nom: "Tangente horizontale", cle: "horizontale",
            corrige: "La tangente en {a} est horizontale : sa pente vaut 0, donc f′({a}) = <strong>0</strong>.",
            erreurs: [{ si: "f(a)", message: "C'est f({a}), l'ordonnée du point. La tangente est horizontale : f′({a}) = 0." }] },
          { nom: "Sommet de la courbe, tangente non tracée", cle: "sommet", poids: 2,
            enonces: ["On a tracé ci-dessous la courbe C<sub>f</sub> d'une fonction f. Déterminer f′({a})."],
            corrige: "Au point d'abscisse {a}, la courbe atteint un {extremum} : la tangente y est horizontale, donc f′({a}) = <strong>0</strong>.",
            erreurs: [{ si: "f(a)", message: "C'est f({a}), l'ordonnée du point. Au sommet de la courbe, la tangente est horizontale : f′({a}) = 0." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "sommet") {
          // f′(x) = p(x − r1)(x − r2) : un maximum et un minimum aux abscisses entières r1 et r2
          for (let essai = 0; essai < 500; essai++) {
            const r1 = entier(-3, 0), r2 = r1 + entier(2, 4); if (r2 > 4) continue;
            const sg = choix([1, -1]), q = entier(-1, 2);
            const g0 = function (x) { return x * x * x / 3 - (r1 + r2) * x * x / 2 + r1 * r2 * x; };
            const amp = Math.abs(g0(r1) - g0(r2)); if (amp < 1e-9) continue;
            const p = sg * 4 / amp, f = function (x) { return p * g0(x) + q - p * g0(r1) + (sg > 0 ? 0 : 0); };
            const a = choix([r1, r2]), fa = f(a);
            const xs = []; for (let x = -5; x <= 5 + 1e-9; x += 0.1) xs.push(x);
            const noeuds = xs.filter(function (x) { return f(x) >= -6 && f(x) <= 7; }).map(function (x) { return [x, f(x)]; });
            const ys = noeuds.map(function (n) { return n[1]; });
            // marge d'une demi-unité pour que les sommets ne touchent pas le bord
            const y0 = Math.min(-1, Math.floor(Math.min.apply(null, ys) - 0.4)), y1 = Math.max(1, Math.ceil(Math.max.apply(null, ys) + 0.4));
            if (y1 - y0 > 12) continue;
            const maxi = (a === r1) === (p > 0);
            const g = { x: [-5, 5], y: [y0, y1], courbes: [{ noeuds: noeuds, nom: SVG_CF }], points: [[a, fa]] };
            return fabriquer(t.V, opts, { a: nombre(a), r: "0", extremum: maxi ? "maximum (sommet d'une « bosse »)" : "minimum (fond d'un « creux »)" },
              { graphique: g, type: "nombre", reponse: 0, erreurs: [Number.isInteger(arrondi(fa, 9)) && arrondi(fa, 9) !== 0 ? arrondi(fa, 9) : null] });
          }
        }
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

    /* ---------- 5. Équation de la tangente ---------- */
    {
      id: "der-tangente",
      titre: "Équation de la tangente",
      fiche: `
        <p>La tangente à la courbe de f au point d'abscisse a a pour équation :</p>
        <div class="formule">y = f′(a)(x − a) + f(a)</div>
        <p><strong>Stratégie</strong> : on calcule f(a) et f′(a), on les remplace dans la formule, puis on développe et on réduit pour obtenir y = mx + p.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(2) = 3 et f′(2) = −1.<br>
          y = −1 × (x − 2) + 3 = −x + 2 + 3, soit y = −x + 5.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = x² − 3x, en a = 1.<br>
          f(1) = 1 − 3 = −2 ; f′(x) = 2x − 3, donc f′(1) = −1.<br>
          y = −1 × (x − 1) + (−2) = −x + 1 − 2, soit y = −x − 1.<br>
          Le point de la tangente d'abscisse 4 a pour ordonnée y = −4 − 1 = −5.</div>
        <p class="calcul"><strong>Attention au signe</strong> : c'est (x − a), donc (x + 2) quand a = −2.</p>`,
      modele: {
        valeurs: {
          valeurs: { role: "variante 1", liste: ["a de −3 à 4, f(a) de −9 à 9, f′(a) de −5 à 5 non nul"] },
          polynome: { role: "variante 2", liste: ["f(x) = x² + bx + c (b et c de −6 à 6) ou kx² + c ; a de −2 à 3"] }
        },
        calculs: ["y = f′(a)(x − a) + f(a), puis réduction"],
        trous: { xp: "abscisse du point P (variantes 3 et 4)", yp: "ordonnée du point P", xpHTML: "abscisse de P mise en forme", calculPoint: "le calcul pour le point P",
                 a: "a", fa: "f(a)", m: "f′(a)", f: "l'expression de f", eq: "l'équation réduite (côté droit)", etape: "l'équation avant réduction", calculs: "calculs de f(a) et f′(a)", xa: "x − a écrit avec les nombres" },
        reponse: "y = {eq}",
        corrige: "{calculs}y = f′({a})(x − {aParenth}) + f({a}) = {etape}, soit <strong>y = {eq}</strong>.",
        erreurs: [{ si: "(x + a) au lieu de (x − a)", message: "C'est (x − a) : ici {xa}." },
                  { si: "f(a) et f′(a) inversés", message: "Le coefficient de x est f′({a}) = {m} (la pente), pas f({a})." }],
        variantes: [
          { nom: "f(a) et f′(a) donnés", cle: "valeurs", poids: 3,
            enonces: ["On sait que f({a}) = {fa} et f′({a}) = {m}. Déterminer l'équation réduite de la tangente à la courbe de f au point d'abscisse {a}."] },
          { nom: "f donnée par une formule", cle: "polynome", poids: 2,
            enonces: ["Soit f(x) = {f}. Déterminer l'équation réduite de la tangente à la courbe de f au point d'abscisse {a}."] },
          { nom: "Ordonnée d'un point de la tangente", cle: "point-y", poids: 2,
            enonces: ["On sait que f({a}) = {fa} et f′({a}) = {m}. Le point P d'abscisse {xp} est sur la tangente à la courbe de f au point d'abscisse {a}. Quelle est son ordonnée ?"],
            reponse: "{yp}", consigne: "Donne un nombre.",
            corrige: "{calculs}y = f′({a})(x − {aParenth}) + f({a}) = {etape}, soit y = {eq}.<br>Pour x = {xp} : y = {calculPoint} = <strong>{yp}</strong>.",
            erreurs: [{ si: "f(xp) cherché à la place", message: "On remplace x par {xp} dans l'équation de la tangente." }] },
          { nom: "Abscisse d'un point de la tangente", cle: "point-x", poids: 1,
            enonces: ["On sait que f({a}) = {fa} et f′({a}) = {m}. Le point P d'ordonnée {yp} est sur la tangente à la courbe de f au point d'abscisse {a}. Quelle est son abscisse ?"],
            reponse: "{xp}", consigne: "Donne un nombre (entier ou fraction irréductible).",
            corrige: "{calculs}y = f′({a})(x − {aParenth}) + f({a}) = {etape}, soit y = {eq}.<br>On résout {eq} = {yp} : {calculPoint}, donc x = <strong>{xpHTML}</strong>.",
            erreurs: [{ si: "y et x inversés", message: "On cherche x tel que {eq} = {yp}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, fa, m, f = "", calculs = "";
        if (v !== "polynome") { a = entier(-3, 4); fa = entier(-9, 9); m = nz(-5, 5); }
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
        const base = { a: nombre(a), aParenth: rel(a), fa: nombre(fa), m: nombre(m), f: f, eq: poly([p, m, 0]), etape: etape, calculs: calculs, xa: xa };
        if (v === "point-y") {
          let xp; do { xp = entier(-5, 6); } while (xp === a);
          const yp = m * xp + p;
          base.xp = nombre(xp); base.yp = nombre(yp);
          base.calculPoint = (m === 1 ? "" : m === -1 ? "−" : nombre(m) + " × ") + rel(xp) + (p ? (p > 0 ? " + " + p : " − " + (-p)) : "");
          return fabriquer(t.V, opts, base, { type: "nombre", reponse: yp, erreurs: [null] });
        }
        if (v === "point-x") {
          const yp = entier(-12, 12), num = yp - p;
          base.yp = nombre(yp); base.xp = fracTexte(num, m); base.xpHTML = fracHTML(num, m);
          base.calculPoint = coefX(m) + " = " + nombre(yp) + (p ? (p > 0 ? " − " + p : " + " + (-p)) : "") + " = " + nombre(num);
          return fabriquer(t.V, opts, base, { type: "fraction", reponse: num / m, erreurs: [m * yp + p] });
        }
        return fabriquer(t.V, opts, base, {
          type: "expression", lettres: ["x"], egalite: "y", forme: "reduite", reponseFonction: fonctionPoly([p, m]),
          erreurs: [fonctionPoly([fa + m * a, m]), fonctionPoly([m - fa * a, fa])]
        });
      }
    },

    /* ---------- 6. Dérivée des fonctions usuelles ---------- */
    {
      id: "der-usuelles",
      titre: "Dérivée des fonctions usuelles",
      fiche: `
        <table class="fiche-tableau">
          <tr><th>f(x)</th><th>f′(x)</th></tr>
          <tr><td>k (constante)</td><td>0</td></tr>
          <tr><td>ax</td><td>a</td></tr>
          <tr><td>x²</td><td>2x</td></tr>
          <tr><td>x³</td><td>3x²</td></tr>
          <tr><td>x<sup>n</sup></td><td>n x<sup>n−1</sup></td></tr>
          <tr><td><span class="frac"><span>1</span><span>x</span></span></td><td>−<span class="frac"><span>1</span><span>x²</span></span> (pour x ≠ 0)</td></tr>
          <tr><td>√x</td><td><span class="frac"><span>1</span><span>2√x</span></span> (pour x &gt; 0)</td></tr>
        </table>
        <p><strong>Stratégie</strong> : on reconnaît la forme de f dans le tableau ; pour un nombre dérivé f′(a), on calcule d'abord f′(x), puis on remplace x par a.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = x<sup>5</sup>, donc f′(x) = 5x<sup>4</sup>.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = √x, donc f′(x) = ` + F(1, "2√x") + ` et f′(9) = ` + F(1, "2 × 3") + ` = ` + F(1, 6) + `.</div>
        <p class="calcul"><strong>Au clavier</strong> : x<sup>4</sup> s'écrit x^4.</p>`,
      modele: {
        valeurs: {
          fonctions: { role: "fonctions", liste: ["k de −9 à 9", "ax, a de −9 à 9 non nul", "x², x³, xⁿ (n de 4 à 9)", "1/x, √x"] },
          points: { role: "nombres dérivés", liste: ["xⁿ en a = ±1, ±2 (n de 2 à 5)", "1/x en a de −5 à 5 non nul", "√x en a carré parfait (1, 4, 9, 16, 25, 36, 49, 64, 81, 100)"] }
        },
        calculs: ["formule de dérivée usuelle"],
        trous: { f: "f(x)", d: "f′(x)", dHTML: "f′(x) mis en forme", a: "a", calcul: "le calcul de f′(a)", r: "f′(a)", rHTML: "f′(a) mis en forme" },
        enonces: ["Soit f(x) = {f}. Déterminer f′(x)."],
        reponse: "{d}",
        consigne: "Écris seulement l'expression de f′(x).",
        corrige: "f′(x) = <strong>{dHTML}</strong>.",
        variantes: [
          { nom: "Constante k", cle: "constante", poids: 1,
            erreurs: [{ si: "la constante elle-même", message: "La dérivée d'une constante est 0." }] },
          { nom: "ax", cle: "ax", poids: 2,
            erreurs: [{ si: "ax gardé", message: "(ax)′ = a : le x disparaît." }] },
          { nom: "x²", cle: "carre", poids: 1,
            erreurs: [{ si: "x", message: "(x²)′ = 2x : l'exposant descend devant." }] },
          { nom: "x³", cle: "cube", poids: 1,
            erreurs: [{ si: "3x³", message: "(x³)′ = 3x² : l'exposant diminue de 1." }] },
          { nom: "xⁿ (n de 4 à 9)", cle: "puissance", poids: 2, consigne: "Écris seulement l'expression de f′(x) (touche ^ pour les puissances).",
            erreurs: [{ si: "exposant non diminué (nxⁿ)", message: "(x<sup>n</sup>)′ = n x<sup>n−1</sup> : l'exposant diminue de 1." },
                      { si: "coefficient n oublié (xⁿ⁻¹)", message: "(x<sup>n</sup>)′ = n x<sup>n−1</sup> : l'exposant descend devant." }] },
          { nom: "1/x", cle: "inverse", poids: 2,
            enonces: ["Soit f(x) = " + F(1, "x") + " pour x ≠ 0. Déterminer f′(x)."],
            erreurs: [{ si: "signe oublié (1/x²)", message: "(1/x)′ = −1/x² : il y a un signe moins." }] },
          { nom: "√x", cle: "racine", poids: 2,
            enonces: ["Soit f(x) = √x pour x > 0. Déterminer f′(x)."], consigne: "Écris seulement l'expression de f′(x) (touche √).",
            erreurs: [{ si: "1/√x (2 oublié)", message: "(√x)′ = 1/(2√x) : n'oublie pas le 2." }] },
          { nom: "xⁿ en un point", cle: "puissance-a", poids: 2,
            enonces: ["Soit f(x) = {f}. Calculer f′({a})."], reponse: "{r}", consigne: "Donne un nombre.",
            corrige: "f′(x) = {dHTML}, donc f′({a}) = {calcul} = <strong>{r}</strong>.",
            erreurs: [{ si: "f(a)", message: "C'est f({a}). Il faut d'abord dériver : f′(x) = {dHTML}." }] },
          { nom: "1/x en un point", cle: "inverse-a", poids: 1,
            enonces: ["Soit f(x) = " + F(1, "x") + " pour x ≠ 0. Calculer f′({a})."], reponse: "{r}", consigne: "Donne un entier ou une fraction irréductible.",
            corrige: "f′(x) = −" + F(1, "x²") + ", donc f′({a}) = {calcul} = <strong>{rHTML}</strong>.",
            erreurs: [{ si: "signe oublié", message: "(1/x)′ = −1/x² : le résultat est négatif." }, { si: "−1/a", message: "C'est x² au dénominateur : −1/({a})²." }] },
          { nom: "√x en un point", cle: "racine-a", poids: 2,
            enonces: ["Soit f(x) = √x pour x > 0. Calculer f′({a})."], reponse: "{r}", consigne: "Donne une fraction irréductible.",
            corrige: "f′(x) = " + F(1, "2√x") + ", donc f′({a}) = {calcul} = <strong>{rHTML}</strong>.",
            erreurs: [{ si: "1/(2a) (racine oubliée)", message: "C'est 2√{a} au dénominateur, pas 2 × {a}." },
                      { si: "1/√a (2 oublié)", message: "f′(x) = 1 ÷ (2√x) : n'oublie pas le 2." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const ex = function (txt, html, f, erreurs, autres) { return fabriquer(t.V, opts, Object.assign({ d: txt, dHTML: html }, autres), Object.assign({ type: "expression", lettres: ["x"], reponseFonction: f, erreurs: erreurs }, {})); };
        if (v === "constante") { const k = nz(-9, 9); return fabriquer(t.V, opts, { f: nombre(k), d: "0", dHTML: "0" }, { type: "expression", lettres: ["x"], reponseFonction: function () { return 0; }, erreurs: [function () { return k; }] }); }
        if (v === "ax") { const a = nz(-9, 9); return fabriquer(t.V, opts, { f: coefX(a), d: nombre(a), dHTML: nombre(a) }, { type: "expression", lettres: ["x"], reponseFonction: function () { return a; }, erreurs: [function (e) { return a * e.x; }] }); }
        if (v === "carre" || v === "cube" || v === "puissance") {
          const n = v === "carre" ? 2 : v === "cube" ? 3 : entier(4, 9);
          const err = v === "carre" ? [function (e) { return e.x; }] : v === "cube" ? [function (e) { return 3 * e.x * e.x * e.x; }]
            : [function (e) { return n * Math.pow(e.x, n); }, function (e) { return Math.pow(e.x, n - 1); }];
          return fabriquer(t.V, opts, { f: puiss(n), d: n + puissTexte(n - 1), dHTML: n + puiss(n - 1) },
            { type: "expression", lettres: ["x"], forme: "reduite", touches: n > 3 ? ["^"] : [], reponseFonction: function (e) { return n * Math.pow(e.x, n - 1); }, erreurs: err });
        }
        if (v === "inverse") return fabriquer(t.V, opts, { d: "−1/x²", dHTML: "−" + F(1, "x²") }, { type: "expression", lettres: ["x"], reponseFonction: function (e) { return -1 / (e.x * e.x); }, erreurs: [function (e) { return 1 / (e.x * e.x); }] });
        if (v === "racine") return fabriquer(t.V, opts, { d: "1/(2√x)", dHTML: F(1, "2√x") }, { type: "expression", lettres: ["x"], touches: ["√"], reponseFonction: function (e) { return 1 / (2 * Math.sqrt(e.x)); }, erreurs: [function (e) { return 1 / Math.sqrt(e.x); }] });
        if (v === "puissance-a") {
          const n = entier(2, 5), a = choix([1, -1, 2, -2]), r = n * Math.pow(a, n - 1);
          return fabriquer(t.V, opts, { f: puiss(n), dHTML: n + puiss(n - 1), a: nombre(a), calcul: n + " × " + rel(a) + (n - 1 === 1 ? "" : n - 1 === 2 ? "²" : n - 1 === 3 ? "³" : "<sup>" + (n - 1) + "</sup>"), r: nombre(r) },
            { type: "nombre", reponse: r, erreurs: [Math.pow(a, n) !== r ? Math.pow(a, n) : null] });
        }
        if (v === "inverse-a") {
          const a = nz(-5, 5);
          return fabriquer(t.V, opts, { a: nombre(a), calcul: "−" + F(1, rel(a) + "²"), r: fracTexte(-1, a * a), rHTML: fracHTML(-1, a * a) },
            { type: "fraction", reponse: -1 / (a * a), erreurs: [1 / (a * a), Math.abs(a) === 1 ? null : -1 / a] });
        }
        const ra = entier(1, 10), a = ra * ra;
        return fabriquer(t.V, opts, { a: String(a), calcul: F(1, "2√" + a) + " = " + F(1, "2 × " + ra), r: fracTexte(1, 2 * ra), rHTML: fracHTML(1, 2 * ra) },
          { type: "fraction", reponse: 1 / (2 * ra), erreurs: [1 / (2 * a), ra === 1 ? null : 1 / ra] });
      }
    },

    /* ---------- 7. Dérivée d'un polynôme ---------- */
    {
      id: "der-polynome",
      titre: "Dérivée d'un polynôme",
      fiche: `
        <p>Deux règles pour dériver, si u et v sont dérivables et k est un nombre :</p>
        <ul>
          <li>dérivée d'une somme : (u + v)′ = u′ + v′ ;</li>
          <li>dérivée du produit par un nombre : (k u)′ = k u′.</li>
        </ul>
        <p><strong>Stratégie</strong> : un polynôme se dérive donc terme par terme, chaque terme avec la formule de x<sup>n</sup> multipliée par son coefficient ; la constante disparaît.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = 5x³, donc f′(x) = 5 × 3x² = 15x². De même, (` + F(4, "x") + `)′ = 4 × (−` + F(1, "x²") + `) = −` + F(4, "x²") + `.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = 2x³ − x² + 3x − 1.<br>
          f′(x) = 2 × 3x² − 2x + 3 = 6x² − 2x + 3, et f′(2) = 6 × 4 − 2 × 2 + 3 = 23.</div>`,
      modele: {
        valeurs: {
          affine: { role: "variante 1", liste: ["ax + b, a et b de −9 à 9, a non nul"] },
          degre2: { role: "variante 2", liste: ["ax² + bx + c, a de −5 à 6 non nul, b et c de −9 à 9"] },
          degre3: { role: "variantes 3 et 5", liste: ["ax³ + bx² + cx + d, a de −3 à 3 non nul, b, c, d de −9 à 9 ; variante 5 : f′(a) pour a de −3 à 3"] },
          kfois: { role: "variante 4", liste: ["k xⁿ (n de 2 à 5), k/x ou k√x, k de −9 à 9, différent de 0 et 1"] }
        },
        calculs: ["dérivée terme par terme"],
        trous: { f: "f(x)", d: "f′(x)", dHTML: "f′(x) mis en forme", a: "le point", calcul: "le calcul de f′(a)", r: "f′(a)", detail: "le calcul k × u′" },
        enonces: ["Soit f(x) = {f}. Déterminer f′(x)."],
        reponse: "{d}",
        consigne: "Écris seulement l'expression de f′(x), réduite.",
        corrige: "On dérive terme par terme : f′(x) = <strong>{dHTML}</strong>.",
        variantes: [
          { nom: "ax + b", cle: "affine", poids: 2,
            erreurs: [{ si: "b gardé", message: "La dérivée de la constante {b} est 0 : elle disparaît." }] },
          { nom: "Degré 2", cle: "deg2", poids: 6,
            erreurs: [{ si: "constante gardée", message: "La dérivée de la constante est 0 : elle disparaît." },
                      { si: "ax² dérivé en ax", message: "(ax²)′ = 2ax : n'oublie pas le 2." }] },
          { nom: "Degré 3", cle: "deg3", poids: 4,
            erreurs: [{ si: "constante gardée", message: "La dérivée de la constante est 0 : elle disparaît." },
                      { si: "exposants non descendus", message: "(x<sup>n</sup>)′ = n x<sup>n−1</sup> : l'exposant descend devant." }] },
          { nom: "k × fonction usuelle (k xⁿ, k/x, k√x)", cle: "kfois", poids: 3,
            consigne: "Écris seulement l'expression de f′(x).",
            corrige: "(k u)′ = k u′ : f′(x) = {detail} = <strong>{dHTML}</strong>.",
            erreurs: [{ si: "k oublié", message: "(k u)′ = k u′ : le coefficient {k} reste devant." }] },
          { nom: "Nombre dérivé f′(a)", cle: "valeur", poids: 3,
            enonces: ["Soit f(x) = {f}. Calculer f′({a})."], reponse: "{r}", consigne: "Donne un nombre.",
            corrige: "f′(x) = {dHTML}, donc f′({a}) = {calcul} = <strong>{r}</strong>.",
            erreurs: [{ si: "f(a)", message: "C'est f({a}). On demande f′({a}) : il faut dériver d'abord." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "kfois") {
          let k; do { k = nz(-9, 9); } while (k === 1);
          const cas = choix(["puissance", "puissance", "inverse", "racine"]);
          if (cas === "puissance") {
            const n = entier(2, 5);
            return fabriquer(t.V, opts, { f: coefTexte(k, n), k: nombre(k), detail: rel(k) === nombre(k) ? nombre(k) + " × " + n + puiss(n - 1) : rel(k) + " × " + n + puiss(n - 1),
                d: (k * n) + puissTexte(n - 1), dHTML: coefTexte(k * n, n - 1) },
              { type: "expression", lettres: ["x"], forme: "reduite", touches: n >= 4 ? ["^"] : [], reponseFonction: function (e) { return k * n * Math.pow(e.x, n - 1); },
                erreurs: [function (e) { return n * Math.pow(e.x, n - 1); }] });
          }
          if (cas === "inverse") {
            return fabriquer(t.V, opts, { f: (k < 0 ? "−" : "") + F(Math.abs(k), "x"), k: nombre(k), detail: rel(k) + " × (−" + F(1, "x²") + ")",
                d: nombre(-k) + "/x²", dHTML: (k > 0 ? "−" : "") + F(Math.abs(k), "x²") },
              { type: "expression", lettres: ["x"], reponseFonction: function (e) { return -k / (e.x * e.x); }, erreurs: [function (e) { return -1 / (e.x * e.x); }] });
          }
          return fabriquer(t.V, opts, { f: (k === -1 ? "−" : nombre(k)) + "√x", k: nombre(k), detail: rel(k) + " × " + F(1, "2√x"),
              d: nombre(k) + "/(2√x)", dHTML: (k < 0 ? "−" : "") + F(Math.abs(k), "2√x") },
            { type: "expression", lettres: ["x"], touches: ["√"], reponseFonction: function (e) { return k / (2 * Math.sqrt(e.x)); }, erreurs: [function (e) { return 1 / (2 * Math.sqrt(e.x)); }] });
        }
        const co = v === "affine" ? [entier(-9, 9), nz(-9, 9)] : v === "deg2" ? [entier(-9, 9), entier(-9, 9), nz(-5, 6)] : [entier(-9, 9), entier(-9, 9), entier(-9, 9), nz(-3, 3)];
        const d = derivee(co);
        if (v === "valeur") {
          const a = nz(-3, 3), r = evalPoly(d, a);
          return fabriquer(t.V, opts, { f: poly(co), dHTML: poly(d), a: nombre(a), r: nombre(r), calcul: OUTILS.substitution(d, a) },
            { type: "nombre", reponse: r, erreurs: [evalPoly(co, a)] });
        }
        if (v === "affine") {
          return fabriquer(t.V, opts, { f: poly(co), d: nombre(co[1]), dHTML: nombre(co[1]), b: nombre(co[0]) },
            { type: "expression", lettres: ["x"], forme: "reduite", reponseFonction: fonctionPoly(d), erreurs: [co[0] ? fonctionPoly([co[0] + co[1]]) : null] });
        }
        const err1 = co[0] ? function (e) { return fonctionPoly(d)(e) + co[0]; } : null;
        const err2 = v === "deg2" ? fonctionPoly([co[1], co[2]]) : fonctionPoly([co[1], co[2], co[3]]);
        return fabriquer(t.V, opts, { f: poly(co), d: poly(d), dHTML: poly(d) },
          { type: "expression", lettres: ["x"], forme: "reduite", reponseFonction: fonctionPoly(d), erreurs: [err1, err2] });
      }
    },

    /* ---------- 8. Dérivée d'un produit ---------- */
    {
      id: "der-produit",
      titre: "Dérivée d'un produit",
      fiche: `
        <p>Si u et v sont dérivables :</p>
        <div class="formule">(uv)′ = u′v + uv′</div>
        <p><strong>Stratégie</strong> : on repère u et v, on calcule u′ et v′, puis on applique la formule. On peut laisser le résultat sous la forme u′v + uv′ : toute écriture juste est acceptée.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = (2x + 1)(3x − 4).<br>
          u = 2x + 1, u′ = 2 ; v = 3x − 4, v′ = 3.<br>
          f′(x) = 2(3x − 4) + (2x + 1) × 3 = 6x − 8 + 6x + 3 = 12x − 5.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = (x + 1)√x, pour x &gt; 0.<br>
          u = x + 1, u′ = 1 ; v = √x, v′ = ` + F(1, "2√x") + `.<br>
          f′(x) = 1 × √x + (x + 1) × ` + F(1, "2√x") + ` = √x + ` + F("x + 1", "2√x") + `.</div>
        <p class="calcul"><strong>Attention</strong> : (uv)′ n'est pas u′ × v′.</p>`,
      modele: {
        valeurs: {
          affines: { role: "variante 1", liste: ["(ax + b)(cx + d), a et c de 1 à 4, b et d de −6 à 6 non nuls"] },
          carre: { role: "variante 2", liste: ["x²(ax + b), a de −4 à 4 non nul, b de −6 à 6 non nul"] },
          racine: { role: "variante 3", liste: ["(ax + b)√x, a de 1 à 4, b de −6 à 6 non nul"] }
        },
        calculs: ["(uv)′ = u′v + uv′"],
        trous: { f: "f(x)", u: "u", up: "u′", v: "v", vp: "v′", detail: "la formule appliquée", d: "f′(x)", dHTML: "f′(x) mis en forme" },
        enonces: ["Soit f(x) = {f}. Déterminer f′(x)."],
        reponse: "{d}",
        consigne: "Écris l'expression de f′(x) (toute écriture juste est acceptée).",
        corrige: "u = {u}, u′ = {up} ; v = {v}, v′ = {vp}.<br>f′(x) = u′v + uv′ = {detail}{fin}.",
        erreurs: [{ si: "u′ × v′", message: "(uv)′ n'est pas u′ × v′ : c'est u′v + uv′." }],
        variantes: [
          { nom: "(ax + b)(cx + d)", cle: "affines", poids: 4 },
          { nom: "x²(ax + b)", cle: "carre", poids: 3 },
          { nom: "(ax + b)√x", cle: "racine", poids: 3, consigne: "Écris l'expression de f′(x) (touche √ ; toute écriture juste est acceptée).",
            enonces: ["Soit f(x) = {f} pour x > 0. Déterminer f′(x)."] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "affines") {
          const a = entier(1, 4), b = nz(-6, 6), c = entier(1, 4), d = nz(-6, 6), U = affine(a, b), V = affine(c, d);
          const dco = [a * d + b * c, 2 * a * c];
          return fabriquer(t.V, opts, { f: "(" + U + ")(" + V + ")", u: U, up: nombre(a), v: V, vp: nombre(c),
              detail: (a === 1 ? "" : a) + "(" + V + ") + (" + U + ")" + (c === 1 ? "" : " × " + c), fin: " = <strong>" + poly(dco) + "</strong>", d: poly(dco) },
            { type: "expression", lettres: ["x"], reponseFonction: fonctionPoly(dco), erreurs: [function () { return a * c; }] });
        }
        if (v === "carre") {
          const a = nz(-4, 4), b = nz(-6, 6), U = affine(a, b);
          const dco = [0, 2 * b, 3 * a];
          return fabriquer(t.V, opts, { f: "x²(" + U + ")", u: "x²", up: "2x", v: U, vp: nombre(a),
              detail: "2x(" + U + ") + x² × " + rel(a), fin: " = <strong>" + poly(dco) + "</strong>", d: poly(dco) },
            { type: "expression", lettres: ["x"], reponseFonction: fonctionPoly(dco), erreurs: [function (e) { return 2 * a * e.x; }] });
        }
        const a = entier(1, 4), b = nz(-6, 6), U = affine(a, b);
        return fabriquer(t.V, opts, { f: "(" + U + ")√x", u: U, up: nombre(a), v: "√x", vp: F(1, "2√x"),
            detail: (a === 1 ? "" : a + " × ") + "√x + (" + U + ") × " + F(1, "2√x"), fin: "", d: (a === 1 ? "" : a) + "√x + (" + U + ")/(2√x)" },
          { type: "expression", lettres: ["x"], touches: ["√"], reponseFonction: function (e) { return a * Math.sqrt(e.x) + (a * e.x + b) / (2 * Math.sqrt(e.x)); },
            erreurs: [function (e) { return a / (2 * Math.sqrt(e.x)); }] });
      }
    },

    /* ---------- 9. Dérivée d'un quotient ---------- */
    {
      id: "der-quotient",
      titre: "Dérivée d'un quotient",
      fiche: `
        <p>Si u et v sont dérivables et v ne s'annule pas :</p>
        <div class="formule"><span class="frac"><span>1</span><span>v</span></span>′ = −<span class="frac"><span>v′</span><span>v²</span></span> &nbsp;·&nbsp; <span class="frac"><span>u</span><span>v</span></span>′ = <span class="frac"><span>u′v − uv′</span><span>v²</span></span></div>
        <p><strong>Stratégie</strong> : on repère v (et u), on calcule leurs dérivées, puis on applique la formule. Toute écriture juste de f′(x) est acceptée.</p>
        <div class="exemple"><strong>Exemple 1</strong> : f(x) = ` + F(1, "2x + 1") + `. v = 2x + 1, v′ = 2.<br>
          f′(x) = −` + F(2, "(2x + 1)²") + `.</div>
        <div class="exemple"><strong>Exemple 2</strong> : f(x) = ` + F(1, "x³") + `. v = x³, v′ = 3x².<br>
          f′(x) = −` + F("3x²", "x<sup>6</sup>") + ` = −` + F(3, "x<sup>4</sup>") + `.</div>
        <div class="exemple"><strong>Exemple 3</strong> : f(x) = ` + F("x + 2", "x − 1") + `. u = x + 2, u′ = 1 ; v = x − 1, v′ = 1.<br>
          f′(x) = ` + F("1 × (x − 1) − (x + 2) × 1", "(x − 1)²") + ` = ` + F("−3", "(x − 1)²") + `.</div>
        <p class="calcul"><strong>Au clavier</strong> : −3/(x−1)², avec des parenthèses autour du dénominateur.<br>
          Attention : dans le quotient, c'est u′v <strong>moins</strong> uv′.</p>`,
      modele: {
        valeurs: {
          inverse: { role: "variantes 1 à 3", liste: ["1/(ax + b), a de 1 à 4, b de −6 à 6 non nul", "1/(ax² + c), a de 1 à 3, c de 1 à 9", "1/xⁿ, n de 2 à 5"] },
          quotient: { role: "variante 4", liste: ["(ax + b)/(cx + d), a et c de 1 à 3, b et d de −6 à 6 non nuls, ad − bc ≠ 0"] }
        },
        calculs: ["formules (1/v)′ et (u/v)′"],
        trous: { f: "f(x)", u: "u", up: "u′", v: "v", vp: "v′", detail: "la formule appliquée", d: "f′(x)", dHTML: "f′(x) mis en forme" },
        enonces: ["Soit f(x) = {f}. Déterminer f′(x)."],
        reponse: "{d}",
        consigne: "Écris l'expression de f′(x) (toute écriture juste est acceptée).",
        corrige: "v = {v}, v′ = {vp}. f′(x) = −" + F("v′", "v²") + " = <strong>{dHTML}</strong>.",
        erreurs: [{ si: "signe oublié", message: "(1/v)′ = −v′/v² : il y a un signe moins." },
                  { si: "v′ oublié", message: "(1/v)′ = −v′/v² : il faut multiplier par v′ = {vp}." }],
        variantes: [
          { nom: "1/(ax + b)", cle: "inverse-affine", poids: 3 },
          { nom: "1/(ax² + c)", cle: "inverse-carre", poids: 2 },
          { nom: "1/xⁿ", cle: "inverse-puissance", poids: 3,
            corrige: "v = {v}, v′ = {vp}. f′(x) = −" + F("v′", "v²") + " = {detail} = <strong>{dHTML}</strong>." },
          { nom: "(ax + b)/(cx + d)", cle: "quotient", poids: 4,
            corrige: "u = {u}, u′ = {up} ; v = {v}, v′ = {vp}.<br>f′(x) = " + F("u′v − uv′", "v²") + " = {detail} = <strong>{dHTML}</strong>.",
            erreurs: [{ si: "u′v + uv′ au numérateur", message: "Pour un quotient, c'est u′v MOINS uv′." },
                      { si: "u′/v′", message: "(u/v)′ n'est pas u′/v′ : utilise (u′v − uv′)/v²." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "inverse-affine") {
          const a = entier(1, 4), b = nz(-6, 6), V = affine(a, b), den = "(" + V + ")²";
          return fabriquer(t.V, opts, { f: F(1, V), v: V, vp: nombre(a), d: "−" + a + "/" + den, dHTML: "−" + F(a, den) }, {
            type: "expression", lettres: ["x"], reponseFonction: function (e) { return -a / Math.pow(a * e.x + b, 2); },
            erreurs: [function (e) { return a / Math.pow(a * e.x + b, 2); }, a === 1 ? null : function (e) { return -1 / Math.pow(a * e.x + b, 2); }]
          });
        }
        if (v === "inverse-carre") {
          const a = entier(1, 3), c = entier(1, 9), V = poly([c, 0, a]), den = "(" + V + ")²", vp = coefX(2 * a);
          return fabriquer(t.V, opts, { f: F(1, V), v: V, vp: vp, d: "−" + 2 * a + "x/" + den, dHTML: "−" + F(vp, den) }, {
            type: "expression", lettres: ["x"], reponseFonction: function (e) { return -2 * a * e.x / Math.pow(a * e.x * e.x + c, 2); },
            erreurs: [function (e) { return 2 * a * e.x / Math.pow(a * e.x * e.x + c, 2); }, function (e) { return -1 / Math.pow(a * e.x * e.x + c, 2); }]
          });
        }
        if (v === "inverse-puissance") {
          const n = entier(2, 5);
          return fabriquer(t.V, opts, { f: F(1, puiss(n)), v: puiss(n), vp: n + puiss(n - 1), detail: "−" + F(n + puiss(n - 1), puiss(2 * n)),
              d: "−" + n + "/" + puissTexte(n + 1), dHTML: "−" + F(n, puiss(n + 1)) }, {
            type: "expression", lettres: ["x"], touches: ["^"], reponseFonction: function (e) { return -n / Math.pow(e.x, n + 1); },
            erreurs: [function (e) { return n / Math.pow(e.x, n + 1); }, function (e) { return -1 / Math.pow(e.x, 2 * n); }]
          });
        }
        const a = entier(1, 3), b = nz(-6, 6);
        let c, d; do { c = entier(1, 3); d = nz(-6, 6); } while (a * d - b * c === 0);
        const U = affine(a, b), V = affine(c, d), num = a * d - b * c, den = "(" + V + ")²";
        return fabriquer(t.V, opts, { f: F(U, V), u: U, up: nombre(a), v: V, vp: nombre(c),
            detail: F((a === 1 ? "" : a) + "(" + V + ") − " + (c === 1 ? "" : c) + "(" + U + ")", den), d: nombre(num) + "/" + den, dHTML: F(nombre(num), den) }, {
          type: "expression", lettres: ["x"], reponseFonction: function (e) { return num / Math.pow(c * e.x + d, 2); },
          erreurs: [function (e) { return (a * d + b * c + 2 * a * c * e.x) / Math.pow(c * e.x + d, 2); }, function () { return a / c; }]
        });
      }
    }
  ];
})();
