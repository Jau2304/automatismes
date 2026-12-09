"use strict";

/* ============================================================
   CONTENU PÉDAGOGIQUE
   ------------------------------------------------------------
   Pour chaque thème :
     id        identifiant fixe — NE JAMAIS LE CHANGER
     titre     nom affiché
     visible   true = thème accessible ; false = grisé « Bientôt »
     serieBac  true = le thème entre dans la série bac
   Pour chaque automatisme :
     id        identifiant fixe — NE JAMAIS LE CHANGER
     actif     facultatif : false = masqué (pas encore au programme)
     titre     nom affiché
     fiche     fiche de méthode (HTML simple)
     generer() fabrique une question au hasard. Elle renvoie :
       enonce, type ("nombre" | "pourcentage"), reponse,
       reponseAffichee,
       explication  la méthode appliquée jusqu'à la réponse
       astuce       comment faire le calcul sans calculatrice (facultatif)
       erreurs      erreurs fréquentes : [valeur, message affiché
                    si l'élève donne cette valeur]

   RÈGLES DE CALCUL (épreuve sans calculatrice)
   La plupart des questions utilisent des valeurs faciles ;
   une part PART_DIFFICILE utilise des valeurs plus exigeantes.
   ============================================================ */

const THEMES = (function () {
  const { entier, choix, nombre, pc, taux, pgcd, arrondi, cap } = M;

  const SIGNE = "Réponse en %, avec le signe − si c'est une baisse.";

  // Part des questions « difficiles » (0,2 = une sur cinq environ)
  const PART_DIFFICILE = 0.2;

  function dosage(faciles, difficiles) {
    return choix(difficiles && difficiles.length && Math.random() < PART_DIFFICILE ? difficiles : faciles);
  }

  /* ---------- Contextes des énoncés ---------- */
  // min/max : plage des valeurs « de base », multipliées par echelle.
  const CONTEXTES = [
    { nom: "le prix d'un article", ce: "ce prix", unite: "€", echelle: 1, min: 20, max: 400,
      intro: function (v) { return "un article coûte " + v; } },
    { nom: "le loyer d'un appartement", ce: "ce loyer", unite: "€", echelle: 10, min: 40, max: 120,
      intro: function (v) { return "le loyer d'un appartement est de " + v + " par mois"; } },
    { nom: "le nombre d'abonnés d'une chaîne vidéo", ce: "ce nombre d'abonnés", unite: "abonnés", echelle: 100, min: 20, max: 400,
      intro: function (v) { return "une chaîne vidéo compte " + v; } },
    { nom: "la population d'une commune", ce: "cette population", unite: "habitants", echelle: 100, min: 20, max: 400,
      intro: function (v) { return "une commune compte " + v; } },
    { nom: "le chiffre d'affaires d'une entreprise", ce: "ce chiffre d'affaires", unite: "€", echelle: 1000, min: 20, max: 400,
      intro: function (v) { return "une entreprise réalise un chiffre d'affaires de " + v; } },
    { nom: "le nombre de visiteurs d'un musée", ce: "ce nombre de visiteurs", unite: "visiteurs", echelle: 100, min: 20, max: 400,
      intro: function (v) { return "un musée reçoit " + v + " par an"; } }
  ];

  function val(c, v) { return nombre(v) + " " + c.unite; }

  // Valeur de départ « ronde » (calculs de tête faciles), multiple de « pas »
  const RONDES = [20, 40, 50, 60, 80, 100, 120, 150, 200, 240, 300, 400];
  function valeurRonde(c, pas) {
    let ok = RONDES.filter(function (v) { return v % pas === 0 && v >= c.min && v <= c.max; });
    if (!ok.length) {
      ok = [];
      for (let v = Math.ceil(c.min / pas) * pas; v <= c.max; v += pas) ok.push(v);
    }
    return choix(ok) * c.echelle;
  }

  function evolution(t) {      // t signé -> "une hausse de 20 %"
    return t > 0 ? "une hausse de " + pc(t) : "une baisse de " + pc(-t);
  }
  function verbe(t) {          // t signé -> "augmente de 20 %"
    return t > 0 ? "augmente de " + pc(t) : "baisse de " + pc(-t);
  }

  /* ---------- Astuces de calcul réutilisables ---------- */

  // Comment calculer t % de v de tête
  function astucePourcentage(t, v) {
    const dix = v / 10, n = nombre;
    switch (t) {
      case 10: return "10 % de " + n(v) + " : on divise par 10 → " + n(dix) + ".";
      case 50: return "50 %, c'est la moitié : " + n(v) + " ÷ 2 = " + n(v / 2) + ".";
      case 25: return "25 %, c'est le quart : " + n(v) + " ÷ 4 = " + n(v / 4) + ".";
      case 75: return "25 % = " + n(v) + " ÷ 4 = " + n(v / 4) + ", donc 75 % = 3 × " + n(v / 4) + " = " + n(3 * v / 4) + ".";
      case 5: return "10 % de " + n(v) + " = " + n(dix) + ", donc 5 % = la moitié = " + n(dix / 2) + ".";
      case 15: return "10 % = " + n(dix) + " et 5 % = " + n(dix / 2) + ", donc 15 % = " + n(dix) + " + " + n(dix / 2) + " = " + n(1.5 * dix) + ".";
      case 100: return "100 % de " + n(v) + ", c'est " + n(v) + " lui-même.";
      default: {
        const k = t / 10;
        return "10 % de " + n(v) + " = " + n(dix) + ", donc " + t + " % = " + k + " × " + n(dix) + " = " + n(k * dix) + ".";
      }
    }
  }

  // Comment calculer a × f de tête, pour un facteur f « parlant »
  const FACTEURS_PARLANTS = [2, 0.5, 1.1, 0.9, 1.5, 1.25, 0.75, 1.2, 0.8];
  function astuceProduit(a, f) {
    const n = nombre, p = arrondi(a * f);
    switch (f) {
      case 2: return "× 2, c'est doubler : " + n(a) + " × 2 = " + n(p) + ".";
      case 0.5: return "× 0,5, c'est prendre la moitié : " + n(a) + " ÷ 2 = " + n(p) + ".";
      case 1.1: return "× 1,1, c'est ajouter le dixième : " + n(a) + " + " + n(a / 10) + " = " + n(p) + ".";
      case 0.9: return "× 0,9, c'est retirer le dixième : " + n(a) + " − " + n(a / 10) + " = " + n(p) + ".";
      case 1.5: return "× 1,5, c'est ajouter la moitié : " + n(a) + " + " + n(a / 2) + " = " + n(p) + ".";
      case 1.25: return "× 1,25, c'est ajouter le quart : " + n(a) + " + " + n(a / 4) + " = " + n(p) + ".";
      case 0.75: return "× 0,75, c'est retirer le quart : " + n(a) + " − " + n(a / 4) + " = " + n(p) + ".";
      case 1.2: return "× 1,2, c'est ajouter deux dixièmes : " + n(a) + " + 2 × " + n(a / 10) + " = " + n(a) + " + " + n(a / 5) + " = " + n(p) + ".";
      case 0.8: return "× 0,8, c'est retirer deux dixièmes : " + n(a) + " − 2 × " + n(a / 10) + " = " + n(a) + " − " + n(a / 5) + " = " + n(p) + ".";
    }
    return null;
  }

  // Produit de deux décimaux : on calcule sans virgule puis on replace
  function astuceSansVirgule(a, b) {
    const da = (String(a).split(".")[1] || "").length, db = (String(b).split(".")[1] || "").length;
    const ia = Math.round(a * Math.pow(10, da)), ib = Math.round(b * Math.pow(10, db));
    const d = da + db;
    return "On calcule sans virgule : " + ia + " × " + ib + " = " + (ia * ib) +
      (d ? ", puis on replace " + (d > 1 ? d + " chiffres" : "1 chiffre") + " après la virgule → " + nombre(arrondi(a * b)) : "") + ".";
  }

  // Comment diviser v par un coefficient multiplicateur cm de tête
  function astuceDivision(v, cm) {
    const n = nombre, r = arrondi(v / cm);
    switch (cm) {
      case 2: return n(v) + " ÷ 2 = " + n(r) + " (la moitié).";
      case 0.5: return "Diviser par 0,5 revient à multiplier par 2 : " + n(v) + " × 2 = " + n(r) + ".";
      case 0.25: return "Diviser par 0,25 revient à multiplier par 4 : " + n(v) + " × 4 = " + n(r) + ".";
      case 1.5: return "1,5 = 3/2, donc diviser par 1,5 revient à multiplier par 2 puis diviser par 3 : " +
        n(v) + " × 2 = " + n(2 * v) + ", puis " + n(2 * v) + " ÷ 3 = " + n(r) + ".";
      case 1.25: return "1,25 = 5/4, donc diviser par 1,25 revient à multiplier par 4 puis diviser par 5 : " +
        n(v) + " × 4 = " + n(4 * v) + ", puis " + n(4 * v) + " ÷ 5 = " + n(r) + ".";
      case 0.75: return "0,75 = 3/4, donc diviser par 0,75 revient à multiplier par 4 puis diviser par 3 : " +
        n(v) + " × 4 = " + n(4 * v) + ", puis " + n(4 * v) + " ÷ 3 = " + n(r) + ".";
      case 0.8: return "0,8 = 4/5, donc diviser par 0,8 revient à multiplier par 5 puis diviser par 4 : " +
        n(v) + " × 5 = " + n(5 * v) + ", puis " + n(5 * v) + " ÷ 4 = " + n(r) + ".";
    }
    // 1,1 ; 1,2 ; 0,9 ; 0,6… : on enlève la virgule
    const cm10 = arrondi(cm * 10);
    return "On multiplie les deux nombres par 10 pour enlever la virgule : " + n(v) + " ÷ " + n(cm) +
      " = " + n(v * 10) + " ÷ " + n(cm10) + " = " + n(r) + ".";
  }

  /* ============================================================
     THÈME : TAUX D'ÉVOLUTION
     ============================================================ */

  const evolutions = [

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
      generer() {
        const hausse = Math.random() < 0.5;
        const t = hausse
          ? dosage([5, 10, 20, 25, 30, 40, 50, 75, 100], [2, 3, 8, 12, 15, 0.5, 2.5, 150, 200])
          : dosage([5, 10, 20, 25, 30, 40, 50, 75], [1, 2, 3, 8, 12, 15, 60, 90, 0.5, 2.5]);
        const cm = arrondi(1 + (hausse ? t : -t) / 100);
        const mot = hausse ? "hausse" : "baisse";
        const c = choix(CONTEXTES);
        const enonce = choix([
          (hausse ? "Augmenter" : "Diminuer") + " de " + pc(t) + ", c'est multiplier par :",
          "Quel est le coefficient multiplicateur associé à une " + mot + " de " + pc(t) + " ?",
          cap(c.nom) + " " + (hausse ? "augmente" : "baisse") + " de " + pc(t) +
            ". Par quel nombre cette valeur est-elle multipliée ?"
        ]);
        const td = nombre(t / 100);
        let astuce = null;
        if (t < 10) {
          astuce = pc(t) + " = " + td + " : attention au zéro après la virgule. " +
            (hausse ? "1 + " + td + " = " + nombre(cm) : "1 − " + td + " = " + nombre(cm)) + ".";
        } else if (!hausse) {
          astuce = "1 − " + td + " : on cherche ce qui manque à " + td + " pour atteindre 1 → " + nombre(cm) +
            " (car " + td + " + " + nombre(cm) + " = 1).";
        } else if (t >= 100) {
          astuce = pc(t) + " = " + td + ", donc 1 + " + td + " = " + nombre(cm) + ".";
        }
        return {
          enonce: enonce,
          type: "nombre",
          reponse: cm,
          reponseAffichee: nombre(cm),
          explication: cap(mot) + " de " + pc(t) + " : CM = 1 " + (hausse ? "+" : "−") + " " +
            td + " = <strong>" + nombre(cm) + "</strong>.",
          astuce: astuce,
          erreurs: [
            [t / 100, "Ça, c'est le taux écrit en décimal. Le coefficient multiplicateur s'obtient en l'ajoutant à 1 (ou en le retirant de 1 pour une baisse)."],
            [arrondi(1 + (hausse ? -t : t) / 100), hausse
              ? "C'est le coefficient d'une baisse. Pour une hausse, on ajoute le taux à 1."
              : "C'est le coefficient d'une hausse. Pour une baisse, on retire le taux de 1."],
            [arrondi(1 + (hausse ? t : -t) / 10), "Attention à l'écriture décimale du taux : " + pc(t) + " = " + td + "."]
          ]
        };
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
      generer() {
        const hausse = Math.random() < 0.5;
        const t = hausse
          ? dosage([5, 10, 20, 25, 30, 40, 50, 100], [2, 3, 8, 12, 15, 24, 33, 75, 150, 200])
          : dosage([5, 10, 20, 25, 30, 40, 50], [1, 3, 12, 15, 16, 24, 60, 75, 90]);
        const ts = hausse ? t : -t;
        const cm = arrondi(1 + ts / 100);
        const ecart = nombre(t / 100);
        const enonce = choix([
          "Multiplier une valeur par " + nombre(cm) + ", c'est lui appliquer un taux d'évolution de :",
          "Une quantité est multipliée par " + nombre(cm) + ". Quel est son taux d'évolution ?",
          "À quel taux d'évolution correspond un coefficient multiplicateur de " + nombre(cm) + " ?"
        ]);
        return {
          enonce: enonce,
          type: "pourcentage",
          consigne: SIGNE,
          reponse: ts,
          reponseAffichee: taux(ts),
          explication: "t = (CM − 1) × 100 = (" + nombre(cm) + " − 1) × 100 = <strong>" + taux(ts) +
            "</strong>. C'est une " + (hausse ? "hausse" : "baisse") + " de " + pc(t) + ".",
          astuce: hausse
            ? nombre(cm) + " = 1 + " + ecart + " : ce qui dépasse 1, c'est " + ecart + " = " + pc(t) + "."
            : "Il manque " + ecart + " à " + nombre(cm) + " pour atteindre 1 (" + nombre(cm) + " + " + ecart +
              " = 1) : c'est une baisse de " + ecart + " = " + pc(t) + ".",
          erreurs: [
            [arrondi(cm * 100), "Le taux n'est pas CM × 100 : on calcule (CM − 1) × 100."],
            [arrondi(-cm * 100), "Le taux n'est pas CM × 100 : on calcule (CM − 1) × 100. Ici, " +
              nombre(cm) + " = 1 − " + ecart + "."]
          ]
        };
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
      generer() {
        const c = choix(CONTEXTES);
        const hausse = Math.random() < 0.5;
        const t = hausse
          ? dosage([10, 20, 25, 50, 100], [5, 15, 30, 40, 60, 75])
          : dosage([10, 20, 25, 50], [5, 15, 30, 40, 60, 75]);
        const ts = hausse ? t : -t;
        const cm = arrondi(1 + ts / 100);
        const v0 = valeurRonde(c, 100 / pgcd(t, 100));
        const v1 = arrondi(v0 * cm);
        const d = arrondi(v0 * t / 100);
        return {
          enonce: cap(c.intro(val(c, v0))) + ". " + cap(c.ce) + " " + verbe(ts) +
            ". Quelle est sa nouvelle valeur (en " + c.unite + ") ?",
          type: "nombre",
          reponse: v1,
          reponseAffichee: val(c, v1),
          explication: "On calcule " + pc(t) + " de " + nombre(v0) + " : " + nombre(d) + ". Puis " + nombre(v0) +
            (hausse ? " + " : " − ") + nombre(d) + " = <strong>" + val(c, v1) + "</strong>.<br>" +
            "(Avec le coefficient multiplicateur : " + nombre(v0) + " × " + nombre(cm) + " = " + nombre(v1) + ".)",
          astuce: astucePourcentage(t, v0),
          erreurs: [
            [d, "Tu as calculé la variation, pas la nouvelle valeur : il faut encore " +
              (hausse ? "l'ajouter à" : "la retirer de") + " la valeur de départ."],
            [arrondi(v0 * (1 - ts / 100)), hausse
              ? "C'est le résultat d'une baisse. Ici, la valeur augmente."
              : "C'est le résultat d'une hausse. Ici, la valeur baisse."]
          ]
        };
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
      generer() {
        const c = choix(CONTEXTES);
        const hausse = Math.random() < 0.5;
        const t = hausse ? dosage([20, 25, 50, 100], [10]) : dosage([20, 25, 50, 75], [10, 40]);
        const ts = hausse ? t : -t;
        const cm = arrondi(1 + ts / 100);
        const v0 = valeurRonde(c, 100 / pgcd(t, 100));
        const v1 = arrondi(v0 * cm);
        return {
          enonce: "Après " + evolution(ts) + ", " + c.intro(val(c, v1)) +
            ". Quelle était la valeur de départ (en " + c.unite + ") ?",
          type: "nombre",
          reponse: v0,
          reponseAffichee: val(c, v0),
          explication: "V<sub>départ</sub> × " + nombre(cm) + " = " + nombre(v1) + ", donc V<sub>départ</sub> = " +
            nombre(v1) + " ÷ " + nombre(cm) + " = <strong>" + val(c, v0) + "</strong>.<br>" +
            "Vérification : " + nombre(v0) + " × " + nombre(cm) + " = " + nombre(v1) + ".",
          astuce: astuceDivision(v1, cm),
          erreurs: [
            [arrondi(v1 * (1 - ts / 100)), "On ne peut pas " + (hausse ? "retirer" : "ajouter") + " " + pc(t) +
              " à la valeur d'arrivée : ce pourcentage portait sur la valeur de départ. On divise par le coefficient multiplicateur."],
            [arrondi(v1 * cm), "Tu as appliqué l'évolution une deuxième fois. Pour remonter à la valeur de départ, on divise par le coefficient multiplicateur."]
          ]
        };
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
      generer() {
        const c = choix(CONTEXTES);
        const hausse = Math.random() < 0.5;
        const t = hausse
          ? dosage([10, 20, 25, 50, 100], [5, 30, 40, 60, 75, 150, 200])
          : dosage([10, 20, 25, 50, 75], [5, 30, 40, 60, 80, 90]);
        const ts = hausse ? t : -t;
        const v0 = valeurRonde(c, 100 / pgcd(t, 100));
        const v1 = arrondi(v0 * (1 + ts / 100));
        const ecart = Math.abs(v1 - v0);
        const g = pgcd(ecart, v0), a = ecart / g, b = v0 / g;
        const fraction = b === 1 ? String(a) : a + "/" + b;
        return {
          enonce: cap(c.nom) + " passe de " + val(c, v0) + " à " + val(c, v1) + ". Quel est le taux d'évolution ?",
          type: "pourcentage",
          consigne: SIGNE,
          reponse: ts,
          reponseAffichee: taux(ts),
          explication: "t = (" + nombre(v1) + " − " + nombre(v0) + ") ÷ " + nombre(v0) + " × 100 = " +
            nombre(v1 - v0) + " ÷ " + nombre(v0) + " × 100 = <strong>" + taux(ts) + "</strong>.",
          astuce: "L'écart est de " + nombre(ecart) + ". On l'écrit sur la valeur de départ et on simplifie : " +
            nombre(ecart) + "/" + nombre(v0) + " = " + fraction + (b === 1 ? "" : " = " + t + "/100") + " = " + pc(t) + "." +
            (hausse ? "" : " C'est une baisse, donc le taux est négatif : " + taux(ts) + "."),
          erreurs: [
            [arrondi((v1 - v0) / v1 * 100), "On divise par la valeur de départ, pas par la valeur d'arrivée."],
            [arrondi(v1 - v0), "Ça, c'est la variation en " + c.unite + ". Pour le taux, on la divise par la valeur de départ, puis on multiplie par 100."],
            [arrondi(v1 / v0 * 100), "Tu as calculé V<sub>arrivée</sub> ÷ V<sub>départ</sub> × 100 : il faut retirer 1 au quotient avant de multiplier par 100."]
          ]
        };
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
      generer() {
        const FACILES = [1.1, 1.2, 1.5, 2, 0.9, 0.8, 0.5];
        const DIFFICILES = [1.25, 1.3, 0.75, 0.7, 0.6];
        const difficile = Math.random() < PART_DIFFICILE;
        let c1, c2, p;
        do {
          c1 = choix(FACILES);
          c2 = choix(difficile ? FACILES.concat(DIFFICILES) : FACILES);
          if (Math.random() < 0.5) { const tmp = c1; c1 = c2; c2 = tmp; }
          p = arrondi(c1 * c2);
        } while (!Number.isInteger(arrondi(p * 100, 6)));      // au plus 2 décimales
        const t1 = arrondi((c1 - 1) * 100), t2 = arrondi((c2 - 1) * 100), tg = arrondi((p - 1) * 100);
        const c = choix(CONTEXTES);
        let debut;
        if (c1 === c2 && Math.random() < 0.5) {
          debut = cap(c.nom) + " " + verbe(t1) + " deux années de suite.";
        } else {
          debut = Math.random() < 0.5
            ? cap(c.nom) + " " + verbe(t1) + ", puis " + verbe(t2) + "."
            : "Une valeur subit " + evolution(t1) + ", puis " + evolution(t2) + ".";
        }
        // Astuce : on choisit le facteur le plus « parlant »
        const f = FACTEURS_PARLANTS.find(function (x) { return x === c2 || x === c1; });
        const astuce = f !== undefined
          ? astuceProduit(f === c2 ? c1 : c2, f)
          : astuceSansVirgule(c1, c2);
        const demandeCM = Math.random() < 0.5;
        const calcul = "On multiplie les coefficients : " + nombre(c1) + " × " + nombre(c2) + " = ";
        if (demandeCM) {
          return {
            enonce: debut + " Quel est le coefficient multiplicateur global ?",
            type: "nombre",
            reponse: p,
            reponseAffichee: nombre(p),
            explication: calcul + "<strong>" + nombre(p) + "</strong>.<br>Cela correspond à un taux global de " + taux(tg) + ".",
            astuce: astuce,
            erreurs: [
              [arrondi(1 + (t1 + t2) / 100), "Les taux ne s'additionnent pas : on multiplie les coefficients multiplicateurs."],
              [arrondi(c1 + c2), "On multiplie les coefficients, on ne les additionne pas."]
            ]
          };
        }
        return {
          enonce: debut + " Quel est le taux d'évolution global ?",
          type: "pourcentage",
          consigne: SIGNE,
          reponse: tg,
          reponseAffichee: taux(tg),
          explication: calcul + nombre(p) + ".<br>Taux global : (" + nombre(p) + " − 1) × 100 = <strong>" + taux(tg) + "</strong>.",
          astuce: astuce,
          erreurs: [
            [arrondi(t1 + t2), "Les taux ne s'additionnent pas : on multiplie les coefficients multiplicateurs, puis on revient au taux."],
            [arrondi(p * 100), "C'est le coefficient global × 100 : il faut d'abord lui retirer 1."]
          ]
        };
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
      generer() {
        const FACILES = [[0.5, 2], [2, 0.5], [0.8, 1.25], [1.25, 0.8]];
        const DIFFICILES = [[0.25, 4], [4, 0.25], [0.4, 2.5], [2.5, 0.4], [0.2, 5], [5, 0.2]];
        const ASTUCES = {
          "2": "1 ÷ 2 = 0,5 (la moitié de 1).",
          "0.5": "1 ÷ 0,5 = 2 : il y a deux fois 0,5 dans 1.",
          "0.8": "1 ÷ 0,8 = 10 ÷ 8 = 1,25. À retenir : 0,8 × 1,25 = 1.",
          "1.25": "1 ÷ 1,25 = 0,8 : à retenir, 0,8 × 1,25 = 1.",
          "4": "1 ÷ 4 = 0,25 (le quart de 1).",
          "0.25": "1 ÷ 0,25 = 4 : il y a quatre fois 0,25 dans 1.",
          "0.4": "1 ÷ 0,4 = 10 ÷ 4 = 2,5.",
          "2.5": "1 ÷ 2,5 = 10 ÷ 25 = 0,4.",
          "0.2": "1 ÷ 0,2 = 10 ÷ 2 = 5.",
          "5": "1 ÷ 5 = 0,2 (un cinquième)."
        };
        const paire = dosage(FACILES, DIFFICILES), cm = paire[0], cr = paire[1];
        const t = arrondi((cm - 1) * 100), tr = arrondi((cr - 1) * 100);
        const verif = "<br>Vérification : " + nombre(cm) + " × " + nombre(cr) + " = 1.";
        const astuce = ASTUCES[String(cm)];
        if (Math.random() < 0.35) {
          return {
            enonce: "Une valeur est multipliée par " + nombre(cm) +
              ". Par quel nombre faut-il ensuite la multiplier pour revenir à la valeur de départ ?",
            type: "nombre",
            reponse: cr,
            reponseAffichee: nombre(cr),
            explication: "Le coefficient réciproque est 1 ÷ " + nombre(cm) + " = <strong>" + nombre(cr) + "</strong>." + verif,
            astuce: astuce,
            erreurs: [
              [arrondi(2 - cm), "Ce n'est pas le bon coefficient : il faut calculer 1 ÷ " + nombre(cm) + "."]
            ]
          };
        }
        const c = choix(CONTEXTES);
        const enonce = Math.random() < 0.5
          ? cap(c.nom) + " " + verbe(t) + ". Quel taux d'évolution faut-il ensuite appliquer pour revenir à la valeur de départ ?"
          : "Une valeur subit " + evolution(t) + ". Quel est le taux d'évolution réciproque, qui la ramène à sa valeur de départ ?";
        return {
          enonce: enonce,
          type: "pourcentage",
          consigne: SIGNE,
          reponse: tr,
          reponseAffichee: taux(tr),
          explication: "CM = " + nombre(cm) + ". Le coefficient réciproque est 1 ÷ " + nombre(cm) + " = " + nombre(cr) +
            ", soit un taux de (" + nombre(cr) + " − 1) × 100 = <strong>" + taux(tr) + "</strong>." + verif,
          astuce: astuce,
          erreurs: [
            [-t, "Compenser " + evolution(t) + " par " + evolution(-t) + " ne suffit pas : il faut calculer 1 ÷ CM, puis revenir au taux."]
          ]
        };
      }
    }
  ];

  /* ============================================================
     OUTILS COMMUNS AUX THÈMES SUIVANTS
     ============================================================ */

  // Fraction affichée sur deux étages
  function F(a, b) {
    return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>';
  }
  function simplifier(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = pgcd(n, d) || 1;
    return [n / g, d / g];
  }
  // Fraction simplifiée, en texte (« −7/15 ») ou en affichage (deux étages)
  function fracTexte(n, d) {
    const s = simplifier(n, d);
    return s[1] === 1 ? nombre(s[0]) : (s[0] < 0 ? "−" : "") + Math.abs(s[0]) + "/" + s[1];
  }
  function fracHTML(n, d) {
    const s = simplifier(n, d);
    return s[1] === 1 ? nombre(s[0]) : (s[0] < 0 ? "−" : "") + F(Math.abs(s[0]), s[1]);
  }
  // Nombre relatif entre parenthèses s'il est négatif : (−3)
  function rel(n) { return n < 0 ? "(" + nombre(n) + ")" : nombre(n); }
  // « d'élèves », « de clients »
  function de(nom) { return /^[aeiouyéèêh]/i.test(nom) ? "d'" + nom : "de " + nom; }
  function ppcm(a, b) { return a * b / pgcd(a, b); }

  // Monôme c·x^d en texte ; premier = sans signe « + » devant
  function monome(c, d, premier) {
    const abs = Math.abs(c);
    const coef = d === 0 ? nombre(abs) : (abs === 1 ? "" : nombre(abs));
    const lettre = d === 0 ? "" : d === 1 ? "x" : "x²";
    const signe = c < 0 ? (premier ? "−" : " − ") : (premier ? "" : " + ");
    return signe + coef + lettre;
  }
  // Liste de termes [coef, degré] dans l'ordre donné : « 5x + 3 − 2x »
  function termes(liste) {
    let s = "";
    liste.forEach(function (t, i) { s += monome(t[0], t[1], i === 0); });
    return s || "0";
  }
  // Polynôme [c0, c1, c2] écrit du plus haut degré au plus bas
  function poly(c) {
    const liste = [];
    for (let d = c.length - 1; d >= 0; d--) if (c[d]) liste.push([c[d], d]);
    return termes(liste);
  }
  function fonctionPoly(c) {
    return function (e) { return c[0] + (c[1] || 0) * e.x + (c[2] || 0) * e.x * e.x; };
  }
  // Expression du premier degré ax + b, pour les parenthèses : « 2x − 3 »
  function affine(a, b) { return termes([[a, 1], [b, 0]].filter(function (t) { return t[0] !== 0; })); }

  /* ============================================================
     THÈME : PROPORTIONS ET POURCENTAGES
     ============================================================ */

  const POPULATIONS = [
    { nom: "élèves", lieu: "un lycée", du: "du lycée",
      qualites: ["sont demi-pensionnaires", "pratiquent un sport", "viennent en bus", "sont en filière STMG"] },
    { nom: "salariés", lieu: "une entreprise", du: "de l'entreprise",
      qualites: ["travaillent à temps partiel", "sont des cadres", "viennent à vélo"] },
    { nom: "clients", lieu: "un magasin", du: "du magasin",
      qualites: ["ont la carte de fidélité", "paient sans contact", "ont acheté en promotion"] },
    { nom: "adhérents", lieu: "un club de sport", du: "du club",
      qualites: ["ont moins de 18 ans", "pratiquent la natation", "font de la compétition"] },
    { nom: "spectateurs", lieu: "une salle de concert", du: "de la salle",
      qualites: ["ont acheté leur billet en ligne", "sont venus en train", "ont moins de 25 ans"] }
  ];
  const EFFECTIFS = [20, 40, 50, 60, 80, 100, 120, 150, 200, 240, 250, 300, 400, 500, 600, 800, 1000, 1200];
  function effectif(p, max) {
    const ok = EFFECTIFS.filter(function (N) { return Number.isInteger(arrondi(N * p / 100, 6)) && N <= (max || 1e9); });
    return choix(ok);
  }

  // Comment retrouver le total (100 %) quand p % correspondent à n
  function astuceTout(p, n) {
    const N = arrondi(n * 100 / p), nb = nombre;
    switch (p) {
      case 10: return "10 % correspondent à " + nb(n) + " : le total (100 %) est 10 fois plus grand : " + nb(n) + " × 10 = " + nb(N) + ".";
      case 20: return "20 % correspondent à " + nb(n) + ". Comme 5 × 20 % = 100 %, le total vaut 5 × " + nb(n) + " = " + nb(N) + ".";
      case 25: return "25 %, c'est le quart : le total est 4 fois plus grand : " + nb(n) + " × 4 = " + nb(N) + ".";
      case 50: return "50 %, c'est la moitié : le total est le double : " + nb(n) + " × 2 = " + nb(N) + ".";
      case 4: return "Comme 25 × 4 % = 100 %, le total vaut 25 × " + nb(n) + " = " + nb(N) + ".";
      case 5: return "Comme 20 × 5 % = 100 %, le total vaut 20 × " + nb(n) + " = " + nb(N) + ".";
      case 75: return "75 %, ce sont trois quarts : un quart vaut " + nb(n) + " ÷ 3 = " + nb(n / 3) + ", et le total (4 quarts) vaut 4 × " + nb(n / 3) + " = " + nb(N) + ".";
      default: {
        const k = p / 10, dix = n / k;
        return p + " % correspondent à " + nb(n) + ", donc 10 % correspondent à " + nb(n) + " ÷ " + k + " = " + nb(dix) +
          ", et 100 % à 10 × " + nb(dix) + " = " + nb(N) + ".";
      }
    }
  }

  const proportions = [

    /* ---------- 1. Calculer une proportion en % ---------- */
    {
      id: "prop-calculer",
      titre: "Calculer une proportion en %",
      fiche: `
        <p>La proportion d'une partie dans un ensemble, c'est :</p>
        <div class="formule">p = <sup>effectif de la partie</sup>⁄<sub>effectif total</sub></div>
        <p>On l'exprime en % en multipliant par 100.</p>
        <p class="exemple"><strong>Exemple</strong><br>
          50 élèves sur 200 viennent en bus : p = 50 ÷ 200 = 0,25 = 25 %.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On écrit la fraction et on la simplifie : 50/200 = 1/4 = 25/100 = 25 %.<br>
          À connaître : 1/2 = 50 % · 1/4 = 25 % · 3/4 = 75 % · 1/5 = 20 % · 1/10 = 10 %</p>
        <p class="piege"><strong>Piège</strong> : on divise la partie par le total, et pas l'inverse.</p>`,
      generer() {
        const pop = choix(POPULATIONS), qual = choix(pop.qualites);
        const p = dosage([10, 20, 25, 50, 75], [5, 12, 15, 30, 35, 40, 60, 80]);
        const N = effectif(p), n = arrondi(N * p / 100);
        const s = simplifier(n, N);
        const frac = s[1] === 1 ? String(s[0]) : s[0] + "/" + s[1];
        return {
          enonce: choix([
            "Dans " + pop.lieu + " de " + nombre(N) + " " + pop.nom + ", " + nombre(n) + " " + qual +
              ". Quelle proportion des " + pop.nom + " " + pop.du + " " + qual + " ?",
            "Sur les " + nombre(N) + " " + pop.nom + " " + pop.du + ", " + nombre(n) + " " + qual +
              ". Quelle proportion cela représente-t-il ?"
          ]),
          type: "pourcentage",
          reponse: p,
          reponseAffichee: pc(p),
          explication: "Proportion = partie ÷ total = " + nombre(n) + " ÷ " + nombre(N) + " = " + nombre(p / 100) +
            " = <strong>" + pc(p) + "</strong>.",
          astuce: "On écrit la fraction et on la simplifie : " + nombre(n) + "/" + nombre(N) + " = " + frac +
            (s[1] === 100 ? "" : " = " + nombre(p) + "/100") + " = " + pc(p) + ".",
          erreurs: [
            [n, "C'est l'effectif de la partie, pas la proportion : on le divise par l'effectif total."],
            [arrondi(N / n * 100), "Tu as divisé le total par la partie : c'est partie ÷ total."],
            [arrondi(p / 100), "C'est la proportion en écriture décimale. En %, on multiplie par 100."]
          ]
        };
      }
    },

    /* ---------- 2. Calculer une partie ---------- */
    {
      id: "prop-partie",
      titre: "Calculer une partie (appliquer un pourcentage)",
      fiche: `
        <p>Prendre <em>p</em> % d'une quantité, c'est la multiplier par <sup>p</sup>⁄<sub>100</sub> :</p>
        <div class="formule">partie = <sup>p</sup>⁄<sub>100</sub> × total</div>
        <p class="exemple"><strong>Exemples</strong><br>
          25 % de 480 = 0,25 × 480 = 120.<br>
          Remise de 20 % sur 60 € : 0,2 × 60 = 12 € de remise.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          10 % : on divise par 10 · 20 % : deux fois 10 %<br>
          5 % : la moitié de 10 % · 15 % : 10 % + 5 %<br>
          25 % : le quart · 50 % : la moitié · 75 % : trois quarts</p>
        <p class="piege"><strong>Piège</strong> : on demande la partie (le montant de la remise), pas ce qui reste.</p>`,
      generer() {
        const p = dosage([10, 20, 25, 50, 75], [5, 15, 30, 40, 60]);
        const variante = choix(["abstrait", "population", "remise"]);
        const N = effectif(p, variante === "remise" ? 400 : undefined), n = arrondi(N * p / 100);
        let enonce, unite = "", reste;
        if (variante === "abstrait") {
          enonce = "Calculer " + pc(p) + " de " + nombre(N) + ".";
          reste = "C'est ce qui reste (" + pc(100 - p) + "), pas " + pc(p) + " de " + nombre(N) + ".";
        } else if (variante === "population") {
          const pop = choix(POPULATIONS), qual = choix(pop.qualites);
          enonce = "Dans " + pop.lieu + " de " + nombre(N) + " " + pop.nom + ", " + pc(p) + " " + qual +
            ". Combien " + de(pop.nom) + " " + qual + " ?";
          reste = "C'est le nombre " + de(pop.nom) + " qui ne sont pas concernés (" + pc(100 - p) + ").";
        } else {
          unite = " €";
          enonce = "Un article coûte " + nombre(N) + " €. Il bénéficie d'une remise de " + pc(p) +
            ". Quel est le montant de la remise (en €) ?";
          reste = "C'est le nouveau prix. On demande le montant de la remise.";
        }
        return {
          enonce: enonce,
          type: "nombre",
          reponse: n,
          reponseAffichee: nombre(n) + unite,
          explication: pc(p) + " de " + nombre(N) + " = " + nombre(p / 100) + " × " + nombre(N) + " = <strong>" + nombre(n) + unite + "</strong>.",
          astuce: astucePourcentage(p, N),
          erreurs: [
            [arrondi(N - n), reste],
            [arrondi(N * p), "Tu as oublié de diviser par 100 : " + pc(p) + " = " + nombre(p / 100) + "."]
          ]
        };
      }
    },

    /* ---------- 3. Retrouver le tout ---------- */
    {
      id: "prop-tout",
      titre: "Retrouver le total connaissant une partie",
      fiche: `
        <p>Si <em>p</em> % du total correspondent à une partie connue :</p>
        <div class="formule">total = partie ÷ <sup>p</sup>⁄<sub>100</sub></div>
        <p class="exemple"><strong>Exemple</strong><br>
          120 élèves représentent 25 % du lycée : total = 120 ÷ 0,25 = 480 élèves.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On cherche combien de fois <em>p</em> % « rentrent » dans 100 % :<br>
          25 % → 4 fois (× 4) · 20 % → 5 fois (× 5) · 10 % → × 10 · 50 % → × 2 · 5 % → × 20<br>
          Autre méthode : on calcule d'abord ce que vaut 10 % (ou 1 %).</p>
        <p class="piege"><strong>Piège</strong> : la valeur donnée est déjà la partie. On ne calcule pas <em>p</em> % de cette valeur.</p>`,
      generer() {
        const p = dosage([10, 20, 25, 50], [4, 5, 30, 40, 60, 75]);
        const N = effectif(p), n = arrondi(N * p / 100);
        let enonce;
        if (Math.random() < 0.75) {
          const pop = choix(POPULATIONS), qual = choix(pop.qualites);
          enonce = "Dans " + pop.lieu + ", " + nombre(n) + " " + pop.nom + " " + qual + ", ce qui représente " + pc(p) +
            " des " + pop.nom + ". Quel est le nombre total " + de(pop.nom) + " " + pop.du + " ?";
        } else {
          enonce = nombre(n) + " représente " + pc(p) + " d'un nombre. Quel est ce nombre ?";
        }
        return {
          enonce: enonce,
          type: "nombre",
          reponse: N,
          reponseAffichee: nombre(N),
          explication: "Total × " + nombre(p / 100) + " = " + nombre(n) + ", donc total = " + nombre(n) + " ÷ " + nombre(p / 100) +
            " = <strong>" + nombre(N) + "</strong>.<br>Vérification : " + pc(p) + " de " + nombre(N) + " = " + nombre(n) + ".",
          astuce: astuceTout(p, n),
          erreurs: [
            [arrondi(n * p / 100), "Tu as calculé " + pc(p) + " de " + nombre(n) + ". Mais " + nombre(n) + " est déjà la partie : on cherche le total."],
            [arrondi(n * p), "Il faut diviser par " + nombre(p / 100) + " (et pas multiplier par " + p + ")."]
          ]
        };
      }
    },

    /* ---------- 4. Écrire une proportion autrement ---------- */
    {
      id: "prop-ecritures",
      titre: "Écrire une proportion autrement (décimal, fraction, %)",
      fiche: `
        <p>Une même proportion peut s'écrire de trois façons :</p>
        <div class="formule">25 % = <sup>25</sup>⁄<sub>100</sub> = <sup>1</sup>⁄<sub>4</sub> = 0,25</div>
        <p class="exemple"><strong>Méthodes</strong><br>
          % → décimal : on divise par 100 (35 % = 0,35)<br>
          décimal → % : on multiplie par 100 (0,4 = 40 %)<br>
          fraction → % : on cherche une fraction égale sur 100 (3/5 = 60/100 = 60 %)<br>
          % → fraction : on écrit sur 100 et on simplifie (75 % = 75/100 = 3/4)</p>
        <p class="calcul"><strong>À connaître par cœur</strong><br>
          la moitié = 1/2 = 50 % · le quart = 1/4 = 25 % · les trois quarts = 3/4 = 75 %<br>
          le cinquième = 1/5 = 20 % · le dixième = 1/10 = 10 %</p>
        <p class="piege"><strong>Piège</strong> : diviser par 100, c'est décaler la virgule de 2 rangs (5 % = 0,05 et pas 0,5).</p>`,
      generer() {
        const FACILES = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]];
        const DIFFICILES = [[1, 20], [3, 20], [7, 20], [1, 8], [3, 8], [1, 25], [6, 25], [1, 100], [3, 50]];
        const NOMS = { "1/2": "la moitié", "1/4": "le quart", "3/4": "les trois quarts", "1/5": "le cinquième", "1/10": "le dixième" };
        const f = dosage(FACILES, DIFFICILES), a = f[0], b = f[1];
        const p = arrondi(100 * a / b), d = arrondi(a / b);
        const k = 100 % b === 0 ? 100 / b : null;
        const sur100 = k ? F(a, b) + " = " + F(a + " × " + k, b + " × " + k) + " = " + F(nombre(p), 100) : null;
        const nom = NOMS[a + "/" + b];
        const variantes = ["pc-dec", "dec-pc", "frac-pc", "pc-frac", "frac-dec"];
        if (nom) variantes.push("nom-pc", "nom-pc");
        const v = choix(variantes);
        if (v === "pc-dec") return {
          enonce: "Écrire " + pc(p) + " sous forme décimale.",
          type: "nombre", forme: "decimal", reponse: d, reponseAffichee: nombre(d),
          explication: pc(p) + " = " + F(nombre(p), 100) + " = <strong>" + nombre(d) + "</strong>.",
          astuce: "Diviser par 100, c'est décaler la virgule de 2 rangs vers la gauche : " + nombre(p) + " → " + nombre(d) + ".",
          erreurs: [[arrondi(p / 10), "Diviser par 100 : on décale la virgule de 2 rangs, pas d'un seul."],
                    [p, "Il faut diviser par 100."]]
        };
        if (v === "dec-pc") return {
          enonce: "Écrire " + nombre(d) + " sous forme de pourcentage.",
          type: "pourcentage", reponse: p, reponseAffichee: pc(p),
          explication: nombre(d) + " = " + F(nombre(p), 100) + " = <strong>" + pc(p) + "</strong>.",
          astuce: "Multiplier par 100, c'est décaler la virgule de 2 rangs vers la droite : " + nombre(d) + " → " + nombre(p) + ".",
          erreurs: [[arrondi(d * 10), "Multiplier par 100 : on décale la virgule de 2 rangs, pas d'un seul."],
                    [d, "Pour passer en %, on multiplie par 100."]]
        };
        if (v === "frac-pc") return {
          enonce: "Écrire " + F(a, b) + " sous forme de pourcentage.",
          type: "pourcentage", reponse: p, reponseAffichee: pc(p),
          explication: (sur100 ? sur100 : F(a, b) + " = " + a + " ÷ " + b + " = " + nombre(d) + " = " + F(nombre(p), 100)) +
            " = <strong>" + pc(p) + "</strong>.",
          astuce: k ? "On multiplie le numérateur et le dénominateur par " + k + " pour obtenir un dénominateur de 100." : null,
          erreurs: [[d, "C'est l'écriture décimale. En %, on multiplie par 100."]]
        };
        if (v === "pc-frac") {
          const g = pgcd(Math.round(p * 10), 1000) / 10;
          return {
            enonce: "Écrire " + pc(p) + " sous forme de fraction irréductible.",
            type: "fraction", reponse: d, reponseAffichee: a + "/" + b,
            explication: pc(p) + " = " + F(nombre(p), 100) + " = <strong>" + F(a, b) + "</strong>" +
              (Number.isInteger(p) ? " (on simplifie par " + nombre(100 / b) + ")." : "."),
            astuce: Number.isInteger(p) ? "On divise le numérateur et le dénominateur par " + nombre(100 / b) + " : " +
              nombre(p) + " ÷ " + nombre(100 / b) + " = " + a + " et 100 ÷ " + nombre(100 / b) + " = " + b + "." : null,
            erreurs: []
          };
        }
        if (v === "frac-dec") return {
          enonce: "Écrire " + F(a, b) + " sous forme décimale.",
          type: "nombre", forme: "decimal", reponse: d, reponseAffichee: nombre(d),
          explication: F(a, b) + " = " + a + " ÷ " + b + " = <strong>" + nombre(d) + "</strong>.",
          astuce: sur100 ? "On écrit la fraction sur 100 : " + sur100 + " = " + nombre(d) + "." : null,
          erreurs: [[arrondi(b / a), "Tu as divisé " + b + " par " + a + " : c'est " + a + " ÷ " + b + "."]]
        };
        return {
          enonce: cap(nom) + " d'une quantité, cela représente quel pourcentage de cette quantité ?",
          type: "pourcentage", reponse: p, reponseAffichee: pc(p),
          explication: cap(nom) + " = " + F(a, b) + " = " + nombre(d) + " = <strong>" + pc(p) + "</strong>.",
          astuce: null,
          erreurs: [[d, "C'est l'écriture décimale. En %, on multiplie par 100."]]
        };
      }
    },

    /* ---------- 5. Proportion de proportion ---------- */
    {
      id: "prop-de-prop",
      titre: "Proportion de proportion",
      fiche: `
        <p>Si une partie représente p<sub>1</sub> d'un ensemble, et qu'une sous-partie représente p<sub>2</sub> de cette partie, alors la sous-partie représente :</p>
        <div class="formule">p = p<sub>1</sub> × p<sub>2</sub></div>
        <p class="exemple"><strong>Exemples</strong><br>
          40 % des élèves sont externes, et 60 % des externes viennent en bus :<br>
          0,4 × 0,6 = 0,24 → 24 % des élèves sont externes et viennent en bus.<br>
          Le tiers du quart : 1/3 × 1/4 = 1/12.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          60 % de 40 % : 10 % de 40 = 4, donc 60 % de 40 = 6 × 4 = 24, soit 24 %.</p>
        <p class="piege"><strong>Piège</strong> : on multiplie les proportions, on ne les additionne pas.</p>`,
      generer() {
        if (Math.random() < 0.3) {
          const FR = [[1, 2, "la moitié", "de la moitié"], [1, 3, "le tiers", "du tiers"], [1, 4, "le quart", "du quart"],
                      [1, 5, "le cinquième", "du cinquième"], [3, 4, "les trois quarts", "des trois quarts"],
                      [2, 3, "les deux tiers", "des deux tiers"]];
          const f1 = choix(FR), f2 = choix(FR);
          const n = f1[0] * f2[0], d = f1[1] * f2[1];
          return {
            enonce: "Quelle fraction représente " + f1[2] + " " + f2[3] + " ?",
            type: "fraction", reponse: n / d, reponseAffichee: fracTexte(n, d),
            explication: cap(f1[2]) + " " + f2[3] + " : " + F(f1[0], f1[1]) + " × " + F(f2[0], f2[1]) + " = " +
              F(n, d) + (pgcd(n, d) > 1 ? " = " + fracHTML(n, d) : "") + ". Réponse : <strong>" + fracHTML(n, d) + "</strong>.",
            astuce: "On multiplie les numérateurs entre eux et les dénominateurs entre eux.",
            erreurs: [[arrondi(f1[0] / f1[1] + f2[0] / f2[1]), "On ne les additionne pas : « " + f1[2] + " " + f2[3] + " », c'est une multiplication."]]
          };
        }
        const CONTEXTES2 = [
          { pop: "élèves", lieu: "un lycée", du: "du lycée", g1: "sont externes", q: "viennent en bus" },
          { pop: "salariés", lieu: "une entreprise", du: "de l'entreprise", g1: "sont des cadres", q: "travaillent à temps partiel" },
          { pop: "clients", lieu: "un magasin", du: "du magasin", g1: "ont la carte de fidélité", q: "paient sans contact" },
          { pop: "adhérents", lieu: "un club de sport", du: "du club", g1: "sont mineurs", q: "font de la compétition" },
          { pop: "spectateurs", lieu: "une salle de concert", du: "de la salle", g1: "ont acheté leur billet en ligne", q: "ont moins de 25 ans" }
        ];
        const c = choix(CONTEXTES2);
        const difficile = Math.random() < PART_DIFFICILE;
        let p1, p2, r;
        do {
          p1 = choix(difficile ? [15, 30, 40, 60, 75] : [20, 40, 50, 60, 80]);
          p2 = choix(difficile ? [15, 30, 40, 60, 75] : [10, 20, 25, 50]);
          r = arrondi(p1 * p2 / 100);
        } while (!Number.isInteger(arrondi(r * 10, 6)));
        return {
          enonce: "Dans " + c.lieu + ", " + pc(p1) + " des " + c.pop + " " + c.g1 + ". Parmi eux, " + pc(p2) + " " + c.q +
            ". Quelle proportion des " + c.pop + " " + c.du + " " + c.g1 + " et " + c.q + " ?",
          type: "pourcentage", reponse: r, reponseAffichee: pc(r),
          explication: "On multiplie les proportions : " + nombre(p1 / 100) + " × " + nombre(p2 / 100) + " = " + nombre(r / 100) +
            ", soit <strong>" + pc(r) + "</strong>.",
          astuce: "On calcule " + pc(p2) + " de " + nombre(p1) + ". " + astucePourcentage(p2, p1) + " Donc " + pc(r) + ".",
          erreurs: [
            [p1, "C'est la première proportion seulement : il faut encore en prendre " + pc(p2) + "."],
            [p2, "C'est la proportion parmi ceux qui " + c.g1 + " seulement, pas parmi tous les " + c.pop + "."],
            [arrondi(p1 + p2), "On ne les additionne pas : on multiplie les proportions."]
          ]
        };
      }
    }
  ];

  /* ============================================================
     THÈME : CALCUL NUMÉRIQUE
     ============================================================ */

  const calculNumerique = [

    /* ---------- 1. Additionner, soustraire des fractions ---------- */
    {
      id: "num-fractions-somme",
      titre: "Additionner, soustraire des fractions",
      fiche: `
        <p>Pour additionner ou soustraire des fractions, on les met d'abord au <strong>même dénominateur</strong>, puis on additionne (ou soustrait) les numérateurs :</p>
        <div class="formule"><sup>a</sup>⁄<sub>d</sub> + <sup>b</sup>⁄<sub>d</sub> = <sup>a + b</sup>⁄<sub>d</sub></div>
        <p class="exemple"><strong>Exemples</strong><br>
          2/7 + 3/7 = 5/7<br>
          2/3 − 1/6 = 4/6 − 1/6 = 3/6 = 1/2<br>
          4/5 − 1/3 = 12/15 − 5/15 = 7/15</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Si un dénominateur est un multiple de l'autre, on ne transforme qu'une fraction.<br>
          Sinon, on prend le produit des dénominateurs (5 × 3 = 15).<br>
          Un entier s'écrit comme une fraction : 1 = 3/3, 2 = 6/3.</p>
        <p class="piege"><strong>Piège</strong> : on n'additionne jamais les dénominateurs. 1/2 + 1/3 n'est pas 2/5.</p>`,
      generer() {
        const plus = Math.random() < 0.5, op = plus ? " + " : " − ", sg = plus ? 1 : -1;
        let a, b1, c, b2, enonce, n, d, explication, astuce, erreurs = [];
        const forme = Math.random() < PART_DIFFICILE ? "premiers" : choix(["meme", "multiple", "multiple", "entier"]);
        if (forme === "entier") {
          const k = entier(1, 3); b2 = choix([2, 3, 4, 5]);
          do { c = entier(1, b2 - 1); } while (pgcd(c, b2) !== 1);
          n = k * b2 + sg * c; d = b2;
          enonce = "Calculer : " + k + op + F(c, b2) + ".";
          explication = k + " = " + F(k * b2, b2) + ", donc " + F(k * b2, b2) + op + F(c, b2) + " = " + F(n, d) +
            (pgcd(n, d) > 1 ? " = " + fracHTML(n, d) : "") + ". Réponse : <strong>" + fracHTML(n, d) + "</strong>.";
          astuce = "On écrit l'entier comme une fraction de même dénominateur : " + k + " = " + k * b2 + "/" + b2 + ".";
          erreurs.push([arrondi((k + sg * c) / b2), k + " = " + k * b2 + "/" + b2 + " : on ajoute " + k * b2 + "/" + b2 + ", pas " + k + "/" + b2 + "."]);
          return { enonce: enonce, type: "fraction", reponse: n / d, reponseAffichee: fracTexte(n, d), explication: explication, astuce: astuce, erreurs: erreurs };
        }
        if (forme === "meme") {
          b1 = b2 = choix([3, 5, 7, 9, 10, 11]);
          do { a = entier(1, b1 - 1); } while (pgcd(a, b1) !== 1);
          do { c = entier(1, b1 - 1); } while (pgcd(c, b1) !== 1 || (!plus && c === a));
          n = a + sg * c; d = b1;
          explication = "Même dénominateur : " + F(a + (plus ? " + " : " − ") + c, d) + " = " + F(n, d) +
            (pgcd(n, d) > 1 && n !== 0 ? " = " + fracHTML(n, d) : "") + ". Réponse : <strong>" + fracHTML(n, d) + "</strong>.";
          astuce = "Même dénominateur : on " + (plus ? "additionne" : "soustrait") + " seulement les numérateurs.";
        } else {
          if (forme === "multiple") {
            b1 = choix([2, 3, 4, 5]); b2 = b1 * choix([2, 3]);
            if (Math.random() < 0.5) { const t = b1; b1 = b2; b2 = t; }
          } else {
            const P = M.melanger([2, 3, 4, 5, 7]);
            b1 = P[0]; b2 = P[1];
            if (b1 % b2 === 0 || b2 % b1 === 0) b2 = b1 === 3 ? 4 : 3;
          }
          do { a = entier(1, b1 - 1); } while (pgcd(a, b1) !== 1);
          do { c = entier(1, b2 - 1); } while (pgcd(c, b2) !== 1);
          const D = ppcm(b1, b2), k1 = D / b1, k2 = D / b2;
          n = a * k1 + sg * c * k2; d = D;
          const t1 = k1 === 1 ? F(a, b1) : F(a * k1, D), t2 = k2 === 1 ? F(c, b2) : F(c * k2, D);
          explication = "Dénominateur commun : " + D + ". " +
            (k1 !== 1 ? F(a, b1) + " = " + F(a * k1, D) + ". " : "") + (k2 !== 1 ? F(c, b2) + " = " + F(c * k2, D) + ". " : "") +
            "Donc " + t1 + op + t2 + " = " + F(n, d) + (pgcd(n, d) > 1 ? " = " + fracHTML(n, d) : "") +
            ". Réponse : <strong>" + fracHTML(n, d) + "</strong>.";
          astuce = forme === "multiple"
            ? D + " est un multiple de " + Math.min(b1, b2) + " : on ne transforme que la fraction de dénominateur " + Math.min(b1, b2) + "."
            : "On prend le produit des dénominateurs : " + b1 + " × " + b2 + " = " + D + ".";
          if (plus) erreurs.push([arrondi((a + c) / (b1 + b2)), "On n'additionne jamais les dénominateurs : on met d'abord au même dénominateur."]);
        }
        enonce = "Calculer : " + F(a, b1) + op + F(c, b2) + ".";
        return {
          enonce: enonce,
          type: "fraction", reponse: n / d, reponseAffichee: fracTexte(n, d),
          explication: explication, astuce: astuce,
          erreurs: erreurs.concat([[arrondi(-n / d), "Attention au signe du résultat."]])
        };
      }
    },

    /* ---------- 2. Multiplier, diviser des fractions ---------- */
    {
      id: "num-fractions-produit",
      titre: "Multiplier, diviser des fractions",
      fiche: `
        <p><strong>Produit</strong> : on multiplie les numérateurs entre eux et les dénominateurs entre eux.</p>
        <div class="formule"><sup>a</sup>⁄<sub>b</sub> × <sup>c</sup>⁄<sub>d</sub> = <sup>a × c</sup>⁄<sub>b × d</sub></div>
        <p><strong>Quotient</strong> : diviser par une fraction, c'est multiplier par son inverse.</p>
        <div class="formule"><sup>a</sup>⁄<sub>b</sub> ÷ <sup>c</sup>⁄<sub>d</sub> = <sup>a</sup>⁄<sub>b</sub> × <sup>d</sup>⁄<sub>c</sub></div>
        <p class="exemple"><strong>Exemples</strong><br>
          2/3 × 9/4 = 18/12 = 3/2<br>
          Les 3/4 de 20 : 20 ÷ 4 = 5, puis 5 × 3 = 15<br>
          2/3 ÷ 4/9 = 2/3 × 9/4 = 18/12 = 3/2</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On simplifie avant de multiplier : dans 2/3 × 9/4, le 9 et le 3 se simplifient par 3, le 2 et le 4 par 2 : 1/1 × 3/2 = 3/2.</p>
        <p class="piege"><strong>Piège</strong> : pour diviser, on n'oublie pas d'inverser la seconde fraction.</p>`,
      generer() {
        const forme = Math.random() < PART_DIFFICILE ? "quotient" : choix(["de", "de", "produit", "entier"]);
        if (forme === "de") {
          const b = choix([2, 3, 4, 5, 10]), N = b * entier(2, 12);
          let a; do { a = entier(1, b - 1); } while (pgcd(a, b) !== 1);
          const r = N / b * a;
          return {
            enonce: "Calculer " + F(a, b) + " de " + N + ".",
            type: "nombre", reponse: r, reponseAffichee: nombre(r),
            explication: F(a, b) + " de " + N + " = " + N + " ÷ " + b + " × " + a + " = " + (N / b) + " × " + a + " = <strong>" + r + "</strong>.",
            astuce: "On divise d'abord par le dénominateur (" + N + " ÷ " + b + " = " + (N / b) + "), puis on multiplie par le numérateur.",
            erreurs: [[arrondi(N * b / a), "Tu as inversé la fraction : on divise par " + b + " et on multiplie par " + a + "."]]
          };
        }
        if (forme === "entier") {
          const b = choix([3, 4, 5, 6, 8, 9]), k = choix([2, 3, 4, 5, 6]);
          let a; do { a = entier(1, b - 1); } while (pgcd(a, b) !== 1);
          const n = k * a, d = b;
          return {
            enonce: "Calculer : " + k + " × " + F(a, b) + ".",
            type: "fraction", reponse: n / d, reponseAffichee: fracTexte(n, d),
            explication: k + " × " + F(a, b) + " = " + F(k + " × " + a, b) + " = " + F(n, d) +
              (pgcd(n, d) > 1 ? " = " + fracHTML(n, d) : "") + ". Réponse : <strong>" + fracHTML(n, d) + "</strong>.",
            astuce: "On multiplie seulement le numérateur par " + k + ".",
            erreurs: [[arrondi(a / b), "On multiplie le numérateur par " + k + ", mais pas le dénominateur."]]
          };
        }
        const P = [2, 3, 4, 5, 6, 7, 8, 9];
        let a, b, c, d;
        do { a = choix(P.slice(0, 5)); b = choix(P); } while (pgcd(a, b) !== 1 || a === b);
        do { c = choix(P.slice(0, 5)); d = choix(P); } while (pgcd(c, d) !== 1 || c === d);
        if (forme === "produit") {
          const n = a * c, den = b * d;
          return {
            enonce: "Calculer : " + F(a, b) + " × " + F(c, d) + ".",
            type: "fraction", reponse: n / den, reponseAffichee: fracTexte(n, den),
            explication: F(a, b) + " × " + F(c, d) + " = " + F(a + " × " + c, b + " × " + d) + " = " + F(n, den) +
              (pgcd(n, den) > 1 ? " = " + fracHTML(n, den) : "") + ". Réponse : <strong>" + fracHTML(n, den) + "</strong>.",
            astuce: pgcd(a, d) > 1 || pgcd(c, b) > 1 ? "On peut simplifier avant de multiplier, en croisant : " +
              (pgcd(a, d) > 1 ? a + " et " + d + " se simplifient par " + pgcd(a, d) : c + " et " + b + " se simplifient par " + pgcd(c, b)) + "." : null,
            erreurs: [[arrondi((a + c) / (b + d)), "On multiplie numérateurs et dénominateurs, on ne les additionne pas."]]
          };
        }
        const n = a * d, den = b * c;
        return {
          enonce: "Calculer : " + F(a, b) + " ÷ " + F(c, d) + ".",
          type: "fraction", reponse: n / den, reponseAffichee: fracTexte(n, den),
          explication: "Diviser par " + F(c, d) + ", c'est multiplier par son inverse " + F(d, c) + " : " + F(a, b) + " × " + F(d, c) +
            " = " + F(n, den) + (pgcd(n, den) > 1 ? " = " + fracHTML(n, den) : "") + ". Réponse : <strong>" + fracHTML(n, den) + "</strong>.",
          astuce: "L'inverse de " + c + "/" + d + " est " + d + "/" + c + " : on retourne la fraction.",
          erreurs: [[arrondi(a * c / (b * d)), "Pour diviser par une fraction, on multiplie par son inverse (on la retourne)."]]
        };
      }
    },

    /* ---------- 3. Puissances de 10 ---------- */
    {
      id: "num-puissances-10",
      titre: "Puissances de 10",
      fiche: `
        <p>Règles de calcul (n et p entiers relatifs) :</p>
        <div class="formule">10<sup>n</sup> × 10<sup>p</sup> = 10<sup>n+p</sup> &nbsp; · &nbsp; <sup>10<sup>n</sup></sup>⁄<sub>10<sup>p</sup></sub> = 10<sup>n−p</sup> &nbsp; · &nbsp; (10<sup>n</sup>)<sup>p</sup> = 10<sup>n×p</sup></div>
        <p>Exposant négatif : 10<sup>−n</sup> = <sup>1</sup>⁄<sub>10<sup>n</sup></sub> = 0,0…01 (le 1 est au n<sup>e</sup> rang après la virgule).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          10<sup>5</sup> × 10<sup>3</sup> = 10<sup>8</sup> · 10<sup>6</sup> ÷ 10<sup>2</sup> = 10<sup>4</sup><br>
          10<sup>−3</sup> = 0,001 · 0,0001 = 10<sup>−4</sup><br>
          10<sup>5</sup> × 10<sup>−8</sup> = 10<sup>−3</sup></p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Pour 0,001, on compte les rangs après la virgule jusqu'au 1 : 3 rangs → 10<sup>−3</sup>.</p>
        <p class="piege"><strong>Piège</strong> : pour un produit, on additionne les exposants (on ne les multiplie pas).</p>`,
      generer() {
        const sup = function (n) { return "10<sup>" + nombre(n) + "</sup>"; };
        const difficile = Math.random() < PART_DIFFICILE;
        const forme = difficile ? choix(["produit-neg", "quotient-neg", "puissance"]) : choix(["produit", "quotient", "vers-decimal", "depuis-decimal"]);
        const question = " = 10<sup>n</sup>. Quelle est la valeur de n ?";
        if (forme === "produit" || forme === "produit-neg") {
          const a = forme === "produit" ? entier(1, 9) : entier(-8, 9) || 2, b = forme === "produit" ? entier(1, 9) : -entier(1, 9);
          return {
            enonce: sup(a) + " × " + sup(b) + question, type: "nombre", reponse: a + b, reponseAffichee: nombre(a + b),
            explication: "On additionne les exposants : " + nombre(a) + " + " + rel(b) + " = <strong>" + nombre(a + b) + "</strong>.",
            astuce: b < 0 ? "Ajouter " + rel(b) + ", c'est soustraire " + (-b) + " : " + nombre(a) + " − " + (-b) + " = " + nombre(a + b) + "." : null,
            erreurs: [[a * b, "Pour un produit, on additionne les exposants (on ne les multiplie pas)."]]
          };
        }
        if (forme === "quotient" || forme === "quotient-neg") {
          let a, b;
          if (forme === "quotient") { b = entier(1, 6); a = b + entier(1, 6); }
          else { a = entier(-5, 4); b = choix([entier(-6, -1), entier(2, 7)]); }
          return {
            enonce: F(sup(a), sup(b)) + question, type: "nombre", reponse: a - b, reponseAffichee: nombre(a - b),
            explication: "On soustrait les exposants : " + nombre(a) + " − " + rel(b) + " = <strong>" + nombre(a - b) + "</strong>.",
            astuce: b < 0 ? "Soustraire " + rel(b) + ", c'est ajouter " + (-b) + "." : null,
            erreurs: [[a + b, "Pour un quotient, on soustrait les exposants (exposant du haut − exposant du bas)."],
                      [b - a, "C'est l'exposant du haut moins l'exposant du bas."]]
          };
        }
        if (forme === "puissance") {
          const a = choix([2, 3, 4, -2, -3]), b = choix([2, 3]);
          return {
            enonce: "(" + sup(a) + ")<sup>" + b + "</sup>" + question, type: "nombre", reponse: a * b, reponseAffichee: nombre(a * b),
            explication: "Pour une puissance de puissance, on multiplie les exposants : " + nombre(a) + " × " + b + " = <strong>" + nombre(a * b) + "</strong>.",
            astuce: "(" + sup(a) + ")<sup>" + b + "</sup> = " + Array(b).fill(sup(a)).join(" × ") + ".",
            erreurs: [[a + b, "Pour une puissance de puissance, on multiplie les exposants."]]
          };
        }
        const k = entier(1, 4), dec = arrondi(Math.pow(10, -k));
        if (forme === "vers-decimal") return {
          enonce: "Donner l'écriture décimale de " + sup(-k) + ".", type: "nombre", forme: "decimal",
          reponse: dec, reponseAffichee: nombre(dec),
          explication: sup(-k) + " = " + F(1, sup(k)) + " = <strong>" + nombre(dec) + "</strong> (le 1 est au rang " + k + " après la virgule).",
          astuce: null,
          erreurs: [[arrondi(Math.pow(10, -k - 1)), "Il y a un zéro de trop : le 1 doit être au rang " + k + " après la virgule."],
                    [arrondi(Math.pow(10, -k + 1)), "Il manque un zéro : le 1 doit être au rang " + k + " après la virgule."],
                    [Math.pow(10, k), "L'exposant est négatif : le résultat est plus petit que 1."]]
        };
        return {
          enonce: nombre(dec) + question, type: "nombre", reponse: -k, reponseAffichee: nombre(-k),
          explication: nombre(dec) + " = " + F(1, sup(k)) + " = " + sup(-k) + ", donc n = <strong>" + nombre(-k) + "</strong>.",
          astuce: "On compte les rangs après la virgule jusqu'au 1 : " + k + " rang" + (k > 1 ? "s" : "") + " → n = " + nombre(-k) + ".",
          erreurs: [[k, "Le nombre est plus petit que 1 : l'exposant est négatif."],
                    [-(k + 1), "On compte les rangs après la virgule jusqu'au 1 compris : " + k + "."]]
        };
      }
    },

    /* ---------- 4. Calculer avec des nombres relatifs ---------- */
    {
      id: "num-relatifs",
      titre: "Calculer avec des nombres relatifs",
      fiche: `
        <p><strong>Addition</strong><br>
          Même signe : on additionne les distances à 0 et on garde le signe. −3 + (−5) = −8<br>
          Signes contraires : on soustrait les distances à 0 et on garde le signe du nombre le plus éloigné de 0. −8 + 5 = −3</p>
        <p><strong>Soustraction</strong> : soustraire un nombre, c'est ajouter son opposé.</p>
        <div class="formule">−2 − (−7) = −2 + 7 = 5</div>
        <p><strong>Multiplication et division</strong> : règle des signes.</p>
        <div class="formule">(−) × (−) = (+) &nbsp; · &nbsp; (−) × (+) = (−)</div>
        <p><strong>Priorités</strong> : puissances, puis × et ÷, puis + et −. 5 − 2 × (−3) = 5 − (−6) = 11</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Pense à un compte en banque : −8 + 5, tu dois 8 € et tu en reçois 5 → tu dois encore 3 € : −3.</p>
        <p class="piege"><strong>Piège</strong> : −3² = −9 (le carré ne porte que sur 3), mais (−3)² = 9.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const forme = difficile ? choix(["priorite", "priorite", "carre"]) : choix(["addition", "addition", "produit"]);

        // Explication d'une somme x + y (y signé)
        function expliqueSomme(x, y) {
          const r = x + y;
          if (x === 0 || y === 0) return nombre(x) + " + " + rel(y) + " = " + nombre(r) + ".";
          if ((x > 0) === (y > 0)) {
            return "Même signe : on additionne " + Math.abs(x) + " + " + Math.abs(y) + " = " + Math.abs(r) +
              " et on garde le signe " + (x > 0 ? "+" : "−") + " : " + nombre(r) + ".";
          }
          const g = Math.max(Math.abs(x), Math.abs(y)), p = Math.min(Math.abs(x), Math.abs(y));
          return "Signes contraires : on calcule " + g + " − " + p + " = " + (g - p) +
            (r === 0 ? "." : " et on garde le signe du nombre le plus éloigné de 0 : " + nombre(r) + ".");
        }
        function banque(x, y) {
          const r = x + y;
          const debut = x < 0 ? "Tu dois " + (-x) + " €" : "Tu as " + x + " €";
          const action = y < 0 ? " et tu dépenses " + (-y) + " €" : " et tu reçois " + y + " €";
          const fin = r < 0 ? " : tu dois " + (-r) + " €, soit " + nombre(r) + "." : r === 0 ? " : il te reste 0 €." : " : il te reste " + r + " €, soit " + r + ".";
          return "Avec un compte en banque : " + debut + action + fin;
        }

        if (forme === "addition") {
          const x = choix([-1, 1]) * entier(1, 15), y = entier(1, 15);
          const v = choix(["plus", "moins", "moins-neg", "plus-neg"]);
          let enonce, ys, prefixe = "";
          if (v === "plus") { enonce = nombre(x) + " + " + y; ys = y; }
          else if (v === "moins") { enonce = nombre(x) + " − " + y; ys = -y; }
          else if (v === "moins-neg") { enonce = nombre(x) + " − (" + nombre(-y) + ")"; ys = y; prefixe = "Soustraire " + rel(-y) + ", c'est ajouter " + y + " : " + nombre(x) + " + " + y + ". "; }
          else { enonce = nombre(x) + " + (" + nombre(-y) + ")"; ys = -y; prefixe = "Ajouter " + rel(-y) + ", c'est soustraire " + y + " : " + nombre(x) + " − " + y + ". "; }
          const r = x + ys;
          const err = [[-r, "Attention au signe du résultat."]];
          if (v === "moins-neg") err.push([x - y, "Soustraire un nombre négatif revient à ajouter son opposé : − (" + nombre(-y) + ") = + " + y + "."]);
          return {
            enonce: "Calculer : " + enonce + ".", type: "nombre", reponse: r, reponseAffichee: nombre(r),
            explication: prefixe + expliqueSomme(x, ys).replace(/\.$/, "") + ". Réponse : <strong>" + nombre(r) + "</strong>.",
            astuce: banque(x, ys),
            erreurs: err
          };
        }
        if (forme === "produit") {
          const a = choix([-1, 1]) * entier(2, 9), b = choix([-1, 1]) * entier(2, 9);
          const memeSigne = (a > 0) === (b > 0);
          if (Math.random() < 0.5) {
            const r = a * b;
            return {
              enonce: "Calculer : " + rel(a) + " × " + rel(b) + ".", type: "nombre", reponse: r, reponseAffichee: nombre(r),
              explication: (memeSigne ? "Deux nombres de même signe : le produit est positif. " : "Deux nombres de signes contraires : le produit est négatif. ") +
                Math.abs(a) + " × " + Math.abs(b) + " = " + Math.abs(r) + ", donc <strong>" + nombre(r) + "</strong>.",
              astuce: null,
              erreurs: [[-r, "Attention à la règle des signes : " + (memeSigne ? "(−) × (−) = (+)." : "(−) × (+) = (−).")]]
            };
          }
          const c = a * b;
          return {
            enonce: "Calculer : " + rel(c) + " ÷ " + rel(a) + ".", type: "nombre", reponse: b, reponseAffichee: nombre(b),
            explication: ((c > 0) === (a > 0) ? "Même signe : le quotient est positif. " : "Signes contraires : le quotient est négatif. ") +
              Math.abs(c) + " ÷ " + Math.abs(a) + " = " + Math.abs(b) + ", donc <strong>" + nombre(b) + "</strong>.",
            astuce: null,
            erreurs: [[-b, "Attention à la règle des signes pour la division (la même que pour la multiplication)."]]
          };
        }
        if (forme === "priorite") {
          const a = entier(-9, 12) || 5, b = entier(2, 6), c = -entier(2, 6);
          const v = choix(["a-bc", "a+bc", "bc-a", "div"]);
          if (v === "div") {
            const d = entier(2, 5), q = -entier(2, 6), n = d * q, e = entier(1, 9);
            const r = n / d + e;
            return {
              enonce: "Calculer : " + nombre(n) + " ÷ " + d + " + " + e + ".", type: "nombre", reponse: r, reponseAffichee: nombre(r),
              explication: "La division d'abord : " + nombre(n) + " ÷ " + d + " = " + nombre(q) + ". Puis " + nombre(q) + " + " + e + " = <strong>" + nombre(r) + "</strong>.",
              astuce: banque(q, e),
              erreurs: [[arrondi(n / (d + e)), "La division passe avant l'addition."], [-r, "Attention au signe."]]
            };
          }
          const m = b * c;
          if (v === "bc-a") {
            const r = m - a;
            return {
              enonce: "Calculer : " + b + " × " + rel(c) + " − " + rel(a) + ".", type: "nombre", reponse: r, reponseAffichee: nombre(r),
              explication: "La multiplication d'abord : " + b + " × " + rel(c) + " = " + nombre(m) + ". Puis " + nombre(m) + " − " + rel(a) +
                (a < 0 ? " = " + nombre(m) + " + " + (-a) : "") + " = <strong>" + nombre(r) + "</strong>.",
              astuce: banque(m, -a),
              erreurs: [[-r, "Attention au signe."], [m + a, "Soustraire " + rel(a) + " : attention au signe."]]
            };
          }
          const plus = v === "a+bc", r = plus ? a + m : a - m;
          return {
            enonce: "Calculer : " + nombre(a) + (plus ? " + " : " − ") + b + " × " + rel(c) + ".", type: "nombre", reponse: r, reponseAffichee: nombre(r),
            explication: "La multiplication d'abord : " + b + " × " + rel(c) + " = " + nombre(m) + ". Puis " + nombre(a) + (plus ? " + " : " − ") + rel(m) +
              " = " + nombre(a) + (plus ? " − " : " + ") + Math.abs(m) + " = <strong>" + nombre(r) + "</strong>.",
            astuce: plus ? "Ajouter " + rel(m) + ", c'est soustraire " + Math.abs(m) + "." : "Soustraire " + rel(m) + ", c'est ajouter " + Math.abs(m) + ".",
            erreurs: [[plus ? (a + b) * c : (a - b) * c, "Attention aux priorités : la multiplication passe avant " + (plus ? "l'addition" : "la soustraction") + "."],
                      [plus ? a - m : a + m, "Attention au signe de " + b + " × " + rel(c) + " = " + nombre(m) + "."]]
          };
        }
        // Carrés et puissances : le piège −3²
        const n = entier(2, 6);
        const v = choix(["-n2", "(-n)2", "(-n)3", "a-n2"]);
        if (v === "-n2") return {
          enonce: "Calculer : −" + n + "².", type: "nombre", reponse: -n * n, reponseAffichee: nombre(-n * n),
          explication: "Le carré ne porte que sur " + n + " : −" + n + "² = −(" + n + " × " + n + ") = <strong>" + nombre(-n * n) + "</strong>.",
          astuce: "Sans parenthèses, le signe − n'est pas élevé au carré.",
          erreurs: [[n * n, "Le carré ne porte que sur " + n + " (pas de parenthèses) : −" + n + "² = −" + n * n + "."]]
        };
        if (v === "(-n)2") return {
          enonce: "Calculer : (−" + n + ")².", type: "nombre", reponse: n * n, reponseAffichee: nombre(n * n),
          explication: "(−" + n + ")² = (−" + n + ") × (−" + n + ") = <strong>" + n * n + "</strong> (le produit de deux négatifs est positif).",
          astuce: null,
          erreurs: [[-n * n, "Avec les parenthèses, c'est (−" + n + ") × (−" + n + ") : le résultat est positif."]]
        };
        if (v === "(-n)3") {
          const k = choix([2, 3]), r = Math.pow(-k, 3);
          return {
            enonce: "Calculer : (−" + k + ")³.", type: "nombre", reponse: r, reponseAffichee: nombre(r),
            explication: "(−" + k + ")³ = (−" + k + ") × (−" + k + ") × (−" + k + ") = " + (k * k) + " × (−" + k + ") = <strong>" + nombre(r) + "</strong>.",
            astuce: "Un nombre négatif élevé à une puissance impaire reste négatif.",
            erreurs: [[-r, "Trois facteurs négatifs : le résultat est négatif."], [-3 * k, "(−" + k + ")³ n'est pas 3 × (−" + k + ") : c'est (−" + k + ") × (−" + k + ") × (−" + k + ")."]]
          };
        }
        const a = entier(1, 10), r = a - n * n;
        return {
          enonce: "Calculer : " + a + " − " + n + "².", type: "nombre", reponse: r, reponseAffichee: nombre(r),
          explication: "Le carré d'abord : " + n + "² = " + n * n + ". Puis " + a + " − " + n * n + " = <strong>" + nombre(r) + "</strong>.",
          astuce: banque(a, -n * n),
          erreurs: [[Math.pow(a - n, 2), "Le carré passe avant la soustraction."], [a + n * n, "Attention : on soustrait " + n * n + "."]]
        };
      }
    }
  ];

  /* ============================================================
     THÈME : CALCUL LITTÉRAL
     ============================================================ */

  function nz(a, b) { let v; do { v = entier(a, b); } while (v === 0); return v; }

  const calculLitteral = [

    /* ---------- 1. Réduire une expression ---------- */
    {
      id: "lit-reduire",
      titre: "Réduire une expression",
      fiche: `
        <p>Réduire, c'est regrouper les termes <strong>de même nature</strong> : les x² ensemble, les x ensemble, les nombres ensemble.</p>
        <div class="formule">5x + 3 − 2x + 7 = 3x + 10</div>
        <p class="exemple"><strong>Exemples</strong><br>
          4x² − x + 2x² + 3x = 6x² + 2x<br>
          x + 3x + x² = x² + 4x</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          x, c'est 1x : 5x − x = 4x.<br>
          Chaque terme garde le signe qui le précède.</p>
        <p class="piege"><strong>Piège</strong> : x² et x ne se regroupent pas. 2x + 3 n'est pas 5x.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        let liste;
        if (!difficile) {
          liste = [[nz(1, 9), 1], [nz(-9, 9), 0], [nz(-9, 9), 1], [nz(-9, 9), 0]];
          if (liste[0][0] + liste[2][0] === 0) liste[2][0] += 1;
          if (liste[1][0] + liste[3][0] === 0) liste[3][0] += 1;
          liste = [liste[0]].concat(M.melanger(liste.slice(1)));
        } else {
          liste = [[nz(1, 6), 2], [nz(-9, 9), 1], [nz(-6, 6), 2], [nz(-9, 9), 1]];
          if (Math.random() < 0.5) liste.push([nz(-9, 9), 0]);
          if (liste[0][0] + liste[2][0] === 0) liste[2][0] += 1;
          if (liste[1][0] + liste[3][0] === 0) liste[3][0] += 1;
          liste = [liste[0]].concat(M.melanger(liste.slice(1)));
        }
        const c = [0, 0, 0];
        liste.forEach(function (t) { c[t[1]] += t[0]; });
        const groupes = [2, 1, 0].filter(function (d) { return liste.some(function (t) { return t[1] === d; }); })
          .map(function (d) {
            const tt = liste.filter(function (t) { return t[1] === d; });
            return tt.length > 1 ? "(" + termes(tt) + ")" : termes(tt);
          });
        const unUn = liste.some(function (t) { return Math.abs(t[0]) === 1 && t[1] > 0; });
        return {
          enonce: "Réduire : " + termes(liste) + ".",
          type: "expression", forme: "reduite",
          reponseFonction: fonctionPoly(c), reponseAffichee: poly(c),
          explication: "On regroupe les termes de même nature : " + groupes.join(" + ") + " = <strong>" + poly(c) + "</strong>.",
          astuce: difficile ? "x² et x sont deux « familles » différentes : on ne regroupe qu'à l'intérieur d'une même famille."
            : unUn ? "x, c'est 1x." : null,
          erreurs: difficile ? [[fonctionPoly([c[0], c[1] + c[2], 0]), "On ne regroupe pas x² avec x : ce ne sont pas des termes de même nature."]] : []
        };
      }
    },

    /* ---------- 2. Développer ---------- */
    {
      id: "lit-developper",
      titre: "Développer (simple et double distributivité)",
      fiche: `
        <p><strong>Simple distributivité</strong> : le facteur multiplie chaque terme de la parenthèse.</p>
        <div class="formule">k(a + b) = ka + kb</div>
        <p><strong>Double distributivité</strong> : chaque terme de la 1<sup>re</sup> parenthèse multiplie chaque terme de la 2<sup>e</sup>.</p>
        <div class="formule">(a + b)(c + d) = ac + ad + bc + bd</div>
        <p class="exemple"><strong>Exemples</strong><br>
          3(5x + 1) = 15x + 3<br>
          −2(3x − 4) = −6x + 8<br>
          (x − 3)(x + 2) = x² + 2x − 3x − 6 = x² − x − 6</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Fais attention aux signes à chaque produit : (−2) × (−4) = +8.<br>
          Pour une double distributivité, il y a 4 produits, puis on réduit.</p>
        <p class="piege"><strong>Piège</strong> : 3(5x + 1) n'est pas 15x + 1 : le 3 multiplie aussi le 1.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const forme = difficile ? choix(["neg", "double", "double"]) : choix(["simple", "simple", "x"]);
        if (forme === "simple" || forme === "neg") {
          const k = forme === "simple" ? entier(2, 9) : -entier(2, 9), a = entier(1, 6), b = nz(-9, 9);
          const c = [k * b, k * a, 0];
          return {
            enonce: "Développer et réduire : " + (k < 0 ? "−" + (-k) : k) + "(" + affine(a, b) + ").",
            type: "expression", forme: "developpee",
            reponseFonction: fonctionPoly(c), reponseAffichee: poly(c),
            explication: rel(k) + " × " + (a === 1 ? "x" : a + "x") + " + " + rel(k) + " × " + rel(b) + " = <strong>" + poly(c) + "</strong>.",
            astuce: k < 0 || b < 0 ? "Règle des signes : " + rel(k) + " × " + rel(b) + " = " + nombre(k * b) + "." : null,
            erreurs: [[fonctionPoly([b, k * a, 0]), "Le facteur " + nombre(k) + " multiplie tous les termes de la parenthèse, y compris " + nombre(b) + "."],
                      [fonctionPoly([-k * b, k * a, 0]), "Attention au signe : " + rel(k) + " × " + rel(b) + " = " + nombre(k * b) + "."]]
          };
        }
        if (forme === "x") {
          const a = entier(1, 5), b = nz(-9, 9);
          const c = [0, b, a];
          return {
            enonce: "Développer et réduire : x(" + affine(a, b) + ").",
            type: "expression", forme: "developpee",
            reponseFonction: fonctionPoly(c), reponseAffichee: poly(c),
            explication: "x × " + (a === 1 ? "x" : a + "x") + " + x × " + rel(b) + " = <strong>" + poly(c) + "</strong>.",
            astuce: "x × x = x².",
            erreurs: [[fonctionPoly([b, a, 0]), "x × x = x² : il faut multiplier chaque terme par x."]]
          };
        }
        const a = choix([1, 1, 2]), p = nz(-6, 6), q = nz(-6, 6);
        // (ax + p)(x + q) = ax² + (aq + p)x + pq
        const c = [p * q, a * q + p, a];
        const ax = a === 1 ? "x" : a + "x";
        return {
          enonce: "Développer et réduire : (" + affine(a, p) + ")(" + affine(1, q) + ").",
          type: "expression", forme: "developpee",
          reponseFonction: fonctionPoly(c), reponseAffichee: poly(c),
          explication: ax + " × x + " + ax + " × " + rel(q) + " + " + rel(p) + " × x + " + rel(p) + " × " + rel(q) +
            " = " + termes([[a, 2], [a * q, 1], [p, 1], [p * q, 0]]) + " = <strong>" + poly(c) + "</strong>.",
          astuce: "Chaque terme de la première parenthèse multiplie chaque terme de la seconde : 4 produits, puis on réduit.",
          erreurs: [[fonctionPoly([p * q, 0, a]), "Il manque les deux produits « croisés » : " + ax + " × " + rel(q) + " et " + rel(p) + " × x."]]
        };
      }
    },

    /* ---------- 3. Factoriser ---------- */
    {
      id: "lit-factoriser",
      titre: "Factoriser par un facteur commun",
      fiche: `
        <p>Factoriser, c'est transformer une somme en produit, en mettant en évidence un <strong>facteur commun</strong> :</p>
        <div class="formule">ka + kb = k(a + b)</div>
        <p class="exemple"><strong>Exemples</strong><br>
          6x + 9 = 3 × 2x + 3 × 3 = 3(2x + 3)<br>
          x² − 5x = x × x − 5 × x = x(x − 5)<br>
          4x² + 6x = 2x × 2x + 2x × 3 = 2x(2x + 3)</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Cherche le plus grand nombre qui divise tous les coefficients, et x s'il est dans tous les termes.<br>
          Vérifie en redéveloppant.</p>
        <p class="piege"><strong>Piège</strong> : on divise <strong>chaque</strong> terme par le facteur commun.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const forme = difficile ? "kx" : choix(["k", "k", "x"]);
        let k, a, b;
        do { k = entier(2, 7); a = entier(1, 5); b = nz(-9, 9); } while (pgcd(a, b) !== 1);
        if (forme === "k") {
          const c = [k * b, k * a, 0];
          const facto = k + "(" + affine(a, b) + ")";
          return {
            enonce: "Factoriser : " + poly(c) + ".",
            type: "expression", forme: "factorisee",
            reponseFonction: fonctionPoly(c), reponseAffichee: facto,
            explication: "Facteur commun : " + k + " (car " + poly([0, k * a, 0]) + " = " + k + " × " + (a === 1 ? "x" : a + "x") + " et " +
              nombre(Math.abs(k * b)) + " = " + k + " × " + Math.abs(b) + "). Donc " + poly(c) + " = <strong>" + facto + "</strong>.",
            astuce: "Vérifie en développant : " + facto + " = " + poly(c) + ".",
            erreurs: [[fonctionPoly([k * k * b, k * a, 0]), "Il faut diviser chaque terme par " + k + ", y compris " + nombre(k * b) + "."]]
          };
        }
        if (forme === "x") {
          const c = [0, b, a];
          const facto = "x(" + affine(a, b) + ")";
          return {
            enonce: "Factoriser : " + poly(c) + ".",
            type: "expression", forme: "factorisee",
            reponseFonction: fonctionPoly(c), reponseAffichee: facto,
            explication: "Facteur commun : x (car " + poly([0, 0, a]) + " = " + (a === 1 ? "" : a) + "x × x et " + poly([0, b, 0]).replace(/^−/, "−") +
              " = " + nombre(b) + " × x). Donc " + poly(c) + " = <strong>" + facto + "</strong>.",
            astuce: "Vérifie en développant : " + facto + " = " + poly(c) + ".",
            erreurs: []
          };
        }
        const c = [0, k * b, k * a];
        const facto = k + "x(" + affine(a, b) + ")";
        return {
          enonce: "Factoriser le plus possible : " + poly(c) + ".",
          type: "expression", forme: "factorisee",
          reponseFonction: fonctionPoly(c), reponseAffichee: facto,
          explication: "Facteur commun : " + k + "x (le nombre " + k + " et la lettre x sont dans les deux termes). Donc " + poly(c) +
            " = <strong>" + facto + "</strong>.",
          astuce: "Vérifie en développant : " + facto + " = " + poly(c) + ".",
          erreurs: []
        };
      }
    },

    /* ---------- 4. Équations du premier degré ---------- */
    {
      id: "lit-equations",
      titre: "Résoudre une équation du premier degré",
      fiche: `
        <p>On isole x en faisant la même opération des deux côtés du signe = :</p>
        <p class="exemple"><strong>Exemples</strong><br>
          3x − 4 = 11 → 3x = 11 + 4 = 15 → x = 15 ÷ 3 = 5<br>
          3x − 4 = x + 6 → 3x − x = 6 + 4 → 2x = 10 → x = 5<br>
          144/x = 9 → 9x = 144 → x = 144 ÷ 9 = 16</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Un terme qui change de côté change de signe : −4 devient +4.<br>
          On termine en divisant par le nombre devant x.<br>
          Vérifie en remplaçant x par ta solution.</p>
        <p class="piege"><strong>Piège</strong> : 3x = 15 donne x = 15 ÷ 3, pas 15 × 3 ni 15 − 3.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const forme = difficile ? choix(["deux-cotes", "quotient", "fraction"]) : choix(["simple", "simple", "ax"]);
        if (forme === "ax") {
          const a = entier(2, 9), s = nz(-9, 9), c = a * s;
          return {
            enonce: "Résoudre : " + a + "x = " + nombre(c) + ".",
            type: "fraction", reponse: s, reponseAffichee: nombre(s), consigne: "Donne la valeur de x.",
            explication: "On divise par " + a + " : x = " + nombre(c) + " ÷ " + a + " = <strong>" + nombre(s) + "</strong>.",
            astuce: "Vérifie : " + a + " × " + rel(s) + " = " + nombre(c) + ".",
            erreurs: [[c - a, "On divise par " + a + ", on ne soustrait pas."], [c * a, "On divise par " + a + ", on ne multiplie pas."]]
          };
        }
        if (forme === "simple" || forme === "fraction") {
          const a = entier(2, 9), b = nz(-15, 15);
          let s, c;
          if (forme === "simple") { s = nz(-9, 9); c = a * s + b; }
          else { do { c = entier(-20, 20); } while ((c - b) % a === 0); s = (c - b) / a; }
          const affS = fracTexte(c - b, a);
          return {
            enonce: "Résoudre : " + affine(a, b) + " = " + nombre(c) + ".",
            type: "fraction", reponse: s, reponseAffichee: affS, consigne: "Donne la valeur de x (entier ou fraction irréductible).",
            explication: "On " + (b > 0 ? "soustrait " + b : "ajoute " + (-b)) + " des deux côtés : " + a + "x = " + nombre(c - b) +
              ". Puis on divise par " + a + " : x = " + nombre(c - b) + " ÷ " + a + " = <strong>" + fracHTML(c - b, a) + "</strong>.",
            astuce: forme === "simple" ? "Vérifie : " + a + " × " + rel(s) + (b > 0 ? " + " + b : " − " + (-b)) + " = " + nombre(c) + "." : null,
            erreurs: [[arrondi((c + b) / a), "Quand " + (b > 0 ? "+" + b : nombre(b)) + " change de côté, il change de signe."],
                      [arrondi((c - b) * a), "On divise par " + a + ", on ne multiplie pas."],
                      [c - b, "Il reste à diviser par " + a + "."]]
          };
        }
        if (forme === "deux-cotes") {
          let a, c2;
          do { a = entier(2, 9); c2 = entier(1, 8); } while (a === c2);
          const s = nz(-8, 8), b = nz(-12, 12), d = (a - c2) * s + b;
          return {
            enonce: "Résoudre : " + affine(a, b) + " = " + affine(c2, d) + ".",
            type: "fraction", reponse: s, reponseAffichee: nombre(s), consigne: "Donne la valeur de x (entier ou fraction irréductible).",
            explication: "On regroupe les x à gauche et les nombres à droite : " + a + "x − " + (c2 === 1 ? "x" : c2 + "x") + " = " + nombre(d) + " − " + rel(b) +
              ", soit " + (a - c2) + "x = " + nombre(d - b) + ". Donc x = " + nombre(d - b) + " ÷ " + rel(a - c2) + " = <strong>" + nombre(s) + "</strong>.",
            astuce: "Vérifie : à gauche " + a + " × " + rel(s) + (b > 0 ? " + " + b : " − " + (-b)) + " = " + nombre(a * s + b) +
              ", à droite " + c2 + " × " + rel(s) + (d >= 0 ? " + " + d : " − " + (-d)) + " = " + nombre(c2 * s + d) + ".",
            erreurs: [[arrondi((d - b) / (a + c2)), "Quand " + (c2 === 1 ? "x" : c2 + "x") + " passe à gauche, il change de signe : " + a + "x − " + (c2 === 1 ? "x" : c2 + "x") + "."],
                      [arrondi((d + b) / (a - c2)), "Quand " + nombre(b) + " passe à droite, il change de signe."]]
          };
        }
        const b = entier(2, 9), s = entier(2, 12) * choix([1, 1, -1]), a = b * s;
        return {
          enonce: "Résoudre : " + F(nombre(a), "x") + " = " + b + ".",
          type: "fraction", reponse: s, reponseAffichee: nombre(s), consigne: "Donne la valeur de x.",
          explication: "On multiplie les deux côtés par x : " + b + "x = " + nombre(a) + ". Donc x = " + nombre(a) + " ÷ " + b + " = <strong>" + nombre(s) + "</strong>.",
          astuce: "Vérifie : " + nombre(a) + " ÷ " + rel(s) + " = " + b + ".",
          erreurs: [[a * b, "Si " + nombre(a) + " ÷ x = " + b + ", alors x = " + nombre(a) + " ÷ " + b + "."], [arrondi(b / a), "C'est " + nombre(a) + " ÷ " + b + ", pas " + b + " ÷ " + nombre(a) + "."]]
        };
      }
    },

    /* ---------- 5. Exprimer une variable en fonction d'une autre ---------- */
    {
      id: "lit-exprimer",
      titre: "Exprimer une variable en fonction d'une autre",
      fiche: `
        <p>Exprimer une lettre en fonction des autres, c'est l'<strong>isoler</strong>, comme dans une équation : on fait la même opération des deux côtés.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          3x + y = 12 → y = 12 − 3x (on soustrait 3x des deux côtés)<br>
          P = 1,2 × H → H = P ÷ 1,2 (on divise par 1,2)<br>
          C = P(1 + t) → P = C ÷ (1 + t)<br>
          B = R − C → C = R − B</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Vérifie avec une valeur simple : si x = 1 dans 3x + y = 12, alors y = 9, et 12 − 3 × 1 = 9 ✔.</p>
        <p class="piege"><strong>Piège</strong> : un terme qui change de côté change de signe ; un facteur qui change de côté devient un diviseur.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const forme = difficile ? choix(["x+ay", "ttc", "recette", "benefice", "taux", "perimetre"]) : choix(["ax+y", "y-ax", "y+c"]);
        const sans = function (v) { return "Écris seulement l'expression de " + v + " (sans « " + v + " = »)."; };
        if (forme === "ax+y" || forme === "y-ax" || forme === "y+c") {
          const a = entier(2, 6), c = entier(1, 20);
          let enonce, f, aff, expl, err, verif;
          if (forme === "ax+y") {
            enonce = a + "x + y = " + c; f = function (e) { return c - a * e.x; }; aff = c + " − " + a + "x";
            expl = "On soustrait " + a + "x des deux côtés : y = <strong>" + aff + "</strong>.";
            err = [[function (e) { return c + a * e.x; }, "Quand " + a + "x change de côté, il change de signe : y = " + aff + "."]];
            verif = function (y) { return a + " × 1 + " + nombre(y) + " = " + c; };
          } else if (forme === "y-ax") {
            enonce = "y − " + a + "x = " + c; f = function (e) { return a * e.x + c; }; aff = a + "x + " + c;
            expl = "On ajoute " + a + "x des deux côtés : y = <strong>" + aff + "</strong>.";
            err = [[function (e) { return c - a * e.x; }, "Quand −" + a + "x change de côté, il devient +" + a + "x."]];
            verif = function (y) { return nombre(y) + " − " + a + " × 1 = " + c; };
          } else {
            enonce = "y + " + c + " = " + a + "x"; f = function (e) { return a * e.x - c; }; aff = a + "x − " + c;
            expl = "On soustrait " + c + " des deux côtés : y = <strong>" + aff + "</strong>.";
            err = [[function (e) { return a * e.x + c; }, "Quand +" + c + " change de côté, il devient −" + c + "."]];
            verif = function (y) { return nombre(y) + " + " + c + " = " + a + " × 1"; };
          }
          const y1 = f({ x: 1 });
          return {
            enonce: "On a " + enonce + ". Exprimer y en fonction de x.",
            type: "expression", lettres: ["x"], consigne: sans("y"),
            reponseFonction: f, reponseAffichee: aff,
            explication: expl,
            astuce: "Vérifie avec x = 1 : ton expression donne y = " + nombre(y1) + ", et on a bien " + verif(y1) + ".",
            erreurs: err
          };
        }
        if (forme === "x+ay") {
          const a = entier(2, 5), c = entier(2, 20);
          return {
            enonce: "On a x + " + a + "y = " + c + ". Exprimer y en fonction de x.",
            type: "expression", lettres: ["x"], consigne: sans("y"),
            reponseFonction: function (e) { return (c - e.x) / a; }, reponseAffichee: "(" + c + " − x)/" + a,
            explication: "On soustrait x des deux côtés : " + a + "y = " + c + " − x. Puis on divise par " + a + " : y = <strong>" + F(c + " − x", a) + "</strong>.",
            astuce: "Une écriture équivalente est acceptée, par exemple " + nombre(c / a) + " − x/" + a + ".",
            erreurs: [[function (e) { return c - e.x; }, "Il reste à diviser par " + a + "."], [function (e) { return (c + e.x) / a; }, "Quand x change de côté, il change de signe."]]
          };
        }
        const FORMULES = {
          ttc: { texte: "Le prix TTC P d'un article est donné par P = 1,2 × H, où H est le prix hors taxes. Exprimer H en fonction de P.",
                 cible: "H", lettres: ["P"], f: function (e) { return e.P / 1.2; }, aff: "P/1,2",
                 expl: "On divise les deux côtés par 1,2 : H = <strong>" + F("P", "1,2") + "</strong>.",
                 err: [[function (e) { return 1.2 * e.P; }, "1,2 multiplie H : pour isoler H, on divise par 1,2."], [function (e) { return e.P - 1.2; }, "1,2 multiplie H : on divise par 1,2, on ne le soustrait pas."]] },
          recette: { texte: "La recette R d'une vente est donnée par R = p × q, où p est le prix unitaire et q la quantité vendue. Exprimer q en fonction de R et p.",
                 cible: "q", lettres: ["R", "p"], f: function (e) { return e.R / e.p; }, aff: "R/p",
                 expl: "On divise les deux côtés par p : q = <strong>" + F("R", "p") + "</strong>.",
                 err: [[function (e) { return e.R * e.p; }, "p multiplie q : pour isoler q, on divise par p."], [function (e) { return e.p / e.R; }, "C'est R divisé par p (et pas l'inverse)."]] },
          benefice: { texte: "Le bénéfice B d'une entreprise est donné par B = R − C, où R est la recette et C le coût. Exprimer C en fonction de R et B.",
                 cible: "C", lettres: ["R", "B"], f: function (e) { return e.R - e.B; }, aff: "R − B",
                 expl: "On ajoute C et on soustrait B des deux côtés : C = <strong>R − B</strong>.",
                 err: [[function (e) { return e.B - e.R; }, "Attention au signe : C = R − B."], [function (e) { return e.R + e.B; }, "Attention : B passe de l'autre côté avec un signe −."]] },
          taux: { texte: "Un capital P placé au taux t pendant un an devient C = P(1 + t). Exprimer P en fonction de C et t.",
                 cible: "P", lettres: ["C", "t"], f: function (e) { return e.C / (1 + e.t); }, aff: "C/(1 + t)",
                 expl: "P est multiplié par (1 + t) : on divise les deux côtés par (1 + t). P = <strong>" + F("C", "1 + t") + "</strong>.",
                 err: [[function (e) { return e.C * (1 + e.t); }, "On divise par (1 + t), on ne multiplie pas."], [function (e) { return e.C / 1 + e.t; }, "Il faut des parenthèses : C/(1 + t)."], [function (e) { return e.C - 1 - e.t; }, "(1 + t) multiplie P : on divise par (1 + t)."]] },
          perimetre: { texte: "Le périmètre d'un rectangle de côtés a et b est P = 2a + 2b. Exprimer a en fonction de P et b.",
                 cible: "a", lettres: ["P", "b"], f: function (e) { return (e.P - 2 * e.b) / 2; }, aff: "(P − 2b)/2",
                 expl: "On soustrait 2b : 2a = P − 2b. Puis on divise par 2 : a = <strong>" + F("P − 2b", 2) + "</strong>, ou encore P/2 − b.",
                 err: [[function (e) { return e.P - 2 * e.b; }, "Il reste à diviser par 2."], [function (e) { return e.P / 2 - 2 * e.b; }, "Il faut diviser tout P − 2b par 2 : a = P/2 − b."]] }
        };
        const fo = FORMULES[forme];
        return {
          enonce: fo.texte,
          type: "expression", lettres: fo.lettres, consigne: sans(fo.cible) + " Utilise les touches de lettres au-dessus du clavier.",
          reponseFonction: fo.f, reponseAffichee: fo.aff,
          explication: fo.expl,
          astuce: null,
          erreurs: fo.err
        };
      }
    },

    /* ---------- 6. Équation produit nul et x² = a ---------- */
    {
      id: "lit-produit-nul",
      titre: "Équation produit nul et x² = a",
      fiche: `
        <p><strong>Équation produit nul</strong> : un produit est nul si et seulement si l'un de ses facteurs est nul.</p>
        <div class="formule">A × B = 0 ⟺ A = 0 ou B = 0</div>
        <p class="exemple"><strong>Exemples</strong><br>
          (x − 2)(x + 5) = 0 → x − 2 = 0 ou x + 5 = 0 → x = 2 ou x = −5<br>
          x(x − 4) = 0 → x = 0 ou x = 4</p>
        <p><strong>Équation x² = a</strong> (avec a &gt; 0) : deux solutions, √a et −√a.</p>
        <p class="exemple">x² = 16 → x = 4 ou x = −4 (car 4² = 16 et (−4)² = 16)</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Pour x − 2 = 0, cherche le nombre qui annule : 2. Pour x + 5 = 0 : −5.<br>
          Carrés à connaître : 4, 9, 16, 25, 36, 49, 64, 81, 100.</p>
        <p class="piege"><strong>Pièges</strong> : x − 2 = 0 donne x = 2 (et pas −2). Pour x² = 16, il ne faut pas oublier la solution négative.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const forme = difficile ? choix(["ax+b", "x2-a"]) : choix(["produit", "produit", "x", "x2"]);
        const sol = function (l) { return l.map(function (v) { return Number.isInteger(v) ? nombre(v) : v; }).join(" ; "); };
        if (forme === "produit") {
          let a, b;
          do { a = nz(-9, 9); b = nz(-9, 9); } while (a === b);
          return {
            enonce: "Résoudre : (" + affine(1, -a) + ")(" + affine(1, -b) + ") = 0.",
            type: "solutions", reponse: [a, b], reponseAffichee: sol([a, b]),
            explication: "Un produit est nul si l'un de ses facteurs est nul : " + affine(1, -a) + " = 0 ou " + affine(1, -b) +
              " = 0, donc x = " + nombre(a) + " ou x = " + nombre(b) + ". Réponse : <strong>" + sol([a, b]) + "</strong>.",
            astuce: "Pour " + affine(1, -a) + " = 0, on cherche le nombre qui annule : " + nombre(a) + ".",
            erreurs: [[[-a, -b], "Attention aux signes : " + affine(1, -a) + " = 0 donne x = " + nombre(a) + "."]]
          };
        }
        if (forme === "x") {
          const a = nz(-9, 9);
          return {
            enonce: "Résoudre : x(" + affine(1, -a) + ") = 0.",
            type: "solutions", reponse: [0, a], reponseAffichee: sol([0, a]),
            explication: "x = 0 ou " + affine(1, -a) + " = 0, donc x = 0 ou x = " + nombre(a) + ". Réponse : <strong>" + sol([0, a]) + "</strong>.",
            astuce: "Le premier facteur est x lui-même : x = 0 est une solution.",
            erreurs: [[[0, -a], "Attention au signe : " + affine(1, -a) + " = 0 donne x = " + nombre(a) + "."], [[a], "x = 0 est aussi une solution (le facteur x)."]]
          };
        }
        if (forme === "x2" || forme === "x2-a") {
          const k = entier(2, 10), a = k * k;
          return {
            enonce: forme === "x2" ? "Résoudre : x² = " + a + "." : "Résoudre : x² − " + a + " = 0.",
            type: "solutions", reponse: [k, -k], reponseAffichee: sol([k, -k]),
            explication: (forme === "x2" ? "" : "x² − " + a + " = 0 ⟺ x² = " + a + ". ") + "x = " + k + " ou x = −" + k + ", car " + k + "² = " + a +
              " et (−" + k + ")² = " + a + ". Réponse : <strong>" + sol([k, -k]) + "</strong>.",
            astuce: "On cherche les nombres dont le carré vaut " + a + " : il y en a deux, opposés.",
            erreurs: [[[k], "N'oublie pas la solution négative : (−" + k + ")² = " + a + " aussi."], [[a / 2], "x² = x × x, pas 2 × x."]]
          };
        }
        // (ax + b)(x + c) = 0 avec a = 2 ou 3
        const a = choix([2, 3]), b = nz(-9, 9), c = nz(-9, 9);
        const s1n = -b, s2 = -c;
        const s1 = fracTexte(s1n, a);
        return {
          enonce: "Résoudre : (" + affine(a, b) + ")(" + affine(1, c) + ") = 0.",
          type: "solutions", reponse: [s1n / a, s2], reponseAffichee: s1 + " ; " + nombre(s2),
          explication: affine(a, b) + " = 0 ou " + affine(1, c) + " = 0. Donc " + a + "x = " + nombre(-b) + ", soit x = " + fracHTML(s1n, a) +
            ", ou x = " + nombre(s2) + ". Réponse : <strong>" + s1 + " ; " + nombre(s2) + "</strong>.",
          astuce: "Pour " + affine(a, b) + " = 0 : on résout comme une équation du premier degré (on divise par " + a + " à la fin).",
          erreurs: [[[-b, s2], "Pour " + affine(a, b) + " = 0, il faut encore diviser par " + a + "."], [[b / a, c], "Attention aux signes."]]
        };
      }
    }
  ];

  /* ============================================================
     OUTILS POUR LES COURBES, LES SIGNES ET LES INTERVALLES
     ============================================================ */

  const CF = '<i>C</i><sub>f</sub>', CG = '<i>C</i><sub>g</sub>';
  const SVG_CF = '<tspan font-style="italic">C</tspan><tspan font-size="9" dy="3">f</tspan>';
  const SVG_CG = '<tspan font-style="italic">C</tspan><tspan font-size="9" dy="3">g</tspan>';
  const INF = Infinity;

  function intervalleTexte(a, b) { return "[" + nombre(a) + " ; " + nombre(b) + "]"; }

  // Courbe aléatoire : un nœud à chaque abscisse entière, ordonnées entières,
  // 2 ou 3 parties monotones (les extremums sont des nœuds).
  function courbeAleatoire(xmin, xmax, ymin, ymax) {
    for (let essai = 0; essai < 1000; essai++) {
      const n = xmax - xmin, nbParties = choix([2, 3, 3]);
      const longueurs = [];
      let reste = n, ok = true;
      for (let r = 0; r < nbParties - 1; r++) {
        const maxL = reste - 2 * (nbParties - 1 - r);
        if (maxL < 2) { ok = false; break; }
        const L = entier(2, maxL);
        longueurs.push(L); reste -= L;
      }
      if (!ok || reste < 2) continue;
      longueurs.push(reste);
      let sens = choix([1, -1]), y = entier(ymin + 1, ymax - 1);
      const ys = [y];
      longueurs.forEach(function (L) {
        for (let k = 0; k < L; k++) { y += sens * choix([1, 1, 2, 2, 3]); ys.push(y); }
        sens = -sens;
      });
      const mini = Math.min.apply(null, ys), maxi = Math.max.apply(null, ys);
      if (mini < ymin || maxi > ymax || maxi - mini < 4) continue;
      return ys.map(function (v, i) { return [xmin + i, v]; });
    }
    return null;
  }

  function fenetre(noeuds, extraY) {
    const xs = noeuds.map(function (p) { return p[0]; }), ys = noeuds.map(function (p) { return p[1]; }).concat(extraY || []);
    return {
      x: [Math.min(0, xs[0]) - 1, Math.max(0, xs[xs.length - 1]) + 1],
      y: [Math.min(0, Math.min.apply(null, ys)) - 1, Math.max(0, Math.max.apply(null, ys)) + 1]
    };
  }

  // Antécédents de k lisibles exactement (tous sur des nœuds), sinon null
  function antecedentsNoeuds(noeuds, k) {
    for (let i = 0; i < noeuds.length - 1; i++) {
      const a = noeuds[i][1], b = noeuds[i + 1][1];
      if ((a < k && k < b) || (b < k && k < a)) return null;
    }
    return noeuds.filter(function (p) { return p[1] === k; }).map(function (p) { return p[0]; });
  }

  // La courbe « touche » la hauteur k sans la traverser (extremum local intérieur) ?
  function toucheSansTraverser(noeuds, k) {
    for (let i = 1; i < noeuds.length - 1; i++) {
      if (noeuds[i][1] !== k) continue;
      const g = noeuds[i - 1][1] - k, d = noeuds[i + 1][1] - k;
      if (g * d > 0) return true;
    }
    return false;
  }

  // Ensemble des x où un signe vérifie une condition.
  // xs : abscisses (bornes du domaine et points où le signe peut changer ; ±∞ permis)
  // sp : signe en chaque point (−1, 0, 1), ss : signe sur chaque intervalle ouvert (−1 ou 1)
  // op : ">", ">=", "<", "<=". Renvoie une liste d'intervalles, ou null si un point isolé apparaît.
  function ensembleSigne(xs, sp, ss, op) {
    const test = function (s) { return op === ">" ? s > 0 : op === ">=" ? s >= 0 : op === "<" ? s < 0 : s <= 0; };
    const elements = [];
    xs.forEach(function (x, i) {
      elements.push({ point: true, x: x, ok: isFinite(x) && test(sp[i]) });
      if (i < xs.length - 1) elements.push({ point: false, a: x, b: xs[i + 1], ok: test(ss[i]) });
    });
    const res = [];
    let i = 0;
    while (i < elements.length) {
      if (!elements[i].ok) { i++; continue; }
      let j = i;
      while (j + 1 < elements.length && elements[j + 1].ok) j++;
      const u = elements[i], v = elements[j];
      if (i === j && u.point) return null;
      res.push({ a: u.point ? u.x : u.a, fa: u.point, b: v.point ? v.x : v.b, fb: v.point });
      i = j + 1;
    }
    return res;
  }

  function signesCourbe(noeuds, k) {
    const xs = noeuds.map(function (p) { return p[0]; });
    const sp = noeuds.map(function (p) { return Math.sign(p[1] - k); });
    const ss = [];
    for (let i = 0; i < noeuds.length - 1; i++) ss.push(sp[i] !== 0 ? sp[i] : sp[i + 1]);
    return { xs: xs, sp: sp, ss: ss };
  }

  function complement(op) { return { ">": "<=", ">=": "<", "<": ">=", "<=": ">" }[op]; }
  const SYMB = { ">": ">", ">=": "≥", "<": "<", "<=": "≤" };

  // Parties monotones d'une courbe : [{ a, b, sens }]
  function partiesMonotones(noeuds) {
    const parts = [];
    for (let i = 0; i < noeuds.length - 1; i++) {
      const sens = Math.sign(noeuds[i + 1][1] - noeuds[i][1]);
      const der = parts[parts.length - 1];
      if (der && der.sens === sens) der.b = noeuds[i + 1][0];
      else parts.push({ a: noeuds[i][0], b: noeuds[i + 1][0], sens: sens });
    }
    return parts;
  }

  function texteSolutions(l) {
    return l.length ? l.map(nombre).join(" ; ") : "aucune";
  }

  const INTRO_COURBE = function (noeuds) {
    return "On a tracé ci-dessous la courbe " + CF + " d'une fonction f définie sur " +
      intervalleTexte(noeuds[0][0], noeuds[noeuds.length - 1][0]) + ". ";
  };

  function graphiqueCourbe(noeuds, extra) {
    const fe = fenetre(noeuds, extra && extra.extraY);
    const g = { x: fe.x, y: fe.y, courbes: [{ noeuds: noeuds, nom: SVG_CF }] };
    if (extra && extra.droites) g.droites = extra.droites;
    return g;
  }

  // Substitution pas à pas : 2 × (−2)² − 3 × (−2) + 1
  function substitution(c, x0) {
    let s = "", premier = true;
    for (let d = c.length - 1; d >= 0; d--) {
      const k = c[d];
      if (!k) continue;
      const abs = Math.abs(k);
      const signe = k < 0 ? (premier ? "−" : " − ") : (premier ? "" : " + ");
      let corps;
      if (d === 0) corps = nombre(abs);
      else {
        const base = d === 2 ? (x0 < 0 ? "(" + nombre(x0) + ")²" : nombre(x0) + "²") : rel(x0);
        corps = (abs === 1 ? "" : nombre(abs) + " × ") + base;
      }
      s += signe + corps; premier = false;
    }
    return s;
  }
  function valeursTermes(c, x0) {
    const vals = [];
    for (let d = c.length - 1; d >= 0; d--) if (c[d]) vals.push(c[d] * Math.pow(x0, d));
    return vals.map(function (v, i) { return i === 0 ? nombre(v) : (v < 0 ? " − " + nombre(-v) : " + " + nombre(v)); }).join("");
  }
  function evalPoly(c, x) { return c.reduce(function (acc, k, d) { return acc + k * Math.pow(x, d); }, 0); }

  /* ============================================================
     THÈME : GÉNÉRALITÉS SUR LES FONCTIONS
     ============================================================ */

  const fonctions = [

    /* ---------- 1. Calculer une image ---------- */
    {
      id: "fct-image",
      titre: "Calculer une image avec la formule",
      fiche: `
        <p>L'image de a par f est f(a) : on remplace x par a dans la formule.</p>
        <div class="formule">f(x) = 2x² − 3 &nbsp;→&nbsp; f(−2) = 2 × (−2)² − 3 = 5</div>
        <p>Un point de la courbe de f d'abscisse a a pour ordonnée f(a).</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          On remplace x par le nombre <strong>entre parenthèses</strong>, surtout s'il est négatif.<br>
          Priorités : le carré d'abord, puis les multiplications, puis les additions.<br>
          (−2)² = (−2) × (−2) = 4 : le carré d'un nombre négatif est positif.</p>
        <p class="piege"><strong>Piège</strong> : 2 × (−2)² = 2 × 4 = 8, et pas (2 × (−2))² = 16.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        let c;
        if (!difficile) c = choix([[nz(-9, 9), nz(-5, 5), 0], [nz(-9, 9), 0, choix([1, 2, 3, -1, -2])]]);
        else c = [nz(-9, 9), nz(-6, 6), choix([1, 2, -1, 3])];
        const x0 = Math.random() < 0.6 ? -entier(1, 4) : entier(0, 5);
        const r = evalPoly(c, x0);
        const point = Math.random() < 0.3;
        const err = [];
        if (c[2] && x0 < 0) err.push([evalPoly([c[0], c[1], -c[2]], x0), "Attention : " + "(" + nombre(x0) + ")² = " + x0 * x0 + ". Le carré d'un nombre négatif est positif."]);
        if (c[2] && Math.abs(c[2]) !== 1) err.push([c[0] + c[1] * x0 + Math.pow(c[2] * x0, 2), "Le carré porte seulement sur x : on calcule " + rel(x0) + "² d'abord, puis on multiplie par " + c[2] + "."]);
        if (c[1] && x0 < 0) err.push([c[0] - c[1] * x0 + c[2] * x0 * x0, "Attention au signe de " + nombre(c[1]) + " × " + rel(x0) + "."]);
        return {
          enonce: point
            ? "Soit f la fonction définie par f(x) = " + poly(c) + ". Le point A d'abscisse " + nombre(x0) + " appartient à la courbe de f. Quelle est son ordonnée ?"
            : "Soit f la fonction définie par f(x) = " + poly(c) + ". Calculer f(" + nombre(x0) + ").",
          type: "nombre", reponse: r, reponseAffichee: nombre(r),
          explication: (point ? "L'ordonnée de A est f(" + nombre(x0) + "). " : "") +
            "f(" + nombre(x0) + ") = " + substitution(c, x0) + " = " + valeursTermes(c, x0) + " = <strong>" + nombre(r) + "</strong>.",
          astuce: c[2] && x0 < 0 ? "(" + nombre(x0) + ")² = (" + nombre(x0) + ") × (" + nombre(x0) + ") = " + x0 * x0 + " : le carré d'un nombre négatif est positif."
            : x0 < 0 ? "On remplace x par " + rel(x0) + " entre parenthèses, et on applique la règle des signes." : null,
          erreurs: err
        };
      }
    },

    /* ---------- 2. Calculer un antécédent ---------- */
    {
      id: "fct-antecedent",
      titre: "Calculer un antécédent avec la formule",
      fiche: `
        <p>Un antécédent de k par f est un nombre x tel que f(x) = k : on <strong>résout l'équation</strong> f(x) = k.</p>
        <div class="formule">f(x) = 3x − 2 ; antécédent de 10 : 3x − 2 = 10 → 3x = 12 → x = 4</div>
        <p class="exemple"><strong>Avec un carré</strong><br>
          f(x) = x² + 1 ; antécédents de 10 : x² + 1 = 10 → x² = 9 → x = 3 ou x = −3.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Vérifie en calculant l'image de ta réponse : f(4) = 3 × 4 − 2 = 10 ✔.</p>
        <p class="piege"><strong>Piège</strong> : ne pas confondre avec l'image. L'image de 10 est f(10) ; un antécédent de 10 est un x tel que f(x) = 10.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        if (difficile && Math.random() < 0.6) {
          const c = nz(-9, 9), s = entier(1, 7), k = s * s + c;
          return {
            enonce: "Soit f la fonction définie par f(x) = x² " + (c > 0 ? "+ " + c : "− " + (-c)) + ". Déterminer les antécédents de " + nombre(k) + " par f.",
            type: "solutions", reponse: [s, -s], reponseAffichee: s + " ; −" + s,
            consigne: "Donne tous les antécédents, séparés par « ; ».",
            explication: "On résout x² " + (c > 0 ? "+ " + c : "− " + (-c)) + " = " + nombre(k) + ", soit x² = " + s * s + ". Donc x = " + s + " ou x = −" + s +
              ". Réponse : <strong>" + s + " ; −" + s + "</strong>.",
            astuce: "Vérifie : " + s + "² " + (c > 0 ? "+ " + c : "− " + (-c)) + " = " + nombre(k) + " et (−" + s + ")² " + (c > 0 ? "+ " + c : "− " + (-c)) + " = " + nombre(k) + ".",
            erreurs: [[[k * k + c], "Tu as calculé l'image de " + nombre(k) + ". On cherche les x tels que f(x) = " + nombre(k) + "."], [[s], "N'oublie pas la solution négative : (−" + s + ")² = " + s * s + " aussi."]]
          };
        }
        const a = difficile ? choix([2, 3, 4, 5, -2, -3]) : nz(-6, 6), b = nz(-9, 9);
        let s, k;
        if (!difficile) { s = nz(-8, 8); k = a * s + b; }
        else { do { k = entier(-15, 15); } while ((k - b) % a === 0); s = (k - b) / a; }
        return {
          enonce: "Soit f la fonction définie par f(x) = " + affine(a, b) + ". Déterminer l'antécédent de " + nombre(k) + " par f.",
          type: "fraction", reponse: s, reponseAffichee: fracTexte(k - b, a),
          explication: "On résout " + affine(a, b) + " = " + nombre(k) + ". " + (a === 1 ? "x" : a === -1 ? "−x" : nombre(a) + "x") + " = " + nombre(k) + " − " + rel(b) + " = " + nombre(k - b) +
            ", donc x = " + nombre(k - b) + " ÷ " + rel(a) + " = <strong>" + fracHTML(k - b, a) + "</strong>.",
          astuce: Number.isInteger(s) ? "Vérifie : f(" + nombre(s) + ") = " + nombre(a) + " × " + rel(s) + (b > 0 ? " + " + b : " − " + (-b)) + " = " + nombre(k) + "." : null,
          erreurs: [[a * k + b, "Tu as calculé l'image de " + nombre(k) + ". Un antécédent de " + nombre(k) + " est un nombre x tel que f(x) = " + nombre(k) + "."],
                    [arrondi((k + b) / a), "Quand " + nombre(b) + " change de côté, il change de signe."]]
        };
      }
    },

    /* ---------- 3. Lire une image ---------- */
    {
      id: "fct-lire-image",
      titre: "Lire une image sur une courbe",
      fiche: `
        <p>Pour lire l'image de a :</p>
        <p class="exemple">1. On place a sur l'axe des <strong>abscisses</strong> (horizontal).<br>
          2. On monte (ou on descend) verticalement jusqu'à la courbe.<br>
          3. On lit l'<strong>ordonnée</strong> du point obtenu sur l'axe vertical : c'est f(a).</p>
        <p class="calcul"><strong>Astuce</strong><br>
          Suis une ligne du quadrillage avec le doigt pour ne pas te décaler.</p>
        <p class="piege"><strong>Piège</strong> : l'image se lit sur l'axe vertical. Ne pas confondre avec un antécédent, qui se lit sur l'axe horizontal.</p>`,
      generer() {
        const noeuds = courbeAleatoire(choix([-4, -3]), choix([4, 5]), -4, 6);
        const p = choix(noeuds), a = p[0], y = p[1];
        const err = [];
        const ant = noeuds.filter(function (q) { return q[1] === a; });
        if (ant.length) err.push([ant[0][0], "Tu as lu un antécédent de " + nombre(a) + " (sur l'axe horizontal). L'image de " + nombre(a) + " se lit sur l'axe vertical."]);
        return {
          enonce: INTRO_COURBE(noeuds) + (Math.random() < 0.5 ? "Lire graphiquement l'image de " + nombre(a) + " par f." : "Déterminer graphiquement f(" + nombre(a) + ")."),
          graphique: graphiqueCourbe(noeuds),
          type: "nombre", reponse: y, reponseAffichee: nombre(y),
          explication: "On part de x = " + nombre(a) + " sur l'axe des abscisses, on rejoint la courbe verticalement, puis on lit l'ordonnée du point : f(" + nombre(a) + ") = <strong>" + nombre(y) + "</strong>.",
          astuce: null,
          erreurs: err
        };
      }
    },

    /* ---------- 4. Lire des antécédents ---------- */
    {
      id: "fct-lire-antecedents",
      titre: "Lire des antécédents sur une courbe",
      fiche: `
        <p>Pour lire les antécédents de k :</p>
        <p class="exemple">1. On place k sur l'axe des <strong>ordonnées</strong> (vertical).<br>
          2. On trace la droite horizontale y = k.<br>
          3. On lit les <strong>abscisses</strong> de tous les points où elle coupe la courbe.</p>
        <p>Il peut y avoir 0, 1, 2 antécédents ou plus.</p>
        <p class="piege"><strong>Piège</strong> : ne pas en oublier ! Parcours toute la courbe, de gauche à droite.</p>`,
      generer() {
        for (let essai = 0; essai < 200; essai++) {
          const noeuds = courbeAleatoire(choix([-4, -3]), choix([4, 5]), -4, 6);
          const k = choix(noeuds)[1];
          const ant = antecedentsNoeuds(noeuds, k);
          if (!ant || !ant.length || ant.length > 3) continue;
          const err = [];
          const img = noeuds.find(function (q) { return q[0] === k; });
          if (img) err.push([[img[1]], "Tu as lu l'image de " + nombre(k) + ". Les antécédents de " + nombre(k) + " se lisent sur l'axe horizontal."]);
          return {
            enonce: INTRO_COURBE(noeuds) + "Lire graphiquement " + (ant.length > 1 ? "les antécédents" : "le ou les antécédents") + " de " + nombre(k) + " par f.",
            graphique: graphiqueCourbe(noeuds),
            type: "solutions", reponse: ant, reponseAffichee: texteSolutions(ant),
            consigne: "Donne tous les antécédents, séparés par « ; ».",
            explication: "On trace la droite horizontale y = " + nombre(k) + " et on lit les abscisses des points d'intersection avec la courbe : <strong>" + texteSolutions(ant) + "</strong>.",
            astuce: ant.length > 1 ? "Il y a " + ant.length + " antécédents : parcours toute la courbe de gauche à droite." : null,
            erreurs: err
          };
        }
      }
    },

    /* ---------- 5. Résoudre graphiquement une équation ---------- */
    {
      id: "fct-resoudre-equation",
      titre: "Résoudre graphiquement une équation",
      fiche: `
        <p><strong>f(x) = k</strong> : les solutions sont les abscisses des points de la courbe d'ordonnée k (on trace la droite y = k).</p>
        <p><strong>f(x) = 0</strong> : les solutions sont les abscisses des points où la courbe coupe l'axe des abscisses.</p>
        <p><strong>f(x) = g(x)</strong> : les solutions sont les abscisses des points d'intersection des deux courbes.</p>
        <p class="piege"><strong>Piège</strong> : les solutions sont des abscisses (lues sur l'axe horizontal), pas des ordonnées.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        for (let essai = 0; essai < 400; essai++) {
          const noeuds = courbeAleatoire(choix([-4, -3]), choix([4, 5]), -4, 6);
          if (!difficile) {
            const k = Math.random() < 0.4 ? 0 : choix(noeuds)[1];
            const sol = antecedentsNoeuds(noeuds, k);
            if (!sol || !sol.length || sol.length > 3) continue;
            return {
              enonce: INTRO_COURBE(noeuds) + "Résoudre graphiquement l'équation f(x) = " + nombre(k) + ".",
              graphique: graphiqueCourbe(noeuds),
              type: "solutions", reponse: sol, reponseAffichee: texteSolutions(sol),
              consigne: "Donne toutes les solutions, séparées par « ; ».",
              explication: (k === 0 ? "Les solutions sont les abscisses des points où la courbe coupe l'axe des abscisses : "
                : "On trace la droite y = " + nombre(k) + " ; les solutions sont les abscisses des points d'intersection : ") +
                "<strong>" + texteSolutions(sol) + "</strong>.",
              astuce: null, erreurs: []
            };
          }
          // f(x) = g(x) avec g affine
          const a = choix([-2, -1, 1, 2]), b = entier(-3, 4);
          const g = function (x) { return a * x + b; };
          const f = M.interpolation(noeuds);
          const sol = noeuds.filter(function (p) { return p[1] === g(p[0]); }).map(function (p) { return p[0]; });
          if (!sol.length || sol.length > 3) continue;
          let propre = true;
          for (let i = 0; i < noeuds.length - 1 && propre; i++) {
            let signe = 0;
            for (let t = 0.03; t < 0.98; t += 0.03) {
              const x = noeuds[i][0] + t, h = f(x) - g(x);
              if (Math.abs(h) < 1e-3) { propre = false; break; }
              const s2 = Math.sign(h);
              if (signe && s2 !== signe) { propre = false; break; }
              signe = s2;
            }
          }
          if (!propre) continue;
          const gr = graphiqueCourbe(noeuds, { droites: [{ a: a, b: b, nom: SVG_CG }], extraY: [] });
          return {
            enonce: INTRO_COURBE(noeuds) + "On a aussi tracé la droite " + CG + " représentant la fonction g. Résoudre graphiquement l'équation f(x) = g(x).",
            graphique: gr,
            type: "solutions", reponse: sol, reponseAffichee: texteSolutions(sol),
            consigne: "Donne toutes les solutions, séparées par « ; ».",
            explication: "Les solutions sont les abscisses des points d'intersection de " + CF + " et " + CG + " : <strong>" + texteSolutions(sol) + "</strong>.",
            astuce: null,
            erreurs: [[sol.map(g), "Ce sont les ordonnées des points d'intersection. Les solutions sont leurs abscisses."]]
          };
        }
      }
    },

    /* ---------- 6. Inéquations, signe, tableau de signes ---------- */
    {
      id: "fct-inequations-signe",
      titre: "Lire une inéquation, un signe, un tableau de signes",
      fiche: `
        <p><strong>f(x) &lt; k</strong> : on cherche les abscisses des points de la courbe situés <strong>strictement sous</strong> la droite y = k. Pour f(x) ≤ k, on ajoute les points <strong>sur</strong> la droite.</p>
        <p><strong>Signe de f</strong> : f est positive là où la courbe est au-dessus de l'axe des abscisses, négative là où elle est en dessous.</p>
        <p><strong>Tableau de signes</strong> : on lit directement les intervalles où f(x) est positif (+) ou négatif (−) ; f(x) = 0 aux valeurs marquées 0.</p>
        <p class="exemple"><strong>Crochets</strong><br>
          Inégalité stricte (&lt; ou &gt;) : la valeur où f(x) = k est exclue → crochet ouvert.<br>
          Inégalité large (≤ ou ≥) : elle est incluse → crochet fermé.<br>
          Plusieurs morceaux : on les réunit avec ∪.</p>
        <p class="piege"><strong>Piège</strong> : on répond avec des abscisses (axe horizontal).</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const forme = choix(["courbe", "signe", "tableau"]);
        if (forme === "tableau") {
          const infini = difficile;
          const nbZeros = choix([1, 2, 2]);
          let z;
          do { z = [nz(-4, 4), nz(-4, 4)].slice(0, nbZeros).sort(function (u, v) { return u - v; }); } while (nbZeros === 2 && z[0] === z[1]);
          const debut = infini ? -INF : Math.min(z[0] - entier(1, 3), -1), fin = infini ? INF : Math.max(z[z.length - 1] + entier(1, 3), 1);
          const xs = [debut].concat(z, [fin]);
          let s = choix([1, -1]);
          const ss = [];
          for (let i = 0; i < xs.length - 1; i++) { ss.push(s); s = -s; }
          const sp = xs.map(function (x, i) { return i === 0 ? ss[0] : i === xs.length - 1 ? ss[ss.length - 1] : 0; });
          const op = choix([">", ">=", "<", "<="]);
          const sol = ensembleSigne(xs, sp, ss, op);
          const txt = function (x) { return x === -INF ? "−∞" : x === INF ? "+∞" : nombre(x); };
          return {
            enonce: "Voici le tableau de signes d'une fonction f définie sur " + (infini ? "ℝ" : intervalleTexte(debut, fin)) +
              ". Résoudre l'inéquation f(x) " + SYMB[op] + " 0.",
            tableau: { type: "signes", x: xs.map(txt), signes: ss.map(function (v) { return v > 0 ? "+" : "−"; }), zeros: sp.map(function (v) { return v === 0; }) },
            type: "intervalle", reponse: sol, reponseAffichee: M.texteIntervalles(sol),
            explication: "On lit les intervalles où f(x) est " + (op[0] === ">" ? "positif (+)" : "négatif (−)") +
              (op.length === 2 ? ", en incluant les valeurs où f(x) = 0" : ", sans les valeurs où f(x) = 0") +
              " : S = <strong>" + M.texteIntervalles(sol) + "</strong>.",
            astuce: op.length === 2 ? "Inégalité large (" + SYMB[op] + ") : crochets fermés aux valeurs où f(x) = 0." : "Inégalité stricte (" + SYMB[op] + ") : crochets ouverts aux valeurs où f(x) = 0.",
            erreurs: [[ensembleSigne(xs, sp, ss, complement(op)) || [], "C'est l'inverse : on cherche où f(x) " + SYMB[op] + " 0."]]
          };
        }
        for (let essai = 0; essai < 400; essai++) {
          const noeuds = courbeAleatoire(choix([-4, -3]), choix([4, 5]), -4, 6);
          const k = forme === "signe" ? 0 : choix(noeuds)[1];
          const ant = antecedentsNoeuds(noeuds, k);
          if (!ant || !ant.length || toucheSansTraverser(noeuds, k)) continue;
          const sg = signesCourbe(noeuds, k);
          if (forme === "signe") {
            const positive = Math.random() < 0.5, op = positive ? ">=" : "<=";
            const sol = ensembleSigne(sg.xs, sg.sp, sg.ss, op);
            if (!sol || !sol.length) continue;
            return {
              enonce: INTRO_COURBE(noeuds) + "Sur quel(s) intervalle(s) la fonction f est-elle " + (positive ? "positive" : "négative") + " ?",
              graphique: graphiqueCourbe(noeuds),
              type: "intervalle", souple: true, reponse: sol, reponseAffichee: M.texteIntervalles(sol),
              explication: "f est " + (positive ? "positive là où la courbe est au-dessus" : "négative là où la courbe est en dessous") +
                " de l'axe des abscisses : <strong>" + M.texteIntervalles(sol) + "</strong>.",
              astuce: "Repère d'abord les points où la courbe coupe l'axe des abscisses : x = " + ant.map(nombre).join(", ") + ".",
              erreurs: [[ensembleSigne(sg.xs, sg.sp, sg.ss, positive ? "<=" : ">=") || [], "C'est l'inverse : là, f est " + (positive ? "négative" : "positive") + "."]]
            };
          }
          const op = choix([">", ">=", "<", "<="]);
          const sol = ensembleSigne(sg.xs, sg.sp, sg.ss, op);
          if (!sol || !sol.length) continue;
          const dessous = op[0] === "<";
          return {
            enonce: INTRO_COURBE(noeuds) + "Résoudre graphiquement l'inéquation f(x) " + SYMB[op] + " " + nombre(k) + ".",
            graphique: graphiqueCourbe(noeuds),
            type: "intervalle", reponse: sol, reponseAffichee: M.texteIntervalles(sol),
            explication: "On trace la droite y = " + nombre(k) + ". On garde les abscisses des points de la courbe situés " + (dessous ? "sous" : "au-dessus de") +
              " cette droite" + (op.length === 2 ? " ou sur elle" : " (strictement)") + " : S = <strong>" + M.texteIntervalles(sol) + "</strong>.",
            astuce: "La courbe coupe la droite y = " + nombre(k) + " en x = " + ant.map(nombre).join(", ") + ". " +
              (op.length === 2 ? "Inégalité large : crochets fermés en ces valeurs." : "Inégalité stricte : crochets ouverts en ces valeurs."),
            erreurs: [[ensembleSigne(sg.xs, sg.sp, sg.ss, complement(op)) || [], "C'est l'inverse : ce sont les x où la courbe est " + (dessous ? "au-dessus" : "en dessous") + "."]]
          };
        }
      }
    },

    /* ---------- 7. Extremums et variations ---------- */
    {
      id: "fct-extremums-variations",
      titre: "Lire un extremum ou des variations",
      fiche: `
        <p><strong>Maximum</strong> : la plus grande valeur de f(x), lue sur l'axe des ordonnées (le point le plus haut de la courbe). Il est <strong>atteint</strong> en une valeur de x, lue sur l'axe des abscisses.</p>
        <p><strong>Minimum</strong> : la plus petite valeur de f(x) (le point le plus bas).</p>
        <p><strong>Variations</strong> : f est croissante sur un intervalle si la courbe « monte » de gauche à droite, décroissante si elle « descend ».</p>
        <p class="exemple"><strong>Dans un tableau de variations</strong><br>
          Les flèches ↗ et ↘ donnent les variations ; les valeurs en haut et en bas sont les maximums et minimums.</p>
        <p class="piege"><strong>Piège</strong> : un maximum est une valeur de f(x). « Où est-il atteint ? » demande une valeur de x. Les intervalles de variation se lisent sur l'axe des abscisses.</p>`,
      generer() {
        for (let essai = 0; essai < 200; essai++) {
          const noeuds = courbeAleatoire(choix([-4, -3]), choix([4, 5]), -4, 6);
          const ys = noeuds.map(function (p) { return p[1]; });
          const max = Math.max.apply(null, ys), min = Math.min.apply(null, ys);
          const xMax = noeuds.filter(function (p) { return p[1] === max; }), xMin = noeuds.filter(function (p) { return p[1] === min; });
          if (xMax.length > 1 || xMin.length > 1) continue;
          const parts = partiesMonotones(noeuds);
          const avecTableau = Math.random() < 0.4;
          const domaine = intervalleTexte(noeuds[0][0], noeuds[noeuds.length - 1][0]);
          let enonce, support = {};
          if (avecTableau) {
            const pts = [parts[0].a].concat(parts.map(function (p) { return p.b; }));
            const vals = pts.map(function (x) { return noeuds.find(function (p) { return p[0] === x; })[1]; });
            support.tableau = { type: "variations", x: pts.map(nombre), y: vals };
            enonce = "Voici le tableau de variations d'une fonction f définie sur " + domaine + ". ";
          } else {
            support.graphique = graphiqueCourbe(noeuds);
            enonce = INTRO_COURBE(noeuds);
          }
          const v = choix(["max", "min", "xmax", "xmin", "croissante", "decroissante"]);
          if (v === "max" || v === "min") {
            const val = v === "max" ? max : min, x = (v === "max" ? xMax : xMin)[0][0];
            return Object.assign({
              enonce: enonce + "Quel est le " + (v === "max" ? "maximum" : "minimum") + " de f sur " + domaine + " ?",
              type: "nombre", reponse: val, reponseAffichee: nombre(val),
              explication: "Le " + (v === "max" ? "maximum" : "minimum") + " est la " + (v === "max" ? "plus grande" : "plus petite") + " valeur de f(x) : <strong>" + nombre(val) +
                "</strong>, atteint" + " en x = " + nombre(x) + ".",
              astuce: null,
              erreurs: x !== val ? [[x, "C'est la valeur de x où il est atteint. Le " + (v === "max" ? "maximum" : "minimum") + " est la valeur de f(x) : " + nombre(val) + "."]] : []
            }, support);
          }
          if (v === "xmax" || v === "xmin") {
            const val = v === "xmax" ? max : min, x = (v === "xmax" ? xMax : xMin)[0][0];
            return Object.assign({
              enonce: enonce + "En quelle valeur de x le " + (v === "xmax" ? "maximum" : "minimum") + " de f est-il atteint ?",
              type: "nombre", reponse: x, reponseAffichee: nombre(x),
              explication: "Le " + (v === "xmax" ? "maximum" : "minimum") + " de f vaut " + nombre(val) + " ; il est atteint en x = <strong>" + nombre(x) + "</strong>.",
              astuce: null,
              erreurs: x !== val ? [[val, "C'est la valeur du " + (v === "xmax" ? "maximum" : "minimum") + " (f(x)). On demande la valeur de x où il est atteint."]] : []
            }, support);
          }
          const sens = v === "croissante" ? 1 : -1;
          const sol = parts.filter(function (p) { return p.sens === sens; }).map(function (p) { return { a: p.a, b: p.b, fa: true, fb: true }; });
          if (!sol.length) continue;
          return Object.assign({
            enonce: enonce + "Sur quel(s) intervalle(s) f est-elle " + v.replace("decroissante", "décroissante") + " ?",
            type: "intervalle", souple: true, reponse: sol, reponseAffichee: M.texteIntervalles(sol),
            explication: "f est " + v.replace("decroissante", "décroissante") + " là où " + (avecTableau ? "la flèche " + (sens > 0 ? "monte (↗)" : "descend (↘)") : "la courbe " + (sens > 0 ? "monte" : "descend") + " de gauche à droite") +
              " : <strong>" + M.texteIntervalles(sol) + "</strong>.",
            astuce: sol.length > 1 ? "Il y a plusieurs intervalles : on les réunit avec ∪." : null,
            erreurs: [[parts.filter(function (p) { return p.sens === -sens; }).map(function (p) { return { a: p.a, b: p.b, fa: true, fb: true }; }),
                       "C'est l'inverse : sur cet intervalle, f est " + (sens > 0 ? "décroissante" : "croissante") + "."],
                      [[{ a: min, b: max, fa: true, fb: true }], "Les intervalles de variation se lisent sur l'axe des abscisses (valeurs de x)."]]
          }, support);
        }
      }
    }
  ];

  /* ============================================================
     THÈME : FONCTIONS AFFINES ET DROITES
     ============================================================ */

  const FICHE_COEF = `
        <p>Le coefficient directeur de la droite passant par A(x<sub>A</sub> ; y<sub>A</sub>) et B(x<sub>B</sub> ; y<sub>B</sub>) est :</p>
        <div class="formule">a = <sup>y<sub>B</sub> − y<sub>A</sub></sup>⁄<sub>x<sub>B</sub> − x<sub>A</sub></sub></div>`;
  const FICHE_ORDONNEE = `
        <p>Si la droite d'équation y = ax + b passe par A(x<sub>A</sub> ; y<sub>A</sub>), alors y<sub>A</sub> = a × x<sub>A</sub> + b, donc :</p>
        <div class="formule">b = y<sub>A</sub> − a × x<sub>A</sub></div>`;

  const affines = [

    /* ---------- 1. Identifier a et b ---------- */
    {
      id: "aff-coefficients",
      titre: "Identifier a et b",
      fiche: `
        <p>Une fonction affine s'écrit f(x) = ax + b :</p>
        <p class="exemple">a est le <strong>coefficient directeur</strong> (le nombre devant x) ;<br>
          b est l'<strong>ordonnée à l'origine</strong> (le nombre seul).</p>
        <p class="exemple"><strong>Exemples</strong><br>
          f(x) = 3 − 2x = −2x + 3 : a = −2 et b = 3<br>
          f(x) = x/2 + 1 : a = 1/2 = 0,5 et b = 1<br>
          f(x) = −x : a = −1 et b = 0 · f(x) = 4 : a = 0 et b = 4</p>
        <p class="piege"><strong>Pièges</strong> : l'ordre des termes peut changer, et le signe fait partie du coefficient.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        let a, b, ecriture;
        const v = difficile ? choix(["demi", "constante", "moinsx"]) : choix(["standard", "inverse", "inverse", "lineaire"]);
        if (v === "standard") { a = nz(-9, 9); b = nz(-9, 9); ecriture = affine(a, b); }
        else if (v === "inverse") { a = nz(-9, 9); b = nz(-9, 9); ecriture = termes([[b, 0], [a, 1]]); }
        else if (v === "lineaire") { a = nz(-9, 9); b = 0; ecriture = termes([[a, 1]]); }
        else if (v === "demi") { const k = choix([2, 3, 4]); a = 1 / k; b = nz(-9, 9); ecriture = F("x", k) + (b > 0 ? " + " + b : " − " + (-b)); }
        else if (v === "constante") { a = 0; b = nz(-9, 9); ecriture = nombre(b); }
        else { a = -1; b = nz(-9, 9); ecriture = termes([[b, 0], [-1, 1]]); }
        const demandeA = Math.random() < 0.55;
        const aT = v === "demi" ? fracTexte(1, Math.round(1 / a)) : nombre(a);
        return {
          enonce: "f est la fonction affine définie par f(x) = " + ecriture + ". On l'écrit sous la forme f(x) = ax + b. " +
            (demandeA ? "Quelle est la valeur de a (coefficient directeur) ?" : "Quelle est la valeur de b (ordonnée à l'origine) ?"),
          type: "nombre", reponse: demandeA ? a : b, reponseAffichee: demandeA ? aT : nombre(b),
          explication: "On réécrit f(x) = " + (v === "demi" ? F("1", Math.round(1 / a)) + "x" + (b > 0 ? " + " + b : " − " + (-b)) : (a === 0 ? "0x + " + rel(b) : affine(a, b))) +
            " : a = " + aT + " (le coefficient de x) et b = " + nombre(b) + " (le nombre seul). Réponse : <strong>" + (demandeA ? aT : nombre(b)) + "</strong>.",
          astuce: v === "demi" ? F("x", Math.round(1 / a)) + " = " + F(1, Math.round(1 / a)) + " × x." : v === "moinsx" ? "−x = −1 × x : a = −1." : null,
          erreurs: [[demandeA ? b : a, demandeA ? "C'est b (le nombre seul). a est le coefficient de x." : "C'est a (le coefficient de x). b est le nombre seul."],
                    [demandeA ? -a : -b, "Le signe fait partie du coefficient."]]
        };
      }
    },

    /* ---------- 2. Coefficient directeur à partir de deux points ---------- */
    {
      id: "aff-coef-directeur",
      titre: "Coefficient directeur à partir de deux points",
      fiche: FICHE_COEF + `
        <p class="exemple"><strong>Exemple</strong><br>
          A(1 ; 100) et B(4 ; 106) : a = (106 − 100) ÷ (4 − 1) = 6 ÷ 3 = 2.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Mets les nombres négatifs entre parenthèses : 3 − (−2) = 5.<br>
          Garde le même ordre en haut et en bas (B puis A).</p>
        <p class="piege"><strong>Piège</strong> : c'est la différence des ordonnées (y) divisée par celle des abscisses (x), pas l'inverse.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        let xa, ya, xb, yb, a;
        if (difficile && Math.random() < 0.5) {
          xa = entier(1, 5); xb = xa + entier(2, 5); a = choix([-20, -10, -5, 2, 5, 10, 20, 50]);
          ya = choix([100, 150, 200, 250, 300]); yb = ya + a * (xb - xa);
        } else {
          a = difficile ? choix([0.5, -0.5, 1.5]) : nz(-4, 4);
          do { xa = entier(-5, 4); xb = entier(-4, 5); } while (xa === xb || (difficile && (xb - xa) % 2 !== 0));
          ya = entier(-5, 5); yb = ya + a * (xb - xa);
        }
        return {
          enonce: "Calculer le coefficient directeur de la droite (AB), avec A(" + nombre(xa) + " ; " + nombre(ya) + ") et B(" + nombre(xb) + " ; " + nombre(yb) + ").",
          type: "nombre", reponse: a, reponseAffichee: nombre(a),
          explication: "a = " + F("y<sub>B</sub> − y<sub>A</sub>", "x<sub>B</sub> − x<sub>A</sub>") + " = " + F(nombre(yb) + " − " + rel(ya), nombre(xb) + " − " + rel(xa)) +
            " = " + F(nombre(yb - ya), nombre(xb - xa)) + " = <strong>" + nombre(a) + "</strong>.",
          astuce: xa < 0 || ya < 0 ? "Soustraire un nombre négatif revient à ajouter son opposé : " + (ya < 0 ? nombre(yb) + " − " + rel(ya) + " = " + nombre(yb - ya) : nombre(xb) + " − " + rel(xa) + " = " + nombre(xb - xa)) + "." : null,
          erreurs: [[arrondi((xb - xa) / (yb - ya)), "Tu as inversé : c'est la différence des y divisée par la différence des x."],
                    [-a, "Attention à l'ordre : on soustrait dans le même ordre en haut et en bas (B − A)."],
                    [yb - ya, "Il reste à diviser par la différence des abscisses, " + nombre(xb - xa) + "."]]
        };
      }
    },

    /* ---------- 3. Lire l'équation d'une droite ---------- */
    {
      id: "aff-lire-equation",
      titre: "Lire l'équation réduite d'une droite",
      fiche: `
        <p>Une droite non verticale a une équation de la forme y = ax + b.</p>
        <p class="exemple"><strong>b</strong> : l'ordonnée du point où la droite coupe l'axe des ordonnées (vertical).<br>
          <strong>a</strong> : quand x augmente de 1, y varie de a (on monte si a &gt; 0, on descend si a &lt; 0).</p>
        <p class="calcul"><strong>Astuce</strong><br>
          Repère deux points de la droite sur des nœuds du quadrillage. Si, de l'un à l'autre, x augmente de 2 et y de 1, alors a = 1 ÷ 2 = 0,5.</p>
        <p class="piege"><strong>Piège</strong> : une droite qui descend a un coefficient directeur négatif.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const a = difficile ? choix([0.5, -0.5, 1.5, -1.5]) : choix([-3, -2, -1, 1, 2, 3]);
        const b = entier(-3, 3);
        const g = { x: [-5, 5], y: [-5, 5], droites: [{ a: a, b: b, nom: '<tspan font-style="italic">d</tspan>' }] };
        const v = choix(["equation", "equation", "a", "b"]);
        const pas = Number.isInteger(a) ? 1 : 2;
        const explA = "En partant du point (0 ; " + nombre(b) + "), quand x augmente de " + pas + ", y " + (a > 0 ? "augmente" : "diminue") + " de " + nombre(Math.abs(a * pas)) +
          ", donc a = " + (pas > 1 ? nombre(a * pas) + " ÷ " + pas + " = " : "") + nombre(a) + ".";
        const explB = "La droite coupe l'axe des ordonnées au point (0 ; " + nombre(b) + "), donc b = " + nombre(b) + ".";
        const intro = "On a tracé ci-dessous une droite d d'équation y = ax + b. ";
        if (v === "equation") {
          const c = [b, a];
          return {
            enonce: intro + "Donner son équation réduite.", graphique: g,
            type: "expression", lettres: ["x"], reponseFonction: fonctionPoly([b, a, 0]), reponseAffichee: poly([b, a, 0]),
            consigne: "Écris seulement ax + b (sans « y = »).",
            explication: explB + " " + explA + " Donc y = <strong>" + poly([b, a, 0]) + "</strong>.",
            astuce: null,
            erreurs: [[fonctionPoly([a, b, 0]), "Tu as inversé a et b : b se lit sur l'axe des ordonnées, a est la pente."],
                      [fonctionPoly([b, -a, 0]), "Attention au signe de a : la droite " + (a > 0 ? "monte" : "descend") + "."]]
          };
        }
        return {
          enonce: intro + (v === "a" ? "Quel est son coefficient directeur a ?" : "Quelle est son ordonnée à l'origine b ?"), graphique: g,
          type: "nombre", reponse: v === "a" ? a : b, reponseAffichee: nombre(v === "a" ? a : b),
          explication: (v === "a" ? explA : explB).replace(/= (−?[\d,]+)\.$/, "= <strong>$1</strong>."),
          astuce: null,
          erreurs: v === "a" ? [[-a, "Attention au signe : la droite " + (a > 0 ? "monte" : "descend") + "."], [b, "C'est b. a est la pente."]]
            : [[a, "C'est la pente a. b se lit sur l'axe des ordonnées."], [-b, "Lis bien le signe de l'ordonnée."]]
        };
      }
    },

    /* ---------- 4. Ordonnée à l'origine connaissant a et un point ---------- */
    {
      id: "aff-ordonnee-origine",
      titre: "Ordonnée à l'origine connaissant a et un point",
      fiche: FICHE_ORDONNEE + `
        <p class="exemple"><strong>Exemple</strong><br>
          Droite de coefficient directeur 2 passant par A(1 ; 5) : b = 5 − 2 × 1 = 3, donc y = 2x + 3.</p>
        <p class="calcul"><strong>Calculer de tête</strong><br>
          Calcule d'abord a × x<sub>A</sub>, puis soustrais-le de y<sub>A</sub> (attention aux signes).</p>
        <p class="piege"><strong>Piège</strong> : b = y<sub>A</sub> − a × x<sub>A</sub>, et non y<sub>A</sub> + a × x<sub>A</sub>.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const a = difficile ? nz(-5, 5) : nz(1, 5) * choix([1, 1, -1]);
        const xa = difficile ? nz(-5, 5) : entier(1, 5), b = entier(-8, 8), ya = a * xa + b;
        return {
          enonce: "Une droite a pour coefficient directeur " + nombre(a) + " et passe par le point A(" + nombre(xa) + " ; " + nombre(ya) + "). Quelle est son ordonnée à l'origine b ?",
          type: "nombre", reponse: b, reponseAffichee: nombre(b),
          explication: "A est sur la droite, donc " + nombre(ya) + " = " + nombre(a) + " × " + rel(xa) + " + b, d'où b = " + nombre(ya) + " − " + rel(a * xa) + " = <strong>" + nombre(b) + "</strong>.",
          astuce: "On calcule d'abord " + nombre(a) + " × " + rel(xa) + " = " + nombre(a * xa) + ".",
          erreurs: [[ya + a * xa, "b = y<sub>A</sub> − a × x<sub>A</sub> : on soustrait " + nombre(a * xa) + "."], [ya, "C'est l'ordonnée de A, pas l'ordonnée à l'origine."]]
        };
      }
    },

    /* ---------- 5. Équation d'une droite passant par deux points ---------- */
    {
      id: "aff-equation-2-points",
      titre: "Équation d'une droite passant par deux points",
      fiche: `
        <p>Pour trouver l'équation réduite y = ax + b de la droite (AB), on procède en deux étapes.</p>
        <p><strong>1. Le coefficient directeur</strong></p>` + FICHE_COEF + `
        <p><strong>2. L'ordonnée à l'origine</strong>, avec le point A</p>` + FICHE_ORDONNEE + `
        <p class="exemple"><strong>Exemple</strong><br>
          A(1 ; 3) et B(3 ; 7) : a = (7 − 3) ÷ (3 − 1) = 2, puis b = 3 − 2 × 1 = 1. Donc y = 2x + 1.</p>
        <p class="calcul"><strong>Vérifier</strong><br>
          Remplace x par x<sub>B</sub> : on doit retrouver y<sub>B</sub> (2 × 3 + 1 = 7 ✔).</p>
        <p class="piege"><strong>Piège</strong> : faire les deux étapes dans l'ordre : a d'abord, b ensuite.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const a = difficile ? nz(-5, 5) : nz(1, 4) * choix([1, 1, -1]), b = entier(-6, 6);
        let xa, xb;
        do { xa = difficile ? entier(-4, 4) : entier(0, 4); xb = difficile ? entier(-4, 5) : entier(1, 6); } while (xa === xb);
        if (xa > xb) { const t = xa; xa = xb; xb = t; }
        const ya = a * xa + b, yb = a * xb + b;
        return {
          enonce: "Déterminer l'équation réduite de la droite (AB), avec A(" + nombre(xa) + " ; " + nombre(ya) + ") et B(" + nombre(xb) + " ; " + nombre(yb) + ").",
          type: "expression", lettres: ["x"], reponseFonction: fonctionPoly([b, a, 0]), reponseAffichee: poly([b, a, 0]),
          consigne: "Écris seulement ax + b (sans « y = »).",
          explication: "1. a = " + F(nombre(yb) + " − " + rel(ya), nombre(xb) + " − " + rel(xa)) + " = " + F(nombre(yb - ya), nombre(xb - xa)) + " = " + nombre(a) + ".<br>" +
            "2. b = y<sub>A</sub> − a × x<sub>A</sub> = " + nombre(ya) + " − " + rel(a) + " × " + rel(xa) + " = " + nombre(b) + ".<br>Donc y = <strong>" + poly([b, a, 0]) + "</strong>.",
          astuce: "Vérifie avec B : " + nombre(a) + " × " + rel(xb) + (b >= 0 ? " + " + b : " − " + (-b)) + " = " + nombre(yb) + ".",
          erreurs: [[fonctionPoly([ya + a * xa, a, 0]), "Le coefficient a est juste, mais b = y<sub>A</sub> − a × x<sub>A</sub>."],
                    [fonctionPoly([b, -a, 0]), "Attention au signe du coefficient directeur."],
                    [fonctionPoly([ya - xa / a, 1 / a, 0]), "Tu as inversé le calcul de a : c'est (y<sub>B</sub> − y<sub>A</sub>) ÷ (x<sub>B</sub> − x<sub>A</sub>)."]]
        };
      }
    },

    /* ---------- 6. Coordonnée manquante ---------- */
    {
      id: "aff-coordonnee",
      titre: "Coordonnée manquante d'un point d'une droite",
      fiche: `
        <p>Un point est sur la droite d'équation y = ax + b si ses coordonnées vérifient l'équation.</p>
        <p class="exemple"><strong>On connaît x</strong> : on calcule y = ax + b.<br>
          y = 2x − 3 et A(4 ; ?) : y = 2 × 4 − 3 = 5.</p>
        <p class="exemple"><strong>On connaît y</strong> : on résout ax + b = y.<br>
          y = 2x − 3 et B(? ; 7) : 2x − 3 = 7 → 2x = 10 → x = 5.</p>
        <p class="piege"><strong>Piège</strong> : bien repérer quelle coordonnée est donnée (la première est l'abscisse x).</p>`,
      generer() {
        const a = nz(-5, 5), b = nz(-9, 9), x0 = nz(-6, 6), y0 = a * x0 + b;
        const eq = "y = " + affine(a, b);
        if (Math.random() < 0.5) {
          return {
            enonce: "Le point A(" + nombre(x0) + " ; ?) appartient à la droite d'équation " + eq + ". Quelle est son ordonnée ?",
            type: "nombre", reponse: y0, reponseAffichee: nombre(y0),
            explication: "On remplace x par " + rel(x0) + " : y = " + nombre(a) + " × " + rel(x0) + (b > 0 ? " + " + b : " − " + (-b)) + " = <strong>" + nombre(y0) + "</strong>.",
            astuce: x0 < 0 ? "Règle des signes : " + nombre(a) + " × " + rel(x0) + " = " + nombre(a * x0) + "." : null,
            erreurs: [[arrondi((x0 - b) / a), "Tu as résolu ax + b = " + nombre(x0) + " : ici " + nombre(x0) + " est l'abscisse, on calcule y."]]
          };
        }
        return {
          enonce: "Le point B(? ; " + nombre(y0) + ") appartient à la droite d'équation " + eq + ". Quelle est son abscisse ?",
          type: "fraction", reponse: x0, reponseAffichee: nombre(x0), consigne: "Donne la valeur de x.",
          explication: "On résout " + affine(a, b) + " = " + nombre(y0) + " : " + nombre(a) + "x = " + nombre(y0 - b) + ", donc x = " + nombre(y0 - b) + " ÷ " + rel(a) + " = <strong>" + nombre(x0) + "</strong>.",
          astuce: "Vérifie : " + nombre(a) + " × " + rel(x0) + (b > 0 ? " + " + b : " − " + (-b)) + " = " + nombre(y0) + ".",
          erreurs: [[a * y0 + b, "Tu as calculé l'image de " + nombre(y0) + ". Ici " + nombre(y0) + " est l'ordonnée : on cherche x."], [arrondi((y0 + b) / a), "Quand " + nombre(b) + " change de côté, il change de signe."]]
        };
      }
    },

    /* ---------- 7. Signe de ax + b ---------- */
    {
      id: "aff-signe",
      titre: "Signe de ax + b",
      fiche: `
        <p>ax + b s'annule en x = −b ÷ a. Ensuite :</p>
        <p class="exemple">Si a &gt; 0 (fonction croissante) : ax + b est <strong>négatif</strong> avant cette valeur, <strong>positif</strong> après.<br>
          Si a &lt; 0 (fonction décroissante) : <strong>positif</strong> avant, <strong>négatif</strong> après.</p>
        <p class="exemple"><strong>Exemple</strong><br>
          2x − 6 &gt; 0 : 2x − 6 = 0 pour x = 3 ; a = 2 &gt; 0, donc 2x − 6 &gt; 0 pour x &gt; 3, soit ]3 ; +∞[.</p>
        <p class="calcul"><strong>Crochets</strong><br>
          &gt; ou &lt; : crochet ouvert en la valeur qui annule · ≥ ou ≤ : crochet fermé · toujours ouvert du côté de ∞.</p>
        <p class="piege"><strong>Piège</strong> : quand a est négatif, l'ordre est inversé.</p>`,
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        let a, b, z;
        if (!difficile) { a = nz(-5, 5); z = nz(-6, 6); b = -a * z; }
        else { do { a = nz(-5, 5); b = nz(-9, 9); } while (b % a === 0); z = -b / a; }
        const op = choix([">", ">=", "<", "<="]);
        const xs = [-INF, z, INF], sp = [Math.sign(-a), 0, Math.sign(a)], ss = [-Math.sign(a), Math.sign(a)];
        const sol = ensembleSigne(xs, sp, ss, op);
        const zT = fracTexte(-b, a);
        return {
          enonce: "Pour quelles valeurs de x a-t-on " + affine(a, b) + " " + SYMB[op] + " 0 ?",
          type: "intervalle", reponse: sol, reponseAffichee: M.texteIntervalles(sol).replace(nombre(z), zT),
          explication: affine(a, b) + " = 0 pour x = " + fracHTML(-b, a) + ". Comme a = " + nombre(a) + (a > 0 ? " &gt; 0, l'expression est négative avant puis positive après." : " &lt; 0, l'expression est positive avant puis négative après.") +
            " Donc S = <strong>" + M.texteIntervalles(sol).replace(nombre(z), zT) + "</strong>.",
          astuce: op.length === 2 ? "Inégalité large : crochet fermé en " + zT + "." : "Inégalité stricte : crochet ouvert en " + zT + ".",
          erreurs: [[ensembleSigne(xs, sp, ss, complement(op)), "C'est l'autre côté : " + (a < 0 ? "a est négatif, l'ordre est inversé." : "regarde le signe de a.")]]
        };
      }
    }
  ];

  /* ============================================================
     THÈME : SUITES NUMÉRIQUES
     ============================================================ */

  const U = function (i) { return "u<sub>" + i + "</sub>"; };

  const suites = [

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
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        let formule, f, calcul;
        const r = difficile ? entier(1, 6) : entier(0, 10);
        let c = null, k = 1;
        if (!difficile) c = Math.random() < 0.6 ? [nz(-9, 9), nz(-6, 9), 0] : [nz(-9, 9), 0, 1];
        else if (Math.random() < 0.5) c = [nz(-9, 9), nz(-5, 5), choix([1, 2, -1])];
        else k = choix([1, 2, 3, 5]);
        if (c) {
          formule = poly(c).replace(/x/g, "n");
          f = function (n) { return evalPoly(c, n); };
          calcul = substitution(c, r) + (c[2] ? " = " + valeursTermes(c, r) : "");
        } else {
          formule = (k === 1 ? "" : k + " × ") + "2<sup>n</sup>";
          f = function (n) { return k * Math.pow(2, n); };
          calcul = (k === 1 ? "" : k + " × ") + "2<sup>" + r + "</sup>" + (k === 1 ? "" : " = " + k + " × " + Math.pow(2, r));
        }
        const val = f(r);
        return {
          enonce: "La suite (u<sub>n</sub>) est définie pour tout entier n ≥ 0 par u<sub>n</sub> = " + formule + ". Calculer " + U(r) + ".",
          type: "nombre", reponse: val, reponseAffichee: nombre(val),
          explication: "On remplace n par " + r + " : " + U(r) + " = " + calcul + " = <strong>" + nombre(val) + "</strong>.",
          astuce: null,
          erreurs: [[f(r - 1), "C'est " + U(r - 1) + " : attention au rang, on remplace n par " + r + "."], [f(r + 1), "C'est " + U(r + 1) + " : attention au rang, on remplace n par " + r + "."]]
        };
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
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        for (let essai = 0; essai < 100; essai++) {
          const forme = choix(["ajout", "fois", "affine"]);
          let a = 1, b = 0;
          if (forme === "ajout") b = nz(-9, 9);
          else if (forme === "fois") a = choix([2, 3, -2]);
          else { a = choix([2, 3]); b = nz(-5, 5); }
          const debut = difficile && Math.random() < 0.5 ? 1 : 0;
          const u0 = nz(-5, 8), cible = debut + (difficile ? 3 : 2);
          const vals = [u0];
          for (let i = 0; i < cible - debut; i++) vals.push(a * vals[i] + b);
          if (vals.some(function (v) { return Math.abs(v) > 300; })) continue;
          const rel2 = (a === 1 ? U("n") : (a === -1 ? "−" : nombre(a)) + U("n")) + (b ? (b > 0 ? " + " + b : " − " + (-b)) : "");
          let calc = "";
          for (let i = 1; i < vals.length; i++) {
            calc += U(debut + i) + " = " + (a === 1 ? "" : nombre(a) + " × ") + rel(vals[i - 1]) + (b ? (b > 0 ? " + " + b : " − " + (-b)) : "") + " = " + nombre(vals[i]) + "<br>";
          }
          const r = vals[vals.length - 1];
          return {
            enonce: "La suite (u<sub>n</sub>) est définie par " + U(debut) + " = " + nombre(u0) + " et, pour tout n ≥ " + debut + ", u<sub>n+1</sub> = " + rel2 + ". Calculer " + U(cible) + ".",
            type: "nombre", reponse: r, reponseAffichee: nombre(r),
            explication: "On calcule les termes un par un :<br>" + calc.replace(/= (−?[\d ]+)<br>$/, "= <strong>$1</strong>"),
            astuce: null,
            erreurs: [[vals[vals.length - 2], "C'est " + U(cible - 1) + " : il faut appliquer la relation une fois de plus."],
                      [a * r + b, "C'est " + U(cible + 1) + " : tu as appliqué la relation une fois de trop."]]
          };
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
      generer() {
        for (let essai = 0; essai < 100; essai++) {
          const type = choix(["arith", "arith", "acc", "dec"]);
          const N = 8, vals = [];
          if (type === "arith") { const r = choix([1, 2, 3]), u0 = entier(0, 5); for (let n = 0; n <= N; n++) vals.push(u0 + r * n); }
          else if (type === "acc") { let v = entier(1, 3); for (let n = 0; n <= N; n++) { vals.push(v); v += Math.floor(n / 2) + 1; } }
          else { let v = entier(18, 24); for (let n = 0; n <= N; n++) { vals.push(v); v -= choix([1, 2, 3]); } }
          const ymax = Math.max.apply(null, vals);
          if (ymax > 30 || Math.min.apply(null, vals) < 0) continue;
          const py = ymax > 14 ? 2 : 1;
          const g = { x: [-1, N + 1], y: [-py, Math.ceil((ymax + py) / py) * py], pasX: 1, pasY: py, uy: 300 / ((ymax + 2 * py)), etiquettesY: py > 1 ? 2 * py : 1,
            points: vals.map(function (v, n) { return [n, v]; }), nomX: "n",
            nomY: 'u<tspan font-size="7" dy="2">n</tspan>' };
          const intro = "On a représenté ci-dessous les premiers termes d'une suite (u<sub>n</sub>), à partir de u<sub>0</sub>. ";
          if (Math.random() < 0.55) {
            const n = entier(1, N);
            return {
              enonce: intro + "Lire " + U(n) + ".", graphique: g,
              type: "nombre", reponse: vals[n], reponseAffichee: nombre(vals[n]),
              explication: "On repère le point d'abscisse " + n + " et on lit son ordonnée : " + U(n) + " = <strong>" + nombre(vals[n]) + "</strong>.",
              astuce: null,
              erreurs: [[vals[n - 1], "C'est " + U(n - 1) + " : le premier point est u<sub>0</sub>, attention au décalage."],
                        [n < N ? vals[n + 1] : -999, "C'est " + U(n + 1) + " : attention au rang."]]
            };
          }
          const croissante = type !== "dec";
          const i = entier(2, N - 1);
          // seuil entier strictement entre deux termes consécutifs
          const seuil = croissante ? vals[i - 1] : vals[i];
          if (croissante && vals[i] - vals[i - 1] < 1) continue;
          const rang = croissante ? vals.findIndex(function (v) { return v > seuil; }) : vals.findIndex(function (v) { return v < seuil; });
          if (rang < 1) continue;
          return {
            enonce: intro + "Quel est le plus petit rang n tel que u<sub>n</sub> " + (croissante ? "&gt; " : "&lt; ") + nombre(seuil) + " ?", graphique: g,
            type: "nombre", reponse: rang, reponseAffichee: nombre(rang),
            explication: "On cherche le premier point " + (croissante ? "strictement au-dessus" : "strictement en dessous") + " de la hauteur " + nombre(seuil) + " : c'est " + U(rang) + " = " + nombre(vals[rang]) +
              ". Le rang cherché est n = <strong>" + rang + "</strong>.",
            astuce: null,
            erreurs: [[vals[rang], "C'est la valeur du terme. On demande son rang n (axe horizontal)."], [rang - 1, "À ce rang, u<sub>n</sub> = " + nombre(vals[rang - 1]) + " : ce n'est pas encore " + (croissante ? "strictement supérieur" : "strictement inférieur") + " à " + nombre(seuil) + "."]]
          };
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
      generer() {
        const difficile = Math.random() < PART_DIFFICILE;
        const CTX = [
          { qui: "Un club de sport", quoi: "adhérents", depuis: "2026" },
          { qui: "Une chaîne vidéo", quoi: "abonnés", depuis: "2026" },
          { qui: "Une commune", quoi: "habitants", depuis: "2026" },
          { qui: "Une association", quoi: "bénévoles", depuis: "2026" }
        ];
        const c = choix(CTX), u0 = choix([200, 500, 800, 1000, 1200, 2000]);
        let phrase, f, aff, expl, err;
        const v = difficile ? choix(["mixte", "double"]) : choix(["hausse", "baisse", "ajout", "retrait"]);
        if (v === "hausse" || v === "baisse") {
          const p = v === "hausse" ? choix([2, 3, 5, 10, 20]) : choix([5, 10, 15, 20]);
          const cm = arrondi(1 + (v === "hausse" ? p : -p) / 100);
          phrase = "chaque année, le nombre " + de(c.quoi) + " " + (v === "hausse" ? "augmente" : "diminue") + " de " + pc(p) + ".";
          f = function (e) { return cm * e.u; }; aff = nombre(cm) + "u<sub>n</sub>";
          expl = (v === "hausse" ? "Augmenter" : "Diminuer") + " de " + pc(p) + " revient à multiplier par " + nombre(cm) + " : u<sub>n+1</sub> = <strong>" + aff + "</strong>.";
          err = [[function (e) { return e.u + (v === "hausse" ? p : -p); }, (v === "hausse" ? "Augmenter" : "Diminuer") + " de " + pc(p) + " n'est pas " + (v === "hausse" ? "ajouter " : "retirer ") + p + " : on multiplie par " + nombre(cm) + "."],
                 [function (e) { return (p / 100) * e.u; }, "C'est seulement la variation (" + pc(p) + " de u<sub>n</sub>). Le coefficient multiplicateur est " + nombre(cm) + "."],
                 [function (e) { return e.u + (v === "hausse" ? p / 100 : -p / 100); }, "On multiplie par " + nombre(cm) + ", on n'ajoute pas " + nombre(p / 100) + "."]];
        } else if (v === "ajout" || v === "retrait") {
          const k = choix([3, 5, 10, 20, 50, 100, 150, 200]);
          phrase = "chaque année, " + (v === "ajout" ? k + " nouveaux " + c.quoi + " s'ajoutent." : k + " " + c.quoi + " partent.");
          f = function (e) { return e.u + (v === "ajout" ? k : -k); }; aff = "u<sub>n</sub> " + (v === "ajout" ? "+ " : "− ") + k;
          expl = "Chaque année on " + (v === "ajout" ? "ajoute" : "retire") + " " + k + " : u<sub>n+1</sub> = <strong>" + aff + "</strong>.";
          err = [[function (e) { return (1 + (v === "ajout" ? k : -k) / 100) * e.u; }, "Ici, c'est un nombre fixe (" + k + "), pas un pourcentage : on " + (v === "ajout" ? "ajoute" : "retire") + " " + k + "."],
                 [function (e) { return e.u + (v === "ajout" ? -k : k); }, "Attention au signe : on " + (v === "ajout" ? "ajoute" : "retire") + " " + k + "."]];
        } else if (v === "mixte") {
          const p = choix([10, 20, 25]), k = choix([20, 50, 100]), cm = arrondi(1 - p / 100);
          phrase = "chaque année, " + pc(p) + " des " + c.quoi + " partent, puis " + k + " nouveaux arrivent.";
          f = function (e) { return cm * e.u + k; }; aff = nombre(cm) + "u<sub>n</sub> + " + k;
          expl = "Perdre " + pc(p) + " revient à multiplier par " + nombre(cm) + ", puis on ajoute " + k + " : u<sub>n+1</sub> = <strong>" + aff + "</strong>.";
          err = [[function (e) { return e.u - p + k; }, "Une perte de " + pc(p) + " se traduit par une multiplication par " + nombre(cm) + ", pas par « − " + p + " »."],
                 [function (e) { return cm * (e.u + k); }, "L'ordre compte : d'abord la baisse de " + pc(p) + ", puis l'ajout de " + k + "."]];
        } else {
          phrase = "le nombre " + de(c.quoi) + " double chaque année.";
          f = function (e) { return 2 * e.u; }; aff = "2u<sub>n</sub>";
          expl = "Doubler, c'est multiplier par 2 : u<sub>n+1</sub> = <strong>2u<sub>n</sub></strong>.";
          err = [[function (e) { return e.u + 2; }, "Doubler, c'est multiplier par 2, pas ajouter 2."], [function (e) { return e.u * e.u; }, "Doubler, c'est multiplier par 2, pas élever au carré."]];
        }
        return {
          enonce: c.qui + " compte " + nombre(u0) + " " + c.quoi + " en " + c.depuis + ". On suppose que " + phrase +
            " On note u<sub>n</sub> le nombre " + de(c.quoi) + " en " + c.depuis + " + n. Exprimer u<sub>n+1</sub> en fonction de u<sub>n</sub>.",
          type: "expression", lettres: ["u"], reponseFonction: f, reponseAffichee: aff,
          consigne: "Écris seulement l'expression, sans « u<sub>n+1</sub> = » : utilise la touche u pour u<sub>n</sub>.",
          explication: expl,
          astuce: v === "hausse" || v === "baisse" || v === "mixte" ? "Pourcentage → coefficient multiplicateur : on multiplie u<sub>n</sub>." : null,
          erreurs: err
        };
      }
    }
  ];

  /* ============================================================
     LISTE DES THÈMES
     Pour activer un thème : visible: true (et serieBac: true
     pour l'inclure dans la série bac), puis publier une version.
     Pour masquer un seul automatisme, ajouter actif: false
     dans sa définition (à côté de son id).
     ============================================================ */

  return [
    { id: "proportions", titre: "Proportions et pourcentages", visible: true, serieBac: true, automatismes: proportions },
    { id: "evolutions", titre: "Taux d'évolution", visible: true, serieBac: true, automatismes: evolutions },
    { id: "calcul-numerique", titre: "Calcul numérique", visible: true, serieBac: true, automatismes: calculNumerique },
    { id: "calcul-litteral", titre: "Calcul littéral", visible: true, serieBac: true, automatismes: calculLitteral },
    { id: "fonctions", titre: "Généralités sur les fonctions", visible: true, serieBac: true, automatismes: fonctions },
    { id: "fonctions-affines", titre: "Fonctions affines et droites", visible: true, serieBac: true, automatismes: affines },
    { id: "suites", titre: "Suites numériques", visible: true, serieBac: true, automatismes: suites },
    { id: "second-degre", titre: "Second degré", visible: false, serieBac: false, automatismes: [] },
    { id: "probabilites", titre: "Probabilités", visible: false, serieBac: false, automatismes: [] }
  ];
})();
