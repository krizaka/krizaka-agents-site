---
title: "La console : toute l'usine sur une page"
description: "La console web de Krizaka Agents dessine qui travaille, sur quoi, et ce qui est bloqué. Elle ne fait que lire, et dit ce qu'elle n'a pas pu lire."
---

### § 1 — Une page pour voir le travail

La console est une page web qui tourne sur notre propre machine. Elle répond aux questions de la journée : qui travaille, sur quel
ticket, qu'est-ce qui attend, qu'est-ce qui est cassé et depuis quand. Chaque ticket et chaque pull request y est un lien.

### § 2 — La carte

Au centre de la page, une carte. Le fondateur, la session CTO et la tour de contrôle tiennent sur un même tronc. En dessous, chaque
produit est un site, avec les équipes qui y travaillent et le ticket que chacune tient. Une pull request est un wagon sur la voie
qui mène à la branche principale. Quand il se passe quelque chose, une lumière court le long des liens, de celui qui envoie à celui
qui reçoit.

Autour de la carte : le flux de chaque ticket, les alertes ouvertes, les pull requests en route et les derniers événements.

### § 3 — Ce qu'elle n'a pas pu lire, elle le dit

Une source que la console n'a pas pu lire n'est jamais montrée comme un zéro. La page dit « non lu », avec la raison, et garde le
reste dessiné. Un panneau vide n'est jamais pris pour une bonne nouvelle. Une session finie quitte tous les comptes à la lecture
suivante.

### § 4 — Ce qu'elle garde pour elle

La console ne répond que sur la machine où elle tourne, sauf demande contraire. Pour une capture à montrer, un mode public cache
les coûts et ne donne que le nombre d'alertes.

### § 5 — Ce qu'elle ne fait pas

Elle lit, et rien de plus. Elle ne change ni session, ni pull request, ni alerte. Une commande affichée sur la page se copie ; la
page ne la lance jamais.

[Le récit, tel qu'écrit le 16 novembre 2026, sur l'écran d'avant : un cockpit local →](https://blog.krizaka.com/fr/story/one-local-cockpit-to-run-the-whole-company/)
