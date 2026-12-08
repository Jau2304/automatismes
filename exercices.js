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
       reponseAffichee, explication, erreurs (erreurs fréquentes :
       [valeur, message affiché si l'élève donne cette valeur])
   ============================================================ */

const THEMES = (function () {
  const { entier, choix, nombre, pc, taux, pgcd, arrondi, cap } = M;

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

  // Valeur de départ multiple de « pas » (pour que les calculs tombent juste)
  function valeurDepart(c, pas) {
    const kMin = Math.ceil(c.min / pas), kMax = Math.floor(c.max / pas);
    return pas * entier(kMin, Math.max(kMin, kMax)) * c.echelle;
  }
  // Valeur de départ « ronde » (calculs de tête faciles), multiple de « pas »
  const RONDES = [20, 30, 40, 50, 60, 80, 100, 120, 150, 160, 200, 240, 250, 300, 400];
  function valeurRonde(c, pas) {
    const ok = RONDES.filter(function (v) { return v % pas === 0 && v >= c.min && v <= c.max; });
    return (ok.length ? choix(ok) : valeurDepart(c, pas) / c.echelle) * c.echelle;
  }

  function evolution(t) {      // t signé -> "une hausse de 20 %"
    return t > 0 ? "une hausse de " + pc(t) : "une baisse de " + pc(-t);
  }
  function verbe(t) {          // t signé -> "augmente de 20 %"
    return t > 0 ? "augmente de " + pc(t) : "baisse de " + pc(-t);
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
        <p class="piege"><strong>Piège</strong> : pour une baisse de 15 %, le coefficient n'est ni 0,15 ni 1,15, mais 1 − 0,15 = 0,85.</p>`,
      generer() {
        const hausse = Math.random() < 0.5;
        const t = choix(hausse
          ? [2, 3, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 100, 150, 200, 0.5, 2.5]
          : [1, 2, 3, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 90, 0.5, 2.5]);
        const cm = arrondi(1 + (hausse ? t : -t) / 100);
        const mot = hausse ? "hausse" : "baisse";
        const c = choix(CONTEXTES);
        const enonce = choix([
          (hausse ? "Augmenter" : "Diminuer") + " de " + pc(t) + ", c'est multiplier par :",
          "Quel est le coefficient multiplicateur associé à une " + mot + " de " + pc(t) + " ?",
          cap(c.nom) + " " + (hausse ? "augmente" : "baisse") + " de " + pc(t) +
            ". Par quel nombre cette valeur est-elle multipliée ?"
        ]);
        return {
          enonce: enonce,
          type: "nombre",
          reponse: cm,
          reponseAffichee: nombre(cm),
          explication: cap(mot) + " de " + pc(t) + " : CM = 1 " + (hausse ? "+" : "−") + " " +
            nombre(t / 100) + " = <strong>" + nombre(cm) + "</strong>.",
          erreurs: [
            [t / 100, "Ça, c'est le taux écrit en décimal. Le coefficient multiplicateur s'obtient en l'ajoutant à 1 (ou en le retirant de 1 pour une baisse)."],
            [arrondi(1 + (hausse ? -t : t) / 100), hausse
              ? "C'est le coefficient d'une baisse. Pour une hausse, on ajoute le taux à 1."
              : "C'est le coefficient d'une hausse. Pour une baisse, on retire le taux de 1."]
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
        <p class="piege"><strong>Pièges</strong> : × 2, ce n'est pas +200 % mais +100 %. × 0,8, ce n'est pas −80 % mais −20 %.</p>`,
      generer() {
        const hausse = Math.random() < 0.5;
        const t = choix(hausse
          ? [2, 3, 5, 8, 10, 12, 15, 20, 24, 30, 33, 40, 50, 75, 100, 150, 200]
          : [1, 3, 5, 10, 12, 15, 16, 20, 24, 25, 30, 40, 50, 60, 75, 90]);
        const ts = hausse ? t : -t;
        const cm = arrondi(1 + ts / 100);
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
          erreurs: [
            [arrondi(cm * 100), "Le taux n'est pas CM × 100 : on calcule (CM − 1) × 100."],
            [arrondi(-cm * 100), "Le taux n'est pas CM × 100 : on calcule (CM − 1) × 100. Ici, " +
              nombre(cm) + " = 1 − " + nombre(t / 100) + "."]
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
        <p class="exemple"><strong>Calcul mental</strong><br>
          10 % : on divise par 10 · 5 % : la moitié de 10 %<br>
          25 % : le quart · 50 % : la moitié · 75 % : trois quarts</p>
        <p class="piege"><strong>Piège</strong> : 25 % de 80 = 20, c'est la variation. La nouvelle valeur est 80 + 20.</p>`,
      generer() {
        const c = choix(CONTEXTES);
        const hausse = Math.random() < 0.5;
        const t = choix(hausse
          ? [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100]
          : [5, 10, 15, 20, 25, 30, 40, 50, 60, 75]);
        const ts = hausse ? t : -t;
        const cm = arrondi(1 + ts / 100);
        const v0 = valeurDepart(c, 100 / pgcd(t, 100));
        const v1 = arrondi(v0 * cm);
        const d = arrondi(v0 * t / 100);
        return {
          enonce: cap(c.intro(val(c, v0))) + ". " + cap(c.ce) + " " + verbe(ts) +
            ". Quelle est sa nouvelle valeur (en " + c.unite + ") ?",
          type: "nombre",
          reponse: v1,
          reponseAffichee: val(c, v1),
          explication: pc(t) + " de " + nombre(v0) + " = " + nombre(d) + ", donc " + nombre(v0) +
            (hausse ? " + " : " − ") + nombre(d) + " = <strong>" + val(c, v1) + "</strong>.<br>" +
            "Avec le coefficient multiplicateur : " + nombre(v0) + " × " + nombre(cm) + " = " + nombre(v1) + ".",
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
          Après une hausse de 20 %, un prix vaut 60 € :<br>
          60 ÷ 1,2 = 600 ÷ 12 = 50 €. Vérification : 50 × 1,2 = 60.<br>
          Après une baisse de 25 %, un prix vaut 30 € :<br>
          30 ÷ 0,75 = 3000 ÷ 75 = 40 €. Vérification : 40 × 0,75 = 30.</p>
        <p class="piege"><strong>Piège</strong> : on ne retire pas 20 % à 60 € (on trouverait 48 €, faux). Les 20 % portaient sur le prix de départ, pas sur 60 €.</p>`,
      generer() {
        const c = choix(CONTEXTES);
        const hausse = Math.random() < 0.5;
        const t = choix(hausse ? [10, 20, 25, 50, 100] : [10, 20, 25, 40, 50, 75]);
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
        <p>Autre méthode : CM = V<sub>arrivée</sub> ÷ V<sub>départ</sub>, puis t = (CM − 1) × 100.</p>
        <p class="piege"><strong>Piège</strong> : on divise toujours par la valeur de <strong>départ</strong>. Une baisse donne un taux négatif.</p>`,
      generer() {
        const c = choix(CONTEXTES);
        const hausse = Math.random() < 0.5;
        const t = choix(hausse
          ? [5, 10, 20, 25, 30, 40, 50, 60, 75, 100, 150, 200]
          : [5, 10, 20, 25, 30, 40, 50, 60, 75, 80, 90]);
        const ts = hausse ? t : -t;
        const v0 = valeurRonde(c, 100 / pgcd(t, 100));
        const v1 = arrondi(v0 * (1 + ts / 100));
        return {
          enonce: cap(c.nom) + " passe de " + val(c, v0) + " à " + val(c, v1) + ". Quel est le taux d'évolution ?",
          type: "pourcentage",
          reponse: ts,
          reponseAffichee: taux(ts),
          explication: "t = (" + nombre(v1) + " − " + nombre(v0) + ") ÷ " + nombre(v0) + " × 100 = " +
            nombre(v1 - v0) + " ÷ " + nombre(v0) + " × 100 = <strong>" + taux(ts) + "</strong>.",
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
          +30 % puis −30 % : 1,3 × 0,7 = 0,91 → −9 %<br>
          Deux hausses de 10 % : 1,1 × 1,1 = 1,21 → +21 %<br>
          +25 % puis −20 % : 1,25 × 0,8 = 1 → 0 % (retour au départ)</p>
        <p class="piege"><strong>Piège</strong> : les taux ne s'additionnent pas. +30 % puis −30 %, ce n'est pas 0 %.</p>`,
      generer() {
        const CMS = [1.1, 1.2, 1.25, 1.3, 1.5, 2, 0.9, 0.8, 0.75, 0.7, 0.6, 0.5];
        let c1, c2, p;
        do {
          c1 = choix(CMS); c2 = choix(CMS); p = arrondi(c1 * c2);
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
        const demandeCM = Math.random() < 0.5;
        const calcul = "On multiplie les coefficients : " + nombre(c1) + " × " + nombre(c2) + " = ";
        if (demandeCM) {
          return {
            enonce: debut + " Quel est le coefficient multiplicateur global ?",
            type: "nombre",
            reponse: p,
            reponseAffichee: nombre(p),
            explication: calcul + "<strong>" + nombre(p) + "</strong>.<br>Cela correspond à un taux global de " + taux(tg) + ".",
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
        <div class="formule">CM<sub>réciproque</sub> = <sup>1</sup>⁄<sub>CM</sub></div>
        <p>Puis t = (CM<sub>réciproque</sub> − 1) × 100.</p>
        <p class="exemple"><strong>Exemples</strong><br>
          Baisse de 20 % : CM = 0,8 ; 1 ÷ 0,8 = 1,25 → hausse de 25 %<br>
          Hausse de 100 % : CM = 2 ; 1 ÷ 2 = 0,5 → baisse de 50 %</p>
        <p class="exemple"><strong>À connaître</strong><br>
          0,8 ↔ 1,25 · 0,5 ↔ 2 · 0,25 ↔ 4 · 0,4 ↔ 2,5 · 0,2 ↔ 5 · 1,6 ↔ 0,625</p>
        <p class="piege"><strong>Piège</strong> : une hausse de 20 % ne compense pas une baisse de 20 % : 0,8 × 1,2 = 0,96, pas 1.</p>`,
      generer() {
        const PAIRES = [[0.8, 1.25], [1.25, 0.8], [0.5, 2], [2, 0.5], [1.6, 0.625], [0.625, 1.6],
                        [0.4, 2.5], [2.5, 0.4], [0.25, 4], [4, 0.25], [0.2, 5], [5, 0.2]];
        const paire = choix(PAIRES), cm = paire[0], cr = paire[1];
        const t = arrondi((cm - 1) * 100), tr = arrondi((cr - 1) * 100);
        const verif = "<br>Vérification : " + nombre(cm) + " × " + nombre(cr) + " = 1.";
        if (Math.random() < 0.35) {
          return {
            enonce: "Une valeur est multipliée par " + nombre(cm) +
              ". Par quel nombre faut-il ensuite la multiplier pour revenir à la valeur de départ ?",
            type: "nombre",
            reponse: cr,
            reponseAffichee: nombre(cr),
            explication: "Le coefficient réciproque est 1 ÷ " + nombre(cm) + " = <strong>" + nombre(cr) + "</strong>." + verif,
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
    { id: "second-degre", titre: "Second degré", visible: false, serieBac: false, automatismes: [] },
    { id: "probabilites", titre: "Probabilités", visible: false, serieBac: false, automatismes: [] }
  ];
})();
