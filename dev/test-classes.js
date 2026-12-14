// Test automatique de tous les automatismes, tels qu'ils sont réglés dans chaque classe.
// Usage, depuis le dossier de l'app :   node dev/test-classes.js        (N=300 par défaut)
//                                        N=1000 node dev/test-classes.js
// Vérifie pour chaque question : textes sans trou ni NaN, réponse attendue acceptée par
// le vérificateur, erreurs reconnues bien formées et différentes de la bonne réponse.
// Teste chaque automatisme tel qu'il est réglé dans chaque classe
const fs = require('fs'); const vm = require('vm');
const ctx = {}; vm.createContext(ctx);
// Les fichiers chargés par l'app, lus dans index.html (même ordre)
const html = fs.readFileSync('index.html', 'utf8');
const L = ['config.js'].concat(JSON.parse('[' + /\[\s*("maths\.js"[\s\S]*?)\]\.forEach/.exec(html)[1] + ']').filter(f => f !== 'app.js'));
vm.runInContext(L.map(f => fs.readFileSync(f, 'utf8')).join('\n') + ';this.M=M;this.C=CLASSES;this.prep=preparerQuestion;', ctx);
const { M, C, prep } = ctx;
const sansB = h => String(h).replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'($1)/($2)').replace(/u<sub>n\+1<\/sub>/g,'U').replace(/u<sub>n<\/sub>/g,'u').replace(/<sup>(.*?)<\/sup>/g,(m,c)=>/^[0-9n]+$/.test(c)?'^'+c:'^('+c+')').replace(/<[^>]+>/g,'');
const versSaisie = s => sansB(s).replace(/[  ]/g,'').replace(/\s*(€|abonnés|habitants|visiteurs)$/,'').replace(/\s+/g,'').replace(/−/g,'-').replace(/×/g,'*');
const N = Number(process.env.N || 300);
let pb = 0, total = 0;
for (const c of C) { let n = 0; c.themes.forEach(t => n += t.automatismes.length); console.log(c.id, c.themes.length, 'thèmes,', n, 'automatismes'); }
for (const c of C) for (const th of c.themes) for (const a of th.automatismes) {
  if (a.actif === false || a.bientot) continue;
  for (let i = 0; i < N; i++) {
    let q;
    try { q = prep(a.generer(), th, a); } catch (e) { pb++; console.log('EXCEPTION', c.id, a.id, e.message); break; }
    total++;
    if (!q.variante) { pb++; if (pb < 20) console.log('SANS VARIANTE', c.id, a.id); }
    const txt = q.enonce + q.explication + (q.astuce || '') + q.reponseAffichee + (q.consigne || '') + q.erreurs.map(e => e[1]).join('');
    if (/NaN|undefined|Infinity|\bnull\b|\{\w+\}/.test(txt)) { pb++; if (pb < 20) console.log('TEXTE', c.id, a.id, sansB(txt).slice(0, 200)); }
    const s = q.saisieAttendue !== undefined ? q.saisieAttendue : q.type === 'choix' ? sansB(q.reponseAffichee) : versSaisie(q.reponseAffichee);
    const r = M.verifier(s, q);
    if (!r.valide || !r.ok) { pb++; if (pb < 20) console.log('REFUS', c.id, a.id, JSON.stringify(s), r.message || ''); }
    // forme des erreurs reconnues
    for (const e of q.erreurs) {
      const okForme = q.type === 'couple' ? Array.isArray(e[0]) && e[0].length === 2 && e[0].every(x => typeof x === 'number')
        : q.type === 'solutions' ? Array.isArray(e[0]) && e[0].every(x => typeof x === 'number')
        : q.type === 'deux' ? Array.isArray(e[0]) && e[0].length === 2 && e[0].every(l => l === null || (Array.isArray(l) && l.every(x => typeof x === 'number')))
        : q.type === 'expression' ? typeof e[0] === 'function'
        : q.type === 'choix' || q.type === 'nature' ? q.choix.indexOf(e[0]) >= 0
        : q.type === 'intervalle' || q.type === 'inegalite' ? Array.isArray(e[0]) : typeof e[0] === 'number';
      if (!okForme) { pb++; if (pb < 20) console.log('FORME ERREUR', c.id, a.id, JSON.stringify(e[0])); }
    }
    // une erreur reconnue ne doit jamais être acceptée comme juste
    for (const e of q.erreurs) {
      if (q.type === 'nombre' && typeof e[0] === 'number' && M.proche(e[0], q.reponse) && !q.marge) { pb++; console.log('ERREUR = RÉPONSE', a.id); }
    }
  }
}
console.log('questions :', total, '· problèmes :', pb);
