"use strict";

/* ============================================================
   BANQUE : SUITES ARITHMÉTIQUES ET GÉOMÉTRIQUES
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_SUITES_AG = (function () {
  const { entier, choix, nombre, arrondi, pc } = M;
  const { tirerVariante, fabriquer, F, rel, nz, U, de } = OUTILS;

  const NATURES = ["arithmétique", "géométrique", "ni l'un ni l'autre"];
  const plusB = function (b) { return b >= 0 ? " + " + nombre(b) : " − " + nombre(-b); };
  const FICHE_AG = `
        <table class="fiche-tableau">
          <tr><th></th><th>Arithmétique de raison r</th><th>Géométrique de raison q</th></tr>
          <tr><td>Récurrence</td><td>u<sub>n+1</sub> = u<sub>n</sub> + r</td><td>u<sub>n+1</sub> = q × u<sub>n</sub></td></tr>
          <tr><td>Terme général</td><td>u<sub>n</sub> = u<sub>0</sub> + nr<br>u<sub>n</sub> = u<sub>p</sub> + (n − p)r</td><td>u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup><br>u<sub>n</sub> = u<sub>p</sub> × q<sup>n−p</sup></td></tr>
          <tr><td>Croissance</td><td>linéaire (on ajoute)</td><td>exponentielle (on multiplie)</td></tr>
        </table>`;

  return [

    /* ---------- 1. Raison ---------- */
    {
      id: "sag-raison",
      titre: "Trouver la raison d'une suite",
      fiche: FICHE_AG + `
        <p class="exemple"><strong>Exemples</strong><br>
          Arithmétique avec u<sub>0</sub> = 5 et u<sub>1</sub> = 8 : r = u<sub>1</sub> − u<sub>0</sub> = 3.<br>
          Géométrique avec u<sub>0</sub> = 3 et u<sub>1</sub> = 6 : q = u<sub>1</sub> ÷ u<sub>0</sub> = 2.<br>
          u<sub>n</sub> = 7 − 4n : arithmétique de raison −4 (le coefficient de n).<br>
          u<sub>n</sub> = 5 × 3<sup>n</sup> : géométrique de raison 3.<br>
          Arithmétique avec u<sub>2</sub> = 7 et u<sub>5</sub> = 16 : 3 pas de r, donc r = (16 − 7) ÷ 3 = 3.</p>
        <p class="piege"><strong>Piège</strong> : pour une suite géométrique, on divise (on ne soustrait pas).</p>`,
      modele: {
        valeurs: {
          termes: { role: "variantes 1 et 2", liste: ["arithmétique : u_0 de −9 à 20, r de −9 à 9 non nul", "géométrique : u_0 parmi 1, 2, 3, 5, 10, 64, 100 ; q parmi 2, 3, 0,5, −2"] },
          formules: { role: "variantes 3 et 4", liste: ["u_n = a + bn ou u_n = k × qⁿ", "u_(n+1) = u_n + r ou u_(n+1) = q u_n"] },
          ecart: { role: "variante 5", liste: ["u_p et u_m connus, m − p de 2 à 5"] }
        },
        calculs: ["raison r = différence, q = quotient"],
        trous: { nature: "« arithmétique » ou « géométrique »", u0: "u_0", u1: "u_1", donnee: "ce que l'énoncé donne", r: "la raison", calcul: "le calcul", p: "p", m: "m", up: "u_p", um: "u_m" },
        reponse: "{r}",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "Arithmétique, deux termes consécutifs", cle: "arith-termes", niveau: "facile",
            enonces: ["La suite (u<sub>n</sub>) est arithmétique, avec u<sub>0</sub> = {u0} et u<sub>1</sub> = {u1}. Quelle est sa raison ?"],
            erreurs: [{ si: "u_0 − u_1", message: "La raison est u<sub>1</sub> − u<sub>0</sub> (le terme suivant moins le précédent)." },
                      { si: "u_1 ÷ u_0", message: "Pour une suite arithmétique, on soustrait (on ne divise pas)." }] },
          { nom: "Géométrique, deux termes consécutifs", cle: "geo-termes", niveau: "facile",
            enonces: ["La suite (u<sub>n</sub>) est géométrique, avec u<sub>0</sub> = {u0} et u<sub>1</sub> = {u1}. Quelle est sa raison ?"],
            erreurs: [{ si: "u_1 − u_0", message: "Pour une suite géométrique, on divise : q = u<sub>1</sub> ÷ u<sub>0</sub>." },
                      { si: "u_0 ÷ u_1", message: "C'est u<sub>1</sub> ÷ u<sub>0</sub> (le suivant divisé par le précédent)." }] },
          { nom: "Raison lue sur une formule explicite", cle: "explicite", niveau: "facile",
            enonces: ["La suite (u<sub>n</sub>) est définie par u<sub>n</sub> = {donnee}. C'est une suite {nature} : quelle est sa raison ?"],
            erreurs: [{ si: "le premier terme", message: "C'est le premier terme u<sub>0</sub>. La raison est {aide}." }] },
          { nom: "Raison lue sur une relation de récurrence", cle: "recurrence", niveau: "facile",
            enonces: ["La suite (u<sub>n</sub>) est définie par u<sub>0</sub> = {u0} et u<sub>n+1</sub> = {donnee}. Quelle est sa raison ?"],
            erreurs: [] },
          { nom: "Arithmétique, deux termes éloignés", cle: "ecart", niveau: "difficile",
            enonces: ["La suite (u<sub>n</sub>) est arithmétique, avec {up} et {um}. Quelle est sa raison ?"],
            astuce: "Entre u<sub>{p}</sub> et u<sub>{m}</sub>, il y a {nb} « pas » de raison r.",
            erreurs: [{ si: "différence non divisée", message: "Entre ces deux termes il y a {nb} pas de r : il faut diviser la différence par {nb}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "arith-termes") {
          const u0 = entier(-9, 20), r = nz(-9, 9), u1 = u0 + r;
          return fabriquer(t.V, opts, { u0: nombre(u0), u1: nombre(u1), r: nombre(r), calcul: "r = u<sub>1</sub> − u<sub>0</sub> = " + nombre(u1) + " − " + rel(u0) },
            { type: "nombre", reponse: r, erreurs: [-r, u0 ? u1 / u0 : null] });
        }
        if (v === "geo-termes") {
          const c = choix([[1, 2], [2, 3], [3, 2], [5, 2], [10, 0.5], [64, 0.5], [100, 0.5], [3, -2], [2, 5], [4, 3]]);
          const u0 = c[0], q = c[1], u1 = arrondi(u0 * q);
          return fabriquer(t.V, opts, { u0: nombre(u0), u1: nombre(u1), r: nombre(q), calcul: "q = u<sub>1</sub> ÷ u<sub>0</sub> = " + nombre(u1) + " ÷ " + nombre(u0) },
            { type: "nombre", reponse: q, erreurs: [u1 - u0, arrondi(u0 / u1, 6)] });
        }
        if (v === "explicite") {
          if (Math.random() < 0.5) {
            const a = entier(-9, 20), b = nz(-9, 9);
            return fabriquer(t.V, opts, { donnee: nombre(a) + plusB(b) + "n", nature: "arithmétique", r: nombre(b), calcul: "u<sub>n</sub> = u<sub>0</sub> + nr avec u<sub>0</sub> = " + nombre(a) + " : r", aide: "le coefficient de n" },
              { type: "nombre", reponse: b, erreurs: [a] });
          }
          const k = choix([2, 3, 5, 7, 10]), q = choix([2, 3, 4, 0.5]);
          return fabriquer(t.V, opts, { donnee: k + " × " + nombre(q) + "<sup>n</sup>", nature: "géométrique", r: nombre(q), calcul: "u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup> avec u<sub>0</sub> = " + k + " : q", aide: "le nombre élevé à la puissance n" },
            { type: "nombre", reponse: q, erreurs: [k] });
        }
        if (v === "recurrence") {
          const u0 = entier(1, 20);
          if (Math.random() < 0.5) {
            const r = nz(-9, 9);
            return fabriquer(t.V, opts, { u0: nombre(u0), donnee: U("n") + plusB(r), r: nombre(r), calcul: "On ajoute " + nombre(r) + " à chaque rang : suite arithmétique de raison r" },
              { type: "nombre", reponse: r, erreurs: [] });
          }
          const q = choix([2, 3, 1.5, 0.5, 0.8, 1.05, -2]);
          return fabriquer(t.V, opts, { u0: nombre(u0), donnee: nombre(q) + U("n"), r: nombre(q), calcul: "On multiplie par " + nombre(q) + " à chaque rang : suite géométrique de raison q" },
            { type: "nombre", reponse: q, erreurs: [] });
        }
        const p = entier(0, 5), nb = entier(2, 5), m = p + nb, r = nz(-6, 6), up = entier(-10, 20), um = up + nb * r;
        return fabriquer(t.V, opts, { up: U(p) + " = " + nombre(up), um: U(m) + " = " + nombre(um), p: String(p), m: String(m), nb: String(nb), r: nombre(r),
            calcul: "u<sub>" + m + "</sub> = u<sub>" + p + "</sub> + " + nb + "r, donc r = (" + nombre(um) + " − " + rel(up) + ") ÷ " + nb + " = " + nombre(um - up) + " ÷ " + nb },
          { type: "nombre", reponse: r, erreurs: [um - up] });
      }
    },

    /* ---------- 2. Nature ---------- */
    {
      id: "sag-nature",
      titre: "Reconnaître une suite arithmétique ou géométrique",
      fiche: FICHE_AG + `
        <p><strong>Avec des termes</strong> : on calcule les écarts u<sub>1</sub> − u<sub>0</sub>, u<sub>2</sub> − u<sub>1</sub>… Toujours le même : arithmétique. Sinon, on calcule les quotients : toujours le même, géométrique.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          3 ; 7 ; 11 ; 15 : on ajoute 4 → arithmétique<br>
          3 ; 6 ; 12 ; 24 : on multiplie par 2 → géométrique<br>
          1 ; 4 ; 9 ; 16 : écarts 3, 5, 7 et quotients différents → ni l'un ni l'autre</p>
        <p><strong>Avec une formule</strong> : u<sub>n</sub> = a + bn est arithmétique, u<sub>n</sub> = k × q<sup>n</sup> est géométrique ; u<sub>n+1</sub> = 2u<sub>n</sub> + 1 n'est ni l'un ni l'autre.</p>
        <p class="piege"><strong>Piège</strong> : vérifier sur deux écarts seulement ne prouve rien ; mais un seul écart différent suffit à dire « non ».</p>`,
      modele: {
        valeurs: {
          termes: { role: "variante 1", liste: ["4 premiers termes : arithmétique (u_0 de −5 à 20, r de −9 à 9), géométrique (u_0 de 1 à 5, q = 2 ou 3, ou q = 0,5 avec u_0 = 64 ou 96), ou ni l'un ni l'autre (carrés, +1, +2, +3…)"] },
          formules: { role: "variante 2", liste: ["u_n = a + bn, u_n = k × qⁿ, u_n = n² + c, u_(n+1) = 2u_n + 1, u_(n+1) = u_n + n"] }
        },
        calculs: ["écarts et quotients entre termes consécutifs"],
        trous: { donnee: "les termes ou la formule", nature: "la réponse", raison: "pourquoi" },
        reponse: "{nature}",
        corrige: "{raison} : la suite est <strong>{nature}</strong>.",
        erreurs: [{ si: "arithmétique au lieu de géométrique (ou l'inverse)", message: "Arithmétique : on ajoute toujours le même nombre. Géométrique : on multiplie toujours par le même nombre." }],
        variantes: [
          { nom: "Premiers termes donnés", cle: "termes", niveau: "facile",
            enonces: ["Les premiers termes d'une suite sont {donnee}. Cette suite semble-t-elle arithmétique, géométrique, ou ni l'un ni l'autre ?"] },
          { nom: "Formule donnée", cle: "formule", niveau: "difficile",
            enonces: ["La suite (u<sub>n</sub>) est définie par {donnee}. Est-elle arithmétique, géométrique, ou ni l'un ni l'autre ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let donnee, nature, raison, faux;
        if (v === "termes") {
          const type = choix([0, 1, 2]);
          let vals;
          if (type === 0) { const u0 = entier(-5, 20), r = nz(-9, 9); vals = [0, 1, 2, 3].map(function (n) { return u0 + n * r; }); raison = "On ajoute toujours " + nombre(r); faux = 1; }
          else if (type === 1) {
            const c = choix([[1, 2], [2, 2], [3, 2], [5, 2], [1, 3], [2, 3], [64, 0.5], [96, 0.5]]);
            vals = [0, 1, 2, 3].map(function (n) { return arrondi(c[0] * Math.pow(c[1], n)); }); raison = "On multiplie toujours par " + nombre(c[1]); faux = 0;
          } else {
            const c = entier(0, 5);
            vals = choix([[0, 1, 2, 3].map(function (n) { return n * n + c; }), [c, c + 1, c + 3, c + 6], [c + 1, c + 2, c + 4, c + 8 + 1]]);
            raison = "Les écarts (" + [1, 2, 3].map(function (i) { return nombre(vals[i] - vals[i - 1]); }).join(", ") + ") ne sont pas constants, et les quotients non plus";
            faux = 0;
          }
          donnee = vals.map(nombre).join(" ; ");
          nature = NATURES[type];
          return fabriquer(t.V, opts, { donnee: donnee, nature: nature, raison: raison },
            { type: "choix", choix: NATURES, reponse: nature, erreurs: [type === 2 ? null : NATURES[faux]] });
        }
        const cas = choix(["arith", "geo", "carre", "affine-rec", "plus-n"]);
        if (cas === "arith") { const a = entier(-9, 20), b = nz(-9, 9); donnee = "u<sub>n</sub> = " + nombre(a) + plusB(b) + "n"; nature = NATURES[0]; raison = "u<sub>n</sub> = u<sub>0</sub> + nr avec r = " + nombre(b); }
        else if (cas === "geo") { const k = choix([2, 3, 5]), q = choix([2, 3, 4]); donnee = "u<sub>n</sub> = " + k + " × " + q + "<sup>n</sup>"; nature = NATURES[1]; raison = "u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup> avec q = " + q; }
        else if (cas === "carre") { const c = entier(-5, 5); donnee = "u<sub>n</sub> = n²" + (c ? plusB(c) : ""); nature = NATURES[2]; raison = "u<sub>0</sub> = " + nombre(c) + ", u<sub>1</sub> = " + nombre(1 + c) + ", u<sub>2</sub> = " + nombre(4 + c) + " : écarts 1 puis 3, et ce n'est pas un produit par un même nombre"; }
        else if (cas === "affine-rec") { const u0 = entier(1, 5); donnee = "u<sub>0</sub> = " + u0 + " et u<sub>n+1</sub> = 2u<sub>n</sub> + 1"; nature = NATURES[2]; raison = "u<sub>0</sub> = " + u0 + ", u<sub>1</sub> = " + (2 * u0 + 1) + ", u<sub>2</sub> = " + (4 * u0 + 3) + " : ni écart constant, ni quotient constant"; }
        else { const u0 = entier(0, 5); donnee = "u<sub>0</sub> = " + u0 + " et u<sub>n+1</sub> = u<sub>n</sub> + n"; nature = NATURES[2]; raison = "On ajoute n, qui change à chaque rang : l'écart n'est pas constant"; }
        return fabriquer(t.V, opts, { donnee: donnee, nature: nature, raison: raison },
          { type: "choix", choix: NATURES, reponse: nature, erreurs: [nature === NATURES[0] ? NATURES[1] : nature === NATURES[1] ? NATURES[0] : null] });
      }
    },

    /* ---------- 3. Terme général ---------- */
    {
      id: "sag-terme-general",
      titre: "Terme général d'une suite arithmétique ou géométrique",
      fiche: FICHE_AG + `
        <p class="exemple"><strong>Exemples</strong><br>
          Arithmétique, u<sub>0</sub> = 5, r = 3 : u<sub>n</sub> = 5 + 3n<br>
          Géométrique, u<sub>0</sub> = 4, q = 2 : u<sub>n</sub> = 4 × 2<sup>n</sup><br>
          Si la suite commence à u<sub>1</sub> = 7 (arithmétique, r = 2) : u<sub>n</sub> = 7 + 2(n − 1)</p>
        <p class="calcul"><strong>Au clavier</strong><br>
          Touche ^ pour une puissance : 4 × 2<sup>n</sup> s'écrit 4×2^n, et 2<sup>n−1</sup> s'écrit 2^(n−1).</p>
        <p class="piege"><strong>Piège</strong> : à partir de u<sub>1</sub>, c'est (n − 1) et non n.</p>`,
      modele: {
        valeurs: {
          arithmetique: { role: "variantes 1 et 3", liste: ["premier terme de −9 à 20, r de −9 à 9 non nul"] },
          geometrique: { role: "variantes 2 et 4", liste: ["premier terme parmi 1, 2, 3, 4, 5, 10, 100 ; q parmi 2, 3, 0,5, 1,1, 0,9"] }
        },
        calculs: ["u_n = u_0 + nr ou u_0 × qⁿ (ou à partir de u_1)"],
        trous: { nature: "arithmétique / géométrique", raison: "« raison r = … » ou « raison q = … »", debut: "le premier terme", rep: "la réponse", forme: "la formule utilisée" },
        enonces: ["La suite (u<sub>n</sub>) est {nature}, de premier terme {debut} et de {raison}. Exprimer u<sub>n</sub> en fonction de n."],
        reponse: "u<sub>n</sub> = {rep}",
        corrige: "{forme}, donc <strong>u<sub>n</sub> = {rep}</strong>.",
        variantes: [
          { nom: "Arithmétique depuis u_0", cle: "arith-0", niveau: "facile", poids: 2,
            erreurs: [{ si: "u_0 × r^n (formule géométrique)", message: "Pour une suite arithmétique, on ajoute : u<sub>n</sub> = u<sub>0</sub> + nr." },
                      { si: "r + u_0 × n (rôles inversés)", message: "u<sub>0</sub> est le nombre seul, r est le coefficient de n." }] },
          { nom: "Géométrique depuis u_0", cle: "geo-0", niveau: "facile", poids: 2,
            erreurs: [{ si: "u_0 + nq (formule arithmétique)", message: "Pour une suite géométrique, on multiplie : u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>." },
                      { si: "(u_0 × q)^n", message: "Seul q est à la puissance n : u<sub>0</sub> × q<sup>n</sup>." }] },
          { nom: "Arithmétique depuis u_1", cle: "arith-1", niveau: "difficile",
            erreurs: [{ si: "u_1 + nr", message: "La suite commence à u<sub>1</sub> : u<sub>n</sub> = u<sub>1</sub> + (n − 1)r." }] },
          { nom: "Géométrique depuis u_1", cle: "geo-1", niveau: "difficile",
            erreurs: [{ si: "u_1 × q^n", message: "La suite commence à u<sub>1</sub> : u<sub>n</sub> = u<sub>1</sub> × q<sup>n−1</sup>." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const depuis1 = v.slice(-1) === "1", p = depuis1 ? 1 : 0;
        if (v.indexOf("arith") === 0) {
          const a = entier(-9, 20), r = nz(-9, 9);
          const rep = depuis1 ? nombre(a) + plusB(r) + "(n − 1)" : nombre(a) + plusB(r) + "n";
          return fabriquer(t.V, opts, { nature: "arithmétique", raison: "raison r = " + nombre(r), debut: U(p) + " = " + nombre(a), rep: rep,
              forme: depuis1 ? "u<sub>n</sub> = u<sub>1</sub> + (n − 1)r" : "u<sub>n</sub> = u<sub>0</sub> + nr" }, {
            type: "expression", lettres: ["n"], egalite: "u",
            reponseFonction: function (e) { return a + r * (e.n - p); },
            erreurs: depuis1 ? [function (e) { return a + r * e.n; }] : [function (e) { return a * Math.pow(r, e.n); }, function (e) { return r + a * e.n; }]
          });
        }
        const a = choix([1, 2, 3, 4, 5, 10, 100]), q = choix([2, 3, 0.5, 1.1, 0.9]);
        const rep = (a === 1 ? "" : nombre(a) + " × ") + nombre(q) + "<sup>" + (depuis1 ? "n−1" : "n") + "</sup>";
        return fabriquer(t.V, opts, { nature: "géométrique", raison: "raison q = " + nombre(q), debut: U(p) + " = " + nombre(a), rep: rep,
            forme: depuis1 ? "u<sub>n</sub> = u<sub>1</sub> × q<sup>n−1</sup>" : "u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>" }, {
          type: "expression", lettres: ["n"], egalite: "u", touches: ["^"],
          reponseFonction: function (e) { return a * Math.pow(q, e.n - p); },
          erreurs: depuis1 ? [function (e) { return a * Math.pow(q, e.n); }] : [function (e) { return a + q * e.n; }, function (e) { return Math.pow(a * q, e.n); }]
        });
      }
    },

    /* ---------- 4. Calculer un terme ---------- */
    {
      id: "sag-terme",
      titre: "Calculer un terme d'une suite arithmétique ou géométrique",
      fiche: FICHE_AG + `
        <p class="exemple"><strong>Exemples</strong><br>
          Arithmétique, u<sub>0</sub> = 4, r = 3 : u<sub>10</sub> = 4 + 10 × 3 = 34<br>
          Arithmétique, u<sub>5</sub> = 20, r = −2 : u<sub>12</sub> = 20 + 7 × (−2) = 6<br>
          Géométrique, u<sub>0</sub> = 3, q = 2 : u<sub>5</sub> = 3 × 2<sup>5</sup> = 3 × 32 = 96</p>
        <p class="calcul"><strong>Puissances de 2 à connaître</strong><br>
          2, 4, 8, 16, 32, 64, 128, 256, 512, 1 024</p>
        <p class="piege"><strong>Piège</strong> : u<sub>10</sub> = u<sub>0</sub> + 10r (il y a 10 pas de u<sub>0</sub> à u<sub>10</sub>, pas 9).</p>`,
      modele: {
        valeurs: {
          arithmetique: { role: "variantes 1 et 3", liste: ["u_0 (ou u_p) de −10 à 30, r de −9 à 9 non nul, rang de 5 à 50"] },
          geometrique: { role: "variante 2", liste: ["u_0 parmi 1, 2, 3, 5 avec q = 2 (rang 2 à 7) ou q = 3 (rang 2 à 4), ou u_0 = 64 ou 128 avec q = 0,5"] }
        },
        calculs: ["u_n = u_p + (n − p)r ou u_0 × qⁿ"],
        trous: { donnee: "les données", n: "le rang demandé", calcul: "le calcul", r: "le résultat" },
        enonces: ["La suite (u<sub>n</sub>) est {donnee}. Calculer u<sub>{n}</sub>."],
        reponse: "{r}",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "Arithmétique depuis u_0", cle: "arith", niveau: "facile", poids: 2,
            erreurs: [{ si: "u_0 + (n − 1)r", message: "De u<sub>0</sub> à u<sub>{n}</sub>, il y a {n} pas de r (pas {nm1})." }] },
          { nom: "Géométrique depuis u_0", cle: "geo", niveau: "facile",
            erreurs: [{ si: "u_0 + n × q (formule arithmétique)", message: "Suite géométrique : on multiplie, u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>." },
                      { si: "u_0 × q^(n−1)", message: "De u<sub>0</sub> à u<sub>{n}</sub>, on multiplie {n} fois par q." }] },
          { nom: "Arithmétique depuis u_p", cle: "arith-p", niveau: "difficile",
            erreurs: [{ si: "u_p + n × r", message: "On part de u<sub>{p}</sub> : il y a {n} − {p} = {ecart} pas de r." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "geo") {
          const c = choix([[1, 2, 7], [2, 2, 6], [3, 2, 6], [5, 2, 5], [1, 3, 4], [2, 3, 4], [64, 0.5, 5], [128, 0.5, 6]]);
          const n = entier(2, c[2]), r = arrondi(c[0] * Math.pow(c[1], n));
          return fabriquer(t.V, opts, { donnee: "géométrique de premier terme u<sub>0</sub> = " + c[0] + " et de raison " + nombre(c[1]), n: String(n), r: nombre(r),
              calcul: "u<sub>" + n + "</sub> = " + c[0] + " × " + nombre(c[1]) + "<sup>" + n + "</sup> = " + c[0] + " × " + nombre(arrondi(Math.pow(c[1], n), 9)) },
            { type: "nombre", reponse: r, erreurs: [c[0] + n * c[1], arrondi(c[0] * Math.pow(c[1], n - 1))] });
        }
        const r = nz(-9, 9), u = entier(-10, 30);
        if (v === "arith") {
          const n = choix([5, 6, 8, 10, 12, 15, 20, 25, 50]);
          return fabriquer(t.V, opts, { donnee: "arithmétique de premier terme u<sub>0</sub> = " + nombre(u) + " et de raison " + nombre(r), n: String(n), nm1: String(n - 1), r: nombre(u + n * r),
              calcul: "u<sub>" + n + "</sub> = u<sub>0</sub> + " + n + "r = " + nombre(u) + " + " + n + " × " + rel(r) },
            { type: "nombre", reponse: u + n * r, erreurs: [u + (n - 1) * r] });
        }
        const p = entier(2, 8), n = p + entier(3, 12);
        return fabriquer(t.V, opts, { donnee: "arithmétique de raison " + nombre(r) + ", avec u<sub>" + p + "</sub> = " + nombre(u), n: String(n), p: String(p), ecart: String(n - p), r: nombre(u + (n - p) * r),
            calcul: "u<sub>" + n + "</sub> = u<sub>" + p + "</sub> + (" + n + " − " + p + ")r = " + nombre(u) + " + " + (n - p) + " × " + rel(r) },
          { type: "nombre", reponse: u + (n - p) * r, erreurs: [u + n * r] });
      }
    },

    /* ---------- 5. Sens de variation ---------- */
    {
      id: "sag-variation",
      titre: "Sens de variation d'une suite arithmétique ou géométrique",
      fiche: `
        <p><strong>Arithmétique de raison r</strong> : croissante si r &gt; 0, décroissante si r &lt; 0.</p>
        <p><strong>Géométrique de raison q &gt; 0 et de premier terme u<sub>0</sub> &gt; 0</strong> :</p>
        <p class="exemple">· q &gt; 1 : croissante ;<br>· 0 &lt; q &lt; 1 : décroissante.</p>
        <p>Si u<sub>0</sub> &lt; 0, c'est l'inverse. Si q &lt; 0, les termes changent de signe à chaque rang : la suite n'est <strong>ni croissante ni décroissante</strong>.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          u<sub>n</sub> = 3 × 1,05<sup>n</sup> : q = 1,05 &gt; 1 → croissante<br>
          u<sub>n</sub> = 100 × 0,8<sup>n</sup> : 0 &lt; q &lt; 1 → décroissante</p>
        <p class="piege"><strong>Piège</strong> : une raison géométrique de 0,8 est positive, mais la suite décroît.</p>`,
      modele: {
        valeurs: {
          arithmetique: { role: "variante 1", liste: ["r de −9 à 9 non nul"] },
          geometrique: { role: "variante 2", liste: ["u_0 > 0, q parmi 1,05, 1,2, 2, 3, 0,5, 0,8, 0,95"] },
          difficile: { role: "variante 3", liste: ["u_0 < 0 avec q positif, ou q = −2 ou −0,5"] }
        },
        calculs: ["règle selon r, ou selon q et le signe de u_0"],
        trous: { donnee: "la suite", sens: "la réponse", raison: "la justification" },
        enonces: ["La suite (u<sub>n</sub>) est {donnee}. Quel est son sens de variation ?"],
        reponse: "{sens}",
        corrige: "{raison} : la suite est <strong>{sens}</strong>.",
        erreurs: [{ si: "une autre réponse", message: "{raison}." }],
        variantes: [
          { nom: "Arithmétique", cle: "arith", niveau: "facile" },
          { nom: "Géométrique, u_0 > 0, q > 0", cle: "geo", niveau: "facile", poids: 2 },
          { nom: "Géométrique, u_0 < 0 ou q < 0", cle: "piege", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const CH = ["croissante", "décroissante", "ni croissante ni décroissante"];
        let donnee, sens, raison;
        if (v === "arith") {
          const r = nz(-9, 9), u0 = entier(-10, 30);
          donnee = "arithmétique de premier terme u<sub>0</sub> = " + nombre(u0) + " et de raison " + nombre(r);
          sens = r > 0 ? CH[0] : CH[1]; raison = "La raison r = " + nombre(r) + " est " + (r > 0 ? "positive : on ajoute un nombre positif à chaque rang" : "négative : on retire à chaque rang");
        } else {
          let u0, q;
          if (v === "geo") { u0 = choix([1, 2, 3, 5, 10, 100, 500]); q = choix([1.05, 1.2, 2, 3, 0.5, 0.8, 0.95]); }
          else if (Math.random() < 0.5) { u0 = -choix([1, 2, 5, 10]); q = choix([2, 3, 0.5, 0.8]); }
          else { u0 = choix([1, 2, 5, 10]); q = choix([-2, -0.5]); }
          donnee = "géométrique, définie par u<sub>n</sub> = " + nombre(u0) + " × " + (q < 0 ? "(" + nombre(q) + ")" : nombre(q)) + "<sup>n</sup>";
          if (q < 0) { sens = CH[2]; raison = "q = " + nombre(q) + " est négatif : les termes changent de signe à chaque rang"; }
          else {
            const montent = (q > 1) === (u0 > 0);
            sens = montent ? CH[0] : CH[1];
            raison = "q = " + nombre(q) + (q > 1 ? " &gt; 1" : " est entre 0 et 1") + " et u<sub>0</sub> = " + nombre(u0) + (u0 > 0 ? " &gt; 0" : " &lt; 0 (ce qui inverse le sens)");
          }
        }
        const faux = sens === CH[0] ? CH[1] : CH[0];
        return fabriquer(t.V, opts, { donnee: donnee, sens: sens, raison: raison },
          { type: "choix", choix: CH, reponse: sens, erreurs: [faux] });
      }
    },

    /* ---------- 6. Sommes de termes arithmétiques ---------- */
    {
      id: "sag-somme-arith",
      titre: "Somme de termes d'une suite arithmétique",
      fiche: `
        <div class="formule">1 + 2 + 3 + … + n = <span class="frac"><span>n(n + 1)</span><span>2</span></span></div>
        <p>Pour une suite arithmétique, la somme de termes consécutifs vaut :</p>
        <div class="formule">S = nombre de termes × <span class="frac"><span>premier terme + dernier terme</span><span>2</span></span></div>
        <p class="exemple"><strong>Exemples</strong><br>
          1 + 2 + … + 100 = <span class="frac"><span>100 × 101</span><span>2</span></span> = 5 050<br>
          u<sub>0</sub> = 3, r = 2 : u<sub>0</sub> + u<sub>1</sub> + … + u<sub>9</sub> : 10 termes, u<sub>9</sub> = 3 + 9 × 2 = 21, S = 10 × <span class="frac"><span>3 + 21</span><span>2</span></span> = 120</p>
        <p class="piege"><strong>Piège</strong> : de u<sub>0</sub> à u<sub>9</sub>, il y a 10 termes (pas 9).</p>`,
      modele: {
        valeurs: {
          entiers: { role: "variante 1", liste: ["n parmi 10, 20, 30, 40, 50, 100, 9, 11, 19, 99"] },
          suite: { role: "variante 2", liste: ["u_0 de 1 à 10, r de 1 à 5, de u_0 à u_m avec m parmi 4, 9, 19"] }
        },
        calculs: ["S = nombre de termes × (premier + dernier) ÷ 2"],
        trous: { n: "n", somme: "la somme écrite", calcul: "le calcul", r: "le résultat", nb: "nombre de termes", der: "dernier terme" },
        reponse: "{r}",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "1 + 2 + … + n", cle: "entiers", niveau: "facile",
            enonces: ["Calculer la somme {somme}."],
            erreurs: [{ si: "n(n − 1)/2", message: "La formule est n(n + 1) ÷ 2." },
                      { si: "n(n + 1) (division oubliée)", message: "N'oublie pas de diviser par 2." }] },
          { nom: "Termes d'une suite arithmétique", cle: "suite", niveau: "difficile",
            enonces: ["La suite (u<sub>n</sub>) est arithmétique de premier terme u<sub>0</sub> = {u0} et de raison {raison}. Calculer u<sub>0</sub> + u<sub>1</sub> + … + u<sub>{m}</sub>."],
            astuce: "De u<sub>0</sub> à u<sub>{m}</sub>, il y a {nb} termes.",
            erreurs: [{ si: "nombre de termes − 1", message: "De u<sub>0</sub> à u<sub>{m}</sub>, il y a {nb} termes (pas {m})." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "entiers") {
          const n = choix([10, 20, 30, 40, 50, 100, 9, 11, 19, 99]), S = n * (n + 1) / 2;
          return fabriquer(t.V, opts, { somme: "1 + 2 + 3 + … + " + n, n: String(n), r: nombre(S), calcul: F(n + " × " + (n + 1), 2) },
            { type: "nombre", reponse: S, erreurs: [n * (n - 1) / 2, n * (n + 1)] });
        }
        const u0 = entier(1, 10), r = entier(1, 5), m = choix([4, 9, 19]), der = u0 + m * r, nb = m + 1, S = nb * (u0 + der) / 2;
        return fabriquer(t.V, opts, { u0: String(u0), raison: String(r), m: String(m), nb: String(nb), r: nombre(S),
            calcul: nb + " termes, u<sub>" + m + "</sub> = " + u0 + " + " + m + " × " + r + " = " + der + " ; S = " + nb + " × " + F(u0 + " + " + der, 2) },
          { type: "nombre", reponse: S, erreurs: [m * (u0 + der) / 2] });
      }
    },

    /* ---------- 7. Sommes de termes géométriques ---------- */
    {
      id: "sag-somme-geo",
      titre: "Somme de termes d'une suite géométrique",
      fiche: `
        <p>Pour q ≠ 1 :</p>
        <div class="formule">1 + q + q² + … + q<sup>n</sup> = <span class="frac"><span>q<sup>n+1</sup> − 1</span><span>q − 1</span></span></div>
        <p>Et pour une suite géométrique de premier terme u<sub>0</sub> : u<sub>0</sub> + u<sub>1</sub> + … + u<sub>n</sub> = u<sub>0</sub> × <span class="frac"><span>q<sup>n+1</sup> − 1</span><span>q − 1</span></span>.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          1 + 2 + 4 + … + 2<sup>5</sup> = <span class="frac"><span>2<sup>6</sup> − 1</span><span>2 − 1</span></span> = 63<br>
          1 + 3 + 9 + 27 = <span class="frac"><span>3<sup>4</sup> − 1</span><span>3 − 1</span></span> = <span class="frac"><span>80</span><span>2</span></span> = 40</p>
        <p class="piege"><strong>Piège</strong> : l'exposant du haut est n + 1 (le nombre de termes), pas n.</p>`,
      modele: {
        valeurs: {
          base: { role: "variantes 1 et 2", liste: ["q = 2 avec n de 3 à 9, ou q = 3 avec n de 2 à 5"] },
          u0: { role: "variante 2", liste: ["u_0 parmi 2, 3, 5, 10"] }
        },
        calculs: ["formule de la somme géométrique"],
        trous: { somme: "la somme écrite", calcul: "le calcul", r: "le résultat", q: "q", n: "n", n1: "n + 1" },
        reponse: "{r}",
        corrige: "{calcul} = <strong>{r}</strong>.",
        erreurs: [{ si: "exposant n au lieu de n + 1", message: "L'exposant du haut est n + 1 = {n1} (le nombre de termes)." }],
        variantes: [
          { nom: "1 + q + … + qⁿ", cle: "un", niveau: "facile",
            enonces: ["Calculer la somme {somme}."] },
          { nom: "u_0 + u_1 + … + u_n", cle: "u0", niveau: "difficile",
            enonces: ["Calculer la somme {somme}."],
            astuce: "On factorise par le premier terme : {somme} = {u0} × (1 + {q} + … + {q}<sup>{n}</sup>)." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const q = choix([2, 2, 3]), n = q === 2 ? entier(3, 9) : entier(2, 5), u0 = v === "un" ? 1 : choix([2, 3, 5, 10]);
        const base = (Math.pow(q, n + 1) - 1) / (q - 1), S = u0 * base, faux = u0 * (Math.pow(q, n) - 1) / (q - 1);
        const termes = [0, 1, 2].map(function (k) { return nombre(u0 * Math.pow(q, k)); }).join(" + ") + " + … + " + nombre(u0 * Math.pow(q, n));
        const somme = v === "un" ? "1 + " + q + " + " + q * q + " + … + " + q + "<sup>" + n + "</sup>" : termes;
        return fabriquer(t.V, opts, { somme: somme, q: String(q), n: String(n), n1: String(n + 1), u0: String(u0), r: nombre(S),
            calcul: (u0 === 1 ? "" : u0 + " × ") + F(q + "<sup>" + (n + 1) + "</sup> − 1", q + " − 1") + " = " + (u0 === 1 ? "" : u0 + " × ") + F(Math.pow(q, n + 1) - 1, q - 1) },
          { type: "nombre", reponse: S, erreurs: [faux] });
      }
    },

    /* ---------- 8. Modéliser ---------- */
    {
      id: "sag-modele",
      titre: "Modéliser par une suite arithmétique ou géométrique",
      fiche: `
        <p><strong>Ajouter ou retirer un même nombre</strong> à chaque étape : suite arithmétique, la raison est ce nombre (croissance linéaire).</p>
        <p><strong>Augmenter ou diminuer d'un même pourcentage</strong> à chaque étape : suite géométrique, la raison est le coefficient multiplicateur (croissance exponentielle).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          + 150 abonnés par mois → arithmétique de raison 150<br>
          − 30 € par an → arithmétique de raison −30<br>
          + 3 % par an → géométrique de raison 1,03<br>
          − 20 % par an → géométrique de raison 0,8 · « diminue de moitié » → raison 0,5</p>
        <p class="piege"><strong>Piège</strong> : pour + 3 %, la raison est 1,03, pas 3 ni 0,03.</p>`,
      modele: {
        valeurs: {
          situations: { role: "situations", liste: ["population, abonnés, prix, épargne, production", "variation fixe : ±10, 20, 50, 100, 150, 200, 500", "variation en % : +2, 3, 5, 10, 20 % ou −5, 10, 20, 25, 50 %"] }
        },
        calculs: ["raison : la variation fixe, ou le coefficient multiplicateur 1 ± t/100"],
        trous: { situation: "la phrase", nature: "arithmétique / géométrique", raisonV: "la raison", justification: "pourquoi" },
        variantes: [
          { nom: "Quel type de suite ?", cle: "nature", niveau: "facile",
            enonces: ["{situation} On note u<sub>n</sub> {quoi} au bout de n {periodes}. Quelle est la nature de la suite (u<sub>n</sub>) ?"], reponse: "{nature}",
            corrige: "{justification} : la suite est <strong>{nature}</strong>.",
            erreurs: [{ si: "l'autre", message: "Ajouter un même nombre : arithmétique. Multiplier par un même nombre (pourcentage) : géométrique." }] },
          { nom: "Quelle raison ?", cle: "raison", niveau: "difficile",
            enonces: ["{situation} On note u<sub>n</sub> {quoi} au bout de n {periodes}. La suite (u<sub>n</sub>) est {nature} : quelle est sa raison ?"], reponse: "{raisonV}",
            corrige: "{justification} : la raison est <strong>{raisonV}</strong>.",
            erreurs: [{ si: "le pourcentage seul (3 au lieu de 1,03)", message: "La raison est le coefficient multiplicateur : {raisonV}." },
                      { si: "t/100 (0,03 au lieu de 1,03)", message: "0,03 est le taux. Le coefficient multiplicateur est 1 + taux (ou 1 − taux) : {raisonV}." },
                      { si: "signe faux", message: "Une baisse donne une raison négative (pour une suite arithmétique) : {raisonV}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts);
        const CTX = [
          { qui: "Une ville compte 20 000 habitants.", quoi: "le nombre d'habitants", periodes: "années", unite: "habitants", par: "par an" },
          { qui: "Une chaîne vidéo a 5 000 abonnés.", quoi: "le nombre d'abonnés", periodes: "mois", unite: "abonnés", par: "par mois" },
          { qui: "Une machine vaut 12 000 €.", quoi: "la valeur de la machine (en €)", periodes: "années", unite: "€", par: "par an" },
          { qui: "Un livret contient 1 000 €.", quoi: "la somme sur le livret (en €)", periodes: "années", unite: "€", par: "par an" }
        ];
        const c = choix(CTX), geo = Math.random() < 0.5, hausse = Math.random() < 0.5;
        let phrase, raison, justification, e1 = null, e2 = null, e3 = null;
        if (geo) {
          const p = hausse ? choix([2, 3, 5, 10, 20]) : choix([5, 10, 20, 25, 50]);
          raison = arrondi(1 + (hausse ? 1 : -1) * p / 100);
          phrase = "Chaque " + (c.periodes === "mois" ? "mois" : "année") + ", " + c.quoi + " " + (hausse ? "augmente" : "diminue") + " de " + pc(p) + ".";
          justification = "On multiplie par " + nombre(raison) + " à chaque étape (coefficient multiplicateur de " + (hausse ? "+" : "−") + " " + pc(p) + ")";
          e1 = p; e2 = arrondi((hausse ? 1 : -1) * p / 100);
        } else {
          const k = choix([10, 20, 50, 100, 150, 200, 500]);
          raison = hausse ? k : -k;
          phrase = c.quoi.charAt(0).toUpperCase() + c.quoi.slice(1) + " " + (hausse ? "augmente" : "diminue") + " de " + nombre(k) + " " + c.unite + " " + c.par + ".";
          justification = "On " + (hausse ? "ajoute " : "retire ") + nombre(k) + " à chaque étape";
          e3 = hausse ? null : k;
        }
        const nature = geo ? "géométrique" : "arithmétique";
        const vals = { situation: c.qui + " " + phrase, quoi: c.quoi, periodes: c.periodes, nature: nature, raisonV: nombre(raison), justification: justification };
        if (t.V.cle === "nature") return fabriquer(t.V, opts, vals,
          { type: "choix", choix: ["arithmétique", "géométrique"], reponse: nature, erreurs: [geo ? "arithmétique" : "géométrique"] });
        return fabriquer(t.V, opts, vals, { type: "nombre", reponse: raison, erreurs: [e1, e2, e3] });
      }
    }
  ];
})();
