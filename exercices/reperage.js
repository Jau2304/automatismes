"use strict";

/* ============================================================
   BANQUE : REPÉRAGE DANS LE PLAN (repère orthonormé)
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_REPERAGE = (function () {
  const { entier, choix, nombre, melanger } = M;
  const { tirerVariante, fabriquer, F, nz } = OUTILS;

  const pt = function (nom, p) { return nom + "(" + nombre(p[0]) + " ; " + nombre(p[1]) + ")"; };
  const co = function (p) { return "(" + nombre(p[0]) + " ; " + nombre(p[1]) + ")"; };
  const R = function (n) { return n < 0 ? "(" + nombre(n) + ")" : nombre(n); };
  const d2 = function (P, Q) { return Math.pow(Q[0] - P[0], 2) + Math.pow(Q[1] - P[1], 2); };
  const detailD2 = function (n1, P, n2, Q) {
    return n1 + n2 + "² = (" + nombre(Q[0]) + " − " + R(P[0]) + ")² + (" + nombre(Q[1]) + " − " + R(P[1]) + ")² = " + nombre(Q[0] - P[0]) + "² + " + R(Q[1] - P[1]) + "² = " + d2(P, Q);
  };
  // √n simplifié en k√m
  const racine = function (n) { let k = 1, m = n; for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; } return [k, m]; };
  const ecrRacine = function (n) { const r = racine(n); return r[1] === 1 ? String(r[0]) : (r[0] === 1 ? "" : r[0]) + "√" + r[1]; };
  const exact = function (val, avecRacine) {
    return { type: "expression", lettres: [], forme: "racine", touches: ["√"], avecRacine: avecRacine, reponseFonction: function () { return val; } };
  };

  return [

    /* ---------- 1. Lire des coordonnées ---------- */
    {
      id: "rep-coordonnees",
      titre: "Lire les coordonnées d'un point",
      fiche: `
        <p>Les coordonnées d'un point s'écrivent (x ; y) :</p>
        <p class="exemple">· x, l'<strong>abscisse</strong>, se lit sur l'axe horizontal ;<br>
          · y, l'<strong>ordonnée</strong>, se lit sur l'axe vertical.</p>
        <p class="exemple"><strong>Exemple</strong> : un point situé 3 carreaux à droite de l'origine et 2 carreaux en dessous a pour coordonnées (3 ; −2).</p>
        <p class="calcul"><strong>Au clavier</strong><br>
          (3;−2) : parenthèses, puis « ; » entre les deux nombres.</p>
        <p class="piege"><strong>Piège</strong> : on écrit toujours l'abscisse en premier.</p>`,
      modele: {
        valeurs: {
          points: { role: "les points A, B, C", liste: ["coordonnées entières de −4 à 4 (variante 1)", "coordonnées à 0,5 près (variante 2)"] }
        },
        calculs: ["lecture"],
        trous: { nom: "le point demandé", sol: "ses coordonnées" },
        enonces: ["Lire les coordonnées du point {nom} dans le repère ci-dessous."],
        reponse: "{sol}",
        consigne: "Écris (x ; y).",
        corrige: "On lit l'abscisse sur l'axe horizontal, puis l'ordonnée sur l'axe vertical : {nom}<strong>{sol}</strong>.",
        erreurs: [],
        variantes: [
          { nom: "Coordonnées entières", cle: "entiers", niveau: "facile", poids: 2 },
          { nom: "Coordonnées à 0,5 près", cle: "demis", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const pas = v === "demis" ? 0.5 : 1;
        const pts = [];
        while (pts.length < 3) {
          const p = [entier(-8, 8) * pas / (pas === 1 ? 2 : 1), entier(-8, 8) * pas / (pas === 1 ? 2 : 1)].map(function (x) { return pas === 1 ? Math.round(x) : x; });
          if (Math.abs(p[0]) > 4.5 || Math.abs(p[1]) > 4.5 || (p[0] === 0 && p[1] === 0) || p[0] === p[1]) continue;
          if (v === "demis" && pts.length === 0 && Number.isInteger(p[0]) && Number.isInteger(p[1])) continue;
          if (pts.some(function (q) { return q[0] === p[0] && q[1] === p[1]; })) continue;
          pts.push(p);
        }
        const noms = ["A", "B", "C"], i = v === "demis" ? 0 : entier(0, 2);
        const g = { x: [-5, 5], y: [-5, 5], points: pts.map(function (p, k) { return [p[0], p[1], noms[k]]; }) };
        return fabriquer(t.V, opts, { nom: noms[i], sol: co(pts[i]) }, { graphique: g, type: "couple", reponse: pts[i], erreurs: [] });
      }
    },

    /* ---------- 2. Milieu ---------- */
    {
      id: "rep-milieu",
      titre: "Coordonnées du milieu d'un segment",
      fiche: `
        <p>Le milieu I du segment [AB] a pour coordonnées :</p>
        <div class="formule">x<sub>I</sub> = <span class="frac"><span>x<sub>A</sub> + x<sub>B</sub></span><span>2</span></span> &nbsp; et &nbsp; y<sub>I</sub> = <span class="frac"><span>y<sub>A</sub> + y<sub>B</sub></span><span>2</span></span></div>
        <p class="exemple"><strong>Exemple</strong> : A(−1 ; 4) et B(5 ; 1) : I(<span class="frac"><span>−1 + 5</span><span>2</span></span> ; <span class="frac"><span>4 + 1</span><span>2</span></span>) = I(2 ; 2,5)</p>
        <p class="calcul"><strong>Symétrique</strong><br>
          Si I est le milieu de [AB], alors x<sub>B</sub> = 2x<sub>I</sub> − x<sub>A</sub> et y<sub>B</sub> = 2y<sub>I</sub> − y<sub>A</sub>.</p>
        <p class="piege"><strong>Piège</strong> : c'est une somme divisée par 2, pas une différence.</p>`,
      modele: {
        valeurs: {
          points: { role: "A et B", liste: ["coordonnées entières de −9 à 9", "variante 1 : sommes paires (milieu à coordonnées entières)", "variante 3 : on donne A et le milieu I, on cherche B"] }
        },
        calculs: ["moyenne des abscisses et des ordonnées"],
        trous: { A: "le point A", B: "le point B", I: "le milieu", calcul: "le calcul", sol: "les coordonnées cherchées" },
        reponse: "{sol}",
        consigne: "Écris (x ; y).",
        variantes: [
          { nom: "Milieu à coordonnées entières", cle: "entier", niveau: "facile", poids: 2,
            enonces: ["Soit {A} et {B}. Calculer les coordonnées du milieu I de [AB]."],
            corrige: "{calcul}, donc I<strong>{sol}</strong>.",
            erreurs: [{ si: "demi-différence au lieu de demi-somme", message: "Le milieu se calcule avec la somme des coordonnées, divisée par 2." }] },
          { nom: "Milieu à coordonnées décimales", cle: "decimal", niveau: "difficile",
            enonces: ["Soit {A} et {B}. Calculer les coordonnées du milieu I de [AB]."],
            corrige: "{calcul}, donc I<strong>{sol}</strong>.",
            erreurs: [{ si: "demi-différence au lieu de demi-somme", message: "Le milieu se calcule avec la somme des coordonnées, divisée par 2." }] },
          { nom: "Retrouver une extrémité", cle: "symetrique", niveau: "difficile",
            enonces: ["Soit {A} et {I}. I est le milieu de [AB] : calculer les coordonnées de B."],
            corrige: "x<sub>B</sub> = 2x<sub>I</sub> − x<sub>A</sub> et y<sub>B</sub> = 2y<sub>I</sub> − y<sub>A</sub> : {calcul}, donc B<strong>{sol}</strong>.",
            erreurs: [{ si: "milieu de [AI] calculé", message: "I est le milieu de [AB] : B est « de l'autre côté » de I, x<sub>B</sub> = 2x<sub>I</sub> − x<sub>A</sub>." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let A, B;
        do { A = [entier(-9, 9), entier(-9, 9)]; B = [entier(-9, 9), entier(-9, 9)]; }
        while ((A[0] === B[0] && A[1] === B[1]) || (v === "entier" && ((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2)) || (v === "decimal" && !((A[0] + B[0]) % 2 || (A[1] + B[1]) % 2)));
        const I = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        if (v === "symetrique") {
          return fabriquer(t.V, opts, { A: pt("A", A), I: pt("I", I), sol: co(B),
              calcul: "x<sub>B</sub> = 2 × " + R(I[0]) + " − " + R(A[0]) + " = " + nombre(B[0]) + " et y<sub>B</sub> = 2 × " + R(I[1]) + " − " + R(A[1]) + " = " + nombre(B[1]) },
            { type: "couple", reponse: B, erreurs: [[(A[0] + I[0]) / 2, (A[1] + I[1]) / 2]] });
        }
        return fabriquer(t.V, opts, { A: pt("A", A), B: pt("B", B), sol: co(I),
            calcul: "x<sub>I</sub> = " + F(nombre(A[0]) + " + " + R(B[0]), 2) + " = " + nombre(I[0]) + " et y<sub>I</sub> = " + F(nombre(A[1]) + " + " + R(B[1]), 2) + " = " + nombre(I[1]) },
          { type: "couple", reponse: I, erreurs: [[(B[0] - A[0]) / 2, (B[1] - A[1]) / 2]] });
      }
    },

    /* ---------- 3. Distance ---------- */
    {
      id: "rep-distance",
      titre: "Distance entre deux points",
      fiche: `
        <p>Dans un repère orthonormé :</p>
        <div class="formule">AB = √((x<sub>B</sub> − x<sub>A</sub>)² + (y<sub>B</sub> − y<sub>A</sub>)²)</div>
        <p class="exemple"><strong>Exemple</strong> : A(1 ; 2) et B(4 ; 6) : AB = √(3² + 4²) = √25 = 5<br>
          A(−1 ; 0) et B(3 ; 2) : AB = √(4² + 2²) = √20 = 2√5</p>
        <p class="calcul"><strong>Astuce</strong><br>
          On calcule souvent AB² d'abord (sans racine), puis on prend la racine à la fin.</p>
        <p class="piege"><strong>Piège</strong> : √(16 + 4) n'est pas 4 + 2.</p>`,
      modele: {
        valeurs: {
          points: { role: "A et B", liste: ["coordonnées entières de −6 à 6", "variante 1 : AB² seulement", "variante 2 : écarts (3 ; 4), (6 ; 8), (5 ; 12)… : AB entier", "variante 3 : AB = k√m à simplifier"] }
        },
        calculs: ["AB² = Δx² + Δy², puis racine simplifiée"],
        trous: { A: "A", B: "B", detail: "le calcul de AB²", ab2: "AB²", r: "le résultat" },
        reponse: "{r}",
        variantes: [
          { nom: "Calculer AB²", cle: "carre", niveau: "facile",
            enonces: ["Soit {A} et {B}. Calculer AB²."],
            corrige: "{detail} : AB² = <strong>{r}</strong>.",
            erreurs: [{ si: "carrés oubliés", message: "Il faut élever chaque écart au carré." }] },
          { nom: "AB entier", cle: "entier", niveau: "facile", poids: 2,
            enonces: ["Soit {A} et {B}. Calculer la distance AB."],
            corrige: "{detail}, donc AB = √{ab2} = <strong>{r}</strong>.",
            erreurs: [{ si: "AB² au lieu de AB", message: "C'est AB². Il reste à prendre la racine carrée." }] },
          { nom: "AB = k√m", cle: "racine", niveau: "difficile", poids: 2,
            enonces: ["Soit {A} et {B}. Calculer la distance AB (valeur exacte simplifiée)."],
            consigne: "Utilise la touche √.",
            corrige: "{detail}, donc AB = √{ab2} = <strong>{r}</strong>.",
            erreurs: [{ si: "AB² au lieu de AB", message: "C'est AB². Il reste à prendre la racine carrée." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        let dx, dy;
        if (v === "entier") { const c = choix([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [0, 5], [6, 0]]); dx = c[0] * choix([1, -1]); dy = c[1] * choix([1, -1]); }
        else { do { dx = entier(-6, 6); dy = entier(-6, 6); } while (dx === 0 || dy === 0 || (v === "racine" && racine(dx * dx + dy * dy)[1] === 1)); }
        const A = [entier(-6, 6), entier(-6, 6)], B = [A[0] + dx, A[1] + dy], s = dx * dx + dy * dy;
        const base = { A: pt("A", A), B: pt("B", B), detail: detailD2("A", A, "B", B), ab2: String(s) };
        if (v === "carre") return fabriquer(t.V, opts, Object.assign(base, { r: String(s) }), { type: "nombre", reponse: s, erreurs: [Math.abs(dx) + Math.abs(dy)] });
        const val = Math.sqrt(s), ir = racine(s)[1] !== 1;
        const d = exact(val, ir);
        d.erreurs = [function () { return s; }];
        return fabriquer(t.V, opts, Object.assign(base, { r: ecrRacine(s) }), d);
      }
    },

    /* ---------- 4. Nature d'un triangle ---------- */
    {
      id: "rep-triangle",
      titre: "Nature d'un triangle",
      fiche: `
        <p>On calcule les <strong>carrés des longueurs</strong> AB², AC², BC² (sans racine) :</p>
        <p class="exemple">· deux longueurs égales : triangle <strong>isocèle</strong> ;<br>
          · trois longueurs égales : <strong>équilatéral</strong> ;<br>
          · le plus grand carré est la somme des deux autres (Pythagore) : <strong>rectangle</strong> ;<br>
          · les deux à la fois : <strong>isocèle rectangle</strong>.</p>
        <p class="exemple"><strong>Exemple</strong> : A(0 ; 0), B(4 ; 0), C(0 ; 4) : AB² = 16, AC² = 16, BC² = 32 = 16 + 16 → isocèle rectangle en A.</p>
        <p class="piege"><strong>Piège</strong> : pour Pythagore, le plus grand carré doit être celui du côté opposé à l'angle droit.</p>`,
      modele: {
        valeurs: {
          triangles: { role: "les triangles", liste: ["construits à partir d'un sommet et de deux côtés (perpendiculaires ou non, de même longueur ou non), coordonnées de −6 à 6"] }
        },
        calculs: ["AB², AC², BC² puis comparaison"],
        trous: { A: "A", B: "B", C: "C", carres: "les trois carrés", rep: "la nature", raison: "la conclusion" },
        enonces: ["Soit {A}, {B} et {C}. Quelle est la nature du triangle ABC ?"],
        reponse: "{rep}",
        corrige: "{carres}. {raison} : ABC est <strong>{rep}</strong>.",
        erreurs: [{ si: "une autre nature", message: "Compare les trois carrés : {raison}." }],
        variantes: [
          { nom: "Isocèle ou rectangle", cle: "simple", niveau: "facile", poids: 2 },
          { nom: "Isocèle rectangle ou quelconque", cle: "complet", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const CH = ["isocèle", "rectangle", "isocèle rectangle", "quelconque"];
        const cible = v === "simple" ? choix(["isocèle", "rectangle"]) : choix(["isocèle rectangle", "quelconque", "isocèle", "rectangle"]);
        for (let essai = 0; essai < 400; essai++) {
          const A = [entier(-3, 3), entier(-3, 3)];
          let u = [nz(-4, 4), entier(-4, 4)], w;
          if (cible === "isocèle rectangle") w = [-u[1], u[0]];
          else if (cible === "rectangle") { const k = choix([2, 3]); w = [-u[1] * k, u[0] * k]; if (Math.random() < 0.5) w = [-u[1], u[0]], u = [u[0] * k, u[1] * k]; }
          else if (cible === "isocèle") { w = choix([[u[1], u[0]], [-u[0], u[1]], [u[0], -u[1]]]); }
          else w = [entier(-4, 4), entier(-4, 4)];
          const B = [A[0] + u[0], A[1] + u[1]], C = [A[0] + w[0], A[1] + w[1]];
          if ([B, C].some(function (p) { return Math.abs(p[0]) > 7 || Math.abs(p[1]) > 7; })) continue;
          const ab = d2(A, B), ac = d2(A, C), bc = d2(B, C);
          if (!ab || !ac || !bc) continue;
          if ((B[0] - A[0]) * (C[1] - A[1]) === (B[1] - A[1]) * (C[0] - A[0])) continue;   // alignés
          const l = [ab, ac, bc].sort(function (x, y) { return x - y; });
          const iso = ab === ac || ab === bc || ac === bc, rect = l[2] === l[0] + l[1];
          const nature = iso && rect ? "isocèle rectangle" : iso ? "isocèle" : rect ? "rectangle" : "quelconque";
          if (nature !== cible || l[0] === l[2]) continue;
          // sommets mélangés pour que l'angle droit ne soit pas toujours en A
          const ordre = melanger([A, B, C]);
          const [P, Q, S] = ordre;
          const pq = d2(P, Q), ps = d2(P, S), qs = d2(Q, S);
          const raison = [iso ? "deux carrés sont égaux" : "", rect ? "le plus grand carré est la somme des deux autres" : "", !iso && !rect ? "aucun carré n'est égal à un autre, et le plus grand n'est pas la somme des deux autres" : ""].filter(Boolean).join(" et ");
          return fabriquer(t.V, opts, { A: pt("A", P), B: pt("B", Q), C: pt("C", S),
              carres: "AB² = " + pq + ", AC² = " + ps + ", BC² = " + qs, rep: nature, raison: raison.charAt(0).toUpperCase() + raison.slice(1) },
            { type: "choix", choix: CH, reponse: nature, erreurs: [nature === "isocèle rectangle" ? "isocèle" : nature === "rectangle" ? "quelconque" : nature === "isocèle" ? "quelconque" : "rectangle"] });
        }
        return this.generer(opts);
      }
    },

    /* ---------- 5. Nature d'un quadrilatère ---------- */
    {
      id: "rep-quadrilatere",
      titre: "Nature d'un quadrilatère",
      fiche: `
        <p>Pour un quadrilatère ABCD :</p>
        <p class="exemple">· ses diagonales [AC] et [BD] ont le <strong>même milieu</strong> : c'est un <strong>parallélogramme</strong> ;<br>
          · parallélogramme avec des diagonales de <strong>même longueur</strong> (AC = BD) : <strong>rectangle</strong> ;<br>
          · parallélogramme avec deux côtés consécutifs <strong>égaux</strong> (AB = BC) : <strong>losange</strong> ;<br>
          · rectangle et losange : <strong>carré</strong>.</p>
        <p class="exemple"><strong>Exemple</strong> : A(0 ; 0), B(3 ; 1), C(4 ; 4), D(1 ; 3)<br>
          milieux de [AC] et [BD] : (2 ; 2) tous les deux → parallélogramme ; AB² = 10 = BC² → losange ; AC² = 32, BD² = 8 → pas rectangle. ABCD est un losange.</p>
        <p class="piege"><strong>Piège</strong> : on donne toujours la nature <strong>la plus précise</strong> (un carré est aussi un rectangle, mais on répond « carré »).</p>`,
      modele: {
        valeurs: {
          quadrilateres: { role: "ABCD", liste: ["A, B = A + u, C = A + u + w, D = A + w, avec u et w perpendiculaires et/ou de même longueur selon la nature visée", "« aucun des quatre » : D déplacé d'un carreau"] }
        },
        calculs: ["milieux des diagonales, AC² et BD², AB² et BC²"],
        trous: { A: "A", B: "B", C: "C", D: "D", detail: "les calculs", rep: "la nature" },
        enonces: ["Soit {A}, {B}, {C} et {D}. Quelle est la nature la plus précise du quadrilatère ABCD ?"],
        reponse: "{rep}",
        corrige: "{detail}. ABCD est <strong>{rep}</strong>.",
        erreurs: [{ si: "une nature moins précise ou fausse", message: "Vérifie les trois critères dans l'ordre : même milieu des diagonales, diagonales de même longueur, côtés consécutifs égaux." }],
        variantes: [
          { nom: "Parallélogramme, rectangle ou losange", cle: "simple", niveau: "facile", poids: 2 },
          { nom: "Avec carré et « aucun des quatre »", cle: "complet", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const CH = ["parallélogramme", "rectangle", "losange", "carré", "aucun des quatre"];
        const cible = v === "simple" ? choix(["parallélogramme", "rectangle", "losange"]) : choix(["carré", "aucun des quatre", "rectangle", "losange"]);
        for (let essai = 0; essai < 400; essai++) {
          const A = [entier(-4, 2), entier(-4, 2)];
          let u = [entier(1, 4), entier(-3, 3)], w;
          if (cible === "carré") w = [-u[1], u[0]];
          else if (cible === "rectangle") { const k = choix([2, 3]); w = [-u[1] * k, u[0] * k]; }
          else if (cible === "losange") w = [u[1], u[0]];
          else w = [entier(-3, 3), entier(1, 4)];
          const B = [A[0] + u[0], A[1] + u[1]], C = [B[0] + w[0], B[1] + w[1]];
          let D = [A[0] + w[0], A[1] + w[1]];
          if (cible === "aucun des quatre") D = [D[0] + choix([1, -1]), D[1]];
          if ([B, C, D].some(function (p) { return Math.abs(p[0]) > 8 || Math.abs(p[1]) > 8; })) continue;
          if (u[0] * w[1] - u[1] * w[0] === 0) continue;
          const m1 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], m2 = [(B[0] + D[0]) / 2, (B[1] + D[1]) / 2];
          const para = m1[0] === m2[0] && m1[1] === m2[1];
          const rect = para && d2(A, C) === d2(B, D), los = para && d2(A, B) === d2(B, C);
          const nature = !para ? "aucun des quatre" : rect && los ? "carré" : rect ? "rectangle" : los ? "losange" : "parallélogramme";
          if (nature !== cible) continue;
          let detail = "Milieu de [AC] : " + co(m1) + " ; milieu de [BD] : " + co(m2);
          if (para) detail += " : parallélogramme ; AC² = " + d2(A, C) + " et BD² = " + d2(B, D) + " ; AB² = " + d2(A, B) + " et BC² = " + d2(B, C);
          else detail += " : les diagonales n'ont pas le même milieu";
          const faux = nature === "carré" ? "rectangle" : nature === "aucun des quatre" ? "parallélogramme" : "parallélogramme";
          return fabriquer(t.V, opts, { A: pt("A", A), B: pt("B", B), C: pt("C", C), D: pt("D", D), detail: detail, rep: nature },
            { type: "choix", choix: v === "simple" ? CH.slice(0, 3) : CH, reponse: nature, erreurs: [faux === nature ? null : faux] });
        }
        return this.generer(opts);
      }
    },

    /* ---------- 6. Quatrième sommet d'un parallélogramme ---------- */
    {
      id: "rep-parallelogramme",
      titre: "Quatrième sommet d'un parallélogramme",
      fiche: `
        <p>ABCD est un parallélogramme si et seulement si ses diagonales [AC] et [BD] ont le <strong>même milieu</strong>.</p>
        <p>Pour trouver D, on écrit que le milieu de [BD] est celui de [AC] :</p>
        <div class="formule">x<sub>D</sub> = x<sub>A</sub> + x<sub>C</sub> − x<sub>B</sub> &nbsp; et &nbsp; y<sub>D</sub> = y<sub>A</sub> + y<sub>C</sub> − y<sub>B</sub></div>
        <p class="exemple"><strong>Exemple</strong> : A(1 ; 1), B(4 ; 2), C(5 ; 5) : D(1 + 5 − 4 ; 1 + 5 − 2) = D(2 ; 4)</p>
        <p class="piege"><strong>Piège</strong> : l'ordre des lettres compte : dans ABCD, A et C sont opposés (diagonale [AC]).</p>`,
      modele: {
        valeurs: {
          points: { role: "A, B, C", liste: ["coordonnées entières de −6 à 6, non alignés"] }
        },
        calculs: ["D = A + C − B (coordonnée par coordonnée)"],
        trous: { A: "A", B: "B", C: "C", calcul: "le calcul", sol: "les coordonnées de D" },
        enonces: ["Soit {A}, {B} et {C}. Calculer les coordonnées du point D tel que ABCD soit un parallélogramme."],
        reponse: "{sol}",
        consigne: "Écris (x ; y).",
        corrige: "Le milieu de [BD] doit être celui de [AC] : {calcul}, donc D<strong>{sol}</strong>.",
        erreurs: [{ si: "B + C − A (mauvais ordre)", message: "Dans ABCD, les sommets opposés sont A et C, puis B et D : D = A + C − B." },
                  { si: "A + B − C", message: "Dans ABCD, les sommets opposés sont A et C, puis B et D : D = A + C − B." }],
        variantes: [
          { nom: "ABCD", cle: "abcd", niveau: "facile" },
          { nom: "Avec des négatifs", cle: "negatifs", niveau: "difficile" }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const t = tirerVariante(this.modele, opts), v = t.V.cle;
        const m = v === "negatifs" ? [-6, 6] : [0, 7];
        let A, B, C;
        do { A = [entier(m[0], m[1]), entier(m[0], m[1])]; B = [entier(m[0], m[1]), entier(m[0], m[1])]; C = [entier(m[0], m[1]), entier(m[0], m[1])]; }
        while ((B[0] - A[0]) * (C[1] - A[1]) === (B[1] - A[1]) * (C[0] - A[0]) || (v === "negatifs" && ![A, B, C].some(function (p) { return p[0] < 0 || p[1] < 0; })));
        const D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]];
        return fabriquer(t.V, opts, { A: pt("A", A), B: pt("B", B), C: pt("C", C), sol: co(D),
            calcul: "x<sub>D</sub> = " + nombre(A[0]) + " + " + R(C[0]) + " − " + R(B[0]) + " = " + nombre(D[0]) + " et y<sub>D</sub> = " + nombre(A[1]) + " + " + R(C[1]) + " − " + R(B[1]) + " = " + nombre(D[1]) },
          { type: "couple", reponse: D, erreurs: [[B[0] + C[0] - A[0], B[1] + C[1] - A[1]], [A[0] + B[0] - C[0], A[1] + B[1] - C[1]]] });
      }
    }
  ];
})();
