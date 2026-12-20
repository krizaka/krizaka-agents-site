---
title: "Le flux : du ticket à la pull request fusionnée"
description: "Comment un ticket devient une pull request fusionnée avec Krizaka Agents : un plan fait par du code, une session, des refus, une relecture, la file de fusion de GitHub."
---

### § 1 — Du ticket à l'alerte, en sept stations

Tout part d'un ticket, avec ses lignes « Terminé quand » : ce qui doit être vrai une fois le travail fait. Un ticket qui ne dit
pas quels fichiers il touche n'est pas démarré. Ensuite, chaque ticket a un flux qui le suit jusqu'à la fusion.

*Fig. 1 — Le flux : ticket → plan → session → pull request → relecture → fusion → alertes.*

### § 2 — La tour de contrôle planifie, en code

La tour de contrôle est du code ordinaire, sans modèle. Elle fait une passe au moins toutes les {{towerPassMinutes}} minutes, et
plus tôt quand il se passe quelque chose : elle lit ses messages, prend les tickets prêts, démarre leurs flux et demande les
relectures attendues. Elle ne réveille un agent que pour ce qu'aucune règle ne peut décider, et cet agent n'écrit jamais lui-même
le correctif.

<!--view:agents_containers-->

### § 3 — Une session, un ticket

Une session n'a pas d'écran. Elle a un ticket, une consigne générée à partir de ce ticket, sa propre copie de travail et des
plafonds de tours, de budget et de minutes. Elle démarre toujours de la même façon : un agent déclaré, ses outils listés, une
version fixe de Claude Code. À la fin, elle rend compte de chaque ligne « Terminé quand » avec une preuve : un test, une
exécution, un lien ou une capture.

### § 4 — La relecture, puis la file de fusion de GitHub

La pull request de Krizaka Agents ou d'un de nos produits ouverts attend une relecture : d'abord par du code, puis par un agent en lecture
seule qui n'a pas écrit le changement. Le verdict vaut pour cette version exacte du code. Un changement sensible (la sécurité, une
version publiée, un workflow) est jugé par la session CTO. Nos autres dépôts fusionnent sur des contrôles verts, sans relecture.

<!--view:pr_life-->

Un changement accepté part dans la file de fusion de GitHub, là où le dépôt en a une : les contrôles sont rejoués sur le vrai
mélange avec la branche principale. Un changement que la file renvoie n'y retourne pas tel quel : il lui faut une nouvelle version.

### § 5 — Après la fusion

La fusion ferme le ticket. Ce qui casse plus tard devient une alerte, avec un propriétaire et, pour la fermer, une preuve : c'est
la page « Alertes et veilleur ».

[Le récit, tel qu'écrit le 3 décembre 2026 : cinq idées simples qui tiennent l'usine →](https://blog.krizaka.com/fr/story/before-krizaka-agents-1-3-0/)
