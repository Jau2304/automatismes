# Outils de développement (non chargés par l'app)

`test-classes.js` génère des centaines de questions pour chaque automatisme de chaque classe
et vérifie qu'elles sont correctes : pas de trou `{…}` non rempli, pas de NaN, réponse attendue
acceptée par le vérificateur, erreurs reconnues bien formées.

À lancer depuis le dossier de l'app, avec Node.js :

    node dev/test-classes.js
    N=1000 node dev/test-classes.js     (plus de questions par automatisme)

Le résultat attendu se termine par « problèmes : 0 ».
