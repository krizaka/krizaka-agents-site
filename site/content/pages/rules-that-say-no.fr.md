---
title: "Des garde-fous qui refusent, pour agents de code"
description: "Une règle écrite se perd, une commande qui refuse reste : comment Krizaka Agents arrête une erreur avant la branche principale."
---

### § 1 — Une règle écrite s'oublie, une commande qui refuse ne s'oublie pas

Un agent lit un long texte de règles au départ, puis le perd en chemin. Nos règles vivent donc là où le travail doit passer :
dans les commandes et autour des outils. La commande qui ouvre une pull request refuse un titre mal formé, un changement sans
ticket, ou une seconde pull request pour le même ticket. Le refus dit quoi faire ensuite : l'agent n'a pas à retenir la règle.

### § 2 — Où un changement peut être refusé

- **À chaque appel d'outil.** Des hooks lisent l'appel avant qu'il parte. Afficher un secret, copier un dépôt, forcer un push ou lire du code avant d'interroger l'index du code : refusé.
- **Quand la session rend son travail.** Une ligne « Terminé quand » sans preuve, ou avec une phrase à la place d'une preuve, est refusée.
- **Avant le push.** Le format, les secrets et les contrôles rapides de ce qui a changé tournent sur la machine.
- **Sur GitHub.** Les contrôles requis tournent sur la pull request, puis encore dans la file de fusion quand il y en a une.
- **À la relecture.** Du code vérifie d'abord les preuves ; puis un agent qui n'a pas écrit le changement répond accepté ou à reprendre.

Un garde-fou refuse et dit pourquoi. Le contrôle le moins cher passe en premier : une erreur peut se rencontrer sur la machine,
avant GitHub.

### § 3 — Ce qu'une session ne peut jamais faire

{{denyRules}} règles ferment la porte à ce dont aucune session n'a besoin : le coffre des secrets, les réglages qui portent les
règles elles-mêmes, les dossiers personnels, la suppression forcée d'un dossier, la réécriture de l'historique
publié. {{hooks}} hooks entourent le reste. Les deux listes sont des données dans un seul fichier, vérifiées comme du code.

### § 4 — Un refus laisse une trace

Le refus d'une porte est enregistré comme un événement, avec l'outil et la règle qui ont dit non. Un travail garde un seul identifiant, de
son ticket à sa fusion : toute son histoire se lit dans l'ordre.

### § 5 — Ce qui reste à une personne

L'argent, le juridique, l'irréversible, et les actions et les décisions que seul le fondateur peut prendre. Un ticket marqué d'un de ces
cinq sujets n'est jamais démarré par la tour de contrôle : il attend une personne.

### § 6 — Un garde-fou ne voit que ce pour quoi il est écrit

Une règle peut exister, tourner chaque jour et manquer le cas qui compte. Cela nous est arrivé, et nous l'avons raconté avec ses
chiffres dans un chapitre daté. C'est pourquoi chaque contrôle d'une pull request vient avec un exemple qu'il doit refuser.

[Le récit, tel qu'écrit le 31 octobre 2026 : travailler avec des agents, des règles qui disent non →](https://blog.krizaka.com/fr/story/working-with-agents-rules-that-refuse/)
