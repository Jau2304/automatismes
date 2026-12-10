"use strict";

/* ============================================================
   THÈME : SUITES NUMÉRIQUES
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_SUITES = (function () {
  const { entier, choix, nombre, arrondi, pc } = M;
  const { tirerVariante, fabriquer, rel, poly, nz, de, substitution, valeursTermes, evalPoly, U, F, fracHTML } = OUTILS;

  function plusB(b) { return b >= 0 ? " + " + b : " − " + (-b); }

  return [

    /* ---------- 1. Formule explicite ---------- */
    {
      id: "suite-explicite",
      titre: "Calculer un terme avec une formule explicite",
      fiche: `
        <p>Quand u<sub>n</sub> est donné en fonction de n, on calcule un terme en <strong>remplaçant n</strong> par le rang voulu.</p>
        <div class="formule">u<sub>n</sub> = 3n − 2 &nbsp;→&nbsp; u<sub>5</sub> = 3 × 5 − 2 = 13</div>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Priorités : puissances et carrés d'abord, puis multiplications, puis additions.</p>
        <p class="piege"><strong>Piège</strong> : u<sub>5</sub> s'obtient en remplaçant n par 5 (attention à ne pas se décaler d'un rang).</p>`,
      modele: {
        valeurs: {
          affine: { role: "u_n = an + b (variante 1)", liste: ["a de −6 à 9, b de −9 à 9, non nuls", "rang de 0 à 10"] },
          carre: { role: "u_n = n² + b (variante 2)", liste: ["b de −9 à 9, non nul", "rang de 0 à 10"] },
          complet: { role: "u_n = an² + bn + c (variante 3)", liste: ["coefficient de n² : 1, 2 ou −1", "b de −5 à 5, c de −9 à 9, non nuls", "rang de 1 à 6"] },
          puissance: { role: "u_n = k × 2ⁿ (variante 4)", liste: ["k parmi 1, 2, 3, 5", "rang de 1 à 6"] }
        },
        calculs: ["u_rang calculé directement"],
        trous: { formule: "l'expression de u_n", r: "le rang", ur: "u_rang", calcul: "le calcul détaillé", val: "la valeur", avant: "u_(rang−1)", apres: "u_(rang+1)" },
        enonces: ["La suite (u<sub>n</sub>) est définie pour tout entier n ≥ 0 par u<sub>n</sub> = {formule}. Calculer {ur}."],
        reponse: "{val}",
        corrige: "On remplace n par {r} : {ur} = {calcul} = <strong>{val}</strong>.",
        erreurs: [{ si: "u_(rang − 1)", message: "C'est {avant} : attention au rang, on remplace n par {r}." },
                  { si: "u_(rang + 1)", message: "C'est {apres} : attention au rang, on remplace n par {r}." }],
        variantes: [
          { nom: "u_n = an + b", cle: "affine", niveau: "facile", poids: 3 },
          { nom: "u_n = n² + b", cle: "carre", niveau: "facile", poids: 2 },
          { nom: "u_n = an² + bn + c", cle: "complet", niveau: "difficile" },
          { nom: "u_n = k × 2ⁿ", cle: "puissance", niveau: "difficile" },
          { nom: "u_n = (an + b) / (n + c)", cle: "quotient", niveau: "difficile",
            consigne: "Donne un entier ou une fraction irréductible." },
          { nom: "u_n = k × qⁿ + c", cle: "puissance-affine", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const r = t.difficile ? entier(1, 6) : entier(0, 10);
        let formule, f, calcul;
        if (v === "quotient") {
          const a = nz(-4, 5), b = nz(-9, 9), c = entier(1, 5);
          const num = a * r + b, den = r + c;
          return fabriquer(t.V, opts, { formule: F(OUTILS.affine(a, b).replace(/x/g, "n"), "n + " + c), r: String(r), ur: U(r),
              calcul: F(nombre(a) + " × " + r + (b > 0 ? " + " + b : " − " + (-b)), r + " + " + c) + " = " + F(nombre(num), den),
              val: OUTILS.fracTexte(num, den), avant: U(r - 1), apres: U(r + 1) },
            { type: "fraction", reponse: num / den, erreurs: [r > 0 ? (a * (r - 1) + b) / (r - 1 + c) : null, (a * (r + 1) + b) / (r + 1 + c)] });
        }
        if (v === "puissance-affine") {
          const k = choix([2, 3, 5, -1]), q = choix([2, 3]), c = nz(-9, 9), rr = Math.min(r, q === 3 ? 4 : 6);
          const g = function (n) { return k * Math.pow(q, n) + c; };
          const kq = (k === 1 ? "" : k === -1 ? "−" : k + " × ");
          return fabriquer(t.V, opts, { formule: kq + q + "<sup>n</sup>" + (c > 0 ? " + " + c : " − " + (-c)), r: String(rr), ur: U(rr),
              calcul: kq + q + "<sup>" + rr + "</sup>" + (c > 0 ? " + " + c : " − " + (-c)) + " = " + (k === 1 ? "" : nombre(k) + " × ") + Math.pow(q, rr) + (c > 0 ? " + " + c : " − " + (-c)),
              val: nombre(g(rr)), avant: U(rr - 1), apres: U(rr + 1) },
            { type: "nombre", reponse: g(rr), erreurs: [rr > 0 ? g(rr - 1) : null, g(rr + 1)] });
        }
        if (v !== "puissance") {
          const c = v === "affine" ? [nz(-9, 9), nz(-6, 9), 0] : v === "carre" ? [nz(-9, 9), 0, 1] : [nz(-9, 9), nz(-5, 5), choix([1, 2, -1])];
          formule = poly(c).replace(/x/g, "n");
          f = function (n) { return evalPoly(c, n); };
          calcul = substitution(c, r) + (c[2] ? " = " + valeursTermes(c, r) : "");
        } else {
          const k = choix([1, 2, 3, 5]);
          formule = (k === 1 ? "" : k + " × ") + "2<sup>n</sup>";
          f = function (n) { return k * Math.pow(2, n); };
          calcul = (k === 1 ? "" : k + " × ") + "2<sup>" + r + "</sup>" + (k === 1 ? "" : " = " + k + " × " + Math.pow(2, r));
        }
        return fabriquer(t.V, opts, { formule: formule, r: String(r), ur: U(r), calcul: calcul, val: nombre(f(r)), avant: U(r - 1), apres: U(r + 1) },
          { type: "nombre", reponse: f(r), erreurs: [r > 0 ? f(r - 1) : null, f(r + 1)] });
      }
    },

    /* ---------- 2. Relation de récurrence ---------- */
    {
      id: "suite-recurrence",
      titre: "Calculer des termes avec une relation de récurrence",
      fiche: `
        <p>Une suite définie par récurrence est donnée par son premier terme et une relation qui permet de calculer chaque terme à partir du <strong>précédent</strong>.</p>
        <div class="formule">u<sub>0</sub> = 2 et u<sub>n+1</sub> = 3u<sub>n</sub> − 1</div>
        <p class="exemple">u<sub>1</sub> = 3 × u<sub>0</sub> − 1 = 3 × 2 − 1 = 5<br>
          u<sub>2</sub> = 3 × u<sub>1</sub> − 1 = 3 × 5 − 1 = 14</p>
        <p class="calcul"><strong>Méthode</strong><br>
          On calcule les termes un par un, dans l'ordre : pour avoir u<sub>3</sub>, il faut u<sub>1</sub> puis u<sub>2</sub>.</p>
        <p class="piege"><strong>Piège</strong> : u<sub>n+1</sub> est le terme <strong>suivant</strong> u<sub>n</sub>, pas u<sub>n</sub> + 1.</p>`,
      modele: {
        valeurs: {
          relation: { role: "u_(n+1) = a × u_n + b", liste: ["« ajout » : a = 1, b de −9 à 9 non nul", "« fois » : a parmi 2, 3, −2 et b = 0", "« affine » : a = 2 ou 3, b de −5 à 5 non nul", "« avec n » (difficile) : u_(n+1) = u_n + kn + b, k de −3 à 3 et b de −5 à 5 non nuls", "« carré » (difficile) : u_(n+1) = u_n² − c, c de 1 à 6, u_0 de −3 à 3"] },
          depart: { role: "premier terme", liste: ["u_0 de −5 à 8, non nul (en difficile, une fois sur deux, la suite commence à u_1)"] },
          cible: { role: "terme demandé", liste: ["2 termes après le premier (facile), 3 termes (difficile)"] },
          condition: { role: "condition", liste: ["tous les termes calculés restent entre −300 et 300"] }
        },
        calculs: ["les termes sont calculés un par un"],
        trous: { debut: "rang du premier terme", debutU: "le premier terme u_0 ou u_1", u0: "premier terme", relation: "la relation de récurrence", cible: "le terme demandé", etapes: "les calculs ligne par ligne", r: "la valeur",
                 avant: "le terme précédent", apres: "le terme suivant" },
        enonces: ["La suite (u<sub>n</sub>) est définie par {debutU} = {u0} et, pour tout n ≥ {debut}, u<sub>n+1</sub> = {relation}. Calculer {cible}."],
        reponse: "{r}",
        corrige: "On calcule les termes un par un :<br>{etapes}",
        erreurs: [{ si: "le terme précédent", message: "C'est {avant} : il faut appliquer la relation une fois de plus." },
                  { si: "le terme suivant", message: "C'est {apres} : tu as appliqué la relation une fois de trop." }],
        variantes: [
          { nom: "u_(n+1) = u_n + b", cle: "ajout" },
          { nom: "u_(n+1) = a × u_n", cle: "fois" },
          { nom: "u_(n+1) = a × u_n + b", cle: "affine" },
          { nom: "u_(n+1) = u_n + an + b (avec n)", cle: "avec-n", niveau: "difficile",
            astuce: "Attention : dans la relation, n est le rang du terme qu'on utilise (pour calculer u<sub>2</sub>, on prend n = 1)." },
          { nom: "u_(n+1) = u_n² − c", cle: "carre", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), forme = t.V.cle;
        for (let essai = 0; essai < 100; essai++) {
          let a = 1, b = 0, suivant, relation, ligne;
          if (forme === "avec-n" || forme === "carre") {
            if (forme === "avec-n") {
              const k = nz(-3, 3); b = nz(-5, 5);
              suivant = function (u, n) { return u + k * n + b; };
              relation = U("n") + " " + (k > 0 ? "+ " : "− ") + (Math.abs(k) === 1 ? "" : Math.abs(k)) + "n" + plusB(b);
              ligne = function (u, n) { return rel(u) + " " + (k > 0 ? "+ " : "− ") + (Math.abs(k) === 1 ? "" : Math.abs(k) + " × ") + n + plusB(b); };
            } else {
              b = -entier(1, 6);
              suivant = function (u) { return u * u + b; };
              relation = U("n") + "²" + plusB(b);
              ligne = function (u) { return rel(u) + "²" + plusB(b); };
            }
          } else {
            if (forme === "ajout") b = nz(-9, 9);
            else if (forme === "fois") a = choix([2, 3, -2]);
            else { a = choix([2, 3]); b = nz(-5, 5); }
            suivant = function (u) { return a * u + b; };
            relation = (a === 1 ? U("n") : nombre(a) + U("n")) + (b ? plusB(b) : "");
            ligne = function (u) { return (a === 1 ? "" : nombre(a) + " × ") + rel(u) + (b ? plusB(b) : ""); };
          }
          const debut = t.difficile && Math.random() < 0.5 ? 1 : 0;
          const u0 = forme === "carre" ? nz(-3, 3) : nz(-5, 8), cible = debut + (t.difficile ? 3 : 2);
          const vals = [u0];
          for (let i = 0; i < cible - debut; i++) vals.push(suivant(vals[i], debut + i));
          if (vals.some(function (w) { return Math.abs(w) > 300; })) continue;
          const lignes = [];
          for (let i = 1; i < vals.length; i++) {
            const res = i === vals.length - 1 ? "<strong>" + nombre(vals[i]) + "</strong>" : nombre(vals[i]);
            lignes.push(U(debut + i) + " = " + ligne(vals[i - 1], debut + i - 1) + " = " + res);
          }
          const r = vals[vals.length - 1];
          return fabriquer(t.V, opts, { debut: String(debut), debutU: U(debut), u0: nombre(u0), relation: relation, cible: U(cible), etapes: lignes.join("<br>"),
              r: nombre(r), avant: U(cible - 1), apres: U(cible + 1) },
            { type: "nombre", reponse: r, erreurs: [vals[vals.length - 2], suivant(r, cible)] });
        }
      }
    },

    /* ---------- 3. Lecture graphique ---------- */
    {
      id: "suite-graphique",
      titre: "Lire un terme sur une représentation graphique",
      fiche: `
        <p>Une suite se représente par un nuage de points de coordonnées (n ; u<sub>n</sub>).</p>
        <p class="exemple"><strong>Lire u<sub>n</sub></strong> : on repère le point d'abscisse n et on lit son ordonnée.<br>
          <strong>Premier rang où u<sub>n</sub> dépasse une valeur</strong> : on repère la hauteur sur l'axe vertical et on cherche le premier point au-dessus ; on lit son abscisse n.</p>
        <p class="piege"><strong>Piège</strong> : le rang n se lit sur l'axe horizontal, la valeur u<sub>n</sub> sur l'axe vertical. Le premier point est souvent u<sub>0</sub>.</p>`,
      modele: {
        valeurs: {
          nuage: { role: "les 9 points tracés (u_0 à u_8)", liste: ["« régulière » : u_0 de 0 à 5, on ajoute 1, 2 ou 3 à chaque rang (2 fois sur 4)",
                   "« qui accélère » : u_0 de 1 à 3, on ajoute 1, 1, 2, 2, 3, 3… (1 fois sur 4)", "« qui diminue » : u_0 de 18 à 24, on retire 1, 2 ou 3 à chaque rang (1 fois sur 4)",
                   "tous les termes entre 0 et 30"] },
          n: { role: "rang lu (variante 1)", liste: ["de 1 à 8"] },
          seuil: { role: "seuil (variante 2)", liste: ["la valeur d'un terme u_(i−1) (suite croissante) ou u_i (suite décroissante), i de 2 à 7"] }
        },
        calculs: ["le rang cherché est le premier n tel que u_n dépasse strictement le seuil"],
        trous: { intro: "« On a représenté ci-dessous les premiers termes d'une suite (u_n), à partir de u_0. »", n: "le rang", un: "u_n", val: "la valeur",
                 avant: "u_(n−1)", apres: "u_(n+1)", op: "« &gt; » ou « &lt; »", seuil: "le seuil", position: "« strictement au-dessus » ou « strictement en dessous »",
                 rang: "le rang cherché", urang: "u_rang", valRang: "sa valeur", valAvant: "valeur du terme précédent", comparaison: "« strictement supérieur » ou « strictement inférieur »" },
        variantes: [
          { nom: "Lire un terme", cle: "terme", poids: 11,
            enonces: ["{intro}Lire {un}."], reponse: "{val}",
            corrige: "On repère le point d'abscisse {n} et on lit son ordonnée : {un} = <strong>{val}</strong>.",
            erreurs: [{ si: "u_(n−1)", message: "C'est {avant} : le premier point est u<sub>0</sub>, attention au décalage." },
                      { si: "u_(n+1)", message: "C'est {apres} : attention au rang." }] },
          { nom: "Premier rang qui dépasse un seuil", cle: "seuil", poids: 9,
            enonces: ["{intro}Quel est le plus petit rang n tel que u<sub>n</sub> {op} {seuil} ?"], reponse: "{rang}",
            corrige: "On cherche le premier point {position} de la hauteur {seuil} : c'est {urang} = {valRang}. Le rang cherché est n = <strong>{rang}</strong>.",
            erreurs: [{ si: "la valeur du terme", message: "C'est la valeur du terme. On demande son rang n (axe horizontal)." },
                      { si: "le rang précédent", message: "À ce rang, u<sub>n</sub> = {valAvant} : ce n'est pas encore {comparaison} à {seuil}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts);
        const intro = "On a représenté ci-dessous les premiers termes d'une suite (u<sub>n</sub>), à partir de u<sub>0</sub>. ";
        for (let essai = 0; essai < 200; essai++) {
          const type = choix(["arith", "arith", "acc", "dec"]);
          const N = 8, vals = [];
          if (type === "arith") { const r = choix([1, 2, 3]), u0 = entier(0, 5); for (let n = 0; n <= N; n++) vals.push(u0 + r * n); }
          else if (type === "acc") { let w = entier(1, 3); for (let n = 0; n <= N; n++) { vals.push(w); w += Math.floor(n / 2) + 1; } }
          else { let w = entier(18, 24); for (let n = 0; n <= N; n++) { vals.push(w); w -= choix([1, 2, 3]); } }
          const ymax = Math.max.apply(null, vals);
          if (ymax > 30 || Math.min.apply(null, vals) < 0) continue;
          const py = ymax > 14 ? 2 : 1;
          const g = { x: [-1, N + 1], y: [-py, Math.ceil((ymax + py) / py) * py], pasX: 1, pasY: py, uy: 300 / (ymax + 2 * py), etiquettesY: py > 1 ? 2 * py : 1,
            points: vals.map(function (w, n) { return [n, w]; }), nomX: "n", nomY: 'u<tspan font-size="7" dy="2">n</tspan>' };
          if (t.V.cle === "terme") {
            const n = entier(1, N);
            return fabriquer(t.V, opts, { intro: intro, n: String(n), un: U(n), val: nombre(vals[n]), avant: U(n - 1), apres: U(n + 1) },
              { graphique: g, type: "nombre", reponse: vals[n], erreurs: [vals[n - 1], n < N ? vals[n + 1] : null] });
          }
          const croissante = type !== "dec", i = entier(2, N - 1);
          const seuil = croissante ? vals[i - 1] : vals[i];
          const rang = croissante ? vals.findIndex(function (w) { return w > seuil; }) : vals.findIndex(function (w) { return w < seuil; });
          if (rang < 1) continue;
          return fabriquer(t.V, opts, {
            intro: intro, op: croissante ? "&gt;" : "&lt;", seuil: nombre(seuil), position: croissante ? "strictement au-dessus" : "strictement en dessous",
            rang: String(rang), urang: U(rang), valRang: nombre(vals[rang]), valAvant: nombre(vals[rang - 1]), comparaison: croissante ? "strictement supérieur" : "strictement inférieur"
          }, { graphique: g, type: "nombre", reponse: rang, erreurs: [vals[rang] !== rang ? vals[rang] : null, rang - 1] });
        }
      }
    },

    /* ---------- 4. Modéliser par une relation de récurrence ---------- */
    {
      id: "suite-modeliser",
      titre: "Traduire une situation en relation de récurrence",
      fiche: `
        <p>On exprime le terme suivant u<sub>n+1</sub> en fonction du terme actuel u<sub>n</sub> :</p>
        <p class="exemple">Augmentation de 5 % : on multiplie par 1,05 → u<sub>n+1</sub> = 1,05u<sub>n</sub><br>
          Diminution de 10 % : on multiplie par 0,9 → u<sub>n+1</sub> = 0,9u<sub>n</sub><br>
          Ajout de 200 : u<sub>n+1</sub> = u<sub>n</sub> + 200 · Retrait de 3 : u<sub>n+1</sub> = u<sub>n</sub> − 3<br>
          Baisse de 20 % puis ajout de 50 : u<sub>n+1</sub> = 0,8u<sub>n</sub> + 50</p>
        <p class="calcul"><strong>À retenir</strong><br>
          Un pourcentage → on multiplie par le coefficient multiplicateur. Un nombre fixe → on ajoute ou on retire.</p>
        <p class="piege"><strong>Piège</strong> : augmenter de 5 % n'est pas ajouter 5 : u<sub>n+1</sub> = 1,05u<sub>n</sub>, pas u<sub>n</sub> + 5.</p>`,
      modele: {
        valeurs: {
          contexte: { role: "qui / quoi", liste: ["Un club de sport / adhérents", "Une chaîne vidéo / abonnés", "Une commune / habitants", "Une association / bénévoles"] },
          u0: { role: "effectif en 2026", liste: ["200", "500", "800", "1 000", "1 200", "2 000"] },
          p: { role: "pourcentage", liste: ["hausse : 2, 3, 5, 10 ou 20 %", "baisse : 5, 10, 15 ou 20 %", "mixte : 10, 20 ou 25 %", "hausse puis ajout : 2, 5, 10 ou 20 %", "retrait puis baisse : 10, 20, 25 ou 50 %"] },
          k: { role: "nombre fixe", liste: ["ajout / retrait : 3, 5, 10, 20, 50, 100, 150 ou 200", "mixte : 20, 50 ou 100"] }
        },
        calculs: ["coefficient multiplicateur = 1 + p/100 (hausse) ou 1 − p/100 (baisse)"],
        trous: { phrase: "la phrase qui décrit l'évolution (selon la variante)", pNombre: "p sans le signe %", qui: "le sujet", quoi: "ce qu'on compte", u0: "l'effectif en 2026", deQuoi: "« d'adhérents », « d'habitants »…", p: "le pourcentage", k: "le nombre fixe",
                 cm: "le coefficient multiplicateur", rep: "la relation attendue", verbe: "« augmente » / « diminue »", Verbe: "« Augmenter » / « Diminuer »",
                 action: "« ajoute » / « retire »", ajouterRetirer: "« ajouter » / « retirer »", pDecimal: "p/100" },
        enonces: ["{qui} compte {u0} {quoi} en 2026. On suppose que {phrase} On note u<sub>n</sub> le nombre {deQuoi} en 2026 + n. Exprimer u<sub>n+1</sub> en fonction de u<sub>n</sub>."],
        reponse: "u<sub>n+1</sub> = {rep}",
        variantes: [
          { nom: "Hausse en %", cle: "hausse", niveau: "facile",
            corrige: "Augmenter de {p} revient à multiplier par {cm} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            astuce: "Pourcentage → coefficient multiplicateur : on multiplie u<sub>n</sub>.",
            erreurs: [{ si: "u + p", message: "Augmenter de {p} n'est pas ajouter {pNombre} : on multiplie par {cm}." },
                      { si: "(p/100) × u", message: "C'est seulement la variation ({p} de u<sub>n</sub>). Le coefficient multiplicateur est {cm}." },
                      { si: "u + p/100", message: "On multiplie par {cm}, on n'ajoute pas {pDecimal}." }] },
          { nom: "Baisse en %", cle: "baisse", niveau: "facile",
            corrige: "Diminuer de {p} revient à multiplier par {cm} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            astuce: "Pourcentage → coefficient multiplicateur : on multiplie u<sub>n</sub>.",
            erreurs: [{ si: "u − p", message: "Diminuer de {p} n'est pas retirer {pNombre} : on multiplie par {cm}." },
                      { si: "(p/100) × u", message: "C'est seulement la variation ({p} de u<sub>n</sub>). Le coefficient multiplicateur est {cm}." },
                      { si: "u − p/100", message: "On multiplie par {cm}, on n'ajoute pas −{pDecimal}." }] },
          { nom: "Ajout d'un nombre fixe", cle: "ajout", niveau: "facile",
            corrige: "Chaque année on ajoute {k} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            erreurs: [{ si: "(1 + k/100) × u", message: "Ici, c'est un nombre fixe ({k}), pas un pourcentage : on ajoute {k}." },
                      { si: "u − k", message: "Attention au signe : on ajoute {k}." }] },
          { nom: "Retrait d'un nombre fixe", cle: "retrait", niveau: "facile",
            corrige: "Chaque année on retire {k} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            erreurs: [{ si: "(1 − k/100) × u", message: "Ici, c'est un nombre fixe ({k}), pas un pourcentage : on retire {k}." },
                      { si: "u + k", message: "Attention au signe : on retire {k}." }] },
          { nom: "Baisse en % puis ajout", cle: "mixte", niveau: "difficile",
            corrige: "Perdre {p} revient à multiplier par {cm}, puis on ajoute {k} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            astuce: "Pourcentage → coefficient multiplicateur : on multiplie u<sub>n</sub>.",
            erreurs: [{ si: "u − p + k", message: "Une perte de {p} se traduit par une multiplication par {cm}, pas par « − {pNombre} »." },
                      { si: "cm × (u + k)", message: "L'ordre compte : d'abord la baisse de {p}, puis l'ajout de {k}." }] },
          { nom: "Hausse en % puis ajout", cle: "hausse-ajout", niveau: "difficile",
            corrige: "Augmenter de {p} revient à multiplier par {cm}, puis on ajoute {k} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            astuce: "Deux étapes : d'abord le pourcentage (on multiplie u<sub>n</sub>), puis le nombre fixe (on l'ajoute).",
            erreurs: [{ si: "u + p + k", message: "Une hausse de {p} se traduit par une multiplication par {cm}." },
                      { si: "cm × (u + k)", message: "L'ordre compte : d'abord la hausse de {p}, puis l'ajout de {k}." }] },
          { nom: "Retrait fixe puis baisse en %", cle: "retrait-pourcentage", niveau: "difficile",
            corrige: "On retire d'abord {k}, ce qui donne u<sub>n</sub> − {k}, puis on multiplie par {cm} : <strong>u<sub>n+1</sub> = {rep}</strong> (soit {repDev}).",
            astuce: "Quand le pourcentage s'applique après le retrait, il porte sur (u<sub>n</sub> − {k}) : il faut des parenthèses.",
            erreurs: [{ si: "cm × u − k (ordre inversé)", message: "Ici on retire {k} d'abord : le pourcentage s'applique à u<sub>n</sub> − {k}, avec des parenthèses." }] },
          { nom: "Doublement", cle: "double", niveau: "difficile",
            corrige: "Doubler, c'est multiplier par 2 : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            erreurs: [{ si: "u + 2", message: "Doubler, c'est multiplier par 2, pas ajouter 2." },
                      { si: "u²", message: "Doubler, c'est multiplier par 2, pas élever au carré." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const CTX = [{ qui: "Un club de sport", quoi: "adhérents" }, { qui: "Une chaîne vidéo", quoi: "abonnés" },
                     { qui: "Une commune", quoi: "habitants" }, { qui: "Une association", quoi: "bénévoles" }];
        const c = choix(CTX), u0 = choix([200, 500, 800, 1000, 1200, 2000]);
        const vals = { qui: c.qui, quoi: c.quoi, u0: nombre(u0), deQuoi: de(c.quoi) };
        let f, err;
        if (v === "hausse" || v === "baisse") {
          const p = v === "hausse" ? choix([2, 3, 5, 10, 20]) : choix([5, 10, 15, 20]), s = v === "hausse" ? 1 : -1, cm = arrondi(1 + s * p / 100);
          Object.assign(vals, { p: pc(p), pNombre: String(p), cm: nombre(cm), pDecimal: nombre(p / 100), rep: nombre(cm) + "u<sub>n</sub>",
            phrase: "chaque année, le nombre " + de(c.quoi) + " " + (v === "hausse" ? "augmente" : "diminue") + " de " + pc(p) + "." });
          f = function (e) { return cm * e.u; };
          err = [function (e) { return e.u + s * p; }, function (e) { return (p / 100) * e.u; }, function (e) { return e.u + s * p / 100; }];
        } else if (v === "ajout" || v === "retrait") {
          const k = choix([3, 5, 10, 20, 50, 100, 150, 200]), s = v === "ajout" ? 1 : -1;
          Object.assign(vals, { k: String(k), rep: "u<sub>n</sub> " + (s > 0 ? "+ " : "− ") + k,
            phrase: "chaque année, " + (s > 0 ? k + " nouveaux " + c.quoi + " s'ajoutent." : k + " " + c.quoi + " partent.") });
          f = function (e) { return e.u + s * k; };
          err = [function (e) { return (1 + s * k / 100) * e.u; }, function (e) { return e.u - s * k; }];
        } else if (v === "mixte") {
          const p = choix([10, 20, 25]), k = choix([20, 50, 100]), cm = arrondi(1 - p / 100);
          Object.assign(vals, { p: pc(p), pNombre: String(p), k: String(k), cm: nombre(cm), rep: nombre(cm) + "u<sub>n</sub> + " + k,
            phrase: "chaque année, " + pc(p) + " des " + c.quoi + " partent, puis " + k + " nouveaux arrivent." });
          f = function (e) { return cm * e.u + k; };
          err = [function (e) { return e.u - p + k; }, function (e) { return cm * (e.u + k); }];
        } else if (v === "hausse-ajout") {
          const p = choix([2, 5, 10, 20]), k = choix([10, 20, 50, 100]), cm = arrondi(1 + p / 100);
          Object.assign(vals, { p: pc(p), k: String(k), cm: nombre(cm), rep: nombre(cm) + "u<sub>n</sub> + " + k,
            phrase: "chaque année, le nombre " + de(c.quoi) + " augmente de " + pc(p) + ", puis " + k + " " + c.quoi + " supplémentaires s'ajoutent." });
          f = function (e) { return cm * e.u + k; };
          err = [function (e) { return e.u + p + k; }, function (e) { return cm * (e.u + k); }];
        } else if (v === "retrait-pourcentage") {
          const p = choix([10, 20, 25, 50]), k = choix([10, 20, 50, 100]), cm = arrondi(1 - p / 100);
          Object.assign(vals, { p: pc(p), k: String(k), cm: nombre(cm), rep: nombre(cm) + "(u<sub>n</sub> − " + k + ")",
            repDev: nombre(cm) + "u<sub>n</sub> − " + nombre(arrondi(cm * k)),
            phrase: "chaque année, " + k + " " + c.quoi + " partent, puis le nombre restant diminue de " + pc(p) + "." });
          f = function (e) { return cm * (e.u - k); };
          err = [function (e) { return cm * e.u - k; }];
        } else {
          Object.assign(vals, { rep: "2u<sub>n</sub>", phrase: "le nombre " + de(c.quoi) + " double chaque année." });
          f = function (e) { return 2 * e.u; };
          err = [function (e) { return e.u + 2; }, function (e) { return e.u * e.u; }];
        }
        return fabriquer(t.V, opts, vals, { type: "expression", lettres: ["u"], egalite: "U", reponseFonction: f, erreurs: err });
      }
    },

    /* ---------- 5. Sens de variation ---------- */
    {
      id: "suite-variation",
      titre: "Étudier le sens de variation d'une suite",
      fiche: `
        <p>Pour étudier le sens de variation d'une suite, on étudie le <strong>signe de u<sub>n+1</sub> − u<sub>n</sub></strong> :</p>
        <div class="formule">u<sub>n+1</sub> − u<sub>n</sub> &gt; 0 pour tout n : (u<sub>n</sub>) est croissante · &lt; 0 : décroissante</div>
        <p class="exemple"><strong>Exemples</strong><br>
          u<sub>n+1</sub> = u<sub>n</sub> + n² + 1 : u<sub>n+1</sub> − u<sub>n</sub> = n² + 1 &gt; 0, la suite est croissante.<br>
          u<sub>n</sub> = 5 − 2n : u<sub>n+1</sub> − u<sub>n</sub> = 5 − 2(n + 1) − (5 − 2n) = −2 &lt; 0, la suite est décroissante.</p>
        <p class="calcul"><strong>Astuce</strong><br>
          n est un entier positif ou nul : n², 2n + 1, 3n… sont positifs ; −n² − 1 est toujours négatif.</p>
        <p class="piege"><strong>Piège</strong> : calculer seulement u<sub>0</sub> et u<sub>1</sub> ne suffit pas à conclure : il faut un argument pour tout n.</p>`,
      modele: {
        valeurs: {
          difference: { role: "variante 1", liste: ["u_(n+1) − u_n donné : n² + k, 2n + k, k (k de 1 à 9) ou leurs opposés"] },
          affine: { role: "variante 2", liste: ["u_n = an + b, a de −6 à 6 non nul, b de −9 à 9"] },
          recurrence: { role: "variante 3", liste: ["u_(n+1) = u_n + n² + k ou u_n − 2n − k (k de 1 à 9)"] },
          carre: { role: "variante 4", liste: ["u_n = n² + bn + c avec b ≥ −1 (croissante) ou u_n = −n² + bn + c avec b ≤ 1 (décroissante)"] }
        },
        calculs: ["signe de u_(n+1) − u_n pour tout entier n ≥ 0"],
        trous: { donnee: "ce que dit l'énoncé", diff: "u_(n+1) − u_n", calcul: "le calcul de la différence", signe: "« positif » ou « négatif »", sens: "la réponse", raison: "pourquoi le signe est sûr" },
        reponse: "{sens}",
        corrige: "{calcul}u<sub>n+1</sub> − u<sub>n</sub> = {diff}, qui est {signe} pour tout entier n ≥ 0{raison}. La suite est donc <strong>{sens}</strong>.",
        erreurs: [{ si: "l'inverse", message: "Regarde le signe de u<sub>n+1</sub> − u<sub>n</sub> : {diff} est {signe}." }],
        variantes: [
          { nom: "Différence donnée", cle: "difference", niveau: "facile",
            enonces: ["Pour tout entier naturel n, u<sub>n+1</sub> − u<sub>n</sub> = {diff}. Quel est le sens de variation de la suite (u<sub>n</sub>) ?"] },
          { nom: "u_n = an + b", cle: "affine", niveau: "facile",
            enonces: ["La suite (u<sub>n</sub>) est définie pour tout entier naturel n par u<sub>n</sub> = {donnee}. Quel est son sens de variation ?"] },
          { nom: "Récurrence u_(n+1) = u_n + …", cle: "recurrence", niveau: "difficile",
            enonces: ["La suite (u<sub>n</sub>) est définie par u<sub>0</sub> = {u0} et, pour tout entier naturel n, u<sub>n+1</sub> = {donnee}. Quel est son sens de variation ?"] },
          { nom: "u_n = ±n² + bn + c", cle: "carre", niveau: "difficile",
            enonces: ["La suite (u<sub>n</sub>) est définie pour tout entier naturel n par u<sub>n</sub> = {donnee}. Quel est son sens de variation ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const k = entier(1, 9), s = choix([1, -1]);
        let diff, donnee = "", calcul = "", raison = "", u0 = "";
        const sg = function (x) { return s > 0 ? x : "−" + (x.indexOf(" ") > 0 ? "(" + x + ")" : x); };
        if (v === "difference") {
          diff = sg(choix(["n² + " + k, "2n + " + k, String(k), k + "n + 1"]));
          raison = s > 0 ? " (somme de nombres positifs)" : " (opposé d'un nombre positif)";
        } else if (v === "affine") {
          const a = nz(-6, 6), b = entier(-9, 9);
          donnee = OUTILS.affine(a, b).replace(/x/g, "n") || "0";
          calcul = "u<sub>n+1</sub> − u<sub>n</sub> = " + (a === 1 ? "" : a === -1 ? "−" : nombre(a)) + "(n + 1)" + (b ? plusB(b) : "") + " − (" + donnee + "), donc ";
          diff = nombre(a);
          return fabriquer(t.V, opts, { donnee: donnee, diff: diff, calcul: calcul, signe: a > 0 ? "positif" : "négatif", sens: a > 0 ? "croissante" : "décroissante", raison: "" },
            { type: "choix", choix: ["croissante", "décroissante"], reponse: a > 0 ? "croissante" : "décroissante", erreurs: [a > 0 ? "décroissante" : "croissante"] });
        } else if (v === "recurrence") {
          u0 = nombre(entier(-5, 9));
          diff = s > 0 ? "n² + " + k : "−2n − " + k;
          donnee = U("n") + (s > 0 ? " + n² + " + k : " − 2n − " + k);
          calcul = "On isole : ";
          raison = s > 0 ? " (n² ≥ 0)" : " (2n ≥ 0)";
        } else {
          const b = s > 0 ? entier(-1, 6) : entier(-6, 1), c = entier(-9, 9);
          const co = [c, b, s];
          donnee = poly(co).replace(/x/g, "n");
          const d0 = 1 + b;   // u_(n+1) − u_n = s(2n + 1) + b
          diff = s > 0 ? "2n + " + d0 : (b === 1 ? "−2n" : "−2n − " + (1 - b));
          if (s > 0 && d0 === 0) diff = "2n";
          calcul = "En développant u<sub>n+1</sub> − u<sub>n</sub>, les n² s'éliminent : ";
          raison = (s > 0 && d0 === 0) || (s < 0 && b === 1) ? " (nul pour n = 0, puis de ce signe)" : "";
        }
        const sens = s > 0 ? "croissante" : "décroissante";
        return fabriquer(t.V, opts, { donnee: donnee, diff: diff, calcul: calcul, signe: s > 0 ? "positif" : "négatif", sens: sens, raison: raison, u0: u0 },
          { type: "choix", choix: ["croissante", "décroissante"], reponse: sens, erreurs: [s > 0 ? "décroissante" : "croissante"] });
      }
    }
  ];
})();
