"use strict";

/* ============================================================
   BANQUE : SUITES ARITHMÉTIQUES, SUITES GÉOMÉTRIQUES
   Deux thèmes construits de la même façon.
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const OUTILS_AG = (function () {
  const { nombre } = M;
  const plusB = function (b) { return b >= 0 ? " + " + nombre(b) : " − " + nombre(-b); };
  const par = function (x) { return x < 0 ? "(" + nombre(x) + ")" : nombre(x); };
  const sup = function (e) { return "<sup>" + e + "</sup>"; };
  // a + b × (n − p), écrit simplement (p = 0 : a + bn)
  const affN = function (a, b, p) {
    const k = b === 1 ? "" : b === -1 ? "−" : nombre(b);
    if (!p && a === 0) return (b === 1 ? "" : b === -1 ? "−" : nombre(b)) + "n";
    if (!p) return nombre(a) + (b < 0 ? " − " + (b === -1 ? "" : nombre(-b)) : " + " + (b === 1 ? "" : nombre(b))) + "n";
    return nombre(a) + (b < 0 ? " − " + (b === -1 ? "" : nombre(-b)) : " + " + (b === 1 ? "" : nombre(b))) + "(n − " + p + ")";
  };
  const CHOIX_VAR = ["croissante", "décroissante", "constante"];
  const CHOIX_VAR_GEO = ["croissante", "décroissante", "constante", "ni croissante ni décroissante"];
  return { plusB: plusB, par: par, sup: sup, affN: affN, CHOIX_VAR: CHOIX_VAR, CHOIX_VAR_GEO: CHOIX_VAR_GEO };
})();


/* ==================== Suites arithmétiques ==================== */

