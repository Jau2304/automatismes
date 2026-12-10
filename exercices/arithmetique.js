"use strict";

/* ============================================================
   BANQUE : ARITHMÉTIQUE
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_ARITHMETIQUE = (function () {
  const { entier, choix, nombre, pgcd } = M;
  const { tirerVariante, fabriquer, ppcm } = OUTILS;

  const ON = ["oui", "non"];
  const sommeChiffres = function (n) { return String(n).split("").reduce(function (s, c) { return s + Number(c); }, 0); };
  const estPremier = function (n) { if (n < 2) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
  // décomposition [[p, e], …]
  const decomposer = function (n) {
    const r = []; let p = 2;
    while (n > 1) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) r.push([p, e]); p++; }
    return r;
  };
  const ecrireDecomp = function (d, html) {
    return d.map(function (f) { return f[1] === 1 ? String(f[0]) : html ? f[0] + "<sup>" + f[1] + "</sup>" : f[0] + "^" + f[1]; }).join(" × ");
  };

  return [

    /* ---------- 1. Divisibilité ---------- */
    {
      id: "ari-divisibilite",
      titre: "Multiples et critères de divisibilité",
      fiche: `
        <p>Un nombre entier est divisible par :</p>
        <table class="fiche-tableau">
          <tr><td>2</td><td>s'il se termine par 0, 2, 4, 6 ou 8</td></tr>
          <tr><td>5</td><td>s'il se termine par 0 ou 5</td></tr>
          <tr><td>10</td><td>s'il se termine par 0</td></tr>
          <tr><td>3</td><td>si la somme de ses chiffres est divisible par 3</td></tr>
          <tr><td>9</td><td>si la somme de ses chiffres est divisible par 9</td></tr>
          <tr><td>4</td><td>si le nombre formé par ses deux derniers chiffres est divisible par 4</td></tr>
        </table>
        <p class="exemple"><strong>Exemple</strong> : 2 346 → 2 + 3 + 4 + 6 = 15, divisible par 3 mais pas par 9 ; 46 n'est pas divisible par 4.</p>
        <p class="piege"><strong>Piège</strong> : « se termine par 3 » ne veut pas dire « divisible par 3 » : c'est la somme des chiffres qui compte.</p>`,
      modele: {
        valeurs: {
          N: { role: "le nombre", liste: ["entier de 100 à 9 999 (moitié des cas divisible)"] },
          d: { role: "le diviseur", liste: ["2, 3, 4, 5, 9 ou 10"] },
          chiffre: { role: "variante 2", liste: ["nombre de 3 ou 4 chiffres avec un chiffre manquant, divisibilité par 3 ou 9"] }
        },
        calculs: ["critère de divisibilité"],
        trous: { N: "le nombre", d: "le diviseur", rep: "la réponse", raison: "le critère appliqué", modele: "le nombre avec un chiffre manquant" },
        variantes: [
          { nom: "N est-il divisible par d ?", cle: "critere", niveau: "facile", poids: 3,
            enonces: ["Le nombre {N} est-il divisible par {d} ?"], reponse: "{rep}",
            corrige: "{raison} : <strong>{rep}</strong>.",
            erreurs: [{ si: "l'inverse", message: "{raison}." }] },
          { nom: "Chiffre manquant", cle: "chiffre", niveau: "difficile",
            enonces: ["On remplace ★ par un chiffre dans le nombre {modele}. Quel est le plus petit chiffre qui rend ce nombre divisible par {d} ?"], reponse: "{rep}",
            corrige: "{raison}, donc le plus petit chiffre est <strong>{rep}</strong>.",
            erreurs: [{ si: "un chiffre qui ne convient pas", message: "Vérifie avec la somme des chiffres : elle doit être un multiple de {d}." }] },
          { nom: "Plus petit multiple au-dessus de N", cle: "multiple", niveau: "facile",
            enonces: ["Quel est le plus petit multiple de {d} strictement supérieur à {N} ?"], reponse: "{rep}",
            corrige: "{raison} : <strong>{rep}</strong>.",
            erreurs: [{ si: "un multiple inférieur", message: "Le multiple cherché doit être strictement plus grand que {N}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "chiffre") {
          const d = choix([3, 9]), n = choix([3, 4]), pos = entier(1, n - 1);
          const chiffres = [entier(1, 9)]; for (let i = 1; i < n; i++) chiffres.push(entier(0, 9));
          chiffres[pos] = null;
          const base = chiffres.reduce(function (s, c) { return s + (c || 0); }, 0);
          let c = 0; while ((base + c) % d !== 0) c++;
          const modele = chiffres.map(function (x) { return x === null ? "★" : x; }).join("");
          return fabriquer(t.V, opts, { modele: modele, d: String(d), rep: String(c),
              raison: "La somme des chiffres connus vaut " + base + " ; il faut ajouter " + c + " pour obtenir " + (base + c) + ", multiple de " + d },
            { type: "nombre", reponse: c, erreurs: [c + d <= 9 ? c + d : null] });
        }
        if (v === "multiple") {
          const d = choix([3, 4, 6, 7, 8, 9, 11, 12, 15, 25]), N = entier(20, 400);
          const r = (Math.floor(N / d) + 1) * d;
          return fabriquer(t.V, opts, { d: String(d), N: nombre(N), rep: nombre(r), raison: nombre(N) + " = " + d + " × " + Math.floor(N / d) + " + " + (N % d) + ", donc le multiple suivant est " + d + " × " + (Math.floor(N / d) + 1) },
            { type: "nombre", reponse: r, erreurs: [r - d] });
        }
        const d = choix([2, 3, 4, 5, 9, 10]);
        let N = entier(100, 9999);
        if (Math.random() < 0.5) N = N - (N % d) + (N - (N % d) < 100 ? d : 0);
        const div = N % d === 0;
        let raison;
        if (d === 2 || d === 5 || d === 10) raison = nombre(N) + " se termine par " + (N % 10) + (div ? "" : ", ce n'est pas le critère de " + d);
        else if (d === 4) raison = "Les deux derniers chiffres forment " + (N % 100) + (div ? ", divisible par 4" : ", qui n'est pas divisible par 4");
        else raison = "La somme des chiffres vaut " + sommeChiffres(N) + (div ? ", divisible par " + d : ", qui n'est pas divisible par " + d);
        return fabriquer(t.V, opts, { N: nombre(N), d: String(d), rep: div ? "oui" : "non", raison: raison },
          { type: "choix", choix: ON, reponse: div ? "oui" : "non", erreurs: [div ? "non" : "oui"] });
      }
    },

    /* ---------- 2. Nombres premiers, décomposition ---------- */
    {
      id: "ari-premiers",
      titre: "Nombres premiers, décomposition en facteurs premiers",
      fiche: `
        <p>Un nombre <strong>premier</strong> a exactement deux diviseurs : 1 et lui-même.</p>
        <div class="formule">2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47…</div>
        <p>Pour <strong>décomposer</strong> un nombre, on le divise par 2 tant que c'est possible, puis par 3, par 5, par 7…</p>
        <p class="exemple"><strong>Exemple</strong> : 360 = 2 × 180 = 2 × 2 × 90 = … = 2³ × 3² × 5</p>
        <p class="calcul"><strong>Au clavier</strong><br>
          2³ × 3² × 5 s'écrit 2^3×3^2×5 (ou 2^3×3²×5).</p>
        <p class="piege"><strong>Pièges</strong> : 1 n'est pas premier ; 91 = 7 × 13 et 51 = 3 × 17 ne sont pas premiers.</p>`,
      modele: {
        valeurs: {
          premier: { role: "variante 1", liste: ["entier de 21 à 99 impair, non multiple de 5 (souvent un piège : 51, 57, 87, 91…)"] },
          decomposition: { role: "variantes 2 et 3", liste: ["produit de puissances de 2, 3, 5, 7 (et 11, 13 en variante 3)", "nombre de 12 à 200 (variante 2) ou de 200 à 3 000 (variante 3)"] }
        },
        calculs: ["divisions successives par les nombres premiers"],
        trous: { N: "le nombre", rep: "la réponse", raison: "pourquoi", decomp: "la décomposition", decompTxt: "la décomposition au clavier" },
        variantes: [
          { nom: "Est-il premier ?", cle: "premier", niveau: "facile",
            enonces: ["Le nombre {N} est-il premier ?"], reponse: "{rep}",
            corrige: "{raison} : <strong>{rep}</strong>.",
            erreurs: [{ si: "l'inverse", message: "{raison}." }] },
          { nom: "Décomposer un petit nombre", cle: "petit", niveau: "facile", poids: 2,
            enonces: ["Décomposer {N} en produit de facteurs premiers."], reponse: "{decomp}",
            consigne: "Touche ^ pour les exposants (par exemple 2^3×5).",
            corrige: "{N} = <strong>{decomp}</strong>.",
            erreurs: [] },
          { nom: "Décomposer un grand nombre", cle: "grand", niveau: "difficile",
            enonces: ["Décomposer {N} en produit de facteurs premiers."], reponse: "{decomp}",
            consigne: "Touche ^ pour les exposants (par exemple 2^3×5).",
            corrige: "{N} = <strong>{decomp}</strong>.",
            erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "premier") {
          let N; do { N = entier(21, 99); } while (N % 2 === 0 || N % 5 === 0);
          const p = estPremier(N);
          let raison = N + " n'est divisible par aucun nombre premier jusqu'à " + Math.floor(Math.sqrt(N));
          if (!p) { let k = 3; while (N % k) k += 2; raison = N + " = " + k + " × " + N / k; }
          return fabriquer(t.V, opts, { N: String(N), rep: p ? "oui" : "non", raison: raison },
            { type: "choix", choix: ON, reponse: p ? "oui" : "non", erreurs: [p ? "non" : "oui"] });
        }
        const P = v === "grand" ? [2, 3, 5, 7, 11, 13] : [2, 3, 5, 7];
        let N, d;
        do {
          N = 1;
          P.forEach(function (p) { const e = Math.random() < (p <= 3 ? 0.75 : 0.35) ? entier(1, p === 2 ? 4 : p === 3 ? 3 : 2) : 0; N *= Math.pow(p, e); });
          d = decomposer(N);
        } while (d.length < 2 || (v === "grand" ? N < 200 || N > 3000 : N < 12 || N > 200));
        return fabriquer(t.V, opts, { N: nombre(N), decomp: ecrireDecomp(d, true) },
          { type: "expression", lettres: [], forme: "premiers", touches: ["^"], reponseFonction: function () { return N; }, erreurs: [] });
      }
    },

    /* ---------- 3. PGCD et PPCM ---------- */
    {
      id: "ari-pgcd-ppcm",
      titre: "PGCD et PPCM",
      fiche: `
        <p><strong>PGCD(a ; b)</strong> : le plus grand nombre qui divise a et b.<br>
          <strong>PPCM(a ; b)</strong> : le plus petit multiple commun (non nul) de a et b.</p>
        <p>Avec les décompositions en facteurs premiers : le PGCD prend les facteurs <strong>communs</strong> avec le plus petit exposant, le PPCM <strong>tous</strong> les facteurs avec le plus grand exposant.</p>
        <p class="exemple"><strong>Exemple</strong> : 24 = 2³ × 3 et 36 = 2² × 3²<br>
          PGCD = 2² × 3 = 12 · PPCM = 2³ × 3² = 72 (et 12 × 72 = 24 × 36)</p>
        <p class="calcul"><strong>Dans les problèmes</strong><br>
          « Le plus grand nombre de paquets identiques » → PGCD.<br>
          « La prochaine fois que deux événements coïncident » → PPCM.</p>`,
      modele: {
        valeurs: {
          nombres: { role: "a et b", liste: ["a = g × m, b = g × n avec m et n premiers entre eux ; g de 2 à 12, m et n de 2 à 9"] }
        },
        calculs: ["PGCD = g, PPCM = g × m × n"],
        trous: { a: "a", b: "b", da: "décomposition de a", db: "décomposition de b", r: "le résultat", contexte: "le problème" },
        reponse: "{r}",
        variantes: [
          { nom: "Calculer un PGCD", cle: "pgcd", niveau: "facile", poids: 2,
            enonces: ["Calculer PGCD({a} ; {b})."],
            corrige: "{a} = {da} et {b} = {db} : PGCD({a} ; {b}) = <strong>{r}</strong>.",
            erreurs: [{ si: "le PPCM", message: "C'est le PPCM (le plus petit multiple commun). Le PGCD est le plus grand diviseur commun." }] },
          { nom: "Calculer un PPCM", cle: "ppcm", niveau: "facile", poids: 2,
            enonces: ["Calculer PPCM({a} ; {b})."],
            corrige: "{a} = {da} et {b} = {db} : PPCM({a} ; {b}) = <strong>{r}</strong>.",
            erreurs: [{ si: "le PGCD", message: "C'est le PGCD (le plus grand diviseur commun). Le PPCM est le plus petit multiple commun." },
                      { si: "a × b", message: "a × b est un multiple commun, mais pas le plus petit : il faut diviser par le PGCD." }] },
          { nom: "Problème de PGCD", cle: "pb-pgcd", niveau: "difficile",
            enonces: ["{contexte}"],
            corrige: "On cherche un diviseur commun à {a} et {b}, le plus grand possible : PGCD({a} ; {b}) = <strong>{r}</strong>.",
            erreurs: [{ si: "le PPCM", message: "On partage en paquets identiques : on cherche un diviseur commun (PGCD), pas un multiple." }] },
          { nom: "Problème de PPCM", cle: "pb-ppcm", niveau: "difficile",
            enonces: ["{contexte}"],
            corrige: "On cherche le plus petit multiple commun à {a} et {b} : PPCM({a} ; {b}) = <strong>{r}</strong>.",
            erreurs: [{ si: "le PGCD", message: "On cherche quand les deux coïncident : c'est un multiple commun (PPCM)." },
                      { si: "a × b", message: "Ils coïncident aussi avant {ab} : cherche le plus petit multiple commun." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let g, m, n;
        do { g = entier(2, 12); m = entier(2, 9); n = entier(2, 9); } while (m === n || pgcd(m, n) !== 1 || g * m > 200 || g * n > 200);
        const a = g * Math.min(m, n), b = g * Math.max(m, n), P = g, Q = a * b / g;
        const vals = { a: String(a), b: String(b), da: ecrireDecomp(decomposer(a), true), db: ecrireDecomp(decomposer(b), true), ab: nombre(a * b) };
        if (v === "pgcd") return fabriquer(t.V, opts, Object.assign(vals, { r: String(P) }), { type: "nombre", reponse: P, erreurs: [Q] });
        if (v === "ppcm") return fabriquer(t.V, opts, Object.assign(vals, { r: nombre(Q) }), { type: "nombre", reponse: Q, erreurs: [P, a * b] });
        if (v === "pb-pgcd") {
          const c = choix([
            "Un fleuriste a " + a + " roses et " + b + " tulipes. Il veut faire des bouquets identiques en utilisant toutes les fleurs. Combien de bouquets, au maximum, peut-il faire ?",
            "On veut répartir " + a + " stylos et " + b + " cahiers dans des lots identiques, sans reste. Combien de lots, au maximum, peut-on faire ?"]);
          return fabriquer(t.V, opts, Object.assign(vals, { contexte: c, r: String(P) }), { type: "nombre", reponse: P, erreurs: [Q] });
        }
        const c = choix([
          "Deux phares s'allument ensemble à minuit. Le premier s'allume toutes les " + a + " secondes, le second toutes les " + b + " secondes. Au bout de combien de secondes s'allumeront-ils de nouveau ensemble ?",
          "Deux bus partent du même arrêt à 7 h. L'un repasse toutes les " + a + " minutes, l'autre toutes les " + b + " minutes. Au bout de combien de minutes repasseront-ils ensemble ?"]);
        return fabriquer(t.V, opts, Object.assign(vals, { contexte: c, r: nombre(Q) }), { type: "nombre", reponse: Q, erreurs: [P, a * b] });
      }
    },

    /* ---------- 4. Pair ou impair ---------- */
    {
      id: "ari-parite",
      titre: "Pair ou impair ?",
      fiche: `
        <p>Pour un entier n :</p>
        <p class="exemple">· 2n, 2n + 4, 2(n + 3)… sont <strong>pairs</strong> (on peut écrire 2 × un entier) ;<br>
          · 2n + 1, 2n − 1, 2n + 7… sont <strong>impairs</strong> (2 × un entier + 1) ;<br>
          · n(n + 1) est toujours <strong>pair</strong> : de deux entiers consécutifs, l'un est pair ;<br>
          · n + 1, 3n, n²… sont pairs ou impairs selon n : <strong>ça dépend de n</strong>.</p>
        <p class="calcul"><strong>Règles</strong><br>
          pair + pair = pair · impair + impair = pair · pair + impair = impair<br>
          pair × n'importe quoi = pair · impair × impair = impair</p>`,
      modele: {
        valeurs: { expressions: { role: "les expressions", liste: ["2n + k, 2kn, 2n + 2k + 1, n(n + 1), n² + n, (2n + 1)², n + k, kn, n²…"] } },
        calculs: ["écriture sous la forme 2 × entier ou 2 × entier + 1"],
        trous: { expr: "l'expression", rep: "la réponse", raison: "la justification" },
        enonces: ["Soit n un entier. Le nombre {expr} est-il pair, impair, ou cela dépend-il de n ?"],
        reponse: "{rep}",
        corrige: "{raison} : <strong>{rep}</strong>.",
        erreurs: [{ si: "une autre réponse", message: "{raison}." }],
        variantes: [
          { nom: "2n + k", cle: "simple", niveau: "facile", poids: 2 },
          { nom: "Produits et carrés", cle: "produits", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const P = "pair", I = "impair", D = "ça dépend de n";
        let cas;
        if (v === "simple") {
          const k = entier(1, 9), q = entier(2, 5);
          cas = choix([
            ["2n + " + k, k % 2 ? I : P, "2n + " + k + " = 2 × (n + " + (k - k % 2) / 2 + ")" + (k % 2 ? " + 1" : "")],
            [2 * q + "n", P, 2 * q + "n = 2 × " + q + "n"],
            ["2n − 1", I, "2n − 1 = 2 × (n − 1) + 1"],
            ["n + " + k, D, "Si n est pair, n + " + k + " est " + (k % 2 ? "impair" : "pair") + " ; si n est impair, il est " + (k % 2 ? "pair" : "impair")],
            [(2 * q + 1) + "n", D, (2 * q + 1) + "n a la même parité que n"]
          ]);
        } else {
          cas = choix([
            ["n(n + 1)", P, "n et n + 1 sont consécutifs : l'un des deux est pair, donc leur produit aussi"],
            ["n² + n", P, "n² + n = n(n + 1), produit de deux entiers consécutifs"],
            ["(2n + 1)²", I, "(2n + 1)² = 4n² + 4n + 1 = 2(2n² + 2n) + 1"],
            ["4n² + 2n + 3", I, "4n² + 2n + 3 = 2(2n² + n + 1) + 1"],
            ["n²", D, "n² a la même parité que n"],
            ["n² + n + 1", I, "n² + n est pair, donc n² + n + 1 est impair"],
            ["2n(n + 3)", P, "C'est 2 × n(n + 3)"]
          ]);
        }
        const autre = cas[1] === P ? I : cas[1] === I ? P : P;
        return fabriquer(t.V, opts, { expr: cas[0], rep: cas[1], raison: cas[2] },
          { type: "choix", choix: [P, I, D], reponse: cas[1], erreurs: [autre] });
      }
    }
  ];
})();
