"use strict";

/* ============================================================
   BANQUE : ENSEMBLES (appartenance, cardinal, opérations, Venn)
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_ENSEMBLES = (function () {
  const { entier, choix, nombre, melanger } = M;
  const { tirerVariante, fabriquer } = OUTILS;

  const acc = function (liste) { return "{ " + liste.slice().sort(function (a, b) { return a - b; }).map(nombre).join(" ; ") + " }"; };
  const listeTexte = function (liste) { return liste.length ? liste.slice().sort(function (a, b) { return a - b; }).map(nombre).join(" ; ") : "∅"; };
  const VF = ["vrai", "faux"];
  // tirage de k éléments distincts parmi une liste
  const tirer = function (liste, k) { return melanger(liste.slice()).slice(0, k); };

  const CONTEXTES = [
    { E: "une classe", tous: "élèves", A: "font du football", B: "font du basket", nA: "le football", nB: "le basket" },
    { E: "un club", tous: "adhérents", A: "pratiquent la natation", B: "pratiquent le vélo", nA: "la natation", nB: "le vélo" },
    { E: "un lycée", tous: "élèves", A: "étudient l'espagnol", B: "étudient l'allemand", nA: "l'espagnol", nB: "l'allemand" },
    { E: "une entreprise", tous: "salariés", A: "viennent en voiture", B: "ont des enfants", nA: "la voiture", nB: "les enfants" }
  ];

  return [

    /* ---------- 1. Appartenance et inclusion ---------- */
    {
      id: "ens-appartenance",
      titre: "Appartenance et inclusion",
      fiche: `
        <p><strong>Appartenance</strong> : x ∈ A signifie « x est un élément de A » ; x ∉ A, « x n'est pas dans A ».</p>
        <p><strong>Inclusion</strong> : A ⊂ B signifie « tout élément de A est aussi dans B ».</p>
        <p class="exemple"><strong>Exemples</strong> avec A = {2 ; 4 ; 6} et B = {1 ; 2 ; 3 ; 4 ; 5 ; 6}<br>
          4 ∈ A (vrai) · 5 ∈ A (faux) · A ⊂ B (vrai) · B ⊂ A (faux, car 1 ∉ A)</p>
        <p class="piege"><strong>Piège</strong> : ∈ relie un <strong>élément</strong> à un ensemble, ⊂ relie deux <strong>ensembles</strong>. On écrit 4 ∈ A mais {4} ⊂ A.</p>`,
      modele: {
        valeurs: {
          ensembles: { role: "les ensembles", liste: ["3 à 6 entiers de 0 à 20, écrits en extension, ou « les entiers pairs / multiples de 3 / impairs entre 1 et 20 »"] }
        },
        calculs: ["vrai ou faux selon les éléments"],
        trous: { A: "l'ensemble A", B: "l'ensemble B", affirmation: "l'affirmation", rep: "vrai / faux", raison: "pourquoi" },
        reponse: "{rep}",
        corrige: "{raison} : l'affirmation est <strong>{rep}</strong>.",
        erreurs: [{ si: "l'inverse", message: "{raison}." }],
        variantes: [
          { nom: "x ∈ A", cle: "appartenance", niveau: "facile", poids: 2,
            enonces: ["On considère A = {A}. Vrai ou faux : {affirmation} ?"] },
          { nom: "A ⊂ B", cle: "inclusion", niveau: "facile", poids: 2,
            enonces: ["On considère A = {A} et B = {B}. Vrai ou faux : {affirmation} ?"] },
          { nom: "∈ ou ⊂ (notation)", cle: "notation", niveau: "difficile",
            enonces: ["On considère A = {A}. Vrai ou faux : {affirmation} ?"],
            astuce: "∈ s'utilise entre un élément et un ensemble, ⊂ entre deux ensembles." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const COMPR = [
          { txt: "l'ensemble des entiers pairs compris entre 1 et 20", f: function (n) { return n % 2 === 0 && n >= 1 && n <= 20; } },
          { txt: "l'ensemble des multiples de 3 compris entre 1 et 20", f: function (n) { return n % 3 === 0 && n >= 1 && n <= 20; } },
          { txt: "l'ensemble des entiers impairs compris entre 1 et 20", f: function (n) { return n % 2 === 1 && n >= 1 && n <= 20; } }
        ];
        if (v === "appartenance") {
          let Atxt, dans;
          const x = entier(0, 21);
          if (Math.random() < 0.5) { const A = tirer([...Array(21).keys()], entier(4, 6)); if (Math.random() < 0.5 && A.indexOf(x) < 0) A[0] = x; Atxt = acc(A); dans = A.indexOf(x) >= 0; }
          else { const c = choix(COMPR); Atxt = c.txt; dans = c.f(x); }
          const sym = Math.random() < 0.7 ? "∈" : "∉";
          const vrai = sym === "∈" ? dans : !dans;
          return fabriquer(t.V, opts, { A: Atxt, affirmation: x + " " + sym + " A", rep: vrai ? "vrai" : "faux",
              raison: x + (dans ? " est" : " n'est pas") + " un élément de A" }, { type: "choix", choix: VF, reponse: vrai ? "vrai" : "faux", erreurs: [vrai ? "faux" : "vrai"] });
        }
        if (v === "inclusion") {
          const B = tirer([...Array(16).keys()].map(function (k) { return k + 1; }), entier(5, 7));
          let A = tirer(B, entier(2, 3));
          const inclus = Math.random() < 0.5;
          let intrus = null;
          if (!inclus) { do { intrus = entier(1, 16); } while (B.indexOf(intrus) >= 0); A[0] = intrus; }
          const sensInverse = Math.random() < 0.25;
          if (sensInverse) {
            return fabriquer(t.V, opts, { A: acc(A), B: acc(B), affirmation: "B ⊂ A", rep: "faux",
                raison: "B contient des éléments qui ne sont pas dans A (par exemple " + B.filter(function (x) { return A.indexOf(x) < 0; })[0] + ")" },
              { type: "choix", choix: VF, reponse: "faux", erreurs: ["vrai"] });
          }
          return fabriquer(t.V, opts, { A: acc(A), B: acc(B), affirmation: "A ⊂ B", rep: inclus ? "vrai" : "faux",
              raison: inclus ? "Chaque élément de A est aussi dans B" : intrus + " est dans A mais pas dans B" },
            { type: "choix", choix: VF, reponse: inclus ? "vrai" : "faux", erreurs: [inclus ? "faux" : "vrai"] });
        }
        const A = tirer([...Array(16).keys()].map(function (k) { return k + 1; }), 5), x = A[0];
        const cas = choix(["elt-inclus", "ens-appartient", "ens-inclus", "elt-appartient"]);
        const aff = cas === "elt-inclus" ? x + " ⊂ A" : cas === "ens-appartient" ? "{ " + x + " } ∈ A" : cas === "ens-inclus" ? "{ " + x + " } ⊂ A" : x + " ∈ A";
        const vrai = cas === "ens-inclus" || cas === "elt-appartient";
        const raison = cas === "elt-inclus" ? x + " est un élément, pas un ensemble : on écrit " + x + " ∈ A"
          : cas === "ens-appartient" ? "{ " + x + " } est un ensemble, pas un élément : on écrit { " + x + " } ⊂ A"
          : cas === "ens-inclus" ? "{ " + x + " } est un ensemble dont l'unique élément est dans A" : x + " est un élément de A";
        return fabriquer(t.V, opts, { A: acc(A), affirmation: aff, rep: vrai ? "vrai" : "faux", raison: raison },
          { type: "choix", choix: VF, reponse: vrai ? "vrai" : "faux", erreurs: [vrai ? "faux" : "vrai"] });
      }
    },

    /* ---------- 2. Nombre d'entiers entre m et n ---------- */
    {
      id: "ens-cardinal-entiers",
      titre: "Compter les entiers entre deux nombres",
      fiche: `
        <p>Le nombre d'entiers de m à n (m et n compris) est :</p>
        <div class="formule">n − m + 1</div>
        <p class="exemple"><strong>Exemples</strong><br>
          De 5 à 12 : 12 − 5 + 1 = 8 entiers (5, 6, 7, 8, 9, 10, 11, 12).<br>
          De −3 à 4 : 4 − (−3) + 1 = 8 entiers.<br>
          <strong>Strictement</strong> entre 5 et 12 : on enlève les deux bornes, 8 − 2 = 6.</p>
        <p class="piege"><strong>Piège</strong> : n − m compte les « pas », pas les entiers : il manque 1.</p>`,
      modele: {
        valeurs: {
          bornes: { role: "m et n", liste: ["variante 1 : m de 1 à 50, n = m + 5 à 80", "variante 2 : m de −20 à −1, n de 1 à 30", "variante 3 : bornes exclues"] }
        },
        calculs: ["n − m + 1 (ou n − m − 1 si les bornes sont exclues)"],
        trous: { m: "m", n: "n", calcul: "le calcul", r: "le résultat", mRel: "m entre parenthèses s'il est négatif" },
        reponse: "{r}",
        corrige: "{calcul} = <strong>{r}</strong>.",
        erreurs: [{ si: "n − m", message: "n − m compte les écarts : il faut ajouter 1 pour compter les entiers." },
                  { si: "n − m + 1 quand les bornes sont exclues", message: "Les bornes ne sont pas comprises : on les enlève." }],
        variantes: [
          { nom: "Entiers de m à n", cle: "positifs", niveau: "facile", poids: 2,
            enonces: ["Combien y a-t-il d'entiers de {m} à {n} ({m} et {n} compris) ?", "Quel est le cardinal de l'ensemble des entiers k tels que {m} ≤ k ≤ {n} ?"] },
          { nom: "Avec des négatifs", cle: "negatifs", niveau: "difficile",
            enonces: ["Combien y a-t-il d'entiers relatifs de {m} à {n} ({m} et {n} compris) ?"] },
          { nom: "Bornes exclues", cle: "exclues", niveau: "difficile",
            enonces: ["Combien y a-t-il d'entiers strictement compris entre {m} et {n} ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let m, n;
        if (v === "negatifs") { m = -entier(1, 20); n = entier(1, 30); } else { m = entier(1, 50); n = m + entier(5, 80); }
        const ex = v === "exclues", r = ex ? n - m - 1 : n - m + 1;
        const calcul = ex ? n + " − " + (m < 0 ? "(" + nombre(m) + ")" : m) + " + 1 − 2" : n + " − " + (m < 0 ? "(" + nombre(m) + ")" : m) + " + 1";
        return fabriquer(t.V, opts, { m: nombre(m), n: nombre(n), r: nombre(r), calcul: calcul },
          { type: "nombre", reponse: r, erreurs: [n - m, ex ? n - m + 1 : null] });
      }
    },

    /* ---------- 3. Union, intersection, complémentaire ---------- */
    {
      id: "ens-operations",
      titre: "Union, intersection, complémentaire",
      fiche: `
        <p>Pour deux parties A et B d'un ensemble E :</p>
        <p class="exemple">· A ∩ B (« A inter B ») : les éléments qui sont dans A <strong>et</strong> dans B ;<br>
          · A ∪ B (« A union B ») : les éléments qui sont dans A <strong>ou</strong> dans B (ou les deux) ;<br>
          · Ā (complémentaire de A dans E) : les éléments de E qui ne sont <strong>pas</strong> dans A.</p>
        <p class="exemple"><strong>Exemple</strong> : E = {1 ; … ; 8}, A = {1 ; 2 ; 3 ; 4}, B = {3 ; 4 ; 5}<br>
          A ∩ B = {3 ; 4} · A ∪ B = {1 ; 2 ; 3 ; 4 ; 5} · Ā = {5 ; 6 ; 7 ; 8}</p>
        <p class="calcul"><strong>Au clavier</strong><br>
          Écris les éléments séparés par « ; ». Si l'ensemble est vide, touche ∅.</p>
        <p class="piege"><strong>Piège</strong> : dans A ∪ B, un élément commun ne s'écrit qu'une fois.</p>`,
      modele: {
        valeurs: {
          E: { role: "l'ensemble E", liste: ["les entiers de 1 à n, n de 8 à 12"] },
          AB: { role: "A et B", liste: ["3 à 5 éléments chacun ; A ∩ B a 0 à 2 éléments"] }
        },
        calculs: ["les éléments de l'ensemble demandé"],
        trous: { E: "E", A: "A", B: "B", op: "l'opération demandée", sol: "les éléments", explic: "la règle" },
        enonces: ["Dans E = {E}, on considère A = {A} et B = {B}. Donner les éléments de {op}."],
        reponse: "{sol}",
        consigne: "Écris les éléments séparés par « ; » (touche ∅ si l'ensemble est vide).",
        corrige: "{explic} : {op} = <strong>{solAcc}</strong>.",
        variantes: [
          { nom: "A ∩ B", cle: "inter", niveau: "facile",
            erreurs: [{ si: "A ∪ B", message: "C'est l'union. L'intersection ne garde que les éléments communs à A et B." }] },
          { nom: "A ∪ B", cle: "union", niveau: "facile",
            erreurs: [{ si: "A ∩ B", message: "C'est l'intersection. L'union réunit tous les éléments de A et de B." }] },
          { nom: "Ā", cle: "comp", niveau: "facile",
            erreurs: [{ si: "A", message: "Ā contient les éléments de E qui ne sont PAS dans A." }] },
          { nom: "Complémentaire d'une union ou d'une intersection", cle: "mixte", niveau: "difficile",
            erreurs: [{ si: "l'autre", message: "Calcule d'abord l'ensemble entre parenthèses, puis prends son complémentaire dans E." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const n = entier(8, 12), E = [...Array(n).keys()].map(function (k) { return k + 1; });
        const communs = tirer(E, entier(v === "inter" ? 0 : 1, 2));
        const reste = E.filter(function (x) { return communs.indexOf(x) < 0; });
        const seulsA = tirer(reste, entier(2, 3));
        const seulsB = tirer(reste.filter(function (x) { return seulsA.indexOf(x) < 0; }), entier(1, 3));
        const A = seulsA.concat(communs), B = seulsB.concat(communs);
        const union = A.concat(seulsB), inter = communs;
        const comp = function (X) { return E.filter(function (x) { return X.indexOf(x) < 0; }); };
        let op, sol, explic, err;
        if (v === "inter") { op = "A ∩ B"; sol = inter; explic = "On garde les éléments communs à A et B"; err = union; }
        else if (v === "union") { op = "A ∪ B"; sol = union; explic = "On réunit les éléments de A et de B, sans répéter les éléments communs"; err = inter; }
        else if (v === "comp") { op = "Ā"; sol = comp(A); explic = "On garde les éléments de E qui ne sont pas dans A"; err = A; }
        else if (Math.random() < 0.5) { op = "le complémentaire de A ∪ B"; sol = comp(union); explic = "A ∪ B = " + acc(union) + " ; on garde les éléments de E qui n'y sont pas"; err = comp(inter); }
        else { op = "le complémentaire de A ∩ B"; sol = comp(inter); explic = "A ∩ B = " + (inter.length ? acc(inter) : "∅") + " ; on garde les éléments de E qui n'y sont pas"; err = comp(union); }
        return fabriquer(t.V, opts, { E: "{ 1 ; 2 ; … ; " + n + " }", A: acc(A), B: acc(B), op: op, sol: listeTexte(sol), solAcc: sol.length ? acc(sol) : "∅", explic: explic },
          { type: "solutions", touches: ["∅"], reponse: sol, erreurs: [err] });
      }
    },

    /* ---------- 4. Cardinal du complémentaire ---------- */
    {
      id: "ens-complementaire",
      titre: "Cardinal du complémentaire",
      fiche: `
        <p>Si A est une partie de E :</p>
        <div class="formule">card(Ā) = card(E) − card(A)</div>
        <p class="exemple"><strong>Exemple</strong> : une classe de 32 élèves, dont 12 sont externes. Le nombre d'élèves non externes est 32 − 12 = 20.</p>
        <p class="piege"><strong>Piège</strong> : card(Ā) n'est pas « l'opposé » de card(A) : c'est ce qui reste dans E.</p>`,
      modele: {
        valeurs: {
          effectifs: { role: "effectifs", liste: ["card(E) de 20 à 40 (classe) ou de 100 à 900 (lycée)", "card(A) entre 20 % et 80 % de card(E)"] }
        },
        calculs: ["card(Ā) = card(E) − card(A)"],
        trous: { E: "l'ensemble E", nE: "card(E)", nA: "card(A)", nAbar: "card(Ā)", A: "la propriété de A", r: "le résultat", calcul: "le calcul" },
        reponse: "{r}",
        corrige: "{calcul} = <strong>{r}</strong>.",
        erreurs: [{ si: "card(E) + card(A)", message: "On enlève les éléments de A : c'est une soustraction." }],
        variantes: [
          { nom: "Calculer card(Ā)", cle: "comp", niveau: "facile",
            enonces: ["Dans {E} de {nE} {tous}, l'ensemble A de ceux qui {A} compte {nA} éléments. Quel est le cardinal de Ā ?"] },
          { nom: "Retrouver card(A)", cle: "inverse", niveau: "difficile",
            enonces: ["Dans {E} de {nE} {tous}, on note A l'ensemble de ceux qui {A}. On sait que card(Ā) = {nAbar}. Quel est le cardinal de A ?"] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const c = choix(CONTEXTES), grand = c.E === "un lycée" || c.E === "une entreprise";
        const nE = grand ? entier(10, 90) * 10 : entier(20, 40), nA = Math.round(nE * entier(20, 80) / 100), nAbar = nE - nA;
        const vals = { E: c.E, tous: c.tous, nE: nombre(nE), nA: nombre(nA), nAbar: nombre(nAbar), A: c.A };
        if (v === "comp") return fabriquer(t.V, opts, Object.assign(vals, { r: nombre(nAbar), calcul: "card(Ā) = card(E) − card(A) = " + nombre(nE) + " − " + nombre(nA) }),
          { type: "nombre", reponse: nAbar, erreurs: [nE + nA] });
        return fabriquer(t.V, opts, Object.assign(vals, { r: nombre(nA), calcul: "card(A) = card(E) − card(Ā) = " + nombre(nE) + " − " + nombre(nAbar) }),
          { type: "nombre", reponse: nA, erreurs: [nE + nAbar] });
      }
    },

    /* ---------- 5. Formule de Poincaré ---------- */
    {
      id: "ens-poincare",
      titre: "Cardinal d'une union (formule de Poincaré)",
      fiche: `
        <div class="formule">card(A ∪ B) = card(A) + card(B) − card(A ∩ B)</div>
        <p>On enlève card(A ∩ B) car les éléments communs ont été comptés deux fois.</p>
        <p class="exemple"><strong>Exemple</strong> : 15 élèves font du foot, 10 du basket, 4 font les deux.<br>
          Nombre d'élèves qui font au moins l'un des deux : 15 + 10 − 4 = 21.</p>
        <p class="calcul"><strong>Dans l'autre sens</strong><br>
          card(A ∩ B) = card(A) + card(B) − card(A ∪ B).</p>
        <p class="piege"><strong>Piège</strong> : « au moins l'un des deux » = A ∪ B ; « les deux » = A ∩ B.</p>`,
      modele: {
        valeurs: {
          effectifs: { role: "effectifs", liste: ["card(A) de 8 à 25, card(B) de 6 à 20, card(A ∩ B) de 1 à 6 (et plus petit que les deux)"] }
        },
        calculs: ["card(A ∪ B) = card(A) + card(B) − card(A ∩ B)"],
        trous: { c: "le contexte", a: "card(A)", b: "card(B)", ab: "card(A ∩ B)", u: "card(A ∪ B)", r: "le résultat", calcul: "le calcul" },
        reponse: "{r}",
        corrige: "{calcul} = <strong>{r}</strong>.",
        variantes: [
          { nom: "Calculer card(A ∪ B)", cle: "union", niveau: "facile", poids: 2,
            enonces: ["Dans {E}, {a} {tous} {A}, {b} {B} et {ab} sont dans les deux cas. Combien de {tous} sont dans au moins un des deux cas ?"],
            erreurs: [{ si: "card(A) + card(B)", message: "Les {ab} qui font les deux ont été comptés deux fois : il faut les enlever une fois." }] },
          { nom: "Calculer card(A ∩ B)", cle: "inter", niveau: "difficile",
            enonces: ["Dans {E}, {a} {tous} {A}, {b} {B}, et {u} sont dans au moins un des deux cas. Combien sont dans les deux cas ?"],
            erreurs: [{ si: "card(A ∪ B) − card(A) − card(B) (signe)", message: "card(A ∩ B) = card(A) + card(B) − card(A ∪ B)." }] },
          { nom: "Calculer card(B)", cle: "manquant", niveau: "difficile",
            enonces: ["Dans {E}, {a} {tous} {A}, {ab} sont dans les deux cas, et {u} sont dans au moins un des deux cas. Combien {B} ?"],
            erreurs: [{ si: "card(A ∪ B) − card(A)", message: "Il ne faut pas oublier les {ab} communs : card(B) = card(A ∪ B) − card(A) + card(A ∩ B)." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const c = choix(CONTEXTES);
        const a = entier(8, 25), b = entier(6, 20), ab = entier(1, Math.min(6, a - 1, b - 1)), u = a + b - ab;
        const vals = { E: c.E, tous: c.tous, A: c.A, B: c.B, a: String(a), b: String(b), ab: String(ab), u: String(u) };
        if (v === "union") return fabriquer(t.V, opts, Object.assign(vals, { r: String(u), calcul: "card(A ∪ B) = " + a + " + " + b + " − " + ab }),
          { type: "nombre", reponse: u, erreurs: [a + b] });
        if (v === "inter") return fabriquer(t.V, opts, Object.assign(vals, { r: String(ab), calcul: "card(A ∩ B) = card(A) + card(B) − card(A ∪ B) = " + a + " + " + b + " − " + u }),
          { type: "nombre", reponse: ab, erreurs: [u - a - b] });
        return fabriquer(t.V, opts, Object.assign(vals, { r: String(b), calcul: "card(B) = card(A ∪ B) − card(A) + card(A ∩ B) = " + u + " − " + a + " + " + ab }),
          { type: "nombre", reponse: b, erreurs: [u - a] });
      }
    },

    /* ---------- 6. Diagramme de Venn ---------- */
    {
      id: "ens-venn",
      titre: "Lire un diagramme de Venn",
      fiche: `
        <p>Dans un diagramme de Venn, chaque zone contient le nombre d'éléments qui s'y trouvent :</p>
        <p class="exemple">· la partie commune des deux cercles : A ∩ B ;<br>
          · un cercle entier : A (les deux zones du cercle) ;<br>
          · les deux cercles ensemble : A ∪ B (trois zones) ;<br>
          · tout ce qui est hors du cercle A : Ā.</p>
        <p class="exemple"><strong>Exemple</strong> : zones 7 (A seul), 3 (commune), 5 (B seul), 9 (dehors)<br>
          card(A) = 7 + 3 = 10 · card(A ∪ B) = 7 + 3 + 5 = 15 · card(Ā) = 5 + 9 = 14</p>
        <p class="piege"><strong>Piège</strong> : le nombre écrit dans « A seul » n'est pas card(A) : il faut ajouter la zone commune.</p>`,
      modele: {
        valeurs: {
          zones: { role: "les quatre zones", liste: ["A seul de 3 à 15, commune de 1 à 8, B seul de 3 à 15, dehors de 2 à 12"] }
        },
        calculs: ["somme des zones concernées"],
        trous: { op: "l'ensemble demandé", r: "le cardinal", calcul: "les zones additionnées" },
        enonces: ["Le diagramme ci-dessous donne le nombre d'éléments de chaque zone. Quel est le cardinal de {op} ?"],
        reponse: "{r}",
        corrige: "On additionne les zones de {op} : {calcul} = <strong>{r}</strong>.",
        erreurs: [{ si: "une seule zone (oubli de la zone commune)", message: "N'oublie pas la zone commune aux deux cercles." },
                  { si: "le mauvais ensemble", message: "Relis le symbole : ∩ = la zone commune, ∪ = les deux cercles en entier, Ā = hors de A." }],
        variantes: [
          { nom: "card(A) ou card(B)", cle: "A", niveau: "facile" },
          { nom: "card(A ∩ B) ou card(A ∪ B)", cle: "operations", niveau: "facile" },
          { nom: "Complémentaires", cle: "comp", niveau: "difficile" },
          { nom: "card(E)", cle: "E", niveau: "facile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const a = entier(3, 15), ab = entier(1, 8), b = entier(3, 15), h = entier(2, 12);
        const venn = { a: a, ab: ab, b: b, hors: h };
        let op, r, calcul, e1 = null, e2 = null;
        if (v === "A") {
          if (Math.random() < 0.5) { op = "A"; r = a + ab; calcul = a + " + " + ab; e1 = a; e2 = b + ab; }
          else { op = "B"; r = b + ab; calcul = b + " + " + ab; e1 = b; e2 = a + ab; }
        } else if (v === "operations") {
          if (Math.random() < 0.5) { op = "A ∩ B"; r = ab; calcul = String(ab); e2 = a + ab + b; }
          else { op = "A ∪ B"; r = a + ab + b; calcul = a + " + " + ab + " + " + b; e1 = a + b; e2 = ab; }
        } else if (v === "comp") {
          const k = choix(["Abar", "Bbar", "AuBbar", "AnBbar"]);
          if (k === "Abar") { op = "Ā"; r = b + h; calcul = b + " + " + h; e2 = a + ab; }
          else if (k === "Bbar") { op = "B̄"; r = a + h; calcul = a + " + " + h; e2 = b + ab; }
          else if (k === "AuBbar") { op = "le complémentaire de A ∪ B"; r = h; calcul = String(h); e2 = a + ab + b; }
          else { op = "le complémentaire de A ∩ B"; r = a + b + h; calcul = a + " + " + b + " + " + h; e2 = ab; }
        } else { op = "E"; r = a + ab + b + h; calcul = a + " + " + ab + " + " + b + " + " + h; e1 = a + ab + b; }
        return fabriquer(t.V, opts, { op: op, r: String(r), calcul: calcul }, { venn: venn, type: "nombre", reponse: r, erreurs: [e1, e2] });
      }
    }
  ];
})();
