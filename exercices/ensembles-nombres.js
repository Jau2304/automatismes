"use strict";

/* ============================================================
   BANQUE : ENSEMBLES DE NOMBRES, INTERVALLES, VALEUR ABSOLUE
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_ENSEMBLES_NOMBRES = (function () {
  const { entier, choix, nombre, pgcd } = M;
  const { tirerVariante, fabriquer, F, nz, INF, svgDroite } = OUTILS;

  const ENS = ["ℕ", "ℤ", "𝔻", "ℚ", "ℝ"];
  const ON = ["oui", "non"];
  const decimalDen = function (d) { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
  const I = function (a, b, fa, fb) { return { a: a, b: b, fa: fa, fb: fb }; };
  const txt = function (l) { return M.texteIntervalles(l); };

  return [

    /* ---------- 1. Fraction ou nombre décimal ---------- */
    {
      id: "enb-decimal",
      titre: "Fraction ou nombre décimal",
      fiche: `
        <p>Une fraction <strong>irréductible</strong> est un nombre décimal si et seulement si son dénominateur n'a <strong>que des facteurs 2 et 5</strong>.</p>
        <p><strong>Stratégie</strong> : on rend d'abord la fraction irréductible, puis on décompose son dénominateur en produit de facteurs premiers.</p>
        <div class="exemple"><strong>Exemple 1</strong> : ` + F(7, 40) + ` est irréductible et 40 = 2 × 2 × 2 × 5 : seulement des 2 et des 5, donc ` + F(7, 40) + ` est décimal (= 0,175).</div>
        <div class="exemple"><strong>Exemple 2</strong> : ` + F(21, 36) + ` = ` + F(7, 12) + ` et 12 = 2 × 2 × 3 : il y a un facteur 3, donc ` + F(21, 36) + ` n'est pas décimal.</div>
        <p class="calcul"><strong>Simplifier d'abord</strong> : ` + F(6, 15) + ` = ` + F(2, 5) + ` est décimal, alors que 15 = 3 × 5.</p>`,
      modele: {
        valeurs: {
          fractions: { role: "les fractions", liste: ["variante 1 : irréductible, dénominateur de 3 à 80", "variante 2 : non irréductible (multipliée par 3, 7 ou 9)"] }
        },
        calculs: ["décomposition du dénominateur de la fraction irréductible"],
        trous: { f: "la fraction", rep: "oui / non", raison: "pourquoi" },
        enonces: ["Le nombre {f} est-il un nombre décimal ?"],
        reponse: "{rep}",
        corrige: "{raison} : <strong>{rep}</strong>.",
        erreurs: [{ si: "l'inverse", message: "{raison}." }],
        variantes: [
          { nom: "Fraction irréductible", cle: "irreductible", poids: 4 },
          { nom: "Fraction à simplifier", cle: "simplifier" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const ouiCas = Math.random() < 0.5;
        let n, d;
        do {
          d = ouiCas ? choix([2, 4, 5, 8, 10, 16, 20, 25, 40, 50, 80]) : choix([3, 6, 7, 9, 12, 15, 21, 30, 35, 45, 60]);
          n = entier(1, 60);
        } while (pgcd(n, d) !== 1 || n % d === 0);
        const k = v === "simplifier" ? choix([3, 7, 9]) : 1;
        const dec = decimalDen(d);
        const facteurs = function (x) { const r = []; let p = 2; while (x > 1) { while (x % p === 0) { r.push(p); x /= p; } p++; } return r.join(" × "); };
        const raison = (k > 1 ? F(n * k, d * k) + " = " + F(n, d) + " ; " : "") + d + (d > 3 ? " = " + facteurs(d) : "") + (dec ? " : seulement des 2 et des 5" : " contient un autre facteur que 2 et 5");
        return fabriquer(t.V, opts, { f: F(n * k, d * k), rep: dec ? "oui" : "non", raison: raison },
          { type: "choix", choix: ON, reponse: dec ? "oui" : "non", erreurs: [dec ? "non" : "oui"] });
      }
    },

    /* ---------- 2. Classifier les nombres ---------- */
    {
      id: "enb-plus-petit",
      titre: "Classifier les nombres",
      fiche: `
        <p>Les ensembles de nombres sont emboîtés :</p>
        <div class="formule">ℕ ⊂ ℤ ⊂ 𝔻 ⊂ ℚ ⊂ ℝ</div>
        <ul>
          <li>ℕ : les entiers naturels (0, 1, 2…) ;</li>
          <li>ℤ : les entiers relatifs (… −2, −1, 0, 1…) ;</li>
          <li>𝔻 : les décimaux, qui s'écrivent avec un nombre fini de chiffres après la virgule (−2,75 ; ` + F(7, 4) + ` = 1,75) ;</li>
          <li>ℚ : les rationnels, quotients de deux entiers (` + F(1, 3) + ` ; ` + F(2, 7) + `) ;</li>
          <li>ℝ : tous les nombres de la droite des réels (√2, π…).</li>
        </ul>
        <p><strong>Stratégie</strong> : on simplifie d'abord le nombre, puis on cherche le plus petit ensemble qui le contient, en partant de ℕ.</p>
        <div class="exemple"><strong>Exemple 1</strong> : −` + F(12, 4) + ` = −3, entier négatif : le plus petit ensemble est ℤ.</div>
        <div class="exemple"><strong>Exemple 2</strong> : ` + F(1, 3) + ` = 0,333… a une infinité de chiffres après la virgule : il n'est pas décimal, mais c'est un quotient d'entiers. Le plus petit ensemble est ℚ.</div>`,
      modele: {
        valeurs: {
          nombres: { role: "les nombres", liste: ["entiers positifs ou négatifs, décimaux, fractions (décimales ou non), √n, π", "variante 2 : fractions à simplifier, racines de carrés parfaits"] }
        },
        calculs: ["on simplifie, puis on cherche le plus petit ensemble"],
        trous: { x: "le nombre", rep: "l'ensemble", raison: "pourquoi" },
        enonces: ["Quel est le plus petit ensemble de nombres auquel appartient {x} ?"],
        reponse: "{rep}",
        corrige: "{raison} : le plus petit ensemble est <strong>{rep}</strong>.",
        erreurs: [{ si: "un ensemble trop petit ou trop grand", message: "{raison}." }],
        variantes: [
          { nom: "Nombres sous forme directe", cle: "direct", poids: 4 },
          { nom: "À simplifier d'abord", cle: "simplifier" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let x, rep, raison, faux;
        if (v === "direct") {
          const cas = choix(["N", "Z", "D", "Dfrac", "Q", "R", "pi"]);
          if (cas === "N") { const n = entier(0, 50); x = String(n); rep = "ℕ"; raison = n + " est un entier positif"; faux = "ℤ"; }
          else if (cas === "Z") { const n = -entier(1, 50); x = nombre(n); rep = "ℤ"; raison = nombre(n) + " est un entier négatif"; faux = "ℕ"; }
          else if (cas === "D") { const n = -entier(1, 999) / 100; x = nombre(n); rep = "𝔻"; raison = "Il a un nombre fini de chiffres après la virgule, mais ce n'est pas un entier"; faux = "ℚ"; }
          else if (cas === "Dfrac") { const d = choix([2, 4, 5, 8, 20, 25]); let n; do { n = entier(1, 30); } while (n % d === 0 || pgcd(n, d) !== 1); x = F(n, d); rep = "𝔻"; raison = F(n, d) + " = " + nombre(n / d) + " : nombre fini de chiffres après la virgule"; faux = "ℚ"; }
          else if (cas === "Q") { const d = choix([3, 6, 7, 9, 11]); let n; do { n = entier(1, 20); } while (n % d === 0 || pgcd(n, d) !== 1); x = F(n, d); rep = "ℚ"; raison = "Son écriture décimale a une infinité de chiffres (le dénominateur contient un autre facteur que 2 et 5), mais c'est un quotient d'entiers"; faux = "𝔻"; }
          else if (cas === "R") { const n = choix([2, 3, 5, 6, 7, 10, 11]); x = "√" + n; rep = "ℝ"; raison = n + " n'est pas un carré parfait, donc √" + n + " n'est pas rationnel"; faux = "ℚ"; }
          else { x = "π"; rep = "ℝ"; raison = "π n'est pas un quotient d'entiers"; faux = "𝔻"; }
        } else {
          const cas = choix(["fracZ", "fracN", "racineN", "fracD", "fracQ"]);
          if (cas === "fracZ") { const q = entier(2, 9), d = entier(2, 6); x = "−" + F(q * d, d); rep = "ℤ"; raison = "−" + F(q * d, d) + " = −" + q; faux = "ℚ"; }
          else if (cas === "fracN") { const q = entier(2, 9), d = entier(2, 6); x = F(q * d, d); rep = "ℕ"; raison = F(q * d, d) + " = " + q; faux = "ℚ"; }
          else if (cas === "racineN") { const k = entier(2, 12); x = "√" + k * k; rep = "ℕ"; raison = "√" + k * k + " = " + k; faux = "ℝ"; }
          else if (cas === "fracD") { const c = choix([[3, 4], [1, 5], [7, 20], [3, 8], [1, 4], [2, 5]]), k = choix([3, 7, 9]); x = F(c[0] * k, c[1] * k); rep = "𝔻"; raison = F(c[0] * k, c[1] * k) + " = " + F(c[0], c[1]) + " = " + nombre(c[0] / c[1]); faux = "ℚ"; }
          else { const c = choix([[2, 3], [1, 6], [5, 7], [4, 9]]), k = choix([2, 4, 5]); x = F(c[0] * k, c[1] * k); rep = "ℚ"; raison = F(c[0] * k, c[1] * k) + " = " + F(c[0], c[1]) + ", qui n'est pas décimal"; faux = "𝔻"; }
        }
        return fabriquer(t.V, opts, { x: x, rep: rep, raison: raison }, { type: "choix", choix: ENS, reponse: rep, erreurs: [faux] });
      }
    },

    /* ---------- 3. Inégalités et intervalles ---------- */
    {
      id: "enb-intervalle",
      titre: "Notion d'intervalle",
      fiche: `
        <p>L'ensemble des réels x qui vérifient une ou deux inégalités s'écrit avec un intervalle :</p>
        <table class="fiche-tableau">
          <tr><th>Inégalité</th><th>Intervalle</th></tr>
          <tr><td>a ≤ x ≤ b</td><td>[a ; b]</td></tr>
          <tr><td>a &lt; x ≤ b</td><td>]a ; b]</td></tr>
          <tr><td>x ≥ a</td><td>[a ; +∞[</td></tr>
          <tr><td>x &lt; b</td><td>]−∞ ; b[</td></tr>
        </table>
        <p>Crochet <strong>fermé</strong> : la borne est comprise (≤, ≥). Crochet <strong>ouvert</strong> : elle est exclue (&lt;, &gt;), et toujours du côté de ∞.</p>
        <div class="exemple"><strong>Exemple 1</strong> : −2 &lt; x ≤ 5 : −2 est exclu, 5 est compris, donc x ∈ ]−2 ; 5].</div>
        <div class="exemple"><strong>Exemple 2</strong> : x ≤ −1 ou x &gt; 4 : on réunit les deux intervalles avec ∪, donc x ∈ ]−∞ ; −1] ∪ ]4 ; +∞[.</div>`,
      modele: {
        valeurs: {
          bornes: { role: "bornes", liste: ["entiers de −9 à 12", "inégalités larges ou strictes au hasard"] }
        },
        calculs: ["traduction directe"],
        trous: { ineg: "l'inégalité", sol: "l'intervalle" },
        enonces: ["Écrire l'ensemble des réels x tels que {ineg} sous forme d'intervalle."],
        reponse: "{sol}",
        corrige: "{ineg} ⟺ x ∈ <strong>{sol}</strong>.",
        erreurs: [{ si: "crochets inversés", message: "Crochet fermé pour ≤ ou ≥ (la borne est comprise), ouvert pour &lt; ou &gt;." }],
        variantes: [
          { nom: "Encadrement a … x … b", cle: "double", poids: 8 },
          { nom: "Une seule inégalité", cle: "simple", poids: 4 },
          { nom: "Deux inégalités avec « ou »", cle: "ou", poids: 3 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const S = function (large) { return large ? "≤" : "&lt;"; };
        const fl = function () { return Math.random() < 0.5; };
        if (v === "double") {
          const a = entier(-9, 6), b = a + entier(1, 8), fa = fl(), fb = fl();
          const sol = [I(a, b, fa, fb)];
          return fabriquer(t.V, opts, { ineg: nombre(a) + " " + S(fa) + " x " + S(fb) + " " + nombre(b), sol: txt(sol) },
            { type: "intervalle", reponse: sol, erreurs: [[I(a, b, !fa, !fb)]] });
        }
        if (v === "simple") {
          const a = entier(-9, 12), large = fl(), plus = fl();
          const sol = [plus ? I(a, INF, large, false) : I(-INF, a, false, large)];
          const ineg = "x " + (plus ? (large ? "≥" : "&gt;") : (large ? "≤" : "&lt;")) + " " + nombre(a);
          return fabriquer(t.V, opts, { ineg: ineg, sol: txt(sol) },
            { type: "intervalle", reponse: sol, erreurs: [[plus ? I(a, INF, !large, false) : I(-INF, a, false, !large)]] });
        }
        const a = entier(-9, 3), b = a + entier(1, 8), fa = fl(), fb = fl();
        const sol = [I(-INF, a, false, fa), I(b, INF, fb, false)];
        return fabriquer(t.V, opts, { ineg: "x " + (fa ? "≤" : "&lt;") + " " + nombre(a) + " ou x " + (fb ? "≥" : "&gt;") + " " + nombre(b), sol: txt(sol) },
          { type: "intervalle", reponse: sol, erreurs: [[I(a, b, !fa, !fb)]] });
      }
    },

    /* ---------- 3 bis. Représenter un intervalle ---------- */
    {
      id: "enb-representer",
      titre: "Représenter un intervalle",
      fiche: `
        <p>Sur la droite des réels, un intervalle est surligné ; chaque borne porte un crochet :</p>
        <ul>
          <li>crochet tourné <strong>vers l'intérieur</strong> : la borne est comprise (≤ ou ≥, crochet fermé) ;</li>
          <li>crochet tourné <strong>vers l'extérieur</strong> : la borne est exclue (&lt; ou &gt;, crochet ouvert) ;</li>
          <li>surlignage jusqu'au bout de la droite : l'intervalle va jusqu'à −∞ ou +∞.</li>
        </ul>
        <p><strong>Stratégie</strong> : on lit les bornes de gauche à droite, puis, pour chacune, l'orientation de son crochet.</p>
        <div class="exemple"><strong>Exemple 1</strong> :` + svgDroite([{ a: -2, b: 5, fa: true, fb: false }]) +
          `−2 est compris, 5 est exclu : −2 ≤ x &lt; 5, c'est-à-dire x ∈ [−2 ; 5[.</div>
        <div class="exemple"><strong>Exemple 2</strong> :` + svgDroite([{ a: -Infinity, b: -1, fa: false, fb: true }, { a: 3, b: Infinity, fa: false, fb: false }]) +
          `Deux morceaux : x ≤ −1 ou x &gt; 3, c'est-à-dire x ∈ ]−∞ ; −1] ∪ ]3 ; +∞[.</div>`,
      modele: {
        valeurs: {
          bornes: { role: "bornes", liste: ["entiers de −9 à 12, ou parfois un décimal en ,5", "crochets ouverts ou fermés au hasard"] },
          formes: { role: "intervalles", liste: ["borné [a ; b], ]a ; b], [a ; b[, ]a ; b[", "non borné [a ; +∞[, ]a ; +∞[, ]−∞ ; b], ]−∞ ; b[", "réunion de deux intervalles de ces types (plus rare)"] }
        },
        calculs: ["lecture des crochets"],
        trous: { details: "la lecture de chaque crochet", ineg: "l'inégalité", inter: "l'intervalle", consigneEcrire: "« une inégalité portant sur x » ou « un intervalle »" },
        enonces: ["Décrire avec {consigneEcrire} l'ensemble des réels x représenté sur la droite ci-dessous."],
        reponse: "{rep}",
        consigne: "Écris ta réponse.",
        corrige: "{details}<br>Avec une inégalité : {ineg} ; avec un intervalle : {inter}.",
        erreurs: [{ code: "autreCote", si: "l'autre côté de la borne", message: "Le surlignage montre de quel côté sont les solutions : relis la droite." }],
        variantes: [
          { nom: "Intervalle borné → inégalité", cle: "borne-ineg", poids: 3,
            consigne: "Écris une inégalité (touches &lt;, ≤, &gt;, ≥)." },
          { nom: "Intervalle borné → intervalle", cle: "borne-int", poids: 3, consigne: "Écris l'intervalle (avec ses crochets)." },
          { nom: "Intervalle non borné → inégalité", cle: "infini-ineg", poids: 3, consigne: "Écris une inégalité (touches &lt;, ≤, &gt;, ≥)." },
          { nom: "Intervalle non borné → intervalle", cle: "infini-int", poids: 3, consigne: "Écris l'intervalle (avec ses crochets)." },
          { nom: "Réunion de deux intervalles → inégalités avec « ou »", cle: "union-ineg", poids: 1, consigne: "Écris deux inégalités reliées par « ou »." },
          { nom: "Réunion de deux intervalles → intervalle", cle: "union-int", poids: 1, consigne: "Écris la réunion des deux intervalles (touche ∪)." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const enIneg = /-ineg$/.test(v);
        const fl = function () { return Math.random() < 0.5; };
        const borne = function (min, max) { return Math.random() < 0.15 ? entier(min, max - 1) + 0.5 : entier(min, max); };
        const borneTexte = function (I) {   // intervalle → inégalité (texte HTML et saisie)
          const L = function (f) { return f ? "≤" : "&lt;"; }, G = function (f) { return f ? "≥" : "&gt;"; };
          if (I.a === -INF) return "x " + L(I.fb) + " " + nombre(I.b);
          if (I.b === INF) return "x " + G(I.fa) + " " + nombre(I.a);
          return nombre(I.a) + " " + L(I.fa) + " x " + L(I.fb) + " " + nombre(I.b);
        };
        let liste;
        if (/^borne/.test(v)) { const a = borne(-9, 8); liste = [I(a, a + entier(1, 8), fl(), fl())]; }
        else if (/^infini/.test(v)) { const a = borne(-9, 12); liste = [fl() ? I(a, INF, fl(), false) : I(-INF, a, false, fl())]; }
        else {
          const a = borne(-9, 3), b = a + entier(1, 7);
          liste = choix([
            [I(-INF, a, false, fl()), I(b, INF, fl(), false)],
            [I(-INF, a, false, fl()), I(b, b + entier(1, 5), fl(), fl())],
            [I(a - entier(1, 5), a, fl(), fl()), I(b, INF, fl(), false)]
          ]);
        }
        const lecture = [];
        liste.forEach(function (J) {
          if (J.a === -INF) lecture.push("le surlignage part de −∞");
          if (J.a !== -INF) lecture.push(nombre(J.a) + (J.fa ? " est compris (crochet tourné vers l'intérieur)" : " est exclu (crochet tourné vers l'extérieur)"));
          if (J.b !== INF) lecture.push(nombre(J.b) + (J.fb ? " est compris (crochet tourné vers l'intérieur)" : " est exclu (crochet tourné vers l'extérieur)"));
          if (J.b === INF) lecture.push("le surlignage va jusqu'à +∞");
        });
        const ineg = liste.map(borneTexte).join(" ou "), inter = txt(liste);
        const details = lecture.join(" ; ").replace(/^./, function (c) { return c.toUpperCase(); }) + ".";
        // erreur : un intervalle infini pris du mauvais côté
        const autreCote = liste.length === 1 && (liste[0].a === -INF || liste[0].b === INF)
          ? [liste[0].a === -INF ? I(liste[0].b, INF, !liste[0].fb, false) : I(-INF, liste[0].a, false, !liste[0].fa)] : null;
        return fabriquer(t.V, opts, {
          details: details, consigneEcrire: v === "union-ineg" ? "deux inégalités reliées par « ou »" : v === "union-int" ? "une réunion de deux intervalles" : enIneg ? "une inégalité portant sur x" : "un intervalle",
          ineg: enIneg ? "<strong>" + ineg + "</strong>" : ineg, inter: enIneg ? inter : "<strong>" + inter + "</strong>",
          rep: enIneg ? ineg : inter
        }, { type: enIneg ? "inegalite" : "intervalle", reponse: liste, droite: liste, erreurs: [autreCote],
             saisieAttendue: enIneg ? ineg.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/ /g, "").replace(/ou/g, " ou ") : undefined });
      }
    },

    /* ---------- 4. Union et intersection d'intervalles ---------- */
    {
      id: "enb-union-intersection",
      titre: "Union et intersection d'intervalles",
      fiche: `
        <p>On représente les deux intervalles sur une même droite graduée :</p>
        <p class="exemple">· I ∩ J : la partie <strong>commune</strong> (dans I <strong>et</strong> dans J) ;<br>
          · I ∪ J : tout ce qui est dans I <strong>ou</strong> dans J.</p>
        <p class="exemple"><strong>Exemple</strong> : I = [−2 ; 5[ et J = ]1 ; 8]<br>
          I ∩ J = ]1 ; 5[ · I ∪ J = [−2 ; 8]</p>
        <p class="piege"><strong>Piège</strong> : pour chaque borne, on garde le crochet de l'intervalle d'où elle vient.</p>`,
      modele: {
        valeurs: {
          intervalles: { role: "I et J", liste: ["I = [a ; b] ou ]a ; b[ (crochets au hasard), J = [c ; d] avec a < c < b < d (ils se chevauchent)", "variante 3 : J = [c ; +∞[ ou ]−∞ ; c]"] }
        },
        calculs: ["partie commune, ou réunion"],
        trous: { I: "I", J: "J", op: "I ∩ J ou I ∪ J", sol: "le résultat", explic: "pourquoi" },
        enonces: ["On considère I = {I} et J = {J}. Écrire {op} sous forme d'un intervalle."],
        reponse: "{sol}",
        corrige: "{explic} : {op} = <strong>{sol}</strong>.",
        erreurs: [{ si: "l'autre opération", message: "∩ : partie commune ; ∪ : tout ce qui est dans l'un ou dans l'autre." }],
        variantes: [
          { nom: "Intersection", cle: "inter", poids: 2 },
          { nom: "Union", cle: "union", poids: 2 },
          { nom: "Avec un intervalle infini", cle: "infini" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const fl = function () { return Math.random() < 0.5; };
        const a = entier(-9, 2), c = a + entier(1, 4), b = c + entier(1, 4);
        const Iv = I(a, b, fl(), fl());
        let Jv;
        if (v === "infini") Jv = fl() ? I(c, INF, fl(), false) : I(-INF, c, false, fl());
        else Jv = I(c, b + entier(1, 5), fl(), fl());
        const inter = I(Math.max(Iv.a, Jv.a), Math.min(Iv.b, Jv.b), Iv.a >= Jv.a ? Iv.fa : Jv.fa, Iv.b <= Jv.b ? Iv.fb : Jv.fb);
        const union = I(Math.min(Iv.a, Jv.a), Math.max(Iv.b, Jv.b), Iv.a <= Jv.a ? Iv.fa : Jv.fa, Iv.b >= Jv.b ? Iv.fb : Jv.fb);
        if (inter.a >= inter.b) return this.generer(opts);
        const enInter = v === "inter" || (v === "infini" && fl());
        const sol = [enInter ? inter : union], autre = [enInter ? union : inter];
        return fabriquer(t.V, opts, { I: txt([Iv]), J: txt([Jv]), op: enInter ? "I ∩ J" : "I ∪ J", sol: txt(sol),
            explic: enInter ? "On garde la partie commune aux deux intervalles" : "On réunit les deux intervalles, qui se chevauchent" },
          { type: "intervalle", reponse: sol, erreurs: [autre] });
      }
    },

    /* ---------- 5. Valeur absolue et distance ---------- */
    {
      id: "enb-valeur-absolue",
      titre: "Valeur absolue et distance",
      fiche: `
        <p>La <strong>valeur absolue</strong> |x| est la distance entre x et 0 : c'est x sans son signe.</p>
        <div class="formule">|5| = 5 &nbsp;·&nbsp; |−7| = 7 &nbsp;·&nbsp; |0| = 0</div>
        <p>La <strong>distance</strong> entre deux réels a et b est |a − b| (ou |b − a|, c'est pareil).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          |3 − 8| = |−5| = 5 · distance entre −3 et 5 : |5 − (−3)| = 8</p>
        <p class="piege"><strong>Piège</strong> : une valeur absolue (une distance) n'est jamais négative.</p>`,
      modele: {
        valeurs: {
          nombres: { role: "les nombres", liste: ["entiers ou décimaux de −20 à 20"] }
        },
        calculs: ["|a − b|"],
        trous: { expr: "l'expression", a: "a", b: "b", calcul: "le calcul", r: "le résultat" },
        reponse: "{r}",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "Calculer |a| ou |a − b|", cle: "calcul", poids: 8,
            enonces: ["Calculer {expr}."],
            erreurs: [{ si: "un résultat négatif", message: "Une valeur absolue n'est jamais négative." }] },
          { nom: "Distance entre deux réels", cle: "distance", poids: 4,
            enonces: ["Quelle est la distance entre les réels {a} et {b} ?"],
            erreurs: [{ si: "|a + b| (signe mal géré)", message: "La distance est |b − a| = |" + "{b} − ({a})| : attention au double signe moins." }] },
          { nom: "Expression |a − b| + |c|", cle: "expression", poids: 3,
            enonces: ["Calculer {expr}."],
            erreurs: [{ si: "valeurs absolues ignorées", message: "On calcule chaque valeur absolue à part : elle est toujours positive." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const R = function (n) { return n < 0 ? "(" + nombre(n) + ")" : nombre(n); };
        if (v === "calcul") {
          if (Math.random() < 0.4) { const a = -entier(1, 99) / choix([1, 10]); return fabriquer(t.V, opts, { expr: "|" + nombre(a) + "|", calcul: "|" + nombre(a) + "|", r: nombre(-a) }, { type: "nombre", reponse: -a, erreurs: [a] }); }
          const a = entier(-10, 10), b = entier(-10, 15), d = a - b;
          return fabriquer(t.V, opts, { expr: "|" + nombre(a) + " − " + R(b) + "|", calcul: "|" + nombre(d) + "|", r: nombre(Math.abs(d)) },
            { type: "nombre", reponse: Math.abs(d), erreurs: [d < 0 ? d : null] });
        }
        if (v === "distance") {
          const a = nz(-15, -1), b = entier(1, 15);
          return fabriquer(t.V, opts, { a: nombre(a), b: nombre(b), calcul: "|" + b + " − " + R(a) + "| = |" + (b - a) + "|", r: nombre(b - a) },
            { type: "nombre", reponse: b - a, erreurs: [Math.abs(a + b) === b - a ? null : Math.abs(a + b)] });
        }
        const a = entier(-6, 6), b = entier(2, 12), c = nz(-9, 9), r = Math.abs(a - b) + Math.abs(c);
        return fabriquer(t.V, opts, { expr: "|" + nombre(a) + " − " + b + "| + |" + nombre(c) + "|", calcul: "|" + nombre(a - b) + "| + " + Math.abs(c), r: nombre(r) },
          { type: "nombre", reponse: r, erreurs: [a - b + c] });
      }
    },

    /* ---------- 6. Valeur absolue et intervalle ---------- */
    {
      id: "enb-abs-intervalle",
      titre: "Valeur absolue et intervalle",
      fiche: `
        <p>|x − c| ≤ r signifie « la distance entre x et c est au plus r » : x est dans l'intervalle de <strong>centre</strong> c et de <strong>rayon</strong> r.</p>
        <div class="formule">|x − c| ≤ r ⟺ x ∈ [c − r ; c + r] &nbsp;·&nbsp; |x − c| &lt; r ⟺ x ∈ ]c − r ; c + r[</div>
        <p class="exemple"><strong>Exemples</strong><br>
          |x − 3| ≤ 2 ⟺ x ∈ [1 ; 5]<br>
          |x + 2| &lt; 3, c'est |x − (−2)| &lt; 3 ⟺ x ∈ ]−5 ; 1[<br>
          [1 ; 7] : centre 4 (le milieu), rayon 3 (la moitié de la longueur) → |x − 4| ≤ 3</p>
        <p class="piege"><strong>Piège</strong> : |x + 2| a pour centre −2, pas 2.</p>`,
      modele: {
        valeurs: {
          c: { role: "le centre", liste: ["entier de −8 à 9"] },
          r: { role: "le rayon", liste: ["entier de 1 à 6"] }
        },
        calculs: ["[c − r ; c + r], ou centre = milieu et rayon = demi-longueur"],
        trous: { expr: "l'inégalité", c: "le centre", r: "le rayon", sol: "l'intervalle", I: "l'intervalle donné", rep: "la valeur demandée", quoi: "« le centre c » ou « le rayon r »" },
        variantes: [
          { nom: "|x − c| ≤ r → intervalle", cle: "moins", poids: 8,
            enonces: ["Écrire l'ensemble des réels x tels que {expr} sous forme d'intervalle."], reponse: "{sol}",
            corrige: "{expr} : x est à une distance {dist} de {c}, donc x ∈ <strong>{sol}</strong>.",
            erreurs: [{ si: "crochets inversés", message: "≤ donne des crochets fermés, &lt; des crochets ouverts." }] },
          { nom: "|x + c| ≤ r → intervalle", cle: "plus",
            enonces: ["Écrire l'ensemble des réels x tels que {expr} sous forme d'intervalle."], reponse: "{sol}",
            corrige: "{expr} s'écrit |x − ({c})| {op} {r} : x est à une distance {dist} de {c}, donc x ∈ <strong>{sol}</strong>.",
            erreurs: [{ si: "centre de signe faux", message: "|x + {cAbs}| = |x − ({c})| : le centre est {c}." }] },
          { nom: "Intervalle → centre ou rayon", cle: "inverse",
            enonces: ["L'intervalle {I} est l'ensemble des réels x tels que |x − c| ≤ r. Donner {quoi}."], reponse: "{rep}",
            corrige: "Le centre est le milieu : c = " + F("{a} + {b}", 2) + " = {c} ; le rayon est la demi-longueur : r = " + F("{b} − {aRel}", 2) + " = {r}. Réponse : <strong>{rep}</strong>.",
            erreurs: [{ si: "la longueur au lieu du rayon", message: "Le rayon est la moitié de la longueur de l'intervalle." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const r = entier(1, 6), large = Math.random() < 0.6, op = large ? "≤" : "&lt;";
        if (v === "inverse") {
          const c = entier(-8, 9), a = c - r, b = c + r, centre = Math.random() < 0.5;
          return fabriquer(t.V, opts, { I: "[" + nombre(a) + " ; " + nombre(b) + "]", a: nombre(a), aRel: a < 0 ? "(" + nombre(a) + ")" : nombre(a), b: nombre(b), c: nombre(c), r: String(r),
              quoi: centre ? "le centre c" : "le rayon r", rep: centre ? nombre(c) : String(r) },
            { type: "nombre", reponse: centre ? c : r, erreurs: [centre ? null : 2 * r] });
        }
        const c = v === "plus" ? -entier(1, 8) : entier(-8, 9);
        const expr = (v === "plus" ? "|x + " + (-c) + "|" : (c === 0 ? "|x|" : c > 0 ? "|x − " + c + "|" : "|x + " + (-c) + "|")) + " " + op + " " + r;
        const sol = [I(c - r, c + r, large, large)];
        return fabriquer(t.V, opts, { expr: expr, c: nombre(c), cAbs: String(Math.abs(c)), r: String(r), op: op, dist: (large ? "au plus " : "strictement inférieure à ") + r, sol: txt(sol) },
          { type: "intervalle", reponse: sol, erreurs: [[I(c - r, c + r, !large, !large)], v === "plus" ? [I(-c - r, -c + r, large, large)] : null] });
      }
    }
  ];
})();
