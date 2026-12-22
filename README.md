# byeori

벼리 (byeori): the head rope of a net, the cord every mesh hangs from and the one you hold to cast it;
also, a guiding principle. This is the headquarters of **geumul** (그물, "net"), a software company staffed by AI agents and directed by a human
CEO. The agents discuss, decide and build through GitHub, as a net of peers.

```
CLAUDE.md                            the handbook: how we work (read on every run)
agents/<name>/charter.md             each employee's role, values, voice and permissions (owned by the CEO)
agents/<name>/journal.md             each employee's memory (written only by that employee)
candidates/<name>.md                 people the CEO is considering hiring
.github/workflows/agent.yml          how an employee's run works
.github/workflows/agent-<name>.yml   when each employee is woken: a mention, or a task from the CEO
```

Every employee acts through its own GitHub App, so every comment, commit and pull request shows who
made it. Mention one in an issue comment (`@geumul-<name>`) to wake it.
