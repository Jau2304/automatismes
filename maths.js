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
     Accepte : nombres (virgule ou point), x, + − × ÷ * /, ( ), ²,
     % (= ÷100), ^, multiplication implicite (2x, 3(x+1)).
     Renvoie une fonction f(x), ou lève une erreur si la saisie
     est mal écrite. */

  function tokeniser(s) {
    s = s.replace(/\s+/g, "")
         .replace(/[×·]/g, "*")
         .replace(/÷/g, "/")
         .replace(/[−–]/g, "-")
         .replace(/,/g, ".");
    const t = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const txt = s.slice(i, j);
        if (txt === "." || (txt.match(/\./g) || []).length > 1) throw new Error("nombre");
        t.push({ k: "n", v: parseFloat(txt) });
        i = j;
        continue;
      }
      if (c === "x" || c === "X") { t.push({ k: "x" }); i++; continue; }
      if ("+-*/()^%²".indexOf(c) >= 0) { t.push({ k: c }); i++; continue; }
      throw new Error("caractère");
    }
    return t;
  }

  function analyser(saisie) {
    const t = tokeniser(saisie);
    if (t.length === 0) throw new Error("vide");
    let p = 0;
    const voir = function () { return t[p] ? t[p].k : null; };

    function expr() {
      let g = terme();
      while (voir() === "+" || voir() === "-") {
        const op = t[p++].k, a = g, d = terme();
        g = op === "+" ? function (x) { return a(x) + d(x); }
                       : function (x) { return a(x) - d(x); };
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
          g = k === "*" ? function (x) { return a(x) * d(x); }
                        : function (x) { return a(x) / d(x); };
        } else if (k === "n" || k === "x" || k === "(") {   // multiplication implicite
          const a = g, d = puissance();
          g = function (x) { return a(x) * d(x); };
        } else break;
      }
      return g;
    }
    function unaire() {
      if (voir() === "-") { p++; const a = unaire(); return function (x) { return -a(x); }; }
      if (voir() === "+") { p++; return unaire(); }
      return puissance();
    }
    function puissance() {
      const b = postfixe();
      if (voir() === "^") {
        p++;
        const e = unaire();
        return function (x) { return Math.pow(b(x), e(x)); };
      }
      return b;
    }
    function postfixe() {
      let a = primaire();
      for (;;) {
        if (voir() === "%") { p++; const b = a; a = function (x) { return b(x) / 100; }; }
        else if (voir() === "²") { p++; const b = a; a = function (x) { return b(x) * b(x); }; }
        else break;
      }
      return a;
    }
    function primaire() {
      const tok = t[p++];
      if (!tok) throw new Error("incomplet");
      if (tok.k === "n") { const v = tok.v; return function () { return v; }; }
      if (tok.k === "x") return function (x) { return x; };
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

  /* ---------- Vérification d'une réponse ----------
     q.type :
       "nombre"       réponse numérique (0,5 = 1/2 = 50 %)
       "pourcentage"  réponse en % (25, 25 %, +25 % équivalents)
       "expression"   expression en x, comparée en plusieurs points
     Renvoie { valide: false, message } si la saisie est illisible,
     sinon { valide: true, ok, valeur }. */

  function verifier(saisie, q) {
    const brut = (saisie || "").trim();
    if (!brut) return { valide: false, message: "Tape d'abord ta réponse." };

    let texte = brut;
    if (q.type === "pourcentage") {
      texte = texte.replace(/%\s*$/, "");          // un % final est permis
      if (texte.indexOf("%") >= 0) {
        return { valide: false, message: "Écris seulement le nombre, suivi éventuellement de %." };
      }
    }

    let f;
    try { f = analyser(texte); }
    catch (e) {
      return { valide: false, message: "Ta réponse est incomplète ou mal écrite. Vérifie-la." };
    }

    if (q.type === "expression") {
      const points = [-2.7, -1, 0, 0.5, 1.3, 3];
      let ok = true;
      for (const x of points) {
        const a = f(x), b = q.reponseFonction(x);
        if (!isFinite(a)) return { valide: false, message: "Ta réponse ne peut pas être calculée. Vérifie-la." };
        if (!proche(a, b)) { ok = false; break; }
      }
      return { valide: true, ok: ok, valeur: null };
    }

    if (/x/i.test(texte)) {
      return { valide: false, message: "La réponse attendue est un nombre, sans x." };
    }
    const v = f(0);
    if (!isFinite(v)) return { valide: false, message: "Ta réponse ne peut pas être calculée. Vérifie-la." };
    return { valide: true, ok: proche(v, q.reponse), valeur: v };
  }

  return {
    entier: entier, choix: choix, melanger: melanger,
    arrondi: arrondi, pgcd: pgcd, proche: proche,
    nombre: nombre, pc: pc, taux: taux, cap: cap,
    analyser: analyser, verifier: verifier
  };
})();
