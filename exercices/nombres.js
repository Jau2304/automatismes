"use strict";

/* ============================================================
   BANQUE : NOMBRES (puissances, comparaisons, ordres de grandeur,
   conversions d'unités)
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_NOMBRES = (function () {
  const { entier, choix, nombre, arrondi } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel } = OUTILS;

  const P = function (a, n) { return (a < 0 ? "(" + nombre(a) + ")" : nombre(a)) + "<sup>" + nombre(n) + "</sup>"; };

  // Nombre « presque rond » : v × (1 ± 2 à 9 %), écrit avec 3 chiffres significatifs
  function bruiter(v) {
    const r = v * (1 + choix([-1, 1]) * entier(2, 9) / 100);
    const e = Math.floor(Math.log10(Math.abs(r))) - 2;
    return arrondi(Math.round(r / Math.pow(10, e)) * Math.pow(10, e), 6);
  }

  return [

    /* ---------- 1. Règles de calcul sur les puissances ---------- */
    {
      id: "num-puissances",
      titre: "Calculer avec des puissances",
      fiche: `
        <p>Pour un nombre a non nul et des entiers m et n :</p>
        <div class="formule">a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup> &nbsp;·&nbsp; <span class="frac"><span>a<sup>m</sup></span><span>a<sup>n</sup></span></span> = a<sup>m−n</sup> &nbsp;·&nbsp; (a<sup>m</sup>)<sup>n</sup> = a<sup>m×n</sup></div>
        <div class="formule">a<sup>n</sup> × b<sup>n</sup> = (a × b)<sup>n</sup> &nbsp;·&nbsp; a<sup>0</sup> = 1 &nbsp;·&nbsp; a<sup>−n</sup> = <span class="frac"><span>1</span><span>a<sup>n</sup></span></span></div>
        <p class="exemple"><strong>Exemples</strong><br>
          2<sup>3</sup> × 2<sup>5</sup> = 2<sup>8</sup> · 3<sup>7</sup> ÷ 3<sup>2</sup> = 3<sup>5</sup> · (5<sup>2</sup>)<sup>3</sup> = 5<sup>6</sup> · 2<sup>−3</sup> = <span class="frac"><span>1</span><span>8</span></span></p>
        <p class="calcul"><strong>Le signe</strong><br>
          (−2)<sup>3</sup> = (−2) × (−2) × (−2) = −8 : exposant impair, résultat négatif.<br>
          (−2)<sup>4</sup> = 16 : exposant pair, résultat positif. Mais −2<sup>4</sup> = −(2<sup>4</sup>) = −16.</p>
        <p class="piege"><strong>Piège</strong> : a<sup>m</sup> × a<sup>n</sup> n'est pas a<sup>m×n</sup> : on additionne les exposants.</p>`,
      modele: {
        valeurs: {
          base: { role: "la base a", liste: ["2, 3, 5, 7 ou 10"] },
          exposants: { role: "m et n", liste: ["de 2 à 9 (variantes 1 à 3)", "de −5 à 9 en variante 5"] },
          signe: { role: "variante 6", liste: ["base de 2 à 5, exposant de 2 à 4"] }
        },
        calculs: ["exposant obtenu par la règle de calcul"],
        trous: { a: "la base", m: "m", n: "n", am: "a puissance m", an: "a puissance n", r: "le résultat", mn: "m + n", ab: "a × b", b: "b", bn: "b puissance n", expr: "l'expression" },
        reponse: "{r}",
        variantes: [
          { nom: "Produit a^m × a^n", cle: "produit", niveau: "facile", poids: 2,
            enonces: ["Compléter : {am} × {an} = {a}<sup>…</sup>"], consigne: "Donne l'exposant.",
            corrige: "On additionne les exposants : {m} + {n} = <strong>{r}</strong>.",
            erreurs: [{ si: "m × n", message: "On additionne les exposants (on ne les multiplie pas)." }] },
          { nom: "Quotient a^m ÷ a^n", cle: "quotient", niveau: "facile", poids: 2,
            enonces: ["Compléter : " + F("{am}", "{an}") + " = {a}<sup>…</sup>"], consigne: "Donne l'exposant.",
            corrige: "On soustrait les exposants : {m} − {n} = <strong>{r}</strong>.",
            erreurs: [{ si: "m + n", message: "Pour un quotient, on soustrait les exposants." },
                      { si: "n − m", message: "C'est l'exposant du haut moins celui du bas : {m} − {n}." }] },
          { nom: "Puissance de puissance (a^m)^n", cle: "puissance", niveau: "facile",
            enonces: ["Compléter : ({am})<sup>{n}</sup> = {a}<sup>…</sup>"], consigne: "Donne l'exposant.",
            corrige: "On multiplie les exposants : {m} × {n} = <strong>{r}</strong>.",
            erreurs: [{ si: "m + n", message: "Pour une puissance de puissance, on multiplie les exposants." }] },
          { nom: "Même exposant a^n × b^n", cle: "meme-exposant", niveau: "difficile",
            enonces: ["Compléter : {an} × {bn} = {ab}<sup>…</sup>"], consigne: "Donne l'exposant.",
            corrige: "Même exposant : {an} × {bn} = ({a} × {b})<sup>{n}</sup> = {ab}<sup>{n}</sup>. Réponse : <strong>{r}</strong>.",
            erreurs: [{ si: "2n", message: "Les exposants ne s'additionnent pas ici : les bases sont différentes, on regroupe ({a} × {b})<sup>{n}</sup>." }] },
          { nom: "Exposant négatif ou nul", cle: "negatif", niveau: "difficile",
            enonces: ["Calculer {expr}."], consigne: "Donne un entier ou une fraction irréductible.",
            corrige: "{expr} = <strong>{rHTML}</strong>.",
            astuce: "a<sup>−n</sup> = 1 ÷ a<sup>n</sup> : un exposant négatif donne l'inverse, pas un nombre négatif.",
            erreurs: [{ si: "−a^n", message: "Un exposant négatif ne rend pas le nombre négatif : c'est l'inverse." },
                      { si: "−a × n", message: "a<sup>−n</sup> n'est pas un produit : c'est 1 ÷ a<sup>n</sup>." }] },
          { nom: "Signe : (−a)^n ou −a^n", cle: "signe", niveau: "difficile",
            enonces: ["Calculer {expr}."],
            corrige: "{detail} = <strong>{r}</strong>.",
            erreurs: [{ si: "l'opposé", message: "Attention au signe : {regle}" }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = choix([2, 3, 5, 7, 10]);
        if (v === "produit" || v === "quotient" || v === "puissance") {
          let m = entier(2, 9), n = entier(2, v === "puissance" ? 5 : 9);
          if (v === "quotient" && !t.difficile && m <= n) { const s = m; m = n + 1; n = Math.min(s, m - 1); }
          const r = v === "produit" ? m + n : v === "quotient" ? m - n : m * n;
          return fabriquer(t.V, opts, { a: String(a), m: nombre(m), n: nombre(n), am: P(a, m), an: P(a, n), r: nombre(r) }, {
            type: "nombre", reponse: r,
            erreurs: v === "produit" ? [m * n] : v === "quotient" ? [m + n, n - m] : [m + n]
          });
        }
        if (v === "meme-exposant") {
          const p = choix([[2, 5], [5, 2], [2, 3], [3, 3], [4, 5], [2, 7]]), n = entier(2, 9);
          return fabriquer(t.V, opts, { a: String(p[0]), b: String(p[1]), an: P(p[0], n), bn: P(p[1], n), ab: String(p[0] * p[1]), n: String(n), r: String(n) },
            { type: "nombre", reponse: n, erreurs: [2 * n] });
        }
        if (v === "negatif") {
          const b = choix([2, 3, 4, 5, 10]), n = choix([0, -1, -1, -2, -2, -3]);
          const nn = b === 10 ? Math.max(n, -3) : (b >= 4 ? Math.max(n, -2) : n);
          const val = Math.pow(b, nn), den = Math.pow(b, -nn);
          return fabriquer(t.V, opts, { expr: P(b, nn), r: nn === 0 ? "1" : fracTexte(1, den), rHTML: nn === 0 ? "1" : F(1, b + (nn < -1 ? "<sup>" + (-nn) + "</sup>" : "")) + (nn < -1 ? " = " + F(1, den) : "") },
            { type: "fraction", reponse: val, erreurs: [nn === 0 ? null : -den, nn === 0 ? null : b * nn] });
        }
        const b = entier(2, 5), n = entier(2, 4), parenthese = Math.random() < 0.5;
        const r = parenthese ? Math.pow(-b, n) : -Math.pow(b, n);
        const detail = parenthese
          ? "(" + "−" + b + ")<sup>" + n + "</sup> = " + Array(n).fill("(−" + b + ")").join(" × ")
          : "−" + b + "<sup>" + n + "</sup> = −(" + Array(n).fill(String(b)).join(" × ") + ")";
        return fabriquer(t.V, opts, {
          expr: parenthese ? "(−" + b + ")<sup>" + n + "</sup>" : "−" + b + "<sup>" + n + "</sup>", detail: detail, r: nombre(r),
          regle: parenthese ? "(−" + b + ")<sup>" + n + "</sup> : l'exposant porte sur −" + b + ", " + (n % 2 ? "exposant impair, résultat négatif." : "exposant pair, résultat positif.")
                            : "−" + b + "<sup>" + n + "</sup> : l'exposant ne porte que sur " + b + ", le signe − reste devant."
        }, { type: "nombre", reponse: r, erreurs: [-r] });
      }
    },

    /* ---------- 2. Comparer deux nombres ---------- */
    {
      id: "num-comparer",
      titre: "Comparer deux nombres",
      fiche: `
        <p>Pour comparer deux nombres, on les écrit <strong>sous la même forme</strong> :</p>
        <p class="exemple">· en écriture décimale : <span class="frac"><span>3</span><span>4</span></span> = 0,75 &gt; 0,7<br>
          · avec le même dénominateur : <span class="frac"><span>5</span><span>7</span></span> = <span class="frac"><span>20</span><span>28</span></span> et <span class="frac"><span>3</span><span>4</span></span> = <span class="frac"><span>21</span><span>28</span></span>, donc <span class="frac"><span>3</span><span>4</span></span> est le plus grand<br>
          · avec la même puissance de 10 : 3,2 × 10<sup>4</sup> = 32 000 et 5 × 10<sup>3</sup> = 5 000</p>
        <p>On peut aussi étudier le <strong>signe de la différence</strong> : si a − b &gt; 0, alors a &gt; b.</p>
        <p class="piege"><strong>Piège</strong> : chez les négatifs, c'est l'inverse : −0,3 &lt; −0,25, car −0,3 est plus loin de 0.</p>`,
      modele: {
        valeurs: {
          decimal: { role: "variante 1", liste: ["une fraction simple (dénominateur 2, 4, 5, 8, 10, 20, 25) et un décimal proche"] },
          fractions: { role: "variante 2", liste: ["deux fractions de dénominateurs 3 à 9, proches"] },
          negatifs: { role: "variante 3", liste: ["deux décimaux négatifs à 1 ou 2 décimales"] },
          puissances: { role: "variante 4", liste: ["a × 10^m et b × 10^n, a et b de 1 à 9,9, m et n de 2 à 5"] }
        },
        calculs: ["les deux nombres sont différents"],
        trous: { A: "premier nombre", B: "second nombre", detail: "les deux nombres écrits sous la même forme", r: "le plus grand", rTexte: "le plus grand, écrit comme dans l'énoncé" },
        enonces: ["Quel est le plus grand des deux nombres {A} et {B} ?"],
        consigne: "Écris le plus grand des deux, sous la forme de ton choix.",
        reponse: "{rTexte}",
        corrige: "{detail}. Le plus grand est <strong>{rTexte}</strong>.",
        erreurs: [{ si: "le plus petit", message: "C'est le plus petit des deux." }],
        variantes: [
          { nom: "Fraction et décimal", cle: "decimal", niveau: "facile", poids: 2 },
          { nom: "Deux fractions", cle: "fractions", niveau: "facile" },
          { nom: "Deux négatifs", cle: "negatifs", niveau: "difficile",
            astuce: "Chez les négatifs, le plus grand est celui qui est le plus proche de 0." },
          { nom: "Écritures avec puissances de 10", cle: "puissances", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a, b, A, B, ta, tb, detail;
        if (v === "decimal") {
          const d = choix([2, 4, 5, 8, 10, 20, 25]);
          let n; do { n = entier(1, d - 1); } while (M.pgcd(n, d) !== 1);
          a = n / d; b = arrondi(a + choix([-1, 1]) * choix([0.01, 0.02, 0.05, 0.1]), 3);
          if (b <= 0 || b >= 1) b = arrondi(a + 0.05, 3);
          A = F(n, d); ta = n + "/" + d; B = nombre(b); tb = nombre(b);
          detail = F(n, d) + " = " + nombre(a) + " et " + nombre(b);
        } else if (v === "fractions") {
          let n1, d1, n2, d2;
          do { d1 = entier(3, 9); d2 = entier(3, 9); n1 = entier(1, d1 - 1); n2 = entier(1, d2 - 1); }
          while (d1 === d2 || M.pgcd(n1, d1) !== 1 || M.pgcd(n2, d2) !== 1 || n1 * d2 === n2 * d1 || Math.abs(n1 / d1 - n2 / d2) > 0.15);
          a = n1 / d1; b = n2 / d2; A = F(n1, d1); B = F(n2, d2); ta = n1 + "/" + d1; tb = n2 + "/" + d2;
          const dc = d1 * d2 / M.pgcd(d1, d2);
          detail = "Même dénominateur : " + A + " = " + F(n1 * dc / d1, dc) + " et " + B + " = " + F(n2 * dc / d2, dc);
        } else if (v === "negatifs") {
          do { a = -entier(1, 99) / 100; b = -entier(1, 9) / 10; } while (a === b || Math.abs(a - b) > 0.2);
          if (Math.random() < 0.5) { const s = a; a = b; b = s; }
          A = nombre(a); B = nombre(b); ta = A; tb = B;
          detail = "Les deux sont négatifs : le plus grand est le plus proche de 0";
        } else {
          let m, n, x, y;
          do { x = entier(10, 99) / 10; y = entier(10, 99) / 10; m = entier(2, 5); n = entier(2, 5); } while (m === n || x * Math.pow(10, m) === y * Math.pow(10, n));
          a = arrondi(x * Math.pow(10, m)); b = arrondi(y * Math.pow(10, n));
          A = nombre(x) + " × 10<sup>" + m + "</sup>"; B = nombre(y) + " × 10<sup>" + n + "</sup>"; ta = A; tb = B;
          detail = A + " = " + nombre(a) + " et " + B + " = " + nombre(b);
        }
        const aPlus = a > b;
        return fabriquer(t.V, opts, { A: A, B: B, detail: detail, rTexte: aPlus ? (v === "puissances" ? nombre(a) : ta) : (v === "puissances" ? nombre(b) : tb) },
          { type: "nombre", reponse: aPlus ? a : b, erreurs: [aPlus ? b : a] });
      }
    },

    /* ---------- 3. Ordre de grandeur ---------- */
    {
      id: "num-ordre-grandeur",
      titre: "Donner un ordre de grandeur",
      fiche: `
        <p>Pour estimer un résultat sans le calculer exactement, on <strong>arrondit chaque nombre</strong> à une valeur simple (un seul chiffre non nul), puis on calcule de tête.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          312 × 0,49 ≈ 300 × 0,5 = 150<br>
          2 985 ÷ 31 ≈ 3 000 ÷ 30 = 100<br>
          4 articles à 19,90 € ≈ 4 × 20 = 80 €</p>
        <p class="calcul"><strong>À quoi ça sert</strong><br>
          À vérifier qu'un résultat est plausible : si on trouve 1 500 pour 312 × 0,49, il y a une erreur de virgule.</p>
        <p class="piege"><strong>Piège</strong> : multiplier par 0,49, c'est à peu près prendre la moitié : le résultat est plus petit que 312.</p>`,
      modele: {
        valeurs: {
          facteurs: { role: "les nombres de l'énoncé", liste: ["valeurs rondes (2 à 9 × une puissance de 10, ou 0,5, 0,25…) modifiées de 2 à 9 %, écrites avec 3 chiffres significatifs"] },
          marge: { role: "réponses acceptées", liste: ["toute valeur à 35 % près du calcul avec les valeurs arrondies"] }
        },
        calculs: ["ordre de grandeur = calcul fait avec les valeurs arrondies"],
        trous: { expr: "le calcul", arrondi: "le même calcul avec les valeurs arrondies", r: "l'ordre de grandeur", n: "nombre d'articles", p: "prix d'un article", pr: "prix arrondi" },
        reponse: "{r}",
        consigne: "Donne une valeur approchée simple, sans poser le calcul.",
        astuce: "Arrondis chaque nombre à une valeur simple, puis calcule de tête.",
        variantes: [
          { nom: "Produit", cle: "produit", niveau: "facile", poids: 2,
            enonces: ["Donner un ordre de grandeur de {expr}."],
            corrige: "{expr} ≈ {arrondi} = <strong>{r}</strong>.",
            erreurs: [{ si: "10 fois trop grand ou trop petit", message: "Erreur de puissance de 10 : vérifie la place de la virgule." }] },
          { nom: "Quotient", cle: "quotient", niveau: "difficile",
            enonces: ["Donner un ordre de grandeur de {expr}."],
            corrige: "{expr} ≈ {arrondi} = <strong>{r}</strong>.",
            erreurs: [{ si: "10 fois trop grand ou trop petit", message: "Erreur de puissance de 10 : vérifie la place de la virgule." }] },
          { nom: "Prix de plusieurs articles", cle: "prix", niveau: "facile",
            enonces: ["Un article coûte {p} €. Donner un ordre de grandeur du prix de {n} articles."],
            corrige: "{n} × {p} ≈ {n} × {pr} = <strong>{r}</strong> €.",
            erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "prix") {
          const pr = choix([2, 3, 5, 10, 15, 20, 30, 40, 50]), p = arrondi(pr - choix([0.01, 0.05, 0.1, 0.2, 0.5]), 2), n = entier(3, 9);
          const r = n * pr;
          return fabriquer(t.V, opts, { p: nombre(p), n: String(n), pr: String(pr), r: nombre(r) }, { type: "nombre", reponse: r, marge: 0.35, erreurs: [] });
        }
        const ronde = function () { return choix([2, 3, 4, 5, 6, 8]) * Math.pow(10, entier(-1, 3)); };
        let x, y, r;
        if (v === "produit") {
          x = ronde(); y = choix([0.5, 0.25, 0.2, 2, 3, 4, 5, 20, 30, 50]); r = arrondi(x * y, 6);
        } else {
          y = choix([2, 3, 4, 5, 20, 30, 40, 50]); r = choix([2, 3, 5, 10, 20, 50, 100, 200]); x = arrondi(r * y, 6);
        }
        const xb = bruiter(x), yb = bruiter(y);
        const op = v === "produit" ? " × " : " ÷ ";
        return fabriquer(t.V, opts, { expr: nombre(xb) + op + nombre(yb), arrondi: nombre(x) + op + nombre(y), r: nombre(r) },
          { type: "nombre", reponse: r, marge: 0.35, erreurs: [r * 10] });
      }
    },

    /* ---------- 4. Conversions d'unités ---------- */
    {
      id: "num-conversions",
      titre: "Convertir des unités",
      fiche: `
        <p><strong>Longueurs, masses, capacités</strong> : on passe d'une unité à la suivante en multipliant ou divisant par 10.</p>
        <div class="formule">km · hm · dam · <strong>m</strong> · dm · cm · mm</div>
        <p><strong>Aires</strong> : par 100 d'une unité à la suivante (1 m² = 100 dm² = 10 000 cm²).<br>
          <strong>Volumes</strong> : par 1 000 (1 m³ = 1 000 dm³) ; 1 dm³ = 1 L et 1 cm³ = 1 mL.</p>
        <p><strong>Durées</strong> : 1 h = 60 min, donc 0,5 h = 30 min, 0,25 h = 15 min, 0,1 h = 6 min.<br>
          <strong>Vitesses</strong> : 1 m/s = 3,6 km/h (on multiplie par 3,6 pour passer en km/h).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          3,5 km = 3 500 m · 2 m² = 20 000 cm² · 1,5 h = 90 min · 72 km/h = 72 ÷ 3,6 = 20 m/s</p>
        <p class="piege"><strong>Piège</strong> : 1,5 h ce n'est pas 1 h 50 min, c'est 1 h 30 min.</p>`,
      modele: {
        valeurs: {
          simples: { role: "variantes 1 à 3", liste: ["longueur : km, m, cm, mm", "masse : t, kg, g, mg", "capacité : L, dL, cL, mL", "valeur : décimal à 1 ou 2 chiffres significatifs"] },
          difficiles: { role: "variantes 4 à 7", liste: ["aire : m² ↔ dm² ↔ cm²", "volume : m³, dm³, L, cm³, mL", "durée : heures décimales ↔ minutes", "vitesse : km/h ↔ m/s (multiples de 3,6)"] }
        },
        calculs: ["coefficient de conversion entre les deux unités"],
        trous: { x: "la valeur de départ", u1: "unité de départ", u2: "unité d'arrivée", r: "le résultat", coef: "« × 1 000 » par exemple", explication: "le rappel d'unités utile" },
        enonces: ["Compléter : {x} {u1} = … {u2}"],
        reponse: "{r}",
        consigne: "Donne le nombre (sans l'unité).",
        corrige: "{explication} : {x} {u1} = {x} {coef} = <strong>{r}</strong> {u2}.",
        erreurs: [{ si: "multiplié au lieu de divisé (ou l'inverse)", message: "Tu as fait l'opération inverse : passe-t-on à une unité plus grande ou plus petite ?" },
                  { si: "coefficient de 10 trop petit ou trop grand", message: "Attention au nombre de zéros : {explication}." }],
        variantes: [
          { nom: "Longueurs", cle: "longueur", niveau: "facile" },
          { nom: "Masses", cle: "masse", niveau: "facile" },
          { nom: "Capacités", cle: "capacite", niveau: "facile" },
          { nom: "Aires", cle: "aire", niveau: "difficile" },
          { nom: "Volumes", cle: "volume", niveau: "difficile" },
          { nom: "Durées", cle: "duree", niveau: "difficile",
            erreurs: [{ si: "divisé au lieu de multiplié (ou l'inverse)", message: "Tu as fait l'opération inverse : 1 h = 60 min, donc des heures vers les minutes on multiplie par 60." },
                      { si: "lecture « 1,5 h = 1 h 50 min »", message: "Une heure compte 60 minutes, pas 100 : 0,5 h = 30 min." }] },
          { nom: "Vitesses", cle: "vitesse", niveau: "difficile",
            erreurs: [{ si: "multiplié au lieu de divisé (ou l'inverse)", message: "Pour passer de m/s à km/h on multiplie par 3,6 ; dans l'autre sens on divise." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const ECHELLES = {
          longueur: { u: { km: 1000, m: 1, cm: 0.01, mm: 0.001 }, rappel: "1 km = 1 000 m, 1 m = 100 cm, 1 cm = 10 mm" },
          masse: { u: { t: 1e6, kg: 1000, g: 1, mg: 0.001 }, rappel: "1 t = 1 000 kg, 1 kg = 1 000 g, 1 g = 1 000 mg" },
          capacite: { u: { L: 1, dL: 0.1, cL: 0.01, mL: 0.001 }, rappel: "1 L = 10 dL = 100 cL = 1 000 mL" },
          aire: { u: { "m²": 1, "dm²": 0.01, "cm²": 0.0001 }, rappel: "1 m² = 100 dm² = 10 000 cm²" },
          volume: { u: { "m³": 1000, "dm³": 1, L: 1, "cm³": 0.001, mL: 0.001 }, rappel: "1 m³ = 1 000 dm³, 1 dm³ = 1 L, 1 cm³ = 1 mL" }
        };
        if (v === "duree") {
          const versMin = Math.random() < 0.6;
          const h = choix([0.25, 0.5, 0.75, 1.5, 2.5, 0.1, 0.2, 1.25, 3.5, 0.4]);
          const x = versMin ? h : h * 60, r = versMin ? h * 60 : h;
          return fabriquer(t.V, opts, { x: nombre(x), u1: versMin ? "h" : "min", u2: versMin ? "min" : "h", r: nombre(r),
              coef: versMin ? "× 60" : "÷ 60", explication: "1 h = 60 min" },
            { type: "nombre", forme: "decimal", reponse: r, erreurs: [versMin ? arrondi(h / 60, 4) : x * 60, versMin ? arrondi(Math.floor(h) * 60 + arrondi(h - Math.floor(h), 2) * 100) : null] });
        }
        if (v === "vitesse") {
          const ms = choix([5, 10, 15, 20, 25, 30]), versMs = Math.random() < 0.5;
          const x = versMs ? arrondi(ms * 3.6) : ms, r = versMs ? ms : arrondi(ms * 3.6);
          return fabriquer(t.V, opts, { x: nombre(x), u1: versMs ? "km/h" : "m/s", u2: versMs ? "m/s" : "km/h", r: nombre(r),
              coef: versMs ? "÷ 3,6" : "× 3,6", explication: "1 m/s = 3,6 km/h" },
            { type: "nombre", forme: "decimal", reponse: r, erreurs: [versMs ? arrondi(x * 3.6, 2) : arrondi(x / 3.6, 4), null] });
        }
        const E = ECHELLES[v], noms = Object.keys(E.u);
        let u1, u2;
        do { u1 = choix(noms); u2 = choix(noms); } while (u1 === u2 || E.u[u1] === E.u[u2] || Math.max(E.u[u1] / E.u[u2], E.u[u2] / E.u[u1]) > (v === "aire" ? 1e4 : 1e6));
        const k = arrondi(E.u[u1] / E.u[u2], 9);
        const x = choix([1.5, 2, 2.5, 3, 0.5, 0.25, 4, 12, 35, 0.8, 7, 250, 60]);
        const r = arrondi(x * k, 9);
        if (r > 1e7 || r < 1e-4) return this.generer(opts);
        return fabriquer(t.V, opts, { x: nombre(x), u1: u1, u2: u2, r: nombre(r), coef: k >= 1 ? "× " + nombre(k) : "÷ " + nombre(arrondi(1 / k, 9)), explication: E.rappel },
          { type: "nombre", forme: "decimal", reponse: r, erreurs: [arrondi(x / k, 9), arrondi(r * 10, 9)] });
      }
    },
    /* ---------- 5. Priorités opératoires ---------- */
    {
      id: "num-priorites",
      titre: "Priorités opératoires",
      fiche: `
        <p>On effectue les calculs dans cet ordre :</p>
        <div class="formule">1. parenthèses · 2. puissances · 3. × et ÷ · 4. + et −</div>
        <p>À priorité égale, on calcule de gauche à droite.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          7 + 3 × 4 = 7 + 12 = 19 (et pas 10 × 4)<br>
          (7 + 3) × 4 = 10 × 4 = 40<br>
          20 − 2 × 3² = 20 − 2 × 9 = 20 − 18 = 2</p>
        <p class="piege"><strong>Piège</strong> : −3² = −9 (le carré porte seulement sur 3), mais (−3)² = 9.</p>`,
      modele: {
        valeurs: {
          nombres: { role: "les nombres", liste: ["entiers de −9 à 12 ; résultats entiers"] }
        },
        calculs: ["calcul dans l'ordre des priorités"],
        trous: { expr: "l'expression", etapes: "le calcul étape par étape", r: "le résultat" },
        enonces: ["Calculer {expr}."],
        reponse: "{r}",
        corrige: "{expr} = {etapes} = <strong>{r}</strong>.",
        erreurs: [{ si: "calcul de gauche à droite sans priorités", message: "Attention aux priorités : la multiplication (ou la puissance) passe avant l'addition et la soustraction." }],
        variantes: [
          { nom: "a + b × c", cle: "produit", niveau: "facile", poids: 2 },
          { nom: "Avec parenthèses", cle: "parentheses", niveau: "facile", poids: 2 },
          { nom: "Avec une puissance", cle: "puissance", niveau: "difficile",
            astuce: "Les puissances passent avant les multiplications : on calcule le carré d'abord." },
          { nom: "Quotient", cle: "quotient", niveau: "difficile",
            astuce: "Un trait de fraction joue le rôle de parenthèses : on calcule le numérateur et le dénominateur séparément." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const R = function (n) { return n < 0 ? "(" + nombre(n) + ")" : nombre(n); };
        let expr, etapes, r, faux;
        if (v === "produit") {
          const a = entier(-9, 12), b = entier(2, 9), c = entier(-6, 9), moins = Math.random() < 0.5;
          r = moins ? a - b * c : a + b * c; faux = moins ? (a - b) * c : (a + b) * c;
          expr = nombre(a) + (moins ? " − " : " + ") + b + " × " + R(c);
          etapes = nombre(a) + (moins ? " − " : " + ") + R(b * c);
        } else if (v === "parentheses") {
          const a = entier(-6, 9), b = entier(-6, 9), c = entier(2, 6), d = entier(-9, 9);
          r = (a + b) * c - d; faux = a + b * c - d;
          expr = "(" + nombre(a) + " + " + R(b) + ") × " + c + " − " + R(d);
          etapes = nombre(a + b) + " × " + c + " − " + R(d) + " = " + nombre((a + b) * c) + " − " + R(d);
        } else if (v === "puissance") {
          const a = entier(10, 40), b = entier(2, 4), c = entier(2, 4), negatif = Math.random() < 0.4;
          if (negatif) {
            const k = entier(2, 6); expr = nombre(a) + " − " + k + "²"; r = a - k * k; faux = a + k * k;
            etapes = nombre(a) + " − " + k * k;
          } else {
            expr = nombre(a) + " − " + b + " × " + c + "²"; r = a - b * c * c; faux = (a - b * c) * (a - b * c) === r ? null : Math.pow(b * c, 2) * -1 + a; faux = a - (b * c) * (b * c);
            etapes = nombre(a) + " − " + b + " × " + c * c + " = " + nombre(a) + " − " + b * c * c;
          }
        } else {
          let d, e, num, a, b, c;
          do { d = entier(2, 9); e = entier(-5, 5); a = entier(-10, 20); b = entier(2, 5); c = entier(-4, 6); num = a + b * c; }
          while (d - e === 0 || num % (d - e) !== 0 || num === 0);
          r = num / (d - e); faux = (a + b) * c / (d - e);
          expr = F(nombre(a) + " + " + b + " × " + R(c), d + " − " + R(e));
          etapes = F(nombre(a) + " + " + R(b * c), nombre(d - e)) + " = " + F(nombre(num), nombre(d - e));
        }
        return fabriquer(t.V, opts, { expr: expr, etapes: etapes, r: nombre(r) }, { type: "nombre", reponse: r, erreurs: [faux] });
      }
    },

    /* ---------- 6. Arrondir ---------- */
    {
      id: "num-arrondi",
      titre: "Arrondir un nombre",
      fiche: `
        <p>Pour arrondir, on regarde le <strong>chiffre juste après</strong> le rang demandé :</p>
        <p class="exemple">· 0, 1, 2, 3 ou 4 : on garde le chiffre du rang tel quel ;<br>
          · 5, 6, 7, 8 ou 9 : on ajoute 1 au chiffre du rang.</p>
        <p class="exemple"><strong>Exemples</strong> avec 3,14159<br>
          à l'unité : 3 · au dixième : 3,1 · au centième : 3,14 · au millième : 3,142</p>
        <p class="calcul"><strong>Les 9</strong><br>
          2,996 au centième : le 9 des centièmes devient 10 → 3,00 (soit 3).</p>
        <p class="piege"><strong>Piège</strong> : arrondir n'est pas couper (tronquer) : 7,58 au dixième donne 7,6, pas 7,5.</p>`,
      modele: {
        valeurs: {
          nombre: { role: "le nombre", liste: ["décimal à 4 chiffres après la virgule, partie entière de 0 à 99", "variante 2 : le chiffre arrondi est un 9 qui « déborde »"] },
          rang: { role: "le rang", liste: ["unité, dixième, centième, millième"] }
        },
        calculs: ["arrondi au rang demandé"],
        trous: { x: "le nombre", rang: "le rang", suivant: "le chiffre qui suit", r: "l'arrondi", regle: "on garde / on ajoute 1" },
        enonces: ["Arrondir {x} {rang}."],
        reponse: "{r}",
        corrige: "Le chiffre qui suit est {suivant} : {regle}. Arrondi {rang} : <strong>{r}</strong>.",
        erreurs: [{ si: "troncature", message: "Le chiffre suivant est {suivant} (5 ou plus) : on ajoute 1, on ne coupe pas simplement." },
                  { si: "arrondi au mauvais rang", message: "Vérifie le rang : dixième = 1 chiffre après la virgule, centième = 2, millième = 3." }],
        variantes: [
          { nom: "Arrondi simple", cle: "simple", niveau: "facile", poids: 3 },
          { nom: "Avec des 9 qui débordent", cle: "neuf", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const RANGS = [["à l'unité", 0], ["au dixième", 1], ["au centième", 2], ["au millième", 3]];
        const rg = v === "neuf" ? choix(RANGS.slice(1, 3)) : choix(RANGS);
        let x;
        if (v === "neuf") {
          const ent = entier(0, 99), p = rg[1];
          // chiffres : ... 9 au rang p, suivant ≥ 5
          const avant = p === 1 ? "" : String(entier(0, 8));
          x = Number(ent + "." + avant + "9" + entier(5, 9) + (p === 1 ? String(entier(0, 9)) : ""));
        } else x = entier(0, 99) + entier(1, 9999) / 10000;
        x = arrondi(x, 6);
        const k = Math.pow(10, rg[1]);
        const r = arrondi(Math.round(x * k + 1e-9) / k, 6), tronc = arrondi(Math.floor(x * k + 1e-9) / k, 6);
        const suivant = Math.floor(x * k * 10 + 1e-9) % 10;
        const autreRang = arrondi(Math.round(x * k * 10 + 1e-9) / (k * 10), 6);
        return fabriquer(t.V, opts, { x: nombre(x), rang: rg[0], suivant: String(suivant), r: nombre(r),
            regle: suivant >= 5 ? "on ajoute 1 au chiffre du rang" : "on garde le chiffre du rang" },
          { type: "nombre", forme: "decimal", reponse: r, erreurs: [tronc, autreRang] });
      }
    },

    /* ---------- 7. Écriture scientifique ---------- */
    {
      id: "num-scientifique",
      titre: "Écriture scientifique",
      fiche: `
        <p>L'écriture scientifique d'un nombre est :</p>
        <div class="formule">a × 10<sup>n</sup> avec 1 ≤ a &lt; 10 et n entier</div>
        <p class="exemple"><strong>Exemples</strong><br>
          32 000 = 3,2 × 10<sup>4</sup> (la virgule recule de 4 rangs)<br>
          0,000 45 = 4,5 × 10<sup>−4</sup> (la virgule avance de 4 rangs)<br>
          (3 × 10<sup>4</sup>) × (2 × 10<sup>−6</sup>) = 6 × 10<sup>−2</sup></p>
        <p class="calcul"><strong>Au clavier</strong><br>
          3,2 × 10<sup>4</sup> s'écrit 3,2×10^4 et 4,5 × 10<sup>−4</sup> s'écrit 4,5×10^−4.</p>
        <p class="piege"><strong>Piège</strong> : 32 × 10<sup>3</sup> est égal, mais ce n'est pas une écriture scientifique (32 n'est pas entre 1 et 10).</p>`,
      modele: {
        valeurs: {
          a: { role: "le nombre a", liste: ["de 1 à 9,9 (1 ou 2 chiffres significatifs)"] },
          n: { role: "l'exposant", liste: ["grands nombres : 3 à 8", "petits nombres : −6 à −2"] }
        },
        calculs: ["déplacement de la virgule"],
        trous: { x: "le nombre", sci: "son écriture scientifique", a: "a", n: "n", explic: "le déplacement de la virgule", r: "le résultat" },
        variantes: [
          { nom: "Grand nombre → écriture scientifique", cle: "grand", niveau: "facile", poids: 2,
            enonces: ["Donner l'écriture scientifique de {x}."], reponse: "{sci}",
            consigne: "Touche ^ pour l'exposant (par exemple 3,2×10^4).",
            corrige: "{explic} : {x} = <strong>{sci}</strong>.",
            erreurs: [{ si: "exposant de signe faux", message: "Pour un grand nombre, l'exposant est positif." }] },
          { nom: "Petit nombre → écriture scientifique", cle: "petit", niveau: "difficile",
            enonces: ["Donner l'écriture scientifique de {x}."], reponse: "{sci}",
            consigne: "Touche ^ pour l'exposant (par exemple 4,5×10^−4).",
            corrige: "{explic} : {x} = <strong>{sci}</strong>.",
            erreurs: [{ si: "exposant positif", message: "Pour un nombre plus petit que 1, l'exposant est négatif." }] },
          { nom: "Écriture scientifique → décimal", cle: "decimal", niveau: "facile",
            enonces: ["Donner l'écriture décimale de {sci}."], reponse: "{x}",
            corrige: "{explic} : {sci} = <strong>{x}</strong>.",
            erreurs: [{ si: "virgule déplacée dans le mauvais sens", message: "Avec 10<sup>{n}</sup>, la virgule se déplace de {nAbs} rangs vers la {sens}." }] },
          { nom: "Produit en écriture scientifique", cle: "produit", niveau: "difficile",
            enonces: ["Donner l'écriture scientifique de {expr}."], reponse: "{sci}",
            consigne: "Touche ^ pour l'exposant.",
            corrige: "On multiplie les nombres entre eux et les puissances de 10 entre elles : {explic} = <strong>{sci}</strong>.",
            erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const ecr = function (a, n) { return nombre(a) + " × 10<sup>" + nombre(n) + "</sup>"; };
        const d = { type: "expression", lettres: [], forme: "scientifique", touches: ["^"] };
        if (v === "produit") {
          let a1, a2, n1, n2;
          do { a1 = choix([1.5, 2, 3, 4, 5, 1.2, 2.5]); a2 = choix([2, 3, 4, 1.5, 2.5]); n1 = entier(-6, 8); n2 = entier(-6, 8); } while (a1 * a2 >= 10 || n1 + n2 === 0);
          const a = arrondi(a1 * a2, 6), n = n1 + n2;
          return fabriquer(t.V, opts, { expr: "(" + ecr(a1, n1) + ") × (" + ecr(a2, n2) + ")", sci: ecr(a, n), explic: "(" + nombre(a1) + " × " + nombre(a2) + ") × 10<sup>" + nombre(n1) + " + " + (n2 < 0 ? "(" + nombre(n2) + ")" : n2) + "</sup>" },
            Object.assign(d, { reponseFonction: function () { return a * Math.pow(10, n); }, erreurs: [] }));
        }
        const a = choix([entier(1, 9), entier(11, 99) / 10]);
        const n = v === "petit" ? -entier(2, 6) : v === "grand" ? entier(3, 8) : choix([entier(2, 6), -entier(2, 4)]);
        const x = arrondi(a * Math.pow(10, n), 12);
        // écriture décimale complète (nombre() limite les décimales)
        const xTxt = n >= 0 ? nombre(x) : x.toFixed(-n + (Number.isInteger(a) ? 0 : 1)).replace(".", ",").replace(/,(\d+)/, function (m, d) { return "," + d.replace(/(\d{3})(?=\d)/g, "$1 "); });
        const explic = n > 0 ? "La virgule se déplace de " + n + " rangs" : "La virgule se déplace de " + (-n) + " rangs";
        if (v === "decimal") {
          return fabriquer(t.V, opts, { x: xTxt, sci: ecr(a, n), n: nombre(n), nAbs: String(Math.abs(n)), sens: n > 0 ? "droite" : "gauche", explic: explic + (n > 0 ? " vers la droite" : " vers la gauche") },
            { type: "nombre", forme: "decimal", reponse: x, erreurs: [arrondi(a * Math.pow(10, -n), 12)] });
        }
        return fabriquer(t.V, opts, { x: xTxt, sci: ecr(a, n), explic: explic },
          Object.assign(d, { reponseFonction: function () { return x; }, erreurs: [function () { return a * Math.pow(10, -n); }] }));
      }
    }
  ];
})();
