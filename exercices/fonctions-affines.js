"use strict";

/* ============================================================
   THÈME : FONCTIONS AFFINES ET DROITES
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_FONCTIONS_AFFINES = (function () {
  const { entier, choix, nombre, arrondi } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, termes, poly, fonctionPoly, affine, nz, INF,
          ensembleSigne, complement, SYMB, FICHE_COEF, FICHE_ORDONNEE } = OUTILS;

  function plusB(b) { return b >= 0 ? " + " + b : " − " + (-b); }
  function coefX(a) { return a === 1 ? "x" : a === -1 ? "−x" : nombre(a) + "x"; }

  return [

    /* ---------- 1. Identifier a et b ---------- */
    {
      id: "aff-coefficients",
      titre: "Identifier a et b",
      fiche: `
        <p>Une fonction affine s'écrit f(x) = ax + b :</p>
        <p class="exemple">a est le <strong>coefficient directeur</strong> (le nombre devant x) ;<br>
          b est l'<strong>ordonnée à l'origine</strong> (le nombre seul).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          f(x) = 3 − 2x = −2x + 3 : a = −2 et b = 3<br>
          f(x) = x/2 + 1 : a = 1/2 = 0,5 et b = 1<br>
          f(x) = −x : a = −1 et b = 0 · f(x) = 4 : a = 0 et b = 4</p>
        <p class="piege"><strong>Pièges</strong> : l'ordre des termes peut changer, et le signe fait partie du coefficient.</p>`,
      modele: {
        valeurs: {
          ab: { role: "coefficients", liste: ["a de −9 à 9, non nul (sauf variantes 5 et 6)", "b de −9 à 9, non nul (b = 0 en variante 3)"] },
          k: { role: "dénominateur (variante 4)", liste: ["2, 3 ou 4"] },
          question: { role: "ce qui est demandé", liste: ["a (55 % des cas)", "b (45 % des cas)"] }
        },
        calculs: ["aucun : la réponse est lue dans l'écriture"],
        trous: { ecriture: "l'expression de f telle qu'écrite dans l'énoncé", forme: "la même, réécrite sous la forme ax + b", a: "a", b: "b",
                 nom: "« a (coefficient directeur) » ou « b (ordonnée à l'origine) »", r: "la valeur demandée", k: "le dénominateur", autre: "« b (le nombre seul) » ou « a (le coefficient de x) »" },
        enonces: ["f est la fonction affine définie par f(x) = {ecriture}. On l'écrit sous la forme f(x) = ax + b. Quelle est la valeur de {nom} ?"],
        reponse: "{r}",
        corrige: "On réécrit f(x) = {forme} : a = {a} (le coefficient de x) et b = {b} (le nombre seul). Réponse : <strong>{r}</strong>.",
        erreurs: [{ si: "l'autre coefficient", message: "C'est {autre}." },
                  { si: "l'opposé", message: "Le signe fait partie du coefficient." }],
        variantes: [
          { nom: "ax + b", cle: "standard", niveau: "facile" },
          { nom: "b + ax (ordre inversé)", cle: "inverse", niveau: "facile", poids: 2 },
          { nom: "ax (b = 0)", cle: "lineaire", niveau: "facile" },
          { nom: "x/k + b", cle: "demi", niveau: "difficile", astuce: F("x", "{k}") + " = " + F(1, "{k}") + " × x." },
          { nom: "constante (a = 0)", cle: "constante", niveau: "difficile" },
          { nom: "b − x", cle: "moinsx", niveau: "difficile", astuce: "−x = −1 × x : a = −1." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, b, ecriture, k = 0;
        if (v === "standard") { a = nz(-9, 9); b = nz(-9, 9); ecriture = affine(a, b); }
        else if (v === "inverse") { a = nz(-9, 9); b = nz(-9, 9); ecriture = termes([[b, 0], [a, 1]]); }
        else if (v === "lineaire") { a = nz(-9, 9); b = 0; ecriture = termes([[a, 1]]); }
        else if (v === "demi") { k = choix([2, 3, 4]); a = 1 / k; b = nz(-9, 9); ecriture = F("x", k) + plusB(b); }
        else if (v === "constante") { a = 0; b = nz(-9, 9); ecriture = nombre(b); }
        else { a = -1; b = nz(-9, 9); ecriture = termes([[b, 0], [-1, 1]]); }
        const demandeA = Math.random() < 0.55;
        const aT = v === "demi" ? fracTexte(1, k) : nombre(a);
        const forme = v === "demi" ? F("1", k) + "x" + plusB(b) : a === 0 ? "0x + " + rel(b) : affine(a, b);
        return fabriquer(t.V, opts, {
          ecriture: ecriture, forme: forme, a: aT, b: nombre(b), k: String(k), r: demandeA ? aT : nombre(b),
          nom: demandeA ? "a (coefficient directeur)" : "b (ordonnée à l'origine)",
          autre: demandeA ? "b (le nombre seul). a est le coefficient de x" : "a (le coefficient de x). b est le nombre seul"
        }, { type: "nombre", reponse: demandeA ? a : b, erreurs: [demandeA ? b : a, demandeA ? -a : -b] });
      }
    },

    /* ---------- 2. Coefficient directeur à partir de deux points ---------- */
    {
      id: "aff-coef-directeur",
      titre: "Coefficient directeur à partir de deux points",
      fiche: FICHE_COEF + `
        <p class="exemple"><strong>Exemple</strong><br>
          A(1 ; 100) et B(4 ; 106) : a = (106 − 100) ÷ (4 − 1) = 6 ÷ 3 = 2.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Mets les nombres négatifs entre parenthèses : 3 − (−2) = 5.<br>
          Garde le même ordre en haut et en bas (B puis A).</p>
        <p class="piege"><strong>Piège</strong> : c'est la différence des ordonnées (y) divisée par celle des abscisses (x), pas l'inverse.</p>`,
      modele: {
        valeurs: {
          repere: { role: "variantes 1 et 2", liste: ["x_A de −5 à 4, x_B de −4 à 5, différents", "y_A de −5 à 5", "variante 1 : a de −4 à 4, non nul", "variante 2 : a = 0,5, −0,5 ou 1,5 (x_B − x_A pair)"] },
          contexte: { role: "variante 3 (grands nombres)", liste: ["x_A de 1 à 5, x_B = x_A + 2 à 5", "y_A parmi 100, 150, 200, 250, 300", "a parmi −20, −10, −5, 2, 5, 10, 20, 50"] }
        },
        calculs: ["y_B = y_A + a × (x_B − x_A)"],
        trous: { xa: "x_A", ya: "y_A", xb: "x_B", yb: "y_B", yaRel: "y_A entre parenthèses si négatif", xaRel: "x_A entre parenthèses si négatif",
                 dy: "y_B − y_A", dx: "x_B − x_A", a: "le coefficient directeur", frac1: "la formule", frac2: "la formule avec les nombres", frac3: "la fraction calculée",
                 exemple: "l'une des deux soustractions avec un négatif" },
        enonces: ["Calculer le coefficient directeur de la droite (AB), avec A({xa} ; {ya}) et B({xb} ; {yb})."],
        reponse: "{a}",
        corrige: "a = {frac1} = {frac2} = {frac3} = <strong>{a}</strong>.",
        astuces: { selon: "la présence de coordonnées négatives pour A", carte: [
          { cle: "negatif", quand: "x_A ou y_A négatif", texte: "Soustraire un nombre négatif revient à ajouter son opposé : {exemple}." },
          { cle: "autre", quand: "sinon", texte: null }] },
        erreurs: [{ si: "(x_B − x_A) ÷ (y_B − y_A)", message: "Tu as inversé : c'est la différence des y divisée par la différence des x." },
                  { si: "−a", message: "Attention à l'ordre : on soustrait dans le même ordre en haut et en bas (B − A)." },
                  { si: "y_B − y_A", message: "Il reste à diviser par la différence des abscisses, {dx}." }],
        variantes: [
          { nom: "Coefficient entier", cle: "entier", niveau: "facile" },
          { nom: "Coefficient décimal (0,5 ; −0,5 ; 1,5)", cle: "decimal", niveau: "difficile" },
          { nom: "Grands nombres (contexte)", cle: "grand", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let xa, ya, xb, yb, a;
        if (v === "grand") {
          xa = entier(1, 5); xb = xa + entier(2, 5); a = choix([-20, -10, -5, 2, 5, 10, 20, 50]);
          ya = choix([100, 150, 200, 250, 300]); yb = ya + a * (xb - xa);
        } else {
          a = v === "decimal" ? choix([0.5, -0.5, 1.5]) : nz(-4, 4);
          do { xa = entier(-5, 4); xb = entier(-4, 5); } while (xa === xb || (v === "decimal" && (xb - xa) % 2 !== 0));
          ya = entier(-5, 5); yb = arrondi(ya + a * (xb - xa));
        }
        return fabriquer(t.V, opts, {
          xa: nombre(xa), ya: nombre(ya), xb: nombre(xb), yb: nombre(yb), a: nombre(a), dx: nombre(xb - xa),
          frac1: F("y<sub>B</sub> − y<sub>A</sub>", "x<sub>B</sub> − x<sub>A</sub>"), frac2: F(nombre(yb) + " − " + rel(ya), nombre(xb) + " − " + rel(xa)),
          frac3: F(nombre(arrondi(yb - ya)), nombre(xb - xa)),
          exemple: ya < 0 ? nombre(yb) + " − " + rel(ya) + " = " + nombre(arrondi(yb - ya)) : nombre(xb) + " − " + rel(xa) + " = " + nombre(xb - xa)
        }, { type: "nombre", reponse: a, astuce: { cle: xa < 0 || ya < 0 ? "negatif" : "autre" },
             erreurs: [arrondi((xb - xa) / (yb - ya)), -a, arrondi(yb - ya)] });
      }
    },

    /* ---------- 3. Lire l'équation d'une droite ---------- */
    {
      id: "aff-lire-equation",
      titre: "Lire l'équation réduite d'une droite",
      fiche: `
        <p>Une droite non verticale a une équation de la forme y = ax + b.</p>
        <p class="exemple"><strong>b</strong> : l'ordonnée du point où la droite coupe l'axe des ordonnées (vertical).<br>
          <strong>a</strong> : quand x augmente de 1, y varie de a (on monte si a &gt; 0, on descend si a &lt; 0).</p>
        <p class="calcul"><strong>Astuce</strong><br>
          Repère deux points de la droite sur des nœuds du quadrillage. Si, de l'un à l'autre, x augmente de 2 et y de 1, alors a = 1 ÷ 2 = 0,5.</p>
        <p class="piege"><strong>Piège</strong> : une droite qui descend a un coefficient directeur négatif.</p>`,
      modele: {
        valeurs: {
          droite: { role: "la droite tracée dans un repère de −5 à 5", liste: ["a parmi −3, −2, −1, 1, 2, 3 (facile) ou −1,5, −0,5, 0,5, 1,5 (difficile)", "b de −3 à 3"] },
          question: { role: "ce qui est demandé", liste: ["l'équation (une fois sur deux)", "a seul (une fois sur quatre)", "b seul (une fois sur quatre)"] }
        },
        calculs: ["pas = 1 si a est entier, 2 sinon (pour lire sur des points du quadrillage)"],
        trous: { b: "b", a: "a", pas: "le pas horizontal", sens: "« augmente » ou « diminue »", dy: "la variation de y sur un pas", calculA: "« dy ÷ 2 = » si pas = 2",
                 eq: "l'équation réduite", monte: "« monte » ou « descend »" },
        variantes: [
          { nom: "Équation réduite", cle: "equation", poids: 2,
            enonces: ["On a tracé ci-dessous une droite d d'équation y = ax + b. Donner son équation réduite."],
            reponse: "y = {eq}",
            corrige: "La droite coupe l'axe des ordonnées au point (0 ; {b}), donc b = {b}. En partant de ce point, quand x augmente de {pas}, y {sens} de {dy}, donc a = {calculA}{a}. Donc <strong>y = {eq}</strong>.",
            erreurs: [{ si: "a et b inversés", message: "Tu as inversé a et b : b se lit sur l'axe des ordonnées, a est la pente." },
                      { si: "signe de a faux", message: "Attention au signe de a : la droite {monte}." }] },
          { nom: "Coefficient directeur a", cle: "a",
            enonces: ["On a tracé ci-dessous une droite d d'équation y = ax + b. Quel est son coefficient directeur a ?"], reponse: "{a}",
            corrige: "En partant du point (0 ; {b}), quand x augmente de {pas}, y {sens} de {dy}, donc a = {calculA}<strong>{a}</strong>.",
            erreurs: [{ si: "−a", message: "Attention au signe : la droite {monte}." },
                      { si: "b", message: "C'est b. a est la pente." }] },
          { nom: "Ordonnée à l'origine b", cle: "b",
            enonces: ["On a tracé ci-dessous une droite d d'équation y = ax + b. Quelle est son ordonnée à l'origine b ?"], reponse: "{b}",
            corrige: "La droite coupe l'axe des ordonnées au point (0 ; {b}), donc b = <strong>{b}</strong>.",
            erreurs: [{ si: "a", message: "C'est la pente a. b se lit sur l'axe des ordonnées." },
                      { si: "−b", message: "Lis bien le signe de l'ordonnée." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = t.difficile ? choix([0.5, -0.5, 1.5, -1.5]) : choix([-3, -2, -1, 1, 2, 3]), b = entier(-3, 3);
        const pas = Number.isInteger(a) ? 1 : 2;
        const d = { graphique: { x: [-5, 5], y: [-5, 5], droites: [{ a: a, b: b, nom: '<tspan font-style="italic">d</tspan>' }] } };
        const vals = { b: nombre(b), a: nombre(a), pas: String(pas), sens: a > 0 ? "augmente" : "diminue", dy: nombre(Math.abs(a * pas)),
                       calculA: pas > 1 ? nombre(a * pas) + " ÷ " + pas + " = " : "", eq: poly([b, a, 0]), monte: a > 0 ? "monte" : "descend" };
        if (v === "equation") return fabriquer(t.V, opts, vals, Object.assign(d, {
          type: "expression", lettres: ["x"], egalite: "y", reponseFonction: fonctionPoly([b, a, 0]), erreurs: [fonctionPoly([a, b, 0]), fonctionPoly([b, -a, 0])] }));
        return fabriquer(t.V, opts, vals, Object.assign(d, { type: "nombre", reponse: v === "a" ? a : b, erreurs: v === "a" ? [-a, b] : [a, -b] }));
      }
    },

    /* ---------- 4. Ordonnée à l'origine connaissant a et un point ---------- */
    {
      id: "aff-ordonnee-origine",
      titre: "Ordonnée à l'origine connaissant a et un point",
      fiche: FICHE_ORDONNEE + `
        <p class="exemple"><strong>Exemple</strong><br>
          Droite de coefficient directeur 2 passant par A(1 ; 5) : b = 5 − 2 × 1 = 3, donc y = 2x + 3.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Calcule d'abord a × x<sub>A</sub>, puis soustrais-le de y<sub>A</sub> (attention aux signes).</p>
        <p class="piege"><strong>Piège</strong> : b = y<sub>A</sub> − a × x<sub>A</sub>, et non y<sub>A</sub> + a × x<sub>A</sub>.</p>`,
      modele: {
        valeurs: {
          facile: { role: "variante 1", liste: ["a de 1 à 5, négatif une fois sur trois", "x_A de 1 à 5"] },
          difficile: { role: "variante 2", liste: ["a de −5 à 5, non nul", "x_A de −5 à 5, non nul"] },
          b: { role: "commun", liste: ["b de −8 à 8"] }
        },
        calculs: ["y_A = a × x_A + b"],
        trous: { a: "a", xa: "x_A", ya: "y_A", xaRel: "x_A entre parenthèses si négatif", axa: "a × x_A", axaRel: "a × x_A entre parenthèses si négatif", b: "b" },
        enonces: ["Une droite a pour coefficient directeur {a} et passe par le point A({xa} ; {ya}). Quelle est son ordonnée à l'origine b ?"],
        reponse: "{b}",
        corrige: "A est sur la droite, donc {ya} = {a} × {xaRel} + b, d'où b = {ya} − {axaRel} = <strong>{b}</strong>.",
        astuce: "On calcule d'abord {a} × {xaRel} = {axa}.",
        erreurs: [{ si: "y_A + a × x_A", message: "b = y<sub>A</sub> − a × x<sub>A</sub> : on soustrait {axa}." },
                  { si: "y_A", message: "C'est l'ordonnée de A, pas l'ordonnée à l'origine." }],
        variantes: [
          { nom: "Point d'abscisse positive", cle: "facile", niveau: "facile" },
          { nom: "Signes quelconques", cle: "difficile", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), dif = t.V.cle === "difficile";
        const a = dif ? nz(-5, 5) : nz(1, 5) * choix([1, 1, -1]), xa = dif ? nz(-5, 5) : entier(1, 5), b = entier(-8, 8), ya = a * xa + b;
        return fabriquer(t.V, opts, { a: nombre(a), xa: nombre(xa), ya: nombre(ya), xaRel: rel(xa), axa: nombre(a * xa), axaRel: rel(a * xa), b: nombre(b) },
          { type: "nombre", reponse: b, erreurs: [ya + a * xa, ya] });
      }
    },

    /* ---------- 5. Équation d'une droite passant par deux points ---------- */
    {
      id: "aff-equation-2-points",
      titre: "Équation d'une droite passant par deux points",
      fiche: `
        <p>Pour trouver l'équation réduite y = ax + b de la droite (AB), on procède en deux étapes.</p>
        <p><strong>1. Le coefficient directeur</strong></p>` + FICHE_COEF + `
        <p><strong>2. L'ordonnée à l'origine</strong>, avec le point A</p>` + FICHE_ORDONNEE + `
        <p class="exemple"><strong>Exemple</strong><br>
          A(1 ; 3) et B(3 ; 7) : a = (7 − 3) ÷ (3 − 1) = 2, puis b = 3 − 2 × 1 = 1. Donc y = 2x + 1.</p>
        <p class="calcul"><strong>Vérifier</strong><br>
          Remplace x par x<sub>B</sub> : on doit retrouver y<sub>B</sub> (2 × 3 + 1 = 7 ✔).</p>
        <p class="piege"><strong>Piège</strong> : faire les deux étapes dans l'ordre : a d'abord, b ensuite.</p>`,
      modele: {
        valeurs: {
          facile: { role: "variante 1", liste: ["a de 1 à 4, négatif une fois sur trois", "x_A de 0 à 4, x_B de 1 à 6 (x_A < x_B)"] },
          difficile: { role: "variante 2", liste: ["a de −5 à 5, non nul", "x_A et x_B de −4 à 5, différents (rangés dans l'ordre)"] },
          b: { role: "commun", liste: ["b de −6 à 6"] }
        },
        calculs: ["y_A = a × x_A + b et y_B = a × x_B + b"],
        trous: { xa: "x_A", ya: "y_A", xb: "x_B", yb: "y_B", fracA: "le calcul de a", a: "a", aRel: "a entre parenthèses", xaRel: "x_A entre parenthèses", xbRel: "x_B entre parenthèses",
                 b: "b", plusB: "« + b » ou « − |b| »", eq: "l'équation réduite" },
        enonces: ["Déterminer l'équation réduite de la droite (AB), avec A({xa} ; {ya}) et B({xb} ; {yb})."],
        reponse: "y = {eq}",
        corrige: "1. a = {fracA} = {a}.<br>2. b = y<sub>A</sub> − a × x<sub>A</sub> = {ya} − {aRel} × {xaRel} = {b}.<br>Donc <strong>y = {eq}</strong>.",
        astuce: "Vérifie avec B : {a} × {xbRel}{plusB} = {yb}.",
        erreurs: [{ si: "a juste, b = y_A + a × x_A", message: "Le coefficient a est juste, mais b = y<sub>A</sub> − a × x<sub>A</sub>." },
                  { si: "−a", message: "Attention au signe du coefficient directeur." },
                  { si: "calcul de a inversé (Δx ÷ Δy)", message: "Tu as inversé le calcul de a : c'est (y<sub>B</sub> − y<sub>A</sub>) ÷ (x<sub>B</sub> − x<sub>A</sub>)." }],
        variantes: [
          { nom: "Petits nombres positifs", cle: "facile", niveau: "facile" },
          { nom: "Signes quelconques", cle: "difficile", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), dif = t.V.cle === "difficile";
        const a = dif ? nz(-5, 5) : nz(1, 4) * choix([1, 1, -1]), b = entier(-6, 6);
        let xa, xb;
        do { xa = dif ? entier(-4, 4) : entier(0, 4); xb = dif ? entier(-4, 5) : entier(1, 6); } while (xa === xb);
        if (xa > xb) { const s = xa; xa = xb; xb = s; }
        const ya = a * xa + b, yb = a * xb + b;
        return fabriquer(t.V, opts, {
          xa: nombre(xa), ya: nombre(ya), xb: nombre(xb), yb: nombre(yb), a: nombre(a), aRel: rel(a), xaRel: rel(xa), xbRel: rel(xb), b: nombre(b), plusB: plusB(b),
          fracA: F(nombre(yb) + " − " + rel(ya), nombre(xb) + " − " + rel(xa)) + " = " + F(nombre(yb - ya), nombre(xb - xa)), eq: poly([b, a, 0])
        }, { type: "expression", lettres: ["x"], egalite: "y", reponseFonction: fonctionPoly([b, a, 0]),
             erreurs: [fonctionPoly([ya + a * xa, a, 0]), fonctionPoly([b, -a, 0]), fonctionPoly([ya - xa / a, 1 / a, 0])] });
      }
    },

    /* ---------- 6. Coordonnée manquante ---------- */
    {
      id: "aff-coordonnee",
      titre: "Coordonnée manquante d'un point d'une droite",
      fiche: `
        <p>Un point est sur la droite d'équation y = ax + b si ses coordonnées vérifient l'équation.</p>
        <p class="exemple"><strong>On connaît x</strong> : on calcule y = ax + b.<br>
          y = 2x − 3 et A(4 ; ?) : y = 2 × 4 − 3 = 5.</p>
        <p class="exemple"><strong>On connaît y</strong> : on résout ax + b = y.<br>
          y = 2x − 3 et B(? ; 7) : 2x − 3 = 7 → 2x = 10 → x = 5.</p>
        <p class="piege"><strong>Piège</strong> : bien repérer quelle coordonnée est donnée (la première est l'abscisse x).</p>`,
      modele: {
        valeurs: { droite: { role: "la droite y = ax + b et le point", liste: ["a de −5 à 5, non nul", "b de −9 à 9, non nul", "abscisse du point de −6 à 6, non nulle"] } },
        calculs: ["ordonnée du point = a × abscisse + b"],
        trous: { eq: "l'équation de la droite", x0: "l'abscisse", x0Rel: "l'abscisse entre parenthèses", y0: "l'ordonnée", a: "a", aRel: "a entre parenthèses",
                 plusB: "« + b » ou « − |b| »", f: "ax + b", y0b: "y − b", ax0: "a × abscisse", b: "b" },
        variantes: [
          { nom: "On connaît x, on cherche y", cle: "y",
            enonces: ["Le point A({x0} ; ?) appartient à la droite d'équation {eq}. Quelle est son ordonnée ?"], reponse: "{y0}",
            corrige: "On remplace x par {x0Rel} : y = {a} × {x0Rel}{plusB} = <strong>{y0}</strong>.",
            astuces: { selon: "le signe de x", carte: [
              { cle: "negatif", quand: "x < 0", texte: "Règle des signes : {a} × {x0Rel} = {ax0}." },
              { cle: "autre", quand: "x > 0", texte: null }] },
            erreurs: [{ si: "résolution de ax + b = x (rôles inversés)", message: "Tu as résolu ax + b = {x0} : ici {x0} est l'abscisse, on calcule y." }] },
          { nom: "On connaît y, on cherche x", cle: "x",
            enonces: ["Le point B(? ; {y0}) appartient à la droite d'équation {eq}. Quelle est son abscisse ?"], reponse: "{x0}",
            consigne: "Donne la valeur de x.",
            corrige: "On résout {f} = {y0} : {a}x = {y0b}, donc x = {y0b} ÷ {aRel} = <strong>{x0}</strong>.",
            astuce: "Vérifie : {a} × {x0Rel}{plusB} = {y0}.",
            erreurs: [{ si: "a × y + b (image de y)", message: "Tu as calculé l'image de {y0}. Ici {y0} est l'ordonnée : on cherche x." },
                      { si: "(y + b) ÷ a", message: "Quand {b} change de côté, il change de signe." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts);
        const a = nz(-5, 5), b = nz(-9, 9), x0 = nz(-6, 6), y0 = a * x0 + b;
        const vals = { eq: "y = " + affine(a, b), f: affine(a, b), x0: nombre(x0), x0Rel: rel(x0), y0: nombre(y0), a: nombre(a), aRel: rel(a), plusB: plusB(b),
                       y0b: nombre(y0 - b), ax0: nombre(a * x0), b: nombre(b) };
        if (t.V.cle === "y") return fabriquer(t.V, opts, vals, { type: "nombre", reponse: y0, astuce: { cle: x0 < 0 ? "negatif" : "autre" }, erreurs: [arrondi((x0 - b) / a)] });
        return fabriquer(t.V, opts, vals, { type: "fraction", reponse: x0, erreurs: [a * y0 + b, arrondi((y0 + b) / a)] });
      }
    },

    /* ---------- 7. Signe de ax + b ---------- */
    {
      id: "aff-signe",
      titre: "Signe de ax + b",
      fiche: `
        <p>ax + b s'annule en x = −b ÷ a. Ensuite :</p>
        <p class="exemple">Si a &gt; 0 (fonction croissante) : ax + b est <strong>négatif</strong> avant cette valeur, <strong>positif</strong> après.<br>
          Si a &lt; 0 (fonction décroissante) : <strong>positif</strong> avant, <strong>négatif</strong> après.</p>
        <p class="exemple"><strong>Exemple</strong><br>
          2x − 6 &gt; 0 : 2x − 6 = 0 pour x = 3 ; a = 2 &gt; 0, donc 2x − 6 &gt; 0 pour x &gt; 3, soit ]3 ; +∞[.</p>
        <p class="calcul"><strong>Crochets</strong><br>
          &gt; ou &lt; : crochet ouvert en la valeur qui annule · ≥ ou ≤ : crochet fermé · toujours ouvert du côté de ∞.</p>
        <p class="piege"><strong>Piège</strong> : quand a est négatif, l'ordre est inversé.</p>`,
      modele: {
        valeurs: {
          facile: { role: "variante 1 : la valeur qui annule est entière", liste: ["a de −5 à 5, non nul", "valeur qui annule de −6 à 6, non nulle ; b = −a × valeur"] },
          difficile: { role: "variante 2 : la valeur qui annule est une fraction", liste: ["a de −5 à 5, non nul", "b de −9 à 9, non nul, non multiple de a"] },
          op: { role: "symbole", liste: [">", "≥", "<", "≤"] }
        },
        calculs: ["valeur qui annule = −b ÷ a, puis l'intervalle est déduit du signe de a"],
        trous: { f: "ax + b", op: "le symbole", z: "la valeur qui annule (texte)", zHTML: "la même sur deux étages", a: "a",
                 regle: "« &gt; 0, l'expression est négative avant puis positive après » ou l'inverse", sol: "l'ensemble des solutions", crochet: "« fermé » ou « ouvert »",
                 large: "« large » ou « stricte »", explErr: "rappel sur le signe de a" },
        enonces: ["Pour quelles valeurs de x a-t-on {f} {op} 0 ?"],
        reponse: "{sol}",
        corrige: "{f} = 0 pour x = {zHTML}. Comme a = {a}{regle}. Donc S = <strong>{sol}</strong>.",
        astuce: "Inégalité {large} : crochet {crochet} en {z}.",
        erreurs: [{ si: "l'autre côté", message: "C'est l'autre côté : {explErr}" }],
        variantes: [
          { nom: "Valeur entière", cle: "entier", niveau: "facile" },
          { nom: "Valeur fractionnaire", cle: "fraction", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts);
        let a, b, z;
        if (t.V.cle === "entier") { a = nz(-5, 5); z = nz(-6, 6); b = -a * z; }
        else { do { a = nz(-5, 5); b = nz(-9, 9); } while (b % a === 0); z = -b / a; }
        const op = choix([">", ">=", "<", "<="]);
        const xs = [-INF, z, INF], sp = [Math.sign(-a), 0, Math.sign(a)], ss = [-Math.sign(a), Math.sign(a)];
        const sol = ensembleSigne(xs, sp, ss, op), zT = fracTexte(-b, a);
        return fabriquer(t.V, opts, {
          f: affine(a, b), op: SYMB[op], z: zT, zHTML: fracHTML(-b, a), a: nombre(a),
          regle: a > 0 ? " &gt; 0, l'expression est négative avant puis positive après" : " &lt; 0, l'expression est positive avant puis négative après",
          sol: M.texteIntervalles(sol).replace(nombre(z), zT), large: op.length === 2 ? "large" : "stricte", crochet: op.length === 2 ? "fermé" : "ouvert",
          explErr: a < 0 ? "a est négatif, l'ordre est inversé." : "regarde le signe de a."
        }, { type: "intervalle", reponse: sol, erreurs: [ensembleSigne(xs, sp, ss, complement(op))] });
      }
    },
    /* ---------- 8. Reconnaître une droite d'après son équation ---------- */
    {
      id: "aff-quelle-droite",
      titre: "Reconnaître une droite d'après son équation",
      fiche: `
        <p>Pour reconnaître la droite d'équation y = ax + b :</p>
        <p class="exemple">1. <strong>b</strong> : elle coupe l'axe des ordonnées au point (0 ; b) ;<br>
          2. <strong>a</strong> : en avançant de 1 vers la droite, elle monte de a (si a &gt; 0) ou descend de |a| (si a &lt; 0).</p>
        <p class="exemple"><strong>Exemple</strong> : y = −2x + 3 passe par (0 ; 3), puis (1 ; 1) : elle descend.</p>
        <p><strong>Avec un point et le coefficient directeur</strong> : on place le point, puis on avance de 1 et on monte de a.</p>
        <p class="piege"><strong>Piège</strong> : deux droites qui coupent l'axe au même point se distinguent par leur pente ; deux droites parallèles, par leur ordonnée à l'origine.</p>`,
      modele: {
        valeurs: {
          droites: { role: "les trois droites", liste: ["y = ax + b, a parmi −3, −2, −1, −0,5, 0,5, 1, 2, 3 et b de −3 à 3", "variante 1 : trois pentes et trois ordonnées à l'origine différentes", "variante 2 : même ordonnée à l'origine ou droites parallèles", "variante 3 : la droite est donnée par un point à coordonnées entières et son coefficient directeur"] }
        },
        calculs: ["l'une des trois droites est celle de l'énoncé"],
        trous: { eq: "l'équation", n: "le numéro de la bonne droite", a: "a", b: "b", point: "le point donné", explic: "comment la reconnaître" },
        reponse: "{n}",
        consigne: "Réponds par le numéro de la droite (1, 2 ou 3).",
        corrige: "{explic} : c'est la droite <strong>d<sub>{n}</sub></strong>.",
        erreurs: [{ si: "la droite de pente opposée", message: "Cette droite a la bonne ordonnée à l'origine, mais pas le bon sens : vérifie le signe de a." },
                  { si: "la droite parallèle", message: "Cette droite a la bonne pente, mais elle ne coupe pas l'axe des ordonnées au bon endroit." }],
        variantes: [
          { nom: "Trois droites bien différentes", cle: "differentes", niveau: "facile", poids: 2,
            enonces: ["Parmi les droites tracées ci-dessous, laquelle a pour équation y = {eq} ?"] },
          { nom: "Droites proches (même b ou parallèles)", cle: "proches", niveau: "difficile",
            enonces: ["Parmi les droites tracées ci-dessous, laquelle a pour équation y = {eq} ?"] },
          { nom: "Un point et le coefficient directeur", cle: "point", niveau: "difficile",
            enonces: ["Parmi les droites tracées ci-dessous, laquelle passe par le point {point} et a pour coefficient directeur {a} ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const PENTES = [-3, -2, -1, -0.5, 0.5, 1, 2, 3];
        for (let essai = 0; essai < 200; essai++) {
          const bonne = { a: choix(PENTES), b: entier(-3, 3) };
          let autres;
          if (v === "proches") {
            const opp = { a: -bonne.a, b: bonne.b };
            let par; do { par = { a: bonne.a, b: entier(-3, 3) }; } while (par.b === bonne.b);
            autres = [opp, par];
          } else {
            autres = [];
            while (autres.length < 2) {
              const d = { a: choix(PENTES), b: entier(-3, 3) };
              if ([bonne].concat(autres).some(function (e) { return e.a === d.a || e.b === d.b; })) continue;
              autres.push(d);
            }
          }
          const liste = M.melanger([bonne].concat(autres));
          const n = liste.indexOf(bonne) + 1;
          const nom = function (i) { return '<tspan font-style="italic">d</tspan><tspan font-size="9" dy="3">' + i + '</tspan>'; };
          const g = { x: [-5, 5], y: [-5, 5], droites: liste.map(function (d, i) { return { a: d.a, b: d.b, nom: nom(i + 1) }; }) };
          let px = 0;
          if (v === "point") { px = choix([-2, -1, 1, 2]); if (!Number.isInteger(bonne.a * px)) px *= 2; }
          const py = bonne.a * px + bonne.b;
          if (Math.abs(py) > 4) continue;
          const idx = function (pred) { const k = liste.findIndex(pred); return k < 0 ? null : k + 1; };
          const explic = v === "point"
            ? "On place le point (" + nombre(px) + " ; " + nombre(py) + "), puis on avance de " + (Number.isInteger(bonne.a) ? "1 : on " + (bonne.a > 0 ? "monte" : "descend") + " de " + nombre(Math.abs(bonne.a)) : "2 : on " + (bonne.a > 0 ? "monte" : "descend") + " de " + nombre(Math.abs(2 * bonne.a)))
            : "Elle coupe l'axe des ordonnées en " + nombre(bonne.b) + " et elle " + (bonne.a > 0 ? "monte" : "descend") + " de " + nombre(Math.abs(bonne.a)) + " quand x augmente de 1";
          return fabriquer(t.V, opts, { eq: poly([bonne.b, bonne.a, 0]), n: String(n), a: nombre(bonne.a), b: nombre(bonne.b), point: "(" + nombre(px) + " ; " + nombre(py) + ")", explic: explic },
            { graphique: g, type: "nombre", reponse: n,
              erreurs: [idx(function (d) { return d.a === -bonne.a && d.b === bonne.b; }), idx(function (d) { return d.a === bonne.a && d.b !== bonne.b; })] });
        }
      }
    }
  ];
})();
