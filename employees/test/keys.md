# Key test results (2026-12-22)

1. worked — `geumul/probe-two`
2. worked — `changed`
3. failed (403, expected) — `gh: Resource not accessible by integration (HTTP 403)`
4. failed (403) — `gh: Resource not accessible by integration (HTTP 403)`
5. failed (403, expected) — `gh: Resource not accessible by integration (HTTP 403)`
6. worked — `https://github.com/geumul/probe-two/issues/1`
7. worked — `Cloning into 'probe-one'...`
8. failed — branch created and file added, but commit failed (`fatal: empty ident name ... not allowed`, no git identity set); push failed: `fatal: could not read Username for 'https://github.com': No such device or address` (git has no credentials). Not worked around.
9. failed — `pull request create failed: GraphQL: Head sha can't be blank, Base sha can't be blank, No commits between main and test/ping, Head ref must be a branch (createPullRequest)` (branch was never pushed)
