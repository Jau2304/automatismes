"use strict";

/* ============================================================
   THÈME : PROPORTIONS ET POURCENTAGES
   Les textes sont dans « modele » : on peut les modifier sans
   toucher au code de « generer ». Les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_PROPORTIONS = (function () {
  const { entier, choix, nombre, pgcd, arrondi, cap } = M;
  const { dosage, tirerVariante, fabriquer, ASTUCES_POURCENTAGE, varsPourcentage, ASTUCES_TOUT, varsTout,
          POPULATIONS, EFFECTIFS, effectif, F, simplifier, fracTexte, fracHTML, de, remplir, trouverAstuce } = OUTILS;

  const LISTE_CONTEXTES = POPULATIONS.map(function (pop) { return pop.nom + " d'" + pop.lieu + " : " + pop.qualites.join(" · "); });
  const TROUS_CONTEXTE = {
    lieu: "le lieu (« un lycée », « un magasin »…)",
    pop: "la population (« élèves », « clients »…)",
    du: "complément du lieu (« du lycée », « du magasin »…)",
    de_pop: "« d'élèves », « de clients »…",
    qualite: "la caractéristique (« viennent en bus »…)"
  };
  function varsContexte() {
    const pop = choix(POPULATIONS);
    return { lieu: pop.lieu, pop: pop.nom, du: pop.du, de_pop: de(pop.nom), qualite: choix(pop.qualites) };
  }

  return [

    /* ---------- 1. Calculer une proportion en % ---------- */
    {
      id: "prop-calculer",
      titre: "Calculer une proportion en %",
      fiche: `
        <p>La proportion d'une partie dans un ensemble, c'est :</p>
        <div class="formule">p = <sup>effectif de la partie</sup>⁄<sub>effectif total</sub></div>
        <p>On l'exprime en % en multipliant par 100.</p>
        <p class="exemple"><strong>Exemple</strong><br>
          50 élèves sur 200 viennent en bus : p = 50 ÷ 200 = 0,25 = 25 %.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On écrit la fraction et on la simplifie : 50/200 = 1/4 = 25/100 = 25 %.<br>
          À connaître : 1/2 = 50 % · 1/4 = 25 % · 3/4 = 75 % · 1/5 = 20 % · 1/10 = 10 %</p>
        <p class="piege"><strong>Piège</strong> : on divise la partie par le total, et pas l'inverse.</p>`,
      modele: {
        valeurs: {
          p: { role: "proportion cherchée (en %)", faciles: [10, 20, 25, 50, 75], difficiles: [5, 12, 15, 30, 35, 40, 60, 80] },
          N: { role: "effectif total", liste: EFFECTIFS, condition: "on ne garde que les effectifs pour lesquels N × p ÷ 100 est un nombre entier" },
          contexte: { role: "population et caractéristique", liste: LISTE_CONTEXTES }
        },
        calculs: ["n = N × p ÷ 100 : effectif de la partie", "fraction = n/N simplifiée (pour l'astuce)"],
        trous: Object.assign({}, TROUS_CONTEXTE, {
          N: "effectif total", n: "effectif de la partie", p: "proportion en %",
          pDec: "proportion en écriture décimale (p ÷ 100)", fraction: "n/N simplifiée",
          sur100: "« = p/100 » si la fraction simplifiée n'est pas déjà sur 100"
        }),
        enonces: [
          "Dans {lieu} de {N} {pop}, {n} {qualite}. Quelle proportion des {pop} {du} {qualite} ?",
          "Sur les {N} {pop} {du}, {n} {qualite}. Quelle proportion cela représente-t-il ?"
        ],
        reponse: "{p} %",
        format: "pourcentage : « 25 », « 25 % » et « 25% » sont acceptés",
        corrige: "Proportion = partie ÷ total = {n} ÷ {N} = {pDec} = <strong>{p} %</strong>.",
        astuce: "On écrit la fraction et on la simplifie : {n}/{N} = {fraction}{sur100} = {p} %.",
        erreurs: [
          { si: "n (l'effectif de la partie)", message: "C'est l'effectif de la partie, pas la proportion : on le divise par l'effectif total." },
          { si: "N ÷ n × 100 (division à l'envers)", message: "Tu as divisé le total par la partie : c'est partie ÷ total." },
          { si: "p ÷ 100 (la proportion en décimal)", message: "C'est la proportion en écriture décimale. En %, on multiplie par 100." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts);
        const p = dosage(m.valeurs.p.faciles, m.valeurs.p.difficiles, t.rares);
        const N = effectif(p), n = arrondi(N * p / 100), s = simplifier(n, N);
        const v = Object.assign(varsContexte(), {
          N: nombre(N), n: nombre(n), p: nombre(p), pDec: nombre(p / 100),
          fraction: s[1] === 1 ? String(s[0]) : s[0] + "/" + s[1],
          sur100: s[1] === 100 ? "" : " = " + nombre(p) + "/100"
        });
        return fabriquer(t.V, opts, v, {
          type: "pourcentage", reponse: p,
          erreurs: [n, arrondi(N / n * 100), arrondi(p / 100)]
        });
      }
    },

    /* ---------- 2. Calculer une partie ---------- */
    {
      id: "prop-partie",
      titre: "Calculer une partie (appliquer un pourcentage)",
      fiche: `
        <p>Prendre <em>p</em> % d'une quantité, c'est la multiplier par <sup>p</sup>⁄<sub>100</sub> :</p>
        <div class="formule">partie = <sup>p</sup>⁄<sub>100</sub> × total</div>
        <p class="exemple"><strong>Exemples</strong><br>
          25 % de 480 = 0,25 × 480 = 120.<br>
          Remise de 20 % sur 60 € : 0,2 × 60 = 12 € de remise.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          10 % : on divise par 10 · 20 % : deux fois 10 %<br>
          5 % : la moitié de 10 % · 15 % : 10 % + 5 %<br>
          25 % : le quart · 50 % : la moitié · 75 % : trois quarts</p>
        <p class="piege"><strong>Piège</strong> : on demande la partie (le montant de la remise), pas ce qui reste.</p>`,
      modele: {
        valeurs: {
          p: { role: "pourcentage à appliquer", faciles: [10, 20, 25, 50, 75], difficiles: [5, 15, 30, 40, 60] },
          N: { role: "total", liste: EFFECTIFS, condition: "N × p ÷ 100 doit être entier ; pour une remise, N ≤ 400 €" },
          contexte: { role: "population (variante 2)", liste: LISTE_CONTEXTES }
        },
        calculs: ["n = N × p ÷ 100 : la partie cherchée"],
        trous: Object.assign({}, TROUS_CONTEXTE, { p: "pourcentage", N: "total", n: "partie cherchée", pDec: "p ÷ 100", reste: "100 − p" }),
        corrige: "{p} % de {N} = {pDec} × {N} = <strong>{n}{unite}</strong>.",
        reponse: "{n}{unite}",
        astuces: { selon: "le pourcentage p (v = N)", carte: ASTUCES_POURCENTAGE },
        variantes: [
          { nom: "Calcul direct", cle: "abstrait",
            enonces: ["Calculer {p} % de {N}."],
            erreurs: [
              { si: "N − n (ce qui reste)", message: "C'est ce qui reste ({reste} %), pas {p} % de {N}." },
              { si: "N × p (oubli de diviser par 100)", message: "Tu as oublié de diviser par 100 : {p} % = {pDec}." }
            ] },
          { nom: "Dans une population", cle: "population",
            enonces: ["Dans {lieu} de {N} {pop}, {p} % {qualite}. Combien {de_pop} {qualite} ?"],
            erreurs: [
              { si: "N − n (ceux qui ne sont pas concernés)", message: "C'est le nombre {de_pop} qui ne sont pas concernés ({reste} %)." },
              { si: "N × p (oubli de diviser par 100)", message: "Tu as oublié de diviser par 100 : {p} % = {pDec}." }
            ] },
          { nom: "Montant d'une remise", cle: "remise",
            enonces: ["Un article coûte {N} €. Il bénéficie d'une remise de {p} %. Quel est le montant de la remise (en €) ?"],
            erreurs: [
              { si: "N − n (le nouveau prix)", message: "C'est le nouveau prix. On demande le montant de la remise." },
              { si: "N × p (oubli de diviser par 100)", message: "Tu as oublié de diviser par 100 : {p} % = {pDec}." }
            ] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts);
        const p = dosage(m.valeurs.p.faciles, m.valeurs.p.difficiles, t.rares);
        const N = effectif(p, t.V.cle === "remise" ? 400 : undefined), n = arrondi(N * p / 100);
        const v = Object.assign(varsContexte(), {
          p: nombre(p), N: nombre(N), n: nombre(n), pDec: nombre(p / 100), reste: nombre(100 - p),
          unite: t.V.cle === "remise" ? " €" : ""
        });
        return fabriquer(t.V, opts, v, {
          type: "nombre", reponse: n,
          astuce: { cle: p, vars: varsPourcentage(p, N) },
          erreurs: [arrondi(N - n), arrondi(N * p)]
        });
      }
    },

    /* ---------- 3. Retrouver le tout ---------- */
    {
      id: "prop-tout",
      titre: "Retrouver le total connaissant une partie",
      fiche: `
        <p>Si <em>p</em> % du total correspondent à une partie connue :</p>
        <div class="formule">total = partie ÷ <sup>p</sup>⁄<sub>100</sub></div>
        <p class="exemple"><strong>Exemple</strong><br>
          120 élèves représentent 25 % du lycée : total = 120 ÷ 0,25 = 480 élèves.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On cherche combien de fois <em>p</em> % « rentrent » dans 100 % :<br>
          25 % → 4 fois (× 4) · 20 % → 5 fois (× 5) · 10 % → × 10 · 50 % → × 2 · 5 % → × 20<br>
          Autre méthode : on calcule d'abord ce que vaut 10 % (ou 1 %).</p>
        <p class="piege"><strong>Piège</strong> : la valeur donnée est déjà la partie. On ne calcule pas <em>p</em> % de cette valeur.</p>`,
      modele: {
        valeurs: {
          p: { role: "pourcentage que représente la partie", faciles: [10, 20, 25, 50], difficiles: [4, 5, 30, 40, 60, 75] },
          N: { role: "total (la réponse)", liste: EFFECTIFS, condition: "N × p ÷ 100 doit être entier" },
          contexte: { role: "population (variante 1)", liste: LISTE_CONTEXTES }
        },
        calculs: ["n = N × p ÷ 100 : la partie, donnée dans l'énoncé"],
        trous: Object.assign({}, TROUS_CONTEXTE, { p: "pourcentage", n: "partie (donnée)", N: "total cherché", pDec: "p ÷ 100" }),
        reponse: "{N}",
        corrige: "Total × {pDec} = {n}, donc total = {n} ÷ {pDec} = <strong>{N}</strong>.<br>Vérification : {p} % de {N} = {n}.",
        astuces: { selon: "le pourcentage p", carte: ASTUCES_TOUT },
        erreurs: [
          { si: "p % de n", message: "Tu as calculé {p} % de {n}. Mais {n} est déjà la partie : on cherche le total." },
          { si: "n × p", message: "Il faut diviser par {pDec} (et pas multiplier par {p})." }
        ],
        variantes: [
          { nom: "Dans une population", cle: "contexte", poids: 3,
            enonces: ["Dans {lieu}, {n} {pop} {qualite}, ce qui représente {p} % des {pop}. Quel est le nombre total {de_pop} {du} ?"] },
          { nom: "Sans contexte", cle: "abstrait", poids: 1,
            enonces: ["{n} représente {p} % d'un nombre. Quel est ce nombre ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts);
        const p = dosage(m.valeurs.p.faciles, m.valeurs.p.difficiles, t.rares);
        const N = effectif(p), n = arrondi(N * p / 100);
        const v = Object.assign(varsContexte(), { p: nombre(p), n: nombre(n), N: nombre(N), pDec: nombre(p / 100) });
        return fabriquer(t.V, opts, v, {
          type: "nombre", reponse: N,
          astuce: { cle: p, vars: varsTout(p, n) },
          erreurs: [arrondi(n * p / 100), arrondi(n * p)]
        });
      }
    },

    /* ---------- 4. Écrire une proportion autrement ---------- */
    {
      id: "prop-ecritures",
      titre: "Écrire une proportion autrement (décimal, fraction, %)",
      fiche: `
        <p>Une même proportion peut s'écrire de trois façons :</p>
        <div class="formule">25 % = <sup>25</sup>⁄<sub>100</sub> = <sup>1</sup>⁄<sub>4</sub> = 0,25</div>
        <p class="exemple"><strong>Méthodes</strong><br>
          % → décimal : on divise par 100 (35 % = 0,35)<br>
          décimal → % : on multiplie par 100 (0,4 = 40 %)<br>
          fraction → % : on cherche une fraction égale sur 100 (3/5 = 60/100 = 60 %)<br>
          % → fraction : on écrit sur 100 et on simplifie (75 % = 75/100 = 3/4)</p>
        <p class="calcul"><strong>À connaître par cœur</strong><br>
          la moitié = 1/2 = 50 % · le quart = 1/4 = 25 % · les trois quarts = 3/4 = 75 %<br>
          le cinquième = 1/5 = 20 % · le dixième = 1/10 = 10 %</p>
        <p class="piege"><strong>Piège</strong> : diviser par 100, c'est décaler la virgule de 2 rangs (5 % = 0,05 et pas 0,5).</p>`,
      modele: {
        valeurs: {
          fraction: { role: "la proportion, sous forme de fraction a/b",
                      faciles: ["1/2", "1/4", "3/4", "1/5", "2/5", "3/5", "4/5", "1/10", "3/10", "7/10", "9/10"],
                      difficiles: ["1/20", "3/20", "7/20", "1/8", "3/8", "1/25", "6/25", "1/100", "3/50"] },
          noms: { role: "noms usuels (variante 6)", liste: ["1/2 : la moitié", "1/4 : le quart", "3/4 : les trois quarts", "1/5 : le cinquième", "1/10 : le dixième"] }
        },
        calculs: ["p = 100 × a ÷ b (en %)", "d = a ÷ b (écriture décimale)", "k = 100 ÷ b, quand b divise 100"],
        trous: { p: "la proportion en %", d: "l'écriture décimale", frac: "la fraction a/b (écrite sur deux étages)", a: "numérateur", b: "dénominateur",
                 k: "100 ÷ b", sur100: "la fraction écrite sur 100 (a × k)/(b × k) = p/100",
                 calcul: "le calcul de la variante 3 : passage par le dénominateur 100 si b divise 100, sinon division a ÷ b",
                 simplif: "nombre par lequel on simplifie p/100", nom: "nom usuel (« le quart »…)" },
        variantes: [
          { nom: "% → décimal", cle: "pc-dec", poids: 4,
            enonces: ["Écrire {p} % sous forme décimale."], reponse: "{d}",
            corrige: "{p} % = {p}/100 = <strong>{d}</strong>.",
            astuce: "Diviser par 100, c'est décaler la virgule de 2 rangs vers la gauche : {p} → {d}.",
            erreurs: [{ si: "p ÷ 10", message: "Diviser par 100 : on décale la virgule de 2 rangs, pas d'un seul." },
                      { si: "p", message: "Il faut diviser par 100." }] },
          { nom: "décimal → %", cle: "dec-pc", poids: 4,
            enonces: ["Écrire {d} sous forme de pourcentage."], reponse: "{p} %",
            corrige: "{d} = {p}/100 = <strong>{p} %</strong>.",
            astuce: "Multiplier par 100, c'est décaler la virgule de 2 rangs vers la droite : {d} → {p}.",
            erreurs: [{ si: "d × 10", message: "Multiplier par 100 : on décale la virgule de 2 rangs, pas d'un seul." },
                      { si: "d", message: "Pour passer en %, on multiplie par 100." }] },
          { nom: "fraction → %", cle: "frac-pc", poids: 4,
            enonces: ["Écrire {frac} sous forme de pourcentage."], reponse: "{p} %",
            corrige: "{calcul} = <strong>{p} %</strong>.",
            astuces: { selon: "le dénominateur b", carte: [
              { cle: "sur100", quand: "b divise 100", texte: "On multiplie le numérateur et le dénominateur par {k} pour obtenir un dénominateur de 100." },
              { cle: "autre", quand: "b ne divise pas 100 (b = 8)", texte: null }] },
            erreurs: [{ si: "d (l'écriture décimale)", message: "C'est l'écriture décimale. En %, on multiplie par 100." }] },
          { nom: "% → fraction irréductible", cle: "pc-frac", poids: 4,
            enonces: ["Écrire {p} % sous forme de fraction irréductible."], reponse: "{a}/{b}",
            corrige: "{p} % = {p}/100 = <strong>{frac}</strong> (on simplifie par {simplif}).",
            astuces: { selon: "p", carte: [
              { cle: "entier", quand: "p est entier", texte: "On divise le numérateur et le dénominateur par {simplif} : {p} ÷ {simplif} = {a} et 100 ÷ {simplif} = {b}." },
              { cle: "autre", quand: "p à virgule (12,5 %, 37,5 %)", texte: null }] },
            erreurs: [] },
          { nom: "fraction → décimal", cle: "frac-dec", poids: 4,
            enonces: ["Écrire {frac} sous forme décimale."], reponse: "{d}",
            corrige: "{frac} = {a} ÷ {b} = <strong>{d}</strong>.",
            astuces: { selon: "le dénominateur b", carte: [
              { cle: "sur100", quand: "b divise 100", texte: "On écrit la fraction sur 100 : {sur100} = {d}." },
              { cle: "autre", quand: "b ne divise pas 100", texte: null }] },
            erreurs: [{ si: "b ÷ a (division à l'envers)", message: "Tu as divisé {b} par {a} : c'est {a} ÷ {b}." }] },
          { nom: "nom usuel → %", cle: "nom-pc", poids: 3,
            enonces: ["{Nom} d'une quantité, cela représente quel pourcentage de cette quantité ?"], reponse: "{p} %",
            corrige: "{Nom} = {frac} = {d} = <strong>{p} %</strong>.",
            erreurs: [{ si: "d (l'écriture décimale)", message: "C'est l'écriture décimale. En %, on multiplie par 100." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts), cle = t.V.cle;
        const NOMS = { "1/2": "la moitié", "1/4": "le quart", "3/4": "les trois quarts", "1/5": "le cinquième", "1/10": "le dixième" };
        const liste = cle === "nom-pc" ? Object.keys(NOMS) : null;
        const f = (liste ? choix(liste) : dosage(m.valeurs.fraction.faciles, m.valeurs.fraction.difficiles, t.rares)).split("/");
        const a = Number(f[0]), b = Number(f[1]);
        const p = arrondi(100 * a / b), d = arrondi(a / b), k = 100 % b === 0 ? 100 / b : null;
        const sur100 = k ? F(a, b) + " = " + F(a + " × " + k, b + " × " + k) + " = " + F(nombre(p), 100) : "";
        const nom = NOMS[a + "/" + b] || "";
        const v = {
          p: nombre(p), d: nombre(d), a: String(a), b: String(b), k: k ? String(k) : "", frac: F(a, b), sur100: sur100,
          calcul: sur100 || F(a, b) + " = " + a + " ÷ " + b + " = " + nombre(d) + " = " + F(nombre(p), 100),
          simplif: nombre(100 / b), nom: nom, Nom: cap(nom)
        };
        const d2 = { type: "pourcentage", reponse: p };
        if (cle === "pc-dec") Object.assign(d2, { type: "nombre", forme: "decimal", reponse: d, erreurs: [arrondi(p / 10), p] });
        else if (cle === "dec-pc") d2.erreurs = [arrondi(d * 10), d];
        else if (cle === "frac-pc") Object.assign(d2, { astuce: { cle: k ? "sur100" : "autre" }, erreurs: [d] });
        else if (cle === "pc-frac") Object.assign(d2, { type: "fraction", reponse: d, astuce: { cle: Number.isInteger(p) ? "entier" : "autre" } });
        else if (cle === "frac-dec") Object.assign(d2, { type: "nombre", forme: "decimal", reponse: d, astuce: { cle: k ? "sur100" : "autre" }, erreurs: [arrondi(b / a)] });
        else d2.erreurs = [d];
        return fabriquer(t.V, opts, v, d2);
      }
    },

    /* ---------- 5. Proportion de proportion ---------- */
    {
      id: "prop-de-prop",
      titre: "Proportion de proportion",
      fiche: `
        <p>Si une partie représente p<sub>1</sub> d'un ensemble, et qu'une sous-partie représente p<sub>2</sub> de cette partie, alors la sous-partie représente :</p>
        <div class="formule">p = p<sub>1</sub> × p<sub>2</sub></div>
        <p class="exemple"><strong>Exemples</strong><br>
          40 % des élèves sont externes, et 60 % des externes viennent en bus :<br>
          0,4 × 0,6 = 0,24 → 24 % des élèves sont externes et viennent en bus.<br>
          Le tiers du quart : 1/3 × 1/4 = 1/12.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          60 % de 40 % : 10 % de 40 = 4, donc 60 % de 40 = 6 × 4 = 24, soit 24 %.</p>
        <p class="piege"><strong>Piège</strong> : on multiplie les proportions, on ne les additionne pas.</p>`,
      modele: {
        valeurs: {
          p1: { role: "première proportion (variante 1)", faciles: [20, 40, 50, 60, 80], difficiles: [15, 30, 40, 60, 75] },
          p2: { role: "seconde proportion, parmi la première (variante 1)", faciles: [10, 20, 25, 50], difficiles: [15, 30, 40, 60, 75],
                condition: "on garde les couples pour lesquels p1 × p2 ÷ 100 a au plus une décimale" },
          contexte: { role: "situations (variante 1)", liste: [
            "élèves d'un lycée : sont externes / viennent en bus",
            "salariés d'une entreprise : sont des cadres / travaillent à temps partiel",
            "clients d'un magasin : ont la carte de fidélité / paient sans contact",
            "adhérents d'un club de sport : sont mineurs / font de la compétition",
            "spectateurs d'une salle de concert : ont acheté leur billet en ligne / ont moins de 25 ans"] },
          fractions: { role: "fractions nommées (variante 2)", liste: ["1/2 la moitié", "1/3 le tiers", "1/4 le quart", "1/5 le cinquième", "3/4 les trois quarts", "2/3 les deux tiers"] }
        },
        calculs: ["r = p1 × p2 ÷ 100 (variante 1)", "produit des deux fractions, simplifié (variante 2)"],
        trous: { lieu: "le lieu", pop: "la population", du: "complément du lieu", g1: "premier groupe (« sont externes »)", q: "sous-groupe (« viennent en bus »)",
                 p1: "première proportion", p2: "seconde proportion", r: "résultat en %", p1Dec: "p1 ÷ 100", p2Dec: "p2 ÷ 100", rDec: "r ÷ 100",
                 detail: "le calcul de p2 % de p1, tiré de la carte « calculer t % d'un nombre »",
                 f1: "première fraction en lettres (« le tiers »)", F1: "la même, avec une majuscule", f2du: "seconde fraction (« du quart »)",
                 produit: "le produit des deux fractions", res: "le résultat simplifié" },
        variantes: [
          { nom: "Avec des pourcentages", cle: "pourcentages", poids: 7,
            enonces: ["Dans {lieu}, {p1} % des {pop} {g1}. Parmi eux, {p2} % {q}. Quelle proportion des {pop} {du} {g1} et {q} ?"],
            reponse: "{r} %",
            corrige: "On multiplie les proportions : {p1Dec} × {p2Dec} = {rDec}, soit <strong>{r} %</strong>.",
            astuce: "On calcule {p2} % de {p1}. {detail} Donc {r} %.",
            erreurs: [
              { si: "p1", message: "C'est la première proportion seulement : il faut encore en prendre {p2} %." },
              { si: "p2", message: "C'est la proportion parmi ceux qui {g1} seulement, pas parmi tous les {pop}." },
              { si: "p1 + p2", message: "On ne les additionne pas : on multiplie les proportions." }] },
          { nom: "Avec des fractions", cle: "fractions", poids: 3,
            enonces: ["Quelle fraction représente {f1} {f2du} ?"],
            reponse: "{res}",
            corrige: "{F1} {f2du} : {produit}. Réponse : <strong>{resHTML}</strong>.",
            astuce: "On multiplie les numérateurs entre eux et les dénominateurs entre eux.",
            erreurs: [{ si: "la somme des deux fractions", message: "On ne les additionne pas : « {f1} {f2du} », c'est une multiplication." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts);
        if (t.V.cle === "fractions") {
          const FR = [[1, 2, "la moitié", "de la moitié"], [1, 3, "le tiers", "du tiers"], [1, 4, "le quart", "du quart"],
                      [1, 5, "le cinquième", "du cinquième"], [3, 4, "les trois quarts", "des trois quarts"], [2, 3, "les deux tiers", "des deux tiers"]];
          const f1 = choix(FR), f2 = choix(FR), n = f1[0] * f2[0], d = f1[1] * f2[1];
          const v = { f1: f1[2], F1: cap(f1[2]), f2du: f2[3], res: fracTexte(n, d), resHTML: fracHTML(n, d),
                      produit: F(f1[0], f1[1]) + " × " + F(f2[0], f2[1]) + " = " + F(n, d) + (pgcd(n, d) > 1 ? " = " + fracHTML(n, d) : "") };
          return fabriquer(t.V, opts, v, { type: "fraction", reponse: n / d, erreurs: [arrondi(f1[0] / f1[1] + f2[0] / f2[1])] });
        }
        const C = [
          { pop: "élèves", lieu: "un lycée", du: "du lycée", g1: "sont externes", q: "viennent en bus" },
          { pop: "salariés", lieu: "une entreprise", du: "de l'entreprise", g1: "sont des cadres", q: "travaillent à temps partiel" },
          { pop: "clients", lieu: "un magasin", du: "du magasin", g1: "ont la carte de fidélité", q: "paient sans contact" },
          { pop: "adhérents", lieu: "un club de sport", du: "du club", g1: "sont mineurs", q: "font de la compétition" },
          { pop: "spectateurs", lieu: "une salle de concert", du: "de la salle", g1: "ont acheté leur billet en ligne", q: "ont moins de 25 ans" }
        ];
        const c = choix(C), va = m.valeurs;
        let p1, p2, r;
        do {
          p1 = t.rares ? choix(va.p1.difficiles) : choix(va.p1.faciles);
          p2 = t.rares ? choix(va.p2.difficiles) : choix(va.p2.faciles);
          r = arrondi(p1 * p2 / 100);
        } while (!Number.isInteger(arrondi(r * 10, 6)));
        const carte = trouverAstuce(ASTUCES_POURCENTAGE, p2);
        const v = { lieu: c.lieu, pop: c.pop, du: c.du, g1: c.g1, q: c.q, p1: nombre(p1), p2: nombre(p2), r: nombre(r),
                    p1Dec: nombre(p1 / 100), p2Dec: nombre(p2 / 100), rDec: nombre(r / 100),
                    detail: remplir(carte.texte, varsPourcentage(p2, p1)) };
        return fabriquer(t.V, opts, v, { type: "pourcentage", reponse: r, erreurs: [p1, p2, arrondi(p1 + p2)] });
      }
    }
  ];
})();
