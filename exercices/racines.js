"use strict";

/* ============================================================
   BANQUE : RACINES CARRÉES
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_RACINES = (function () {
  const { entier, choix, nombre, pgcd } = M;
  const { tirerVariante, fabriquer, F } = OUTILS;

  const SANS_CARRE = [2, 3, 5, 6, 7];
  // k√m en texte (k entier non nul)
  const kr = function (k, m) { return m === 1 ? String(k) : (k === 1 ? "" : k === -1 ? "−" : nombre(k)) + "√" + m; };
  // expression exacte : on vérifie la valeur, et la forme simplifiée (√ sans carré, pas de √ au dénominateur)
  const exact = function (val, avecRacine) {
    return { type: "expression", lettres: [], forme: "racine", touches: ["√"], avecRacine: avecRacine, reponseFonction: function () { return val; } };
  };
  // les erreurs d'une réponse « expression » sont des fonctions
  const avec = function (d, erreurs) {
    d.erreurs = erreurs.map(function (e) { return e === null || e === undefined ? null : function () { return e; }; });
    return d;
  };
  const FICHE_REGLES = `
        <div class="formule">√a × √b = √(ab) &nbsp;·&nbsp; <span class="frac"><span>√a</span><span>√b</span></span> = √<span class="frac"><span>a</span><span>b</span></span> &nbsp;·&nbsp; (√a)² = a &nbsp;·&nbsp; √(k²a) = k√a</div>`;

  return [

    /* ---------- 1. Simplifier ---------- */
    {
      id: "rac-simplifier",
      titre: "Simplifier une racine carrée",
      fiche: `
        <p>Pour a et b positifs (b ≠ 0 pour le quotient) :</p>` + FICHE_REGLES + `
        <p>Pour simplifier √n, on cherche le plus grand <strong>carré parfait</strong> qui divise n : 4, 9, 16, 25, 36, 49…</p>
        <p class="exemple"><strong>Exemples</strong><br>
          √50 = √(25 × 2) = 5√2 · √12 × √3 = √36 = 6 · (3√2)² = 9 × 2 = 18 · <span class="frac"><span>√50</span><span>√2</span></span> = √25 = 5</p>
        <p class="calcul"><strong>Au clavier</strong><br>
          5√2 s'écrit 5√2 (touche √).</p>
        <p class="piege"><strong>Piège</strong> : √(a + b) n'est pas √a + √b (√(9 + 16) = 5, mais 3 + 4 = 7).</p>`,
      modele: {
        valeurs: {
          racines: { role: "les nombres", liste: ["√(k²m) avec k de 2 à 6 et m parmi 2, 3, 5, 6, 7", "produits et quotients choisis pour se simplifier"] }
        },
        calculs: ["sortir les carrés de la racine"],
        trous: { expr: "l'expression", etape: "l'étape intermédiaire", r: "le résultat" },
        enonces: ["Écrire {expr} sous la forme la plus simple possible."],
        reponse: "{r}",
        consigne: "Utilise la touche √ si besoin.",
        corrige: "{expr} = {etape} = <strong>{r}</strong>.",
        variantes: [
          { nom: "√n = k√m", cle: "simplifier", niveau: "facile", poids: 2,
            erreurs: [{ si: "√(n/k²) mal sorti (k² au lieu de k)", message: "On sort la racine du carré : √{k2} = {k}, pas {k2}." }] },
          { nom: "Produit √a × √b", cle: "produit", niveau: "facile",
            erreurs: [] },
          { nom: "Carré (k√m)²", cle: "carre", niveau: "facile",
            erreurs: [{ si: "seul k au carré", message: "(k√m)² = k² × (√m)² = k² × m : les deux facteurs sont au carré." }] },
          { nom: "Quotient √a / √b", cle: "quotient", niveau: "difficile",
            erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const m = choix(SANS_CARRE), k = entier(2, 6);
        if (v === "simplifier") {
          const n = k * k * m;
          return fabriquer(t.V, opts, { expr: "√" + n, etape: "√(" + k * k + " × " + m + ") = √" + k * k + " × √" + m, r: kr(k, m), k: String(k), k2: String(k * k) },
            avec(exact(k * Math.sqrt(m), true), [k * k * Math.sqrt(m)]));
        }
        if (v === "produit") {
          // √(a) × √(b) avec ab = j²·m'
          const cas = choix([[12, 3], [2, 8], [3, 27], [2, 18], [5, 20], [2, 10], [3, 6], [6, 15], [2, 6], [5, 10], [7, 14], [3, 15]]);
          const p = cas[0] * cas[1];
          let j = 1, r = p; for (let d = 2; d * d <= p; d++) while (r % (d * d) === 0) { r /= d * d; j *= d; }
          return fabriquer(t.V, opts, { expr: "√" + cas[0] + " × √" + cas[1], etape: "√" + p + (r === 1 ? "" : " = √(" + j * j + " × " + r + ")"), r: kr(j, r) },
            avec(exact(j * Math.sqrt(r), r !== 1), []));
        }
        if (v === "carre") {
          const kk = choix([1, 2, 3, 4, 5]);
          return fabriquer(t.V, opts, { expr: "(" + kr(kk, m) + ")²", etape: kk === 1 ? "√" + m + " × √" + m : kk + "² × (√" + m + ")² = " + kk * kk + " × " + m, r: String(kk * kk * m) },
            avec(exact(kk * kk * m, false), [kk === 1 ? null : kk * kk * Math.sqrt(m)]));
        }
        const b = choix([2, 3, 5]), q = entier(2, 6), a = b * q * q;
        return fabriquer(t.V, opts, { expr: F("√" + a, "√" + b), etape: "√" + F(a, b) + " = √" + q * q, r: String(q) },
          avec(exact(q, false), []));
      }
    },

    /* ---------- 2. Calculer avec des racines ---------- */
    {
      id: "rac-calculer",
      titre: "Calculer avec des racines carrées",
      fiche: FICHE_REGLES + `
        <p><strong>Additionner</strong> : on ne peut regrouper que des termes avec la <strong>même racine</strong> (comme des x) : 3√2 + 5√2 = 8√2. Il faut parfois simplifier d'abord : √8 + √18 = 2√2 + 3√2 = 5√2.</p>
        <p><strong>Développer</strong> : avec les identités remarquables, en se rappelant que (√a)² = a.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          (1 + √2)² = 1 + 2√2 + 2 = 3 + 2√2<br>
          (3 + √5)(3 − √5) = 9 − 5 = 4<br>
          √2(√2 + 3) = 2 + 3√2</p>
        <p class="piege"><strong>Piège</strong> : √2 + √3 ne se simplifie pas (ce n'est pas √5).</p>`,
      modele: {
        valeurs: {
          sommes: { role: "variantes 1 et 2", liste: ["a√m + b√m (a, b de −6 à 9)", "√(p²m) ± √(q²m), p et q de 1 à 5"] },
          developper: { role: "variante 3", liste: ["(a + √m)², (a − √m)², (a + √m)(a − √m), √m(√m + b) ; a de 1 à 5"] }
        },
        calculs: ["regroupement des termes en √m, ou développement"],
        trous: { expr: "l'expression", etape: "l'étape intermédiaire", r: "le résultat" },
        enonces: ["Écrire {expr} sous la forme la plus simple possible."],
        reponse: "{r}",
        consigne: "Utilise la touche √ si besoin.",
        corrige: "{expr} = {etape} = <strong>{r}</strong>.",
        variantes: [
          { nom: "a√m + b√m", cle: "somme", niveau: "facile",
            erreurs: [{ si: "racines additionnées (√2 + √2 = √4)", message: "On regroupe comme des x : a√m + b√m = (a + b)√m." }] },
          { nom: "Simplifier puis additionner", cle: "somme-simplifier", niveau: "difficile",
            erreurs: [] },
          { nom: "Développer", cle: "developper", niveau: "difficile", poids: 2,
            erreurs: [{ si: "double produit oublié", message: "(a + b)² = a² + 2ab + b² : n'oublie pas le double produit." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const m = choix(SANS_CARRE);
        if (v === "somme") {
          let a, b; do { a = entier(1, 9); b = entier(-6, 9); } while (b === 0 || a + b === 0);
          const r = a + b;
          return fabriquer(t.V, opts, { expr: kr(a, m) + (b > 0 ? " + " + kr(b, m) : " − " + kr(-b, m)), etape: "(" + a + (b > 0 ? " + " : " − ") + Math.abs(b) + ")√" + m, r: kr(r, m) },
            avec(exact(r * Math.sqrt(m), true), [r > 0 ? Math.sqrt(r * m) : null]));
        }
        if (v === "somme-simplifier") {
          let p, q, s; do { p = entier(1, 5); q = entier(1, 5); s = choix([1, -1]); } while (p === q || (p === 1 && q === 1));
          const r = p + s * q;
          if (r === 0) return this.generer(opts);
          const A = "√" + p * p * m, B = "√" + q * q * m;
          return fabriquer(t.V, opts, { expr: A + (s > 0 ? " + " : " − ") + B, etape: kr(p, m) + (s > 0 ? " + " : " − ") + kr(q, m), r: kr(r, m) },
            avec(exact(r * Math.sqrt(m), true), []));
        }
        const a = entier(1, 5), cas = choix(["plus", "moins", "conj", "facteur"]);
        if (cas === "conj") {
          const r = a * a - m;
          return fabriquer(t.V, opts, { expr: "(" + a + " + √" + m + ")(" + a + " − √" + m + ")", etape: a + "² − (√" + m + ")² = " + a * a + " − " + m, r: nombre(r) },
            avec(exact(r, false), []));
        }
        if (cas === "facteur") {
          const b = entier(1, 6);
          return fabriquer(t.V, opts, { expr: "√" + m + "(√" + m + " + " + b + ")", etape: "√" + m + " × √" + m + " + " + kr(b, m), r: m + " + " + kr(b, m) },
            avec(exact(m + b * Math.sqrt(m), true), []));
        }
        const s = cas === "plus" ? 1 : -1, c0 = a * a + m, c1 = 2 * a * s;
        return fabriquer(t.V, opts, { expr: "(" + a + (s > 0 ? " + " : " − ") + "√" + m + ")²",
            etape: a + "² " + (s > 0 ? "+" : "−") + " 2 × " + a + " × √" + m + " + (√" + m + ")² = " + a * a + (s > 0 ? " + " : " − ") + kr(2 * a, m) + " + " + m,
            r: c0 + (s > 0 ? " + " : " − ") + kr(2 * a, m) },
          avec(exact(c0 + c1 * Math.sqrt(m), true), [a * a + m]));
      }
    },

    /* ---------- 3. Racine au dénominateur ---------- */
    {
      id: "rac-conjugue",
      titre: "Supprimer une racine au dénominateur",
      fiche: `
        <p><strong>Dénominateur √a</strong> : on multiplie en haut et en bas par √a.</p>
        <p class="exemple"><span class="frac"><span>3</span><span>√6</span></span> = <span class="frac"><span>3√6</span><span>6</span></span> = <span class="frac"><span>√6</span><span>2</span></span></p>
        <p><strong>Dénominateur √a + b (ou √a − b)</strong> : on multiplie en haut et en bas par la <strong>quantité conjuguée</strong> √a − b (ou √a + b), grâce à (√a + b)(√a − b) = a − b².</p>
        <p class="exemple"><span class="frac"><span>1</span><span>√3 − 1</span></span> = <span class="frac"><span>√3 + 1</span><span>(√3 − 1)(√3 + 1)</span></span> = <span class="frac"><span>√3 + 1</span><span>3 − 1</span></span> = <span class="frac"><span>√3 + 1</span><span>2</span></span></p>
        <p class="calcul"><strong>Au clavier</strong><br>
          (√3+1)/2, ou √6/2.</p>
        <p class="piege"><strong>Piège</strong> : on change le signe <strong>devant la racine</strong>… ou devant b, mais pas les deux.</p>`,
      modele: {
        valeurs: {
          simple: { role: "variante 1", liste: ["k/√a, k de 1 à 6, a parmi 2, 3, 5, 6, 7"] },
          conjugue: { role: "variante 2", liste: ["k/(√a + b) ou k/(√a − b), avec a − b² > 0 : (a ; b) parmi (2 ; 1), (3 ; 1), (5 ; 1), (6 ; 1), (7 ; 1), (5 ; 2), (6 ; 2), (7 ; 2), k de 1 à 4"] }
        },
        calculs: ["on multiplie par √a ou par la quantité conjuguée, puis on simplifie"],
        trous: { expr: "le quotient", etape: "le calcul", r: "le résultat (texte)", rHTML: "le résultat" },
        enonces: ["Écrire {expr} sans racine carrée au dénominateur."],
        reponse: "{r}",
        consigne: "Utilise la touche √ ; écris par exemple (√3+1)/2.",
        corrige: "{expr} = {etape} = <strong>{rHTML}</strong>.",
        variantes: [
          { nom: "k / √a", cle: "simple", niveau: "facile",
            erreurs: [] },
          { nom: "Quantité conjuguée", cle: "conjugue", niveau: "difficile", poids: 2,
            erreurs: [{ si: "mauvais signe dans la conjuguée", message: "On multiplie par la quantité conjuguée : on change le signe entre √a et b." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "simple") {
          const a = choix(SANS_CARRE), k = entier(1, 6), g = pgcd(k, a), N = k / g, D = a / g;
          const num = (N === 1 ? "" : N) + "√" + a;
          return fabriquer(t.V, opts, { expr: F(k, "√" + a), etape: F(k + "√" + a, "√" + a + " × √" + a) + " = " + F(k + "√" + a, a),
              r: D === 1 ? num : num + "/" + D, rHTML: D === 1 ? num : F(num, D) },
            avec(exact(k / Math.sqrt(a), true), []));
        }
        const c = choix([[2, 1], [3, 1], [5, 1], [6, 1], [7, 1], [5, 2], [6, 2], [7, 2]]), a = c[0], b = c[1], k = entier(1, 4);
        const s = choix([1, -1]);   // dénominateur √a + s·b ; conjuguée √a − s·b
        const d = a - b * b, g = pgcd(k, d), N = k / g, D = d / g;
        const terms = (N === 1 ? "" : N) + "√" + a + (s > 0 ? " − " : " + ") + N * b;
        const den = "√" + a + (s > 0 ? " + " : " − ") + b, conj = "√" + a + (s > 0 ? " − " : " + ") + b;
        const val = k / (Math.sqrt(a) + s * b);
        return fabriquer(t.V, opts, {
          expr: F(k, den), etape: F(k + "(" + conj + ")", "(" + den + ")(" + conj + ")") + " = " + F(k + "(" + conj + ")", a + " − " + b * b),
          r: D === 1 ? terms : "(" + terms + ")/" + D, rHTML: D === 1 ? terms : F(terms, D)
        }, avec(exact(val, true), [k * (Math.sqrt(a) + s * b) / d]));
      }
    }
  ];
})();
