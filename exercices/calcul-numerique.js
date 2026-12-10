"use strict";

/* ============================================================
   THÈME : CALCUL NUMÉRIQUE
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_CALCUL_NUMERIQUE = (function () {
  const { entier, choix, nombre, pgcd, arrondi, cap, melanger } = M;
  const { tirerVariante, fabriquer, remplir, trouverAstuce, F, simplifier, fracTexte, fracHTML, rel, ppcm } = OUTILS;

  // Résultat d'un calcul de fractions : « brut » puis simplification éventuelle
  function varsResultat(n, d) {
    return { brut: F(n, d), simp: pgcd(n, d) > 1 && n !== 0 ? " = " + fracHTML(n, d) : "", res: fracTexte(n, d), resHTML: fracHTML(n, d) };
  }
  function irreductible(maxi, b) { let a; do { a = entier(1, maxi); } while (pgcd(a, b) !== 1); return a; }

  /* ----- Sous-modèles des nombres relatifs ----- */
  const EXPL_SOMME = [
    { cle: "meme", quand: "les deux nombres ont le même signe", texte: "Même signe : on additionne {ax} + {ay} = {ar} et on garde le signe {sg} : {r}." },
    { cle: "contraires", quand: "signes contraires", texte: "Signes contraires : on calcule {g} − {pt} = {dif} et on garde le signe du nombre le plus éloigné de 0 : {r}." },
    { cle: "nul", quand: "signes contraires et résultat nul", texte: "Signes contraires : on calcule {g} − {pt} = 0." }
  ];
  function explSomme(x, y) {
    const r = x + y, ax = Math.abs(x), ay = Math.abs(y);
    const cle = (x > 0) === (y > 0) ? "meme" : r === 0 ? "nul" : "contraires";
    return remplir(trouverAstuce(EXPL_SOMME, cle).texte, {
      ax: String(ax), ay: String(ay), ar: String(Math.abs(r)), sg: x > 0 ? "+" : "−", r: nombre(r),
      g: String(Math.max(ax, ay)), pt: String(Math.min(ax, ay)), dif: String(Math.max(ax, ay) - Math.min(ax, ay))
    });
  }
  const BANQUE = [
    { cle: "dette-depense", quand: "x < 0, on retire", texte: "Avec un compte en banque : tu dois {ax} € et tu dépenses {ay} € : tu dois {ar} €, soit {r}." },
    { cle: "dette-recette-dette", quand: "x < 0, on ajoute, résultat < 0", texte: "Avec un compte en banque : tu dois {ax} € et tu reçois {ay} € : tu dois encore {ar} €, soit {r}." },
    { cle: "dette-recette-zero", quand: "x < 0, on ajoute, résultat 0", texte: "Avec un compte en banque : tu dois {ax} € et tu reçois {ay} € : il te reste 0 €." },
    { cle: "dette-recette-avoir", quand: "x < 0, on ajoute, résultat > 0", texte: "Avec un compte en banque : tu dois {ax} € et tu reçois {ay} € : il te reste {ar} €, soit {r}." },
    { cle: "avoir-depense-dette", quand: "x > 0, on retire, résultat < 0", texte: "Avec un compte en banque : tu as {ax} € et tu dépenses {ay} € : tu dois {ar} €, soit {r}." },
    { cle: "avoir-depense-zero", quand: "x > 0, on retire, résultat 0", texte: "Avec un compte en banque : tu as {ax} € et tu dépenses {ay} € : il te reste 0 €." },
    { cle: "avoir-depense-avoir", quand: "x > 0, on retire, résultat > 0", texte: "Avec un compte en banque : tu as {ax} € et tu dépenses {ay} € : il te reste {ar} €, soit {r}." },
    { cle: "avoir-recette", quand: "x > 0, on ajoute", texte: "Avec un compte en banque : tu as {ax} € et tu reçois {ay} € : il te reste {ar} €, soit {r}." }
  ];
  function banque(x, y) {
    const r = x + y;
    let cle = (x < 0 ? "dette" : "avoir") + "-" + (y < 0 ? "depense" : "recette");
    if (cle === "dette-recette" || cle === "avoir-depense") cle += "-" + (r < 0 ? "dette" : r === 0 ? "zero" : "avoir");
    return { cle: cle, vars: { ax: String(Math.abs(x)), ay: String(Math.abs(y)), ar: String(Math.abs(r)), r: nombre(r) } };
  }
  const REGLE = {
    produit: { meme: "Deux nombres de même signe : le produit est positif.", contraires: "Deux nombres de signes contraires : le produit est négatif." },
    quotient: { meme: "Même signe : le quotient est positif.", contraires: "Signes contraires : le quotient est négatif." }
  };

  return [

    /* ---------- 1. Additionner, soustraire des fractions ---------- */
    {
      id: "num-fractions-somme",
      titre: "Additionner, soustraire des fractions",
      fiche: `
        <p>Pour additionner ou soustraire des fractions, on les met d'abord au <strong>même dénominateur</strong>, puis on additionne (ou soustrait) les numérateurs :</p>
        <div class="formule"><sup>a</sup>⁄<sub>d</sub> + <sup>b</sup>⁄<sub>d</sub> = <sup>a + b</sup>⁄<sub>d</sub></div>
        <p class="exemple"><strong>Exemples</strong><br>
          2/7 + 3/7 = 5/7<br>
          2/3 − 1/6 = 4/6 − 1/6 = 3/6 = 1/2<br>
          4/5 − 1/3 = 12/15 − 5/15 = 7/15</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Si un dénominateur est un multiple de l'autre, on ne transforme qu'une fraction.<br>
          Sinon, on prend le produit des dénominateurs (5 × 3 = 15).<br>
          Un entier s'écrit comme une fraction : 1 = 3/3, 2 = 6/3.</p>
        <p class="piege"><strong>Piège</strong> : on n'additionne jamais les dénominateurs. 1/2 + 1/3 n'est pas 2/5.</p>`,
      modele: {
        valeurs: {
          operation: { role: "addition ou soustraction", liste: ["+", "−"] },
          meme: { role: "dénominateur commun (variante 1)", liste: [3, 5, 7, 9, 10, 11] },
          multiple: { role: "dénominateurs (variante 2)", liste: ["b parmi 2, 3, 4, 5 et l'autre égal à 2b ou 3b"] },
          entier: { role: "entier k et dénominateur (variante 3)", liste: ["k de 1 à 3", "dénominateur 2, 3, 4 ou 5"] },
          premiers: { role: "dénominateurs distincts (variante 4)", liste: ["deux nombres différents parmi 2, 3, 4, 5, 7, aucun multiple de l'autre"] }
        },
        calculs: ["les numérateurs sont tirés pour que chaque fraction de l'énoncé soit irréductible et inférieure à 1",
                  "résultat calculé puis simplifié"],
        trous: { f1: "première fraction", f2: "seconde fraction", op: "+ ou −", k: "l'entier", D: "dénominateur commun", transfo: "les fractions mises au dénominateur commun",
                 t1: "première fraction au dénominateur commun", t2: "seconde fraction au dénominateur commun", numCalc: "la fraction avec les numérateurs additionnés",
                 kfrac: "l'entier écrit comme fraction", kfracT: "la même, en texte", b2: "dénominateur", mini: "le plus petit dénominateur", b1: "dénominateur 1",
                 verbeOp: "« additionne » ou « soustrait »", brut: "résultat avant simplification", simp: "« = résultat simplifié » si on peut simplifier",
                 res: "résultat (texte)", resHTML: "résultat (fraction sur deux étages)" },
        reponse: "{res}",
        variantes: [
          { nom: "Même dénominateur", cle: "meme", niveau: "facile",
            enonces: ["Calculer : {f1}{op}{f2}."],
            corrige: "Même dénominateur : {numCalc} = {brut}{simp}. Réponse : <strong>{resHTML}</strong>.",
            astuce: "Même dénominateur : on {verbeOp} seulement les numérateurs.",
            erreurs: [{ si: "l'opposé du résultat", message: "Attention au signe du résultat." }] },
          { nom: "Un dénominateur multiple de l'autre", cle: "multiple", niveau: "facile", poids: 2,
            enonces: ["Calculer : {f1}{op}{f2}."],
            corrige: "Dénominateur commun : {D}. {transfo}Donc {t1}{op}{t2} = {brut}{simp}. Réponse : <strong>{resHTML}</strong>.",
            astuce: "{D} est un multiple de {mini} : on ne transforme que la fraction de dénominateur {mini}.",
            erreurs: [{ si: "(a + c)/(b + d), pour une somme", message: "On n'additionne jamais les dénominateurs : on met d'abord au même dénominateur." },
                      { si: "l'opposé du résultat", message: "Attention au signe du résultat." }] },
          { nom: "Entier et fraction", cle: "entier", niveau: "facile",
            enonces: ["Calculer : {k}{op}{f2}."],
            corrige: "{k} = {kfrac}, donc {kfrac}{op}{f2} = {brut}{simp}. Réponse : <strong>{resHTML}</strong>.",
            astuce: "On écrit l'entier comme une fraction de même dénominateur : {k} = {kfracT}.",
            erreurs: [{ si: "(k ± c)/b", message: "{k} = {kfracT} : on ajoute {kfracT}, pas {k}/{b2}." },
                      { si: "l'opposé du résultat", message: "Attention au signe du résultat." }] },
          { nom: "Dénominateurs sans lien", cle: "premiers", niveau: "difficile",
            enonces: ["Calculer : {f1}{op}{f2}."],
            corrige: "Dénominateur commun : {D}. {transfo}Donc {t1}{op}{t2} = {brut}{simp}. Réponse : <strong>{resHTML}</strong>.",
            astuce: "On prend le produit des dénominateurs : {b1} × {b2} = {D}.",
            erreurs: [{ si: "(a + c)/(b + d), pour une somme", message: "On n'additionne jamais les dénominateurs : on met d'abord au même dénominateur." },
                      { si: "l'opposé du résultat", message: "Attention au signe du résultat." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        const plus = Math.random() < 0.5, op = plus ? " + " : " − ", sg = plus ? 1 : -1;
        const v = { op: op, verbeOp: plus ? "additionne" : "soustrait" };
        if (cle === "entier") {
          const k = entier(1, 3), b = choix([2, 3, 4, 5]), c = irreductible(b - 1, b), n = k * b + sg * c;
          Object.assign(v, { k: String(k), f2: F(c, b), b2: String(b), kfrac: F(k * b, b), kfracT: k * b + "/" + b }, varsResultat(n, b));
          return fabriquer(t.V, opts, v, { type: "fraction", reponse: n / b, erreurs: [arrondi((k + sg * c) / b), arrondi(-n / b)] });
        }
        let b1, b2;
        if (cle === "meme") b1 = b2 = choix(this.modele.valeurs.meme.liste);
        else if (cle === "multiple") { b1 = choix([2, 3, 4, 5]); b2 = b1 * choix([2, 3]); if (Math.random() < 0.5) { const x = b1; b1 = b2; b2 = x; } }
        else { const P = melanger([2, 3, 4, 5, 7]); b1 = P[0]; b2 = P[1]; if (b1 % b2 === 0 || b2 % b1 === 0) b2 = b1 === 3 ? 4 : 3; }
        let a, c, n, D, k1, k2;
        do {
          a = irreductible(b1 - 1, b1); c = irreductible(b2 - 1, b2);
          D = ppcm(b1, b2); k1 = D / b1; k2 = D / b2; n = a * k1 + sg * c * k2;
        } while (n === 0 || (cle === "meme" && !plus && a === c));
        Object.assign(v, {
          f1: F(a, b1), f2: F(c, b2), D: String(D), b1: String(b1), b2: String(b2), mini: String(Math.min(b1, b2)),
          numCalc: F(a + op + c, D),
          transfo: (k1 !== 1 ? F(a, b1) + " = " + F(a * k1, D) + ". " : "") + (k2 !== 1 ? F(c, b2) + " = " + F(c * k2, D) + ". " : ""),
          t1: k1 === 1 ? F(a, b1) : F(a * k1, D), t2: k2 === 1 ? F(c, b2) : F(c * k2, D)
        }, varsResultat(n, D));
        const err = cle === "meme" ? [arrondi(-n / D)] : [plus ? arrondi((a + c) / (b1 + b2)) : null, arrondi(-n / D)];
        return fabriquer(t.V, opts, v, { type: "fraction", reponse: n / D, erreurs: err });
      }
    },

    /* ---------- 2. Multiplier, diviser des fractions ---------- */
    {
      id: "num-fractions-produit",
      titre: "Multiplier, diviser des fractions",
      fiche: `
        <p><strong>Produit</strong> : on multiplie les numérateurs entre eux et les dénominateurs entre eux.</p>
        <div class="formule"><sup>a</sup>⁄<sub>b</sub> × <sup>c</sup>⁄<sub>d</sub> = <sup>a × c</sup>⁄<sub>b × d</sub></div>
        <p><strong>Quotient</strong> : diviser par une fraction, c'est multiplier par son inverse.</p>
        <div class="formule"><sup>a</sup>⁄<sub>b</sub> ÷ <sup>c</sup>⁄<sub>d</sub> = <sup>a</sup>⁄<sub>b</sub> × <sup>d</sup>⁄<sub>c</sub></div>
        <p class="exemple"><strong>Exemples</strong><br>
          2/3 × 9/4 = 18/12 = 3/2<br>
          Les 3/4 de 20 : 20 ÷ 4 = 5, puis 5 × 3 = 15<br>
          2/3 ÷ 4/9 = 2/3 × 9/4 = 18/12 = 3/2</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On simplifie avant de multiplier : dans 2/3 × 9/4, le 9 et le 3 se simplifient par 3, le 2 et le 4 par 2 : 1/1 × 3/2 = 3/2.</p>
        <p class="piege"><strong>Piège</strong> : pour diviser, on n'oublie pas d'inverser la seconde fraction.</p>`,
      modele: {
        valeurs: {
          de: { role: "fraction a/b d'un entier N (variante 1)", liste: ["b parmi 2, 3, 4, 5, 10", "a < b, fraction irréductible", "N = b × (2 à 12)"] },
          entier: { role: "k × a/b (variante 2)", liste: ["k parmi 2 à 6", "b parmi 3, 4, 5, 6, 8, 9"] },
          produit: { role: "fractions a/b et c/d (variantes 3 et 4)", liste: ["numérateurs de 2 à 6", "dénominateurs de 2 à 9", "fractions irréductibles, différentes de 1"] }
        },
        calculs: ["résultat calculé puis simplifié"],
        trous: { frac: "la fraction a/b", N: "l'entier", q: "N ÷ b", r: "résultat", a: "numérateur", b: "dénominateur", k: "l'entier k",
                 f1: "première fraction", f2: "seconde fraction", f2inv: "inverse de la seconde", c: "numérateur de la seconde", d: "dénominateur de la seconde",
                 calc: "le produit posé « (a × c)/(b × d) »", croise: "quelle simplification croisée est possible",
                 brut: "résultat avant simplification", simp: "« = résultat simplifié »", res: "résultat (texte)", resHTML: "résultat (deux étages)" },
        variantes: [
          { nom: "Fraction d'un nombre", cle: "de", niveau: "facile", poids: 2,
            enonces: ["Calculer {frac} de {N}."], reponse: "{r}",
            corrige: "{frac} de {N} = {N} ÷ {b} × {a} = {q} × {a} = <strong>{r}</strong>.",
            astuce: "On divise d'abord par le dénominateur ({N} ÷ {b} = {q}), puis on multiplie par le numérateur.",
            erreurs: [{ si: "N × b ÷ a (fraction inversée)", message: "Tu as inversé la fraction : on divise par {b} et on multiplie par {a}." }] },
          { nom: "Entier × fraction", cle: "entier", niveau: "facile",
            enonces: ["Calculer : {k} × {frac}."], reponse: "{res}",
            corrige: "{k} × {frac} = {calc} = {brut}{simp}. Réponse : <strong>{resHTML}</strong>.",
            astuce: "On multiplie seulement le numérateur par {k}.",
            erreurs: [{ si: "a/b (k oublié ou mis aussi au dénominateur)", message: "On multiplie le numérateur par {k}, mais pas le dénominateur." }] },
          { nom: "Produit de deux fractions", cle: "produit", niveau: "facile",
            enonces: ["Calculer : {f1} × {f2}."], reponse: "{res}",
            corrige: "{f1} × {f2} = {calc} = {brut}{simp}. Réponse : <strong>{resHTML}</strong>.",
            astuces: { selon: "les nombres", carte: [
              { cle: "croise", quand: "un numérateur et un dénominateur « croisés » ont un diviseur commun", texte: "On peut simplifier avant de multiplier, en croisant : {croise}." },
              { cle: "autre", quand: "sinon", texte: null }] },
            erreurs: [{ si: "(a + c)/(b + d)", message: "On multiplie numérateurs et dénominateurs, on ne les additionne pas." }] },
          { nom: "Quotient de deux fractions", cle: "quotient", niveau: "difficile",
            enonces: ["Calculer : {f1} ÷ {f2}."], reponse: "{res}",
            corrige: "Diviser par {f2}, c'est multiplier par son inverse {f2inv} : {f1} × {f2inv} = {brut}{simp}. Réponse : <strong>{resHTML}</strong>.",
            astuce: "L'inverse de {c}/{d} est {d}/{c} : on retourne la fraction.",
            erreurs: [{ si: "(a × c)/(b × d) (sans inverser)", message: "Pour diviser par une fraction, on multiplie par son inverse (on la retourne)." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (cle === "de") {
          const b = choix([2, 3, 4, 5, 10]), N = b * entier(2, 12), a = irreductible(b - 1, b), q = N / b, r = q * a;
          return fabriquer(t.V, opts, { frac: F(a, b), N: String(N), a: String(a), b: String(b), q: String(q), r: nombre(r) },
            { type: "nombre", reponse: r, erreurs: [arrondi(N * b / a)] });
        }
        if (cle === "entier") {
          const b = choix([3, 4, 5, 6, 8, 9]), k = choix([2, 3, 4, 5, 6]), a = irreductible(b - 1, b), n = k * a;
          return fabriquer(t.V, opts, Object.assign({ k: String(k), frac: F(a, b), calc: F(k + " × " + a, b) }, varsResultat(n, b)),
            { type: "fraction", reponse: n / b, erreurs: [arrondi(a / b)] });
        }
        const P = [2, 3, 4, 5, 6, 7, 8, 9];
        let a, b, c, d;
        do { a = choix(P.slice(0, 5)); b = choix(P); } while (pgcd(a, b) !== 1 || a === b);
        do { c = choix(P.slice(0, 5)); d = choix(P); } while (pgcd(c, d) !== 1 || c === d);
        if (cle === "produit") {
          const n = a * c, den = b * d;
          const croise = pgcd(a, d) > 1 ? a + " et " + d + " se simplifient par " + pgcd(a, d) : pgcd(c, b) > 1 ? c + " et " + b + " se simplifient par " + pgcd(c, b) : "";
          return fabriquer(t.V, opts, Object.assign({ f1: F(a, b), f2: F(c, d), calc: F(a + " × " + c, b + " × " + d), croise: croise }, varsResultat(n, den)),
            { type: "fraction", reponse: n / den, astuce: { cle: croise ? "croise" : "autre" }, erreurs: [arrondi((a + c) / (b + d))] });
        }
        const n = a * d, den = b * c;
        return fabriquer(t.V, opts, Object.assign({ f1: F(a, b), f2: F(c, d), f2inv: F(d, c), c: String(c), d: String(d) }, varsResultat(n, den)),
          { type: "fraction", reponse: n / den, erreurs: [arrondi(a * c / (b * d))] });
      }
    },

    /* ---------- 3. Puissances de 10 ---------- */
    {
      id: "num-puissances-10",
      titre: "Puissances de 10",
      fiche: `
        <p>Règles de calcul (n et p entiers relatifs) :</p>
        <div class="formule">10<sup>n</sup> × 10<sup>p</sup> = 10<sup>n+p</sup> &nbsp; · &nbsp; <sup>10<sup>n</sup></sup>⁄<sub>10<sup>p</sup></sub> = 10<sup>n−p</sup> &nbsp; · &nbsp; (10<sup>n</sup>)<sup>p</sup> = 10<sup>n×p</sup></div>
        <p>Exposant négatif : 10<sup>−n</sup> = <sup>1</sup>⁄<sub>10<sup>n</sup></sub> = 0,0…01 (le 1 est au n<sup>e</sup> rang après la virgule).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          10<sup>5</sup> × 10<sup>3</sup> = 10<sup>8</sup> · 10<sup>6</sup> ÷ 10<sup>2</sup> = 10<sup>4</sup><br>
          10<sup>−3</sup> = 0,001 · 0,0001 = 10<sup>−4</sup><br>
          10<sup>5</sup> × 10<sup>−8</sup> = 10<sup>−3</sup></p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Pour 0,001, on compte les rangs après la virgule jusqu'au 1 : 3 rangs → 10<sup>−3</sup>.</p>
        <p class="piege"><strong>Piège</strong> : pour un produit, on additionne les exposants (on ne les multiplie pas).</p>`,
      modele: {
        valeurs: {
          produit: { role: "exposants a et b (variante 1)", liste: ["faciles : a et b de 1 à 9", "difficiles : a de −8 à 9, b de −9 à −1"] },
          quotient: { role: "exposants a et b (variante 2)", liste: ["faciles : b de 1 à 6, a = b + (1 à 6)", "difficiles : a de −5 à 4, b de −6 à −1 ou de 2 à 7"] },
          puissance: { role: "(10^a)^b (variante 3)", liste: ["a parmi 2, 3, 4, −2, −3", "b parmi 2, 3"] },
          k: { role: "rang du 1 après la virgule (variantes 4 et 5)", liste: [1, 2, 3, 4] }
        },
        calculs: ["n = a + b, a − b ou a × b selon la règle"],
        trous: { A: "10^a", B: "10^b", a: "exposant a", b: "exposant b", bRel: "b, entre parenthèses s'il est négatif", bAbs: "valeur de b sans signe",
                 frac: "10^a sur 10^b", n: "exposant cherché", developpe: "le produit écrit en entier", k: "rang", dec: "écriture décimale",
                 fracK: "1 sur 10^k", rangs: "« rang » ou « rangs »" },
        reponse: "{n}",
        variantes: [
          { nom: "Produit", cle: "produit",
            enonces: ["{A} × {B} = 10<sup>n</sup>. Quelle est la valeur de n ?"],
            corrige: "On additionne les exposants : {a} + {bRel} = <strong>{n}</strong>.",
            astuces: { selon: "le signe de b", carte: [
              { cle: "negatif", quand: "b < 0", texte: "Ajouter {bRel}, c'est soustraire {bAbs} : {a} − {bAbs} = {n}." },
              { cle: "autre", quand: "b > 0", texte: null }] },
            erreurs: [{ si: "a × b", message: "Pour un produit, on additionne les exposants (on ne les multiplie pas)." }] },
          { nom: "Quotient", cle: "quotient",
            enonces: ["{frac} = 10<sup>n</sup>. Quelle est la valeur de n ?"],
            corrige: "On soustrait les exposants : {a} − {bRel} = <strong>{n}</strong>.",
            astuces: { selon: "le signe de b", carte: [
              { cle: "negatif", quand: "b < 0", texte: "Soustraire {bRel}, c'est ajouter {bAbs}." },
              { cle: "autre", quand: "b > 0", texte: null }] },
            erreurs: [{ si: "a + b", message: "Pour un quotient, on soustrait les exposants (exposant du haut − exposant du bas)." },
                      { si: "b − a", message: "C'est l'exposant du haut moins l'exposant du bas." }] },
          { nom: "Puissance de puissance", cle: "puissance", niveau: "difficile",
            enonces: ["({A})<sup>{b}</sup> = 10<sup>n</sup>. Quelle est la valeur de n ?"],
            corrige: "Pour une puissance de puissance, on multiplie les exposants : {a} × {b} = <strong>{n}</strong>.",
            astuce: "({A})<sup>{b}</sup> = {developpe}.",
            erreurs: [{ si: "a + b", message: "Pour une puissance de puissance, on multiplie les exposants." }] },
          { nom: "Vers l'écriture décimale", cle: "vers-decimal", niveau: "facile",
            enonces: ["Donner l'écriture décimale de 10<sup>−{k}</sup>."], reponse: "{dec}",
            corrige: "10<sup>−{k}</sup> = {fracK} = <strong>{dec}</strong> (le 1 est au rang {k} après la virgule).",
            erreurs: [{ si: "un zéro de trop", message: "Il y a un zéro de trop : le 1 doit être au rang {k} après la virgule." },
                      { si: "un zéro de moins", message: "Il manque un zéro : le 1 doit être au rang {k} après la virgule." },
                      { si: "10^k", message: "L'exposant est négatif : le résultat est plus petit que 1." }] },
          { nom: "Depuis l'écriture décimale", cle: "depuis-decimal", niveau: "facile",
            enonces: ["{dec} = 10<sup>n</sup>. Quelle est la valeur de n ?"],
            corrige: "{dec} = {fracK} = 10<sup>−{k}</sup>, donc n = <strong>{n}</strong>.",
            astuce: "On compte les rangs après la virgule jusqu'au 1 : {k} {rangs} → n = {n}.",
            erreurs: [{ si: "k (sans le signe −)", message: "Le nombre est plus petit que 1 : l'exposant est négatif." },
                      { si: "−(k + 1)", message: "On compte les rangs après la virgule jusqu'au 1 compris : {k}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        const sup = function (n) { return "10<sup>" + nombre(n) + "</sup>"; };
        const base = function (a, b, n) { return { A: sup(a), B: sup(b), a: nombre(a), b: nombre(b), bRel: rel(b), bAbs: String(Math.abs(b)), n: nombre(n) }; };
        if (cle === "produit") {
          const a = t.difficile ? (entier(-8, 9) || 2) : entier(1, 9), b = t.difficile ? -entier(1, 9) : entier(1, 9);
          return fabriquer(t.V, opts, base(a, b, a + b), { type: "nombre", reponse: a + b, astuce: { cle: b < 0 ? "negatif" : "autre" }, erreurs: [a * b] });
        }
        if (cle === "quotient") {
          let a, b;
          if (!t.difficile) { b = entier(1, 6); a = b + entier(1, 6); }
          else { a = entier(-5, 4); b = choix([entier(-6, -1), entier(2, 7)]); }
          return fabriquer(t.V, opts, Object.assign(base(a, b, a - b), { frac: F(sup(a), sup(b)) }),
            { type: "nombre", reponse: a - b, astuce: { cle: b < 0 ? "negatif" : "autre" }, erreurs: [a + b, b - a] });
        }
        if (cle === "puissance") {
          const a = choix([2, 3, 4, -2, -3]), b = choix([2, 3]);
          return fabriquer(t.V, opts, Object.assign(base(a, b, a * b), { b: String(b), developpe: Array(b).fill(sup(a)).join(" × ") }),
            { type: "nombre", reponse: a * b, erreurs: [a + b] });
        }
        const k = entier(1, 4), dec = arrondi(Math.pow(10, -k));
        const v = { k: String(k), dec: nombre(dec), fracK: F(1, sup(k)), n: nombre(-k), rangs: k > 1 ? "rangs" : "rang" };
        if (cle === "vers-decimal") return fabriquer(t.V, opts, v, { type: "nombre", forme: "decimal", reponse: dec,
          erreurs: [arrondi(Math.pow(10, -k - 1)), arrondi(Math.pow(10, -k + 1)), Math.pow(10, k)] });
        return fabriquer(t.V, opts, v, { type: "nombre", reponse: -k, erreurs: [k, -(k + 1)] });
      }
    },

    /* ---------- 4. Calculer avec des nombres relatifs ---------- */
    {
      id: "num-relatifs",
      titre: "Calculer avec des nombres relatifs",
      fiche: `
        <p><strong>Addition</strong><br>
          Même signe : on additionne les distances à 0 et on garde le signe. −3 + (−5) = −8<br>
          Signes contraires : on soustrait les distances à 0 et on garde le signe du nombre le plus éloigné de 0. −8 + 5 = −3</p>
        <p><strong>Soustraction</strong> : soustraire un nombre, c'est ajouter son opposé.</p>
        <div class="formule">−2 − (−7) = −2 + 7 = 5</div>
        <p><strong>Multiplication et division</strong> : règle des signes.</p>
        <div class="formule">(−) × (−) = (+) &nbsp; · &nbsp; (−) × (+) = (−)</div>
        <p><strong>Priorités</strong> : puissances, puis × et ÷, puis + et −. 5 − 2 × (−3) = 5 − (−6) = 11</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Pense à un compte en banque : −8 + 5, tu dois 8 € et tu en reçois 5 → tu dois encore 3 € : −3.</p>
        <p class="piege"><strong>Piège</strong> : −3² = −9 (le carré ne porte que sur 3), mais (−3)² = 9.</p>`,
      modele: {
        valeurs: {
          sommes: { role: "variantes 1 à 4", liste: ["x : entier de −15 à 15, non nul", "y : entier de 1 à 15"] },
          produits: { role: "variantes 5 et 6", liste: ["a et b : entiers de 2 à 9, avec un signe au hasard"] },
          priorites: { role: "variantes 7 à 10", liste: ["a : entier de −9 à 12, non nul", "b : de 2 à 6", "c : de −6 à −2", "division : d de 2 à 5, quotient de −6 à −2, e de 1 à 9"] },
          puissances: { role: "variantes 11 à 14", liste: ["n : de 2 à 6", "cube : k = 2 ou 3", "a − n² : a de 1 à 10"] }
        },
        calculs: ["résultat calculé directement"],
        sousModeles: [
          { trou: "explSomme", titre: "Explication d'une somme de deux relatifs", carte: EXPL_SOMME },
          { trou: "regle", titre: "Règle des signes (produit / quotient)", carte: [
            { cle: "produit-meme", quand: "produit, même signe", texte: REGLE.produit.meme },
            { cle: "produit-contraires", quand: "produit, signes contraires", texte: REGLE.produit.contraires },
            { cle: "quotient-meme", quand: "quotient, même signe", texte: REGLE.quotient.meme },
            { cle: "quotient-contraires", quand: "quotient, signes contraires", texte: REGLE.quotient.contraires }] }
        ],
        trous: { x: "premier nombre", y: "second nombre (sans signe)", yNeg: "−y", r: "résultat", explSomme: "explication de la somme (voir le tableau « Explication d'une somme »)",
                 regle: "règle des signes (voir le tableau)", regleCourte: "« (−) × (−) = (+) » ou « (−) × (+) = (−) »",
                 aRel: "a entre parenthèses s'il est négatif", bRel: "idem pour b", cRel: "idem pour c", aAbs: "a sans signe", bAbs: "b sans signe", cAbs: "c sans signe", pAbs: "produit sans signe",
                 a: "a", b: "b", m: "b × c", mRel: "b × c entre parenthèses", mAbs: "b × c sans signe", n: "n", nn: "n²", k: "k", kk: "k²", d: "diviseur", e: "nombre ajouté", q: "quotient",
                 apresA: "« = m + |a| » quand a est négatif", operation: "« l'addition » ou « la soustraction »" },
        reponse: "{r}",
        variantes: [
          { nom: "x + y", cle: "plus", niveau: "facile",
            enonces: ["Calculer : {x} + {y}."],
            corrige: "{explSomme} Réponse : <strong>{r}</strong>.",
            astuces: { selon: "les signes (image du compte en banque)", carte: BANQUE },
            erreurs: [{ si: "l'opposé du résultat", message: "Attention au signe du résultat." }] },
          { nom: "x − y", cle: "moins", niveau: "facile",
            enonces: ["Calculer : {x} − {y}."],
            corrige: "{explSomme} Réponse : <strong>{r}</strong>.",
            astuces: { selon: "les signes", carte: BANQUE },
            erreurs: [{ si: "l'opposé du résultat", message: "Attention au signe du résultat." }] },
          { nom: "x − (−y)", cle: "moins-neg", niveau: "facile",
            enonces: ["Calculer : {x} − ({yNeg})."],
            corrige: "Soustraire ({yNeg}), c'est ajouter {y} : {x} + {y}. {explSomme} Réponse : <strong>{r}</strong>.",
            astuces: { selon: "les signes", carte: BANQUE },
            erreurs: [{ si: "l'opposé du résultat", message: "Attention au signe du résultat." },
                      { si: "x − y", message: "Soustraire un nombre négatif revient à ajouter son opposé : − ({yNeg}) = + {y}." }] },
          { nom: "x + (−y)", cle: "plus-neg", niveau: "facile",
            enonces: ["Calculer : {x} + ({yNeg})."],
            corrige: "Ajouter ({yNeg}), c'est soustraire {y} : {x} − {y}. {explSomme} Réponse : <strong>{r}</strong>.",
            astuces: { selon: "les signes", carte: BANQUE },
            erreurs: [{ si: "l'opposé du résultat", message: "Attention au signe du résultat." }] },
          { nom: "Produit", cle: "produit", niveau: "facile",
            enonces: ["Calculer : {aRel} × {bRel}."],
            corrige: "{regle} {aAbs} × {bAbs} = {pAbs}, donc <strong>{r}</strong>.",
            erreurs: [{ si: "l'opposé du résultat", message: "Attention à la règle des signes : {regleCourte}" }] },
          { nom: "Quotient", cle: "quotient", niveau: "facile",
            enonces: ["Calculer : {cRel} ÷ {aRel}."],
            corrige: "{regle} {cAbs} ÷ {aAbs} = {bAbs}, donc <strong>{r}</strong>.",
            erreurs: [{ si: "l'opposé du résultat", message: "Attention à la règle des signes pour la division (la même que pour la multiplication)." }] },
          { nom: "a + b × c (priorités)", cle: "a+bc", niveau: "difficile", poids: 2,
            enonces: ["Calculer : {a} + {b} × {cRel}."],
            corrige: "La multiplication d'abord : {b} × {cRel} = {m}. Puis {a} + {mRel} = {a} − {mAbs} = <strong>{r}</strong>.",
            astuce: "Ajouter {mRel}, c'est soustraire {mAbs}.",
            erreurs: [{ si: "(a + b) × c", message: "Attention aux priorités : la multiplication passe avant l'addition." },
                      { si: "a − b × c", message: "Attention au signe de {b} × {cRel} = {m}." }] },
          { nom: "a − b × c (priorités)", cle: "a-bc", niveau: "difficile", poids: 2,
            enonces: ["Calculer : {a} − {b} × {cRel}."],
            corrige: "La multiplication d'abord : {b} × {cRel} = {m}. Puis {a} − {mRel} = {a} + {mAbs} = <strong>{r}</strong>.",
            astuce: "Soustraire {mRel}, c'est ajouter {mAbs}.",
            erreurs: [{ si: "(a − b) × c", message: "Attention aux priorités : la multiplication passe avant la soustraction." },
                      { si: "a + b × c", message: "Attention au signe de {b} × {cRel} = {m}." }] },
          { nom: "b × c − a (priorités)", cle: "bc-a", niveau: "difficile", poids: 2,
            enonces: ["Calculer : {b} × {cRel} − {aRel}."],
            corrige: "La multiplication d'abord : {b} × {cRel} = {m}. Puis {m} − {aRel}{apresA} = <strong>{r}</strong>.",
            astuces: { selon: "les signes", carte: BANQUE },
            erreurs: [{ si: "l'opposé du résultat", message: "Attention au signe." },
                      { si: "b × c + a", message: "Soustraire {aRel} : attention au signe." }] },
          { nom: "a ÷ d + e (priorités)", cle: "div", niveau: "difficile", poids: 2,
            enonces: ["Calculer : {a} ÷ {d} + {e}."],
            corrige: "La division d'abord : {a} ÷ {d} = {q}. Puis {q} + {e} = <strong>{r}</strong>.",
            astuces: { selon: "les signes", carte: BANQUE },
            erreurs: [{ si: "a ÷ (d + e)", message: "La division passe avant l'addition." },
                      { si: "l'opposé du résultat", message: "Attention au signe." }] },
          { nom: "−n²", cle: "-n2", niveau: "difficile",
            enonces: ["Calculer : −{n}²."],
            corrige: "Le carré ne porte que sur {n} : −{n}² = −({n} × {n}) = <strong>{r}</strong>.",
            astuce: "Sans parenthèses, le signe − n'est pas élevé au carré.",
            erreurs: [{ si: "n²", message: "Le carré ne porte que sur {n} (pas de parenthèses) : −{n}² = −{nn}." }] },
          { nom: "(−n)²", cle: "(-n)2", niveau: "difficile",
            enonces: ["Calculer : (−{n})²."],
            corrige: "(−{n})² = (−{n}) × (−{n}) = <strong>{r}</strong> (le produit de deux négatifs est positif).",
            erreurs: [{ si: "−n²", message: "Avec les parenthèses, c'est (−{n}) × (−{n}) : le résultat est positif." }] },
          { nom: "(−k)³", cle: "(-k)3", niveau: "difficile",
            enonces: ["Calculer : (−{k})³."],
            corrige: "(−{k})³ = (−{k}) × (−{k}) × (−{k}) = {kk} × (−{k}) = <strong>{r}</strong>.",
            astuce: "Un nombre négatif élevé à une puissance impaire reste négatif.",
            erreurs: [{ si: "k³ (positif)", message: "Trois facteurs négatifs : le résultat est négatif." },
                      { si: "3 × (−k)", message: "(−{k})³ n'est pas 3 × (−{k}) : c'est (−{k}) × (−{k}) × (−{k})." }] },
          { nom: "a − n²", cle: "a-n2", niveau: "difficile",
            enonces: ["Calculer : {a} − {n}²."],
            corrige: "Le carré d'abord : {n}² = {nn}. Puis {a} − {nn} = <strong>{r}</strong>.",
            astuces: { selon: "les signes", carte: BANQUE },
            erreurs: [{ si: "(a − n)²", message: "Le carré passe avant la soustraction." },
                      { si: "a + n²", message: "Attention : on soustrait {nn}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), cle = t.V.cle;
        if (["plus", "moins", "moins-neg", "plus-neg"].indexOf(cle) >= 0) {
          const x = choix([-1, 1]) * entier(1, 15), y = entier(1, 15);
          const ys = cle === "plus" || cle === "moins-neg" ? y : -y, r = x + ys;
          const v = { x: nombre(x), y: String(y), yNeg: nombre(-y), r: nombre(r), explSomme: explSomme(x, ys) };
          return fabriquer(t.V, opts, v, { type: "nombre", reponse: r, astuce: banque(x, ys),
            erreurs: cle === "moins-neg" ? [-r, x - y] : [-r] });
        }
        if (cle === "produit" || cle === "quotient") {
          const a = choix([-1, 1]) * entier(2, 9), b = choix([-1, 1]) * entier(2, 9), c = a * b;
          const meme = cle === "produit" ? (a > 0) === (b > 0) : (c > 0) === (a > 0);
          const v = { aRel: rel(a), bRel: rel(b), cRel: rel(c), aAbs: String(Math.abs(a)), bAbs: String(Math.abs(b)), cAbs: String(Math.abs(c)),
                      pAbs: String(Math.abs(c)), regle: REGLE[cle][meme ? "meme" : "contraires"],
                      regleCourte: meme ? "(−) × (−) = (+)." : "(−) × (+) = (−).", r: nombre(cle === "produit" ? c : b) };
          return fabriquer(t.V, opts, v, { type: "nombre", reponse: cle === "produit" ? c : b, erreurs: [cle === "produit" ? -c : -b] });
        }
        if (cle === "a+bc" || cle === "a-bc" || cle === "bc-a") {
          const a = entier(-9, 12) || 5, b = entier(2, 6), c = -entier(2, 6), m = b * c;
          const base = { a: nombre(a), aRel: rel(a), b: String(b), cRel: rel(c), m: nombre(m), mRel: rel(m), mAbs: String(Math.abs(m)) };
          if (cle === "bc-a") {
            const r = m - a;
            return fabriquer(t.V, opts, Object.assign(base, { r: nombre(r), apresA: a < 0 ? " = " + nombre(m) + " + " + (-a) : "" }),
              { type: "nombre", reponse: r, astuce: banque(m, -a), erreurs: [-r, m + a] });
          }
          const plus = cle === "a+bc", r = plus ? a + m : a - m;
          return fabriquer(t.V, opts, Object.assign(base, { r: nombre(r) }),
            { type: "nombre", reponse: r, erreurs: [plus ? (a + b) * c : (a - b) * c, plus ? a - m : a + m] });
        }
        if (cle === "div") {
          const d = entier(2, 5), q = -entier(2, 6), n = d * q, e = entier(1, 9), r = q + e;
          return fabriquer(t.V, opts, { a: nombre(n), d: String(d), e: String(e), q: nombre(q), r: nombre(r) },
            { type: "nombre", reponse: r, astuce: banque(q, e), erreurs: [arrondi(n / (d + e)), -r] });
        }
        const n = entier(2, 6);
        if (cle === "-n2") return fabriquer(t.V, opts, { n: String(n), nn: String(n * n), r: nombre(-n * n) }, { type: "nombre", reponse: -n * n, erreurs: [n * n] });
        if (cle === "(-n)2") return fabriquer(t.V, opts, { n: String(n), r: nombre(n * n) }, { type: "nombre", reponse: n * n, erreurs: [-n * n] });
        if (cle === "(-k)3") {
          const k = choix([2, 3]), r = Math.pow(-k, 3);
          return fabriquer(t.V, opts, { k: String(k), kk: String(k * k), r: nombre(r) }, { type: "nombre", reponse: r, erreurs: [-r, -3 * k] });
        }
        const a = entier(1, 10), r = a - n * n;
        return fabriquer(t.V, opts, { a: String(a), n: String(n), nn: String(n * n), r: nombre(r) },
          { type: "nombre", reponse: r, astuce: banque(a, -n * n), erreurs: [Math.pow(a - n, 2), a + n * n] });
      }
    }
  ];
})();
