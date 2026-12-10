"use strict";

/* ============================================================
   THÈME : TAUX D'ÉVOLUTION
   Les textes sont dans « modele » ; les mots entre accolades {…}
   sont remplacés par les valeurs tirées au hasard.
   ============================================================ */

const AUTOS_EVOLUTIONS = (function () {
  const { entier, choix, nombre, pc, taux, pgcd, arrondi, cap } = M;
  const { SIGNE, PART_DIFFICILE, dosage, tirerVariante, fabriquer, CONTEXTES, val, RONDES, valeurRonde, evolution, verbe,
          ASTUCES_POURCENTAGE, varsPourcentage, ASTUCES_DIVISION, varsDivision, ASTUCES_PRODUIT, varsProduit,
          FACTEURS_PARLANTS, ASTUCES_RECIPROQUE, simplifier } = OUTILS;

  const LISTE_CONTEXTES = CONTEXTES.map(function (c) {
    return c.nom + " (en " + c.unite + ", valeurs × " + nombre(c.echelle) + ")";
  });
  const TROUS_CONTEXTE = {
    Nom: "la grandeur, avec majuscule (« Le prix d'un article »…)",
    Ce: "« Ce prix », « Cette population »…",
    unite: "l'unité (€, abonnés, habitants, visiteurs)"
  };
  function varsContexte(c) { return { Nom: cap(c.nom), Ce: cap(c.ce), unite: c.unite }; }

  return [

    /* ---------- 1. Du taux au coefficient multiplicateur ---------- */
    {
      id: "evol-cm-depuis-taux",
      titre: "Du taux au coefficient multiplicateur",
      fiche: `
        <p>Augmenter de <em>t</em> %, c'est multiplier par :</p>
        <div class="formule">CM = 1 + <sup>t</sup>⁄<sub>100</sub></div>
        <p>Diminuer de <em>t</em> %, c'est multiplier par :</p>
        <div class="formule">CM = 1 − <sup>t</sup>⁄<sub>100</sub></div>
        <p class="exemple"><strong>Exemples</strong><br>
          Hausse de 12 % → CM = 1 + 0,12 = 1,12<br>
          Baisse de 15 % → CM = 1 − 0,15 = 0,85<br>
          Hausse de 100 % → CM = 2 (la valeur double)<br>
          Baisse de 3 % → CM = 0,97</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          <em>t</em> % = <em>t</em> ÷ 100 : 20 % = 0,2 ; 3 % = 0,03 (attention au zéro).<br>
          Pour 1 − 0,15, on cherche ce qui manque à 0,15 pour atteindre 1 : 0,85.</p>
        <p class="piege"><strong>Piège</strong> : pour une baisse de 15 %, le coefficient n'est ni 0,15 ni 1,15, mais 1 − 0,15 = 0,85.</p>`,
      modele: {
        valeurs: {
          t_hausse: { role: "taux de la hausse (en %)", faciles: [5, 10, 20, 25, 30, 40, 50, 75, 100], difficiles: [2, 3, 8, 12, 15, 0.5, 2.5, 150, 200] },
          t_baisse: { role: "taux de la baisse (en %)", faciles: [5, 10, 20, 25, 30, 40, 50, 75], difficiles: [1, 2, 3, 8, 12, 15, 60, 90, 0.5, 2.5] },
          contexte: { role: "grandeur (3e formulation)", liste: LISTE_CONTEXTES }
        },
        calculs: ["CM = 1 + t ÷ 100 (hausse) ou 1 − t ÷ 100 (baisse)"],
        trous: Object.assign({}, TROUS_CONTEXTE, { t: "le taux (sans signe)", td: "t ÷ 100", cm: "le coefficient multiplicateur" }),
        reponse: "{cm}",
        variantes: [
          { nom: "Hausse", cle: "hausse",
            enonces: ["Augmenter de {t} %, c'est multiplier par :",
                      "Quel est le coefficient multiplicateur associé à une hausse de {t} % ?",
                      "{Nom} augmente de {t} %. Par quel nombre cette valeur est-elle multipliée ?"],
            corrige: "Hausse de {t} % : CM = 1 + {td} = <strong>{cm}</strong>.",
            astuces: { selon: "le taux t", carte: [
              { cle: "petit", quand: "t < 10", texte: "{t} % = {td} : attention au zéro après la virgule. 1 + {td} = {cm}." },
              { cle: "grand", quand: "t ≥ 100", texte: "{t} % = {td}, donc 1 + {td} = {cm}." },
              { cle: "autre", quand: "10 ≤ t < 100", texte: null }] },
            erreurs: [
              { si: "t ÷ 100", message: "Ça, c'est le taux écrit en décimal. Le coefficient multiplicateur s'obtient en l'ajoutant à 1." },
              { si: "1 − t ÷ 100 (coefficient d'une baisse)", message: "C'est le coefficient d'une baisse. Pour une hausse, on ajoute le taux à 1." },
              { si: "1 + t ÷ 10 (erreur de virgule)", message: "Attention à l'écriture décimale du taux : {t} % = {td}." }] },
          { nom: "Baisse", cle: "baisse",
            enonces: ["Diminuer de {t} %, c'est multiplier par :",
                      "Quel est le coefficient multiplicateur associé à une baisse de {t} % ?",
                      "{Nom} baisse de {t} %. Par quel nombre cette valeur est-elle multipliée ?"],
            corrige: "Baisse de {t} % : CM = 1 − {td} = <strong>{cm}</strong>.",
            astuces: { selon: "le taux t", carte: [
              { cle: "petit", quand: "t < 10", texte: "{t} % = {td} : attention au zéro après la virgule. 1 − {td} = {cm}." },
              { cle: "autre", quand: "t ≥ 10", texte: "1 − {td} : on cherche ce qui manque à {td} pour atteindre 1 → {cm} (car {td} + {cm} = 1)." }] },
            erreurs: [
              { si: "t ÷ 100", message: "Ça, c'est le taux écrit en décimal. Le coefficient multiplicateur s'obtient en le retirant de 1 pour une baisse." },
              { si: "1 + t ÷ 100 (coefficient d'une hausse)", message: "C'est le coefficient d'une hausse. Pour une baisse, on retire le taux de 1." },
              { si: "1 − t ÷ 10 (erreur de virgule)", message: "Attention à l'écriture décimale du taux : {t} % = {td}." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts), hausse = t.V.cle === "hausse";
        const vt = hausse ? m.valeurs.t_hausse : m.valeurs.t_baisse;
        const tx = dosage(vt.faciles, vt.difficiles, t.difficile), s = hausse ? 1 : -1;
        const cm = arrondi(1 + s * tx / 100);
        const v = Object.assign(varsContexte(choix(CONTEXTES)), { t: nombre(tx), td: nombre(tx / 100), cm: nombre(cm) });
        return fabriquer(t.V, opts, v, {
          type: "nombre", reponse: cm,
          astuce: { cle: tx < 10 ? "petit" : tx >= 100 ? "grand" : "autre" },
          erreurs: [tx / 100, arrondi(1 - s * tx / 100), arrondi(1 + s * tx / 10)]
        });
      }
    },

    /* ---------- 2. Du coefficient multiplicateur au taux ---------- */
    {
      id: "evol-taux-depuis-cm",
      titre: "Du coefficient multiplicateur au taux",
      fiche: `
        <p>Si une valeur est multipliée par CM, son taux d'évolution (en %) est :</p>
        <div class="formule">t = (CM − 1) × 100</div>
        <p>Si CM &gt; 1, c'est une hausse. Si CM &lt; 1, c'est une baisse : le taux est négatif.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          × 1,3 → (1,3 − 1) × 100 = +30 %<br>
          × 0,76 → (0,76 − 1) × 100 = −24 %<br>
          × 2 → (2 − 1) × 100 = +100 %<br>
          × 3 → +200 %</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Hausse : on regarde ce qui dépasse 1. 1,3 = 1 + 0,3 → +30 %.<br>
          Baisse : on regarde ce qui manque pour atteindre 1. 0,76 → il manque 0,24 → −24 %.</p>
        <p class="piege"><strong>Pièges</strong> : × 2, ce n'est pas +200 % mais +100 %. × 0,8, ce n'est pas −80 % mais −20 %.</p>`,
      modele: {
        valeurs: {
          t_hausse: { role: "taux de la hausse (en %)", faciles: [5, 10, 20, 25, 30, 40, 50, 100], difficiles: [2, 3, 8, 12, 15, 24, 33, 75, 150, 200] },
          t_baisse: { role: "taux de la baisse (en %)", faciles: [5, 10, 20, 25, 30, 40, 50], difficiles: [1, 3, 12, 15, 16, 24, 60, 75, 90] }
        },
        calculs: ["CM = 1 ± t ÷ 100 : c'est lui qui est donné dans l'énoncé"],
        trous: { cm: "le coefficient multiplicateur", t: "le taux sans signe", ts: "le taux avec son signe (+30 %, −15 %)", ecart: "t ÷ 100 (l'écart entre CM et 1)" },
        enonces: ["Multiplier une valeur par {cm}, c'est lui appliquer un taux d'évolution de :",
                  "Une quantité est multipliée par {cm}. Quel est son taux d'évolution ?",
                  "À quel taux d'évolution correspond un coefficient multiplicateur de {cm} ?"],
        consigne: SIGNE,
        reponse: "{ts}",
        erreurs: [
          { si: "CM × 100", message: "Le taux n'est pas CM × 100 : on calcule (CM − 1) × 100." },
          { si: "−CM × 100", message: "Le taux n'est pas CM × 100 : on calcule (CM − 1) × 100. Ici, {cm} = 1 − {ecart}." }],
        variantes: [
          { nom: "Hausse (CM > 1)", cle: "hausse",
            corrige: "t = (CM − 1) × 100 = ({cm} − 1) × 100 = <strong>{ts}</strong>. C'est une hausse de {t} %.",
            astuce: "{cm} = 1 + {ecart} : ce qui dépasse 1, c'est {ecart} = {t} %." },
          { nom: "Baisse (CM < 1)", cle: "baisse",
            corrige: "t = (CM − 1) × 100 = ({cm} − 1) × 100 = <strong>{ts}</strong>. C'est une baisse de {t} %.",
            astuce: "Il manque {ecart} à {cm} pour atteindre 1 ({cm} + {ecart} = 1) : c'est une baisse de {ecart} = {t} %." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts), hausse = t.V.cle === "hausse";
        const vt = hausse ? m.valeurs.t_hausse : m.valeurs.t_baisse;
        const tx = dosage(vt.faciles, vt.difficiles, t.difficile), ts = hausse ? tx : -tx;
        const cm = arrondi(1 + ts / 100);
        const v = { cm: nombre(cm), t: nombre(tx), ts: taux(ts), ecart: nombre(tx / 100) };
        return fabriquer(t.V, opts, v, { type: "pourcentage", reponse: ts, erreurs: [arrondi(cm * 100), arrondi(-cm * 100)] });
      }
    },

    /* ---------- 3. Appliquer une évolution ---------- */
    {
      id: "evol-valeur-finale",
      titre: "Appliquer une évolution",
      fiche: `
        <p>Pour appliquer une évolution, on multiplie la valeur de départ par le coefficient multiplicateur :</p>
        <div class="formule">V<sub>arrivée</sub> = V<sub>départ</sub> × CM</div>
        <p>Sans calculatrice, on peut aussi calculer le pourcentage, puis l'ajouter (hausse) ou le retirer (baisse).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          80 € augmentent de 25 % : 80 × 1,25 = 100 €<br>
          ou : 25 % de 80 = 20, puis 80 + 20 = 100 €.<br>
          60 € baissent de 15 % : 15 % de 60 = 9, puis 60 − 9 = 51 €.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          10 % : on divise par 10 · 20 % : deux fois 10 %<br>
          5 % : la moitié de 10 % · 15 % : 10 % + 5 %<br>
          25 % : le quart · 50 % : la moitié · 75 % : trois quarts</p>
        <p class="piege"><strong>Piège</strong> : 25 % de 80 = 20, c'est la variation. La nouvelle valeur est 80 + 20.</p>`,
      modele: {
        valeurs: {
          t_hausse: { role: "taux de la hausse (en %)", faciles: [10, 20, 25, 50, 100], difficiles: [5, 15, 30, 40, 60, 75] },
          t_baisse: { role: "taux de la baisse (en %)", faciles: [10, 20, 25, 50], difficiles: [5, 15, 30, 40, 60, 75] },
          V0: { role: "valeur de départ", liste: RONDES, condition: "valeur ronde multipliée par l'échelle du contexte (× 10, × 100, × 1 000), et compatible avec le taux pour que le calcul tombe juste" },
          contexte: { role: "grandeur", liste: LISTE_CONTEXTES }
        },
        calculs: ["d = V0 × t ÷ 100 : la variation", "V1 = V0 ± d : la nouvelle valeur"],
        trous: Object.assign({}, TROUS_CONTEXTE, { Intro: "la phrase de départ (« Un article coûte 80 € »…)", t: "le taux", v0: "valeur de départ", v1: "valeur d'arrivée",
                 v1u: "valeur d'arrivée avec son unité", d: "la variation", cm: "coefficient multiplicateur" }),
        reponse: "{v1u}",
        astuces: { selon: "le taux t (v = V0)", carte: ASTUCES_POURCENTAGE },
        variantes: [
          { nom: "Hausse", cle: "hausse",
            enonces: ["{Intro}. {Ce} augmente de {t} %. Quelle est sa nouvelle valeur (en {unite}) ?"],
            corrige: "On calcule {t} % de {v0} : {d}. Puis {v0} + {d} = <strong>{v1u}</strong>.<br>(Avec le coefficient multiplicateur : {v0} × {cm} = {v1}.)",
            erreurs: [
              { si: "d (la variation)", message: "Tu as calculé la variation, pas la nouvelle valeur : il faut encore l'ajouter à la valeur de départ." },
              { si: "V0 − d (résultat d'une baisse)", message: "C'est le résultat d'une baisse. Ici, la valeur augmente." }] },
          { nom: "Baisse", cle: "baisse",
            enonces: ["{Intro}. {Ce} baisse de {t} %. Quelle est sa nouvelle valeur (en {unite}) ?"],
            corrige: "On calcule {t} % de {v0} : {d}. Puis {v0} − {d} = <strong>{v1u}</strong>.<br>(Avec le coefficient multiplicateur : {v0} × {cm} = {v1}.)",
            erreurs: [
              { si: "d (la variation)", message: "Tu as calculé la variation, pas la nouvelle valeur : il faut encore la retirer de la valeur de départ." },
              { si: "V0 + d (résultat d'une hausse)", message: "C'est le résultat d'une hausse. Ici, la valeur baisse." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts), hausse = t.V.cle === "hausse";
        const vt = hausse ? m.valeurs.t_hausse : m.valeurs.t_baisse;
        const c = choix(CONTEXTES), tx = dosage(vt.faciles, vt.difficiles, t.difficile), ts = hausse ? tx : -tx;
        const cm = arrondi(1 + ts / 100), v0 = valeurRonde(c, 100 / pgcd(tx, 100)), v1 = arrondi(v0 * cm), d = arrondi(v0 * tx / 100);
        const v = Object.assign(varsContexte(c), { Intro: cap(c.intro(val(c, v0))), t: nombre(tx), v0: nombre(v0), v1: nombre(v1), v1u: val(c, v1), d: nombre(d), cm: nombre(cm) });
        return fabriquer(t.V, opts, v, {
          type: "nombre", reponse: v1,
          astuce: { cle: tx, vars: varsPourcentage(tx, v0) },
          erreurs: [d, arrondi(v0 * (1 - ts / 100))]
        });
      }
    },

    /* ---------- 4. Retrouver la valeur de départ ---------- */
    {
      id: "evol-valeur-initiale",
      titre: "Retrouver la valeur de départ",
      fiche: `
        <p>On connaît la valeur d'arrivée et l'évolution. Comme V<sub>départ</sub> × CM = V<sub>arrivée</sub>, on divise :</p>
        <div class="formule">V<sub>départ</sub> = V<sub>arrivée</sub> ÷ CM</div>
        <p class="exemple"><strong>Exemples</strong><br>
          Après une hausse de 20 %, un prix vaut 60 € : 60 ÷ 1,2 = 50 €.<br>
          Vérification : 50 × 1,2 = 60.<br>
          Après une baisse de 50 %, un prix vaut 30 € : 30 ÷ 0,5 = 60 €.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          ÷ 2 : la moitié · ÷ 0,5 : × 2 · ÷ 0,25 : × 4<br>
          ÷ 1,2 : on enlève la virgule, 60 ÷ 1,2 = 600 ÷ 12<br>
          ÷ 1,25 : × 4 puis ÷ 5 · ÷ 0,8 : × 5 puis ÷ 4<br>
          On peut aussi chercher le nombre qui, multiplié par CM, donne la valeur d'arrivée.</p>
        <p class="piege"><strong>Piège</strong> : on ne retire pas 20 % à 60 € (on trouverait 48 €, faux). Les 20 % portaient sur le prix de départ, pas sur 60 €.</p>`,
      modele: {
        valeurs: {
          t_hausse: { role: "taux de la hausse (en %)", faciles: [20, 25, 50, 100], difficiles: [10] },
          t_baisse: { role: "taux de la baisse (en %)", faciles: [20, 25, 50, 75], difficiles: [10, 40] },
          V0: { role: "valeur de départ (la réponse)", liste: RONDES, condition: "valeur ronde multipliée par l'échelle du contexte, compatible avec le taux" },
          contexte: { role: "grandeur", liste: LISTE_CONTEXTES }
        },
        calculs: ["V1 = V0 × CM : la valeur d'arrivée, donnée dans l'énoncé"],
        trous: Object.assign({}, TROUS_CONTEXTE, { t: "le taux", intro: "la phrase avec la valeur d'arrivée (« un article coûte 60 € »)", v0: "valeur de départ",
                 v0u: "valeur de départ avec son unité", v1: "valeur d'arrivée", cm: "coefficient multiplicateur" }),
        reponse: "{v0u}",
        corrige: "V<sub>départ</sub> × {cm} = {v1}, donc V<sub>départ</sub> = {v1} ÷ {cm} = <strong>{v0u}</strong>.<br>Vérification : {v0} × {cm} = {v1}.",
        astuces: { selon: "le coefficient multiplicateur (v = valeur d'arrivée)", carte: ASTUCES_DIVISION },
        variantes: [
          { nom: "Après une hausse", cle: "hausse",
            enonces: ["Après une hausse de {t} %, {intro}. Quelle était la valeur de départ (en {unite}) ?"],
            erreurs: [
              { si: "V1 − t % de V1", message: "On ne peut pas retirer {t} % à la valeur d'arrivée : ce pourcentage portait sur la valeur de départ. On divise par le coefficient multiplicateur." },
              { si: "V1 × CM", message: "Tu as appliqué l'évolution une deuxième fois. Pour remonter à la valeur de départ, on divise par le coefficient multiplicateur." }] },
          { nom: "Après une baisse", cle: "baisse",
            enonces: ["Après une baisse de {t} %, {intro}. Quelle était la valeur de départ (en {unite}) ?"],
            erreurs: [
              { si: "V1 + t % de V1", message: "On ne peut pas ajouter {t} % à la valeur d'arrivée : ce pourcentage portait sur la valeur de départ. On divise par le coefficient multiplicateur." },
              { si: "V1 × CM", message: "Tu as appliqué l'évolution une deuxième fois. Pour remonter à la valeur de départ, on divise par le coefficient multiplicateur." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts), hausse = t.V.cle === "hausse";
        const vt = hausse ? m.valeurs.t_hausse : m.valeurs.t_baisse;
        const c = choix(CONTEXTES), tx = dosage(vt.faciles, vt.difficiles, t.difficile), ts = hausse ? tx : -tx;
        const cm = arrondi(1 + ts / 100), v0 = valeurRonde(c, 100 / pgcd(tx, 100)), v1 = arrondi(v0 * cm);
        const v = Object.assign(varsContexte(c), { t: nombre(tx), intro: c.intro(val(c, v1)), v0: nombre(v0), v0u: val(c, v0), v1: nombre(v1), cm: nombre(cm) });
        return fabriquer(t.V, opts, v, {
          type: "nombre", reponse: v0,
          astuce: { cle: cm, vars: varsDivision(v1, cm) },
          erreurs: [arrondi(v1 * (1 - ts / 100)), arrondi(v1 * cm)]
        });
      }
    },

    /* ---------- 5. Calculer un taux d'évolution ---------- */
    {
      id: "evol-calcul-taux",
      titre: "Calculer un taux d'évolution",
      fiche: `
        <p>Quand une valeur passe de V<sub>départ</sub> à V<sub>arrivée</sub>, son taux d'évolution (en %) est :</p>
        <div class="formule">t = <sup>V<sub>arrivée</sub> − V<sub>départ</sub></sup>⁄<sub>V<sub>départ</sub></sub> × 100</div>
        <p class="exemple"><strong>Exemples</strong><br>
          De 200 à 250 : (250 − 200) ÷ 200 = 50 ÷ 200 = 0,25 → +25 %<br>
          De 80 à 60 : (60 − 80) ÷ 80 = −20 ÷ 80 = −0,25 → −25 %</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On écrit l'écart sur la valeur de départ comme une fraction, et on la simplifie :<br>
          50/200 = 1/4 = 25 %.<br>
          À connaître : 1/2 = 50 % · 1/4 = 25 % · 3/4 = 75 % · 1/5 = 20 % · 1/10 = 10 %</p>
        <p class="piege"><strong>Piège</strong> : on divise toujours par la valeur de <strong>départ</strong>. Une baisse donne un taux négatif.</p>`,
      modele: {
        valeurs: {
          t_hausse: { role: "taux de la hausse (la réponse, en %)", faciles: [10, 20, 25, 50, 100], difficiles: [5, 30, 40, 60, 75, 150, 200] },
          t_baisse: { role: "taux de la baisse (la réponse, en %)", faciles: [10, 20, 25, 50, 75], difficiles: [5, 30, 40, 60, 80, 90] },
          V0: { role: "valeur de départ", liste: RONDES, condition: "valeur ronde multipliée par l'échelle du contexte, compatible avec le taux" },
          contexte: { role: "grandeur", liste: LISTE_CONTEXTES }
        },
        calculs: ["V1 = V0 × (1 ± t ÷ 100)", "écart = |V1 − V0|, puis écart/V0 simplifié (pour l'astuce)"],
        trous: Object.assign({}, TROUS_CONTEXTE, { v0: "valeur de départ", v1: "valeur d'arrivée", v0u: "avec unité", v1u: "avec unité", diff: "V1 − V0 (avec son signe)",
                 ecart: "|V1 − V0|", t: "taux sans signe", ts: "taux avec signe", fraction: "écart/V0 simplifié", sur100: "« = t/100 » si besoin" }),
        enonces: ["{Nom} passe de {v0u} à {v1u}. Quel est le taux d'évolution ?"],
        consigne: SIGNE,
        reponse: "{ts}",
        corrige: "t = ({v1} − {v0}) ÷ {v0} × 100 = {diff} ÷ {v0} × 100 = <strong>{ts}</strong>.",
        erreurs: [
          { si: "écart ÷ V1 × 100 (division par la valeur d'arrivée)", message: "On divise par la valeur de départ, pas par la valeur d'arrivée." },
          { si: "V1 − V0 (la variation)", message: "Ça, c'est la variation en {unite}. Pour le taux, on la divise par la valeur de départ, puis on multiplie par 100." },
          { si: "V1 ÷ V0 × 100", message: "Tu as calculé V<sub>arrivée</sub> ÷ V<sub>départ</sub> × 100 : il faut retirer 1 au quotient avant de multiplier par 100." }],
        variantes: [
          { nom: "Hausse", cle: "hausse",
            astuce: "L'écart est de {ecart}. On l'écrit sur la valeur de départ et on simplifie : {ecart}/{v0} = {fraction}{sur100} = {t} %." },
          { nom: "Baisse", cle: "baisse",
            astuce: "L'écart est de {ecart}. On l'écrit sur la valeur de départ et on simplifie : {ecart}/{v0} = {fraction}{sur100} = {t} %. C'est une baisse, donc le taux est négatif : {ts}." }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts), hausse = t.V.cle === "hausse";
        const vt = hausse ? m.valeurs.t_hausse : m.valeurs.t_baisse;
        const c = choix(CONTEXTES), tx = dosage(vt.faciles, vt.difficiles, t.difficile), ts = hausse ? tx : -tx;
        const v0 = valeurRonde(c, 100 / pgcd(tx, 100)), v1 = arrondi(v0 * (1 + ts / 100)), ecart = Math.abs(v1 - v0);
        const g = pgcd(ecart, v0), a = ecart / g, b = v0 / g;
        const v = Object.assign(varsContexte(c), {
          v0: nombre(v0), v1: nombre(v1), v0u: val(c, v0), v1u: val(c, v1), diff: nombre(v1 - v0), ecart: nombre(ecart),
          t: nombre(tx), ts: taux(ts), fraction: b === 1 ? String(a) : a + "/" + b, sur100: b === 1 || b === 100 ? "" : " = " + tx + "/100"
        });
        return fabriquer(t.V, opts, v, {
          type: "pourcentage", reponse: ts,
          erreurs: [arrondi((v1 - v0) / v1 * 100), arrondi(v1 - v0), arrondi(v1 / v0 * 100)]
        });
      }
    },

    /* ---------- 6. Évolutions successives ---------- */
    {
      id: "evol-successives",
      titre: "Évolutions successives",
      fiche: `
        <p>Pour enchaîner plusieurs évolutions, on <strong>multiplie</strong> les coefficients multiplicateurs :</p>
        <div class="formule">CM<sub>global</sub> = CM<sub>1</sub> × CM<sub>2</sub></div>
        <p>Puis on revient au taux global : t = (CM<sub>global</sub> − 1) × 100.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          Deux hausses de 10 % : 1,1 × 1,1 = 1,21 → +21 %<br>
          +50 % puis −20 % : 1,5 × 0,8 = 1,2 → +20 %<br>
          +30 % puis −30 % : 1,3 × 0,7 = 0,91 → −9 %</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          × 2 : doubler · × 0,5 : la moitié<br>
          × 1,1 : ajouter le dixième (1,2 × 1,1 = 1,2 + 0,12 = 1,32)<br>
          × 0,9 : retirer le dixième · × 1,5 : ajouter la moitié<br>
          Sinon : calculer sans virgule (13 × 7 = 91), puis replacer la virgule (0,91).</p>
        <p class="piege"><strong>Piège</strong> : les taux ne s'additionnent pas. +30 % puis −30 %, ce n'est pas 0 %.</p>`,
      modele: {
        valeurs: {
          CM: { role: "les deux coefficients multiplicateurs", faciles: [1.1, 1.2, 1.5, 2, 0.9, 0.8, 0.5], difficiles: [1.25, 1.3, 0.75, 0.7, 0.6],
                condition: "en question difficile, un des deux coefficients peut venir de la liste difficile ; on garde les couples dont le produit a au plus 2 décimales" },
          contexte: { role: "grandeur (formulations 1 et 3)", liste: LISTE_CONTEXTES }
        },
        calculs: ["p = CM1 × CM2 : le coefficient global", "taux global = (p − 1) × 100"],
        trous: Object.assign({}, TROUS_CONTEXTE, { verbe1: "« augmente de 30 % »…", verbe2: "« baisse de 20 % »…", evol1: "« une hausse de 30 % »…", evol2: "« une baisse de 20 % »…",
                 c1: "premier coefficient", c2: "second coefficient", p: "coefficient global", tg: "taux global avec signe" }),
        astuces: { selon: "les coefficients (on choisit le facteur le plus « parlant »)", carte: ASTUCES_PRODUIT },
        variantes: [
          { nom: "Coefficient multiplicateur global", cle: "cm",
            enonces: ["{Nom} {verbe1}, puis {verbe2}. Quel est le coefficient multiplicateur global ?",
                      "Une valeur subit {evol1}, puis {evol2}. Quel est le coefficient multiplicateur global ?",
                      "{Nom} {verbe1} deux années de suite. Quel est le coefficient multiplicateur global ?"],
            reponse: "{p}",
            corrige: "On multiplie les coefficients : {c1} × {c2} = <strong>{p}</strong>.<br>Cela correspond à un taux global de {tg}.",
            erreurs: [
              { si: "1 + (t1 + t2) ÷ 100 (taux additionnés)", message: "Les taux ne s'additionnent pas : on multiplie les coefficients multiplicateurs." },
              { si: "CM1 + CM2", message: "On multiplie les coefficients, on ne les additionne pas." }] },
          { nom: "Taux d'évolution global", cle: "taux",
            enonces: ["{Nom} {verbe1}, puis {verbe2}. Quel est le taux d'évolution global ?",
                      "Une valeur subit {evol1}, puis {evol2}. Quel est le taux d'évolution global ?",
                      "{Nom} {verbe1} deux années de suite. Quel est le taux d'évolution global ?"],
            consigne: SIGNE,
            reponse: "{tg}",
            corrige: "On multiplie les coefficients : {c1} × {c2} = {p}.<br>Taux global : ({p} − 1) × 100 = <strong>{tg}</strong>.",
            erreurs: [
              { si: "t1 + t2 (taux additionnés)", message: "Les taux ne s'additionnent pas : on multiplie les coefficients multiplicateurs, puis on revient au taux." },
              { si: "p × 100", message: "C'est le coefficient global × 100 : il faut d'abord lui retirer 1." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts), va = m.valeurs.CM;
        // formulation 3 (« deux années de suite ») : les deux évolutions sont identiques
        const i = opts.enonce !== undefined ? opts.enonce : (Math.random() < 0.15 ? 2 : entier(0, 1));
        let c1, c2, p;
        do {
          c1 = choix(va.faciles);
          c2 = i === 2 ? c1 : choix(t.difficile ? va.faciles.concat(va.difficiles) : va.faciles);
          if (Math.random() < 0.5) { const tmp = c1; c1 = c2; c2 = tmp; }
          p = arrondi(c1 * c2);
        } while (!Number.isInteger(arrondi(p * 100, 6)));
        const t1 = arrondi((c1 - 1) * 100), t2 = arrondi((c2 - 1) * 100), tg = arrondi((p - 1) * 100);
        const f = FACTEURS_PARLANTS.find(function (x) { return x === c2 || x === c1; });
        const astuce = f !== undefined ? { cle: f, vars: varsProduit(f === c2 ? c1 : c2, f) } : { cle: "autre", vars: varsProduit(c1, c2) };
        const v = Object.assign(varsContexte(choix(CONTEXTES)), {
          verbe1: verbe(t1), verbe2: verbe(t2), evol1: evolution(t1), evol2: evolution(t2),
          c1: nombre(c1), c2: nombre(c2), p: nombre(p), tg: taux(tg)
        });
        const o = Object.assign({}, opts, { enonce: i });
        if (t.V.cle === "cm") return fabriquer(t.V, o, v, { type: "nombre", reponse: p, astuce: astuce, erreurs: [arrondi(1 + (t1 + t2) / 100), arrondi(c1 + c2)] });
        return fabriquer(t.V, o, v, { type: "pourcentage", reponse: tg, astuce: astuce, erreurs: [arrondi(t1 + t2), arrondi(p * 100)] });
      }
    },

    /* ---------- 7. Évolution réciproque ---------- */
    {
      id: "evol-reciproque",
      titre: "Évolution réciproque",
      fiche: `
        <p>L'évolution réciproque ramène à la valeur de départ. Son coefficient multiplicateur est l'inverse :</p>
        <div class="formule">CM<sub>réciproque</sub> = 1 ÷ CM</div>
        <p>Puis t = (CM<sub>réciproque</sub> − 1) × 100.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          Hausse de 100 % : CM = 2 ; 1 ÷ 2 = 0,5 → baisse de 50 %<br>
          Baisse de 20 % : CM = 0,8 ; 1 ÷ 0,8 = 1,25 → hausse de 25 %</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Les paires à connaître (leur produit fait 1) :<br>
          2 et 0,5 · 0,8 et 1,25 · 4 et 0,25<br>
          Vérification : 0,8 × 1,25 = 1.</p>
        <p class="piege"><strong>Piège</strong> : une hausse de 20 % ne compense pas une baisse de 20 % : 0,8 × 1,2 = 0,96, pas 1.</p>`,
      modele: {
        valeurs: {
          paire: { role: "coefficient multiplicateur et son inverse",
                   faciles: ["0,5 et 2", "2 et 0,5", "0,8 et 1,25", "1,25 et 0,8"],
                   difficiles: ["0,25 et 4", "4 et 0,25", "0,4 et 2,5", "2,5 et 0,4", "0,2 et 5", "5 et 0,2"] },
          contexte: { role: "grandeur (variante 2, formulation 1)", liste: LISTE_CONTEXTES }
        },
        calculs: ["CM réciproque = 1 ÷ CM", "taux réciproque = (CM réciproque − 1) × 100"],
        trous: Object.assign({}, TROUS_CONTEXTE, { cm: "le coefficient de départ", cr: "le coefficient réciproque", verbe: "« baisse de 20 % »…",
                 evol: "« une baisse de 20 % »…", evolOpp: "l'évolution opposée (« une hausse de 20 % »)", tr: "le taux réciproque avec signe" }),
        astuces: { selon: "le coefficient de départ", carte: ASTUCES_RECIPROQUE },
        variantes: [
          { nom: "Coefficient réciproque", cle: "coefficient", poids: 7,
            enonces: ["Une valeur est multipliée par {cm}. Par quel nombre faut-il ensuite la multiplier pour revenir à la valeur de départ ?"],
            reponse: "{cr}",
            corrige: "Le coefficient réciproque est 1 ÷ {cm} = <strong>{cr}</strong>.<br>Vérification : {cm} × {cr} = 1.",
            erreurs: [{ si: "2 − CM", message: "Ce n'est pas le bon coefficient : il faut calculer 1 ÷ {cm}." }] },
          { nom: "Taux réciproque", cle: "taux", poids: 13,
            enonces: ["{Nom} {verbe}. Quel taux d'évolution faut-il ensuite appliquer pour revenir à la valeur de départ ?",
                      "Une valeur subit {evol}. Quel est le taux d'évolution réciproque, qui la ramène à sa valeur de départ ?"],
            consigne: SIGNE,
            reponse: "{tr}",
            corrige: "CM = {cm}. Le coefficient réciproque est 1 ÷ {cm} = {cr}, soit un taux de ({cr} − 1) × 100 = <strong>{tr}</strong>.<br>Vérification : {cm} × {cr} = 1.",
            erreurs: [{ si: "le taux opposé", message: "Compenser {evol} par {evolOpp} ne suffit pas : il faut calculer 1 ÷ CM, puis revenir au taux." }] }
        ]
      },
      generer(opts) {
        opts = opts || {};
        const m = this.modele, t = tirerVariante(m, opts);
        const lire = function (s) { return s.split(" et ").map(function (x) { return Number(x.replace(",", ".")); }); };
        const paire = lire(dosage(m.valeurs.paire.faciles, m.valeurs.paire.difficiles, t.difficile)), cm = paire[0], cr = paire[1];
        const t0 = arrondi((cm - 1) * 100), tr = arrondi((cr - 1) * 100);
        const v = Object.assign(varsContexte(choix(CONTEXTES)), {
          cm: nombre(cm), cr: nombre(cr), verbe: verbe(t0), evol: evolution(t0), evolOpp: evolution(-t0), tr: taux(tr)
        });
        if (t.V.cle === "coefficient") return fabriquer(t.V, opts, v, { type: "nombre", reponse: cr, astuce: { cle: cm }, erreurs: [arrondi(2 - cm)] });
        return fabriquer(t.V, opts, v, { type: "pourcentage", reponse: tr, astuce: { cle: cm }, erreurs: [-t0] });
      }
    }
  ];
})();
