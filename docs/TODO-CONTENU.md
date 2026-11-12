# Questions pour le propriétaire

Tout ce que le nouveau site ne peut pas inventer. Chaque point correspond à un marqueur `TODO(contenu)` dans le code (`grep -rn "TODO(contenu)" src`). Sur le site, un texte neutre remplace l'information manquante.

Classé du plus urgent au moins urgent.

## 1. Bloquant avant la mise en ligne

1. **Quelle carte est la bonne ?** L'ancien site affiche deux cartes différentes :
   - la page MENU (deux images, plus récente) : 53 plats ;
   - le PDF lié depuis l'accueil (Canva, avril 2025) : moins de plats et d'autres prix.

   Le nouveau site reprend **la page MENU** pour la cuisine et **le PDF** pour les vins et boissons (seule source). Écarts relevés :

   | Plat | Page MENU | PDF avril 2025 |
   |---|---|---|
   | Vitello tonnato | 13 | 12 |
   | Pizza Burrata e rucola | 17 | 15 |
   | Pizza Parma | 17 | 16 |
   | Insalata di antipasti (7 salades) | présentes | absentes |
   | Pizzas Napoletana, Montebianca, Quattro stagioni, Fuoco e formaggi | présentes | absentes |
   | Daurade | « Daurade e caponata » | « Daurade al limone » |
   | Escalope milanaise, Scaloppine al limone / al funghi | présentes | absentes |
   | Dolci | Brioche perdue, Mille feuille pistache | Pain perdu, Torta limone meringata |

   → Confirmer les plats et les prix actuels, **et les prix des vins et boissons** (ils datent d'avril 2025).
2. **PDF à jour.** Le PDF téléchargeable est présenté comme « version d'avril 2025 ». Fournir le PDF actuel, ou accepter qu'on le retire.
3. **Hébergeur** (mentions légales) : le texte cite Wix. À remplacer par le nouvel hébergeur le jour de la mise en ligne.
4. **Licence de la police Barlet** (le mot « NAPOLETANO ») : le fichier a été importé sur Wix par le propriétaire et ne contient aucune mention de licence. Les sites de téléchargement la donnent pour « gratuite pour un usage personnel », avec une licence commerciale à acheter. Le propriétaire a-t-il acheté cette licence (facture du graphiste ou de la fonderie) ? Sinon, l'acheter avant la mise en ligne, ou remplacer le mot par un logo vectoriel (point 13).
5. **Cookies** (politique de confidentialité) : le nouveau site ne dépose aucun cookie de mesure d'audience ; seul le module Zenchef de la page Réservation peut en déposer. Valider la nouvelle formulation.

## 2. Important

6. **Adresse e-mail** de contact : aucune sur l'ancien site. En avez-vous une à afficher ?
7. **Instagram** : le compte `@napoletanodeauville` est imprimé sur la carte, mais l'ancien site n'y faisait pas de lien. Confirmer l'adresse du compte.
8. **Saint-Sylvestre 2026** : la page reprend le menu du Nouvel An dernier (79 €). Est-il reconduit ? Plats, prix, horaires du soir ?
9. **Allergènes et régimes** : y a-t-il une liste d'allergènes, des plats végétariens ou sans gluten à signaler ? (Rien n'est indiqué aujourd'hui.)
10. **Fermetures annuelles et jours fériés** : le site calcule « ouvert / fermé » à partir des horaires (tous les jours sauf mercredi). Indiquer les congés prévus pour qu'ils s'affichent (`src/content/horaires.yaml` → `exceptions`).

## 3. Utile

11. **Accès** : stationnement conseillé, distance à pied de la gare ou de la plage, accès en fauteuil roulant ?
12. **Groupes et privatisation** : acceptez-vous les groupes, les événements privés ? Y a-t-il une terrasse ?
13. **Logo vectoriel** (SVG ou PDF) avec le logotype « NAPOLETANO » : l'ancien site n'a qu'un PNG du monogramme. Le mot est écrit en texte, dans la police de l'ancien logo (Barlet).
14. **Photos** : presque toutes les photos sont verticales. Quelques photos horizontales (salle, façade, terrasse, four) amélioreraient l'accueil et les partages sur les réseaux. Préciser aussi le crédit photo à afficher, s'il y en a un.
15. **Moyens de paiement** acceptés (titres-restaurant, chèques vacances…), à ajouter dans les infos pratiques et les données Google.
