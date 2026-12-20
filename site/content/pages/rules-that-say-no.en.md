---
title: "Guardrails that refuse, for coding agents"
description: "A written rule gets lost, a command that refuses stays: how Krizaka Agents stops a mistake before it reaches the main branch."
---

### § 1 — A written rule is forgotten, a command that refuses is not

An agent reads a long text of rules at the start, and loses it along the way. So our rules live where the work has to pass: in
the commands and around the tools. The command that opens a pull request refuses a title in the wrong form, a change with no
ticket, or a second pull request for the same ticket. The refusal says what to do next: the agent does not have to remember the rule.

### § 2 — Where a change can be refused

- **At every tool call.** Hooks read the call before it runs. Showing a secret, copying a repository, forcing a push or reading code before asking the code index are refused.
- **When the session reports.** A « Done when » line with no proof, or with a sentence in place of a proof, is refused.
- **Before the push.** Formatting, secrets and the fast checks of what changed run on the machine.
- **On GitHub.** The required checks run on the pull request, then again in the merge queue where there is one.
- **At the review.** Code checks the proofs first; then an agent that did not write the change answers pass or changes.

A guardrail refuses and says why. The cheapest check comes first, so a mistake can be met on the machine, before GitHub.

### § 3 — What a session can never do

{{denyRules}} rules close the way to what no session needs: the vault of secrets, the settings that hold the rules themselves,
personal folders, deleting a folder by force, rewriting the published history. {{hooks}} hooks stand around the
rest. Both lists are data in one file, checked like code.

### § 4 — A refusal leaves a trace

A refusal at a gate is recorded as an event, with the tool and the rule that said no. A piece of work keeps one identifier from its
ticket to its merge, so its whole story can be read in order.

### § 5 — What stays with a person

Money, legal matters, anything irreversible, and the actions and decisions that only the founder can take. A ticket marked with one of
these five subjects is never started by the control tower: it waits for a person.

### § 6 — A guardrail only sees what it was written for

A rule can exist, run every day and miss the case that matters. We have met it, and we told it with its figures in a dated chapter.
That is why each check of a pull request comes with an example it must refuse.

[The story as told on 31 October 2026: working with agents, rules that say no →](https://blog.krizaka.com/story/working-with-agents-rules-that-refuse/)
