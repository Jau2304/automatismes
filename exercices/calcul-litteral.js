"use strict";

/* ============================================================
   THÈME : CALCUL LITTÉRAL
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_CALCUL_LITTERAL = (function () {
  const { entier, choix, nombre, pgcd, arrondi, cap, melanger } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, termes, poly, fonctionPoly, affine, nz } = OUTILS;

  function coefX(a) { return a === 1 ? "x" : a === -1 ? "−x" : nombre(a) + "x"; }
  function signeNombre(b) { return b >= 0 ? " + " + b : " − " + (-b); }

  return [

    /* ---------- 1. Réduire ---------- */
    {
      id: "lit-reduire",
      titre: "Réduire une expression",
      fiche: `
        <p>Réduire, c'est regrouper les termes <strong>de même nature</strong> : les x² ensemble, les x ensemble, les nombres ensemble.</p>
        <div class="formule">5x + 3 − 2x + 7 = 3x + 10</div>
        <p class="exemple"><strong>Exemples</strong><br>
          4x² − x + 2x² + 3x = 6x² + 2x<br>
          x + 3x + x² = x² + 4x</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          x, c'est 1x : 5x − x = 4x.<br>
          Chaque terme garde le signe qui le précède.</p>
        <p class="piege"><strong>Piège</strong> : x² et x ne se regroupent pas. 2x + 3 n'est pas 5x.</p>`,
      modele: {
        valeurs: {
          facile: { role: "variante 1 : 4 termes", liste: ["deux termes en x (coefficients de −9 à 9, non nuls, le premier positif)", "deux nombres (de −9 à 9, non nuls)"] },
          difficile: { role: "variante 2 : 4 ou 5 termes", liste: ["deux termes en x² (coefficients de −6 à 6, le premier de 1 à 6)", "deux termes en x (de −9 à 9)", "un nombre, une fois sur deux"] }
        },
        calculs: ["les termes sont mélangés (le premier reste en tête)", "aucun regroupement ne donne 0"],
        trous: { expr: "l'expression à réduire", groupes: "les termes regroupés par famille, entre parenthèses", res: "l'expression réduite" },
        enonces: ["Réduire : {expr}."],
        reponse: "{res}",
        corrige: "On regroupe les termes de même nature : {groupes} = <strong>{res}</strong>.",
        format: "expression : la forme réduite est contrôlée (une expression égale mais non réduite est signalée sans être comptée fausse)",
        variantes: [
          { nom: "Termes en x et nombres", cle: "facile", niveau: "facile",
            astuces: { selon: "les coefficients", carte: [
              { cle: "un", quand: "un terme s'écrit x ou −x", texte: "x, c'est 1x." },
              { cle: "autre", quand: "sinon", texte: null }] },
            erreurs: [] },
          { nom: "Avec des termes en x²", cle: "difficile", niveau: "difficile",
            astuce: "x² et x sont deux « familles » différentes : on ne regroupe qu'à l'intérieur d'une même famille.",
            erreurs: [{ si: "x² et x regroupés ensemble", message: "On ne regroupe pas x² avec x : ce ne sont pas des termes de même nature." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), dif = t.V.cle === "difficile";
        let liste;
        if (!dif) liste = [[nz(1, 9), 1], [nz(-9, 9), 0], [nz(-9, 9), 1], [nz(-9, 9), 0]];
        else {
          liste = [[nz(1, 6), 2], [nz(-9, 9), 1], [nz(-6, 6), 2], [nz(-9, 9), 1]];
          if (Math.random() < 0.5) liste.push([nz(-9, 9), 0]);
        }
        if (liste[0][0] + liste[2][0] === 0) liste[2][0] += 1;
        if (liste[1][0] + liste[3][0] === 0) liste[3][0] += 1;
        liste = [liste[0]].concat(melanger(liste.slice(1)));
        const c = [0, 0, 0];
        liste.forEach(function (x) { c[x[1]] += x[0]; });
        const groupes = [2, 1, 0].filter(function (d) { return liste.some(function (x) { return x[1] === d; }); }).map(function (d) {
          const tt = liste.filter(function (x) { return x[1] === d; });
          return tt.length > 1 ? "(" + termes(tt) + ")" : termes(tt);
        });
        const un = liste.some(function (x) { return Math.abs(x[0]) === 1 && x[1] > 0; });
        return fabriquer(t.V, opts, { expr: termes(liste), groupes: groupes.join(" + "), res: poly(c) }, {
          type: "expression", forme: "reduite", reponseFonction: fonctionPoly(c),
          astuce: { cle: un ? "un" : "autre" },
          erreurs: dif ? [fonctionPoly([c[0], c[1] + c[2], 0])] : []
        });
      }
    },

    /* ---------- 2. Développer ---------- */
    {
      id: "lit-developper",
      titre: "Développer (simple et double distributivité)",
      fiche: `
        <p><strong>Simple distributivité</strong> : le facteur multiplie chaque terme de la parenthèse.</p>
        <div class="formule">k(a + b) = ka + kb</div>
        <p><strong>Double distributivité</strong> : chaque terme de la 1<sup>re</sup> parenthèse multiplie chaque terme de la 2<sup>e</sup>.</p>
        <div class="formule">(a + b)(c + d) = ac + ad + bc + bd</div>
        <p class="exemple"><strong>Exemples</strong><br>
          3(5x + 1) = 15x + 3<br>
          −2(3x − 4) = −6x + 8<br>
          (x − 3)(x + 2) = x² + 2x − 3x − 6 = x² − x − 6</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Fais attention aux signes à chaque produit : (−2) × (−4) = +8.<br>
          Pour une double distributivité, il y a 4 produits, puis on réduit.</p>
        <p class="piege"><strong>Piège</strong> : 3(5x + 1) n'est pas 15x + 1 : le 3 multiplie aussi le 1.</p>`,
      modele: {
        valeurs: {
          ir: { role: "identités remarquables (variante 5)", liste: ["(ax + b)², (ax − b)² ou (ax + b)(ax − b)", "a = 1 (3 fois sur 5), 2 ou 3", "b de 1 à 9 (de 1 à 5 si a ≠ 1)"] },
          simple: { role: "k(ax + b) (variantes 1 et 3)", liste: ["k de 2 à 9 (variante 1) ou de −9 à −2 (variante 3)", "a de 1 à 6", "b de −9 à 9, non nul"] },
          x: { role: "x(ax + b) (variante 2)", liste: ["a de 1 à 5", "b de −9 à 9, non nul"] },
          double: { role: "(ax + p)(x + q) (variante 4)", liste: ["a = 1 (deux fois sur trois) ou 2", "p et q de −6 à 6, non nuls"] }
        },
        calculs: ["le résultat développé et réduit est calculé"],
        trous: { expr: "l'expression à développer", res: "l'expression développée réduite", k: "le facteur k", kRel: "k entre parenthèses s'il est négatif",
                 ax: "le terme ax", b: "b", bRel: "b entre parenthèses s'il est négatif", kb: "k × b", pRel: "p entre parenthèses", qRel: "q entre parenthèses",
                 quatre: "les quatre produits écrits à la suite", formule: "l'identité remarquable utilisée", detail: "le développement par la formule",
                 A: "le terme a de la formule (x, 2x…)", B: "le terme b de la formule", b2: "b²" },
        enonces: ["Développer et réduire : {expr}."],
        reponse: "{res}",
        format: "expression : la forme développée réduite est contrôlée",
        variantes: [
          { nom: "k(ax + b)", cle: "simple", niveau: "facile", poids: 2,
            corrige: "{k} × {ax} + {k} × {bRel} = <strong>{res}</strong>.",
            astuces: { selon: "le signe de b", carte: [
              { cle: "signes", quand: "b < 0", texte: "Règle des signes : {k} × {bRel} = {kb}." },
              { cle: "autre", quand: "b > 0", texte: null }] },
            erreurs: [{ si: "kax + b (b oublié)", message: "Le facteur {k} multiplie tous les termes de la parenthèse, y compris {b}." },
                      { si: "erreur de signe sur k × b", message: "Attention au signe : {kRel} × {bRel} = {kb}." }] },
          { nom: "x(ax + b)", cle: "x", niveau: "facile",
            corrige: "x × {ax} + x × {bRel} = <strong>{res}</strong>.",
            astuce: "x × x = x².",
            erreurs: [{ si: "ax + b (x oublié)", message: "x × x = x² : il faut multiplier chaque terme par x." }] },
          { nom: "−k(ax + b)", cle: "neg", niveau: "difficile",
            corrige: "{kRel} × {ax} + {kRel} × {bRel} = <strong>{res}</strong>.",
            astuce: "Règle des signes : {kRel} × {bRel} = {kb}.",
            erreurs: [{ si: "kax + b (b oublié)", message: "Le facteur {k} multiplie tous les termes de la parenthèse, y compris {b}." },
                      { si: "erreur de signe sur k × b", message: "Attention au signe : {kRel} × {bRel} = {kb}." }] },
          { nom: "Double distributivité", cle: "double", niveau: "difficile", poids: 2,
            corrige: "{ax} × x + {ax} × {qRel} + {pRel} × x + {pRel} × {qRel} = {quatre} = <strong>{res}</strong>.",
            astuce: "Chaque terme de la première parenthèse multiplie chaque terme de la seconde : 4 produits, puis on réduit.",
            erreurs: [{ si: "ax² + pq (produits croisés oubliés)", message: "Il manque les deux produits « croisés » : {ax} × {qRel} et {pRel} × x." }] },
          { nom: "Identités remarquables", cle: "ir", poids: 2,
            corrige: "On utilise {formule} : {expr} = {detail} = <strong>{res}</strong>.",
            astuce: "(a + b)² = a² + 2ab + b² · (a − b)² = a² − 2ab + b² · (a + b)(a − b) = a² − b².",
            erreurs: [{ si: "a² + b² ou a² − b² (double produit oublié)", message: "Il manque le double produit 2 × {A} × {B} : un carré de somme n'est pas la somme des carrés." },
                      { si: "signe du dernier terme faux", message: "Attention au signe : {B}² = {b2}, toujours positif ; dans (a + b)(a − b) il devient − {b2}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "simple" || cle === "neg") {
          const k = cle === "simple" ? entier(2, 9) : -entier(2, 9), a = entier(1, 6), b = nz(-9, 9), c = [k * b, k * a, 0];
          return fabriquer(t.V, opts, { expr: (k < 0 ? "−" + (-k) : k) + "(" + affine(a, b) + ")", res: poly(c), k: nombre(k), kRel: rel(k),
              ax: coefX(a), b: nombre(b), bRel: rel(b), kb: nombre(k * b) }, {
            type: "expression", forme: "developpee", reponseFonction: fonctionPoly(c),
            astuce: { cle: b < 0 ? "signes" : "autre" },
            erreurs: [fonctionPoly([b, k * a, 0]), fonctionPoly([-k * b, k * a, 0])]
          });
        }
        if (cle === "x") {
          const a = entier(1, 5), b = nz(-9, 9), c = [0, b, a];
          return fabriquer(t.V, opts, { expr: "x(" + affine(a, b) + ")", res: poly(c), ax: coefX(a), bRel: rel(b) }, {
            type: "expression", forme: "developpee", reponseFonction: fonctionPoly(c), erreurs: [fonctionPoly([b, a, 0])]
          });
        }
        if (cle === "ir") {
          const a = choix([1, 1, 1, 2, 3]), b = a === 1 ? entier(1, 9) : entier(1, 5), forme = choix(["plus", "moins", "diff"]);
          const A = a === 1 ? "x" : a + "x", A2 = a === 1 ? "x²" : "(" + a + "x)²";
          let expr, c, detail, formule, err1, err2;
          if (forme === "diff") {
            expr = "(" + affine(a, b) + ")(" + affine(a, -b) + ")"; c = [-b * b, 0, a * a];
            detail = A2 + " − " + b + "²"; formule = "(a + b)(a − b) = a² − b²";
            err1 = null; err2 = fonctionPoly([b * b, 0, a * a]);
          } else {
            const s = forme === "plus" ? 1 : -1;
            expr = "(" + affine(a, s * b) + ")²"; c = [b * b, 2 * a * b * s, a * a];
            detail = A2 + (s > 0 ? " + " : " − ") + "2 × " + A + " × " + b + " + " + b + "²";
            formule = s > 0 ? "(a + b)² = a² + 2ab + b²" : "(a − b)² = a² − 2ab + b²";
            err1 = fonctionPoly([b * b, 0, a * a]); err2 = fonctionPoly([-b * b, 2 * a * b * s, a * a]);
          }
          return fabriquer(t.V, opts, { expr: expr, res: poly(c), formule: formule, detail: detail, A: A, B: String(b), b2: String(b * b) },
            { type: "expression", forme: "developpee", reponseFonction: fonctionPoly(c), erreurs: [err1, err2] });
        }
        const a = choix([1, 1, 2]), p = nz(-6, 6), q = nz(-6, 6), c = [p * q, a * q + p, a];
        return fabriquer(t.V, opts, { expr: "(" + affine(a, p) + ")(" + affine(1, q) + ")", res: poly(c), ax: coefX(a), pRel: rel(p), qRel: rel(q),
            quatre: termes([[a, 2], [a * q, 1], [p, 1], [p * q, 0]]) }, {
          type: "expression", forme: "developpee", reponseFonction: fonctionPoly(c), erreurs: [fonctionPoly([p * q, 0, a])]
        });
      }
    },

    /* ---------- 3. Factoriser ---------- */
    {
      id: "lit-factoriser",
      titre: "Factoriser par un facteur commun",
      fiche: `
        <p>Factoriser, c'est transformer une somme en produit, en mettant en évidence un <strong>facteur commun</strong> :</p>
        <div class="formule">ka + kb = k(a + b)</div>
        <p class="exemple"><strong>Exemples</strong><br>
          6x + 9 = 3 × 2x + 3 × 3 = 3(2x + 3)<br>
          x² − 5x = x × x − 5 × x = x(x − 5)<br>
          4x² + 6x = 2x × 2x + 2x × 3 = 2x(2x + 3)</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Cherche le plus grand nombre qui divise tous les coefficients, et x s'il est dans tous les termes.<br>
          Vérifie en redéveloppant.</p>
        <p class="piege"><strong>Piège</strong> : on divise <strong>chaque</strong> terme par le facteur commun.</p>`,
      modele: {
        valeurs: {
          k: { role: "facteur commun numérique", liste: ["k de 2 à 7"] },
          ir: { role: "identités remarquables (variante 3)", liste: ["a²x² − b² (2 fois sur 4), a²x² + 2abx + b², a²x² − 2abx + b²", "a = 1 (3 fois sur 5), 2 ou 3 ; b de 1 à 9 (1 à 5 si a ≠ 1), a et b sans diviseur commun"] },
          parenthese: { role: "facteur commun entre parenthèses (variante 4)", liste: ["(x + p)(x + q) + k(x + p), p, q, k de −6 à 6 non nuls, q + k ≠ 0"] },
          parenthese: { role: "ax + b dans la parenthèse", liste: ["a de 1 à 5", "b de −9 à 9, non nul", "a et b sans diviseur commun (pour que le facteur soit le plus grand)"] }
        },
        calculs: ["l'expression de l'énoncé est le développement de la forme factorisée"],
        trous: { expr: "l'expression à factoriser", facto: "la forme factorisée", k: "facteur commun", t1: "premier terme", t2: "second terme",
                 formule: "l'identité reconnue", detail: "l'expression écrite sous la forme de l'identité", fc: "le facteur commun", f2: "l'autre facteur du premier produit", op: "+ ou −",
                 ax: "ax", babs: "|b|", t2abs: "|k × b|", kb: "k × b", t1x: "le premier terme écrit (coefficient)x × x", t2x: "le second terme écrit b × x" },
        reponse: "{facto}",
        format: "expression : la forme factorisée est contrôlée ; une factorisation incomplète (on peut encore factoriser) est signalée sans être comptée fausse",
        astuce: "Vérifie en développant : {facto} = {expr}.",
        variantes: [
          { nom: "Facteur numérique : kax + kb", cle: "k", niveau: "facile", poids: 2,
            enonces: ["Factoriser : {expr}."],
            corrige: "Facteur commun : {k} (car {t1} = {k} × {ax} et {t2abs} = {k} × {babs}). Donc {expr} = <strong>{facto}</strong>.",
            erreurs: [{ si: "k(ax + kb) (second terme non divisé)", message: "Il faut diviser chaque terme par {k}, y compris {kb}." }] },
          { nom: "Facteur x : ax² + bx", cle: "x", niveau: "facile",
            enonces: ["Factoriser : {expr}."],
            corrige: "Facteur commun : x (car {t1x} et {t2x}). Donc {expr} = <strong>{facto}</strong>.",
            erreurs: [] },
          { nom: "Identités remarquables", cle: "ir", poids: 2,
            enonces: ["Factoriser : {expr}."],
            corrige: "On reconnaît {formule} : {expr} = {detail} = <strong>{facto}</strong>.",
            astuce: "a² − b² = (a − b)(a + b) · a² + 2ab + b² = (a + b)² · a² − 2ab + b² = (a − b)².",
            erreurs: [{ si: "(a − b)² au lieu de (a − b)(a + b)", message: "a² − b² se factorise en (a − b)(a + b), pas en (a − b)²." },
                      { si: "signe dans la parenthèse faux", message: "Regarde le signe du double produit : il donne le signe dans la parenthèse." }] },
          { nom: "Facteur commun entre parenthèses", cle: "parenthese", niveau: "difficile",
            enonces: ["Factoriser : {expr}."],
            corrige: "Le facteur commun est ({fc}) : {expr} = ({fc})[({f2}) {op} {k}] = <strong>{facto}</strong>.",
            astuce: "Le facteur commun peut être une parenthèse entière : on l'écrit une fois devant, puis on met entre crochets ce qui reste.",
            erreurs: [] },
          { nom: "Facteur kx : kax² + kbx", cle: "kx", niveau: "difficile",
            enonces: ["Factoriser le plus possible : {expr}."],
            corrige: "Facteur commun : {k}x (le nombre {k} et la lettre x sont dans les deux termes). Donc {expr} = <strong>{facto}</strong>.",
            erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "ir") {
          const a = choix([1, 1, 1, 2, 3]), forme = choix(["diff", "diff", "plus", "moins"]);
          let b; do { b = a === 1 ? entier(1, 9) : entier(1, 5); } while (pgcd(a, b) !== 1);
          const A = a === 1 ? "x" : a + "x", A2 = a === 1 ? "x²" : "(" + a + "x)²";
          let c, facto, formule, detail, e1, e2;
          if (forme === "diff") {
            c = [-b * b, 0, a * a]; facto = "(" + affine(a, -b) + ")(" + affine(a, b) + ")"; formule = "a² − b²"; detail = A2 + " − " + b + "²";
            e1 = fonctionPoly([b * b, -2 * a * b, a * a]); e2 = null;
          } else {
            const sg = forme === "plus" ? 1 : -1;
            c = [b * b, 2 * a * b * sg, a * a]; facto = "(" + affine(a, sg * b) + ")²";
            formule = sg > 0 ? "a² + 2ab + b²" : "a² − 2ab + b²";
            detail = A2 + (sg > 0 ? " + " : " − ") + "2 × " + A + " × " + b + " + " + b + "²";
            e1 = null; e2 = fonctionPoly([b * b, -2 * a * b * sg, a * a]);
          }
          return fabriquer(t.V, opts, { expr: poly(c), facto: facto, formule: formule, detail: detail },
            { type: "expression", forme: "factorisee", reponseFonction: fonctionPoly(c), erreurs: [e1, e2] });
        }
        if (cle === "parenthese") {
          const p = nz(-6, 6), q = nz(-6, 6), k = nz(-6, 6);
          if (q + k === 0) return this.generer(opts);
          const fc = affine(1, p), f2 = affine(1, q);
          const expr = "(" + fc + ")(" + f2 + ") " + (k > 0 ? "+ " + k : "− " + (-k)) + "(" + fc + ")";
          const c = [p * (q + k), p + q + k, 1];
          return fabriquer(t.V, opts, { expr: expr, fc: fc, f2: f2, op: k > 0 ? "+" : "−", k: String(Math.abs(k)), facto: "(" + fc + ")(" + affine(1, q + k) + ")" },
            { type: "expression", forme: "factorisee", reponseFonction: fonctionPoly(c), erreurs: [] });
        }
        let k, a, b;
        do { k = entier(2, 7); a = entier(1, 5); b = nz(-9, 9); } while (pgcd(a, b) !== 1);
        if (cle === "k") {
          const c = [k * b, k * a, 0], facto = k + "(" + affine(a, b) + ")";
          return fabriquer(t.V, opts, { expr: poly(c), facto: facto, k: String(k), t1: poly([0, k * a, 0]), ax: coefX(a),
              t2abs: nombre(Math.abs(k * b)), babs: String(Math.abs(b)), kb: nombre(k * b) },
            { type: "expression", forme: "factorisee", reponseFonction: fonctionPoly(c), erreurs: [fonctionPoly([k * k * b, k * a, 0])] });
        }
        if (cle === "x") {
          const c = [0, b, a], facto = "x(" + affine(a, b) + ")";
          return fabriquer(t.V, opts, { expr: poly(c), facto: facto, t1x: poly([0, 0, a]) + " = " + coefX(a) + " × x", t2x: poly([0, b, 0]) + " = " + nombre(b) + " × x" },
            { type: "expression", forme: "factorisee", reponseFonction: fonctionPoly(c), erreurs: [] });
        }
        const c = [0, k * b, k * a], facto = k + "x(" + affine(a, b) + ")";
        return fabriquer(t.V, opts, { expr: poly(c), facto: facto, k: String(k) },
          { type: "expression", forme: "factorisee", reponseFonction: fonctionPoly(c), erreurs: [] });
      }
    },

    /* ---------- 4. Équations du premier degré ---------- */
    {
      id: "lit-equations",
      titre: "Résoudre une équation du premier degré",
      fiche: `
        <p>On isole x en faisant la même opération des deux côtés du signe = :</p>
        <p class="exemple"><strong>Exemples</strong><br>
          3x − 4 = 11 → 3x = 11 + 4 = 15 → x = 15 ÷ 3 = 5<br>
          3x − 4 = x + 6 → 3x − x = 6 + 4 → 2x = 10 → x = 5<br>
          144/x = 9 → 9x = 144 → x = 144 ÷ 9 = 16</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Un terme qui change de côté change de signe : −4 devient +4.<br>
          On termine en divisant par le nombre devant x.<br>
          Vérifie en remplaçant x par ta solution.</p>
        <p class="piege"><strong>Piège</strong> : 3x = 15 donne x = 15 ÷ 3, pas 15 × 3 ni 15 − 3.</p>`,
      modele: {
        valeurs: {
          ax_b: { role: "ax + b = c (variantes 1 et 3)", liste: ["a de 2 à 9", "b de −15 à 15, non nul", "variante 1 : solution entière de −9 à 9", "variante 3 : c de −20 à 20 choisi pour que la solution ne soit pas entière"] },
          ax: { role: "ax = c (variante 2)", liste: ["a de 2 à 9", "solution entière de −9 à 9, non nulle"] },
          deux: { role: "ax + b = cx + d (variante 4)", liste: ["a de 2 à 9, c de 1 à 8, a ≠ c", "b de −12 à 12", "solution entière de −8 à 8"] },
          quotient: { role: "a/x = b (variante 5)", liste: ["b de 2 à 9", "solution de 2 à 12 (parfois négative)", "a = b × solution"] }
        },
        calculs: ["les nombres de l'énoncé sont calculés à partir de la solution choisie"],
        trous: { gauche: "membre de gauche", droite: "membre de droite", a: "a", b: "b", c: "c", d: "d", s: "la solution", sHTML: "la solution (fraction sur deux étages)",
                 sRel: "la solution entre parenthèses si négative", operation: "« soustrait 5 » ou « ajoute 5 »", cb: "c − b", bSigne: "« + b » ou « − |b| »", bTexte: "« +5 » ou « −5 »",
                 c2x: "le terme cx de droite", ac: "a − c", acRel: "a − c entre parenthèses", db: "d − b", bRel: "b entre parenthèses",
                 verifG: "calcul de vérification à gauche", verifD: "calcul de vérification à droite", frac: "la fraction a/x" },
        reponse: "{s}",
        variantes: [
          { nom: "ax + b = c, solution entière", cle: "simple", niveau: "facile", poids: 2,
            enonces: ["Résoudre : {gauche} = {c}."], consigne: "Donne la valeur de x (entier ou fraction irréductible).",
            corrige: "On {operation} des deux côtés : {a}x = {cb}. Puis on divise par {a} : x = {cb} ÷ {a} = <strong>{sHTML}</strong>.",
            astuce: "Vérifie : {a} × {sRel}{bSigne} = {c}.",
            erreurs: [{ si: "(c + b) ÷ a", message: "Quand {bTexte} change de côté, il change de signe." },
                      { si: "(c − b) × a", message: "On divise par {a}, on ne multiplie pas." },
                      { si: "c − b", message: "Il reste à diviser par {a}." }] },
          { nom: "ax = c", cle: "ax", niveau: "facile",
            enonces: ["Résoudre : {a}x = {c}."], consigne: "Donne la valeur de x.",
            corrige: "On divise par {a} : x = {c} ÷ {a} = <strong>{s}</strong>.",
            astuce: "Vérifie : {a} × {sRel} = {c}.",
            erreurs: [{ si: "c − a", message: "On divise par {a}, on ne soustrait pas." },
                      { si: "c × a", message: "On divise par {a}, on ne multiplie pas." }] },
          { nom: "ax + b = c, solution fractionnaire", cle: "fraction", niveau: "difficile",
            enonces: ["Résoudre : {gauche} = {c}."], consigne: "Donne la valeur de x (entier ou fraction irréductible).",
            corrige: "On {operation} des deux côtés : {a}x = {cb}. Puis on divise par {a} : x = {cb} ÷ {a} = <strong>{sHTML}</strong>.",
            erreurs: [{ si: "(c + b) ÷ a", message: "Quand {bTexte} change de côté, il change de signe." },
                      { si: "(c − b) × a", message: "On divise par {a}, on ne multiplie pas." },
                      { si: "c − b", message: "Il reste à diviser par {a}." }] },
          { nom: "ax + b = cx + d", cle: "deux", niveau: "difficile",
            enonces: ["Résoudre : {gauche} = {droite}."], consigne: "Donne la valeur de x (entier ou fraction irréductible).",
            corrige: "On regroupe les x à gauche et les nombres à droite : {a}x − {c2x} = {d} − {bRel}, soit {ac}x = {db}. Donc x = {db} ÷ {acRel} = <strong>{s}</strong>.",
            astuce: "Vérifie : à gauche {verifG}, à droite {verifD}.",
            erreurs: [{ si: "(d − b) ÷ (a + c)", message: "Quand {c2x} passe à gauche, il change de signe : {a}x − {c2x}." },
                      { si: "(d + b) ÷ (a − c)", message: "Quand {b} passe à droite, il change de signe." }] },
          { nom: "a/x = b", cle: "quotient", niveau: "difficile",
            enonces: ["Résoudre : {frac} = {b}."], consigne: "Donne la valeur de x.",
            corrige: "On multiplie les deux côtés par x : {b}x = {a}. Donc x = {a} ÷ {b} = <strong>{s}</strong>.",
            astuce: "Vérifie : {a} ÷ {sRel} = {b}.",
            erreurs: [{ si: "a × b", message: "Si {a} ÷ x = {b}, alors x = {a} ÷ {b}." },
                      { si: "b ÷ a", message: "C'est {a} ÷ {b}, pas {b} ÷ {a}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "ax") {
          const a = entier(2, 9), s = nz(-9, 9), c = a * s;
          return fabriquer(t.V, opts, { a: String(a), c: nombre(c), s: nombre(s), sRel: rel(s) }, { type: "fraction", reponse: s, erreurs: [c - a, c * a] });
        }
        if (cle === "simple" || cle === "fraction") {
          const a = entier(2, 9), b = nz(-15, 15);
          let s, c;
          if (cle === "simple") { s = nz(-9, 9); c = a * s + b; }
          else { do { c = entier(-20, 20); } while ((c - b) % a === 0); s = (c - b) / a; }
          return fabriquer(t.V, opts, {
            gauche: affine(a, b), a: String(a), c: nombre(c), cb: nombre(c - b), s: fracTexte(c - b, a), sHTML: fracHTML(c - b, a),
            sRel: Number.isInteger(s) ? rel(s) : "", operation: b > 0 ? "soustrait " + b : "ajoute " + (-b), bSigne: signeNombre(b), bTexte: b > 0 ? "+" + b : nombre(b)
          }, { type: "fraction", reponse: s, erreurs: [arrondi((c + b) / a), arrondi((c - b) * a), c - b] });
        }
        if (cle === "deux") {
          let a, c2;
          do { a = entier(2, 9); c2 = entier(1, 8); } while (a === c2);
          const s = nz(-8, 8), b = nz(-12, 12), d = (a - c2) * s + b;
          return fabriquer(t.V, opts, {
            gauche: affine(a, b), droite: affine(c2, d), a: String(a), c2x: c2 === 1 ? "x" : c2 + "x", d: nombre(d), bRel: rel(b), b: nombre(b),
            ac: String(a - c2), acRel: rel(a - c2), db: nombre(d - b), s: nombre(s),
            verifG: a + " × " + rel(s) + signeNombre(b) + " = " + nombre(a * s + b), verifD: c2 + " × " + rel(s) + signeNombre(d) + " = " + nombre(c2 * s + d)
          }, { type: "fraction", reponse: s, erreurs: [arrondi((d - b) / (a + c2)), arrondi((d + b) / (a - c2))] });
        }
        const b = entier(2, 9), s = entier(2, 12) * choix([1, 1, -1]), a = b * s;
        return fabriquer(t.V, opts, { frac: F(nombre(a), "x"), a: nombre(a), b: String(b), s: nombre(s), sRel: rel(s) },
          { type: "fraction", reponse: s, erreurs: [a * b, arrondi(b / a)] });
      }
    },

    /* ---------- 5. Exprimer une variable en fonction d'une autre ---------- */
    {
      id: "lit-exprimer",
      titre: "Exprimer une variable en fonction d'une autre",
      fiche: `
        <p>Exprimer une lettre en fonction des autres, c'est l'<strong>isoler</strong>, comme dans une équation : on fait la même opération des deux côtés.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          3x + y = 12 → y = 12 − 3x (on soustrait 3x des deux côtés)<br>
          P = 1,2 × H → H = P ÷ 1,2 (on divise par 1,2)<br>
          C = P(1 + t) → P = C ÷ (1 + t)<br>
          B = R − C → C = R − B</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Vérifie avec une valeur simple : si x = 1 dans 3x + y = 12, alors y = 9, et 12 − 3 × 1 = 9 ✔.</p>
        <p class="piege"><strong>Piège</strong> : un terme qui change de côté change de signe ; un facteur qui change de côté devient un diviseur.</p>`,
      modele: {
        valeurs: {
          lineaire: { role: "variantes 1 à 4", liste: ["a de 2 à 6 (de 2 à 5 en variante 4)", "c de 1 à 20 (de 2 à 20 en variante 4)"] },
          formules: { role: "variantes 5 à 9", liste: ["formules fixes, sans valeur tirée au hasard"] }
        },
        calculs: ["la réponse est comparée à l'expression attendue en remplaçant les lettres par plusieurs valeurs"],
        trous: { a: "a", c: "c", y1: "valeur de y quand x = 1", cible: "la lettre à exprimer" },
        format: "expression avec les lettres de la question ; toute écriture équivalente est acceptée",
        variantes: [
          { nom: "ax + y = c", cle: "ax+y", niveau: "facile",
            enonces: ["On a {a}x + y = {c}. Exprimer y en fonction de x."], reponse: "{c} − {a}x",
            consigne: "Écris seulement l'expression de y (sans « y = »).",
            corrige: "On soustrait {a}x des deux côtés : y = <strong>{c} − {a}x</strong>.",
            astuce: "Vérifie avec x = 1 : ton expression donne y = {y1}, et on a bien {a} × 1 + {y1} = {c}.",
            erreurs: [{ si: "c + ax", message: "Quand {a}x change de côté, il change de signe : y = {c} − {a}x." }] },
          { nom: "y − ax = c", cle: "y-ax", niveau: "facile",
            enonces: ["On a y − {a}x = {c}. Exprimer y en fonction de x."], reponse: "{a}x + {c}",
            consigne: "Écris seulement l'expression de y (sans « y = »).",
            corrige: "On ajoute {a}x des deux côtés : y = <strong>{a}x + {c}</strong>.",
            astuce: "Vérifie avec x = 1 : ton expression donne y = {y1}, et on a bien {y1} − {a} × 1 = {c}.",
            erreurs: [{ si: "c − ax", message: "Quand −{a}x change de côté, il devient +{a}x." }] },
          { nom: "y + c = ax", cle: "y+c", niveau: "facile",
            enonces: ["On a y + {c} = {a}x. Exprimer y en fonction de x."], reponse: "{a}x − {c}",
            consigne: "Écris seulement l'expression de y (sans « y = »).",
            corrige: "On soustrait {c} des deux côtés : y = <strong>{a}x − {c}</strong>.",
            astuce: "Vérifie avec x = 1 : ton expression donne y = {y1}, et on a bien {y1} + {c} = {a} × 1.",
            erreurs: [{ si: "ax + c", message: "Quand +{c} change de côté, il devient −{c}." }] },
          { nom: "x + ay = c", cle: "x+ay", niveau: "difficile",
            enonces: ["On a x + {a}y = {c}. Exprimer y en fonction de x."], reponse: "({c} − x)/{a}",
            consigne: "Écris seulement l'expression de y (sans « y = »).",
            corrige: "On soustrait x des deux côtés : {a}y = {c} − x. Puis on divise par {a} : y = <strong>{fracRep}</strong>.",
            astuce: "Une écriture équivalente est acceptée, par exemple {cSurA} − x/{a}.",
            erreurs: [{ si: "c − x", message: "Il reste à diviser par {a}." },
                      { si: "(c + x) ÷ a", message: "Quand x change de côté, il change de signe." }] },
          { nom: "Prix TTC : P = 1,2 × H", cle: "ttc", niveau: "difficile",
            enonces: ["Le prix TTC P d'un article est donné par P = 1,2 × H, où H est le prix hors taxes. Exprimer H en fonction de P."],
            reponse: "P/1,2", consigne: "Écris seulement l'expression de H (sans « H = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "On divise les deux côtés par 1,2 : H = <strong>{fracRep}</strong>.",
            erreurs: [{ si: "1,2 × P", message: "1,2 multiplie H : pour isoler H, on divise par 1,2." },
                      { si: "P − 1,2", message: "1,2 multiplie H : on divise par 1,2, on ne le soustrait pas." }] },
          { nom: "Recette : R = p × q", cle: "recette", niveau: "difficile",
            enonces: ["La recette R d'une vente est donnée par R = p × q, où p est le prix unitaire et q la quantité vendue. Exprimer q en fonction de R et p."],
            reponse: "R/p", consigne: "Écris seulement l'expression de q (sans « q = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "On divise les deux côtés par p : q = <strong>{fracRep}</strong>.",
            erreurs: [{ si: "R × p", message: "p multiplie q : pour isoler q, on divise par p." },
                      { si: "p ÷ R", message: "C'est R divisé par p (et pas l'inverse)." }] },
          { nom: "Bénéfice : B = R − C", cle: "benefice", niveau: "difficile",
            enonces: ["Le bénéfice B d'une entreprise est donné par B = R − C, où R est la recette et C le coût. Exprimer C en fonction de R et B."],
            reponse: "R − B", consigne: "Écris seulement l'expression de C (sans « C = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "On ajoute C et on soustrait B des deux côtés : C = <strong>R − B</strong>.",
            erreurs: [{ si: "B − R", message: "Attention au signe : C = R − B." },
                      { si: "R + B", message: "Attention : B passe de l'autre côté avec un signe −." }] },
          { nom: "Placement : C = P(1 + t)", cle: "taux", niveau: "difficile",
            enonces: ["Un capital P placé au taux t pendant un an devient C = P(1 + t). Exprimer P en fonction de C et t."],
            reponse: "C/(1 + t)", consigne: "Écris seulement l'expression de P (sans « P = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "P est multiplié par (1 + t) : on divise les deux côtés par (1 + t). P = <strong>{fracRep}</strong>.",
            erreurs: [{ si: "C(1 + t)", message: "On divise par (1 + t), on ne multiplie pas." },
                      { si: "C/1 + t (parenthèses oubliées)", message: "Il faut des parenthèses : C/(1 + t)." },
                      { si: "C − 1 − t", message: "(1 + t) multiplie P : on divise par (1 + t)." }] },
          { nom: "Périmètre : P = 2a + 2b", cle: "perimetre", niveau: "difficile",
            enonces: ["Le périmètre d'un rectangle de côtés a et b est P = 2a + 2b. Exprimer a en fonction de P et b."],
            reponse: "(P − 2b)/2", consigne: "Écris seulement l'expression de a (sans « a = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "On soustrait 2b : 2a = P − 2b. Puis on divise par 2 : a = <strong>{fracRep}</strong>, ou encore P/2 − b.",
            erreurs: [{ si: "P − 2b", message: "Il reste à diviser par 2." },
                      { si: "P/2 − 2b", message: "Il faut diviser tout P − 2b par 2 : a = P/2 − b." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "ax+y" || cle === "y-ax" || cle === "y+c") {
          const a = entier(2, 6), c = entier(1, 20);
          const f = cle === "ax+y" ? function (e) { return c - a * e.x; } : cle === "y-ax" ? function (e) { return a * e.x + c; } : function (e) { return a * e.x - c; };
          const err = cle === "ax+y" ? function (e) { return c + a * e.x; } : cle === "y-ax" ? function (e) { return c - a * e.x; } : function (e) { return a * e.x + c; };
          return fabriquer(t.V, opts, { a: String(a), c: String(c), y1: nombre(f({ x: 1 })) },
            { type: "expression", lettres: ["x"], reponseFonction: f, erreurs: [err] });
        }
        if (cle === "x+ay") {
          const a = entier(2, 5), c = entier(2, 20);
          return fabriquer(t.V, opts, { a: String(a), c: String(c), fracRep: F(c + " − x", a), cSurA: nombre(arrondi(c / a, 4)) }, {
            type: "expression", lettres: ["x"], reponseFonction: function (e) { return (c - e.x) / a; },
            erreurs: [function (e) { return c - e.x; }, function (e) { return (c + e.x) / a; }]
          });
        }
        const FORMULES = {
          ttc: { lettres: ["P"], f: function (e) { return e.P / 1.2; }, frac: F("P", "1,2"),
                 err: [function (e) { return 1.2 * e.P; }, function (e) { return e.P - 1.2; }] },
          recette: { lettres: ["R", "p"], f: function (e) { return e.R / e.p; }, frac: F("R", "p"),
                 err: [function (e) { return e.R * e.p; }, function (e) { return e.p / e.R; }] },
          benefice: { lettres: ["R", "B"], f: function (e) { return e.R - e.B; }, frac: "",
                 err: [function (e) { return e.B - e.R; }, function (e) { return e.R + e.B; }] },
          taux: { lettres: ["C", "t"], f: function (e) { return e.C / (1 + e.t); }, frac: F("C", "1 + t"),
                 err: [function (e) { return e.C * (1 + e.t); }, function (e) { return e.C / 1 + e.t; }, function (e) { return e.C - 1 - e.t; }] },
          perimetre: { lettres: ["P", "b"], f: function (e) { return (e.P - 2 * e.b) / 2; }, frac: F("P − 2b", 2),
                 err: [function (e) { return e.P - 2 * e.b; }, function (e) { return e.P / 2 - 2 * e.b; }] }
        };
        const fo = FORMULES[cle];
        return fabriquer(t.V, opts, { fracRep: fo.frac }, { type: "expression", lettres: fo.lettres, reponseFonction: fo.f, erreurs: fo.err });
      }
    },

    /* ---------- 6. Équation produit nul et x² = a ---------- */
    {
      id: "lit-produit-nul",
      titre: "Équation produit nul et x² = a",
      fiche: `
        <p><strong>Équation produit nul</strong> : un produit est nul si et seulement si l'un de ses facteurs est nul.</p>
        <div class="formule">A × B = 0 ⟺ A = 0 ou B = 0</div>
        <p class="exemple"><strong>Exemples</strong><br>
          (x − 2)(x + 5) = 0 → x − 2 = 0 ou x + 5 = 0 → x = 2 ou x = −5<br>
          x(x − 4) = 0 → x = 0 ou x = 4</p>
        <p><strong>Équation x² = a</strong> (avec a &gt; 0) : deux solutions, √a et −√a.</p>
        <p class="exemple">x² = 16 → x = 4 ou x = −4 (car 4² = 16 et (−4)² = 16)</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Pour x − 2 = 0, cherche le nombre qui annule : 2. Pour x + 5 = 0 : −5.<br>
          Carrés à connaître : 4, 9, 16, 25, 36, 49, 64, 81, 100.</p>
        <p class="piege"><strong>Pièges</strong> : x − 2 = 0 donne x = 2 (et pas −2). Pour x² = 16, il ne faut pas oublier la solution négative.</p>`,
      modele: {
        valeurs: {
          produit: { role: "(x − p)(x − q) = 0 (variante 1)", liste: ["p et q de −9 à 9, non nuls, différents"] },
          x: { role: "x(x − p) = 0 (variante 2)", liste: ["p de −9 à 9, non nul"] },
          carre: { role: "x² = a et x² − a = 0 (variantes 3 et 4)", liste: ["a = k², k de 2 à 10"] },
          affine: { role: "(ax + b)(x + c) = 0 (variante 5)", liste: ["a = 2 ou 3", "b et c de −9 à 9, non nuls"] }
        },
        calculs: ["les solutions sont choisies d'abord, l'équation est construite à partir d'elles"],
        trous: { f1: "premier facteur", f2: "second facteur", p: "première solution", q: "seconde solution", sol: "les solutions séparées par « ; »",
                 a: "a (le carré)", k: "k (la racine)", a2: "coefficient de x", mb: "−b", s1: "solution fractionnaire", s1HTML: "la même, sur deux étages" },
        reponse: "{sol}",
        format: "solutions séparées par « ; », dans n'importe quel ordre ; une liste incomplète est signalée",
        variantes: [
          { nom: "(x − p)(x − q) = 0", cle: "produit", niveau: "facile", poids: 2,
            enonces: ["Résoudre : ({f1})({f2}) = 0."],
            corrige: "Un produit est nul si l'un de ses facteurs est nul : {f1} = 0 ou {f2} = 0, donc x = {p} ou x = {q}. Réponse : <strong>{sol}</strong>.",
            astuce: "Pour {f1} = 0, on cherche le nombre qui annule : {p}.",
            erreurs: [{ si: "les opposés des solutions", message: "Attention aux signes : {f1} = 0 donne x = {p}." }] },
          { nom: "x(x − p) = 0", cle: "x", niveau: "facile",
            enonces: ["Résoudre : x({f2}) = 0."],
            corrige: "x = 0 ou {f2} = 0, donc x = 0 ou x = {q}. Réponse : <strong>{sol}</strong>.",
            astuce: "Le premier facteur est x lui-même : x = 0 est une solution.",
            erreurs: [{ si: "0 et −p", message: "Attention au signe : {f2} = 0 donne x = {q}." },
                      { si: "p seulement", message: "x = 0 est aussi une solution (le facteur x)." }] },
          { nom: "x² = a", cle: "x2", niveau: "facile",
            enonces: ["Résoudre : x² = {a}."],
            corrige: "x = {k} ou x = −{k}, car {k}² = {a} et (−{k})² = {a}. Réponse : <strong>{sol}</strong>.",
            astuce: "On cherche les nombres dont le carré vaut {a} : il y en a deux, opposés.",
            erreurs: [{ si: "k seulement", message: "N'oublie pas la solution négative : (−{k})² = {a} aussi." },
                      { si: "a ÷ 2", message: "x² = x × x, pas 2 × x." }] },
          { nom: "x² − a = 0", cle: "x2-a", niveau: "difficile",
            enonces: ["Résoudre : x² − {a} = 0."],
            corrige: "x² − {a} = 0 ⟺ x² = {a}. x = {k} ou x = −{k}, car {k}² = {a} et (−{k})² = {a}. Réponse : <strong>{sol}</strong>.",
            astuce: "On cherche les nombres dont le carré vaut {a} : il y en a deux, opposés.",
            erreurs: [{ si: "k seulement", message: "N'oublie pas la solution négative : (−{k})² = {a} aussi." },
                      { si: "a ÷ 2", message: "x² = x × x, pas 2 × x." }] },
          { nom: "(ax + b)(x + c) = 0", cle: "affine", niveau: "difficile",
            enonces: ["Résoudre : ({f1})({f2}) = 0."],
            corrige: "{f1} = 0 ou {f2} = 0. Donc {a2}x = {mb}, soit x = {s1HTML}, ou x = {q}. Réponse : <strong>{sol}</strong>.",
            astuce: "Pour {f1} = 0 : on résout comme une équation du premier degré (on divise par {a2} à la fin).",
            erreurs: [{ si: "−b et −c (division par a oubliée)", message: "Pour {f1} = 0, il faut encore diviser par {a2}." },
                      { si: "b/a et c (erreur de signes)", message: "Attention aux signes." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        const sol = function (l) { return l.map(function (v) { return typeof v === "string" ? v : nombre(v); }).join(" ; "); };
        if (cle === "produit") {
          let p, q;
          do { p = nz(-9, 9); q = nz(-9, 9); } while (p === q);
          return fabriquer(t.V, opts, { f1: affine(1, -p), f2: affine(1, -q), p: nombre(p), q: nombre(q), sol: sol([p, q]) },
            { type: "solutions", reponse: [p, q], erreurs: [[-p, -q]] });
        }
        if (cle === "x") {
          const q = nz(-9, 9);
          return fabriquer(t.V, opts, { f2: affine(1, -q), q: nombre(q), sol: sol([0, q]) },
            { type: "solutions", reponse: [0, q], erreurs: [[0, -q], [q]] });
        }
        if (cle === "x2" || cle === "x2-a") {
          const k = entier(2, 10), a = k * k;
          return fabriquer(t.V, opts, { a: String(a), k: String(k), sol: sol([k, -k]) },
            { type: "solutions", reponse: [k, -k], erreurs: [[k], [a / 2]] });
        }
        const a = choix([2, 3]), b = nz(-9, 9), c = nz(-9, 9), s1 = fracTexte(-b, a);
        return fabriquer(t.V, opts, { f1: affine(a, b), f2: affine(1, c), a2: String(a), mb: nombre(-b), s1HTML: fracHTML(-b, a), q: nombre(-c), sol: s1 + " ; " + nombre(-c) },
          { type: "solutions", reponse: [-b / a, -c], erreurs: [[-b, -c], [b / a, c]] });
      }
    }
  ];
})();
