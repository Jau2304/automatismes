"use strict";

/* ============================================================
   Outils mathématiques partagés :
   - hasard (entier, choix, mélange)
   - mise en forme française des nombres
   - lecture et vérification des réponses des élèves
   ============================================================ */

const M = (function () {

  /* ---------- Hasard ---------- */

  function entier(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }

  function choix(liste) {
    return liste[Math.floor(Math.random() * liste.length)];
  }

  function melanger(liste) {
    const r = liste.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = r[i]; r[i] = r[j]; r[j] = tmp;
    }
    return r;
  }

  /* ---------- Calcul ---------- */

  // Supprime les erreurs d'arrondi des flottants (1.1 * 1.2 = 1.3200000000000003)
  function arrondi(x, chiffres) {
    const p = Math.pow(10, chiffres === undefined ? 9 : chiffres);
    return Math.round(x * p) / p;
  }

  function pgcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a;
  }

  function proche(a, b) {
    return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  }

  /* ---------- Mise en forme ---------- */

  const ESP_FINE = " ";   // espace fine insécable (milliers)
  const ESP = " ";        // espace insécable (avant %, €…)

  // 1234.5 -> "1 234,5" ; -0.15 -> "−0,15"
  function nombre(x) {
    x = arrondi(x, 6);
    if (x === 0) x = 0;   // évite « −0 »
    const neg = x < 0;
    const s = Math.abs(x).toString();
    const morceaux = s.split(".");
    const ent = morceaux[0].replace(/\B(?=(\d{3})+(?!\d))/g, ESP_FINE);
    return (neg ? "−" : "") + ent + (morceaux[1] ? "," + morceaux[1] : "");
  }

  // Pourcentage sans signe : 25 -> "25 %"
  function pc(t) {
    return nombre(t) + ESP + "%";
  }

  // Taux d'évolution signé : 25 -> "+25 %", -15 -> "−15 %"
  function taux(t) {
    t = arrondi(t, 6);
    return (t > 0 ? "+" : t < 0 ? "−" : "") + nombre(Math.abs(t)) + ESP + "%";
  }

  function cap(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ---------- Lecture d'une expression ----------
     Accepte : nombres (virgule ou point), lettres autorisées,
     + − × ÷ * /, ( ), ², % (= ÷100), ^, multiplication implicite
     (2x, 3(x+1), Ct). Renvoie une fonction f(env) où env donne la
     valeur de chaque lettre, ou lève une erreur si la saisie est
     mal écrite. */

  // Lettres spéciales de la saisie : U = uₙ₊₁, u = uₙ (suites)
  const NOM_LETTRE = { U: "uₙ₊₁", u: "uₙ" };

  function normaliser(s) {
    return String(s).replace(/\s+/g, "")
      .replace(/[×·]/g, "*")
      .replace(/÷/g, "/")
      .replace(/[−–]/g, "-")
      .replace(/,/g, ".");
  }

  function tokeniser(s, lettres) {
    s = normaliser(s);
    const t = [];
    let i = 0;
    while (i < s.length) {
      let c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const txt = s.slice(i, j);
        if (txt === "." || (txt.match(/\./g) || []).length > 1) throw new Error("nombre");
        t.push({ k: "n", v: parseFloat(txt) });
        i = j;
        continue;
      }
      if (/[A-Za-z]/.test(c)) {
        if (c === "X" && lettres.indexOf("X") < 0) c = "x";
        if (lettres.indexOf(c) < 0) throw new Error("lettre");
        t.push({ k: "v", nom: c });
        i++;
        continue;
      }
      if ("+-*/()^%²√".indexOf(c) >= 0) { t.push({ k: c }); i++; continue; }
      throw new Error("caractère");
    }
    return t;
  }

  function analyser(saisie, lettres) {
    const t = tokeniser(saisie, lettres || ["x"]);
    if (t.length === 0) throw new Error("vide");
    let p = 0;
    const voir = function () { return t[p] ? t[p].k : null; };

    function expr() {
      let g = terme();
      while (voir() === "+" || voir() === "-") {
        const op = t[p++].k, a = g, d = terme();
        g = op === "+" ? function (e) { return a(e) + d(e); }
                       : function (e) { return a(e) - d(e); };
      }
      return g;
    }
    function terme() {
      let g = unaire();
      for (;;) {
        const k = voir();
        if (k === "*" || k === "/") {
          p++;
          const a = g, d = unaire();
          g = k === "*" ? function (e) { return a(e) * d(e); }
                        : function (e) { return a(e) / d(e); };
        } else if (k === "n" || k === "v" || k === "(" || k === "√") {   // multiplication implicite
          const a = g, d = puissance();
          g = function (e) { return a(e) * d(e); };
        } else break;
      }
      return g;
    }
    function unaire() {
      if (voir() === "-") { p++; const a = unaire(); return function (e) { return -a(e); }; }
      if (voir() === "+") { p++; return unaire(); }
      return puissance();
    }
    function puissance() {
      const b = postfixe();
      if (voir() === "^") {
        p++;
        const ex = unaire();
        return function (e) { return Math.pow(b(e), ex(e)); };
      }
      return b;
    }
    function postfixe() {
      let a = primaire();
      for (;;) {
        if (voir() === "%") { p++; const b = a; a = function (e) { return b(e) / 100; }; }
        else if (voir() === "²") { p++; const b = a; a = function (e) { return b(e) * b(e); }; }
        else break;
      }
      return a;
    }
    function primaire() {
      const tok = t[p++];
      if (!tok) throw new Error("incomplet");
      if (tok.k === "n") { const v = tok.v; return function () { return v; }; }
      if (tok.k === "v") { const nom = tok.nom; return function (e) { return e[nom]; }; }
      if (tok.k === "√") { const a = primaire(); return function (e) { return Math.sqrt(a(e)); }; }
      if (tok.k === "(") {
        const e = expr();
        if (voir() !== ")") throw new Error("parenthèse");
        p++;
        return e;
      }
      throw new Error("inattendu");
    }

    const f = expr();
    if (p < t.length) throw new Error("inattendu");
    return f;
  }

  /* ---------- Comparaison de deux expressions ---------- */

  const VALEURS_TEST = [-2.7, -1.3, 0.6, 1.7, 3.1, 4.6, 2.3];

  function environnements(lettres) {
    const envs = [];
    for (let i = 0; i < 6; i++) {
      const env = {};
      lettres.forEach(function (l, j) { env[l] = VALEURS_TEST[(i + 2 * j) % VALEURS_TEST.length]; });
      envs.push(env);
    }
    return envs;
  }

  function memeFonction(f, g, lettres) {
    let compares = 0;
    for (const env of environnements(lettres || ["x"])) {
      const a = f(env), b = g(env);
      if (!isFinite(a) || !isFinite(b)) continue;
      if (Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(b))) return false;
      compares++;
    }
    return compares >= 3;
  }

  // Coefficients [c0, c1, c2] d'une fonction de x de degré ≤ 2
  function coefficients(f) {
    const c0 = f({ x: 0 }), u = f({ x: 1 }), v = f({ x: -1 });
    return [arrondi(c0), arrondi((u - v) / 2), arrondi((u + v) / 2 - c0)];
  }

  /* ---------- Contrôle de la forme d'une expression ---------- */

  function decouperTermes(s) {
    // Découpe au niveau 0 sur + et − (pas de parenthèses attendues)
    const termes = [];
    let courant = "";
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if ((c === "+" || c === "-") && i > 0) { termes.push(courant); courant = ""; }
      else if (c === "+" || c === "-") { /* signe initial */ }
      else courant += c;
    }
    termes.push(courant);
    return termes;
  }

  // Un trou d'un programme Python : expression (comparée en valeur), nombre, ou condition (a < b…)
  function verifierTrou(saisie, pa) {
    const s = normaliser(saisie).replace(/\*\*/g, "^");
    const lettres = pa.lettres || [];
    const lire = function (t) { try { return analyser(t, lettres); } catch (e) { return null; } };
    if (pa.genre === "condition") {
      const m = /^(.+?)(<=|>=|==|!=|<|>)(.+)$/.exec(s);
      if (!m) return { valide: false, message: "Écris une condition, par exemple u < 100 (touches <, <=, >, >=)." };
      const g = lire(m[1]), d = lire(m[3]);
      if (!g || !d) return { valide: false, message: "La condition est mal écrite. Vérifie-la." };
      const miroir = { "<": ">", ">": "<", "<=": ">=", ">=": "<=", "==": "==", "!=": "!=" };
      const memeCotes = memeFonction(g, pa.gauche, lettres) && memeFonction(d, pa.droite, lettres);
      const cotesInverses = memeFonction(g, pa.droite, lettres) && memeFonction(d, pa.gauche, lettres);
      const ok = (memeCotes && m[2] === pa.op) || (cotesInverses && m[2] === miroir[pa.op]);
      return { valide: true, ok: ok, op: m[2], bonsTermes: memeCotes || cotesInverses };
    }
    const f = lire(s);
    if (!f) return { valide: false, message: "Cette case est mal écrite. Vérifie-la." };
    return { valide: true, ok: memeFonction(f, pa.reponseFonction, lettres.length ? lettres : ["x"]), fonction: f };
  }

  function controleForme(s, forme, lettres) {
    s = normaliser(s);
    if (forme === "reduite" || forme === "developpee") {
      const msg = forme === "reduite"
        ? "C'est égal, mais pas encore réduit : regroupe les termes de même nature."
        : "C'est égal, mais pas encore développé et réduit.";
      if (/[()\/%]/.test(s)) return msg;
      // une seule lettre (x par défaut, ou h…) ; termes k, k·L, k·L², k·L³, k·L^n
      const L = (lettres && lettres.length === 1 ? lettres[0] : "x").replace(/[^a-z]/g, "");
      const re = new RegExp("^(\\d+(?:\\.\\d+)?)?\\*?(" + L + ")?(²|³|\\^\\d+)?$");
      const degres = {};
      for (const terme of decouperTermes(s)) {
        const m = re.exec(terme);
        if (!m || (!m[1] && !m[2]) || (m[3] && !m[2])) return msg;
        const d = !m[2] ? 0 : !m[3] ? 1 : m[3] === "²" ? 2 : m[3] === "³" ? 3 : Number(m[3].slice(1));
        if (degres[d]) return msg;
        degres[d] = true;
      }
      return null;
    }
    if (forme === "racine") {
      if (/√\(/.test(s)) return "C'est égal, mais la racine n'est pas simplifiée.";
      const racines = s.match(/√(\d+)/g) || [];
      for (const r of racines) {
        const n = Number(r.slice(1));
        if (n < 2) return "C'est égal, mais √" + n + " se simplifie.";
        for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return "C'est égal, mais pas encore simplifié : on peut sortir " + k + "² = " + k * k + " de √" + n + ".";
      }
      if (/\/[^+-]*√/.test(s) || /\/\([^)]*√/.test(s)) return "C'est égal, mais il reste une racine au dénominateur.";
      return null;
    }
    if (forme === "scientifique") {
      const m = /^-?(\d+(?:\.\d+)?)(?:\*10\^\(?-?\d+\)?)?$/.exec(s) || (/^-?10\^\(?-?\d+\)?$/.test(s) ? [s, "1"] : null);
      if (!m) return "C'est égal, mais ce n'est pas l'écriture scientifique a × 10^n.";
      const a = parseFloat(m[1]);
      if (a < 1 || a >= 10) return "C'est égal, mais en écriture scientifique on doit avoir 1 ≤ a < 10.";
      return null;
    }
    if (forme === "premiers") {
      const msg = "C'est égal, mais ce n'est pas encore un produit de facteurs premiers.";
      for (const part of s.split("*")) {
        const m = /^(\d+)(?:\^\(?\d+\)?|²)?$/.exec(part);
        if (!m) return msg;
        const n = Number(m[1]);
        if (n < 2) return msg;
        for (let k = 2; k * k <= n; k++) if (n % k === 0) return "C'est égal, mais " + n + " n'est pas premier : décompose-le encore.";
      }
      return null;
    }
    if (forme === "quotient" || forme === "sansquotient") {
      let prof = 0, barres = 0, plusMoins = false;
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (c === "(") prof++;
        else if (c === ")") prof--;
        else if (prof === 0 && c === "/") barres++;
        else if (prof === 0 && (c === "+" || c === "-") && i > 0) plusMoins = true;
      }
      if (forme === "sansquotient") return s.indexOf("/") >= 0 ? "C'est égal, mais on peut encore simplifier ce quotient." : null;
      if (barres !== 1 || plusMoins) return "C'est égal, mais écris le résultat sous la forme d'un seul quotient.";
      return null;
    }
    if (forme === "factorisee") {
      const pasProduit = "C'est égal, mais ce n'est pas une forme factorisée : écris l'expression comme un produit.";
      if (s.indexOf("(") < 0) return pasProduit;
      let prof = 0, debut = -1;
      const groupes = [];
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (c === "(") { if (prof === 0) debut = i + 1; prof++; }
        else if (c === ")") { prof--; if (prof === 0) groupes.push(s.slice(debut, i)); }
        else if ((c === "+" || c === "-") && prof === 0 && i > 0) return pasProduit;
      }
      const incomplet = "C'est juste, mais on peut encore factoriser : cherche le plus grand facteur commun.";
      for (const g of groupes) {
        let c;
        try { c = coefficients(analyser(g, ["x"])); } catch (e) { continue; }
        if (c[1] === 0 && c[2] === 0) continue;                 // facteur constant
        const entiers = c.every(function (v) { return Number.isInteger(v); });
        if (entiers) {
          const g2 = c.reduce(function (acc, v) { return pgcd(acc, v); }, 0);
          if (g2 > 1) return incomplet;
        }
        if (c[0] === 0 && !(c[1] === 1 && c[2] === 0) && (c[1] !== 0 || c[2] !== 0)) return incomplet;
      }
      return null;
    }
    return null;
  }

  /* ---------- Nombres « simples » (sans opération) ---------- */

  const RE_DECIMAL = /^[+-]?\d+(\.\d+)?$/;
  const RE_FRACTION = /^([+-]?)(\d+)\/(\d+)$/;

  function lireNombreSimple(s, fractionPermise) {
    if (RE_DECIMAL.test(s)) return parseFloat(s);
    const m = RE_FRACTION.exec(s);
    if (m && fractionPermise && Number(m[3]) !== 0) return (m[1] === "-" ? -1 : 1) * Number(m[2]) / Number(m[3]);
    return null;
  }

  function memeListe(a, b) {
    if (a.length !== b.length) return false;
    const x = a.slice().sort(function (u, v) { return u - v; });
    const y = b.slice().sort(function (u, v) { return u - v; });
    return x.every(function (v, i) { return proche(v, y[i]); });
  }


  /* ---------- Courbes : interpolation monotone ----------
     Courbe lisse passant exactement par des points (x, y) donnés,
     sans « dépassement » entre deux points : entre deux nœuds, la
     courbe reste comprise entre leurs ordonnées (méthode de
     Fritsch-Carlson). Les extremums sont donc toujours des nœuds. */

  function interpolation(noeuds) {
    const n = noeuds.length;
    const xs = noeuds.map(function (p) { return p[0]; }), ys = noeuds.map(function (p) { return p[1]; });
    const d = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], s2 = a * a + b * b;
      if (s2 > 9) { const t = 3 / Math.sqrt(s2); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    return function (x) {
      let i = 0;
      while (i < n - 2 && x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] +
             (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
    };
  }

  /* ---------- Intervalles ----------
     Un intervalle : { a, b, fa, fb } (bornes, crochets fermés ?).
     Une réponse : liste d'intervalles réunis par ∪. */

  function lireBorne(t) {
    if (t === "-∞") return -Infinity;
    if (t === "+∞" || t === "∞") return Infinity;
    return lireNombreSimple(t, true);
  }

  function lireIntervalles(s) {
    const morceaux = s.replace(/U/g, "∪").split("∪");
    const liste = [];
    for (const mo of morceaux) {
      const m = /^([\[\]])([^;]+);([^;]+)([\[\]])$/.exec(mo);
      if (!m) return { erreur: "Écris un intervalle avec des crochets, par exemple [−2 ; 3] (et ∪ pour une réunion)." };
      const a = lireBorne(m[2]), b = lireBorne(m[3]);
      if (a === null || b === null) return { erreur: "Les bornes doivent être des nombres (ou ∞)." };
      if (!(a < b)) return { erreur: "La borne de gauche doit être plus petite que celle de droite." };
      const fa = m[1] === "[", fb = m[4] === "]";
      if ((a === -Infinity && fa) || (b === Infinity && fb)) return { erreur: "Du côté de ∞, le crochet est toujours ouvert." };
      liste.push({ a: a, b: b, fa: fa, fb: fb });
    }
    return { liste: liste };
  }

  function egalBorne(u, v) { return u === v || (isFinite(u) && isFinite(v) && proche(u, v)); }

  function memeIntervalles(x, y, souple) {
    if (x.length !== y.length) return false;
    const tri = function (l) { return l.slice().sort(function (p, q) { return p.a - q.a; }); };
    const u = tri(x), v = tri(y);
    return u.every(function (I, i) {
      const J = v[i];
      return egalBorne(I.a, J.a) && egalBorne(I.b, J.b) && (souple || (I.fa === J.fa && I.fb === J.fb));
    });
  }

  function texteBorne(v) { return v === Infinity ? "+∞" : v === -Infinity ? "−∞" : nombre(v); }

  function texteIntervalles(l) {
    return l.map(function (I) {
      return (I.fa ? "[" : "]") + texteBorne(I.a) + " ; " + texteBorne(I.b) + (I.fb ? "]" : "[");
    }).join(" ∪ ");
  }

  /* ---------- Vérification d'une réponse ----------
     q.type :
       "nombre"       un nombre, décimal ou fraction (q.forme = "decimal" : décimal seulement)
       "pourcentage"  un nombre en %, le signe % final est facultatif
       "fraction"     un entier ou une fraction irréductible
       "expression"   une expression avec les lettres q.lettres (par défaut x),
                      q.forme facultative : "reduite", "developpee", "factorisee"
       "solutions"    une liste de nombres séparés par « ; »
       "intervalle"   un intervalle ou une réunion d'intervalles ; q.souple = true :
                      les crochets aux bornes finies ne sont pas contrôlés
     Renvoie { valide: false, message } si la saisie ne peut pas être
     évaluée (elle n'est alors pas comptée), sinon { valide: true, ok, … }. */

  const SANS_CALCUL = "Donne directement le résultat, sans calcul.";

  function verifier(saisie, q) {
    const brut = (saisie || "").trim();
    if (!brut) return { valide: false, message: "Tape d'abord ta réponse." };
    const s = normaliser(brut);
    const lettres = q.lettres || ["x"];

    if (q.type === "inegalite") {
      // une inégalité (x > 3, 3 < x, −2 ≤ x < 5), ou plusieurs reliées par « ou »
      const parties = s.replace(/≤/g, "<=").replace(/≥/g, ">=").split("ou").filter(function (x) { return x !== ""; });
      const message = "Écris une inégalité avec x, par exemple −2 ≤ x < 5 ou x > 3 (et « ou » pour une réunion).";
      const liste = [];
      const OP = "(<=|<|>=|>)";
      const nb = function (t) { return lireNombreSimple(t, true); };
      // « x op a » → intervalle
      const versI = function (op, a) {
        return op === "<" ? { a: -Infinity, b: a, fa: false, fb: false } : op === "<=" ? { a: -Infinity, b: a, fa: false, fb: true }
          : op === ">" ? { a: a, b: Infinity, fa: false, fb: false } : { a: a, b: Infinity, fa: true, fb: false };
      };
      const inverse = { "<": ">", "<=": ">=", ">": "<", ">=": "<=" };
      for (const pa of parties) {
        let m;
        if ((m = new RegExp("^x" + OP + "([^<>=x]+)$").exec(pa))) {
          const a = nb(m[2]); if (a === null) return { valide: false, message: message };
          liste.push(versI(m[1], a));
        } else if ((m = new RegExp("^([^<>=x]+)" + OP + "x$").exec(pa))) {
          const a = nb(m[1]); if (a === null) return { valide: false, message: message };
          liste.push(versI(inverse[m[2]], a));
        } else if ((m = new RegExp("^([^<>=x]+)" + OP + "x" + OP + "([^<>=x]+)$").exec(pa))) {
          const a = nb(m[1]), b = nb(m[4]), o1 = m[2], o2 = m[3];
          if (a === null || b === null) return { valide: false, message: message };
          const croissant = o1[0] === "<" && o2[0] === "<", decroissant = o1[0] === ">" && o2[0] === ">";
          if (!croissant && !decroissant) return { valide: false, message: "Dans un encadrement, les deux symboles vont dans le même sens (a < x < b)." };
          if (croissant) liste.push({ a: a, b: b, fa: o1 === "<=", fb: o2 === "<=" });
          else liste.push({ a: b, b: a, fa: o2 === ">=", fb: o1 === ">=" });
        } else return { valide: false, message: message };
      }
      if (!liste.length) return { valide: false, message: message };
      return { valide: true, ok: memeIntervalles(liste, q.reponse), intervalles: liste };
    }

    if (q.type === "nature") {
      // « nature|raison » : la raison n'est demandée que pour arithmétique ou géométrique
      const m = String(saisie || "").split("|");
      const nat = m[0];
      if (q.choix.indexOf(nat) < 0) return { valide: false, message: "Choisis la nature de la suite." };
      const avecRaison = nat !== q.choix[2];
      let raison = null;
      if (avecRaison) {
        raison = lireNombreSimple(normaliser(m[1] || ""), true);
        if (raison === null) return { valide: false, message: "Écris la raison (un nombre ou une fraction)." };
      }
      const natureOk = nat === q.reponse.nature;
      const raisonOk = !avecRaison || (natureOk && proche(raison, q.reponse.raison));
      return { valide: true, ok: natureOk && raisonOk, natureOk: natureOk, raisonOk: raisonOk, nature: nat, raison: raison };
    }

    if (q.type === "code") {
      // lignes de Python à trous : une case par trou, séparées par « | »
      const morceaux = String(saisie || "").split("|");
      if (q.parties.some(function (_, i) { return !(morceaux[i] || "").trim(); })) return { valide: false, message: "Remplis toutes les cases du programme." };
      const r = q.parties.map(function (pa, i) { return verifierTrou(morceaux[i], pa); });
      for (let i = 0; i < r.length; i++) if (!r[i].valide) return { valide: false, message: (r.length > 1 ? "Case " + (i + 1) + " : " : "") + r[i].message };
      return { valide: true, ok: r.every(function (x) { return x.ok; }), parties: r };
    }

    if (q.type === "deux") {
      // deux listes de solutions séparées par « | » (par ex. valeurs interdites | solutions)
      const morceaux = String(saisie || "").split("|");
      if (morceaux.length !== 2 || q.parties.some(function (_, i) { return !(morceaux[i] || "").trim(); })) {
        return { valide: false, message: "Remplis les deux cases (touche ∅ si une liste est vide)." };
      }
      const r = q.parties.map(function (pa, i) {
        return verifier(morceaux[i], { type: "solutions", reponse: pa.reponse, avecRacine: q.avecRacine });
      });
      for (let i = 0; i < r.length; i++) if (!r[i].valide) return { valide: false, message: q.parties[i].titre + " : " + r[i].message };
      return { valide: true, ok: r.every(function (x) { return x.ok; }), parties: r };
    }

    if (q.type === "solutions") {
      if (s === "∅") return { valide: true, ok: q.reponse.length === 0, valeurs: [] };
      const parties = s.replace(/[{}]/g, "").split(";").filter(function (x) { return x !== ""; });
      // avecRacine : une solution peut s'écrire avec √ (valeur exacte simplifiée exigée)
      const valeurs = parties.map(function (x) {
        const v = lireNombreSimple(x, true);
        if (v !== null || !q.avecRacine) return v;
        try { const f = analyser(x, []), w = f({}); return isFinite(w) ? w : null; } catch (e) { return null; }
      });
      if (!parties.length || valeurs.some(function (v) { return v === null; })) {
        return { valide: false, message: q.avecRacine ? "Écris chaque solution (un nombre, une fraction ou une valeur exacte avec √), séparées par « ; »."
          : "Écris chaque solution (un nombre ou une fraction), séparées par « ; »." };
      }
      const ok = memeListe(valeurs, q.reponse);
      if (ok && q.avecRacine) {
        for (const x of parties) {
          if (x.indexOf("√") < 0) continue;
          const pb = controleForme(x, "racine");
          if (pb) return { valide: false, message: pb };
        }
      }
      return { valide: true, ok: ok, valeurs: valeurs };
    }

    if (q.type === "choix") {
      if (q.choix.indexOf(brut) < 0) return { valide: false, message: "Choisis une des réponses proposées." };
      return { valide: true, ok: brut === q.reponse, valeur: brut };
    }

    if (q.type === "couple") {
      const m = /^\(?([^;()]+);([^;()]+)\)?$/.exec(s);
      if (!m) return { valide: false, message: "Écris les coordonnées sous la forme (x ; y)." };
      const a = lireNombreSimple(m[1], true), b = lireNombreSimple(m[2], true);
      if (a === null || b === null) return { valide: false, message: "Les coordonnées doivent être des nombres (ou des fractions)." };
      return { valide: true, ok: proche(a, q.reponse[0]) && proche(b, q.reponse[1]), valeurs: [a, b] };
    }

    if (q.type === "intervalle") {
      const r = lireIntervalles(s.replace(/\+∞/g, "+∞"));
      if (r.erreur) return { valide: false, message: r.erreur };
      return { valide: true, ok: memeIntervalles(r.liste, q.reponse, q.souple), intervalles: r.liste };
    }

    if (q.type === "expression") {
      let e = s;
      // Réponse attendue sous forme d'égalité complète (« y = … », « uₙ₊₁ = … »)
      if (q.egalite) {
        const g0 = NOM_LETTRE[q.egalite] || q.egalite;
        const parties = s.split("=");
        if (parties.length === 1) {
          return { valide: false, message: "Écris l'égalité complète, en commençant par « " + g0 + " = »." };
        }
        if (parties.length > 2) return { valide: false, message: "Il ne faut qu'un seul signe = dans ta réponse." };
        let gauche = parties[0], droite = parties[1];
        if (droite === q.egalite && gauche !== q.egalite) { droite = gauche; gauche = q.egalite; }
        if (gauche !== q.egalite) return { valide: false, message: "À gauche du signe =, on attend " + g0 + "." };
        if (!droite) return { valide: false, message: "Complète ce qui suit le signe =." };
        e = droite;
      } else if (s.indexOf("=") >= 0) {
        return { valide: false, message: "Écris seulement l'expression, sans signe =." };
      }
      let f;
      try { f = analyser(e, lettres); }
      catch (err) {
        if (err.message === "lettre" && !lettres.length) {
          return { valide: false, message: "La réponse ne contient pas de lettre." };
        }
        if (err.message === "lettre") {
          return { valide: false, message: "Utilise seulement " + (lettres.length > 1 ? "les lettres " : "la lettre ") +
            lettres.map(function (l) { return NOM_LETTRE[l] || l; }).join(", ") + (q.egalite ? " après le signe =" : "") + "." };
        }
        return { valide: false, message: "Ta réponse est incomplète ou mal écrite. Vérifie-la." };
      }
      const ok = memeFonction(f, q.reponseFonction, lettres);
      if (ok && q.avecRacine && e.indexOf("√") < 0) {
        return { valide: false, message: "Donne la valeur exacte, avec √ (pas une valeur approchée)." };
      }
      if (ok && q.forme) {
        const pb = controleForme(e, q.forme, q.lettres);
        if (pb) return { valide: false, message: pb };
      }
      return { valide: true, ok: ok, fonction: f };
    }

    if (/[a-zA-Z]/.test(s)) {
      return { valide: false, message: "La réponse attendue est un nombre, sans lettre." };
    }

    if (q.type === "pourcentage") {
      const t = s.replace(/%$/, "");
      if (!RE_DECIMAL.test(t)) {
        return { valide: false, message: t.indexOf("%") >= 0 ? "Écris seulement le nombre, suivi éventuellement de %." : SANS_CALCUL };
      }
      const v = parseFloat(t);
      return { valide: true, ok: proche(v, q.reponse), valeur: v };
    }

    if (q.type === "fraction") {
      if (RE_DECIMAL.test(s)) {
        const v = parseFloat(s);
        if (!Number.isInteger(v)) {
          return { valide: false, message: "Donne le résultat sous forme de fraction (pas de nombre décimal)." };
        }
        return { valide: true, ok: proche(v, q.reponse), valeur: v };
      }
      const m = RE_FRACTION.exec(s);
      if (!m) return { valide: false, message: SANS_CALCUL };
      const num = Number(m[2]), den = Number(m[3]);
      if (den === 0) return { valide: false, message: "Le dénominateur ne peut pas être 0." };
      const v = (m[1] === "-" ? -1 : 1) * num / den;
      const ok = proche(v, q.reponse);
      if (ok && pgcd(num, den) > 1) {
        return { valide: false, message: "C'est la bonne valeur, mais la fraction n'est pas irréductible : simplifie-la." };
      }
      return { valide: true, ok: ok, valeur: v };
    }

    // type "nombre"
    const v = lireNombreSimple(s, q.forme !== "decimal");
    if (v === null) {
      if (q.forme === "decimal" && RE_FRACTION.test(s)) {
        return { valide: false, message: "Donne le résultat sous forme décimale (avec une virgule si besoin)." };
      }
      return { valide: false, message: s.indexOf("%") >= 0 ? "La réponse attendue est un nombre, sans %." : SANS_CALCUL };
    }
    // marge : réponse approchée acceptée (ordres de grandeur), en proportion de la valeur exacte
    if (q.marge) return { valide: true, ok: Math.abs(v - q.reponse) <= q.marge * Math.abs(q.reponse), valeur: v };
    return { valide: true, ok: proche(v, q.reponse), valeur: v };
  }

  return {
    entier: entier, choix: choix, melanger: melanger,
    arrondi: arrondi, pgcd: pgcd, proche: proche,
    nombre: nombre, pc: pc, taux: taux, cap: cap,
    analyser: analyser, memeFonction: memeFonction, memeListe: memeListe,
    coefficients: coefficients, verifier: verifier,
    interpolation: interpolation, memeIntervalles: memeIntervalles, texteIntervalles: texteIntervalles,
    lireIntervalles: lireIntervalles
  };
})();
