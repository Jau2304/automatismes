"use strict";

/* ============================================================
   BANQUE : ALGÈBRE (inéquations, formules, signe d'un produit)
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_ALGEBRE = (function () {
  const { entier, choix, nombre, arrondi, pgcd } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, affine, nz, INF, ensembleSigne, complement, SYMB, poly, fonctionPoly,
          etapes, phraseEtape, premierDegre, PHRASES_ETAPES, SYMB_HTML, SYMB_INVERSE, coefX, terme, finirPremierDegre } = OUTILS;

  const plusB = function (b) { return b >= 0 ? " + " + b : " − " + (-b); };
  const OPP = { ">": "<", ">=": "<=", "<": ">", "<=": ">=" };

  return [

    /* ---------- 1. Inéquations du premier degré ---------- */
    {
      id: "lit-inequations",
      titre: "Inéquation du premier degré",
      fiche: `
        <p>On peut effectuer la même opération aux deux membres d'une inéquation :</p>
        <ul>
          <li>ajouter ou soustraire une quantité : le sens de l'inégalité ne change pas ;</li>
          <li>multiplier ou diviser par un nombre <strong>strictement positif</strong> : le sens ne change pas ;</li>
          <li>multiplier ou diviser par un nombre <strong>strictement négatif</strong> : le sens de l'inégalité <strong>change</strong>.</li>
        </ul>
        <p><strong>Stratégie</strong> : comme pour une équation, on isole l'inconnue x dans le membre de gauche, puis on écrit l'ensemble des solutions sous forme d'intervalle.</p>
        <div class="exemple"><strong>Exemple 1</strong> : résoudre 3x + 2 &lt; 11.` +
          etapes([["3x + 2", "11", "<"], phraseEtape("soustraire", "2"), ["3x", "9", "<"], phraseEtape("diviser", "3"), ["x", "3", "<"]]) +
          `L'ensemble des solutions est ]−∞ ; 3[.</div>
        <div class="exemple"><strong>Exemple 2</strong> : résoudre −2x + 1 ≥ 7.` +
          etapes([["−2x + 1", "7", ">="], phraseEtape("soustraire", "1"), ["−2x", "6", ">="], phraseEtape("diviser-negatif", "−2"), ["x", "−3", "<="]]) +
          `L'ensemble des solutions est ]−∞ ; −3].</div>
        <p class="calcul"><strong>Du symbole à l'intervalle</strong><br>
          x &lt; a : ]−∞ ; a[ · x ≤ a : ]−∞ ; a]<br>
          x &gt; a : ]a ; +∞[ · x ≥ a : [a ; +∞[<br>
          Crochet tourné vers l'extérieur (ouvert) quand a n'est pas solution, et toujours du côté de ∞.</p>
        <p class="calcul"><strong>Vérifier le sens</strong><br>
          On teste une valeur de l'intervalle trouvé dans l'inéquation de départ.<br>
          Exemple 2 : x = −4 donne −2 × (−4) + 1 = 9, et 9 ≥ 7 ✔</p>`,
      modele: {
        valeurs: {
          op: { role: "symbole", liste: ["<", "≤", ">", "≥ (au hasard)"] },
          a: { role: "coefficient de x à gauche", liste: ["de −10 à 10, non nul (variante 1 : positif ; variante 2 : négatif ; variante 3 : sauf 1)"] },
          b: { role: "nombre à gauche", liste: ["de −19 à 19, non nul"] },
          autres: { role: "autres nombres", liste: ["mêmes règles que pour « Équation du premier degré » (variantes de même nom)"] }
        },
        calculs: ["le sens change quand on divise par un nombre négatif"],
        sousModeles: [{ trou: "etapes", titre: "Phrases écrites entre deux lignes du calcul", carte: PHRASES_ETAPES }],
        trous: { gauche: "membre de gauche", droite: "membre de droite", op: "symbole de l'énoncé", aRel: "le nombre devant x à la fin",
                 etapes: "le calcul ligne par ligne (voir le tableau des phrases)", ens: "l'ensemble des solutions (intervalle)", fin: "la dernière ligne (x < … )",
                 bTerme: "le nombre seul à gauche, avec son signe", bEtape: "l'opération qui l'élimine", ligneB: "la ligne obtenue après cette opération" },
        enonces: ["Résoudre : {gauche} {op} {droite}."],
        reponse: "{sol}",
        consigne: "Donne l'ensemble des solutions sous forme d'intervalle.",
        corrige: "{etapes}L'ensemble des solutions est <strong>{ens}</strong>.",
        erreurs: [{ code: "sens", si: "le sens non changé après une division par un négatif", message: "On divise les deux membres par {aRel}, un nombre négatif : le sens de l'inégalité change." },
                  { code: "contraire", si: "l'intervalle de l'autre côté", message: "C'est l'autre côté : la dernière ligne est {fin}." },
                  { code: "signeB", si: "erreur de signe sur b", message: "Pour éliminer {bTerme} du membre de gauche, {bEtape} : on obtient {ligneB}." }],
        variantes: [
          { nom: "ax + b … c avec a > 0", cle: "positif", poids: 12 },
          { nom: "ax + b … c avec a < 0", cle: "negatif", poids: 8 },
          { nom: "ax … c", cle: "ax", poids: 8 },
          { nom: "ax + b … c, borne fractionnaire", cle: "fraction", poids: 8 },
          { nom: "ax + b … cx + d, borne entière", cle: "deux", poids: 20 },
          { nom: "ax + b … cx + d, borne fractionnaire", cle: "deux-fraction", poids: 12 },
          { nom: "kx² + ax + b … kx² + cx + d, borne entière", cle: "carre", poids: 8 },
          { nom: "kx² + ax + b … kx² + cx + d, borne fractionnaire", cle: "carre-fraction", poids: 4 },
          { nom: "(ax + b)/q … c", cle: "sur-k", poids: 6 },
          { nom: "(a/q)x + b … c", cle: "coef-fraction", poids: 5 },
          { nom: "(a/q)x + b/r … c", cle: "coefs-fractions", poids: 4 },
          { nom: "(ax + b)/q … (cx + d)/r", cle: "deux-quotients", poids: 5 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const op = choix(["<", "<=", ">", ">="]);
        const r = premierDegre(v === "positif" || v === "negatif" ? "simple" : v, op, v === "positif" ? 1 : v === "negatif" ? -1 : 0);
        // intervalle des solutions de x (symbole) v
        const intervalle = function (symb, num, den) {
          const b = num / den, gauche = symb[0] === "<", large = symb.length === 2;
          return [{ a: gauche ? -INF : b, b: gauche ? b : INF, fa: !gauche && large, fb: gauche && large }];
        };
        const texte = function (symb, num, den, html) {
          const b = html ? fracHTML(num, den) : fracTexte(num, den), large = symb.length === 2;
          return symb[0] === "<" ? "]−∞ ; " + b + (large ? "]" : "[") : (large ? "[" : "]") + b + " ; +∞[";
        };
        const sf = r.symbFinal, sol = intervalle(sf, r.num, r.den);
        const valeurs = {
          sens: r.divNeg ? intervalle(SYMB_INVERSE[sf], r.num, r.den) : null,
          contraire: !r.divNeg ? intervalle(SYMB_INVERSE[sf] === "<" ? "<=" : SYMB_INVERSE[sf] === ">" ? ">=" : SYMB_INVERSE[sf].charAt(0), r.num, r.den) : null,
          signeB: r.B ? intervalle(sf, r.D + r.B, r.ac) : null
        };
        return fabriquer(t.V, opts, Object.assign({}, r, {
          op: SYMB_HTML[op], sol: texte(sf, r.num, r.den, false), ens: texte(sf, r.num, r.den, true),
          fin: "x " + SYMB_HTML[sf] + " " + fracHTML(r.num, r.den), bTerme: r.bTerme || "", bEtape: r.bEtape || "", ligneB: r.ligneB || ""
        }), { type: "intervalle", reponse: sol, erreurs: this.modele.erreurs.map(function (e) { return valeurs[e.code]; }) });
      }
    },

    /* ---------- 2. Appliquer une formule ---------- */
    {
      id: "lit-formule",
      titre: "Appliquer une formule",
      fiche: `
        <p>Pour appliquer une formule, on <strong>remplace chaque lettre par sa valeur</strong>, en ajoutant des parenthèses si besoin, puis on calcule en respectant les priorités.</p>
        <p class="exemple"><strong>Exemple</strong><br>
          v = <span class="frac"><span>d</span><span>t</span></span> avec d = 150 km et t = 2 h : v = <span class="frac"><span>150</span><span>2</span></span> = 75 km/h.</p>
        <p>Si la valeur cherchée n'est pas seule, on <strong>isole d'abord</strong> la lettre :</p>
        <p class="exemple">v = <span class="frac"><span>d</span><span>t</span></span> donc t = <span class="frac"><span>d</span><span>v</span></span> : avec d = 150 et v = 60, t = 2,5 h.</p>
        <p class="piege"><strong>Piège</strong> : dans ½ m v², seul v est au carré : on calcule v² d'abord.</p>`,
      modele: {
        valeurs: {
          formules: { role: "formules utilisées", liste: ["v = d ÷ t", "A = b × h ÷ 2", "P = 2(L + ℓ)", "prix TTC = prix HT × 1,2", "U = R × I", "F = 1,8 × C + 32", "E = ½ m v²", "C = C₀ × (1 + t)"] },
          valeurs: { role: "valeurs", liste: ["choisies pour que le calcul se fasse de tête"] }
        },
        calculs: ["résultat de la formule"],
        trous: { contexte: "la phrase qui présente la formule", donnees: "les valeurs données", cherche: "ce qu'on cherche", subst: "le calcul avec les nombres", r: "le résultat", unite: "l'unité", isole: "la formule réécrite pour isoler la lettre" },
        reponse: "{r}",
        consigne: "Donne le nombre (sans l'unité).",
        variantes: [
          { nom: "Remplacer et calculer", cle: "direct", poids: 4,
            enonces: ["{contexte} Calculer {cherche} pour {donnees}."],
            corrige: "{subst} = <strong>{r}</strong> {unite}.",
            erreurs: [{ si: "erreur de priorité", message: "Attention aux priorités : on remplace, puis on calcule dans l'ordre (puissances, multiplications, additions)." }] },
          { nom: "Isoler puis calculer", cle: "isoler",
            enonces: ["{contexte} Calculer {cherche} pour {donnees}."],
            corrige: "On isole la lettre cherchée : {isole}. Donc {subst} = <strong>{r}</strong> {unite}.",
            erreurs: [{ si: "formule appliquée sans isoler", message: "Ici la lettre cherchée n'est pas seule : isole-la d'abord." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const cas = choix(v === "direct" ? ["vitesse", "triangle", "perimetre", "ttc", "ohm", "fahrenheit", "energie", "capital"] : ["vitesse-t", "vitesse-d", "triangle-h", "ohm-i", "ttc-ht", "perimetre-l"]);
        let contexte, donnees, cherche, subst, r, unite, isole = "", e = null;
        if (cas.indexOf("vitesse") === 0) {
          const tt = choix([0.5, 1.5, 2, 2.5, 3, 4]), vv = choix([40, 50, 60, 80, 90, 100, 120]), d = vv * tt;
          contexte = "La vitesse moyenne v (en km/h) d'un véhicule qui parcourt d km en t heures est v = " + F("d", "t") + ".";
          if (cas === "vitesse") { cherche = "v"; donnees = "d = " + nombre(d) + " km et t = " + nombre(tt) + " h"; subst = "v = " + F(nombre(d), nombre(tt)); r = vv; unite = "km/h"; e = d * tt; }
          else if (cas === "vitesse-t") { cherche = "t"; donnees = "d = " + nombre(d) + " km et v = " + vv + " km/h"; isole = "t = " + F("d", "v"); subst = "t = " + F(nombre(d), vv); r = tt; unite = "h"; e = arrondi(vv / d, 4); }
          else { cherche = "d"; donnees = "v = " + vv + " km/h et t = " + nombre(tt) + " h"; isole = "d = v × t"; subst = "d = " + vv + " × " + nombre(tt); r = d; unite = "km"; e = arrondi(vv / tt, 4); }
        } else if (cas.indexOf("triangle") === 0) {
          const b = choix([4, 6, 8, 10, 12, 5, 7]), h = choix([2, 3, 4, 5, 6, 8, 10]), A = b * h / 2;
          contexte = "L'aire d'un triangle de base b et de hauteur h est A = " + F("b × h", 2) + ".";
          if (cas === "triangle") { cherche = "A"; donnees = "b = " + b + " cm et h = " + h + " cm"; subst = "A = " + F(b + " × " + h, 2); r = A; unite = "cm²"; e = b * h; }
          else { cherche = "h"; donnees = "A = " + nombre(A) + " cm² et b = " + b + " cm"; isole = "h = " + F("2A", "b"); subst = "h = " + F("2 × " + nombre(A), b); r = h; unite = "cm"; e = arrondi(A / b, 4); }
        } else if (cas.indexOf("perimetre") === 0) {
          const L = entier(4, 15), l = entier(2, L - 1), P = 2 * (L + l);
          contexte = "Le périmètre d'un rectangle de longueur L et de largeur ℓ est P = 2(L + ℓ).";
          if (cas === "perimetre") { cherche = "P"; donnees = "L = " + L + " m et ℓ = " + l + " m"; subst = "P = 2 × (" + L + " + " + l + ")"; r = P; unite = "m"; e = 2 * L + l; }
          else { cherche = "ℓ"; donnees = "P = " + P + " m et L = " + L + " m"; isole = "ℓ = " + F("P", 2) + " − L"; subst = "ℓ = " + F(P, 2) + " − " + L; r = l; unite = "m"; e = P - L; }
        } else if (cas.indexOf("ttc") === 0) {
          const ht = choix([10, 15, 20, 25, 30, 40, 50, 60, 100, 150]), ttc = arrondi(ht * 1.2);
          contexte = "Avec une TVA de 20 %, le prix TTC est donné par prix TTC = prix HT × 1,2.";
          if (cas === "ttc") { cherche = "le prix TTC"; donnees = "un prix HT de " + ht + " €"; subst = "prix TTC = " + ht + " × 1,2"; r = ttc; unite = "€"; e = ht + 1.2; }
          else { cherche = "le prix HT"; donnees = "un prix TTC de " + nombre(ttc) + " €"; isole = "prix HT = " + F("prix TTC", "1,2"); subst = "prix HT = " + F(nombre(ttc), "1,2"); r = ht; unite = "€"; e = arrondi(ttc * 1.2, 2); }
        } else if (cas.indexOf("ohm") === 0) {
          const R = choix([10, 20, 50, 100, 200]), I = choix([0.1, 0.2, 0.5, 2, 3]), U = arrondi(R * I);
          contexte = "La tension U (en volts) aux bornes d'une résistance R (en ohms) traversée par un courant I (en ampères) est U = R × I.";
          if (cas === "ohm") { cherche = "U"; donnees = "R = " + R + " Ω et I = " + nombre(I) + " A"; subst = "U = " + R + " × " + nombre(I); r = U; unite = "V"; e = arrondi(R / I, 4); }
          else { cherche = "I"; donnees = "U = " + nombre(U) + " V et R = " + R + " Ω"; isole = "I = " + F("U", "R"); subst = "I = " + F(nombre(U), R); r = I; unite = "A"; e = arrondi(U * R); }
        } else if (cas === "fahrenheit") {
          const C = choix([0, 5, 10, 20, 25, 30, 40, 100, -10]), Fh = arrondi(1.8 * C + 32);
          contexte = "Une température C en degrés Celsius correspond à F = 1,8 × C + 32 degrés Fahrenheit.";
          cherche = "F"; donnees = "C = " + nombre(C); subst = "F = 1,8 × " + rel(C) + " + 32"; r = Fh; unite = "°F"; e = arrondi(1.8 * (C + 32), 2);
        } else if (cas === "energie") {
          const m = choix([2, 4, 6, 10, 20]), vv = choix([2, 3, 4, 5, 10]), E = m * vv * vv / 2;
          contexte = "L'énergie cinétique (en joules) d'un objet de masse m (en kg) et de vitesse v (en m/s) est E = " + F(1, 2) + " m v².";
          cherche = "E"; donnees = "m = " + m + " kg et v = " + vv + " m/s"; subst = "E = " + F(1, 2) + " × " + m + " × " + vv + "² = " + F(1, 2) + " × " + m + " × " + (vv * vv); r = E; unite = "J"; e = m * vv * vv / 2 * 0 + Math.pow(m * vv, 2) / 2;
        } else {
          const C0 = choix([100, 200, 500, 1000, 2000]), tx = choix([0.02, 0.03, 0.05, 0.1]), C = arrondi(C0 * (1 + tx), 2);
          contexte = "Un capital C₀ placé un an au taux t devient C = C₀ × (1 + t).";
          cherche = "C"; donnees = "C₀ = " + nombre(C0) + " € et t = " + nombre(tx); subst = "C = " + nombre(C0) + " × " + nombre(1 + tx); r = C; unite = "€"; e = arrondi(C0 + tx, 2);
        }
        return fabriquer(t.V, opts, { contexte: contexte, donnees: donnees, cherche: cherche, subst: subst, r: nombre(r), unite: unite, isole: isole },
          { type: "nombre", reponse: r, erreurs: [e] });
      }
    },

    /* ---------- 3. Signe d'un produit de facteurs du premier degré ---------- */
    {
      id: "sgn-factorise",
      titre: "Signe d'une expression factorisée du second degré",
      fiche: `
        <p>Pour étudier le signe de (ax + b)(cx + d), on fait un <strong>tableau de signes</strong> :</p>
        <p class="exemple">1. chaque facteur s'annule en une valeur : on les range dans l'ordre sur la ligne des x ;<br>
          2. on écrit le signe de chaque facteur (même règle que pour ax + b) ;<br>
          3. on applique la règle des signes du produit, colonne par colonne.</p>
        <p class="exemple"><strong>Exemple</strong> : (x − 2)(x + 3)<br>
          x − 2 s'annule en 2, x + 3 en −3.<br>
          Le produit est positif sur ]−∞ ; −3[ et sur ]2 ; +∞[, négatif sur ]−3 ; 2[.<br>
          Donc (x − 2)(x + 3) ≤ 0 pour x dans [−3 ; 2].</p>
        <p class="calcul"><strong>Raccourci</strong><br>
          Quand le coefficient de x² (le produit des coefficients de x) est positif : le produit est positif <strong>à l'extérieur</strong> des deux valeurs, négatif <strong>entre</strong> elles. S'il est négatif, c'est l'inverse.</p>
        <p class="piege"><strong>Piège</strong> : (3 − x) a un coefficient de x négatif : il est positif avant 3 et négatif après.</p>`,
      modele: {
        valeurs: {
          facteurs: { role: "les deux facteurs", liste: ["variante 1 : (x − p)(x − q), p et q de −6 à 6, différents", "variante 2 : x(x − p)", "variante 3 : (p − x)(x − q) ou (ax − ap)(x − q), a = 2 ou 3"] },
          op: { role: "symbole", liste: ["<", "≤", ">", "≥"] }
        },
        calculs: ["valeurs qui annulent chaque facteur, signes sur chaque intervalle"],
        trous: { expr: "l'expression", op: "symbole", f1: "premier facteur", f2: "second facteur", r1: "valeur qui annule le premier", r2: "valeur qui annule le second",
                 ext: "« positif » ou « négatif » (à l'extérieur)", int: "« négatif » ou « positif » (entre)", sol: "l'ensemble des solutions" },
        enonces: ["Résoudre l'inéquation {expr} {op} 0."],
        reponse: "{sol}",
        corrige: "{f1} s'annule en {r1} et {f2} en {r2}. Avec un tableau de signes, le produit est {ext} à l'extérieur de ces valeurs et {int} entre elles. Donc S = <strong>{sol}</strong>.",
        erreurs: [{ si: "l'ensemble contraire", message: "C'est l'inverse : le produit est {ext} à l'extérieur des valeurs qui l'annulent." },
                  { si: "les bonnes valeurs mais de mauvais signes (valeurs opposées)", message: "Attention : {f1} s'annule en {r1} (et non en son opposé)." }],
        variantes: [
          { nom: "(x − p)(x − q)", cle: "simple", poids: 3 },
          { nom: "x(x − p)", cle: "x" },
          { nom: "Facteur (p − x) ou (ax − b)", cle: "difficile",
            astuce: "Un facteur comme (p − x) est positif avant p et négatif après : son coefficient de x est négatif." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let p, q; do { p = entier(-6, 6); q = entier(-6, 6); } while (p === q || (v !== "x" && (p === 0 || q === 0)));
        let f1, f2, k1, k2;   // facteur i : ki (x − ri)
        if (v === "simple") { f1 = affine(1, -p); f2 = affine(1, -q); k1 = 1; k2 = 1; }
        else if (v === "x") { p = 0; if (q === 0) q = nz(-6, 6); f1 = "x"; f2 = affine(1, -q); k1 = 1; k2 = 1; }
        else if (Math.random() < 0.5) { f1 = termes2(p); f2 = affine(1, -q); k1 = -1; k2 = 1; }
        else { const a = choix([2, 3]); f1 = affine(a, -a * p); f2 = affine(1, -q); k1 = a; k2 = 1; }
        function termes2(r) { return r === 0 ? "−x" : nombre(r) + " − x"; }
        const expr = (f1 === "x" ? "x" : "(" + f1 + ")") + "(" + f2 + ")";
        const r1 = Math.min(p, q), r2 = Math.max(p, q), lead = k1 * k2;
        const xs = [-INF, r1, r2, INF], ss = [Math.sign(lead), -Math.sign(lead), Math.sign(lead)], sp = [ss[0], 0, 0, ss[2]];
        const op = choix(["<", "<=", ">", ">="]);
        const sol = ensembleSigne(xs, sp, ss, op);
        const xsF = [-INF, Math.min(-p, -q), Math.max(-p, -q), INF];
        const faux = -p === -q ? null : ensembleSigne(xsF, sp, ss, op);
        const txt = function (x) { return x === -INF ? "−∞" : x === INF ? "+∞" : nombre(x); };
        return fabriquer(t.V, opts, {
          expr: expr, op: SYMB[op], f1: f1, f2: f2, r1: nombre(p), r2: nombre(q),
          ext: lead > 0 ? "positif" : "négatif", int: lead > 0 ? "négatif" : "positif", sol: M.texteIntervalles(sol)
        }, {
          type: "intervalle", reponse: sol,
          tableauCorrige: { type: "signes", x: xs.map(txt), signes: ss.map(function (w) { return w > 0 ? "+" : "−"; }), zeros: [false, true, true, false], nom: "produit" },
          erreurs: [ensembleSigne(xs, sp, ss, complement(op)), p === 0 ? null : faux]
        });
      }
    },
    /* ---------- 4. Mettre au même dénominateur ---------- */
    {
      id: "lit-meme-denominateur",
      titre: "Écrire sous la forme d'un seul quotient",
      fiche: `
        <p>Pour additionner ou soustraire des fractions, on les met au <strong>même dénominateur</strong>, puis on additionne les numérateurs.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          3 + <span class="frac"><span>2</span><span>x</span></span> = <span class="frac"><span>3x</span><span>x</span></span> + <span class="frac"><span>2</span><span>x</span></span> = <span class="frac"><span>3x + 2</span><span>x</span></span><br>
          <span class="frac"><span>1</span><span>x</span></span> + <span class="frac"><span>2</span><span>x + 1</span></span> = <span class="frac"><span>(x + 1) + 2x</span><span>x(x + 1)</span></span> = <span class="frac"><span>3x + 1</span><span>x(x + 1)</span></span></p>
        <p class="calcul"><strong>Au clavier</strong><br>
          Mets le numérateur et le dénominateur entre parenthèses : (3x+2)/x, (3x+1)/(x(x+1)).</p>
        <p class="piege"><strong>Piège</strong> : quand on soustrait une fraction, le signe − porte sur tout son numérateur.</p>`,
      modele: {
        valeurs: {
          simple: { role: "variantes 1 et 2", liste: ["a + b/(x + c) ou a − b/(x + c) : a de 1 à 5, b de 1 à 9, c de −5 à 5"] },
          deux: { role: "variante 3", liste: ["a/x + b/(x + c), a et b de 1 à 5, c de 1 à 5 ou de −5 à −1"] }
        },
        calculs: ["numérateur sur le dénominateur commun"],
        trous: { expr: "l'expression", etape: "la mise au même dénominateur", num: "le numérateur réduit", den: "le dénominateur", res: "le résultat" },
        enonces: ["Écrire sous la forme d'un seul quotient : {expr}."],
        reponse: "{res}",
        consigne: "Écris (numérateur)/(dénominateur), avec des parenthèses.",
        corrige: "{expr} = {etape} = <strong>{resHTML}</strong>.",
        erreurs: [{ si: "numérateurs et dénominateurs additionnés séparément", message: "On n'additionne pas les dénominateurs : il faut d'abord le même dénominateur." }],
        variantes: [
          { nom: "a + b/(x + c)", cle: "plus", poids: 8 },
          { nom: "a − b/(x + c)", cle: "moins", poids: 4,
            erreurs: [{ si: "signe faux", message: "Le signe − porte sur tout le numérateur de la fraction." }] },
          { nom: "Deux fractions", cle: "deux", poids: 3 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const den1 = function (c) { return c === 0 ? "x" : affine(1, c); };
        if (v === "deux") {
          const a = entier(1, 5), b = entier(1, 5), c = choix([1, 2, 3, 4, 5, -1, -2, -3]);
          const D = "x(" + affine(1, c) + ")", numTxt = affine(a + b, a * c);
          return fabriquer(t.V, opts, { expr: F(a, "x") + " + " + F(b, affine(1, c)), etape: F(a + "(" + affine(1, c) + ") + " + b + "x", D),
              res: "(" + numTxt + ")/(" + D + ")", resHTML: F(numTxt, D) },
            { type: "expression", lettres: ["x"], forme: "quotient", reponseFonction: function (e) { return ((a + b) * e.x + a * c) / (e.x * (e.x + c)); },
              erreurs: [function (e) { return (a + b) / (2 * e.x + c); }] });
        }
        const a = entier(1, 5), b = entier(1, 9), c = entier(-5, 5), sg = v === "plus" ? 1 : -1;
        const D = den1(c), numTxt = affine(a, a * c + sg * b);
        const Dp = c === 0 ? "x" : "(" + D + ")";
        return fabriquer(t.V, opts, { expr: a + (sg > 0 ? " + " : " − ") + F(b, D), etape: F(a + (c === 0 ? "x" : Dp) + (sg > 0 ? " + " : " − ") + b, D),
            res: "(" + numTxt + ")/" + (c === 0 ? "x" : "(" + D + ")"), resHTML: F(numTxt, D) },
          { type: "expression", lettres: ["x"], forme: "quotient", reponseFonction: function (e) { return (a * (e.x + c) + sg * b) / (e.x + c); },
            erreurs: [function (e) { return (a + sg * b) / (e.x + c); }, sg < 0 ? function (e) { return (a * (e.x + c) + b) / (e.x + c); } : null] });
      }
    },

    /* ---------- 5. Simplifier un quotient ---------- */
    {
      id: "lit-simplifier-quotient",
      titre: "Simplifier un quotient",
      fiche: `
        <p>On ne simplifie un quotient que par un <strong>facteur commun</strong> au numérateur et au dénominateur. Il faut donc d'abord <strong>factoriser</strong>.</p>
        <p class="exemple"><strong>Exemples</strong> (pour les valeurs de x où le dénominateur n'est pas nul)<br>
          <span class="frac"><span>6x − 9</span><span>3</span></span> = <span class="frac"><span>3(2x − 3)</span><span>3</span></span> = 2x − 3<br>
          <span class="frac"><span>x² + 5x</span><span>x</span></span> = <span class="frac"><span>x(x + 5)</span><span>x</span></span> = x + 5<br>
          <span class="frac"><span>x² − 9</span><span>x − 3</span></span> = <span class="frac"><span>(x − 3)(x + 3)</span><span>x − 3</span></span> = x + 3</p>
        <p class="piege"><strong>Piège</strong> : <span class="frac"><span>2x + 4</span><span>2</span></span> n'est pas x + 4 : on divise <strong>chaque</strong> terme du numérateur par 2.</p>`,
      modele: {
        valeurs: {
          numerique: { role: "variante 1", liste: ["(kax + kb)/k, k de 2 à 6, a de 1 à 4, b de −9 à 9 non nul"] },
          x: { role: "variante 2", liste: ["(ax² + bx)/x, a de 1 à 4, b de −9 à 9 non nul"] },
          ir: { role: "variante 3", liste: ["(x² − k²)/(x ± k) ou (x ± k)²/(x ± k), k de 1 à 9"] }
        },
        calculs: ["factorisation puis simplification"],
        trous: { expr: "le quotient", facto: "le numérateur factorisé", res: "le résultat" },
        enonces: ["Simplifier {expr} (pour les valeurs de x où le dénominateur n'est pas nul)."],
        reponse: "{res}",
        corrige: "On factorise le numérateur : {expr} = {facto} = <strong>{res}</strong>.",
        variantes: [
          { nom: "Facteur numérique", cle: "numerique", poids: 2,
            erreurs: [{ si: "un seul terme divisé", message: "Il faut diviser chaque terme du numérateur." }] },
          { nom: "Facteur x", cle: "x", poids: 2,
            erreurs: [{ si: "un seul terme divisé", message: "Il faut diviser chaque terme du numérateur par x." }] },
          { nom: "Identité remarquable", cle: "ir",
            erreurs: [{ si: "mauvais facteur gardé", message: "Factorise le numérateur, puis enlève le facteur qui est aussi au dénominateur." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const d = { type: "expression", lettres: ["x"], forme: "sansquotient" };
        if (v === "numerique") {
          const k = entier(2, 6), a = entier(1, 4), b = nz(-9, 9);
          return fabriquer(t.V, opts, { expr: F(affine(k * a, k * b), k), facto: F(k + "(" + affine(a, b) + ")", k), res: affine(a, b) },
            Object.assign(d, { reponseFonction: fonctionPoly([b, a]), erreurs: [fonctionPoly([k * b, a])] }));
        }
        if (v === "x") {
          const a = entier(1, 4), b = nz(-9, 9);
          return fabriquer(t.V, opts, { expr: F(poly([0, b, a]), "x"), facto: F("x(" + affine(a, b) + ")", "x"), res: affine(a, b) },
            Object.assign(d, { reponseFonction: fonctionPoly([b, a]), erreurs: [fonctionPoly([b, a, 0]).length ? function (e) { return a * e.x * e.x + b; } : null] }));
        }
        const k = entier(1, 9), s1 = choix([1, -1]);
        if (Math.random() < 0.6) {
          const garde = -s1 * k;   // x² − k² = (x − k)(x + k) ; on divise par (x + s1·k)
          return fabriquer(t.V, opts, { expr: F("x² − " + k * k, affine(1, s1 * k)), facto: F("(" + affine(1, -k) + ")(" + affine(1, k) + ")", affine(1, s1 * k)), res: affine(1, garde) },
            Object.assign(d, { reponseFonction: fonctionPoly([garde, 1]), erreurs: [fonctionPoly([-garde, 1])] }));
        }
        return fabriquer(t.V, opts, { expr: F(poly([k * k, 2 * s1 * k, 1]), affine(1, s1 * k)), facto: F("(" + affine(1, s1 * k) + ")²", affine(1, s1 * k)), res: affine(1, s1 * k) },
          Object.assign(d, { reponseFonction: fonctionPoly([s1 * k, 1]), erreurs: [fonctionPoly([-s1 * k, 1])] }));
      }
    },

    /* ---------- 6. Équation u(x)² = k ---------- */
    {
      id: "eq-carre",
      titre: "Équation u(x)² = k",
      fiche: `
        <p>Pour résoudre X² = k :</p>
        <ul>
          <li>si k &gt; 0 : deux solutions, X = √k ou X = −√k ;</li>
          <li>si k = 0 : une seule solution, X = 0 ;</li>
          <li>si k &lt; 0 : aucune solution, car un carré n'est jamais négatif.</li>
        </ul>
        <p><strong>Stratégie</strong> : on isole le carré dans le membre de gauche, on applique la règle, puis on résout les équations obtenues.</p>
        <div class="exemple"><strong>Exemple 1</strong> : résoudre x² = 16.<br>
          x = 4 ou x = −4<br>
          L'ensemble des solutions est &#123;−4 ; 4&#125;.<br>
          De même, x² = 7 donne x = √7 ou x = −√7 : l'ensemble des solutions est &#123;−√7 ; √7&#125;.</div>
        <div class="exemple"><strong>Exemple 2</strong> : résoudre (2x − 1)² = 25.<br>
          2x − 1 = 5 ou 2x − 1 = −5<br>
          2x = 6 ou 2x = −4<br>
          x = 3 ou x = −2<br>
          L'ensemble des solutions est &#123;−2 ; 3&#125;.</div>
        <div class="exemple"><strong>Exemple 3</strong> : résoudre 3x² + 5 = x² + 23.` +
          etapes([["3x² + 5", "x² + 23"], phraseEtape("soustraire", "x²"), ["2x² + 5", "23"], phraseEtape("soustraire", "5"), ["2x²", "18"], phraseEtape("diviser", "2"), ["x²", "9"]]) +
          `x = 3 ou x = −3<br>
          L'ensemble des solutions est &#123;−3 ; 3&#125;.</div>
        <p class="calcul"><strong>Carrés à connaître</strong> : 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.<br>
          Ne pas oublier la solution négative : (−4)² = 16 aussi.</p>`,
      modele: {
        valeurs: {
          k: { role: "second membre", liste: ["carré parfait k = n², n de 1 à 10", "variantes 2 et 6 : k de 2 à 50, pas un carré parfait (solutions avec √, simplifiées)", "variante 8 : k = 0 ; variante 9 : k négatif"] },
          u: { role: "l'expression au carré", liste: ["x (variantes 1, 2), x + p avec p de −9 à 9 non nul (variantes 5, 6), ax + b avec a de 2 à 5 (au signe près) et b de −9 à 9 (variante 7)"] },
          ramener: { role: "variantes 3 et 4 : se ramener à x² = k", liste: ["mx² + c = d, m de 2 à 5 (au signe près)", "x² + bx + c = bx + d, ou mx² + c = nx² + d"] }
        },
        calculs: ["les solutions sont choisies d'abord, l'équation est construite à partir d'elles"],
        trous: { gauche: "membre de gauche", droite: "membre de droite", debut: "le calcul pour isoler le carré (variantes 3 et 4)", u: "l'expression au carré", k: "le second membre une fois le carré isolé",
                 racine: "√k (simplifiée)", resolution: "« u = √k ou u = −√k », puis les lignes jusqu'à « x = … ou x = … »",
                 sol: "les solutions séparées par « ; » (réponse)", ens: "l'ensemble des solutions" },
        enonces: ["Résoudre : {gauche} = {droite}."],
        reponse: "{sol}",
        consigne: "Donne les solutions séparées par « ; » (touche ∅ s'il n'y en a pas).",
        corrige: "{debut}{resolution}<br>L'ensemble des solutions est <strong>{ens}</strong>.",
        erreurs: [{ code: "une", si: "une seule solution (la positive)", message: "Il y a deux solutions : {u} = {racine} ou {u} = −{racine}." },
                  { code: "moitie", si: "k ÷ 2", message: "x² = x × x, pas 2 × x." }],
        variantes: [
          { nom: "x² = k (carré parfait)", cle: "x2", poids: 3 },
          { nom: "x² = k (k pas un carré parfait)", cle: "x2-racine", poids: 2 },
          { nom: "mx² + c = d", cle: "ramener-constante", poids: 2 },
          { nom: "Termes à rassembler (bx ou x² des deux côtés)", cle: "ramener", poids: 2 },
          { nom: "(x + p)² = k (carré parfait)", cle: "simple", poids: 3 },
          { nom: "(x + p)² = k (k pas un carré parfait)", cle: "simple-racine", poids: 1 },
          { nom: "(ax + b)² = k (carré parfait)", cle: "affine", poids: 2 },
          { nom: "u(x)² = 0", cle: "zero", poids: 1 },
          { nom: "u(x)² = k avec k < 0", cle: "negatif", poids: 1,
            corrige: "{debut}Un carré n'est jamais négatif : {u}² ne peut pas valoir {k}.<br>L'ensemble des solutions est <strong>∅</strong>.", erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        // √n simplifié : [m, r] avec n = m²·r
        const racine = function (n) { let m = 1; for (let d = 2; d * d <= n; d++) while (n % (d * d) === 0) { n /= d * d; m *= d; } return [m, n]; };
        const texteRacine = function (n) { const r = racine(n); return r[1] === 1 ? String(r[0]) : (r[0] === 1 ? "" : r[0]) + "√" + r[1]; };
        const nonCarre = function () { let n; do { n = entier(2, 50); } while (racine(n)[1] === 1); return n; };
        const listeTexte = function (l) { return l.join(" ; "); };
        let gauche, droite, debut = "", u = "x", K, a = 1, b = 0;
        if (v === "x2" || v === "x2-racine" || v === "ramener-constante" || v === "ramener") {
          K = v === "x2-racine" ? nonCarre() : Math.pow(entier(1, 10), 2);
          gauche = "x²"; droite = String(K);
          if (v === "ramener-constante") {
            let m; do { m = nz(-5, 5); } while (Math.abs(m) < 2);
            while (Math.abs(m * K) > 100) K = Math.pow(entier(1, 7), 2);
            droite = String(K);
            const c = nz(-19, 19), d = m * K + c;
            gauche = terme(m, "x²") + (c > 0 ? " + " + c : " − " + (-c)); droite = nombre(d);
            debut = etapes([[gauche, droite], phraseEtape(c > 0 ? "soustraire" : "ajouter", String(Math.abs(c))), [terme(m, "x²"), nombre(m * K)],
                            phraseEtape("diviser", nombre(m)), ["x²", String(K)]]);
          } else if (v === "ramener") {
            if (Math.random() < 0.5) {
              // x² + bx + c = bx + d
              const bb = nz(-9, 9), c = entier(-15, 15), d = K + c;
              gauche = poly([c, bb, 1]); droite = poly([d, bb, 0]) || "0";
              const l = [[gauche, droite], phraseEtape(bb > 0 ? "soustraire" : "ajouter", terme(Math.abs(bb), "x")), [poly([c, 0, 1]), nombre(d)]];
              if (c) l.push(phraseEtape(c > 0 ? "soustraire" : "ajouter", String(Math.abs(c))), ["x²", String(K)]);
              debut = etapes(l);
            } else {
              // mx² + c = nx² + d
              let m, n; do { m = nz(-6, 6); n = nz(-6, 6); } while (m - n < 1 || m - n > 5);
              while (Math.abs((m - n) * K) > 100) K = Math.pow(entier(1, 7), 2);
              const c = nz(-19, 19), d = (m - n) * K + c;
              gauche = poly([c, 0, m]); droite = poly([d, 0, n]);
              const l = [[gauche, droite], phraseEtape(n > 0 ? "soustraire" : "ajouter", terme(Math.abs(n), "x²")), [poly([c, 0, m - n]), nombre(d)],
                         phraseEtape(c > 0 ? "soustraire" : "ajouter", String(Math.abs(c))), [terme(m - n, "x²"), nombre((m - n) * K)]];
              if (m - n !== 1) l.push(phraseEtape("diviser", nombre(m - n)), ["x²", String(K)]);
              debut = etapes(l);
            }
          }
        } else {
          if (v === "affine") { do { a = nz(-5, 5); } while (Math.abs(a) < 2); b = entier(-9, 9); if (pgcd(Math.abs(a), Math.abs(b)) !== 1) b = b + (b > 0 ? 1 : -1) * 0; }
          else if (v !== "zero" && v !== "negatif") b = nz(-9, 9);
          else if (Math.random() < 0.6) b = nz(-9, 9);
          else { do { a = nz(-5, 5); } while (Math.abs(a) < 2); b = nz(-9, 9); }
          if (a !== 1 && pgcd(Math.abs(a), Math.abs(b)) !== 1) b = b > 0 ? b + 1 : b - 1;
          u = affine(a, b);
          K = v === "zero" ? 0 : v === "negatif" ? -entier(1, 30) : v === "simple-racine" ? nonCarre() : Math.pow(entier(1, 10), 2);
          gauche = "(" + u + ")²"; droite = nombre(K);
        }
        if (v === "negatif") {
          if (Math.random() < 0.3) { u = "x"; gauche = "x²"; }
          return fabriquer(t.V, opts, { gauche: gauche, droite: droite, debut: "", u: u === "x" ? "x" : "(" + u + ")", k: nombre(K), sol: "∅" },
            { type: "solutions", touches: ["∅"], reponse: [], erreurs: [] });
        }
        const Uaff = u === "x" ? "x" : u;
        if (v === "zero") {
          const s = -b / a;
          return fabriquer(t.V, opts, { gauche: gauche, droite: droite, debut: "", u: Uaff, racine: "0",
              resolution: Uaff + " = 0<br>" + (a !== 1 ? coefX(a) + " = " + nombre(-b) + "<br>" : "") + "x = " + fracHTML(-b, a),
              sol: fracTexte(-b, a), ens: "&#123;" + fracHTML(-b, a) + "&#125;" },
            { type: "solutions", touches: ["∅"], reponse: [s], erreurs: [] });
        }
        const rk = racine(K), carre = rk[1] === 1, R = texteRacine(K), rac = Math.sqrt(K);
        // solutions : x = (±√K − b)/a
        let sols, valeurs, milieu = "", solTexte, ensTexte;
        if (carre) {
          const n = rk[0], x1 = (n - b) / a, x2 = (-n - b) / a;
          sols = [x1, x2];
          if (a !== 1) milieu = coefX(a) + " = " + nombre(n - b) + " ou " + coefX(a) + " = " + nombre(-n - b) + "<br>";
          valeurs = "x = " + fracHTML(n - b, a) + " ou x = " + fracHTML(-n - b, a);
          const tri = [[n - b, a], [-n - b, a]].sort(function (p, q) { return p[0] / p[1] - q[0] / q[1]; });
          solTexte = tri.map(function (p) { return fracTexte(p[0], p[1]); }).join(" ; ");
          ensTexte = "&#123;" + tri.map(function (p) { return fracHTML(p[0], p[1]); }).join(" ; ") + "&#125;";
        } else {
          // a = 1 : x = −b ± √K
          sols = [-b + rac, -b - rac];
          const plus = (b ? nombre(-b) + " + " : "") + R, moins = (b ? nombre(-b) + " − " : "−") + R;
          if (b) milieu = "";
          valeurs = "x = " + plus + " ou x = " + moins;
          solTexte = moins + " ; " + plus;
          ensTexte = "&#123;" + moins + " ; " + plus + "&#125;";
        }
        const Rcomplet = carre ? R : (rk[0] === 1 ? R : "√" + K + " = " + R);
        return fabriquer(t.V, opts, {
          gauche: gauche, droite: droite, debut: debut, u: Uaff, k: String(K), racine: R,
          resolution: Uaff + " = " + Rcomplet + " ou " + Uaff + " = −" + R + (u === "x" ? "" : "<br>" + milieu + valeurs), sol: solTexte, ens: ensTexte
        }, { type: "solutions", touches: carre ? ["∅"] : ["√", "∅"], avecRacine: !carre, reponse: sols,
             erreurs: [[sols[0]], u === "x" && carre && K % 2 === 0 && K / 2 !== rac ? [K / 2] : null] });
      }
    },

    /* ---------- 7. Équation quotient nul ---------- */
    {
      id: "eq-quotient-nul",
      titre: "Équation quotient nul",
      fiche: `
        <p>Un quotient est nul si et seulement si son <strong>numérateur est nul</strong> et son <strong>dénominateur n'est pas nul</strong> :</p>
        <div class="formule"><span class="frac"><span>A</span><span>B</span></span> = 0 ⟺ A = 0 et B ≠ 0</div>
        <p><strong>Stratégie</strong>, pour <span class="frac"><span>u(x)</span><span>v(x)</span></span> = 0 :</p>
        <ol>
          <li>on cherche les <strong>valeurs interdites</strong> : celles pour lesquelles v(x) = 0 ;</li>
          <li>on résout u(x) = 0 ;</li>
          <li>on retire les solutions qui sont des valeurs interdites.</li>
        </ol>
        <div class="exemple"><strong>Exemple 1</strong> : résoudre <span class="frac"><span>x − 3</span><span>x + 5</span></span> = 0.<br>
          Valeur interdite : x + 5 = 0 donne x = −5.<br>
          Numérateur : x − 3 = 0 donne x = 3, qui n'est pas interdite.<br>
          L'ensemble des solutions est &#123;3&#125;.</div>
        <div class="exemple"><strong>Exemple 2</strong> : résoudre <span class="frac"><span>x² − 4</span><span>x − 2</span></span> = 0.<br>
          Valeur interdite : x − 2 = 0 donne x = 2.<br>
          Numérateur : x² = 4 donne x = 2 ou x = −2 ; mais 2 est interdite.<br>
          L'ensemble des solutions est &#123;−2&#125;.</div>`,
      modele: {
        valeurs: {
          simple: { role: "variantes 1 et 2", liste: ["(x + b)/(x + d), puis (ax + b)/(cx + d) avec a de 2 à 5 et c de 1 à 3 (au signe près), b et d de −9 à 9, la solution n'est pas interdite"] },
          produits: { role: "variantes 3 et 4", liste: ["dénominateur (x − p)(x − q) : deux valeurs interdites", "numérateur (x − p)(x − q) : deux solutions"] },
          pieges: { role: "variantes 5 et 6", liste: ["(x² − k²)/(x − k) ou (x − p)(x − q)/(x − p) : une solution du numérateur est interdite", "(a(x − p))/(x − p) : la seule solution est interdite, S = ∅"] }
        },
        calculs: ["valeurs interdites (dénominateur nul), puis numérateur nul, puis on retire les valeurs interdites"],
        trous: { expr: "le quotient", den: "le dénominateur", denRes: "la résolution de « dénominateur = 0 »", num: "le numérateur", numRes: "la résolution de « numérateur = 0 »", exclusion: "la phrase sur les solutions retirées (ou rien)",
                 ens: "l'ensemble des solutions", rep: "la réponse attendue (deux cases)" },
        enonces: ["Résoudre : {expr} = 0."],
        reponse: "{rep}",
        consigne: "Remplis les deux cases : les valeurs interdites, puis les solutions (séparées par « ; », touche ∅ s'il n'y en a pas).",
        corrige: "Valeurs interdites : {denRes}<br>Numérateur : {numRes}{exclusion}<br>L'ensemble des solutions est <strong>{ens}</strong>.",
        erreurs: [{ code: "signeInterdite", si: "valeurs interdites de signe contraire", message: "Attention aux signes : les valeurs interdites sont celles qui annulent le dénominateur {den}." }],
        variantes: [
          { nom: "(x + b)/(x + d)", cle: "simple", poids: 4 },
          { nom: "(ax + b)/(cx + d)", cle: "affine", poids: 3 },
          { nom: "Dénominateur produit : deux valeurs interdites", cle: "den-produit", poids: 2 },
          { nom: "Numérateur produit : deux solutions", cle: "num-produit", poids: 2 },
          { nom: "Une solution interdite", cle: "piege", poids: 2 },
          { nom: "Seule solution interdite : S = ∅", cle: "vide", poids: 1 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const fx = function (a, b) { return affine(a, b); };
        const listeT = function (l) { return l.length ? l.map(function (p) { return fracTexte(p[0], p[1]); }).join(" ; ") : "∅"; };
        const listeH = function (l) { return l.map(function (p) { return fracHTML(p[0], p[1]); }).join(" ; "); };
        const tri = function (l) { return l.slice().sort(function (p, q) { return p[0] / p[1] - q[0] / q[1]; }); };
        const val = function (p) { return p[0] / p[1]; };
        const resoudre = function (a, b) {   // ax + b = 0 → texte
          return fx(a, b) + " = 0 donne " + (a === 1 ? "" : coefX(a) + " = " + nombre(-b) + ", soit ") + "x = " + fracHTML(-b, a);
        };
        let num, den, denRes, numRes, interdites, candidates, exclusion = "";
        for (;;) {
          if (v === "simple" || v === "affine") {
            const a = v === "simple" ? 1 : nz(-5, 5), c = v === "simple" ? 1 : choix([1, 1, 2, 3, -1]);
            const b = nz(-9, 9), d = nz(-9, 9);
            if (v === "affine" && (Math.abs(a) < 2 || pgcd(Math.abs(a), Math.abs(b)) !== 1 || pgcd(Math.abs(c), Math.abs(d)) !== 1)) continue;
            if (-b / a === -d / c) continue;
            num = fx(a, b); den = fx(c, d); denRes = resoudre(c, d) + "."; numRes = resoudre(a, b) + ", qui n'est pas interdite.";
            interdites = [[-d, c]]; candidates = [[-b, a]];
          } else if (v === "den-produit") {
            const p = nz(-9, 9), q = nz(-9, 9), b = nz(-9, 9);
            if (p === q || -b === p || -b === q) continue;
            num = fx(1, b); den = "(" + fx(1, -p) + ")(" + fx(1, -q) + ")";
            denRes = "un produit est nul si l'un de ses facteurs est nul : " + fx(1, -p) + " = 0 ou " + fx(1, -q) + " = 0, donc x = " + nombre(p) + " ou x = " + nombre(q) + ".";
            numRes = resoudre(1, b) + ", qui n'est pas interdite."; interdites = [[p, 1], [q, 1]]; candidates = [[-b, 1]];
          } else if (v === "num-produit") {
            const p = nz(-9, 9), q = nz(-9, 9), r = nz(-9, 9);
            if (p === q || r === p || r === q) continue;
            num = "(" + fx(1, -p) + ")(" + fx(1, -q) + ")"; den = fx(1, -r);
            denRes = resoudre(1, -r) + "."; numRes = fx(1, -p) + " = 0 ou " + fx(1, -q) + " = 0, donc x = " + nombre(p) + " ou x = " + nombre(q) + " ; aucune n'est interdite.";
            interdites = [[r, 1]]; candidates = [[p, 1], [q, 1]];
          } else if (v === "piege") {
            if (Math.random() < 0.5) {
              const k = entier(1, 9), sg = choix([1, -1]);
              num = "x² − " + k * k; den = fx(1, -sg * k);
              denRes = resoudre(1, -sg * k) + "."; numRes = "x² = " + k * k + " donne x = " + k + " ou x = −" + k;
              interdites = [[sg * k, 1]]; candidates = [[k, 1], [-k, 1]];
            } else {
              const p = nz(-6, 6), q = nz(-6, 6); if (p === q) continue;
              num = "(" + fx(1, -p) + ")(" + fx(1, -q) + ")"; den = fx(1, -p);
              denRes = resoudre(1, -p) + "."; numRes = fx(1, -p) + " = 0 ou " + fx(1, -q) + " = 0, donc x = " + nombre(p) + " ou x = " + nombre(q);
              interdites = [[p, 1]]; candidates = [[p, 1], [q, 1]];
            }
          } else {   // vide : a(x − p)/(x − p) développé
            const a = choix([2, 3, 4, 5, -2, -3]), p = nz(-9, 9);
            num = fx(a, -a * p); den = fx(1, -p);
            denRes = resoudre(1, -p) + "."; numRes = resoudre(a, -a * p);
            interdites = [[p, 1]]; candidates = [[p, 1]];
          }
          break;
        }
        const solutions = candidates.filter(function (c) { return !interdites.some(function (i) { return Math.abs(val(i) - val(c)) < 1e-9; }); });
        const exclues = candidates.filter(function (c) { return solutions.indexOf(c) < 0; });
        if (exclues.length) exclusion = " ; mais " + listeH(exclues) + " est interdite";
        if (!/\.$/.test(numRes) && !exclusion) numRes += ".";
        if (exclusion) exclusion += ".";
        const it = tri(interdites), st = tri(solutions);
        const ens = st.length ? "&#123;" + listeH(st) + "&#125;" : "∅";
        return fabriquer(t.V, opts, {
          expr: F(num, den), den: den, num: num, denRes: denRes, numRes: numRes, exclusion: exclusion, ens: ens,
          rep: "Valeurs interdites&nbsp;: " + listeT(it) + " · Solutions&nbsp;: " + (st.length ? listeT(st) : "∅")
        }, { type: "deux", touches: ["∅"], saisieAttendue: listeT(it) + "|" + listeT(st),
             parties: [{ titre: "Valeurs interdites", reponse: it.map(val), aide: "Les valeurs interdites sont celles qui annulent le dénominateur." },
                       { titre: "Solutions", reponse: st.map(val) }],
             erreurs: [[it.map(function (p) { return -val(p); }), null]] });
      }
    },

    /* ---------- 7 bis. Équation avec des quotients ---------- */
    {
      id: "eq-quotients",
      titre: "Équation quotient",
      fiche: `
        <p>Une équation avec des quotients se résout en quatre étapes :</p>
        <ol>
          <li>on cherche les <strong>valeurs interdites</strong> : celles qui annulent un dénominateur ;</li>
          <li>on <strong>multiplie les deux membres par les dénominateurs</strong> (non nuls) pour faire disparaître les fractions ;</li>
          <li>on résout l'équation obtenue ;</li>
          <li>on retire les solutions qui sont des valeurs interdites.</li>
        </ol>
        <div class="exemple"><strong>Exemple 1</strong> : résoudre <span class="frac"><span>x + 3</span><span>x − 1</span></span> = 2.<br>
          Valeur interdite : x − 1 = 0 donne x = 1.` +
          etapes([[F("x + 3", "x − 1"), "2"], phraseEtape("multiplier", "(x − 1)"), ["x + 3", "2(x − 1)"], ["x + 3", "2x − 2"],
                  phraseEtape("soustraire", "2x"), ["−x + 3", "−2"], phraseEtape("soustraire", "3"), ["−x", "−5"], phraseEtape("diviser", "−1"), ["x", "5"]]) +
          `5 n'est pas interdite : l'ensemble des solutions est &#123;5&#125;.</div>
        <div class="exemple"><strong>Exemple 2</strong> : résoudre <span class="frac"><span>3</span><span>x + 1</span></span> = <span class="frac"><span>2</span><span>x − 4</span></span>.<br>
          Valeurs interdites : −1 et 4.` +
          etapes([[F("3", "x + 1"), F("2", "x − 4")], phraseEtape("multiplier", "(x + 1)(x − 4)"), ["3(x − 4)", "2(x + 1)"], ["3x − 12", "2x + 2"],
                  phraseEtape("soustraire", "2x"), ["x − 12", "2"], phraseEtape("ajouter", "12"), ["x", "14"]]) +
          `14 n'est pas interdite : l'ensemble des solutions est &#123;14&#125;.</div>
        <p class="calcul"><strong>Pourquoi multiplier plutôt que réduire au même dénominateur ?</strong><br>
          C'est plus court : les fractions disparaissent en une seule étape. On peut le faire car, en dehors des valeurs interdites, les dénominateurs ne sont pas nuls.</p>`,
      modele: {
        valeurs: {
          nombres: { role: "coefficients", liste: ["entiers de −9 à 9 environ, dénominateurs x + d avec d de −9 à 9", "solution entière choisie d'abord, différente des valeurs interdites (sauf variante 6)"] },
          formes: { role: "variantes", liste: ["1 : (ax + b)/(x + d) = k", "2 : (ax + b)/(x + d) − k = 0", "3 : k/(x + d) = c", "4 : p/(x + b) = q/(x + d)", "5 : a/x + b/(kx) = c", "6 : la seule solution trouvée est interdite"] }
        },
        calculs: ["valeurs interdites, puis on multiplie par les dénominateurs, on résout et on vérifie"],
        sousModeles: [{ trou: "etapes", titre: "Phrases écrites entre deux lignes du calcul", carte: PHRASES_ETAPES }],
        trous: { gauche: "membre de gauche", droite: "membre de droite", interdites: "les valeurs interdites et leur calcul", etapes: "le calcul ligne par ligne", fin: "la phrase sur la solution trouvée", ens: "l'ensemble des solutions", rep: "la réponse attendue (deux cases)" },
        enonces: ["Résoudre : {gauche} = {droite}."],
        reponse: "{rep}",
        consigne: "Remplis les deux cases : les valeurs interdites, puis les solutions (séparées par « ; », touche ∅ s'il n'y en a pas).",
        corrige: "Valeurs interdites : {interdites}{etapes}{fin}<br>L'ensemble des solutions est <strong>{ens}</strong>.",
        variantes: [
          { nom: "(ax + b)/(x + d) = k", cle: "egal-nombre", poids: 4 },
          { nom: "(ax + b)/(x + d) − k = 0", cle: "moins-nombre", poids: 2 },
          { nom: "k/(x + d) = c", cle: "nombre-sur", poids: 2 },
          { nom: "p/(x + b) = q/(x + d)", cle: "egal-quotients", poids: 3 },
          { nom: "a/x + b/(kx) = c", cle: "somme", poids: 2 },
          { nom: "Solution interdite : S = ∅", cle: "impossible", poids: 1 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const par = function (e) { return "(" + e + ")"; };
        const fois = function (k, e) { return k === 1 ? e : k === -1 ? "−" + par(e) : nombre(k) + par(e); };
        let gauche, droite, interdites, interdTexte, lignes, A, B, C, D, fin;
        for (let essai = 0; ; essai++) {
          lignes = [];
          if (v === "egal-nombre" || v === "moins-nombre" || v === "impossible") {
            const a = nz(-5, 5), d = nz(-9, 9), k = nz(-6, 6);
            if (a === k) continue;
            let s, b;
            if (v === "impossible") { s = -d; b = k * (s + d) - a * s; b = -a * s; } // numérateur nul en x = −d ⇒ k·0 = 0
            else { s = nz(-9, 9); if (s === -d) continue; b = k * (s + d) - a * s; }
            if (b === 0 || Math.abs(b) > 19) continue;
            if (v === "impossible") {
              // (ax + b)/(x + d) = (c)/(x + d) avec la seule solution interdite
              const c = a * (-d) + b; if (c !== 0) continue;
            }
            interdites = [-d];
            interdTexte = affine(1, d) + " = 0 donne x = " + nombre(-d) + ".";
            if (v === "impossible") {
              const c2 = nz(-9, 9), b2 = c2 - a * -d;   // (ax + b2)/(x + d) = c2/(x + d), solution x = −d
              if (b2 === 0 || Math.abs(b2) > 19) continue;
              gauche = F(affine(a, b2), affine(1, d)); droite = F(nombre(c2), affine(1, d));
              lignes.push([gauche, droite], phraseEtape("multiplier", par(affine(1, d))), [affine(a, b2), nombre(c2)]);
              A = a; B = b2; C = 0; D = c2;
            } else {
              const num = affine(a, b), den = affine(1, d);
              if (v === "egal-nombre") { gauche = F(num, den); droite = nombre(k); lignes.push([gauche, droite]); }
              else { gauche = F(num, den) + (k > 0 ? " − " + k : " + " + (-k)); droite = "0";
                     lignes.push([gauche, droite], phraseEtape(k > 0 ? "ajouter" : "soustraire", String(Math.abs(k))), [F(num, den), nombre(k)]); }
              lignes.push(phraseEtape("multiplier", par(den)), [num, fois(k, den)], [num, affine(k, k * d)]);
              A = a; B = b; C = k; D = k * d;
            }
          } else if (v === "nombre-sur") {
            const d = nz(-9, 9), c = nz(-6, 6), s = nz(-9, 9); if (s === -d) continue;
            const k = c * (s + d); if (k === 0 || Math.abs(k) > 40) continue;
            interdites = [-d]; interdTexte = affine(1, d) + " = 0 donne x = " + nombre(-d) + ".";
            gauche = F(nombre(k), affine(1, d)); droite = nombre(c);
            lignes.push([gauche, droite], phraseEtape("multiplier", par(affine(1, d))), [nombre(k), fois(c, affine(1, d))], [nombre(k), affine(c, c * d)]);
            // on résout cx + cd = k : on écrit d'abord le terme en x à gauche
            lignes.push([affine(c, c * d), nombre(k)]);
            A = c; B = c * d; C = 0; D = k;
          } else if (v === "egal-quotients") {
            const b = nz(-9, 9), d = nz(-9, 9), s = nz(-9, 9);
            if (b === d || s === -b || s === -d) continue;
            const g = pgcd(Math.abs(s + b), Math.abs(s + d)), m = choix([1, 1, 2, -1]);
            const p = (s + b) / g * m, q = (s + d) / g * m;
            if (!p || !q || Math.abs(p) > 20 || Math.abs(q) > 20 || p === q) continue;
            interdites = [-b, -d].sort(function (x, y) { return x - y; });
            interdTexte = affine(1, b) + " = 0 donne x = " + nombre(-b) + " et " + affine(1, d) + " = 0 donne x = " + nombre(-d) + ".";
            gauche = F(nombre(p), affine(1, b)); droite = F(nombre(q), affine(1, d));
            lignes.push([gauche, droite], phraseEtape("multiplier", par(affine(1, b)) + par(affine(1, d))), [fois(p, affine(1, d)), fois(q, affine(1, b))], [affine(p, p * d), affine(q, q * b)]);
            A = p; B = p * d; C = q; D = q * b;
          } else {   // somme : a/x + b/(kx) = c
            // on multiplie par kx : ka + b = ckx, donc x = (ka + b)/(ck) (pas forcément entier)
            const k = choix([2, 3]), a = nz(-9, 9), c = nz(-5, 5), b = nz(-9, 9);
            if (pgcd(Math.abs(b), k) !== 1 || k * a + b === 0) continue;
            interdites = [0]; interdTexte = "x = 0 (les deux dénominateurs " + "x et " + k + "x s'annulent en 0).";
            gauche = F(nombre(a), "x") + (b > 0 ? " + " : " − ") + F(Math.abs(b), k + "x"); droite = nombre(c);
            lignes.push([gauche, droite], phraseEtape("multiplier", k + "x"), [nombre(k * a) + (b > 0 ? " + " + b : " − " + (-b)), terme(c * k, "x")], [nombre(k * a + b), terme(c * k, "x")], [terme(c * k, "x"), nombre(k * a + b)]);
            A = c * k; B = 0; C = 0; D = k * a + b;
          }
          if (A === C) continue;
          break;
        }
        const r = finirPremierDegre(A, B, C, D, "=", lignes);
        const sol = r.solution, interdite = interdites.some(function (x) { return Math.abs(x - sol) < 1e-9; });
        fin = (interdite ? fracHTML(r.num, r.den) + " est une valeur interdite : elle n'est pas solution." : fracHTML(r.num, r.den) + " n'est pas une valeur interdite.");
        const it = interdites.map(nombre).join(" ; ");
        return fabriquer(t.V, opts, {
          gauche: gauche, droite: droite, interdites: interdTexte, etapes: r.etapes, fin: fin,
          ens: interdite ? "∅" : "&#123;" + fracHTML(r.num, r.den) + "&#125;",
          rep: "Valeurs interdites&nbsp;: " + it + " · Solutions&nbsp;: " + (interdite ? "∅" : fracTexte(r.num, r.den))
        }, { type: "deux", touches: ["∅"], saisieAttendue: it + "|" + (interdite ? "∅" : fracTexte(r.num, r.den)),
             parties: [{ titre: "Valeurs interdites", reponse: interdites, aide: "Les valeurs interdites sont celles qui annulent un dénominateur." },
                       { titre: "Solutions", reponse: interdite ? [] : [sol] }],
             erreurs: [] });
      }
    },

    /* ---------- 7 ter. Équation et identité remarquable ---------- */
    {
      id: "eq-identite-remarquable",
      titre: "Équation et identité remarquable",
      fiche: `
        <p>Deux identités remarquables à reconnaître :</p>
        <div class="formule">A² + 2AB + B² = (A + B)²<br>A² − 2AB + B² = (A − B)²</div>
        <p>Et un carré est nul si et seulement si ce qu'il y a dans le carré est nul : (A + B)² = 0 ⟺ A + B = 0.</p>
        <p><strong>Stratégie</strong> : on ramène tout dans le membre de gauche (= 0), on simplifie par un facteur commun aux trois termes s'il y en a un, on reconnaît l'identité, puis on résout.</p>
        <div class="exemple"><strong>Exemple 1</strong> : résoudre x² − 6x + 9 = 0.<br>
          On reconnaît A² − 2AB + B² avec A = x et B = 3 : (x − 3)² = 0.<br>
          x − 3 = 0, donc x = 3.<br>
          L'ensemble des solutions est &#123;3&#125;.</div>
        <div class="exemple"><strong>Exemple 2</strong> : résoudre 4x² + 4x + 1 = 0.<br>
          On reconnaît A² + 2AB + B² avec A = 2x et B = 1 : (2x + 1)² = 0.<br>
          2x + 1 = 0, donc 2x = −1 et x = ` + F("−1", "2") + `.<br>
          L'ensemble des solutions est &#123;` + F("−1", "2") + `&#125;.</div>
        <div class="exemple"><strong>Exemple 3</strong> : résoudre 2x² + 12x = −18.` +
          etapes([["2x² + 12x", "−18"], phraseEtape("ajouter", "18"), ["2x² + 12x + 18", "0"], phraseEtape("diviser", "2"), ["x² + 6x + 9", "0"]]) +
          `On reconnaît (x + 3)² = 0, donc x + 3 = 0 et x = −3.<br>
          L'ensemble des solutions est &#123;−3&#125;.</div>`,
      modele: {
        valeurs: {
          identite: { role: "(ax ± b)²", liste: ["a = 1 (variantes 1 et 2), a de 2 à 5 (variante 3), b de 1 à 10, 2ab au plus 60"] },
          autres: { role: "variantes 4 et 5", liste: ["un ou deux termes passés dans le membre de droite", "facteur commun k de 2 à 5 (au signe près) devant les trois termes"] }
        },
        calculs: ["la solution est −b/a ou b/a"],
        sousModeles: [{ trou: "etapes", titre: "Phrases écrites entre deux lignes du calcul", carte: PHRASES_ETAPES }],
        trous: { gauche: "membre de gauche", droite: "membre de droite", debut: "le calcul pour se ramener à … = 0 (variantes 4 et 5)", trinome: "le trinôme", forme: "A² + 2AB + B² ou A² − 2AB + B²",
                 A: "A", B: "B", carre: "(A + B)² ou (A − B)²", interieur: "A + B ou A − B", resol: "la résolution de A ± B = 0", ens: "l'ensemble des solutions", s: "la solution", sHTML: "la solution (fraction sur deux étages)" },
        enonces: ["Résoudre : {gauche} = {droite}."],
        reponse: "{s}",
        consigne: "Donne la ou les solutions, séparées par « ; ».",
        corrige: "{debut}On reconnaît {forme} avec A = {A} et B = {B} : {carre} = 0.<br>{resol}<br>L'ensemble des solutions est <strong>{ens}</strong>.",
        erreurs: [{ code: "signe", si: "la solution de signe contraire", message: "Attention au signe : {interieur} = 0 donne x = {sHTML}." },
                  { code: "deux", si: "deux solutions opposées", message: "(A ± B)² = 0 n'a qu'une solution : A ± B = 0." }],
        variantes: [
          { nom: "x² + 2bx + b² = 0", cle: "plus", poids: 3 },
          { nom: "x² − 2bx + b² = 0", cle: "moins", poids: 3 },
          { nom: "(ax ± b)² développé = 0", cle: "affine", poids: 3 },
          { nom: "Termes à rassembler dans le membre de gauche", cle: "ramener", poids: 3 },
          { nom: "Facteur commun aux trois termes", cle: "facteur", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let a = 1, b, sg;
        for (;;) {
          b = v === "facteur" ? entier(1, 6) : entier(1, 10);
          sg = v === "plus" ? 1 : v === "moins" ? -1 : choix([1, -1]);
          if (v === "affine" || (v === "ramener" && Math.random() < 0.4)) { a = entier(2, 5); if (pgcd(a, b) !== 1 || 2 * a * b > 60) continue; } else a = 1;
          break;
        }
        const P = [b * b, 2 * sg * a * b, a * a];   // coefficients c, x, x²
        const trinome = poly(P);
        let gauche = trinome, droite = "0", debut = "";
        if (v === "ramener") {
          // on passe un ou deux termes à droite
          const aDroite = choix([[0], [1], [0, 1], [2]]);
          const G = P.slice(), Dr = [0, 0, 0];
          aDroite.forEach(function (i) { G[i] = 0; Dr[i] = -P[i]; });
          gauche = poly(G) || "0"; droite = poly(Dr) || "0";
          const l = [[gauche, droite]];
          aDroite.forEach(function (i) {
            const c = Dr[i], txt = i === 0 ? String(Math.abs(c)) : i === 1 ? terme(Math.abs(c), "x") : terme(Math.abs(c), "x²");
            l.push(phraseEtape(c > 0 ? "soustraire" : "ajouter", txt));
            G[i] = P[i]; Dr[i] = 0;
            l.push([poly(G), poly(Dr) || "0"]);
          });
          debut = etapes(l);
        } else if (v === "facteur") {
          let k; do { k = nz(-5, 5); } while (Math.abs(k) < 2);
          gauche = poly(P.map(function (c) { return k * c; }));
          debut = etapes([[gauche, "0"], phraseEtape("diviser", nombre(k)), [poly(P), "0"]]);
        }
        const Atxt = a === 1 ? "x" : a + "x", interieur = affine(a, sg * b), s = -sg * b / a;
        const resol = interieur + " = 0, donc " + (a === 1 ? "" : coefX(a) + " = " + nombre(-sg * b) + " et ") + "x = " + fracHTML(-sg * b, a) + ".";
        return fabriquer(t.V, opts, {
          gauche: gauche, droite: droite, debut: debut, trinome: poly(P), forme: sg > 0 ? "A² + 2AB + B²" : "A² − 2AB + B²",
          A: Atxt, B: String(b), carre: "(" + interieur + ")²", interieur: interieur, resol: resol, sHTML: fracHTML(-sg * b, a),
          s: fracTexte(-sg * b, a), ens: "&#123;" + fracHTML(-sg * b, a) + "&#125;"
        }, { type: "solutions", reponse: [s], erreurs: [[-s], [s, -s]] });
      }
    },

    /* ---------- 8. Mise en équation ---------- */
    {
      id: "eq-mise-en-equation",
      titre: "Modéliser par une équation",
      fiche: `
        <p>Méthode en 4 étapes :</p>
        <p class="exemple">1. <strong>Choisir l'inconnue</strong> x (ce qu'on cherche) ;<br>
          2. <strong>Traduire</strong> l'énoncé par une équation (ou une inéquation) ;<br>
          3. <strong>Résoudre</strong> ;<br>
          4. <strong>Répondre</strong> à la question (et vérifier que la réponse a du sens).</p>
        <p class="exemple"><strong>Exemple</strong> : la somme de trois entiers consécutifs vaut 63. Le plus petit est x : x + (x + 1) + (x + 2) = 63, donc 3x + 3 = 63, x = 20.</p>
        <p class="piege"><strong>Piège</strong> : pour « à partir de combien… », la réponse est un entier : on prend le premier entier qui convient.</p>`,
      modele: {
        valeurs: {
          problemes: { role: "les situations", liste: ["entiers consécutifs", "âges (un âge est k fois l'autre)", "prix (achats identiques + un article)", "rectangle (longueur = largeur + d, périmètre donné)", "variante 2 : comparaison de deux tarifs (inéquation)"] }
        },
        calculs: ["les données sont construites à partir de la solution"],
        trous: { enonce: "le problème", eq: "l'équation", resol: "la résolution", r: "la réponse" },
        enonces: ["{enonce}"],
        reponse: "{r}",
        consigne: "Donne seulement le nombre.",
        corrige: "On note x {inconnue}. {eq}, donc {resol}. Réponse : <strong>{r}</strong>.",
        erreurs: [{ si: "mauvaise inconnue (la réponse à une autre question)", message: "Relis la question : on cherche {inconnue}." }],
        variantes: [
          { nom: "Équation", cle: "equation", poids: 4 },
          { nom: "Inéquation (comparer deux tarifs)", cle: "inequation",
            erreurs: [{ si: "valeur non entière ou entier précédent", message: "On cherche un nombre entier : le premier entier qui vérifie l'inéquation." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "inequation") {
          let f, p1, p2, n;
          do { f = choix([10, 12, 15, 20, 24, 30]); p1 = entier(1, 4); p2 = p1 + entier(2, 5); n = Math.floor(f / (p2 - p1)) + 1; } while (n < 2);
          const borne = f / (p2 - p1);
          return fabriquer(t.V, opts, {
            enonce: "Une salle de sport propose deux tarifs : tarif A, " + p2 + " € la séance ; tarif B, un abonnement de " + f + " € puis " + p1 + " € la séance. À partir de combien de séances le tarif B est-il strictement plus avantageux ?",
            inconnue: "le nombre de séances", eq: "Le tarif B est plus avantageux si " + f + " + " + p1 + "x &lt; " + p2 + "x", resol: (p2 - p1) + "x &gt; " + f + ", soit x &gt; " + nombre(arrondi(borne, 2)) + (Number.isInteger(borne) ? " (strictement)" : ""), r: String(n)
          }, { type: "nombre", reponse: n, erreurs: [n - 1] });
        }
        const cas = choix(["consecutifs", "ages", "prix", "rectangle"]);
        let enonce, inconnue, eq, resol, r, autre = null;
        if (cas === "consecutifs") {
          r = entier(5, 60); const S = 3 * r + 3;
          enonce = "La somme de trois entiers consécutifs est égale à " + S + ". Quel est le plus petit de ces trois entiers ?";
          inconnue = "le plus petit des trois entiers"; eq = "x + (x + 1) + (x + 2) = " + S; resol = "3x + 3 = " + S + " et x = " + r; autre = r + 1;
        } else if (cas === "ages") {
          const k = entier(2, 4); r = entier(4, 14); const S = (k + 1) * r;
          enonce = "Léa a " + k + " fois l'âge de son frère Tom. À eux deux, ils ont " + S + " ans. Quel est l'âge de Tom ?";
          inconnue = "l'âge de Tom"; eq = "x + " + k + "x = " + S; resol = (k + 1) + "x = " + S + " et x = " + r; autre = k * r;
        } else if (cas === "prix") {
          const n = entier(3, 8), p = entier(2, 9); r = p; const st = entier(1, 5), T = n * p + st;
          enonce = "On achète " + n + " cahiers identiques et un stylo à " + st + " €. On paie " + T + " € en tout. Quel est le prix d'un cahier, en euros ?";
          inconnue = "le prix d'un cahier"; eq = n + "x + " + st + " = " + T; resol = n + "x = " + (T - st) + " et x = " + r; autre = T - st;
        } else {
          const l = entier(2, 15), d = entier(1, 8), P = 2 * (2 * l + d); r = l;
          enonce = "Un rectangle a une longueur qui dépasse sa largeur de " + d + " cm, et son périmètre est " + P + " cm. Quelle est sa largeur, en cm ?";
          inconnue = "la largeur"; eq = "2(x + x + " + d + ") = " + P; resol = "4x + " + 2 * d + " = " + P + " et x = " + r; autre = l + d;
        }
        return fabriquer(t.V, opts, { enonce: enonce, inconnue: inconnue, eq: eq, resol: resol, r: String(r) }, { type: "nombre", reponse: r, erreurs: [autre] });
      }
    }
  ];
})();
