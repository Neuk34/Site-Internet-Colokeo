// Calculateur « Dépôt de garantie » : rien n’est envoyé ni enregistré.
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
  // Montant en centimes ; null si le champ est vide ou illisible.
  function lireMontant(v) {
    var t = (v || '').replace(/[\s\u00a0\u202f€]/g, '').replace(',', '.');
    return /^\d{1,6}(\.\d{1,2})?$/.test(t) && +t > 0 ? Math.round(+t * 100) : null;
  }
  function euros(c) {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(c / 100);
  }
  function calculer() {
    var cles = lire($('cles').value), delai = f.elements.edl.value === 'conforme' ? 1 : 2;
    var rendu = lire($('rendu').value), saisie = $('loyer').value.trim(), loyer = lireMontant(saisie);
    if (f.elements.depart.value === 'seul') {
      return montrer('Dépôt à rendre', 'Pas encore', [], 'Avec un bail commun, le dépôt se rend quand tous les colocataires sont partis et ont remis les clés. Le sortant s’arrange avec les autres ou avec son remplaçant.');
    }
    if (!cles) return montrer('Il manque une date', 'Indiquez la remise des clés', [], 'Le délai part du jour où vous avez reçu les clés.');
    var limite = plusMois(cles, delai), etapes = [['Clés remises', ecrire(cles)], ['Date limite', ecrire(limite)]];
    if (rendu && rendu < cles) return montrer('Date à vérifier', 'Dépôt rendu avant les clés', etapes, 'La date où vous rendez le dépôt précède la remise des clés.');
    if (!rendu || rendu <= limite) {
      if (rendu) etapes.splice(1, 0, ['Dépôt rendu', ecrire(rendu)]);
      return montrer('À rendre au plus tard le', ecrire(limite), etapes, rendu
        ? 'Vous êtes dans le délai : aucune majoration.'
        : (delai === 1 ? 'L’état des lieux de sortie est conforme : vous avez un mois.' : 'L’état des lieux de sortie montre des différences : vous avez deux mois pour chiffrer et justifier les retenues.'));
    }
    var mois = 1;
    while (rendu > plusMois(cles, delai + mois)) mois++;
    etapes.push(['Dépôt rendu', ecrire(rendu)], ['Retard', mois + '\u00a0mois commencé' + (mois > 1 ? 's' : '')]);
    if (!loyer) {
      return montrer('Majoration pour retard', mois * 10 + '\u00a0% d’un loyer', etapes, saisie
        ? 'Le loyer saisi n’est pas lisible. Écrivez par exemple 430 ou 430,50.'
        : 'Indiquez le loyer mensuel hors charges pour obtenir le montant.');
    }
    montrer('Majoration pour retard', euros(Math.round(loyer * mois / 10)), etapes, 'Elle s’ajoute au dépôt restant dû : 10\u00a0% du loyer hors charges par mois de retard commencé. Elle ne s’applique pas si le retard vient du locataire qui n’a pas donné sa nouvelle adresse.');
  }
  function montrer(titre, valeur, etapes, texte) {
    $('r-titre').textContent = titre;
    $('r-date').textContent = valeur;
    $('r-texte').textContent = texte;
    var l = $('r-frise'); l.textContent = '';
    etapes.forEach(function (e) {
      var li = document.createElement('li'), s = document.createElement('strong');
      s.textContent = e[1]; li.append(e[0] + ' : ', s); l.append(li);
    });
    l.hidden = !etapes.length;
    $('bloc-detail').hidden = f.elements.depart.value === 'seul';
  }
  f.addEventListener('input', calculer);
  f.addEventListener('change', calculer);
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  calculer();
})();
