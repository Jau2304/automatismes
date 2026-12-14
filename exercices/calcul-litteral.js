"use strict";

/* ============================================================
   THÈME : CALCUL LITTÉRAL
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_CALCUL_LITTERAL = (function () {
  const { entier, choix, nombre, pgcd, arrondi, cap, melanger } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, termes, poly, fonctionPoly, affine, nz, etapes, phraseEtape, premierDegre, valeurX } = OUTILS;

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
          { nom: "Termes en x et nombres", cle: "facile", poids: 4,
            astuces: { selon: "les coefficients", carte: [
              { cle: "un", quand: "un terme s'écrit x ou −x", texte: "x, c'est 1x." },
              { cle: "autre", quand: "sinon", texte: null }] },
            erreurs: [] },
          { nom: "Avec des termes en x²", cle: "difficile",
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
          { nom: "k(ax + b)", cle: "simple", poids: 8,
            corrige: "{k} × {ax} + {k} × {bRel} = <strong>{res}</strong>.",
            astuces: { selon: "le signe de b", carte: [
              { cle: "signes", quand: "b < 0", texte: "Règle des signes : {k} × {bRel} = {kb}." },
              { cle: "autre", quand: "b > 0", texte: null }] },
            erreurs: [{ si: "kax + b (b oublié)", message: "Le facteur {k} multiplie tous les termes de la parenthèse, y compris {b}." },
                      { si: "erreur de signe sur k × b", message: "Attention au signe : {kRel} × {bRel} = {kb}." }] },
          { nom: "x(ax + b)", cle: "x", poids: 4,
            corrige: "x × {ax} + x × {bRel} = <strong>{res}</strong>.",
            astuce: "x × x = x².",
            erreurs: [{ si: "ax + b (x oublié)", message: "x × x = x² : il faut multiplier chaque terme par x." }] },
          { nom: "−k(ax + b)", cle: "neg",
            corrige: "{kRel} × {ax} + {kRel} × {bRel} = <strong>{res}</strong>.",
            astuce: "Règle des signes : {kRel} × {bRel} = {kb}.",
            erreurs: [{ si: "kax + b (b oublié)", message: "Le facteur {k} multiplie tous les termes de la parenthèse, y compris {b}." },
                      { si: "erreur de signe sur k × b", message: "Attention au signe : {kRel} × {bRel} = {kb}." }] },
          { nom: "Double distributivité", cle: "double", poids: 2,
            corrige: "{ax} × x + {ax} × {qRel} + {pRel} × x + {pRel} × {qRel} = {quatre} = <strong>{res}</strong>.",
            astuce: "Chaque terme de la première parenthèse multiplie chaque terme de la seconde : 4 produits, puis on réduit.",
            erreurs: [{ si: "ax² + pq (produits croisés oubliés)", message: "Il manque les deux produits « croisés » : {ax} × {qRel} et {pRel} × x." }] },
          { nom: "Identités remarquables", cle: "ir", poids: 10,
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
          { nom: "Facteur numérique : kax + kb", cle: "k", poids: 6,
            enonces: ["Factoriser : {expr}."],
            corrige: "Facteur commun : {k} (car {t1} = {k} × {ax} et {t2abs} = {k} × {babs}). Donc {expr} = <strong>{facto}</strong>.",
            erreurs: [{ si: "k(ax + kb) (second terme non divisé)", message: "Il faut diviser chaque terme par {k}, y compris {kb}." }] },
          { nom: "Facteur x : ax² + bx", cle: "x", poids: 3,
            enonces: ["Factoriser : {expr}."],
            corrige: "Facteur commun : x (car {t1x} et {t2x}). Donc {expr} = <strong>{facto}</strong>.",
            erreurs: [] },
          { nom: "Identités remarquables", cle: "ir", poids: 8,
            enonces: ["Factoriser : {expr}."],
            corrige: "On reconnaît {formule} : {expr} = {detail} = <strong>{facto}</strong>.",
            astuce: "a² − b² = (a − b)(a + b) · a² + 2ab + b² = (a + b)² · a² − 2ab + b² = (a − b)².",
            erreurs: [{ si: "(a − b)² au lieu de (a − b)(a + b)", message: "a² − b² se factorise en (a − b)(a + b), pas en (a − b)²." },
                      { si: "signe dans la parenthèse faux", message: "Regarde le signe du double produit : il donne le signe dans la parenthèse." }] },
          { nom: "Facteur commun entre parenthèses", cle: "parenthese",
            enonces: ["Factoriser : {expr}."],
            corrige: "Le facteur commun est ({fc}) : {expr} = ({fc})[({f2}) {op} {k}] = <strong>{facto}</strong>.",
            astuce: "Le facteur commun peut être une parenthèse entière : on l'écrit une fois devant, puis on met entre crochets ce qui reste.",
            erreurs: [] },
          { nom: "Facteur kx : kax² + kbx", cle: "kx",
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
      titre: "Équation du premier degré",
      fiche: `
        <p>On peut effectuer la même opération aux deux membres d'une équation :</p>
        <ul>
          <li>ajouter ou soustraire une quantité ;</li>
          <li>multiplier ou diviser par une quantité non nulle.</li>
        </ul>
        <p><strong>Stratégie</strong> : on isole l'inconnue x dans le membre de gauche.</p>
        <div class="exemple"><strong>Exemple 1</strong> : résoudre 3x − 4 = 11.` +
          etapes([["3x − 4", "11"], phraseEtape("ajouter", "4"), ["3x", "15"], phraseEtape("diviser", "3"), ["x", "5"]]) +
          `L'ensemble des solutions est &#123;5&#125;.</div>
        <div class="exemple"><strong>Exemple 2</strong> : résoudre 5x + 2 = 2x − 7.` +
          etapes([["5x + 2", "2x − 7"], phraseEtape("soustraire", "2x"), ["3x + 2", "−7"], phraseEtape("soustraire", "2"), ["3x", "−9"], phraseEtape("diviser", "3"), ["x", "−3"]]) +
          `L'ensemble des solutions est &#123;−3&#125;.</div>
        <div class="exemple"><strong>Exemple 3, avec des fractions</strong> : on commence par multiplier les deux membres par le dénominateur (s'il y en a plusieurs, par un multiple commun) pour faire disparaître les fractions. Résoudre ` + F("3x − 1", "4") + ` = 2.` +
          etapes([[F("3x − 1", "4"), "2"], phraseEtape("multiplier", "4"), ["3x − 1", "8"], phraseEtape("ajouter", "1"), ["3x", "9"], phraseEtape("diviser", "3"), ["x", "3"]]) +
          `L'ensemble des solutions est &#123;3&#125;.</div>
        <p class="calcul"><strong>Vérifier sa solution</strong><br>
          On remplace x par la solution trouvée dans l'équation de départ : les deux membres doivent être égaux.<br>
          Exemple 2 : 5 × (−3) + 2 = −13 et 2 × (−3) − 7 = −13 ✔</p>`,
      modele: {
        valeurs: {
          a: { role: "coefficient de x à gauche", liste: ["de −10 à 10, non nul (variante 2 : sauf 1)"] },
          b: { role: "nombre à gauche", liste: ["de −19 à 19, non nul"] },
          c1: { role: "membre de droite c (variantes 1 et 3)", liste: ["de −19 à 19", "variante 1 : choisi pour que la solution soit un entier (non nul)", "variante 3 : choisi pour que la solution ne soit pas entière"] },
          s2: { role: "solution (variante 2, ax = c)", liste: ["entier de −10 à 10, non nul ; c = a × solution"] },
          cd: { role: "membre de droite cx + d (variantes 4 à 7)", liste: ["c de −10 à 10, non nul, avec a − c de −10 à 10, non nul", "d non nul, avec b − d de −19 à 19, non nul", "variantes 4 et 6 : solution entière ; variantes 5 et 7 : solution non entière"] },
          k: { role: "coefficient de x² des deux côtés (variantes 6 et 7)", liste: ["de −19 à 19, non nul, le même dans les deux membres"] },
          fractions: { role: "variantes 8 à 11 (coefficients fractionnaires)", liste: ["dénominateurs de 2 à 6, fractions irréductibles", "variante 8 : (ax + b)/q = c ; variante 9 : (a/q)x + b = c ; variante 10 : (a/q)x + b/r = c ; variante 11 : (ax + b)/q = (cx + d)/r", "solution entière"] }
        },
        calculs: ["les nombres de l'énoncé sont calculés pour que la solution soit entière ou non selon la variante"],
        sousModeles: [{ trou: "etapes", titre: "Phrases écrites entre deux lignes du calcul", carte: OUTILS.PHRASES_ETAPES }],
        trous: { gauche: "membre de gauche", droite: "membre de droite", aRel: "le nombre devant x à la fin", c: "c (variante 2 : le membre de droite)", mult: "le nombre par lequel on multiplie (variantes 8 à 11)",
                 etapes: "le calcul ligne par ligne, avec entre deux lignes l'opération faite (voir le tableau des phrases)", ens: "l'ensemble des solutions, par exemple {5}",
                 bTerme: "le nombre seul à gauche, avec son signe (+5 ou −5)", bEtape: "l'opération qui l'élimine (« on soustrait 5 aux deux membres »)", ligneB: "la ligne obtenue après cette opération",
                 cTerme: "le terme en x de droite", cEtape: "l'opération qui l'élimine", ligneC: "la ligne obtenue après cette opération" },
        reponse: "{s}",
        consigne: "Donne la solution (entier ou fraction irréductible).",
        corrige: "{etapes}L'ensemble des solutions est <strong>{ens}</strong>.",
        variantes: [
          { nom: "ax + b = c, solution entière", cle: "simple", poids: 20,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeB", si: "(c + b) ÷ a", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." },
                      { code: "multiplie", si: "(c − b) × a", message: "On divise les deux membres par {aRel}, on ne multiplie pas." },
                      { code: "oubliDivision", si: "c − b", message: "Il reste à diviser les deux membres par {aRel}." }] },
          { nom: "ax = c", cle: "ax", poids: 8,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "soustrait", si: "c − a", message: "On divise les deux membres par {aRel}, on ne soustrait pas." },
                      { code: "multiplie", si: "c × a", message: "On divise les deux membres par {aRel}, on ne multiplie pas." },
                      { code: "inverse", si: "a ÷ c", message: "On divise {c} par {aRel}, pas l'inverse." }] },
          { nom: "ax + b = c, solution fractionnaire", cle: "fraction", poids: 8,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeB", si: "(c + b) ÷ a", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." },
                      { code: "multiplie", si: "(c − b) × a", message: "On divise les deux membres par {aRel}, on ne multiplie pas." },
                      { code: "inverse", si: "a ÷ (c − b)", message: "On divise le membre de droite par {aRel}, pas l'inverse." }] },
          { nom: "ax + b = cx + d, solution entière", cle: "deux", poids: 20,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeC", si: "(d − b) ÷ (a + c)", message: "Pour éliminer {cTerme} du membre de droite, {cEtape} : on obtient {ligneC}." },
                      { code: "signeB", si: "(d + b) ÷ (a − c)", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }] },
          { nom: "ax + b = cx + d, solution fractionnaire", cle: "deux-fraction", poids: 12,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeC", si: "(d − b) ÷ (a + c)", message: "Pour éliminer {cTerme} du membre de droite, {cEtape} : on obtient {ligneC}." },
                      { code: "signeB", si: "(d + b) ÷ (a − c)", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }] },
          { nom: "kx² + ax + b = kx² + cx + d, solution entière", cle: "carre", poids: 8,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeC", si: "(d − b) ÷ (a + c)", message: "Pour éliminer {cTerme} du membre de droite, {cEtape} : on obtient {ligneC}." },
                      { code: "signeB", si: "(d + b) ÷ (a − c)", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }] },
          { nom: "kx² + ax + b = kx² + cx + d, solution fractionnaire", cle: "carre-fraction", poids: 4,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeC", si: "(d − b) ÷ (a + c)", message: "Pour éliminer {cTerme} du membre de droite, {cEtape} : on obtient {ligneC}." },
                      { code: "signeB", si: "(d + b) ÷ (a − c)", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }] },
          { nom: "(ax + b)/q = c", cle: "sur-k", poids: 6,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "oubliMultDroite", si: "le membre de droite n'est pas multiplié par q", message: "On multiplie les deux membres par {mult}, donc aussi le membre de droite." },
                      { code: "signeB", si: "erreur de signe sur b", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }] },
          { nom: "(a/q)x + b = c", cle: "coef-fraction", poids: 5,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeB", si: "erreur de signe sur b", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }] },
          { nom: "(a/q)x + b/r = c", cle: "coefs-fractions", poids: 4,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeB", si: "erreur de signe sur b", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }] },
          { nom: "(ax + b)/q = (cx + d)/r", cle: "deux-quotients", poids: 5,
            enonces: ["Résoudre : {gauche} = {droite}."],
            erreurs: [{ code: "signeC", si: "erreur de signe sur cx", message: "Pour éliminer {cTerme} du membre de droite, {cEtape} : on obtient {ligneC}." },
                      { code: "signeB", si: "erreur de signe sur b", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), r = premierDegre(t.V.cle, "=");
        const A = r.A, B = r.B, C = r.C, D = r.D, ac = r.ac, s = r.solution;
        // valeurs des erreurs reconnues (gardées seulement si elles existent et diffèrent de la réponse)
        const err = function (x) { return isFinite(x) && Math.abs(x - s) > 1e-9 ? x : null; };
        const valeurs = {
          signeB: B ? err((D + B) / ac) : null, signeC: C ? err((D - B) / (A + C)) : null,
          multiplie: err((D - B) * ac), oubliDivision: ac !== 1 ? err(D - B) : null, soustrait: err(D - A), inverse: err(ac / (D - B)),
          oubliMultDroite: r.mult ? err((D / r.mult - B) / ac) : null
        };
        return fabriquer(t.V, opts, Object.assign({}, r, {
          c: nombre(D), mult: r.mult ? nombre(r.mult) : "", s: fracTexte(r.num, r.den), ens: "&#123;" + fracHTML(r.num, r.den) + "&#125;"
        }), { type: "fraction", reponse: s, erreurs: t.V.erreurs.map(function (e) { return valeurs[e.code]; }) });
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
          { nom: "ax + y = c", cle: "ax+y", poids: 7,
            enonces: ["On a {a}x + y = {c}. Exprimer y en fonction de x."], reponse: "{c} − {a}x",
            consigne: "Écris seulement l'expression de y (sans « y = »).",
            corrige: "On soustrait {a}x des deux côtés : y = <strong>{c} − {a}x</strong>.",
            astuce: "Vérifie avec x = 1 : ton expression donne y = {y1}, et on a bien {a} × 1 + {y1} = {c}.",
            erreurs: [{ si: "c + ax", message: "Quand {a}x change de côté, il change de signe : y = {c} − {a}x." }] },
          { nom: "y − ax = c", cle: "y-ax", poids: 7,
            enonces: ["On a y − {a}x = {c}. Exprimer y en fonction de x."], reponse: "{a}x + {c}",
            consigne: "Écris seulement l'expression de y (sans « y = »).",
            corrige: "On ajoute {a}x des deux côtés : y = <strong>{a}x + {c}</strong>.",
            astuce: "Vérifie avec x = 1 : ton expression donne y = {y1}, et on a bien {y1} − {a} × 1 = {c}.",
            erreurs: [{ si: "c − ax", message: "Quand −{a}x change de côté, il devient +{a}x." }] },
          { nom: "y + c = ax", cle: "y+c", poids: 7,
            enonces: ["On a y + {c} = {a}x. Exprimer y en fonction de x."], reponse: "{a}x − {c}",
            consigne: "Écris seulement l'expression de y (sans « y = »).",
            corrige: "On soustrait {c} des deux côtés : y = <strong>{a}x − {c}</strong>.",
            astuce: "Vérifie avec x = 1 : ton expression donne y = {y1}, et on a bien {y1} + {c} = {a} × 1.",
            erreurs: [{ si: "ax + c", message: "Quand +{c} change de côté, il devient −{c}." }] },
          { nom: "x + ay = c", cle: "x+ay",
            enonces: ["On a x + {a}y = {c}. Exprimer y en fonction de x."], reponse: "({c} − x)/{a}",
            consigne: "Écris seulement l'expression de y (sans « y = »).",
            corrige: "On soustrait x des deux côtés : {a}y = {c} − x. Puis on divise par {a} : y = <strong>{fracRep}</strong>.",
            astuce: "Une écriture équivalente est acceptée, par exemple {cSurA} − x/{a}.",
            erreurs: [{ si: "c − x", message: "Il reste à diviser par {a}." },
                      { si: "(c + x) ÷ a", message: "Quand x change de côté, il change de signe." }] },
          { nom: "Prix TTC : P = 1,2 × H", cle: "ttc",
            enonces: ["Le prix TTC P d'un article est donné par P = 1,2 × H, où H est le prix hors taxes. Exprimer H en fonction de P."],
            reponse: "P/1,2", consigne: "Écris seulement l'expression de H (sans « H = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "On divise les deux côtés par 1,2 : H = <strong>{fracRep}</strong>.",
            erreurs: [{ si: "1,2 × P", message: "1,2 multiplie H : pour isoler H, on divise par 1,2." },
                      { si: "P − 1,2", message: "1,2 multiplie H : on divise par 1,2, on ne le soustrait pas." }] },
          { nom: "Recette : R = p × q", cle: "recette",
            enonces: ["La recette R d'une vente est donnée par R = p × q, où p est le prix unitaire et q la quantité vendue. Exprimer q en fonction de R et p."],
            reponse: "R/p", consigne: "Écris seulement l'expression de q (sans « q = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "On divise les deux côtés par p : q = <strong>{fracRep}</strong>.",
            erreurs: [{ si: "R × p", message: "p multiplie q : pour isoler q, on divise par p." },
                      { si: "p ÷ R", message: "C'est R divisé par p (et pas l'inverse)." }] },
          { nom: "Bénéfice : B = R − C", cle: "benefice",
            enonces: ["Le bénéfice B d'une entreprise est donné par B = R − C, où R est la recette et C le coût. Exprimer C en fonction de R et B."],
            reponse: "R − B", consigne: "Écris seulement l'expression de C (sans « C = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "On ajoute C et on soustrait B des deux côtés : C = <strong>R − B</strong>.",
            erreurs: [{ si: "B − R", message: "Attention au signe : C = R − B." },
                      { si: "R + B", message: "Attention : B passe de l'autre côté avec un signe −." }] },
          { nom: "Placement : C = P(1 + t)", cle: "taux",
            enonces: ["Un capital P placé au taux t pendant un an devient C = P(1 + t). Exprimer P en fonction de C et t."],
            reponse: "C/(1 + t)", consigne: "Écris seulement l'expression de P (sans « P = »). Utilise les touches de lettres au-dessus du clavier.",
            corrige: "P est multiplié par (1 + t) : on divise les deux côtés par (1 + t). P = <strong>{fracRep}</strong>.",
            erreurs: [{ si: "C(1 + t)", message: "On divise par (1 + t), on ne multiplie pas." },
                      { si: "C/1 + t (parenthèses oubliées)", message: "Il faut des parenthèses : C/(1 + t)." },
                      { si: "C − 1 − t", message: "(1 + t) multiplie P : on divise par (1 + t)." }] },
          { nom: "Périmètre : P = 2a + 2b", cle: "perimetre",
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

    /* ---------- 6. Équation produit nul ---------- */
    {
      id: "lit-produit-nul",
      titre: "Équation produit nul",
      fiche: `
        <p>Un produit est nul si et seulement si l'un au moins de ses facteurs est nul :</p>
        <div class="formule">A × B = 0 ⟺ A = 0 ou B = 0</div>
        <p><strong>Stratégie</strong> : on écrit que chaque facteur est nul, puis on résout chacune de ces équations du premier degré.</p>
        <div class="exemple"><strong>Exemple 1</strong> : résoudre (x − 2)(x + 5) = 0.<br>
          x − 2 = 0 ou x + 5 = 0<br>
          x = 2 ou x = −5<br>
          L'ensemble des solutions est &#123;−5 ; 2&#125;.</div>
        <div class="exemple"><strong>Exemple 2</strong> : résoudre x(3x − 4) = 0.<br>
          x = 0 ou 3x − 4 = 0<br>
          x = 0 ou 3x = 4<br>
          x = 0 ou x = ` + F(4, 3) + `<br>
          L'ensemble des solutions est &#123;0 ; ` + F(4, 3) + `&#125;.</div>
        <p class="calcul"><strong>Avec trois facteurs</strong>, même principe : chacun des trois peut être nul, donc on trouve trois solutions.</p>`,
      modele: {
        valeurs: {
          facteurs: { role: "facteurs ax + b", liste: ["a de −6 à 6, non nul ; b de −12 à 12 ; a et b sans diviseur commun", "variante 1 : a = 1 ; variante 2 : un facteur x ; variantes 3 et 4 : un ou deux facteurs avec a ≠ 1 ; variante 5 : trois facteurs"] },
          solutions: { role: "solutions", liste: ["toutes différentes (jamais deux fois le même facteur)", "entières ou fractionnaires"] }
        },
        calculs: ["les solutions sont les nombres qui annulent chaque facteur"],
        trous: { produit: "le produit de facteurs", nuls: "« facteur = 0 ou facteur = 0 »", isole: "la ligne intermédiaire « ax = −b » (si besoin)", valeurs: "« x = … ou x = … »",
                 sol: "les solutions séparées par « ; » (réponse)", ens: "l'ensemble des solutions", f: "un facteur où l'erreur se produit", fs: "la solution de ce facteur" },
        enonces: ["Résoudre : {produit} = 0."],
        reponse: "{sol}",
        consigne: "Donne les solutions séparées par « ; ».",
        corrige: "Un produit est nul si et seulement si l'un de ses facteurs est nul :<br>{nuls}<br>{isole}{valeurs}<br>L'ensemble des solutions est <strong>{ens}</strong>.",
        erreurs: [{ code: "signes", si: "les opposés des solutions", message: "Attention aux signes : {f} = 0 donne x = {fs}." },
                  { code: "division", si: "−b au lieu de −b/a", message: "Pour {f} = 0, il faut encore diviser par le nombre devant x : x = {fs}." },
                  { code: "zero", si: "la solution 0 oubliée", message: "Le facteur x est nul pour x = 0 : 0 est aussi une solution." }],
        variantes: [
          { nom: "(x − p)(x − q) = 0", cle: "produit", poids: 4 },
          { nom: "x(ax + b) = 0", cle: "x", poids: 2 },
          { nom: "(ax + b)(x + c) = 0", cle: "affine", poids: 3 },
          { nom: "(ax + b)(cx + d) = 0", cle: "deux-affines", poids: 2 },
          { nom: "Trois facteurs", cle: "trois", poids: 1 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        // un facteur : [a, b] pour ax + b
        const facteur = function (unitaire) {
          for (;;) {
            const a = unitaire ? 1 : nz(-6, 6), b = entier(-12, 12);
            if (!unitaire && (Math.abs(a) < 2 || b === 0 || pgcd(Math.abs(a), Math.abs(b)) !== 1)) continue;
            if (unitaire && b === 0) continue;
            return [a, b];
          }
        };
        let fs;
        for (;;) {
          if (v === "produit") fs = [facteur(true), facteur(true)];
          else if (v === "x") { fs = [[1, 0], choix([facteur(true), facteur(false), facteur(false)])]; if (fs[1][0] === 1) fs[1] = [-1, fs[1][1]]; }
          else if (v === "affine") fs = melanger([facteur(false), facteur(true)]);
          else if (v === "deux-affines") fs = [facteur(false), facteur(false)];
          else fs = melanger([facteur(true), facteur(true), choix([[1, 0], facteur(false)])]);
          const r = fs.map(function (f) { return -f[1] / f[0]; });
          if (r.some(function (x, i) { return r.indexOf(x) !== i; })) continue;   // facteurs différents
          break;
        }
        const texteF = function (f) { return f[0] === 1 && f[1] === 0 ? "x" : affine(f[0], f[1]); };
        const produit = fs.map(function (f) { return f[0] === 1 && f[1] === 0 ? "x" : "(" + affine(f[0], f[1]) + ")"; }).join("");
        const racines = fs.map(function (f) { return -f[1] / f[0]; });
        const tri = fs.slice().sort(function (f, g) { return -f[1] / f[0] - -g[1] / g[0]; });
        const besoinIsole = fs.some(function (f) { return f[0] !== 1; });
        // facteur où montrer l'erreur : celui qui a un a ≠ 1 s'il existe
        const fe = fs.find(function (f) { return Math.abs(f[0]) > 1; }) || fs.find(function (f) { return f[1] !== 0; });
        const vals = {
          signes: racines.map(function (x) { return -x; }),
          division: fs.some(function (f) { return Math.abs(f[0]) > 1; }) ? fs.map(function (f) { return -f[1]; }) : null,
          zero: fs.some(function (f) { return f[0] === 1 && f[1] === 0; }) ? racines.filter(function (x) { return x !== 0; }) : null
        };
        return fabriquer(t.V, opts, {
          produit: produit,
          nuls: fs.map(function (f) { return texteF(f) + " = 0"; }).join(" ou "),
          isole: besoinIsole ? fs.map(function (f) { return f[0] === 1 ? "x = " + nombre(-f[1]) : coefX(f[0]) + " = " + nombre(-f[1]); }).join(" ou ") + "<br>" : "",
          valeurs: fs.map(function (f) { return "x = " + fracHTML(-f[1], f[0]); }).join(" ou "),
          sol: tri.map(function (f) { return fracTexte(-f[1], f[0]); }).join(" ; "),
          ens: "&#123;" + tri.map(function (f) { return fracHTML(-f[1], f[0]); }).join(" ; ") + "&#125;",
          f: texteF(fe), fs: fracHTML(-fe[1], fe[0])
        }, { type: "solutions", reponse: racines, erreurs: this.modele.erreurs.map(function (e) { return vals[e.code]; }) });
      }
    }
  ];
})();
