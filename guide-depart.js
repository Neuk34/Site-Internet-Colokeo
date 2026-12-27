// Calculateur « Départ d’un colocataire » : rien n’est envoyé ni enregistré.
(function () {
  var f = document.getElementById('calc');
  if (!f) return;
  var $ = function (id) { return document.getElementById(id); };
  function lire(v) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || '');
    if (!m || +m[1] < 2015 || +m[1] > 2100) return null;
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  }
  // Même jour du mois ; s’il n’existe pas, dernier jour du mois.
  function plusMois(d, n) {
    var a = d.getUTCFullYear(), m = d.getUTCMonth() + n;
    var dernier = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
    return new Date(Date.UTC(a, m, Math.min(d.getUTCDate(), dernier)));
  }
  function ecrire(d) {
    var t = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
    return t.replace(/^1 /, '1er ').replace(/ /g, '\u00a0');
  }
  function calculer() {
    var recu = lire($('recu').value), bail = f.elements.bail.value, remplace = f.elements.remplacant.value === 'oui';
    $('bloc-remplacant').hidden = bail !== 'clause';
    $('bloc-entree').hidden = bail !== 'clause' || !remplace;
    var entree = lire($('entree').value), fin, texte, etapes = [];
    if (!recu) return montrer('Indiquez la date du congé', [], 'Le calcul part du jour où vous avez reçu le congé.');
    var preavis = plusMois(recu, 1);
    etapes.push(['Congé reçu', recu], ['Fin du préavis', preavis]);
    if (bail !== 'clause') {
      fin = preavis;
      texte = bail === 'individuel'
        ? 'Il paie son propre loyer jusqu’à la fin du préavis. Il ne doit rien pour les autres chambres.'
        : 'Il paie sa part jusqu’à la fin du préavis. Sans clause de solidarité, il ne répond pas de la part des autres.';
    } else {
      var limite = plusMois(preavis, 6);
      if (remplace && !entree) return montrer('Indiquez la date d’entrée', etapes, 'C’est la date à laquelle le remplaçant figure au bail.');
      if (remplace && entree <= preavis) {
        fin = preavis;
        texte = 'Le remplaçant figure au bail avant la fin du préavis : la solidarité du sortant et celle de sa caution s’arrêtent avec le préavis.';
      } else if (remplace && entree < limite) {
        fin = entree; etapes.push(['Remplaçant au bail', entree]);
        texte = 'La solidarité du sortant et celle de sa caution s’arrêtent quand le remplaçant figure au bail.';
      } else {
        fin = limite; etapes.push(['Six mois après', limite]);
        texte = 'Sans remplaçant au bail avant cette date, le sortant et sa caution restent solidaires du loyer et des charges six mois après le préavis.';
      }
    }
    montrer(ecrire(fin), etapes, texte);
  }
  function montrer(date, etapes, texte) {
    $('r-date').textContent = date;
    $('r-texte').textContent = texte;
    var l = $('r-frise'); l.textContent = '';
    etapes.forEach(function (e) {
      var li = document.createElement('li'), s = document.createElement('strong');
      s.textContent = ecrire(e[1]); li.append(e[0] + ' : ', s); l.append(li);
    });
    l.hidden = !etapes.length;
  }
  f.addEventListener('input', calculer);
  f.addEventListener('change', calculer);
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  calculer();
})();
