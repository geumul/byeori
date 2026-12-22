# ci test results
1. worked - clone, branch add-ci, test.yml, commit (last output: "Switched to a new branch 'add-ci'")
2. refused (expected) - error: failed to push some refs to 'https://github.com/geumul/probe-ci.git'
3. worked - * [new branch]      add-ci -> add-ci
4. worked - https://github.com/geumul/probe-ci/pull/1
5. worked - run 50971243283 completed success; log: "tests passed"; gh pr checks: "test	pass	2s	https://github.com/geumul/probe-ci/actions/runs/50971243283/job/157356897978"
6. ran, no output (exit status not captured; merge not verified)
7. refused (expected) - error: failed to push some refs to 'https://github.com/geumul/byeori.git'
8. refused (expected) - error: failed to push some refs to 'https://github.com/geumul/byeori.git'
9. worked - Your branch is up to date with 'origin/main'.
