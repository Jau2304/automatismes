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
     LISTE DES THÈMES
     Pour activer un thème : visible: true (et serieBac: true
     pour l'inclure dans la série bac), puis publier une version.
     ============================================================ */

  return [
    { id: "proportions", titre: "Proportions et pourcentages", visible: false, serieBac: false, automatismes: [] },
    { id: "evolutions", titre: "Taux d'évolution", visible: true, serieBac: true, automatismes: evolutions },
    { id: "calcul-numerique", titre: "Calcul numérique", visible: false, serieBac: false, automatismes: [] },
    { id: "calcul-litteral", titre: "Calcul littéral", visible: false, serieBac: false, automatismes: [] },
    { id: "fonctions", titre: "Fonctions : généralités", visible: false, serieBac: false, automatismes: [] },
    { id: "fonctions-affines", titre: "Fonctions affines et droites", visible: false, serieBac: false, automatismes: [] },
    { id: "suites-generalites", titre: "Généralités sur les suites", visible: false, serieBac: false, automatismes: [] },
    { id: "suites-arith-geo", titre: "Suites arithmétiques et géométriques", visible: false, serieBac: false, automatismes: [] },
    { id: "second-degre", titre: "Second degré", visible: false, serieBac: false, automatismes: [] },
    { id: "probabilites", titre: "Probabilités", visible: false, serieBac: false, automatismes: [] }
  ];
})();
