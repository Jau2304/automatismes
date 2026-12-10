"use strict";

/* ============================================================
   BANQUE : ALGÈBRE (inéquations, formules, signe d'un produit)
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_ALGEBRE = (function () {
  const { entier, choix, nombre, arrondi } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, affine, nz, INF, ensembleSigne, complement, SYMB, poly, fonctionPoly } = OUTILS;

  const plusB = function (b) { return b >= 0 ? " + " + b : " − " + (-b); };
  const OPP = { ">": "<", ">=": "<=", "<": ">", "<=": ">=" };

  return [

    /* ---------- 1. Inéquations du premier degré ---------- */
    {
      id: "lit-inequations",
      titre: "Résoudre une inéquation du premier degré",
      fiche: `
        <p>On résout comme une équation, avec <strong>une seule règle en plus</strong> :</p>
        <div class="formule">multiplier ou diviser par un nombre <strong>négatif</strong> change le sens de l'inégalité</div>
        <p class="exemple"><strong>Exemples</strong><br>
          3x + 2 &lt; 11 → 3x &lt; 9 → x &lt; 3 : S = ]−∞ ; 3[<br>
          −2x + 1 ≥ 7 → −2x ≥ 6 → x ≤ −3 (on divise par −2 : le sens change) : S = ]−∞ ; −3]</p>
        <p class="calcul"><strong>Crochets</strong><br>
          &lt; ou &gt; : crochet ouvert en la valeur · ≤ ou ≥ : crochet fermé · toujours ouvert du côté de ∞.</p>
        <p class="piege"><strong>Piège</strong> : ajouter ou soustraire un nombre négatif ne change pas le sens ; c'est seulement la multiplication ou la division par un négatif.</p>`,
      modele: {
        valeurs: {
          ax: { role: "ax + b … c (variantes 1 et 2)", liste: ["a de 2 à 9 (variante 1) ou de −9 à −2 (variante 2)", "b de −12 à 12, non nul", "solution s de −8 à 8 ; c = a × s + b"] },
          deux: { role: "ax + b … cx + d (variante 3)", liste: ["a et c de −6 à 9, différents", "b de −10 à 10, solution de −6 à 6"] },
          op: { role: "symbole", liste: ["<", "≤", ">", "≥"] }
        },
        calculs: ["le sens change si on divise par un nombre négatif"],
        trous: { gauche: "membre de gauche", droite: "membre de droite", op: "symbole de l'énoncé", op2: "symbole après division", a: "coefficient de x à la fin", s: "la solution",
                 cb: "second membre après avoir isolé les x", sol: "l'ensemble des solutions", change: "« (on divise par un nombre négatif : le sens change) » ou rien" },
        enonces: ["Résoudre l'inéquation {gauche} {op} {droite}."],
        reponse: "{sol}",
        corrige: "{gauche} {op} {droite} ⟺ {a}x {op} {cb} ⟺ x {op2} {s} {change}. Donc S = <strong>{sol}</strong>.",
        erreurs: [{ si: "le sens non changé (ou changé à tort)", message: "Attention au sens de l'inégalité : il ne change que si on divise par un nombre négatif." },
                  { si: "l'ensemble contraire", message: "C'est l'autre côté : relis le symbole." }],
        variantes: [
          { nom: "ax + b … c avec a > 0", cle: "positif", niveau: "facile", poids: 2 },
          { nom: "ax + b … c avec a < 0", cle: "negatif", niveau: "difficile",
            astuce: "On divise par {a}, un nombre négatif : le sens de l'inégalité change." },
          { nom: "x des deux côtés", cle: "deux", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const op = choix(["<", "<=", ">", ">="]);
        let a, b, c, d, gauche, droite, s;
        if (v === "deux") {
          let c1; do { a = nz(-6, 9); c1 = nz(-6, 9); } while (a === c1);
          s = entier(-6, 6); b = nz(-10, 10); d = (a - c1) * s + b;
          gauche = affine(a, b); droite = affine(c1, d); c = d - b; a = a - c1;
        } else {
          a = v === "positif" ? entier(2, 9) : -entier(2, 9); b = nz(-12, 12); s = entier(-8, 8);
          c = a * s; gauche = affine(a, b); droite = nombre(a * s + b);
        }
        const op2 = a < 0 ? OPP[op] : op;
        const versGauche = op2[0] === "<";
        const sol = [{ a: versGauche ? -INF : s, b: versGauche ? s : INF, fa: !versGauche && op2.length === 2, fb: versGauche && op2.length === 2 }];
        const solContraire = [{ a: versGauche ? s : -INF, b: versGauche ? INF : s, fa: versGauche && op2.length === 2, fb: !versGauche && op2.length === 2 }];
        const solSensFaux = [{ a: versGauche ? s : -INF, b: versGauche ? INF : s, fa: versGauche && op2.length === 2, fb: !versGauche && op2.length === 2 }];
        return fabriquer(t.V, opts, {
          gauche: gauche, droite: droite, op: SYMB[op], op2: SYMB[op2], a: nombre(a), cb: nombre(c), s: nombre(s), sol: M.texteIntervalles(sol),
          change: a < 0 ? "(on divise par " + nombre(a) + ", négatif : le sens change)" : ""
        }, { type: "intervalle", reponse: sol, erreurs: [a < 0 ? solSensFaux : null, a > 0 ? solContraire : null] });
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
          { nom: "Remplacer et calculer", cle: "direct", niveau: "facile", poids: 3,
            enonces: ["{contexte} Calculer {cherche} pour {donnees}."],
            corrige: "{subst} = <strong>{r}</strong> {unite}.",
            erreurs: [{ si: "erreur de priorité", message: "Attention aux priorités : on remplace, puis on calcule dans l'ordre (puissances, multiplications, additions)." }] },
          { nom: "Isoler puis calculer", cle: "isoler", niveau: "difficile",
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
          { nom: "(x − p)(x − q)", cle: "simple", niveau: "facile", poids: 3 },
          { nom: "x(x − p)", cle: "x", niveau: "facile" },
          { nom: "Facteur (p − x) ou (ax − b)", cle: "difficile", niveau: "difficile",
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
          { nom: "a + b/(x + c)", cle: "plus", niveau: "facile", poids: 2 },
          { nom: "a − b/(x + c)", cle: "moins", niveau: "facile",
            erreurs: [{ si: "signe faux", message: "Le signe − porte sur tout le numérateur de la fraction." }] },
          { nom: "Deux fractions", cle: "deux", niveau: "difficile" }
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
          { nom: "Facteur numérique", cle: "numerique", niveau: "facile",
            erreurs: [{ si: "un seul terme divisé", message: "Il faut diviser chaque terme du numérateur." }] },
          { nom: "Facteur x", cle: "x", niveau: "facile",
            erreurs: [{ si: "un seul terme divisé", message: "Il faut diviser chaque terme du numérateur par x." }] },
          { nom: "Identité remarquable", cle: "ir", niveau: "difficile",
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

    /* ---------- 6. Équation Q(x)² = a ---------- */
    {
      id: "eq-carre",
      titre: "Résoudre une équation (…)² = a",
      fiche: `
        <p>L'équation X² = a :</p>
        <p class="exemple">· si a &gt; 0 : deux solutions, X = √a ou X = −√a ;<br>
          · si a = 0 : une solution, X = 0 ;<br>
          · si a &lt; 0 : aucune solution (un carré n'est jamais négatif).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          (x + 1)² = 9 ⟺ x + 1 = 3 ou x + 1 = −3 ⟺ x = 2 ou x = −4<br>
          (2x − 1)² = 25 ⟺ 2x − 1 = 5 ou 2x − 1 = −5 ⟺ x = 3 ou x = −2<br>
          (x − 4)² = −7 : aucune solution, S = ∅</p>
        <p class="piege"><strong>Piège</strong> : ne pas oublier la solution « négative » (X = −√a).</p>`,
      modele: {
        valeurs: {
          k: { role: "a = k²", liste: ["k de 1 à 9"] },
          interieur: { role: "l'expression au carré", liste: ["x + p (p de −9 à 9) en variante 1", "ax + b (a = 2 ou 3, b de −9 à 9) en variante 2", "variante 3 : a négatif (aucune solution)"] }
        },
        calculs: ["X = k ou X = −k, puis on isole x"],
        trous: { Q: "l'expression au carré", a: "le second membre", k: "√a", sol: "les solutions", detail: "les deux équations" },
        enonces: ["Résoudre dans ℝ l'équation {Q}² = {a}."],
        reponse: "{sol}",
        consigne: "Sépare les solutions par « ; » (touche ∅ s'il n'y en a pas).",
        variantes: [
          { nom: "(x + p)² = k²", cle: "simple", niveau: "facile", poids: 2,
            corrige: "{detail}. S = {<strong>{sol}</strong>}.",
            erreurs: [{ si: "une seule solution", message: "Il y a deux solutions : {Q} = {k} ou {Q} = −{k}." }] },
          { nom: "(ax + b)² = k²", cle: "affine", niveau: "difficile",
            corrige: "{detail}. S = {<strong>{sol}</strong>}.",
            erreurs: [{ si: "une seule solution", message: "Il y a deux solutions : {Q} = {k} ou {Q} = −{k}." }] },
          { nom: "Second membre négatif", cle: "negatif", niveau: "difficile",
            corrige: "Un carré est toujours positif ou nul : il ne peut pas valoir {a}. S = <strong>∅</strong>.",
            erreurs: [] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const k = entier(1, 9);
        if (v === "negatif") {
          const p = nz(-9, 9);
          return fabriquer(t.V, opts, { Q: "(" + affine(1, p) + ")", a: nombre(-entier(1, 30)), sol: "∅" },
            { type: "solutions", touches: ["∅"], reponse: [], erreurs: [] });
        }
        const a = v === "simple" ? 1 : choix([2, 3]), b = nz(-9, 9);
        const Q = "(" + affine(a, b) + ")";
        const x1 = (k - b) / a, x2 = (-k - b) / a;
        const sol = [x1, x2].sort(function (u, w) { return u - w; }).map(function (x) { return fracTexte(Math.round(x * a), a); }).join(" ; ");
        return fabriquer(t.V, opts, { Q: Q, a: String(k * k), k: String(k), sol: sol,
            detail: Q + " = " + k + " ou " + Q + " = −" + k + ", donc x = " + fracTexte(k - b, a) + " ou x = " + fracTexte(-k - b, a) },
          { type: "solutions", touches: ["∅"], reponse: [x1, x2], erreurs: [[x1]] });
      }
    },

    /* ---------- 7. Équation quotient nul ---------- */
    {
      id: "eq-quotient-nul",
      titre: "Résoudre une équation quotient nul",
      fiche: `
        <p>Un quotient est nul si et seulement si son <strong>numérateur est nul</strong> et son <strong>dénominateur n'est pas nul</strong> :</p>
        <div class="formule"><span class="frac"><span>A</span><span>B</span></span> = 0 ⟺ A = 0 et B ≠ 0</div>
        <p class="exemple"><strong>Exemples</strong><br>
          <span class="frac"><span>x − 3</span><span>x + 5</span></span> = 0 : valeur interdite −5 ; x − 3 = 0 donne x = 3. S = {3}.<br>
          <span class="frac"><span>x² − 4</span><span>x − 2</span></span> = 0 : valeur interdite 2 ; x² − 4 = 0 donne x = 2 ou x = −2, mais 2 est interdit. S = {−2}.</p>
        <p class="piege"><strong>Piège</strong> : toujours vérifier que la solution trouvée n'annule pas le dénominateur.</p>`,
      modele: {
        valeurs: {
          simple: { role: "variantes 1 et 2", liste: ["(ax + b)/(cx + d), a = 1 (variante 1) ou 2, 3 (variante 2), b et d de −9 à 9, solution différente de la valeur interdite"] },
          piege: { role: "variante 3", liste: ["(x² − k²)/(x − k) ou (x − p)(x − q)/(x − p) : une des solutions du numérateur est interdite"] }
        },
        calculs: ["numérateur nul, puis on retire la valeur interdite"],
        trous: { expr: "le quotient", interdite: "la valeur interdite", sol: "les solutions", detail: "la résolution du numérateur" },
        enonces: ["Résoudre dans ℝ l'équation {expr} = 0."],
        reponse: "{sol}",
        consigne: "Sépare les solutions par « ; » (touche ∅ s'il n'y en a pas).",
        corrige: "Valeur interdite : {interdite}. {detail}. S = {<strong>{sol}</strong>}.",
        variantes: [
          { nom: "(x + b)/(x + d)", cle: "simple", niveau: "facile",
            erreurs: [{ si: "la valeur interdite", message: "Cette valeur annule le dénominateur : le quotient n'existe pas." }] },
          { nom: "(ax + b)/(cx + d)", cle: "affine", niveau: "difficile",
            erreurs: [{ si: "la valeur interdite", message: "Cette valeur annule le dénominateur : le quotient n'existe pas." }] },
          { nom: "Une solution interdite", cle: "piege", niveau: "difficile",
            astuce: "Le numérateur a deux solutions, mais l'une annule aussi le dénominateur.",
            erreurs: [{ si: "les deux solutions du numérateur", message: "{interdite} annule le dénominateur : elle est interdite." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "piege") {
          if (Math.random() < 0.5) {
            const k = entier(1, 9), s = choix([1, -1]);   // dénominateur x − s·k
            return fabriquer(t.V, opts, { expr: F("x² − " + k * k, affine(1, -s * k)), interdite: nombre(s * k),
                detail: "x² − " + k * k + " = 0 donne x = " + k + " ou x = −" + k + ", mais " + nombre(s * k) + " est interdit", sol: nombre(-s * k) },
              { type: "solutions", touches: ["∅"], reponse: [-s * k], erreurs: [[k, -k]] });
          }
          let p, q; do { p = nz(-6, 6); q = nz(-6, 6); } while (p === q);
          return fabriquer(t.V, opts, { expr: F("(" + affine(1, -p) + ")(" + affine(1, -q) + ")", affine(1, -p)), interdite: nombre(p),
              detail: "Le numérateur est nul pour x = " + nombre(p) + " ou x = " + nombre(q) + ", mais " + nombre(p) + " est interdit", sol: nombre(q) },
            { type: "solutions", touches: ["∅"], reponse: [q], erreurs: [[p, q]] });
        }
        const a = v === "simple" ? 1 : choix([2, 3]), c = v === "simple" ? 1 : choix([1, 2]);
        let b, d; do { b = nz(-9, 9); d = nz(-9, 9); } while (-b / a === -d / c);
        const sol = -b / a, interdite = -d / c;
        return fabriquer(t.V, opts, { expr: F(affine(a, b), affine(c, d)), interdite: fracTexte(-d, c),
            detail: affine(a, b) + " = 0 donne x = " + fracTexte(-b, a) + ", qui n'est pas interdit", sol: fracTexte(-b, a) },
          { type: "solutions", touches: ["∅"], reponse: [sol], erreurs: [[interdite]] });
      }
    },

    /* ---------- 8. Mise en équation ---------- */
    {
      id: "eq-mise-en-equation",
      titre: "Mettre un problème en équation",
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
          { nom: "Équation", cle: "equation", niveau: "facile", poids: 3 },
          { nom: "Inéquation (comparer deux tarifs)", cle: "inequation", niveau: "difficile",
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
