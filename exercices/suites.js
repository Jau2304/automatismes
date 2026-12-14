"use strict";

/* ============================================================
   THÈME : SUITES NUMÉRIQUES
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_SUITES = (function () {
  const { entier, choix, nombre, arrondi, pc } = M;
  const { tirerVariante, fabriquer, rel, poly, nz, de, substitution, valeursTermes, evalPoly, U, F, fracHTML } = OUTILS;

  function plusB(b) { return b >= 0 ? " + " + nombre(b) : " − " + nombre(-b); }
  // texte d'un programme : on protège < et >
  function echapperCode(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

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
          { nom: "u_n = an + b", cle: "affine", poids: 9 },
          { nom: "u_n = n² + b", cle: "carre", poids: 6 },
          { nom: "u_n = an² + bn + c", cle: "complet" },
          { nom: "u_n = k × 2ⁿ", cle: "puissance" },
          { nom: "u_n = (an + b) / (n + c)", cle: "quotient",
            consigne: "Donne un entier ou une fraction irréductible." },
          { nom: "u_n = k × qⁿ + c", cle: "puissance-affine" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const r = t.rares ? entier(1, 6) : entier(0, 10);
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
          relation: { role: "u_(n+1) = a × u_n + b", liste: ["« ajout » : a = 1, b de −9 à 9 non nul", "« fois » : a parmi 2, 3, −2 et b = 0", "« affine » : a = 2 ou 3, b de −5 à 5 non nul", "« avec n » : u_(n+1) = u_n + kn + b, k de −3 à 3 et b de −5 à 5 non nuls", "« carré » : u_(n+1) = u_n² − c, c de 1 à 6, u_0 de −3 à 3"] },
          depart: { role: "premier terme", liste: ["u_0 de −5 à 8, non nul (une fois sur dix, la suite commence à u_1)"] },
          cible: { role: "terme demandé", liste: ["2 termes après le premier (4 fois sur 5), 3 termes (1 fois sur 5)"] },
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
          { nom: "u_(n+1) = u_n + b", cle: "ajout", poids: 6 },
          { nom: "u_(n+1) = a × u_n", cle: "fois", poids: 6 },
          { nom: "u_(n+1) = a × u_n + b", cle: "affine", poids: 6 },
          { nom: "u_(n+1) = u_n + an + b (avec n)", cle: "avec-n",
            astuce: "Attention : dans la relation, n est le rang du terme qu'on utilise (pour calculer u<sub>2</sub>, on prend n = 1)." },
          { nom: "u_(n+1) = u_n² − c", cle: "carre" }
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
          const debut = t.rares && Math.random() < 0.5 ? 1 : 0;
          const u0 = forme === "carre" ? nz(-3, 3) : nz(-5, 8), cible = debut + (t.rares ? 3 : 2);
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
          { nom: "Hausse en %", cle: "hausse", poids: 3,
            corrige: "Augmenter de {p} revient à multiplier par {cm} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            astuce: "Pourcentage → coefficient multiplicateur : on multiplie u<sub>n</sub>.",
            erreurs: [{ si: "u + p", message: "Augmenter de {p} n'est pas ajouter {pNombre} : on multiplie par {cm}." },
                      { si: "(p/100) × u", message: "C'est seulement la variation ({p} de u<sub>n</sub>). Le coefficient multiplicateur est {cm}." },
                      { si: "u + p/100", message: "On multiplie par {cm}, on n'ajoute pas {pDecimal}." }] },
          { nom: "Baisse en %", cle: "baisse", poids: 3,
            corrige: "Diminuer de {p} revient à multiplier par {cm} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            astuce: "Pourcentage → coefficient multiplicateur : on multiplie u<sub>n</sub>.",
            erreurs: [{ si: "u − p", message: "Diminuer de {p} n'est pas retirer {pNombre} : on multiplie par {cm}." },
                      { si: "(p/100) × u", message: "C'est seulement la variation ({p} de u<sub>n</sub>). Le coefficient multiplicateur est {cm}." },
                      { si: "u − p/100", message: "On multiplie par {cm}, on n'ajoute pas −{pDecimal}." }] },
          { nom: "Ajout d'un nombre fixe", cle: "ajout", poids: 3,
            corrige: "Chaque année on ajoute {k} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            erreurs: [{ si: "(1 + k/100) × u", message: "Ici, c'est un nombre fixe ({k}), pas un pourcentage : on ajoute {k}." },
                      { si: "u − k", message: "Attention au signe : on ajoute {k}." }] },
          { nom: "Retrait d'un nombre fixe", cle: "retrait", poids: 3,
            corrige: "Chaque année on retire {k} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            erreurs: [{ si: "(1 − k/100) × u", message: "Ici, c'est un nombre fixe ({k}), pas un pourcentage : on retire {k}." },
                      { si: "u + k", message: "Attention au signe : on retire {k}." }] },
          { nom: "Baisse en % puis ajout", cle: "mixte",
            corrige: "Perdre {p} revient à multiplier par {cm}, puis on ajoute {k} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            astuce: "Pourcentage → coefficient multiplicateur : on multiplie u<sub>n</sub>.",
            erreurs: [{ si: "u − p + k", message: "Une perte de {p} se traduit par une multiplication par {cm}, pas par « − {pNombre} »." },
                      { si: "cm × (u + k)", message: "L'ordre compte : d'abord la baisse de {p}, puis l'ajout de {k}." }] },
          { nom: "Hausse en % puis ajout", cle: "hausse-ajout",
            corrige: "Augmenter de {p} revient à multiplier par {cm}, puis on ajoute {k} : <strong>u<sub>n+1</sub> = {rep}</strong>.",
            astuce: "Deux étapes : d'abord le pourcentage (on multiplie u<sub>n</sub>), puis le nombre fixe (on l'ajoute).",
            erreurs: [{ si: "u + p + k", message: "Une hausse de {p} se traduit par une multiplication par {cm}." },
                      { si: "cm × (u + k)", message: "L'ordre compte : d'abord la hausse de {p}, puis l'ajout de {k}." }] },
          { nom: "Retrait fixe puis baisse en %", cle: "retrait-pourcentage",
            corrige: "On retire d'abord {k}, ce qui donne u<sub>n</sub> − {k}, puis on multiplie par {cm} : <strong>u<sub>n+1</sub> = {rep}</strong> (soit {repDev}).",
            astuce: "Quand le pourcentage s'applique après le retrait, il porte sur (u<sub>n</sub> − {k}) : il faut des parenthèses.",
            erreurs: [{ si: "cm × u − k (ordre inversé)", message: "Ici on retire {k} d'abord : le pourcentage s'applique à u<sub>n</sub> − {k}, avec des parenthèses." }] },
          { nom: "Doublement", cle: "double",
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
          { nom: "Différence donnée", cle: "difference", poids: 4,
            enonces: ["Pour tout entier naturel n, u<sub>n+1</sub> − u<sub>n</sub> = {diff}. Quel est le sens de variation de la suite (u<sub>n</sub>) ?"] },
          { nom: "u_n = an + b", cle: "affine", poids: 4,
            enonces: ["La suite (u<sub>n</sub>) est définie pour tout entier naturel n par u<sub>n</sub> = {donnee}. Quel est son sens de variation ?"] },
          { nom: "Récurrence u_(n+1) = u_n + …", cle: "recurrence",
            enonces: ["La suite (u<sub>n</sub>) est définie par u<sub>0</sub> = {u0} et, pour tout entier naturel n, u<sub>n+1</sub> = {donnee}. Quel est son sens de variation ?"] },
          { nom: "u_n = ±n² + bn + c", cle: "carre",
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
    },

    /* ---------- 6. Nature d'une suite ---------- */
    {
      id: "sag-nature",
      titre: "Nature d'une suite",
      fiche: `
        <p>Une suite est :</p>
        <ul>
          <li><strong>arithmétique</strong> de raison r si on passe d'un terme au suivant en <strong>ajoutant</strong> toujours le même nombre r : u<sub>n+1</sub> = u<sub>n</sub> + r. Sa forme explicite est u<sub>n</sub> = u<sub>0</sub> + nr ;</li>
          <li><strong>géométrique</strong> de raison q si on passe d'un terme au suivant en <strong>multipliant</strong> toujours par le même nombre q : u<sub>n+1</sub> = q × u<sub>n</sub>. Sa forme explicite est u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>.</li>
        </ul>
        <p><strong>Stratégie</strong> : avec une relation de récurrence, on regarde si l'on ajoute un nombre fixe, ou si l'on multiplie par un nombre fixe (et rien d'autre). Avec une forme explicite, on reconnaît u<sub>0</sub> + nr ou u<sub>0</sub> × q<sup>n</sup>.</p>
        <div class="exemple"><strong>Exemple 1</strong> : u<sub>n</sub> = 7 − 4n = 7 + n × (−4) : suite arithmétique de raison −4.</div>
        <div class="exemple"><strong>Exemple 2</strong> : u<sub>n+1</sub> = 2u<sub>n</sub> + 1 : on multiplie par 2 <em>puis</em> on ajoute 1. Ce n'est ni l'une ni l'autre (u<sub>0</sub> = 1 donne 1 ; 3 ; 7 ; 15).</div>
        <p class="calcul"><strong>Au clavier</strong> : une raison comme ` + F(1, 2) + ` s'écrit 1/2.</p>`,
      modele: {
        valeurs: {
          explicite: { role: "formes explicites", liste: ["a + bn (a de −9 à 20, b de −9 à 9 non nul)", "k × qⁿ (k de 1 à 9, q parmi 2, 3, 5, −2, −3, 1/2, 1/3), parfois qⁿ⁺¹ ou k/qⁿ", "ni l'une ni l'autre : n² + c, 2ⁿ + c, 1/(n + 1), n³"] },
          recurrence: { role: "relations de récurrence", liste: ["u_(n+1) = u_n ± r", "u_(n+1) = q u_n ou u_n / q", "ni l'une ni l'autre : a u_n + b, u_n + n, u_n², c − u_n"] }
        },
        calculs: ["on regarde si l'on ajoute ou si l'on multiplie par un nombre fixe"],
        trous: { donnee: "la suite", conclusion: "« la suite est arithmétique de raison … » (ou « n'est ni arithmétique ni géométrique »)", justification: "pourquoi", rep: "la réponse attendue" },
        enonces: ["La suite (u<sub>n</sub>) est définie {donnee}. Quelle est sa nature ?"],
        reponse: "{rep}",
        consigne: "Choisis la nature, puis écris la raison si la suite est arithmétique ou géométrique.",
        corrige: "{justification} : {conclusion}.",
        erreurs: [{ si: "géométrique au lieu d'arithmétique", message: "On ajoute toujours le même nombre : c'est une suite arithmétique." },
                  { si: "arithmétique au lieu de géométrique", message: "On multiplie toujours par le même nombre : c'est une suite géométrique." },
                  { si: "arithmétique ou géométrique au lieu de ni l'une ni l'autre", message: "{justification}." }],
        variantes: [
          { nom: "Forme explicite, arithmétique", cle: "explicite-arith", poids: 3 },
          { nom: "Forme explicite, géométrique", cle: "explicite-geo", poids: 3 },
          { nom: "Forme explicite, ni l'une ni l'autre", cle: "explicite-ni", poids: 2 },
          { nom: "Récurrence, arithmétique", cle: "recurrence-arith", poids: 3 },
          { nom: "Récurrence, géométrique", cle: "recurrence-geo", poids: 3 },
          { nom: "Récurrence, ni l'une ni l'autre", cle: "recurrence-ni", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const NAT = ["arithmétique", "géométrique", "ni l'une ni l'autre"];
        const un = "u<sub>n</sub>", un1 = "u<sub>n+1</sub>";
        const par = function (x) { return x < 0 ? "(" + nombre(x) + ")" : nombre(x); };
        let donnee, nat, raison = null, raisonHTML = "", justification;
        if (v === "explicite-arith") {
          const a = entier(-9, 20), b = nz(-9, 9);
          donnee = "par " + un + " = " + (Math.random() < 0.7 ? nombre(a) + plusB(b) + "n" : (b === 1 ? "" : b === -1 ? "−" : nombre(b)) + "n" + plusB(a));
          nat = 0; raison = b; raisonHTML = nombre(b);
          justification = un + " = " + nombre(a) + " + n × " + par(b) + " est de la forme u<sub>0</sub> + nr";
        } else if (v === "explicite-geo") {
          const cas = choix(["k", "k", "k", "puissance1", "divise"]);
          if (cas === "k") {
            const k = entier(1, 9), q = choix([2, 3, 5, -2, -3, "1/2", "1/3"]);
            const qv = typeof q === "string" ? 1 / Number(q.slice(2)) : q, qh = typeof q === "string" ? "(" + F(1, q.slice(2)) + ")" : par(q);
            donnee = "par " + un + " = " + (k === 1 ? "" : k + " × ") + qh + "<sup>n</sup>";
            raison = qv; raisonHTML = typeof q === "string" ? F(1, q.slice(2)) : nombre(q);
            justification = un + " est de la forme u<sub>0</sub> × q<sup>n</sup> avec u<sub>0</sub> = " + k + " et q = " + raisonHTML;
          } else if (cas === "puissance1") {
            const q = choix([2, 3, 5]);
            donnee = "par " + un + " = " + q + "<sup>n+1</sup>"; raison = q; raisonHTML = String(q);
            justification = un + " = " + q + "<sup>n+1</sup> = " + q + " × " + q + "<sup>n</sup> : forme u<sub>0</sub> × q<sup>n</sup> avec q = " + q;
          } else {
            const k = choix([3, 5, 7, 10]), q = choix([2, 3]);
            donnee = "par " + un + " = " + F(k, q + "<sup>n</sup>"); raison = 1 / q; raisonHTML = F(1, q);
            justification = un + " = " + k + " × (" + F(1, q) + ")<sup>n</sup> : forme u<sub>0</sub> × q<sup>n</sup> avec q = " + F(1, q);
          }
          nat = 1;
        } else if (v === "explicite-ni") {
          const cas = choix(["carre", "puiss", "inverse", "cube"]);
          if (cas === "carre") { const c = entier(-5, 5); donnee = "par " + un + " = n²" + (c ? plusB(c) : ""); justification = "u<sub>0</sub> = " + nombre(c) + ", u<sub>1</sub> = " + nombre(1 + c) + ", u<sub>2</sub> = " + nombre(4 + c) + " : on ajoute 1 puis 3, et on ne multiplie pas toujours par le même nombre"; }
          else if (cas === "puiss") { const c = nz(-5, 5); donnee = "par " + un + " = 2<sup>n</sup>" + plusB(c); justification = "u<sub>0</sub> = " + nombre(1 + c) + ", u<sub>1</sub> = " + nombre(2 + c) + ", u<sub>2</sub> = " + nombre(4 + c) + " : on ajoute 1 puis 2, et le quotient n'est pas constant (à cause du " + plusB(c).trim() + ")"; }
          else if (cas === "inverse") { donnee = "par " + un + " = " + F(1, "n + 1"); justification = "u<sub>0</sub> = 1, u<sub>1</sub> = " + F(1, 2) + ", u<sub>2</sub> = " + F(1, 3) + " : ni écart constant, ni quotient constant"; }
          else { donnee = "par " + un + " = n³"; justification = "u<sub>0</sub> = 0, u<sub>1</sub> = 1, u<sub>2</sub> = 8 : ni écart constant, ni quotient constant"; }
          nat = 2;
        } else if (v === "recurrence-arith") {
          const u0 = entier(-5, 20), r = nz(-9, 9);
          donnee = "par u<sub>0</sub> = " + nombre(u0) + " et " + (Math.random() < 0.8 ? un1 + " = " + un + plusB(r) : un1 + " − " + un + " = " + nombre(r));
          nat = 0; raison = r; raisonHTML = nombre(r);
          justification = "On ajoute " + nombre(r) + " à chaque rang";
        } else if (v === "recurrence-geo") {
          const u0 = entier(1, 20), cas = choix(["fois", "fois", "divise"]);
          if (cas === "fois") { const q = choix([2, 3, 4, -2, -3, 0.5]); donnee = "par u<sub>0</sub> = " + u0 + " et " + un1 + " = " + nombre(q) + un; raison = q; raisonHTML = nombre(q); justification = "On multiplie par " + nombre(q) + " à chaque rang"; }
          else { const q = choix([2, 3, 4]); donnee = "par u<sub>0</sub> = " + u0 + " et " + un1 + " = " + F(un, q); raison = 1 / q; raisonHTML = F(1, q); justification = "Diviser par " + q + ", c'est multiplier par " + F(1, q) + " à chaque rang"; }
          nat = 1;
        } else {
          const u0 = entier(1, 5), cas = choix(["affine", "n", "carre", "moins"]);
          if (cas === "affine") { const a = choix([2, 3, -2]), b = nz(-5, 5); donnee = "par u<sub>0</sub> = " + u0 + " et " + un1 + " = " + nombre(a) + un + plusB(b); justification = "On multiplie par " + nombre(a) + " puis on ajoute " + nombre(b) + " : ce n'est ni ajouter un nombre fixe, ni seulement multiplier"; }
          else if (cas === "n") { donnee = "par u<sub>0</sub> = " + u0 + " et " + un1 + " = " + un + " + n"; justification = "On ajoute n, qui change à chaque rang : ce n'est pas un nombre fixe"; }
          else if (cas === "carre") { donnee = "par u<sub>0</sub> = " + (u0 + 1) + " et " + un1 + " = " + un + "²"; justification = "On élève au carré : on ne multiplie pas toujours par le même nombre"; }
          else { const c = entier(3, 9); donnee = "par u<sub>0</sub> = " + u0 + " et " + un1 + " = " + c + " − " + un; justification = "On prend l'opposé puis on ajoute " + c + " : ni ajouter un nombre fixe, ni seulement multiplier"; }
          nat = 2;
        }
        const nature = NAT[nat];
        const rep = nature + (raison !== null ? ", raison " + raisonHTML : "");
        const erreurs = nat === 0 ? [NAT[1], null, null] : nat === 1 ? [null, NAT[0], null] : [null, null, NAT[0]];
        const conclusion = nat === 2 ? "la suite n'est <strong>ni arithmétique ni géométrique</strong>" : "la suite est <strong>" + nature + " de raison " + raisonHTML + "</strong>";
        const q = fabriquer(t.V, opts, { donnee: donnee, conclusion: conclusion, justification: justification, rep: rep },
          { type: "nature", choix: NAT, reponse: { nature: nature, raison: raison }, erreurs: erreurs,
            saisieAttendue: nature + "|" + (raison !== null ? (Number.isInteger(raison) ? String(raison) : raisonHTML.replace(/<[^>]+>/g, " ").trim().replace(/\s+/g, "/")) : "") });
        // la troisième erreur (ni l'une ni l'autre) concerne aussi « géométrique »
        if (nat === 2) q.erreurs.push([NAT[1], q.erreurs.length ? q.erreurs[q.erreurs.length - 1][1] : justification + "."]);
        q.aideRaison = nat === 2 ? null : "La nature est bonne, mais pas la raison : " + justification.charAt(0).toLowerCase() + justification.slice(1) + ".";
        return q;
      }
    },

    /* ---------- 7. Suites et algorithmes ---------- */
    {
      id: "suite-algo",
      titre: "Suites et algorithmes",
      fiche: `
        <p>Trois programmes Python à connaître, pour une suite définie par u<sub>0</sub> et u<sub>n+1</sub> = f(u<sub>n</sub>).</p>
        <div class="exemple"><strong>Calculer u<sub>n</sub></strong> (ici u<sub>0</sub> = 5 et u<sub>n+1</sub> = 2u<sub>n</sub> − 3) :
<pre class="code"><span class="mot">def</span> terme(n):
    u = 5
    <span class="mot">for</span> i <span class="mot">in</span> range(n):
        u = 2*u - 3
    <span class="mot">return</span> u</pre>
          La boucle tourne n fois : on passe de u<sub>0</sub> à u<sub>n</sub>.</div>
        <div class="exemple"><strong>Somme des n premiers termes</strong> u<sub>0</sub> + u<sub>1</sub> + … + u<sub>n−1</sub> :
<pre class="code"><span class="mot">def</span> somme(n):
    u = 5
    s = 0
    <span class="mot">for</span> i <span class="mot">in</span> range(n):
        s = s + u
        u = 2*u - 3
    <span class="mot">return</span> s</pre>
          s part de 0 ; à chaque tour, on ajoute le terme u, puis on passe au terme suivant.</div>
        <div class="exemple"><strong>Seuil</strong> : premier rang n tel que u<sub>n</sub> ≥ 1000 :
<pre class="code"><span class="mot">def</span> seuil():
    u = 5
    n = 0
    <span class="mot">while</span> u &lt; 1000:
        u = 2*u - 3
        n = n + 1
    <span class="mot">return</span> n</pre>
          La boucle tourne <strong>tant que</strong> la condition est vraie : on écrit donc le contraire de ce qu'on cherche (u &lt; 1000 pour trouver u<sub>n</sub> ≥ 1000).</div>
        <p class="calcul"><strong>Au clavier</strong> : on multiplie avec *, et on compare avec &lt;, &lt;=, &gt;, &gt;=.</p>`,
      modele: {
        valeurs: {
          suites: { role: "la suite", liste: ["arithmétique : u_0 de 0 à 20, r de −9 à 9 non nul", "géométrique : u_0 de 1 à 10, q parmi 2, 3, 0.5", "u_(n+1) = a u_n + b : a parmi 2, 3, 0.5, b de −5 à 5 non nul"] },
          programmes: { role: "programmes", liste: ["terme de rang n (for), somme des n premiers termes (for), seuil (while)", "1 à 3 cases à compléter (parfois 1, souvent 2)"] },
          seuils: { role: "seuils", liste: ["100, 500, 1000, 2000 (suite croissante), 1, 0.1, 0 (suite décroissante)"] }
        },
        calculs: ["les cases sont comparées en valeur : u = u + 3 et u = 3 + u sont acceptés"],
        trous: { suite: "la définition de la suite", but: "ce que fait le programme", programme: "le programme complété", explication: "l'explication", cases: "le contenu attendu des cases" },
        enonces: ["La suite (u<sub>n</sub>) est définie par {suite}. {but} Complète le programme."],
        reponse: "{cases}",
        consigne: "Touche une case pour la remplir.",
        corrige: "{programme}{explication}",
        variantes: [
          { nom: "Calculer le terme de rang n", cle: "terme", poids: 3 },
          { nom: "Somme des n premiers termes", cle: "somme", poids: 3 },
          { nom: "Seuil (boucle while)", cle: "seuil", poids: 4 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        // la suite
        let u0, maj, majF, defSuite, croissante, genre = choix(["arith", "geo", "affine"]);
        if (genre === "arith") {
          u0 = entier(0, 20); const r = v === "seuil" ? entier(2, 9) * (Math.random() < 0.7 ? 1 : -1) : nz(-9, 9);
          maj = r > 0 ? "u + " + r : "u - " + (-r); majF = function (e) { return e.u + r; }; croissante = r > 0;
          defSuite = "u<sub>0</sub> = " + u0 + " et u<sub>n+1</sub> = u<sub>n</sub>" + plusB(r);
        } else if (genre === "geo") {
          u0 = entier(1, 10); const q = choix([2, 3, 0.5]);
          maj = (q === 0.5 ? "0.5" : q) + "*u"; majF = function (e) { return q * e.u; }; croissante = q > 1;
          defSuite = "u<sub>0</sub> = " + u0 + " et u<sub>n+1</sub> = " + nombre(q) + "u<sub>n</sub>";
        } else {
          // pour un seuil, a > 1 et u_0 au-dessus du point fixe −b/(a − 1) : la suite croît vers +∞
          u0 = entier(1, 10); const a = v === "seuil" ? choix([2, 3]) : choix([2, 3, 0.5]), b = nz(-5, 5);
          maj = (a === 0.5 ? "0.5" : a) + "*u " + (b > 0 ? "+ " + b : "- " + (-b)); majF = function (e) { return a * e.u + b; }; croissante = a > 1;
          if (a > 1 && u0 <= -b / (a - 1)) u0 = Math.ceil(-b / (a - 1)) + entier(1, 5);
          defSuite = "u<sub>0</sub> = " + u0 + " et u<sub>n+1</sub> = " + nombre(a) + "u<sub>n</sub>" + plusB(b);
        }
        const M_ = function (txt) { return '<span class="mot">' + txt + "</span>"; };
        const lignes = [], parties = [], candidats = [];
        // une ligne : texte avant la case, la case (réponse, partie), texte après
        const trou = function (avant, rep, partie, apres) { return { avant: avant, rep: rep, partie: partie, apres: apres || "" }; };
        const fixe = function (txt) { return { fixe: txt }; };
        const aideMaj = "À chaque tour, u doit devenir le terme suivant : u<sub>n+1</sub> = " + defSuite.split("u<sub>n+1</sub> = ")[1] + ".";
        const partMaj = { genre: "expr", lettres: ["u"], reponseFonction: majF, aide: aideMaj };
        let but, explication;
        if (v === "terme") {
          but = "La fonction terme(n) doit renvoyer u<sub>n</sub>.";
          lignes.push(fixe(M_("def") + " terme(n):"),
            trou("    u = ", String(u0), { genre: "expr", lettres: [], reponseFonction: function () { return u0; }, aide: "Au départ, u vaut u<sub>0</sub> = " + u0 + "." }),
            trou("    " + M_("for") + " i " + M_("in") + " range(", "n", { genre: "expr", lettres: ["n"], reponseFonction: function (e) { return e.n; }, aide: "La boucle doit tourner n fois pour passer de u<sub>0</sub> à u<sub>n</sub>." }, "):"),
            trou("        u = ", maj, partMaj),
            fixe("    " + M_("return") + " u"));
          explication = "On part de u = u<sub>0</sub> ; chacun des n tours de boucle remplace u par le terme suivant, donc à la fin u = u<sub>n</sub>.";
        } else if (v === "somme") {
          but = "La fonction somme(n) doit renvoyer la somme des n premiers termes u<sub>0</sub> + u<sub>1</sub> + … + u<sub>n−1</sub>.";
          lignes.push(fixe(M_("def") + " somme(n):"),
            trou("    u = ", String(u0), { genre: "expr", lettres: [], reponseFonction: function () { return u0; }, aide: "Au départ, u vaut u<sub>0</sub> = " + u0 + "." }),
            trou("    s = ", "0", { genre: "expr", lettres: [], reponseFonction: function () { return 0; }, aide: "Avant d'ajouter des termes, la somme vaut 0." }),
            fixe("    " + M_("for") + " i " + M_("in") + " range(n):"),
            trou("        s = ", "s + u", { genre: "expr", lettres: ["s", "u"], reponseFonction: function (e) { return e.s + e.u; }, aide: "À chaque tour, on ajoute le terme u à la somme s : s = s + u." }),
            trou("        u = ", maj, partMaj),
            fixe("    " + M_("return") + " s"));
          explication = "s commence à 0 ; à chaque tour, on ajoute le terme courant u à s, puis u devient le terme suivant.";
        } else {
          const S = croissante ? choix([100, 500, 1000, 2000]) : choix([1, 0.1]);
          const large = Math.random() < 0.6;   // « ≥ S » (ou « ≤ S ») ; sinon « > S » (ou « < S »)
          const cherche = croissante ? (large ? "u<sub>n</sub> ≥ " : "u<sub>n</sub> &gt; ") + nombre(S) : (large ? "u<sub>n</sub> ≤ " : "u<sub>n</sub> &lt; ") + nombre(S);
          const op = croissante ? (large ? "<" : "<=") : (large ? ">" : ">=");
          const Stxt = String(S);
          but = "La fonction seuil() doit renvoyer le premier rang n tel que " + cherche + ".";
          lignes.push(fixe(M_("def") + " seuil():"),
            trou("    u = ", String(u0), { genre: "expr", lettres: [], reponseFonction: function () { return u0; }, aide: "Au départ, u vaut u<sub>0</sub> = " + u0 + "." }),
            trou("    n = ", "0", { genre: "expr", lettres: [], reponseFonction: function () { return 0; }, aide: "Au départ, on est au rang 0." }),
            trou("    " + M_("while") + " ", "u " + op + " " + Stxt, { genre: "condition", lettres: ["u"], op: op, gauche: function (e) { return e.u; }, droite: function () { return S; },
              aide: "La boucle tourne tant que la condition est vraie : elle doit continuer tant que " + cherche.replace("u<sub>n</sub>", "u") + " est faux, c'est-à-dire tant que u " + op.replace("<=", "≤").replace(">=", "≥").replace("<", "&lt;").replace(">", "&gt;") + " " + nombre(S) + "." }, ":"),
            trou("        u = ", maj, partMaj),
            trou("        n = ", "n + 1", { genre: "expr", lettres: ["n"], reponseFonction: function (e) { return e.n + 1; }, aide: "n compte les tours : il augmente de 1 à chaque fois (n = n + 1)." }),
            fixe("    " + M_("return") + " n"));
          explication = "La boucle s'arrête dès que " + cherche + " ; n compte le nombre de tours, c'est le rang cherché.";
        }
        // choix des cases : 1 (souvent), 2 ou 3 parmi les lignes à trou ; la mise à jour de u ou la condition en priorité
        const aTrou = lignes.map(function (l, i) { return l.fixe === undefined ? i : -1; }).filter(function (i) { return i >= 0; });
        const nb = choix([1, 1, 2, 2, 2, 3]);
        const prioritaires = aTrou.filter(function (i) { return lignes[i].partie === partMaj || lignes[i].partie.genre === "condition" || /s \+ u/.test(lignes[i].rep); });
        let choisis = [choix(prioritaires.length ? prioritaires : aTrou)];
        const reste = M.melanger(aTrou.filter(function (i) { return choisis.indexOf(i) < 0; }));
        choisis = choisis.concat(reste.slice(0, nb - 1)).sort(function (x, y) { return x - y; });
        let k = 0;
        const code = lignes.map(function (l, i) {
          if (l.fixe !== undefined) return l.fixe;
          if (choisis.indexOf(i) >= 0) { parties.push(l.partie); return l.avant + "§" + (k++) + "§" + echapperCode(l.apres); }
          return l.avant + echapperCode(l.rep) + echapperCode(l.apres);
        }).join("\n");
        const complet = '<pre class="code">' + lignes.map(function (l, i) {
          if (l.fixe !== undefined) return l.fixe;
          return l.avant + (choisis.indexOf(i) >= 0 ? "<strong class=\"rempli\">" + echapperCode(l.rep) + "</strong>" : echapperCode(l.rep)) + echapperCode(l.apres);
        }).join("\n") + "</pre>";
        const lettresClavier = v === "somme" ? ["u", "s", "n"] : v === "seuil" ? ["u", "n"] : ["u", "n"];
        const cases = choisis.map(function (i, j) { return (choisis.length > 1 ? "case " + (j + 1) + " : " : "") + "<code>" + echapperCode(lignes[i].rep) + "</code>"; }).join(" · ");
        return fabriquer(t.V, opts, { suite: defSuite, but: but, programme: complet, explication: explication, cases: cases },
          { type: "code", code: code, parties: parties, lettres: lettresClavier, erreurs: [],
            saisieAttendue: choisis.map(function (i) { return lignes[i].rep; }).join("|") });
      }
    }
  ];
})();
