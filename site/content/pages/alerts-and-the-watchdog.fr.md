---
title: "Alertes et veilleur : chaque alerte a un propriétaire"
description: "Un veilleur sans modèle lit la machine et GitHub ; chaque alerte reste dans une table jusqu'à ce que quelqu'un la prenne ou qu'une preuve la ferme."
---

### § 1 — Une alerte qui s'efface n'a jamais existé

Une notification apparaît, puis disparaît, et personne ne sait si elle a été lue. Les nôtres n'envoient rien à l'écran. Une alerte
est une ligne dans une seule table, et elle y reste jusqu'à ce qu'on s'en occupe.

### § 2 — Une table, trois états

Une alerte est ouverte, prise ou résolue. La prendre demande un nom et une note : qui a regardé, et ce qui a été décidé. La
résoudre demande une preuve : ce qui montre que c'est réparé. Le même problème vu deux fois reste une seule ligne. Une alerte
ouverte n'est jamais supprimée.

Prendre une alerte n'est pas un moyen de l'enterrer : après {{ackHours}} heures, si elle n'est pas résolue, elle se rouvre. Et celle qui reste
ouverte {{staleDays}} jours sans personne est elle-même signalée.

<!--view:alert_life-->

### § 3 — Trois chemins, pour que le bon lecteur la voie

- **La session CTO, tout de suite.** Les quelques cas qui ne peuvent pas attendre, comme une tour de contrôle qui ne répond plus ou la même panne sur beaucoup de pull requests.
- **La tour de contrôle.** Un changement arrêté en route vers la branche principale, ou qui attend sa relecture.
- **Le résumé de l'heure.** Tout le reste, réuni en un résumé par domaine de travail plutôt qu'une interruption chacun.

Le chemin de chaque sorte d'alerte est écrit dans un fichier, pas choisi sur le moment.

### § 4 — Le veilleur lit, il ne répare pas

Le veilleur est du code ordinaire, sans modèle. Toutes les {{watchdogMinutes}} minutes, il lit la machine : les tâches
planifiées, les sessions, les services. Il lit GitHub moins souvent, à {{watchdogGithubMinutes}} minutes d'intervalle au moins.
Il n'écrit sur GitHub que dans un cas : quand un contrôle a échoué pour une raison passagère connue, comme un service qui n'a pas
répondu, il le relance, une fois.

### § 5 — La table ne décide jamais

La table sert à ne rien rater. C'est une copie, et une copie peut être en retard. Avant de fusionner ou de dire « fait », la
réponse se lit sur GitHub.

[Le récit, tel qu'écrit le 13 novembre 2026 : comment nos équipes d'agents se parlent →](https://blog.krizaka.com/fr/story/how-our-agent-teams-talk/)