const AUTOS_SUITES_ARITH = (function () {
  const { entier, choix, nombre, pgcd } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, nz, U } = OUTILS;
  const { plusB, par, affN, CHOIX_VAR } = OUTILS_AG;

  return [

    /* ---------- 1. Modéliser ---------- */
    {
      id: "sa-modeliser",
      titre: "Modéliser par une suite arithmétique",
      fiche: `
        <p>Quand une quantité augmente ou diminue <strong>du même nombre</strong> à chaque étape, on la modélise par une suite arithmétique : la raison r est ce nombre (positif pour une hausse, négatif pour une baisse).</p>
        <p><strong>Stratégie</strong> : on repère le premier terme et la raison, puis on utilise u<sub>n</sub> = u<sub>0</sub> + nr pour un terme, ou la formule de la somme pour un total.</p>
        <div class="exemple"><strong>Exemple 1</strong> : une ville a 20 000 habitants et en gagne 150 par an. u<sub>n</sub> (habitants dans n années) est arithmétique de raison 150 : u<sub>10</sub> = 20 000 + 10 × 150 = 21 500.</div>
        <div class="exemple"><strong>Exemple 2</strong> : on dépose 20 € le premier mois, puis 5 € de plus chaque mois. Les dépôts forment une suite arithmétique de premier terme 20 et de raison 5. Sur 12 mois, le dernier dépôt vaut 20 + 11 × 5 = 75 € et le total vaut 12 × ` + F("20 + 75", 2) + ` = 570 €.</div>
        <p class="calcul"><strong>Somme de termes consécutifs</strong> : nombre de termes × ` + F("premier + dernier", 2) + `.</p>`,
      modele: {
        valeurs: {
          situations: { role: "situations", liste: ["habitants, abonnés, valeur d'une machine, épargne, places d'une salle, entraînement", "variation fixe : 10, 20, 50, 100, 150, 200, 500 (hausse ou baisse)"] },
          sommes: { role: "variante 3", liste: ["premier terme de 5 à 30, raison de 1 à 5, de 6 à 20 termes"] }
        },
        calculs: ["raison = la variation fixe ; u_n = u_0 + nr ; somme = nombre de termes × (premier + dernier) ÷ 2"],
        trous: { situation: "la situation", question: "la question", r: "la réponse", calcul: "le calcul" },
        enonces: ["{situation} {question}"],
        reponse: "{r}",
        consigne: "Donne un nombre.",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "Quelle raison ?", cle: "raison", poids: 3,
            erreurs: [{ si: "signe oublié", message: "Une baisse donne une raison négative : {r}." }] },
          { nom: "Valeur après n étapes", cle: "terme", poids: 3,
            erreurs: [{ si: "u_0 + (n − 1)r", message: "Après {n} étapes, on a ajouté {n} fois la raison (pas {nm1})." }] },
          { nom: "Total sur n étapes (somme)", cle: "somme", poids: 3,
            erreurs: [{ si: "le dernier terme seul", message: "On demande le total : il faut ajouter tous les termes." },
                      { si: "nombre de termes − 1", message: "Il y a {n} termes à ajouter (pas {nm1})." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "somme") {
          const CTX = [
            { s: "Léa dépose {a} € sur son livret le premier mois, puis chaque mois {r} € de plus que le mois précédent.", q: "Combien a-t-elle déposé en tout au bout de {n} mois ?", u: "€" },
            { s: "Une salle de spectacle a {a} places au premier rang, puis {r} places de plus à chaque rang.", q: "Combien de places compte-t-elle si elle a {n} rangs ?", u: "places" },
            { s: "Un coureur parcourt {a} km la première semaine, puis chaque semaine {r} km de plus que la précédente.", q: "Quelle distance a-t-il parcourue en tout au bout de {n} semaines ?", u: "km" }
          ];
          const c = choix(CTX);
          let a, r, n;
          do { a = entier(5, 30); r = entier(1, 5); n = entier(6, 20); } while ((n * (2 * a + (n - 1) * r)) % 2 !== 0);
          const der = a + (n - 1) * r, S = n * (a + der) / 2;
          const rp = function (x) { return x.replace("{a}", a).replace("{r}", r).replace("{n}", n); };
          return fabriquer(t.V, opts, { situation: rp(c.s), question: rp(c.q), n: String(n), nm1: String(n - 1), r: nombre(S),
              calcul: "Suite arithmétique de premier terme " + a + " et de raison " + r + ". Le " + n + "<sup>e</sup> terme vaut " + a + " + " + (n - 1) + " × " + r + " = " + der + ". Total : " + n + " × " + F(a + " + " + der, 2) },
            { type: "nombre", reponse: S, erreurs: [der, (n - 1) * (a + der - r) / 2] });
        }
        const CTX = [
          { qui: "Une ville compte 20 000 habitants.", quoi: "le nombre d'habitants", per: "année", pers: "années", unite: "habitants", base: 20000 },
          { qui: "Une chaîne vidéo a 5 000 abonnés.", quoi: "le nombre d'abonnés", per: "mois", pers: "mois", unite: "abonnés", base: 5000 },
          { qui: "Une machine vaut 12 000 €.", quoi: "la valeur de la machine", per: "année", pers: "années", unite: "€", base: 12000 },
          { qui: "Un réservoir contient 3 000 L d'eau.", quoi: "le volume d'eau", per: "jour", pers: "jours", unite: "L", base: 3000 }
        ];
        const c = choix(CTX), hausse = Math.random() < 0.5, k = choix([10, 20, 50, 100, 150, 200]), r = hausse ? k : -k;
        const situation = c.qui + " Chaque " + c.per + ", " + c.quoi + " " + (hausse ? "augmente" : "diminue") + " de " + nombre(k) + " " + c.unite + ". On note u<sub>n</sub> " + c.quoi + " dans n " + c.pers + ".";
        if (v === "raison") {
          return fabriquer(t.V, opts, { situation: situation, question: "La suite (u<sub>n</sub>) est arithmétique : quelle est sa raison ?", r: nombre(r),
              calcul: "On " + (hausse ? "ajoute " : "retire ") + nombre(k) + " à chaque étape, donc r" },
            { type: "nombre", reponse: r, erreurs: [hausse ? null : k] });
        }
        const n = choix([5, 8, 10, 12, 15, 20]);
        return fabriquer(t.V, opts, { situation: situation, question: "Que vaut u<sub>" + n + "</sub> ?", n: String(n), nm1: String(n - 1), r: nombre(c.base + n * r),
            calcul: "u<sub>n</sub> = u<sub>0</sub> + nr, donc u<sub>" + n + "</sub> = " + nombre(c.base) + " + " + n + " × " + par(r) },
          { type: "nombre", reponse: c.base + n * r, erreurs: [c.base + (n - 1) * r] });
      }
    },

    /* ---------- 2. Forme explicite ---------- */
    {
      id: "sa-explicite",
      titre: "Forme explicite d'une suite arithmétique",
      fiche: `
        <p>Si (u<sub>n</sub>) est arithmétique de raison r, pour tous entiers n et p :</p>
        <div class="formule">u<sub>n</sub> = u<sub>0</sub> + nr &nbsp;·&nbsp; u<sub>n</sub> = u<sub>p</sub> + (n − p)r</div>
        <p><strong>Stratégie</strong> : on remplace par les valeurs connues, puis on développe et on réduit.</p>
        <div class="exemple"><strong>Exemple 1</strong> : u<sub>0</sub> = 5 et r = 3, donc u<sub>n</sub> = 5 + 3n.</div>
        <div class="exemple"><strong>Exemple 2</strong> : u<sub>4</sub> = 7 et r = −2, donc u<sub>n</sub> = 7 − 2(n − 4) = 7 − 2n + 8 = 15 − 2n.</div>
        <p class="calcul"><strong>Vérifier</strong> : on remplace n par 4 dans 15 − 2n : 15 − 8 = 7 ✔</p>`,
      modele: {
        valeurs: {
          termes: { role: "terme connu", liste: ["u_0 (variante 1), u_1 (variante 2) ou u_p avec p de 2 à 6 (variante 3) ; valeur de −9 à 20"] },
          raison: { role: "raison", liste: ["de −9 à 9, non nulle"] }
        },
        calculs: ["u_n = u_p + (n − p)r, puis réduction"],
        trous: { debut: "le terme connu", r: "la raison", forme: "la formule appliquée", rep: "u_n réduit" },
        enonces: ["La suite (u<sub>n</sub>) est arithmétique, avec {debut} et de raison {r}. Exprimer u<sub>n</sub> en fonction de n."],
        reponse: "u<sub>n</sub> = {rep}",
        consigne: "Écris u_n en fonction de n (touche u pour commencer).",
        corrige: "{forme}, soit <strong>u<sub>n</sub> = {rep}</strong>.",
        variantes: [
          { nom: "Depuis u_0", cle: "u0", poids: 4,
            erreurs: [{ si: "rôles inversés (r + u_0 n)", message: "u<sub>0</sub> est le nombre seul, la raison est le coefficient de n." }] },
          { nom: "Depuis u_1", cle: "u1", poids: 2,
            erreurs: [{ si: "u_1 + nr", message: "On part de u<sub>1</sub> : u<sub>n</sub> = u<sub>1</sub> + (n − 1)r." }] },
          { nom: "Depuis u_p", cle: "up", poids: 3,
            erreurs: [{ si: "u_p + nr", message: "On part de u<sub>{p}</sub> : u<sub>n</sub> = u<sub>{p}</sub> + (n − {p})r." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const p = v === "u0" ? 0 : v === "u1" ? 1 : entier(2, 6), a = entier(-9, 20), r = nz(-9, 9), c0 = a - p * r;
        const rep = c0 === 0 ? (r === 1 ? "n" : r === -1 ? "−n" : nombre(r) + "n") : affN(c0, r, 0);
        const forme = p === 0 ? "u<sub>n</sub> = u<sub>0</sub> + nr = " + affN(a, r, 0)
          : "u<sub>n</sub> = u<sub>" + p + "</sub> + (n − " + p + ")r = " + affN(a, r, p);
        return fabriquer(t.V, opts, { debut: U(p) + " = " + nombre(a), r: nombre(r), p: String(p), forme: forme, rep: rep }, {
          type: "expression", lettres: ["n"], egalite: "u", reponseFonction: function (e) { return c0 + r * e.n; },
          erreurs: v === "u0" ? [function (e) { return r + a * e.n; }] : [function (e) { return a + r * e.n; }]
        });
      }
    },

    /* ---------- 3. Raison ---------- */
    {
      id: "sa-raison",
      titre: "Raison d'une suite arithmétique",
      fiche: `
        <p>Si (u<sub>n</sub>) est arithmétique de raison r, entre u<sub>p</sub> et u<sub>n</sub> il y a n − p « pas » de r :</p>
        <div class="formule">u<sub>n</sub> − u<sub>p</sub> = (n − p)r, donc r = ` + F("u<sub>n</sub> − u<sub>p</sub>", "n − p") + `</div>
        <p><strong>Stratégie</strong> : on calcule l'écart entre les deux termes, puis on le divise par l'écart entre les rangs.</p>
        <div class="exemple"><strong>Exemple 1</strong> : u<sub>0</sub> = 4 et u<sub>5</sub> = 19. r = ` + F("19 − 4", "5 − 0") + ` = ` + F(15, 5) + ` = 3.</div>
        <div class="exemple"><strong>Exemple 2</strong> : u<sub>3</sub> = 10 et u<sub>7</sub> = 2. r = ` + F("2 − 10", "7 − 3") + ` = ` + F(-8, 4) + ` = −2.</div>`,
      modele: {
        valeurs: {
          termes: { role: "termes connus", liste: ["u_0 et u_n (n de 2 à 10), ou u_p et u_n (p de 1 à 6, n − p de 2 à 8)", "u_0 de −10 à 20, raison de −9 à 9 non nulle (parfois une fraction)"] }
        },
        calculs: ["r = (u_n − u_p) ÷ (n − p)"],
        trous: { t1: "premier terme connu", t2: "second terme connu", calcul: "le calcul", r: "la raison", rHTML: "la raison", ecart: "n − p" },
        enonces: ["La suite (u<sub>n</sub>) est arithmétique, avec {t1} et {t2}. Quelle est sa raison ?"],
        reponse: "{r}",
        consigne: "Donne un nombre (entier ou fraction irréductible).",
        corrige: "r = {calcul} = <strong>{rHTML}</strong>.",
        erreurs: [{ si: "différence non divisée", message: "Entre ces deux termes il y a {ecart} pas de r : il faut diviser l'écart par {ecart}." },
                  { si: "ordre inversé", message: "On calcule le terme de plus grand rang moins l'autre, divisé par l'écart des rangs." }],
        variantes: [
          { nom: "u_0 et u_n", cle: "u0", poids: 3 },
          { nom: "u_p et u_n", cle: "up", poids: 2 },
          { nom: "Raison fractionnaire", cle: "fraction", poids: 1 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const p = v === "u0" ? 0 : entier(1, 6), n = p + entier(2, 8), up = entier(-10, 20);
        let diff;
        if (v === "fraction") { do { diff = nz(-15, 15); } while (diff % (n - p) === 0); }
        else diff = nz(-9, 9) * (n - p);
        const un = up + diff;
        return fabriquer(t.V, opts, { t1: U(p) + " = " + nombre(up), t2: U(n) + " = " + nombre(un), ecart: String(n - p),
            calcul: F(nombre(un) + " − " + rel(up), n + " − " + p) + " = " + F(nombre(diff), n - p), r: fracTexte(diff, n - p), rHTML: fracHTML(diff, n - p) },
          { type: "fraction", reponse: diff / (n - p), erreurs: [n - p === 1 ? null : diff, -diff / (n - p)] });
      }
    },

    /* ---------- 4. Calculer un terme ---------- */
    {
      id: "sa-terme",
      titre: "Calculer un terme d'une suite arithmétique",
      fiche: `
        <div class="formule">u<sub>n</sub> = u<sub>0</sub> + nr &nbsp;·&nbsp; u<sub>n</sub> = u<sub>p</sub> + (n − p)r</div>
        <p><strong>Stratégie</strong> : si on connaît la raison, on applique la formule directement. Si on connaît deux termes, on calcule d'abord la raison, puis le terme demandé.</p>
        <div class="exemple"><strong>Exemple 1</strong> : u<sub>0</sub> = 4 et r = 3. u<sub>10</sub> = 4 + 10 × 3 = 34.</div>
        <div class="exemple"><strong>Exemple 2</strong> : u<sub>2</sub> = 11 et u<sub>5</sub> = 20. r = ` + F("20 − 11", "5 − 2") + ` = 3, puis u<sub>12</sub> = u<sub>5</sub> + 7 × 3 = 41.</div>
        <p class="calcul"><strong>Compter les pas</strong> : de u<sub>0</sub> à u<sub>10</sub>, il y a 10 pas de r (pas 9).</p>`,
      modele: {
        valeurs: {
          termes: { role: "données", liste: ["u_0 ou u_p de −10 à 30, raison de −9 à 9 non nulle", "rang demandé de 5 à 50"] }
        },
        calculs: ["u_n = u_p + (n − p)r"],
        trous: { donnee: "les données", n: "le rang demandé", calcul: "le calcul", r: "le résultat" },
        enonces: ["La suite (u<sub>n</sub>) est arithmétique, {donnee}. Calculer u<sub>{n}</sub>."],
        reponse: "{r}",
        consigne: "Donne un nombre.",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "u_0 et la raison", cle: "u0", poids: 4,
            erreurs: [{ si: "u_0 + (n − 1)r", message: "De u<sub>0</sub> à u<sub>{n}</sub>, il y a {n} pas de r." }] },
          { nom: "u_p et la raison", cle: "up", poids: 3,
            erreurs: [{ si: "u_p + nr", message: "On part de u<sub>{p}</sub> : il y a {n} − {p} = {ecart} pas de r." }] },
          { nom: "Deux termes", cle: "deux", poids: 3,
            erreurs: [{ si: "raison non divisée", message: "Il faut d'abord trouver la raison : écart des termes ÷ écart des rangs." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const r = nz(-9, 9), a = entier(-10, 30);
        if (v === "u0") {
          const n = choix([5, 6, 8, 10, 12, 15, 20, 25, 50]);
          return fabriquer(t.V, opts, { donnee: "de premier terme u<sub>0</sub> = " + nombre(a) + " et de raison " + nombre(r), n: String(n), r: nombre(a + n * r),
              calcul: "u<sub>" + n + "</sub> = u<sub>0</sub> + " + n + "r = " + nombre(a) + " + " + n + " × " + par(r) },
            { type: "nombre", reponse: a + n * r, erreurs: [a + (n - 1) * r] });
        }
        const p = entier(1, 8), n = p + entier(3, 15);
        if (v === "up") {
          return fabriquer(t.V, opts, { donnee: "de raison " + nombre(r) + ", avec u<sub>" + p + "</sub> = " + nombre(a), n: String(n), p: String(p), ecart: String(n - p), r: nombre(a + (n - p) * r),
              calcul: "u<sub>" + n + "</sub> = u<sub>" + p + "</sub> + (" + n + " − " + p + ")r = " + nombre(a) + " + " + (n - p) + " × " + par(r) },
            { type: "nombre", reponse: a + (n - p) * r, erreurs: [a + n * r] });
        }
        // deux termes u_p et u_m, puis u_n
        const p0 = choix([0, 0, entier(1, 4)]), m = p0 + entier(2, 5), up = a, um = up + (m - p0) * r, n2 = m + entier(2, 10);
        return fabriquer(t.V, opts, { donnee: "avec " + U(p0) + " = " + nombre(up) + " et " + U(m) + " = " + nombre(um), n: String(n2), r: nombre(um + (n2 - m) * r),
            calcul: "r = " + F(nombre(um) + " − " + rel(up), m + " − " + p0) + " = " + nombre(r) + ", puis u<sub>" + n2 + "</sub> = u<sub>" + m + "</sub> + " + (n2 - m) + " × " + par(r) + " = " + nombre(um) + " + " + par((n2 - m) * r) },
          { type: "nombre", reponse: um + (n2 - m) * r, erreurs: [um + (n2 - m) * (um - up)] });
      }
    },

    /* ---------- 5. Sens de variation ---------- */
    {
      id: "sa-variation",
      titre: "Sens de variation d'une suite arithmétique",
      fiche: `
        <p>Une suite arithmétique de raison r est :</p>
        <ul>
          <li>croissante si r &gt; 0 ;</li>
          <li>décroissante si r &lt; 0 ;</li>
          <li>constante si r = 0.</li>
        </ul>
        <p><strong>Stratégie</strong> : on trouve la raison (dans la relation de récurrence, la forme explicite, ou à partir de deux termes), puis on regarde son signe.</p>
        <div class="exemple"><strong>Exemple 1</strong> : u<sub>n</sub> = 7 − 4n : la raison est −4 &lt; 0, la suite est décroissante.</div>
        <div class="exemple"><strong>Exemple 2</strong> : u<sub>0</sub> = 3 et u<sub>5</sub> = 13 : r = ` + F("13 − 3", 5) + ` = 2 &gt; 0, la suite est croissante.</div>`,
      modele: {
        valeurs: {
          raison: { role: "raison", liste: ["de −9 à 9 (parfois 0)"] },
          formes: { role: "variantes", liste: ["raison donnée, relation de récurrence, forme explicite, ou deux termes (dont souvent u_0)"] }
        },
        calculs: ["signe de la raison"],
        trous: { donnee: "la suite", raison: "la justification", sens: "la réponse" },
        enonces: ["La suite (u<sub>n</sub>) est arithmétique, {donnee}. Quel est son sens de variation ?"],
        reponse: "{sens}",
        corrige: "{raison} : la suite est <strong>{sens}</strong>.",
        erreurs: [{ si: "une autre réponse", message: "{raison}." }],
        variantes: [
          { nom: "Raison donnée", cle: "raison", poids: 2 },
          { nom: "Relation de récurrence", cle: "recurrence", poids: 2 },
          { nom: "Forme explicite", cle: "explicite", poids: 2 },
          { nom: "Deux termes", cle: "deux", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const r = v === "raison" && Math.random() < 0.15 ? 0 : nz(-9, 9), a = entier(-10, 30);
        let donnee, raison;
        if (v === "raison") { donnee = "de premier terme u<sub>0</sub> = " + nombre(a) + " et de raison " + nombre(r); raison = "La raison vaut " + nombre(r); }
        else if (v === "recurrence") { donnee = "définie par u<sub>0</sub> = " + nombre(a) + " et u<sub>n+1</sub> = u<sub>n</sub>" + plusB(r); raison = "On ajoute " + nombre(r) + " à chaque rang : la raison est " + nombre(r); }
        else if (v === "explicite") { donnee = "définie par u<sub>n</sub> = " + affN(a, r, 0); raison = "La raison est le coefficient de n : " + nombre(r); }
        else {
          const p = choix([0, 0, entier(1, 3)]), m = p + entier(2, 6);
          donnee = "avec " + U(p) + " = " + nombre(a) + " et " + U(m) + " = " + nombre(a + (m - p) * r);
          raison = "r = " + F(nombre(a + (m - p) * r) + " − " + rel(a), m + " − " + p) + " = " + nombre(r);
        }
        raison += r > 0 ? ", positive" : r < 0 ? ", négative" : "";
        const sens = r > 0 ? CHOIX_VAR[0] : r < 0 ? CHOIX_VAR[1] : CHOIX_VAR[2];
        return fabriquer(t.V, opts, { donnee: donnee, raison: raison, sens: sens },
          { type: "choix", choix: CHOIX_VAR, reponse: sens, erreurs: [r > 0 ? CHOIX_VAR[1] : r < 0 ? CHOIX_VAR[0] : null] });
      }
    },

    /* ---------- 6. Représentation graphique ---------- */
    {
      id: "sa-graphique",
      titre: "Représenter une suite arithmétique",
      fiche: `
        <p>Les points (n ; u<sub>n</sub>) d'une suite arithmétique sont <strong>alignés</strong> : on passe d'un point au suivant en avançant de 1 et en montant (ou en descendant) de la raison r.</p>
        <p><strong>Stratégie</strong> : on lit u<sub>0</sub> et l'écart entre deux points consécutifs (la raison), puis on utilise u<sub>n</sub> = u<sub>0</sub> + nr.</p>
        <div class="exemple"><strong>Exemple</strong> : les points montent de 2 en 2 à partir de u<sub>0</sub> = 1. La raison est 2 ; u<sub>7</sub> = 1 + 7 × 2 = 15 et u<sub>20</sub> = 1 + 20 × 2 = 41.</div>`,
      modele: {
        valeurs: {
          suite: { role: "la suite", liste: ["u_0 de 0 à 6 et r de 1 à 3, ou u_0 de 14 à 24 et r de −3 à −1", "points tracés de u_0 à u_6"] }
        },
        calculs: ["raison = écart entre deux points consécutifs ; u_n = u_0 + nr"],
        trous: { question: "la question", calcul: "le calcul", r: "le résultat", n: "le rang demandé" },
        enonces: ["On a représenté ci-dessous les premiers termes d'une suite arithmétique (u<sub>n</sub>), à partir de u<sub>0</sub>. {question}"],
        reponse: "{r}",
        consigne: "Donne un nombre.",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "Lire la raison", cle: "raison", poids: 3,
            erreurs: [{ si: "u_0", message: "C'est u<sub>0</sub>. La raison est l'écart entre deux points consécutifs." }] },
          { nom: "Terme suivant (hors du graphique)", cle: "suivant", poids: 3,
            erreurs: [{ si: "dernier terme tracé", message: "C'est le dernier terme tracé ; on demande le suivant." }] },
          { nom: "Terme éloigné", cle: "loin", poids: 3,
            erreurs: [{ si: "u_0 + (n − 1)r", message: "De u<sub>0</sub> à u<sub>{n}</sub>, il y a {n} pas de r." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const N = 6, monte = Math.random() < 0.65;
        const r = monte ? entier(1, 3) : -entier(1, 3), u0 = monte ? entier(0, 6) : entier(14, 24);
        const vals = []; for (let n = 0; n <= N; n++) vals.push(u0 + r * n);
        const ymax = Math.max.apply(null, vals), py = ymax > 14 ? 2 : 1;
        const g = { x: [-1, N + 2], y: [Math.min(-py, Math.min.apply(null, vals) - py), Math.ceil((ymax + py) / py) * py], pasX: 1, pasY: py, uy: 300 / (ymax + 2 * py), etiquettesY: py > 1 ? 2 * py : 1,
          points: vals.map(function (w, n) { return [n, w]; }), nomX: "n", nomY: 'u<tspan font-size="7" dy="2">n</tspan>' };
        if (v === "raison") {
          return fabriquer(t.V, opts, { question: "Quelle est sa raison ?", r: nombre(r), calcul: "De u<sub>0</sub> = " + u0 + " à u<sub>1</sub> = " + (u0 + r) + ", on " + (r > 0 ? "monte" : "descend") + " de " + Math.abs(r) + " : r" },
            { graphique: g, type: "nombre", reponse: r, erreurs: [u0 !== r ? u0 : null] });
        }
        const n = v === "suivant" ? N + 1 : choix([10, 15, 20, 25, 30]);
        return fabriquer(t.V, opts, { question: "Que vaut u<sub>" + n + "</sub> ?", n: String(n), r: nombre(u0 + n * r),
            calcul: "u<sub>0</sub> = " + u0 + " et r = " + nombre(r) + " (écart entre deux points), donc u<sub>" + n + "</sub> = " + u0 + " + " + n + " × " + par(r) },
          { graphique: g, type: "nombre", reponse: u0 + n * r, erreurs: [v === "suivant" ? vals[N] : u0 + (n - 1) * r] });
      }
    },

    /* ---------- 7. Somme de termes ---------- */
    {
      id: "sa-somme",
      titre: "Somme de termes d'une suite arithmétique",
      fiche: `
        <div class="formule">1 + 2 + 3 + … + n = ` + F("n(n + 1)", 2) + `</div>
        <p>Pour des termes consécutifs d'une suite arithmétique :</p>
        <div class="formule">S = nombre de termes × ` + F("premier terme + dernier terme", 2) + `</div>
        <p><strong>Stratégie</strong> : on compte les termes (de u<sub>p</sub> à u<sub>n</sub>, il y en a n − p + 1), on calcule le premier et le dernier, puis on applique la formule.</p>
        <div class="exemple"><strong>Exemple 1</strong> : 1 + 2 + … + 100 = ` + F("100 × 101", 2) + ` = 5 050.</div>
        <div class="exemple"><strong>Exemple 2</strong> : 3 + 7 + 11 + … + 43. On ajoute 4 à chaque fois : suite arithmétique de raison 4. Nombre de termes : ` + F("43 − 3", 4) + ` + 1 = 11. S = 11 × ` + F("3 + 43", 2) + ` = 253.</div>
        <p class="calcul"><strong>Compter les termes</strong> : de u<sub>0</sub> à u<sub>9</sub>, il y a 10 termes (pas 9).</p>`,
      modele: {
        valeurs: {
          entiers: { role: "variante 1", liste: ["n parmi 9, 10, 11, 19, 20, 30, 40, 50, 99, 100"] },
          suite: { role: "variantes 2 et 3", liste: ["premier terme de 1 à 10, raison de 2 à 5, 6 à 20 termes"] },
          rang: { role: "variante 4", liste: ["u_0 = 1 et r = 2 (somme = carré), ou u_0 = r de 1 à 3 (somme = produit de deux entiers consécutifs), n de 5 à 15"] }
        },
        calculs: ["S = nombre de termes × (premier + dernier) ÷ 2"],
        trous: { enonce: "l'énoncé", calcul: "le calcul", r: "le résultat", nb: "nombre de termes" },
        enonces: ["{enonce}"],
        reponse: "{r}",
        consigne: "Donne un nombre.",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "1 + 2 + … + n", cle: "entiers", poids: 3,
            erreurs: [{ si: "n(n − 1)/2", message: "La formule est n(n + 1) ÷ 2." },
                      { si: "division par 2 oubliée", message: "N'oublie pas de diviser par 2." }] },
          { nom: "u_p + … + u_n (raison donnée)", cle: "suite", poids: 3,
            erreurs: [{ si: "nombre de termes − 1", message: "De u<sub>{p}</sub> à u<sub>{m}</sub>, il y a {nb} termes." }] },
          { nom: "Somme avec « + … + » à reconnaître", cle: "pointilles", poids: 3,
            erreurs: [{ si: "nombre de termes − 1", message: "Il y a {nb} termes : (dernier − premier) ÷ raison + 1." }] },
          { nom: "Retrouver n connaissant la somme", cle: "rang", poids: 1,
            consigne: "Donne un entier." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "entiers") {
          const n = choix([9, 10, 11, 19, 20, 30, 40, 50, 99, 100]), S = n * (n + 1) / 2;
          return fabriquer(t.V, opts, { enonce: "Calculer la somme 1 + 2 + 3 + … + " + n + ".", r: nombre(S), calcul: F(n + " × " + (n + 1), 2) },
            { type: "nombre", reponse: S, erreurs: [n * (n - 1) / 2, n * (n + 1)] });
        }
        if (v === "suite" || v === "pointilles") {
          let a, r, nb;
          do { a = entier(1, 10); r = entier(2, 5); nb = entier(6, 20); } while ((nb * (2 * a + (nb - 1) * r)) % 2 !== 0);
          const der = a + (nb - 1) * r, S = nb * (a + der) / 2, faux = (nb - 1) * (a + der) / 2;
          if (v === "suite") {
            // termes u_p à u_m d'une suite de premier terme u_0 = c et de raison r
            const p = entier(0, 5), c = a - p * r, m = p + nb - 1;
            return fabriquer(t.V, opts, { enonce: "La suite (u<sub>n</sub>) est arithmétique de premier terme u<sub>0</sub> = " + nombre(c) + " et de raison " + r + ". Calculer u<sub>" + p + "</sub> + u<sub>" + (p + 1) + "</sub> + … + u<sub>" + m + "</sub>.",
                p: String(p), m: String(m), nb: String(nb), r: nombre(S),
                calcul: (p ? "u<sub>" + p + "</sub> = " + nombre(c) + " + " + p + " × " + r + " = " + a + " ; " : "") + "u<sub>" + m + "</sub> = " + nombre(c) + " + " + m + " × " + r + " = " + der + " ; il y a " + m + " − " + p + " + 1 = " + nb + " termes. S = " + nb + " × " + F(a + " + " + der, 2) },
              { type: "nombre", reponse: S, erreurs: [faux] });
          }
          return fabriquer(t.V, opts, { enonce: "Calculer la somme " + [0, 1, 2].map(function (k) { return a + k * r; }).join(" + ") + " + … + " + der + ".", nb: String(nb), r: nombre(S),
              calcul: "On ajoute " + r + " à chaque fois : termes d'une suite arithmétique de raison " + r + ". Nombre de termes : " + F(der + " − " + a, r) + " + 1 = " + nb + ". S = " + nb + " × " + F(a + " + " + der, 2) },
            { type: "nombre", reponse: S, erreurs: [faux] });
        }
        // retrouver n
        const n = entier(5, 15);
        if (Math.random() < 0.5) {
          const S = (n + 1) * (n + 1);
          return fabriquer(t.V, opts, { enonce: "La suite (u<sub>n</sub>) est arithmétique de premier terme u<sub>0</sub> = 1 et de raison 2. On sait que u<sub>0</sub> + u<sub>1</sub> + … + u<sub>n</sub> = " + nombre(S) + ". Quelle est la valeur de n ?", r: String(n),
              calcul: "u<sub>n</sub> = 1 + 2n et il y a n + 1 termes : S = (n + 1) × " + F("1 + 1 + 2n", 2) + " = (n + 1)². Donc (n + 1)² = " + nombre(S) + ", n + 1 = " + (n + 1) + " et n" },
            { type: "nombre", reponse: n, erreurs: [n + 1] });
        }
        const r = entier(1, 3), S = r * (n + 1) * (n + 2) / 2;
        return fabriquer(t.V, opts, { enonce: "La suite (u<sub>n</sub>) est arithmétique de premier terme u<sub>0</sub> = " + r + " et de raison " + r + ". On sait que u<sub>0</sub> + u<sub>1</sub> + … + u<sub>n</sub> = " + nombre(S) + ". Quelle est la valeur de n ?", r: String(n),
            calcul: "u<sub>n</sub> = " + (r === 1 ? "n + 1" : r + "(n + 1)") + " et il y a n + 1 termes : S = (n + 1) × " + F(r + " + " + (r === 1 ? "(n + 1)" : r + "(n + 1)"), 2) + " = " + (r === 1 ? "" : r + " × ") + F("(n + 1)(n + 2)", 2) + ". Donc (n + 1)(n + 2) = " + nombre(S * 2 / r) + " = " + (n + 1) + " × " + (n + 2) + ", et n" },
          { type: "nombre", reponse: n, erreurs: [n + 1] });
      }
    }
  ];
})();


/* ==================== Suites géométriques ==================== */

const AUTOS_SUITES_GEO = (function () {
  const { entier, choix, nombre, arrondi, pc } = M;
  const { tirerVariante, fabriquer, F, fracTexte, fracHTML, rel, nz, U } = OUTILS;
  const { par, sup, CHOIX_VAR_GEO } = OUTILS_AG;
  const puissance = function (q, n) { return arrondi(Math.pow(q, n), 9); };

  return [

    /* ---------- 1. Modéliser ---------- */
    {
      id: "sg-modeliser",
      titre: "Modéliser par une suite géométrique",
      fiche: `
        <p>Quand une quantité est <strong>multipliée par le même nombre</strong> à chaque étape (hausse ou baisse d'un même pourcentage, doublement…), on la modélise par une suite géométrique : la raison q est ce nombre, le coefficient multiplicateur.</p>
        <p><strong>Stratégie</strong> : on traduit la variation en coefficient multiplicateur (+ 5 % → q = 1,05 ; − 20 % → q = 0,8), puis on utilise u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup> pour un terme, ou la formule de la somme pour un total.</p>
        <div class="exemple"><strong>Exemple 1</strong> : un capital de 1 000 € augmente de 10 % par an. u<sub>n</sub> est géométrique de raison 1,1 : u<sub>2</sub> = 1 000 × 1,1² = 1 210 €.</div>
        <div class="exemple"><strong>Exemple 2</strong> : on lit 2 pages le premier jour, puis chaque jour deux fois plus que la veille. En 5 jours : 2 + 4 + 8 + 16 + 32 = 2 × ` + F("2<sup>5</sup> − 1", "2 − 1") + ` = 62 pages.</div>
        <p class="calcul"><strong>Attention</strong> : pour + 3 %, la raison est 1,03 (pas 3, ni 0,03).</p>`,
      modele: {
        valeurs: {
          pourcentages: { role: "variantes 1 et 2", liste: ["hausse de 2, 5, 10, 20 % ou baisse de 10, 20, 25, 50 %", "valeur de départ 100, 200, 1 000, 5 000 ; n de 1 à 3"] },
          sommes: { role: "variante 3", liste: ["doublement ou triplement, premier terme de 1 à 5, 4 à 8 étapes"] }
        },
        calculs: ["q = 1 ± t/100 ; u_n = u_0 × qⁿ ; somme géométrique"],
        trous: { situation: "la situation", question: "la question", r: "la réponse", calcul: "le calcul" },
        enonces: ["{situation} {question}"],
        reponse: "{r}",
        consigne: "Donne un nombre.",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "Quelle raison ?", cle: "raison", poids: 4,
            erreurs: [{ si: "le pourcentage seul", message: "La raison est le coefficient multiplicateur : {r}." },
                      { si: "le taux (0,03 au lieu de 1,03)", message: "C'est le taux. Le coefficient multiplicateur est 1 + taux (ou 1 − taux) : {r}." }] },
          { nom: "Valeur après n étapes", cle: "terme", poids: 3,
            erreurs: [{ si: "u_0 + n × q (arithmétique)", message: "On multiplie par la raison à chaque étape : u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>." }] },
          { nom: "Total sur n étapes (somme)", cle: "somme", poids: 2,
            erreurs: [{ si: "le dernier terme seul", message: "On demande le total : il faut ajouter tous les termes." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        if (v === "somme") {
          const CTX = [
            { s: "Tom lit {a} pages le premier jour, puis chaque jour {fois} plus que la veille.", q: "Combien de pages a-t-il lues en tout au bout de {n} jours ?" },
            { s: "Un message est envoyé à {a} personnes la première heure ; chaque heure suivante, il est envoyé à {fois} plus de personnes que l'heure précédente.", q: "À combien d'envois en tout cela fait-il au bout de {n} heures ?" }
          ];
          const c = choix(CTX), q = choix([2, 2, 3]), a = entier(1, 5), n = q === 2 ? entier(4, 8) : entier(3, 5);
          const S = a * (Math.pow(q, n) - 1) / (q - 1), der = a * Math.pow(q, n - 1);
          const rp = function (x) { return x.replace("{a}", a).replace("{fois}", q === 2 ? "deux fois" : "trois fois").replace("{n}", n); };
          return fabriquer(t.V, opts, { situation: rp(c.s), question: rp(c.q), r: nombre(S),
              calcul: "Suite géométrique de premier terme " + a + " et de raison " + q + ", " + n + " termes : S = " + (a === 1 ? "" : a + " × ") + F(q + sup(n) + " − 1", q + " − 1") },
            { type: "nombre", reponse: S, erreurs: [der] });
        }
        const CTX = [
          { qui: "Un capital de {u0} € est placé.", quoi: "le capital", per: "année", pers: "années", bases: [100, 200, 1000, 5000] },
          { qui: "Une ville compte {u0} habitants.", quoi: "le nombre d'habitants", per: "année", pers: "années", bases: [1000, 5000, 20000] },
          { qui: "Un objet vaut {u0} €.", quoi: "sa valeur", per: "année", pers: "années", bases: [100, 200, 1000] }
        ];
        const c = choix(CTX), hausse = Math.random() < 0.5;
        const p = hausse ? choix([2, 5, 10, 20]) : choix([10, 20, 25, 50]), q = arrondi(1 + (hausse ? 1 : -1) * p / 100);
        const u0 = choix(c.bases);
        const situation = c.qui.replace("{u0}", nombre(u0)) + " Chaque " + c.per + ", " + c.quoi + " " + (hausse ? "augmente" : "diminue") + " de " + pc(p) + ". On note u<sub>n</sub> " + c.quoi + " dans n " + c.pers + ".";
        if (v === "raison") {
          return fabriquer(t.V, opts, { situation: situation, question: "La suite (u<sub>n</sub>) est géométrique : quelle est sa raison ?", r: nombre(q),
              calcul: (hausse ? "Augmenter" : "Diminuer") + " de " + pc(p) + ", c'est multiplier par 1 " + (hausse ? "+" : "−") + " " + nombre(p / 100) + ", donc q" },
            { type: "nombre", reponse: q, erreurs: [p, arrondi((hausse ? 1 : -1) * p / 100)] });
        }
        const n = q === 1.02 || q === 1.05 ? 1 : entier(1, 3), un = arrondi(u0 * Math.pow(q, n), 6);
        if (n > 1 && !Number.isInteger(un * 100)) return this.generer(opts);
        return fabriquer(t.V, opts, { situation: situation, question: "Que vaut u<sub>" + n + "</sub> ?", r: nombre(un),
            calcul: "u<sub>" + n + "</sub> = u<sub>0</sub> × q" + (n > 1 ? sup(n) : "") + " = " + nombre(u0) + " × " + nombre(q) + (n > 1 ? sup(n) : "") },
          { type: "nombre", reponse: un, erreurs: [arrondi(u0 + n * q, 6)] });
      }
    },

    /* ---------- 2. Forme explicite ---------- */
    {
      id: "sg-explicite",
      titre: "Forme explicite d'une suite géométrique",
      fiche: `
        <p>Si (u<sub>n</sub>) est géométrique de raison q, pour tous entiers n et p :</p>
        <div class="formule">u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup> &nbsp;·&nbsp; u<sub>n</sub> = u<sub>p</sub> × q<sup>n−p</sup></div>
        <p><strong>Stratégie</strong> : on remplace par les valeurs connues. Seule la raison est à la puissance.</p>
        <div class="exemple"><strong>Exemple 1</strong> : u<sub>0</sub> = 4 et q = 3, donc u<sub>n</sub> = 4 × 3<sup>n</sup>.</div>
        <div class="exemple"><strong>Exemple 2</strong> : u<sub>2</sub> = 5 et q = 2, donc u<sub>n</sub> = 5 × 2<sup>n−2</sup>.</div>
        <p class="calcul"><strong>Au clavier</strong> : 4 × 3<sup>n</sup> s'écrit 4×3^n, et 2<sup>n−2</sup> s'écrit 2^(n−2).</p>`,
      modele: {
        valeurs: {
          termes: { role: "terme connu", liste: ["u_0 (variante 1), u_1 (variante 2) ou u_p avec p de 2 à 4 (variante 3) ; valeur de 1 à 10 (parfois négative)"] },
          raison: { role: "raison", liste: ["2, 3, 5, 0,5, 1,1, 0,9"] }
        },
        calculs: ["u_n = u_p × q^(n − p)"],
        trous: { debut: "le terme connu", q: "la raison", forme: "la formule", rep: "u_n" },
        enonces: ["La suite (u<sub>n</sub>) est géométrique, avec {debut} et de raison {q}. Exprimer u<sub>n</sub> en fonction de n."],
        reponse: "u<sub>n</sub> = {rep}",
        consigne: "Écris u_n en fonction de n (touche ^ pour la puissance).",
        corrige: "{forme} = <strong>{rep}</strong>.",
        variantes: [
          { nom: "Depuis u_0", cle: "u0", poids: 4,
            erreurs: [{ si: "u_0 + nq (arithmétique)", message: "Suite géométrique : on multiplie, u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>." },
                      { si: "(u_0 × q)^n", message: "Seule la raison est à la puissance n." }] },
          { nom: "Depuis u_1", cle: "u1", poids: 2,
            erreurs: [{ si: "u_1 × q^n", message: "On part de u<sub>1</sub> : u<sub>n</sub> = u<sub>1</sub> × q<sup>n−1</sup>." }] },
          { nom: "Depuis u_p", cle: "up", poids: 2,
            erreurs: [{ si: "u_p × q^n", message: "On part de u<sub>{p}</sub> : u<sub>n</sub> = u<sub>{p}</sub> × q<sup>n−{p}</sup>." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const p = v === "u0" ? 0 : v === "u1" ? 1 : entier(2, 4), a = Math.random() < 0.85 ? entier(1, 10) : -entier(1, 5), q = choix([2, 3, 5, 0.5, 1.1, 0.9]);
        const qh = par(q), expo = p ? "n−" + p : "n";
        const rep = (a === 1 ? "" : a === -1 ? "−" : nombre(a) + " × ") + qh + sup(expo);
        return fabriquer(t.V, opts, { debut: U(p) + " = " + nombre(a), q: nombre(q), p: String(p), rep: rep,
            forme: "u<sub>n</sub> = u<sub>" + p + "</sub> × q" + sup(expo) }, {
          type: "expression", lettres: ["n"], egalite: "u", touches: ["^"], reponseFonction: function (e) { return a * Math.pow(q, e.n - p); },
          erreurs: v === "u0" ? [function (e) { return a + q * e.n; }, function (e) { return Math.pow(a * q, e.n); }] : [function (e) { return a * Math.pow(q, e.n); }]
        });
      }
    },

    /* ---------- 3. Calculer un terme ---------- */
    {
      id: "sg-terme",
      titre: "Calculer un terme d'une suite géométrique",
      fiche: `
        <div class="formule">u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup> &nbsp;·&nbsp; u<sub>n</sub> = u<sub>p</sub> × q<sup>n−p</sup></div>
        <p><strong>Stratégie</strong> : on compte le nombre de fois où l'on multiplie par q, puis on calcule la puissance avant de multiplier.</p>
        <div class="exemple"><strong>Exemple 1</strong> : u<sub>0</sub> = 3 et q = 2. u<sub>5</sub> = 3 × 2<sup>5</sup> = 3 × 32 = 96.</div>
        <div class="exemple"><strong>Exemple 2</strong> : u<sub>3</sub> = 40 et q = 0,5. u<sub>6</sub> = 40 × 0,5³ = 40 × 0,125 = 5.</div>
        <p class="calcul"><strong>Puissances à connaître</strong> : 2, 4, 8, 16, 32, 64, 128, 256, 512, 1 024 · 3, 9, 27, 81, 243.</p>`,
      modele: {
        valeurs: {
          u0: { role: "variante 1", liste: ["u_0 de 1 à 5 avec q = 2 (rang 2 à 7) ou q = 3 (rang 2 à 4), u_0 = 64 ou 128 avec q = 0,5, ou q = −2 (rang 2 à 5)"] },
          up: { role: "variante 2", liste: ["u_p connu, de 1 à 3 pas de q"] }
        },
        calculs: ["u_n = u_p × q^(n − p)"],
        trous: { donnee: "les données", n: "le rang demandé", calcul: "le calcul", r: "le résultat" },
        enonces: ["La suite (u<sub>n</sub>) est géométrique, {donnee}. Calculer u<sub>{n}</sub>."],
        reponse: "{r}",
        consigne: "Donne un nombre.",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "u_0 et la raison", cle: "u0", poids: 4,
            erreurs: [{ si: "u_0 + n × q", message: "Suite géométrique : on multiplie, u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>." },
                      { si: "u_0 × q^(n−1)", message: "De u<sub>0</sub> à u<sub>{n}</sub>, on multiplie {n} fois par q." }] },
          { nom: "u_p et la raison", cle: "up", poids: 3,
            erreurs: [{ si: "u_p × q^n", message: "On part de u<sub>{p}</sub> : on multiplie {ecart} fois par q." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const c = choix([[1, 2, 7], [2, 2, 6], [3, 2, 6], [5, 2, 5], [1, 3, 4], [2, 3, 4], [64, 0.5, 5], [128, 0.5, 6], [3, -2, 5], [1, -2, 5]]);
        const a = c[0], q = c[1];
        if (v === "u0") {
          const n = entier(2, c[2]), r = arrondi(a * Math.pow(q, n), 9);
          return fabriquer(t.V, opts, { donnee: "de premier terme u<sub>0</sub> = " + a + " et de raison " + nombre(q), n: String(n), r: nombre(r),
              calcul: "u<sub>" + n + "</sub> = " + a + " × " + par(q) + sup(n) + " = " + a + " × " + par(puissance(q, n)) },
            { type: "nombre", reponse: r, erreurs: [a + n * q, arrondi(a * Math.pow(q, n - 1), 9)] });
        }
        const p = entier(1, 4), k = entier(1, 3), n = p + k, up = a;
        const r = arrondi(up * Math.pow(q, k), 9);
        return fabriquer(t.V, opts, { donnee: "de raison " + nombre(q) + ", avec u<sub>" + p + "</sub> = " + nombre(up), n: String(n), p: String(p), ecart: String(k), r: nombre(r),
            calcul: "u<sub>" + n + "</sub> = u<sub>" + p + "</sub> × q" + sup(n + "−" + p) + " = " + nombre(up) + " × " + par(q) + (k > 1 ? sup(k) : "") },
          { type: "nombre", reponse: r, erreurs: [Math.abs(up * Math.pow(q, n)) < 1e6 ? arrondi(up * Math.pow(q, n), 9) : null] });
      }
    },

    /* ---------- 4. Sens de variation ---------- */
    {
      id: "sg-variation",
      titre: "Sens de variation d'une suite géométrique",
      fiche: `
        <p>Pour une suite géométrique u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup> avec u<sub>0</sub> &gt; 0 :</p>
        <ul>
          <li>q &gt; 1 : croissante ;</li>
          <li>0 &lt; q &lt; 1 : décroissante ;</li>
          <li>q = 1 : constante.</li>
        </ul>
        <p>Si u<sub>0</sub> &lt; 0, c'est l'inverse. Si q &lt; 0, les termes changent de signe à chaque rang : la suite n'est <strong>ni croissante ni décroissante</strong>.</p>
        <p><strong>Stratégie</strong> : on reconnaît u<sub>0</sub> et q dans la forme u<sub>0</sub> × q<sup>n</sup>, puis on regarde q, et le signe de u<sub>0</sub>.</p>
        <div class="exemple"><strong>Exemple 1</strong> : u<sub>n</sub> = 100 × 0,8<sup>n</sup> : u<sub>0</sub> = 100 &gt; 0 et 0 &lt; q &lt; 1, la suite est décroissante.</div>
        <div class="exemple"><strong>Exemple 2</strong> : u<sub>n</sub> = −3 × 2<sup>n</sup> : q = 2 &gt; 1 mais u<sub>0</sub> = −3 &lt; 0, la suite est décroissante (−3 ; −6 ; −12…).</div>`,
      modele: {
        valeurs: {
          explicite: { role: "variante 1", liste: ["u_n = a × qⁿ, a de 1 à 10 (parfois négatif), q parmi 1,05, 1,2, 2, 3, 0,5, 0,8, 0,95, −2, −0,5, 1"] },
          raison: { role: "variante 2", liste: ["u_0 de 1 à 500, q parmi 1,05, 1,2, 2, 3, 0,5, 0,8, 0,95"] }
        },
        calculs: ["selon q et le signe de u_0"],
        trous: { donnee: "la suite", raison: "la justification", sens: "la réponse" },
        enonces: ["La suite (u<sub>n</sub>) est {donnee}. Quel est son sens de variation ?"],
        reponse: "{sens}",
        corrige: "{raison} : la suite est <strong>{sens}</strong>.",
        erreurs: [{ si: "une autre réponse", message: "{raison}." }],
        variantes: [
          { nom: "Forme explicite (sans dire géométrique)", cle: "explicite", poids: 4 },
          { nom: "Géométrique, u_0 et q donnés", cle: "raison", poids: 2 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let u0, q, donnee;
        if (v === "raison") {
          u0 = choix([1, 2, 3, 5, 10, 100, 500]); q = choix([1.05, 1.2, 2, 3, 0.5, 0.8, 0.95]);
          donnee = "géométrique de premier terme u<sub>0</sub> = " + u0 + " et de raison " + nombre(q);
        } else {
          u0 = (Math.random() < 0.3 ? -1 : 1) * entier(1, 10); q = choix([1.05, 1.2, 2, 3, 0.5, 0.8, 0.95, -2, -0.5, 1]);
          donnee = "définie par u<sub>n</sub> = " + nombre(u0) + " × " + par(q) + "<sup>n</sup>";
        }
        let sens, raison;
        if (q < 0) { sens = CHOIX_VAR_GEO[3]; raison = "u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup> avec q = " + nombre(q) + " &lt; 0 : les termes changent de signe à chaque rang"; }
        else if (q === 1) { sens = CHOIX_VAR_GEO[2]; raison = "q = 1 : tous les termes valent " + nombre(u0); }
        else {
          const monte = (q > 1) === (u0 > 0);
          sens = monte ? CHOIX_VAR_GEO[0] : CHOIX_VAR_GEO[1];
          raison = (v === "explicite" ? "u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup> avec " : "") + "q = " + nombre(q) + (q > 1 ? " &gt; 1" : ", entre 0 et 1,") + " et u<sub>0</sub> = " + nombre(u0) + (u0 > 0 ? " &gt; 0" : " &lt; 0 (ce qui inverse le sens)");
        }
        const faux = sens === CHOIX_VAR_GEO[0] ? CHOIX_VAR_GEO[1] : sens === CHOIX_VAR_GEO[1] ? CHOIX_VAR_GEO[0] : null;
        return fabriquer(t.V, opts, { donnee: donnee, sens: sens, raison: raison },
          { type: "choix", choix: CHOIX_VAR_GEO, reponse: sens, erreurs: [faux] });
      }
    },

    /* ---------- 5. Somme de termes ---------- */
    {
      id: "sg-somme",
      titre: "Somme de termes d'une suite géométrique",
      fiche: `
        <p>Pour q ≠ 1 :</p>
        <div class="formule">1 + q + q² + … + q<sup>n</sup> = ` + F("1 − q<sup>n+1</sup>", "1 − q") + `</div>
        <p>Pour des termes consécutifs d'une suite géométrique de raison q :</p>
        <div class="formule">S = premier terme × ` + F("1 − q<sup>nombre de termes</sup>", "1 − q") + `</div>
        <p><strong>Stratégie</strong> : on repère le premier terme, la raison et le nombre de termes, puis on applique la formule.</p>
        <div class="exemple"><strong>Exemple 1</strong> : 1 + 2 + 4 + … + 2<sup>5</sup> = ` + F("1 − 2<sup>6</sup>", "1 − 2") + ` = ` + F(-63, -1) + ` = 63.</div>
        <div class="exemple"><strong>Exemple 2</strong> : 3 + 6 + 12 + … + 96. On multiplie par 2 à chaque fois, et 96 = 3 × 2<sup>5</sup> : il y a 6 termes. S = 3 × ` + F("1 − 2<sup>6</sup>", "1 − 2") + ` = 3 × 63 = 189.</div>
        <p class="calcul"><strong>Compter les termes</strong> : de 1 à q<sup>n</sup>, il y a n + 1 termes.</p>`,
      modele: {
        valeurs: {
          puissances: { role: "variante 1", liste: ["q = 2 avec n de 3 à 9, ou q = 3 avec n de 2 à 5"] },
          suite: { role: "variantes 2 et 3", liste: ["premier terme de 1 à 5, q = 2 (4 à 8 termes) ou q = 3 (3 à 5 termes), ou 64 + 32 + … (q = 0,5)"] }
        },
        calculs: ["S = premier × (1 − q^nombre de termes) ÷ (1 − q)"],
        trous: { enonce: "l'énoncé", calcul: "le calcul", r: "le résultat", nb: "nombre de termes" },
        enonces: ["{enonce}"],
        reponse: "{r}",
        consigne: "Donne un nombre.",
        corrige: "{calcul} = <strong>{r}</strong>.",
        erreurs: [{ si: "exposant = nombre de termes − 1", message: "L'exposant est le nombre de termes ({nb})." }],
        variantes: [
          { nom: "1 + q + … + qⁿ", cle: "puissances", poids: 3 },
          { nom: "u_p + … + u_n (raison donnée)", cle: "suite", poids: 3 },
          { nom: "Somme avec « + … + » à reconnaître", cle: "pointilles", poids: 3 }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const somme = function (a, q, nb) { return arrondi(a * (1 - Math.pow(q, nb)) / (1 - q), 9); };
        if (v === "puissances") {
          const q = choix([2, 2, 3]), n = q === 2 ? entier(3, 9) : entier(2, 5), S = somme(1, q, n + 1);
          return fabriquer(t.V, opts, { enonce: "Calculer la somme 1 + " + q + " + " + q * q + " + … + " + q + sup(n) + ".", nb: String(n + 1), r: nombre(S),
              calcul: F("1 − " + q + sup(n + 1), "1 − " + q) + " = " + F(nombre(1 - Math.pow(q, n + 1)), nombre(1 - q)) },
            { type: "nombre", reponse: S, erreurs: [somme(1, q, n)] });
        }
        let a, q, nb;
        if (Math.random() < 0.25) { a = choix([64, 128]); q = 0.5; nb = entier(4, 7); }
        else { q = choix([2, 2, 3]); a = entier(1, 5); nb = q === 2 ? entier(4, 8) : entier(3, 5); }
        const S = somme(a, q, nb), der = arrondi(a * Math.pow(q, nb - 1), 9);
        if (v === "suite") {
          const p = entier(0, 3), c = arrondi(a / Math.pow(q, p), 9);
          if (!Number.isInteger(c)) return this.generer(opts);
          const m = p + nb - 1;
          return fabriquer(t.V, opts, { enonce: "La suite (u<sub>n</sub>) est géométrique de premier terme u<sub>0</sub> = " + nombre(c) + " et de raison " + nombre(q) + ". Calculer u<sub>" + p + "</sub> + u<sub>" + (p + 1) + "</sub> + … + u<sub>" + m + "</sub>.", nb: String(nb), r: nombre(S),
              calcul: (p ? "u<sub>" + p + "</sub> = " + nombre(c) + " × " + nombre(q) + sup(p) + " = " + nombre(a) + " ; " : "") + "il y a " + m + " − " + p + " + 1 = " + nb + " termes. S = " + nombre(a) + " × " + F("1 − " + nombre(q) + sup(nb), "1 − " + nombre(q)) },
            { type: "nombre", reponse: S, erreurs: [somme(a, q, nb - 1)] });
        }
        return fabriquer(t.V, opts, { enonce: "Calculer la somme " + [0, 1, 2].map(function (k) { return nombre(arrondi(a * Math.pow(q, k), 9)); }).join(" + ") + " + … + " + nombre(der) + ".", nb: String(nb), r: nombre(S),
            calcul: "On multiplie par " + nombre(q) + " à chaque fois : suite géométrique de raison " + nombre(q) + ". " + nombre(der) + " = " + nombre(a) + " × " + nombre(q) + sup(nb - 1) + ", donc il y a " + nb + " termes. S = " + nombre(a) + " × " + F("1 − " + nombre(q) + sup(nb), "1 − " + nombre(q)) },
          { type: "nombre", reponse: S, erreurs: [somme(a, q, nb - 1)] });
      }
    }
  ];
})();
